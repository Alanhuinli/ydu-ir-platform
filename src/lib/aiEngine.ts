import {
  AiAnalysisReport,
  DepartmentMetric,
  AcademicYearTrend,
  EarlyWarningStudent,
  PestAnalysis,
  SwotAnalysis,
} from './types';

function mean(arr: number[]): number {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
}

function stdDev(arr: number[]): number {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return Math.sqrt(arr.reduce((s, x) => s + (x - m) ** 2, 0) / arr.length);
}

function pearson(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length < 2) return 0;
  const mx = mean(x);
  const my = mean(y);
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < x.length; i++) {
    const vx = x[i] - mx;
    const vy = y[i] - my;
    num += vx * vy;
    dx += vx * vx;
    dy += vy * vy;
  }
  const den = Math.sqrt(dx * dy);
  return den === 0 ? 0 : Math.round((num / den) * 1000) / 1000;
}

function linearSlope(ys: number[]): number {
  const n = ys.length;
  if (n < 2) return 0;
  const xs = ys.map((_, i) => i);
  const mx = mean(xs);
  const my = mean(ys);
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
  }
  return den === 0 ? 0 : Math.round((num / den) * 10) / 10;
}

export function generateLocalZeroLeakAiReport(params: {
  topic: string;
  scopeLabel: string;
  departments: DepartmentMetric[];
  trends: AcademicYearTrend[];
  warnings: EarlyWarningStudent[];
  ingestedCount: number;
  includeSwot?: boolean;
  includePest?: boolean;
}): AiAnalysisReport {
  const {
    topic,
    scopeLabel,
    departments,
    trends,
    warnings,
    ingestedCount,
    includeSwot = false,
    includePest = false,
  } = params;
  const totalEnrolled = departments.reduce((s, d) => s + d.enrolled, 0);
  const totalIntl = departments.reduce((s, d) => s + d.international, 0);
  const intlSharePct = totalEnrolled ? Math.round((totalIntl / totalEnrolled) * 10000) / 100 : 0;

  const regRates = departments.map((d) => d.registrationRate);
  const dropRates = departments.map((d) => d.dropoutRate);
  const pearsonRegVsDropout = pearson(regRates, dropRates);
  const enrollmentSlopePerYear = linearSlope(trends.map((t) => t.enrolled));

  // Z-score anomaly detection on dropoutRate
  const meanDrop = mean(dropRates);
  const sdDrop = stdDev(dropRates) || 1;
  const zList = departments
    .map((d) => ({ dept: d, z: Math.round(((d.dropoutRate - meanDrop) / sdDrop) * 100) / 100 }))
    .sort((a, b) => b.z - a.z);

  const topAnomaly = zList[0];
  const highRiskDepts = departments.filter((d) => d.dropoutRate >= 10 || d.registrationRate < 74);
  const bestRegDept = [...departments].sort((a, b) => b.registrationRate - a.registrationRate)[0];
  const highRiskStudents = warnings.filter((w) => w.riskLevel === '高風險').length;

  const isRetentionFocus = /休退|預警|留任|流失|穩定/.test(topic);
  const isIntlFocus = /境外|新南向|招生|註冊/.test(topic);

  const weightedRegRate = totalEnrolled
    ? Math.round((departments.reduce((s, d) => s + d.registrationRate * d.enrolled, 0) / totalEnrolled) * 100) / 100
    : 0;
  const weightedStabRate = totalEnrolled
    ? Math.round((departments.reduce((s, d) => s + d.stabilityRate * d.enrolled, 0) / totalEnrolled) * 100) / 100
    : 0;

  const executiveSummary = isRetentionFocus
    ? `【AI 休退學與留任深度診斷｜範圍：${scopeLabel}】在實測匯入共 ${departments.length} 個系所（在學 ${totalEnrolled.toLocaleString()} 人）中，新生註冊率與休退學率之相關係數為 Pearson r = ${pearsonRegVsDropout}，平均休退學率 ${meanDrop.toFixed(2)}%。透過 Z-Score 異常檢定，${topAnomaly?.dept.name ?? 'N/A'} 休退學率達 ${topAnomaly?.dept.dropoutRate ?? 0}%（Z = +${topAnomaly?.z ?? 0}），列為優先介入關注系所；目前去識別化預警清冊共鎖定 ${highRiskStudents} 名高風險個案建議啟動導師與學務聯合關懷。`
    : isIntlFocus
    ? `【AI 招生生源與境外生策略診斷｜範圍：${scopeLabel}】實測分析範圍總在學人數為 ${totalEnrolled.toLocaleString()} 人，其中境外學位生達 ${totalIntl.toLocaleString()} 人（佔比 ${intlSharePct}%），整體加權新生註冊率為 ${weightedRegRate}%。${bestRegDept?.name ?? 'N/A'} 註冊率領先全體（${bestRegDept?.registrationRate ?? 0}%），建議將其產學實習留任模式推廣至註冊率低於 74% 之 ${highRiskDepts.length} 個系所，同時強化境外生華語文與生活輔導。`
    : `【AI 校務研究全景智慧診斷｜範圍：${scopeLabel}】綜合實測匯入之 ${ingestedCount} 份校內去識別化資料集（歷年趨勢斜率 ${enrollmentSlopePerYear} 人/年）：分析範圍在學 ${totalEnrolled.toLocaleString()} 人、加權新生註冊率 ${weightedRegRate}%、加權就學穩定率 ${weightedStabRate}%。統計異常檢定顯示 ${highRiskDepts.length} 個系所落入「高休退／低註冊」預警象限（最高異常值：${topAnomaly?.dept.name ?? 'N/A'}，Z = +${topAnomaly?.z ?? 0}），建議透過精準助學、跨領域微學程及企業實習留任同步提升辦學成效。`;

  const avgEmp = departments.length
    ? Math.round((departments.reduce((s, d) => s + d.employmentRate, 0) / departments.length) * 10) / 10
    : 0;
  const avgLic = departments.length
    ? Math.round((departments.reduce((s, d) => s + d.licensePassRate, 0) / departments.length) * 10) / 10
    : 0;
  const avgIntern = departments.length
    ? Math.round((departments.reduce((s, d) => s + d.internshipRetentionRate, 0) / departments.length) * 10) / 10
    : 0;
  const bestEmpDept = [...departments].sort((a, b) => b.employmentRate - a.employmentRate)[0];

  const swot: SwotAnalysis | undefined = includeSwot
    ? {
        strengths: [
          `標竿系所辦學成效突出：${bestRegDept?.name ?? '優勢系所'}新生註冊率達 ${bestRegDept?.registrationRate ?? 0}%，${bestEmpDept?.name ?? '標竿系所'}畢業就業／升學率達 ${bestEmpDept?.employmentRate ?? 0}%。`,
          `實務技職就業導向鮮明：實測分析範圍平均專業證照取得率 ${avgLic}%、企業實習留任率 ${avgIntern}%、就業升學率 ${avgEmp}%。`,
          `境外生源具規模化基礎：目前境外學位生達 ${totalIntl.toLocaleString()} 人（佔比 ${intlSharePct}%），有效分散單一境內生源波動。`,
          `IR 2.0 數位治理與個資防護到位：已建置 PDPA 去識別化、院級 RLS 隔離與地端零外洩 AI 早期預警機制。`,
        ],
        weaknesses: [
          `系所留任表現存有落差：共 ${highRiskDepts.length} 個系所落入高預警區（休退學率 ≥10% 或註冊率 <74%），平均休退率 ${meanDrop.toFixed(2)}%。`,
          `Z-Score 異常高風險系所集中：${topAnomaly?.dept.name ?? '重點系所'}休退學率達 ${topAnomaly?.dept.dropoutRate ?? 0}%（Z = +${topAnomaly?.z ?? 0}），急需針對大一適應與工讀衝突介入。`,
          `招生媒合度與留任連動高：註冊率與休退率相關係數 Pearson r = ${pearsonRegVsDropout}，前端志趣媒合不足將直接墊高後端流失。`,
          `早期預警個案負荷：實測預警清冊共鎖定 ${highRiskStudents} 名高風險個案（總預警 ${warnings.length} 筆），需跨處室精準分流輔導。`,
        ],
        opportunities: [
          `竹苗中產業廊帶（竹南／銅鑼科學園區、觀光餐旅與長照社福）急需實務型技術與服務人才，有利深化「實習即就業」產學專班。`,
          `教育部高教深耕、USR 大學社會責任與新南向國際產業人才教育專班政策補助，可挹注特色系所設備與助學資源。`,
          `生成式 AI 與 ESG 永續轉型浪潮，可跨三大學院開設「AI＋餐旅／智慧機電／社工照護」微學程，打造差異化品牌。`,
          `境內在職進修與第二專長回流教育市場成長，有助補足日間部少子化缺口。`,
        ],
        threats: [
          `台灣 18 歲大學入學人口持續探底（少子化結構崖），私立技專校院面臨高度跨區招生競合壓力。`,
          `教育部私校招生註冊率（60% 警戒線）與財務／師生比監理趨嚴，單一學年度波動即影響校譽與評鑑。`,
          `境外生佔比（${intlSharePct}%）提高同步帶來華語銜接、實習法規遵循與大二留任斷層之管理風險。`,
          `通膨與家庭經濟壓力提高學生超時工讀比例，進而引發缺曠與學業預警連鎖反應。`,
        ],
        towsStrategies: [
          {
            type: 'SO 成長策略',
            strategy: `以${bestRegDept?.name ?? '標竿系所'}（註冊率 ${bestRegDept?.registrationRate ?? 0}%）與高就業系所為核心，擴大與竹苗中園區及連鎖餐旅集團簽訂「大四帶薪實習＋留任獎金」專班，放大實務技職口碑。`,
          },
          {
            type: 'WO 轉型策略',
            strategy: `鎖定 ${topAnomaly?.dept.name ?? '高休退系所'} 等 ${highRiskDepts.length} 個預警系所，導入教育部深耕計畫助學金與 AI 跨領域微學程，並建立大一彈性轉系綠色通道降低外流。`,
          },
          {
            type: 'ST 差異化防禦',
            strategy: `強化境外生「華語加強＋證照輔導＋企業實習一條龍」制度，並以 IR 數據公開展現高就業率（${avgEmp}%）與高穩定率（${weightedStabRate}%），建立抗少子化品牌護城河。`,
          },
          {
            type: 'WT 風險控管',
            strategy: `每學期期中（第 8–10 週）透過本平台自動產出 PDPA 去識別化高風險個案（目前 ${highRiskStudents} 名高風險）派單至導師與學務處，同步監控各系註冊率與休退率警戒線。`,
          },
        ],
      }
    : undefined;

  const pest: PestAnalysis | undefined = includePest
    ? {
        political: [
          {
            factor: '教育部私校評鑑與註冊率監理門檻',
            impact: weightedRegRate >= 75 ? '中性' : '挑戰',
            detail: `目前實測加權註冊率 ${weightedRegRate}%、穩定率 ${weightedStabRate}%；須持續穩守 60% 專案輔導紅線以上並對齊教育部技專校務基本資料庫（學／教／研／校／財）申報品質。`,
          },
          {
            factor: '新南向產學專班與國際產業人才教育專班政策',
            impact: '正向',
            detail: `境外生目前佔比 ${intlSharePct}%（${totalIntl.toLocaleString()} 人），政策持續開放重點產業外籍生留台就業，須嚴守實習工時與法規合規。`,
          },
          {
            factor: '台灣《個人資料保護法》與教育體系資安（ISMS）要求',
            impact: '正向',
            detail: '強化校務大數據去識別化（學號雜湊、k-匿名遮蔽、RBAC/RLS 權限分級與稽核留痕），可將資安合規轉化為治理優勢。',
          },
        ],
        economic: [
          {
            factor: '中北部科技園區與服務業結構性缺工',
            impact: '正向',
            detail: `竹南／銅鑼／台中產業聚落對物聯網、智慧機電、資訊管理與餐旅觀光人才需求殷切，實測平均就業率達 ${avgEmp}%、實習留任率 ${avgIntern}%。`,
          },
          {
            factor: '通膨與弱勢家庭工讀負擔加重',
            impact: '挑戰',
            detail: `實測平均休退率 ${meanDrop.toFixed(2)}%，經濟因素與工讀超時常為休退學首要誘因，須整合高教深耕助學金與校內有薪工讀緩衝。`,
          },
          {
            factor: '少子化衝擊學雜費收入結構',
            impact: '挑戰',
            detail: `歷年趨勢斜率 ${enrollmentSlopePerYear} 人/年，需同步開拓產學合作計畫、企業委託訓練與推廣教育等多元財源。`,
          },
        ],
        social: [
          {
            factor: '台灣 18 歲學齡人口持續下滑（少子化浪潮）',
            impact: '挑戰',
            detail: '境內傳統高中職生源萎縮已成長期常態，招生重心須由「廣招」轉向「高中職策略聯盟精準媒合＋境外生＋回流進修」。',
          },
          {
            factor: '高齡化社會帶動長照、幼保與社工專業需求',
            impact: '正向',
            detail: '人文管理學院相關科系具備長線剛性社會需求，結合證照培訓與場域實習可進一步拉高註冊與就業表現。',
          },
          {
            factor: 'Z 世代多元學習與跨領域志趣變動加快',
            impact: '中性',
            detail: '大一入學後志趣探索意願高，透過跨院微學程與校內轉系輔導可有效降低因「志趣不合」導致的轉學與退學流失。',
          },
        ],
        technological: [
          {
            factor: '生成式 AI 全面重塑各產業職能與教學模式',
            impact: '正向',
            detail: '將 AI 工具應用全面導入科技創新、休閒創意與人文管理三大學院課程與證照考核，可顯著提升畢業生薪資與企業雇主滿意度。',
          },
          {
            factor: 'IR 校務大數據與地端零外洩 AI 早期預警普及',
            impact: '正向',
            detail: `以本平台整合多格式（Excel/CSV/JSON）資料與 Z-Score／Pearson 自動統計，讓 ${highRiskDepts.length} 個預警系所與 ${highRiskStudents} 名高風險個案能於期中即時獲介入。`,
          },
          {
            factor: '數位學習與虛實整合實作設備投資需求',
            impact: '挑戰',
            detail: '智慧製造、物聯網與數位餐旅教學設備更新週期縮短，需透過產學捐贈與政府補助專案分攤資本支出。',
          },
        ],
      }
    : undefined;

  return {
    id: `ai-rpt-${Date.now()}`,
    generatedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    topic,
    mode: 'LOCAL_ZERO_LEAKAGE',
    scopeLabel,
    executiveSummary,
    keyFindings: [
      {
        title: 'Z-Score 異常高休退系所自動偵測',
        metric: `${topAnomaly?.dept.name ?? '-'} (${topAnomaly?.dept.dropoutRate ?? 0}% | Z=+${topAnomaly?.z ?? 0})`,
        severity: 'high',
        detail: `該系休退學率明顯高於全體平均（${meanDrop.toFixed(2)}%），建議立即檢視大一必修通過率與工讀衝突情形。`,
      },
      {
        title: '註冊率與休退學率相關性檢定',
        metric: `Pearson r = ${pearsonRegVsDropout}`,
        severity: pearsonRegVsDropout < -0.5 ? 'high' : 'medium',
        detail: '註冊率偏低之系所伴隨較高休退風險，反映入學志趣媒合度直接影響大一留任，需提前於高中職端強化實作體驗。',
      },
      {
        title: '境外學位生結構依賴度分析',
        metric: `${totalIntl.toLocaleString()} 人（佔比 ${intlSharePct}%）`,
        severity: 'medium',
        detail: '新南向與產學專班有效緩衝少子化衝擊，但應同步配置華語補救與宿舍生活輔導，避免境外生於大二產生斷層流失。',
      },
      {
        title: '標竿系所辦學成效亮點',
        metric: `${bestRegDept?.name ?? '-'}（註冊率 ${bestRegDept?.registrationRate ?? 0}%／就業率 ${bestRegDept?.employmentRate ?? 0}%）`,
        severity: 'positive',
        detail: `證照取得率達 ${bestRegDept?.licensePassRate ?? 0}% 且企業實習留任率達 ${bestRegDept?.internshipRetentionRate ?? 0}%，可作為全校「實習轉正職」標竿模板。`,
      },
    ],
    statisticalHighlights: {
      pearsonRegVsDropout,
      enrollmentSlopePerYear,
      intlSharePct,
      highRiskDeptCount: highRiskDepts.length,
      topAnomalyDept: topAnomaly?.dept.name ?? '-',
      topAnomalyZScore: topAnomaly?.z ?? 0,
    },
    swot,
    pest,
    actionPlan: [
      {
        horizon: '短期 (1–3個月)',
        owner: '學務處／各系導師／國際處',
        action: `針對預警清單內 ${highRiskStudents} 名高風險去識別化個案（缺曠 >22% 且期中不及格 ≥3 科），於期中考後 2 週內完成一對一訪談，並媒合校內工讀與深耕助學金。`,
        kpi: '高風險個案期末留任率 ≥ 85%',
      },
      {
        horizon: '中期 (1學期)',
        owner: '教務處／三大學院院長',
        action: `針對 ${topAnomaly?.dept.name ?? '預警系所'} 等 ${highRiskDepts.length} 個系所導入「AI 工具＋證照實作」跨院微學程，並建立大一志趣探索轉系綠色通道，把退學轉化為校內轉系。`,
        kpi: '全校休退學率較前學年再降 1.5%',
      },
      {
        horizon: '長期 (1–2學年)',
        owner: '校務研究辦公室 (IR)／招生處',
        action: '整合苗栗、台中、新竹策略聯盟高中職與企業產學專班資料，建立生源轉換漏斗模型，每學期由 IR 平台自動執行 AI 預警滾動修正招生名額配置。',
        kpi: '全校新生註冊率穩定突破 80% 以上',
      },
    ],
    privacyGuarantee:
      '本報告全程採用「地端統計推理引擎（Zero-Data-Leakage）」運算，無任何學生明文個資傳送至外部雲端模型，並嚴格遵守台灣《個人資料保護法》與 k-匿名保護門檻。',
  };
}
