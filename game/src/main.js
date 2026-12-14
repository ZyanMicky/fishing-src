// main.js — Sunfall Lagoon entry point: canvas setup, input (keyboard + mouse),
// the fixed-step loop, panel button dispatch, screenshot presets and the
// window.__lagoon debug API used by the automated playtest.

import { createGame, applyShotPreset, sellAll, buyTackle, unlockOrTravel, nextDay, collectionCount, unsoldValue, questProgress, say, goldenHour } from './game-state.js';
import { updateGame, pressAction, releaseAction, SCENE } from './cast-and-fight.js';
import { renderScene } from './render-lagoon.js';
import { renderOverlays } from './render-panels.js';
import { createAudio } from './audio-synth.js';
import { seedFromQuery } from './seeded-random.js';

const params = new URLSearchParams(location.search);
const seed = seedFromQuery(location.search);
const shot = params.get('shot');
const game = createGame(seed);
const audio = createAudio();
if (shot) applyShotPreset(game, shot);

const canvas = document.getElementById('lagoon');
const ctx = canvas.getContext('2d');
let buttons = [];

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  canvas.style.width = `${Math.floor(1280 * scale)}px`;
  canvas.style.height = `${Math.floor(800 * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function draw() {
  buttons = [];
  renderScene(ctx, game);
  renderOverlays(ctx, game, buttons);
}

let last = performance.now();
let accumulator = 0;
function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) {
    accumulator += elapsed;
    const step = 1 / 120;
    while (accumulator >= step) {
      updateGame(game, step, audio);
      accumulator -= step;
    }
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---- input --------------------------------------------------------------------
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (1280 / rect.width),
    y: (event.clientY - rect.top) * (800 / rect.height),
  };
}

function handleButton(button) {
  audio.unlock(); audio.startPad();
  switch (button.action) {
    case 'tab': game.panelTab = button.data; audio.plip(); break;
    case 'sell': sellAll(game, audio); break;
    case 'buy': buyTackle(game, button.data, audio); break;
    case 'spot': unlockOrTravel(game, button.data, audio); break;
    case 'nextDay':
      if (unsoldValue(game) > 0) sellAll(game, audio);
      nextDay(game);
      break;
    case 'help': game.helpOpen = !game.helpOpen; break;
    default: break;
  }
}

let pointerDownOnScene = false;
canvas.addEventListener('pointerdown', (event) => {
  audio.unlock(); audio.startPad();
  const pos = canvasPos(event);
  const button = [...buttons].reverse().find((b) =>
    pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h);
  if (button) { handleButton(button); return; }
  if (pos.x < SCENE.width) {
    pointerDownOnScene = true;
    game.cast.aim = Math.max(0, Math.min(1, (pos.x - 368) / 470));
    pressAction(game, audio);
  }
});
window.addEventListener('pointerup', () => {
  if (pointerDownOnScene) { pointerDownOnScene = false; releaseAction(game, audio); }
});
canvas.addEventListener('pointermove', (event) => {
  const pos = canvasPos(event);
  if (pos.x < SCENE.width && (game.cast.phase === 'idle' || game.cast.phase === 'charging')) {
    game.cast.aim = Math.max(0, Math.min(1, (pos.x - 368) / 470));
  }
});

let spaceDown = false;
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  audio.unlock(); audio.startPad();
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'spacebar') {
    event.preventDefault();
    spaceDown = true;
    if (game.dayOver) { handleButton({ action: 'nextDay' }); return; }
    pressAction(game, audio);
  } else if (key === 'arrowleft') game.cast.aim = Math.max(0, game.cast.aim - 0.06);
  else if (key === 'arrowright') game.cast.aim = Math.min(1, game.cast.aim + 0.06);
  else if (key >= '1' && key <= '4') unlockOrTravel(game, Number(key) - 1, audio);
  else if (key === 'm') say(game, audio.toggleMute() ? 'Sound muted (M).' : 'Sound on (M).', 1.8);
  else if (key === 'p') game.paused = !game.paused;
  else if (key === 'h') game.helpOpen = !game.helpOpen;
  else if (key === 'l') game.panelTab = 'log';
  else if (key === 's') game.panelTab = 'shop';
  else if (key === 'c') game.panelTab = 'species';
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ' && spaceDown) {
    spaceDown = false;
    releaseAction(game, audio);
  }
});

// ---- debug / playtest API -------------------------------------------------------
function snapshot() {
  return {
    phase: game.cast.phase,
    day: game.day,
    dayTimeLeft: Math.round(game.dayTimeLeft * 10) / 10,
    dayOver: game.dayOver,
    coins: game.coins,
    spotIndex: game.spotIndex,
    unlockedSpots: [...game.unlockedSpots],
    tackle: { ...game.tackle },
    caughtToday: game.caughtToday,
    streak: game.streak,
    bestStreak: game.bestStreak,
    perfectHooks: game.perfectHooks,
    fever: Math.round(game.fever),
    frenzyLeft: Math.round(game.frenzyLeft * 10) / 10,
    frenzyCatches: game.frenzyCatches,
    hookGrade: game.cast.hookGrade,
    goldenHour: goldenHour(game),
    comboBonusToday: game.comboBonusToday,
    valueToday: game.valueToday,
    unsoldValue: unsoldValue(game),
    logLength: game.log.length,
    lastCatch: game.log[0] ? { name: game.log[0].name, rarity: game.log[0].rarity, kg: game.log[0].kg, value: game.log[0].value } : null,
    collection: collectionCount(game),
    quest: { text: game.quest.text, progress: questProgress(game), target: game.quest.target, done: game.questDone },
    tension: Math.round(game.cast.tension * 100) / 100,
    stamina: Math.round(game.cast.stamina * 100) / 100,
    distance: Math.round(game.cast.distance * 100) / 100,
    fish: game.cast.fish ? { name: game.cast.fish.name, rarity: game.cast.fish.rarity } : null,
    message: game.message,
  };
}

window.__lagoon = {
  game,
  state: snapshot,
  step(seconds, holding = null) {
    const dt = 1 / 120;
    const steps = Math.round(seconds / dt);
    for (let i = 0; i < steps; i++) {
      if (holding !== null && game.cast.phase === 'fight') game.cast.holding = holding;
      updateGame(game, dt, null);
    }
    draw();
    return snapshot();
  },
  castAt(power = 0.65, aim = 0.62) {
    game.cast.aim = aim;
    pressAction(game, null);
    game.cast.power = power;
    releaseAction(game, null);
    return snapshot();
  },
  forceBite() {
    if (game.cast.phase === 'waiting') {
      game.cast.biteTimer = 0.01;
      this.step(0.2);
    }
    return snapshot();
  },
  strike() { pressAction(game, null); return snapshot(); },
  autoFight(maxSeconds = 60) {
    const dt = 1 / 120;
    let elapsed = 0;
    while (game.cast.phase === 'fight' && elapsed < maxSeconds) {
      game.cast.holding = game.cast.tension < 0.72 && game.cast.surging <= 0;
      if (game.cast.tension > 0.3 && game.cast.surging > 0) game.cast.holding = false;
      updateGame(game, dt, null);
      elapsed += dt;
    }
    draw();
    return snapshot();
  },
  sellAll: () => { sellAll(game, null); draw(); return snapshot(); },
  buy: (id) => { buyTackle(game, id, null); draw(); return snapshot(); },
  travel: (i) => { unlockOrTravel(game, i, null); draw(); return snapshot(); },
  setCoins: (n) => { game.coins = n; draw(); return snapshot(); },
  endDayNow: () => { game.dayTimeLeft = 0.01; window.__lagoon.step(0.2); return snapshot(); },
  nextDay: () => { if (unsoldValue(game) > 0) sellAll(game, null); nextDay(game); draw(); return snapshot(); },
  setTab: (tab) => { game.panelTab = tab; draw(); return snapshot(); },
};
