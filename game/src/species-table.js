// species-table.js — the 12 original species of Sunfall Lagoon.
// Every species carries its own silhouette paint (body/belly/fin/stripe), a weight
// band, a coin value per kilo, fight strength, and which spots/depths it haunts.
// Rarity colours are shared by the catch card, the log and the collection grid.

export const RARITIES = {
  Common:    { color: '#5b7a8c', chip: '#dcebf2', weight: 100 },
  Rare:      { color: '#1d7fd1', chip: '#d6ecff', weight: 34 },
  Epic:      { color: '#8b3fd9', chip: '#efdcff', weight: 11 },
  Legendary: { color: '#d98a00', chip: '#ffedbe', weight: 3 },
};

// depth: 0 = surface skimmer, 1 = mid-water, 2 = deep. Cast power picks the band:
// a soft cast lands shallow near the pier, a full-power cast sinks into the deep.
export const SPECIES = [
  { id: 'emberfin',    name: 'Emberfin',       rarity: 'Common',    kg: [0.2, 1.4],  coinsPerKg: 9,   fight: 0.35, depth: 0, spots: [0, 1],
    paint: { body: '#ff8a4c', belly: '#ffd9a8', fin: '#e85d2a', stripe: '#c7431d' }, shape: 'round',
    blurb: 'Warm as a coal at dawn; schools under the pier planks.' },
  { id: 'sand-darter', name: 'Sand Darter',    rarity: 'Common',    kg: [0.1, 0.8],  coinsPerKg: 11,  fight: 0.30, depth: 0, spots: [0, 1],
    paint: { body: '#e8cf8f', belly: '#fff3d0', fin: '#c9a854', stripe: '#a8832f' }, shape: 'slim',
    blurb: 'Darts over bright sand, gone before the ripple settles.' },
  { id: 'kelp-perch',  name: 'Kelp Perch',     rarity: 'Common',    kg: [0.4, 2.2],  coinsPerKg: 10,  fight: 0.45, depth: 1, spots: [0, 1, 2],
    paint: { body: '#4fae62', belly: '#d8f2c8', fin: '#2e7d46', stripe: '#1f5c33' }, shape: 'round',
    blurb: 'A green landlord of the kelp beds; bites first, thinks later.' },
  { id: 'glass-koi',   name: 'Glass Koi',      rarity: 'Rare',      kg: [0.6, 3.0],  coinsPerKg: 26,  fight: 0.55, depth: 0, spots: [1],
    paint: { body: '#bfe9f5', belly: '#ffffff', fin: '#7fcbe0', stripe: '#ff7d9c' }, shape: 'koi',
    blurb: 'So clear you can watch its heart beat like a tiny lantern.' },
  { id: 'sunscale',    name: 'Sunscale',       rarity: 'Rare',      kg: [0.8, 3.6],  coinsPerKg: 24,  fight: 0.60, depth: 0, spots: [0, 1],
    paint: { body: '#ffc93c', belly: '#fff0b3', fin: '#f09a1d', stripe: '#d97b06' }, shape: 'round',
    blurb: 'Scales catch first light and throw it back in coins of glare.' },
  { id: 'reef-darter', name: 'Reef Darter',    rarity: 'Rare',      kg: [0.5, 2.4],  coinsPerKg: 28,  fight: 0.70, depth: 1, spots: [1, 2],
    paint: { body: '#2ec4b6', belly: '#d2fff6', fin: '#159a8c', stripe: '#0b6e63' }, shape: 'slim',
    blurb: 'A teal arrow between coral heads; hook fast or not at all.' },
  { id: 'moonbelly',   name: 'Moonbelly',      rarity: 'Rare',      kg: [1.0, 4.5],  coinsPerKg: 22,  fight: 0.65, depth: 2, spots: [2, 3],
    paint: { body: '#7d8fd4', belly: '#f4f6ff', fin: '#5568b8', stripe: '#3c4c96' }, shape: 'round',
    blurb: 'Rises from the trench with a pale belly like a second moon.' },
  { id: 'coral-grouper', name: 'Coral Grouper', rarity: 'Epic',     kg: [2.5, 9.0],  coinsPerKg: 34,  fight: 0.95, depth: 1, spots: [2],
    paint: { body: '#e4572e', belly: '#ffb59d', fin: '#b23a1a', stripe: '#7e2712' }, shape: 'grouper',
    blurb: 'A reef boulder with opinions. Surges like a dropped anchor.' },
  { id: 'storm-eel',   name: 'Storm Eel',      rarity: 'Epic',      kg: [1.5, 6.5],  coinsPerKg: 38,  fight: 1.05, depth: 2, spots: [2, 3],
    paint: { body: '#3d5a80', belly: '#a9c6e8', fin: '#98c1d9', stripe: '#e0fbfc' }, shape: 'eel',
    blurb: 'Crackles faintly when it turns. The line hums before it runs.' },
  { id: 'velvet-ray',  name: 'Velvet Ray',     rarity: 'Epic',      kg: [3.0, 11.0], coinsPerKg: 32,  fight: 0.90, depth: 2, spots: [1, 3],
    paint: { body: '#6d597a', belly: '#e8dff2', fin: '#8a739c', stripe: '#b56576' }, shape: 'ray',
    blurb: 'Glides the lagoon floor like a slow purple carpet.' },
  { id: 'dawn-arowana', name: 'Dawn Arowana',  rarity: 'Legendary', kg: [2.0, 7.5],  coinsPerKg: 90,  fight: 1.25, depth: 0, spots: [1, 2],
    paint: { body: '#f4b942', belly: '#fff3cf', fin: '#e07a2f', stripe: '#b34a12' }, shape: 'koi',
    blurb: 'Gold armour, red fins — the lagoon only lends it out at sunrise.' },
  { id: 'abyss-levi',  name: 'Abyss Levi',     rarity: 'Legendary', kg: [8.0, 22.0], coinsPerKg: 75,  fight: 1.45, depth: 2, spots: [3],
    paint: { body: '#233d5c', belly: '#7fa8c9', fin: '#3e6b96', stripe: '#ffd166' }, shape: 'grouper',
    blurb: 'The trench keeps one old giant. Today it might keep your lure instead.' },
];

export const speciesById = (id) => SPECIES.find((s) => s.id === id);

// Roll one fish for a spot + depth band. Lure level shifts rarity odds upward;
// bait level widens the weight band toward trophy sizes.
export function rollFish(rng, spotIndex, depthBand, lureLevel = 0, baitLevel = 0) {
  const pool = SPECIES.filter((s) => s.spots.includes(spotIndex));
  const rows = pool.map((s) => {
    let weight = RARITIES[s.rarity].weight;
    if (s.depth === depthBand) weight *= 2.6;          // right depth: much likelier
    else if (Math.abs(s.depth - depthBand) === 2) weight *= 0.35;
    if (s.rarity === 'Rare') weight *= 1 + lureLevel * 0.18;
    if (s.rarity === 'Epic') weight *= 1 + lureLevel * 0.30;
    if (s.rarity === 'Legendary') weight *= 1 + lureLevel * 0.45;
    return { species: s, weight };
  });
  const { species } = rng.weighted(rows);
  const sizeRoll = Math.min(1, rng.bell() + baitLevel * 0.03);
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * sizeRoll;
  const value = Math.max(2, Math.round(kg * species.coinsPerKg));
  return {
    speciesId: species.id,
    name: species.name,
    rarity: species.rarity,
    kg: Math.round(kg * 100) / 100,
    value,
    fight: species.fight * (0.75 + sizeRoll * 0.6),
    sizeRoll,
  };
}

// Ambient (non-hooked) swimmers for the x-ray water: spot locals at their depth.
export function ambientCast(rng, spotIndex, count = 13) {
  const pool = SPECIES.filter((s) => s.spots.includes(spotIndex));
  const swimmers = [];
  for (let i = 0; i < count; i++) {
    const species = pool[i % pool.length];
    swimmers.push({
      species,
      x: (i + 0.5) / count + rng.range(-0.035, 0.035),
      depth: species.depth,
      speed: rng.range(0.008, 0.03) * (rng.chance(0.5) ? 1 : -1),
      scale: rng.range(0.68, 1.18) * (species.rarity === 'Legendary' ? 1.45 : 1),
      phase: rng.range(0, Math.PI * 2),
      lane: rng.range(-26, 26),
    });
  }
  return swimmers;
}
