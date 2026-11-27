// Gobble Dash — tuning constants. One place holds every number the game
// balances on, so a play-test can retune the run without touching logic.
export const CONFIG = {
  // Canvas (logical pixels; the canvas scales to the window).
  width: 1280,
  height: 720,
  groundY: 600, // top of the ground strip the turkey runs on

  // The run: how fast the world scrolls and how it ramps up.
  startSpeed: 320, // px/s at the farm gate
  maxSpeed: 640, // px/s near the kitchen
  speedRamp: 0.16, // extra px/s per metre of distance
  escapeDistance: 900, // metres to the forest gate: the final escape

  // The turkey's body.
  turkeyX: 320, // fixed screen x of the turkey
  turkeyW: 74,
  turkeyH: 62,
  gravity: 2600, // px/s^2
  jumpVelocity: -980, // px/s
  slideTime: 0.55, // seconds a slide lasts
  dashTime: 0.28, // seconds a dash burst lasts
  dashCooldown: 2.2, // seconds before the next dash
  dashBoost: 260, // extra px/s while dashing

  // Lives and the farmer. He runs at 92% of the scroll speed (see farmer.js),
  // so a clean run pulls away slowly and a stumble lets him surge closer.
  lives: 3,
  farmerStartGap: 230, // px behind the turkey when the run starts
  farmerCatchGap: 92, // px: closer than this and the farmer grabs the turkey
  farmerSurge: 70, // extra px/s while he surges after a stumble
  stumbleSlow: 0.75, // speed multiplier while stumbling (0.9 s)
  stumbleTime: 0.9,
  invincibleTime: 1.6, // seconds of flashing safety after a hit
  cornPushback: 6, // px the farmer loses per corn cob eaten
  featherPushback: 40, // px the farmer loses per golden feather

  // Scoring.
  cornScore: 10,
  pieScore: 50,
  featherScore: 25,
  metreScore: 1, // points per metre run

  // Stages: distance bands in metres, each with its own palette and hazards.
  stages: [
    { name: 'THE FARMYARD', from: 0, sky: ['#ffb347', '#ff7e3d'], ground: '#8a5a2b', grass: '#c98f2e' },
    { name: 'THE BARN', from: 300, sky: ['#e07840', '#8a3d2b'], ground: '#6e4522', grass: '#a67c2e' },
    { name: 'THE KITCHEN', from: 600, sky: ['#7a2d1e', '#3d1410'], ground: '#4a2c1c', grass: '#7a5a24' },
  ],

  // Spawning: gaps between obstacle groups, in pixels, shrinking with speed.
  spawnGapMin: 340,
  spawnGapMax: 620,

  // Screenshot mode: fixed seeds so every shot is reproducible.
  shotSeed: 1,
};
