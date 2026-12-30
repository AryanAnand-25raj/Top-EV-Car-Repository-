import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'apps', 'client', 'dist');

const basePath = process.env.VITE_APP_BASE_PATH || '/Top-EV-Car-Repository-/';
console.log(`[build-pages] building @top-ev/client with VITE_APP_BASE_PATH=${basePath}`);

execSync('npm --workspace @top-ev/client run build', {
  cwd: ROOT,
  stdio: 'inherit',
  env: {
    ...process.env,
    VITE_APP_BASE_PATH: basePath,
  },
});

const indexHtml = path.join(DIST_DIR, 'index.html');
const notFoundHtml = path.join(DIST_DIR, '404.html');
fs.copyFileSync(indexHtml, notFoundHtml);

const htmlText = fs.readFileSync(indexHtml, 'utf8');
if (!htmlText.includes(basePath)) {
  throw new Error(`Expected built index.html to reference basePath "${basePath}".`);
}

console.log(
  `[build-pages] PASS — verified GitHub Pages base "${basePath}" and created SPA fallback dist/404.html.`
);
