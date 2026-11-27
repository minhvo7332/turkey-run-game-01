// Gobble Dash — autopilot play-test: plays the whole run with a simple
// controller and reports whether the turkey can reach the forest gate.
// Reads window.__gobble state, jumps for jumpable hazards, slides under
// branches, dashes when the farmer is close. Run: node playtest.mjs
// (serve.ts must be running on port 8080 first, or start it with SERVE=1).
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';

const EXE = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const SEED = process.argv[2] || '7';

let server = null;
if (process.env.SERVE === '1') {
  server = spawn(process.execPath, ['serve.ts', '--port', '8080'], { cwd: new URL('.', import.meta.url).pathname, stdio: 'inherit' });
  await new Promise((r) => setTimeout(r, 1200));
}

const browser = await chromium.launch({ executablePath: EXE, args: ['--no-sandbox'] });
const errors = [];
let result = 'TIMEOUT';
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('pageerror', (e) => errors.push(String(e.message)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

  await page.goto(`http://localhost:8080/?seed=${SEED}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.keyboard.press('Space'); // start the run
  await page.waitForTimeout(200);

  const keys = { jump: false, slide: false };
  async function setKey(name, code, want) {
    if (keys[name] === want) return;
    keys[name] = want;
    if (want) await page.keyboard.down(code);
    else await page.keyboard.up(code);
  }

  const t0 = Date.now();
  let lastLog = 0;
  let lastDist = 0;
  let stuckSince = Date.now();
  while (Date.now() - t0 < 240000) {
    const s = await page.evaluate(() => window.__gobble?.state() ?? null);
    if (!s) { result = 'NO-HANDLE'; break; }
    if (s.screen === 'escaped') { result = `ESCAPED score=${s.score} dist=${s.distance}m`; break; }
    if (s.screen === 'caught') { result = `CAUGHT score=${s.score} dist=${s.distance}m lives=${s.lives} gap=${s.farmerGap}`; break; }

    // --- Autopilot: react to the next obstacle. ---
    const o = s.nextObstacle;
    const distTo = o ? o.x - 320 : 9999; // px from the turkey
    const speed = Math.max(320, s.speed);
    const timeTo = distTo / speed;
    let wantJump = false;
    let wantSlide = false;
    if (o) {
      if (o.kind === 'branch') {
        wantSlide = timeTo < 0.45 && s.onGround;
      } else if (o.kind === 'knife') {
        // Jump it once it has dropped (y near the ground), else run under.
        wantJump = o.y > 200 && timeTo < 0.42 && s.onGround;
      } else {
        // hay, fence, oven: jump, timed to land just past it.
        wantJump = timeTo < 0.38 && s.onGround;
      }
    }
    await setKey('jump', 'Space', wantJump);
    await setKey('slide', 'ArrowDown', wantSlide);
    // Dash when the farmer is breathing down our neck.
    if (s.farmerGap < 160) await page.keyboard.press('ShiftLeft');

    if (s.distance !== lastDist) { lastDist = s.distance; stuckSince = Date.now(); }
    if (Date.now() - stuckSince > 15000) { result = `STUCK at ${s.distance}m`; break; }
    if (Date.now() - lastLog > 10000) {
      lastLog = Date.now();
      console.log(`t=${Math.round((Date.now() - t0) / 1000)}s dist=${s.distance}m score=${s.score} lives=${s.lives} gap=${s.farmerGap} stage=${s.stage} next=${o ? o.kind + '@' + o.x : 'none'}`);
    }
    await page.waitForTimeout(50);
  }
  await page.keyboard.up('Space');
  await page.keyboard.up('ArrowDown');
  await page.screenshot({ path: '/tmp/gobble-playtest-end.jpg', type: 'jpeg', quality: 85 });
} finally {
  await browser.close();
  if (server) server.kill();
}
console.log('RESULT:', result);
console.log('page errors:', errors.length ? errors : 'none');
