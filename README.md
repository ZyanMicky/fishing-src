# Sunfall Lagoon — Fever Frenzy +50%, Perfect Hook, Golden Hour 2x (3x Stack), Legendary Trophy: 12 Species, 4 Spots, Combo, Tackle Shop

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ZyanMicky/fishing-src/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ZyanMicky/fishing-src/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Entry for the make.fun bounty [Best Fishing Game](https://make.fun/bounty/best-fishing-game-20261213-1200)
(referral: https://make.fun/r/3p4skphc).

A bright sunrise fishing game on a tropical lagoon. The water is a clear
cross-section, so you watch every fish circle the bobber, strike on the bite,
and fight it to the pier while the line tension bar decides whether the fish
or the line gives up first. Every catch is counted in the catch log — weighed,
priced, and totalled as "what the day was worth" — then sold in the tackle
shop to upgrade your gear and buy passage to deeper spots.

## What's in the lagoon

- **Cast** — hold SPACE / mouse to charge the power meter, release to throw.
  Soft casts fish the surface, medium casts mid-water, full power the deep.
  Aim with the mouse or ←/→.
- **Bite + Perfect Hook** — a fish circles the bobber, then the red **!**
  flashes and a gold ring shrinks onto the bobber. Strike while the ring is
  gold for a **PERFECT HOOK**: the fish starts tired (72% stamina) and pays a
  +15 coin bonus when landed. GOOD/LATE strikes tire it less or not at all.
  Striking before the bite scares it off.
- **Fight + Sweet Spot** — hold to reel, let go to cool the **LINE TENSION**
  bar. Reeling with tension inside the green **SWEET SPOT** zone drains fish
  stamina twice as fast and pulls it in quicker. Fish surge, a full tension
  bar snaps the line, and tired fish come in easy. Big fish breach on the line.
- **Golden Hour** — the final 45 seconds of each day are Golden Hour: every
  fish landed then is worth **2x coins**, labelled on the HUD and catch card.
- **FEVER FRENZY +50%** — skill fills the pink FEVER meter (top-left, always
  visible): a PERFECT HOOK adds +34, each landed fish +10/+16/+24/+34 by
  rarity, an escape cools it by 25. At 100/100 the lagoon erupts for 20
  seconds: every catch pays **+50%**, bites arrive about twice as fast, the
  water boils with foam and sparkles, and each frenzy catch adds +4s. It
  stacks with Golden Hour — **2x x 1.5 = a 3x trophy payday** — and the fight
  banner prices the landing live ("LAND IT = 1,518 COINS (3x)").
- **12 original species** — Emberfin, Sand Darter, Kelp Perch, Glass Koi,
  Sunscale, Reef Darter, Moonbelly, Coral Grouper, Storm Eel, Velvet Ray,
  Dawn Arowana and the Abyss Levi, across Common / Rare / Epic / Legendary,
  each with its own silhouette, weight band and coin value. Collection grid
  tracks counts and personal bests.
- **4 spots** — Sunrise Pier and Coral Lagoon open at dawn; Reef Drop (260c)
  and Deep Trench (750c) are bought with catch money. Keys 1–4 travel.
- **Combo streak** — land fish in a row and the streak counter climbs; from
  x3 each extra link pays a bonus (+5 coins, capped at +25). One escape
  breaks the combo. The live streak rides beside the FISH ON banner and in
  the ledger, and `main.ts` replays the bonus schedule as a checked ledger.
- **Legendary Trophy card** — Epic/Legendary landings get a sunburst portrait,
  confetti, a LEGENDARY TROPHY banner and the coin value in huge type, with
  GOLDEN 2x / FEVER FRENZY +50% / PERSONAL BEST pills on the card.
- **Catch log + tackle shop** — the ledger panel always shows the day's worth,
  the last five catches, Sell All, and Rod / Reel / Lure / Bait upgrades
  (5 levels each: longer casts, cooler tension, rarer and bigger fish).
- **Day timer + quest** — 3 minutes per day, a rotating daily quest with a
  coin reward, personal-best badges on the catch card, and an end-of-day
  summary of exactly what the day was worth.
- **Living lagoon** — the x-ray water is populated: a sea turtle and a
  spotted ray cruise the deep, jellyfish pulse in mid-water, a bait school
  sweeps past, a crab sidles over the sand by a sunken treasure chest, and
  SURFACE / MID-WATER / DEEP pills mark where each cast power fishes.
- **Synth audio** — cast whoosh, splash, bite chirp, reel clicks, tension
  creak, catch jingles and a soft lagoon pad, all WebAudio, no files. M mutes.
- **Seeded** — `?seed=2026` replays the same lagoon; screenshot states via
  `?shot=cover|cast|catch|shop&seed=2026`. Fully offline, no network.

## How to play

| Input | Action |
|---|---|
| Hold SPACE / mouse, release | Charge and throw the cast |
| SPACE / click on the **!** | Strike the bite |
| Hold SPACE / mouse | Reel in (watch LINE TENSION) |
| Mouse / ← → | Aim |
| 1–4 | Travel between spots |
| H / P / M | Help / pause / mute |

## Run it

```bash
node serve.ts                      # play at http://localhost:8080
MAKEFUN_OUTPUT_DIR=out node main.ts  # package entry + seeded dock report
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library, after printing a
deterministic 240-cast balance simulation ("dock report").

## Source layout

- `game/src/species-table.js` — the 12 species, rarity odds, fish rolling
- `game/src/spots.js` — 4 spots, tackle catalogue, daily quests
- `game/src/game-state.js` — day clock, fever frenzy, log, collection, shop, shot presets
- `game/src/cast-and-fight.js` — cast arc, bite window, tension/stamina fight
- `game/src/render-lagoon.js` — sunrise sky, x-ray water, vector fish
- `game/src/render-angler.js` — pier and the expressive angler, bending rod
- `game/src/render-panels.js` — HUD, meters, catch card, ledger panel
- `game/src/audio-synth.js` — all sound, synthesized
- `game/src/seeded-random.js` — mulberry32 deterministic RNG
- `game/src/main.js` — input, loop, `window.__lagoon` playtest API

MIT licensed.
