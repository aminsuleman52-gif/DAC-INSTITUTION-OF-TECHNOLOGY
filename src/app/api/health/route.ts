import { NextResponse } from 'next/server';
import {
  classifyDatabaseError,
  inspectDatabaseConfiguration,
  query,
  sanitizeLogError,
} from '@/lib/db';
import { inspectSessionSecretConfiguration } from '@/lib/session';

export const dynamic = 'force-dynamic';

/**
 * Non-sensitive deployment health probe for Vercel environment & PostgreSQL readiness.
 */
export async function GET() {
  const dbDiag = inspectDatabaseConfiguration();
  const secretDiag = inspectSessionSecretConfiguration();

  const dbConfigured = dbDiag.configured;
  const authSecretConfigured = secretDiag.configured;
  const vercelEnv = process.env.VERCEL_ENV || null;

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
      console.error('Health check DB error:', sanitizeLogError(err));
    }
  } else if (dbDiag.errorReason === 'unpooled_neon_url') {
    dbErrorCode = 'UNPOOLED_DB_URL';
    dbErrorHint =
      'DATABASE_URL uses an unpooled Neon hostname. Switch DATABASE_URL in Vercel to the Neon "-pooler" URL and redeploy.';
  } else if (dbDiag.errorReason === 'unsafe_ssl') {
    dbErrorCode = 'UNSAFE_DB_SSL';
    dbErrorHint = 'DATABASE_URL must use TLS (remove sslmode=disable and use sslmode=require).';
  } else if (dbDiag.errorReason === 'invalid_url') {
    dbErrorCode = 'INVALID_DB_URL';
    dbErrorHint =
      'DATABASE_URL is present but fails postgresql:// URL parsing (check quotes, extra text, or unencoded special password characters).';
  } else {
    dbErrorCode = 'MISSING_DATABASE_URL';
    dbErrorHint = 'Configure DATABASE_URL for this Vercel environment (Production/Preview) and redeploy.';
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
      vercelEnv,
      dbConfigured,
      dbEnvPresent: dbDiag.envPresent,
      dbPooled: dbDiag.isPooled,
      dbConnected,
      schemaReady,
      authSecretConfigured,
      authSecretPresent: secretDiag.envPresent,
      authSecretMeetsMinLength: secretDiag.meetsMinLength,
      portalAccountsReady: adminInstructorAccountsCount >= 2,
      ...(dbErrorCode ? { dbErrorCode, dbErrorHint } : {}),
      timestamp: new Date().toISOString(),
    },
    { status: ok ? 200 : 503 }
  );
}
