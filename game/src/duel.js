// MARIGOLD MARKET — pure duel rules + patron AI. No DOM: Node can import
// this file to simulate whole duels (see verify.mjs).
//
// A duel: both traders have 24 hearts and a 6-card hand, face-up.
// You play a card into one of 3 stall lanes (paying its coin cost);
// the patron answers with the card shown in their intent bubble.
// When both sides of a lane are filled, higher power wins the lane:
// the loser loses hearts equal to the power gap (min 1), the winner
// pockets coins. Combos (same-suit chain / rising run / pair) add power.
// Season trump suit rotates daily and adds +2. First to 0 hearts falls.

import { ALL_CARDS, ALL_CHARMS, PATRONS, SUITS, makeRng, shuffled } from './cards.js';

export const MAX_HP = 24;
export const HAND_SIZE = 6;
export const LANE_COUNT = 3;

function makeSide(deck, coins) {
  return { hp: MAX_HP, coins, deck, hand: [], discard: [], history: [], fatigue: 0, lanesWon: 0 };
}

export function createDuel(seed, patronIndex, ownedCharmIds = []) {
  const rng = makeRng(seed * 7919 + patronIndex * 104729 + 13);
  const patron = PATRONS[patronIndex];
  const pool = shuffled(ALL_CARDS, rng);
  const player = makeSide(pool.slice(0, 108), 4);
  const rival = makeSide(pool.slice(108), patron.coins);
  const charms = ownedCharmIds
    .map(id => ALL_CHARMS.find(c => c.id === id)).filter(Boolean);
  // Coin charms pay out at the start of each market day.
  for (const c of charms) if (c.family === 4) player.coins += c.tier;
  const state = {
    seed, patronIndex, patron, rng,
    trump: patronIndex % SUITS.length,
    player, rival, charms,
    lanes: Array.from({ length: LANE_COUNT }, () => ({ player: null, rival: null, flash: 0 })),
    turn: 1, phase: 'play', // play | won | lost
    banner: '', bannerKind: '', lastEvent: '', comboText: '',
    intent: null, score: 0, tricks: 0,
  };
  drawUp(state, 'player'); drawUp(state, 'rival');
  planIntent(state);
  return state;
}

export function drawUp(state, who) {
  const side = state[who];
  while (side.hand.length < HAND_SIZE) {
    if (!side.deck.length) {
      if (!side.discard.length) break;
      side.deck = shuffled(side.discard, state.rng);
      side.discard = [];
      side.fatigue += 1;
      side.hp -= side.fatigue; // reshuffle fatigue keeps duels finite
    }
    side.hand.push(side.deck.pop());
  }
}

// Combo from the side's recent plays + the card about to be played.
export function comboFor(side, card) {
  const h = side.history;
  const prev = h[h.length - 1], prev2 = h[h.length - 2];
  if (prev && prev2 && prev.suit === card.suit && prev2.suit === card.suit)
    return { name: 'SUIT CHAIN ×3', bonus: 4 };
  if (prev && prev2 && card.rank === prev.rank + 1 && prev.rank === prev2.rank + 1)
    return { name: 'RISING RUN', bonus: 3 };
  if (prev && prev.rank === card.rank)
    return { name: 'PAIR!', bonus: 2 };
  if (prev && prev.suit === card.suit)
    return { name: 'SUIT CHAIN ×2', bonus: 2 };
  return { name: '', bonus: 0 };
}

export function charmPowerBonus(state, who, card) {
  if (who !== 'player') return 0;
  let bonus = 0;
  for (const c of state.charms)
    if (c.family === card.suit) bonus += Math.ceil(c.tier / 2);
  return bonus;
}

export function cardPower(state, who, card, comboBonus = 0) {
  let power = card.rank + comboBonus + charmPowerBonus(state, who, card);
  if (card.finish === 1) power += 2;                    // Foil
  if (card.suit === state.trump) power += 2;            // season trump
  if (who === 'rival' && card.suit === state.patron.suit) power += 1;
  // Later patrons bid harder across the board (days 5-8: +1, days 9-12: +2),
  // shown honestly in the intent bid so the player can still counter.
  if (who === 'rival') power += state.patronIndex >= 8 ? 2 : state.patronIndex >= 4 ? 1 : 0;
  return power;
}

function applyFinish(state, who, card) {
  const me = state[who], foe = state[who === 'player' ? 'rival' : 'player'];
  if (card.finish === 2) foe.hp -= 2;                                   // Spiced burn
  if (card.finish === 3) me.hp = Math.min(MAX_HP, me.hp + 2);           // Dewy heal
  if (card.finish === 4) { me.coins += 1; if (me.deck.length) me.hand.push(me.deck.pop()); } // Woven
  if (card.finish === 5) me.coins += 3;                                 // Gilded
}

function checkEnd(state) {
  if (state.phase !== 'play') return;
  if (state.rival.hp <= 0 && state.player.hp > 0) state.phase = 'won';
  else if (state.player.hp <= 0) state.phase = 'lost';
  else if (state.rival.hp <= 0) state.phase = 'won';
}

// The patron's readable intent: the exact card they will answer with,
// its suit and bid, shown in the bubble before you commit.
export function planIntent(state) {
  const rival = state.rival;
  const affordable = rival.hand.filter(c => c.cost <= rival.coins);
  const choices = affordable.length ? affordable : rival.hand;
  if (!choices.length) { state.intent = null; return; }
  const skill = state.patron.skill;
  let pick;
  const fullPower = c => cardPower(state, 'rival', c, comboFor(rival, c).bonus);
  if (state.rng() < skill) {
    // Skilled patrons bid efficiently: strong power per coin, trump-aware.
    pick = choices.slice().sort((a, b) =>
      (fullPower(b) - b.cost * 1.6) - (fullPower(a) - a.cost * 1.6))[0];
  } else {
    pick = choices[Math.floor(state.rng() * choices.length)];
  }
  // Bid shown = exact power the card will land with, combo included.
  state.intent = { cardId: pick.id, suit: pick.suit, bid: fullPower(pick) };
}

function rivalAnswer(state, laneIndex) {
  const rival = state.rival;
  let idx = rival.hand.findIndex(c => state.intent && c.id === state.intent.cardId);
  if (idx < 0 || rival.hand[idx].cost > rival.coins) {
    idx = rival.hand.findIndex(c => c.cost <= rival.coins);
  }
  if (idx < 0) { // cannot afford anything: haggle for coins, lane stays open
    rival.coins += 3;
    state.lastEvent = `${state.patron.name} haggles (+3 coins)`;
    return null;
  }
  return placeCard(state, 'rival', idx, laneIndex);
}

function placeCard(state, who, handIndex, laneIndex) {
  const side = state[who];
  const card = side.hand[handIndex];
  side.hand.splice(handIndex, 1);
  side.coins -= card.cost;
  const combo = comboFor(side, card);
  const placed = { card, power: cardPower(state, who, card, combo.bonus), combo: combo.name };
  state.lanes[laneIndex][who] = placed;
  side.history.push(card);
  if (side.history.length > 6) side.history.shift();
  applyFinish(state, who, card);
  if (combo.name) { state.comboText = combo.name; state.banner = combo.name; state.bannerKind = 'combo'; }
  return placed;
}

function resolveLane(state, laneIndex) {
  const lane = state.lanes[laneIndex];
  if (!lane.player || !lane.rival) return null;
  const gap = lane.player.power - lane.rival.power;
  let result;
  if (gap > 0) {
    state.rival.hp -= Math.max(1, gap);
    state.player.coins += 2; state.player.lanesWon++; state.score += gap * 10 + 25;
    for (const c of state.charms) if (c.family === 5)
      state.player.hp = Math.min(MAX_HP, state.player.hp + c.tier);
    result = { winner: 'player', gap };
    state.banner = `LANE ${laneIndex + 1} YOURS! −${Math.max(1, gap)} hearts`;
    state.bannerKind = 'win';
  } else if (gap < 0) {
    state.player.hp -= Math.max(1, -gap);
    state.rival.coins += 2; state.rival.lanesWon++;
    result = { winner: 'rival', gap };
    state.banner = `${state.patron.name} takes lane ${laneIndex + 1}!`;
    state.bannerKind = 'lose';
  } else {
    state.player.coins += 1; state.rival.coins += 1;
    result = { winner: 'tie', gap: 0 };
    state.banner = `Lane ${laneIndex + 1} tied — coins split`;
    state.bannerKind = 'tie';
  }
  // Keep the resolved trick visible in its lane until the next play,
  // so the table always shows the last exchange and who took it.
  state.lastTrick = { lane: laneIndex, player: lane.player, rival: lane.rival,
    winner: result.winner };
  state.player.discard.push(lane.player.card);
  state.rival.discard.push(lane.rival.card);
  lane.player = null; lane.rival = null; lane.flash = 1;
  state.tricks++;
  return result;
}

// One full exchange: player card -> patron answer -> lane resolves.
export function playExchange(state, handIndex, laneIndex) {
  if (state.phase !== 'play') return { ok: false, why: 'duel over' };
  const card = state.player.hand[handIndex];
  if (!card) return { ok: false, why: 'no card' };
  if (state.lanes[laneIndex].player) return { ok: false, why: 'lane busy' };
  if (card.cost > state.player.coins) return { ok: false, why: 'not enough coins' };
  state.banner = ''; state.comboText = ''; state.lastTrick = null;
  const mine = placeCard(state, 'player', handIndex, laneIndex);
  checkEnd(state);
  let answer = null, result = null;
  if (state.phase === 'play') {
    answer = rivalAnswer(state, laneIndex);
    if (answer) result = resolveLane(state, laneIndex);
  }
  // Round income + refill, then the patron shows the next intent.
  state.player.coins = Math.min(12, state.player.coins + 2);
  state.rival.coins = Math.min(12, state.rival.coins + 2);
  drawUp(state, 'player'); drawUp(state, 'rival');
  state.turn++;
  checkEnd(state);
  if (state.phase === 'play') planIntent(state);
  return { ok: true, mine, answer, result };
}

// Haggle instead of playing: gain coins, patron still shows intent.
export function haggle(state) {
  if (state.phase !== 'play') return { ok: false };
  state.player.coins = Math.min(12, state.player.coins + 3);
  state.banner = 'You haggle: +3 coins'; state.bannerKind = 'tie';
  state.turn++;
  planIntent(state);
  return { ok: true };
}

// Greedy AI for the player seat, used by the Node simulation proof.
export function chooseAiMove(state) {
  const p = state.player;
  const intentBid = state.intent ? state.intent.bid : 0;
  let best = null;
  for (let i = 0; i < p.hand.length; i++) {
    const card = p.hand[i];
    if (card.cost > p.coins) continue;
    const combo = comboFor(p, card);
    const power = cardPower(state, 'player', card, combo.bonus);
    // Prefer the cheapest card that beats the shown bid; else dump cheap.
    const score = power > intentBid
      ? 100 - card.cost * 8 - (power - intentBid)
      : power - card.cost * 2;
    if (!best || score > best.score) best = { handIndex: i, laneIndex: state.turn % LANE_COUNT, score };
  }
  return best;
}

export function simulateDuel(seed, patronIndex, ownedCharmIds = []) {
  const state = createDuel(seed, patronIndex, ownedCharmIds);
  let guard = 0;
  while (state.phase === 'play' && guard++ < 400) {
    const move = chooseAiMove(state);
    if (!move) { haggle(state); continue; }
    const r = playExchange(state, move.handIndex, move.laneIndex);
    if (!r.ok) haggle(state);
  }
  return { phase: state.phase, turns: state.turn,
    playerHp: state.player.hp, rivalHp: state.rival.hp, score: state.score };
}
