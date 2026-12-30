import express, { type Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import type { ServerEnv } from './config/env.js';
import { getDatabaseState, type DatabaseState } from './config/database.js';
import { AppError, errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { createRateLimiter } from './middleware/rate-limit.js';
import { createHealthRouter } from './routes/health.routes.js';
import { createCatalogRouter } from './routes/catalog.routes.js';
import {
  MongoCatalogRepository,
  type CatalogRepository,
} from './services/catalog.repository.js';

export interface CreateAppOptions {
  env: ServerEnv;
  getDbState?: () => DatabaseState;
  catalogRepo?: CatalogRepository;
}

export function createApp({
  env,
  getDbState = getDatabaseState,
  catalogRepo = new MongoCatalogRepository(),
}: CreateAppOptions): Express {
  const app = express();
  const allowedOrigins = new Set(env.CORS_ORIGINS);

  app.disable('x-powered-by');
  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.has(origin)) {
          callback(null, true);
          return;
        }
        callback(new AppError(403, 'CORS_NOT_ALLOWED', 'Origin is not permitted by CORS policy.'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept'],
      credentials: false,
      maxAge: 600,
    })
  );

  app.use(createRateLimiter(env.RATE_LIMIT_MAX, env.RATE_LIMIT_WINDOW_MS));
  app.use(express.json({ limit: env.REQUEST_BODY_LIMIT }));
  app.use(express.urlencoded({ extended: false, limit: env.REQUEST_BODY_LIMIT }));

  app.use('/api', createHealthRouter({ environment: env.NODE_ENV, getDbState }));
  app.use('/api', createCatalogRouter(catalogRepo));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
