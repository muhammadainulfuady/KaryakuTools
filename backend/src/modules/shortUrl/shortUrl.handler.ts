import { Hono, type Context } from 'hono';
import { AppError, sendSuccess } from '../../errors/appError.js';
import type { ShortUrlService } from './shortUrl.service.js';
import { createShortUrlBodySchema } from './shortUrl.validator.js';

export function createShortUrlApiRouter(service: ShortUrlService) {
  const router = new Hono();

  router.post('/', async (c) => {
    const rawBody: unknown = await c.req.json();
    const body = createShortUrlBodySchema.parse(rawBody);
    const created = await service.create(body);

    return sendSuccess(c, created, 'Short URL berhasil dibuat', 201);
  });

  router.get('/check/:code', async (c) => {
    const code = c.req.param('code');
    const status = await service.checkAvailability(code);

    return sendSuccess(c, status, 'Status alias berhasil diperiksa', 200);
  });

  return router;
}

export function createShortUrlRedirectHandler(
  service: ShortUrlService,
  frontendUrl: string,
) {
  const cleanFrontendUrl = frontendUrl.replace(/\/+$/, '');

  return async (c: Context) => {
    const code = c.req.param('code') ?? '';

    try {
      const originalUrl = await service.resolveRedirect(code);
      c.header('Cache-Control', 'no-store, no-cache, must-revalidate');
      c.header('Referrer-Policy', 'no-referrer');
      return c.redirect(originalUrl, 302);
    } catch (err) {
      if (err instanceof AppError && err.errorCode === 'SHORT_URL_NOT_FOUND') {
        const accept = c.req.header('accept') ?? '';
        const prefersHtml =
          accept.includes('text/html') && !accept.includes('application/json');

        if (prefersHtml) {
          return c.redirect(
            `${cleanFrontendUrl}/tools/short-url?notFound=${encodeURIComponent(code)}`,
            302,
          );
        }
      }
      throw err;
    }
  };
}
