import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import {
  createBodySizeLimitMiddleware,
  createSecurityHeadersMiddleware,
} from './securityHeaders.js';

describe('securityHeaders & bodySizeLimit middleware', () => {
  it('menyertakan header keamanan standar dan mengaktifkan HSTS hanya di produksi', async () => {
    const devApp = new Hono();
    devApp.use('*', createSecurityHeadersMiddleware({ isProduction: false }));
    devApp.get('/ping', (c) => c.text('ok'));

    const devRes = await devApp.request('/ping');
    expect(devRes.headers.get('x-content-type-options')).toBe('nosniff');
    expect(devRes.headers.get('x-frame-options')).toBe('DENY');
    expect(devRes.headers.get('referrer-policy')).toBe('no-referrer');
    expect(devRes.headers.get('permissions-policy')).toContain('camera=()');
    expect(devRes.headers.get('strict-transport-security')).toBeNull();

    const prodApp = new Hono();
    prodApp.use('*', createSecurityHeadersMiddleware({ isProduction: true }));
    prodApp.get('/ping', (c) => c.text('ok'));

    const prodRes = await prodApp.request('/ping');
    expect(prodRes.headers.get('strict-transport-security')).toContain(
      'max-age=31536000',
    );
  });

  it('menolak payload POST yang melebihi batas ukuran dengan 413 PAYLOAD_TOO_LARGE', async () => {
    const app = new Hono();
    app.use('/upload', createBodySizeLimitMiddleware(64));
    app.post('/upload', async (c) => c.json({ ok: true }));

    const smallRes = await app.request('/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://hono.dev' }),
    });
    expect(smallRes.status).toBe(200);

    const largeRes = await app.request('/upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload: 'x'.repeat(200) }),
    });
    expect(largeRes.status).toBe(413);
    const body = await largeRes.json();
    expect(body.errorCode).toBe('PAYLOAD_TOO_LARGE');
  });
});
