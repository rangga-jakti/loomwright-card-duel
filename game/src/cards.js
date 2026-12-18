// LOOMWRIGHT card catalogue: 36 illustrated cards in four thread suits.
// The suits sit on a counter wheel: Warp cuts Weft, Weft drinks Dye,
// Dye stains Knot, Knot binds Warp. Playing a suit that counters the
// rival's last suit deals bonus damage and lights the combo banner.

export const SUITS = {
  warp: { name: 'Warp', color: '#e5484d', deep: '#8f1d2c', counters: 'weft', glyph: 'warp' },
  weft: { name: 'Weft', color: '#12a594', deep: '#065f57', counters: 'dye', glyph: 'weft' },
  dye: { name: 'Dye', color: '#a855f7', deep: '#5b21b6', counters: 'knot', glyph: 'dye' },
  knot: { name: 'Knot', color: '#f5a524', deep: '#92400e', counters: 'warp', glyph: 'knot' },
};

export const SUIT_ORDER = ['warp', 'weft', 'dye', 'knot'];

// kind: plain, draw, mend (heal), pierce (ignore guard), snarl (rival
// loses thread), spool (gain thread), mirror (copy rival last power),
// royal (big finisher with a crown motif).
const RANKS = [
  { rank: 1, cost: 1, power: 2, guard: 1, kind: 'plain', text: 'A quick stitch.' },
  { rank: 2, cost: 1, power: 1, guard: 3, kind: 'plain', text: 'Hold the edge.' },
  { rank: 3, cost: 2, power: 3, guard: 1, kind: 'draw', text: 'Draw a card.' },
  { rank: 4, cost: 2, power: 2, guard: 3, kind: 'mend', text: 'Mend 3 life.' },
  { rank: 5, cost: 3, power: 5, guard: 1, kind: 'plain', text: 'Strike through.' },
  { rank: 6, cost: 3, power: 3, guard: 4, kind: 'snarl', text: 'Rival loses 2 thread.' },
  { rank: 7, cost: 4, power: 6, guard: 2, kind: 'pierce', text: 'Ignores guard.' },
  { rank: 8, cost: 4, power: 4, guard: 5, kind: 'spool', text: 'Gain 2 thread.' },
  { rank: 9, cost: 5, power: 9, guard: 3, kind: 'royal', text: 'The royal pattern.' },
];

const NAMES = {
  warp: ['Warp Sprite', 'Tension Rod', 'Shuttle Runner', 'Heddle Witch', 'Warp Lancer', 'Tangle Baron', 'Shear Saint', 'Loom Mother', 'Queen of Warp'],
  weft: ['Weft Minnow', 'Reed Keeper', 'River Shuttle', 'Mist Weaver', 'Weft Archer', 'Current Dancer', 'Flood Spear', 'Tide Matriarch', 'King of Weft'],
  dye: ['Dye Imp', 'Vat Tender', 'Indigo Fox', 'Madder Alchemist', 'Dye Duelist', 'Violet Trickster', 'Acid Bloom', 'Rainbow Widow', 'Queen of Dye'],
  knot: ['Knot Mouse', 'Loop Guard', 'Sailor Saint', 'Anchor Weaver', 'Knot Boxer', 'Harbour Brute', 'Gordian Blade', 'Net Grandmother', 'King of Knots'],
};

const MOTIFS = {
  warp: ['sprite', 'rod', 'shuttle', 'witch', 'lancer', 'baron', 'shears', 'mother', 'crown'],
  weft: ['minnow', 'reed', 'shuttle', 'mist', 'archer', 'dancer', 'spear', 'matriarch', 'crown'],
  dye: ['imp', 'vat', 'fox', 'alchemist', 'duelist', 'trickster', 'bloom', 'widow', 'crown'],
  knot: ['mouse', 'loop', 'sailor', 'anchor', 'boxer', 'brute', 'blade', 'net', 'crown'],
};

export const CARDS = [];
for (const suit of SUIT_ORDER) {
  RANKS.forEach((r, i) => {
    CARDS.push({
      id: `${suit}-${r.rank}`,
      suit,
      rank: r.rank,
      name: NAMES[suit][i],
      motif: MOTIFS[suit][i],
      cost: r.cost,
      power: r.power,
      guard: r.guard,
      kind: r.kind,
      text: r.text,
    });
  });
}

export function cardById(id) {
  return CARDS.find((c) => c.id === id) || null;
}

export function counters(attackerSuit, defenderSuit) {
  return SUITS[attackerSuit] && SUITS[attackerSuit].counters === defenderSuit;
}

export const SEASONS = [
  { suit: 'warp', name: 'Season of Warp', note: 'Warp cards hit +1' },
  { suit: 'weft', name: 'Season of Weft', note: 'Weft cards hit +1' },
  { suit: 'dye', name: 'Season of Dye', note: 'Dye cards hit +1' },
  { suit: 'knot', name: 'Season of Knot', note: 'Knot cards hit +1' },
];

export const RIVALS = [
  { name: 'Pippa of the Market Stall', title: 'First rival', life: 24, bias: 'weft', hue: '#12a594', ability: 'Draws an extra card each turn.', face: 'pippa' },
  { name: 'Old Bram the Sailor', title: 'Second rival', life: 28, bias: 'knot', hue: '#f5a524', ability: 'Starts with 6 guard.', face: 'bram' },
  { name: 'Sister Violet', title: 'Third rival', life: 30, bias: 'dye', hue: '#a855f7', ability: 'Her Dye cards hit +1.', face: 'violet' },
  { name: 'The Shear Saint', title: 'Fourth rival', life: 32, bias: 'warp', hue: '#e5484d', ability: 'Counters deal +1 more.', face: 'saint' },
  { name: 'Grandmother Loom', title: 'Final rival', life: 36, bias: null, hue: '#f43f5e', ability: 'All suits. Mends 2 each turn.', face: 'grandmother' },
];

export const BOONS = [
  { id: 'thick-thread', name: 'Thick Thread', text: '+6 max life, mend 6 now.' },
  { id: 'gold-spool', name: 'Gold Spool', text: 'Start each duel with +2 thread.' },
  { id: 'sharp-shears', name: 'Sharp Shears', text: 'Your counter hits deal +1 more.' },
  { id: 'wide-loom', name: 'Wide Loom', text: 'Draw 2 cards at duel start.' },
  { id: 'silk-guard', name: 'Silk Guard', text: 'Start each duel with 6 guard.' },
  { id: 'pattern-eye', name: 'Pattern Eye', text: 'Pattern combos mend 2 extra.' },
];
