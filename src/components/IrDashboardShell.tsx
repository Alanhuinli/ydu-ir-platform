'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  formatAcademicYearLabel,
  formatPeriodShortTag,
  selectRealDepartments,
  selectRealOrigins,
  selectRealReasons,
  selectRealWarnings,
} from '@/lib/biModel';
import {
  AcademicYearTrend,
  DepartmentTermRecord,
  EarlyWarningTermRecord,
  IngestedDataset,
  KnowledgeDocument,
  PdpaPolicy,
  RetentionReasonTermRecord,
  RoleId,
  SafeUser,
  SemesterCode,
  StudentOriginTermRecord,
} from '@/lib/types';
import { LoginPortal } from './LoginPortal';
import { OverviewModule } from './OverviewModule';
import { RetentionModule } from './RetentionModule';
import { EnrollmentModule } from './EnrollmentModule';
import { DataIngestModule } from './DataIngestModule';
import { AiAnalystModule } from './AiAnalystModule';
import { AdminSecurityModule } from './AdminSecurityModule';
import { KnowledgeHubModule } from './KnowledgeHubModule';
import {
  BarChart3,
  AlertTriangle,
  GraduationCap,
  Upload,
  Sparkles,
  ShieldCheck,
  LogOut,
  Lock,
  ArrowLeftRight,
  Eye,
  RotateCcw,
  Calendar,
  Filter,
  Search,
  BookOpen,
} from 'lucide-react';

type TabId = 'overview' | 'retention' | 'enrollment' | 'knowledge' | 'ingest' | 'ai' | 'admin';

interface AuthState {
  user: {
    id: string;
    username: string;
    displayName: string;
    title: string;
    role: RoleId;
    collegeScope: string | null;
  };
  permissions: {
    canViewOverview: boolean;
    canViewEarlyWarningList: boolean;
    canIngestData: boolean;
    canRunAiDeepAnalysis: boolean;
    canExportDeidentified: boolean;
    canManageUsersAndSecurity: boolean;
  };
  pdpaPolicy: PdpaPolicy;
}

interface OverviewPayload {
  meta: {
    universityName: string;
    englishName: string;
    systemName: string;
    academicYear: string;
    lastUpdated: string;
  };
  rlsScope: string;
  pdpaPolicy: PdpaPolicy;
  hasRealData: boolean;
  departmentSnapshots: (DepartmentTermRecord & { suspensionDisplay?: string; dropoutDisplay?: string })[];
  annualTrends: AcademicYearTrend[];
  retentionReasonSnapshots: RetentionReasonTermRecord[];
  originSnapshots: StudentOriginTermRecord[];
  earlyWarningSnapshots: EarlyWarningTermRecord[];
  earlyWarningBlocked: boolean;
  ingestedDatasets: IngestedDataset[];
  knowledgeDocs?: KnowledgeDocument[];
  previewUser?: SafeUser | null;
}

export const IrDashboardShell: React.FC = () => {
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [payload, setPayload] = useState<OverviewPayload | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<SemesterCode>('ALL');
  const [selectedCollege, setSelectedCollege] = useState<string>('全部學院');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('全部系所');
  const [switchMenuOpen, setSwitchMenuOpen] = useState(false);
  const [switchableUsers, setSwitchableUsers] = useState<SafeUser[]>([]);
  const [loadingSwitch, setLoadingSwitch] = useState(false);
  const [globalSearchInput, setGlobalSearchInput] = useState('');
  const [knowledgeQuerySeed, setKnowledgeQuerySeed] = useState('');
  const [knowledgeInitialMode, setKnowledgeInitialMode] = useState<'search_ai' | 'manage_kb'>('search_ai');
  const globalSearchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        globalSearchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const fetchOverview = useCallback(async (previewUserId?: string | null, preferredYear?: number) => {
    const url = previewUserId
      ? `/api/ir/overview?previewUserId=${encodeURIComponent(previewUserId)}`
      : '/api/ir/overview';
    const dataRes = await fetch(url, { cache: 'no-store' });
    if (dataRes.ok) {
      const dataJson: OverviewPayload = await dataRes.json();
      setPayload(dataJson);
      setSelectedCollege('全部學院');
      setSelectedDepartment('全部系所');
      const allYears = Array.from(
        new Set([
          ...dataJson.annualTrends.map((t) => t.rocYear),
          ...dataJson.departmentSnapshots.map((d) => d.academicYear),
          ...dataJson.retentionReasonSnapshots.map((r) => r.academicYear),
          ...dataJson.originSnapshots.map((o) => o.academicYear),
          ...dataJson.earlyWarningSnapshots.map((w) => w.academicYear),
        ])
      ).sort((a, b) => a - b);
      const yearsWithDepts = Array.from(
        new Set(dataJson.departmentSnapshots.map((d) => d.academicYear))
      ).sort((a, b) => a - b);
      const bestDefaultYear =
        yearsWithDepts.length > 0
          ? yearsWithDepts[yearsWithDepts.length - 1]
          : allYears.length > 0
          ? allYears[allYears.length - 1]
          : null;
      if (preferredYear && allYears.includes(preferredYear)) {
        setSelectedYear(preferredYear);
      } else if (bestDefaultYear !== null) {
        setSelectedYear((prev) =>
          prev && yearsWithDepts.includes(prev) ? prev : bestDefaultYear
        );
      } else {
        setSelectedYear(null);
      }
    }
  }, []);

  const fetchSessionAndData = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!meRes.ok) {
        setAuth(null);
        setPayload(null);
        return;
      }
      const meJson = await meRes.json();
      setAuth(meJson);
      setSwitchMenuOpen(false);
      await fetchOverview(null);
    } finally {
      setCheckingAuth(false);
    }
  }, [fetchOverview]);

  useEffect(() => {
    fetchSessionAndData();
  }, [fetchSessionAndData]);

  const handleOpenSwitchMenu = async () => {
    const nextOpen = !switchMenuOpen;
    setSwitchMenuOpen(nextOpen);
    if (nextOpen && auth?.permissions.canManageUsersAndSecurity) {
      try {
        const res = await fetch('/api/admin/users', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          setSwitchableUsers(
            (json.users || []).filter((u: SafeUser) => u.id !== 'usr-admin-01' && u.active)
          );
        }
      } catch {
        // ignore transient network error
      }
    }
  };

  const handleSwitchView = async (targetUserId: string | null) => {
    setLoadingSwitch(true);
    setSwitchMenuOpen(false);
    try {
      await fetchOverview(targetUserId);
      if (targetUserId && activeTab === 'admin') {
        setActiveTab('overview');
      }
    } finally {
      setLoadingSwitch(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuth(null);
    setPayload(null);
    setSwitchMenuOpen(false);
    setActiveTab('overview');
  };

  const availableYears = useMemo(() => {
    if (!payload) return [];
    return Array.from(
      new Set([
        ...payload.annualTrends.map((t) => t.rocYear),
        ...payload.departmentSnapshots.map((d) => d.academicYear),
        ...payload.retentionReasonSnapshots.map((r) => r.academicYear),
        ...payload.originSnapshots.map((o) => o.academicYear),
        ...payload.earlyWarningSnapshots.map((w) => w.academicYear),
      ])
    ).sort((a, b) => a - b);
  }, [payload]);

  const yearDepartments = useMemo(() => {
    if (!payload) return [];
    return selectRealDepartments(payload.departmentSnapshots, selectedYear, selectedSemester);
  }, [payload, selectedYear, selectedSemester]);

  const prevYearDepartments = useMemo(() => {
    if (!payload || selectedYear === null) return [];
    return selectRealDepartments(payload.departmentSnapshots, selectedYear - 1, selectedSemester);
  }, [payload, selectedYear, selectedSemester]);

  const yearReasons = useMemo(() => {
    if (!payload) return [];
    return selectRealReasons(payload.retentionReasonSnapshots, selectedYear, selectedSemester);
  }, [payload, selectedYear, selectedSemester]);

  const yearOrigins = useMemo(() => {
    if (!payload) return [];
    return selectRealOrigins(payload.originSnapshots, selectedYear, selectedSemester);
  }, [payload, selectedYear, selectedSemester]);

  const yearWarnings = useMemo(() => {
    if (!payload) return [];
    return selectRealWarnings(payload.earlyWarningSnapshots, selectedYear, selectedSemester);
  }, [payload, selectedYear, selectedSemester]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0B1F3A] flex items-center justify-center text-white text-sm font-semibold">
        正在驗證育達科技大學 IR 資安加密憑證...
      </div>
    );
  }

  if (!auth || !payload) {
    return <LoginPortal onLoginSuccess={fetchSessionAndData} />;
  }

  const previewUser = payload.previewUser || null;
  const effectivePermissions = previewUser ? previewUser.permissions : auth.permissions;
  const activeDisplayName = previewUser ? previewUser.displayName : auth.user.displayName;
  const activeRole = previewUser ? previewUser.role : auth.user.role;
  const activeTitle = previewUser ? previewUser.title : auth.user.title;

  const tabs: { id: TabId; label: string; icon: React.ReactNode; locked?: boolean }[] = [
    { id: 'overview', label: '校務研究總覽', icon: <BarChart3 className="w-4 h-4" /> },
    {
      id: 'knowledge',
      label: `站內檢索與知識庫 (${(payload.knowledgeDocs || []).length})`,
      icon: <Search className="w-4 h-4" />,
    },
    { id: 'retention', label: '休退學預警與留任', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'enrollment', label: '招生生源與辦學成效', icon: <GraduationCap className="w-4 h-4" /> },
    {
      id: 'ingest',
      label: '多源資料蒐集 (PDPA)',
      icon: <Upload className="w-4 h-4" />,
      locked: !effectivePermissions.canIngestData,
    },
    {
      id: 'ai',
      label: 'AI 自動化校務分析',
      icon: <Sparkles className="w-4 h-4" />,
      locked: !effectivePermissions.canRunAiDeepAnalysis,
    },
    {
      id: 'admin',
      label: '權限管理與資安稽核',
      icon: <ShieldCheck className="w-4 h-4" />,
      locked: !effectivePermissions.canManageUsersAndSecurity,
    },
  ];

  const availableColleges = Array.from(new Set(yearDepartments.map((d) => d.college)));
  const collegeFilteredDepartments =
    selectedCollege === '全部學院'
      ? yearDepartments
      : yearDepartments.filter((d) => d.college === selectedCollege);
  const availableDepartmentNames = collegeFilteredDepartments.map((d) => d.name);

  const handleCollegeChange = (nextCollege: string) => {
    setSelectedCollege(nextCollege);
    setSelectedDepartment('全部系所');
  };

  const latestAvailableYear = availableYears.length > 0 ? availableYears[availableYears.length - 1] : null;

  const handleResetSlicers = () => {
    setSelectedYear(latestAvailableYear);
    setSelectedSemester('ALL');
    setSelectedCollege('全部學院');
    setSelectedDepartment('全部系所');
  };

  const hasCustomFilter =
    selectedYear !== latestAvailableYear ||
    selectedSemester !== 'ALL' ||
    selectedCollege !== '全部學院' ||
    selectedDepartment !== '全部系所';

  return (
    <div className="min-h-screen bg-[#F4F6F9] pb-12">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 pt-4 space-y-4">
        {/* Executive University Hero Banner */}
        <header className="relative z-30 rounded-2xl bg-gradient-to-r from-[#0B1F3A] via-[#123656] to-[#0F6962] text-white p-5 sm:p-6 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <img
                src="/ydu-logo.png"
                alt="育達科技大學校徽"
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow-md shrink-0 mt-0.5"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[11px] font-extrabold">
                    育達科技大學 IR 2.0
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-emerald-100 text-[11px] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    PDPA 個資去識別化 (k ≥ {auth.pdpaPolicy.kAnonymityThreshold})
                  </span>
                  {availableYears.length > 0 ? (
                    <label className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-xs font-semibold cursor-pointer transition-colors">
                      <Calendar className="w-3.5 h-3.5 text-amber-300" />
                      <select
                        aria-label="選擇學年度"
                        value={selectedYear ?? ''}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
                      >
                        {[...availableYears].reverse().map((yr) => (
                          <option key={yr} value={yr} className="text-slate-900 bg-white">
                            {formatAcademicYearLabel(yr)}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-xs font-semibold">
                      <Calendar className="w-3.5 h-3.5 text-amber-300" />
                      待匯入真實學年度資料
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {payload.meta.universityName}｜{payload.meta.systemName}
                </h1>
                <p className="text-xs text-teal-100/90 mt-1">
                  對齊教育部大專校院校務資訊公開平臺基準，整合多源資料安全匯入、休退學早期預警、地端零外洩 AI 自動分析與四級 RBAC／RLS 權限治理
                </p>
              </div>
            </div>

            {/* Active Authenticated User, Super Admin View-Switch & Logout Box */}
            <div className="relative bg-black/25 backdrop-blur-sm border border-white/15 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 min-w-[300px]">
              <div>
                <div className="text-xs font-extrabold text-white">
                  {activeDisplayName}{' '}
                  <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-white/15 text-amber-200 ml-1">
                    {activeRole}
                  </span>
                </div>
                <div className="text-[11px] text-teal-100/90 mt-0.5">{activeTitle}</div>
                <div className="text-[10.5px] text-amber-200/95 mt-0.5">
                  RLS 資料範圍：{payload.rlsScope}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {auth.permissions.canManageUsersAndSecurity && (
                  <button
                    type="button"
                    onClick={handleOpenSwitchMenu}
                    disabled={loadingSwitch}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      previewUser
                        ? 'bg-amber-400 text-slate-900 hover:bg-amber-300'
                        : 'bg-white/15 hover:bg-teal-500 text-white'
                    }`}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    {loadingSwitch ? '切換中...' : '切換視角'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-rose-600 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  安全登出
                </button>
              </div>

              {/* Super Admin View-As Role Switcher Popover */}
              {switchMenuOpen && auth.permissions.canManageUsersAndSecurity && (
                <div className="absolute right-0 top-full mt-2 w-80 rounded-xl bg-white text-slate-900 shadow-2xl border border-slate-200 p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-[#0F766E]" />
                      總管理者視角切換（免重登模擬檢視）
                    </span>
                    <button
                      type="button"
                      onClick={() => setSwitchMenuOpen(false)}
                      className="text-[11px] text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      關閉
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSwitchView(null)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                      !previewUser
                        ? 'bg-teal-50 border-teal-300 text-teal-900 font-bold'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <div>系統總管理者（完整權限）</div>
                    <div className="text-[10.5px] text-slate-500 font-normal">
                      SUPER_ADMIN・全校三大學院・含後台授權管理
                    </div>
                  </button>

                  <div className="max-h-56 overflow-y-auto space-y-1.5 pt-1">
                    {switchableUsers.map((u) => {
                      const isSelected = previewUser?.id === u.id;
                      return (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => handleSwitchView(u.id)}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-amber-50 border-amber-400 text-amber-950 font-bold'
                              : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold">{u.displayName}</span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              {u.role}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-slate-500 mt-0.5">
                            {u.title}｜RLS：{u.collegeScope || '全校'}
                          </div>
                        </button>
                      );
                    })}
                    {switchableUsers.length === 0 && (
                      <div className="text-[11px] text-slate-500 text-center py-2">
                        尚無其他啟用中的授權帳號可切換檢視
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Super Admin View-As Simulation Banner */}
        {previewUser && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-950 shadow-sm">
            <div className="flex items-center gap-2 font-semibold">
              <Eye className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                總管理者視角模擬中：目前正以 <b>{previewUser.displayName}</b>（{previewUser.role}・RLS：{payload.rlsScope}）的權限檢視系統
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleSwitchView(null)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              返回總管理者視角
            </button>
          </div>
        )}

        {/* Prominent Global Site Search & Knowledge Hub Omnibox Bar */}
        {activeTab !== 'knowledge' && (
          <section className="ir-card p-3.5 sm:p-4 border-l-4 border-l-amber-400 bg-gradient-to-r from-white via-teal-50/40 to-white shadow-sm">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setKnowledgeQuerySeed(globalSearchInput.trim());
                setKnowledgeInitialMode('search_ai');
                setActiveTab('knowledge');
              }}
              className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5"
            >
              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0B1F3A] text-amber-300 text-xs font-extrabold">
                  <Search className="w-3.5 h-3.5" />
                  站內知識與數據檢索
                </span>
              </div>

              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#0F766E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={globalSearchInputRef}
                  type="search"
                  value={globalSearchInput}
                  onChange={(e) => setGlobalSearchInput(e.target.value)}
                  placeholder="輸入關鍵字搜尋全站知識庫、已匯入資料、系所指標、教育部表冊（按 Enter 或 Ctrl+K 檢索，並可用 AI 轉成圖表／表單／摘要）..."
                  className="w-full pl-10 pr-3.5 py-2 text-xs sm:text-sm border-2 border-teal-600/30 rounded-xl bg-white focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 font-medium text-slate-900"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-extrabold shadow-sm cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                  檢索 ＆ AI 整理圖表／摘要
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setKnowledgeInitialMode('manage_kb');
                    setActiveTab('knowledge');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-extrabold cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#0F766E]" />
                  知識庫管理 ({(payload.knowledgeDocs || []).length})
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Sticky Navigation & Power BI Interactive Slicer Ribbon */}
        <section className="ir-card p-3.5 sticky top-2 z-20 backdrop-blur-md bg-white/95 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      if (tab.id === 'knowledge') setKnowledgeInitialMode('search_ai');
                      setActiveTab(tab.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0F766E] text-white shadow-sm'
                        : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                    {tab.locked && <Lock className="w-3 h-3 opacity-60" />}
                  </button>
                );
              })}
            </div>

            {hasCustomFilter && (activeTab === 'overview' || activeTab === 'retention' || activeTab === 'enrollment') && (
              <button
                type="button"
                onClick={handleResetSlicers}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重設全部篩選
              </button>
            )}
          </div>

          {/* Power BI Style Multi-Dimensional Slicer Dock */}
          {(activeTab === 'overview' || activeTab === 'retention' || activeTab === 'enrollment') && (
            <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              {/* Year & Semester Tile Slicers */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-700 mr-1">
                    <Calendar className="w-3.5 h-3.5 text-[#0F766E]" />
                    學年度：
                  </span>
                  {availableYears.length > 0 ? (
                    availableYears.map((yr) => {
                      const active = selectedYear === yr;
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setSelectedYear(yr)}
                          className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0B1F3A] text-amber-300 shadow-sm ring-1 ring-[#0B1F3A]'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {yr}學年
                        </button>
                      );
                    })
                  ) : (
                    <span className="text-xs text-slate-400 font-medium">尚無已匯入學年度（請至「多源資料蒐集」匯入）</span>
                  )}
                </div>

                <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
                  <span className="text-xs font-extrabold text-slate-700 mr-0.5">學期：</span>
                  {(
                    [
                      ['ALL', '全學年'],
                      ['1', '第1學期 (上)'],
                      ['2', '第2學期 (下)'],
                    ] as const
                  ).map(([code, label]) => {
                    const active = selectedSemester === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSelectedSemester(code)}
                        className={`px-2 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0F766E] text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* College + Department Cascading Slicers */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                  <Filter className="w-3.5 h-3.5 text-[#0F766E]" />
                  維度篩選：
                </span>
                {availableColleges.length > 1 && (
                  <select
                    aria-label="學院篩選"
                    value={selectedCollege}
                    onChange={(e) => handleCollegeChange(e.target.value)}
                    className="text-xs font-semibold border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white focus:border-[#0F766E] focus:outline-none"
                  >
                    <option value="全部學院">全部學院（三大學院）</option>
                    {availableColleges.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                )}
                <select
                  aria-label="系所篩選"
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="text-xs font-semibold border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white focus:border-[#0F766E] focus:outline-none"
                >
                  <option value="全部系所">全部系所（{availableDepartmentNames.length} 系所）</option>
                  {availableDepartmentNames.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </section>

        {/* Main Active Module */}
        <main>
          {activeTab === 'overview' && (
            <OverviewModule
              departments={yearDepartments}
              prevYearDepartments={prevYearDepartments}
              annualTrends={payload.annualTrends}
              rlsScope={payload.rlsScope}
              selectedYear={selectedYear}
              periodTag={selectedYear ? formatPeriodShortTag(selectedYear, selectedSemester) : '待匯入'}
              canIngest={effectivePermissions.canIngestData}
              onGoToIngest={() => setActiveTab('ingest')}
              onSelectYear={setSelectedYear}
              selectedCollege={selectedCollege}
              onSelectCollege={handleCollegeChange}
              selectedDepartment={selectedDepartment}
              onSelectDepartment={setSelectedDepartment}
            />
          )}
          {activeTab === 'retention' && (
            <RetentionModule
              departments={collegeFilteredDepartments}
              reasons={yearReasons}
              earlyWarnings={yearWarnings.filter((w) => {
                if (selectedCollege !== '全部學院' && w.college !== selectedCollege) return false;
                if (selectedDepartment !== '全部系所' && w.department !== selectedDepartment) return false;
                return true;
              })}
              earlyWarningBlocked={payload.earlyWarningBlocked}
              pdpaPolicy={auth.pdpaPolicy}
              rlsScope={payload.rlsScope}
              selectedYear={selectedYear}
              selectedDepartment={selectedDepartment}
              onSelectDepartment={setSelectedDepartment}
              canIngest={effectivePermissions.canIngestData}
              onGoToIngest={() => setActiveTab('ingest')}
            />
          )}
          {activeTab === 'enrollment' && (
            <EnrollmentModule
              departments={collegeFilteredDepartments}
              studentOrigins={yearOrigins}
              selectedYear={selectedYear}
              selectedDepartment={selectedDepartment}
              onSelectDepartment={setSelectedDepartment}
              canIngest={effectivePermissions.canIngestData}
              onGoToIngest={() => setActiveTab('ingest')}
            />
          )}
          {activeTab === 'knowledge' && (
            <KnowledgeHubModule
              initialQuery={knowledgeQuerySeed}
              initialMode={knowledgeInitialMode}
              initialDocs={payload.knowledgeDocs || []}
              rlsScope={payload.rlsScope}
              userCollegeScope={previewUser ? previewUser.collegeScope : auth.user.collegeScope}
              canManageKnowledge={
                effectivePermissions.canIngestData ||
                effectivePermissions.canRunAiDeepAnalysis ||
                effectivePermissions.canManageUsersAndSecurity
              }
              canExport={effectivePermissions.canExportDeidentified}
              previewUserId={previewUser?.id || null}
              onKnowledgeMutated={async () => {
                await fetchOverview(previewUser?.id || null, selectedYear ?? undefined);
              }}
            />
          )}
          {activeTab === 'ingest' && (
            <DataIngestModule
              canIngest={effectivePermissions.canIngestData}
              pdpaPolicy={auth.pdpaPolicy}
              datasets={payload.ingestedDatasets}
              annualTrends={payload.annualTrends}
              onDataMutated={async (preferredYear?: number) => {
                await fetchOverview(previewUser?.id || null, preferredYear);
              }}
            />
          )}
          {activeTab === 'ai' && (
            <AiAnalystModule
              canRunAi={effectivePermissions.canRunAiDeepAnalysis}
              rlsScope={payload.rlsScope}
            />
          )}
          {activeTab === 'admin' && (
            <AdminSecurityModule
              canManage={effectivePermissions.canManageUsersAndSecurity}
              onPolicyUpdated={(nextPolicy) => {
                setAuth((prev) => (prev ? { ...prev, pdpaPolicy: nextPolicy } : prev));
                setPayload((prev) => (prev ? { ...prev, pdpaPolicy: nextPolicy } : prev));
              }}
            />
          )}
        </main>

        <footer className="text-center text-xs text-slate-500 pt-4 border-t border-slate-200">
          育達科技大學 校務研究暨永續發展處 (IR & Sustainability)｜符合 ISO 27001 資安標頭與台灣《個人資料保護法》去識別化規範｜校級公開指標對齊教育部大專校院校務資訊公開平臺
        </footer>
      </div>
    </div>
  );
};
