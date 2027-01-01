import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
/**
 * Loads `.env` from both `apps/server/.env` and the monorepo root `.env`
 * without overriding already-set process environment variables.
 */
export function loadServerDotenv() {
    const candidates = [
        path.resolve(__dirname, '../../.env'),
        path.resolve(__dirname, '../../../../.env'),
    ];
    for (const envPath of candidates) {
        if (fs.existsSync(envPath)) {
            dotenv.config({ path: envPath, override: false });
        }
    }
}
