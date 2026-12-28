import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { parseEnv } from '../config/env.js';
import { ShortUrlModel } from '../modules/shortUrl/shortUrl.model.js';

async function main() {
  const env = parseEnv(process.env);

  await connectDatabase(env.MONGODB_URI, { autoIndex: false });
  try {
    const dropped = await ShortUrlModel.syncIndexes();
    const indexes = await ShortUrlModel.collection.indexes();

    console.log('[db:sync-indexes] Synced indexes for collection "short_urls":');
    for (const index of indexes) {
      console.log(`  - ${index.name ?? 'unnamed'}: ${JSON.stringify(index.key)}`);
    }
    if (dropped.length > 0) {
      console.log(`[db:sync-indexes] Dropped obsolete indexes: ${dropped.join(', ')}`);
    }
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err: unknown) => {
  console.error('[db:sync-indexes] Failed to sync indexes:', err);
  process.exit(1);
});
