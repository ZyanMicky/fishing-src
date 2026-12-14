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
    ctx.strokeStyle = 'rgba(20,50,60,0.35)';
    ctx.lineWidth = Math.max(1.4, L * 0.018); ctx.stroke();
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
      ctx.globalAlpha = 0.6;
      for (const [sx, sy, sr] of [[0.24, -0.2, 0.09], [-0.02, 0.14, 0.11], [-0.27, -0.12, 0.08]]) {
        ctx.beginPath(); ctx.ellipse(L * sx, H * sy, L * sr, H * sr * 1.35, 0.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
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
  ctx.beginPath(); ctx.arc(eyeX, eyeY, Math.min(9.5, Math.max(2.6, L * 0.055)), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2b33';
  ctx.beginPath(); ctx.arc(eyeX + L * 0.018, eyeY, Math.min(5.2, Math.max(1.5, L * 0.032)), 0, Math.PI * 2); ctx.fill();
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
  // Bubble columns rising off the coral, the chest and the pier posts,
  // each bubble with a little highlight so the water feels aerated.
  for (let i = 0; i < 42; i++) {
    const bx = 70 + (i * 61) % 790 + Math.sin(game.time * 2 + i * 1.7) * 4;
    const by = bottom - 60 - ((i * 83 + game.time * (22 + (i % 4) * 7)) % 360);
    const br = 2 + (i % 4) * 1.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.arc(bx - br * 0.35, by - br * 0.35, Math.max(0.9, br * 0.3), 0, Math.PI * 2); ctx.fill();
  }
  // Plankton sparkles drifting in the light.
  ctx.fillStyle = 'rgba(255,255,220,0.55)';
  for (let i = 0; i < 36; i++) {
    const px = 330 + ((i * 137 + Math.sin(game.time * 0.6 + i) * 14) % 530);
    const py = top + 40 + ((i * 71) % 380);
    ctx.beginPath(); ctx.arc(px, py, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  // Depth band guides (faint dashed) — where each cast power fishes. The
  // labels themselves are drawn later, on top of the ambient fish, as pills.
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 1.6; ctx.setLineDash([7, 8]);
  for (const dy of [top + 118, top + 218]) {
    ctx.beginPath(); ctx.moveTo(322, dy); ctx.lineTo(748, dy); ctx.stroke();
  }
  ctx.setLineDash([]);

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
  for (const kx of [338, 392, 452, 556, 640, 700, 768, 830]) {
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
  for (const [cx, color] of [[368, '#ff8fa3'], [408, '#ffb26b'], [486, '#ff7d9c'], [596, '#ffb26b'], [676, '#c39bff'], [758, '#ff7d9c'], [838, '#ff8fa3']]) {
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
  for (const [ax, ay] of [[430, bottom - 50], [500, bottom - 52], [662, bottom - 48], [800, bottom - 52]]) {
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
  // Tube sponges + sea fans filling the gaps between coral heads.
  for (const [sx, sh, color] of [[448, 58, '#ffb703'], [524, 44, '#ff8fa3'], [724, 52, '#ffd166'], [862, 40, '#c39bff']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(sx - 11, bottom - 44);
    ctx.quadraticCurveTo(sx - 13, bottom - 44 - sh, sx - 8, bottom - 48 - sh);
    ctx.lineTo(sx + 8, bottom - 48 - sh);
    ctx.quadraticCurveTo(sx + 13, bottom - 44 - sh, sx + 11, bottom - 44);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(sx, bottom - 48 - sh, 8, 3.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,125,156,0.75)'; ctx.lineWidth = 2.2;
  for (const fx of [402, 618]) {
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.34 + Math.sin(game.time * 1.4 + fx) * 0.05;
      ctx.beginPath();
      ctx.moveTo(fx, bottom - 44);
      ctx.lineTo(fx + Math.cos(a) * 56, bottom - 44 + Math.sin(a) * 56);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(fx, bottom - 44, 56, Math.PI * 1.14, Math.PI * 1.86); ctx.stroke();
  }
  drawTreasureChest(ctx, game, 592, bottom - 46);
  drawCrab(ctx, game, 792, bottom - 38);
  // Caustic light dapples dancing on the sand.
  ctx.strokeStyle = 'rgba(255,255,230,0.5)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 12; i++) {
    const cx = 340 + i * 46 + Math.sin(game.time * 1.8 + i * 2.1) * 9;
    ctx.beginPath(); ctx.ellipse(cx, bottom - 26 - (i % 3) * 9, 17, 4.6, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

// A sunken treasure chest, lid ajar, coins and gems spilling onto the sand.
function drawTreasureChest(ctx, game, x, floorY) {
  const glow = ctx.createRadialGradient(x, floorY - 26, 6, x, floorY - 26, 86);
  glow.addColorStop(0, 'rgba(255,214,90,0.55)');
  glow.addColorStop(1, 'rgba(255,214,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 90, floorY - 116, 180, 130);
  // Spilled coins + gems in front.
  for (let i = 0; i < 14; i++) {
    const cx = x - 52 + (i * 37) % 108, cy = floorY + 6 - (i % 3) * 5;
    ctx.fillStyle = i % 4 === 3 ? '#7fe3dc' : '#ffc93c';
    ctx.beginPath(); ctx.ellipse(cx, cy, 7, 4.4, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = i % 4 === 3 ? '#159a9e' : '#d98a00'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  // Chest body with iron bands.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x - 46, floorY - 34, 92, 38);
  ctx.fillStyle = '#a8763e';
  ctx.fillRect(x - 46, floorY - 34, 92, 9);
  ctx.fillStyle = '#5b3a1e';
  for (const bx of [-38, -4, 30]) ctx.fillRect(x + bx, floorY - 34, 8, 38);
  // Coin mound heaped inside.
  ctx.fillStyle = '#ffd93c';
  ctx.beginPath(); ctx.ellipse(x, floorY - 36, 42, 13, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffc93c';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.arc(x - 32 + i * 9, floorY - 40 - (i % 3) * 5, 5.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ff7d9c';
  ctx.beginPath(); ctx.arc(x + 14, floorY - 47, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7fe3dc';
  ctx.beginPath(); ctx.arc(x - 16, floorY - 49, 4.6, 0, Math.PI * 2); ctx.fill();
  // Lid thrown open behind, gold lock plate on the front.
  ctx.save();
  ctx.translate(x - 46, floorY - 34);
  ctx.rotate(-0.92);
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.arc(46, 0, 46, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5b3a1e';
  for (const bx of [8, 42, 76]) ctx.fillRect(bx, -40, 8, 40);
  ctx.restore();
  ctx.fillStyle = '#ffd93c';
  ctx.fillRect(x - 9, floorY - 30, 18, 20);
  ctx.fillStyle = '#8a5a00';
  ctx.beginPath(); ctx.arc(x, floorY - 22, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 1.8, floorY - 22, 3.6, 8);
  // Sparkles off the gold.
  for (let i = 0; i < 4; i++) {
    const sx = x - 36 + i * 24, sy = floorY - 58 - (i % 2) * 14;
    drawSparkle(ctx, sx, sy, 5.5 + Math.sin(game.time * 5 + i * 1.8) * 2, '#ffe98a');
  }
}

// A cheerful crab sidling over the sand, claws up.
function drawCrab(ctx, game, x, y) {
  const sidle = Math.sin(game.time * 0.9) * 16;
  const wave = Math.sin(game.time * 6) * 0.25;
  ctx.save();
  ctx.translate(x + sidle, y);
  ctx.strokeStyle = '#d94f30'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * 16, 2 + i * 3);
      ctx.quadraticCurveTo(side * 30, -4 + i * 6, side * 36, 8 + i * 3);
      ctx.stroke();
    }
    // Claw arm + pincer.
    ctx.beginPath();
    ctx.moveTo(side * 14, -8);
    ctx.quadraticCurveTo(side * 30, -22, side * 34, -32 + wave * 8 * side);
    ctx.stroke();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(side * 36, -36 + wave * 8 * side, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath();
    ctx.moveTo(side * 36, -36 + wave * 8 * side);
    ctx.lineTo(side * 48, -44 + wave * 8 * side);
    ctx.lineTo(side * 46, -30 + wave * 8 * side);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#e4572e';
  ctx.beginPath(); ctx.ellipse(0, 0, 25, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff8a5c';
  ctx.beginPath(); ctx.ellipse(0, -5, 19, 10, 0, 0, Math.PI * 2); ctx.fill();
  // Eye stalks.
  ctx.strokeStyle = '#d94f30'; ctx.lineWidth = 3.6;
  for (const ex of [-8, 8]) {
    ctx.beginPath(); ctx.moveTo(ex, -13); ctx.lineTo(ex, -24); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex, -27, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c2b33';
    ctx.beginPath(); ctx.arc(ex + 1.6, -27, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#8c2f16'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(0, 2, 8, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ctx.restore();
}

// ---- underwater neighbours: turtle, ray, jellies, a bait school -------------
function drawTurtle(ctx, game) {
  const t = game.time;
  const x = 478 + Math.sin(t * 0.11 + 2.2) * 92;
  const y = 622 + Math.sin(t * 0.7) * 10;
  const dir = Math.cos(t * 0.11 + 2.2) >= 0 ? 1 : -1;
  const flap = Math.sin(t * 2.6) * 0.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.sin(t * 0.7 + 1) * 0.06);
  // Flippers.
  ctx.fillStyle = '#3f9e6e';
  for (const [fx, fy, a] of [[46, 16, 0.7 + flap], [-44, 18, -0.7 - flap], [40, -14, -0.5 - flap * 0.7]]) {
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(18, 0, 26, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Shell with scute pattern.
  const shell = ctx.createLinearGradient(0, -42, 0, 30);
  shell.addColorStop(0, '#4fae62'); shell.addColorStop(1, '#2e7d46');
  ctx.fillStyle = shell;
  ctx.beginPath(); ctx.ellipse(0, 0, 72, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e3b3';
  ctx.beginPath(); ctx.ellipse(0, 24, 60, 17, 0, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = 'rgba(20,70,40,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -4, 52, 30, 0, 0, Math.PI * 2); ctx.stroke();
  for (const sx of [-34, 0, 34]) {
    ctx.beginPath(); ctx.ellipse(sx, -8, 16, 19, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,240,180,0.5)';
  ctx.beginPath(); ctx.ellipse(-18, -22, 26, 10, -0.4, 0, Math.PI * 2); ctx.fill();
  // Head + smile.
  ctx.fillStyle = '#57b877';
  ctx.beginPath(); ctx.arc(82, -8, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(88, -14, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2b33';
  ctx.beginPath(); ctx.arc(90, -14, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1f5c33'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(90, -2, 8, 0.15 * Math.PI, 0.7 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(255,150,140,0.55)';
  ctx.beginPath(); ctx.ellipse(84, -3, 6, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawGlidingRay(ctx, game) {
  const t = game.time;
  const x = 706 + Math.sin(t * 0.09 + 3.2) * 54;
  const y = 548 + Math.sin(t * 0.55 + 2) * 13;
  const dir = Math.cos(t * 0.09 + 3.2) >= 0 ? 1 : -1;
  const wing = Math.sin(t * 2.2) * 16;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = 0.96;
  // Long whip tail.
  ctx.strokeStyle = '#6d597a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-72, 4);
  ctx.quadraticCurveTo(-118, 20 + wing, -152, 2 + wing * 1.6);
  ctx.stroke();
  // Wings as one sweeping diamond.
  const body = ctx.createLinearGradient(0, -34, 0, 34);
  body.addColorStop(0, '#8a739c'); body.addColorStop(1, '#5d4a6e');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(84, 0);
  ctx.quadraticCurveTo(28, -34 - wing, -44, -20 - wing * 0.6);
  ctx.quadraticCurveTo(-84, -8, -76, 4);
  ctx.quadraticCurveTo(-30, 26 + wing * 0.5, 30, 22 + wing * 0.4);
  ctx.quadraticCurveTo(64, 14, 84, 0);
  ctx.fill();
  ctx.fillStyle = '#e8dff2';
  ctx.beginPath(); ctx.ellipse(26, 8, 40, 12, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [sx, sy, sr] of [[-30, -12, 6], [4, -18, 7.5], [38, -10, 5.4], [-8, -2, 4.6], [56, -2, 4]]) {
    ctx.beginPath(); ctx.arc(sx, sy - wing * 0.3, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(62, -8, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2b33';
  ctx.beginPath(); ctx.arc(64.5, -8, 3.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawJellyfish(ctx, game, x, y, s, color, phase) {
  const pulse = 1 + Math.sin(game.time * 2.4 + phase) * 0.13;
  const bobY = y + Math.sin(game.time * 0.9 + phase) * 12;
  ctx.save();
  ctx.translate(x, bobY);
  ctx.scale(s * pulse, s / pulse);
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, 0, 30, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(-9, -15, 12, 7, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const tx = -22 + i * 11;
    ctx.beginPath();
    ctx.moveTo(tx, 2);
    ctx.bezierCurveTo(tx - 7, 22, tx + 7, 38, tx + Math.sin(game.time * 2.4 + phase + i) * 6, 56);
    ctx.stroke();
  }
  ctx.fillStyle = '#5b3a5e';
  ctx.beginPath(); ctx.arc(-8, -8, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -8, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCritters(ctx, game) {
  drawJellyfish(ctx, game, 414, 486, 0.92, '#ff9ec4', 0);
  drawJellyfish(ctx, game, 826, 452, 0.62, '#c39bff', 2.4);
  drawGlidingRay(ctx, game);
  drawTurtle(ctx, game);
  // A bait school sweeping through mid-water in one silver ribbon.
  ctx.fillStyle = 'rgba(210,245,250,0.9)';
  for (let i = 0; i < 16; i++) {
    const sx = 512 + i * 15 + Math.sin(game.time * 1.3 + i * 0.55) * 7;
    const sy = 508 + Math.sin(i * 0.72 + game.time * 2.1) * 17 + (i % 3) * 9;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.cos(i * 0.72 + game.time * 2.1) * 0.35);
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-17, -5); ctx.lineTo(-17, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Seahorse curled on the kelp, watching the show.
  ctx.save();
  ctx.translate(714, 618 + Math.sin(game.time * 1.6) * 6);
  ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.bezierCurveTo(16, -12, 14, 12, 0, 26);
  ctx.bezierCurveTo(-13, 38, 6, 48, 14, 38);
  ctx.stroke();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.ellipse(4, -34, 13, 10, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(12, -38, 15, 6);
  ctx.fillStyle = '#f09a1d';
  ctx.beginPath(); ctx.ellipse(-9, -6, 6, 13, 0.7 + Math.sin(game.time * 9) * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c2b33';
  ctx.beginPath(); ctx.arc(7, -37, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Depth labels as dark pills, drawn AFTER the ambient fish so no swimmer can
// ever cover them (v1's MID-WATER label vanished behind a kelp perch).
function drawDepthLabels(ctx) {
  const top = SCENE.waterY;
  ctx.font = '900 12.5px system-ui, sans-serif';
  for (const [label, dy] of [['SURFACE', top + 22], ['MID-WATER', top + 128], ['DEEP', top + 232]]) {
    const w = ctx.measureText(label).width + 22;
    const x = 872 - w;
    ctx.fillStyle = 'rgba(6,58,72,0.82)';
    ctx.beginPath();
    ctx.moveTo(x + 11, dy); ctx.lineTo(x + w - 11, dy);
    ctx.arc(x + w - 11, dy + 11, 11, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x + 11, dy + 22);
    ctx.arc(x + 11, dy + 11, 11, Math.PI / 2, Math.PI * 1.5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, dy + 15.5);
  }
  ctx.textAlign = 'left';
}

function drawAmbient(ctx, game) {
  for (const swimmer of game.ambient) {
    const x = 330 + swimmer.x * 530;
    const y = SCENE.waterY + 62 + swimmer.depth * 94 + swimmer.lane
      + Math.sin(game.time * 1.7 + swimmer.phase) * 6;
    const dir = swimmer.speed >= 0 ? 1 : -1;
    ctx.globalAlpha = 0.92;
    drawFish(ctx, swimmer.species, x, y, 58 * swimmer.scale * (game.frenzyLeft > 0 ? 1.22 : 1), dir,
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
  // Line: slack curve while waiting, taut straight while fighting. In a fight
  // it is drawn twice (dark under-stroke, bright core) with a tension shiver,
  // ending in a visible hook at the fish's mouth.
  const fighting = cast.phase === 'fight';
  const shiver = fighting ? Math.sin(game.time * 46) * cast.tension * 2.2 : 0;
  const mouth = fighting && cast.fishPos && cast.fish
    ? { x: cast.fishPos.x - hookedSize(cast.fish) * 0.46, y: cast.fishPos.y + hookedSize(cast.fish) * 0.04 }
    : null;
  const drawLine = (style, width, dy) => {
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y + dy);
    if (fighting && mouth) {
      ctx.quadraticCurveTo((tip.x + mouth.x) / 2, (tip.y + mouth.y) / 2 + shiver + dy, mouth.x, mouth.y + dy);
    } else if (cast.phase === 'flying') {
      ctx.lineTo(b.x - 6, b.y - 4 + dy);
    } else {
      ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) + 46, b.x, b.y - 6 + dy);
    }
    ctx.stroke();
  };
  if (fighting) drawLine('rgba(20,50,60,0.6)', 6.5, 1.8);
  drawLine(fighting && cast.tension > 0.78 ? '#ff5252' : 'rgba(255,255,255,0.98)', fighting ? 3.6 : 1.9, 0);
  if (fighting && mouth) {
    // Hook + lure flash at the mouth.
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(mouth.x + 3, mouth.y + 7, 7, Math.PI * 0.9, Math.PI * 2.15); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(mouth.x - 2, mouth.y - 3, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b3540a'; ctx.lineWidth = 1.8; ctx.stroke();
  }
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

// Hooked-fish screen size: trophies and legendaries read BIG on the line —
// the cover fight is a ~250px golden arowana, not a minnow.
export function hookedSize(fish) {
  return 92 + fish.sizeRoll * 104
    + (fish.rarity === 'Legendary' ? 72 : fish.rarity === 'Epic' ? 34 : 0);
}

function drawSparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function drawHookedFish(ctx, game) {
  const cast = game.cast;
  if (!cast.fish || !cast.fishPos) return;
  if (cast.phase !== 'waiting' && cast.phase !== 'bite' && cast.phase !== 'fight') return;
  const species = speciesById(cast.fish.speciesId);
  const size = hookedSize(cast.fish);
  const dir = cast.phase === 'fight' ? -1 : 1; // fighting fish faces the pier… tail out
  const angle = cast.phase === 'fight' ? Math.sin(game.time * 4.2) * 0.16 - cast.leap * 0.34 : 0;
  const { x: fx, y: fy } = cast.fishPos;

  if (cast.phase === 'fight' && cast.leap > 0.18) {
    // Breach drama: foam crown + twin splash arcs where the fish left the
    // water, droplets raining off its belly, gold sparkles for a legendary.
    const leap = cast.leap;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (let i = 0; i < 9; i++) {
      const ex = fx - size * 0.42 + (i / 8) * size * 0.84;
      const er = (15 - Math.abs(i - 4) * 2.1) * (0.7 + leap * 0.5);
      ctx.beginPath(); ctx.ellipse(ex, SCENE.waterY + 3, er * 1.7, er * 0.62, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
    for (const rr2 of [size * 0.34, size * 0.5]) {
      ctx.beginPath(); ctx.ellipse(fx, SCENE.waterY + 7, rr2, rr2 * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
    }
    for (let i = 0; i < 30; i++) {
      const a = (i / 29) * Math.PI;
      const px = fx + Math.cos(a) * size * (0.3 + (i % 5) * 0.055);
      const py = SCENE.waterY - Math.sin(a) * (34 + (i % 4) * 17) * leap;
      ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.92)' : 'rgba(170,235,240,0.92)';
      ctx.beginPath(); ctx.arc(px, py, 2.4 + (i % 4) * 1.1, 0, Math.PI * 2); ctx.fill();
    }
    // Water sheeting off the belly.
    ctx.strokeStyle = 'rgba(190,240,245,0.85)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const dx = fx - size * 0.3 + i * size * 0.12;
      ctx.beginPath();
      ctx.moveTo(dx, fy + size * 0.17);
      ctx.quadraticCurveTo(dx - 5, fy + size * 0.3, dx - 9, SCENE.waterY - 4);
      ctx.stroke();
    }
    if (cast.fish.rarity === 'Legendary' || cast.fish.rarity === 'Epic') {
      const halo = ctx.createRadialGradient(fx, fy, 8, fx, fy, size * 0.72);
      halo.addColorStop(0, 'rgba(255,214,90,0.5)');
      halo.addColorStop(1, 'rgba(255,214,90,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(fx - size * 0.75, fy - size * 0.75, size * 1.5, size * 1.5);
      for (let i = 0; i < 8; i++) {
        const a = i * 0.83 + game.time * 1.7;
        const sx = fx + Math.cos(a) * size * (0.42 + (i % 3) * 0.11);
        const sy = fy + Math.sin(a) * size * 0.3;
        drawSparkle(ctx, sx, sy, 7 + (i % 3) * 4 + Math.sin(game.time * 6 + i) * 2.4, '#ffd93c');
      }
    }
    // Motion swoosh behind the tail.
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(fx + size * 0.34, fy, size * (0.3 + i * 0.11), -0.85, 0.75);
      ctx.stroke();
    }
  }
  drawFish(ctx, species, fx, fy, size, dir,
    { time: game.time, phase: 1.3, angle, gape: cast.phase !== 'waiting' });
}

// v4 atmosphere: FEVER FRENZY floods the lagoon with pink-orange light and
// racing sparkles; Golden Hour alone gets a warm amber wash. Drawn over sky
// and water but under the fish, so the moment reads at thumbnail size.
function drawFeverGlow(ctx, game) {
  const frenzy = game.frenzyLeft > 0;
  const golden = !game.dayOver && game.dayTimeLeft > 0 && game.dayTimeLeft <= 45;
  if (!frenzy && !golden) return;
  const grad = ctx.createLinearGradient(0, 0, 0, SCENE.height);
  if (frenzy) {
    grad.addColorStop(0, 'rgba(255,60,130,0.20)');
    grad.addColorStop(0.42, 'rgba(255,140,40,0.14)');
    grad.addColorStop(1, 'rgba(255,60,130,0.10)');
  } else {
    grad.addColorStop(0, 'rgba(255,183,3,0.16)');
    grad.addColorStop(1, 'rgba(255,183,3,0.05)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE.width, SCENE.height);
  if (frenzy) {
    for (let i = 0; i < 26; i++) {
      const sx = (i * 173 + game.time * 130) % SCENE.width;
      const sy = 90 + ((i * 97) % 560) + Math.sin(game.time * 3 + i) * 8;
      drawSparkle(ctx, sx, sy, 4 + (i % 3) * 2.4, i % 2 ? '#ffd93c' : '#ff8fb8');
    }
    // Boiling surface: extra foam rings where the frenzy school churns.
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      const fx = 420 + i * 78 + Math.sin(game.time * 2.4 + i * 1.9) * 14;
      const r = 14 + ((game.time * 34 + i * 17) % 30);
      ctx.globalAlpha = Math.max(0, 0.85 - r / 52);
      ctx.beginPath(); ctx.ellipse(fx, SCENE.waterY + 5, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

export function renderScene(ctx, game) {
  const spot = SPOTS[game.spotIndex];
  drawSky(ctx, game, spot);
  drawWater(ctx, game, spot);
  drawFeverGlow(ctx, game);
  drawAmbient(ctx, game);
  drawCritters(ctx, game);
  drawDepthLabels(ctx);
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
