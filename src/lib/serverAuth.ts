import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { UserRole } from '@/lib/authConfig';
import { query } from '@/lib/db';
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
 * Require a valid, active session (and optionally one of the allowed roles) in an API route.
 * Verifies user status against PostgreSQL so suspended accounts are blocked immediately.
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

  const userRes = await query<{ role: UserRole; is_active: boolean }>(
    'SELECT role, is_active FROM users WHERE id = $1 LIMIT 1',
    [session.userId]
  );

  if (userRes.rows.length === 0 || !userRes.rows[0].is_active) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Account is inactive or unavailable.' },
        { status: 401 }
      ),
    };
  }

  const liveRole = userRes.rows[0].role;
  const activeSession: SessionPayload = { ...session, role: liveRole };

  if (allowedRoles && !allowedRoles.includes(liveRole)) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Forbidden: insufficient permissions.' },
        { status: 403 }
      ),
    };
  }

  return { session: activeSession };
}
