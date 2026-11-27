// Gobble Dash — the game loop and state machine. Screens: title, playing,
// caught, escaped. The loop is fixed-step (120 Hz physics) with a render
// every animation frame; the canvas scales to the window while the logical
// size stays 1280x720. `?seed=` fixes the run's RNG; `?shot=` freezes a
// composed screenshot state (see shots.js). The game exposes
// `window.__gobble` so a play-test can drive it and read its state.
import { CONFIG as C } from './config.js';
import { makeInput } from './input.js';
import { makeAudio } from './audio.js';
import { makeTurkey } from './turkey.js';
import { makeFarmer } from './farmer.js';
import { makeWorld } from './world.js';
import {
  drawBackground,
  drawTurkey,
  drawFarmer,
  drawObstacle,
  drawPickup,
  drawHud,
  drawTitle,
  drawEnd,
} from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '7') >>> 0 || 7;
const shot = params.get('shot');

const input = makeInput(canvas);
const audio = makeAudio();
const turkey = makeTurkey();
const farmer = makeFarmer();
const world = makeWorld(seed);

const game = {
  screen: 'title', // title | playing | caught | escaped
  time: 0, // seconds since the page loaded (drives animation)
  runTime: 0, // seconds since the run started
  score: 0,
  corn: 0,
  pieBonus: 0, // bonus points from pie slices and golden feathers
  distance: 0,
  lives: C.lives,
  best: 0,
  endKind: null, // caught | escaped, once the run ends
  turkey,
  farmer,
  world,
  seed,
};

function resetRun() {
  game.score = 0;
  game.corn = 0;
  game.pieBonus = 0;
  game.distance = 0;
  game.lives = C.lives;
  game.runTime = 0;
  game.endKind = null;
  turkey.reset();
  farmer.reset();
  world.reset();
  game.screen = 'playing';
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function endRun(kind) {
  game.endKind = kind;
  game.screen = kind;
  game.best = Math.max(game.best, game.score);
  if (kind === 'escaped') audio.escape();
  else audio.caught();
  statusEl.textContent =
    kind === 'escaped'
      ? `Escaped! Score ${game.score}, ${Math.floor(game.distance)} metres. Press R to run again.`
      : `Caught! Score ${game.score}. Press R to run again.`;
}

function update(dt) {
  const keys = input.poll();
  if (keys.mute) {
    const muted = audio.toggleMute();
    statusEl.textContent = muted ? 'Sound off.' : 'Sound on.';
  }

  if (game.screen === 'title') {
    game.time += dt;
    if (keys.confirm) {
      audio.unlock();
      resetRun();
    }
    return;
  }

  if (game.screen === 'caught' || game.screen === 'escaped') {
    game.time += dt;
    if (keys.confirm) {
      audio.unlock();
      resetRun();
    }
    return;
  }

  // --- playing -------------------------------------------------------------
  game.time += dt;
  game.runTime += dt;

  if (keys.jump && turkey.jump()) audio.jump();
  if (keys.slide) turkey.startSlide();
  if (keys.dash && turkey.dash()) {
    audio.dash();
    farmer.pushBack(18); // a dash burst opens a little daylight
  }

  // Pace: a stumble slows the turkey, a dash speeds it; the world follows.
  let pace = 1;
  if (turkey.isStumbling()) pace = C.stumbleSlow;
  if (turkey.dashTimer > 0) pace = 1 + C.dashBoost / world.speed;
  world.update(dt, pace);
  turkey.update(dt, world.speed);
  farmer.update(dt, world.speed);

  // Score: metres run, plus pickups.
  game.score = Math.floor(world.distance * C.metreScore) + game.corn * C.cornScore + game.pieBonus;
  game.distance = world.distance;

  // Collisions with obstacles.
  const tBox = turkey.box();
  if (!turkey.isInvincible()) {
    for (const box of world.obstacleBoxes()) {
      if (boxesOverlap(tBox, box)) {
        game.lives -= 1;
        turkey.stumble();
        farmer.surge();
        audio.stumble();
        box.ref.passed = true; // do not hit the same hazard twice
        world.obstacles = world.obstacles.filter((o) => o !== box.ref);
        statusEl.textContent = `Ouch! ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left.`;
        break;
      }
    }
  }

  // Pickups.
  for (const box of world.pickupBoxes()) {
    if (boxesOverlap(tBox, box)) {
      const p = box.ref;
      p.taken = true;
      if (p.kind === 'corn') {
        game.corn += 1;
        farmer.pushBack(C.cornPushback);
        audio.corn();
      } else if (p.kind === 'pie') {
        game.pieBonus += C.pieScore;
        farmer.pushBack(C.cornPushback * 2);
        audio.corn();
      } else if (p.kind === 'feather') {
        game.pieBonus += C.featherScore;
        farmer.search(); // he stops to look at the glitter
        turkey.invincibleTimer = Math.max(turkey.invincibleTimer, 1.2);
        audio.feather();
      }
    }
  }

  // The run ends three ways: caught by the farmer, out of lives, or escaped.
  if (farmer.hasCaught() || game.lives <= 0) {
    turkey.dead = true;
    endRun('caught');
  } else if (world.escaped) {
    farmer.giveUp();
    endRun('escaped');
  }
}

function render() {
  const stage = world.stage();
  ctx.clearRect(0, 0, C.width, C.height);
  drawBackground(ctx, stage, world.scrollX, game.time);

  // Pickups and hazards, then the farmer, then the turkey on top.
  for (const p of world.pickups) drawPickup(ctx, p, game.time);
  for (const o of world.obstacles) drawObstacle(ctx, o);
  if (game.screen !== 'title') {
    drawFarmer(ctx, farmer.x(), C.groundY, farmer.runPhase, farmer.mood);
    drawTurkey(ctx, turkey.x, turkey.y + C.turkeyH, turkey.runPhase, turkey.sliding, turkey.isInvincible(), game.time);
  }
  // Leaves drift over everything, faintly.
  ctx.save();
  ctx.globalAlpha = 0.8;
  for (const leaf of world.leaves) {
    ctx.save();
    ctx.translate(leaf.x + Math.sin(leaf.phase) * 8, leaf.y);
    ctx.rotate(leaf.phase);
    ctx.fillStyle = leaf.hue;
    ctx.fillRect(-leaf.size / 2, -leaf.size / 4, leaf.size, leaf.size / 2);
    ctx.restore();
  }
  ctx.restore();

  // The forest gate: the finish line, drawn once the run nears the end.
  // Its world x is escapeDistance*48 px; its screen x is that minus scrollX.
  if (game.screen === 'playing' && world.distance > C.escapeDistance - 30) {
    const gateX = (C.escapeDistance - world.distance) * 48;
    ctx.fillStyle = '#2e5a1e';
    ctx.fillRect(gateX - 8, C.groundY - 190, 16, 190);
    ctx.fillRect(gateX + 90, C.groundY - 190, 16, 190);
    ctx.fillStyle = '#7ac74f';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST GATE', gateX + 45, C.groundY - 242);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7ac74f';
    ctx.beginPath();
    ctx.moveTo(gateX - 8, C.groundY - 190);
    ctx.lineTo(gateX + 45, C.groundY - 230);
    ctx.lineTo(gateX + 106, C.groundY - 190);
    ctx.closePath();
    ctx.fill();
  }

  if (game.screen === 'playing') {
    drawHud(ctx, {
      score: game.score,
      distance: world.distance,
      lives: game.lives,
      stageName: stage.name,
      farmerGap: farmer.gap,
      dashReady: turkey.dashCooldown <= 0,
    });
  } else if (game.screen === 'title') {
    drawTitle(ctx, game.time);
  } else {
    drawEnd(ctx, game.screen, {
      score: game.score,
      distance: world.distance,
      corn: game.corn,
      best: game.best,
    }, game.time);
  }
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / C.width, window.innerHeight / C.height);
  canvas.width = C.width;
  canvas.height = C.height;
  canvas.style.width = `${Math.floor(C.width * scale)}px`;
  canvas.style.height = `${Math.floor(C.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// Fixed-step physics at 120 Hz; render every animation frame.
const STEP = 1 / 120;
let last = performance.now();
let accumulator = 0;
function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  accumulator += elapsed;
  while (accumulator >= STEP) {
    update(STEP);
    accumulator -= STEP;
  }
  render();
  requestAnimationFrame(frame);
}

// A composed screenshot state freezes the game: no loop, one render.
if (shot) {
  applyShot(game, shot, seed);
  render();
  statusEl.textContent = `Gobble Dash — screenshot: ${shot}.`;
} else {
  requestAnimationFrame(frame);
}

// Play-test handle: state, screens and a way to start a run.
window.__gobble = {
  game,
  get screen() {
    return game.screen;
  },
  state() {
    const next = world.obstacles
      .filter((o) => o.x > C.turkeyX - 40)
      .sort((a, b) => a.x - b.x)[0];
    return {
      screen: game.screen,
      score: game.score,
      distance: Math.floor(world.distance),
      lives: game.lives,
      farmerGap: Math.round(farmer.gap),
      farmerMood: farmer.mood,
      turkeyY: Math.round(turkey.y),
      onGround: turkey.onGround,
      sliding: turkey.sliding,
      speed: Math.round(world.speed),
      stage: world.stage().name,
      nextObstacle: next ? { kind: next.kind, x: Math.round(next.x), y: Math.round(next.y) } : null,
    };
  },
};
