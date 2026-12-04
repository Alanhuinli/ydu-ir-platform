import { cookies } from 'next/headers';
import { SESSION_COOKIE_NAME, SessionPayload, verifySessionToken } from './security';

export function getServerSession(): SessionPayload | null {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
