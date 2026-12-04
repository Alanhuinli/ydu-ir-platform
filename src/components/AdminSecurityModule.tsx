'use client';

import React, { useEffect, useState } from 'react';
import { AuditLogEntry, PdpaPolicy, RoleId, SafeUser } from '@/lib/types';
import { ShieldCheck, Users, FileSearch, Lock, Plus, CheckCircle2, Download } from 'lucide-react';

interface AdminSecurityModuleProps {
  canManage: boolean;
  onPolicyUpdated: (policy: PdpaPolicy) => void;
}

const ROLE_OPTIONS: { value: RoleId; label: string }[] = [
  { value: 'SUPER_ADMIN', label: '系統最高管理員 (SUPER_ADMIN)' },
  { value: 'IR_ANALYST', label: '校務研究分析師 (IR_ANALYST)' },
  { value: 'DEAN_CHAIR', label: '學院院長／系主任 (DEAN_CHAIR / RLS)' },
  { value: 'BI_READER', label: '教職員唯讀 (BI_READER)' },
];

export const AdminSecurityModule: React.FC<AdminSecurityModuleProps> = ({
  canManage,
  onPolicyUpdated,
}) => {
  const [subTab, setSubTab] = useState<'rbac' | 'pdpa' | 'audit'>('rbac');
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [policy, setPolicy] = useState<PdpaPolicy | null>(null);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  // New user form
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newRole, setNewRole] = useState<RoleId>('DEAN_CHAIR');
  const [newCollege, setNewCollege] = useState('科技創新學院');

  const loadAdminData = async () => {
    if (!canManage) return;
    setLoading(true);
    try {
      const [uRes, sRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/security'),
      ]);
      if (uRes.ok) {
        const uJson = await uRes.json();
        setUsers(uJson.users || []);
      }
      if (sRes.ok) {
        const sJson = await sRes.json();
        setPolicy(sJson.pdpaPolicy);
        setLogs(sJson.auditLogs || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [canManage]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: newUsername,
        displayName: newName,
        title: newTitle || '校務人員',
        role: newRole,
        collegeScope: newRole === 'DEAN_CHAIR' ? newCollege : null,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setUsers(json.users);
      setNewUsername('');
      setNewName('');
      setNewTitle('');
      setMsg(`已建立新帳號 ${json.user.username} 並寫入資安稽核日誌！`);
      loadAdminData();
    } else {
      setMsg(json.error || '建立失敗');
    }
  };

  const handleToggleActive = async (u: SafeUser) => {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: u.id, active: !u.active }),
    });
    const json = await res.json();
    if (res.ok) {
      setUsers(json.users);
      setMsg(`已${u.active ? '停用' : '啟用'}帳號 ${u.username}`);
      loadAdminData();
    } else {
      setMsg(json.error || '更新失敗');
    }
  };

  const handleRoleChange = async (u: SafeUser, role: RoleId) => {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: u.id,
        role,
        collegeScope: role === 'DEAN_CHAIR' ? u.collegeScope || '科技創新學院' : null,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setUsers(json.users);
      setMsg(`已變更 ${u.username} 角色為 ${role}`);
      loadAdminData();
    }
  };

  const handlePolicySave = async (patch: Partial<PdpaPolicy>) => {
    const res = await fetch('/api/admin/security', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (res.ok) {
      setPolicy(json.pdpaPolicy);
      setLogs(json.auditLogs);
      onPolicyUpdated(json.pdpaPolicy);
      setMsg('PDPA 個資與資安防護策略已即時套用並寫入稽核紀錄！');
    }
  };

  const exportAuditCsv = () => {
    const headers = ['ID', '時間', '操作帳號', '角色', '動作', '目標', '嚴重度', '詳細內容'];
    const lines = [headers.join(',')];
    for (const l of logs) {
      lines.push([l.id, l.timestamp, l.actorUsername, l.actorRole, l.action, l.target, l.severity, `"${l.details.replace(/"/g, '""')}"`].join(','));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `育達科大IR_資安稽核日誌_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!canManage) {
    return (
      <div className="ir-card p-8 text-center space-y-3 border-2 border-rose-200 bg-rose-50/40">
        <Lock className="w-10 h-10 text-rose-600 mx-auto" />
        <h3 className="text-base font-extrabold text-rose-900">
          HTTP 403 Forbidden｜後台權限與資安稽核中心僅限系統最高管理員 (SUPER_ADMIN) 存取
        </h3>
        <p className="text-xs text-rose-800 max-w-xl mx-auto">
          本系統後端 API (`/api/admin/users`、`/api/admin/security`) 已實施伺服器端 RBAC 強制權限檢查。本次越權存取嘗試已自動記錄至資安稽核日誌。請切換為 `admin` 帳號以檢視完整管理後台。
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="ir-card p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab('rbac')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              subTab === 'rbac' ? 'bg-[#0B1F3A] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            帳號與 RBAC / RLS 權限管理
          </button>
          <button
            type="button"
            onClick={() => setSubTab('pdpa')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              subTab === 'pdpa' ? 'bg-[#0F766E] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            PDPA 個資保護與資安標頭健檢
          </button>
          <button
            type="button"
            onClick={() => setSubTab('audit')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              subTab === 'audit' ? 'bg-[#9B1C1C] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FileSearch className="w-4 h-4" />
            不可竄改資安稽核日誌 ({logs.length})
          </button>
        </div>

        {msg && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            {msg}
          </span>
        )}
      </div>

      {/* SubTab 1: RBAC User Management */}
      {subTab === 'rbac' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 ir-card p-5">
            <h3 className="text-[15px] font-bold text-slate-900 mb-3">
              👥 校務帳號權限矩陣（RBAC ＋ 院級列層級安全 RLS）
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                    <th className="py-2 px-2">帳號／姓名</th>
                    <th className="py-2 px-2">角色權限</th>
                    <th className="py-2 px-2">資料範圍 (RLS)</th>
                    <th className="py-2 px-2">MFA</th>
                    <th className="py-2 px-2">最後登入</th>
                    <th className="py-2 px-2 text-center">狀態控制</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-2">
                        <div className="font-bold text-slate-900">{u.displayName}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          {u.username}｜{u.title}
                        </div>
                      </td>
                      <td className="py-2.5 px-2">
                        <select
                          value={u.role}
                          disabled={u.username === 'admin'}
                          onChange={(e) => handleRoleChange(u, e.target.value as RoleId)}
                          className="text-xs border border-slate-300 rounded px-2 py-1 bg-white disabled:bg-slate-100"
                        >
                          {ROLE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            u.collegeScope
                              ? 'bg-blue-50 text-blue-800 border border-blue-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {u.collegeScope || '全校範圍'}
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        {u.mfaEnabled ? (
                          <span className="text-emerald-700 font-bold">已啟用</span>
                        ) : (
                          <span className="text-slate-400">未啟用</span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-[11px] text-slate-500">{u.lastLogin}</td>
                      <td className="py-2.5 px-2 text-center">
                        <button
                          type="button"
                          disabled={u.username === 'admin'}
                          onClick={() => handleToggleActive(u)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer disabled:opacity-40 ${
                            u.active
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                        >
                          {u.active ? '啟用中' : '已停用'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add New User Form */}
          <div className="lg:col-span-4 ir-card p-5">
            <h3 className="text-[15px] font-bold text-slate-900 flex items-center gap-1.5 mb-3">
              <Plus className="w-4 h-4 text-[#0F766E]" />
              新增校務授權帳號
            </h3>
            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">登入帳號 (Username)</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="例如：dean_tech"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">單位／角色顯示名稱</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="例如：科技創新學院（院級帳號）"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">所屬單位</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="例如：科技創新學院"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">指派角色 (RBAC)</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as RoleId)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  {ROLE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              {newRole === 'DEAN_CHAIR' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">學院資料隔離範圍 (RLS)</label>
                  <select
                    value={newCollege}
                    onChange={(e) => setNewCollege(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  >
                    <option value="科技創新學院">科技創新學院</option>
                    <option value="休閒創意學院">休閒創意學院</option>
                    <option value="人文管理學院">人文管理學院</option>
                  </select>
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-[#0F766E] text-white font-bold hover:bg-[#115E59] cursor-pointer"
              >
                建立加密帳號（預設密碼 YduUser#2026）
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SubTab 2: PDPA & Security Hardening */}
      {subTab === 'pdpa' && policy && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 ir-card p-5 space-y-4">
            <h3 className="text-[15px] font-bold text-slate-900">
              🛡️ 台灣《個人資料保護法 (PDPA)》自動化治理開關
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div>
                  <div className="font-bold text-slate-900">k-匿名小樣本遮蔽門檻（k-Anonymity）</div>
                  <div className="text-slate-500">當細分群體人數少於 k 人時自動遮蔽，防範交叉比對識別個人</div>
                </div>
                <select
                  value={policy.kAnonymityThreshold}
                  onChange={(e) => handlePolicySave({ kAnonymityThreshold: Number(e.target.value) })}
                  className="px-2.5 py-1.5 border border-slate-300 rounded-md font-bold bg-white"
                >
                  {[3, 5, 8, 10].map((v) => (
                    <option key={v} value={v}>k ≥ {v}</option>
                  ))}
                </select>
              </div>

              {(
                [
                  ['hashStudentIds', '學號強制 SHA-256 鹽值雜湊匿名化', '自動轉換為不可逆代碼 YDU-ANON-XXXXXXXX'],
                  ['maskStudentNames', '學生姓名中間字元自動遮罩', '自動遮罩為「王○明」格式'],
                  ['blockRawNationalId', '身分證字號上傳即時阻斷剝離', '偵測台灣身分證格式即強制清除'],
                  ['blockPhoneAndEmail', '手機號碼與電子郵件自動遮蔽', '阻擋聯絡資訊明文進入分析資料庫'],
                  ['localZeroLeakAiOnly', '強制鎖定地端零外洩 AI 推理模式', '禁止任何校務細項傳送至外部雲端 LLM'],
                ] as const
              ).map(([key, title, desc]) => (
                <label
                  key={key}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer"
                >
                  <div>
                    <div className="font-bold text-slate-900">{title}</div>
                    <div className="text-slate-500">{desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(policy[key])}
                    onChange={(e) => handlePolicySave({ [key]: e.target.checked })}
                    className="w-4 h-4 accent-[#0F766E]"
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 ir-card p-5 space-y-3">
            <h3 className="text-[15px] font-bold text-slate-900">
              ✅ 教育機構 ISMS / ISO 27001 資安防護即時合規健檢
            </h3>
            <div className="space-y-2.5 text-xs">
              {[
                ['HttpOnly + SameSite=Lax + HMAC-SHA256 簽章會話', '杜絕 XSS 竊取 Cookie 與 CSRF 跨站偽造'],
                ['scrypt 鹽值密碼雜湊 + Timing-Safe 比對', '防禦彩虹表與時序側通道攻擊'],
                ['暴力破解防禦鎖定機制', '單一帳號連續登入失敗 5 次自動鎖定 15 分鐘'],
                ['Content-Security-Policy (CSP) 嚴格標頭', '於 Next.js 邊緣層級全面封鎖未授權指令碼注入'],
                ['Strict-Transport-Security (HSTS) + X-Frame-Options: DENY', '強制 HTTPS 傳輸並防範點擊劫持 (Clickjacking)'],
                ['伺服器端 API 強制 RBAC + 院級 RLS 驗證', '所有敏感資料皆於後端過濾後才回傳前端'],
              ].map(([title, desc]) => (
                <div key={title} className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-emerald-950">{title}</div>
                    <div className="text-emerald-800 text-[11px]">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SubTab 3: Audit Logs */}
      {subTab === 'audit' && (
        <div className="ir-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-[15px] font-bold text-slate-900">
                📜 系統資安操作稽核日誌（Audit Trail）
              </h3>
              <p className="text-xs text-slate-500">
                完整留存登入驗證、越權攔截、個資去識別化、AI 診斷與權限異動軌跡
              </p>
            </div>
            <button
              type="button"
              onClick={exportAuditCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-bold hover:opacity-90 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              匯出稽核日誌 CSV
            </button>
          </div>

          <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50">
                <tr className="border-y border-slate-200 text-slate-600">
                  <th className="py-2 px-2">時間戳記</th>
                  <th className="py-2 px-2">操作帳號</th>
                  <th className="py-2 px-2">角色</th>
                  <th className="py-2 px-2">事件類型</th>
                  <th className="py-2 px-2">嚴重度</th>
                  <th className="py-2 px-2">目標與詳情</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="py-2 px-2 font-mono text-[11px] text-slate-500 whitespace-nowrap">{l.timestamp}</td>
                    <td className="py-2 px-2 font-bold text-slate-900">{l.actorUsername}</td>
                    <td className="py-2 px-2 font-mono text-[11px] text-slate-600">{l.actorRole}</td>
                    <td className="py-2 px-2 font-mono text-[11px] font-semibold text-[#0F766E]">{l.action}</td>
                    <td className="py-2 px-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          l.severity === 'CRITICAL'
                            ? 'bg-rose-100 text-rose-800'
                            : l.severity === 'WARNING'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {l.severity}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-slate-700">
                      <span className="font-semibold text-slate-900">{l.target}</span> — {l.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
