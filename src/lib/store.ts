import { get, put } from '@vercel/blob';
import { computeRealAnnualTrends } from './csvDriver';
import { hashPassword, ROLE_PERMISSIONS } from './security';
import {
  AcademicYearTrend,
  AuditLogEntry,
  DatasetCategory,
  DepartmentTermRecord,
  EarlyWarningTermRecord,
  IngestedDataset,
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
  customAnnualTrends: AcademicYearTrend[];
  departmentSnapshots: DepartmentTermRecord[];
  retentionReasonSnapshots: RetentionReasonTermRecord[];
  originSnapshots: StudentOriginTermRecord[];
  earlyWarningSnapshots: EarlyWarningTermRecord[];
  loginAttempts: Record<string, { count: number; lockedUntil: number }>;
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
    customAnnualTrends: [],
    departmentSnapshots: [],
    retentionReasonSnapshots: [],
    originSnapshots: [],
    earlyWarningSnapshots: [],
    loginAttempts: {},
  };
}

export function getStore(): GlobalIrStore {
  if (!globalForStore.__yduIrStore) {
    globalForStore.__yduIrStore = createInitialStore();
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

      const merged: GlobalIrStore = {
        users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : fallback.users,
        pdpaPolicy: parsed.pdpaPolicy ? { ...fallback.pdpaPolicy, ...parsed.pdpaPolicy } : fallback.pdpaPolicy,
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : fallback.auditLogs,
        ingestedDatasets: cleanedDatasets,
        customAnnualTrends: Array.isArray(parsed.customAnnualTrends) ? parsed.customAnnualTrends : [],
        departmentSnapshots: Array.isArray(parsed.departmentSnapshots) ? parsed.departmentSnapshots : [],
        retentionReasonSnapshots: Array.isArray(parsed.retentionReasonSnapshots) ? parsed.retentionReasonSnapshots : [],
        originSnapshots: Array.isArray(parsed.originSnapshots) ? parsed.originSnapshots : [],
        earlyWarningSnapshots: Array.isArray(parsed.earlyWarningSnapshots) ? parsed.earlyWarningSnapshots : [],
        loginAttempts: parsed.loginAttempts && typeof parsed.loginAttempts === 'object' ? parsed.loginAttempts : {},
      };
      // Safety invariant & automatic root credential migration (replaces legacy 'admin' with configured root account)
      let migrated = hadDemoDataset;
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
