// Gobble Dash — end-screen check: drive the game to both endings and
// capture them, to prove the end screens (and restart) render and work.
// Run: node endscheck.mjs (serve.ts must be running, or SERVE=1).
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';

const EXE = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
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

  // CAUGHT: start a run, then set lives to 0 — the loop ends the run.
  await page.goto('http://localhost:8080/?seed=7', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.keyboard.press('Space');
  await page.waitForTimeout(500);
  await page.evaluate(() => { window.__gobble.game.lives = 0; });
  await page.waitForTimeout(600);
  const caught = await page.evaluate(() => window.__gobble.screen);
  await page.screenshot({ path: '/tmp/gobble-caught.jpg', type: 'jpeg', quality: 85 });
  console.log('caught screen:', caught);
  // Restart from the end screen with R.
  await page.keyboard.press('KeyR');
  await page.waitForTimeout(500);
  const restarted = await page.evaluate(() => window.__gobble.screen);
  console.log('after R:', restarted);

  // ESCAPED: start a run, then jump the distance to the gate.
  await page.evaluate(() => {
    const g = window.__gobble.game;
    g.world.distance = 899;
    g.world.scrollX = 899 * 48;
  });
  await page.waitForTimeout(1200);
  const escaped = await page.evaluate(() => window.__gobble.screen);
  await page.screenshot({ path: '/tmp/gobble-escaped.jpg', type: 'jpeg', quality: 85 });
  console.log('escaped screen:', escaped);
} finally {
  await browser.close();
  if (server) server.kill();
}
console.log('page errors:', errors.length ? errors : 'none');
