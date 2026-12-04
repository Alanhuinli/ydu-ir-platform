import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/authServer';
import { SESSION_COOKIE_NAME } from '@/lib/security';
import { appendAndSaveAuditLog } from '@/lib/store';

export async function POST() {
  const session = getServerSession();
  if (session) {
    await appendAndSaveAuditLog({
      actorUsername: session.username,
      actorRole: session.role,
      action: 'LOGOUT',
      target: 'YDU IR Portal',
      severity: 'INFO',
      details: '使用者主動登出並銷毀 HttpOnly 會話憑證',
    });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}
