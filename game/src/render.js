// LOOMWRIGHT table rendering. The centre of the table is a bright linen
// tapestry: every card either duellist plays becomes a coloured thread
// woven into the strip, so the cloth itself is the scoreboard. Player
// hand sits large at the bottom, rival hand and portrait at the top,
// life totals and thread pips always visible.

import { SUITS, SUIT_ORDER } from './cards.js';
import { cardArt, cardBack, portrait, suitGlyph, titleLoom } from './art.js';
import { expectedSuit, season } from './state.js';

export function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function cardFace(card, { playable = false, hinted = false, index = -1, small = false } = {}) {
  const suit = SUITS[card.suit];
  return `<button class="card ${playable ? 'playable' : ''} ${hinted ? 'hinted' : ''} ${small ? 'small' : ''}"
      style="--suit:${suit.color};--deep:${suit.deep}" data-index="${index}"
      aria-label="${esc(card.name)}, cost ${card.cost}, power ${card.power}, guard ${card.guard}">
    <span class="card-top">
      <span class="rank">${card.rank}</span>
      <span class="card-suit">${suitGlyph(card.suit, 24)}<b>${suit.name}</b></span>
      <span class="cost" title="Thread cost">${card.cost}</span>
    </span>
    ${cardArt(card)}
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-text">${esc(card.text)}</span>
    <span class="card-stats">
      <span class="stat power" title="Power">⚔ ${card.power}</span>
      <span class="stat guard" title="Guard">🛡 ${card.guard}</span>
    </span>
  </button>`;
}

function lifeBar(side, label) {
  const pct = Math.max(0, Math.min(100, (side.life / side.maxLife) * 100));
  return `<div class="life-wrap">
    <div class="life-label">${esc(label)} <b>${Math.max(0, side.life)}</b> / ${side.maxLife} ♥${side.guard ? ` · 🛡 ${side.guard}` : ''}</div>
    <div class="life-bar"><div class="life-fill" style="width:${pct}%"></div></div>
  </div>`;
}

function threadPips(side) {
  let pips = '';
  for (let i = 0; i < 8; i++) {
    pips += `<span class="pip ${i < side.thread ? 'on' : ''} ${i < side.maxThread ? '' : 'locked'}"></span>`;
  }
  return `<div class="pips" title="Thread">${pips}<b>${side.thread} thread</b></div>`;
}

function tapestryStrip(state) {
  const threads = state.tapestry.slice(-24);
  if (!threads.length) {
    return `<div class="tapestry empty"><span>The loom is bare. Play a card to weave the first thread.</span></div>`;
  }
  const rows = threads.map((t, i) => {
    const suit = SUITS[t.suit];
    const mine = t.who === 'player';
    return `<div class="thread-row ${mine ? 'mine' : 'theirs'}" style="--suit:${suit.color}"
      title="${esc(t.name)}">
      <span class="thread-name">${esc(t.name)}</span>
      <span class="thread-bar"></span>
      <span class="thread-rank">${t.rank}</span>
    </div>`;
  }).join('');
  return `<div class="tapestry">${rows}
    <div class="tapestry-note">Bands woven: you ${state.bandsWoven.player} · rival ${state.bandsWoven.foe} — six threads complete a band (+4, mend 3). A counter unravels the rival's newest thread.</div>
  </div>`;
}

export function renderTable(state, ui) {
  const foe = state.foe;
  const player = state.player;
  const s = season(state);
  const reads = expectedSuit(state);
  // Her likely answer counters the suit she reads in your discards.
  // The suit that counters her answer is the read the player can set up,
  // so the table shows the whole two-step decision, not just her guess.
  const herAnswer = SUIT_ORDER.find((s) => SUITS[s].counters === reads);
  const counterAnswer = SUIT_ORDER.find((s) => SUITS[s].counters === herAnswer);
  const foeHand = foe.hand.map(() =>
    `<div class="back-card">${cardBack()}</div>`).join('');
  const playerHand = player.hand.map((card, i) =>
    cardFace(card, {
      playable: ui.phase === 'player' && card.cost <= player.thread,
      hinted: ui.hintIndex === i,
      index: i,
    })).join('');
  const banner = ui.banner
    ? `<div class="combo-banner">${esc(ui.banner)}</div>` : '';
  const lastFoe = foe.lastCard
    ? `<div class="last-played">${cardFace(foe.lastCard, { small: true })}</div>` : '';
  const lastPlayer = player.lastCard
    ? `<div class="last-played">${cardFace(player.lastCard, { small: true })}</div>` : '';

  return `<section class="table">
    <header class="foe-row">
      <div class="rival-card">
        ${portrait(state.rival.face, state.rival.hue)}
        <div>
          <div class="rival-name">${esc(state.rival.name)}</div>
          <div class="rival-title">${esc(state.rival.title)} · ${esc(state.rival.ability)}</div>
          ${lifeBar(foe, 'Rival life')}
        </div>
      </div>
      <div class="foe-hand">${foeHand}</div>
      <div class="foe-meta">${threadPips(foe)}
        <div class="reads">She reads <b style="color:${SUITS[reads].color}">${SUITS[reads].name}</b> in your discards
          and will answer <b style="color:${SUITS[herAnswer].color}">${SUITS[herAnswer].name}</b>.
          Weave <b style="color:${SUITS[counterAnswer].color}">${SUITS[counterAnswer].name}</b> to counter her answer,
          or break your pattern.</div>
      </div>
    </header>

    <div class="middle">
      <div class="side-col">
        <div class="season-card" style="--suit:${SUITS[s.suit].color}">
          ${suitGlyph(s.suit, 40)}
          <b>${esc(s.name)}</b><span>${esc(s.note)}</span>
        </div>
        <div class="wheel">
          <b>Counter wheel</b>
          <span><i style="color:${SUITS.warp.color}">Warp</i> cuts <i style="color:${SUITS.weft.color}">Weft</i></span>
          <span><i style="color:${SUITS.weft.color}">Weft</i> drinks <i style="color:${SUITS.dye.color}">Dye</i></span>
          <span><i style="color:${SUITS.dye.color}">Dye</i> stains <i style="color:${SUITS.knot.color}">Knot</i></span>
          <span><i style="color:${SUITS.knot.color}">Knot</i> binds <i style="color:${SUITS.warp.color}">Warp</i></span>
        </div>
        ${lastFoe}
      </div>
      <div class="tapestry-col">
        <div class="tapestry-title">✂ THE TAPESTRY ✂</div>
        ${tapestryStrip(state)}
        ${banner}
      </div>
      <div class="side-col">
        <div class="log">${state.log.slice(-5).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
        ${lastPlayer}
      </div>
    </div>

    <footer class="player-row">
      <div class="player-meta">
        ${lifeBar(player, 'Your life')}
        ${threadPips(player)}
        <div class="turn-label">${ui.phase === 'player' ? 'Your turn — click a glowing card, or keys 1-9' : 'Rival is weaving…'}</div>
        <div class="controls">
          <button id="end-turn" ${ui.phase !== 'player' ? 'disabled' : ''}>End turn (E)</button>
          <button id="hint" ${ui.phase !== 'player' ? 'disabled' : ''}>Hint (H)</button>
        </div>
      </div>
      <div class="player-hand">${playerHand || '<div class="no-cards">No cards in hand</div>'}</div>
    </footer>
  </section>`;
}

export function renderTitle(campaign) {
  const fan = ['warp-9', 'weft-7', 'dye-9', 'knot-7'];
  return `<section class="title-screen">
    <div class="title-left">
      <div class="title-kicker">A DUEL OF RIVAL MASTER WEAVERS</div>
      <h1>LOOM<span>WRIGHT</span></h1>
      <p class="title-sub">36 illustrated cards · 4 thread suits on a counter wheel ·
      pattern combos · a tapestry that remembers every play ·
      a rival who reads your discards · 5-market campaign with draft boons</p>
      <div class="title-buttons">
        <button id="start-campaign" class="big">▶ Start the campaign</button>
        <button id="how" class="big ghost">How to play</button>
      </div>
      <div class="title-rivals">${campaign.rivalsLine}</div>
    </div>
    <div class="title-right">
      ${titleLoom()}
      <div class="title-fan" id="title-fan"></div>
    </div>
  </section>`;
}

export function renderHow() {
  return `<section class="panel">
    <h2>How to play</h2>
    <ul>
      <li>Click a glowing card (or press 1-9) to play it. Cards cost <b>thread</b>, which refills and grows each turn.</li>
      <li>⚔ Power hits the rival, 🛡 guard blocks the next hits. Bring her life to zero before yours.</li>
      <li><b>Counter wheel:</b> Warp cuts Weft, Weft drinks Dye, Dye stains Knot, Knot binds Warp.
        Counter her last suit for +2 damage and unravel her newest tapestry thread.</li>
      <li><b>Pattern combos</b> in one turn: a pair of equal ranks (+2), a run of three ranks (+3),
        a full row of three in one suit (mend 5).</li>
      <li>Every card weaves a thread into <b>the tapestry</b>. Six of your threads complete a band: +4 damage, mend 3.</li>
      <li>The season turns each round and boosts one suit. She watches your discards and plays the counter,
        so vary your suits. Press <b>H</b> for a hint, <b>E</b> to end your turn.</li>
      <li>Win a duel to draft a boon, then face the next of five rivals, ending with Grandmother Loom.</li>
    </ul>
    <button id="back-title" class="big">Back</button>
  </section>`;
}

export function renderBoonDraft(boons, nextRival) {
  return `<section class="panel">
    <h2>Choose a boon</h2>
    <p>Next: <b>${esc(nextRival.name)}</b> — ${esc(nextRival.ability)}</p>
    <div class="boon-row">
      ${boons.map((b, i) => `<button class="boon" data-boon="${i}"><b>${esc(b.name)}</b><span>${esc(b.text)}</span></button>`).join('')}
    </div>
  </section>`;
}

export function renderEnd({ won, state, campaignDone }) {
  return `<section class="panel end ${won ? 'won' : 'lost'}">
    <div class="end-kicker">${won ? 'THE CLOTH IS YOURS' : 'YOUR THREAD SNAPS'}</div>
    <h2>${won ? (campaignDone ? '🏆 Grandmother Loom bows to you' : `🏆 You out-wove ${esc(state.rival.name)}`) : `💔 ${esc(state.rival.name)} wins the cloth`}</h2>
    <p>Your life <b>${Math.max(0, state.player.life)}</b> · Rival life <b>${Math.max(0, state.foe.life)}</b> ·
    Bands woven <b>${state.bandsWoven.player}</b> to <b>${state.bandsWoven.foe}</b> ·
    Threads in the tapestry <b>${state.tapestry.length}</b></p>
    <div class="title-buttons">
      ${won && !campaignDone ? '<button id="next-rival" class="big">Draft a boon →</button>' : ''}
      <button id="again" class="big ${won && !campaignDone ? 'ghost' : ''}">Play again</button>
      <button id="to-title" class="big ghost">Title screen</button>
    </div>
  </section>`;
}
