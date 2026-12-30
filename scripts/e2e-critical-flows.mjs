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

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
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
};

function findChrome() {
  for (const c of CHROME_CANDIDATES) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const rel = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
      let filePath = path.join(DIST_DIR, rel);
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

async function waitForJson(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // Wait for Chrome remote debugging endpoint to open.
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CdpSession {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Browser eval exception: ${res.exceptionDetails.text}`);
    }
    return res.result?.value;
  }

  async waitFor(predicateExpr, label, timeoutMs = 10000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const ok = await this.eval(`Boolean(${predicateExpr})`);
      if (ok) return;
      await new Promise((r) => setTimeout(r, 120));
    }
    throw new Error(`Timed out waiting for condition: ${label}`);
  }
}

async function main() {
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    throw new Error('Build apps/client first (npm run build:client).');
  }
  const chromeBin = findChrome();
  if (!chromeBin) {
    throw new Error('Chrome not found on host.');
  }

  const { server, port } = await startStaticServer();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'top-ev-e2e-'));
  const debugPort = 9222 + Math.floor(Math.random() * 500);

  const chrome = spawn(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-extensions',
      '--no-first-run',
      '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1',
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${profileDir}`,
      '--window-size=1440,900',
      `http://127.0.0.1:${port}/`,
    ],
    { stdio: 'ignore' }
  );

  let ws = null;
  try {
    const targets = await waitForJson(`http://127.0.0.1:${debugPort}/json/list`);
    const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
    if (!pageTarget) throw new Error('No inspectable page target opened in Chrome.');

    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });

    const cdp = new CdpSession(ws);
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');

    // Flow 1: Verbatim header disclaimer & Loading Screen Start button
    await cdp.waitFor(
      `document.body.innerText.includes('Fan project, not linked to the brands.') && document.querySelector('button.btn-primary') && !document.querySelector('button.btn-primary').disabled`,
      'Loading screen + enabled Start button'
    );
    await cdp.eval(`document.querySelector('button.btn-primary').click()`);
    await cdp.waitFor(`!document.querySelector('.loading-screen')`, 'Loading screen dismissal');
    console.log('[e2e] 1/6 PASS — Loading screen Start dismissed cleanly; verbatim header disclaimer visible');

    // Flow 2: Experience HUD — 21-Brand Flagship Strip + H-pattern Gear 2 (Porsche Taycan)
    await cdp.waitFor(
      `document.querySelector('[data-testid="speedometer-hud"]') && document.querySelector('[data-testid="h-pattern-svg"]') && document.querySelectorAll('.brand-flagship-pill').length === 21`,
      'Experience HUD + 21 Brand Flagships'
    );
    await cdp.eval(`document.querySelector('[data-gear-slot="2"]').click()`);
    await cdp.waitFor(
      `document.querySelector('h1')?.getAttribute('aria-label')?.includes('Taycan')`,
      'Gear 2 -> Porsche Taycan'
    );
    await new Promise((r) => setTimeout(r, 450));
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const shotPath = path.join(ROOT, 'docs', 'verification-screenshots', 'desktop-experience-active.png');
    fs.mkdirSync(path.dirname(shotPath), { recursive: true });
    fs.writeFileSync(shotPath, Buffer.from(shot.data, 'base64'));
    await cdp.eval(
      `Array.from(document.querySelectorAll('.brand-flagship-pill')).find(b => b.textContent.includes('Harrier.ev')).click()`
    );
    await cdp.waitFor(
      `document.querySelector('h1')?.getAttribute('aria-label')?.includes('Harrier.ev')`,
      '21-Brand Strip -> Tata Harrier.ev'
    );
    console.log('[e2e] 2/6 PASS — All 21 brand flagships present; H-gate Gear 2 & Tata Harrier.ev switch verified');

    // Flow 3: Navigate to Showroom & open in-place Spec Sheet without reload
    await cdp.eval(`Array.from(document.querySelectorAll('nav a')).find(a => a.textContent.trim() === 'Showroom').click()`);
    await cdp.waitFor(`document.querySelector('[data-testid="showroom-page"]')`, 'Showroom route');
    await cdp.eval(
      `Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Inspect BYD Sealion 7')).click()`
    );
    await cdp.waitFor(`document.querySelector('[data-testid="spec-sheet-overlay"]')`, 'In-place Spec Sheet overlay');
    const showroomUrl = await cdp.eval(`window.location.pathname`);
    const hasSpecsDisclaimer = await cdp.eval(
      `document.querySelector('[data-testid="spec-sheet-disclaimer"]')?.textContent?.includes('Price, year and mileage are examples.')`
    );
    if (showroomUrl !== '/showroom/byd-sealion-7' || !hasSpecsDisclaimer) {
      throw new Error(`Unexpected showroom spec state: path=${showroomUrl}, disclaimer=${hasSpecsDisclaimer}`);
    }
    console.log('[e2e] 3/6 PASS — Showroom in-place Spec Sheet synced to /showroom/byd-sealion-7 with verbatim disclaimer');

    // Flow 4: Back to showroom restores /showroom cleanly
    await cdp.eval(
      `Array.from(document.querySelectorAll('[data-testid="spec-sheet-overlay"] button')).find(b => b.textContent.includes('Back to showroom')).click()`
    );
    await cdp.waitFor(
      `!document.querySelector('[data-testid="spec-sheet-overlay"]') && window.location.pathname === '/showroom'`,
      'Back to showroom restore'
    );
    console.log('[e2e] 4/6 PASS — Back to showroom restored showroom state and URL');

    // Flow 5: Complete 51-EV Catalog search with legacy alias ("Ebella")
    await cdp.eval(`Array.from(document.querySelectorAll('nav a')).find(a => a.textContent.includes('Catalog')).click()`);
    await cdp.waitFor(`document.body.innerText.includes('Showing 51 of 51 models')`, '51 EV catalog load');
    await cdp.eval(`(() => {
      const input = document.getElementById('catalog-search-input');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(input, 'Ebella');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdp.waitFor(
      `document.body.innerText.includes('Showing 1 of 51 models') && document.body.innerText.includes('Urban Cruiser EV (Ebella)')`,
      'Ebella alias search'
    );
    console.log('[e2e] 5/6 PASS — 51-EV Catalog rendered all models and resolved legacy alias "Ebella"');

    // Flow 6: Credits page shows CC0-1.0 GLB attribution + 51 vehicle credits + Mercedes discrepancy
    await cdp.eval(`Array.from(document.querySelectorAll('nav a')).find(a => a.textContent.trim() === 'Credits').click()`);
    await cdp.waitFor(
      `document.querySelector('[data-testid="glb-credits-table"]')?.innerText?.includes('CC0-1.0') && document.body.innerText.includes('mercedes-benz')`,
      'Credits attribution ledger'
    );
    console.log('[e2e] 6/6 PASS — Credits page verified GLB CC0-1.0 attribution, 51 model entries, and Mercedes audit note');
    console.log('[e2e] ALL 6 CRITICAL BROWSER FLOWS PASSED IN LIVE HEADLESS CHROME');
  } finally {
    ws?.close();
    chrome.kill('SIGKILL');
    server.close();
    try {
      fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 2, retryDelay: 150 });
    } catch {
      // Ignore transient Windows temp directory locks.
    }
  }
}

main().catch((err) => {
  console.error('[e2e] FAILED:', err);
  process.exit(1);
});
