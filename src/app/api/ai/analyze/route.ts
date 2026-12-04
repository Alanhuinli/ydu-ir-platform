import { NextResponse } from 'next/server';
import { generateLocalZeroLeakAiReport } from '@/lib/aiEngine';
import { getActiveSessionContext } from '@/lib/authServer';
import { appendAndSaveAuditLog, appendAuditLogToStore, saveStore } from '@/lib/store';
import { YDU_ANNUAL_TRENDS, YDU_DEPARTMENTS, YDU_EARLY_WARNINGS } from '@/lib/yduData';

export async function POST(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  }
  if (!ctx.permissions.canRunAiDeepAnalysis) {
    await appendAndSaveAuditLog(
      {
        actorUsername: ctx.session.username,
        actorRole: ctx.session.role,
        action: 'ACCESS_DENIED',
        target: '/api/ai/analyze',
        severity: 'WARNING',
        details: `帳號 ${ctx.session.username} 無 AI 深度診斷授權遭 RBAC 攔截`,
      },
      ctx.store
    );
    return NextResponse.json(
      { error: '權限不足：此帳號未獲總管理者授予「AI 自動化校務分析」權限' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const topic = String(body.topic || '全校休退學風險與留任策略深度診斷').slice(0, 200);
    const store = ctx.store;

    const scopedDepartments = ctx.collegeScope
      ? YDU_DEPARTMENTS.filter((d) => d.college === ctx.collegeScope)
      : YDU_DEPARTMENTS;
    const scopedWarnings = ctx.collegeScope
      ? YDU_EARLY_WARNINGS.filter((w) => w.college === ctx.collegeScope)
      : YDU_EARLY_WARNINGS;

    const report = generateLocalZeroLeakAiReport({
      topic,
      scopeLabel: ctx.collegeScope || '育達科技大學全校（三大學院・10 系所）',
      departments: scopedDepartments,
      trends: YDU_ANNUAL_TRENDS,
      warnings: scopedWarnings,
      ingestedCount: store.ingestedDatasets.length,
    });

    appendAuditLogToStore(store, {
      actorUsername: ctx.session.username,
      actorRole: ctx.session.role,
      action: 'AI_ANALYZE',
      target: topic,
      severity: 'INFO',
      details: `完成地端零外洩 AI 自動化統計診斷（範圍：${report.scopeLabel}；異常系所：${report.statisticalHighlights.topAnomalyDept}）`,
    });
    await saveStore(store);

    return NextResponse.json({ report });
  } catch {
    return NextResponse.json({ error: 'AI 分析執行失敗' }, { status: 500 });
  }
}
