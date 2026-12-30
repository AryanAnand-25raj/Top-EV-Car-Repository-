import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'apps', 'client', 'dist');
const SHOT_DIR = path.join(ROOT, 'docs', 'verification-screenshots');

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'google-chrome',
  'chromium',
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2',
};

function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    if (candidate.includes('\\') && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function startStaticSpaServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const relPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
      let filePath = path.join(DIST_DIR, relPath);

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function commonChromeArgs(profileDir, width, height, extraArgs) {
  return [
    '--headless=new',
    '--disable-extensions',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-gpu',
    '--no-sandbox',
    '--run-all-compositor-stages-before-draw',
    '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1',
    `--user-data-dir=${profileDir}`,
    `--window-size=${width},${height}`,
    ...extraArgs,
  ];
}

function spawnChromeAsync(chromeBin, args, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const child = spawn(chromeBin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error(`Chrome timed out after ${timeoutMs}ms: ${stderr}`));
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        reject(new Error(`Chrome exited with code ${code}: ${stderr}`));
      } else {
        resolve({ stdout, stderr });
      }
    });
  });
}

async function runChromeCapture(chromeBin, _profileDir, url, outPath, width, height, extraArgs = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'top-ev-shot-'));
  try {
    await spawnChromeAsync(chromeBin, [
      ...commonChromeArgs(dir, width, height, extraArgs),
      `--screenshot=${outPath}`,
      url,
    ]);
  } finally {
    try {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 2, retryDelay: 150 });
    } catch {
      // Ignore transient Windows temp folder locks.
    }
  }
  if (!fs.existsSync(outPath)) {
    throw new Error(`Expected screenshot not written: ${outPath}`);
  }
}

async function runChromeDomDump(chromeBin, _profileDir, url, width, height, extraArgs = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'top-ev-dom-'));
  try {
    const { stdout } = await spawnChromeAsync(chromeBin, [
      ...commonChromeArgs(dir, width, height, extraArgs),
      '--dump-dom',
      url,
    ]);
    return stdout;
  } finally {
    try {
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 2, retryDelay: 150 });
    } catch {
      // Ignore transient Windows temp folder locks.
    }
  }
}

async function main() {
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    throw new Error('apps/client/dist/index.html not found. Run npm run build:client first.');
  }

  const chromeBin = findChrome();
  if (!chromeBin) {
    throw new Error('Chrome executable not found for browser smoke test.');
  }

  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'top-ev-chrome-'));
  const { server, port } = await startStaticSpaServer();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. Desktop Experience + Disclaimer verification
    const homeDom = await runChromeDomDump(chromeBin, profileDir, `${baseUrl}/`, 1440, 900);
    if (!homeDom.includes('Fan project, not linked to the brands.')) {
      throw new Error('Missing verbatim header disclaimer in rendered desktop DOM!');
    }
    if (!homeDom.includes('Start')) {
      throw new Error('Missing Start button in rendered desktop DOM!');
    }
    await runChromeCapture(
      chromeBin,
      profileDir,
      `${baseUrl}/`,
      path.join(SHOT_DIR, 'desktop-home.png'),
      1440,
      900
    );

    // 2. Desktop Showroom + deep-linked spec sheet
    const showroomDom = await runChromeDomDump(
      chromeBin,
      profileDir,
      `${baseUrl}/showroom/porsche-taycan`,
      1440,
      900
    );
    if (!showroomDom.includes('Price, year and mileage are examples.')) {
      throw new Error('Missing verbatim specs disclaimer in rendered Showroom spec sheet!');
    }
    if (!showroomDom.includes('Back to showroom')) {
      throw new Error('Missing Back to showroom button in rendered Showroom spec sheet!');
    }
    await runChromeCapture(
      chromeBin,
      profileDir,
      `${baseUrl}/showroom/porsche-taycan`,
      path.join(SHOT_DIR, 'desktop-showroom-spec.png'),
      1440,
      900
    );

    // 3. Desktop Catalog (21 brands / 51 EVs)
    const catalogDom = await runChromeDomDump(
      chromeBin,
      profileDir,
      `${baseUrl}/catalog`,
      1440,
      900
    );
    if (!catalogDom.includes('21 Brands') || !catalogDom.includes('51 EVs')) {
      throw new Error('Missing 21 Brands / 51 EVs heading in rendered Catalog DOM!');
    }
    await runChromeCapture(
      chromeBin,
      profileDir,
      `${baseUrl}/catalog`,
      path.join(SHOT_DIR, 'desktop-catalog.png'),
      1440,
      900
    );

    // 4. Mobile Smoke Test (390x844)
    const mobileDom = await runChromeDomDump(
      chromeBin,
      profileDir,
      `${baseUrl}/showroom`,
      390,
      844
    );
    if (!mobileDom.includes('Featured Floor Lineup')) {
      throw new Error('Mobile showroom failed to render Featured Floor Lineup!');
    }
    await runChromeCapture(
      chromeBin,
      profileDir,
      `${baseUrl}/showroom`,
      path.join(SHOT_DIR, 'mobile-showroom.png'),
      390,
      844
    );

    // 5. Reduced-motion smoke test
    const reducedDom = await runChromeDomDump(chromeBin, profileDir, `${baseUrl}/`, 1440, 900, [
      '--force-prefers-reduced-motion',
    ]);
    if (!reducedDom.includes('Reduced Motion')) {
      throw new Error('Reduced motion preference was not detected automatically!');
    }
    await runChromeCapture(
      chromeBin,
      profileDir,
      `${baseUrl}/`,
      path.join(SHOT_DIR, 'reduced-motion-home.png'),
      1440,
      900,
      ['--force-prefers-reduced-motion']
    );

    console.log(
      '[browser-smoke-test] PASS — verified Desktop, Showroom Spec Sheet, 51-EV Catalog, Mobile (390x844), and prefers-reduced-motion in Headless Chrome.'
    );
  } finally {
    server.close();
    try {
      fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 250 });
    } catch {
      // Ignore transient Windows temp profile locks after Chrome exit.
    }
  }
}

main().catch((err) => {
  console.error('[browser-smoke-test] FAILED:', err);
  process.exit(1);
});
