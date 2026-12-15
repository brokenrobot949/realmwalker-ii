// The things in a run's rooms and the finds' wrappings, in pixel art at the heroes' scale as the monsters are (js/ui/px-kit.js):
// a Treasure room's chest, a Trap room's spikes and the stone that falls on them, a Shrine room's pedestal (its glow stays the
// run's own light, drawn by css/runs.css), and the three wrappings a sealed find comes in (js/looks.js `wrapFor`): a bundle
// tied with twine from questing, a small chest from a run's rooms, a coffer sealed and stamped from a boss. They were drawn
// in CSS boxes and the icons' line drawings. In the sprite lab only, for Rob to judge, until he passes them (14 December 2026).

import { tint, ramp4, ramp5, Drawing, polygon, domed, ellipse, litOf, toneOf, lump, limb, pixelsOf, paintPixels, pixelCanvas } from './px-kit.js';

const WOOD = ramp5('#5a3a1a', '#8a5a2a', '#a87a40'), DARKWOOD = ramp5('#2e1a10', '#4a2a1a', '#6a4028');
const GOLD = ramp4('#c9962c'), IRON = ramp4('#7a7a86'), STONE = ramp5('#5a524a', '#7a7268', '#9a9286'), STEEL = ramp4('#9a9aa8');
const CLOTH = ramp4('#e6cf98'), TWINE = ramp4('#7a5a2a'), WAX = ramp4('#a82a22');

// a flat face of a box, lit from above: its tone by how high in the face a pixel is (`top` lighter), planks every `plank` rows
function face(D, ramp, pts, { top = 3, bottom = 2, plank = 0, line = true } = {}) {
  const p = D.part({ ramp, line });
  const px = polygon(pts), y0 = Math.min(...px.map((q) => q.y)), y1 = Math.max(...px.map((q) => q.y));
  for (const q of px) {
    const t = Math.round(top + (bottom - top) * ((q.y - y0) / Math.max(1, y1 - y0)));
    D.put(p, q.x, q.y, t - (plank && (q.y - y0) % plank === plank - 1 ? 1 : 0));
  }
  return p;
}
// a band of metal down a box, lit on its left edge
function band(D, ramp, x0, x1, y0, y1) {
  const p = D.part({ ramp, line: false, cast: false });
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) D.put(p, x, y, x === x0 ? 3 : x === x1 ? 1 : 2);
}

// A chest, seen from the front a little above: a rounded lid, planks, two bands down it and a lock. `trim` its metal (gold
// for a Treasure room's, iron for the small chest a find comes in), `wood` its wood. 20 by 16.
function chest({ wood = WOOD, trim = GOLD } = {}) {
  const D = new Drawing(20, 16);
  face(D, wood, [[1, 7], [19, 7], [18.6, 15.6], [1.4, 15.6]], { top: 2, bottom: 1, plank: 3 });
  face(D, wood, [[1, 7.4], [1, 3.6], [2.6, 1.6], [17.4, 1.6], [19, 3.6], [19, 7.4]], { top: 4, bottom: 2 });
  // the lid's edge, over the body
  face(D, wood, [[0.6, 6.6], [19.4, 6.6], [19.4, 8.2], [0.6, 8.2]], { top: 1, bottom: 0 });
  band(D, trim, 3, 4, 2, 15); band(D, trim, 15, 16, 2, 15);
  // the lock: a plate on the lid's edge, its keyhole, a glint
  const lock = D.part({ ramp: trim, line: true, cast: true });
  for (let y = 6; y <= 10; y++) for (let x = 8; x <= 11; x++) D.put(lock, x, y, y === 6 ? 3 : x === 8 ? 3 : x === 11 ? 1 : 2);
  D.dab(9, 8, '#1c1418'); D.dab(10, 8, '#1c1418'); D.dab(9, 9, '#1c1418');
  D.dab(8, 6, tint(trim[3], 0.15));
  return D;
}

// A coffer: smaller, of dark wood, its corners and lock gold, a red wax seal stamped on its front. 16 by 13.
function coffer() {
  const D = new Drawing(16, 13);
  face(D, DARKWOOD, [[1, 6], [15, 6], [14.6, 12.6], [1.4, 12.6]], { top: 2, bottom: 1 });
  face(D, DARKWOOD, [[1, 6.4], [1, 3], [3, 1.2], [13, 1.2], [15, 3], [15, 6.4]], { top: 4, bottom: 2 });
  face(D, GOLD, [[0.6, 5.6], [15.4, 5.6], [15.4, 6.8], [0.6, 6.8]], { top: 2, bottom: 1, line: false });
  // gold at the corners
  for (const [x, y] of [[1, 1], [13, 1], [1, 11], [13, 11]]) band(D, GOLD, x, x + 1, y, y + 1);
  // the seal, a red disc of wax with a stamp in it, hanging under the lock
  const seal = D.part({ ramp: WAX });
  for (const q of ellipse(8, 9.6, 2.4, 2.2)) D.put(seal, q.x, q.y, toneOf(litOf(q.N), [0.2, 0.45, 0.75]));
  D.dab(7, 9, WAX[0]); D.dab(8, 10, WAX[0]); D.dab(7, 8, WAX[3]);
  const lock = D.part({ ramp: GOLD });
  for (let y = 4; y <= 6; y++) for (let x = 7; x <= 8; x++) D.put(lock, x, y, x === 7 ? 3 : 2);
  return D;
}

// A bundle: a sack of cloth, gathered at its neck and tied with twine, its ends flaring over the knot. 16 by 16.
function bundle() {
  const D = new Drawing(16, 16);
  const sack = D.part({ ramp: CLOTH });
  for (const q of domed(polygon([[2, 15.4], [1.2, 11], [2.6, 7.4], [5.6, 5.4], [10.4, 5.4], [13.4, 7.4], [14.8, 11], [14, 15.4]]), 3.5)) {
    // a fold or two running down from the neck
    const fold = (Math.abs(q.x - 6 - (q.y - 6) * 0.25) < 0.5 || Math.abs(q.x - 10.5 + (q.y - 6) * 0.2) < 0.5) && q.y > 6 && q.y < 13;
    D.put(sack, q.x, q.y, toneOf(litOf(q.N), [0.2, 0.45, 0.75]) - (fold ? 1 : 0));
  }
  // the ends over the knot
  const ends = D.part({ ramp: CLOTH });
  for (const q of domed(polygon([[5.4, 5.6], [3.6, 1.6], [6.4, 3], [8, 0.6], [9.6, 3], [12.4, 1.4], [10.6, 5.6]]), 1.4)) D.put(ends, q.x, q.y, toneOf(litOf(q.N), [0.2, 0.45, 0.75]));
  // the twine round the neck, its tails hanging
  const tw = D.part({ ramp: TWINE, line: false, cast: true });
  for (let x = 5; x <= 11; x++) D.put(tw, x, 5, x % 2 ? 2 : 3), D.put(tw, x, 6, 1);
  limb(D, TWINE, [[10.6, 6], [12, 8.4], [11.4, 10.2]], [0.5, 0.45, 0.4], { line: false, cast: false });
  return D;
}

// A Trap room's floor spikes: a row of steel points standing up from a dark slot. 40 by 10.
function spikes() {
  const D = new Drawing(40, 10);
  const slot = D.part({ ramp: ramp4('#2a2420') });
  for (let y = 7; y <= 9; y++) for (let x = 0; x < 40; x++) D.put(slot, x, y, y === 7 ? 2 : 1);
  for (let i = 0; i < 9; i++) {
    const x = 2 + i * 4.4, h = i % 2 ? 6.4 : 7.4;
    const sp = D.part({ ramp: STEEL, cast: false });
    for (const q of polygon([[x - 1.8, 8], [x, 8 - h], [x + 1.8, 8]])) D.put(sp, q.x, q.y, q.x + 0.5 < x ? 3 : 1);
    D.dab(Math.round(x - 0.5), Math.round(8 - h + 1), tint(STEEL[3], 0.15));
  }
  return D;
}
// the stone that falls on them: a rough lump of rock. 10 by 9.
function stone() {
  const D = new Drawing(10, 9);
  const p = D.part({ ramp: STONE });
  for (const q of domed(polygon([[1, 6.4], [1.6, 2.6], [4, 0.8], [7.4, 1.2], [9.2, 3.8], [8.8, 7.6], [5, 8.6], [2, 8.2]]), 2.6)) D.put(p, q.x, q.y, toneOf(litOf(q.N)));
  D.dab(4, 4, STONE[1]); D.dab(5, 5, STONE[1]); D.dab(6, 3, STONE[4]);
  return D;
}

// A Shrine room's pedestal: a stone column on a stepped base, a bowl at its top where the shrine's light burns. 16 by 22.
function pedestal() {
  const D = new Drawing(16, 22);
  face(D, STONE, [[1, 18.6], [15, 18.6], [15, 21.6], [1, 21.6]], { top: 3, bottom: 1 });
  face(D, STONE, [[2.6, 16.6], [13.4, 16.6], [13.4, 18.8], [2.6, 18.8]], { top: 3, bottom: 2 });
  // the column, rounded and fluted
  const col = D.part({ ramp: STONE });
  for (let y = 6; y <= 16; y++) for (let x = 5; x <= 11; x++) {
    const u = (x + 0.5 - 8) / 3.5, N = [u, 0, Math.sqrt(Math.max(0, 1 - u * u))];
    D.put(col, x, y, toneOf(litOf(N)) - ((x === 7 || x === 9) && y > 6 && y < 16 ? 1 : 0));
  }
  face(D, STONE, [[3.6, 4.6], [12.4, 4.6], [12.4, 6.4], [3.6, 6.4]], { top: 3, bottom: 2 });
  // the bowl
  const bowl = D.part({ ramp: STONE });
  for (const q of polygon([[2.6, 1.6], [13.4, 1.6], [11.6, 4.8], [4.4, 4.8]])) D.put(bowl, q.x, q.y, q.y <= 2 ? 1 : q.x < 7 ? 3 : 2);
  return D;
}

const PROPS = { chest: () => chest({ trim: IRON }), treasure: () => chest(), coffer, bundle, spikes, stone, pedestal };
export const PROP_LOOKS = Object.keys(PROPS); // (not PROP_IDS, a piece's properties in data/loot.js)

const drawn = new Map();
export function propPixels(id) {
  if (!drawn.has(id)) drawn.set(id, pixelsOf(PROPS[id]()));
  return drawn.get(id);
}
export function paintProp(c, id, ground = true) { return paintPixels(c, propPixels(id), ground); }
export function propCanvas(id, scale = 3) { return pixelCanvas(propPixels(id), scale); }
