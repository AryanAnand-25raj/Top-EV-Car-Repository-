import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { parseServerEnv } from '../config/env.js';
import { createApp } from '../app.js';
const validEnv = parseServerEnv({
    NODE_ENV: 'test',
    PORT: '4000',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/top-ev-test',
    CORS_ORIGINS: 'http://localhost:5173,https://aryananand-25raj.github.io',
    REQUEST_BODY_LIMIT: '1kb',
    RATE_LIMIT_MAX: '50',
    RATE_LIMIT_WINDOW_MS: '60000',
});
describe('Server environment validation', () => {
    it('parses valid configuration cleanly', () => {
        expect(validEnv.PORT).toBe(4000);
        expect(validEnv.CORS_ORIGINS).toEqual([
            'http://localhost:5173',
            'https://aryananand-25raj.github.io',
        ]);
    });
    it('rejects missing or invalid MONGODB_URI safely', () => {
        expect(() => parseServerEnv({
            NODE_ENV: 'production',
            PORT: '4000',
            MONGODB_URI: 'http://invalid-db-scheme',
        })).toThrow(/Invalid server environment configuration/i);
    });
    it('rejects wildcard CORS_ORIGINS safely', () => {
        expect(() => parseServerEnv({
            MONGODB_URI: 'mongodb://127.0.0.1:27017/test',
            CORS_ORIGINS: '*',
        })).toThrow(/CORS_ORIGINS/i);
    });
});
describe('Express API foundation', () => {
    const app = createApp({
        env: validEnv,
        getDbState: () => 'connected',
    });
    it('returns 200 on GET /api/health with status and disclaimer', async () => {
        const res = await request(app)
            .get('/api/health')
            .set('Origin', 'http://localhost:5173');
        expect(res.status).toBe(200);
        expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
        expect(res.body.status).toBe('ok');
        expect(res.body.database.state).toBe('connected');
        expect(res.body.disclaimer).toBe('Fan project, not linked to the brands.');
    });
    it('rejects disallowed CORS origins with 403', async () => {
        const res = await request(app)
            .get('/api/health')
            .set('Origin', 'https://untrusted.example.com');
        expect(res.status).toBe(403);
        expect(res.body.error.code).toBe('CORS_NOT_ALLOWED');
    });
    it('returns clean 404 JSON for unknown routes', async () => {
        const res = await request(app).get('/api/does-not-exist');
        expect(res.status).toBe(404);
        expect(res.body.error.code).toBe('NOT_FOUND');
    });
    it('returns 400 on malformed JSON payloads', async () => {
        const res = await request(app)
            .post('/api/health')
            .set('Content-Type', 'application/json')
            .send('{"broken":');
        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('INVALID_JSON');
    });
    it('enforces payload size limits with 413', async () => {
        const oversized = JSON.stringify({ payload: 'x'.repeat(2500) });
        const res = await request(app)
            .post('/api/health')
            .set('Content-Type', 'application/json')
            .send(oversized);
        expect(res.status).toBe(413);
        expect(res.body.error.code).toBe('PAYLOAD_TOO_LARGE');
    });
});
