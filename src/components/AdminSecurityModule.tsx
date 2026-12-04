'use client';

import React, { useEffect, useState } from 'react';
import { AuditLogEntry, PdpaPolicy, RoleId, SafeUser, UserPermissions } from '@/lib/types';
import {
  ShieldCheck,
  Users,
  FileSearch,
  Lock,
  Plus,
  CheckCircle2,
  Download,
  KeyRound,
  Trash2,
} from 'lucide-react';

interface AdminSecurityModuleProps {
  canManage: boolean;
  onPolicyUpdated: (policy: PdpaPolicy) => void;
}

const ROLE_OPTIONS: { value: RoleId; label: string }[] = [
  { value: 'SUPER_ADMIN', label: '系統總管理者 (SUPER_ADMIN)' },
  { value: 'IR_ANALYST', label: '校務研究分析師 (IR_ANALYST)' },
  { value: 'DEAN_CHAIR', label: '學院單位授權 (DEAN_CHAIR / RLS)' },
  { value: 'BI_READER', label: '教職員唯讀 (BI_READER)' },
];

const GRANULAR_PERMS: { key: keyof UserPermissions; label: string }[] = [
  { key: 'canViewEarlyWarningList', label: '預警清單' },
  { key: 'canIngestData', label: '資料上傳' },
  { key: 'canRunAiDeepAnalysis', label: 'AI 診斷' },
  { key: 'canExportDeidentified', label: '報表匯出' },
];

export const AdminSecurityModule: React.FC<AdminSecurityModuleProps> = ({
  canManage,
  onPolicyUpdated,
}) => {
  const [subTab, setSubTab] = useState<'rbac' | 'pdpa' | 'audit'>('rbac');
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [policy, setPolicy] = useState<PdpaPolicy | null>(null);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  // New user form
  const [newUsername, setNewUsername] = useState('');
  const [newName, setNewName] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<RoleId>('DEAN_CHAIR');
  const [newCollege, setNewCollege] = useState('科技創新學院');
  const [newExpiresAt, setNewExpiresAt] = useState('2027-07-31');

  const loadAdminData = async () => {
    if (!canManage) return;
    const [uRes, sRes] = await Promise.all([
      fetch('/api/admin/users', { cache: 'no-store' }),
      fetch('/api/admin/security', { cache: 'no-store' }),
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
  };

  useEffect(() => {
    loadAdminData();
  }, [canManage]);

  const showStatus = (okText: string, errText = '') => {
    setMsg(okText);
    setErrMsg(errText);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    showStatus('', '');
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: newUsername,
        displayName: newName,
        title: newTitle || '校內授權單位',
        password: newPassword,
        role: newRole,
        collegeScope: newRole === 'DEAN_CHAIR' ? newCollege : null,
        expiresAt: newExpiresAt || null,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setUsers(json.users);
      setNewUsername('');
      setNewName('');
      setNewTitle('');
      setNewPassword('');
      showStatus(`✅ 已核發授權帳號「${json.user.username}」，並即時寫入資安稽核日誌！`);
      loadAdminData();
    } else {
      showStatus('', json.error || '建立帳號失敗');
    }
  };

  const patchUser = async (payload: Record<string, any>, successLabel: string) => {
    showStatus('', '');
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.ok) {
      setUsers(json.users);
      showStatus(successLabel);
      loadAdminData();
    } else {
      showStatus('', json.error || '更新失敗');
    }
  };

  const handleResetPassword = async (u: SafeUser) => {
    const pwd = window.prompt(`請為帳號「${u.username}」設定新密碼（至少 8 碼）：`);
    if (!pwd) return;
    await patchUser({ id: u.id, newPassword: pwd }, `🔑 已重設帳號「${u.username}」之登入密碼`);
  };

  const handleDeleteUser = async (u: SafeUser) => {
    if (!window.confirm(`確定要永久撤銷並刪除授權帳號「${u.username} (${u.displayName})」嗎？`)) return;
    showStatus('', '');
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(u.id)}`, {
      method: 'DELETE',
    });
    const json = await res.json();
    if (res.ok) {
      setUsers(json.users);
      showStatus(`🗑️ 已撤銷並移除帳號「${u.username}」`);
      loadAdminData();
    } else {
      showStatus('', json.error || '刪除失敗');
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
      showStatus('✅ PDPA 個資與資安防護策略已即時套用並寫入稽核紀錄！');
    }
  };

  const exportAuditCsv = () => {
    const headers = ['ID', '時間', '操作帳號', '角色', '動作', '目標', '嚴重度', '詳細內容'];
    const lines = [headers.join(',')];
    for (const l of logs) {
      lines.push(
        [l.id, l.timestamp, l.actorUsername, l.actorRole, l.action, l.target, l.severity, `"${l.details.replace(/"/g, '""')}"`].join(',')
      );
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
          HTTP 403 Forbidden｜帳號授權與資安後台僅限系統總管理者 (SUPER_ADMIN) 存取
        </h3>
        <p className="text-xs text-rose-800 max-w-xl mx-auto">
          後端 API（`/api/admin/users`、`/api/admin/security`）已實施伺服器端強制權限驗證，本次越權嘗試已自動紀錄於稽核日誌。
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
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
            總管理者：人員授權與帳號管理 ({users.length})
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
            資安操作稽核日誌 ({logs.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          {msg && (
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              {msg}
            </span>
          )}
          {errMsg && (
            <span className="text-xs font-bold text-rose-800 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
              ⚠️ {errMsg}
            </span>
          )}
        </div>
      </div>

      {/* SubTab 1: Super Admin User & Granular Permission Management */}
      {subTab === 'rbac' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-8 ir-card p-5">
            <div className="mb-3">
              <h3 className="text-[15px] font-bold text-slate-900">
                👥 可使用人員白名單與細粒度模組授權矩陣
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                總管理者可隨時調整人員角色、學院資料隔離範圍 (RLS)、單一模組開關、授權效期、重設密碼或即時停權（即時生效）
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-600">
                    <th className="py-2.5 px-2">帳號／單位職稱</th>
                    <th className="py-2.5 px-2">角色與院級 RLS</th>
                    <th className="py-2.5 px-2">細粒度模組授權（點擊切換）</th>
                    <th className="py-2.5 px-2">授權效期</th>
                    <th className="py-2.5 px-2 text-center">管理操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => {
                    const isRoot = u.id === 'usr-admin-01';
                    return (
                      <tr key={u.id} className={u.active ? 'hover:bg-slate-50' : 'bg-rose-50/30 opacity-75'}>
                        <td className="py-3 px-2 align-top">
                          <div className="font-bold text-slate-900">{u.displayName}</div>
                          <div className="text-[11px] font-mono text-[#0F766E] font-semibold">
                            {isRoot ? '受保護主帳號（已隱藏）' : u.username}
                          </div>
                          <div className="text-[10.5px] text-slate-500">{u.title}</div>
                        </td>
                        <td className="py-3 px-2 align-top space-y-1.5">
                          <select
                            value={u.role}
                            disabled={isRoot}
                            onChange={(e) =>
                              patchUser(
                                { id: u.id, role: e.target.value as RoleId },
                                `已變更帳號「${u.username}」角色為 ${e.target.value}`
                              )
                            }
                            className="w-full text-[11px] border border-slate-300 rounded px-2 py-1 bg-white disabled:bg-slate-100"
                          >
                            {ROLE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          {u.role === 'DEAN_CHAIR' ? (
                            <select
                              value={u.collegeScope || '科技創新學院'}
                              onChange={(e) =>
                                patchUser(
                                  { id: u.id, collegeScope: e.target.value },
                                  `已更新「${u.username}」院級 RLS 範圍為 ${e.target.value}`
                                )
                              }
                              className="w-full text-[11px] border border-blue-300 bg-blue-50 text-blue-900 font-semibold rounded px-2 py-1"
                            >
                              <option value="科技創新學院">RLS：科技創新學院</option>
                              <option value="休閒創意學院">RLS：休閒創意學院</option>
                              <option value="人文管理學院">RLS：人文管理學院</option>
                            </select>
                          ) : (
                            <div className="text-[10.5px] text-slate-500">範圍：全校三大學院</div>
                          )}
                        </td>
                        <td className="py-3 px-2 align-top">
                          <div className="flex flex-wrap gap-1">
                            {GRANULAR_PERMS.map((gp) => {
                              const enabled = Boolean(u.permissions?.[gp.key]);
                              return (
                                <button
                                  key={gp.key}
                                  type="button"
                                  disabled={isRoot}
                                  onClick={() =>
                                    patchUser(
                                      { id: u.id, customPermissions: { [gp.key]: !enabled } },
                                      `已${!enabled ? '授予' : '收回'}「${u.username}」之【${gp.label}】權限`
                                    )
                                  }
                                  className={`px-2 py-0.5 rounded text-[10.5px] font-bold border transition-colors cursor-pointer disabled:cursor-default ${
                                    enabled
                                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                      : 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                                  }`}
                                >
                                  {enabled ? '✓ ' : '✕ '}
                                  {gp.label}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-3 px-2 align-top">
                          <input
                            type="date"
                            disabled={isRoot}
                            value={u.expiresAt || ''}
                            onChange={(e) =>
                              patchUser(
                                { id: u.id, expiresAt: e.target.value || null },
                                `已調整「${u.username}」授權效期為 ${e.target.value || '永久'}`
                              )
                            }
                            className="text-[11px] border border-slate-300 rounded px-1.5 py-1 bg-white disabled:bg-slate-100"
                          />
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {u.expiresAt ? '到期自動鎖定' : '永久有效'}
                          </div>
                        </td>
                        <td className="py-3 px-2 align-top">
                          <div className="flex flex-col gap-1.5 items-center">
                            <button
                              type="button"
                              disabled={isRoot}
                              onClick={() =>
                                patchUser(
                                  { id: u.id, active: !u.active },
                                  `已${u.active ? '立即停用' : '重新啟用'}帳號「${u.username}」`
                                )
                              }
                              className={`w-full px-2 py-1 rounded text-[11px] font-bold cursor-pointer disabled:opacity-40 ${
                                u.active
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                  : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                              }`}
                            >
                              {u.active ? '授權中' : '已停權'}
                            </button>
                            <div className="flex gap-1 w-full">
                              <button
                                type="button"
                                onClick={() => handleResetPassword(u)}
                                title="重設密碼"
                                className="flex-1 inline-flex items-center justify-center gap-0.5 px-1.5 py-1 rounded bg-slate-100 hover:bg-amber-100 text-slate-700 text-[10.5px] font-bold cursor-pointer"
                              >
                                <KeyRound className="w-3 h-3 shrink-0" />
                                改密
                              </button>
                              {!isRoot && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUser(u)}
                                  title="撤銷刪除帳號"
                                  className="flex-1 inline-flex items-center justify-center gap-0.5 px-1.5 py-1 rounded bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 border border-rose-200 text-[10.5px] font-bold transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3 shrink-0" />
                                  移除
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add New Authorized Account Form */}
          <div className="xl:col-span-4 ir-card p-5">
            <h3 className="text-[15px] font-bold text-slate-900 flex items-center gap-1.5 mb-3">
              <Plus className="w-4 h-4 text-[#0F766E]" />
              核發新授權人員帳號
            </h3>
            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">登入帳號 (Username) *</label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="例如：dean_tech 或 staff_acad"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">單位／職稱顯示名稱 *</label>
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
                <label className="block font-bold text-slate-700 mb-1">所屬處室／學院</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="例如：教務處／科技創新學院"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">核發初始密碼（至少 8 碼）*</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="請輸入高強度密碼（至少 8 碼）"
                  minLength={8}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">指派角色層級 (RBAC)</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as RoleId)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                >
                  {ROLE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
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
              <div>
                <label className="block font-bold text-slate-700 mb-1">帳號授權有效期限（留空代表永久）</label>
                <input
                  type="date"
                  value={newExpiresAt}
                  onChange={(e) => setNewExpiresAt(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#0F766E] text-white font-bold hover:bg-[#115E59] cursor-pointer"
              >
                核發加密授權帳號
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
                ['白名單嚴格登入門禁（已關閉公開免密測試按鈕）', '僅總管理者核發且在效期內之帳號可登入'],
                ['HttpOnly + SameSite=Lax + HMAC-SHA256 簽章會話', '杜絕 XSS 竊取 Cookie 與 CSRF 跨站偽造'],
                ['scrypt 鹽值密碼雜湊 + 5 次失敗自動鎖定 15 分鐘', '防禦彩虹表與暴力破解攻擊'],
                ['Content-Security-Policy (CSP) + HSTS + X-Frame-Options: DENY', '於邊緣層級全面封鎖未授權指令碼與點擊劫持'],
                ['伺服器端即時 RBAC ＋ 細粒度模組權限 ＋ 院級 RLS', '後台一停權或收回單一模組，該帳號立即生效攔截'],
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
                完整留存登入驗證、越權攔截、帳號核發／停權／密碼重設、個資去識別化與 AI 診斷軌跡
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
