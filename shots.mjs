// Gobble Dash — take the entry's screenshots: serve game/ on :8080, open
// each ?shot= URL from shots.json in Playwright Chromium at 1280x720, and
// save a JPEG into screenshots/. Run: node shots.mjs (serve.ts must be
// running on port 8080 first, or start it with SERVE=1).
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const EXE = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const shots = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8'));

let server = null;
if (process.env.SERVE === '1') {
  server = spawn(process.execPath, ['serve.ts', '--port', '8080'], { cwd: new URL('.', import.meta.url).pathname, stdio: 'inherit' });
  await new Promise((r) => setTimeout(r, 1200));
}

const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => errors.push(String(e.message)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const shot of shots) {
    await page.goto(`http://localhost:8080/${shot.query}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `screenshots/${shot.name}`, type: 'jpeg', quality: 82 });
    const bytes = statSync(`screenshots/${shot.name}`).size;
    console.log(`${shot.name}: ${bytes} bytes${bytes > 262144 ? ' — OVER 256 KiB CAP!' : ''}`);
  }
} finally {
  await browser.close();
  if (server) server.kill();
}
console.log('page errors:', errors.length ? errors : 'none');
