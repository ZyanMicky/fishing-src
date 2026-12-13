// spots.js — the four fishing spots around Sunfall Lagoon.
// Two are open from the first morning; the Reef Drop and the Deep Trench are
// bought with coins earned from the catch log, which is the game's main sink
// beside tackle upgrades. Each spot repaints sky, water and the pier dressing.

export const SPOTS = [
  {
    id: 'sunrise-pier', name: 'Sunrise Pier', short: 'PIER', unlockCost: 0,
    tagline: 'Emberfin & Sunscale under the planks',
    sky: ['#ffd9a0', '#ffb08a', '#ff8f7d'], sun: '#fff3b0',
    water: ['#37c8c3', '#159a9e', '#0b6e7d'], sand: '#f6dfae',
    hill: '#7fb069', hillFar: '#a7c98b', depthLabel: 'shallow shelf',
  },
  {
    id: 'coral-lagoon', name: 'Coral Lagoon', short: 'LAGOON', unlockCost: 0,
    tagline: 'Glass Koi and the Dawn Arowana',
    sky: ['#ffe3b3', '#ffc49b', '#ff9e8a'], sun: '#fff6c9',
    water: ['#2fd4c4', '#12a5a8', '#0a6d84'], sand: '#f9e7bb',
    hill: '#5da271', hillFar: '#93c48d', depthLabel: 'coral garden',
  },
  {
    id: 'reef-drop', name: 'Reef Drop', short: 'REEF', unlockCost: 260,
    tagline: 'Coral Grouper, Storm Eel, big surges',
    sky: ['#ffd2a1', '#ffab8f', '#f78d7d'], sun: '#ffedb0',
    water: ['#25b8c9', '#0e8aa8', '#075a80'], sand: '#eed9a4',
    hill: '#4c8a6d', hillFar: '#7fb08a', depthLabel: 'reef wall',
  },
  {
    id: 'deep-trench', name: 'Deep Trench', short: 'TRENCH', unlockCost: 750,
    tagline: 'Moonbelly, Velvet Ray, the Abyss Levi',
    sky: ['#ffc9a3', '#ff9d8a', '#e87a7d'], sun: '#ffe9a8',
    water: ['#1d9db8', '#0b6f96', '#043d63'], sand: '#dcc491',
    hill: '#3c7563', hillFar: '#679a7e', depthLabel: 'the trench',
  },
];

// Tackle shop catalogue: four upgrade lines, five levels each.
// Effects are read by cast-and-fight.js; prices grow ~x1.9 per level.
export const TACKLE = [
  { id: 'rod',  name: 'Rod',  blurb: 'Longer casts, deeper water',      prices: [40, 80, 150, 280, 500] },
  { id: 'reel', name: 'Reel', blurb: 'Faster retrieve, cooler tension', prices: [40, 80, 150, 280, 500] },
  { id: 'lure', name: 'Lure', blurb: 'Rarer fish notice you',           prices: [55, 110, 200, 380, 680] },
  { id: 'bait', name: 'Bait', blurb: 'Bigger fish, quicker bites',      prices: [35, 70, 135, 250, 450] },
];

// Daily quests rotate by day number; reward lands in coins at completion.
export const QUESTS = [
  { id: 'rare3',   text: 'Catch 3 Rare-or-better fish', target: 3, reward: 120, metric: 'rarePlus' },
  { id: 'catch8',  text: 'Land 8 fish today',           target: 8, reward: 90,  metric: 'caught' },
  { id: 'value300', text: 'Log 300 coins of fish',       target: 300, reward: 110, metric: 'value' },
  { id: 'species4', text: 'Catch 4 different species',   target: 4, reward: 130, metric: 'species' },
  { id: 'heavy',   text: 'Land a fish over 4.0 kg',     target: 1, reward: 140, metric: 'heavy' },
];
