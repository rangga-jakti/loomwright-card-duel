// LOOMWRIGHT drawn art: every card face, suit glyph, rival portrait and
// the title loom are inline SVG drawn by this file. No image assets, so
// the game plays offline from its own files.

import { SUITS } from './cards.js';

export function suitGlyph(suit, size = 26) {
  const c = SUITS[suit].color;
  const paths = {
    warp: `<path d="M6 3v20M13 3v20M20 3v20" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/><path d="M3 9h20M3 17h20" stroke="#fff7e6" stroke-width="1.6" opacity=".65"/>`,
    weft: `<path d="M3 7c5-5 8 5 13 0M3 13c5-5 8 5 13 0M3 19c5-5 8 5 13 0" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>`,
    dye: `<path d="M13 3c5 7 8 11 8 15a8 8 0 1 1-16 0c0-4 3-8 8-15z" fill="${c}"/><circle cx="10" cy="17" r="2.4" fill="#fff7e6" opacity=".8"/>`,
    knot: `<circle cx="13" cy="13" r="7.5" fill="none" stroke="${c}" stroke-width="3.6"/><path d="M6 20c5-9 9-9 14 0M6 6c5 9 9 9 14 0" fill="none" stroke="#fff7e6" stroke-width="1.8" opacity=".7"/>`,
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 26 26" aria-hidden="true">${paths[suit]}</svg>`;
}

// One bold silhouette per motif, drawn large so a card reads at thumbnail
// size. Cream shapes on the suit colour, with a woven diamond behind.
const MOTIF_SHAPES = {
  sprite: '<circle cx="50" cy="34" r="13"/><path d="M50 47l-16 34h32z"/><path d="M28 40l-14-12M72 40l14-12" stroke-width="7" stroke-linecap="round" fill="none"/>',
  rod: '<rect x="44" y="10" width="12" height="80" rx="6"/><circle cx="50" cy="16" r="11"/><path d="M20 34h60M20 66h60" stroke-width="6" stroke-linecap="round" fill="none"/>',
  shuttle: '<path d="M8 50q42-26 84 0q-42 26-84 0z"/><circle cx="50" cy="50" r="10" fill="#1b1035"/><path d="M22 50h56" stroke="#1b1035" stroke-width="4"/>',
  witch: '<path d="M50 6l20 34H30z"/><circle cx="50" cy="52" r="12"/><path d="M34 88q16-26 32 0z"/>',
  lancer: '<path d="M50 4l9 44h-18z"/><rect x="45" y="48" width="10" height="42" rx="4"/><path d="M26 60l24-8 24 8-24 10z"/>',
  baron: '<circle cx="50" cy="30" r="15"/><path d="M28 88q4-36 22-36t22 36z"/><rect x="32" y="8" width="36" height="10" rx="4"/>',
  shears: '<circle cx="32" cy="76" r="11" fill="none" stroke-width="7"/><circle cx="68" cy="76" r="11" fill="none" stroke-width="7"/><path d="M38 68L74 12M62 68L26 12" stroke-width="8" stroke-linecap="round" fill="none"/>',
  mother: '<circle cx="50" cy="28" r="14"/><path d="M24 90q6-40 26-40t26 40z"/><path d="M18 62h64" stroke-width="6" stroke-linecap="round" fill="none"/>',
  crown: '<path d="M14 74l-4-40 24 18L50 22l16 30 24-18-4 40z"/><rect x="14" y="76" width="72" height="10" rx="4"/><circle cx="50" cy="58" r="7" fill="#1b1035"/>',
  minnow: '<path d="M12 52q30-24 58-6l18-16-4 22 4 22-18-16q-28 18-58-6z"/><circle cx="34" cy="48" r="5" fill="#1b1035"/>',
  reed: '<path d="M34 92V26M50 92V14M66 92V26" stroke-width="8" stroke-linecap="round" fill="none"/><ellipse cx="50" cy="18" rx="9" ry="15"/><path d="M20 78q30-12 60 0" stroke-width="6" fill="none"/>',
  mist: '<path d="M16 38q16-16 34-4 18-12 34 4-18 8-34 2-16 6-34-2z"/><path d="M16 62q16-16 34-4 18-12 34 4-18 8-34 2-16 6-34-2z" opacity=".65"/>',
  archer: '<path d="M34 8q34 42 0 84" fill="none" stroke-width="8" stroke-linecap="round"/><path d="M34 8v84M20 50h62M70 38l14 12-14 12" stroke-width="5" fill="none" stroke-linecap="round"/>',
  dancer: '<circle cx="54" cy="18" r="11"/><path d="M54 30q-26 18-8 34l-16 26 12 4 14-22 12 18 12-6-16-26q20-12 10-28z"/>',
  spear: '<path d="M50 2l12 30H38z"/><rect x="45" y="32" width="10" height="60" rx="4"/><path d="M22 74q28-14 56 0" stroke-width="6" fill="none"/>',
  matriarch: '<circle cx="50" cy="26" r="15"/><path d="M20 92q8-44 30-44t30 44z"/><path d="M30 60q20 12 40 0" stroke="#1b1035" stroke-width="5" fill="none"/>',
  imp: '<circle cx="50" cy="42" r="18"/><path d="M36 30L22 10l22 8M64 30l14-20-22 8"/><path d="M34 88q16-24 32 0z"/><circle cx="43" cy="40" r="3.4" fill="#1b1035"/><circle cx="57" cy="40" r="3.4" fill="#1b1035"/>',
  vat: '<path d="M20 34h60l-8 52H28z"/><ellipse cx="50" cy="34" rx="30" ry="9" fill="#1b1035"/><path d="M38 58q12-10 24 0" stroke="#1b1035" stroke-width="5" fill="none"/>',
  fox: '<path d="M24 14l16 12q10-6 20 0l16-12-4 34q-6 26-22 40Q34 74 28 48z"/><circle cx="40" cy="48" r="3.6" fill="#1b1035"/><circle cx="60" cy="48" r="3.6" fill="#1b1035"/><path d="M46 72h8l-4 7z" fill="#1b1035"/>',
  alchemist: '<path d="M42 10h16v22l18 44q3 12-10 12H34q-13 0-10-12l18-44z"/><circle cx="44" cy="66" r="6" fill="#1b1035"/><circle cx="58" cy="76" r="4" fill="#1b1035"/>',
  duelist: '<path d="M22 84L70 20M78 84L30 20" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="50" cy="50" r="9"/>',
  trickster: '<circle cx="50" cy="36" r="17"/><path d="M28 24q22-20 44 0l-8 10H36z" fill="#1b1035"/><path d="M34 90q16-28 32 0z"/>',
  bloom: '<circle cx="50" cy="30" r="12"/><circle cx="30" cy="46" r="12"/><circle cx="70" cy="46" r="12"/><circle cx="38" cy="66" r="12"/><circle cx="62" cy="66" r="12"/><circle cx="50" cy="50" r="9" fill="#1b1035"/>',
  widow: '<circle cx="50" cy="30" r="14"/><path d="M26 92q4-44 24-44t24 44z"/><path d="M32 18q18-14 36 0l-4 12H36z" fill="#1b1035"/>',
  mouse: '<circle cx="42" cy="56" r="24"/><circle cx="26" cy="34" r="12"/><circle cx="58" cy="30" r="12"/><path d="M64 70q24 4 20-18" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="36" cy="52" r="3.6" fill="#1b1035"/>',
  loop: '<circle cx="50" cy="50" r="30" fill="none" stroke-width="13"/><circle cx="50" cy="50" r="11"/>',
  sailor: '<circle cx="50" cy="34" r="16"/><path d="M28 26q22-16 44 0l-4 10H32z" fill="#1b1035"/><path d="M30 90q20-30 40 0z"/>',
  anchor: '<circle cx="50" cy="16" r="9" fill="none" stroke-width="7"/><path d="M50 25v52M28 40h44M18 62q4 24 32 24t32-24M18 62l-4 16M18 62l15 5M82 62l4 16M82 62l-15 5" stroke-width="8" fill="none" stroke-linecap="round"/>',
  boxer: '<circle cx="50" cy="26" r="13"/><path d="M36 88V52q0-14 14-14t14 14v36z"/><circle cx="26" cy="52" r="13"/><circle cx="74" cy="52" r="13"/>',
  brute: '<circle cx="50" cy="28" r="16"/><path d="M18 92q2-42 32-42t32 42z"/><rect x="34" y="54" width="32" height="9" rx="4" fill="#1b1035"/>',
  blade: '<path d="M64 6q14 34-8 58L30 90l-8-8 26-26Q72 34 64 6z"/><path d="M24 74l-12 12" stroke-width="9" stroke-linecap="round" fill="none"/>',
  net: '<path d="M14 14h72M14 38h72M14 62h72M14 86h72M26 8v84M50 8v84M74 8v84" stroke-width="5" fill="none"/><circle cx="50" cy="50" r="10"/>',
};

export function cardArt(card) {
  const suit = SUITS[card.suit];
  const shape = MOTIF_SHAPES[card.motif] || MOTIF_SHAPES.loop;
  return `<svg viewBox="0 0 100 100" class="card-art" aria-hidden="true">
    <rect width="100" height="100" fill="${suit.deep}"/>
    <path d="M50 4 96 50 50 96 4 50Z" fill="${suit.color}" opacity=".5"/>
    <path d="M50 16 84 50 50 84 16 50Z" fill="none" stroke="#fff7e6" stroke-width="2" opacity=".55"/>
    <g fill="#fff7e6" stroke="#fff7e6">${shape}</g>
  </svg>`;
}

export function cardBack() {
  return `<svg viewBox="0 0 100 140" class="card-back-art" aria-hidden="true">
    <rect width="100" height="140" fill="#241047"/>
    <path d="M50 8 92 70 50 132 8 70Z" fill="none" stroke="#f5a524" stroke-width="3"/>
    <path d="M50 28 76 70 50 112 24 70Z" fill="#e5484d" opacity=".85"/>
    <path d="M50 46 64 70 50 94 36 70Z" fill="#12a594"/>
    <circle cx="50" cy="70" r="7" fill="#fff7e6"/>
  </svg>`;
}

const FACES = {
  pippa: { skin: '#f2c29b', hair: '#7c3f21', hat: '#12a594', mark: 'M30 22q20-16 40 0l-4 10H34z' },
  bram: { skin: '#d99a6c', hair: '#e8e3d8', hat: '#f5a524', mark: 'M28 24q22-14 44 0l-2 10H30z' },
  violet: { skin: '#e8b4d8', hair: '#3b1470', hat: '#a855f7', mark: 'M50 4l16 26H34z' },
  saint: { skin: '#f2c29b', hair: '#1b1035', hat: '#e5484d', mark: 'M34 8h32v14H34z' },
  grandmother: { skin: '#e8b08a', hair: '#f4f1ea', hat: '#f43f5e', mark: 'M28 26q22-20 44 0l-6 10H34z' },
};

export function portrait(face, hue) {
  const f = FACES[face] || FACES.pippa;
  return `<svg viewBox="0 0 100 100" class="portrait" aria-hidden="true">
    <rect width="100" height="100" fill="${hue}"/>
    <path d="M50 6 94 50 50 94 6 50Z" fill="#1b1035" opacity=".35"/>
    <path d="M18 100q6-30 32-30t32 30z" fill="#241047"/>
    <circle cx="50" cy="46" r="24" fill="${f.skin}"/>
    <path d="M26 46q0-26 24-26t24 26l-6-18q-18-10-36 0z" fill="${f.hair}"/>
    <path d="${f.mark}" fill="${f.hat}"/>
    <circle cx="41" cy="48" r="3" fill="#1b1035"/><circle cx="59" cy="48" r="3" fill="#1b1035"/>
    <path d="M42 60q8 6 16 0" stroke="#1b1035" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

export function titleLoom() {
  const threads = ['#e5484d', '#f5a524', '#12a594', '#a855f7', '#f43f5e', '#38bdf8'];
  let warp = '';
  for (let i = 0; i < 18; i++) {
    warp += `<path d="M${40 + i * 24} 30v240" stroke="${threads[i % threads.length]}" stroke-width="7" opacity=".9"/>`;
  }
  let weft = '';
  for (let i = 0; i < 9; i++) {
    weft += `<path d="M30 ${52 + i * 26}h440" stroke="#fff7e6" stroke-width="3" opacity="${i % 2 ? 0.25 : 0.55}"/>`;
  }
  return `<svg viewBox="0 0 500 300" class="title-loom" aria-hidden="true">
    <rect x="18" y="14" width="464" height="272" rx="14" fill="#241047"/>
    ${warp}${weft}
    <path d="M70 236q180-70 360-8q-180 62-360 8z" fill="#fff7e6"/>
    <circle cx="250" cy="228" r="17" fill="#1b1035"/>
    <path d="M250 60 330 140 250 220 170 140Z" fill="none" stroke="#fff7e6" stroke-width="5"/>
    <path d="M250 92 298 140 250 188 202 140Z" fill="#e5484d"/>
    <circle cx="250" cy="140" r="14" fill="#fff7e6"/>
  </svg>`;
}
