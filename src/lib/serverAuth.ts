import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { UserRole } from '@/lib/authConfig';
import { inspectDatabaseConfiguration, query } from '@/lib/db';
import {
  SESSION_COOKIE_NAME,
  SessionPayload,
  inspectSessionSecretConfiguration,
  verifySessionToken,
} from '@/lib/session';

export interface AuthRuntimeConfigCheck {
  ok: boolean;
  errorCode?: string;
  message?: string;
}

/**
 * Inspect database URL and session secret readiness without leaking secret values.
 */
export function checkAuthRuntimeConfig(): AuthRuntimeConfigCheck {
  const dbDiag = inspectDatabaseConfiguration();
  const secretDiag = inspectSessionSecretConfiguration();
  const vercelEnv = process.env.VERCEL_ENV || null;
  const envLabel = vercelEnv ? `Vercel "${vercelEnv}"` : 'the server runtime';

  if (!dbDiag.configured) {
    if (dbDiag.errorReason === 'unpooled_neon_url') {
      return {
        ok: false,
        errorCode: 'UNPOOLED_DB_URL',
        message: `DATABASE_URL in ${envLabel} points to an unpooled Neon endpoint. Set DATABASE_URL to your Neon "-pooler" connection string and redeploy.`,
      };
    }
    if (dbDiag.errorReason === 'unsafe_ssl') {
      return {
        ok: false,
        errorCode: 'UNSAFE_DB_SSL',
        message: `DATABASE_URL in ${envLabel} disables TLS/SSL. Remove sslmode=disable and use sslmode=require.`,
      };
    }
    if (dbDiag.errorReason === 'invalid_url') {
      return {
        ok: false,
        errorCode: 'INVALID_DB_URL',
        message: `DATABASE_URL is present in ${envLabel}, but is not a valid postgresql://... URL. Remove extra quotes/prefixes or URL-encode special characters in the password and redeploy.`,
      };
    }
    return {
      ok: false,
      errorCode: 'MISSING_DATABASE_URL',
      message: `DATABASE_URL is not injected in ${envLabel}. Confirm DATABASE_URL is enabled for this environment in Vercel and redeploy.`,
    };
  }

  if (!secretDiag.configured) {
    if (secretDiag.errorReason === 'weak_secret') {
      return {
        ok: false,
        errorCode: 'WEAK_AUTH_SECRET',
        message: `AUTH_SECRET in ${envLabel} is a weak or placeholder value. Replace it with a strong random secret (16+ characters) and redeploy.`,
      };
    }
    if (secretDiag.envPresent && !secretDiag.meetsMinLength) {
      return {
        ok: false,
        errorCode: 'SHORT_AUTH_SECRET',
        message: `AUTH_SECRET is present in ${envLabel}, but must be at least 16 characters long in production.`,
      };
    }
    return {
      ok: false,
      errorCode: 'MISSING_AUTH_SECRET',
      message: `AUTH_SECRET is not injected in ${envLabel}. Confirm AUTH_SECRET (16+ characters) is enabled for this environment in Vercel and redeploy.`,
    };
  }

  return { ok: true };
}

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
