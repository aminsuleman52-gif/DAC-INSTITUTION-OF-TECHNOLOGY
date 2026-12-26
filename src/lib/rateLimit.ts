import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_STORE_SIZE = 5000;

declare global {
  // eslint-disable-next-line no-var
  var __dacRateLimitStore: Map<string, Bucket> | undefined;
}

function getStore(): Map<string, Bucket> {
  if (!globalThis.__dacRateLimitStore) {
    globalThis.__dacRateLimitStore = new Map<string, Bucket>();
  }
  return globalThis.__dacRateLimitStore;
}

function pruneExpired(store: Map<string, Bucket>, now: number): void {
  if (store.size < MAX_STORE_SIZE) return;
  store.forEach((bucket, key) => {
    if (bucket.resetAt <= now) {
      store.delete(key);
    }
  });
  if (store.size >= MAX_STORE_SIZE) {
    store.clear();
  }
}

export function getClientIp(request: NextRequest | Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'unknown';
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  options: { limit: number; windowMs: number }
): RateLimitResult {
  const now = Date.now();
  const store = getStore();
  pruneExpired(store, now);

  const existing = store.get(key);
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + options.windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, options.limit - 1),
      retryAfterSeconds: Math.ceil(options.windowMs / 1000),
    };
  }

  if (existing.count >= options.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  store.set(key, existing);
  return {
    allowed: true,
    remaining: Math.max(0, options.limit - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

export function rateLimitResponse(
  retryAfterSeconds: number,
  message = 'Too many requests. Please wait and try again later.'
): NextResponse {
  return NextResponse.json(
    { success: false, message, error: message },
    {
      status: 429,
      headers: {
        'Retry-After': String(retryAfterSeconds),
      },
    }
  );
}

export function resetRateLimitStore(): void {
  getStore().clear();
}
