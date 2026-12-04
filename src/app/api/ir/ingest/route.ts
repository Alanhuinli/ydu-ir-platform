import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/authServer';
import { ROLE_PERMISSIONS, sanitizeDatasetWithPDPA } from '@/lib/security';
import { appendAuditLog, getStore } from '@/lib/store';
import { IngestedDataset } from '@/lib/types';

export async function POST(req: Request) {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  }
  const perms = ROLE_PERMISSIONS[session.role];
  if (!perms.canIngestData) {
    appendAuditLog({
      actorUsername: session.username,
      actorRole: session.role,
      action: 'ACCESS_DENIED',
      target: '/api/ir/ingest',
      severity: 'CRITICAL',
      details: `角色 ${session.role} 嘗試上傳資料集遭 RBAC 權限防護攔截`,
    });
    return NextResponse.json(
      { error: '權限不足：僅「系統最高管理員」與「校務研究分析師」可匯入新資料集' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body.name || '未命名校務資料集.csv').slice(0, 120);
    const category = body.category || '休退學異動';
    const rawRows = Array.isArray(body.rows) ? body.rows.slice(0, 500) : [];

    if (rawRows.length === 0) {
      return NextResponse.json({ error: '資料內容為空，請確認 CSV/JSON 格式正確' }, { status: 400 });
    }

    const store = getStore();
    const result = sanitizeDatasetWithPDPA(rawRows, store.pdpaPolicy);

    const dataset: IngestedDataset = {
      id: `ds-${Date.now()}`,
      name,
      category,
      uploadedBy: session.username,
      uploadedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      rowCount: result.sanitizedRows.length,
      piiFieldsDetected: result.piiFieldsDetected,
      piiValuesMasked: result.piiValuesMasked,
      kSuppressedCells: result.kSuppressedCells,
      previewRows: result.sanitizedRows.slice(0, 12),
    };

    store.ingestedDatasets.unshift(dataset);

    appendAuditLog({
      actorUsername: session.username,
      actorRole: session.role,
      action: result.piiValuesMasked > 0 ? 'PII_MASKED' : 'DATA_INGEST',
      target: name,
      severity: result.piiValuesMasked > 0 ? 'WARNING' : 'INFO',
      details: `成功匯入 ${dataset.rowCount} 筆資料；PDPA 引擎自動去識別化 ${result.piiValuesMasked} 筆個資欄位值、k-匿名遮蔽 ${result.kSuppressedCells} 格小樣本數值`,
    });

    return NextResponse.json({
      dataset,
      allDatasets: store.ingestedDatasets,
    });
  } catch {
    return NextResponse.json({ error: '資料解析失敗，請檢查欄位格式' }, { status: 400 });
  }
}
