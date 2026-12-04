import { NextResponse } from 'next/server';
import { generateLocalZeroLeakAiReport } from '@/lib/aiEngine';
import { getActiveSessionContext } from '@/lib/authServer';
import {
  appendAndSaveAuditLog,
  appendAuditLogToStore,
  getMergedAnnualTrends,
  saveStore,
} from '@/lib/store';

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
    const includeSwot = body.includeSwot !== false;
    const includePest = body.includePest !== false;
    const store = ctx.store;

    const allTrends = getMergedAnnualTrends(store);
    const latestYear =
      typeof body.academicYear === 'number'
        ? body.academicYear
        : store.departmentSnapshots.length > 0
        ? Math.max(...store.departmentSnapshots.map((d) => d.academicYear))
        : null;

    const yearDepts = latestYear
      ? store.departmentSnapshots.filter((d) => d.academicYear === latestYear)
      : [];

    // Deduplicate per department name (prefer 'ALL', else latest semester)
    const deptMap = new Map<string, (typeof yearDepts)[number]>();
    for (const d of yearDepts) {
      if (ctx.collegeScope && d.college !== ctx.collegeScope) continue;
      const prev = deptMap.get(d.name);
      if (!prev || d.semester === 'ALL' || (d.semester === '2' && prev.semester === '1')) {
        deptMap.set(d.name, d);
      }
    }
    const scopedDepartments = Array.from(deptMap.values());

    if (scopedDepartments.length === 0) {
      return NextResponse.json(
        {
          error:
            '目前尚無已匯入之真實「各系所校務核心統計」資料（系統已移除示範假資料）。請先至「多源資料蒐集 (PDPA)」匯入真實 CSV 後再啟動 AI 自動化統計診斷。',
        },
        { status: 400 }
      );
    }

    const scopedWarnings = store.earlyWarningSnapshots.filter((w) => {
      if (latestYear && w.academicYear !== latestYear) return false;
      if (ctx.collegeScope && w.college !== ctx.collegeScope) return false;
      return true;
    });

    const report = generateLocalZeroLeakAiReport({
      topic,
      scopeLabel: `${latestYear} 學年度｜${ctx.collegeScope || '育達科技大學全校'}（實測 ${scopedDepartments.length} 系所）`,
      departments: scopedDepartments,
      trends: allTrends,
      warnings: scopedWarnings,
      ingestedCount: store.ingestedDatasets.length,
      includeSwot,
      includePest,
    });

    appendAuditLogToStore(store, {
      actorUsername: ctx.session.username,
      actorRole: ctx.session.role,
      action: 'AI_ANALYZE',
      target: topic,
      severity: 'INFO',
      details: `完成地端零外洩 AI 自動化統計診斷（真實資料範圍：${report.scopeLabel}；SWOT=${includeSwot}、PEST=${includePest}；異常系所：${report.statisticalHighlights.topAnomalyDept}）`,
    });
    await saveStore(store);

    return NextResponse.json({ report });
  } catch {
    return NextResponse.json({ error: 'AI 分析執行失敗' }, { status: 500 });
  }
}
