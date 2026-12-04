// REAL LEGACY QLIKVIEW IR DATA (http://bi.ydu.edu.tw/qlikview/index.htm — 休退學狀況分析.qvw & 校務研究分析.qvw)
// Strictly deduplicated against MOE UDB (110–114) using canonical 'ds-qv-ydu-*' IDs and non-overlapping years (104, 109).

import {
  AcademicYearTrend,
  IngestedDataset,
  KnowledgeDocument,
  StudentOriginTermRecord,
} from './types';

export const QLIK_YDU_SEED_VERSION = 'qlik-bi-ydu-20261204-v1';

// Non-overlapping historical years from QlikView (110-114 are governed by official MOE UDB seed)
export const QLIK_HISTORICAL_TRENDS: AcademicYearTrend[] = [
  {
    rocYear: 104,
    adYear: '2015',
    enrolled: 5525, // 104-1 在學人數 5,525 (104-2 為 5,077；全學年累積學籍人次 6,703)
    international: 0,
    registrationRate: 0,
    dayStabilityRate: 0,
    eveningStabilityRate: 0,
    suspensionCount: 0,
    dropoutCount: 1066, // 104學年退學總人數 1,066 人 (104-1 退學率 11.46%、104-2 退學率 9.53%)
    researchProjects: 0,
    industryFundingMillion: 0,
  },
  {
    rocYear: 109,
    adYear: '2020',
    enrolled: 4533, // 校務研究分析.qvw 109學年總人數 4,533 人 (女 50.94% / 男 49.06%)
    international: 0,
    registrationRate: 0,
    dayStabilityRate: 0,
    eveningStabilityRate: 0,
    suspensionCount: 0,
    dropoutCount: 0,
    researchProjects: 0,
    industryFundingMillion: 0,
  },
];

// 109 學年度真實戶籍縣市生源分布（依 校務研究分析.qvw 109學年總人數 4,533 人 × 戶籍地分布比率）
export const QLIK_ORIGIN_SNAPSHOTS: StudentOriginTermRecord[] = [
  {
    academicYear: 109,
    semester: 'ALL',
    sourceDatasetId: 'ds-qv-ydu-origin-109',
    region: '苗栗縣',
    count: 2579, // 56.89%
    type: '本國生',
  },
  {
    academicYear: 109,
    semester: 'ALL',
    sourceDatasetId: 'ds-qv-ydu-origin-109',
    region: '臺中市',
    count: 464, // 10.23%
    type: '本國生',
  },
  {
    academicYear: 109,
    semester: 'ALL',
    sourceDatasetId: 'ds-qv-ydu-origin-109',
    region: '桃園市',
    count: 445, // 9.81%
    type: '本國生',
  },
  {
    academicYear: 109,
    semester: 'ALL',
    sourceDatasetId: 'ds-qv-ydu-origin-109',
    region: '新北市',
    count: 277, // 6.10%
    type: '本國生',
  },
  {
    academicYear: 109,
    semester: 'ALL',
    sourceDatasetId: 'ds-qv-ydu-origin-109',
    region: '新竹縣',
    count: 230, // 5.07%
    type: '本國生',
  },
  {
    academicYear: 109,
    semester: 'ALL',
    sourceDatasetId: 'ds-qv-ydu-origin-109',
    region: '其他縣市與境外合計',
    count: 538, // 11.90%
    type: '本國生',
  },
];

const ADMISSION_CHANNEL_ROWS: Record<string, string | number>[] = [
  { 入學管道: '聯合分發', '歷年占比(%)': 34.12, 換算累積人次: Math.round(67185 * 0.3412), 統計母體總人次: 67185 },
  { 入學管道: '獨立招生', '歷年占比(%)': 24.49, 換算累積人次: Math.round(67185 * 0.2449), 統計母體總人次: 67185 },
  { 入學管道: '推薦甄選(甄選入學)', '歷年占比(%)': 10.49, 換算累積人次: Math.round(67185 * 0.1049), 統計母體總人次: 67185 },
  { 入學管道: '轉學考', '歷年占比(%)': 6.41, 換算累積人次: Math.round(67185 * 0.0641), 統計母體總人次: 67185 },
  { 入學管道: '申請入學', '歷年占比(%)': 5.23, 換算累積人次: Math.round(67185 * 0.0523), 統計母體總人次: 67185 },
  { 入學管道: '國際專修部申請入學', '歷年占比(%)': 3.27, 換算累積人次: Math.round(67185 * 0.0327), 統計母體總人次: 67185 },
  { 入學管道: '外籍交換生', '歷年占比(%)': 2.87, 換算累積人次: Math.round(67185 * 0.0287), 統計母體總人次: 67185 },
  { 入學管道: '在職生筆試(研)', '歷年占比(%)': 2.36, 換算累積人次: Math.round(67185 * 0.0236), 統計母體總人次: 67185 },
  { 入學管道: '其他入學管道(Others)', '歷年占比(%)': 10.75, 換算累積人次: Math.round(67185 * 0.1075), 統計母體總人次: 67185 },
];

const COUNTY_ORIGIN_ALL_ROWS: Record<string, string | number>[] = [
  { 戶籍縣市: '苗栗縣', '歷年占比(%)': 44.79, 換算累積人次: Math.round(67185 * 0.4479), 區域歸屬: '竹苗核心生源圈' },
  { 戶籍縣市: '新北市', '歷年占比(%)': 11.65, 換算累積人次: Math.round(67185 * 0.1165), 區域歸屬: '北北基桃生源圈' },
  { 戶籍縣市: '桃園市', '歷年占比(%)': 9.57, 換算累積人次: Math.round(67185 * 0.0957), 區域歸屬: '北北基桃生源圈' },
  { 戶籍縣市: '臺中市', '歷年占比(%)': 9.16, 換算累積人次: Math.round(67185 * 0.0916), 區域歸屬: '中彰投生源圈' },
  { 戶籍縣市: '臺北市', '歷年占比(%)': 6.07, 換算累積人次: Math.round(67185 * 0.0607), 區域歸屬: '北北基桃生源圈' },
  { 戶籍縣市: '新竹市', '歷年占比(%)': 3.79, 換算累積人次: Math.round(67185 * 0.0379), 區域歸屬: '竹苗核心生源圈' },
  { 戶籍縣市: '新竹縣', '歷年占比(%)': 3.75, 換算累積人次: Math.round(67185 * 0.0375), 區域歸屬: '竹苗核心生源圈' },
  { 戶籍縣市: '彰化縣', '歷年占比(%)': 2.16, 換算累積人次: Math.round(67185 * 0.0216), 區域歸屬: '中彰投生源圈' },
  { 戶籍縣市: '宜蘭縣', '歷年占比(%)': 1.34, 換算累積人次: Math.round(67185 * 0.0134), 區域歸屬: '東部及其他' },
  { 戶籍縣市: '基隆市', '歷年占比(%)': 1.01, 換算累積人次: Math.round(67185 * 0.0101), 區域歸屬: '北北基桃生源圈' },
  { 戶籍縣市: '其他縣市與境外', '歷年占比(%)': 6.71, 換算累積人次: Math.round(67185 * 0.0671), 區域歸屬: '其他地區' },
];

const FEEDER_SCHOOL_ROWS: Record<string, string | number>[] = [
  { 入學前畢業學校: '君毅高中(私立)', '歷年占比(%)': 5.09, 換算累積人次: Math.round(67185 * 0.0509), 重點縣市: '苗栗縣' },
  { 入學前畢業學校: '育達科技大學(二技/碩士銜接)', '歷年占比(%)': 4.92, 換算累積人次: Math.round(67185 * 0.0492), 重點縣市: '苗栗縣' },
  { 入學前畢業學校: '中興商工(私立)', '歷年占比(%)': 3.51, 換算累積人次: Math.round(67185 * 0.0351), 重點縣市: '苗栗縣' },
  { 入學前畢業學校: '育達高中(私立)', '歷年占比(%)': 3.27, 換算累積人次: Math.round(67185 * 0.0327), 重點縣市: '桃園市/臺北市' },
  { 入學前畢業學校: '育達家商(私立)', '歷年占比(%)': 2.97, 換算累積人次: Math.round(67185 * 0.0297), 重點縣市: '桃園市/臺北市' },
  { 入學前畢業學校: '建臺高中(私立)', '歷年占比(%)': 2.23, 換算累積人次: Math.round(67185 * 0.0223), 重點縣市: '苗栗縣' },
  { 入學前畢業學校: '其他單一類別(未分類)', '歷年占比(%)': 5.29, 換算累積人次: Math.round(67185 * 0.0529), 重點縣市: '跨區' },
];

const COHORT_109_ROWS: Record<string, string | number>[] = [
  { 統計學年: 109, 入學年屆: '109學年入學(大一/碩一)', 在學人數: 1434, 總在學母體: 4533 },
  { 統計學年: 109, 入學年屆: '108學年入學(大二/碩二)', 在學人數: 1197, 總在學母體: 4533 },
  { 統計學年: 109, 入學年屆: '107學年入學(大三)', 在學人數: 959, 總在學母體: 4533 },
  { 統計學年: 109, 入學年屆: '106學年入學(大四)', 在學人數: 585, 總在學母體: 4533 },
  { 統計學年: 109, 入學年屆: '105學年入學(延修)', 在學人數: 173, 總在學母體: 4533 },
  { 統計學年: 109, 入學年屆: '104學年入學(延修)', 在學人數: 71, 總在學母體: 4533 },
  { 統計學年: 109, 入學年屆: '101–103學年入學', 在學人數: 40, 總在學母體: 4533 },
  { 統計學年: 109, 入學年屆: '110提前入學/專班', 在學人數: 74, 總在學母體: 4533 },
];

export const QLIK_OFFICIAL_DATASETS: IngestedDataset[] = [
  {
    id: 'ds-qv-ydu-origin-109',
    name: '[QlikView 校務研究分析] 109學年度 育達科大學生戶籍縣市分布統計（總人數 4,533 人）',
    category: '境內外生源分布',
    academicYear: 109,
    semester: 'ALL',
    unitName: '招生處／教務處（QlikView 移轉）',
    snapshotDate: '2020-10-15',
    blobPartitionPath: 'datasets/109/ALL/ds-qv-ydu-origin-109.json',
    uploadedBy: '舊版 QlikView 系統去重移轉',
    uploadedAt: '2026-12-04 23:15:00',
    rowCount: QLIK_ORIGIN_SNAPSHOTS.length,
    appliedToDashboardCount: QLIK_ORIGIN_SNAPSHOTS.length,
    piiFieldsDetected: [],
    piiValuesMasked: 0,
    kSuppressedCells: 0,
    previewRows: QLIK_ORIGIN_SNAPSHOTS.map((o) => ({
      學年度: o.academicYear,
      生源地區: o.region,
      人數: o.count,
      類別: o.type,
    })),
  },
  {
    id: 'ds-qv-ydu-admission-channels',
    name: '[QlikView 休退學狀況分析] 歷年全期入學管道比例統計（累積母體 67,185 人次）',
    category: '其他校務資料集',
    academicYear: 109,
    semester: 'ALL',
    unitName: '招生處（QlikView 移轉）',
    snapshotDate: '2026-11-29',
    blobPartitionPath: 'datasets/109/ALL/ds-qv-ydu-admission-channels.json',
    uploadedBy: '舊版 QlikView 系統去重移轉',
    uploadedAt: '2026-12-04 23:15:00',
    rowCount: ADMISSION_CHANNEL_ROWS.length,
    appliedToDashboardCount: 0,
    piiFieldsDetected: [],
    piiValuesMasked: 0,
    kSuppressedCells: 0,
    previewRows: ADMISSION_CHANNEL_ROWS,
  },
  {
    id: 'ds-qv-ydu-county-origins-all',
    name: '[QlikView 休退學狀況分析] 歷年全期學生居住／戶籍縣市分布比例（累積母體 67,185 人次）',
    category: '其他校務資料集',
    academicYear: 109,
    semester: 'ALL',
    unitName: '招生處（QlikView 移轉）',
    snapshotDate: '2026-11-29',
    blobPartitionPath: 'datasets/109/ALL/ds-qv-ydu-county-origins-all.json',
    uploadedBy: '舊版 QlikView 系統去重移轉',
    uploadedAt: '2026-12-04 23:15:00',
    rowCount: COUNTY_ORIGIN_ALL_ROWS.length,
    appliedToDashboardCount: 0,
    piiFieldsDetected: [],
    piiValuesMasked: 0,
    kSuppressedCells: 0,
    previewRows: COUNTY_ORIGIN_ALL_ROWS,
  },
  {
    id: 'ds-qv-ydu-feeder-schools',
    name: '[QlikView 休退學狀況分析] 歷年入學前畢業高中職重點生源學校排行榜',
    category: '其他校務資料集',
    academicYear: 109,
    semester: 'ALL',
    unitName: '招生處（QlikView 移轉）',
    snapshotDate: '2026-11-29',
    blobPartitionPath: 'datasets/109/ALL/ds-qv-ydu-feeder-schools.json',
    uploadedBy: '舊版 QlikView 系統去重移轉',
    uploadedAt: '2026-12-04 23:15:00',
    rowCount: FEEDER_SCHOOL_ROWS.length,
    appliedToDashboardCount: 0,
    piiFieldsDetected: [],
    piiValuesMasked: 0,
    kSuppressedCells: 0,
    previewRows: FEEDER_SCHOOL_ROWS,
  },
  {
    id: 'ds-qv-ydu-cohort-109',
    name: '[QlikView 校務研究分析] 109學年度 在學學生入學年屆結構與 104學年退學基準對照',
    category: '其他校務資料集',
    academicYear: 109,
    semester: 'ALL',
    unitName: '教務處（QlikView 移轉）',
    snapshotDate: '2026-11-29',
    blobPartitionPath: 'datasets/109/ALL/ds-qv-ydu-cohort-109.json',
    uploadedBy: '舊版 QlikView 系統去重移轉',
    uploadedAt: '2026-12-04 23:15:00',
    rowCount: COHORT_109_ROWS.length,
    appliedToDashboardCount: 0,
    piiFieldsDetected: [],
    piiValuesMasked: 0,
    kSuppressedCells: 0,
    previewRows: COHORT_109_ROWS,
  },
];

export const QLIK_OFFICIAL_KNOWLEDGE_DOCS: KnowledgeDocument[] = [
  {
    id: 'kb-qv-ydu-origins-channels',
    title: '【舊版 QlikView 移轉實測】育達科大歷年生源縣市、重點高中職與入學管道結構分析（67,185 人次母體）',
    category: 'IR 專題研究與摘要',
    unitName: '招生處／校務研究暨永續發展處',
    collegeScope: null,
    academicYear: 109,
    tags: ['QlikView移轉', '生源縣市', '入學管道', '君毅高中', '中興商工', '育達高中', '建臺高中', '苗栗縣'],
    content:
      '資料來源：本校舊版 QlikView AccessPoint（`bi.ydu.edu.tw`：《休退學狀況分析.qvw》與《校務研究分析.qvw》，最後更新基準 2026-11-29）。\n\n一、歷年全期累積學籍統計（母體 67,185 人次）：\n- 累積休學人數 10,863 人（休學率 16.17%）；累積退學人數 18,860 人（退學率 28.07%）。\n- 104 學年度基準：累積學籍 6,703 人（第1學期在學 5,525 人、退學率 11.46%；第2學期在學 5,077 人、退學率 9.53%），全學年退學 1,066 人。\n- 109 學年度基準：在學總人數 4,533 人（女 50.94%、男 49.06%），其中人文管理學院占 36.71% 居首。\n\n二、歷年入學管道結構（Top 管道）：\n1. 聯合分發：34.12%\n2. 獨立招生：24.49%\n3. 推薦甄選（甄選入學）：10.49%\n4. 轉學考：6.41%\n5. 申請入學：5.23%\n6. 國際專修部申請入學：3.27%、外籍交換生：2.87%、在職生筆試(研)：2.36%。\n\n三、生源居住／戶籍縣市集中度：\n- 全期累積：苗栗縣占 44.79% 居冠，其次為新北市（11.65%）、桃園市（9.57%）、臺中市（9.16%）、臺北市（6.07%）、新竹市（3.79%）、新竹縣（3.75%）。\n- 109 學年度在地化更顯著：苗栗縣達 56.89%，臺中市 10.23%、桃園市 9.81%、新北市 6.10%、新竹縣 5.07%。\n\n四、重點來源畢業高中職排行榜：\n- 君毅高中（5.09%）、本校直升／二技／碩士銜接（4.92%）、中興商工（3.51%）、育達高中（3.27%）、育達家商（2.97%）、建臺高中（2.23%），均為策略聯盟核心夥伴學校。',
    structuredRows: COUNTY_ORIGIN_ALL_ROWS,
    sourceType: 'FILE_IMPORT',
    pinned: true,
    piiMaskedCount: 0,
    createdBy: '舊版 QlikView 系統去重移轉',
    createdAt: '2026-12-04 23:15:00',
    updatedAt: '2026-12-04 23:15:00',
  },
];
