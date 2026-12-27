import type { UserRole } from '@/lib/authConfig';

export const SESSION_COOKIE_NAME = 'dac_session';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  exp: number;
}

const AUTH_SECRET_KEYS = ['AUTH_SECRET', 'NEXTAUTH_SECRET'] as const;

export type SessionSecretErrorReason = 'missing' | 'too_short' | 'weak_secret' | null;

export interface SessionSecretDiagnostics {
  configured: boolean;
  envPresent: boolean;
  meetsMinLength: boolean;
  matchedEnvKey: (typeof AUTH_SECRET_KEYS)[number] | null;
  errorReason: SessionSecretErrorReason;
}

function isWeakPlaceholderSecret(secret: string): boolean {
  const lower = secret.toLowerCase();
  if (
    lower.includes('change-this-in-production') ||
    lower === 'changeme' ||
    lower === 'change-me' ||
    lower === 'secret' ||
    lower === 'password'
  ) {
    return true;
  }
  return new Set(secret).size < 4;
}

function resolveConfiguredSecret(): {
  value: string | null;
  envPresent: boolean;
  meetsMinLength: boolean;
  matchedEnvKey: (typeof AUTH_SECRET_KEYS)[number] | null;
  errorReason: SessionSecretErrorReason;
} {
  let envPresent = false;
  let anyMeetsMinLength = false;
  let firstErrorReason: SessionSecretErrorReason = null;

  for (const key of AUTH_SECRET_KEYS) {
    const raw = process.env[key]?.trim();
    if (raw) {
      envPresent = true;
      if (raw.length < 16) {
        if (!firstErrorReason) firstErrorReason = 'too_short';
        continue;
      }
      anyMeetsMinLength = true;
      if (isWeakPlaceholderSecret(raw)) {
        if (!firstErrorReason) firstErrorReason = 'weak_secret';
        continue;
      }
      return {
        value: raw,
        envPresent: true,
        meetsMinLength: true,
        matchedEnvKey: key,
        errorReason: null,
      };
    }
  }

  return {
    value: null,
    envPresent,
    meetsMinLength: anyMeetsMinLength,
    matchedEnvKey: null,
    errorReason: envPresent ? firstErrorReason || 'too_short' : 'missing',
  };
}

export function inspectSessionSecretConfiguration(): SessionSecretDiagnostics {
  const resolved = resolveConfiguredSecret();
  const isProd = process.env.NODE_ENV === 'production';
  return {
    configured: Boolean(resolved.value) || !isProd,
    envPresent: resolved.envPresent,
    meetsMinLength: resolved.meetsMinLength,
    matchedEnvKey: resolved.matchedEnvKey,
    errorReason: isProd ? resolved.errorReason : null,
  };
}

export function hasSessionSecretConfigured(): boolean {
  return inspectSessionSecretConfiguration().configured;
}

function getSecret(): string {
  const resolved = resolveConfiguredSecret();
  if (resolved.value) return resolved.value;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET or NEXTAUTH_SECRET must be configured in production.');
  }
  return 'ditri-local-dev-secret-change-me-in-env-local';
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(usage: 'sign' | 'verify'): Promise<CryptoKey> {
  const keyData = new TextEncoder().encode(getSecret());
  return globalThis.crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage]
  );
}

/**
 * Create an HMAC-SHA256 signed session token compatible with Edge and Node runtimes.
 */
export async function signSessionToken(
  user: Omit<SessionPayload, 'exp'>,
  ttlSeconds = SESSION_TTL_SECONDS
): Promise<string> {
  const payload: SessionPayload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encodedPayload = toBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await importHmacKey('sign');
  const signature = await globalThis.crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(encodedPayload)
  );
  const encodedSig = toBase64Url(new Uint8Array(signature));
  return `${encodedPayload}.${encodedSig}`;
}

/**
 * Verify an HMAC-SHA256 signed session token and return its payload if valid and unexpired.
 */
export async function verifySessionToken(token?: string | null): Promise<SessionPayload | null> {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, encodedSig] = parts;
  if (!encodedPayload || !encodedSig) return null;

  try {
    const key = await importHmacKey('verify');
    const sigBytes = fromBase64Url(encodedSig);
    const sigBuffer = new ArrayBuffer(sigBytes.byteLength);
    new Uint8Array(sigBuffer).set(sigBytes);
    const valid = await globalThis.crypto.subtle.verify(
      'HMAC',
      key,
      sigBuffer,
      new TextEncoder().encode(encodedPayload)
    );
    if (!valid) return null;

    const json = new TextDecoder().decode(fromBase64Url(encodedPayload));
    const payload = JSON.parse(json) as SessionPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  const isHttps =
    Boolean(process.env.VERCEL) ||
    (process.env.NEXT_PUBLIC_APP_URL || '').startsWith('https://');
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production' && isHttps,
    path: '/',
    maxAge,
  };
}
