import { Router } from 'express';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
export function createHealthRouter({ environment, getDbState }) {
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
