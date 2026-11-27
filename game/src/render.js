// Gobble Dash — every pixel the player sees, drawn with the canvas 2D API:
// the autumn farm in three stages, the turkey, the farmer, the hazards,
// the pickups, the HUD, and the title and end screens. No images, no fonts
// from the network: the only typeface is the system sans-serif stack.
import { CONFIG as C } from './config.js';
import { OBSTACLES } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------------------
// The turkey: a plump brown bird with a fanned tail, a red wattle and
// running legs. `phase` drives the leg cycle; `sliding` flattens the pose.
// ---------------------------------------------------------------------------
export function drawTurkey(ctx, x, groundY, phase, sliding, invincible, time) {
  ctx.save();
  if (invincible && Math.floor(time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  const legSwing = Math.sin(phase) * 10;
  const legSwing2 = Math.sin(phase + Math.PI) * 10;
  if (sliding) {
    // Low and long: body flat, tail streaming behind, feet tucked.
    ctx.fillStyle = '#8a5a2b';
    ellipse(ctx, x + 10, groundY - 16, 46, 15);
    ctx.fillStyle = '#a0662f';
    ellipse(ctx, x + 44, groundY - 18, 16, 13); // head forward
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.moveTo(x + 56, groundY - 20);
    ctx.lineTo(x + 70, groundY - 15);
    ctx.lineTo(x + 56, groundY - 11);
    ctx.closePath();
    ctx.fill(); // beak
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, x + 52, groundY - 10, 4, 7); // wattle
    ctx.fillStyle = '#fff';
    circle(ctx, x + 48, groundY - 23, 3);
    ctx.fillStyle = '#222';
    circle(ctx, x + 49, groundY - 23, 1.5);
    // Tail feathers streaming back.
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = ['#b5541e', '#d97b2b', '#8a3d1e', '#e09a3e'][i];
      ctx.save();
      ctx.translate(x - 28 - i * 6, groundY - 14 - i * 2);
      ctx.rotate(-0.5 - i * 0.12);
      ellipse(ctx, 0, 0, 20, 5);
      ctx.restore();
    }
  } else {
    // Fanned tail: five feathers behind the body.
    const tailColors = ['#b5541e', '#d97b2e', '#8a3d1e', '#e09a3e', '#c65a24'];
    for (let i = 0; i < 5; i++) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.translate(x - 6, groundY - 46);
      ctx.rotate(angle);
      ctx.fillStyle = tailColors[i];
      ellipse(ctx, -26, 0, 26, 9);
      ctx.fillStyle = '#f4d35e';
      ellipse(ctx, -46, 0, 7, 5); // feather eye
      ctx.restore();
    }
    // Legs, mid-stride.
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 6, groundY - 22);
    ctx.lineTo(x + 6 + legSwing, groundY - 2);
    ctx.moveTo(x + 22, groundY - 22);
    ctx.lineTo(x + 22 + legSwing2, groundY - 2);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#7a4a22';
    ellipse(ctx, x + 14, groundY - 38, 34, 26);
    ctx.fillStyle = '#8a5a2b';
    ellipse(ctx, x + 14, groundY - 40, 30, 22);
    // Wing.
    ctx.fillStyle = '#5e3a1a';
    ctx.save();
    ctx.translate(x + 8, groundY - 40);
    ctx.rotate(-0.3 + Math.sin(phase) * 0.12);
    ellipse(ctx, 0, 0, 18, 10);
    ctx.restore();
    // Head, beak, wattle, eye.
    ctx.fillStyle = '#a0662f';
    circle(ctx, x + 42, groundY - 66, 13);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.moveTo(x + 52, groundY - 68);
    ctx.lineTo(x + 66, groundY - 63);
    ctx.lineTo(x + 52, groundY - 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, x + 48, groundY - 56, 4, 8);
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, x + 40, groundY - 78, 5, 4); // snood
    ctx.fillStyle = '#fff';
    circle(ctx, x + 46, groundY - 70, 3.5);
    ctx.fillStyle = '#222';
    circle(ctx, x + 47, groundY - 70, 1.8);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// The farmer: straw hat, red shirt, blue overalls, pitchfork in hand,
// running hard with an angry moustache. `phase` drives his legs.
// ---------------------------------------------------------------------------
export function drawFarmer(ctx, x, groundY, phase, mood) {
  ctx.save();
  const legSwing = Math.sin(phase) * 12;
  const legSwing2 = Math.sin(phase + Math.PI) * 12;
  const lean = mood === 'givingUp' ? 0.25 : 0.18; // bent forward, chasing
  ctx.translate(x, groundY);
  ctx.rotate(mood === 'givingUp' ? 0.12 : 0);
  // Legs (overalls).
  ctx.strokeStyle = '#2e4a7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-6 + legSwing, -2);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 + legSwing2, -2);
  ctx.stroke();
  // Body: red shirt + overall bib.
  ctx.fillStyle = '#b03a2e';
  roundRect(ctx, -20, -104, 44, 56, 10);
  ctx.fill();
  ctx.fillStyle = '#2e4a7a';
  roundRect(ctx, -16, -84, 36, 36, 6);
  ctx.fill();
  // Arm pumping, pitchfork in hand.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(16, -92);
  ctx.lineTo(34 + Math.sin(phase) * 6, -64);
  ctx.stroke();
  // Pitchfork: wooden shaft, three steel tines.
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(34, -64);
  ctx.lineTo(58, -128);
  ctx.stroke();
  ctx.strokeStyle = '#c8c8d0';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(58 + i * 6, -128);
    ctx.lineTo(64 + i * 8, -152);
    ctx.stroke();
  }
  // Head, moustache, straw hat.
  ctx.fillStyle = '#e8b88a';
  circle(ctx, 4, -118, 15);
  ctx.fillStyle = '#5e3a1a';
  ellipse(ctx, 4, -110, 9, 3); // moustache
  ctx.fillStyle = '#fff';
  circle(ctx, 10, -122, 3);
  ctx.fillStyle = '#222';
  circle(ctx, 11, -122, 1.5);
  ctx.fillStyle = '#d9b64a';
  ellipse(ctx, 4, -130, 24, 6); // hat brim
  ctx.fillStyle = '#c9a13e';
  ctx.beginPath();
  ctx.moveTo(-10, -130);
  ctx.lineTo(-8, -146);
  ctx.lineTo(16, -146);
  ctx.lineTo(18, -130);
  ctx.closePath();
  ctx.fill(); // hat crown
  if (mood === 'searching') {
    // A "?" of confusion over his head.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('?', 26, -160);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Hazards and pickups.
// ---------------------------------------------------------------------------
export function drawObstacle(ctx, o) {
  const def = OBSTACLES[o.kind];
  ctx.save();
  if (o.kind === 'hay') {
    ctx.fillStyle = '#d9a441';
    roundRect(ctx, o.x, o.y, def.w, def.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#b57f22';
    ctx.lineWidth = 3;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + 6, o.y + (def.h / 4) * i);
      ctx.lineTo(o.x + def.w - 6, o.y + (def.h / 4) * i);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8b64c';
    ellipse(ctx, o.x + def.w / 2, o.y + 8, 20, 6);
  } else if (o.kind === 'fence') {
    ctx.fillStyle = '#7a4a22';
    roundRect(ctx, o.x, o.y, 8, def.h, 3);
    ctx.fill();
    roundRect(ctx, o.x + def.w - 8, o.y, 8, def.h, 3);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, o.x - 4, o.y + 14, def.w + 8, 10, 4);
    ctx.fill();
    roundRect(ctx, o.x - 4, o.y + 44, def.w + 8, 10, 4);
    ctx.fill();
  } else if (o.kind === 'branch') {
    ctx.fillStyle = '#5e3a1a';
    roundRect(ctx, o.x - 6, o.y, def.w + 12, 16, 7);
    ctx.fill();
    ctx.fillStyle = '#7a9a3a';
    for (let i = 0; i < 5; i++) {
      ellipse(ctx, o.x + 12 + i * 22, o.y + 6, 16, 8);
    }
    ctx.fillStyle = '#c0392b';
    circle(ctx, o.x + 30, o.y + 14, 5);
    circle(ctx, o.x + 84, o.y + 12, 5);
  } else if (o.kind === 'oven') {
    // A squat black oven, door glowing, flames licking the top.
    ctx.fillStyle = '#2b2b30';
    roundRect(ctx, o.x, o.y, def.w, def.h, 8);
    ctx.fill();
    ctx.fillStyle = '#3d3d44';
    roundRect(ctx, o.x + 8, o.y + 8, def.w - 16, 22, 4);
    ctx.fill();
    ctx.fillStyle = '#ff7e3d';
    roundRect(ctx, o.x + 16, o.y + 38, def.w - 32, 40, 4);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    roundRect(ctx, o.x + 22, o.y + 44, def.w - 44, 28, 3);
    ctx.fill();
    ctx.fillStyle = '#c8c8d0';
    roundRect(ctx, o.x + def.w / 2 - 4, o.y + 38, 8, 40, 3);
    ctx.fill();
    // Flames.
    const flick = Math.sin(Date.now() / 90 + o.x) * 4;
    ctx.fillStyle = '#ff5a1e';
    ctx.beginPath();
    ctx.moveTo(o.x + 18, o.y);
    ctx.quadraticCurveTo(o.x + 30, o.y - 26 - flick, o.x + 42, o.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(o.x + 58, o.y);
    ctx.quadraticCurveTo(o.x + 72, o.y - 20 - flick, o.x + 86, o.y);
    ctx.closePath();
    ctx.fill();
    // Warning sign.
    ctx.fillStyle = '#f4d35e';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('HOT!', o.x + def.w / 2 - 20, o.y - 34);
  } else if (o.kind === 'knife') {
    // A carving knife: steel blade, black handle, glinting.
    const glint = o.dropping && o.dropTimer > 0;
    ctx.strokeStyle = '#7a4a22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(o.x + 17, o.y - 26);
    ctx.lineTo(o.x + 17, -20);
    ctx.stroke();
    ctx.fillStyle = '#c8c8d0';
    ctx.beginPath();
    ctx.moveTo(o.x + 4, o.y);
    ctx.lineTo(o.x + 30, o.y);
    ctx.lineTo(o.x + 24, o.y + def.h - 30);
    ctx.lineTo(o.x + 17, o.y + def.h);
    ctx.lineTo(o.x + 10, o.y + def.h - 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#222';
    roundRect(ctx, o.x + 8, o.y - 34, 18, 34, 4);
    ctx.fill();
    if (glint) {
      // Warning flash while it is about to drop.
      ctx.fillStyle = Math.floor(Date.now() / 120) % 2 ? '#ff3b30' : '#fff';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText('!', o.x + 8, o.y - 44);
    }
  }
  ctx.restore();
}

export function drawPickup(ctx, p, time) {
  const bob = Math.sin(time * 4 + p.x * 0.05) * 4;
  ctx.save();
  if (p.kind === 'corn') {
    ctx.translate(p.x, p.y + bob);
    ctx.fillStyle = '#f4d35e';
    ellipse(ctx, 0, 0, 9, 15);
    ctx.fillStyle = '#e8b64c';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 5, -12);
      ctx.lineTo(i * 5, 12);
      ctx.stroke();
    }
    ctx.strokeStyle = '#7a9a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(-8, 20);
    ctx.moveTo(0, 12);
    ctx.lineTo(8, 20);
    ctx.stroke();
  } else if (p.kind === 'pie') {
    ctx.translate(p.x, p.y + bob);
    ctx.fillStyle = '#c65a24';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-16, 12);
    ctx.lineTo(16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-13, 9);
    ctx.lineTo(13, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    circle(ctx, 0, 2, 4);
  } else if (p.kind === 'feather') {
    // Golden feather: glowing, worth a dash of luck.
    const glow = 0.5 + Math.sin(time * 6) * 0.3;
    ctx.translate(p.x, p.y + bob);
    ctx.globalAlpha = glow;
    ctx.fillStyle = '#ffd700';
    circle(ctx, 0, 0, 22);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4d35e';
    ctx.save();
    ctx.rotate(-0.6);
    ellipse(ctx, 0, 0, 7, 18);
    ctx.restore();
    ctx.fillStyle = '#fff';
    ellipse(ctx, 2, -8, 3, 8);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// The world behind the run: sky, sun, parallax hills and barns, the ground.
// `scrollX` drives the parallax; the stage sets the palette.
// ---------------------------------------------------------------------------
export function drawBackground(ctx, stage, scrollX, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, C.height);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, C.width, C.height);

  // Low autumn sun.
  ctx.fillStyle = '#fff3c4';
  circle(ctx, 1060, 110, 46);
  ctx.fillStyle = '#ffe98a';
  circle(ctx, 1060, 110, 34);

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 244, 214, 0.75)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 360 - scrollX * 0.08) % (C.width + 360) + C.width + 360) % (C.width + 360) - 180;
    ellipse(ctx, cx, 80 + i * 36, 70, 18);
    ellipse(ctx, cx + 44, 88 + i * 36, 52, 14);
  }

  // Far hills.
  ctx.fillStyle = stage.name === 'THE KITCHEN' ? '#5a2a1a' : '#a0662f';
  ctx.beginPath();
  ctx.moveTo(0, 480);
  for (let x = 0; x <= C.width; x += 40) {
    const hill = Math.sin((x + scrollX * 0.2) / 260) * 46;
    ctx.lineTo(x, 470 + hill);
  }
  ctx.lineTo(C.width, C.height);
  ctx.lineTo(0, C.height);
  ctx.closePath();
  ctx.fill();

  // Near trees / barn silhouettes / kitchen rooftops, by stage.
  ctx.fillStyle = stage.name === 'THE KITCHEN' ? '#3d1c12' : '#6e4522';
  for (let i = 0; i < 7; i++) {
    const bx = ((i * 260 - scrollX * 0.45) % (C.width + 260) + C.width + 260) % (C.width + 260) - 130;
    if (stage.name === 'THE KITCHEN') {
      // Rooftops with chimneys.
      ctx.fillRect(bx, 470, 120, 130);
      ctx.beginPath();
      ctx.moveTo(bx - 8, 470);
      ctx.lineTo(bx + 60, 420);
      ctx.lineTo(bx + 128, 470);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(bx + 88, 420, 14, 34);
    } else {
      // A barn: square body, gambrel roof, hayloft door.
      ctx.fillRect(bx, 470, 110, 130);
      ctx.beginPath();
      ctx.moveTo(bx - 8, 470);
      ctx.lineTo(bx + 55, 428);
      ctx.lineTo(bx + 118, 470);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = stage.name === 'THE BARN' ? '#8a3d2b' : '#a0662f';
      ctx.fillRect(bx + 42, 486, 26, 30);
      ctx.fillStyle = stage.name === 'THE KITCHEN' ? '#3d1c12' : '#6e4522';
    }
  }

  // Fence posts marching past in the foreground.
  ctx.fillStyle = '#5e3a1a';
  for (let x = -((scrollX * 1) % 120); x < C.width; x += 120) {
    ctx.fillRect(x, C.groundY - 58, 8, 58);
    ctx.fillRect(x + 40, C.groundY - 58, 8, 58);
  }
  ctx.fillRect(0, C.groundY - 46, C.width, 7);
  ctx.fillRect(0, C.groundY - 24, C.width, 7);

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, C.groundY, C.width, C.height - C.groundY);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, C.groundY, C.width, 10);
  // Scuffed dirt the turkey kicks up.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 12; i++) {
    const dx = ((i * 173 - scrollX * 1.6) % (C.width + 120) + C.width + 120) % (C.width + 120) - 60;
    ellipse(ctx, dx, C.groundY + 44 + (i % 4) * 16, 26, 5);
  }
}

// ---------------------------------------------------------------------------
// HUD: score, distance, lives, the farmer-gap bar, stage, dash cooldown.
// ---------------------------------------------------------------------------
export function drawHud(ctx, s) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(20, 10, 5, 0.55)';
  roundRect(ctx, 16, 14, 560, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`SCORE ${s.score}`, 34, 34);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText(`${Math.floor(s.distance)} m  ·  ${s.stageName}`, 34, 62);
  // Lives: hearts.
  for (let i = 0; i < 3; i++) {
    const hx = 620 + i * 44;
    ctx.fillStyle = i < s.lives ? '#ff4d4d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, 52);
    ctx.bezierCurveTo(hx - 16, 34, hx - 26, 50, hx, 62);
    ctx.bezierCurveTo(hx + 26, 50, hx + 16, 34, hx, 52);
    ctx.fill();
  }
  // Farmer gap: the bar that says how close dinner is.
  const barX = 780;
  const barW = 320;
  ctx.fillStyle = 'rgba(20, 10, 5, 0.55)';
  roundRect(ctx, barX - 10, 14, barW + 20, 64, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('FARMER', barX, 30);
  const gapFrac = Math.max(0, Math.min(1, (s.farmerGap - 92) / (260 - 92)));
  ctx.fillStyle = '#3d1410';
  roundRect(ctx, barX, 40, barW, 16, 8);
  ctx.fill();
  ctx.fillStyle = gapFrac > 0.5 ? '#7ac74f' : gapFrac > 0.25 ? '#ffb347' : '#ff3b30';
  roundRect(ctx, barX, 40, barW * gapFrac, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(gapFrac > 0.5 ? 'SAFE… FOR NOW' : gapFrac > 0.25 ? 'HE IS CLOSE!' : 'RUN!!', barX, 68);
  // Dash cooldown pip.
  ctx.fillStyle = 'rgba(20, 10, 5, 0.55)';
  roundRect(ctx, 1130, 14, 134, 64, 12);
  ctx.fill();
  ctx.fillStyle = s.dashReady ? '#ffd700' : 'rgba(255,255,255,0.4)';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(s.dashReady ? 'DASH READY' : 'DASH…', 1148, 34);
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.fillText('[Shift] dash', 1148, 58);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Screens: title, caught, escaped. Big type, one dominant idea each.
// ---------------------------------------------------------------------------
function screenShade(ctx, alpha) {
  ctx.fillStyle = `rgba(20, 8, 4, ${alpha})`;
  ctx.fillRect(0, 0, C.width, C.height);
}

export function drawTitle(ctx, time) {
  screenShade(ctx, 0.45);
  // The turkey, big, centre stage, bobbing.
  const bob = Math.sin(time * 2) * 8;
  ctx.save();
  ctx.translate(640, 430 + bob);
  ctx.scale(2.1, 2.1);
  drawTurkey(ctx, -40, 0, time * 6, false, false, time);
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 92px sans-serif';
  ctx.fillText('GOBBLE DASH', 640, 150);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Outrun the farmer. Dodge the oven and the carving knife.', 640, 200);
  ctx.fillStyle = '#ffd97a';
  ctx.font = '22px sans-serif';
  ctx.fillText('Thanksgiving is coming — and you are the dinner. Run 900 m to the forest gate!', 640, 240);
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN', 640, 560);
  }
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText('SPACE / ↑ jump  ·  ↓ slide  ·  SHIFT dash  ·  eat corn to push the farmer back  ·  M mute', 640, 610);
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('A Thanksgiving turkey escape — Gobble Dash v1', 640, 660);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, kind, s, time) {
  screenShade(ctx, 0.55);
  ctx.textAlign = 'center';
  if (kind === 'escaped') {
    ctx.fillStyle = '#7ac74f';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText('ESCAPED!', 640, 190);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('You reached the forest gate. The farmer gives up —', 640, 250);
    ctx.fillText('no turkey dinner this Thanksgiving!', 640, 292);
  } else {
    ctx.fillStyle = '#ff3b30';
    ctx.font = 'bold 88px sans-serif';
    ctx.fillText('CAUGHT!', 640, 190);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('The farmer got you. Thanksgiving dinner is served…', 640, 250);
    ctx.fillText('…unless you run again, faster.', 640, 292);
  }
  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(
    `SCORE ${s.score}   ·   ${Math.floor(s.distance)} m   ·   ${s.corn} corn`,
    640, 380,
  );
  if (s.best > s.score) {
    ctx.fillStyle = '#fff';
    ctx.font = '22px sans-serif';
    ctx.fillText(`Best this session: ${s.best}`, 640, 424);
  }
  const blink = Math.floor(time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', 640, 520);
  }
  ctx.textAlign = 'left';
}
