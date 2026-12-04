export type RoleId = 'SUPER_ADMIN' | 'IR_ANALYST' | 'DEAN_CHAIR' | 'BI_READER';
export type SemesterCode = 'ALL' | '1' | '2';

export interface UserPermissions {
  canViewOverview: boolean;
  canViewEarlyWarningList: boolean;
  canIngestData: boolean;
  canRunAiDeepAnalysis: boolean;
  canExportDeidentified: boolean;
  canManageUsersAndSecurity: boolean;
}

export interface UserAccount {
  id: string;
  username: string;
  displayName: string;
  title: string;
  email: string;
  role: RoleId;
  collegeScope: string | null; // null = 全校; otherwise restricted to specific college (RLS)
  active: boolean;
  mfaEnabled: boolean;
  expiresAt: string | null; // YYYY-MM-DD or null for permanent
  customPermissions?: Partial<UserPermissions>;
  lastLogin: string;
  passwordHash: string;
}

export interface SafeUser {
  id: string;
  username: string;
  displayName: string;
  title: string;
  email: string;
  role: RoleId;
  collegeScope: string | null;
  active: boolean;
  mfaEnabled: boolean;
  expiresAt: string | null;
  permissions: UserPermissions;
  lastLogin: string;
}

export interface PdpaPolicy {
  kAnonymityThreshold: number; // default 5
  maskStudentNames: boolean;
  hashStudentIds: boolean;
  blockRawNationalId: boolean;
  blockPhoneAndEmail: boolean;
  localZeroLeakAiOnly: boolean;
  sessionTimeoutMinutes: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorUsername: string;
  actorRole: RoleId | 'ANONYMOUS';
  action:
    | 'LOGIN_SUCCESS'
    | 'LOGIN_FAILED'
    | 'LOGOUT'
    | 'VIEW_DASHBOARD'
    | 'DATA_INGEST'
    | 'PII_MASKED'
    | 'AI_ANALYZE'
    | 'EXPORT_DATA'
    | 'USER_CREATED'
    | 'USER_UPDATED'
    | 'USER_DELETED'
    | 'POLICY_UPDATED'
    | 'ACCESS_DENIED';
  target: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  details: string;
}

export interface DepartmentMetric {
  id: string;
  college: '科技創新學院' | '休閒創意學院' | '人文管理學院';
  name: string;
  enrolled: number;
  international: number;
  registrationRate: number; // %
  stabilityRate: number; // %
  suspensionCount: number; // 休學人數
  dropoutCount: number; // 退學人數
  dropoutRate: number; // %
  licensePassRate: number; // 專業證照取得率 %
  internshipRetentionRate: number; // 實習留任率 %
  employmentRate: number; // 畢業就業/升學率 %
  studentFacultyRatio: number;
  satisfactionScore: number; // 1-5
}

export interface AcademicYearTrend {
  rocYear: number;
  adYear: string;
  enrolled: number;
  international: number;
  registrationRate: number;
  dayStabilityRate: number;
  eveningStabilityRate: number;
  suspensionCount: number;
  dropoutCount: number;
  researchProjects: number;
  industryFundingMillion: number;
}

export interface RetentionReason {
  reason: string;
  suspension: number;
  dropout: number;
  pct: number;
}

export interface EarlyWarningStudent {
  anonId: string; // SHA-256 pseudonymized ID (never raw student ID)
  maskedName: string; // e.g., 陳○明
  college: '科技創新學院' | '休閒創意學院' | '人文管理學院';
  department: string;
  grade: string;
  absenceRate: number; // %
  midtermFails: number;
  riskScore: number; // 0-100
  riskLevel: '高風險' | '中風險' | '觀察中';
  primaryFactor: string;
  recommendedAction: string;
}

export type DatasetCategory =
  | '各系所校務核心統計'
  | '休退學原因結構'
  | '境內外生源分布'
  | '學生早期預警明細'
  | '其他校務資料集';

export interface DepartmentTermRecord extends DepartmentMetric {
  academicYear: number;
  semester: SemesterCode;
  sourceDatasetId: string;
}

export interface RetentionReasonTermRecord extends RetentionReason {
  academicYear: number;
  semester: SemesterCode;
  sourceDatasetId: string;
}

export interface StudentOriginTermRecord {
  academicYear: number;
  semester: SemesterCode;
  region: string;
  count: number;
  type: '本國生' | '境外生';
  sourceDatasetId: string;
}

export interface EarlyWarningTermRecord extends EarlyWarningStudent {
  academicYear: number;
  semester: SemesterCode;
  sourceDatasetId: string;
}

export interface IngestedDataset {
  id: string;
  name: string;
  category: DatasetCategory;
  academicYear: number; // e.g., 114, 115
  semester: SemesterCode; // 'ALL' | '1' | '2'
  unitName?: string; // 提報行政或教學單位
  snapshotDate?: string; // 資料基準日 YYYY-MM-DD (e.g. 10/15 or 3/15)
  blobPartitionPath?: string; // e.g. datasets/115/1/ds-xxx.json
  uploadedBy: string;
  uploadedAt: string;
  rowCount: number;
  appliedToDashboardCount: number; // how many rows directly drove Power BI tables
  piiFieldsDetected: string[];
  piiValuesMasked: number;
  kSuppressedCells: number;
  previewRows: Record<string, string | number>[];
}

export interface SwotAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  towsStrategies: {
    type: 'SO 成長策略' | 'WO 轉型策略' | 'ST 差異化防禦' | 'WT 風險控管';
    strategy: string;
  }[];
}

export interface PestFactor {
  factor: string;
  impact: '正向' | '挑戰' | '中性';
  detail: string;
}

export interface PestAnalysis {
  political: PestFactor[];
  economic: PestFactor[];
  social: PestFactor[];
  technological: PestFactor[];
}

export interface AiAnalysisReport {
  id: string;
  generatedAt: string;
  topic: string;
  mode: 'LOCAL_ZERO_LEAKAGE' | 'EXTERNAL_LLM_DEIDENTIFIED';
  scopeLabel: string;
  executiveSummary: string;
  keyFindings: { title: string; metric: string; severity: 'high' | 'medium' | 'positive'; detail: string }[];
  statisticalHighlights: {
    pearsonRegVsDropout: number;
    enrollmentSlopePerYear: number;
    intlSharePct: number;
    highRiskDeptCount: number;
    topAnomalyDept: string;
    topAnomalyZScore: number;
  };
  swot?: SwotAnalysis;
  pest?: PestAnalysis;
  actionPlan: { horizon: '短期 (1–3個月)' | '中期 (1學期)' | '長期 (1–2學年)'; owner: string; action: string; kpi: string }[];
  privacyGuarantee: string;
}
