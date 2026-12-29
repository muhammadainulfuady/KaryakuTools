import type { MiddlewareHandler } from 'hono';
import { sendError } from '../errors/appError.js';

export interface SecurityHeadersOptions {
  isProduction: boolean;
}

/**
 * Menambahkan header keamanan HTTP standar pada seluruh respons API.
 * HSTS hanya diaktifkan di lingkungan produksi (HTTPS).
 */
export function createSecurityHeadersMiddleware(
  options: SecurityHeadersOptions,
): MiddlewareHandler {
  return async (c, next) => {
    await next();

    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'DENY');
    c.header('Referrer-Policy', 'no-referrer');
    c.header('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    c.header(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=()',
    );
    c.header('X-DNS-Prefetch-Control', 'off');
    c.header('Cross-Origin-Opener-Policy', 'same-origin');
    c.header('X-Permitted-Cross-Domain-Policies', 'none');

    if (options.isProduction) {
      c.header(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains',
      );
    }
  };
}

/**
 * Mencegah serangan DoS payload besar pada endpoint JSON.
 * Mengecek header Content-Length maupun ukuran body sebenarnya.
 */
export function createBodySizeLimitMiddleware(
  maxBytes: number,
): MiddlewareHandler {
  return async (c, next) => {
    const contentLengthHeader = c.req.header('content-length');
    if (contentLengthHeader) {
      const parsedLength = Number(contentLengthHeader);
      if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
        return sendError(
          c,
          413,
          'PAYLOAD_TOO_LARGE',
          `Ukuran body request melebihi batas maksimal (${maxBytes} byte).`,
        );
      }
    }

    // Jika request memiliki body tanpa Content-Length (mis. chunked transfer), periksa clone secara aman
    if (c.req.method === 'POST' || c.req.method === 'PUT' || c.req.method === 'PATCH') {
      const cloned = c.req.raw.clone();
      const buffer = await cloned.arrayBuffer();
      if (buffer.byteLength > maxBytes) {
        return sendError(
          c,
          413,
          'PAYLOAD_TOO_LARGE',
          `Ukuran body request melebihi batas maksimal (${maxBytes} byte).`,
        );
      }
    }

    await next();
  };
}
