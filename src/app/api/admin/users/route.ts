import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { hashPassword } from '@/lib/security';
import { appendAndSaveAuditLog, appendAuditLogToStore, saveStore, toSafeUser } from '@/lib/store';
import { RoleId, UserPermissions } from '@/lib/types';

export async function GET() {
  const ctx = await getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入' }, { status: 401 });
  if (!ctx.permissions.canManageUsersAndSecurity) {
    await appendAndSaveAuditLog(
      {
        actorUsername: ctx.session.username,
        actorRole: ctx.session.role,
        action: 'ACCESS_DENIED',
        target: '/api/admin/users',
        severity: 'CRITICAL',
        details: `${ctx.session.role} 嘗試檢視後台帳號清單遭拒 (HTTP 403)`,
      },
      ctx.store
    );
    return NextResponse.json({ error: '僅總管理者可存取後台帳號與授權管理' }, { status: 403 });
  }
  return NextResponse.json({ users: ctx.store.users.map(toSafeUser) });
}

export async function POST(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入' }, { status: 401 });
  if (!ctx.permissions.canManageUsersAndSecurity) {
    return NextResponse.json({ error: '權限不足' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const username = String(body.username || '').trim().toLowerCase();
    const displayName = String(body.displayName || '').trim();
    const title = String(body.title || '校內授權單位').trim();
    const email = String(body.email || `${username}@ydu.edu.tw`).trim();
    const role = (body.role as RoleId) || 'BI_READER';
    const collegeScope = role === 'DEAN_CHAIR' ? String(body.collegeScope || '科技創新學院') : null;
    const password = String(body.password || '');
    const expiresAt = body.expiresAt ? String(body.expiresAt).trim() : null;
    const customPermissions = (body.customPermissions || undefined) as Partial<UserPermissions> | undefined;

    if (!username || !displayName) {
      return NextResponse.json({ error: '請填寫登入帳號與單位顯示名稱' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: '安全規範：初始密碼長度至少須 8 碼以上' }, { status: 400 });
    }
    const store = ctx.store;
    if (store.users.some((u) => u.username.toLowerCase() === username)) {
      return NextResponse.json({ error: '此登入帳號已存在' }, { status: 409 });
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
      expiresAt,
      customPermissions,
      lastLogin: '尚未登入',
      passwordHash: hashPassword(password),
    };
    store.users.push(newUser);

    appendAuditLogToStore(store, {
      actorUsername: ctx.session.username,
      actorRole: ctx.session.role,
      action: 'USER_CREATED',
      target: `新增授權帳號 ${username}`,
      severity: 'INFO',
      details: `總管理者核發帳號 ${displayName} (${role}${collegeScope ? ` / RLS:${collegeScope}` : ''}${expiresAt ? ` / 效期至 ${expiresAt}` : ' / 永久'})`,
    });
    await saveStore(store);

    return NextResponse.json({ user: toSafeUser(newUser), users: store.users.map(toSafeUser) });
  } catch {
    return NextResponse.json({ error: '建立授權帳號失敗' }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入' }, { status: 401 });
  if (!ctx.permissions.canManageUsersAndSecurity) {
    return NextResponse.json({ error: '權限不足' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const store = ctx.store;
    const target = store.users.find((u) => u.id === body.id);
    if (!target) return NextResponse.json({ error: '找不到指定帳號' }, { status: 404 });
    const isRoot = target.id === 'usr-admin-01';
    if (isRoot && body.active === false) {
      return NextResponse.json({ error: '不可停用主總管理者帳號' }, { status: 400 });
    }

    const changes: string[] = [];
    if (typeof body.active === 'boolean') {
      target.active = body.active;
      changes.push(`active=${body.active}`);
    }
    if (body.role && !isRoot) {
      target.role = body.role as RoleId;
      target.customPermissions = undefined; // reset overrides when switching role preset
      changes.push(`role=${body.role}`);
    }
    if (body.collegeScope !== undefined) {
      target.collegeScope = target.role === 'DEAN_CHAIR' ? body.collegeScope || '科技創新學院' : null;
      changes.push(`scope=${target.collegeScope || '全校'}`);
    }
    if (body.expiresAt !== undefined) {
      target.expiresAt = body.expiresAt ? String(body.expiresAt) : null;
      changes.push(`expiresAt=${target.expiresAt || '永久'}`);
    }
    if (body.customPermissions && typeof body.customPermissions === 'object' && !isRoot) {
      target.customPermissions = {
        ...(target.customPermissions || {}),
        ...body.customPermissions,
      };
      changes.push(`customPermissions=${JSON.stringify(body.customPermissions)}`);
    }
    if (typeof body.newPassword === 'string' && body.newPassword.length > 0) {
      if (body.newPassword.length < 8) {
        return NextResponse.json({ error: '重設密碼長度至少須 8 碼以上' }, { status: 400 });
      }
      target.passwordHash = hashPassword(body.newPassword);
      changes.push('passwordReset=true');
    }

    const safeTargetLabel = isRoot ? '系統總管理者主帳號' : target.username;
    appendAuditLogToStore(store, {
      actorUsername: ctx.session.username,
      actorRole: ctx.session.role,
      action: 'USER_UPDATED',
      target: `變更帳號授權 ${safeTargetLabel}`,
      severity: 'WARNING',
      details: `總管理者異動授權設定：${changes.join(', ')}`,
    });
    await saveStore(store);

    return NextResponse.json({ users: store.users.map(toSafeUser) });
  } catch {
    return NextResponse.json({ error: '更新帳號授權失敗' }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const ctx = await getActiveSessionContext();
  if (!ctx) return NextResponse.json({ error: '請先登入' }, { status: 401 });
  if (!ctx.permissions.canManageUsersAndSecurity) {
    return NextResponse.json({ error: '權限不足' }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  const store = ctx.store;
  const idx = store.users.findIndex((u) => u.id === id);
  if (idx === -1) return NextResponse.json({ error: '找不到帳號' }, { status: 404 });
  if (store.users[idx].id === 'usr-admin-01') {
    return NextResponse.json({ error: '不可刪除主總管理者帳號' }, { status: 400 });
  }
  const removed = store.users.splice(idx, 1)[0];
  appendAuditLogToStore(store, {
    actorUsername: ctx.session.username,
    actorRole: ctx.session.role,
    action: 'USER_DELETED',
    target: `撤銷刪除帳號 ${removed.username}`,
    severity: 'CRITICAL',
    details: `總管理者永久移除授權帳號 ${removed.displayName} (${removed.username})`,
  });
  await saveStore(store);
  return NextResponse.json({ users: store.users.map(toSafeUser) });
}
