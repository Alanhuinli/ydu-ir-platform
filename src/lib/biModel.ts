import {
  DepartmentTermRecord,
  EarlyWarningTermRecord,
  RetentionReason,
  RetentionReasonTermRecord,
  SemesterCode,
  StudentOriginTermRecord,
} from './types';

export function formatAcademicYearLabel(rocYear: number): string {
  const adStart = rocYear + 1911;
  return `${rocYear} 學年度（${adStart}–${adStart + 1}）`;
}

export function formatSemesterLabel(semester: SemesterCode): string {
  if (semester === '1') return '第1學期（上・10/15基準）';
  if (semester === '2') return '第2學期（下・3/15基準）';
  return '全學年彙總';
}

export function formatPeriodShortTag(rocYear: number, semester: SemesterCode): string {
  if (semester === 'ALL') return `${rocYear}學年`;
  return `${rocYear}-${semester}學期`;
}

/**
 * Selects strictly REAL uploaded department records for the given (academicYear, semester).
 * Zero fake/simulated scaling: if a term has no uploaded CSV, returns [].
 */
export function selectRealDepartments<T extends DepartmentTermRecord>(
  snapshots: T[],
  selectedYear: number | null,
  selectedSemester: SemesterCode
): T[] {
  if (selectedYear === null) return [];
  const forYear = snapshots.filter((d) => d.academicYear === selectedYear);
  if (forYear.length === 0) return [];

  if (selectedSemester !== 'ALL') {
    return forYear.filter((d) => d.semester === selectedSemester);
  }

  // For 'ALL' (全學年): prefer explicitly uploaded 'ALL' snapshot if present,
  // otherwise combine real '1' and '2' semester snapshots per department without inventing numbers.
  const allExplicit = forYear.filter((d) => d.semester === 'ALL');
  if (allExplicit.length > 0) return allExplicit;

  const byDept = new Map<string, T>();
  for (const rec of forYear) {
    const prev = byDept.get(rec.name);
    if (!prev) {
      byDept.set(rec.name, { ...rec });
    } else {
      const latest = rec.semester === '2' ? rec : prev;
      const sumSusp = prev.semester !== rec.semester ? prev.suspensionCount + rec.suspensionCount : rec.suspensionCount;
      const sumDrop = prev.semester !== rec.semester ? prev.dropoutCount + rec.dropoutCount : rec.dropoutCount;
      const dropRate =
        latest.enrolled > 0 ? Math.round(((sumSusp + sumDrop) / latest.enrolled) * 10000) / 100 : latest.dropoutRate;
      byDept.set(rec.name, {
        ...latest,
        suspensionCount: sumSusp,
        dropoutCount: sumDrop,
        dropoutRate: dropRate,
      });
    }
  }
  return Array.from(byDept.values());
}

export function selectRealReasons(
  snapshots: RetentionReasonTermRecord[],
  selectedYear: number | null,
  selectedSemester: SemesterCode
): RetentionReason[] {
  if (selectedYear === null) return [];
  const forYear = snapshots.filter((r) => r.academicYear === selectedYear);
  if (forYear.length === 0) return [];

  if (selectedSemester !== 'ALL') {
    return forYear.filter((r) => r.semester === selectedSemester);
  }

  const allExplicit = forYear.filter((r) => r.semester === 'ALL');
  if (allExplicit.length > 0) return allExplicit;

  const byReason = new Map<string, { reason: string; suspension: number; dropout: number }>();
  for (const r of forYear) {
    const prev = byReason.get(r.reason);
    if (!prev) {
      byReason.set(r.reason, { reason: r.reason, suspension: r.suspension, dropout: r.dropout });
    } else {
      prev.suspension += r.suspension;
      prev.dropout += r.dropout;
    }
  }
  const items = Array.from(byReason.values());
  const grand = items.reduce((s, x) => s + x.suspension + x.dropout, 0);
  return items.map((x) => ({
    ...x,
    pct: grand > 0 ? Math.round(((x.suspension + x.dropout) / grand) * 10000) / 100 : 0,
  }));
}

export function selectRealOrigins(
  snapshots: StudentOriginTermRecord[],
  selectedYear: number | null,
  selectedSemester: SemesterCode
): { region: string; count: number; type: string }[] {
  if (selectedYear === null) return [];
  const forYear = snapshots.filter((o) => o.academicYear === selectedYear);
  if (forYear.length === 0) return [];

  if (selectedSemester !== 'ALL') {
    return forYear.filter((o) => o.semester === selectedSemester);
  }

  const allExplicit = forYear.filter((o) => o.semester === 'ALL');
  if (allExplicit.length > 0) return allExplicit;

  // Prefer semester 1 (Fall enrollment baseline) if both exist, else semester 2
  const sem1 = forYear.filter((o) => o.semester === '1');
  return sem1.length > 0 ? sem1 : forYear;
}

export function selectRealWarnings(
  snapshots: EarlyWarningTermRecord[],
  selectedYear: number | null,
  selectedSemester: SemesterCode
): EarlyWarningTermRecord[] {
  if (selectedYear === null) return [];
  return snapshots.filter((w) => {
    if (w.academicYear !== selectedYear) return false;
    if (selectedSemester !== 'ALL' && w.semester !== selectedSemester) return false;
    return true;
  });
}
