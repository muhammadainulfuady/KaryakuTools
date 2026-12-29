import 'dotenv/config';
import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
} from './config/database.js';
import { parseEnv } from './config/env.js';
import { createCapCutFallbackAdapter } from './modules/downloader/adapters/capcut.adapter.js';
import { createTempSweeper } from './modules/downloader/adapters/tempSweeper.js';
import { createYtDlpAdapter } from './modules/downloader/adapters/ytdlp.adapter.js';
import { createConcurrencySemaphore } from './modules/downloader/downloader.semaphore.js';
import { createDownloaderService } from './modules/downloader/downloader.service.js';
import { createDownloadTokenService } from './modules/downloader/downloader.token.js';
import { MongoShortUrlRepository } from './modules/shortUrl/shortUrl.repository.js';

async function bootstrap() {
  const env = parseEnv(process.env);

  await connectDatabase(env.MONGODB_URI, {
    autoIndex: env.NODE_ENV !== 'production',
  });

  const shortUrlRepository = new MongoShortUrlRepository();

  const tempSweeper = createTempSweeper();
  await tempSweeper.ensureDir();
  tempSweeper.start();

  const primaryAdapter = createYtDlpAdapter({
    ytDlpBin: env.YTDLP_BIN,
    ffmpegBin: env.FFMPEG_BIN,
    tempSweeper,
  });

  const capCutFallbackAdapter = createCapCutFallbackAdapter({
    ffmpegBin: env.FFMPEG_BIN,
  });

  const tokenService = createDownloadTokenService({
    secret: env.DOWNLOAD_TOKEN_SECRET,
  });

  const semaphore = createConcurrencySemaphore(env.MAX_CONCURRENT_DOWNLOADS);

  const downloaderService = createDownloaderService({
    primaryAdapter,
    capCutFallbackAdapter,
    tokenService,
    semaphore,
  });

  const cleanupCallbacks: Array<() => void> = [];

  const app = createApp({
    env,
    getDatabaseStatus,
    shortUrlRepository,
    downloaderService,
    registerCleanup: (fn) => cleanupCallbacks.push(fn),
  });

  const server = serve(
    {
      fetch: app.fetch,
      hostname: env.HOST,
      port: env.PORT,
    },
    (info) => {
      console.log(
        `[karyakutools-api] running on http://${info.address}:${info.port} (${env.NODE_ENV})`,
      );
    },
  );

  // Perlindungan anti-Slowloris & koneksi idle menggantung
  if ('headersTimeout' in server) {
    server.headersTimeout = 15_000;
    server.keepAliveTimeout = 10_000;
    server.requestTimeout = 5 * 60 * 1000;
  }

  let isShuttingDown = false;
  const shutdown = (signal: string) => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;
    console.log(`[karyakutools-api] received ${signal}, shutting down gracefully...`);

    const forceExitTimer = setTimeout(() => {
      console.error('[karyakutools-api] forced exit after shutdown timeout');
      process.exit(1);
    }, 10_000);
    forceExitTimer.unref();

    tempSweeper.stop();
    downloaderService.shutdown();
    for (const cleanup of cleanupCallbacks) {
      cleanup();
    }

    server.close(async () => {
      try {
        await tempSweeper.sweepOnce();
        await disconnectDatabase();
        clearTimeout(forceExitTimer);
        process.exit(0);
      } catch (err) {
        console.error('[karyakutools-api] error during shutdown:', err);
        process.exit(1);
      }
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err: unknown) => {
  console.error('[karyakutools-api] failed to start server:', err);
  process.exit(1);
});
