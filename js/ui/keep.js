// The Stronghold drawn in code (design doc, Legacy: "a place on the map drawn in code that grows as built"; Phase 7). The
// keep stands on its rise above Millbrook with a plot for each of the seven buildings (data/stronghold.js); each building is
// drawn at its stage (none, then levels 1, 4, 7 and 10), and the keep's own walls and towers grow with the levels built in
// all. `keepScene` is the keep's card's picture (and the lab's); `keepMark` the small drawing on the map.

import { BUILDINGS, stageOf, MAX_LEVEL } from '../../data/stronghold.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, ...kids) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...kids.flat().filter(Boolean));
  return node;
};

const C = {
  stone: '#9a9080', stoneD: '#6e665a', stoneL: '#bdb3a2', wood: '#7a5a3a', woodD: '#553c26', slate: '#4a4e5a', slateL: '#62687a',
  red: '#8a3a2a', redL: '#a8503a', gold: '#d8b040', goldL: '#f0d070', canvas: '#ddd2b4', white: '#e8e4da', green: '#5a8a3a',
  greenL: '#7aaa4a', glow: '#7ae0ff', glass: '#9ac8f0', ink: '#1c1418', straw: '#c8a85a', blue: '#3a5aa8', purple: '#7a4aa8',
};
const S = { stroke: C.ink, 'stroke-width': 0.8, 'stroke-linejoin': 'round' };
const rect = (x, y, w, h, fill, more = {}) => svg('rect', { x, y, width: w, height: h, fill, ...S, ...more });
const poly = (pts, fill, more = {}) => svg('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, ...S, ...more });
const circ = (cx, cy, r, fill, more = {}) => svg('circle', { cx, cy, r, fill, ...S, ...more });
const path = (d, fill, more = {}) => svg('path', { d, fill, ...S, ...more });
const line = (x1, y1, x2, y2, stroke = C.ink, w = 1) => svg('line', { x1, y1, x2, y2, stroke, 'stroke-width': w });

// a gabled house: walls w x h from the ground line at y 0, centred on x 0, a roof `rh` tall
const house = (w, h, wall, roof, rh = w * 0.4) => [rect(-w / 2, -h, w, h, wall), poly([[-w / 2 - 3, -h], [0, -h - rh], [w / 2 + 3, -h]], roof)];
const door = (x, w = 6, h = 9, fill = C.woodD) => path(`M${x - w / 2} 0v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}z`, fill);
const win = (x, y, w = 4, h = 5, fill = C.glass) => rect(x - w / 2, y, w, h, fill);
const banner = (x, top, color) => [line(x, 0, x, top, C.woodD, 1.2), path(`M${x} ${top}h9l-3 3.5l3 3.5h-9z`, color)];
const pennant = (x, y, color) => [line(x, y, x, y - 9, C.ink, 0.8), path(`M${x} ${y - 9}l7 2l-7 2z`, color)];

// Each building at stages 1 to 4 (levels 1, 4, 7 and 10).
const DRAW = {
  yard: [
    () => [rect(-14, -16, 3, 16, C.wood), circ(8, -17, 3.5, C.straw), rect(6.8, -14, 2.4, 14, C.woodD), rect(2, -12, 12, 2.4, C.straw)],
    () => [...[-24, -12, 0, 12, 24].map((x) => rect(x - 1.2, -9, 2.4, 9, C.wood)), rect(-25, -7, 50, 1.6, C.wood), rect(-25, -3.5, 50, 1.6, C.wood),
      circ(4, -19, 3.5, C.straw), rect(2.8, -16, 2.4, 9, C.woodD), rect(-18, -18, 10, 1.6, C.woodD), line(-16, -18, -16, -9), line(-13, -18, -13, -9), line(-10, -18, -10, -9)],
    () => [rect(-26, -22, 2.5, 22, C.wood), rect(23.5, -22, 2.5, 22, C.wood), poly([[-29, -22], [-20, -30], [20, -30], [29, -22]], C.red),
      circ(-8, -13, 3.2, C.straw), rect(-9.2, -10, 2.4, 10, C.woodD), circ(8, -13, 3.2, C.straw), rect(6.8, -10, 2.4, 10, C.woodD)],
    () => [...house(52, 26, C.stone, C.slate, 14), door(0), win(-15, -18), win(15, -18), win(-15, -9), win(15, -9), ...banner(30, -44, C.red)],
  ],
  counting: [
    () => [rect(-12, -14, 20, 14, C.wood), poly([[-14, -14], [10, -19], [10, -14]], C.woodD), rect(-6, -6, 9, 6, C.gold)],
    () => [...house(30, 20, C.wood, C.red, 11), door(-5), win(7, -15), line(16, -16, 21, -16, C.woodD, 1.2), rect(17, -15, 8, 6, C.goldL)],
    () => [...house(40, 26, C.stone, C.slate, 14), door(0), win(-11, -20), win(11, -20),
      line(-5, -31, 5, -31), line(0, -34, 0, -28), path('M-7 -31l2 4h-4zM7 -31l2 4h-4z', C.gold)],
    () => [rect(-27, -30, 54, 30, C.stoneL), poly([[-30, -30], [0, -45], [30, -30]], C.gold), ...[-18, -6, 6, 18].map((x) => rect(x - 2, -27, 4, 27, C.white)),
      door(0, 8, 12, C.gold), circ(0, -36, 3, C.goldL)],
  ],
  infirmary: [
    () => [poly([[-16, 0], [-4, -16], [8, 0]], C.canvas), line(-4, -16, -4, 0, C.woodD), rect(10, -5, 14, 3, C.white), rect(10, -2, 1.5, 2, C.wood), rect(22.5, -2, 1.5, 2, C.wood)],
    () => [...house(26, 18, C.white, C.red, 10), door(-4), win(6, -14), ...[-22, -18, -14, 18, 22, 26].map((x) => circ(x, -2, 2, C.greenL))],
    () => [...house(60, 20, C.white, C.slate, 10), rect(-20, -34, 5, 10, C.stoneD), rect(15, -34, 5, 10, C.stoneD), door(0), ...[-22, -12, 12, 22].map((x) => win(x, -15))],
    () => [rect(-30, -28, 60, 28, C.white), poly([[-33, -28], [0, -40], [33, -28]], C.slateL), door(0, 8, 12), ...[-21, -11, 11, 21].map((x) => win(x, -22, 4, 7)),
      circ(-36, -3, 2.3, C.greenL), circ(-36, -7, 2.3, C.green), circ(36, -3, 2.3, C.greenL), circ(36, -7, 2.3, C.green), rect(-6, -36, 12, 3, C.red), rect(-1.5, -40, 3, 11, C.red)],
  ],
  reliquary: [
    () => [poly([[-14, -16], [12, -12], [12, -10], [-14, -14]], C.woodD), rect(-12, -14, 2, 14, C.wood), rect(-6, -8, 14, 8, C.wood), rect(-6, -8, 14, 2.5, C.gold), rect(0, -6, 2, 3, C.goldL)],
    () => [rect(-14, -26, 28, 26, C.stone), path('M-7 0v-14a7 7 0 0 1 14 0v14z', C.ink), circ(0, -8, 3, C.goldL, { stroke: 'none' })],
    () => [rect(-20, -24, 40, 24, C.stone), path('M-22 -24a22 12 0 0 1 44 0z', C.slate), circ(0, -30, 4, C.glass), door(0, 8, 13, C.woodD)],
    () => [rect(-22, -24, 44, 24, C.stoneL), path('M-16 -24a16 16 0 0 1 32 0z', C.gold), rect(-1.2, -46, 2.4, 7, C.gold), circ(0, -47, 2, C.goldL),
      ...[-15, -5, 5, 15].map((x) => rect(x - 1.8, -22, 3.6, 22, C.white)), door(0, 6, 10, C.woodD)],
  ],
  runeworks: [
    () => [rect(-12, -9, 24, 3, C.wood), rect(-11, -6, 2, 6, C.woodD), rect(9, -6, 2, 6, C.woodD), circ(2, -12, 2.4, C.glow, { stroke: 'none' }), rect(-8, -11, 6, 2, C.white)],
    () => [...house(30, 20, C.stone, C.slate, 10), door(-6), path('M6 -16l3 4l-3 4l-3-4z', C.glow, { stroke: C.glow }), circ(6, -12, 6, 'none', { stroke: C.glow, 'stroke-width': 0.6 })],
    () => [rect(-8, -44, 16, 44, C.stone), poly([[-10, -44], [0, -54], [10, -44]], C.purple), circ(0, -36, 4, C.glow), door(0)],
    () => [rect(-8, -50, 16, 50, C.stoneL), poly([[-9, -50], [0, -74], [9, -50]], C.purple), circ(0, -42, 4, C.glow), door(0),
      svg('ellipse', { cx: 0, cy: -60, rx: 20, ry: 5, fill: 'none', stroke: C.glow, 'stroke-width': 0.8 }),
      circ(-18, -61, 2.6, C.stoneD), circ(16, -58, 2.6, C.stoneD), circ(3, -55, 2.2, C.stoneD)],
  ],
  chapel: [
    () => [rect(-6, -8, 12, 8, C.stone), rect(-1.2, -18, 2.4, 10, C.stoneL), rect(-4.5, -15, 9, 2.4, C.stoneL), circ(9, -2, 1.5, C.goldL, { stroke: 'none' })],
    () => [...house(24, 18, C.stone, C.red, 10), door(0), rect(-0.9, -36, 1.8, 9, C.gold), rect(-3, -33.5, 6, 1.8, C.gold)],
    () => [...house(28, 18, C.stone, C.red, 10), door(-2), rect(14, -36, 12, 36, C.stone), poly([[13, -36], [20, -44], [27, -36]], C.red),
      path('M17 -31a3 3 0 0 1 6 0v3h-6z', C.gold), win(-8, -13, 3, 5, C.blue)],
    () => [rect(-20, -24, 40, 24, C.stoneL), poly([[-22, -24], [0, -36], [22, -24]], C.red), rect(-6, -52, 12, 28, C.stoneL), poly([[-7, -52], [0, -72], [7, -52]], C.slate),
      rect(-0.9, -79, 1.8, 8, C.gold), rect(-3, -77, 6, 1.6, C.gold), door(0, 7, 11),
      path('M-14 -10v-6a2 2 0 0 1 4 0v6z', C.red), path('M10 -10v-6a2 2 0 0 1 4 0v6z', C.blue), circ(0, -44, 3, C.purple)],
  ],
  guild: [
    () => [rect(-10, -16, 2, 16, C.wood), rect(8, -16, 2, 16, C.wood), rect(-12, -20, 24, 12, C.woodD), rect(-9, -18, 6, 7, C.white), rect(1, -17, 7, 6, C.canvas)],
    () => [...house(34, 20, C.wood, C.red, 11), door(-6), win(6, -15), win(13, -15), line(-17, -16, -23, -16, C.woodD, 1.2), rect(-26, -15, 6, 5, C.gold)],
    () => [...house(48, 24, C.stone, C.red, 14), door(0, 8, 12), win(-14, -18), win(14, -18), ...banner(-6, -50, C.blue)],
    () => [rect(-34, -28, 68, 28, C.stoneL), poly([[-37, -28], [0, -46], [37, -28]], C.red), door(0, 10, 14, C.woodD),
      ...['#c84a3a', '#3a5aa8', '#5a8a3a', '#d8b040', '#7a4aa8', '#c8843a', '#8c9db0', '#2a2a2a'].map((col, i) => path(`M${i < 4 ? -31 + i * 7 : 5 + (i - 4) * 7} -25h5v11l-2.5-2.5l-2.5 2.5z`, col))],
  ],
};

// an empty plot: stakes and a rope
const emptyPlot = () => [svg('rect', { x: -20, y: -6, width: 40, height: 6, fill: 'none', stroke: '#e8dcc0', 'stroke-width': 0.8, 'stroke-dasharray': '2 2' }),
  ...[-20, 20].map((x) => rect(x - 0.8, -9, 1.6, 9, C.wood))];

// where each building stands on the rise: the back terrace beside the keep, then the front
const PLOTS = {
  yard: [36, 130], counting: [100, 122], reliquary: [260, 122], runeworks: [326, 130],
  infirmary: [62, 196], guild: [180, 206], chapel: [298, 196],
};

// The keep's own walls and towers, by the levels built in all (0 to 70).
export const keepStageOf = (total) => (total >= 70 ? 3 : total >= 35 ? 2 : total >= 14 ? 1 : 0);
function keepItself(stage) {
  const parts = [];
  if (stage >= 1) parts.push(rect(-46, -22, 92, 22, C.stoneD), ...Array.from({ length: 12 }, (_, i) => rect(-46 + i * 8, -26, 4, 4, C.stoneD)));
  if (stage >= 2) for (const x of [-46, 46]) parts.push(rect(x - 9, -42, 18, 42, C.stone), ...[-9, -3, 3].map((dx) => rect(x + dx, -46, 4, 4, C.stone)), win(x, -34, 3, 5, C.ink));
  parts.push(rect(-15, -66, 30, 66, C.stoneL), ...[-15, -8, -1, 6].map((dx) => rect(dx, -71, 5, 5, C.stoneL)), win(0, -54, 4, 7, C.ink), win(-7, -36, 3, 5, C.ink), win(7, -36, 3, 5, C.ink), door(0, 10, 15, C.woodD));
  if (stage >= 3) parts.push(...pennant(-12, -71, C.gold), ...pennant(10, -71, C.gold), ...(stage >= 2 ? [...pennant(-46, -46, C.red), ...pennant(46, -46, C.red)] : []));
  else parts.push(...pennant(0, -71, C.red));
  return svg('g', { transform: 'translate(180 132)' }, parts);
}

// The keep's picture: the sky, the rise, the keep and the seven plots. `levels` is { building id: 0 to 10 }.
export function keepScene(levels, { width = 360, labels = false } = {}) {
  const total = BUILDINGS.reduce((s, b) => s + Math.min(MAX_LEVEL, levels[b.id] ?? 0), 0);
  const sky = svg('linearGradient', { id: 'keep-sky', x1: 0, y1: 0, x2: 0, y2: 1 }, svg('stop', { offset: 0, 'stop-color': '#8ec4e8' }), svg('stop', { offset: 1, 'stop-color': '#d8ecf4' }));
  const hill = svg('linearGradient', { id: 'keep-hill', x1: 0, y1: 0, x2: 0, y2: 1 }, svg('stop', { offset: 0, 'stop-color': '#7aa84a' }), svg('stop', { offset: 1, 'stop-color': '#4e7a32' }));
  const parts = [
    svg('defs', {}, sky, hill),
    svg('rect', { x: 0, y: 0, width: 360, height: 230, fill: 'url(#keep-sky)' }),
    path('M0 150c40-30 90-50 180-54c90 4 140 24 180 54v80H0z', 'url(#keep-hill)', { stroke: 'none' }),
    path('M0 170c60-14 120-20 180-20s120 6 180 20', 'none', { stroke: '#3e6228', 'stroke-width': 1 }),
    path('M168 230c4-30 6-60 12-98', 'none', { stroke: '#c8b48a', 'stroke-width': 7, 'stroke-linecap': 'round' }),
    keepItself(keepStageOf(total)),
  ];
  for (const b of BUILDINGS) {
    const [x, y] = PLOTS[b.id];
    const st = stageOf(levels[b.id] ?? 0);
    parts.push(svg('g', { transform: `translate(${x} ${y}) scale(1.2)`, class: `keep-plot keep-${b.id}` }, st ? DRAW[b.id][st - 1]() : emptyPlot()));
    if (labels) {
      const t = svg('text', { x: Math.min(Math.max(x, 44), 316), y: y + 12, 'text-anchor': 'middle', 'font-size': 9, fill: '#1c1418', 'font-family': 'Georgia, serif',
        stroke: '#f4efe0', 'stroke-width': 2.6, 'paint-order': 'stroke', 'stroke-linejoin': 'round' });
      t.textContent = `${b.name.replace(/^The /, '')} ${levels[b.id] ?? 0}`;
      parts.push(t);
    }
  }
  return svg('svg', { viewBox: '0 0 360 230', width, class: 'keep-scene', role: 'img', 'aria-label': 'The keep and its buildings' }, parts);
}

// The keep's small drawing on the map, by the levels built in all: the tower, then a wall, side towers, pennants.
export const KEEP_MARKS = [
  'M-9 8v-16h4v3h3v-3h4v3h3v-3h4v16z M-2 8v-5a2 2 0 0 1 4 0v5 M0 -8v-7l7 2.5l-7 2.5',
  'M-16 8v-8h4v-2h3v2h3v-10h4v3h3v-3h4v3h3v-3h4v10h3v-2h3v2h4v8z M-2 8v-5a2 2 0 0 1 4 0v5 M0 -10v-7l7 2.5l-7 2.5',
  'M-19 8v-15h-2v-4h3v2h2v-2h3v4h-2v7h4v-10h4v3h3v-3h4v3h3v-3h4v10h4v-7h-2v-4h3v2h2v-2h3v4h-2v15z M-2 8v-5a2 2 0 0 1 4 0v5 M0 -10v-7l7 2.5l-7 2.5',
  'M-19 8v-15h-2v-4h3v2h2v-2h3v4h-2v7h4v-10h4v3h3v-3h4v3h3v-3h4v10h4v-7h-2v-4h3v2h2v-2h3v4h-2v15z M-2 8v-5a2 2 0 0 1 4 0v5 M0 -10v-7l7 2.5l-7 2.5 M-19 -11v-7l6 2.5l-6 2.5 M19 -11v-7l6 2.5l-6 2.5',
];
export function keepMark(total, size = 48) {
  return svg('svg', { viewBox: '-26 -22 52 34', width: size, class: 'keep-mark' },
    path(KEEP_MARKS[keepStageOf(total)], '#d8ccb0', { stroke: '#1c1418', 'stroke-width': 1.2 }));
}
