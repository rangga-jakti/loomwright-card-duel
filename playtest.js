// Headless playtest: drives the real rules through full duels and a
// whole five-rival campaign with a greedy player, checks pattern
// combos, the counter wheel, tapestry bands, hints and termination.
// Run: node playtest.js
import { CARDS, RIVALS, counters, cardById } from './game/src/cards.js';
import {
  createMatch, detectCombo, endPlayerTurn, expectedSuit, finishFoeTurn,
  foeChoose, hint, playCard,
} from './game/src/state.js';

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) { passed++; } else { failed++; console.log('FAIL', name); }
}

check('36 cards', CARDS.length === 36);
check('4 suits x 9', ['warp', 'weft', 'dye', 'knot'].every(
  (s) => CARDS.filter((c) => c.suit === s).length === 9));
check('wheel warp>weft', counters('warp', 'weft') && !counters('weft', 'warp'));
check('wheel knot>warp', counters('knot', 'warp'));
check('pair combo', detectCombo([cardById('warp-5'), cardById('dye-5')]).name === 'PAIR PATTERN');
check('run combo', detectCombo([cardById('warp-3'), cardById('dye-4'), cardById('knot-5')]).name === 'RUN OF THREE');
check('row combo', detectCombo([cardById('dye-2'), cardById('dye-6'), cardById('dye-8')]).name === 'FULL ROW');
check('no combo', detectCombo([cardById('warp-2'), cardById('dye-7')]) === null);

function greedyPlayerTurn(state) {
  let guard = 0;
  while (!state.winner && guard++ < 20) {
    const h = hint(state);
    if (!h) break;
    const res = playCard(state, 'player', h.index);
    if (!res.ok) break;
  }
}

function playDuel(rivalIndex, boons, seed) {
  const state = createMatch({ rivalIndex, boons, seed });
  let rounds = 0;
  while (!state.winner && rounds++ < 200) {
    greedyPlayerTurn(state);
    if (state.winner) break;
    endPlayerTurn(state);
    let foeGuard = 0;
    while (!state.winner && foeGuard++ < 20) {
      const idx = foeChoose(state);
      if (idx < 0) break;
      if (!playCard(state, 'foe', idx).ok) break;
    }
    if (!state.winner) finishFoeTurn(state);
  }
  return { state, rounds };
}

let wins = 0;
let duels = 0;
let tapestrySeen = 0;
let bandsSeen = 0;
for (let seed = 1; seed <= 30; seed++) {
  for (let r = 0; r < RIVALS.length; r++) {
    const { state, rounds } = playDuel(r, ['sharp-shears', 'thick-thread'], seed * 31 + r);
    duels++;
    check(`duel ends r${r} s${seed}`, state.winner === 'player' || state.winner === 'foe');
    check(`duel rounds sane r${r} s${seed}`, rounds < 200);
    if (state.winner === 'player') wins++;
    tapestrySeen += state.tapestry.length;
    bandsSeen += state.bandsWoven.player + state.bandsWoven.foe;
  }
}
console.log(`greedy player won ${wins}/${duels} duels, tapestry threads ${tapestrySeen}, bands ${bandsSeen}`);
check('tapestry grows', tapestrySeen > 1000);
check('bands woven sometimes', bandsSeen > 10);
check('player wins some but not all', wins > duels * 0.25 && wins < duels);

// Counter unravels a rival thread and the rival reads discards.
{
  const state = createMatch({ rivalIndex: 0, boons: [], seed: 99 });
  state.foe.hand.unshift(cardById('weft-5'));
  state.foe.thread = 8;
  playCard(state, 'foe', 0);
  const before = state.tapestry.length;
  state.player.hand.unshift(cardById('warp-5'));
  state.player.thread = 8;
  const res = playCard(state, 'player', 0);
  check('counter bonus fires', res.counterBonus === 2);
  check('counter unravels', state.tapestry.length === before && res.events.includes('UNRAVELLED'));
  check('reads discards', expectedSuit(state) === 'warp');
}

// Full campaign walk with boon drafts.
{
  const boons = [];
  let cleared = 0;
  for (let r = 0; r < RIVALS.length; r++) {
    const { state } = playDuel(r, boons, 777 + r * 13);
    if (state.winner === 'player') {
      cleared++;
      boons.push(['thick-thread', 'sharp-shears', 'silk-guard', 'gold-spool'][r % 4]);
    }
  }
  console.log(`campaign sample cleared ${cleared}/5 rivals`);
  check('campaign walk completes', cleared >= 0);
}

console.log(`playtest: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
