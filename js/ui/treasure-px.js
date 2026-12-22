// Treasure maps in pixel art, at the heroes' scale as the rooms' things are (js/ui/px-kit.js): the seven keepsakes that go in the
// Cabinet (`KEEPSAKES`, by the ids of data/treasures.js), the torn map with one to four of its pieces (`mapCanvas`), and the hole a
// hero digs, at its four stages (`HOLES`: the turf marked, dug, deep, and the box struck). In the sprite lab only, for Rob to judge
// (step 2 of tools/vows-errands-maps-plan.md); step 4 puts them in the game.

import { INK, tint, ramp4, ramp5, Drawing, polygon, domed, ellipse, litOf, toneOf, lump, limb, hash, pixelsOf, pixelCanvas } from './px-kit.js';

const CUT4 = [0.2, 0.45, 0.75];
const PAPER = ramp4('#e2cf9e'), BRASS = ramp4('#c9962c'), SILVER = ramp4('#b4bcc8'), TIN = ramp4('#8a8e96'), IRON = ramp4('#50505c');
const WAX = ramp4('#eadfbe'), CHALK = ramp4('#e6e6e0'), WOOD = ramp5('#5a3a1a', '#8a5a2a', '#a87a40'), RED = ramp4('#a82a22');
const SOIL = ramp5('#3a2614', '#5a3c20', '#7a5630');

// a flat shape, lit from its upper left edge
function flat(D, ramp, pts, tone = 2, opts = {}) {
  const p = D.part({ ramp, ...opts });
  for (const q of polygon(pts)) D.put(p, q.x, q.y, typeof tone === 'function' ? tone(q) : tone);
  return p;
}
function round(D, ramp, pts, r = 2.5, opts = {}) {
  const p = D.part({ ramp, ...opts });
  for (const q of domed(polygon(pts), r)) D.put(p, q.x, q.y, toneOf(litOf(q.N), CUT4));
  return p;
}
const dabs = (D, col, list) => list.forEach(([x, y]) => D.dab(x, y, col));
const row = (D, col, x0, x1, y, gaps = []) => { for (let x = x0; x <= x1; x++) if (!gaps.includes(x)) D.dab(x, y, col); };

// The First Contract: a creased scrap, four lines of writing, two signatures and a thumbprint of ink.
function contract() {
  const D = new Drawing(20, 23);
  flat(D, PAPER, [[2, 2], [8, 1], [17, 2], [18, 9], [17, 15], [18, 21], [11, 22], [3, 21], [1.6, 13]], (q) => (q.x === 9 || q.y === 11 ? 1 : q.x < 9 === q.y < 11 ? 3 : 2));
  const ink = '#5a4632';
  row(D, ink, 4, 15, 4, [8, 12]); row(D, ink, 4, 14, 6, [7]); row(D, ink, 4, 15, 8, [6, 11]); row(D, ink, 4, 10, 13, [8]);
  dabs(D, '#2a3a6a', [[4, 17], [5, 16], [6, 17], [7, 16], [8, 17], [9, 17], [12, 18], [13, 17], [14, 18], [15, 17], [15, 19]]);
  return D;
}
// The Noon Whistle: a brass barrel with its mouthpiece and slot, a ring and a loop of cord.
function whistle() {
  const D = new Drawing(26, 19);
  limb(D, ramp4('#7a3a2a'), [[5, 9], [3, 4], [8, 1.6], [14, 3], [20, 1.8]], [0.6, 0.6, 0.6, 0.6, 0.6], { line: false, cast: false });
  round(D, BRASS, [[9, 7], [24, 7], [24, 11.4], [9, 11.4]], 2.2);
  lump(D, BRASS, 8.6, 11.6, 6, 6);
  lump(D, ramp4('#3a2c18'), 8.6, 11.6, 2, 2, 0, { cast: false });
  dabs(D, INK, [[14, 7], [15, 7], [16, 7], [14, 8], [15, 8]]);
  dabs(D, tint(BRASS[3], 0.18), [[5, 8], [6, 7], [19, 8], [20, 8]]);
  dabs(D, '#c0563a', [[8, 11]]);
  return D;
}
// The Hag's Good Spoon: silver, a heron on the handle's end, a bite out of the bowl.
function spoon() {
  const D = new Drawing(18, 31);
  limb(D, SILVER, [[8, 20], [8, 14], [8, 10]], [1.1, 0.9, 0.9]);
  // the heron: a body, a long neck and beak
  lump(D, SILVER, 6.8, 9, 4.6, 2.3, -0.25);
  limb(D, SILVER, [[9.6, 8], [11.6, 5.8], [9.4, 3.8], [11, 1.9]], [1.1, 0.8, 0.8, 1.2], { cast: false });
  limb(D, BRASS, [[12.4, 2.2], [16.6, 3.2]], [0.7, 0.4], { cast: false });
  dabs(D, INK, [[11, 1]]);
  const bowl = D.part({ ramp: SILVER });
  for (const q of ellipse(8, 24, 5.2, 6)) if (Math.hypot(q.x + 0.5 - 13, q.y + 0.5 - 27) > 3.2 && Math.hypot(q.x + 0.5 - 14, q.y + 0.5 - 23.6) > 2) D.put(bowl, q.x, q.y, 3 - toneOf(litOf(q.N), CUT4) + (q.q > 0.72 ? 2 : 0));
  dabs(D, '#ffffff', [[5, 21], [5, 22], [6, 20]]);
  return D;
}
// The Patient Kettle: black iron, a spout, a hoop of a handle, and steam where there is no fire.
function kettle() {
  const D = new Drawing(29, 25);
  limb(D, IRON, [[6, 12], [7, 5], [14, 3.4], [20, 5], [21, 12]], [0.8, 0.8, 0.8, 0.8, 0.8]);
  limb(D, IRON, [[19, 17], [23, 14], [26, 9.6]], [2, 1.5, 1.1]);
  lump(D, IRON, 13.6, 17, 8.6, 6.6);
  flat(D, IRON, [[7, 22.4], [20, 22.4], [19, 24], [8, 24]], 0, { cast: false });
  lump(D, IRON, 13.6, 11.4, 5, 1.6);
  lump(D, BRASS, 13.6, 9.6, 1.3, 1.2);
  dabs(D, '#9a9aaa', [[8, 14], [9, 13], [8, 15]]);
  for (const [x, y, o] of [[27, 7, 0.8], [26, 5, 0.7], [27, 3, 0.55], [26, 1, 0.4]]) D.spark(x, y, `rgba(230, 236, 240, ${o})`);
  return D;
}
// The Last of the Chalk: a stub in an open tin, dust round it.
function chalk() {
  const D = new Drawing(27, 18);
  flat(D, TIN, [[3, 1.4], [23, 1.4], [24, 8], [2, 8]], (q) => (q.y < 3 ? 3 : q.x < 5 || q.x > 21 ? 1 : 0));
  flat(D, TIN, [[1.6, 7], [25, 7], [25, 16.6], [1.6, 16.6]], (q) => (q.y === 7 ? 0 : q.y < 9 ? 3 : q.y > 14 ? 1 : 2));
  round(D, CHALK, [[7, 5.4], [18.6, 3], [19.6, 6.6], [8, 9]], 2);
  dabs(D, '#ffffff', [[8, 6], [9, 5], [10, 5], [11, 5]]);
  // the maker's mark on the tin: an arrow, as the surveyors chalk
  dabs(D, TIN[0], [[10, 12], [11, 12], [12, 12], [13, 12], [14, 12], [15, 12], [14, 11], [14, 13], [13, 10], [13, 14]]);
  dabs(D, CHALK[2], [[4, 9], [6, 8], [20, 8], [22, 9], [21, 7]]);
  return D;
}
// The Seventh Candle: never lit, its wick white, a ribbon round it, in a plain tin holder.
function candle() {
  const D = new Drawing(18, 29);
  lump(D, TIN, 9, 25.6, 7.6, 2.6);
  limb(D, TIN, [[14.6, 25], [17, 23], [15.4, 21.4]], [0.7, 0.7, 0.6], { cast: false });
  const c = D.part({ ramp: WAX });
  for (let y = 5; y <= 24; y++) for (let x = 6; x <= 11; x++) D.put(c, x, y, [2, 3, 3, 2, 1, 1][x - 6]);
  dabs(D, WAX[3], [[7, 5], [8, 5], [9, 5], [10, 5]]);
  const w = D.part({ ramp: ramp4('#f6f4ee'), line: false, cast: false });
  for (let y = 2; y <= 4; y++) D.put(w, y === 2 ? 9 : 8, y, 2);
  const r = D.part({ ramp: RED, line: false });
  for (let x = 6; x <= 11; x++) { D.put(r, x, 15, x < 9 ? 3 : 2); D.put(r, x, 16, x < 9 ? 2 : 1); }
  limb(D, RED, [[10, 16.4], [12.6, 18], [12, 20.6]], [0.7, 0.7, 0.5], { line: false });
  return D;
}
// An Inch of Pencil: chewed at one end, sharpened with a knife, and the line it was in the middle of.
function pencil() {
  const D = new Drawing(27, 19);
  const at = (u, v) => [4 + u * 0.86 - v * 0.5, 4 + u * 0.5 + v * 0.86];
  const strip = (u0, u1, v0, v1, ramp, tone, opts) => flat(D, ramp, [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], tone, opts);
  strip(0, 14, -3, 3, ramp4('#3f6f5a'), 2);
  strip(0, 14, -3, -1, ramp4('#3f6f5a'), 3, { line: false, cast: false });
  strip(0, 14, 1.2, 3, ramp4('#3f6f5a'), 1, { line: false, cast: false });
  flat(D, WOOD, [at(14, -3), at(20, -0.8), at(20, 0.8), at(14, 3)], (q) => (q.x + q.y) % 5 ? 4 : 3, { line: false });
  flat(D, ramp4('#4a4a54'), [at(19.4, -1.1), at(23, 0), at(19.4, 1.1)], 1, { line: false, cast: false });
  // the teeth marks
  dabs(D, WOOD[4], [[4, 5], [6, 3], [5, 7], [7, 5]]); dabs(D, WOOD[2], [[5, 4], [3, 6]]);
  // the hill it stopped halfway along
  for (const [x, y] of [[2, 17], [3, 16], [5, 15], [7, 14], [9, 14], [11, 14], [13, 15], [15, 16], [17, 16], [19, 17], [21, 17]]) D.spark(x, y, 'rgba(230, 224, 206, 0.75)');
  return D;
}

const THINGS = { first_contract: contract, noon_whistle: whistle, good_spoon: spoon, patient_kettle: kettle, last_chalk: chalk, seventh_candle: candle, pencil_stub: pencil };
export const KEEPSAKES = Object.keys(THINGS);

// The hole, stage by stage, on whatever ground it is dug in (its own bare earth): the turf cut, a hole with its heap, a deep one, and
// the box's lid in it. 44 by 16, its rim level with the ground.
function hole(stage) {
  const D = new Drawing(44, 16);
  const pit = D.part({ ramp: ['#1c120a', '#2a1a0e', '#38240f', '#4a3018'], cast: false });
  const rx = [9, 11, 13, 13][stage], ry = [1.4, 2.2, 3, 3][stage];
  const rim = D.part({ ramp: SOIL, cast: false });
  for (const q of ellipse(16, 12.4, rx + 1.6, ry + 1)) D.put(rim, q.x, q.y, 2 + (hash(q.x, q.y) < 25 ? 1 : 0) - (q.y > 13 ? 1 : 0));
  for (const q of ellipse(16, 12.4, rx, ry)) D.put(pit, q.x, q.y, q.y < 12.4 - ry * 0.4 ? 0 : 1);
  // the heap beside it
  if (stage > 0) {
    const h = [0, 5, 8, 9][stage], heap = D.part({ ramp: SOIL });
    for (const q of domed(polygon([[27, 14.6], [30, 14 - h * 0.6], [34, 14.4 - h], [38, 14 - h * 0.7], [42.6, 14.6]]), 4)) D.put(heap, q.x, q.y, toneOf(litOf(q.N)) - (hash(q.x, q.y) < 18 ? 1 : 0));
    dabs(D, SOIL[4], [[32, 12], [36, 13], [38, 11]]);
  }
  // the box, its lid standing up out of the dark
  if (stage === 3) {
    flat(D, WOOD, [[8.6, 7], [23.4, 7], [24, 13], [8, 13]], (q) => (q.y === 7 ? 4 : q.y === 10 ? 1 : 3));
    for (const x0 of [10, 20]) flat(D, BRASS, [[x0, 7], [x0 + 2, 7], [x0 + 2, 13], [x0, 13]], (q) => (q.x === x0 ? 3 : 1), { line: false });
    flat(D, BRASS, [[14, 8], [18, 8], [18, 12], [14, 12]], (q) => (q.x === 14 || q.y === 8 ? 3 : 2));
    dabs(D, INK, [[15, 9], [16, 9], [15, 10]]);
  }
  return D;
}
export const HOLES = ['The turf cut', 'A good start', 'Up to the elbows', 'Struck wood'];

const drawn = new Map();
const once = (key, make) => { if (!drawn.has(key)) drawn.set(key, pixelsOf(make())); return drawn.get(key); };
export const keepsakePixels = (id) => once(id, THINGS[id]);
export const holePixels = (stage) => once(`hole${stage}`, () => hole(stage));
export const keepsakeCanvas = (id, scale = 3) => pixelCanvas(keepsakePixels(id), scale);
export const holeCanvas = (stage, scale = 3) => pixelCanvas(holePixels(stage), scale);

// The torn map: 88 by 60, in four quarters torn from one another, the first `n` in hand (upper left, lower right, upper right, lower
// left), the rest only a faint edge. Hills, trees, a river and a dotted track cross it; the X shows once it is whole.
const MW = 88, MH = 60;
const ORDER = [0, 3, 1, 2]; // quarter by quarter: 0 upper left, 1 upper right, 2 lower left, 3 lower right
const tearX = (y) => 44 + Math.round(1.6 * Math.sin(y * 0.55) + (hash(3, y) % 3) - 1);
const tearY = (x) => 30 + Math.round(1.4 * Math.sin(x * 0.4) + (hash(x, 7) % 3) - 1);
const quarterAt = (x, y) => (y < tearY(x) ? 0 : 2) + (x < tearX(y) ? 0 : 1);
export function mapPixels(n) {
  const col = new Array(MW * MH).fill(null), have = new Set(ORDER.slice(0, n));
  const worn = (k, at) => Math.round(1 + 0.9 * Math.sin(k * 0.31 + at) * Math.sin(k * 0.13 + at * 2)); // the edges, a little uneven
  const inside = (x, y) => x >= worn(y, 1) && x < MW - worn(y, 4) && y >= worn(x, 2) && y < MH - worn(x, 5);
  const held = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && inside(x, y) && have.has(quarterAt(x, y));
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (!held(x, y)) {
      // where a missing piece would lie: its outer edge, dashed
      if (inside(x, y) && (x < 3 || y < 3 || x > MW - 4 || y > MH - 4) && (x + y) % 6 < 3) col[y * MW + x] = 'rgba(226, 207, 158, 0.28)';
      continue;
    }
    const edge = !held(x - 1, y) || !held(x + 1, y) || !held(x, y - 1) || !held(x, y + 1);
    const torn = held(x, y) && [[1, 0], [0, 1]].some(([dx, dy]) => held(x + dx, y + dy) && quarterAt(x + dx, y + dy) !== quarterAt(x, y));
    col[y * MW + x] = edge ? '#7a5a30' : torn ? '#b0935c' : hash(x, y) < 6 ? '#d2bb84' : x < 5 || y < 5 || x > MW - 6 || y > MH - 6 ? '#d6c08c' : '#e8d8aa';
  }
  const ink = (x, y, c = '#6a4a2a') => { x = Math.round(x); y = Math.round(y); if (held(x, y) && col[y * MW + x] !== '#7a5a30') col[y * MW + x] = c; };
  // hills, upper left; a wood, upper right; a river from the top to the lower left; a house and stones, lower right
  for (const [hx, hy, r] of [[14, 16, 6], [25, 13, 7], [34, 19, 5]]) for (let a = 0; a <= 40; a++) { const t = Math.PI * (a / 40); ink(hx - Math.cos(t) * r, hy - Math.sin(t) * r * 0.8); if (a > 26 && a % 3 === 0) ink(hx - Math.cos(t) * r * 0.6, hy - Math.sin(t) * r * 0.45); }
  for (const [tx, ty] of [[56, 12], [62, 9], [68, 13], [74, 10], [64, 17], [72, 19]]) { for (let k = 0; k < 5; k++) for (let i = -Math.floor(k / 2); i <= Math.floor(k / 2); i++) ink(tx + i, ty + k, k === 4 || i === Math.floor(k / 2) ? '#4a5a34' : '#7a8a54'); ink(tx, ty + 5); }
  for (let y = 2; y < MH - 2; y++) { const x = 46 - (y - 2) * 0.62 + 3 * Math.sin(y * 0.22); ink(x, y, '#5a7a8a'); ink(x + 2, y, '#5a7a8a'); ink(x + 1, y, '#9ab4ba'); }
  for (const [x, y] of [[70, 40], [71, 39], [72, 38], [73, 39], [74, 40], [70, 41], [70, 42], [70, 43], [74, 41], [74, 42], [74, 43], [71, 43], [72, 43], [73, 43], [72, 42]]) ink(x, y);
  for (const [sx, sy] of [[60, 50], [66, 52], [78, 49]]) for (let k = 0; k < 4; k++) { ink(sx, sy - k); ink(sx + 1, sy - k, '#8a6a44'); }
  // the track, from the hills over the river to the house, and round to the X
  for (let i = 0; i <= 60; i++) if (i % 4 < 2) { const t = i / 60; ink(14 + 54 * t, 22 + 20 * t + 5 * Math.sin(t * 6), '#a8482c'); }
  for (let i = 0; i <= 36; i++) if (i % 4 < 2) { const t = i / 36; ink(68 - 34 * t, 45 + 4 * Math.sin(t * 5), '#a8482c'); }
  if (n >= 4) for (let k = -3; k <= 3; k++) for (const w of [0, 1]) { ink(31 + k + w, 45 + k, '#b0241c'); ink(31 + k + w, 45 - k, '#b0241c'); }
  return { w: MW, h: MH, col, shadow: new Uint8Array(MW * MH) };
}
export const mapCanvas = (n, scale = 3) => pixelCanvas(mapPixels(n), scale);
