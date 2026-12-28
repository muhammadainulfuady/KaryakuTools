import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { createRateLimiter } from './rateLimiter.js';

describe('rateLimiter middleware', () => {
  it('membatasi request melebihi kuota dan mengembalikan 429 dengan header Retry-After', async () => {
    let nowMs = 1_700_000_000_000;
    const limiter = createRateLimiter({
      windowMs: 60_000,
      maxRequests: 2,
      trustProxy: false,
      keyPrefix: 'test',
      now: () => nowMs,
    });

    const app = new Hono();
    app.use('*', limiter.middleware);
    app.get('/ping', (c) => c.text('pong'));

    try {
      const r1 = await app.request('/ping');
      expect(r1.status).toBe(200);
      expect(r1.headers.get('ratelimit-remaining')).toBe('1');

      const r2 = await app.request('/ping');
      expect(r2.status).toBe(200);
      expect(r2.headers.get('ratelimit-remaining')).toBe('0');

      const r3 = await app.request('/ping');
      expect(r3.status).toBe(429);
      expect(r3.headers.get('retry-after')).toBe('60');
      const body = await r3.json();
      expect(body.errorCode).toBe('RATE_LIMIT_EXCEEDED');

      // Setelah window berlalu, kuota reset
      nowMs += 60_001;
      const r4 = await app.request('/ping');
      expect(r4.status).toBe(200);
    } finally {
      limiter.destroy();
    }
  });

  it('mengabaikan X-Forwarded-For saat trustProxy=false dan memisahkan IP saat trustProxy=true', async () => {
    const untrusted = createRateLimiter({
      windowMs: 60_000,
      maxRequests: 1,
      trustProxy: false,
      keyPrefix: 'untrusted',
    });
    const trusted = createRateLimiter({
      windowMs: 60_000,
      maxRequests: 1,
      trustProxy: true,
      keyPrefix: 'trusted',
    });

    const appUntrusted = new Hono();
    appUntrusted.use('*', untrusted.middleware);
    appUntrusted.get('/ping', (c) => c.text('ok'));

    const appTrusted = new Hono();
    appTrusted.use('*', trusted.middleware);
    appTrusted.get('/ping', (c) => c.text('ok'));

    try {
      // Saat trustProxy=false, spoof X-Forwarded-For TIDAK bisa bypass limit
      expect(
        (await appUntrusted.request('/ping', { headers: { 'X-Forwarded-For': '1.1.1.1' } }))
          .status,
      ).toBe(200);
      expect(
        (await appUntrusted.request('/ping', { headers: { 'X-Forwarded-For': '2.2.2.2' } }))
          .status,
      ).toBe(429);

      // Saat trustProxy=true, klien berbeda mendapat kuota terpisah
      expect(
        (await appTrusted.request('/ping', { headers: { 'X-Forwarded-For': '10.0.0.1' } }))
          .status,
      ).toBe(200);
      expect(
        (await appTrusted.request('/ping', { headers: { 'X-Forwarded-For': '10.0.0.2' } }))
          .status,
      ).toBe(200);
      expect(
        (await appTrusted.request('/ping', { headers: { 'X-Forwarded-For': '10.0.0.1' } }))
          .status,
      ).toBe(429);
    } finally {
      untrusted.destroy();
      trusted.destroy();
    }
  });
});
