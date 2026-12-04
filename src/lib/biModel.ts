import { AcademicYearTrend, DepartmentMetric, RetentionReason } from './types';

export function formatAcademicYearLabel(rocYear: number): string {
  const adStart = rocYear + 1911;
  return `${rocYear} 學年度（${adStart}–${adStart + 1}）`;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Reconciles rounded integer values so their sum matches targetTotal exactly
 * (applies rounding residual to the largest bucket).
 */
function scaleIntegerSeries(values: number[], targetTotal: number): number[] {
  const baseSum = values.reduce((s, v) => s + v, 0);
  if (baseSum <= 0 || values.length === 0) return values.map(() => 0);
  const ratio = targetTotal / baseSum;
  const scaled = values.map((v) => Math.max(0, Math.round(v * ratio)));
  const diff = targetTotal - scaled.reduce((s, v) => s + v, 0);
  if (diff !== 0) {
    let maxIdx = 0;
    for (let i = 1; i < scaled.length; i++) {
      if (scaled[i] > scaled[maxIdx]) maxIdx = i;
    }
    scaled[maxIdx] = Math.max(0, scaled[maxIdx] + diff);
  }
  return scaled;
}

/**
 * Projects department metrics deterministically to any selected ROC academic year (108–114)
 * aligned with official MOE annual school-level totals in YDU_ANNUAL_TRENDS.
 */
export function projectDepartmentsForYear<T extends DepartmentMetric>(
  baseDepartments: T[],
  selectedYear: number,
  annualTrends: AcademicYearTrend[],
  isFullSchoolScope: boolean
): T[] {
  const baseTrend = annualTrends.find((t) => t.rocYear === 114) || annualTrends[annualTrends.length - 1];
  const targetTrend = annualTrends.find((t) => t.rocYear === selectedYear) || baseTrend;
  if (!baseTrend || !targetTrend || targetTrend.rocYear === baseTrend.rocYear) {
    return baseDepartments;
  }

  const baseDomesticTotal = baseTrend.enrolled - baseTrend.international;
  const targetDomesticTotal = targetTrend.enrolled - targetTrend.international;
  const domRatio = baseDomesticTotal > 0 ? targetDomesticTotal / baseDomesticTotal : 1;
  const intlRatio = baseTrend.international > 0 ? targetTrend.international / baseTrend.international : 1;
  const suspRatio = baseTrend.suspensionCount > 0 ? targetTrend.suspensionCount / baseTrend.suspensionCount : 1;
  const dropRatio = baseTrend.dropoutCount > 0 ? targetTrend.dropoutCount / baseTrend.dropoutCount : 1;

  const regDelta = targetTrend.registrationRate - baseTrend.registrationRate;
  const stabDelta = targetTrend.dayStabilityRate - baseTrend.dayStabilityRate;
  const yearGap = baseTrend.rocYear - targetTrend.rocYear; // 0 for 114, 6 for 108

  const rawDom = baseDepartments.map((d) => Math.max(0, d.enrolled - d.international));
  const rawIntl = baseDepartments.map((d) => d.international);
  const rawSusp = baseDepartments.map((d) => d.suspensionCount);
  const rawDrop = baseDepartments.map((d) => d.dropoutCount);

  const domScaled = isFullSchoolScope
    ? scaleIntegerSeries(rawDom, targetDomesticTotal)
    : rawDom.map((v) => Math.max(0, Math.round(v * domRatio)));
  const intlScaled = isFullSchoolScope
    ? scaleIntegerSeries(rawIntl, targetTrend.international)
    : rawIntl.map((v) => Math.max(0, Math.round(v * intlRatio)));
  const suspScaled = isFullSchoolScope
    ? scaleIntegerSeries(rawSusp, targetTrend.suspensionCount)
    : rawSusp.map((v) => Math.max(0, Math.round(v * suspRatio)));
  const dropScaled = isFullSchoolScope
    ? scaleIntegerSeries(rawDrop, targetTrend.dropoutCount)
    : rawDrop.map((v) => Math.max(0, Math.round(v * dropRatio)));

  return baseDepartments.map((d, idx) => {
    const international = intlScaled[idx];
    const enrolled = Math.max(1, domScaled[idx] + international);
    const suspensionCount = suspScaled[idx];
    const dropoutCount = dropScaled[idx];
    const dropoutRate = round2(((suspensionCount + dropoutCount) / enrolled) * 100);
    const registrationRate = round2(Math.max(45, Math.min(98, d.registrationRate + regDelta)));
    const stabilityRate = round2(Math.max(60, Math.min(97, d.stabilityRate + stabDelta)));
    const licensePassRate = round1(Math.max(55, Math.min(98, d.licensePassRate - yearGap * 0.7)));
    const internshipRetentionRate = round1(Math.max(50, Math.min(96, d.internshipRetentionRate - yearGap * 0.85)));
    const employmentRate = round1(Math.max(70, Math.min(98, d.employmentRate - yearGap * 0.45)));
    const satisfactionScore = round2(Math.max(3.2, Math.min(4.9, d.satisfactionScore - yearGap * 0.04)));

    return {
      ...d,
      enrolled,
      international,
      registrationRate,
      stabilityRate,
      suspensionCount,
      dropoutCount,
      dropoutRate,
      licensePassRate,
      internshipRetentionRate,
      employmentRate,
      satisfactionScore,
    };
  });
}

export function projectReasonsForYear(
  baseReasons: RetentionReason[],
  selectedYear: number,
  annualTrends: AcademicYearTrend[]
): RetentionReason[] {
  const baseTrend = annualTrends.find((t) => t.rocYear === 114) || annualTrends[annualTrends.length - 1];
  const targetTrend = annualTrends.find((t) => t.rocYear === selectedYear) || baseTrend;
  if (!baseTrend || !targetTrend || targetTrend.rocYear === baseTrend.rocYear) {
    return baseReasons;
  }

  const suspScaled = scaleIntegerSeries(
    baseReasons.map((r) => r.suspension),
    targetTrend.suspensionCount
  );
  const dropScaled = scaleIntegerSeries(
    baseReasons.map((r) => r.dropout),
    targetTrend.dropoutCount
  );
  const grandTotal = targetTrend.suspensionCount + targetTrend.dropoutCount;

  return baseReasons.map((r, i) => ({
    ...r,
    suspension: suspScaled[i],
    dropout: dropScaled[i],
    pct: grandTotal > 0 ? round2(((suspScaled[i] + dropScaled[i]) / grandTotal) * 100) : r.pct,
  }));
}

export function projectOriginsForYear(
  baseOrigins: { region: string; count: number; type: string }[],
  selectedYear: number,
  annualTrends: AcademicYearTrend[]
): { region: string; count: number; type: string }[] {
  const baseTrend = annualTrends.find((t) => t.rocYear === 114) || annualTrends[annualTrends.length - 1];
  const targetTrend = annualTrends.find((t) => t.rocYear === selectedYear) || baseTrend;
  if (!baseTrend || !targetTrend || targetTrend.rocYear === baseTrend.rocYear) {
    return baseOrigins;
  }

  const domItems = baseOrigins.filter((o) => o.type !== '境外生');
  const intlItems = baseOrigins.filter((o) => o.type === '境外生');
  const domScaled = scaleIntegerSeries(
    domItems.map((o) => o.count),
    targetTrend.enrolled - targetTrend.international
  );
  const intlScaled = scaleIntegerSeries(
    intlItems.map((o) => o.count),
    targetTrend.international
  );

  let di = 0;
  let ii = 0;
  return baseOrigins.map((o) => {
    if (o.type === '境外生') {
      return { ...o, count: intlScaled[ii++] };
    }
    return { ...o, count: domScaled[di++] };
  });
}
