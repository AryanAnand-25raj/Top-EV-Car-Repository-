import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const result = spawnSync('npm', ['--workspace', '@top-ev/server', 'run', 'seed'], {
  cwd: ROOT,
  stdio: 'inherit',
  shell: true,
});

process.exit(result.status ?? 1);
