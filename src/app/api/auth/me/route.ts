import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';

export async function GET() {
  const ctx = await getActiveSessionContext();
  if (!ctx) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      id: ctx.session.userId,
      username: ctx.session.username,
      displayName: ctx.session.displayName,
      title: ctx.session.title,
      role: ctx.session.role,
      collegeScope: ctx.collegeScope,
    },
    permissions: ctx.permissions,
    pdpaPolicy: ctx.store.pdpaPolicy,
  });
}
