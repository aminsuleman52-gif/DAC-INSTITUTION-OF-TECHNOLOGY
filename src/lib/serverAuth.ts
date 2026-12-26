import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { UserRole } from '@/lib/authConfig';
import {
  SESSION_COOKIE_NAME,
  SessionPayload,
  verifySessionToken,
} from '@/lib/session';

/**
 * Read and verify the authenticated user from the incoming request cookies.
 */
export async function getCurrentSession(): Promise<SessionPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/**
 * Require a valid session (and optionally one of the allowed roles) in an API route.
 * Returns either `{ session }` or `{ errorResponse }`.
 */
export async function requireAuth(
  allowedRoles?: UserRole[]
): Promise<
  | { session: SessionPayload; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  const session = await getCurrentSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Authentication required.' },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Forbidden: insufficient permissions.' },
        { status: 403 }
      ),
    };
  }

  return { session };
}
