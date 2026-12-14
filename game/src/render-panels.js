// render-panels.js — HUD, spot tabs, fight meters, catch card, and the white
// right-hand panel (catch log + tackle shop + species collection). Everything
// the checklist asks for is labelled in plain words: CAUGHT count, CATCH LOG,
// TACKLE SHOP, the day's worth in coins, TENSION and FISH STAMINA bars.

import { SCENE, depthBandName, inSweetSpot, SWEET_LO, SWEET_HI } from './cast-and-fight.js';
import { SPECIES, RARITIES } from './species-table.js';
import { SPOTS, TACKLE } from './spots.js';
import { collectionCount, unsoldValue, questProgress, DAY_SECONDS, goldenHour, frenzyActive, catchMultiplier } from './game-state.js';
import { drawFish } from './render-lagoon.js';

const INK = '#173a45';
const TEAL = '#0b6e7d';
const CORAL = '#e85d3d';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function pill(ctx, x, y, text, bg, fg = '#ffffff', size = 14) {
  ctx.font = `800 ${size}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = bg;
  rr(ctx, x, y, w, size + 14, (size + 14) / 2); ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + size + 4);
  ctx.textAlign = 'left';
  return w;
}

function coinIcon(ctx, x, y, r = 9) {
  const prevAlign = ctx.textAlign;
  const prevFont = ctx.font;
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d98a00'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#a86a00';
  ctx.font = `900 ${r + 3}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('c', x, y + r * 0.55);
  ctx.textAlign = prevAlign;
  ctx.font = prevFont;
}

function bar(ctx, x, y, w, h, frac, fill, label, labelColor = '#ffffff', zone = null) {
  ctx.fillStyle = 'rgba(10,45,55,0.72)';
  rr(ctx, x - 4, y - 4, w + 8, h + 26, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  if (zone) { // sweet-spot band painted under the fill, labelled in the label
    ctx.fillStyle = 'rgba(63,220,140,0.85)';
    ctx.fillRect(x + w * zone[0], y + 1, w * (zone[1] - zone[0]), h - 2);
  }
  ctx.fillStyle = fill;
  if (frac > 0.01) { rr(ctx, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2); ctx.fill(); }
  ctx.fillStyle = labelColor;
  ctx.font = '800 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 2, y + h + 17);
}

// ---- top HUD over the scene ---------------------------------------------------
function drawHud(ctx, game, buttons) {
  ctx.fillStyle = 'rgba(8,52,64,0.88)';
  ctx.fillRect(0, 0, SCENE.width, 56);
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 25px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SUNFALL LAGOON', 16, 37);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText('12 species · 4 spots · FEVER FRENZY +50% · golden hour 2x', 16, 51);
  if (goldenHour(game)) {
    pill(ctx, 458, 6, '★ GOLDEN 2x', '#ffb703', '#6b4500', 12.5);
  }

  // Day clock.
  const frac = Math.max(0, game.dayTimeLeft / DAY_SECONDS);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText(`DAY ${game.day}`, 392, 24);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  rr(ctx, 392, 31, 118, 10, 5); ctx.fill();
  ctx.fillStyle = frac < 0.18 ? '#ff6b5c' : '#ffd166';
  rr(ctx, 392, 31, Math.max(10, 118 * frac), 10, 5); ctx.fill();
  const secs = Math.ceil(game.dayTimeLeft);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} left`, 516, 41);

  coinIcon(ctx, 592, 28, 11);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText(String(game.coins), 610, 36);
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('COINS', 610, 50);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText(`CAUGHT ${game.caughtToday}`, 690, 36);
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(`SPECIES ${collectionCount(game)}/12`, 690, 50);

  // Spot tabs row (starts right of the angler's hat).
  let tx = 262;
  SPOTS.forEach((spot, i) => {
    const active = game.spotIndex === i;
    const unlocked = game.unlockedSpots[i];
    const label = unlocked ? `${i + 1} ${spot.name.toUpperCase()}` : `${spot.name.toUpperCase()} · ${spot.unlockCost}c`;
    ctx.font = '800 12.5px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 22;
    ctx.fillStyle = active ? '#ffd166' : unlocked ? 'rgba(255,255,255,0.92)' : 'rgba(20,50,60,0.78)';
    rr(ctx, tx, 64, w, 32, 16); ctx.fill();
    if (active) { ctx.strokeStyle = '#b3540a'; ctx.lineWidth = 2.4; ctx.stroke(); }
    ctx.fillStyle = active ? '#7a3c00' : unlocked ? TEAL : '#ffd9a0';
    ctx.textAlign = 'center';
    ctx.fillText(label, tx + w / 2, 85);
    buttons.push({ x: tx, y: 64, w, h: 32, action: 'spot', data: i });
    tx += w + 8;
  });
  drawFeverMeter(ctx, game);
}

// FEVER meter, top-left under the title: always visible, thumbnail-readable.
// Pink-orange fill; in a frenzy it pulses with the +50% countdown.
function drawFeverMeter(ctx, game) {
  const x = 14, y = 62, w = 240, h = 34;
  const frenzy = frenzyActive(game);
  ctx.fillStyle = frenzy ? 'rgba(120,10,60,0.92)' : 'rgba(8,52,64,0.85)';
  rr(ctx, x, y, w, h, 17); ctx.fill();
  ctx.strokeStyle = frenzy ? '#ffd93c' : 'rgba(255,255,255,0.75)';
  ctx.lineWidth = frenzy ? 3 : 1.8; ctx.stroke();
  const frac = frenzy ? Math.min(1, game.frenzyLeft / 20) : Math.min(1, game.fever / 100);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#ff5d8f'); grad.addColorStop(0.6, '#ff7b3d'); grad.addColorStop(1, '#ffd93c');
  ctx.fillStyle = grad;
  if (frac > 0.02) { rr(ctx, x + 3, y + 3, Math.max(20, (w - 6) * frac), h - 6, 14); ctx.fill(); }
  if (frenzy) { // sparkle ticks racing along the bar
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 7; i++) {
      const sx = x + 16 + ((i * 37 + game.time * 90) % (w - 32));
      ctx.beginPath(); ctx.arc(sx, y + 8 + (i % 3) * 9, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 14.5px system-ui, sans-serif'; ctx.textAlign = 'center';
  const feverLabel = frenzy ? `FEVER FRENZY +50% · ${Math.ceil(game.frenzyLeft)}s`
    : `FEVER ${Math.floor(game.fever)}/100 — FRENZY +50%`;
  ctx.strokeStyle = 'rgba(90,10,40,0.55)'; ctx.lineWidth = 3;
  ctx.strokeText(feverLabel, x + w / 2, y + 22);
  ctx.fillText(feverLabel, x + w / 2, y + 22);
  ctx.textAlign = 'left';
}

// ---- scene overlays: meters, bite, message, cards -----------------------------
function drawSceneOverlays(ctx, game, buttons) {
  const cast = game.cast;

  // Aim marker on the water while idle/charging.
  if (cast.phase === 'idle' || cast.phase === 'charging') {
    const aimX = 368 + cast.aim * 470;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.4;
    ctx.setLineDash([5, 6]);
    ctx.beginPath(); ctx.ellipse(aimX, SCENE.waterY + 6, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    pill(ctx, aimX - 34, SCENE.waterY - 40, 'AIM', 'rgba(8,52,64,0.8)', '#fff', 12);
  }

  // Power meter, bottom-left of the scene, with depth zones labelled.
  if (cast.phase === 'charging' || cast.phase === 'idle' || cast.phase === 'waiting' || cast.phase === 'bite') {
    const x = 26, y = 512, w = 30, h = 168;
    ctx.fillStyle = 'rgba(8,52,64,0.82)';
    rr(ctx, x - 10, y - 34, w + 118, h + 52, 12); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 14px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('CAST POWER', x, y - 14);
    // Zones: deep (top), mid, surface (bottom).
    const zones = [['DEEP', '#7d5ba6', 0.74, 1], ['MID', '#1d9db8', 0.38, 0.74], ['SURFACE', '#37c8a3', 0, 0.38]];
    for (const [label, color, lo, hi] of zones) {
      const zy = y + h - hi * h, zh = (hi - lo) * h;
      ctx.fillStyle = color; ctx.globalAlpha = 0.5;
      ctx.fillRect(x, zy, w, zh);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 11.5px system-ui, sans-serif';
      ctx.fillText(label, x + w + 8, zy + zh / 2 + 4);
    }
    ctx.fillStyle = cast.power > 0.74 ? '#c39bff' : '#ffd166';
    const fillH = cast.power * h;
    if (fillH > 2) ctx.fillRect(x, y + h - fillH, w, fillH);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12px system-ui, sans-serif';
    ctx.fillText(cast.phase === 'charging' ? 'RELEASE TO THROW!'
      : cast.phase === 'idle' ? 'HOLD SPACE' : `CAST: ${depthBandName(cast.bobber ? cast.bobber.depthBand : 0)}`, x, y + h + 20);
  }

  // Fight meters: the heart of the checklist frame. The FISH ON banner is a
  // big bordered shout, with the live combo streak riding beside it.
  if (cast.phase === 'fight' && cast.fish) {
    const banner = `FISH ON!  ${cast.fish.name} · ${cast.fish.rarity.toUpperCase()}`;
    ctx.font = '900 20.5px system-ui, sans-serif';
    const bw = ctx.measureText(banner).width + 40;
    ctx.fillStyle = 'rgba(8,52,64,0.4)';
    rr(ctx, 306, 106, bw, 42, 21); ctx.fill();
    ctx.fillStyle = CORAL;
    rr(ctx, 302, 101, bw, 42, 21); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(banner, 302 + bw / 2, 129);
    ctx.textAlign = 'left';
    if (game.streak >= 2) {
      pill(ctx, 302 + bw + 9, 106, `COMBO x${game.streak}`, '#ffb703', '#6b4500', 16.5);
    }
    const sweet = inSweetSpot(cast);
    const tensionColor = cast.tension > 0.78 ? '#ff3b30' : sweet ? '#2ee66b' : cast.tension > 0.55 ? '#ff9500' : '#ffd166';
    bar(ctx, 330, 162, 300, 17, cast.tension, tensionColor,
      cast.tension > 0.78 ? 'LINE TENSION — EASE OFF!'
        : sweet ? 'LINE TENSION — SWEET SPOT 2x!'
        : 'LINE TENSION — green = SWEET SPOT',
      '#ffffff', [SWEET_LO, SWEET_HI]);
    bar(ctx, 330, 206, 300, 15, cast.stamina, '#3fbf7f',
      cast.stamina <= 0.02 ? 'FISH STAMINA — IT IS TIRED!' : 'FISH STAMINA');
    pill(ctx, 648, 160, sweet ? 'SWEET SPOT x2!' : cast.holding ? 'REELING…' : 'HOLD TO REEL',
      sweet ? '#2e9e6b' : 'rgba(8,52,64,0.85)', '#fff', 13);
    if (cast.surging > 0) pill(ctx, 648, 200, 'SURGE!', '#8b3fd9', '#fff', 14);
    if (cast.hookGrade === 'PERFECT') {
      pill(ctx, 330, 246, '★ PERFECT HOOK — fish started tired (+15 bonus)', '#ffb703', '#6b4500', 12.5);
    }
    const mult = catchMultiplier(game);
    if (mult > 1) {
      pill(ctx, 330, 280, `LAND IT = ${Math.round(cast.fish.value * mult).toLocaleString('en-US')} COINS (${mult}x${frenzyActive(game) && goldenHour(game) ? ': GOLDEN x FRENZY' : frenzyActive(game) ? ' FRENZY' : ' GOLDEN'})`,
        '#c2185b', '#ffffff', 14.5);
    }
  }

  if (cast.phase === 'waiting') {
    pill(ctx, 352, 108, 'WAITING FOR A BITE…', 'rgba(8,52,64,0.85)', '#fff', 15);
    if (cast.fish && cast.approach > 0.55) {
      pill(ctx, 352, 146, 'something is circling the bobber', 'rgba(255,255,255,0.92)', TEAL, 13);
    }
  }
  if (cast.phase === 'bite' && cast.bobber) {
    // Shrinking strike ring: gold while a PERFECT HOOK is still on offer
    // (first ~0.28s), white after. Strike before it closes on the bobber.
    const fracLeft = Math.max(0, Math.min(1, cast.biteWindow / 0.9));
    const ringR = 26 + fracLeft * 74;
    ctx.strokeStyle = cast.biteWindow >= 0.62 ? '#ffb703' : 'rgba(255,255,255,0.9)';
    ctx.lineWidth = cast.biteWindow >= 0.62 ? 6 : 4;
    ctx.beginPath();
    ctx.ellipse(cast.bobber.x, SCENE.waterY + 8, ringR, ringR * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (cast.biteWindow >= 0.62) {
      pill(ctx, cast.bobber.x - 86, SCENE.waterY + 44, '★ PERFECT HOOK ZONE', '#ffb703', '#6b4500', 13);
    }
    const pulse = 1 + Math.sin(game.time * 18) * 0.12;
    ctx.save();
    ctx.translate(cast.bobber.x, SCENE.waterY - 74);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#e53935';
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 42px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('!', 0, 15);
    ctx.restore();
    pill(ctx, cast.bobber.x - 92, SCENE.waterY - 140, 'BITE! STRIKE NOW!', '#e53935', '#fff', 16);
  }
  if (cast.phase === 'flying') {
    pill(ctx, 356, 108, `CASTING TO ${depthBandName(cast.bobber.depthBand)}…`, 'rgba(8,52,64,0.85)', '#fff', 14);
  }

  // Message bar.
  if (game.message && game.time < game.messageUntil) {
    ctx.font = '800 16.5px system-ui, sans-serif';
    const w = Math.min(840, ctx.measureText(game.message).width + 36);
    ctx.fillStyle = 'rgba(8,52,64,0.9)';
    rr(ctx, (SCENE.width - w) / 2, 744, w, 40, 20); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(game.message, SCENE.width / 2, 770);
  }

  // Floaters.
  for (const f of game.floaters) {
    ctx.globalAlpha = Math.min(1, f.life);
    ctx.font = '900 21px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;

  if (cast.phase === 'caught' && cast.lastCatch) drawCatchCard(ctx, game);
  if (cast.phase === 'escaped') {
    pill(ctx, 330, 118, 'IT GOT AWAY…', 'rgba(60,40,50,0.88)', '#fff', 17);
  }
  if (game.dayOver) drawDayEndCard(ctx, game, buttons);
  if (game.helpOpen) drawHelpCard(ctx, game, buttons);
  if (game.paused && !game.helpOpen) {
    ctx.fillStyle = 'rgba(8,40,50,0.45)';
    ctx.fillRect(0, 0, SCENE.width, SCENE.height);
    pill(ctx, 386, 360, 'PAUSED — press P to resume', '#ffffff', TEAL, 17);
  }
}

function drawCatchCard(ctx, game) {
  const entry = game.cast.lastCatch;
  const species = SPECIES.find((s) => s.id === entry.speciesId);
  const rarity = RARITIES[entry.rarity];
  const x = 214, y = 108, w = 452, h = 322;
  ctx.fillStyle = 'rgba(8,52,64,0.35)';
  rr(ctx, x + 6, y + 8, w, h, 20); ctx.fill();
  ctx.fillStyle = '#fffdf6';
  rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = rarity.color; ctx.lineWidth = 5; ctx.stroke();
  pill(ctx, x + 18, y + 16, entry.isNew ? 'NEW SPECIES!' : 'CAUGHT!', entry.isNew ? '#d98a00' : '#2e9e6b', '#fff', 14);
  pill(ctx, x + w - 128, y + 16, entry.rarity.toUpperCase(), rarity.color, '#fff', 14);
  // Water tank backdrop for the fish portrait, with a rotating sunburst
  // behind Epic/Legendary trophies and deterministic confetti.
  const tank = ctx.createLinearGradient(0, y + 58, 0, y + 186);
  tank.addColorStop(0, entry.rarity === 'Legendary' ? '#ffe9a8' : '#7fe3dc');
  tank.addColorStop(1, entry.rarity === 'Legendary' ? '#ffb703' : '#159a9e');
  ctx.fillStyle = tank;
  rr(ctx, x + 18, y + 58, w - 36, 128, 14); ctx.fill();
  ctx.save();
  rr(ctx, x + 18, y + 58, w - 36, 128, 14); ctx.clip();
  if (entry.rarity === 'Legendary' || entry.rarity === 'Epic') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + game.time * 0.25;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + 122);
      ctx.arc(x + w / 2, y + 122, 300, a, a + 0.16);
      ctx.closePath(); ctx.fill();
    }
  }
  const confetti = ['#ff5d8f', '#ffd93c', '#2ee66b', '#35b6ff', '#ffffff'];
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = confetti[i % confetti.length];
    const cx = x + 30 + ((i * 89) % (w - 60));
    const cy = y + 66 + ((i * 53) % 112);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(i * 1.7);
    ctx.fillRect(-4, -2, 8, 4); ctx.restore();
  }
  ctx.restore();
  drawFish(ctx, species, x + w / 2, y + 128, 150 + entry.sizeRoll * 38, 1, { time: game.time, phase: 0.6 });
  if (entry.rarity === 'Legendary') {
    ctx.font = '900 15px system-ui, sans-serif';
    const trophy = '★ LEGENDARY TROPHY ★';
    pill(ctx, x + w / 2 - (ctx.measureText(trophy).width + 28) / 2, y + 62, trophy, '#c2185b', '#ffffff', 15);
  }
  if (entry.isPB) pill(ctx, x + w - 172, y + 150, '★ PERSONAL BEST', '#ffb703', '#6b4500', 12.5);
  if (entry.golden) pill(ctx, x + 26, y + 150, '★ GOLDEN 2x', '#ffb703', '#6b4500', 12.5);
  if (entry.frenzy) pill(ctx, x + 26, y + 120, 'FEVER FRENZY +50%', '#c2185b', '#ffffff', 12.5);
  ctx.fillStyle = INK; ctx.textAlign = 'center';
  ctx.font = '900 33px system-ui, sans-serif';
  ctx.fillText(entry.name, x + w / 2, y + 224);
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = '#b3540a';
  ctx.fillText(`${entry.value.toLocaleString('en-US')} COINS`, x + w / 2, y + 258);
  ctx.font = '800 15.5px system-ui, sans-serif';
  ctx.fillStyle = TEAL;
  ctx.fillText(`${entry.kg.toFixed(2)} kg · log #${game.caughtToday} today${entry.golden && entry.frenzy ? ' · 3x STACKED BONUS' : ''}`, x + w / 2, y + 282);
  if (entry.comboBonus > 0) {
    const comboText = `COMBO x${entry.streak}  +${entry.comboBonus} bonus coins`;
    ctx.font = '800 13px system-ui, sans-serif';
    pill(ctx, x + w / 2 - (ctx.measureText(comboText).width + 24) / 2, y + h + 2, comboText, '#ffb703', '#6b4500', 13);
  }
  // Blurb shrinks to fit the card — never clipped at the edges.
  let blurbSize = 13.5;
  ctx.font = `italic 600 ${blurbSize}px system-ui, sans-serif`;
  while (ctx.measureText(species.blurb).width > w - 44 && blurbSize > 10) {
    blurbSize -= 0.5;
    ctx.font = `italic 600 ${blurbSize}px system-ui, sans-serif`;
  }
  ctx.fillStyle = '#33566b';
  ctx.textAlign = 'center'; // pill() above reset alignment to left
  ctx.fillText(species.blurb, x + w / 2, y + 304);
  ctx.textAlign = 'left';
}

function drawDayEndCard(ctx, game, buttons) {
  const x = 196, y = 150, w = 488, h = 400;
  ctx.fillStyle = 'rgba(8,40,52,0.55)';
  ctx.fillRect(0, 0, SCENE.width, SCENE.height);
  ctx.fillStyle = '#fffdf6';
  rr(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = '#d98a00'; ctx.lineWidth = 5; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText(`Day ${game.day} — the day's worth`, x + w / 2, y + 56);
  const rows = [
    ['Fish caught', String(game.caughtToday)],
    ['Catch value logged', `${game.valueToday} coins`],
    ['Already sold', `${game.soldToday} coins`],
    ['Still in the log', `${unsoldValue(game)} coins`],
    ['Best fish', game.bestTodayKg ? `${game.bestTodayKg.toFixed(2)} kg` : '—'],
    ['New species', game.newSpeciesToday.length ? game.newSpeciesToday.join(', ') : 'none'],
    ['Quest', game.questDone ? `done (+${game.quest.reward})` : `${questProgress(game)}/${game.quest.target} — ${game.quest.text}`],
    ['Species collection', `${collectionCount(game)} / 12`],
  ];
  ctx.font = '700 17px system-ui, sans-serif';
  rows.forEach(([label, value], i) => {
    const ry = y + 102 + i * 32;
    ctx.fillStyle = '#5b7a8c'; ctx.textAlign = 'left';
    ctx.fillText(label, x + 42, ry);
    ctx.fillStyle = INK; ctx.textAlign = 'right';
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillText(value, x + w - 42, ry);
    ctx.font = '700 17px system-ui, sans-serif';
  });
  ctx.fillStyle = '#2e9e6b';
  rr(ctx, x + 64, y + h - 66, w - 128, 48, 24); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(unsoldValue(game) > 0 ? 'SELL ALL + START NEXT DAY' : 'START NEXT DAY', x + w / 2, y + h - 35);
  buttons.push({ x: x + 64, y: y + h - 66, w: w - 128, h: 48, action: 'nextDay' });
}

function drawHelpCard(ctx, game, buttons) {
  const x = 170, y = 116, w = 540, h = 520;
  ctx.fillStyle = 'rgba(8,40,52,0.55)';
  ctx.fillRect(0, 0, SCENE.width, SCENE.height);
  ctx.fillStyle = '#fffdf6';
  rr(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = TEAL; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = INK; ctx.textAlign = 'left';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillText('How to fish Sunfall Lagoon', x + 34, y + 52);
  const lines = [
    ['AIM', 'Mouse or ← → chooses where the cast lands.'],
    ['CAST', 'Hold SPACE / mouse: power climbs. Release to throw.'],
    ['DEPTH', 'Soft cast = surface, medium = mid-water, full = deep.'],
    ['BITE', 'Wait for the red ! — strike in the gold ring: PERFECT HOOK.'],
    ['FIGHT', 'Hold to reel in the green SWEET SPOT: stamina drains 2x.'],
    ['SURGE', 'When the fish lunges, let go until it calms down.'],
    ['LOG', 'Every catch is counted in the CATCH LOG panel.'],
    ['COMBO', 'Land fish in a row: from x3, +5 coins per extra link (max +25).'],
    ['SHOP', 'Sell fish, upgrade Rod / Reel / Lure / Bait, buy spots.'],
    ['DAY', '3 minutes a day. Final 45s = GOLDEN HOUR, catches 2x.'],
    ['FEVER', 'Perfect Hooks +34, landed fish +10..34. At 100: FRENZY +50% / 20s.'],
    ['KEYS', '1-4 spots · M mute · P pause · H help'],
  ];
  lines.forEach(([key, text], i) => {
    const ly = y + 88 + i * 33;
    pill(ctx, x + 34, ly - 20, key, TEAL, '#fff', 12.5);
    ctx.fillStyle = INK;
    ctx.font = '600 16.5px system-ui, sans-serif';
    ctx.fillText(text, x + 128, ly);
  });
  ctx.fillStyle = CORAL;
  rr(ctx, x + w / 2 - 90, y + h - 62, 180, 44, 22); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '900 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('BACK TO FISHING', x + w / 2, y + h - 34);
  buttons.push({ x: x + w / 2 - 90, y: y + h - 62, w: 180, h: 44, action: 'help' });
}

// ---- right panel ---------------------------------------------------------------
function panelButton(ctx, buttons, x, y, w, h, label, bg, fg, action, data, size = 15) {
  ctx.fillStyle = bg;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.fillStyle = fg;
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + size * 0.36);
  ctx.textAlign = 'left';
  buttons.push({ x, y, w, h, action, data });
}

function drawLogTab(ctx, game, buttons, px) {
  // Day's-worth totals box.
  ctx.fillStyle = '#e8f6f4';
  rr(ctx, px + 16, 112, 368, 86, 14); ctx.fill();
  ctx.strokeStyle = '#bfe3de'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = TEAL;
  ctx.font = '900 14px system-ui, sans-serif';
  ctx.fillText(`DAY ${game.day} — WHAT IT'S WORTH`, px + 30, 138);
  ctx.fillStyle = INK;
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText(`${game.valueToday} coins`, px + 30, 172);
  ctx.font = '700 13.5px system-ui, sans-serif';
  ctx.fillStyle = '#5b7a8c';
  ctx.fillText(frenzyActive(game)
    ? `${game.caughtToday} caught · ${unsoldValue(game)} unsold`
    : `${game.caughtToday} caught · ${unsoldValue(game)} unsold · ${game.soldToday} sold`, px + 30, 192);
  const qp = Math.min(game.quest.target, questProgress(game));
  ctx.fillStyle = game.questDone ? '#2e9e6b' : '#b3540a';
  ctx.font = '800 13.5px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(game.questDone ? 'QUEST DONE' : `QUEST ${qp}/${game.quest.target}`, px + 370, 138);
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillStyle = '#5b7a8c';
  ctx.fillText(`+${game.quest.reward}c`, px + 370, 156);
  if (game.streak >= 2) {
    ctx.fillStyle = '#b3540a';
    ctx.font = '900 14px system-ui, sans-serif';
    ctx.fillText(`COMBO x${game.streak}${game.comboBonusToday ? ` (+${game.comboBonusToday}c)` : ''}`, px + 370, 176);
  }
  if (frenzyActive(game)) {
    ctx.fillStyle = '#c2185b';
    ctx.font = '900 13.5px system-ui, sans-serif';
    ctx.fillText(`FEVER FRENZY +50% · ${Math.ceil(game.frenzyLeft)}s`, px + 370, 192);
  }

  ctx.fillStyle = INK;
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CATCH LOG', px + 16, 228);
  ctx.font = '700 12.5px system-ui, sans-serif';
  ctx.fillStyle = '#5b7a8c';
  ctx.fillText(game.quest.text, px + 116, 228);

  if (game.log.length === 0) {
    ctx.fillStyle = '#8aa5b1';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText('No fish yet today — your first catch lands here,', px + 16, 262);
    ctx.fillText('counted, weighed and priced.', px + 16, 284);
  }
  game.log.slice(0, 5).forEach((entry, i) => {
    const y = 240 + i * 54;
    const species = SPECIES.find((s) => s.id === entry.speciesId);
    const rarity = RARITIES[entry.rarity];
    ctx.fillStyle = i % 2 ? '#f4faf9' : '#ffffff';
    rr(ctx, px + 16, y, 368, 48, 10); ctx.fill();
    ctx.strokeStyle = '#dcebe8'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = rarity.chip;
    rr(ctx, px + 22, y + 6, 74, 36, 8); ctx.fill();
    drawFish(ctx, species, px + 59, y + 24, 62, 1, { time: game.time, phase: i });
    ctx.fillStyle = INK;
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.fillText(entry.name, px + 106, y + 22);
    ctx.font = '700 12.5px system-ui, sans-serif';
    ctx.fillStyle = rarity.color;
    ctx.fillText(`${entry.rarity.toUpperCase()} · ${entry.kg.toFixed(2)} kg${entry.isNew ? ' · NEW!' : ''}${entry.golden && entry.frenzy ? ' · 3x!' : entry.frenzy ? ' · +50%!' : entry.golden ? ' · 2x!' : ''}`, px + 106, y + 40);
    ctx.textAlign = 'right';
    if (entry.sold) {
      ctx.fillStyle = '#2e9e6b';
      ctx.font = '900 13px system-ui, sans-serif';
      ctx.fillText('SOLD', px + 372, y + 30);
    } else {
      coinIcon(ctx, px + 316, y + 24, 8);
      ctx.fillStyle = INK;
      ctx.font = '900 17px system-ui, sans-serif';
      ctx.fillText(String(entry.value), px + 372, y + 30);
    }
    ctx.textAlign = 'left';
  });

  drawShopStrip(ctx, game, buttons, px, 522);
}

function drawShopStrip(ctx, game, buttons, px, topY) {
  ctx.fillStyle = INK;
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TACKLE SHOP', px + 16, topY);
  coinIcon(ctx, px + 306, topY - 6, 9);
  ctx.fillStyle = INK;
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.fillText(String(game.coins), px + 322, topY);
  TACKLE.forEach((item, i) => {
    const y = topY + 12 + i * 47;
    const level = game.tackle[item.id];
    const maxed = level >= item.prices.length;
    const price = maxed ? null : item.prices[level];
    ctx.fillStyle = '#fff8ec';
    rr(ctx, px + 16, y, 368, 41, 10); ctx.fill();
    ctx.strokeStyle = '#f0dcba'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 15.5px system-ui, sans-serif';
    ctx.fillText(`${item.name}  Lv${level}`, px + 28, y + 19);
    ctx.font = '600 11.5px system-ui, sans-serif';
    ctx.fillStyle = '#8a6d3b';
    ctx.fillText(item.blurb, px + 28, y + 34);
    // Level pips.
    for (let p = 0; p < 5; p++) {
      ctx.fillStyle = p < level ? '#ffb703' : '#e8dcc4';
      ctx.beginPath(); ctx.arc(px + 196 + p * 15, y + 20, 5.4, 0, Math.PI * 2); ctx.fill();
    }
    if (maxed) {
      pill(ctx, px + 292, y + 6, 'MAX', '#8aa5b1', '#fff', 13);
    } else {
      const afford = game.coins >= price;
      panelButton(ctx, buttons, px + 282, y + 5, 92, 31, `UP ${price}c`,
        afford ? '#ffb703' : '#e3e8ea', afford ? '#6b4500' : '#8aa5b1', 'buy', item.id, 14);
    }
  });
  const sellY = topY + 12 + 4 * 47 + 6;
  const unsold = unsoldValue(game);
  panelButton(ctx, buttons, px + 16, sellY, 368, 46,
    unsold > 0 ? `SELL ALL FISH  (+${unsold} coins)` : 'SELL ALL FISH  (log empty)',
    unsold > 0 ? '#2e9e6b' : '#c8d6da', '#ffffff', 'sell', null, 16.5);
}

function drawShopTab(ctx, game, buttons, px) {
  ctx.fillStyle = INK;
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TACKLE SHOP', px + 16, 136);
  coinIcon(ctx, px + 300, 129, 10);
  ctx.fillText(String(game.coins), px + 316, 136);
  const unsold = unsoldValue(game);
  panelButton(ctx, buttons, px + 16, 148, 368, 48,
    unsold > 0 ? `SELL ALL FISH  (+${unsold} coins)` : 'SELL ALL FISH  (log empty)',
    unsold > 0 ? '#2e9e6b' : '#c8d6da', '#ffffff', 'sell', null, 17);
  TACKLE.forEach((item, i) => {
    const y = 210 + i * 76;
    const level = game.tackle[item.id];
    const maxed = level >= item.prices.length;
    const price = maxed ? null : item.prices[level];
    ctx.fillStyle = '#fff8ec';
    rr(ctx, px + 16, y, 368, 66, 12); ctx.fill();
    ctx.strokeStyle = '#f0dcba'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 19px system-ui, sans-serif';
    ctx.fillText(`${item.name}  Lv${level}`, px + 30, y + 28);
    ctx.font = '600 13.5px system-ui, sans-serif';
    ctx.fillStyle = '#8a6d3b';
    ctx.fillText(item.blurb, px + 30, y + 50);
    for (let p = 0; p < 5; p++) {
      ctx.fillStyle = p < level ? '#ffb703' : '#e8dcc4';
      ctx.beginPath(); ctx.arc(px + 176 + p * 17, y + 22, 6.4, 0, Math.PI * 2); ctx.fill();
    }
    if (maxed) pill(ctx, px + 292, y + 16, 'MAX LEVEL', '#8aa5b1', '#fff', 13);
    else {
      const afford = game.coins >= price;
      panelButton(ctx, buttons, px + 272, y + 13, 100, 40, `UP ${price}c`,
        afford ? '#ffb703' : '#e3e8ea', afford ? '#6b4500' : '#8aa5b1', 'buy', item.id, 15.5);
    }
  });
  // Spot unlocks.
  const sy = 522;
  ctx.fillStyle = INK;
  ctx.font = '900 16px system-ui, sans-serif';
  ctx.fillText('FISHING SPOTS', px + 16, sy);
  SPOTS.forEach((spot, i) => {
    const y = sy + 12 + i * 52;
    const unlocked = game.unlockedSpots[i];
    const active = game.spotIndex === i;
    ctx.fillStyle = active ? '#e8f6f4' : '#ffffff';
    rr(ctx, px + 16, y, 368, 44, 10); ctx.fill();
    ctx.strokeStyle = active ? TEAL : '#dcebe8'; ctx.lineWidth = active ? 2.6 : 1.6; ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 15.5px system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${spot.name}`, px + 28, y + 20);
    ctx.font = '600 11.5px system-ui, sans-serif';
    ctx.fillStyle = '#5b7a8c';
    ctx.fillText(spot.tagline, px + 28, y + 36);
    if (active) pill(ctx, px + 256, y + 9, 'FISHING HERE', TEAL, '#fff', 11.5);
    else if (unlocked) panelButton(ctx, buttons, px + 292, y + 7, 82, 30, 'TRAVEL', '#e8f6f4', TEAL, 'spot', i, 13);
    else {
      const afford = game.coins >= spot.unlockCost;
      panelButton(ctx, buttons, px + 282, y + 7, 92, 30, `BOAT ${spot.unlockCost}c`,
        afford ? '#ffb703' : '#e3e8ea', afford ? '#6b4500' : '#8aa5b1', 'spot', i, 13);
    }
  });
}

function drawSpeciesTab(ctx, game, buttons, px) {
  ctx.fillStyle = INK;
  ctx.font = '900 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SPECIES COLLECTION  ${collectionCount(game)}/12`, px + 16, 136);
  SPECIES.forEach((species, i) => {
    const y = 150 + i * 52;
    const found = game.collection[species.id];
    const rarity = RARITIES[species.rarity];
    ctx.fillStyle = found ? '#ffffff' : '#eef3f4';
    rr(ctx, px + 16, y, 368, 45, 10); ctx.fill();
    ctx.strokeStyle = '#dcebe8'; ctx.lineWidth = 1.6; ctx.stroke();
    if (found) drawFish(ctx, species, px + 56, y + 22, 66, 1, { time: game.time, phase: i * 0.7 });
    else {
      ctx.fillStyle = '#b9cdd4';
      ctx.font = '900 22px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('?', px + 56, y + 30);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = found ? INK : '#8aa5b1';
    ctx.font = '900 15.5px system-ui, sans-serif';
    ctx.fillText(found ? species.name : 'Undiscovered', px + 100, y + 20);
    ctx.font = '700 12px system-ui, sans-serif';
    ctx.fillStyle = rarity.color;
    ctx.fillText(`${species.rarity.toUpperCase()} · ${SPOTS[species.spots[0]].name}${species.spots.length > 1 ? ' +' : ''}`, px + 100, y + 37);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#5b7a8c';
    ctx.font = '800 13px system-ui, sans-serif';
    if (found) ctx.fillText(`x${found.count} · best ${found.bestKg.toFixed(2)}kg`, px + 372, y + 27);
    ctx.textAlign = 'left';
  });
}

export function renderPanel(ctx, game, buttons) {
  const px = SCENE.panelX;
  ctx.fillStyle = '#fdfefe';
  ctx.fillRect(px, 0, 400, 800);
  ctx.fillStyle = TEAL;
  ctx.fillRect(px, 0, 5, 800);
  // Panel header mirrors the HUD title block.
  ctx.fillStyle = '#0b5563';
  ctx.fillRect(px + 5, 0, 395, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ANGLER LEDGER', px + 20, 26);
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText(`Day ${game.day} · ${SPOTS[game.spotIndex].name} · quest: ${game.quest.text}`, px + 20, 45);
  // Tabs.
  const tabs = [['log', 'CATCH LOG'], ['shop', 'TACKLE SHOP'], ['species', 'SPECIES 12']];
  tabs.forEach(([id, label], i) => {
    const x = px + 16 + i * 124, w = 116;
    const active = game.panelTab === id;
    ctx.fillStyle = active ? TEAL : '#e8f1f2';
    rr(ctx, x, 66, w, 36, 11); ctx.fill();
    ctx.fillStyle = active ? '#ffffff' : TEAL;
    ctx.font = '900 13.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, 89);
    buttons.push({ x, y: 66, w, h: 36, action: 'tab', data: id });
  });
  if (game.panelTab === 'shop') drawShopTab(ctx, game, buttons, px);
  else if (game.panelTab === 'species') drawSpeciesTab(ctx, game, buttons, px);
  else drawLogTab(ctx, game, buttons, px);
  // Footer controls reminder.
  ctx.fillStyle = '#8aa5b1';
  ctx.font = '700 11.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPACE cast+reel · ←→ aim · 1-4 spots · H help · M mute', px + 200, 788);
  ctx.textAlign = 'left';
}

export function renderOverlays(ctx, game, buttons) {
  drawHud(ctx, game, buttons);
  drawSceneOverlays(ctx, game, buttons);
  renderPanel(ctx, game, buttons);
}
