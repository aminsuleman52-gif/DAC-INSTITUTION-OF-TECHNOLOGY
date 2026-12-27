import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';

export type { PoolClient, QueryResult, QueryResultRow };

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

const TRANSIENT_PG_CODES = new Set(['57P01', '57P02', '57P03', '08000', '08003', '08006', '08001']);
const TRANSIENT_NET_CODES = new Set(['ETIMEDOUT', 'ECONNRESET', 'EPIPE', 'ECONNABORTED', 'ENETUNREACH']);

const DB_ENV_KEYS = [
  'DATABASE_URL',
  'POSTGRES_URL',
  'POSTGRES_PRISMA_URL',
] as const;

type DbEnvKey = (typeof DB_ENV_KEYS)[number];

export type DatabaseConfigErrorReason =
  | 'missing'
  | 'invalid_url'
  | 'unpooled_neon_url'
  | 'unsafe_ssl'
  | null;

function isLocalHostname(hostname: string): boolean {
  const clean = hostname.toLowerCase();
  return clean === 'localhost' || clean === '127.0.0.1' || clean === '::1';
}

/**
 * Clean accidental wrapping quotes, `DATABASE_URL=` prefixes, or `psql '...'` wrappers
 * without accepting arbitrary unrelated URIs embedded in multi-token strings.
 */
export function normalizeDatabaseUrl(raw?: string | null): string {
  if (!raw) return '';
  let value = raw.trim();
  if (!value) return '';

  if (/^(?:export\s+)?(?:DATABASE_URL|POSTGRES_URL|POSTGRES_PRISMA_URL)\s*=/.test(value)) {
    value = value
      .replace(/^(?:export\s+)?(?:DATABASE_URL|POSTGRES_URL|POSTGRES_PRISMA_URL)\s*=\s*/, '')
      .trim();
  }
  if (/^psql\s+/i.test(value)) {
    value = value.replace(/^psql\s+/i, '').trim();
  }

  while (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'")) ||
    (value.startsWith('`') && value.endsWith('`'))
  ) {
    value = value.slice(1, -1).trim();
  }

  return value;
}

function validateDatabaseCandidate(candidate: string): {
  valid: boolean;
  isPooled: boolean;
  reason: Exclude<DatabaseConfigErrorReason, 'missing' | null> | null;
} {
  if (!candidate || /\s/.test(candidate)) {
    return { valid: false, isPooled: false, reason: 'invalid_url' };
  }

  try {
    const parsed = new URL(candidate);
    const isPg = parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:';
    const dbName = parsed.pathname.replace(/^\/+/, '').trim();
    if (!isPg || !parsed.hostname || !dbName) {
      return { valid: false, isPooled: false, reason: 'invalid_url' };
    }

    const local = isLocalHostname(parsed.hostname);
    if (!local && !parsed.username) {
      return { valid: false, isPooled: false, reason: 'invalid_url' };
    }

    const sslMode = (parsed.searchParams.get('sslmode') || '').toLowerCase();
    const sslFlag = (parsed.searchParams.get('ssl') || '').toLowerCase();
    if (!local && (sslMode === 'disable' || sslFlag === '0' || sslFlag === 'false')) {
      return { valid: false, isPooled: false, reason: 'unsafe_ssl' };
    }

    const isNeon = parsed.hostname.toLowerCase().endsWith('.neon.tech');
    const isNeonPooler = parsed.hostname.toLowerCase().includes('-pooler.');
    if (process.env.VERCEL && isNeon && !isNeonPooler) {
      return { valid: false, isPooled: false, reason: 'unpooled_neon_url' };
    }

    const isPooled = local || !isNeon || isNeonPooler;
    return { valid: true, isPooled, reason: null };
  } catch {
    return { valid: false, isPooled: false, reason: 'invalid_url' };
  }
}

export interface DatabaseConfigDiagnostics {
  configured: boolean;
  envPresent: boolean;
  matchedEnvKey: DbEnvKey | null;
  isPooled: boolean;
  errorReason: DatabaseConfigErrorReason;
}

export function inspectDatabaseConfiguration(): DatabaseConfigDiagnostics {
  let envPresent = false;
  let firstFailureReason: DatabaseConfigErrorReason = null;

  for (const key of DB_ENV_KEYS) {
    const raw = process.env[key];
    if (raw && raw.trim()) {
      envPresent = true;
      const normalized = normalizeDatabaseUrl(raw);
      const validation = validateDatabaseCandidate(normalized);
      if (validation.valid) {
        return {
          configured: true,
          envPresent: true,
          matchedEnvKey: key,
          isPooled: validation.isPooled,
          errorReason: null,
        };
      }
      if (!firstFailureReason) {
        firstFailureReason = validation.reason;
      }
    }
  }

  return {
    configured: false,
    envPresent,
    matchedEnvKey: null,
    isPooled: false,
    errorReason: envPresent ? firstFailureReason || 'invalid_url' : 'missing',
  };
}

function resolveRawConnectionString(): string {
  for (const key of DB_ENV_KEYS) {
    const normalized = normalizeDatabaseUrl(process.env[key]);
    if (validateDatabaseCandidate(normalized).valid) {
      return normalized;
    }
  }
  return '';
}

export function isDatabaseConfigured(): boolean {
  return inspectDatabaseConfiguration().configured;
}

export interface DatabaseErrorInfo {
  code: string;
  userMessage: string;
  adminHint: string;
}

/**
 * Return a log-safe error summary with any PostgreSQL connection URI redacted.
 */
export function sanitizeLogError(err: unknown): string {
  const e = err as { code?: string; message?: string } | null;
  const code = e?.code ? `[${String(e.code)}] ` : '';
  const msg = String(e?.message || 'Unknown error').replace(
    /postgres(?:ql)?:\/\/[^\s"'`]+/gi,
    'postgresql://***REDACTED***'
  );
  return `${code}${msg}`;
}

/**
 * Map raw PostgreSQL / network errors to safe, non-sensitive diagnostic messages.
 */
export function classifyDatabaseError(err: unknown): DatabaseErrorInfo {
  const e = err as { code?: string; message?: string; errno?: number } | null;
  const code = String(e?.code || '');
  const msg = String(e?.message || '');
  const lower = msg.toLowerCase();

  if (
    code === 'ERR_INVALID_URL' ||
    lower.includes('invalid url') ||
    lower.includes('not set') ||
    lower.includes('invalid format')
  ) {
    return {
      code: 'INVALID_DB_URL',
      userMessage: 'Server DATABASE_URL format is invalid.',
      adminHint:
        'Set DATABASE_URL in Vercel Environment Variables as a raw Neon pooled postgresql://... URL without quotes or extra text.',
    };
  }
  if (code === '42P01' || lower.includes('does not exist')) {
    return {
      code: 'MISSING_SCHEMA',
      userMessage: 'Database tables are not initialized yet on the active PostgreSQL database.',
      adminHint: 'Run db/schema.sql and db/seed.mjs against the production Neon database.',
    };
  }
  if (code === '28P01' || code === '28000' || lower.includes('password authentication failed')) {
    return {
      code: 'DB_AUTH_FAILED',
      userMessage: 'PostgreSQL authentication failed on the server.',
      adminHint:
        'Update DATABASE_URL in Vercel Environment Variables with valid Neon credentials and redeploy.',
    };
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN' || lower.includes('getaddrinfo')) {
    return {
      code: 'DB_HOST_NOT_FOUND',
      userMessage: 'Database host could not be reached.',
      adminHint:
        'Check the Neon hostname in Vercel DATABASE_URL (ensure the endpoint exists and has no quotes).',
    };
  }
  if (
    TRANSIENT_NET_CODES.has(code) ||
    TRANSIENT_PG_CODES.has(code) ||
    code === 'ECONNREFUSED' ||
    lower.includes('timeout') ||
    lower.includes('connection terminated')
  ) {
    return {
      code: 'DB_CONNECTION_TIMEOUT',
      userMessage: 'Database connection timed out while waking Neon serverless compute.',
      adminHint: 'Retry in a few seconds and confirm your Neon pooled DATABASE_URL is active in Vercel.',
    };
  }
  if (lower.includes('ssl') || lower.includes('certificate') || lower.includes('channel')) {
    return {
      code: 'DB_SSL_ERROR',
      userMessage: 'PostgreSQL TLS/SSL handshake failed.',
      adminHint: 'Ensure your Neon pooled DATABASE_URL uses sslmode=require.',
    };
  }

  return {
    code: 'DB_ERROR',
    userMessage: 'Database request failed on the server.',
    adminHint: 'Check Vercel Function logs and /api/health for configuration diagnostics.',
  };
}

function isTransientConnectionError(err: unknown): boolean {
  const e = err as { code?: string; message?: string } | null;
  const code = String(e?.code || '');
  const lower = String(e?.message || '').toLowerCase();
  return (
    TRANSIENT_PG_CODES.has(code) ||
    TRANSIENT_NET_CODES.has(code) ||
    lower.includes('connection terminated') ||
    lower.includes('timeout exceeded') ||
    lower.includes('econnreset')
  );
}

function getPool(): Pool {
  const connectionString = resolveRawConnectionString();
  if (!connectionString || !isDatabaseConfigured()) {
    throw Object.assign(
      new Error('DATABASE_URL environment variable is missing, unpooled, or invalid format.'),
      { code: 'ERR_INVALID_URL' }
    );
  }

  if (!globalThis.__pgPool) {
    const parsed = new URL(connectionString);
    const local = isLocalHostname(parsed.hostname);

    const pool = new Pool({
      connectionString,
      ssl: local ? false : { rejectUnauthorized: false },
      max: process.env.VERCEL ? 3 : 10,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 25000,
    });

    pool.on('error', (err) => {
      console.error('PostgreSQL pool idle error:', sanitizeLogError(err));
      if (globalThis.__pgPool === pool) {
        globalThis.__pgPool = undefined;
      }
    });

    globalThis.__pgPool = pool;
  }

  return globalThis.__pgPool;
}

async function resetPoolSafely(): Promise<void> {
  const current = globalThis.__pgPool;
  globalThis.__pgPool = undefined;
  if (current) {
    await current.end().catch(() => {});
  }
}

/**
 * Execute a parameterized SQL query against the PostgreSQL pool with one transient retry for Neon wakeups.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  try {
    return await getPool().query<T>(text, params);
  } catch (err) {
    if (isTransientConnectionError(err)) {
      await resetPoolSafely();
      await new Promise((resolve) => setTimeout(resolve, 400));
      return getPool().query<T>(text, params);
    }
    throw err;
  }
}

/**
 * Run multiple SQL statements inside an atomic transaction.
 */
export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  let client: PoolClient;
  try {
    client = await getPool().connect();
  } catch (err) {
    if (isTransientConnectionError(err)) {
      await resetPoolSafely();
      await new Promise((resolve) => setTimeout(resolve, 400));
      client = await getPool().connect();
    } else {
      throw err;
    }
  }

  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
