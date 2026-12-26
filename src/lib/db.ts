import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';

export type { PoolClient, QueryResult, QueryResultRow };

declare global {
  // eslint-disable-next-line no-var
  var __pgPool: Pool | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }

  if (!globalThis.__pgPool) {
    const isLocalHost =
      connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

    globalThis.__pgPool = new Pool({
      connectionString,
      ssl: isLocalHost ? false : { rejectUnauthorized: false },
      max: process.env.VERCEL ? 3 : 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 15000,
    });
  }

  return globalThis.__pgPool;
}

/**
 * Execute a parameterized SQL query against the PostgreSQL pool.
 */
export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params);
}

/**
 * Run multiple SQL statements inside an atomic transaction.
 */
export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
