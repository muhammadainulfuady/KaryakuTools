import { Hono } from 'hono';
import type { EnvConfig } from './config/env.js';
import { createErrorHandler, notFoundHandler } from './middlewares/errorHandler.js';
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

export interface AppDependencies {
  env: EnvConfig;
  getDatabaseStatus?: () => DatabaseHealthState;
  probeBinary?: BinaryProbeFn;
  shortUrlRepository?: IShortUrlRepository;
}

export function createApp(deps: AppDependencies) {
  const app = new Hono();

  app.onError(createErrorHandler(deps.env.NODE_ENV === 'production'));
  app.notFound(notFoundHandler);

  const healthService = createHealthService({
    ytDlpBin: deps.env.YTDLP_BIN,
    ffmpegBin: deps.env.FFMPEG_BIN,
    getDatabaseStatus: deps.getDatabaseStatus ?? (() => 'not_configured'),
    probe: deps.probeBinary,
  });

  app.route('/api/v1/health', createHealthRouter(healthService));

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

    app.route('/api/v1/short-urls', createShortUrlApiRouter(shortUrlService));

    const redirectHandler = createShortUrlRedirectHandler(
      shortUrlService,
      deps.env.FRONTEND_URL,
    );
    app.get('/r/:code', redirectHandler);
    app.get('/:code', redirectHandler);
  }

  return app;
}
