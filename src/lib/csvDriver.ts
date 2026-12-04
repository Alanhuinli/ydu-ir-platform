import {
  AcademicYearTrend,
  DatasetCategory,
  DepartmentTermRecord,
  EarlyWarningTermRecord,
  RetentionReasonTermRecord,
  SemesterCode,
  StudentOriginTermRecord,
} from './types';

function pick(row: Record<string, string | number>, keys: string[]): string {
  for (const k of keys) {
    for (const rk of Object.keys(row)) {
      if (rk.trim().toLowerCase() === k.toLowerCase()) {
        const val = row[rk];
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          return String(val).trim();
        }
      }
    }
  }
  return '';
}

function toNum(raw: string, fallback = 0): number {
  if (!raw) return fallback;
  const cleaned = raw.replace(/[%,\s人件萬]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeCollege(raw: string): '科技創新學院' | '休閒創意學院' | '人文管理學院' {
  if (raw.includes('科技') || raw.includes('工程') || raw.includes('資訊')) return '科技創新學院';
  if (raw.includes('休閒') || raw.includes('創意') || raw.includes('餐旅') || raw.includes('觀光') || raw.includes('時尚')) {
    return '休閒創意學院';
  }
  if (raw.includes('人文') || raw.includes('管理') || raw.includes('幼保') || raw.includes('社工') || raw.includes('行銷')) {
    return '人文管理學院';
  }
  return '科技創新學院';
}

export interface ParsedDashboardPayload {
  departments: DepartmentTermRecord[];
  reasons: RetentionReasonTermRecord[];
  origins: StudentOriginTermRecord[];
  earlyWarnings: EarlyWarningTermRecord[];
  appliedCount: number;
}

/**
 * Extracts live Power BI records directly from already PDPA-sanitized CSV rows.
 * Never invents fake rows; only maps columns present in the uploaded CSV.
 */
export function extractDashboardRecordsFromCsv(params: {
  category: DatasetCategory;
  sanitizedRows: Record<string, string | number>[];
  academicYear: number;
  semester: SemesterCode;
  datasetId: string;
}): ParsedDashboardPayload {
  const { category, sanitizedRows, academicYear, semester, datasetId } = params;
  const departments: DepartmentTermRecord[] = [];
  const reasons: RetentionReasonTermRecord[] = [];
  const origins: StudentOriginTermRecord[] = [];
  const earlyWarnings: EarlyWarningTermRecord[] = [];

  if (category === '各系所校務核心統計') {
    sanitizedRows.forEach((row, idx) => {
      const deptName = pick(row, ['系所', '系所名稱', '學系', '系科', 'department', 'name']);
      if (!deptName) return;
      const collegeRaw = pick(row, ['學院', '所屬學院', 'college']);
      const enrolled = Math.max(0, Math.round(toNum(pick(row, ['在學人數', '在學學生數', '學生人數', '人數', 'enrolled']))));
      const international = Math.max(
        0,
        Math.min(enrolled || 999999, Math.round(toNum(pick(row, ['境外生', '境外學位生', '境外生人數', '外籍生', 'international']))))
      );
      const registrationRate = Math.max(0, Math.min(100, toNum(pick(row, ['新生註冊率', '註冊率', 'registrationRate']))));
      const stabilityRate = Math.max(0, Math.min(100, toNum(pick(row, ['就學穩定率', '穩定率', 'stabilityRate']))));
      const suspensionCount = Math.max(0, Math.round(toNum(pick(row, ['休學人數', '休學', 'suspensionCount']))));
      const dropoutCount = Math.max(0, Math.round(toNum(pick(row, ['退學人數', '退學', 'dropoutCount']))));
      const explicitDropRate = pick(row, ['休退學率', '休退率', 'dropoutRate']);
      const dropoutRate = explicitDropRate
        ? Math.max(0, Math.min(100, toNum(explicitDropRate)))
        : enrolled > 0
        ? Math.round(((suspensionCount + dropoutCount) / enrolled) * 10000) / 100
        : 0;
      const licensePassRate = Math.max(0, Math.min(100, toNum(pick(row, ['證照取得率', '專業證照取得率', '證照率', 'licensePassRate']))));
      const internshipRetentionRate = Math.max(
        0,
        Math.min(100, toNum(pick(row, ['實習留任率', '企業實習留任率', 'internshipRetentionRate'])))
      );
      const employmentRate = Math.max(0, Math.min(100, toNum(pick(row, ['就業升學率', '畢業就業率', '就業率', 'employmentRate']))));
      const studentFacultyRatio = Math.max(0, toNum(pick(row, ['生師比', 'studentFacultyRatio'])));
      const satisfactionScore = Math.max(0, Math.min(5, toNum(pick(row, ['滿意度', '學習滿意度', 'satisfactionScore']))));

      departments.push({
        id: `live-dept-${academicYear}-${semester}-${idx}-${deptName}`,
        academicYear,
        semester,
        sourceDatasetId: datasetId,
        college: normalizeCollege(collegeRaw || deptName),
        name: deptName,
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
        studentFacultyRatio,
        satisfactionScore,
      });
    });
  } else if (category === '休退學原因結構') {
    const temp: { reason: string; suspension: number; dropout: number }[] = [];
    for (const row of sanitizedRows) {
      const reason = pick(row, ['休退學原因', '原因類別', '原因', 'reason']);
      if (!reason) continue;
      const suspension = Math.max(0, Math.round(toNum(pick(row, ['休學人數', '休學', 'suspension']))));
      const dropout = Math.max(0, Math.round(toNum(pick(row, ['退學人數', '退學', 'dropout']))));
      temp.push({ reason, suspension, dropout });
    }
    const grand = temp.reduce((s, r) => s + r.suspension + r.dropout, 0);
    for (const item of temp) {
      reasons.push({
        academicYear,
        semester,
        sourceDatasetId: datasetId,
        reason: item.reason,
        suspension: item.suspension,
        dropout: item.dropout,
        pct: grand > 0 ? Math.round(((item.suspension + item.dropout) / grand) * 10000) / 100 : 0,
      });
    }
  } else if (category === '境內外生源分布') {
    for (const row of sanitizedRows) {
      const region = pick(row, ['生源地區', '地區', '縣市或國別', '國別', '縣市', 'region']);
      if (!region) continue;
      const count = Math.max(0, Math.round(toNum(pick(row, ['學生人數', '人數', 'count']))));
      const rawType = pick(row, ['類別', '生源類別', '身分別', 'type']);
      const type: '本國生' | '境外生' =
        rawType.includes('境外') || rawType.includes('外籍') || rawType.includes('新南向') ? '境外生' : '本國生';
      origins.push({
        academicYear,
        semester,
        sourceDatasetId: datasetId,
        region,
        count,
        type,
      });
    }
  } else if (category === '學生早期預警明細') {
    sanitizedRows.forEach((row, idx) => {
      const dept = pick(row, ['系所', '系所名稱', 'department']);
      if (!dept) return;
      const collegeRaw = pick(row, ['學院', 'college']);
      const anonId = pick(row, ['學號', '匿名代碼', 'anonId']) || `YDU-ANON-ROW${idx + 1}`;
      const maskedName = pick(row, ['學生姓名', '姓名', '遮罩姓名', 'maskedName']) || '已遮罩';
      const grade = pick(row, ['年級', '學制年級', 'grade']) || '未標註';
      const absenceRate = Math.max(0, Math.min(100, toNum(pick(row, ['缺曠率', '缺課率', 'absenceRate']))));
      const midtermFails = Math.max(0, Math.round(toNum(pick(row, ['期中預警科數', '預警科數', '不及格科數', 'midtermFails']))));
      const explicitRisk = pick(row, ['風險分數', 'AI風險分', 'riskScore']);
      const riskScore = explicitRisk
        ? Math.max(0, Math.min(100, Math.round(toNum(explicitRisk))))
        : Math.max(10, Math.min(99, Math.round(absenceRate * 1.6 + midtermFails * 12)));
      const riskLevel: '高風險' | '中風險' | '觀察中' =
        riskScore >= 80 ? '高風險' : riskScore >= 65 ? '中風險' : '觀察中';
      const primaryFactor =
        pick(row, ['主要風險因子', '預警原因', '狀態', 'primaryFactor']) ||
        `缺曠率 ${absenceRate}% / 期中預警 ${midtermFails} 科`;
      const recommendedAction =
        pick(row, ['建議輔導作為', '輔導措施', 'recommendedAction']) ||
        (riskLevel === '高風險'
          ? '請導師與學務處於 7 日內啟動關懷訪談與課業／助學介入'
          : '持續追蹤出席情形並提供課業輔導資源');

      earlyWarnings.push({
        academicYear,
        semester,
        sourceDatasetId: datasetId,
        anonId,
        maskedName,
        college: normalizeCollege(collegeRaw || dept),
        department: dept,
        grade,
        absenceRate,
        midtermFails,
        riskScore,
        riskLevel,
        primaryFactor,
        recommendedAction,
      });
    });
  }

  return {
    departments,
    reasons,
    origins,
    earlyWarnings,
    appliedCount: departments.length + reasons.length + origins.length + earlyWarnings.length,
  };
}

/**
 * Derives school-level AcademicYearTrend strictly from real uploaded departmentSnapshots
 * merged with any manually entered school-level period records (zero fake/demo defaults).
 */
export function computeRealAnnualTrends(
  departmentSnapshots: DepartmentTermRecord[],
  customAnnualTrends: AcademicYearTrend[]
): AcademicYearTrend[] {
  const byYear = new Map<number, AcademicYearTrend>();

  // 1. Seed with any manually registered real period totals
  for (const t of customAnnualTrends || []) {
    byYear.set(t.rocYear, { ...t });
  }

  // 2. Group real departmentSnapshots by academicYear (prefer 'ALL' if present, else latest uploaded semester per dept)
  const yearsFromDepts = Array.from(new Set(departmentSnapshots.map((d) => d.academicYear)));
  for (const yr of yearsFromDepts) {
    const forYear = departmentSnapshots.filter((d) => d.academicYear === yr);
    const hasAll = forYear.some((d) => d.semester === 'ALL');
    let chosen: DepartmentTermRecord[];
    if (hasAll) {
      chosen = forYear.filter((d) => d.semester === 'ALL');
    } else {
      // Combine by department name: latest semester's enrollment/rates, sum suspension+dropout across semesters 1 & 2
      const byDept = new Map<string, DepartmentTermRecord>();
      for (const rec of forYear) {
        const prev = byDept.get(rec.name);
        if (!prev) {
          byDept.set(rec.name, { ...rec });
        } else {
          // If both sem 1 and sem 2 exist, sum suspension & dropout while keeping latest semester's enrolled/rates
          const latest = rec.semester === '2' ? rec : prev;
          byDept.set(rec.name, {
            ...latest,
            suspensionCount: prev.semester !== rec.semester ? prev.suspensionCount + rec.suspensionCount : rec.suspensionCount,
            dropoutCount: prev.semester !== rec.semester ? prev.dropoutCount + rec.dropoutCount : rec.dropoutCount,
          });
        }
      }
      chosen = Array.from(byDept.values());
    }

    const enrolled = chosen.reduce((s, d) => s + d.enrolled, 0);
    const international = chosen.reduce((s, d) => s + d.international, 0);
    const registrationRate =
      enrolled > 0
        ? Math.round((chosen.reduce((s, d) => s + d.registrationRate * d.enrolled, 0) / enrolled) * 100) / 100
        : 0;
    const dayStabilityRate =
      enrolled > 0
        ? Math.round((chosen.reduce((s, d) => s + d.stabilityRate * d.enrolled, 0) / enrolled) * 100) / 100
        : 0;
    const suspensionCount = chosen.reduce((s, d) => s + d.suspensionCount, 0);
    const dropoutCount = chosen.reduce((s, d) => s + d.dropoutCount, 0);
    const existing = byYear.get(yr);
    const hasCustomDeptUpload = chosen.some((d) => !d.sourceDatasetId.startsWith('ds-moe-1063-'));

    byYear.set(yr, {
      rocYear: yr,
      adYear: String(yr + 1911),
      enrolled,
      international,
      registrationRate:
        !hasCustomDeptUpload && existing && existing.registrationRate > 0
          ? existing.registrationRate
          : registrationRate,
      dayStabilityRate:
        !hasCustomDeptUpload && existing && existing.dayStabilityRate > 0
          ? existing.dayStabilityRate
          : dayStabilityRate,
      eveningStabilityRate: existing?.eveningStabilityRate ?? dayStabilityRate,
      suspensionCount:
        !hasCustomDeptUpload && existing && existing.suspensionCount > 0
          ? existing.suspensionCount
          : suspensionCount,
      dropoutCount:
        !hasCustomDeptUpload && existing && existing.dropoutCount > 0
          ? existing.dropoutCount
          : dropoutCount,
      researchProjects: existing?.researchProjects ?? 0,
      industryFundingMillion: existing?.industryFundingMillion ?? 0,
    });
  }

  return Array.from(byYear.values()).sort((a, b) => a.rocYear - b.rocYear);
}

/**
 * Blank Excel-ready (UTF-8 BOM) official CSV templates for campus units.
 */
export const OFFICIAL_CSV_TEMPLATES: Record<
  Exclude<DatasetCategory, '其他校務資料集'>,
  { fileName: string; headers: string; description: string; drivesCharts: string }
> = {
  各系所校務核心統計: {
    fileName: '育達IR_01_各系所校務核心統計範本.csv',
    headers:
      '學院,系所,在學人數,境外生,新生註冊率,就學穩定率,休學人數,退學人數,證照取得率,實習留任率,就業升學率,生師比,滿意度',
    description: '教務處／國際處／各院系定期匯入，直接驅動全站 6 大 KPI、歷年趨勢、三大學院佔比、六維健康雷達、四象限預警與績效計分卡。',
    drivesCharts: '校務總覽 KPI・歷年趨勢・學院佔比・雷達圖・四象限矩陣・績效計分卡・AI 診斷',
  },
  休退學原因結構: {
    fileName: '育達IR_02_休退學原因結構範本.csv',
    headers: '休退學原因,休學人數,退學人數',
    description: '教務處註冊組／學務處定期匯入各學期休學與退學原因統計，直接驅動休退學原因堆疊橫條圖。',
    drivesCharts: '休退學主要原因結構橫條圖',
  },
  境內外生源分布: {
    fileName: '育達IR_03_境內外生源分布範本.csv',
    headers: '生源地區,人數,類別',
    description: '招生處／國際處定期匯入（類別填寫「本國生」或「境外生」），直接驅動境內外生源分布圖。',
    drivesCharts: '境內縣市與境外生源分佈橫條圖',
  },
  學生早期預警明細: {
    fileName: '育達IR_04_學生早期預警明細範本.csv',
    headers: '學號,學生姓名,身分證字號,聯絡手機,學院,系所,年級,缺曠率,期中預警科數,主要風險因子,建議輔導作為',
    description: '教務處／學務處匯入期中預警與缺曠明細；入庫前強制於伺服器端完成學號 SHA-256 匿名化、姓名遮罩與身分證／手機剝離。',
    drivesCharts: 'AI 早期休退學高風險個案預警清單（PDPA 去識別化）',
  },
};
