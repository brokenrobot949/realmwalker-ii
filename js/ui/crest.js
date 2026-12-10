// The crest (design doc, Legacy: worked out from race, class and evolutions, kept as the hero's badge beside the name;
// Phase 7). Realmwalker's idea, drawn again for II: a shield on a dark field, the class's mark in the race's colour, the
// border bronze for a starting class, silver from level 20 and gold from 40. Each mark is drawn in a 24-unit box as SVG
// paths; a mark's dark parts are cut out in the field's colour.

import { CLASSES } from '../../data/classes.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, ...kids) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...kids.flat().filter(Boolean));
  return node;
};

export const FIELD = '#14100c';
export const RACE_COLORS = {
  human: '#c9424f', dwarf: '#c8843a', elf: '#5aa86a', orc: '#8c9db0', halfling: '#d4b155', tiefling: '#9a6bcf',
};
export const BORDERS = { 1: '#a9762f', 20: '#cfd6de', 40: '#f0d97a' };

// a circle as a path (so rings can be cut with even-odd filling)
const ring = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
// an n-pointed star
function star(cx, cy, R, r, n) {
  const pts = [];
  for (let i = 0; i < 2 * n; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n, k = i % 2 ? r : R;
    pts.push(`${(cx + k * Math.cos(a)).toFixed(2)} ${(cy + k * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}z`;
}

// An arrow from the lower left to the upper right (or mirrored): its shaft, head and fletching. `arrowShaft` alone, widened,
// cuts a dark edge where the second of two crossed arrows lies over the first.
const mx = (m) => (x) => (m ? 24 - x : x);
function arrowShaft(m, w = 0.7) {
  const X = mx(m);
  return `M${X(3.5 - w + 0.7)} ${19.5 - w + 0.7}L${X(18.5 - w + 0.7)} ${4.5 - w + 0.7}L${X(19.5 + w - 0.7)} ${5.5 + w - 0.7}L${X(4.5 + w - 0.7)} ${20.5 + w - 0.7}z`;
}
function arrow(m) {
  const X = mx(m);
  return `${arrowShaft(m, 1)}M${X(22)} 2L${X(20.6)} 8L${X(16)} 3.4zM${X(4)} 20L${X(0.8)} 20.4L${X(3)} 16.8zM${X(4)} 20L${X(3.6)} 23.2L${X(7.2)} 21z`;
}

// Each class's mark: paths in the race's colour, and ['dark', path] cut out in the field's colour.
const D = (d) => ['dark', d];
export const MARKS = {
  squire: ['M6 4h12v8c0 5-3 7.5-6 9c-3-1.5-6-4-6-9z', D('M8 6h8v6c0 3.6-2 5.4-4 6.6c-2-1.2-4-3-4-6.6z'), 'M11 7h2v10h-2zM8.5 10h7v2h-7z'],
  knight: ['M11 2h2v13h-2z', 'M11 2l1-1.5l1 1.5z', 'M6.5 15h11v2h-11z', 'M11 17h2v4h-2z', 'M10 21h4v2h-4z'],
  paladin: [star(12, 11.5, 11, 6.8, 12), D('M11 3.5h2v11h-2z'), D('M7.5 13.5h9v2h-9z'), D('M11 15.5h2v4h-2z'), D('M10 19.5h4v2h-4z')],
  berserker: ['M11 3h2v19h-2z', 'M13 4c5 0 8 3 8 7s-3 7-8 7z', 'M11 7l-5 2.5l5 2.5z'],
  warlord: ['M6 13a6 6 0 0 1 12 0v7H6z', 'M7 11c-3-1-5-4-4-8c1 3 3 4.5 5.5 5z', 'M17 11c3-1 5-4 4-8c-1 3-3 4.5-5.5 5z', D('M8 14h8v1.6H8z'), D('M11.2 15.6h1.6v3h-1.6z')],
  raider: ['M2 15h15c2.5 0 4-2 4-5c0-2-1-4-3-5c1 2 1 4 0 5.5c-.7 1-1.5 1.5-3 1.5H5z', 'M8 2v11h7z', 'M7 2h1v11H7z', 'M3 17h16l-2 3H5z'],
  dragoon: ['M11.2 6h1.6v16h-1.6z', 'M12 1l2.5 5h-5z', 'M11 11c-4 0-7-2-9-6c3 1.5 6 1.5 9 2.5z', 'M13 11c4 0 7-2 9-6c-3 1.5-6 1.5-9 2.5z'],
  scout: ['M8 2c8 4 8 16 0 20l-1.2-1.4c6.3-3.8 6.3-13.4 0-17.2z', 'M7.4 3.2h.9v17.6h-.9z', 'M4 11.4h14v1.2H4z', 'M18 9.8l3.5 2.2l-3.5 2.2z', 'M3 10l2 2l-2 2h-1.5l2-2l-2-2z'],
  ranger: [arrow(false), D(arrowShaft(true, 1.6)), arrow(true)],
  thief: ['M12 2l2.2 4v9h-4.4V6z', 'M7.5 15h9v1.8h-9z', 'M11 16.8h2v4h-2z', 'M10 20.8h4v2h-4z'],
  beastmaster: ['M4.5 3l4.5 5.5h6l4.5-5.5l1 8.5l-3 5.5l-5.5 4.5l-5.5-4.5l-3-5.5z', D('M8.2 11h2.6l-.6 1.6h-2zM13.2 11h2.6l-.6 1.6h-2z'), D('M10.8 16h2.4l-1.2 1.6z')],
  sharpshooter: [`${ring(12, 12, 10)}${ring(12, 12, 7.5)}${ring(12, 12, 5)}${ring(12, 12, 2.5)}`],
  assassin: ['M11 3h2v3h-2z', 'M7 6h10v1.8H7z', 'M10 7.8h4V17l-2 5l-2-5z', 'M19 12c2 3 2.2 5 0 6.2c-2.2-1.2-2-3.2 0-6.2z'],
  shadowdancer: [`${ring(12, 12, 9)}${ring(15.5, 9.5, 7.5)}`, 'M18 15l.8 1.6l1.6.8l-1.6.8l-.8 1.6l-.8-1.6l-1.6-.8l1.6-.8z'],
  apprentice: ['M9 11h6v10H9z', 'M12 2.5c2.4 3 2.4 5.6 0 7.8c-2.4-2.2-2.4-4.8 0-7.8z', 'M6.5 21h11v2h-11z', D('M11.5 11v2h1v-2z')],
  mage: [star(12, 12.5, 10.5, 4.3, 5)],
  acolyte: ['M5.5 3h13c0 5.5-2.3 9-5.3 10V17.5h3.3v2H7.5v-2h3.3V13c-3-1-5.3-4.5-5.3-10z', 'M6.5 19.5h11v2.5h-11z', D('M11.3 4.6h1.4v6h-1.4z'), D('M9.3 6.6h5.4v1.4H9.3z')],
  archmage: [star(12, 12, 11, 6.5, 8), D('M5.5 12c3.5-4.5 9.5-4.5 13 0c-3.5 4.5-9.5 4.5-13 0z'), ring(12, 12, 2.2)],
  warlock: [`${ring(12, 13, 8.5)}${ring(12, 8.5, 7.5)}`, 'M4.5 6.5l1-4l1.5 4.5zM19.5 6.5l-1-4l-1.5 4.5z'],
  cleric: [star(12, 8, 6.5, 3.6, 8), 'M10.8 12h2.4v9h-2.4z', 'M9.5 20.5h5v2h-5z', D('M11.3 4.6h1.4v6.8h-1.3z'), D('M9.2 6.9h5.6v1.3H9.2z')],
  necromancer: ['M12 2.5c5.5 0 8.5 3.5 8.5 8.5c0 3-1.8 4.5-3 5.5V20h-11v-3.5c-1.2-1-3-2.5-3-5.5c0-5 3-8.5 8.5-8.5z', D(ring(8.8, 11, 2.2)), D(ring(15.2, 11, 2.2)), D('M11 14.5h2l-1 2.5z'), D('M9 20h1.2v-2.4H9zM11.4 20h1.2v-2.4h-1.2zM13.8 20H15v-2.4h-1.2z')],
};

// The border's metal for a class: bronze for a starting class, silver from 20, gold from 40.
export const borderOf = (cls) => BORDERS[CLASSES[cls]?.level ?? 1];

// A crest as an SVG element, `size` pixels wide (56/48 as tall).
export function crestSvg({ race, cls }, size = 48) {
  const color = RACE_COLORS[race] ?? RACE_COLORS.human;
  const metal = borderOf(cls);
  const shield = 'M4 4h40v22c0 14-10 22-20 26c-10-4-20-12-20-26z';
  const marks = (MARKS[cls] ?? MARKS.squire).map((m) => (Array.isArray(m)
    ? svg('path', { d: m[1], fill: FIELD, 'fill-rule': 'evenodd' })
    : svg('path', { d: m, fill: color, 'fill-rule': 'evenodd' })));
  return svg('svg', { viewBox: '0 0 48 56', width: size, height: Math.round((size * 56) / 48), class: 'crest', role: 'img', 'aria-label': `Crest: ${CLASSES[cls]?.name ?? ''}` },
    svg('path', { d: shield, fill: FIELD, stroke: metal, 'stroke-width': 3, 'stroke-linejoin': 'round' }),
    svg('path', { d: 'M8 8h32v18c0 11.5-8 18.2-16 21.6c-8-3.4-16-10.1-16-21.6z', fill: 'none', stroke: metal, 'stroke-width': 0.8, opacity: 0.55 }),
    svg('g', { transform: 'translate(9 8.5) scale(1.25)' }, marks));
}
