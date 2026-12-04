import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { sanitizeDatasetWithPDPA } from '@/lib/security';
import { appendAndSaveAuditLog, appendAuditLogToStore, saveStore } from '@/lib/store';
import { IngestedDataset } from '@/lib/types';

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
    // Raised per-upload row cap to 20,000 rows (within Vercel Serverless 4.5MB request payload limit)
    const rawRows = Array.isArray(body.rows) ? body.rows.slice(0, 20000) : [];

    if (rawRows.length === 0) {
      return NextResponse.json({ error: '資料內容為空，請確認 CSV/JSON 格式正確' }, { status: 400 });
    }

    const store = ctx.store;
    const result = sanitizeDatasetWithPDPA(rawRows, store.pdpaPolicy);

    const datasetId = `ds-${Date.now()}`;
    // Archive full de-identified rows as a dedicated Private Blob object so main state JSON stays fast
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      await put(`datasets/${datasetId}.json`, JSON.stringify(result.sanitizedRows), {
        access: 'private',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: 'application/json',
      });
    }

    const dataset: IngestedDataset = {
      id: datasetId,
      name,
      category,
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
      target: name,
      severity: result.piiValuesMasked > 0 ? 'WARNING' : 'INFO',
      details: `成功匯入 ${dataset.rowCount} 筆資料；PDPA 引擎自動去識別化 ${result.piiValuesMasked} 筆個資欄位值、k-匿名遮蔽 ${result.kSuppressedCells} 格小樣本數值`,
    });
    await saveStore(store);

    return NextResponse.json({
      dataset,
      allDatasets: store.ingestedDatasets,
    });
  } catch {
    return NextResponse.json({ error: '資料解析失敗，請檢查欄位格式' }, { status: 400 });
  }
}
