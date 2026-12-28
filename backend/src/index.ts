import 'dotenv/config';
import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
} from './config/database.js';
import { parseEnv } from './config/env.js';
import { MongoShortUrlRepository } from './modules/shortUrl/shortUrl.repository.js';

async function bootstrap() {
  const env = parseEnv(process.env);

  await connectDatabase(env.MONGODB_URI, {
    autoIndex: env.NODE_ENV !== 'production',
  });

  const shortUrlRepository = new MongoShortUrlRepository();

  const app = createApp({
    env,
    getDatabaseStatus,
    shortUrlRepository,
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

  let isShuttingDown = false;
  const shutdown = (signal: string) => {
    if (isShuttingDown) {
      return;
    }
    isShuttingDown = true;
    console.log(`[karyakutools-api] received ${signal}, shutting down gracefully...`);

    server.close(async () => {
      try {
        await disconnectDatabase();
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
