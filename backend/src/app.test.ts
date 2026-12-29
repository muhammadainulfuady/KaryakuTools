import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { createApp } from './app.js';
import { parseEnv } from './config/env.js';
import { AppError } from './errors/appError.js';
import type {
  CreateShortUrlInput,
  IShortUrlRepository,
  RedirectTarget,
  ShortUrlRecord,
} from './modules/shortUrl/shortUrl.repository.js';

const testEnv = parseEnv({
  NODE_ENV: 'test',
  SHORT_BASE_URL: 'https://krt.id',
  FRONTEND_URL: 'https://karyakutools.com',
});

const mockHealthyProbe = async (binary: string) => ({
  available: true,
  version: binary === 'yt-dlp' ? '2026.12.01' : '7.1',
});

function createMockShortUrlRepo(): IShortUrlRepository {
  const store = new Map<string, ShortUrlRecord>();
  return {
    async create(input: CreateShortUrlInput): Promise<ShortUrlRecord> {
      if (store.has(input.normalizedCode)) {
        throw { code: 11000 };
      }
      const record: ShortUrlRecord = {
        code: input.code,
        normalizedCode: input.normalizedCode,
        originalUrl: input.originalUrl,
        isCustomAlias: input.isCustomAlias,
        isActive: true,
        expiresAt: input.expiresAt ?? null,
        createdAt: new Date('2026-12-28T08:00:00.000Z'),
      };
      store.set(record.normalizedCode, record);
      return record;
    },
    async existsByNormalizedCode(normalizedCode: string): Promise<boolean> {
      return store.has(normalizedCode);
    },
    async findRedirectTarget(normalizedCode: string): Promise<RedirectTarget | null> {
      const record = store.get(normalizedCode);
      if (!record) {
        return null;
      }
      return {
        originalUrl: record.originalUrl,
        isActive: record.isActive,
        expiresAt: record.expiresAt,
      };
    },
  };
}

describe('createApp (Health, Error Handling & Short URL HTTP)', () => {
  it('returns 200 and standard JSON envelope on GET /api/v1/health', async () => {
    const app = createApp({
      env: testEnv,
      getDatabaseStatus: () => 'connected',
      probeBinary: mockHealthyProbe,
    });

    const res = await app.request('/api/v1/health');
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body).toEqual({
      code: 200,
      status: 'success',
      message: 'Service healthy',
      data: {
        service: 'karyakutools-api',
        uptimeSeconds: expect.any(Number),
        database: 'connected',
        engines: {
          ytDlp: { available: true, version: '2026.12.01' },
          ffmpeg: { available: true, version: '7.1' },
        },
      },
    });
  });

  it('returns 503 when database status is disconnected', async () => {
    const app = createApp({
      env: testEnv,
      getDatabaseStatus: () => 'disconnected',
      probeBinary: mockHealthyProbe,
    });

    const res = await app.request('/api/v1/health');
    expect(res.status).toBe(503);

    const body = await res.json();
    expect(body.code).toBe(503);
    expect(body.data.database).toBe('disconnected');
  });

  it('returns 404 ROUTE_NOT_FOUND in standard error envelope for unknown nested paths', async () => {
    const app = createApp({
      env: testEnv,
      probeBinary: mockHealthyProbe,
      shortUrlRepository: createMockShortUrlRepo(),
    });

    const res = await app.request('/api/v1/does-not-exist');
    expect(res.status).toBe(404);

    const body = await res.json();
    expect(body).toEqual({
      code: 404,
      status: 'error',
      errorCode: 'ROUTE_NOT_FOUND',
      message: 'Endpoint GET /api/v1/does-not-exist tidak ditemukan.',
      details: null,
    });
  });

  it('maps AppError and ZodError to standard error envelopes', async () => {
    const app = createApp({
      env: testEnv,
      probeBinary: mockHealthyProbe,
    });

    app.get('/test-app-error', () => {
      throw new AppError(409, 'ALIAS_ALREADY_TAKEN', 'Alias sudah dipakai.');
    });

    app.get('/test-zod-error', () => {
      z.object({ code: z.string().min(3) }).parse({ code: 'a' });
      return new Response('ok');
    });

    const conflictRes = await app.request('/test-app-error');
    expect(conflictRes.status).toBe(409);

    const zodRes = await app.request('/test-zod-error');
    expect(zodRes.status).toBe(422);
    const zodBody = await zodRes.json();
    expect(zodBody.errorCode).toBe('VALIDATION_ERROR');
  });

  it('creates, checks, and redirects Short URLs with HTTP 302 and privacy headers', async () => {
    const app = createApp({
      env: testEnv,
      probeBinary: mockHealthyProbe,
      shortUrlRepository: createMockShortUrlRepo(),
    });

    const checkBefore = await app.request('/api/v1/short-urls/check/soal_praktikum');
    expect(checkBefore.status).toBe(200);
    expect((await checkBefore.json()).data.available).toBe(true);

    const createRes = await app.request('/api/v1/short-urls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        originalUrl: 'https://hono.dev/docs',
        customAlias: 'soal_praktikum',
      }),
    });
    expect(createRes.status).toBe(201);
    const createdBody = await createRes.json();
    expect(createdBody.data.shortUrl).toBe('https://krt.id/soal_praktikum');

    const redirectRoot = await app.request('/soal_praktikum');
    expect(redirectRoot.status).toBe(302);
    expect(redirectRoot.headers.get('location')).toBe('https://hono.dev/docs');
    expect(redirectRoot.headers.get('cache-control')).toContain('no-store');
    expect(redirectRoot.headers.get('referrer-policy')).toBe('no-referrer');

    const redirectPrefix = await app.request('/r/SOAL_PRAKTIKUM');
    expect(redirectPrefix.status).toBe(302);
    expect(redirectPrefix.headers.get('location')).toBe('https://hono.dev/docs');

    const notFoundJson = await app.request('/tidak_ada_123', {
      headers: { Accept: 'application/json' },
    });
    expect(notFoundJson.status).toBe(404);
    expect((await notFoundJson.json()).errorCode).toBe('SHORT_URL_NOT_FOUND');

    const notFoundHtml = await app.request('/tidak_ada_123', {
      headers: { Accept: 'text/html' },
    });
    expect(notFoundHtml.status).toBe(302);
    expect(notFoundHtml.headers.get('location')).toBe(
      'https://karyakutools.com/short-url?notFound=tidak_ada_123',
    );
  });

  it('enforces CORS allowlist, security headers, body size guard, and rate limiting', async () => {
    const app = createApp({
      env: parseEnv({
        NODE_ENV: 'production',
        CORS_ORIGINS: 'https://karyakutools.com',
        DOWNLOAD_TOKEN_SECRET: 'prod-secret-key-for-testing-at-least-32-chars',
      }),
      probeBinary: mockHealthyProbe,
      shortUrlRepository: createMockShortUrlRepo(),
      rateLimits: { shortUrlCreate: 2 },
    });

    const allowedCors = await app.request('/api/v1/health', {
      headers: { Origin: 'https://karyakutools.com' },
    });
    expect(allowedCors.headers.get('access-control-allow-origin')).toBe(
      'https://karyakutools.com',
    );
    expect(allowedCors.headers.get('x-content-type-options')).toBe('nosniff');
    expect(allowedCors.headers.get('x-frame-options')).toBe('DENY');
    expect(allowedCors.headers.get('strict-transport-security')).toContain(
      'max-age=31536000',
    );

    const blockedCors = await app.request('/api/v1/health', {
      headers: { Origin: 'https://evil.example.com' },
    });
    expect(blockedCors.headers.get('access-control-allow-origin')).toBeNull();

    // Oversized body (> 16 KB) ditolak 413
    const hugeRes = await app.request('/api/v1/short-urls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalUrl: 'https://hono.dev/' + 'a'.repeat(20_000) }),
    });
    expect(hugeRes.status).toBe(413);
    expect((await hugeRes.json()).errorCode).toBe('PAYLOAD_TOO_LARGE');

    // Rate limit terpicu pada request ke-3 (batas = 2)
    for (let i = 0; i < 2; i++) {
      const ok = await app.request('/api/v1/short-urls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalUrl: `https://hono.dev/page-${i}` }),
      });
      expect(ok.status).toBe(201);
    }

    const limited = await app.request('/api/v1/short-urls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalUrl: 'https://hono.dev/page-3' }),
    });
    expect(limited.status).toBe(429);
    expect(limited.headers.get('retry-after')).toBeTruthy();
    expect((await limited.json()).errorCode).toBe('RATE_LIMIT_EXCEEDED');
  });

  it('handles downloader inspect and binary stream download with security headers', async () => {
    const { createDownloaderService } = await import(
      './modules/downloader/downloader.service.js'
    );
    const { createDownloadTokenService } = await import(
      './modules/downloader/downloader.token.js'
    );
    const { createConcurrencySemaphore } = await import(
      './modules/downloader/downloader.semaphore.js'
    );

    const mockDownloaderService = createDownloaderService({
      primaryAdapter: {
        async inspect() {
          return {
            platform: 'tiktok',
            sourceUrl: 'https://www.tiktok.com/@user/video/123456',
            title: 'Test Clip',
            author: 'Tester',
            durationSeconds: 60,
            thumbnailUrl: 'https://p16-sign-sg.tiktokcdn.com/thumb.jpg',
            isLive: false,
            formats: [
              {
                formatId: 'h264_1080p',
                ext: 'mp4',
                vcodec: 'avc1',
                acodec: 'mp4a',
                height: 1080,
                width: 1920,
                filesize: 1234,
                filesizeApprox: null,
                formatNote: 'No Watermark',
                abr: 96,
                tbr: 500,
                url: null,
                hasWatermarkHint: false,
              },
            ],
          };
        },
        async openDownloadStream() {
          return {
            stream: new ReadableStream<Uint8Array>({
              start(controller) {
                controller.enqueue(new TextEncoder().encode('FAKE-MP4-STREAM'));
                controller.close();
              },
            }),
            contentType: 'video/mp4',
            contentLength: 15,
            cleanup: async () => {},
          };
        },
        killActiveProcesses() {},
      },
      tokenService: createDownloadTokenService({
        secret: testEnv.DOWNLOAD_TOKEN_SECRET,
      }),
      semaphore: createConcurrencySemaphore(2),
    });

    const app = createApp({
      env: testEnv,
      probeBinary: mockHealthyProbe,
      downloaderService: mockDownloaderService,
    });

    const inspectRes = await app.request('/api/v1/downloader/inspect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platform: 'tiktok',
        url: 'https://www.tiktok.com/@user/video/123456',
      }),
    });
    expect(inspectRes.status).toBe(200);
    const inspectBody = await inspectRes.json();
    const token = inspectBody.data.formats[0].downloadToken as string;

    const dlRes = await app.request(
      `/api/v1/downloader/download?token=${encodeURIComponent(token)}`,
    );
    expect(dlRes.status).toBe(200);
    expect(dlRes.headers.get('content-type')).toBe('video/mp4');
    expect(dlRes.headers.get('content-disposition')).toBe(
      'attachment; filename="Test_Clip.mp4"',
    );
    expect(dlRes.headers.get('x-content-type-options')).toBe('nosniff');
    expect(dlRes.headers.get('cache-control')).toBe('no-store');
    expect(await dlRes.text()).toBe('FAKE-MP4-STREAM');

    const badTokenRes = await app.request('/api/v1/downloader/download?token=tampered.sig');
    expect(badTokenRes.status).toBe(401);
    expect((await badTokenRes.json()).errorCode).toBe('INVALID_OR_EXPIRED_TOKEN');
  });
});
