// LOOMWRIGHT duel rules. Pure logic, no DOM: the browser renders this
// state and playtest.js drives it headlessly through whole campaigns.

import { CARDS, RIVALS, SEASONS, SUIT_ORDER, counters } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(deck, rng) {
  const d = deck.slice();
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

function buildDeck(bias, rng) {
  // One copy of all 36, plus a second copy of the rival's favoured suit
  // so each rival feels different without hiding cards from the player.
  const base = CARDS.slice();
  if (bias) base.push(...CARDS.filter((c) => c.suit === bias));
  return shuffled(base, rng);
}

function makeSide(life, deck) {
  return {
    life,
    maxLife: life,
    guard: 0,
    thread: 0,
    maxThread: 0,
    hand: [],
    deck,
    discard: [],
    lastSuit: null,
    lastCard: null,
    playedThisTurn: [],
  };
}

export function createMatch({ rivalIndex = 0, boons = [], seed = 1 } = {}) {
  const rival = RIVALS[rivalIndex] || RIVALS[0];
  const rng = makeRng(seed * 7919 + rivalIndex * 131);
  const playerLife = 30 + (boons.includes('thick-thread') ? 6 : 0);
  const state = {
    rivalIndex,
    rival,
    boons: boons.slice(),
    rng,
    turn: 0,
    seasonIndex: Math.floor(rng() * 4),
    player: makeSide(playerLife, buildDeck(null, rng)),
    foe: makeSide(rival.life, buildDeck(rival.bias, rng)),
    log: [],
    winner: null,
    comboBanner: null,
    // Every card played weaves one thread into the tapestry strip in the
    // middle of the table. Threads persist across turns, a counter hit
    // unravels the rival's newest thread, and six threads in a row
    // complete a woven band for bonus damage and mending.
    tapestry: [],
    bandsWoven: { player: 0, foe: 0 },
    discardsSeen: { warp: 0, weft: 0, dye: 0, knot: 0 },
  };
  if (rival.face === 'bram') state.foe.guard = 6;
  if (boons.includes('silk-guard')) state.player.guard = 6;
  drawCards(state, state.player, boons.includes('wide-loom') ? 7 : 5);
  drawCards(state, state.foe, 5);
  startTurn(state, 'player');
  if (boons.includes('gold-spool')) state.player.thread += 2;
  state.log.push(`${rival.name} unrolls her cloth. Your move.`);
  return state;
}

export function season(state) {
  return SEASONS[state.seasonIndex % SEASONS.length];
}

export function drawCards(state, side, n) {
  for (let i = 0; i < n; i++) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) return;
      side.deck = shuffled(side.discard, state.rng);
      side.discard = [];
    }
    if (side.hand.length < 9) side.hand.push(side.deck.pop());
  }
}

function sideOf(state, who) {
  return who === 'player' ? state.player : state.foe;
}
function otherOf(state, who) {
  return who === 'player' ? state.foe : state.player;
}

export function startTurn(state, who) {
  const side = sideOf(state, who);
  state.turn += who === 'player' ? 1 : 0;
  side.maxThread = Math.min(8, side.maxThread + 1);
  side.thread = side.maxThread;
  side.playedThisTurn = [];
  if (state.turn > 1 || who === 'foe') drawCards(state, side, 1);
  if (who === 'foe' && state.rival.face === 'pippa') drawCards(state, side, 1);
  if (who === 'foe' && state.rival.face === 'grandmother') {
    side.life = Math.min(side.maxLife, side.life + 2);
  }
}

// Pattern combos read the cards played this turn: a pair of equal ranks,
// a run of three ranks, or a full row of three cards in one suit.
export function detectCombo(played) {
  if (played.length < 2) return null;
  const ranks = played.map((c) => c.rank);
  const suits = played.map((c) => c.suit);
  const last = played[played.length - 1];
  if (played.length >= 3) {
    const sorted = [...new Set(ranks)].sort((a, b) => a - b);
    for (let i = 0; i + 2 < sorted.length; i++) {
      if (sorted[i + 1] === sorted[i] + 1 && sorted[i + 2] === sorted[i] + 2) {
        return { name: 'RUN OF THREE', damage: 3, mend: 0 };
      }
    }
    if (suits.filter((s) => s === last.suit).length >= 3) {
      return { name: 'FULL ROW', damage: 0, mend: 5 };
    }
  }
  if (ranks.filter((r) => r === last.rank).length >= 2) {
    return { name: 'PAIR PATTERN', damage: 2, mend: 0 };
  }
  return null;
}

function dealDamage(state, who, target, amount, pierce) {
  let left = amount;
  if (!pierce && target.guard > 0) {
    const blocked = Math.min(target.guard, left);
    target.guard -= blocked;
    left -= blocked;
  }
  target.life -= left;
  return left;
}

export function playCard(state, who, handIndex) {
  const side = sideOf(state, who);
  const foe = otherOf(state, who);
  const card = side.hand[handIndex];
  if (!card || state.winner) return { ok: false, why: 'no card' };
  if (card.cost > side.thread) return { ok: false, why: 'not enough thread' };
  side.hand.splice(handIndex, 1);
  side.thread -= card.cost;
  side.playedThisTurn.push(card);

  let power = card.power;
  if (season(state).suit === card.suit) power += 1;
  if (who === 'foe' && state.rival.face === 'violet' && card.suit === 'dye') power += 1;

  let counterBonus = 0;
  if (foe.lastSuit && counters(card.suit, foe.lastSuit)) {
    counterBonus = 2;
    if (who === 'player' && state.boons.includes('sharp-shears')) counterBonus += 1;
    if (who === 'foe' && state.rival.face === 'saint') counterBonus += 1;
  }

  const dealt = dealDamage(state, who, foe, power + counterBonus, card.kind === 'pierce');
  side.guard += card.guard;

  // Weave this card into the tapestry. A counter hit unravels the
  // rival's newest thread before yours lands.
  const events0 = [];
  if (counterBonus) {
    for (let i = state.tapestry.length - 1; i >= 0; i--) {
      if (state.tapestry[i].who !== who) {
        state.tapestry.splice(i, 1);
        events0.push('UNRAVELLED');
        break;
      }
    }
  }
  state.tapestry.push({ who, suit: card.suit, rank: card.rank, name: card.name });
  let bandDealt = 0;
  const mine = state.tapestry.filter((t) => t.who === who).length;
  if (mine > 0 && mine % 6 === 0) {
    state.bandsWoven[who] += 1;
    bandDealt = dealDamage(state, who, foe, 4, true);
    side.life = Math.min(side.maxLife, side.life + 3);
    events0.push('BAND WOVEN +4');
    state.comboBanner = { who, name: 'BAND WOVEN', at: state.turn };
  }

  const events = [...events0];
  if (counterBonus) events.push(`COUNTER +${counterBonus}`);
  if (card.kind === 'draw') drawCards(state, side, 1);
  if (card.kind === 'mend') side.life = Math.min(side.maxLife, side.life + 3);
  if (card.kind === 'snarl') foe.thread = Math.max(0, foe.thread - 2);
  if (card.kind === 'spool') side.thread += 2;
  if (card.kind === 'royal') side.guard += 2;

  const combo = detectCombo(side.playedThisTurn);
  let comboDealt = 0;
  if (combo && !side.comboFired) {
    side.comboFired = true;
    if (combo.damage) comboDealt = dealDamage(state, who, foe, combo.damage, true);
    if (combo.mend) {
      const extra = who === 'player' && state.boons.includes('pattern-eye') ? 2 : 0;
      side.life = Math.min(side.maxLife, side.life + combo.mend + extra);
    }
    events.push(combo.name);
    state.comboBanner = { who, name: combo.name, at: state.turn };
  }

  side.lastSuit = card.suit;
  side.lastCard = card;
  side.discard.push(card);
  if (who === 'player') state.discardsSeen[card.suit] += 1;
  state.log.push(
    `${who === 'player' ? 'You play' : state.rival.name + ' plays'} ${card.name} for ${dealt + comboDealt + bandDealt}.`
  );
  checkWinner(state);
  return { ok: true, card, dealt: dealt + comboDealt + bandDealt, counterBonus, combo, events };
}

export function checkWinner(state) {
  if (state.foe.life <= 0 && state.player.life > 0) state.winner = 'player';
  else if (state.player.life <= 0) state.winner = 'foe';
  return state.winner;
}

export function endPlayerTurn(state) {
  if (state.winner) return;
  state.player.comboFired = false;
  state.seasonIndex += 1;
  startTurn(state, 'foe');
}

export function finishFoeTurn(state) {
  if (state.winner) return;
  state.foe.comboFired = false;
  startTurn(state, 'player');
}

// The rival reads your discards: the suit you have shown most is the one
// she expects, so she favours the suit that counters it, then raw power
// per thread, then guard when she is hurt.
export function foeChoose(state) {
  const foe = state.foe;
  const expected = SUIT_ORDER.reduce((a, b) =>
    state.discardsSeen[a] >= state.discardsSeen[b] ? a : b
  );
  let best = -1;
  let bestScore = -Infinity;
  foe.hand.forEach((card, i) => {
    if (card.cost > foe.thread) return;
    let score = card.power * 2 + card.guard - card.cost;
    if (counters(card.suit, expected)) score += 3;
    if (state.player.lastSuit && counters(card.suit, state.player.lastSuit)) score += 5;
    if (season(state).suit === card.suit) score += 2;
    if (foe.life < foe.maxLife / 3) score += card.guard * 1.5;
    if (card.kind === 'mend' && foe.life < foe.maxLife / 2) score += 4;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

export function expectedSuit(state) {
  return SUIT_ORDER.reduce((a, b) =>
    state.discardsSeen[a] >= state.discardsSeen[b] ? a : b
  );
}

// Hint search: try every affordable card and every follow-up pair, score
// the line by damage, guard and combo, and name the best first play.
export function hint(state) {
  const p = state.player;
  let best = null;
  p.hand.forEach((card, i) => {
    if (card.cost > p.thread) return;
    let score = card.power * 2 + card.guard;
    if (state.foe.lastSuit && counters(card.suit, state.foe.lastSuit)) score += 4;
    if (season(state).suit === card.suit) score += 2;
    p.hand.forEach((other, j) => {
      if (j === i || card.cost + other.cost > p.thread) return;
      const combo = detectCombo([...p.playedThisTurn, card, other]);
      if (combo) score += combo.damage * 2 + combo.mend;
    });
    if (!best || score > best.score) best = { index: i, card, score };
  });
  return best;
}
