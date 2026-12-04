import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { formatKProtectedCount } from '@/lib/security';
import { getMergedAnnualTrends, resolveUserPermissions, toSafeUser } from '@/lib/store';
import { YDU_META } from '@/lib/yduData';

export async function GET(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: '未登入或帳號授權已停用／逾時，請重新登入' }, { status: 401 });
  }

  const store = ctx.store;
  const k = store.pdpaPolicy.kAnonymityThreshold;

  // Optional Super Admin View-As preview (strictly gated by SUPER_ADMIN permission)
  const { searchParams } = new URL(req.url);
  const previewUserId = searchParams.get('previewUserId');
  const previewTarget =
    previewUserId && ctx.permissions.canManageUsersAndSecurity
      ? store.users.find((u) => u.id === previewUserId && u.id !== 'usr-admin-01') || null
      : null;

  const effectiveCollegeScope = previewTarget ? previewTarget.collegeScope : ctx.collegeScope;
  const effectivePermissions = previewTarget ? resolveUserPermissions(previewTarget) : ctx.permissions;

  // Strictly real uploaded snapshots only (zero demo/simulated records)
  const scopedDepartments = (effectiveCollegeScope
    ? store.departmentSnapshots.filter((d) => d.college === effectiveCollegeScope)
    : store.departmentSnapshots
  ).map((d) => ({
    ...d,
    suspensionDisplay: formatKProtectedCount(d.suspensionCount, k),
    dropoutDisplay: formatKProtectedCount(d.dropoutCount, k),
  }));

  const scopedWarnings = effectivePermissions.canViewEarlyWarningList
    ? effectiveCollegeScope
      ? store.earlyWarningSnapshots.filter((w) => w.college === effectiveCollegeScope)
      : store.earlyWarningSnapshots
    : [];

  const annualTrends = getMergedAnnualTrends(store);
  const hasRealData =
    store.departmentSnapshots.length > 0 ||
    store.retentionReasonSnapshots.length > 0 ||
    store.originSnapshots.length > 0 ||
    store.earlyWarningSnapshots.length > 0 ||
    annualTrends.length > 0;

  return NextResponse.json({
    meta: YDU_META,
    rlsScope: effectiveCollegeScope || '全校（三大學院・10 系所）',
    pdpaPolicy: store.pdpaPolicy,
    hasRealData,
    departmentSnapshots: scopedDepartments,
    annualTrends,
    retentionReasonSnapshots: store.retentionReasonSnapshots,
    originSnapshots: store.originSnapshots,
    earlyWarningSnapshots: scopedWarnings,
    earlyWarningBlocked: !effectivePermissions.canViewEarlyWarningList,
    ingestedDatasets: store.ingestedDatasets,
    knowledgeDocs: (store.knowledgeDocs || []).filter(
      (doc) => !effectiveCollegeScope || !doc.collegeScope || doc.collegeScope === effectiveCollegeScope
    ),
    previewUser: previewTarget ? toSafeUser(previewTarget) : null,
  });
}
