import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { formatKProtectedCount } from '@/lib/security';
import { getMergedAnnualTrends, resolveUserPermissions, toSafeUser } from '@/lib/store';
import {
  YDU_DEPARTMENTS,
  YDU_EARLY_WARNINGS,
  YDU_META,
  YDU_RETENTION_REASONS,
  YDU_STUDENT_ORIGINS,
} from '@/lib/yduData';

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

  const scopedDepartments = effectiveCollegeScope
    ? YDU_DEPARTMENTS.filter((d) => d.college === effectiveCollegeScope)
    : YDU_DEPARTMENTS;

  const scopedWarnings = effectivePermissions.canViewEarlyWarningList
    ? (effectiveCollegeScope
        ? YDU_EARLY_WARNINGS.filter((w) => w.college === effectiveCollegeScope)
        : YDU_EARLY_WARNINGS)
    : [];

  const departmentsWithProtection = scopedDepartments.map((d) => ({
    ...d,
    suspensionDisplay: formatKProtectedCount(d.suspensionCount, k),
    dropoutDisplay: formatKProtectedCount(d.dropoutCount, k),
  }));

  return NextResponse.json({
    meta: YDU_META,
    rlsScope: effectiveCollegeScope || '全校（三大學院・10 系所）',
    pdpaPolicy: store.pdpaPolicy,
    departments: departmentsWithProtection,
    annualTrends: getMergedAnnualTrends(store),
    retentionReasons: YDU_RETENTION_REASONS,
    studentOrigins: YDU_STUDENT_ORIGINS,
    earlyWarnings: scopedWarnings,
    earlyWarningBlocked: !effectivePermissions.canViewEarlyWarningList,
    ingestedDatasets: store.ingestedDatasets,
    previewUser: previewTarget ? toSafeUser(previewTarget) : null,
  });
}
