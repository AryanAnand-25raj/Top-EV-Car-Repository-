import { ZodError } from 'zod';
export class AppError extends Error {
    statusCode;
    code;
    constructor(statusCode, code, message) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = 'AppError';
    }
}
export function notFoundHandler(req, _res, next) {
    next(new AppError(404, 'NOT_FOUND', `Route not found: ${req.method} ${req.path}`));
}
export function errorHandler(err, _req, res, next) {
    if (res.headersSent) {
        next(err);
        return;
    }
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            error: {
                code: err.code,
                message: err.message,
            },
        });
        return;
    }
    if (err instanceof ZodError) {
        res.status(400).json({
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Invalid request payload or query parameters.',
                details: err.issues.map((issue) => ({
                    path: issue.path.join('.'),
                    message: issue.message,
                })),
            },
        });
        return;
    }
    if (typeof err === 'object' && err !== null) {
        const bodyErr = err;
        if (bodyErr.type === 'entity.too.large' || bodyErr.status === 413) {
            res.status(413).json({
                error: {
                    code: 'PAYLOAD_TOO_LARGE',
                    message: 'Request payload exceeds the configured size limit.',
                },
            });
            return;
        }
        if (bodyErr.type === 'entity.parse.failed' || bodyErr.status === 400) {
            res.status(400).json({
                error: {
                    code: 'INVALID_JSON',
                    message: 'Malformed JSON request body.',
                },
            });
            return;
        }
    }
    // Never leak raw database internals or stack traces to API callers.
    res.status(500).json({
        error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'An unexpected server error occurred.',
        },
    });
}
