// Gobble Dash — the turkey: physics, stumble, dash and slide. The turkey
// runs at a fixed screen x while the world scrolls; it only moves up (jump)
// and down (slide). All numbers come from config.js.
import { CONFIG as C } from './config.js';

export function makeTurkey() {
  const turkey = {
    x: C.turkeyX,
    y: C.groundY - C.turkeyH, // top-left y; feet stand on groundY
    vy: 0,
    onGround: true,
    sliding: false,
    slideTimer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    stumbleTimer: 0,
    invincibleTimer: 0,
    runPhase: 0, // leg-cycle animation clock
    dead: false,
  };

  turkey.reset = function reset() {
    turkey.y = C.groundY - C.turkeyH;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.sliding = false;
    turkey.slideTimer = 0;
    turkey.dashTimer = 0;
    turkey.dashCooldown = 0;
    turkey.stumbleTimer = 0;
    turkey.invincibleTimer = 0;
    turkey.runPhase = 0;
    turkey.dead = false;
  };

  // Height the turkey currently occupies (a slide is low and wide).
  turkey.height = function height() {
    return turkey.sliding ? 34 : C.turkeyH;
  };
  turkey.width = function width() {
    return turkey.sliding ? 96 : C.turkeyW;
  };
  // Axis-aligned box for collision, in world (screen) coordinates.
  // The top follows the turkey's real y when airborne, and the slide
  // height when sliding low.
  turkey.box = function box() {
    const h = turkey.height();
    const top = turkey.sliding ? C.groundY - h : turkey.y;
    return { x: turkey.x + 6, y: top, w: turkey.width() - 12, h };
  };
  turkey.isInvincible = function isInvincible() {
    return turkey.invincibleTimer > 0;
  };
  turkey.isStumbling = function isStumbling() {
    return turkey.stumbleTimer > 0;
  };

  turkey.jump = function jump() {
    if (!turkey.onGround || turkey.sliding) return false;
    turkey.vy = C.jumpVelocity;
    turkey.onGround = false;
    return true;
  };
  turkey.startSlide = function startSlide() {
    if (!turkey.onGround) return;
    turkey.sliding = true;
    turkey.slideTimer = C.slideTime;
  };
  turkey.dash = function dash() {
    if (turkey.dashCooldown > 0 || turkey.dashTimer > 0) return false;
    turkey.dashTimer = C.dashTime;
    turkey.dashCooldown = C.dashCooldown;
    return true;
  };
  // A hit: lose the moment, not the run — stumble, flash invincible.
  turkey.stumble = function stumble() {
    turkey.stumbleTimer = C.stumbleTime;
    turkey.invincibleTimer = C.invincibleTime;
    turkey.sliding = false;
  };

  turkey.update = function update(dt, speed) {
    if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;
    if (turkey.dashTimer > 0) turkey.dashTimer -= dt;
    if (turkey.stumbleTimer > 0) turkey.stumbleTimer -= dt;
    if (turkey.invincibleTimer > 0) turkey.invincibleTimer -= dt;
    if (turkey.slideTimer > 0) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0) turkey.sliding = false;
    }
    if (!turkey.onGround) {
      turkey.vy += C.gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= C.groundY - C.turkeyH) {
        turkey.y = C.groundY - C.turkeyH;
        turkey.vy = 0;
        turkey.onGround = true;
      }
    }
    turkey.runPhase += dt * (speed / 28);
  };

  return turkey;
}
