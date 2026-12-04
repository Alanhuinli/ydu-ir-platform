import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/authServer';
import { formatKProtectedCount, ROLE_PERMISSIONS } from '@/lib/security';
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
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ error: '未登入或憑證已逾時，請重新登入' }, { status: 401 });
  }

  const store = getStore();
  const perms = ROLE_PERMISSIONS[session.role];
  const k = store.pdpaPolicy.kAnonymityThreshold;

  // Row-Level Security (RLS): DEAN_CHAIR only receives departments & early warnings of their assigned college
  const scopedDepartments = session.collegeScope
    ? YDU_DEPARTMENTS.filter((d) => d.college === session.collegeScope)
    : YDU_DEPARTMENTS;

  const scopedWarnings = perms.canViewEarlyWarningList
    ? (session.collegeScope
        ? YDU_EARLY_WARNINGS.filter((w) => w.college === session.collegeScope)
        : YDU_EARLY_WARNINGS
      ).map((w) => ({
        ...w,
        maskedName: store.pdpaPolicy.maskStudentNames ? w.maskedName : w.maskedName,
      }))
    : [];

  // Apply k-anonymity formatting preview for small counts
  const departmentsWithProtection = scopedDepartments.map((d) => ({
    ...d,
    suspensionDisplay: formatKProtectedCount(d.suspensionCount, k),
    dropoutDisplay: formatKProtectedCount(d.dropoutCount, k),
  }));

  return NextResponse.json({
    meta: YDU_META,
    rlsScope: session.collegeScope || '全校（三大學院・10 系所）',
    pdpaPolicy: store.pdpaPolicy,
    departments: departmentsWithProtection,
    annualTrends: YDU_ANNUAL_TRENDS,
    retentionReasons: YDU_RETENTION_REASONS,
    studentOrigins: YDU_STUDENT_ORIGINS,
    earlyWarnings: scopedWarnings,
    earlyWarningBlocked: !perms.canViewEarlyWarningList,
    ingestedDatasets: store.ingestedDatasets,
  });
}
