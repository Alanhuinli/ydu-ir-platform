import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { formatKProtectedCount } from '@/lib/security';
import { getStore } from '@/lib/store';
import {
  YDU_ANNUAL_TRENDS,
  YDU_DEPARTMENTS,
  YDU_EARLY_WARNINGS,
  YDU_META,
  YDU_RETENTION_REASONS,
  YDU_STUDENT_ORIGINS,
} from '@/lib/yduData';

export async function GET() {
  const ctx = getActiveSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: '未登入或帳號授權已停用／逾時，請重新登入' }, { status: 401 });
  }

  const store = getStore();
  const k = store.pdpaPolicy.kAnonymityThreshold;

  const scopedDepartments = ctx.collegeScope
    ? YDU_DEPARTMENTS.filter((d) => d.college === ctx.collegeScope)
    : YDU_DEPARTMENTS;

  const scopedWarnings = ctx.permissions.canViewEarlyWarningList
    ? (ctx.collegeScope
        ? YDU_EARLY_WARNINGS.filter((w) => w.college === ctx.collegeScope)
        : YDU_EARLY_WARNINGS)
    : [];

  const departmentsWithProtection = scopedDepartments.map((d) => ({
    ...d,
    suspensionDisplay: formatKProtectedCount(d.suspensionCount, k),
    dropoutDisplay: formatKProtectedCount(d.dropoutCount, k),
  }));

  return NextResponse.json({
    meta: YDU_META,
    rlsScope: ctx.collegeScope || '全校（三大學院・10 系所）',
    pdpaPolicy: store.pdpaPolicy,
    departments: departmentsWithProtection,
    annualTrends: YDU_ANNUAL_TRENDS,
    retentionReasons: YDU_RETENTION_REASONS,
    studentOrigins: YDU_STUDENT_ORIGINS,
    earlyWarnings: scopedWarnings,
    earlyWarningBlocked: !ctx.permissions.canViewEarlyWarningList,
    ingestedDatasets: store.ingestedDatasets,
  });
}
