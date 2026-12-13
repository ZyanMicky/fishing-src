// render-angler.js — the wooden pier and its big, expressive angler.
// The rod bends with line tension, the body leans into the fight, and the face
// tells the story: calm while waiting, wide-eyed on the bite, straining in a
// surge, grinning on the catch card. All vector shapes, no sprites.

import { SCENE } from './cast-and-fight.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawPier(ctx, game) {
  const deckY = SCENE.pierDeckY;
  // Support posts disappearing into the x-ray water.
  ctx.fillStyle = '#8a5a33';
  for (const px of [36, 128, 220, 282]) {
    ctx.fillRect(px, deckY, 16, 250);
    ctx.fillStyle = 'rgba(70,40,18,0.35)';
    ctx.fillRect(px + 10, deckY, 6, 250);
    ctx.fillStyle = '#8a5a33';
  }
  // Cross braces.
  ctx.strokeStyle = 'rgba(90,55,25,0.55)';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(44, deckY + 130); ctx.lineTo(228, deckY + 235);
  ctx.moveTo(228, deckY + 130); ctx.lineTo(44, deckY + 235);
  ctx.stroke();
  // Deck planks with warm grain lines.
  for (let i = 0; i < 8; i++) {
    const x = i * 40;
    ctx.fillStyle = i % 2 ? '#b57a45' : '#c08652';
    ctx.fillRect(x, deckY - 14, 40, 16);
    ctx.strokeStyle = 'rgba(90,55,25,0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 0.5, deckY - 13.5, 39, 15);
    ctx.beginPath();
    ctx.moveTo(x + 6, deckY - 7); ctx.lineTo(x + 34, deckY - 7);
    ctx.strokeStyle = 'rgba(120,72,32,0.45)';
    ctx.stroke();
  }
  ctx.fillStyle = '#7c4f2a';
  ctx.fillRect(0, deckY + 2, SCENE.pierEndX + 22, 10);

  // Tackle crate, bucket of bait, coiled rope, lantern on a post.
  ctx.fillStyle = '#2e7d6b';
  roundedRect(ctx, 28, deckY - 52, 62, 38, 5); ctx.fill();
  ctx.fillStyle = '#256857';
  ctx.fillRect(28, deckY - 52, 62, 10);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(52, deckY - 44, 14, 8);
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(104, deckY - 34); ctx.lineTo(140, deckY - 34);
  ctx.lineTo(134, deckY - 14); ctx.lineTo(110, deckY - 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath(); ctx.ellipse(122, deckY - 34, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d9b380'; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(262, deckY - 18 - i * 5, 26 - i * 5, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Sign post naming the spot.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(16, deckY - 150, 9, 140);
  ctx.fillStyle = '#fff7e6';
  roundedRect(ctx, 4, deckY - 186, 128, 40, 7); ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#7c4f2a';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const spotName = ['SUNRISE PIER', 'CORAL LAGOON', 'REEF DROP', 'DEEP TRENCH'][game.spotIndex];
  ctx.fillText(spotName, 68, deckY - 168);
  ctx.font = '700 10.5px system-ui, sans-serif';
  ctx.fillStyle = '#a8763e';
  ctx.fillText('est. first light', 68, deckY - 154);
}

// Rod tip position bends toward the fish as tension climbs; exported so the
// line renderer and the cast launcher agree with what the eye sees.
export function rodTip(game) {
  const cast = game.cast;
  let bend = 0;
  if (cast.phase === 'fight') bend = 34 + cast.tension * 92;
  else if (cast.phase === 'charging') bend = -18 - cast.power * 34;
  else if (cast.phase === 'flying') bend = 30;
  else if (cast.phase === 'waiting' || cast.phase === 'bite') bend = 14;
  return { x: SCENE.rodTipX + bend * 0.55, y: SCENE.rodTipY + bend * 0.62, bend };
}

export function drawAngler(ctx, game) {
  const cast = game.cast;
  const t = game.time;
  const deckY = SCENE.pierDeckY - 14;
  const fighting = cast.phase === 'fight';
  const lean = fighting ? -0.16 - cast.tension * 0.15
    : cast.phase === 'charging' ? 0.08 + cast.power * 0.10 : Math.sin(t * 1.4) * 0.015;
  const bob = fighting ? Math.sin(t * 9) * cast.tension * 2.2 : Math.sin(t * 2.1) * 1.6;
  const hipX = SCENE.anglerX, hipY = deckY - 74 + bob;

  ctx.save();
  // Legs + boots (planted wide and braced when fighting a big one).
  const brace = fighting ? 16 + cast.tension * 12 : 0;
  ctx.strokeStyle = '#31556e'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hipX - 6, hipY); ctx.lineTo(hipX - 26 - brace, deckY - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + 8, hipY); ctx.lineTo(hipX + 34 + brace * 0.5, deckY - 6); ctx.stroke();
  ctx.fillStyle = '#5b3a1e';
  roundedRect(ctx, hipX - 46 - brace, deckY - 12, 34, 12, 5); ctx.fill();
  roundedRect(ctx, hipX + 20 + brace * 0.5, deckY - 12, 36, 12, 5); ctx.fill();

  ctx.translate(hipX, hipY);
  ctx.rotate(lean);
  // Torso: coral fishing vest over a cream shirt.
  ctx.fillStyle = '#fff1d6';
  roundedRect(ctx, -30, -86, 62, 92, 20); ctx.fill();
  ctx.fillStyle = '#ff7d5c';
  roundedRect(ctx, -30, -86, 26, 92, 14); ctx.fill();
  roundedRect(ctx, 8, -86, 24, 92, 14); ctx.fill();
  ctx.fillStyle = '#e85d3d';
  ctx.fillRect(-26, -34, 20, 16); ctx.fillRect(12, -34, 16, 16);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(-16, -26, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(20, -26, 3.4, 0, Math.PI * 2); ctx.fill();

  // Head: big, sun-tanned, expressive.
  const headY = -118;
  ctx.fillStyle = '#f2b183';
  ctx.beginPath(); ctx.arc(2, headY, 31, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-28, headY + 4, 8, 0, Math.PI * 2); ctx.fill(); // ear
  // Straw hat with a teal band.
  ctx.fillStyle = '#eec25e';
  ctx.beginPath(); ctx.arc(2, headY - 18, 28, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6d488';
  ctx.beginPath(); ctx.ellipse(2, headY - 18, 50, 12, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d9a83e'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#159a9e';
  ctx.fillRect(-26, headY - 26, 56, 9);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(24, headY - 22, 5, 0, Math.PI * 2); ctx.fill();

  const mood = cast.phase === 'bite' ? 'shock'
    : cast.phase === 'fight' ? (cast.tension > 0.72 ? 'strain' : 'focus')
    : cast.phase === 'caught' ? 'joy'
    : cast.phase === 'escaped' ? 'sad' : 'calm';
  // Eyes look toward the water (right).
  ctx.fillStyle = '#263238';
  if (mood === 'joy') {
    ctx.strokeStyle = '#263238'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(8, headY + 2, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(26, headY + 2, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  } else {
    const r = mood === 'shock' ? 5.2 : 4.2;
    ctx.beginPath(); ctx.arc(10, headY - 2, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(27, headY - 2, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(11.5, headY - 3.5, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(28.5, headY - 3.5, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  // Brows + mouth per mood.
  ctx.strokeStyle = '#7c4a21'; ctx.lineWidth = 3.6; ctx.lineCap = 'round';
  ctx.beginPath();
  if (mood === 'strain' || mood === 'focus') {
    ctx.moveTo(3, headY - 13); ctx.lineTo(16, headY - 9);
    ctx.moveTo(33, headY - 13); ctx.lineTo(21, headY - 9);
  } else if (mood === 'shock') {
    ctx.moveTo(3, headY - 15); ctx.lineTo(16, headY - 15);
    ctx.moveTo(21, headY - 15); ctx.lineTo(33, headY - 15);
  } else {
    ctx.moveTo(3, headY - 12); ctx.lineTo(16, headY - 13);
    ctx.moveTo(21, headY - 13); ctx.lineTo(33, headY - 12);
  }
  ctx.stroke();
  ctx.strokeStyle = '#8c4a2f'; ctx.lineWidth = 3.4;
  ctx.beginPath();
  if (mood === 'joy') ctx.arc(17, headY + 10, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (mood === 'shock') { ctx.fillStyle = '#8c4a2f'; ctx.ellipse(18, headY + 15, 6, 8, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (mood === 'strain') { /* gritted teeth drawn below */ }
  else if (mood === 'sad') ctx.arc(18, headY + 22, 9, 1.15 * Math.PI, 1.85 * Math.PI);
  else ctx.arc(16, headY + 9, 9, 0.2 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  if (mood === 'strain' || mood === 'focus') {
    // Gritted teeth + sweat drops flying: this fish is winning, briefly.
    ctx.fillStyle = '#ffffff';
    roundedRect(ctx, 7, headY + 11, 22, 9, 3); ctx.fill();
    ctx.strokeStyle = '#8c4a2f'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    for (const tx of [12.5, 18, 23.5]) { ctx.moveTo(tx, headY + 11); ctx.lineTo(tx, headY + 20); }
    ctx.moveTo(7, headY + 15.5); ctx.lineTo(29, headY + 15.5);
    ctx.stroke();
    ctx.fillStyle = '#7fd4e8';
    for (let i = 0; i < 3; i++) {
      const sx = -24 - i * 11, sy = headY - 22 + i * 12 + Math.sin(t * 11 + i * 2) * 3;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 8);
      ctx.quadraticCurveTo(sx + 6, sy + 3, sx, sy + 7);
      ctx.quadraticCurveTo(sx - 6, sy + 3, sx, sy - 8);
      ctx.fill();
    }
  }
  // Rosy cheek + nose.
  ctx.fillStyle = 'rgba(255,120,110,0.4)';
  ctx.beginPath(); ctx.ellipse(30, headY + 9, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d98e5f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(22, headY + 2); ctx.lineTo(26, headY + 8); ctx.stroke();
  ctx.restore();

  // Arms + rod drawn unrotated so the tip matches rodTip() exactly. In a
  // fight both hands haul back and up, elbows bent, shoulders into it.
  const tip = rodTip(game);
  const haul = fighting ? cast.tension * 20 : 0;
  const gripX = hipX + 44 - haul, gripY = hipY - 52 - haul * 0.7;
  const hand2X = hipX + 74 - haul * 1.15, hand2Y = hipY - 66 - haul * 0.9;
  ctx.strokeStyle = '#f2b183'; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hipX + 16, hipY - 66); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hipX + 10, hipY - 58); ctx.lineTo(hand2X, hand2Y); ctx.stroke();
  ctx.fillStyle = '#fff1d6';
  ctx.beginPath(); ctx.arc(hipX + 16, hipY - 66, 13, 0, Math.PI * 2); ctx.fill();

  // Rod: quadratic curve from butt through hands to the bent tip.
  const buttX = gripX - 26, buttY = gripY + 20;
  const ctrlX = (hand2X + tip.x) / 2, ctrlY = Math.min(hand2Y, tip.y) - 26 - tip.bend * 0.25;
  ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(buttX, buttY); ctx.lineTo(hand2X, hand2Y); ctx.stroke();
  ctx.strokeStyle = '#2e7d6b'; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(hand2X, hand2Y);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tip.x, tip.y);
  ctx.stroke();
  // Reel drum under the grip, spinning while reeling.
  ctx.fillStyle = '#37474f';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 14, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 14, 5, 0, Math.PI * 2); ctx.fill();
  const spin = cast.phase === 'fight' && cast.holding ? t * 14 : 0.7;
  ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(gripX + 4, gripY + 14);
  ctx.lineTo(gripX + 4 + Math.cos(spin) * 16, gripY + 14 + Math.sin(spin) * 16);
  ctx.stroke();
  // Guide rings along the rod.
  ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 2;
  for (const u of [0.35, 0.62, 0.86]) {
    const gx = (1 - u) * (1 - u) * hand2X + 2 * (1 - u) * u * ctrlX + u * u * tip.x;
    const gy = (1 - u) * (1 - u) * hand2Y + 2 * (1 - u) * u * ctrlY + u * u * tip.y;
    ctx.beginPath(); ctx.arc(gx, gy + 4, 4.2, 0, Math.PI * 2); ctx.stroke();
  }
}
