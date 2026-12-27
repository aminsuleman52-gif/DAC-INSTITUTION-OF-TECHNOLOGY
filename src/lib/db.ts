import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';

export type { PoolClient, QueryResult, QueryResultRow };

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

const TRANSIENT_PG_CODES = new Set(['57P01', '57P02', '57P03', '08000', '08003', '08006', '08001']);
const TRANSIENT_NET_CODES = new Set(['ETIMEDOUT', 'ECONNRESET', 'EPIPE', 'ECONNABORTED', 'ENETUNREACH']);

/**
 * Clean accidental wrapping quotes, `DATABASE_URL=` prefixes, or `psql ` prefixes
 * when copying Neon connection strings into `.env.local` or Vercel Environment Variables.
 */
export function normalizeDatabaseUrl(raw?: string | null): string {
  if (!raw) return '';
  let value = raw.trim();
  if (!value) return '';

  if (/^(?:DATABASE_URL|POSTGRES_URL|DIRECT_URL)\s*=/.test(value)) {
    value = value.replace(/^(?:DATABASE_URL|POSTGRES_URL|DIRECT_URL)\s*=\s*/, '').trim();
  }
  if (/^psql\s+/i.test(value)) {
    value = value.replace(/^psql\s+/i, '').trim();
  }

  // Strip surrounding single/double quotes repeatedly if pasted with quotes
  while (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }

  return value;
}

function resolveRawConnectionString(): string {
  return (
    normalizeDatabaseUrl(process.env.DATABASE_URL) ||
    normalizeDatabaseUrl(process.env.POSTGRES_URL) ||
    normalizeDatabaseUrl(process.env.POSTGRES_PRISMA_URL) ||
    normalizeDatabaseUrl(process.env.DIRECT_URL)
  );
}

export function isDatabaseConfigured(): boolean {
  const connectionString = resolveRawConnectionString();
  if (!connectionString) return false;
  try {
    const parsed = new URL(connectionString);
    const isPg = parsed.protocol === 'postgres:' || parsed.protocol === 'postgresql:';
    return isPg && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export interface DatabaseErrorInfo {
  code: string;
  userMessage: string;
  adminHint: string;
}

/**
 * Map raw PostgreSQL / network errors to safe, non-sensitive diagnostic messages.
 */
export function classifyDatabaseError(err: unknown): DatabaseErrorInfo {
  const e = err as { code?: string; message?: string; errno?: number } | null;
  const code = String(e?.code || '');
  const msg = String(e?.message || '');
  const lower = msg.toLowerCase();

  if (code === 'ERR_INVALID_URL' || lower.includes('invalid url') || lower.includes('not set') || lower.includes('invalid format')) {
    return {
      code: 'INVALID_DB_URL',
      userMessage: 'Server DATABASE_URL format is invalid.',
      adminHint: 'Set DATABASE_URL in Vercel Environment Variables as a raw postgresql://... URL without quotes or psql prefix.',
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
      adminHint: 'Update DATABASE_URL in Vercel Environment Variables with valid Neon credentials and redeploy.',
    };
  }
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN' || lower.includes('getaddrinfo')) {
    return {
      code: 'DB_HOST_NOT_FOUND',
      userMessage: 'Database host could not be reached.',
      adminHint: 'Check the Neon hostname in Vercel DATABASE_URL (ensure the endpoint still exists and has no quotes).',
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
    throw Object.assign(new Error('DATABASE_URL environment variable is missing or invalid format.'), {
      code: 'ERR_INVALID_URL',
    });
  }

  if (!globalThis.__pgPool) {
    const isLocalHost =
      connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

    const pool = new Pool({
      connectionString,
      ssl: isLocalHost ? false : { rejectUnauthorized: false },
      max: process.env.VERCEL ? 3 : 10,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 25000,
    });

    pool.on('error', (err) => {
      console.error('PostgreSQL pool idle error:', err?.message || err);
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
