import crypto from 'node:crypto';
import { PdpaPolicy, RoleId, SafeUser } from './types';

export const SESSION_COOKIE_NAME = 'ydu_ir_session';

// Deterministic per-deployment signing key (reads from env in production; safe fallback for demo)
const SESSION_SECRET =
  process.env.IR_SESSION_SECRET ||
  'ydu-ir-enterprise-hmac-secret-2026-pdpa-compliant-key';
const PII_SALT = process.env.IR_PII_SALT || 'ydu-pdpa-sha256-salt-v2';

export function hashPassword(password: string, salt?: string): string {
  const s = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, s, 32).toString('hex');
  return `${s}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 32);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export interface SessionPayload {
  userId: string;
  username: string;
  displayName: string;
  title: string;
  role: RoleId;
  collegeScope: string | null;
  iat: number;
  exp: number;
}

export function signSessionToken(user: SafeUser, ttlMinutes = 120): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    title: user.title,
    role: user.role,
    collegeScope: user.collegeScope,
    iat: now,
    exp: now + ttlMinutes * 60,
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(body)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionPayload;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return parsed;
  } catch {
    return null;
  }
}

// --- RBAC Permission Matrix ---
export const ROLE_LABELS: Record<RoleId, string> = {
  SUPER_ADMIN: '系統最高管理員 (IR 主任)',
  IR_ANALYST: '校務研究分析師',
  DEAN_CHAIR: '學院院長 / 系主任 (院級 RLS)',
  BI_READER: '教職員唯讀 (bi_reader)',
};

export const ROLE_PERMISSIONS: Record<
  RoleId,
  {
    canViewOverview: boolean;
    canViewEarlyWarningList: boolean;
    canIngestData: boolean;
    canRunAiDeepAnalysis: boolean;
    canExportDeidentified: boolean;
    canManageUsersAndSecurity: boolean;
  }
> = {
  SUPER_ADMIN: {
    canViewOverview: true,
    canViewEarlyWarningList: true,
    canIngestData: true,
    canRunAiDeepAnalysis: true,
    canExportDeidentified: true,
    canManageUsersAndSecurity: true,
  },
  IR_ANALYST: {
    canViewOverview: true,
    canViewEarlyWarningList: true,
    canIngestData: true,
    canRunAiDeepAnalysis: true,
    canExportDeidentified: true,
    canManageUsersAndSecurity: false,
  },
  DEAN_CHAIR: {
    canViewOverview: true,
    canViewEarlyWarningList: true, // Strictly RLS-scoped to their college!
    canIngestData: false,
    canRunAiDeepAnalysis: true,
    canExportDeidentified: true,
    canManageUsersAndSecurity: false,
  },
  BI_READER: {
    canViewOverview: true,
    canViewEarlyWarningList: false,
    canIngestData: false,
    canRunAiDeepAnalysis: false,
    canExportDeidentified: false,
    canManageUsersAndSecurity: false,
  },
};

// --- PDPA (台灣個人資料保護法) PII Detection & De-identification Engine ---
const TW_NATIONAL_ID_RE = /\b[A-Z][1289]\d{8}\b/gi;
const TW_PHONE_RE = /\b09\d{2}[- ]?\d{3}[- ]?\d{3}\b/g;
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

const PII_HEADER_PATTERNS = {
  studentId: /(學號|student.?id|sid|std.?no)/i,
  name: /(姓名|學生名|name|fullname)/i,
  nationalId: /(身分證|身份證|id.?number|twid|national.?id)/i,
  phone: /(手機|電話|連絡|聯絡|phone|mobile|tel)/i,
  email: /(信箱|郵件|email|mail)/i,
};

export function hashStudentId(raw: string): string {
  const digest = crypto
    .createHash('sha256')
    .update(`${PII_SALT}:${raw.trim()}`)
    .digest('hex')
    .slice(0, 8)
    .toUpperCase();
  return `YDU-ANON-${digest}`;
}

export function maskPersonName(raw: string): string {
  const s = raw.trim();
  if (!s) return '';
  if (s.length <= 1) return '○';
  if (s.length === 2) return `${s[0]}○`;
  return `${s[0]}${'○'.repeat(s.length - 2)}${s[s.length - 1]}`;
}

export function sanitizeDatasetWithPDPA(
  rows: Record<string, string | number>[],
  policy: PdpaPolicy
): {
  sanitizedRows: Record<string, string | number>[];
  piiFieldsDetected: string[];
  piiValuesMasked: number;
  kSuppressedCells: number;
} {
  const piiSet = new Set<string>();
  let piiValuesMasked = 0;
  let kSuppressedCells = 0;

  const sanitizedRows = rows.map((row) => {
    const out: Record<string, string | number> = {};
    for (const [key, val] of Object.entries(row)) {
      const strVal = String(val ?? '').trim();

      if (PII_HEADER_PATTERNS.nationalId.test(key) && policy.blockRawNationalId) {
        piiSet.add(`${key} (身分證字號→已阻斷剝離)`);
        if (strVal) piiValuesMasked++;
        out[key] = '[PDPA已阻斷剝離]';
        continue;
      }
      if (PII_HEADER_PATTERNS.phone.test(key) && policy.blockPhoneAndEmail) {
        piiSet.add(`${key} (聯絡電話→已遮蔽)`);
        if (strVal) piiValuesMasked++;
        out[key] = '[PDPA電話已遮蔽]';
        continue;
      }
      if (PII_HEADER_PATTERNS.email.test(key) && policy.blockPhoneAndEmail) {
        piiSet.add(`${key} (電子郵件→已遮蔽)`);
        if (strVal) piiValuesMasked++;
        out[key] = '[PDPA信箱已遮蔽]';
        continue;
      }
      if (PII_HEADER_PATTERNS.studentId.test(key) && policy.hashStudentIds) {
        piiSet.add(`${key} (學號→SHA-256去識別化)`);
        if (strVal) piiValuesMasked++;
        out[key] = strVal ? hashStudentId(strVal) : '';
        continue;
      }
      if (PII_HEADER_PATTERNS.name.test(key) && policy.maskStudentNames) {
        piiSet.add(`${key} (姓名→遮罩保護)`);
        if (strVal) piiValuesMasked++;
        out[key] = maskPersonName(strVal);
        continue;
      }

      // Free-text PII regex scrubbing inside any remaining column
      let clean = strVal;
      if (policy.blockRawNationalId && TW_NATIONAL_ID_RE.test(clean)) {
        piiSet.add(`${key} (內文含身分證字號→自動遮蔽)`);
        clean = clean.replace(TW_NATIONAL_ID_RE, '[身分證已遮蔽]');
        piiValuesMasked++;
      }
      if (policy.blockPhoneAndEmail && TW_PHONE_RE.test(clean)) {
        piiSet.add(`${key} (內文含手機號碼→自動遮蔽)`);
        clean = clean.replace(TW_PHONE_RE, '[手機已遮蔽]');
        piiValuesMasked++;
      }
      if (policy.blockPhoneAndEmail && EMAIL_RE.test(clean)) {
        piiSet.add(`${key} (內文含Email→自動遮蔽)`);
        clean = clean.replace(EMAIL_RE, '[Email已遮蔽]');
        piiValuesMasked++;
      }

      // k-Anonymity check on small numeric count cells (e.g. 人數 / 休學 / 退學 / 弱勢)
      if (
        /(人數|休學|退學|弱勢|預警|count)/i.test(key) &&
        /^\d+$/.test(clean)
      ) {
        const num = parseInt(clean, 10);
        if (num > 0 && num < policy.kAnonymityThreshold) {
          out[key] = `< ${policy.kAnonymityThreshold} (k-匿名遮蔽)`;
          kSuppressedCells++;
          continue;
        }
        out[key] = num;
        continue;
      }

      out[key] = clean;
    }
    return out;
  });

  return {
    sanitizedRows,
    piiFieldsDetected: Array.from(piiSet),
    piiValuesMasked,
    kSuppressedCells,
  };
}

export function formatKProtectedCount(count: number, k: number): string {
  if (count > 0 && count < k) return `< ${k} (k-匿名保護)`;
  return count.toLocaleString();
}
