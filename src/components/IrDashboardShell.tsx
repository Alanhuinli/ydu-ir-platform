'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AcademicYearTrend,
  DepartmentMetric,
  EarlyWarningStudent,
  IngestedDataset,
  PdpaPolicy,
  RetentionReason,
  RoleId,
} from '@/lib/types';
import { LoginPortal } from './LoginPortal';
import { OverviewModule } from './OverviewModule';
import { RetentionModule } from './RetentionModule';
import { EnrollmentModule } from './EnrollmentModule';
import { DataIngestModule } from './DataIngestModule';
import { AiAnalystModule } from './AiAnalystModule';
import { AdminSecurityModule } from './AdminSecurityModule';
import {
  BarChart3,
  AlertTriangle,
  GraduationCap,
  Upload,
  Sparkles,
  ShieldCheck,
  LogOut,
  Lock,
} from 'lucide-react';

type TabId = 'overview' | 'retention' | 'enrollment' | 'ingest' | 'ai' | 'admin';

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
  departments: (DepartmentMetric & { suspensionDisplay?: string; dropoutDisplay?: string })[];
  annualTrends: AcademicYearTrend[];
  retentionReasons: RetentionReason[];
  studentOrigins: { region: string; count: number; type: string }[];
  earlyWarnings: EarlyWarningStudent[];
  earlyWarningBlocked: boolean;
  ingestedDatasets: IngestedDataset[];
}

export const IrDashboardShell: React.FC = () => {
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [payload, setPayload] = useState<OverviewPayload | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [selectedCollege, setSelectedCollege] = useState<string>('全部學院');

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
      setSelectedCollege('全部學院');

      const dataRes = await fetch('/api/ir/overview', { cache: 'no-store' });
      if (dataRes.ok) {
        const dataJson = await dataRes.json();
        setPayload(dataJson);
      }
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    fetchSessionAndData();
  }, [fetchSessionAndData]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuth(null);
    setPayload(null);
    setActiveTab('overview');
  };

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

  const tabs: { id: TabId; label: string; icon: React.ReactNode; locked?: boolean }[] = [
    { id: 'overview', label: '校務研究總覽', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'retention', label: '休退學預警與留任', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'enrollment', label: '招生生源與辦學成效', icon: <GraduationCap className="w-4 h-4" /> },
    {
      id: 'ingest',
      label: '多源資料蒐集 (PDPA)',
      icon: <Upload className="w-4 h-4" />,
      locked: !auth.permissions.canIngestData,
    },
    {
      id: 'ai',
      label: 'AI 自動化校務分析',
      icon: <Sparkles className="w-4 h-4" />,
      locked: !auth.permissions.canRunAiDeepAnalysis,
    },
    {
      id: 'admin',
      label: '權限管理與資安稽核',
      icon: <ShieldCheck className="w-4 h-4" />,
      locked: !auth.permissions.canManageUsersAndSecurity,
    },
  ];

  const availableColleges = Array.from(new Set(payload.departments.map((d) => d.college)));

  return (
    <div className="min-h-screen bg-[#F4F6F9] pb-12">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 pt-4 space-y-4">
        {/* Executive University Hero Banner */}
        <header className="rounded-2xl bg-gradient-to-r from-[#0B1F3A] via-[#123656] to-[#0F6962] text-white p-5 sm:p-6 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-md shrink-0 mt-0.5">
                <img
                  src="/ydu-logo.png"
                  alt="育達科技大學校徽"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-900 text-[11px] font-extrabold">
                    育達科技大學 IR 2.0
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/40 text-emerald-100 text-[11px] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    PDPA 個資去識別化 (k ≥ {auth.pdpaPolicy.kAnonymityThreshold})
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-xs font-medium">
                    {payload.meta.academicYear}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {payload.meta.universityName}｜{payload.meta.systemName}
                </h1>
                <p className="text-xs text-teal-100/90 mt-1">
                  對齊教育部大專校院校務資訊公開平臺基準，整合多源資料安全匯入、休退學早期預警、地端零外洩 AI 自動分析與四級 RBAC／RLS 權限治理
                </p>
              </div>
            </div>

            {/* Active Authenticated User & Logout Box */}
            <div className="bg-black/25 backdrop-blur-sm border border-white/15 rounded-xl p-3.5 flex items-center justify-between gap-4 min-w-[280px]">
              <div>
                <div className="text-xs font-extrabold text-white">
                  {auth.user.displayName}{' '}
                  <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-white/15 text-amber-200 ml-1">
                    {auth.user.role}
                  </span>
                </div>
                <div className="text-[11px] text-teal-100/90 mt-0.5">{auth.user.title}</div>
                <div className="text-[10.5px] text-amber-200/95 mt-0.5">
                  RLS 資料範圍：{payload.rlsScope}
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-rose-600 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                切換／登出
              </button>
            </div>
          </div>
        </header>

        {/* Sticky Navigation & College Slicer */}
        <section className="ir-card p-3.5 sticky top-2 z-20 backdrop-blur-md bg-white/95 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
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

            {availableColleges.length > 1 && (activeTab === 'overview' || activeTab === 'retention' || activeTab === 'enrollment') && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">學院篩選：</span>
                <select
                  value={selectedCollege}
                  onChange={(e) => setSelectedCollege(e.target.value)}
                  className="text-xs font-semibold border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                >
                  <option value="全部學院">全部學院（三大學院）</option>
                  {availableColleges.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </section>

        {/* Main Active Module */}
        <main>
          {activeTab === 'overview' && (
            <OverviewModule
              departments={payload.departments}
              annualTrends={payload.annualTrends}
              rlsScope={payload.rlsScope}
              selectedCollege={selectedCollege}
              onSelectCollege={setSelectedCollege}
            />
          )}
          {activeTab === 'retention' && (
            <RetentionModule
              departments={
                selectedCollege === '全部學院'
                  ? payload.departments
                  : payload.departments.filter((d) => d.college === selectedCollege)
              }
              reasons={payload.retentionReasons}
              earlyWarnings={
                selectedCollege === '全部學院'
                  ? payload.earlyWarnings
                  : payload.earlyWarnings.filter((w) => w.college === selectedCollege)
              }
              earlyWarningBlocked={payload.earlyWarningBlocked}
              pdpaPolicy={auth.pdpaPolicy}
              rlsScope={payload.rlsScope}
            />
          )}
          {activeTab === 'enrollment' && (
            <EnrollmentModule
              departments={
                selectedCollege === '全部學院'
                  ? payload.departments
                  : payload.departments.filter((d) => d.college === selectedCollege)
              }
              studentOrigins={payload.studentOrigins}
            />
          )}
          {activeTab === 'ingest' && (
            <DataIngestModule
              canIngest={auth.permissions.canIngestData}
              pdpaPolicy={auth.pdpaPolicy}
              datasets={payload.ingestedDatasets}
              onDatasetsChange={(next) =>
                setPayload((prev) => (prev ? { ...prev, ingestedDatasets: next } : prev))
              }
            />
          )}
          {activeTab === 'ai' && (
            <AiAnalystModule
              canRunAi={auth.permissions.canRunAiDeepAnalysis}
              rlsScope={payload.rlsScope}
            />
          )}
          {activeTab === 'admin' && (
            <AdminSecurityModule
              canManage={auth.permissions.canManageUsersAndSecurity}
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
