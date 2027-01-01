import { loadServerDotenv } from './config/load-env.js';
import { parseServerEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { createApp } from './app.js';
import { buildSeedDataset } from './seed/build-seed-data.js';
import { InMemoryCatalogRepository, MongoCatalogRepository, } from './services/catalog.repository.js';
loadServerDotenv();
export async function startServer() {
    const isProduction = process.env.NODE_ENV === 'production';
    const hasMongoUri = Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
    const useMemoryFallback = !isProduction && !hasMongoUri;
    const env = parseServerEnv(useMemoryFallback
        ? {
            ...process.env,
            MONGODB_URI: 'mongodb://127.0.0.1:27017/in-memory-dev-fallback',
        }
        : process.env);
    let app;
    if (useMemoryFallback) {
        const dataset = buildSeedDataset();
        app = createApp({
            env,
            getDbState: () => 'in-memory-dev',
            catalogRepo: new InMemoryCatalogRepository(dataset),
        });
        console.warn(`[top-ev-server] MONGODB_URI not set — running in local in-memory dev mode (${dataset.brands.length} brands, ${dataset.vehicles.length} verified EVs). Add MONGODB_URI to .env to connect to MongoDB.`);
    }
    else {
        await connectDatabase(env.MONGODB_URI);
        app = createApp({
            env,
            catalogRepo: new MongoCatalogRepository(),
        });
    }
    const server = app.listen(env.PORT, () => {
        console.log(`[top-ev-server] listening on http://localhost:${env.PORT} (${env.NODE_ENV}${useMemoryFallback ? ', in-memory-dev' : ', mongodb'})`);
    });
    const shutdown = async () => {
        server.close(async () => {
            if (!useMemoryFallback) {
                await disconnectDatabase();
            }
            process.exit(0);
        });
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}
const isMainModule = process.argv[1] &&
    (process.argv[1].endsWith('index.ts') || process.argv[1].endsWith('index.js'));
if (isMainModule) {
    startServer().catch((err) => {
        console.error('[top-ev-server] startup failed:', err instanceof Error ? err.message : err);
        process.exit(1);
    });
}
