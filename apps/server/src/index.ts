import 'dotenv/config';
import { parseServerEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { createApp } from './app.js';

export async function startServer(): Promise<void> {
  const env = parseServerEnv(process.env);
  await connectDatabase(env.MONGODB_URI);

  const app = createApp({ env });
  const server = app.listen(env.PORT, () => {
    console.log(`[top-ev-server] listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

const isMainModule =
  process.argv[1] &&
  (process.argv[1].endsWith('index.ts') || process.argv[1].endsWith('index.js'));

if (isMainModule) {
  startServer().catch((err) => {
    console.error('[top-ev-server] startup failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
