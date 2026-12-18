// MARIGOLD MARKET — card, patron and charm data (combinatorial, honest counts).
// 216 cards = 4 suits x ranks 1-9 x 6 finishes. Every finish has a real effect
// interpreted in duel.js; every charm changes a number in duel.js.

export const SUITS = [
  { id: 'sun',   name: 'Sun',   shape: 'sun',   color: '#e8890c', soft: '#ffe3ae', deep: '#9a5703' },
  { id: 'river', name: 'River', shape: 'drop',  color: '#0e7c86', soft: '#bfeef0', deep: '#07545c' },
  { id: 'chili', name: 'Chili', shape: 'flame', color: '#e04a38', soft: '#ffd2c4', deep: '#93301f' },
  { id: 'leaf',  name: 'Leaf',  shape: 'leaf',  color: '#4d9b47', soft: '#d3efc8', deep: '#2c5f2a' },
];

export const FINISHES = [
  { id: 'plain',  name: 'Plain',  short: 'steady stall',    effect: 'No trick. Honest power.' },
  { id: 'foil',   name: 'Foil',   short: '+2 power',        effect: '+2 power in its lane.' },
  { id: 'spiced', name: 'Spiced', short: 'burn 2',          effect: 'Burns rival for 2 on play.' },
  { id: 'dewy',   name: 'Dewy',   short: 'heal 2',          effect: 'Heals you 2 on play.' },
  { id: 'woven',  name: 'Woven',  short: 'draw + coin',     effect: 'Draw a card, gain 1 coin.' },
  { id: 'gilded', name: 'Gilded', short: '+3 coins',        effect: 'Gain 3 coins on play.' },
];

// Coin cost 0-3: low ranks are free/cheap, finish adds a little.
export function cardCost(rank, finishIndex) {
  const base = rank <= 3 ? 0 : rank <= 6 ? 1 : rank <= 8 ? 2 : 3;
  const extra = (finishIndex >= 4 && rank >= 7) ? 1 : 0;
  return Math.min(3, base + extra);
}

export function buildAllCards() {
  const cards = [];
  for (let s = 0; s < SUITS.length; s++)
    for (let rank = 1; rank <= 9; rank++)
      for (let f = 0; f < FINISHES.length; f++) {
        cards.push({
          id: `${SUITS[s].id}-${rank}-${FINISHES[f].id}`,
          suit: s, rank, finish: f,
          cost: cardCost(rank, f),
          name: `${FINISHES[f].name} ${SUITS[s].name} ${rank}`,
        });
      }
  return cards; // 4 * 9 * 6 = 216
}

export const ALL_CARDS = buildAllCards();

// 12 market patrons, one per market day. Each favours a suit (+1 power on it),
// bids smarter and starts richer as the days climb. Silhouette + hat differ.
export const PATRONS = [
  { name: 'Pip the Pear Seller',   stall: 'Pear Cart',      suit: 3, skill: 0.15, coins: 2, hue: '#7fb069', hat: 'cap',    skin: '#f2c094', line: 'Sweet pears, sweeter tricks!' },
  { name: 'Mama Saffron',          stall: 'Spice Sacks',    suit: 2, skill: 0.25, coins: 2, hue: '#e04a38', hat: 'scarf',  skin: '#c68642', line: 'Taste the heat, little trader.' },
  { name: 'Old Bimo',              stall: 'River Fish',     suit: 1, skill: 0.32, coins: 3, hue: '#0e7c86', hat: 'brim',   skin: '#a9713f', line: 'The river always collects.' },
  { name: 'Sister Marigold',       stall: 'Flower Arch',    suit: 0, skill: 0.40, coins: 3, hue: '#e8890c', hat: 'crown',  skin: '#f7cf9f', line: 'Every petal has a price.' },
  { name: 'Captain Kopi',          stall: 'Coffee Corner',  suit: 2, skill: 0.47, coins: 3, hue: '#8a5a33', hat: 'cap',    skin: '#8d5524', line: 'Strong brew, stronger bids!' },
  { name: 'Widow Woven',           stall: 'Cloth Row',      suit: 3, skill: 0.54, coins: 4, hue: '#5b8e7d', hat: 'scarf',  skin: '#e8b48c', line: 'I weave, therefore I win.' },
  { name: 'Baron Basket',          stall: 'Basket Tower',   suit: 0, skill: 0.60, coins: 4, hue: '#bc6c25', hat: 'brim',   skin: '#f2c094', line: 'My baskets hold fortunes.' },
  { name: 'Nona Noodle',           stall: 'Noodle Steam',   suit: 1, skill: 0.66, coins: 4, hue: '#d1495b', hat: 'bun',    skin: '#f7cf9f', line: 'Slippery as my noodles!' },
  { name: 'Grandpa Gamelan',       stall: 'Bronze Gongs',   suit: 0, skill: 0.72, coins: 5, hue: '#b08900', hat: 'crown',  skin: '#a9713f', line: 'Hear the gong? That is fate.' },
  { name: 'Madame Monsoon',        stall: 'Umbrella Stand', suit: 1, skill: 0.78, coins: 5, hue: '#30638e', hat: 'brim',   skin: '#c68642', line: 'Rain washes weak bids away.' },
  { name: 'The Chili Twins',       stall: 'Twin Flames',    suit: 2, skill: 0.85, coins: 5, hue: '#c1121f', hat: 'bun',    skin: '#e8b48c', line: 'Double heat, double trouble!' },
  { name: 'Queen of the Market',   stall: 'Golden Pavilion',suit: 0, skill: 0.93, coins: 6, hue: '#9d4edd', hat: 'crown',  skin: '#f2c094', line: 'Bow to the market, challenger.' },
];

// 36 charms = 6 families x 6 tiers. Tier scales the real effect in duel.js.
export const CHARM_FAMILIES = [
  { id: 'sun',   name: 'Sun Charm',   glyph: 'sun',   color: '#e8890c', text: t => `Sun cards +${Math.ceil(t / 2)} power` },
  { id: 'river', name: 'River Charm', glyph: 'drop',  color: '#0e7c86', text: t => `River cards +${Math.ceil(t / 2)} power` },
  { id: 'chili', name: 'Chili Charm', glyph: 'flame', color: '#e04a38', text: t => `Chili cards +${Math.ceil(t / 2)} power` },
  { id: 'leaf',  name: 'Leaf Charm',  glyph: 'leaf',  color: '#4d9b47', text: t => `Leaf cards +${Math.ceil(t / 2)} power` },
  { id: 'coin',  name: 'Coin Charm',  glyph: 'coin',  color: '#b08900', text: t => `+${t} coins each market day` },
  { id: 'heart', name: 'Heart Charm', glyph: 'heart', color: '#d1495b', text: t => `Heal ${t} when you win a lane` },
];

export function buildAllCharms() {
  const charms = [];
  for (let f = 0; f < CHARM_FAMILIES.length; f++)
    for (let tier = 1; tier <= 6; tier++)
      charms.push({ id: `${CHARM_FAMILIES[f].id}-${tier}`, family: f, tier,
        name: `${CHARM_FAMILIES[f].name} ${['I','II','III','IV','V','VI'][tier - 1]}`,
        text: CHARM_FAMILIES[f].text(tier) });
  return charms; // 6 * 6 = 36
}

export const ALL_CHARMS = buildAllCharms();

// Deterministic seeded RNG (mulberry32) so ?seed= replays exactly.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
