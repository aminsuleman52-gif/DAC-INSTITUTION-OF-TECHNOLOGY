import { NextResponse } from 'next/server';
import { isDatabaseConfigured, query } from '@/lib/db';
import { hasSessionSecretConfigured } from '@/lib/session';

export const dynamic = 'force-dynamic';

/**
 * Non-sensitive deployment health probe for Vercel environment & PostgreSQL readiness.
 */
export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  const authSecretConfigured = hasSessionSecretConfigured();

  let dbConnected = false;
  let adminInstructorAccountsCount = 0;

  if (dbConfigured) {
    try {
      const res = await query<{ cnt: number }>(
        `SELECT COUNT(*)::int AS cnt
         FROM users
         WHERE role IN ('admin', 'instructor', 'sme', 'school_admin') AND is_active = TRUE`
      );
      dbConnected = true;
      adminInstructorAccountsCount = res.rows[0]?.cnt ?? 0;
    } catch (err) {
      console.error('Health check DB error:', err);
    }
  }

  const ok = dbConfigured && dbConnected && authSecretConfigured && adminInstructorAccountsCount >= 2;

  return NextResponse.json(
    {
      status: ok ? 'ok' : 'degraded',
      dbConfigured,
      dbConnected,
      authSecretConfigured,
      portalAccountsReady: adminInstructorAccountsCount >= 2,
      timestamp: new Date().toISOString(),
    },
    { status: ok ? 200 : 503 }
  );
}
