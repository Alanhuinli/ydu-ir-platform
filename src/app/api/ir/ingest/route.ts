import crypto from 'node:crypto';
import { del, put } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { extractDashboardRecordsFromCsv } from '@/lib/csvDriver';
import { sanitizeDatasetWithPDPA } from '@/lib/security';
import {
  appendAndSaveAuditLog,
  appendAuditLogToStore,
  getMergedAnnualTrends,
  saveStore,
} from '@/lib/store';
import { DatasetCategory, IngestedDataset, SemesterCode } from '@/lib/types';

export async function POST(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  }
  if (!ctx.permissions.canIngestData) {
    await appendAndSaveAuditLog(
      {
        actorUsername: ctx.session.username,
        actorRole: ctx.session.role,
        action: 'ACCESS_DENIED',
        target: '/api/ir/ingest',
        severity: 'CRITICAL',
        details: `帳號 ${ctx.session.username} 無資料上傳授權遭 RBAC 攔截`,
      },
      ctx.store
    );
    return NextResponse.json(
      { error: '權限不足：此帳號未獲總管理者授予「多源資料蒐集上傳」權限' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body.name || '未命名校務資料集.csv').slice(0, 120);
    const validCategories: DatasetCategory[] = [
      '各系所校務核心統計',
      '休退學原因結構',
      '境內外生源分布',
      '學生早期預警明細',
      '其他校務資料集',
    ];
    const category: DatasetCategory = validCategories.includes(body.category)
      ? body.category
      : '各系所校務核心統計';

    const academicYear = Math.max(105, Math.min(135, Math.round(Number(body.academicYear) || 114)));
    const rawSemester = String(body.semester || '1');
    const semester: SemesterCode =
      rawSemester === '1' || rawSemester === '2' || rawSemester === 'ALL' ? rawSemester : '1';
    const unitName = String(body.unitName || '校務研究暨永續發展處').slice(0, 60);
    const snapshotDate = String(
      body.snapshotDate ||
        (semester === '2' ? `${academicYear + 1912}-03-15` : `${academicYear + 1911}-10-15`)
    ).slice(0, 20);

    // Raised per-upload row cap to 20,000 rows (within Vercel Serverless 4.5MB request payload limit)
    const rawRows = Array.isArray(body.rows) ? body.rows.slice(0, 20000) : [];
    if (rawRows.length === 0) {
      return NextResponse.json({ error: '資料內容為空，請確認 CSV 至少含標題列與一筆資料' }, { status: 400 });
    }

    const semesterText = semester === '1' ? '第1學期' : semester === '2' ? '第2學期' : '全學年';
    // Stamp partition keys (學年度 / 學期) onto every row if not already present so records never mix across terms
    const taggedRows = rawRows.map((row: Record<string, string | number>) => ({
      學年度: row['學年度'] ?? academicYear,
      學期: row['學期'] ?? semesterText,
      ...row,
    }));

    const store = ctx.store;
    const result = sanitizeDatasetWithPDPA(taggedRows, store.pdpaPolicy);

    // --- Strict Duplicate Import Guard (防止重複載入既有資料集或教育部／QlikView已存在數據) ---
    const rowSignature = (rows: Record<string, string | number>[]) =>
      crypto
        .createHash('sha256')
        .update(
          JSON.stringify(
            rows.slice(0, 12).map((r) =>
              Object.keys(r)
                .sort()
                .map((k) => `${k}:${String(r[k] ?? '').trim()}`)
                .join('|')
            )
          )
        )
        .digest('hex');

    const incomingSig = rowSignature(result.sanitizedRows);
    const normalizedName = name.trim().toLowerCase();

    const duplicateDataset = store.ingestedDatasets.find((existing) => {
      if (existing.academicYear !== academicYear || existing.semester !== semester) return false;
      if (
        existing.category === category &&
        existing.name.trim().toLowerCase() === normalizedName &&
        existing.rowCount === result.sanitizedRows.length
      ) {
        return true;
      }
      if (
        existing.rowCount === result.sanitizedRows.length &&
        existing.previewRows.length > 0 &&
        rowSignature(existing.previewRows) === incomingSig
      ) {
        return true;
      }
      return false;
    });

    if (duplicateDataset) {
      return NextResponse.json(
        {
          error: `已攔截重複載入：系統內已存在相同期別與內容之資料集「${duplicateDataset.name}」（${academicYear}學年・${semesterText}），無須重複匯入。`,
        },
        { status: 409 }
      );
    }

    const datasetId = `ds-${Date.now()}`;
    const blobPartitionPath = `datasets/${academicYear}/${semester}/${datasetId}.json`;

    // Directly drive Power BI live tables from sanitized real CSV rows
    const extracted = extractDashboardRecordsFromCsv({
      category,
      sanitizedRows: result.sanitizedRows,
      academicYear,
      semester,
      datasetId,
    });

    // Block if every extracted dashboard record already exists with identical core metrics in IR
    if (
      extracted.departments.length > 0 &&
      extracted.departments.every((inc) =>
        store.departmentSnapshots.some(
          (ex) =>
            ex.academicYear === academicYear &&
            ex.semester === semester &&
            ex.name === inc.name &&
            ex.enrolled === inc.enrolled &&
            ex.international === inc.international &&
            ex.registrationRate === inc.registrationRate
        )
      )
    ) {
      return NextResponse.json(
        {
          error: `已攔截重複載入：${academicYear}學年度（${semesterText}）此批系所核心統計數值已存在於平台內（如教育部公開平臺已導入資料），自動略過不重複載入。`,
        },
        { status: 409 }
      );
    }

    // Archive full de-identified rows into a structured academicYear/semester Private Blob partition
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      await put(blobPartitionPath, JSON.stringify(result.sanitizedRows), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
      });
    }

    if (extracted.departments.length > 0) {
      const incomingNames = new Set(extracted.departments.map((d) => d.name));
      store.departmentSnapshots = store.departmentSnapshots.filter(
        (d) => !(d.academicYear === academicYear && d.semester === semester && incomingNames.has(d.name))
      );
      store.departmentSnapshots.push(...extracted.departments);
    }

    if (extracted.reasons.length > 0) {
      const incomingReasons = new Set(extracted.reasons.map((r) => r.reason));
      store.retentionReasonSnapshots = store.retentionReasonSnapshots.filter(
        (r) => !(r.academicYear === academicYear && r.semester === semester && incomingReasons.has(r.reason))
      );
      store.retentionReasonSnapshots.push(...extracted.reasons);
    }

    if (extracted.origins.length > 0) {
      const incomingRegions = new Set(extracted.origins.map((o) => `${o.type}:${o.region}`));
      store.originSnapshots = store.originSnapshots.filter(
        (o) =>
          !(
            o.academicYear === academicYear &&
            o.semester === semester &&
            incomingRegions.has(`${o.type}:${o.region}`)
          )
      );
      store.originSnapshots.push(...extracted.origins);
    }

    if (extracted.earlyWarnings.length > 0) {
      const incomingIds = new Set(extracted.earlyWarnings.map((w) => w.anonId));
      store.earlyWarningSnapshots = store.earlyWarningSnapshots.filter(
        (w) => !(w.academicYear === academicYear && w.semester === semester && incomingIds.has(w.anonId))
      );
      store.earlyWarningSnapshots.push(...extracted.earlyWarnings);
    }

    const dataset: IngestedDataset = {
      id: datasetId,
      name,
      category,
      academicYear,
      semester,
      unitName,
      snapshotDate,
      blobPartitionPath,
      uploadedBy: ctx.session.username,
      uploadedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      rowCount: result.sanitizedRows.length,
      appliedToDashboardCount: extracted.appliedCount,
      piiFieldsDetected: result.piiFieldsDetected,
      piiValuesMasked: result.piiValuesMasked,
      kSuppressedCells: result.kSuppressedCells,
      previewRows: result.sanitizedRows.slice(0, 12),
    };

    store.ingestedDatasets.unshift(dataset);

    appendAuditLogToStore(store, {
      actorUsername: ctx.session.username,
      actorRole: ctx.session.role,
      action: result.piiValuesMasked > 0 ? 'PII_MASKED' : 'DATA_INGEST',
      target: `[${academicYear}-${semester}] ${name}`,
      severity: result.piiValuesMasked > 0 ? 'WARNING' : 'INFO',
      details: `${unitName} 匯入 ${academicYear} 學年度 ${semesterText}（${category}）共 ${dataset.rowCount} 筆，已即時驅動儀表板 ${extracted.appliedCount} 筆；分區路徑 ${blobPartitionPath}；去識別化 ${result.piiValuesMasked} 筆、k-匿名遮蔽 ${result.kSuppressedCells} 格`,
    });
    await saveStore(store);

    return NextResponse.json({
      dataset,
      allDatasets: store.ingestedDatasets,
      annualTrends: getMergedAnnualTrends(store),
    });
  } catch {
    return NextResponse.json({ error: '資料解析失敗，請檢查 CSV 欄位格式' }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  if (!ctx.permissions.canIngestData) {
    return NextResponse.json({ error: '權限不足：僅具資料治理權限人員可移除已匯入資料集' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: '缺少資料集 ID' }, { status: 400 });

  const store = ctx.store;
  const idx = store.ingestedDatasets.findIndex((d) => d.id === id);
  if (idx === -1) return NextResponse.json({ error: '找不到指定資料集' }, { status: 404 });

  const removed = store.ingestedDatasets.splice(idx, 1)[0];

  // Cascade rollback: remove all Power BI live records sourced from this dataset
  store.departmentSnapshots = store.departmentSnapshots.filter((d) => d.sourceDatasetId !== id);
  store.retentionReasonSnapshots = store.retentionReasonSnapshots.filter((r) => r.sourceDatasetId !== id);
  store.originSnapshots = store.originSnapshots.filter((o) => o.sourceDatasetId !== id);
  store.earlyWarningSnapshots = store.earlyWarningSnapshots.filter((w) => w.sourceDatasetId !== id);

  if (process.env.BLOB_READ_WRITE_TOKEN && removed.blobPartitionPath) {
    try {
      await del(removed.blobPartitionPath);
    } catch {
      // ignore if blob file was already deleted
    }
  }

  appendAuditLogToStore(store, {
    actorUsername: ctx.session.username,
    actorRole: ctx.session.role,
    action: 'POLICY_UPDATED',
    target: `移除資料集 [${removed.academicYear}-${removed.semester}] ${removed.name}`,
    severity: 'WARNING',
    details: `已從分區清冊與 Power BI 儀表板同步回滾資料集 ${removed.name}（${removed.rowCount} 筆）`,
  });
  await saveStore(store);

  return NextResponse.json({
    allDatasets: store.ingestedDatasets,
    annualTrends: getMergedAnnualTrends(store),
  });
}
