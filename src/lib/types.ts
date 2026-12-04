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
    | 'ACCESS_DENIED'
    | 'KNOWLEDGE_CREATED'
    | 'KNOWLEDGE_UPDATED'
    | 'KNOWLEDGE_DELETED'
    | 'KNOWLEDGE_AI_SYNTHESIZE';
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

// --- 站內檢索、校務知識管理中心與 AI 圖表／表單／摘要工作台型別 ---

export type KnowledgeCategory =
  | '校務規章與辦法'
  | '校務評鑑與高教深耕'
  | '會議紀錄與決議'
  | 'IR 專題研究與摘要'
  | 'SOP 作業與表單規範'
  | 'ESG 永續與 USR'
  | '其他校務知識';

export interface KnowledgeDocument {
  id: string;
  title: string;
  category: KnowledgeCategory;
  unitName: string; // 發布／主責單位
  collegeScope: string | null; // null = 全校可見; 否則受院級 RLS 保護
  academicYear: number | null; // 關聯學年度 (e.g. 114)，null 為跨學年通則
  tags: string[];
  content: string; // Markdown / 純文字內容（已通過 PDPA 個資遮蔽）
  structuredRows?: Record<string, string | number>[]; // 選填：附帶結構化表格資料（可供 AI 直接繪製圖表／表單）
  sourceType: 'MANUAL' | 'FILE_IMPORT' | 'AI_SYNTHESIS';
  pinned: boolean;
  piiMaskedCount: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type SearchSourceKind =
  | 'KNOWLEDGE_DOC'
  | 'INGESTED_DATASET'
  | 'DEPT_METRIC'
  | 'RETENTION_ORIGIN_WARNING'
  | 'MOE_BLUEPRINT';

export interface UnifiedSearchHit {
  id: string;
  sourceKind: SearchSourceKind;
  sourceLabel: string; // e.g., '校務知識庫' | '已匯入資料集' | '系所核心指標' | '休退/生源/預警' | '教育部表冊規範'
  title: string;
  category: string;
  unitOrCollege: string;
  academicYear: number | null;
  semester?: SemesterCode;
  tags: string[];
  snippet: string;
  fullText: string;
  updatedAt: string;
  pinned?: boolean;
  score: number;
  metrics?: Record<string, number>;
  structuredRows?: Record<string, string | number>[];
  datasetId?: string;
  knowledgeDocId?: string;
}

export type AiChartType = 'bar' | 'line' | 'pie' | 'radar' | 'scatter' | 'hbar';
export type AiFormMode = 'comparison_matrix' | 'action_tracking' | 'audit_checklist';

export interface AiActionFormRow {
  id: string;
  itemTitle: string;
  sourceRef: string;
  currentMetricOrStatus: string;
  ownerUnit: string;
  recommendedAction: string;
  dueDate: string;
  status: '待處理' | '進行中' | '已完成';
}

export interface AiChecklistFormRow {
  id: string;
  checkItem: string;
  evidenceSource: string;
  keyIndicator: string;
  compliance: '符合' | '待補強' | '觀察中';
  note: string;
}

export interface AiSynthesisResult {
  id: string;
  generatedAt: string;
  queryContext: string;
  customPrompt: string;
  hitCount: number;
  privacyNote: string;
  summary: {
    headline: string;
    executiveParagraph: string;
    keyTakeaways: string[];
    quantitativeHighlights: { label: string; value: string; detail: string }[];
    recommendedNextSteps: string[];
  };
  chartData: {
    recommendedChartType: AiChartType;
    chartTitle: string;
    chartSubtitle: string;
    labelField: string;
    availableLabelFields: string[];
    numericFields: string[];
    defaultSelectedMetrics: string[];
    rows: Record<string, string | number>[];
  };
  forms: {
    comparisonColumns: string[];
    comparisonRows: Record<string, string | number>[];
    actionTrackingRows: AiActionFormRow[];
    checklistRows: AiChecklistFormRow[];
  };
}
