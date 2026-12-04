import { NextResponse } from 'next/server';
import {
  ROLE_PERMISSIONS,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from '@/lib/security';
import { appendAuditLog, getStore, toSafeUser } from '@/lib/store';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!username || !password) {
      return NextResponse.json({ error: '請輸入帳號與密碼' }, { status: 400 });
    }

    const store = getStore();
    const now = Date.now();
    const attempt = store.loginAttempts[username];
    if (attempt && attempt.lockedUntil > now) {
      const waitMin = Math.ceil((attempt.lockedUntil - now) / 60000);
      return NextResponse.json(
        { error: `登入失敗次數過多，帳號已暫時鎖定（請於 ${waitMin} 分鐘後重試）` },
        { status: 429 }
      );
    }

    const user = store.users.find((u) => u.username.toLowerCase() === username);
    if (!user || !user.active || !verifyPassword(password, user.passwordHash)) {
      const prevCount = attempt ? attempt.count : 0;
      const nextCount = prevCount + 1;
      store.loginAttempts[username] = {
        count: nextCount,
        lockedUntil: nextCount >= 5 ? now + 15 * 60 * 1000 : 0,
      };
      appendAuditLog({
        actorUsername: username || 'unknown',
        actorRole: 'ANONYMOUS',
        action: 'LOGIN_FAILED',
        target: '/api/auth/login',
        severity: nextCount >= 3 ? 'CRITICAL' : 'WARNING',
        details: !user
          ? '查無此帳號之登入嘗試'
          : !user.active
          ? '已停用帳號嘗試登入遭攔截'
          : `密碼驗證失敗（第 ${nextCount} 次）`,
      });
      return NextResponse.json({ error: '帳號或密碼錯誤，或帳號已停用' }, { status: 401 });
    }

    // Clear rate-limit counter & record login
    delete store.loginAttempts[username];
    user.lastLogin = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const safeUser = toSafeUser(user);
    const token = signSessionToken(safeUser, store.pdpaPolicy.sessionTimeoutMinutes);

    appendAuditLog({
      actorUsername: safeUser.username,
      actorRole: safeUser.role,
      action: 'LOGIN_SUCCESS',
      target: 'YDU IR Portal',
      severity: 'INFO',
      details: `${safeUser.displayName} (${safeUser.role}) 通過 scrypt 密碼驗證並簽發 HttpOnly HMAC 會話憑證`,
    });

    const res = NextResponse.json({
      user: safeUser,
      permissions: ROLE_PERMISSIONS[safeUser.role],
      pdpaPolicy: store.pdpaPolicy,
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: store.pdpaPolicy.sessionTimeoutMinutes * 60,
    });
    return res;
  } catch {
    return NextResponse.json({ error: '無效的請求格式' }, { status: 400 });
  }
}
