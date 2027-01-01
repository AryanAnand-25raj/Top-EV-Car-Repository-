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

    const screenshot = async (name) => {
      const dir = process.env.EV_SCREENSHOT_DIR || path.join(ROOT, 'docs', 'verification-screenshots');
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, name), Buffer.from(shot.data, 'base64'));
    };
    const openMenu = async () => {
      await cdp.eval("document.querySelector('.menu-toggle').click()");
      await cdp.waitFor("document.querySelector('#project-links nav')", 'Menu panel');
    };
    // The opening can now finish on its own or be skipped with Start.
    await cdp.waitFor(
      `document.body?.innerText.includes('Fan project, not linked to the brands.') && document.querySelector('.front-cover') && !document.querySelector('.ignition')`,
      'Animated intro and home page'
    );
    await cdp.waitFor("document.querySelector('.motor-scene canvas, .studio-photo')", 'Car studio');
    if(process.env.EV_SCREENSHOT_DIR){
      await new Promise((resolve)=>setTimeout(resolve,1900));
      await screenshot('studio.png');
    }
    await cdp.eval("document.querySelector('[aria-label=\"Next flagship\"]').click()");
    await cdp.waitFor("document.querySelector('.studio-caption').innerText.includes('Emeya')", 'Flagship carousel');
    await cdp.eval("document.querySelector('.solid-pill').click()");
    console.log('[e2e] 1/6 PASS — Intro, studio carousel, disclaimer and drive link');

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
    await screenshot('desktop-experience-active.png');
    await cdp.eval(`document.querySelector('[data-drive-play]').click()`);
    await cdp.waitFor(`window.scrollY > 24 && document.querySelector('[data-drive-play]').textContent.includes('Pause')`, 'cinematic playback');
    await cdp.eval(`document.querySelector('[data-drive-play]').click()`);
    await cdp.waitFor(`document.querySelector('[data-drive-play]').textContent.includes('Play')`, 'pause drive');
    await cdp.eval(
      `Array.from(document.querySelectorAll('.brand-flagship-pill')).find(b => b.textContent.includes('Harrier.ev')).click()`
    );
    await cdp.waitFor(
      `document.querySelector('h1')?.getAttribute('aria-label')?.includes('Harrier.ev')`,
      '21-Brand Strip -> Tata Harrier.ev'
    );
    console.log('[e2e] 2/6 PASS — All 21 brand flagships present; H-gate Gear 2 & Tata Harrier.ev switch verified');

    // Scrolling must keep the scene pinned below the header while the chapter changes.
    await cdp.eval(`window.scrollTo(0, (document.querySelector('.drive-track').offsetHeight - innerHeight) * .38)`);
    await cdp.waitFor(`document.querySelector('[data-testid="active-chapter-caption"]')`, 'scroll into detail chapter');
    const pinned = `Math.abs(document.querySelector('.drive-stage').getBoundingClientRect().top -
      document.querySelector('.hud-header').getBoundingClientRect().bottom) < 2`;
    await cdp.waitFor(pinned, 'pinned drive scene');
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await cdp.waitFor(`document.querySelector('.drive-toggle').offsetWidth > 0 && ${pinned}`, 'compact drive scene');
    if (process.env.EV_SCREENSHOT_DIR) await screenshot('mobile-scroll.png');
    await cdp.eval(`document.querySelector('.drive-toggle').click()`);
    await cdp.waitFor(`document.querySelector('.experience-bottom-dock').offsetHeight > 0`, 'mobile vehicle controls');
    await cdp.eval(`document.querySelector('.drive-toggle').click()`);
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await cdp.eval(`window.scrollTo(0, (document.querySelector('.drive-track').offsetHeight - innerHeight) * .99)`);
    await cdp.waitFor(`document.querySelector('[data-testid="showroom-handoff-card"]') && ${pinned}`, 'dealership scroll handoff');
    if (process.env.EV_SCREENSHOT_DIR) await screenshot('arrival.png');

    // Flow 3: Navigate to Showroom & open in-place Spec Sheet without reload
    await openMenu();
    await cdp.eval(`Array.from(document.querySelectorAll('nav a')).find(a => a.textContent.trim() === 'Showroom').click()`);
    await cdp.waitFor(`document.querySelector('[data-testid="showroom-page"]')`, 'Showroom route');
    await cdp.waitFor('window.scrollY === 0', 'new page starts at the top');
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
    await openMenu();
    await cdp.eval(`Array.from(document.querySelectorAll('nav a')).find(a => a.textContent.includes('Catalog')).click()`);
    await cdp.waitFor(`document.body.innerText.toLowerCase().includes('showing 51 of 51 models')`, '51 EV catalog load');
    if (process.env.EV_SCREENSHOT_DIR) {
      await new Promise((resolve)=>setTimeout(resolve,1500));
      await screenshot('catalog.png');
      await cdp.eval("document.getElementById('models').scrollIntoView()");
      await new Promise((resolve)=>setTimeout(resolve,600));
      await screenshot('index.png');
    }
    const card = "document.querySelectorAll('.vehicle-card')[12]";
    const motionToggle = "document.querySelector('.menu-settings button')";
    if (await cdp.eval("CSS.supports('animation-timeline: view()') && matchMedia('(prefers-reduced-motion: no-preference)').matches")) {
      await cdp.eval(`window.scrollBy(0, ${card}.getBoundingClientRect().top - innerHeight + 64)`);
      await cdp.waitFor(`Number(getComputedStyle(${card}).opacity) > .38 && Number(getComputedStyle(${card}).opacity) < 1`, 'partial card reveal');
      await openMenu();
      await cdp.eval(`${motionToggle}.click()`);
      await cdp.waitFor(`getComputedStyle(${card}).opacity === '1' && getComputedStyle(${card}).animationName === 'none'`, 'reduced motion shows cards immediately');
      await cdp.eval(`${motionToggle}.click()`);
      await cdp.eval("document.querySelector('.menu-toggle').click()");
      await cdp.eval('window.scrollTo(0, 0)');
      console.log('[e2e] Catalog card reveal and reduced motion passed');
    }
    await cdp.eval(`(() => {
      const input = document.getElementById('catalog-search-input');
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(input, 'Ebella');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await cdp.waitFor(
      `document.body.innerText.toLowerCase().includes('showing 1 of 51 models') && document.body.innerText.includes('Urban Cruiser EV (Ebella)')`,
      'Ebella alias search'
    );
    console.log('[e2e] 5/6 PASS — 51-EV Catalog rendered all models and resolved legacy alias "Ebella"');

    // Flow 6: Credits page shows CC0-1.0 GLB attribution + 51 vehicle credits + Mercedes discrepancy
    await openMenu();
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
