import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { appendAuditLog, getStore } from '@/lib/store';

export async function GET() {
  const ctx = getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入或確認帳號授權狀態' }, { status: 401 });
  const { session, permissions } = ctx;
  if (!permissions.canManageUsersAndSecurity) {
    appendAuditLog({
      actorUsername: session.username,
      actorRole: session.role,
      action: 'ACCESS_DENIED',
      target: '/api/admin/security',
      severity: 'CRITICAL',
      details: `${session.role} 嘗試檢視資安稽核日誌遭攔截 (HTTP 403)`,
    });
    return NextResponse.json({ error: '僅系統最高管理員可檢視資安政策與稽核日誌' }, { status: 403 });
  }
  const store = getStore();
  return NextResponse.json({
    pdpaPolicy: store.pdpaPolicy,
    auditLogs: store.auditLogs,
  });
}

export async function PATCH(req: Request) {
  const ctx = getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入或確認帳號授權狀態' }, { status: 401 });
  const { session, permissions } = ctx;
  if (!permissions.canManageUsersAndSecurity) {
    return NextResponse.json({ error: '權限不足' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const store = getStore();
    if (typeof body.kAnonymityThreshold === 'number') {
      store.pdpaPolicy.kAnonymityThreshold = Math.max(3, Math.min(20, Math.round(body.kAnonymityThreshold)));
    }
    if (typeof body.maskStudentNames === 'boolean') store.pdpaPolicy.maskStudentNames = body.maskStudentNames;
    if (typeof body.hashStudentIds === 'boolean') store.pdpaPolicy.hashStudentIds = body.hashStudentIds;
    if (typeof body.blockRawNationalId === 'boolean') store.pdpaPolicy.blockRawNationalId = body.blockRawNationalId;
    if (typeof body.blockPhoneAndEmail === 'boolean') store.pdpaPolicy.blockPhoneAndEmail = body.blockPhoneAndEmail;
    if (typeof body.localZeroLeakAiOnly === 'boolean') store.pdpaPolicy.localZeroLeakAiOnly = body.localZeroLeakAiOnly;
    if (typeof body.sessionTimeoutMinutes === 'number') {
      store.pdpaPolicy.sessionTimeoutMinutes = Math.max(15, Math.min(480, Math.round(body.sessionTimeoutMinutes)));
    }

    appendAuditLog({
      actorUsername: session.username,
      actorRole: session.role,
      action: 'POLICY_UPDATED',
      target: 'PDPA 個資與資安策略',
      severity: 'WARNING',
      details: `更新參數：k=${store.pdpaPolicy.kAnonymityThreshold}, 姓名遮罩=${store.pdpaPolicy.maskStudentNames}, 學號雜湊=${store.pdpaPolicy.hashStudentIds}, 地端AI=${store.pdpaPolicy.localZeroLeakAiOnly}`,
    });

    return NextResponse.json({
      pdpaPolicy: store.pdpaPolicy,
      auditLogs: store.auditLogs,
    });
  } catch {
    return NextResponse.json({ error: '更新資安策略失敗' }, { status: 400 });
  }
}
