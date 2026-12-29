import { Hono } from 'hono';
import { sendSuccess } from '../../errors/appError.js';
import type { DownloaderService } from './downloader.service.js';
import { inspectDownloaderBodySchema } from './downloader.validator.js';

export function createDownloaderRouter(service: DownloaderService) {
  const router = new Hono();

  router.post('/inspect', async (c) => {
    const rawBody: unknown = await c.req.json();
    const body = inspectDownloaderBodySchema.parse(rawBody);
    const inspected = await service.inspect(body);

    return sendSuccess(c, inspected, 'Metadata media berhasil diambil', 200);
  });

  router.get('/download', async (c) => {
    const token = c.req.query('token');
    const inlinePreview = c.req.query('inline') === '1';
    const prepared = await service.openDownload(token, c.req.raw.signal);

    const disposition = inlinePreview ? 'inline' : 'attachment';
    const headers = new Headers({
      'Content-Type': prepared.contentType,
      'Content-Disposition': `${disposition}; filename="${prepared.filename}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    });

    if (prepared.contentLength !== undefined) {
      headers.set('Content-Length', String(prepared.contentLength));
    }

    return new Response(prepared.stream, {
      status: 200,
      headers,
    });
  });

  return router;
}
