'use client';

import React, { useState } from 'react';
import { ShieldCheck, Lock, KeyRound, Building2, AlertCircle, Sparkles, UserCheck } from 'lucide-react';

interface LoginPortalProps {
  onLoginSuccess: () => void;
}

const DEMO_ACCOUNTS = [
  {
    username: 'admin',
    password: 'YduAdmin#2026',
    label: '系統最高管理員 (校務研究處)',
    badge: 'SUPER_ADMIN',
    scope: '全校資料＋資料匯入＋AI 診斷＋後台權限／資安稽核',
    color: 'border-rose-300 bg-rose-50/70 hover:bg-rose-50',
  },
  {
    username: 'analyst',
    password: 'YduAnalyst#2026',
    label: '校務研究分析師',
    badge: 'IR_ANALYST',
    scope: '全校分析＋CSV 去識別化匯入＋AI 診斷（無後台權限）',
    color: 'border-teal-300 bg-teal-50/70 hover:bg-teal-50',
  },
  {
    username: 'dean_leisure',
    password: 'YduDean#2026',
    label: '休閒創意學院（院級帳號）',
    badge: 'DEAN_CHAIR (院級 RLS)',
    scope: '僅限檢視「休閒創意學院」4 系所資料與預警（跨院阻隔）',
    color: 'border-blue-300 bg-blue-50/70 hover:bg-blue-50',
  },
  {
    username: 'bi_reader',
    password: 'YduReader#2026',
    label: '教職員唯讀 (bi_reader)',
    badge: 'BI_READER',
    scope: '對標舊版 QlikView：僅看全校去識別化總覽，禁止下載／預警／後台',
    color: 'border-slate-300 bg-slate-50 hover:bg-slate-100',
  },
];

export const LoginPortal: React.FC<LoginPortalProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('YduAdmin#2026');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const doLogin = async (u: string, p: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: u, password: p }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || '登入失敗');
      } else {
        onLoginSuccess();
      }
    } catch {
      setError('網路連線異常，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    doLogin(username, password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#081A33] via-[#0F2C4C] to-[#0D4F4B] flex items-center justify-center p-4">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-white">
        {/* Left University Branding & Security Compliance Panel */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#0B1F3A] to-[#10384E] text-white p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              次世代 AI 校務研究決策平台
            </div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-rose-600 to-amber-500 flex items-center justify-center font-extrabold text-lg shadow-lg">
                育達
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">育達科技大學</h1>
                <p className="text-xs text-teal-200/90">Yu Da University of Science and Technology</p>
              </div>
            </div>
            <h2 className="text-2xl font-extrabold leading-snug mt-4">
              IR 校務分析、資料治理與 AI 自動化決策系統
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed mt-3">
              全面升級取代舊版 QlikView AccessPoint（`bi.ydu.edu.tw`），整合多源校務資料上傳、自動去識別化、休退學預警與地端零外洩 AI 統計推理。
            </p>

            <div className="mt-6 space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5 bg-white/5 border border-white/10 rounded-lg p-3">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">ISO 27001 / 資安防護強化</div>
                  <div className="text-slate-300 text-[11px] mt-0.5">
                    HttpOnly HMAC-SHA256 簽章憑證、scrypt 密碼雜湊、登入暴力破解鎖定與全站 CSP / HSTS 標頭。
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-white/5 border border-white/10 rounded-lg p-3">
                <Lock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">個資法 (PDPA) 與 k-匿名保護</div>
                  <div className="text-slate-300 text-[11px] mt-0.5">
                    上傳自動攔截身分證／手機／Email、學號 SHA-256 雜湊去識別化、小樣本 (&lt;5人) 自動遮蔽與完整稽核軌跡。
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-white/5 border border-white/10 rounded-lg p-3">
                <Building2 className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">四級 RBAC ＋ 學院列層級安全 (RLS)</div>
                  <div className="text-slate-300 text-[11px] mt-0.5">
                    系統管理員、IR 分析師、學院院長（僅看所屬學院）與唯讀 `bi_reader` 嚴格權限隔離。
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 text-[11px] text-slate-400">
            育達科技大學 校務研究暨永續發展處 (Office of Institutional Research & Sustainability)
          </div>
        </div>

        {/* Right Login Form & Instant RBAC Demo Role Switcher */}
        <div className="lg:col-span-7 p-7 sm:p-8 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-xl font-extrabold text-[#0F172A]">校務單一身分驗證登入</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  未授權連線無法存取任何校務分析 API（伺服器端強制回傳 HTTP 401）
                </p>
              </div>
              <KeyRound className="w-6 h-6 text-[#0F766E]" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">帳號（校務帳號 / Username）</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 focus:border-[#0F766E]"
                  placeholder="輸入帳號，例如 admin 或 bi_reader"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">密碼（Password）</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 focus:border-[#0F766E]"
                  placeholder="輸入密碼"
                  required
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#0B1F3A] to-[#0F766E] text-white text-sm font-bold hover:opacity-95 transition-opacity disabled:opacity-50 shadow-sm cursor-pointer"
              >
                {loading ? '正在驗證加密憑證...' : '安全登入育達 IR 決策平台'}
              </button>
            </form>

            {/* Quick RBAC Role Verification Cards */}
            <div className="mt-6 pt-5 border-t border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2.5">
                <UserCheck className="w-4 h-4 text-[#0F766E]" />
                一鍵切換測試四級權限（體驗不同角色之 RBAC 與院級 RLS 隔離）：
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setUsername(acc.username);
                      setPassword(acc.password);
                      doLogin(acc.username, acc.password);
                    }}
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${acc.color}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-extrabold text-slate-900">{acc.label}</span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-white/90 rounded border border-slate-200 text-slate-700">
                        {acc.username}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 leading-snug">{acc.scope}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 text-[11px] text-slate-400 text-right">
            所有登入與操作行為皆自動寫入不可竄改之資安稽核日誌
          </div>
        </div>
      </div>
    </div>
  );
};
