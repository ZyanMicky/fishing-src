// game-state.js — the whole lagoon ledger in one object: day clock, coins,
// catch log, species collection, tackle levels, unlocked spots, daily quest.
// Cast/fight physics lives in cast-and-fight.js and mutates `cast` here;
// renderers only read. Shot presets (bottom) build the rich screenshot states.

import { SPECIES, speciesById, ambientCast } from './species-table.js';
import { SPOTS, TACKLE, QUESTS } from './spots.js';
import { createSeededRandom } from './seeded-random.js';

export const DAY_SECONDS = 180; // one lagoon day = 3 minutes of fishing
export const GOLDEN_SECONDS = 45; // final 45s: Golden Hour, catches worth 2x
export function goldenHour(game) {
  return !game.dayOver && game.dayTimeLeft > 0 && game.dayTimeLeft <= GOLDEN_SECONDS;
}
// v4 FEVER FRENZY: skill fills the fever meter (Perfect Hook +34, landed fish
// +10..+34 by rarity); at 100 the lagoon erupts for 20s — every catch pays
// +50%, bites come ~2x faster, and each frenzy catch adds +4s (cap 20s).
// It stacks with Golden Hour: 2x x 1.5 = a 3x trophy payday.
export const FRENZY_SECONDS = 20;
export const FRENZY_MULT = 1.5;
export const FEVER_BY_RARITY = { Common: 10, Rare: 16, Epic: 24, Legendary: 34 };
export function frenzyActive(game) { return game.frenzyLeft > 0; }
export function catchMultiplier(game) {
  return (goldenHour(game) ? 2 : 1) * (frenzyActive(game) ? FRENZY_MULT : 1);
}
// Feed the meter; returns true when this gain ignites the frenzy.
export function addFever(game, amount) {
  if (frenzyActive(game)) { game.frenzyLeft = Math.min(FRENZY_SECONDS, game.frenzyLeft + 2); return false; }
  game.fever = Math.min(100, game.fever + amount);
  if (game.fever >= 100) {
    game.frenzyLeft = FRENZY_SECONDS;
    say(game, 'FEVER FRENZY! +50% coins and faster bites for 20 seconds!', 4.5);
    return true;
  }
  return false;
}

export function createGame(seed) {
  const rng = createSeededRandom(seed);
  const game = {
    seed, rng,
    day: 1,
    dayTimeLeft: DAY_SECONDS,
    coins: 60,
    spotIndex: 1,                       // open on Coral Lagoon: brightest water
    unlockedSpots: [true, true, false, false],
    tackle: { rod: 0, reel: 0, lure: 0, bait: 0 },
    log: [],                            // today's catches, newest first
    collection: {},                     // speciesId -> {count, bestKg}
    caughtToday: 0,
    streak: 0,                          // consecutive landed fish (combo)
    bestStreak: 0,
    perfectHooks: 0,                    // strikes landed in the gold ring
    fever: 0,                           // 0..100 meter toward FEVER FRENZY
    frenzyLeft: 0,                      // seconds of +50% frenzy remaining
    frenzyCatches: 0,                   // fish landed inside a frenzy today
    comboBonusToday: 0,
    valueToday: 0,                      // coins the day was worth (unsold + sold)
    soldToday: 0,
    bestTodayKg: 0,
    newSpeciesToday: [],
    quest: null,
    questDone: false,
    cast: freshCast(),
    ambient: ambientCast(rng, 1),
    message: 'Hold SPACE to charge your cast — release to throw!',
    messageUntil: 0,
    paused: false,
    helpOpen: false,
    dayOver: false,
    panelTab: 'log',                    // right panel: 'log' | 'shop' | 'species'
    time: 0,
    particles: [],
    floaters: [],                       // rising text (+42 coins, NEW SPECIES…)
  };
  game.quest = QUESTS[(game.day - 1) % QUESTS.length];
  return game;
}

export function freshCast() {
  return {
    phase: 'idle',        // idle|charging|flying|waiting|bite|fight|caught|escaped
    aim: 0.62,            // 0..1 across the water (mouse / arrow keys)
    power: 0,             // 0..1 charge meter
    powerDir: 1,
    bobber: null,         // {x, y, vx, vy, landed, depthBand}
    fish: null,           // hooked / approaching fish roll
    fishPos: null,        // {x, y} in scene coords while fighting
    approach: 0,          // 0..1 fish closing on the bobber
    biteTimer: 0,
    biteWindow: 0,
    hookGrade: null,      // 'PERFECT' | 'GOOD' | 'LATE' — strike timing grade
    tension: 0,           // 0..1, full = line snaps
    stamina: 1,           // fish stamina 0..1
    distance: 1,          // 1 = far out, 0 = at the pier = landed
    surging: 0,           // seconds of fish surge remaining
    surgeCooldown: 2,
    holding: false,
    reelTickTimer: 0,
    creakTimer: 0,
    resultTimer: 0,
    lastCatch: null,
    leap: 0,              // 0..1 breaching arc while fighting near surface
  };
}

export function say(game, text, seconds = 3.2) {
  game.message = text;
  game.messageUntil = game.time + seconds;
}

export function spotOf(game) { return SPOTS[game.spotIndex]; }
export function collectionCount(game) { return Object.keys(game.collection).length; }
export function unsoldValue(game) {
  return game.log.filter((e) => !e.sold).reduce((sum, e) => sum + e.value, 0);
}

export function questProgress(game) {
  const q = game.quest;
  if (!q) return 0;
  switch (q.metric) {
    case 'rarePlus': return game.log.filter((e) => e.rarity !== 'Common').length;
    case 'caught': return game.caughtToday;
    case 'value': return game.valueToday;
    case 'species': return new Set(game.log.map((e) => e.speciesId)).size;
    case 'heavy': return game.bestTodayKg > 4 ? 1 : 0;
    default: return 0;
  }
}

// Record a landed fish: log entry, collection, quest check. Returns entry.
export function recordCatch(game, fish, audio) {
  const isNew = !game.collection[fish.speciesId];
  const prev = game.collection[fish.speciesId] || { count: 0, bestKg: 0 };
  game.collection[fish.speciesId] = {
    count: prev.count + 1,
    bestKg: Math.max(prev.bestKg, fish.kg),
  };
  // Combo streak: every landed fish in a row counts; from x3 the lagoon pays
  // a small bonus (+5 per extra link, capped at +25). An escape breaks it.
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const comboBonus = game.streak >= 3 ? Math.min(25, (game.streak - 2) * 5) : 0;
  if (comboBonus > 0) { game.coins += comboBonus; game.comboBonusToday += comboBonus; }
  // Golden Hour doubles a catch; FEVER FRENZY adds +50% on top (3x stacked).
  const golden = goldenHour(game);
  const frenzy = frenzyActive(game);
  const value = Math.round(fish.value * catchMultiplier(game));
  const isPB = fish.kg > prev.bestKg; // heaviest of its species so far
  const entry = { ...fish, value, golden, frenzy, isPB, sold: false, isNew, day: game.day, streak: game.streak, comboBonus };
  game.log.unshift(entry);
  game.caughtToday += 1;
  game.valueToday += value;
  game.bestTodayKg = Math.max(game.bestTodayKg, fish.kg);
  if (isNew) game.newSpeciesToday.push(fish.name);
  if (!game.questDone && questProgress(game) >= game.quest.target) {
    game.questDone = true;
    game.coins += game.quest.reward;
    say(game, `Quest complete: ${game.quest.text}  +${game.quest.reward} coins!`, 4.5);
    if (audio) audio.questDone();
  }
  // Fever: a landed fish feeds the meter by rarity; inside a frenzy it
  // instead buys +4 more seconds of +50% (capped), so a hot streak snowballs.
  if (frenzy) {
    game.frenzyCatches += 1;
    game.frenzyLeft = Math.min(FRENZY_SECONDS, game.frenzyLeft + 4);
  } else {
    addFever(game, FEVER_BY_RARITY[fish.rarity] ?? 10);
  }
  return entry;
}

export function sellAll(game, audio) {
  const value = unsoldValue(game);
  if (value <= 0) { say(game, 'Nothing to sell yet — the log is empty.'); if (audio) audio.denied(); return 0; }
  game.log.forEach((e) => { e.sold = true; });
  game.coins += value;
  game.soldToday += value;
  say(game, `Sold the day's catch for ${value} coins.`, 3.6);
  if (audio) audio.coin();
  return value;
}

export function buyTackle(game, tackleId, audio) {
  const item = TACKLE.find((t) => t.id === tackleId);
  const level = game.tackle[tackleId];
  if (!item || level >= item.prices.length) { say(game, `${item ? item.name : 'Tackle'} is maxed out.`); return false; }
  const price = item.prices[level];
  if (game.coins < price) {
    say(game, `Need ${price} coins for ${item.name} Lv${level + 1} — sell fish first!`);
    if (audio) audio.denied();
    return false;
  }
  game.coins -= price;
  game.tackle[tackleId] += 1;
  say(game, `${item.name} upgraded to Lv${level + 1}: ${item.blurb}.`, 3.6);
  if (audio) audio.buy();
  return true;
}

export function unlockOrTravel(game, spotIndex, audio) {
  const spot = SPOTS[spotIndex];
  if (!spot) return false;
  if (game.unlockedSpots[spotIndex]) {
    if (game.spotIndex !== spotIndex && game.cast.phase === 'idle') {
      game.spotIndex = spotIndex;
      game.ambient = ambientCast(game.rng, spotIndex);
      say(game, `${spot.name} — ${spot.tagline}.`);
      if (audio) audio.plip();
    }
    return true;
  }
  if (game.coins < spot.unlockCost) {
    say(game, `${spot.name} needs a ${spot.unlockCost}-coin boat fee. You have ${game.coins}.`);
    if (audio) audio.denied();
    return false;
  }
  game.coins -= spot.unlockCost;
  game.unlockedSpots[spotIndex] = true;
  game.spotIndex = spotIndex;
  game.ambient = ambientCast(game.rng, spotIndex);
  say(game, `Unlocked ${spot.name}! ${spot.tagline}.`, 4.2);
  if (audio) audio.buy();
  return true;
}

export function endDay(game, audio) {
  game.dayOver = true;
  game.cast = freshCast();
  if (audio) audio.dayEnd();
}

export function nextDay(game) {
  game.day += 1;
  game.dayTimeLeft = DAY_SECONDS;
  game.dayOver = false;
  game.log = [];
  game.caughtToday = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.fever = 0; game.frenzyLeft = 0; game.frenzyCatches = 0; game.perfectHooks = 0;
  game.comboBonusToday = 0;
  game.valueToday = 0;
  game.soldToday = 0;
  game.bestTodayKg = 0;
  game.newSpeciesToday = [];
  game.quest = QUESTS[(game.day - 1) % QUESTS.length];
  game.questDone = false;
  game.cast = freshCast();
  game.ambient = ambientCast(game.rng, game.spotIndex);
  say(game, `Day ${game.day} at ${spotOf(game).name}. Quest: ${game.quest.text} (+${game.quest.reward}).`, 4.5);
}

// ---- screenshot presets: rich, honest mid-game states, frozen for the camera --
function seedLog(game, rows) {
  for (const [speciesId, kg] of rows) {
    const species = speciesById(speciesId);
    const value = Math.max(2, Math.round(kg * species.coinsPerKg));
    recordCatch(game, {
      speciesId, name: species.name, rarity: species.rarity, kg, value,
      fight: species.fight, sizeRoll: 0.6,
    }, null);
  }
}

export function applyShotPreset(game, shot) {
  game.time = 42.5;
  game.coins = 486;
  game.day = 3;
  game.dayTimeLeft = 96;
  game.tackle = { rod: 2, reel: 2, lure: 1, bait: 1 };
  game.unlockedSpots = [true, true, true, false];
  game.spotIndex = 1;
  game.ambient = ambientCast(createSeededRandom(777), 1, 16);
  // Five logged catches so the log, totals and collection already tell a story.
  seedLog(game, [
    ['sunscale', 2.84], ['glass-koi', 1.92], ['emberfin', 0.86],
    ['reef-darter', 1.47], ['kelp-perch', 1.63],
  ]);
  game.log[4].sold = true; game.log[3].sold = true;
  game.soldToday = game.log.filter((e) => e.sold).reduce((s, e) => s + e.value, 0);
  game.quest = QUESTS[0]; game.questDone = true; // seeded log already landed 3 Rare+
  game.fever = 0; game.frenzyLeft = 0; game.frenzyCatches = 0; // presets set fever explicitly

  const cast = game.cast;
  if (shot === 'cover') {
    // Mid-fight: a Dawn Arowana breaching on the line, tension high.
    const species = speciesById('dawn-arowana');
    cast.phase = 'fight';
    cast.fish = { speciesId: species.id, name: species.name, rarity: species.rarity, kg: 5.62, value: 506, fight: 1.3, sizeRoll: 0.72 };
    cast.distance = 0.52; cast.tension = 0.52; cast.stamina = 0.44;
    cast.surging = 0.8; cast.leap = 0.92; cast.holding = true;
    cast.hookGrade = 'PERFECT';
    game.perfectHooks = 2;
    game.fever = 100; game.frenzyLeft = 14; game.frenzyCatches = 2; // frenzy live
    game.dayTimeLeft = 41; // Golden Hour + Frenzy: this legendary lands for 3x
    cast.bobber = { x: 676, y: 318, landed: true, depthBand: 0 };
    cast.fishPos = { x: 676, y: 268 };
    say(game, 'FEVER FRENZY +50% x GOLDEN 2x = 3x! Land the LEGENDARY in the SWEET SPOT!', 999);
  } else if (shot === 'cast') {
    // The bite moment: gold ring shrinking onto the bobber, strike window open.
    cast.phase = 'bite';
    cast.biteWindow = 0.72;
    cast.aim = 0.72; cast.power = 0.74;
    cast.bobber = { x: 664, y: 348, landed: true, depthBand: 1 };
    const species = speciesById('reef-darter');
    cast.fish = { speciesId: species.id, name: species.name, rarity: species.rarity, kg: 1.81, value: 51, fight: 0.7, sizeRoll: 0.55 };
    cast.approach = 1;
    game.fever = 78; // one PERFECT HOOK (+34) ignites FEVER FRENZY
    cast.fishPos = { x: 630, y: 428 };
    say(game, 'BITE! Gold-ring strike = PERFECT HOOK +34 FEVER — ignite the FRENZY!', 999);
  } else if (shot === 'catch') {
    // The trophy moment: a LEGENDARY landed inside Golden Hour + FEVER
    // FRENZY, so the card shows the full 3x stack on a 616-coin fish.
    game.dayTimeLeft = 38; game.fever = 100; game.frenzyLeft = 16; game.frenzyCatches = 1;
    const species = speciesById('dawn-arowana');
    const entry = recordCatch(game, {
      speciesId: species.id, name: species.name, rarity: species.rarity,
      kg: 6.84, value: 616, fight: 1.25, sizeRoll: 0.9,
    }, null);
    cast.phase = 'caught';
    cast.lastCatch = entry;
    cast.resultTimer = 3.4;
    cast.bobber = { x: 402, y: 336, landed: true, depthBand: 1 };
    cast.fishPos = { x: 402, y: 300 };
    say(game, 'LEGENDARY TROPHY! 6.84 kg Dawn Arowana — GOLDEN 2x x FRENZY +50% = 3x payday!', 999);
  } else if (shot === 'shop') {
    game.panelTab = 'shop';
    game.spotIndex = 2;
    game.ambient = ambientCast(createSeededRandom(4242), 2, 16);
    cast.phase = 'idle';
    game.fever = 64;
    cast.aim = 0.58; cast.power = 0.46;
    say(game, 'Reef Drop unlocked! Upgrade tackle, then chase the Coral Grouper.', 999);
  }
  return game;
}

export { SPECIES, SPOTS, TACKLE };
