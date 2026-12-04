import { NextResponse } from 'next/server';
import { generateLocalZeroLeakAiReport } from '@/lib/aiEngine';
import { getServerSession } from '@/lib/authServer';
import { ROLE_PERMISSIONS } from '@/lib/security';
import { appendAuditLog, getStore } from '@/lib/store';
import { YDU_ANNUAL_TRENDS, YDU_DEPARTMENTS, YDU_EARLY_WARNINGS } from '@/lib/yduData';

export async function POST(req: Request) {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  }
  const perms = ROLE_PERMISSIONS[session.role];
  if (!perms.canRunAiDeepAnalysis) {
    appendAuditLog({
      actorUsername: session.username,
      actorRole: session.role,
      action: 'ACCESS_DENIED',
      target: '/api/ai/analyze',
      severity: 'WARNING',
      details: `唯讀角色 ${session.role} 嘗試執行 AI 深度診斷遭 RBAC 攔截`,
    });
    return NextResponse.json(
      { error: '權限不足：一般唯讀帳號 (bi_reader) 不可執行 AI 深度診斷分析' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const topic = String(body.topic || '全校休退學風險與留任策略深度診斷').slice(0, 200);
    const store = getStore();

    // Enforce RLS scope strictly inside AI inference!
    const scopedDepartments = session.collegeScope
      ? YDU_DEPARTMENTS.filter((d) => d.college === session.collegeScope)
      : YDU_DEPARTMENTS;
    const scopedWarnings = session.collegeScope
      ? YDU_EARLY_WARNINGS.filter((w) => w.college === session.collegeScope)
      : YDU_EARLY_WARNINGS;

    const report = generateLocalZeroLeakAiReport({
      topic,
      scopeLabel: session.collegeScope || '育達科技大學全校（三大學院・10 系所）',
      departments: scopedDepartments,
      trends: YDU_ANNUAL_TRENDS,
      warnings: scopedWarnings,
      ingestedCount: store.ingestedDatasets.length,
    });

    appendAuditLog({
      actorUsername: session.username,
      actorRole: session.role,
      action: 'AI_ANALYZE',
      target: topic,
      severity: 'INFO',
      details: `完成地端零外洩 AI 自動化統計診斷（範圍：${report.scopeLabel}；異常系所：${report.statisticalHighlights.topAnomalyDept}）`,
    });

    return NextResponse.json({ report });
  } catch {
    return NextResponse.json({ error: 'AI 分析執行失敗' }, { status: 500 });
  }
}
