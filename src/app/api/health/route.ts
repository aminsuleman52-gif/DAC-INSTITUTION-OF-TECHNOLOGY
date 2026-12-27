import { NextResponse } from 'next/server';
import { classifyDatabaseError, isDatabaseConfigured, query } from '@/lib/db';
import { hasSessionSecretConfigured } from '@/lib/session';

export const dynamic = 'force-dynamic';

/**
 * Non-sensitive deployment health probe for Vercel environment & PostgreSQL readiness.
 */
export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  const authSecretConfigured = hasSessionSecretConfigured();

  let dbConnected = false;
  let schemaReady = false;
  let adminInstructorAccountsCount = 0;
  let dbErrorCode: string | null = null;
  let dbErrorHint: string | null = null;

  if (dbConfigured) {
    try {
      await query('SELECT 1');
      dbConnected = true;

      const res = await query<{ cnt: number }>(
        `SELECT COUNT(*)::int AS cnt
         FROM users
         WHERE role IN ('admin', 'instructor', 'sme', 'school_admin') AND is_active = TRUE`
      );
      schemaReady = true;
      adminInstructorAccountsCount = res.rows[0]?.cnt ?? 0;
    } catch (err) {
      const info = classifyDatabaseError(err);
      dbErrorCode = info.code;
      dbErrorHint = info.adminHint;
      console.error('Health check DB error:', info.code, err);
    }
  } else {
    dbErrorCode = 'MISSING_OR_INVALID_DB_URL';
    dbErrorHint = 'Configure a valid PostgreSQL DATABASE_URL in .env.local or Vercel Environment Variables.';
  }

  const ok =
    dbConfigured &&
    dbConnected &&
    schemaReady &&
    authSecretConfigured &&
    adminInstructorAccountsCount >= 2;

  return NextResponse.json(
    {
      status: ok ? 'ok' : 'degraded',
      dbConfigured,
      dbConnected,
      schemaReady,
      authSecretConfigured,
      portalAccountsReady: adminInstructorAccountsCount >= 2,
      ...(dbErrorCode ? { dbErrorCode, dbErrorHint } : {}),
      timestamp: new Date().toISOString(),
    },
    { status: ok ? 200 : 503 }
  );
}
