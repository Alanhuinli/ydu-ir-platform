import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { sanitizeDatasetWithPDPA } from '@/lib/security';
import {
  appendAndSaveAuditLog,
  appendAuditLogToStore,
  getMergedAnnualTrends,
  saveStore,
} from '@/lib/store';
import { IngestedDataset, SemesterCode } from '@/lib/types';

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
    const category = body.category || '休退學異動';
    const academicYear = Math.max(105, Math.min(135, Math.round(Number(body.academicYear) || 114)));
    const rawSemester = String(body.semester || '1');
    const semester: SemesterCode =
      rawSemester === '1' || rawSemester === '2' || rawSemester === 'ALL' ? rawSemester : '1';
    const unitName = String(body.unitName || '校務研究暨永續發展處').slice(0, 60);
    const snapshotDate = String(
      body.snapshotDate ||
        (semester === '2'
          ? `${academicYear + 1912}-03-15`
          : `${academicYear + 1911}-10-15`)
    ).slice(0, 20);

    // Raised per-upload row cap to 20,000 rows (within Vercel Serverless 4.5MB request payload limit)
    const rawRows = Array.isArray(body.rows) ? body.rows.slice(0, 20000) : [];

    if (rawRows.length === 0) {
      return NextResponse.json({ error: '資料內容為空，請確認 CSV/JSON 格式正確' }, { status: 400 });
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

    const datasetId = `ds-${Date.now()}`;
    const blobPartitionPath = `datasets/${academicYear}/${semester}/${datasetId}.json`;
    // Archive full de-identified rows into a structured academicYear/semester Private Blob partition
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      await put(blobPartitionPath, JSON.stringify(result.sanitizedRows), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
      });
    }

    // If uploading for a brand-new academic year not yet in annualTrends, auto-open that year in BI slicer
    const existingTrends = getMergedAnnualTrends(store);
    if (!existingTrends.some((t) => t.rocYear === academicYear)) {
      const latest = existingTrends[existingTrends.length - 1];
      store.customAnnualTrends.push({
        ...latest,
        rocYear: academicYear,
        adYear: String(academicYear + 1911),
      });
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
      details: `${unitName} 匯入 ${academicYear} 學年度 ${semesterText}（基準日 ${snapshotDate}）共 ${dataset.rowCount} 筆；分區路徑 ${blobPartitionPath}；去識別化 ${result.piiValuesMasked} 筆、k-匿名遮蔽 ${result.kSuppressedCells} 格`,
    });
    await saveStore(store);

    return NextResponse.json({
      dataset,
      allDatasets: store.ingestedDatasets,
      annualTrends: getMergedAnnualTrends(store),
    });
  } catch {
    return NextResponse.json({ error: '資料解析失敗，請檢查欄位格式' }, { status: 400 });
  }
}
