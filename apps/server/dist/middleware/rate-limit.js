import { AppError } from './error-handler.js';
export function createRateLimiter(maxRequests, windowMs) {
    const buckets = new Map();
    return function rateLimitMiddleware(req, res, next) {
        const now = Date.now();
        const key = req.ip || 'unknown';
        const current = buckets.get(key);
        if (!current || now >= current.resetAt) {
            buckets.set(key, { count: 1, resetAt: now + windowMs });
            if (buckets.size > 5000) {
                for (const [k, entry] of buckets) {
                    if (now >= entry.resetAt)
                        buckets.delete(k);
                }
            }
            res.setHeader('X-RateLimit-Limit', String(maxRequests));
            res.setHeader('X-RateLimit-Remaining', String(maxRequests - 1));
            next();
            return;
        }
        current.count += 1;
        const remaining = Math.max(0, maxRequests - current.count);
        res.setHeader('X-RateLimit-Limit', String(maxRequests));
        res.setHeader('X-RateLimit-Remaining', String(remaining));
        if (current.count > maxRequests) {
            next(new AppError(429, 'RATE_LIMIT_EXCEEDED', 'Too many requests. Please slow down.'));
            return;
        }
        next();
    };
}
