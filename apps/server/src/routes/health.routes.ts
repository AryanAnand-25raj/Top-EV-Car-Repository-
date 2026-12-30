import { Router } from 'express';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import type { DatabaseState } from '../config/database.js';

export interface HealthRouterOptions {
  environment: string;
  getDbState: () => DatabaseState;
}

export function createHealthRouter({ environment, getDbState }: HealthRouterOptions): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'top-ev-catalog-api',
      environment,
      database: {
        state: getDbState(),
      },
      disclaimer: MANDATORY_DISCLAIMERS.header,
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
