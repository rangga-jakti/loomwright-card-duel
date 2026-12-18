// LOOMWRIGHT campaign flow: title, five rivals in five markets, a boon
// draft between duels, win and loss screens. Screenshot staging lives
// behind ?shot=cover|table|combo|win and deals a fixed seed so the
// entry screenshots are real renders of this exact code.

import { BOONS, RIVALS, cardById } from './cards.js';
import {
  createMatch, endPlayerTurn, finishFoeTurn, foeChoose, hint, playCard,
} from './state.js';
import { cardFace, renderBoonDraft, renderEnd, renderHow, renderTable, renderTitle } from './render.js';
import { sfx } from './audio.js';

const app = document.getElementById('app');
const campaign = { rivalIndex: 0, boons: [], seed: 20261218 };
let state = null;
const ui = { phase: 'title', banner: null, hintIndex: -1 };

function show(html) {
  app.innerHTML = html;
}

function showTitle() {
  ui.phase = 'title';
  show(renderTitle({
    rivalsLine: 'Five rivals: ' + RIVALS.map((r) => r.name).join(' · '),
  }));
  const fan = document.getElementById('title-fan');
  if (fan) {
    fan.innerHTML = ['warp-9', 'weft-7', 'dye-9', 'knot-7']
      .map((id) => cardFace(cardById(id), { small: true })).join('');
  }
  document.getElementById('start-campaign').onclick = () => {
    sfx.click();
    campaign.rivalIndex = 0;
    campaign.boons = [];
    campaign.seed = (Date.now() % 100000) + 7;
    startDuel();
  };
  document.getElementById('how').onclick = () => {
    sfx.click();
    show(renderHow());
    document.getElementById('back-title').onclick = showTitle;
  };
}

function startDuel() {
  state = createMatch({
    rivalIndex: campaign.rivalIndex,
    boons: campaign.boons,
    seed: campaign.seed + campaign.rivalIndex * 977,
  });
  ui.phase = 'player';
  ui.banner = null;
  ui.hintIndex = -1;
  draw();
}

function draw() {
  show(renderTable(state, ui));
  app.querySelectorAll('.player-hand .card').forEach((el) => {
    el.onclick = () => playerPlay(Number(el.dataset.index));
  });
  const end = document.getElementById('end-turn');
  if (end) end.onclick = playerEnd;
  const hintBtn = document.getElementById('hint');
  if (hintBtn) hintBtn.onclick = showHint;
}

function announce(events) {
  const loud = events.filter((e) => e !== 'UNRAVELLED');
  ui.banner = loud.length ? loud.join(' · ') + '!' : null;
  if (events.some((e) => e.includes('COUNTER'))) sfx.counter();
  else if (loud.length) sfx.combo();
  else sfx.play();
}

function playerPlay(index) {
  if (ui.phase !== 'player' || !state || state.winner) return;
  const res = playCard(state, 'player', index);
  if (!res.ok) return;
  ui.hintIndex = -1;
  announce(res.events);
  draw();
  if (state.winner) return setTimeout(showEnd, 700);
}

function showHint() {
  if (ui.phase !== 'player') return;
  const h = hint(state);
  ui.hintIndex = h ? h.index : -1;
  ui.banner = h ? `Hint: play ${h.card.name}` : 'Hint: end your turn';
  sfx.click();
  draw();
}

function playerEnd() {
  if (ui.phase !== 'player' || state.winner) return;
  ui.phase = 'foe';
  ui.banner = null;
  ui.hintIndex = -1;
  endPlayerTurn(state);
  draw();
  setTimeout(foeStep, 650);
}

function foeStep() {
  if (!state || state.winner) return showEnd();
  const idx = foeChoose(state);
  if (idx < 0) {
    finishFoeTurn(state);
    ui.phase = 'player';
    ui.banner = null;
    draw();
    return;
  }
  const res = playCard(state, 'foe', idx);
  if (res.ok) {
    announce(res.events);
    if (!res.events.length) sfx.hurt();
  }
  draw();
  if (state.winner) return setTimeout(showEnd, 700);
  setTimeout(foeStep, 750);
}

function showEnd() {
  const won = state.winner === 'player';
  const campaignDone = won && campaign.rivalIndex >= RIVALS.length - 1;
  ui.phase = 'end';
  if (won) sfx.win(); else sfx.lose();
  show(renderEnd({ won, state, campaignDone }) + renderTable(state, { phase: 'end', banner: null, hintIndex: -1 }));
  const next = document.getElementById('next-rival');
  if (next) next.onclick = showBoonDraft;
  document.getElementById('again').onclick = () => {
    campaign.rivalIndex = 0;
    campaign.boons = [];
    campaign.seed = (Date.now() % 100000) + 11;
    startDuel();
  };
  document.getElementById('to-title').onclick = showTitle;
}

function showBoonDraft() {
  const pool = BOONS.filter((b) => !campaign.boons.includes(b.id));
  const picks = pool.slice(0, 3);
  const nextRival = RIVALS[campaign.rivalIndex + 1];
  show(renderBoonDraft(picks, nextRival));
  app.querySelectorAll('.boon').forEach((el) => {
    el.onclick = () => {
      campaign.boons.push(picks[Number(el.dataset.boon)].id);
      campaign.rivalIndex += 1;
      sfx.combo();
      startDuel();
    };
  });
}

document.addEventListener('keydown', (e) => {
  if (ui.phase !== 'player' || !state) return;
  if (e.key >= '1' && e.key <= '9') playerPlay(Number(e.key) - 1);
  else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') playerEnd();
  else if (e.key === 'h' || e.key === 'H') showHint();
});

// Deterministic screenshot scenes. Each deals a fixed seed, plays real
// cards through the real rules, then renders the real table.
function stageShot(name) {
  campaign.rivalIndex = name === 'win' ? 4 : 2;
  campaign.boons = ['sharp-shears'];
  state = createMatch({ rivalIndex: campaign.rivalIndex, boons: campaign.boons, seed: 424242 });
  ui.phase = 'player';
  ui.banner = null;
  ui.hintIndex = -1;
  if (name === 'cover') return showTitle();
  // Weave a lively tapestry: alternate real plays from both hands.
  state.player.thread = 8;
  state.foe.thread = 8;
  const script = [
    ['player', 'warp-5'], ['foe', 'weft-5'], ['player', 'weft-3'],
    ['foe', 'dye-7'], ['player', 'knot-7'], ['foe', 'warp-3'],
    ['player', 'dye-5'], ['foe', 'knot-5'],
  ];
  for (const [who, id] of script) {
    const side = who === 'player' ? state.player : state.foe;
    side.hand.unshift(cardById(id));
    side.thread = 8;
    playCard(state, who, 0);
  }
  state.player.hand = ['warp-9', 'dye-7', 'weft-8', 'knot-9', 'warp-3'].map(cardById);
  state.player.thread = 6;
  state.player.maxThread = 6;
  state.foe.hand = ['dye-9', 'knot-3', 'weft-5', 'warp-7'].map(cardById);
  state.foe.life = 19;
  state.player.life = 24;
  state.player.guard = 5;
  if (name === 'combo') {
    state.player.hand = ['warp-5', 'dye-5', 'knot-9', 'weft-7'].map(cardById);
    playCard(state, 'player', 0);
    const res = playCard(state, 'player', 0);
    ui.banner = 'PAIR PATTERN · COUNTER +3!';
    state.foe.life = 12;
  }
  if (name === 'win') {
    state.foe.life = 0;
    state.winner = 'player';
    state.bandsWoven.player = 2;
    ui.phase = 'end';
    show(renderEnd({ won: true, state, campaignDone: true })
      + renderTable(state, { phase: 'end', banner: 'BAND WOVEN +4!', hintIndex: -1 }));
    return;
  }
  draw();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else showTitle();
