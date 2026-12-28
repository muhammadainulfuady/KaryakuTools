import type { Context, MiddlewareHandler } from 'hono';
import { sendError } from '../errors/appError.js';

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  trustProxy: boolean;
  keyPrefix: string;
  maxTrackedKeys?: number;
  now?: () => number;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

export interface ManagedRateLimiter {
  middleware: MiddlewareHandler;
  destroy(): void;
}

const DEFAULT_MAX_TRACKED_KEYS = 10_000;

function sanitizeIpString(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().slice(0, 64);
  if (trimmed.length === 0 || /[\r\n\0\s]/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

/**
 * Mengekstrak IP klien secara proxy-aware:
 * - Hanya mempercayai X-Forwarded-For / X-Real-IP jika TRUST_PROXY=true.
 * - Jika TRUST_PROXY=false, header proxy diabaikan agar klien tidak bisa spoof IP.
 */
export function extractClientIp(c: Context, trustProxy: boolean): string {
  if (trustProxy) {
    const cfIp = sanitizeIpString(c.req.header('cf-connecting-ip'));
    if (cfIp) return cfIp;

    const forwardedFor = c.req.header('x-forwarded-for');
    if (forwardedFor) {
      const firstHop = sanitizeIpString(forwardedFor.split(',')[0]);
      if (firstHop) return firstHop;
    }

    const realIp = sanitizeIpString(c.req.header('x-real-ip'));
    if (realIp) return realIp;
  }

  // Fallback ke alamat TCP socket dari @hono/node-server jika tersedia
  const envObj = c.env as
    | { incoming?: { socket?: { remoteAddress?: string } } }
    | undefined;
  const socketIp = sanitizeIpString(envObj?.incoming?.socket?.remoteAddress);
  return socketIp ?? 'local';
}

export function createRateLimiter(options: RateLimiterOptions): ManagedRateLimiter {
  const {
    windowMs,
    maxRequests,
    trustProxy,
    keyPrefix,
    maxTrackedKeys = DEFAULT_MAX_TRACKED_KEYS,
    now = () => Date.now(),
  } = options;

  const buckets = new Map<string, RateBucket>();

  function pruneExpired(currentMs: number): void {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= currentMs) {
        buckets.delete(key);
      }
    }
  }

  const cleanupTimer = setInterval(() => {
    pruneExpired(now());
  }, Math.max(windowMs, 30_000));
  cleanupTimer.unref();

  const middleware: MiddlewareHandler = async (c, next) => {
    const currentMs = now();
    const clientIp = extractClientIp(c, trustProxy);
    const key = `${keyPrefix}:${clientIp}`;

    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= currentMs) {
      // Cegah pertumbuhan memori tanpa batas bila terjadi flood IP acak
      if (buckets.size >= maxTrackedKeys) {
        pruneExpired(currentMs);
        if (buckets.size >= maxTrackedKeys) {
          const oldestKey = buckets.keys().next().value;
          if (oldestKey !== undefined) {
            buckets.delete(oldestKey);
          }
        }
      }

      bucket = {
        count: 0,
        resetAt: currentMs + windowMs,
      };
      buckets.set(key, bucket);
    }

    bucket.count += 1;

    const remaining = Math.max(0, maxRequests - bucket.count);
    const resetSeconds = Math.max(1, Math.ceil((bucket.resetAt - currentMs) / 1000));

    c.header('RateLimit-Limit', String(maxRequests));
    c.header('RateLimit-Remaining', String(remaining));
    c.header('RateLimit-Reset', String(resetSeconds));

    if (bucket.count > maxRequests) {
      c.header('Retry-After', String(resetSeconds));
      return sendError(
        c,
        429,
        'RATE_LIMIT_EXCEEDED',
        'Terlalu banyak permintaan. Silakan tunggu sebentar sebelum mencoba lagi.',
      );
    }

    await next();
  };

  return {
    middleware,
    destroy() {
      clearInterval(cleanupTimer);
      buckets.clear();
    },
  };
}
