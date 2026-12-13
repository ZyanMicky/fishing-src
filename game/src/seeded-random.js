// seeded-random.js — deterministic RNG so ?seed= replays the exact same lagoon day.
// mulberry32: tiny, fast, good enough distribution for fish tables and weather sparkle.
export function createSeededRandom(seed) {
  let state = (seed >>> 0) || 2026;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (min, max) => min + next() * (max - min),
    int: (min, max) => Math.floor(min + next() * (max - min + 1)),
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
    // Weighted pick over [{weight, ...}] rows; returns the chosen row.
    weighted(rows) {
      const total = rows.reduce((sum, row) => sum + row.weight, 0);
      let roll = next() * total;
      for (const row of rows) {
        roll -= row.weight;
        if (roll <= 0) return row;
      }
      return rows[rows.length - 1];
    },
    // Bell-ish 0..1 (mean of three rolls) — fish weights cluster near the middle.
    bell: () => (next() + next() + next()) / 3,
  };
}

export function seedFromQuery(search) {
  const params = new URLSearchParams(search || '');
  const raw = Number(params.get('seed'));
  return Number.isFinite(raw) && raw !== 0 ? Math.floor(Math.abs(raw)) : 2026;
}
