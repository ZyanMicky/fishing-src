// cast-and-fight.js — the hands of the game: charge a cast, watch the bobber,
// strike on the bite, then the tension/stamina fight that decides every catch.
// Scene coordinates are shared with the renderers via SCENE below.

import { rollFish, speciesById } from './species-table.js';
import { freshCast, recordCatch, say, endDay, addFever, frenzyActive } from './game-state.js';

export const SCENE = {
  width: 880, height: 800, panelX: 880,
  waterY: 336, pierDeckY: 330, pierEndX: 300,
  anglerX: 196, rodTipX: 306, rodTipY: 196,
};

export function spawnSplash(game, x, y, count = 16, color = '#ffffff') {
  for (let i = 0; i < count; i++) {
    game.particles.push({
      x, y,
      vx: game.rng.range(-90, 90), vy: game.rng.range(-190, -40),
      life: game.rng.range(0.35, 0.8), maxLife: 0.8,
      size: game.rng.range(2, 5), color, gravity: 520,
    });
  }
}

export function spawnSparkles(game, x, y, count = 18, color = '#ffd166') {
  for (let i = 0; i < count; i++) {
    const a = game.rng.range(0, Math.PI * 2), sp = game.rng.range(30, 150);
    game.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: game.rng.range(0.4, 1.0), maxLife: 1.0,
      size: game.rng.range(2, 4.5), color, gravity: 60,
    });
  }
}

export function addFloater(game, x, y, text, color = '#0b5563') {
  game.floaters.push({ x, y, text, color, life: 1.8 });
}

// ---- input edges -------------------------------------------------------------
export function pressAction(game, audio) {
  const cast = game.cast;
  if (game.dayOver || game.paused || game.helpOpen) return;
  if (cast.phase === 'idle') {
    cast.phase = 'charging';
    cast.power = 0; cast.powerDir = 1; cast.holding = true;
  } else if (cast.phase === 'bite') {
    hookFish(game, audio);
  } else if (cast.phase === 'waiting') {
    // Struck too early: the fish bolts, bobber stays out for another chance.
    say(game, 'Too soon! You yanked the bait away — wait for the !', 2.6);
    cast.approach = 0;
    cast.biteTimer = game.rng.range(1.6, 3.6);
    cast.fish = null;
    if (audio) audio.escape();
  } else if (cast.phase === 'fight') {
    cast.holding = true;
  } else if (cast.phase === 'caught' || cast.phase === 'escaped') {
    cast.phase = 'idle'; cast.fish = null; cast.bobber = null; cast.holding = false;
  }
}

export function releaseAction(game, audio) {
  const cast = game.cast;
  cast.holding = false;
  if (cast.phase === 'charging') launchCast(game, audio);
}

function launchCast(game, audio) {
  const cast = game.cast;
  const rodBonus = game.tackle.rod * 26;
  const aimShift = (cast.aim - 0.5) * 130;
  const landX = Math.min(848, 368 + cast.power * (400 + rodBonus) + aimShift);
  cast.depthBand = cast.power < 0.38 ? 0 : cast.power < 0.74 ? 1 : 2;
  cast.bobber = {
    x: SCENE.rodTipX, y: SCENE.rodTipY, landed: false,
    fromX: SCENE.rodTipX, fromY: SCENE.rodTipY,
    landX, landY: SCENE.waterY + 4, t: 0,
    flight: 0.55 + cast.power * 0.5, depthBand: cast.depthBand,
  };
  cast.phase = 'flying';
  if (audio) audio.cast();
}

function startWaiting(game) {
  const cast = game.cast;
  cast.phase = 'waiting';
  cast.approach = 0;
  cast.fish = null;
  // FEVER FRENZY: the lagoon boils — bites arrive roughly twice as fast.
  cast.biteTimer = Math.max(0.7, (game.rng.range(1.4, 4.2) - game.tackle.bait * 0.28)
    * (frenzyActive(game) ? 0.5 : 1));
}

// Strike timing grades: the bite window is 0.9s. Strike early in it (gold
// ring still wide) for a PERFECT HOOK — the fish starts tired and pays a
// +15 coin bonus when landed. GOOD tires it a little; LATE, not at all.
export function hookGradeFor(biteWindowLeft) {
  if (biteWindowLeft >= 0.62) return 'PERFECT';
  if (biteWindowLeft >= 0.32) return 'GOOD';
  return 'LATE';
}
export const SWEET_LO = 0.35, SWEET_HI = 0.65; // green zone on the tension bar
export function inSweetSpot(cast) {
  return cast.holding && cast.tension >= SWEET_LO && cast.tension <= SWEET_HI;
}

function hookFish(game, audio) {
  const cast = game.cast;
  cast.phase = 'fight';
  cast.holding = false;
  cast.tension = 0.32;
  cast.hookGrade = hookGradeFor(cast.biteWindow);
  cast.stamina = cast.hookGrade === 'PERFECT' ? 0.72 : cast.hookGrade === 'GOOD' ? 0.9 : 1;
  if (cast.hookGrade === 'PERFECT') {
    game.perfectHooks += 1;
    const ignited = addFever(game, 34); // skill is the fastest fever fuel
    addFloater(game, cast.bobber.x, SCENE.waterY - 120,
      ignited ? 'FEVER FRENZY!' : 'PERFECT HOOK! +34 FEVER', '#c2185b');
    spawnSparkles(game, cast.bobber.x, SCENE.waterY - 40, 26, '#ff5d8f');
  }
  cast.distance = Math.max(0.35, Math.min(1, (cast.bobber.x - 320) / 520));
  cast.surging = 0;
  cast.surgeCooldown = game.rng.range(1.4, 2.6);
  cast.leap = 0;
  say(game, `FISH ON! A ${cast.fish.name} (${cast.fish.rarity}) — reel in bursts, ease off on surges!`, 3.4);
  spawnSplash(game, cast.bobber.x, SCENE.waterY, 22);
  if (audio) { audio.hook(); audio.splash(true); }
}

function landFish(game, audio) {
  const cast = game.cast;
  const entry = recordCatch(game, cast.fish, audio);
  cast.phase = 'caught';
  cast.lastCatch = entry;
  cast.resultTimer = 4.2;
  cast.holding = false;
  cast.tension = 0;
  spawnSparkles(game, 430, 300, entry.rarity === 'Legendary' ? 42 : 22,
    entry.rarity === 'Common' ? '#9fd8e8' : '#ffd166');
  if (entry.frenzy || entry.rarity === 'Legendary' || entry.rarity === 'Epic') {
    // Confetti burst in three colours for trophy / frenzy landings.
    for (const color of ['#ff5d8f', '#ffd93c', '#2ee66b']) {
      spawnSparkles(game, 430, 260, 16, color);
    }
  }
  spawnSplash(game, 360, SCENE.waterY, 18);
  addFloater(game, 430, 210, `+${entry.value} coins${entry.golden && entry.frenzy ? ' (3x: GOLDEN x FRENZY)' : entry.frenzy ? ' (FRENZY +50%)' : entry.golden ? ' (GOLDEN 2x)' : ''}`, '#0b7a55');
  if (cast.hookGrade === 'PERFECT') {
    game.coins += 15;
    addFloater(game, 430, 274, 'PERFECT HOOK +15 bonus', '#b3540a');
  }
  if (entry.isPB && !entry.isNew) addFloater(game, 430, 176, 'PERSONAL BEST!', '#b3540a');
  if (entry.comboBonus > 0) {
    addFloater(game, 430, 242, `COMBO x${entry.streak}  +${entry.comboBonus} bonus`, '#b3540a');
  }
  if (entry.isNew) addFloater(game, 430, 176, 'NEW SPECIES!', '#b3540a');
  say(game, `${entry.name} landed — ${entry.kg.toFixed(2)} kg, worth ${entry.value} coins. Caught today: ${game.caughtToday}.`, 4);
  if (audio) audio.catchJingle(entry.rarity);
}

function loseFish(game, audio, reason) {
  const cast = game.cast;
  game.streak = 0; // an escape breaks the combo
  if (!frenzyActive(game)) game.fever = Math.max(0, game.fever - 25); // and cools fever
  cast.phase = 'escaped';
  cast.resultTimer = 2.4;
  cast.holding = false;
  if (cast.fishPos) spawnSplash(game, cast.fishPos.x, SCENE.waterY, 20);
  say(game, reason, 3.4);
  if (audio) { if (reason.includes('snapped')) audio.snap(); else audio.escape(); }
}

// ---- per-frame update ---------------------------------------------------------
export function updateGame(game, dt, audio) {
  if (game.paused || game.helpOpen) return;
  game.time += dt;
  const cast = game.cast;

  for (const p of game.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gravity * dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
  for (const f of game.floaters) { f.life -= dt; f.y -= 34 * dt; }
  game.floaters = game.floaters.filter((f) => f.life > 0);
  for (const swimmer of game.ambient) {
    swimmer.x += swimmer.speed * dt;
    if (swimmer.x > 1.08) swimmer.x = -0.08;
    if (swimmer.x < -0.08) swimmer.x = 1.08;
  }

  // Fever clock: frenzy burns down; an unlit meter slowly cools.
  if (game.frenzyLeft > 0) {
    game.frenzyLeft -= dt;
    if (game.frenzyLeft <= 0) {
      game.frenzyLeft = 0; game.fever = 35;
      say(game, 'Frenzy over — the lagoon settles. Perfect Hooks rebuild fever fastest.', 3);
    }
  } else if (game.fever > 0 && cast.phase !== 'fight') {
    game.fever = Math.max(0, game.fever - dt * 0.8);
  }
  if (!game.dayOver) {
    game.dayTimeLeft -= dt;
    if (game.dayTimeLeft <= 0) {
      game.dayTimeLeft = 0;
      endDay(game, audio);
      return;
    }
  }

  switch (cast.phase) {
    case 'charging': {
      cast.power += cast.powerDir * dt * 1.15;
      if (cast.power >= 1) { cast.power = 1; cast.powerDir = -1; }
      if (cast.power <= 0) { cast.power = 0; cast.powerDir = 1; }
      break;
    }
    case 'flying': {
      const b = cast.bobber;
      b.t += dt / b.flight;
      const t = Math.min(1, b.t);
      b.x = b.fromX + (b.landX - b.fromX) * t;
      b.y = b.fromY + (b.landY - b.fromY) * t - Math.sin(t * Math.PI) * (120 + cast.power * 90);
      if (t >= 1) {
        b.x = b.landX; b.y = b.landY; b.landed = true;
        spawnSplash(game, b.x, SCENE.waterY, 14);
        if (audio) audio.splash(false);
        const depthName = ['surface', 'mid-water', 'the deep'][b.depthBand];
        say(game, `Bobber down in ${depthName}. Watch it… strike on the !`, 2.8);
        startWaiting(game);
      }
      break;
    }
    case 'waiting': {
      cast.biteTimer -= dt;
      if (!cast.fish && cast.biteTimer < 1.5) {
        cast.fish = rollFish(game.rng, game.spotIndex, cast.bobber.depthBand, game.tackle.lure, game.tackle.bait);
      }
      if (cast.fish) {
        cast.approach = Math.min(1, cast.approach + dt * 0.55);
        const species = speciesById(cast.fish.speciesId);
        const targetX = cast.bobber.x - 26;
        const startX = cast.bobber.x - 260;
        cast.fishPos = {
          x: startX + (targetX - startX) * cast.approach,
          y: SCENE.waterY + 66 + species.depth * 92 + Math.sin(game.time * 2.2) * 7,
        };
        if (cast.approach > 0.86 && Math.sin(game.time * 7) > 0.92 && audio) audio.plip();
      }
      if (cast.biteTimer <= 0 && cast.fish) {
        cast.phase = 'bite';
        cast.biteWindow = 0.9;
        spawnSplash(game, cast.bobber.x, SCENE.waterY, 10);
        say(game, 'BITE! Strike now — SPACE or click!', 1.4);
        if (audio) audio.bite();
      }
      break;
    }
    case 'bite': {
      cast.biteWindow -= dt;
      if (cast.bobber) cast.bobber.y = SCENE.waterY + 12 + Math.sin(game.time * 26) * 3;
      if (cast.biteWindow <= 0) {
        say(game, 'It spat the hook — too slow. The bobber is still out…', 2.8);
        if (audio) audio.escape();
        startWaiting(game);
      }
      break;
    }
    case 'fight': updateFight(game, dt, audio); break;
    case 'caught':
    case 'escaped': {
      cast.resultTimer -= dt;
      if (cast.resultTimer <= 0) {
        const keepAim = cast.aim;
        game.cast = freshCast();
        game.cast.aim = keepAim;
        if (game.cast.phase === 'idle' && !game.dayOver) {
          say(game, 'Hold SPACE to charge the next cast. ←/→ or mouse aims.', 2.8);
        }
      }
      break;
    }
    default: break;
  }
}

function updateFight(game, dt, audio) {
  const cast = game.cast;
  const fish = cast.fish;
  const species = speciesById(fish.speciesId);
  const tired = cast.stamina <= 0.02;
  const strength = fish.fight * (tired ? 0.45 : 0.65 + cast.stamina * 0.55);

  // Surge scheduling: the fish lunges, tension spikes, line pays out.
  cast.surgeCooldown -= dt;
  if (cast.surgeCooldown <= 0 && cast.surging <= 0 && !tired) {
    cast.surging = game.rng.range(0.65, 1.15);
    cast.surgeCooldown = game.rng.range(1.8, 3.4) / Math.max(0.5, fish.fight);
    spawnSplash(game, cast.fishPos ? cast.fishPos.x : 600, SCENE.waterY, 12);
    if (audio) audio.splash(false);
  }
  const surging = cast.surging > 0;
  if (surging) cast.surging -= dt;

  if (cast.holding) {
    // Sweet spot: reeling with tension inside the green zone tires the fish
    // twice as fast and pulls it in quicker — skill beats mashing hold.
    const sweet = inSweetSpot(cast);
    const reelSpeed = (0.17 + game.tackle.reel * 0.028) / (0.72 + strength * 0.55);
    cast.distance -= dt * reelSpeed * (surging ? 0.25 : 1) * (sweet ? 1.35 : 1);
    cast.tension += dt * (0.30 * strength + (surging ? 0.42 * strength : 0) - game.tackle.reel * 0.022);
    cast.stamina = Math.max(0, cast.stamina - dt * (0.055 + cast.tension * 0.075) * (sweet ? 2.2 : 1));
    cast.reelTickTimer -= dt;
    if (cast.reelTickTimer <= 0) { cast.reelTickTimer = 0.09; if (audio) audio.reelTick(); }
  } else {
    cast.tension -= dt * 0.62;
    cast.distance += dt * 0.028 * strength + (surging ? dt * 0.075 * strength : 0);
    cast.stamina = Math.max(0, cast.stamina - dt * (surging ? 0.05 : 0.012));
  }
  cast.tension = Math.max(0, Math.min(1.05, cast.tension));
  cast.distance = Math.max(0, Math.min(1.02, cast.distance));

  if (cast.tension > 0.72) {
    cast.creakTimer -= dt;
    if (cast.creakTimer <= 0) { cast.creakTimer = 0.22; if (audio) audio.creak(cast.tension); }
  }

  // Fish position: pulled toward the pier, breaching when close / surging.
  const baseX = 348 + cast.distance * 470;
  const depthY = SCENE.waterY + 58 + species.depth * 88;
  const breach = (cast.distance < 0.62 || surging) && species.depth < 2;
  cast.leap = breach ? Math.max(0, Math.sin(game.time * 3.4)) : Math.max(0, cast.leap - dt * 2);
  cast.fishPos = {
    x: baseX + Math.sin(game.time * (surging ? 9 : 4.5)) * (surging ? 16 : 8),
    y: depthY - cast.leap * (depthY - (SCENE.waterY - 96)) + Math.sin(game.time * 5) * 5,
  };
  if (cast.bobber) { cast.bobber.x = cast.fishPos.x; cast.bobber.y = SCENE.waterY + 4; }
  if (cast.leap > 0.92 && Math.sin(game.time * 3.4 - dt * 3.4) <= 0.92) {
    spawnSplash(game, cast.fishPos.x, SCENE.waterY, 14);
  }

  if (cast.tension >= 1) {
    loseFish(game, audio, `The line snapped! The ${fish.name} keeps your lure. Ease off during surges.`);
  } else if (cast.distance <= 0.015) {
    landFish(game, audio);
  } else if (cast.distance >= 1.01) {
    loseFish(game, audio, `The ${fish.name} ran to the reef and shook free.`);
  }
}

// Depth band label for HUD/readouts.
export function depthBandName(band) {
  return ['SURFACE', 'MID-WATER', 'DEEP'][band] || 'SURFACE';
}
