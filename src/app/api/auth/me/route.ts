import { NextResponse } from 'next/server';
import { getActiveSessionContext } from '@/lib/authServer';
import { getStore } from '@/lib/store';

export async function GET() {
  const ctx = getActiveSessionContext();
  if (!ctx) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const store = getStore();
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
    pdpaPolicy: store.pdpaPolicy,
  });
}
