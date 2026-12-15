// The 12 biomes of MENDWRECK. Each biome is a palette, three rows of object kinds
// (sky / middle / ground) and one kind of ambient weather. 12 biomes x 3 modes x
// 3 difficulty tiers = 108 distinct boards before the seed even matters, and every
// seed re-rolls placement, colours and which objects lie.
export const BIOMES = [
  { name: 'Harbor Dawn', sky: ['#ffd9a0', '#ff9e7d', '#7ec8e3'], hill: '#5b8a72', ground: '#3f6d5a', water: '#2e7fa8', ambient: 'gulls',
    skyRow: ['cloud', 'sun', 'kite', 'balloon', 'cloud'], midRow: ['boat', 'lighthouse', 'house', 'boat', 'lamp'], groundRow: ['flower', 'cat', 'mushroom', 'flower', 'fence', 'cat'] },
  { name: 'Pine Village', sky: ['#bfe3ff', '#8ec9ee', '#e8f6ff'], hill: '#4a7c59', ground: '#35604a', water: null, ambient: 'petals',
    skyRow: ['cloud', 'sun', 'bird', 'cloud', 'kite'], midRow: ['house', 'pine', 'windmill', 'pine', 'house'], groundRow: ['mushroom', 'flower', 'fence', 'cat', 'flower', 'lamp'] },
  { name: 'Desert Oasis', sky: ['#ffe6b3', '#ffc98a', '#ff9d76'], hill: '#e0a458', ground: '#c98a3f', water: '#3fa7c4', ambient: 'dust',
    skyRow: ['sun', 'cloud', 'bird', 'balloon', 'cloud'], midRow: ['cactus', 'house', 'palm', 'cactus', 'lamp'], groundRow: ['flower', 'cat', 'fence', 'flower', 'mushroom', 'cat'] },
  { name: 'Snow Market', sky: ['#dfe9ff', '#b9cdf2', '#f4f8ff'], hill: '#aebfe0', ground: '#e8eefb', water: null, ambient: 'snow',
    skyRow: ['cloud', 'moon', 'star', 'cloud', 'star'], midRow: ['house', 'pine', 'lamp', 'house', 'snowman'], groundRow: ['snowman', 'lamp', 'cat', 'flower', 'fence', 'mushroom'] },
  { name: 'Mushroom Hollow', sky: ['#2c2150', '#4a3577', '#7a5aa8'], hill: '#3c5a4a', ground: '#2c4638', water: null, ambient: 'fireflies',
    skyRow: ['moon', 'star', 'star', 'cloud', 'star'], midRow: ['mushroom', 'pine', 'house', 'mushroom', 'lamp'], groundRow: ['mushroom', 'flower', 'cat', 'mushroom', 'flower', 'lantern'] },
  { name: 'Rooftop Cats', sky: ['#ffb37d', '#ff7e8a', '#8a5aa8'], hill: '#5a4a7a', ground: '#463a63', water: null, ambient: 'petals',
    skyRow: ['moon', 'cloud', 'star', 'kite', 'cloud'], midRow: ['house', 'house', 'lamp', 'house', 'windmill'], groundRow: ['cat', 'cat', 'lantern', 'cat', 'flower', 'cat'] },
  { name: 'Coral Reef', sky: ['#7fe0d4', '#3fb8c9', '#1f7fa8'], hill: '#2a8a9a', ground: '#e8d9a8', water: '#2a9ac4', ambient: 'bubbles',
    skyRow: ['fish', 'fish', 'bubble', 'fish', 'bubble'], midRow: ['coral', 'boat', 'coral', 'fish', 'coral'], groundRow: ['coral', 'flower', 'mushroom', 'coral', 'cat', 'flower'] },
  { name: 'Autumn Orchard', sky: ['#ffd9a8', '#ffb37d', '#e88a6a'], hill: '#a86a3f', ground: '#8a5a33', water: null, ambient: 'leaves',
    skyRow: ['cloud', 'sun', 'bird', 'kite', 'cloud'], midRow: ['tree', 'house', 'tree', 'windmill', 'tree'], groundRow: ['pumpkin', 'mushroom', 'fence', 'pumpkin', 'cat', 'flower'] },
  { name: 'Lantern Festival', sky: ['#1f1a4a', '#3a2a6a', '#6a3a7a'], hill: '#2c3a5a', ground: '#24304a', water: '#2a4a7a', ambient: 'fireflies',
    skyRow: ['lantern', 'moon', 'lantern', 'star', 'lantern'], midRow: ['house', 'lamp', 'house', 'tree', 'house'], groundRow: ['lantern', 'cat', 'flower', 'lantern', 'fence', 'lantern'] },
  { name: 'Crystal Cave', sky: ['#241a3f', '#3a2a5f', '#5a3a7f'], hill: '#3a3050', ground: '#2c243f', water: null, ambient: 'sparkles',
    skyRow: ['star', 'crystal', 'star', 'moon', 'star'], midRow: ['crystal', 'mushroom', 'crystal', 'lamp', 'crystal'], groundRow: ['crystal', 'flower', 'cat', 'crystal', 'mushroom', 'lantern'] },
  { name: 'Farm Dusk', sky: ['#ffc98a', '#ff9d7d', '#c97a9a'], hill: '#7a9a4a', ground: '#5f7f3a', water: null, ambient: 'fireflies',
    skyRow: ['sun', 'cloud', 'bird', 'balloon', 'cloud'], midRow: ['windmill', 'house', 'tree', 'house', 'lamp'], groundRow: ['pumpkin', 'fence', 'flower', 'cat', 'fence', 'mushroom'] },
  { name: 'Star Observatory', sky: ['#141a3f', '#24305f', '#3a4a7f'], hill: '#2c3a4a', ground: '#22303f', water: null, ambient: 'stars',
    skyRow: ['moon', 'star', 'star', 'star', 'kite'], midRow: ['house', 'pine', 'lamp', 'house', 'pine'], groundRow: ['cat', 'lantern', 'flower', 'cat', 'fence', 'mushroom'] },
];

// The 8 ways a panel can lie about an object. Every difference uses exactly one.
export const LIE_KINDS = ['recolour', 'vanish', 'appear', 'flip', 'resize', 'shift', 'detail', 'lamplit'];

// 3 modes: the twist mode, the classic finite board, and the dusk race.
export const MODES = [
  { id: 'mendwreck', label: 'MENDWRECK', blurb: 'every mend breaks something else — chase 12 mends, or BANK your streak' },
  { id: 'classic', label: 'CLASSIC', blurb: 'a finite board: find them all, nothing new breaks' },
  { id: 'nightfall', label: 'NIGHTFALL', blurb: 'each mend dims the light — finish before dark' },
];

export const TIERS = [
  { id: 'cozy', label: 'COZY', diffs: 7, seconds: 120, quota: 10 },
  { id: 'keen', label: 'KEEN', diffs: 9, seconds: 100, quota: 12 },
  { id: 'hawk', label: 'HAWK', diffs: 12, seconds: 85, quota: 15 },
];
