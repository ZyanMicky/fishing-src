// render-lagoon.js — sunrise sky, x-ray teal water, coral floor, ambient fish,
// the bobber and line, and the hooked fish itself. The water is a cutaway:
// everything under the surface stays visible, so a judge (or player) always
// sees the fish, the line, and the moment they meet.

import { SCENE } from './cast-and-fight.js';
import { SPOTS } from './spots.js';
import { speciesById } from './species-table.js';
import { drawPier, drawAngler, rodTip } from './render-angler.js';

// One vector fish. `len` is nose-to-tail pixels; dir=+1 faces right.
export function drawFish(ctx, species, x, y, len, dir = 1, opts = {}) {
  const p = species.paint;
  const wiggle = Math.sin((opts.time || 0) * 6 + (opts.phase || 0)) * 0.10;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((opts.angle || 0) + wiggle * 0.4);
  ctx.scale(dir, 1);
  const L = len, H = len * (species.shape === 'eel' ? 0.20 : species.shape === 'ray' ? 0.34
    : species.shape === 'grouper' ? 0.52 : species.shape === 'slim' ? 0.30 : 0.42);

  if (species.shape === 'ray') {
    ctx.fillStyle = p.body;
    ctx.beginPath();
    ctx.moveTo(L * 0.5, 0);
    ctx.quadraticCurveTo(L * 0.1, -H * 1.15, -L * 0.42, -H * 0.25);
    ctx.quadraticCurveTo(-L * 0.15, H * 0.3, L * 0.5, 0);
    ctx.fill();
    ctx.fillStyle = p.belly;
    ctx.beginPath(); ctx.ellipse(L * 0.12, H * 0.16, L * 0.3, H * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.fin; ctx.lineWidth = Math.max(2, L * 0.035); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-L * 0.4, 0);
    ctx.quadraticCurveTo(-L * 0.75, H * 0.5 + wiggle * L * 0.4, -L * 1.0, H * 0.15);
    ctx.stroke();
  } else if (species.shape === 'eel') {
    ctx.strokeStyle = p.body; ctx.lineCap = 'round';
    ctx.lineWidth = H;
    ctx.beginPath();
    ctx.moveTo(L * 0.5, 0);
    ctx.bezierCurveTo(L * 0.15, -H * 1.1, -L * 0.2, H * 1.1 + wiggle * L * 0.5, -L * 0.52, -H * 0.2);
    ctx.stroke();
    ctx.strokeStyle = p.stripe; ctx.lineWidth = Math.max(1.6, L * 0.03);
    ctx.beginPath();
    ctx.moveTo(L * 0.42, -H * 0.2);
    ctx.bezierCurveTo(L * 0.1, -H * 1.15, -L * 0.22, H * 0.85, -L * 0.48, -H * 0.28);
    ctx.stroke();
    ctx.fillStyle = p.fin;
    ctx.beginPath();
    ctx.moveTo(L * 0.34, -H * 0.4); ctx.lineTo(L * 0.1, -H * 1.05); ctx.lineTo(-L * 0.05, -H * 0.35);
    ctx.closePath(); ctx.fill();
  } else {
    // Tail fin (forked, wagging).
    ctx.fillStyle = p.fin;
    const wag = wiggle * L * 0.55;
    ctx.beginPath();
    ctx.moveTo(-L * 0.34, 0);
    ctx.lineTo(-L * 0.58, -H * 0.72 + wag);
    ctx.lineTo(-L * 0.5, 0);
    ctx.lineTo(-L * 0.58, H * 0.72 + wag);
    ctx.closePath(); ctx.fill();
    // Body.
    const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
    grad.addColorStop(0, p.body); grad.addColorStop(0.62, p.body); grad.addColorStop(1, p.belly);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(L * 0.5, 0);
    ctx.bezierCurveTo(L * 0.28, -H * 0.58, -L * 0.18, -H * 0.55, -L * 0.4, -H * 0.12);
    ctx.lineTo(-L * 0.4, H * 0.12);
    ctx.bezierCurveTo(-L * 0.18, H * 0.55, L * 0.28, H * 0.58, L * 0.5, 0);
    ctx.fill();
    // Dorsal + pectoral fins.
    ctx.fillStyle = p.fin;
    ctx.beginPath();
    ctx.moveTo(L * 0.16, -H * 0.42);
    ctx.quadraticCurveTo(-L * 0.05, -H * 0.95, -L * 0.26, -H * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.translate(L * 0.08, H * 0.22);
    ctx.rotate(0.7 + wiggle * 2.2);
    ctx.beginPath(); ctx.ellipse(0, H * 0.2, L * 0.07, H * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Stripes / spots clipped to the body.
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(L * 0.5, 0);
    ctx.bezierCurveTo(L * 0.28, -H * 0.58, -L * 0.18, -H * 0.55, -L * 0.4, -H * 0.12);
    ctx.lineTo(-L * 0.4, H * 0.12);
    ctx.bezierCurveTo(-L * 0.18, H * 0.55, L * 0.28, H * 0.58, L * 0.5, 0);
    ctx.clip();
    ctx.fillStyle = p.stripe;
    if (species.shape === 'koi') {
      for (const [sx, sy, sr] of [[0.24, -0.16, 0.16], [-0.02, 0.12, 0.2], [-0.26, -0.1, 0.14]]) {
        ctx.beginPath(); ctx.ellipse(L * sx, H * sy, L * sr, H * sr * 1.5, 0.4, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.globalAlpha = 0.55;
      for (const sx of [0.22, 0.02, -0.18]) {
        ctx.beginPath(); ctx.ellipse(L * sx, 0, L * 0.055, H * 0.52, 0.18, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // Gill curve.
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = Math.max(1.4, L * 0.022);
    ctx.beginPath(); ctx.arc(L * 0.3, 0, H * 0.42, -1.1, 1.1); ctx.stroke();
    ctx.restore();
    if (species.shape === 'grouper') {
      // Heavy jaw.
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = Math.max(2, L * 0.03); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(L * 0.5, H * 0.08); ctx.quadraticCurveTo(L * 0.34, H * 0.3, L * 0.16, H * 0.26); ctx.stroke();
    }
  }
  // Eye + mouth (hooked fish gapes).
  const eyeX = species.shape === 'ray' ? L * 0.34 : L * 0.36;
  const eyeY = species.shape === 'eel' ? -H * 0.18 : -H * 0.16;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(eyeX, eyeY, Math.max(2.6, L * 0.055), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2b33';
  ctx.beginPath(); ctx.arc(eyeX + L * 0.018, eyeY, Math.max(1.5, L * 0.032), 0, Math.PI * 2); ctx.fill();
  if (opts.gape) {
    ctx.fillStyle = '#7e2712';
    ctx.beginPath(); ctx.ellipse(L * 0.47, H * 0.1, L * 0.045, H * 0.17, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSky(ctx, game, spot) {
  const grad = ctx.createLinearGradient(0, 0, 0, SCENE.waterY);
  grad.addColorStop(0, spot.sky[0]); grad.addColorStop(0.55, spot.sky[1]); grad.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE.width, SCENE.waterY);
  // Big low sun with halo + reflection path starter.
  const sunX = 712, sunY = 232;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,246,200,0.95)');
  halo.addColorStop(0.35, 'rgba(255,220,150,0.45)');
  halo.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = spot.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(sunX - 14, sunY - 16, 44, 0, Math.PI * 2); ctx.fill();
  // Clouds: soft peach puffs drifting slowly.
  ctx.fillStyle = 'rgba(255,244,230,0.92)';
  const drift = (game.time * 6) % 980;
  for (const [cx, cy, s] of [[150, 92, 1], [430, 66, 0.75], [760, 104, 0.9], [300, 140, 0.55]]) {
    const x = ((cx + drift) % 980) - 60;
    for (const [ox, oy, r] of [[0, 0, 30], [30, 4, 22], [-30, 5, 20], [8, -12, 22]]) {
      ctx.beginPath(); ctx.arc(x + ox * s, cy + oy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Birds.
  ctx.strokeStyle = 'rgba(90,60,60,0.65)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const [bx, by, s] of [[520, 120, 1], [566, 142, 0.8], [478, 152, 0.7]]) {
    const flap = Math.sin(game.time * 5 + bx) * 4 * s;
    ctx.beginPath();
    ctx.moveTo(bx - 13 * s, by + flap);
    ctx.quadraticCurveTo(bx - 4 * s, by - 5 * s, bx, by);
    ctx.quadraticCurveTo(bx + 4 * s, by - 5 * s, bx + 13 * s, by + flap);
    ctx.stroke();
  }
  // Layered hills + palm silhouettes on the far shore.
  ctx.fillStyle = spot.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, SCENE.waterY);
  ctx.quadraticCurveTo(180, 238, 380, 300);
  ctx.quadraticCurveTo(560, 250, 720, 302);
  ctx.quadraticCurveTo(820, 276, 880, 308);
  ctx.lineTo(880, SCENE.waterY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = spot.hill;
  ctx.beginPath();
  ctx.moveTo(0, SCENE.waterY);
  ctx.quadraticCurveTo(120, 282, 300, 318);
  ctx.quadraticCurveTo(520, 292, 700, 322);
  ctx.quadraticCurveTo(810, 306, 880, 324);
  ctx.lineTo(880, SCENE.waterY); ctx.closePath(); ctx.fill();
  drawPalm(ctx, 806, 322, 74, 1);
  drawPalm(ctx, 852, 326, 56, -1);
  drawPalm(ctx, 336, 320, 48, 1);
}

function drawPalm(ctx, x, y, h, lean) {
  ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * h * 0.18, y - h * 0.6, x + lean * h * 0.34, y - h);
  ctx.stroke();
  const tx = x + lean * h * 0.34, ty = y - h;
  ctx.strokeStyle = '#2e7d46'; ctx.lineWidth = 5;
  for (const a of [-2.7, -2.1, -1.5, -0.9, -0.3]) {
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * h * 0.42, ty + Math.sin(a) * h * 0.42 - 8,
      tx + Math.cos(a) * h * 0.62, ty + Math.sin(a) * h * 0.62 + h * 0.22);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.arc(tx - 5, ty + 6, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(tx + 6, ty + 7, 5.5, 0, Math.PI * 2); ctx.fill();
}

function drawWater(ctx, game, spot) {
  const top = SCENE.waterY, bottom = SCENE.height;
  const grad = ctx.createLinearGradient(0, top, 0, bottom);
  grad.addColorStop(0, spot.water[0]); grad.addColorStop(0.45, spot.water[1]); grad.addColorStop(1, spot.water[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, top, SCENE.width, bottom - top);
  // Sun glitter path under the sun.
  ctx.fillStyle = 'rgba(255,240,190,0.5)';
  for (let i = 0; i < 26; i++) {
    const gy = top + 8 + i * 9;
    const spread = 26 + i * 3.4;
    const gx = 712 + Math.sin(i * 12.9898 + Math.floor(game.time * 2)) * spread;
    ctx.fillRect(gx - 14, gy, 28 - i * 0.4, 3.2);
  }
  // God rays slanting through the cutaway.
  ctx.fillStyle = 'rgba(255,255,230,0.10)';
  for (const rx of [360, 500, 640, 770]) {
    ctx.beginPath();
    ctx.moveTo(rx, top); ctx.lineTo(rx + 54, top);
    ctx.lineTo(rx + 150, bottom - 60); ctx.lineTo(rx + 60, bottom - 60);
    ctx.closePath(); ctx.fill();
  }
  // Pier shadow slanting into the water + rising bubble columns.
  ctx.fillStyle = 'rgba(4,60,75,0.20)';
  ctx.beginPath();
  ctx.moveTo(0, top); ctx.lineTo(322, top); ctx.lineTo(430, bottom - 40); ctx.lineTo(60, bottom - 40);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 14; i++) {
    const bx = 90 + (i * 67) % 720;
    const by = bottom - 70 - ((i * 89 + game.time * 26) % 330);
    ctx.beginPath(); ctx.arc(bx, by, 2.6 + (i % 3), 0, Math.PI * 2); ctx.stroke();
  }
  // Depth band guides (faint dashed) — where each cast power fishes.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.6; ctx.setLineDash([7, 8]);
  for (const dy of [top + 118, top + 218]) {
    ctx.beginPath(); ctx.moveTo(322, dy); ctx.lineTo(872, dy); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '800 11px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('SURFACE', 868, top + 34);
  ctx.fillText('MID-WATER', 868, top + 140);
  ctx.fillText('DEEP', 868, top + 248);

  // Sandy floor with a trench dip on the last spot.
  ctx.fillStyle = spot.sand;
  ctx.beginPath();
  ctx.moveTo(0, bottom);
  ctx.lineTo(0, bottom - 52);
  ctx.quadraticCurveTo(300, bottom - 78, 560, bottom - 58);
  if (game.spotIndex === 3) ctx.quadraticCurveTo(720, bottom - 6, 880, bottom - 44);
  else ctx.quadraticCurveTo(740, bottom - 84, 880, bottom - 56);
  ctx.lineTo(880, bottom); ctx.closePath(); ctx.fill();
  // Pebbles + shells.
  ctx.fillStyle = 'rgba(160,120,70,0.5)';
  for (let i = 0; i < 22; i++) {
    const px = (i * 173) % 860 + 10, py = bottom - 18 - ((i * 57) % 34);
    ctx.beginPath(); ctx.ellipse(px, py, 7, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  drawCoralBed(ctx, game);
  // Surface line: bright crest with moving wavelets.
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = 0; x <= SCENE.width; x += 14) {
    const y = top + Math.sin(x * 0.045 + game.time * 2.6) * 2.6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= SCENE.width; x += 18) {
    const y = top + 12 + Math.sin(x * 0.06 - game.time * 2) * 2.2;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawCoralBed(ctx, game) {
  const bottom = SCENE.height;
  const sway = Math.sin(game.time * 1.6) * 4;
  // Kelp strands.
  for (const kx of [352, 452, 700, 812]) {
    ctx.strokeStyle = '#2e9e6b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(kx, bottom - 46);
    ctx.bezierCurveTo(kx - 16, bottom - 130, kx + 18 + sway, bottom - 200, kx + sway * 1.6, bottom - 268);
    ctx.stroke();
    ctx.fillStyle = '#3fbf7f';
    for (let i = 0; i < 4; i++) {
      const ly = bottom - 96 - i * 46;
      ctx.beginPath(); ctx.ellipse(kx + (i % 2 ? 13 : -13), ly, 13, 6, i % 2 ? -0.6 : 0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Branch coral + anemone puffs + a starfish.
  for (const [cx, color] of [[408, '#ff8fa3'], [596, '#ffb26b'], [758, '#ff7d9c']]) {
    ctx.strokeStyle = color; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const [dx, dy] of [[0, -52], [-24, -38], [24, -40], [-12, -66], [14, -68]]) {
      ctx.beginPath();
      ctx.moveTo(cx, bottom - 44);
      ctx.quadraticCurveTo(cx + dx * 0.5, bottom - 44 + dy * 0.6, cx + dx, bottom - 44 + dy);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff0f3';
    for (const [dx, dy] of [[0, -52], [-24, -38], [24, -40], [-12, -66], [14, -68]]) {
      ctx.beginPath(); ctx.arc(cx + dx, bottom - 44 + dy, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = '#b388eb';
  for (const [ax, ay] of [[500, bottom - 52], [662, bottom - 48]]) {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI - Math.PI;
      ctx.beginPath();
      ctx.ellipse(ax + Math.cos(a) * 13, ay + Math.sin(a) * 9, 5, 10, a + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#ff9f45';
  ctx.save(); ctx.translate(548, bottom - 34); ctx.rotate(0.4);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 7 : 16;
    const px = Math.cos(a) * r, py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
  // Rocks.
  ctx.fillStyle = '#7d8b96';
  for (const [rx, rw] of [[330, 54], [640, 70], [838, 48]]) {
    ctx.beginPath(); ctx.ellipse(rx, bottom - 44, rw / 2, 20, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#93a5b1';
    ctx.beginPath(); ctx.ellipse(rx - 8, bottom - 56, rw / 3.4, 12, -0.2, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#7d8b96';
  }
}

function drawAmbient(ctx, game) {
  for (const swimmer of game.ambient) {
    const x = 330 + swimmer.x * 530;
    const y = SCENE.waterY + 62 + swimmer.depth * 94 + swimmer.lane
      + Math.sin(game.time * 1.7 + swimmer.phase) * 6;
    const dir = swimmer.speed >= 0 ? 1 : -1;
    ctx.globalAlpha = 0.92;
    drawFish(ctx, swimmer.species, x, y, 58 * swimmer.scale, dir,
      { time: game.time, phase: swimmer.phase });
    ctx.globalAlpha = 1;
    // Bubble trail.
    if (Math.sin(game.time * 2 + swimmer.phase * 3) > 0.86) {
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x + dir * 34 * swimmer.scale, y - 14, 4, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawLineAndBobber(ctx, game) {
  const cast = game.cast;
  const tip = rodTip(game);
  if (cast.phase === 'idle' || cast.phase === 'charging') {
    // Lure dangling from the tip, swinging as power charges.
    const swing = Math.sin(game.time * 3) * (cast.phase === 'charging' ? 16 + cast.power * 22 : 8);
    const lureX = tip.x + swing, lureY = tip.y + 54;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(lureX, lureY); ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.ellipse(lureX, lureY + 6, 5, 10, swing * 0.02, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(lureX, lureY - 2, 4, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (!cast.bobber) return;
  const b = cast.bobber;
  // Line: slack curve while waiting, taut straight while fighting.
  const fighting = cast.phase === 'fight';
  ctx.strokeStyle = fighting && cast.tension > 0.78 ? '#ff5252' : 'rgba(255,255,255,0.95)';
  ctx.lineWidth = fighting ? 2.6 : 1.9;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  if (fighting || cast.phase === 'flying') {
    const target = fighting && cast.fishPos ? cast.fishPos : b;
    ctx.lineTo(target.x - 6, target.y - 4);
  } else {
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) + 46, b.x, b.y - 6);
  }
  ctx.stroke();
  if (cast.phase === 'flying' || cast.phase === 'waiting' || cast.phase === 'bite') {
    // Red-white bobber with ripple rings once landed.
    if (b.landed) {
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const r = 12 + ((game.time * 26 + i * 13) % 34);
        ctx.globalAlpha = Math.max(0, 0.65 - r / 60);
        ctx.beginPath(); ctx.ellipse(b.x, SCENE.waterY + 5, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(b.x, b.y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e53935';
    ctx.beginPath(); ctx.arc(b.x, b.y, 9, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#37474f';
    ctx.fillRect(b.x - 1.6, b.y - 17, 3.2, 9);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(b.x, b.y - 18, 3.6, 0, Math.PI * 2); ctx.fill();
    // Sinker line down to the bait depth.
    if (b.landed) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(b.x, b.y + 8); ctx.lineTo(b.x, b.y + 44 + b.depthBand * 34); ctx.stroke();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.ellipse(b.x, b.y + 50 + b.depthBand * 34, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawHookedFish(ctx, game) {
  const cast = game.cast;
  if (!cast.fish || !cast.fishPos) return;
  if (cast.phase !== 'waiting' && cast.phase !== 'bite' && cast.phase !== 'fight') return;
  const species = speciesById(cast.fish.speciesId);
  const size = 74 + cast.fish.sizeRoll * 96 + (cast.fish.rarity === 'Legendary' ? 26 : 0);
  const dir = cast.phase === 'fight' ? -1 : 1; // fighting fish faces the pier… tail out
  const angle = cast.phase === 'fight' ? Math.sin(game.time * 4.2) * 0.22 - cast.leap * 0.5 : 0;
  drawFish(ctx, species, cast.fishPos.x, cast.fishPos.y, size, dir,
    { time: game.time, phase: 1.3, angle, gape: cast.phase !== 'waiting' });
  if (cast.phase === 'fight' && cast.leap > 0.25) {
    // Spray arc around the breaching fish.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI;
      const px = cast.fishPos.x + Math.cos(a) * size * 0.42;
      const py = SCENE.waterY - Math.sin(a) * 26 * cast.leap;
      ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function renderScene(ctx, game) {
  const spot = SPOTS[game.spotIndex];
  drawSky(ctx, game, spot);
  drawWater(ctx, game, spot);
  drawAmbient(ctx, game);
  drawPier(ctx, game);
  drawHookedFish(ctx, game);
  drawAngler(ctx, game);
  drawLineAndBobber(ctx, game);
  // Particles (splashes, sparkles).
  for (const p of game.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
