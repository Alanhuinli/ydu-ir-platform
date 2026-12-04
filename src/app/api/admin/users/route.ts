import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/authServer';
import { hashPassword, ROLE_PERMISSIONS } from '@/lib/security';
import { appendAuditLog, getStore, toSafeUser } from '@/lib/store';
import { RoleId } from '@/lib/types';

export async function GET() {
  const session = getServerSession();
  if (!session) return NextResponse.json({ error: '請先登入' }, { status: 401 });
  if (!ROLE_PERMISSIONS[session.role].canManageUsersAndSecurity) {
    appendAuditLog({
      actorUsername: session.username,
      actorRole: session.role,
      action: 'ACCESS_DENIED',
      target: '/api/admin/users',
      severity: 'CRITICAL',
      details: `${session.role} 嘗試檢視後台帳號清單遭拒 (HTTP 403)`,
    });
    return NextResponse.json({ error: '僅系統最高管理員可存取後台權限管理' }, { status: 403 });
  }
  const store = getStore();
  return NextResponse.json({ users: store.users.map(toSafeUser) });
}

export async function POST(req: Request) {
  const session = getServerSession();
  if (!session) return NextResponse.json({ error: '請先登入' }, { status: 401 });
  if (!ROLE_PERMISSIONS[session.role].canManageUsersAndSecurity) {
    return NextResponse.json({ error: '權限不足' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const username = String(body.username || '').trim().toLowerCase();
    const displayName = String(body.displayName || '').trim();
    const title = String(body.title || '校務人員').trim();
    const email = String(body.email || `${username}@ydu.edu.tw`).trim();
    const role = (body.role as RoleId) || 'BI_READER';
    const collegeScope = role === 'DEAN_CHAIR' ? String(body.collegeScope || '科技創新學院') : null;
    const password = String(body.password || 'YduUser#2026');

    if (!username || !displayName) {
      return NextResponse.json({ error: '請填寫帳號與姓名' }, { status: 400 });
    }
    const store = getStore();
    if (store.users.some((u) => u.username.toLowerCase() === username)) {
      return NextResponse.json({ error: '此帳號名稱已存在' }, { status: 409 });
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      username,
      displayName,
      title,
      email,
      role,
      collegeScope,
      active: true,
      mfaEnabled: role === 'SUPER_ADMIN' || role === 'IR_ANALYST',
      lastLogin: '尚未登入',
      passwordHash: hashPassword(password),
    };
    store.users.push(newUser);

    appendAuditLog({
      actorUsername: session.username,
      actorRole: session.role,
      action: 'USER_UPDATED',
      target: `新增帳號 ${username}`,
      severity: 'INFO',
      details: `建立新帳號 ${displayName} (${role}${collegeScope ? ` / RLS:${collegeScope}` : ''})`,
    });

    return NextResponse.json({ user: toSafeUser(newUser), users: store.users.map(toSafeUser) });
  } catch {
    return NextResponse.json({ error: '建立帳號失敗' }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const session = getServerSession();
  if (!session) return NextResponse.json({ error: '請先登入' }, { status: 401 });
  if (!ROLE_PERMISSIONS[session.role].canManageUsersAndSecurity) {
    return NextResponse.json({ error: '權限不足' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const store = getStore();
    const target = store.users.find((u) => u.id === body.id);
    if (!target) return NextResponse.json({ error: '找不到指定帳號' }, { status: 404 });
    if (target.username === 'admin' && body.active === false) {
      return NextResponse.json({ error: '不可停用預設最高管理員帳號' }, { status: 400 });
    }

    if (typeof body.active === 'boolean') target.active = body.active;
    if (body.role) target.role = body.role as RoleId;
    if (body.collegeScope !== undefined) {
      target.collegeScope = target.role === 'DEAN_CHAIR' ? body.collegeScope || '科技創新學院' : null;
    }

    appendAuditLog({
      actorUsername: session.username,
      actorRole: session.role,
      action: 'USER_UPDATED',
      target: `變更帳號 ${target.username}`,
      severity: 'WARNING',
      details: `更新權限狀態：role=${target.role}, active=${target.active}, scope=${target.collegeScope || '全校'}`,
    });

    return NextResponse.json({ users: store.users.map(toSafeUser) });
  } catch {
    return NextResponse.json({ error: '更新失敗' }, { status: 400 });
  }
}
