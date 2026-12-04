import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { appendAuditLogToStore, getMergedAnnualTrends, saveStore } from '@/lib/store';
import { AcademicYearTrend } from '@/lib/types';

export async function POST(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  if (!ctx.permissions.canIngestData) {
    return NextResponse.json({ error: '權限不足：僅具資料治理權限人員可開立新學年度分區' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const rocYear = Math.round(Number(body.rocYear));
    if (!Number.isFinite(rocYear) || rocYear < 105 || rocYear > 135) {
      return NextResponse.json({ error: '學年度請輸入有效民國年（105–135）' }, { status: 400 });
    }

    const enrolled = Math.max(100, Math.round(Number(body.enrolled) || 3520));
    const international = Math.max(0, Math.min(enrolled, Math.round(Number(body.international) || 1240)));
    const registrationRate = Math.max(0, Math.min(100, Number(body.registrationRate) || 77.5));
    const dayStabilityRate = Math.max(0, Math.min(100, Number(body.dayStabilityRate) || 82.8));
    const eveningStabilityRate = Math.max(0, Math.min(100, Number(body.eveningStabilityRate) || 85.0));
    const suspensionCount = Math.max(0, Math.round(Number(body.suspensionCount) || 175));
    const dropoutCount = Math.max(0, Math.round(Number(body.dropoutCount) || 145));
    const researchProjects = Math.max(0, Math.round(Number(body.researchProjects) || 72));
    const industryFundingMillion = Math.max(0, Number(body.industryFundingMillion) || 54.5);

    const entry: AcademicYearTrend = {
      rocYear,
      adYear: String(rocYear + 1911),
      enrolled,
      international,
      registrationRate,
      dayStabilityRate,
      eveningStabilityRate,
      suspensionCount,
      dropoutCount,
      researchProjects,
      industryFundingMillion,
    };

    const store = ctx.store;
    const idx = store.customAnnualTrends.findIndex((t) => t.rocYear === rocYear);
    if (idx >= 0) {
      store.customAnnualTrends[idx] = entry;
    } else {
      store.customAnnualTrends.push(entry);
    }

    appendAuditLogToStore(store, {
      actorUsername: ctx.session.username,
      actorRole: ctx.session.role,
      action: 'DATA_INGEST',
      target: `開立／更新 ${rocYear} 學年度校務基準`,
      severity: 'INFO',
      details: `已建立 ${rocYear} 學年度（${entry.adYear}）時間分區：在學 ${enrolled} 人、境外 ${international} 人、註冊率 ${registrationRate}%`,
    });
    await saveStore(store);

    return NextResponse.json({
      period: entry,
      annualTrends: getMergedAnnualTrends(store),
    });
  } catch {
    return NextResponse.json({ error: '建立學年度分區失敗，請檢查數值格式' }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入系統' }, { status: 401 });
  if (!ctx.permissions.canManageUsersAndSecurity) {
    return NextResponse.json({ error: '僅總管理者可移除自訂學年度分區' }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const rocYear = Number(searchParams.get('rocYear'));
  const store = ctx.store;
  const idx = store.customAnnualTrends.findIndex((t) => t.rocYear === rocYear);
  if (idx === -1) {
    return NextResponse.json({ error: '找不到該自訂學年度分區（108–114 為官方基準年度不可移除）' }, { status: 404 });
  }
  store.customAnnualTrends.splice(idx, 1);
  appendAuditLogToStore(store, {
    actorUsername: ctx.session.username,
    actorRole: ctx.session.role,
    action: 'POLICY_UPDATED',
    target: `移除自訂學年度 ${rocYear}`,
    severity: 'WARNING',
    details: `總管理者移除自訂學年度分區 ${rocYear} 學年度`,
  });
  await saveStore(store);
  return NextResponse.json({ annualTrends: getMergedAnnualTrends(store) });
}
