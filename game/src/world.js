// Gobble Dash — the world: distance, stages, and everything the turkey
// meets on the way to the forest gate. Obstacles and pickups spawn ahead of
// the screen and scroll left; the world owns them all, and the main loop
// asks it what the turkey hit or collected. Stage bands come from config.js
// and change the palette and the hazard mix: farmyard fences and hay,
// barn branches and knives, kitchen ovens and knives.
import { CONFIG as C } from './config.js';
import { makeRng, pick, range } from './random.js';

// Obstacle kinds. `h` is height above the ground, `clear` how to beat it.
export const OBSTACLES = {
  hay: { w: 64, h: 66, clear: 'jump' }, // hay bale: jump it
  fence: { w: 56, h: 84, clear: 'jump' }, // tall fence: a full jump
  branch: { w: 120, h: 52, clear: 'slide', top: true }, // low branch: slide under
  oven: { w: 110, h: 96, clear: 'jump' }, // hot oven: jump it, mind the flames
  knife: { w: 34, h: 150, clear: 'time' }, // falling carving knife: pass between drops
};

function stageFor(distanceMetres) {
  let stage = C.stages[0];
  for (const s of C.stages) if (distanceMetres >= s.from) stage = s;
  return stage;
}

function hazardPool(stageName) {
  if (stageName === 'THE FARMYARD') return ['hay', 'hay', 'fence', 'branch'];
  if (stageName === 'THE BARN') return ['fence', 'branch', 'branch', 'knife', 'hay'];
  return ['oven', 'knife', 'knife', 'branch', 'fence']; // THE KITCHEN
}

export function makeWorld(seed) {
  const rng = makeRng(seed);
  const world = {
    distance: 0, // metres run
    scrollX: 0, // px scrolled (drives parallax + spawning)
    speed: C.startSpeed,
    obstacles: [], // {kind, x, passed}
    pickups: [], // {kind: corn|pie|feather, x, y, taken}
    leaves: [], // ambient falling leaves (decor, seeded)
    nextSpawnX: 900,
    escaped: false,
  };

  // A fixed band of leaves drifts across the screen for atmosphere.
  for (let i = 0; i < 26; i++) {
    world.leaves.push({
      x: rng() * C.width,
      y: rng() * 420,
      size: 5 + rng() * 7,
      drift: 12 + rng() * 26,
      fall: 18 + rng() * 30,
      hue: pick(rng, ['#e07840', '#c98f2e', '#a63d2b', '#d9a441']),
      phase: rng() * 6.28,
    });
  }

  world.stage = function stage() {
    return stageFor(world.distance);
  };

  world.reset = function reset() {
    world.distance = 0;
    world.scrollX = 0;
    world.speed = C.startSpeed;
    world.obstacles = [];
    world.pickups = [];
    world.nextSpawnX = 900;
    world.escaped = false;
  };

  function spawnGroup(x) {
    const stage = world.stage();
    const kind = pick(rng, hazardPool(stage.name));
    const def = OBSTACLES[kind];
    const obstacle = { kind, x, passed: false, dropTimer: 0, dropping: false, y: 0 };
    if (kind === 'knife') {
      // A knife hangs above the path and drops when the turkey nears.
      obstacle.y = -def.h; // starts out of sight, above the screen
      obstacle.dropTimer = 0;
    } else if (kind === 'branch') {
      obstacle.y = C.groundY - 150; // low branch: gap underneath to slide through
    } else {
      obstacle.y = C.groundY - def.h;
    }
    world.obstacles.push(obstacle);
    // Corn trails reward the jump or the slide over each hazard.
    const cornCount = 2 + Math.floor(rng() * 2);
    for (let i = 0; i < cornCount; i++) {
      const cx = x + 30 + i * 42;
      const cy = kind === 'branch' ? C.groundY - 26 : C.groundY - 150 - (i % 2) * 34;
      world.pickups.push({ kind: 'corn', x: cx, y: cy, taken: false });
    }
    // Rare treats: a pie slice, rarer still a golden feather.
    const roll = rng();
    if (roll < 0.1) {
      world.pickups.push({ kind: 'feather', x: x + 140, y: C.groundY - 170, taken: false });
    } else if (roll < 0.24) {
      world.pickups.push({ kind: 'pie', x: x + 140, y: C.groundY - 130, taken: false });
    }
  }

  // Advance the world `dt` seconds at the turkey's pace. Returns the metres
  // gained this frame (for score) and drops finished objects.
  world.update = function update(dt, pace) {
    const speed = C.startSpeed + Math.min(C.maxSpeed - C.startSpeed, world.distance * C.speedRamp);
    world.speed = pace * speed;
    const dx = world.speed * dt;
    world.scrollX += dx;
    world.distance += dx / 48; // 48 px on screen = 1 metre of the run
    if (world.distance >= C.escapeDistance) world.escaped = true;

    for (const o of world.obstacles) {
      o.x -= dx;
      if (o.kind === 'knife') {
        // The knife drops when the turkey is 260 px out, then stays down.
        const turkeyNear = o.x - C.turkeyX < 260 && o.x - C.turkeyX > -40;
        if (turkeyNear && !o.dropping) {
          o.dropping = true;
          o.dropTimer = 0.22; // a beat of warning before it falls
        }
        if (o.dropping) {
          if (o.dropTimer > 0) {
            o.dropTimer -= dt;
          } else {
            o.y = Math.min(C.groundY - OBSTACLES.knife.h, o.y + 2400 * dt);
          }
        }
      }
    }
    for (const p of world.pickups) p.x -= dx;
    for (const leaf of world.leaves) {
      leaf.x -= dx * 0.25 + leaf.drift * dt;
      leaf.y += leaf.fall * dt;
      leaf.phase += dt * 2;
      if (leaf.y > C.groundY + 40) {
        leaf.y = -10;
        leaf.x = C.width + rng() * 200;
      }
      if (leaf.x < -20) leaf.x = C.width + 10;
    }

    world.obstacles = world.obstacles.filter((o) => o.x > -220);
    world.pickups = world.pickups.filter((p) => p.x > -60 && !p.taken);

    // Spawn the next group once the last one is far enough behind.
    while (world.nextSpawnX < world.scrollX + C.width + 200) {
      spawnGroup(world.nextSpawnX);
      const gap = range(rng, C.spawnGapMin, C.spawnGapMax) * (1 + world.speed / 1400);
      world.nextSpawnX += gap + 260;
    }
  };

  // Collision boxes for obstacles, in screen coordinates.
  world.obstacleBoxes = function obstacleBoxes() {
    return world.obstacles.map((o) => {
      const def = OBSTACLES[o.kind];
      if (o.kind === 'branch') {
        // The branch hangs: the danger is the band from its top to the ground
        // minus the slide gap underneath.
        return { kind: o.kind, x: o.x + 8, y: o.y, w: def.w - 16, h: 96, ref: o };
      }
      if (o.kind === 'knife') {
        if (o.y < -50) return null; // still hanging out of sight: harmless
        return { kind: o.kind, x: o.x + 6, y: o.y, w: def.w - 12, h: def.h, ref: o };
      }
      return { kind: o.kind, x: o.x + 6, y: o.y, w: def.w - 12, h: def.h, ref: o };
    }).filter(Boolean);
  };

  world.pickupBoxes = function pickupBoxes() {
    return world.pickups
      .filter((p) => !p.taken)
      .map((p) => ({ kind: p.kind, x: p.x - 16, y: p.y - 16, w: 32, h: 32, ref: p }));
  };

  return world;
}
