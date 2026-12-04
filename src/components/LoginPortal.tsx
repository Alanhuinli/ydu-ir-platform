'use client';

import React, { useState } from 'react';
import { ShieldCheck, Lock, KeyRound, Building2, AlertCircle, Sparkles, Info } from 'lucide-react';

interface LoginPortalProps {
  onLoginSuccess: () => void;
}

export const LoginPortal: React.FC<LoginPortalProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || '登入失敗，請確認帳號密碼與授權狀態');
      } else {
        onLoginSuccess();
      }
    } catch {
      setError('網路連線異常，請稍後再試');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#081A33] via-[#0F2C4C] to-[#0D4F4B] flex items-center justify-center p-4">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-white">
        {/* Left University Branding & Security Compliance Panel */}
        <div className="lg:col-span-5 bg-gradient-to-b from-[#0B1F3A] to-[#10384E] text-white p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              全站權限控管・嚴格門禁模式
            </div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-lg shrink-0">
                <img
                  src="/ydu-logo.png"
                  alt="育達科技大學校徽"
                  className="w-full h-full object-contain"
                />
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
              本系統全面實施「最小權限原則」與總管理者集中授權機制，所有校務統計、休退學預警、資料匯入與 AI 診斷均需經核准之校內帳號登入後方可使用。
            </p>

            <div className="mt-6 space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5 bg-white/5 border border-white/10 rounded-lg p-3">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">ISO 27001 / ISMS 資安防護</div>
                  <div className="text-slate-300 text-[11px] mt-0.5">
                    HttpOnly HMAC-SHA256 簽章會話、scrypt 密碼雜湊、5 次失敗自動鎖定 15 分鐘、全站 CSP / HSTS 標頭。
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-white/5 border border-white/10 rounded-lg p-3">
                <Lock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">台灣個資法 (PDPA) 與 k-匿名保護</div>
                  <div className="text-slate-300 text-[11px] mt-0.5">
                    學號 SHA-256 去識別化、身分證／手機自動剝離、小樣本 (&lt;5人) 遮蔽與不可竄改操作稽核。
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 bg-white/5 border border-white/10 rounded-lg p-3">
                <Building2 className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-white">總管理者集中授權 (RBAC ＋ 院級 RLS)</div>
                  <div className="text-slate-300 text-[11px] mt-0.5">
                    由總管理者統一核發帳號、設定授權效期、學院資料隔離範圍與個別模組開關權限。
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 text-[11px] text-slate-400">
            育達科技大學 校務研究暨永續發展處 (Office of Institutional Research &amp; Sustainability)
          </div>
        </div>

        {/* Right Strict Login Form */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between bg-white">
          <div className="my-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-extrabold text-[#0F172A]">授權人員登入</h3>
                <p className="text-xs text-slate-500 mt-1">
                  請輸入經總管理者核發之單位帳號與密碼（未授權連線一律回傳 HTTP 401）
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center">
                <KeyRound className="w-5 h-5 text-[#0F766E]" />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">授權帳號（Username）</label>
                <input
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 focus:border-[#0F766E]"
                  placeholder="請輸入單位授權帳號"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">密碼（Password）</label>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0F766E]/40 focus:border-[#0F766E]"
                  placeholder="請輸入密碼"
                  required
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0B1F3A] to-[#0F766E] text-white text-sm font-bold hover:opacity-95 transition-opacity disabled:opacity-50 shadow-md cursor-pointer"
              >
                {loading ? '正在驗證加密憑證與授權效期...' : '安全登入育達 IR 決策平台'}
              </button>
            </form>

            {/* Authorization Governance Notice */}
            <div className="mt-7 rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs text-slate-600">
              <div className="font-bold text-slate-800 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#0F766E]" />
                帳號開通與權限變更申請須知
              </div>
              <p className="leading-relaxed">
                本系統採<b>白名單授權制</b>，不開放外部自行註冊。校內各行政處室、學院及系所人員如需申請使用權限、調整院級資料範圍或展延帳號效期，請向<b>校務研究暨永續發展處（總管理者）</b>提出授權申請。
              </p>
            </div>
          </div>

          <div className="mt-6 pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>系統受 ISMS 稽核監控保護</span>
            <span>所有登入嘗試均留存稽核紀錄</span>
          </div>
        </div>
      </div>
    </div>
  );
};
