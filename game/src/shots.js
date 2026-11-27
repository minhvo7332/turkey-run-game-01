// Gobble Dash — deterministic screenshot states. `?shot=<name>&seed=<n>`
// freezes the game in a composed state so a screenshot is a real render
// of the game's own code, reproducible on every run. The shots are:
//   start  — the title screen over the farmyard
//   play   — mid-run in the farmyard, HUD live, corn trail ahead
//   chase  — the barn at dusk, the farmer close behind, a knife dropping
//   escape — the kitchen's edge, the forest gate in sight, turkey dashing
// Each sets up the same objects a live run would have at that moment.
import { CONFIG as C } from './config.js';

function jumpStart(game) {
  // Put the run a little way in so the world is populated.
  game.world.distance = 0;
  game.world.scrollX = 0;
  game.world.nextSpawnX = 900;
  game.world.obstacles = [];
  game.world.pickups = [];
}

export function applyShot(game, shot, seed) {
  const w = game.world;
  const t = game.turkey;
  const f = game.farmer;
  game.seed = seed || C.shotSeed;
  game.screen = 'playing';
  game.time = 0;
  game.score = 0;
  game.corn = 0;
  game.lives = C.lives;
  t.reset();
  f.reset();
  w.reset();
  jumpStart(game);

  if (shot === 'start') {
    game.screen = 'title';
    game.time = 1.2; // a settled title frame, blink on
    return;
  }

  if (shot === 'play') {
    // 260 m in: farmyard, a hay bale and fence ahead, corn in the air.
    w.distance = 260;
    w.scrollX = 260 * 48;
    w.nextSpawnX = w.scrollX + 1400;
    w.obstacles = [
      { kind: 'hay', x: 700, y: C.groundY - 66, passed: false, dropTimer: 0, dropping: false },
      { kind: 'fence', x: 980, y: C.groundY - 84, passed: false, dropTimer: 0, dropping: false },
    ];
    w.pickups = [
      { kind: 'corn', x: 560, y: C.groundY - 150, taken: false },
      { kind: 'corn', x: 602, y: C.groundY - 184, taken: false },
      { kind: 'corn', x: 644, y: C.groundY - 150, taken: false },
      { kind: 'corn', x: 900, y: C.groundY - 26, taken: false },
      { kind: 'feather', x: 1120, y: C.groundY - 170, taken: false },
    ];
    game.score = 260 + 40;
    game.corn = 4;
    game.time = 12.4;
    t.y = C.groundY - C.turkeyH - 120; // mid-jump over the hay
    t.vy = 100;
    t.onGround = false;
    t.runPhase = 3.1;
    f.gap = 300;
    return;
  }

  if (shot === 'chase') {
    // 480 m in: the barn at dusk, farmer breathing down the turkey's neck.
    w.distance = 480;
    w.scrollX = 480 * 48;
    w.nextSpawnX = w.scrollX + 1400;
    w.obstacles = [
      { kind: 'branch', x: 760, y: C.groundY - 150, passed: false, dropTimer: 0, dropping: false },
      { kind: 'knife', x: 1050, y: 120, passed: false, dropTimer: 0.1, dropping: true },
    ];
    w.pickups = [
      { kind: 'corn', x: 620, y: C.groundY - 26, taken: false },
      { kind: 'corn', x: 662, y: C.groundY - 26, taken: false },
      { kind: 'pie', x: 1180, y: C.groundY - 130, taken: false },
    ];
    game.score = 480 + 130;
    game.corn = 13;
    game.lives = 2; // one heart already lost — the chase is real
    game.time = 24.8;
    t.sliding = true; // sliding under the branch
    t.slideTimer = 0.4;
    t.runPhase = 5.7;
    f.gap = 130; // close enough to see the pitchfork
    f.surgeTimer = 0.8;
    return;
  }

  if (shot === 'escape') {
    // 880 m in: the kitchen, oven ahead, the forest gate just past it.
    w.distance = 880;
    w.scrollX = 880 * 48;
    w.nextSpawnX = w.scrollX + 1400;
    w.obstacles = [
      { kind: 'oven', x: 820, y: C.groundY - 96, passed: false, dropTimer: 0, dropping: false },
      { kind: 'knife', x: 1080, y: 30, passed: false, dropTimer: 0, dropping: false },
    ];
    w.pickups = [
      { kind: 'corn', x: 640, y: C.groundY - 150, taken: false },
      { kind: 'corn', x: 682, y: C.groundY - 184, taken: false },
      { kind: 'feather', x: 1160, y: C.groundY - 170, taken: false },
    ];
    game.score = 880 + 240;
    game.corn = 24;
    game.time = 41.2;
    t.dashTimer = 0.2; // mid-dash, golden streak
    t.runPhase = 8.3;
    f.gap = 260; // still in sight, but losing the race
    f.mood = 'chasing';
    return;
  }

  // Unknown shot: the title screen.
  game.screen = 'title';
}
