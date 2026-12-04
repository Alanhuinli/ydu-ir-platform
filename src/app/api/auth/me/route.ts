import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/authServer';
import { ROLE_PERMISSIONS } from '@/lib/security';
import { getStore } from '@/lib/store';

export async function GET() {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const store = getStore();
  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.userId,
      username: session.username,
      displayName: session.displayName,
      title: session.title,
      role: session.role,
      collegeScope: session.collegeScope,
    },
    permissions: ROLE_PERMISSIONS[session.role],
    pdpaPolicy: store.pdpaPolicy,
  });
}
