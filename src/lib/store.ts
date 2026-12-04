import { get, put } from '@vercel/blob';
import { computeRealAnnualTrends } from './csvDriver';
import {
  MOE_OFFICIAL_ANNUAL_TRENDS,
  MOE_OFFICIAL_DATASETS,
  MOE_OFFICIAL_DEPT_SNAPSHOTS,
  MOE_OFFICIAL_KNOWLEDGE_DOCS,
  MOE_OFFICIAL_ORIGIN_SNAPSHOTS,
  MOE_OFFICIAL_REASON_SNAPSHOTS,
  MOE_UDB_SEED_VERSION,
} from './moeOfficialSeed';
import {
  QLIK_HISTORICAL_TRENDS,
  QLIK_OFFICIAL_DATASETS,
  QLIK_OFFICIAL_KNOWLEDGE_DOCS,
  QLIK_ORIGIN_SNAPSHOTS,
  QLIK_YDU_SEED_VERSION,
} from './qlikOfficialSeed';
import { hashPassword, ROLE_PERMISSIONS } from './security';
import {
  AcademicYearTrend,
  AuditLogEntry,
  DatasetCategory,
  DepartmentTermRecord,
  EarlyWarningTermRecord,
  IngestedDataset,
  KnowledgeCategory,
  KnowledgeDocument,
  PdpaPolicy,
  RetentionReasonTermRecord,
  SafeUser,
  StudentOriginTermRecord,
  UserAccount,
  UserPermissions,
} from './types';

const STORE_BLOB_PATH = 'state/ydu-ir-store.json';
const ROOT_ADMIN_ID = 'usr-admin-01';
const ROOT_ADMIN_USERNAME = process.env.IR_SUPER_ADMIN_USERNAME || 'alanhu';
// One-way salted scrypt hash (no plaintext password stored in source code)
const ROOT_ADMIN_PASSWORD_HASH =
  process.env.IR_SUPER_ADMIN_PASSWORD_HASH ||
  '0ec96f7c2056bb31fd58584c5b28cdd7:66e4654cc83ccffa5929926789d789337392c4d94ac60bef020e3ad7c134984c';

function hasBlobPersistence(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export function resolveUserPermissions(u: UserAccount): UserPermissions {
  const base = ROLE_PERMISSIONS[u.role];
  if (!u.customPermissions) return { ...base };
  return {
    ...base,
    ...u.customPermissions,
    // Security invariant: only SUPER_ADMIN can manage users & security
    canManageUsersAndSecurity: u.role === 'SUPER_ADMIN',
  };
}

export interface GlobalIrStore {
  users: UserAccount[];
  pdpaPolicy: PdpaPolicy;
  auditLogs: AuditLogEntry[];
  ingestedDatasets: IngestedDataset[];
  knowledgeDocs: KnowledgeDocument[];
  customAnnualTrends: AcademicYearTrend[];
  departmentSnapshots: DepartmentTermRecord[];
  retentionReasonSnapshots: RetentionReasonTermRecord[];
  originSnapshots: StudentOriginTermRecord[];
  earlyWarningSnapshots: EarlyWarningTermRecord[];
  loginAttempts: Record<string, { count: number; lockedUntil: number }>;
  appliedSeedVersions?: string[];
}

/**
 * Strictly idempotent & primary-key deduplicated MOE Official Data synchronization.
 * Guarantees zero duplicate datasets, zero duplicate rows, and preserves custom user uploads.
 */
export function applyMoeOfficialSeedIdempotent(
  store: GlobalIrStore,
  forceResync = false
): boolean {
  if (!Array.isArray(store.appliedSeedVersions)) {
    store.appliedSeedVersions = [];
  }
  if (!forceResync && store.appliedSeedVersions.includes(MOE_UDB_SEED_VERSION)) {
    return false;
  }

  // 1. Deduplicated IngestedDatasets by canonical dataset.id
  const moeDsIds = new Set(MOE_OFFICIAL_DATASETS.map((d) => d.id));
  const preservedUserDatasets = (store.ingestedDatasets || []).filter((d) => !moeDsIds.has(d.id));
  store.ingestedDatasets = [...preservedUserDatasets, ...MOE_OFFICIAL_DATASETS];

  // 2. Deduplicated AnnualTrends by rocYear (preserve any non-MOE years e.g. 115, or custom years)
  const trendMap = new Map<number, AcademicYearTrend>();
  for (const t of store.customAnnualTrends || []) {
    trendMap.set(t.rocYear, t);
  }
  for (const mt of MOE_OFFICIAL_ANNUAL_TRENDS) {
    trendMap.set(mt.rocYear, { ...mt });
  }
  store.customAnnualTrends = Array.from(trendMap.values()).sort((a, b) => a.rocYear - b.rocYear);

  // 3. Deduplicated DepartmentSnapshots by (academicYear, semester, name) while preserving custom user CSV uploads
  const customDeptKeys = new Set<string>();
  const preservedDepts = (store.departmentSnapshots || []).filter((d) => {
    if (d.sourceDatasetId.startsWith('ds-moe-1063-')) return false;
    customDeptKeys.add(`${d.academicYear}|${d.semester}|${d.name}`);
    return true;
  });
  const moeDeptsFiltered = MOE_OFFICIAL_DEPT_SNAPSHOTS.filter(
    (d) => !customDeptKeys.has(`${d.academicYear}|${d.semester}|${d.name}`)
  );
  store.departmentSnapshots = [...preservedDepts, ...moeDeptsFiltered];

  // 4. Deduplicated RetentionReasonSnapshots by (academicYear, semester, reason)
  const customReasonKeys = new Set<string>();
  const preservedReasons = (store.retentionReasonSnapshots || []).filter((r) => {
    if (r.sourceDatasetId.startsWith('ds-moe-1063-')) return false;
    customReasonKeys.add(`${r.academicYear}|${r.semester}|${r.reason}`);
    return true;
  });
  const moeReasonsFiltered = MOE_OFFICIAL_REASON_SNAPSHOTS.filter(
    (r) => !customReasonKeys.has(`${r.academicYear}|${r.semester}|${r.reason}`)
  );
  store.retentionReasonSnapshots = [...preservedReasons, ...moeReasonsFiltered];

  // 5. Deduplicated OriginSnapshots by (academicYear, semester, type, region)
  const customOriginKeys = new Set<string>();
  const preservedOrigins = (store.originSnapshots || []).filter((o) => {
    if (o.sourceDatasetId.startsWith('ds-moe-1063-')) return false;
    customOriginKeys.add(`${o.academicYear}|${o.semester}|${o.type}|${o.region}`);
    return true;
  });
  const moeOriginsFiltered = MOE_OFFICIAL_ORIGIN_SNAPSHOTS.filter(
    (o) => !customOriginKeys.has(`${o.academicYear}|${o.semester}|${o.type}|${o.region}`)
  );
  store.originSnapshots = [...preservedOrigins, ...moeOriginsFiltered];

  // 6. Deduplicated KnowledgeDocs by doc.id
  const moeDocIds = new Set(MOE_OFFICIAL_KNOWLEDGE_DOCS.map((doc) => doc.id));
  const preservedDocs = (store.knowledgeDocs || []).filter((doc) => !moeDocIds.has(doc.id));
  store.knowledgeDocs = [...MOE_OFFICIAL_KNOWLEDGE_DOCS, ...preservedDocs];

  if (!store.appliedSeedVersions.includes(MOE_UDB_SEED_VERSION)) {
    store.appliedSeedVersions.push(MOE_UDB_SEED_VERSION);
  }

  return true;
}

/**
 * Strictly idempotent & primary-key deduplicated Legacy QlikView (bi.ydu.edu.tw) migration seed.
 * Never overwrites MOE 110–114 years and prevents duplicate rows across restarts.
 */
export function applyQlikOfficialSeedIdempotent(
  store: GlobalIrStore,
  forceResync = false
): boolean {
  if (!Array.isArray(store.appliedSeedVersions)) {
    store.appliedSeedVersions = [];
  }
  if (!forceResync && store.appliedSeedVersions.includes(QLIK_YDU_SEED_VERSION)) {
    return false;
  }

  // 1. Cleanly replace any prior QlikView / Campus PDF seeded datasets ('ds-qv-ydu-*' / 'ds-ydu-pdf-*')
  const qvDsIds = new Set(QLIK_OFFICIAL_DATASETS.map((d) => d.id));
  const preservedDatasets = (store.ingestedDatasets || []).filter(
    (d) => !qvDsIds.has(d.id) && !d.id.startsWith('ds-qv-ydu-') && !d.id.startsWith('ds-ydu-pdf-')
  );
  store.ingestedDatasets = [...preservedDatasets, ...QLIK_OFFICIAL_DATASETS];

  // 2. Non-overlapping historical AnnualTrends (100–109) — never overwrites MOE 110–114
  const trendMap = new Map<number, AcademicYearTrend>();
  for (const existing of store.customAnnualTrends || []) {
    trendMap.set(existing.rocYear, existing);
  }
  for (const qt of QLIK_HISTORICAL_TRENDS) {
    if (qt.rocYear < 110) {
      trendMap.set(qt.rocYear, { ...qt });
    }
  }
  store.customAnnualTrends = Array.from(trendMap.values()).sort((a, b) => a.rocYear - b.rocYear);

  // 3. Deduplicated County OriginSnapshots across 100–115:
  // Replace generic '本國籍－*' buckets from MOE with genuine County distribution from QlikView while preserving MOE international countries!
  const existingOriginKeys = new Set<string>();
  const preservedOrigins = (store.originSnapshots || []).filter((o) => {
    if (o.sourceDatasetId.startsWith('ds-qv-ydu-')) return false;
    if (o.type === '本國生' && o.region.startsWith('本國籍－')) return false;
    existingOriginKeys.add(`${o.academicYear}|${o.semester}|${o.type}|${o.region}`);
    return true;
  });
  const qvOriginsFiltered = QLIK_ORIGIN_SNAPSHOTS.filter(
    (o) => !existingOriginKeys.has(`${o.academicYear}|${o.semester}|${o.type}|${o.region}`)
  );
  store.originSnapshots = [...preservedOrigins, ...qvOriginsFiltered];

  // 4. Deduplicated QlikView & Campus PDF KnowledgeDocs by doc.id
  const qvDocIds = new Set(QLIK_OFFICIAL_KNOWLEDGE_DOCS.map((doc) => doc.id));
  const preservedDocs = (store.knowledgeDocs || []).filter(
    (doc) => !qvDocIds.has(doc.id) && !doc.id.startsWith('kb-qv-ydu-') && !doc.id.startsWith('kb-ydu-pdf-')
  );
  store.knowledgeDocs = [...QLIK_OFFICIAL_KNOWLEDGE_DOCS, ...preservedDocs];

  if (!store.appliedSeedVersions.includes(QLIK_YDU_SEED_VERSION)) {
    store.appliedSeedVersions.push(QLIK_YDU_SEED_VERSION);
  }

  return true;
}

export function getMergedAnnualTrends(store: GlobalIrStore): AcademicYearTrend[] {
  return computeRealAnnualTrends(store.departmentSnapshots || [], store.customAnnualTrends || []);
}

const globalForStore = globalThis as unknown as { __yduIrStore?: GlobalIrStore };

function createInitialStore(): GlobalIrStore {
  return {
    users: [
      {
        id: ROOT_ADMIN_ID,
        username: ROOT_ADMIN_USERNAME,
        displayName: '系統總管理者',
        title: '校務研究暨永續發展處',
        email: 'ir-admin@ydu.edu.tw',
        role: 'SUPER_ADMIN',
        collegeScope: null,
        active: true,
        mfaEnabled: true,
        expiresAt: null,
        lastLogin: '2026-12-04 11:20:15',
        passwordHash: ROOT_ADMIN_PASSWORD_HASH,
      },
      {
        id: 'usr-analyst-02',
        username: 'analyst',
        displayName: '校務研究分析師',
        title: '校務研究暨永續發展處',
        email: 'ir-analyst@ydu.edu.tw',
        role: 'IR_ANALYST',
        collegeScope: null,
        active: true,
        mfaEnabled: true,
        expiresAt: '2027-07-31',
        lastLogin: '2026-12-04 10:42:08',
        passwordHash: hashPassword('YduAnalyst#2026', 'seed_salt_analyst_02'),
      },
      {
        id: 'usr-dean-03',
        username: 'dean_leisure',
        displayName: '休閒創意學院（院級帳號）',
        title: '休閒創意學院',
        email: 'college-leisure@ydu.edu.tw',
        role: 'DEAN_CHAIR',
        collegeScope: '休閒創意學院',
        active: true,
        mfaEnabled: true,
        expiresAt: '2027-07-31',
        lastLogin: '2026-12-04 09:15:44',
        passwordHash: hashPassword('YduDean#2026', 'seed_salt_dean_03'),
      },
      {
        id: 'usr-reader-04',
        username: 'bi_reader',
        displayName: '教職員唯讀帳號',
        title: '一般行政／教學單位（對標 QlikView）',
        email: 'bi-reader@ydu.edu.tw',
        role: 'BI_READER',
        collegeScope: null,
        active: true,
        mfaEnabled: false,
        expiresAt: '2027-01-31',
        lastLogin: '2026-12-04 11:33:42',
        passwordHash: hashPassword('YduReader#2026', 'seed_salt_reader_04'),
      },
    ],
    pdpaPolicy: {
      kAnonymityThreshold: 5,
      maskStudentNames: true,
      hashStudentIds: true,
      blockRawNationalId: true,
      blockPhoneAndEmail: true,
      localZeroLeakAiOnly: true,
      sessionTimeoutMinutes: 120,
    },
    auditLogs: [
      {
        id: 'aud-1001',
        timestamp: '2026-12-04 08:30:12',
        actorUsername: '系統總管理者',
        actorRole: 'SUPER_ADMIN',
        action: 'POLICY_UPDATED',
        target: 'PDPA 個資保護策略',
        severity: 'INFO',
        details: '確認啟用 k-匿名遮蔽門檻 (k=5)、學號 SHA-256 雜湊與地端零外洩 AI 推理模式',
      },
      {
        id: 'aud-1002',
        timestamp: '2026-12-04 09:18:05',
        actorUsername: 'dean_leisure',
        actorRole: 'DEAN_CHAIR',
        action: 'VIEW_DASHBOARD',
        target: '休閒創意學院 休退學預警清單',
        severity: 'INFO',
        details: '通過院級 RLS 資料列安全過濾，僅載入所屬學院 4 系所去識別化資料',
      },
      {
        id: 'aud-1003',
        timestamp: '2026-12-04 10:05:49',
        actorUsername: 'analyst',
        actorRole: 'IR_ANALYST',
        action: 'PII_MASKED',
        target: '114-1_期中預警與出缺勤彙總.csv',
        severity: 'WARNING',
        details: '上傳自動掃描攔截 3 個 PII 欄位（學號、姓名、手機），完成 100% 去識別化後入庫',
      },
      {
        id: 'aud-1004',
        timestamp: '2026-12-04 10:44:22',
        actorUsername: 'bi_reader',
        actorRole: 'BI_READER',
        action: 'ACCESS_DENIED',
        target: '/api/admin/users',
        severity: 'CRITICAL',
        details: 'RBAC 權限防護攔截：BI_READER 角色無權存取後台權限管理模組 (HTTP 403)',
      },
    ],
    // Pure real-data mode: zero pre-seeded demo datasets or fake student/department rows
    ingestedDatasets: [],
    knowledgeDocs: [
      {
        id: 'kb-sop-pdpa-01',
        title: '育達科技大學 IR 平台多源資料提報與 PDPA 個資去識別化標準作業規範',
        category: 'SOP 作業與表單規範',
        unitName: '校務研究暨永續發展處',
        collegeScope: null,
        academicYear: 114,
        tags: ['PDPA', '個資保護', '資料匯入', 'k-匿名', 'ISMS'],
        content:
          '一、依據台灣《個人資料保護法》與本校教育機構資安管理制度（ISMS），各行政及教學單位匯入校務資料時，系統自動執行五道去識別化防護：\n1. 學號強制轉換為單向鹽值 SHA-256 代碼（YDU-ANON-XXXX）。\n2. 學生姓名自動遮罩中間字元。\n3. 身分證字號、聯絡電話與個人信箱於入庫前自動剝離遮蔽。\n4. 統計細格人數若介於 1 至 k-1 人（預設 k=5），自動以「< 5」遮蔽防止間接識別。\n5. 諮商中心與健康中心資料嚴格僅提報人次彙總，禁止上傳晤談紀錄或病歷明文。',
        sourceType: 'MANUAL',
        pinned: true,
        piiMaskedCount: 0,
        createdBy: '系統總管理者',
        createdAt: '2026-12-04 09:00:00',
        updatedAt: '2026-12-04 09:00:00',
      },
      {
        id: 'kb-moe-db-02',
        title: '教育部技專校院校務基本資料庫（3月／10月）校內跨處室提報時程與檢核重點',
        category: '校務評鑑與高教深耕',
        unitName: '校務研究暨永續發展處',
        collegeScope: null,
        academicYear: 114,
        tags: ['教育部校務基本資料庫', '註冊率', '就學穩定率', '生師比', '校務評鑑'],
        content:
          '一、每年 10 月 15 日（第1學期）與 3 月 15 日（第2學期）為教育部校務基本資料庫法定統計基準日。\n二、關鍵監理指標紅線檢核：\n- 全校及各學制新生註冊率：私校專案輔導警戒線為 60%，本校內控目標為穩定維持 75%–80% 以上。\n- 學士班就學穩定率：追蹤前一年入學新生至當學年仍在學比率，連動高教深耕計畫績效考核。\n- 全校及系所生師比、助理教授以上師資比：由人事室與教務處雙向勾稽後匯入 IR 平台存證。',
        sourceType: 'MANUAL',
        pinned: true,
        piiMaskedCount: 0,
        createdBy: '系統總管理者',
        createdAt: '2026-12-04 09:10:00',
        updatedAt: '2026-12-04 09:10:00',
      },
      {
        id: 'kb-ret-care-03',
        title: '休退學早期預警三級關懷輔導與跨處室資源轉介機制',
        category: '校務規章與辦法',
        unitName: '學生事務處',
        collegeScope: null,
        academicYear: 114,
        tags: ['休退學預警', '留任輔導', '弱勢助學', '導師關懷', '新南向境外生'],
        content:
          '一、預警分級標準：\n- 高風險（風險分數 ≥ 75）：缺曠率超過 22% 或期中預警達 3 科以上，由導師於期中考後 2 週內完成一對一關懷訪談。\n- 中風險（風險分數 50–74）：缺曠率 12%–22% 或期中預警 2 科，啟動課業小老師與教學助理（TA）課後輔導。\n二、分類資源對接：\n- 經濟與超時工讀型：由學務處媒合高教深耕學習取代工讀助學金與校內有薪工讀。\n- 志趣不合型：由教務處協助修習跨院微學程或啟動大一彈性轉系綠色通道。\n- 境外生語言與生活適應型：由國際事務處安排華語文教學中心（TOCFL）加強班與芝蘭會館住宿生活輔導。',
        sourceType: 'MANUAL',
        pinned: false,
        piiMaskedCount: 0,
        createdBy: '系統總管理者',
        createdAt: '2026-12-04 09:20:00',
        updatedAt: '2026-12-04 09:20:00',
      },
    ],
    customAnnualTrends: [],
    departmentSnapshots: [],
    retentionReasonSnapshots: [],
    originSnapshots: [],
    earlyWarningSnapshots: [],
    loginAttempts: {},
    appliedSeedVersions: [],
  };
}

export function getStore(): GlobalIrStore {
  if (!globalForStore.__yduIrStore) {
    const init = createInitialStore();
    applyMoeOfficialSeedIdempotent(init, false);
    applyQlikOfficialSeedIdempotent(init, false);
    globalForStore.__yduIrStore = init;
  }
  return globalForStore.__yduIrStore;
}

export async function saveStore(store: GlobalIrStore): Promise<void> {
  globalForStore.__yduIrStore = store;
  if (!hasBlobPersistence()) return;
  await put(STORE_BLOB_PATH, JSON.stringify(store), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
  });
}

export async function loadStore(): Promise<GlobalIrStore> {
  if (!hasBlobPersistence()) {
    return getStore();
  }
  try {
    const res = await get(STORE_BLOB_PATH, {
      access: 'private',
      useCache: false,
    });
    if (res && res.statusCode === 200 && res.stream) {
      const text = await new Response(res.stream).text();
      const parsed = JSON.parse(text) as Partial<GlobalIrStore>;
      const fallback = createInitialStore();
      // Scrub legacy demo dataset 'ds-init-01' automatically when upgrading to pure real-data mode
      const rawDatasets = Array.isArray(parsed.ingestedDatasets) ? parsed.ingestedDatasets : [];
      const hadDemoDataset = rawDatasets.some((d) => d.id === 'ds-init-01');
      const cleanedDatasets: IngestedDataset[] = rawDatasets
        .filter((d) => d.id !== 'ds-init-01')
        .map((d) => ({
          ...d,
          category: (d.category as DatasetCategory) || '其他校務資料集',
          academicYear: typeof d.academicYear === 'number' ? d.academicYear : 114,
          semester: d.semester === '1' || d.semester === '2' || d.semester === 'ALL' ? d.semester : '1',
          appliedToDashboardCount: typeof d.appliedToDashboardCount === 'number' ? d.appliedToDashboardCount : 0,
        }));

      const cleanedKnowledgeDocs: KnowledgeDocument[] = Array.isArray(parsed.knowledgeDocs)
        ? parsed.knowledgeDocs.map((doc) => ({
            ...doc,
            category: (doc.category as KnowledgeCategory) || '其他校務知識',
            tags: Array.isArray(doc.tags) ? doc.tags : [],
            pinned: Boolean(doc.pinned),
            piiMaskedCount: typeof doc.piiMaskedCount === 'number' ? doc.piiMaskedCount : 0,
          }))
        : fallback.knowledgeDocs;

      const merged: GlobalIrStore = {
        users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : fallback.users,
        pdpaPolicy: parsed.pdpaPolicy ? { ...fallback.pdpaPolicy, ...parsed.pdpaPolicy } : fallback.pdpaPolicy,
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : fallback.auditLogs,
        ingestedDatasets: cleanedDatasets,
        knowledgeDocs: cleanedKnowledgeDocs,
        customAnnualTrends: Array.isArray(parsed.customAnnualTrends) ? parsed.customAnnualTrends : [],
        departmentSnapshots: Array.isArray(parsed.departmentSnapshots) ? parsed.departmentSnapshots : [],
        retentionReasonSnapshots: Array.isArray(parsed.retentionReasonSnapshots) ? parsed.retentionReasonSnapshots : [],
        originSnapshots: Array.isArray(parsed.originSnapshots) ? parsed.originSnapshots : [],
        earlyWarningSnapshots: Array.isArray(parsed.earlyWarningSnapshots) ? parsed.earlyWarningSnapshots : [],
        loginAttempts: parsed.loginAttempts && typeof parsed.loginAttempts === 'object' ? parsed.loginAttempts : {},
        appliedSeedVersions: Array.isArray(parsed.appliedSeedVersions) ? parsed.appliedSeedVersions : [],
      };
      // Safety invariant & automatic root credential migration (replaces legacy 'admin' with configured root account)
      let migrated = hadDemoDataset;
      if (applyMoeOfficialSeedIdempotent(merged, false)) {
        appendAuditLogToStore(merged, {
          actorUsername: '系統總管理者',
          actorRole: 'SUPER_ADMIN',
          action: 'DATA_INGEST',
          target: '教育部大專校院校務資訊公開平臺（1063 育達科技大學）',
          severity: 'INFO',
          details:
            '已完成 110–114 學年度學生、教職、研究、校務、財務五大類共 34 份官方表冊（1,189 筆真實紀錄）唯一主鍵去重導入',
        });
        migrated = true;
      }
      if (applyQlikOfficialSeedIdempotent(merged, false)) {
        appendAuditLogToStore(merged, {
          actorUsername: '系統總管理者',
          actorRole: 'SUPER_ADMIN',
          action: 'DATA_INGEST',
          target: '舊版 QlikView 校務分析系統（bi.ydu.edu.tw）',
          severity: 'INFO',
          details:
            '已完成歷年入學管道、戶籍居住縣市、重點畢業高中職排行榜及 104／109 學年度基準數據唯一主鍵去重移轉',
        });
        migrated = true;
      }
      const rootIdx = merged.users.findIndex(
        (u) => u.id === ROOT_ADMIN_ID || u.username.toLowerCase() === 'admin'
      );
      if (rootIdx === -1) {
        merged.users.unshift(fallback.users[0]);
        migrated = true;
      } else if (merged.users[rootIdx].username.toLowerCase() !== ROOT_ADMIN_USERNAME.toLowerCase()) {
        merged.users[rootIdx] = {
          ...merged.users[rootIdx],
          id: ROOT_ADMIN_ID,
          username: ROOT_ADMIN_USERNAME,
          displayName: '系統總管理者',
          role: 'SUPER_ADMIN',
          active: true,
          expiresAt: null,
          passwordHash: ROOT_ADMIN_PASSWORD_HASH,
        };
        migrated = true;
      }
      // Scrub any legacy plaintext root username in audit logs
      for (const log of merged.auditLogs) {
        if (log.actorUsername.toLowerCase() === ROOT_ADMIN_USERNAME.toLowerCase() || log.actorUsername === 'admin') {
          log.actorUsername = '系統總管理者';
          migrated = true;
        }
      }
      globalForStore.__yduIrStore = merged;
      if (migrated) {
        await saveStore(merged);
      }
      return merged;
    }
    // First-time initialization on fresh Private Blob store
    const initial = createInitialStore();
    applyMoeOfficialSeedIdempotent(initial, false);
    applyQlikOfficialSeedIdempotent(initial, false);
    await saveStore(initial);
    return initial;
  } catch (err) {
    console.error('[YDU-IR] Private Blob loadStore fallback:', err);
    return getStore();
  }
}

export function toSafeUser(u: UserAccount): SafeUser {
  const { passwordHash: _, customPermissions: __, ...rest } = u;
  return {
    ...rest,
    // Never expose the root Super Admin login username in API responses or UI
    username: u.id === ROOT_ADMIN_ID ? '系統總管理者' : rest.username,
    permissions: resolveUserPermissions(u),
  };
}

export function appendAuditLogToStore(
  store: GlobalIrStore,
  entry: Omit<AuditLogEntry, 'id' | 'timestamp'>
): AuditLogEntry {
  const now = new Date();
  const ts = now.toISOString().replace('T', ' ').slice(0, 19);
  const maskedActor =
    entry.actorUsername.toLowerCase() === ROOT_ADMIN_USERNAME.toLowerCase()
      ? '系統總管理者'
      : entry.actorUsername;
  const full: AuditLogEntry = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: ts,
    ...entry,
    actorUsername: maskedActor,
  };
  store.auditLogs.unshift(full);
  if (store.auditLogs.length > 200) {
    store.auditLogs.length = 200;
  }
  return full;
}

export async function appendAndSaveAuditLog(
  entry: Omit<AuditLogEntry, 'id' | 'timestamp'>,
  existingStore?: GlobalIrStore
): Promise<AuditLogEntry> {
  const store = existingStore ?? (await loadStore());
  const full = appendAuditLogToStore(store, entry);
  await saveStore(store);
  return full;
}
