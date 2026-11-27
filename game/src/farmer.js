// Gobble Dash — the farmer: the chase AI. He runs behind the turkey and
// his gap is the game's second health bar. He is slower than a clean run,
// so a turkey that never stumbles pulls away; every stumble lets him surge
// closer, and corn pushes him back. He has three moods: CHASING (closing),
// SEARCHING (lost the trail after a feather — he slows, looks around) and
// GIVING UP (the escape sequence: the turkey reached the forest gate).
import { CONFIG as C } from './config.js';

export function makeFarmer() {
  const farmer = {
    // Distance in px behind the turkey's x (gap = turkey.x - farmer.x).
    gap: C.farmerStartGap,
    mood: 'chasing', // chasing | searching | givingUp
    searchTimer: 0,
    runPhase: 0,
    surgeTimer: 0, // seconds left of the post-stumble surge
  };

  farmer.reset = function reset() {
    farmer.gap = C.farmerStartGap;
    farmer.mood = 'chasing';
    farmer.searchTimer = 0;
    farmer.runPhase = 0;
    farmer.surgeTimer = 0;
  };
  farmer.x = function x() {
    return C.turkeyX - farmer.gap;
  };
  // The turkey is caught when the farmer is on top of it.
  farmer.hasCaught = function hasCaught() {
    return farmer.gap <= C.farmerCatchGap;
  };
  farmer.pushBack = function pushBack(px) {
    farmer.gap = Math.min(farmer.gap + px, 260);
  };
  // A stumble: the farmer smells dinner and surges forward.
  farmer.surge = function surge() {
    farmer.surgeTimer = 1.1;
  };
  // A golden feather blinds him with glitter: he stops, searches, loses ground.
  farmer.search = function search() {
    farmer.mood = 'searching';
    farmer.searchTimer = 2.2;
    farmer.pushBack(C.featherPushback);
  };
  farmer.giveUp = function giveUp() {
    farmer.mood = 'givingUp';
  };

  // dt seconds pass at the turkey's scroll speed. The farmer runs at 96%
  // of the scroll speed, so a clean run pulls away slowly; a stumble drops
  // the scroll to 75% while he surges, and the gap closes fast. The gap
  // never grows past the point where he is off screen.
  farmer.update = function update(dt, scrollSpeed) {
    farmer.runPhase += dt * 11;
    if (farmer.surgeTimer > 0) farmer.surgeTimer -= dt;
    if (farmer.mood === 'searching') {
      farmer.searchTimer -= dt;
      farmer.gap += 26 * dt; // he wanders the wrong way
      if (farmer.searchTimer <= 0) farmer.mood = 'chasing';
      farmer.gap = Math.min(farmer.gap, 260);
      return;
    }
    if (farmer.mood === 'givingUp') {
      farmer.gap += 140 * dt; // he stops at the gate, hands on knees
      return;
    }
    const hisSpeed = scrollSpeed * 0.96 + (farmer.surgeTimer > 0 ? C.farmerSurge : 0);
    farmer.gap -= (hisSpeed - scrollSpeed) * dt * 0.55;
    farmer.gap = Math.max(farmer.gap, C.farmerCatchGap - 40);
    farmer.gap = Math.min(farmer.gap, 260);
  };

  return farmer;
}
