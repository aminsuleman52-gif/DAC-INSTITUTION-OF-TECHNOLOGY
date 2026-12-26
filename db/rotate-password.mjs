import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import pg from 'pg';

const scryptAsync = promisify(scrypt);
const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(join(rootDir, '.env.local'));
loadEnvFile(join(rootDir, '.env'));

const targetEmail = (process.env.ROTATE_USER_EMAIL || '').trim().toLowerCase();
const newPassword = process.env.ROTATE_NEW_PASSWORD || '';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not configured.');
  process.exit(1);
}

if (!targetEmail || !newPassword) {
  console.error(
    'Usage: ROTATE_USER_EMAIL="user@example.com" ROTATE_NEW_PASSWORD="..." node db/rotate-password.mjs'
  );
  process.exit(1);
}

if (
  newPassword.length < 10 ||
  !/\d/.test(newPassword) ||
  !/[A-Z]/.test(newPassword) ||
  !/[a-z]/.test(newPassword) ||
  !/[@$#!%*?&^()_+={}[\]:;"'<>,.~`|\\]/.test(newPassword)
) {
  console.error(
    'New password must be at least 10 characters and include uppercase, lowercase, number, and special symbol.'
  );
  process.exit(1);
}

const salt = randomBytes(16).toString('hex');
const derived = await scryptAsync(newPassword, salt, 64);
const hash = `${salt}:${derived.toString('hex')}`;

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.DATABASE_URL.includes('localhost') ||
    process.env.DATABASE_URL.includes('127.0.0.1')
      ? false
      : { rejectUnauthorized: false },
});

try {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const updated = await client.query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE LOWER(email) = $2 RETURNING id, email, role',
      [hash, targetEmail]
    );
    if (updated.rowCount === 0) {
      throw new Error(`No user found with email: ${targetEmail}`);
    }
    await client.query(
      'UPDATE password_reset_tokens SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL',
      [updated.rows[0].id]
    );
    await client.query('COMMIT');
    console.log(
      `Rotated password cleanly for ${updated.rows[0].email} (role: ${updated.rows[0].role}) and invalidated pending reset tokens.`
    );
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
