import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { EnvConfig } from './config/env.js';
import { createErrorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { createRateLimiter } from './middlewares/rateLimiter.js';
import {
  createBodySizeLimitMiddleware,
  createSecurityHeadersMiddleware,
} from './middlewares/securityHeaders.js';
import { createDownloaderRouter } from './modules/downloader/downloader.handler.js';
import type { DownloaderService } from './modules/downloader/downloader.service.js';
import { createHealthRouter } from './modules/health/health.route.js';
import {
  createHealthService,
  type BinaryProbeFn,
  type DatabaseHealthState,
} from './modules/health/health.service.js';
import {
  createShortUrlApiRouter,
  createShortUrlRedirectHandler,
} from './modules/shortUrl/shortUrl.handler.js';
import type { IShortUrlRepository } from './modules/shortUrl/shortUrl.repository.js';
import { createShortUrlService } from './modules/shortUrl/shortUrl.service.js';
import { extractBlockedHostnames } from './modules/shortUrl/shortUrl.validator.js';

const MAX_JSON_BODY_BYTES = 16 * 1024; // 16 KB cukup besar untuk URL/JSON, aman dari memory DoS
const ONE_MINUTE_MS = 60_000;

export interface RateLimitOverrides {
  globalApi?: number;
  health?: number;
  shortUrlCreate?: number;
  shortUrlCheck?: number;
  shortUrlRedirect?: number;
  downloaderInspect?: number;
  downloaderStream?: number;
}

export interface AppDependencies {
  env: EnvConfig;
  getDatabaseStatus?: () => DatabaseHealthState;
  probeBinary?: BinaryProbeFn;
  shortUrlRepository?: IShortUrlRepository;
  downloaderService?: DownloaderService;
  rateLimits?: RateLimitOverrides;
  registerCleanup?: (cleanupFn: () => void) => void;
}

export function createApp(deps: AppDependencies) {
  const app = new Hono();
  const isProduction = deps.env.NODE_ENV === 'production';

  app.onError(createErrorHandler(isProduction));
  app.notFound(notFoundHandler);

  // 1. Security Headers global
  app.use('*', createSecurityHeadersMiddleware({ isProduction }));

  // 2. CORS terketik dari CORS_ORIGINS (tolak origin tidak terdaftar)
  const allowedOrigins = new Set(deps.env.CORS_ORIGINS);
  app.use(
    '/api/*',
    cors({
      origin: (origin) => (allowedOrigins.has(origin) ? origin : null),
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Accept'],
      exposeHeaders: [
        'Content-Disposition',
        'Retry-After',
        'RateLimit-Limit',
        'RateLimit-Remaining',
        'RateLimit-Reset',
      ],
      maxAge: 600,
    }),
  );

  // 3. Body size guard untuk seluruh endpoint JSON POST
  const bodySizeGuard = createBodySizeLimitMiddleware(MAX_JSON_BODY_BYTES);

  // 4. Rate limiter proxy-aware per grup endpoint sesuai API_CONTRACT.md
  const registerLimiter = (keyPrefix: string, maxRequests: number) => {
    const limiter = createRateLimiter({
      windowMs: ONE_MINUTE_MS,
      maxRequests,
      trustProxy: deps.env.TRUST_PROXY,
      keyPrefix,
    });
    deps.registerCleanup?.(() => limiter.destroy());
    return limiter.middleware;
  };

  const globalApiLimiter = registerLimiter(
    'api-global',
    deps.rateLimits?.globalApi ?? 120,
  );
  const healthLimiter = registerLimiter(
    'health',
    deps.rateLimits?.health ?? 60,
  );

  app.use('/api/*', globalApiLimiter);

  const healthService = createHealthService({
    ytDlpBin: deps.env.YTDLP_BIN,
    ffmpegBin: deps.env.FFMPEG_BIN,
    getDatabaseStatus: deps.getDatabaseStatus ?? (() => 'not_configured'),
    probe: deps.probeBinary,
  });

  app.use('/api/v1/health', healthLimiter);
  app.route('/api/v1/health', createHealthRouter(healthService));

  if (deps.downloaderService) {
    const inspectLimiter = registerLimiter(
      'dl-inspect',
      deps.rateLimits?.downloaderInspect ?? 15,
    );
    const downloadLimiter = registerLimiter(
      'dl-stream',
      deps.rateLimits?.downloaderStream ?? 10,
    );

    app.use('/api/v1/downloader/inspect', bodySizeGuard, inspectLimiter);
    app.use('/api/v1/downloader/download', downloadLimiter);
    app.route('/api/v1/downloader', createDownloaderRouter(deps.downloaderService));
  }

  if (deps.shortUrlRepository) {
    const blockedHostnames = extractBlockedHostnames([
      deps.env.SHORT_BASE_URL,
      deps.env.FRONTEND_URL,
    ]);

    const shortUrlService = createShortUrlService({
      repository: deps.shortUrlRepository,
      shortBaseUrl: deps.env.SHORT_BASE_URL,
      blockedHostnames,
    });

    const createShortLimiter = registerLimiter(
      'short-create',
      deps.rateLimits?.shortUrlCreate ?? 30,
    );
    const checkShortLimiter = registerLimiter(
      'short-check',
      deps.rateLimits?.shortUrlCheck ?? 60,
    );
    const redirectLimiter = registerLimiter(
      'short-redirect',
      deps.rateLimits?.shortUrlRedirect ?? 120,
    );

    app.use('/api/v1/short-urls', async (c, next) => {
      if (c.req.method === 'POST') {
        return bodySizeGuard(c, next);
      }
      await next();
    });
    app.use('/api/v1/short-urls', async (c, next) => {
      if (c.req.method === 'POST') {
        return createShortLimiter(c, next);
      }
      await next();
    });
    app.use('/api/v1/short-urls/check/*', checkShortLimiter);

    app.route('/api/v1/short-urls', createShortUrlApiRouter(shortUrlService));

    const redirectHandler = createShortUrlRedirectHandler(
      shortUrlService,
      deps.env.FRONTEND_URL,
    );
    app.get('/r/:code', redirectLimiter, redirectHandler);
    app.get('/:code', redirectLimiter, redirectHandler);
  }

  return app;
}
