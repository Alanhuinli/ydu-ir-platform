import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME, SessionPayload, verifySessionToken } from './security';
import { GlobalIrStore, loadStore, resolveUserPermissions } from './store';
import { UserPermissions } from './types';

export interface ActiveSessionContext {
  session: SessionPayload;
  permissions: UserPermissions;
  collegeScope: string | null;
  store: GlobalIrStore;
}

export function getServerSession(): SessionPayload | null {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/**
 * Resolves live RBAC + expiry + active status against the persistent user directory so that
 * when SUPER_ADMIN disables a user or revokes a module permission, it takes effect immediately
 * across all Vercel serverless instances.
 */
export async function getActiveSessionContext(): Promise<ActiveSessionContext | null> {
  const session = getServerSession();
  if (!session) return null;
  const store = await loadStore();
  const liveUser = store.users.find((u) => u.id === session.userId);
  if (liveUser) {
    if (!liveUser.active) return null;
    if (liveUser.expiresAt && new Date(liveUser.expiresAt + 'T23:59:59Z').getTime() < Date.now()) {
      return null;
    }
    return {
      session: {
        ...session,
        role: liveUser.role,
        displayName: liveUser.displayName,
        title: liveUser.title,
        collegeScope: liveUser.collegeScope,
      },
      permissions: resolveUserPermissions(liveUser),
      collegeScope: liveUser.collegeScope,
      store,
    };
  }
  return null;
}
