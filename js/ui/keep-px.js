// The keep and its buildings as pixel art (Phase 7, step 1, Rob's option A after the first drawing looked too much like a picture
// book): each building drawn on a small grid, one grid square to a sprite pixel, and shown three or four times over with
// smoothing off, as the heroes are. Muted stone, timber and slate, at dusk, standing in the keep's courtyard. A building grows
// as a real one would: pegs and a timber frame under scaffolding (level 1), the walls up (4), roofed and finished (7), then
// lived in, with lit windows, banners and smoke (10). Every shape gets the sprites' dark outline. Rob passed the first two
// (the Training Yard, made more soldierly at his word, and the Chapel); the other five are drawn the same way. Then the keep
// itself (`keepSceneCanvas`: the keep's tower in the middle of its courtyard, the seven buildings round it, the walls growing
// with the levels built in all, `keepStageOf`) and the map's small keep (`keepMarkCanvas`, `keepMarkURL`), which replaced the
// first drawing (js/ui/keep.js, gone).

import { stageOf } from '../../data/stronghold.js';

const W = 56, H = 52, GROUND = 46; // the canvas, and the bottom row a building stands on

const P = {
  ink: '#1c1418',
  stoneL: '#948b7d', stone: '#766e63', stoneD: '#5a544b', mortar: '#443f39',
  limeL: '#b4ab9a', lime: '#9a9182', limeD: '#7a7266',
  wood: '#7a5634', woodL: '#9a7048', woodD: '#4e3622', pole: '#a8875a',
  tileL: '#9a5a40', tile: '#7e4432', tileD: '#5c3024',
  slateL: '#66707f', slate: '#4e5664', slateD: '#383e4a',
  glass: '#283040', lamp: '#ffd27a', lampD: '#e89a40', glow: '#ffe9b0',
  straw: '#b89a5c', strawD: '#8c7040', canvas: '#c4b89a',
  red: '#8e2c2a', redL: '#b03c34', gold: '#d8b040', goldL: '#f2d270', blue: '#3a5aa0', green: '#4a7a3a',
  smoke: '#8c8a90', smokeL: '#a8a6ac',
  iron: '#3a3a42', ironL: '#5c5c66',
  gtileL: '#f0d070', gtile: '#c8a040', gtileD: '#8a6a24',
  whiteL: '#e6e0d4', white: '#cfc8ba', whiteD: '#a89f8e',
  darkL: '#7a7486', dark: '#5e5868', darkD: '#46404e',
  verdL: '#7cc4b0', verd: '#4e9a8a', verdD: '#2e6a5e',
  rune: '#8af0ff', runeD: '#3aa8d0', violet: '#8a5ac0',
  soil: '#4a3424', leaf: '#5a8a3a', leafL: '#7aaa4a', flowerR: '#c84a4a', flowerV: '#9a6ad0', flowerY: '#e8c84a',
};
const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100;

// A grid of colours (null for empty). Drawing past the edge is ignored.
class Grid {
  constructor(w = W, h = H) { this.w = w; this.h = h; this.c = new Array(w * h).fill(null); }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.c[y * this.w + x]; }
  set(x, y, col) { if (x >= 0 && y >= 0 && x < this.w && y < this.h && col) this.c[y * this.w + x] = col; }
  rect(x, y, w, h, col) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, col); }
  clear(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < this.w && j < this.h) this.c[j * this.w + i] = null; }
}

// ----- the pieces buildings are made of -----

// coursed stone: rows of blocks three high, joints staggered, lit along the top and left, a few darker stones
function stoneWall(g, x, y, w, h, [L, M, D] = [P.stoneL, P.stone, P.stoneD]) {
  for (let j = y; j < y + h; j++) {
    const row = j - y, course = Math.floor(row / 3), off = course % 2 ? 3 : 0;
    for (let i = x; i < x + w; i++) {
      const col = (i - x + off) % 6;
      let c = M;
      if (row % 3 === 2 || col === 5) c = P.mortar;
      else if (row % 3 === 0 || col === 0) c = L;
      else if (hash(Math.floor((i - x + off) / 6), course) < 22) c = D;
      g.set(i, j, c);
    }
  }
}
// a gabled roof of tiles or slate over [x, x+w), its eaves at row y, its ridge `h` rows up
function gableRoof(g, x, w, y, h, [L, M, D]) {
  for (let r = 0; r <= h; r++) {
    const inset = Math.round((r / h) * (w / 2 - 1));
    const j = y - r;
    for (let i = x + inset; i < x + w - inset; i++) {
      const edge = i === x + inset || i === x + w - inset - 1;
      g.set(i, j, edge ? D : r % 2 ? (i % 4 === 0 ? D : M) : (i % 4 === 2 ? M : L));
    }
  }
}
// rafters only: the roof's timber before it is covered
function rafters(g, x, w, y, h) {
  for (let r = 0; r <= h; r++) {
    const inset = Math.round((r / h) * (w / 2 - 1));
    g.set(x + inset, y - r, P.wood); g.set(x + w - inset - 1, y - r, P.wood);
  }
  for (let i = x + 3; i < x + w - 3; i += 5) {
    const r = Math.round(((Math.min(i - x, x + w - 1 - i)) / (w / 2 - 1)) * h);
    for (let k = 0; k <= r; k++) g.set(i, y - k, P.woodD);
  }
  g.rect(x, y, w, 1, P.wood);
}
const post = (g, x, top, bottom = GROUND) => { g.rect(x, top, 2, bottom - top + 1, P.wood); g.rect(x + 1, top, 1, bottom - top + 1, P.woodD); };
const beam = (g, x, y, w) => { g.rect(x, y, w, 2, P.wood); g.rect(x, y + 1, w, 1, P.woodD); };
// scaffolding: light poles and lashed planks, drawn over whatever it stands against
function scaffold(g, x0, x1, top, decks) {
  for (const x of [x0, x1]) g.rect(x, top, 1, GROUND - top + 1, P.pole);
  for (const y of decks) { g.rect(x0 - 1, y, x1 - x0 + 3, 1, P.woodL); g.rect(x0 - 1, y + 1, x1 - x0 + 3, 1, P.woodD); }
  for (let y = top + 2; y < GROUND; y += 6) { g.set(x0 + 1, y, P.pole); g.set(x1 - 1, y + 1, P.pole); }
}
// a window: dark glass, or lamplight (lit), with a mullion; `glass` gives stained glass instead
function windowAt(g, x, y, w, h, lit, glass = null) {
  g.rect(x - 1, y - 1, w + 2, h + 2, P.ink);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const c = glass ? glass[(i + j * 2) % glass.length] : lit ? (j === h - 1 ? P.lampD : (i + j) % 3 ? P.lamp : P.glow) : P.glass;
    g.set(x + i, y + j, c);
  }
  if (w >= 3) g.rect(x + Math.floor(w / 2), y, 1, h, P.ink);
}
// an arched window or door: square below, rounded top
function arch(g, x, y, w, h, col) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const corner = j === 0 && (i === 0 || i === w - 1);
    if (!corner) g.set(x + i, y + j, col);
  }
}
function door(g, x, w, h, col = P.woodD) {
  arch(g, x, GROUND - h + 1, w, h, col);
  for (let j = GROUND - h + 2; j <= GROUND; j++) g.set(x + Math.floor(w / 2), j, P.ink);
  g.set(x + w - 2, GROUND - Math.floor(h / 2), P.gold);
}
const pegs = (g, xs) => xs.forEach((x) => { g.rect(x, GROUND - 2, 1, 3, P.woodL); });
function dummy(g, x) {
  g.rect(x + 2, GROUND - 13, 1, 14, P.woodD);
  g.rect(x, GROUND - 10, 5, 1, P.wood);
  g.rect(x + 1, GROUND - 9, 3, 5, P.straw); g.rect(x + 3, GROUND - 9, 1, 5, P.strawD);
  g.rect(x + 1, GROUND - 13, 3, 3, P.straw); g.set(x + 3, GROUND - 12, P.strawD);
}
function rack(g, x, shields) {
  g.rect(x, GROUND - 7, 1, 8, P.woodD); g.rect(x + 6, GROUND - 7, 1, 8, P.woodD); g.rect(x, GROUND - 7, 7, 1, P.wood);
  for (let i = 1; i < 6; i += 2) g.rect(x + i, GROUND - 6, 1, 6, P.stoneL);
  if (shields) { g.rect(x + 1, GROUND - 4, 3, 4, P.red); g.set(x + 2, GROUND - 3, P.gold); g.rect(x + 4, GROUND - 4, 2, 4, P.blue); }
}
function banner(g, x, top, col = P.red) {
  g.rect(x, top, 1, GROUND - top + 1, P.woodD);
  g.set(x, top - 1, P.gold);
  g.rect(x + 1, top + 1, 5, 8, col);
  g.rect(x + 1, top + 1, 5, 1, P.gold);
  g.set(x + 1, top + 9, col); g.set(x + 2, top + 10, col); g.set(x + 5, top + 9, col); g.set(x + 4, top + 10, col);
  g.rect(x + 3, top + 4, 1, 3, P.goldL);
}
function smoke(g, x, y) {
  [[0, 0], [1, -1], [0, -2], [-1, -3], [0, -4], [1, -5], [1, -6], [0, -7], [2, -8]].forEach(([dx, dy], k) => {
    g.set(x + dx, y + dy, k % 3 ? P.smoke : P.smokeL);
    if (k > 3) g.set(x + dx + 1, y + dy, P.smoke);
  });
}

// ----- more pieces -----

// a long roof seen from the side (a trapezoid), for halls and wards
function longRoof(g, x, w, y, h, [L, M, D]) {
  for (let r = 0; r <= h; r++) {
    const j = y - r;
    for (let i = x + r; i < x + w - r; i++) {
      const edge = i === x + r || i === x + w - r - 1 || r === h;
      g.set(i, j, edge ? D : r % 2 ? (i % 4 === 0 ? D : M) : (i % 4 === 2 ? M : L));
    }
  }
}
// a roof's gable end facing us: the roof's edge, and the wall's triangle inside it
function gableFront(g, x, w, y, h, roof, [L, M, D]) {
  gableRoof(g, x, w, y, h, roof);
  for (let r = 0; r <= h - 3; r++) {
    const inset = Math.round((r / h) * (w / 2 - 1)) + 2, j = y - r;
    for (let i = x + inset; i < x + w - inset; i++) g.set(i, j, r % 3 === 2 ? D : (i + r) % 7 === 0 ? L : M);
  }
}
// timber framing over plaster
function halfTimber(g, x, y, w, h) {
  g.rect(x, y, w, h, P.limeL);
  g.rect(x, y, w, 1, P.woodD); g.rect(x, y + h - 1, w, 1, P.woodD);
  for (let i = x; i < x + w; i += 6) {
    g.rect(i, y, 1, h, P.woodD);
    if (((i - x) / 6) % 2 === 0 && i + 5 < x + w) for (let k = 1; k < h - 1; k++) g.set(i + Math.round((k / (h - 1)) * 5), y + k, P.wood);
  }
  g.rect(x + w - 1, y, 1, h, P.woodD);
}
// battlements along the top of a wall
const merlons = (g, x, top, w, col = P.stoneL) => { for (let i = 0; i < w; i += 3) g.rect(x + i, top - 2, Math.min(2, w - i), 2, col); };
// a square tower with battlements
function tower(g, x, top, w, pal) { stoneWall(g, x, top, w, GROUND - top + 1, pal); merlons(g, x, top, w, pal ? pal[0] : P.stoneL); }
// a round window, with a cross of leading
function roundWin(g, cx, cy, r, lit, glass = null) {
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const d = Math.hypot(i, j);
    if (d > r + 0.3) continue;
    let c = d > r - 0.9 ? P.ink : glass ? glass[(i + j + 20) % glass.length] : lit ? ((i + j) % 2 ? P.lamp : P.glow) : P.glass;
    if (d <= r - 0.9 && (i === 0 || j === 0)) c = P.ink;
    g.set(cx + i, cy + j, c);
  }
}
// iron bars over a window
const bars = (g, x, y, w, h) => { for (let i = x; i < x + w; i += 2) g.rect(i, y, 1, h, P.iron); };
// a fence of stakes and two rails
function fence(g, x0, x1) {
  for (let x = x0; x <= x1; x += 3) g.rect(x, GROUND - 5, 1, 6, P.woodD);
  g.rect(x0, GROUND - 4, x1 - x0 + 1, 1, P.woodL); g.rect(x0, GROUND - 1, x1 - x0 + 1, 1, P.woodL);
}
// an archery butt on its legs, an arrow in it
function target(g, x, arrows = 1) {
  g.rect(x + 1, GROUND - 4, 1, 5, P.woodD); g.rect(x + 4, GROUND - 4, 1, 5, P.woodD);
  const rows = ['.SSSS.', 'SRRRRS', 'SRGGRS', 'SRGGRS', 'SRRRRS', '.SSSS.'];
  const col = { S: P.straw, R: P.red, G: P.goldL };
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') g.set(x + i, GROUND - 10 + j, col[ch]); }));
  if (arrows) { g.rect(x + 3, GROUND - 7, 4, 1, P.woodL); g.set(x + 7, GROUND - 8, P.canvas); g.set(x + 7, GROUND - 6, P.canvas); }
  if (arrows > 1) { g.rect(x + 2, GROUND - 9, 1, 1, P.woodL); g.set(x + 1, GROUND - 11, P.woodL); g.set(x, GROUND - 12, P.canvas); }
}
// an iron-bound chest with a gold lock
function chest(g, x, y = GROUND) {
  g.rect(x, y - 4, 7, 5, P.wood); g.rect(x, y - 4, 7, 1, P.woodL);
  g.rect(x + 1, y - 4, 1, 5, P.iron); g.rect(x + 5, y - 4, 1, 5, P.iron);
  g.set(x + 3, y - 2, P.gold); g.set(x + 3, y - 1, P.gold);
}
// a round shield hung on a wall
const shield = (g, x, y, col) => { g.rect(x, y + 1, 4, 2, col); g.rect(x + 1, y, 2, 4, col); g.set(x + 1, y + 1, P.gold); g.set(x + 2, y + 2, P.ink); };
// a hanging sign on a bracket
function sign(g, x, y, toLeft, mark) {
  const dx = toLeft ? -1 : 1;
  for (let k = 0; k < 5; k++) g.set(x + dx * k, y, P.iron);
  const sx = toLeft ? x - 5 : x + 1;
  g.rect(sx + 1, y + 1, 1, 1, P.iron); g.rect(sx + 3, y + 1, 1, 1, P.iron);
  g.rect(sx, y + 2, 5, 4, P.wood); g.rect(sx, y + 2, 5, 1, P.woodL);
  mark(sx + 2, y + 3);
}
const lantern = (g, x, y) => { g.rect(x, y, 1, 1, P.iron); g.rect(x, y + 1, 1, 2, P.lamp); g.set(x, y + 3, P.iron); };
// the frame of a building at level 1: pegs, posts and a beam, scaffolding on one side
function frameUp(g, x, w, eaves, scaffoldSide) {
  pegs(g, [x, x + w - 1]);
  [x, x + Math.floor(w / 2) - 1, x + w - 2].forEach((px) => post(g, px, eaves + 1));
  beam(g, x, eaves, w);
  if (scaffoldSide === 'left') scaffold(g, x - 3, x + 4, eaves - 6, [eaves - 6, 38]);
  if (scaffoldSide === 'right') scaffold(g, x + w - 5, x + w + 2, eaves - 6, [eaves - 6, 38]);
}
// stone walls going up, with openings cut and the rafters on: level 4
function wallsUp(g, x, w, eaves, pal, holes, roofH, scaffoldSide) {
  stoneWall(g, x, eaves + 1, w, GROUND - eaves, pal);
  holes.forEach(([hx, hy, hw, hh, round]) => (round ? arch(g, hx, hy, hw, hh, P.ink) : g.rect(hx, hy, hw, hh, P.ink)));
  rafters(g, x - 1, w + 2, eaves, roofH);
  if (scaffoldSide === 'left') scaffold(g, x - 4, x + 3, eaves - 4, [eaves - 4, 38]);
  if (scaffoldSide === 'right') scaffold(g, x + w - 4, x + w + 3, eaves - 4, [eaves - 4, 38]);
}

// ----- the seven buildings -----

// The Training Yard: a barracks with its fenced yard, a straw dummy, weapon racks and an archery butt; at the top a timbered
// upper floor and a watchtower flying the keep's banner.
function yard(stage) {
  const g = new Grid(), fx = new Grid();
  const x = 13, w = 30, eaves = 30;
  if (stage === 1) { frameUp(g, x, w, eaves, 'left'); dummy(g, 47); }
  if (stage === 2) {
    wallsUp(g, x, w, eaves, undefined, [[x + 13, 37, 5, 10], [x + 5, 35, 2, 5], [x + 23, 35, 2, 5]], 11, 'left');
    fence(g, 44, 55); dummy(g, 48);
  }
  if (stage === 3) {
    stoneWall(g, x, eaves + 1, w, GROUND - eaves);
    stoneWall(g, x + 22, eaves - 12, 4, 10);
    gableRoof(g, x - 2, w + 4, eaves, 11, [P.tileL, P.tile, P.tileD]);
    g.rect(x + 21, eaves - 13, 6, 2, P.stoneD);
    door(g, x + 12, 6, 10);
    windowAt(g, x + 5, 35, 1, 5, false); windowAt(g, x + 24, 35, 1, 5, false);
    shield(g, x + 7, 34, P.red); shield(g, x + 19, 34, P.blue);
    rack(g, 2, true);
    dummy(g, 45); target(g, 50);
  }
  if (stage === 4) {
    // a watchtower at the left end, the keep's banner on it
    tower(g, 2, 14, 10);
    windowAt(g, 6, 19, 1, 4, true); windowAt(g, 6, 30, 1, 4, true);
    g.rect(6, 4, 1, 9, P.woodD); g.set(6, 3, P.gold);
    g.rect(7, 5, 6, 5, P.red); g.rect(7, 5, 6, 1, P.gold); g.rect(9, 7, 2, 1, P.goldL); g.set(12, 10, P.red); g.set(10, 10, P.red);
    // the barracks: a stone ground floor, a timbered floor above, jettied out, under a long tiled roof
    const up = 33;
    stoneWall(g, x, up, w, GROUND - up + 1);
    halfTimber(g, x - 1, 24, w + 2, 9);
    g.rect(x - 1, up - 1, w + 2, 1, P.woodD);
    longRoof(g, x - 2, w + 4, 23, 7, [P.tileL, P.tile, P.tileD]);
    stoneWall(g, x + 22, 11, 4, 8); g.rect(x + 21, 10, 6, 2, P.stoneD);
    [x + 3, x + 11, x + 19, x + 25].forEach((wx) => windowAt(g, wx, 26, 3, 4, true));
    door(g, x + 12, 6, 10);
    windowAt(g, x + 5, 37, 1, 5, true); windowAt(g, x + 24, 37, 1, 5, true);
    shield(g, x + 7, 37, P.red); shield(g, x + 19, 37, P.blue);
    lantern(g, x + 10, 38);
    smoke(fx, x + 24, 8);
    fx.set(x + 14, GROUND + 1, P.lampD); fx.set(x + 15, GROUND + 1, P.lamp); fx.set(x + 16, GROUND + 1, P.lampD);
    dummy(g, 45); target(g, 50, 2);
  }
  return [g, fx];
}

// The Counting House: a strongbox waiting, then a clerk's office with its sign, a stone house with the scale on its gable,
// and at the top a gilded roof over lit, barred windows.
function counting(stage) {
  const g = new Grid(), fx = new Grid();
  const x = 14, w = 28, eaves = 31, coin = (cx, cy) => { g.rect(cx - 1, cy, 3, 2, P.gold); g.set(cx, cy, P.goldL); };
  const scale = (cx, top) => {
    g.rect(cx, top, 1, 5, P.gold); g.rect(cx - 3, top + 1, 7, 1, P.gold); g.set(cx, top - 1, P.goldL);
    g.set(cx - 3, top + 2, P.gold); g.set(cx + 3, top + 2, P.gold);
    g.rect(cx - 4, top + 3, 3, 1, P.goldL); g.rect(cx + 2, top + 3, 3, 1, P.goldL);
    g.rect(cx - 1, top + 5, 3, 1, P.gold);
  };
  if (stage === 1) { frameUp(g, x, w, eaves, 'right'); chest(g, 3); }
  if (stage === 2) {
    wallsUp(g, x, w, eaves, undefined, [[x + 11, 37, 6, 10, true], [x + 4, 35, 4, 4], [x + 20, 35, 4, 4]], 13, 'right');
    sign(g, x - 1, 33, true, coin); chest(g, 2);
  }
  if (stage >= 3) {
    const lit = stage === 4;
    const roof = lit ? [P.gtileL, P.gtile, P.gtileD] : [P.slateL, P.slate, P.slateD];
    stoneWall(g, x, eaves + 1, w, GROUND - eaves);
    gableFront(g, x - 2, w + 4, eaves, 15, roof, [P.stoneL, P.stone, P.stoneD]);
    scale(x + w / 2 - 1, eaves - 9);
    door(g, x + 11, 6, 10);
    windowAt(g, x + 4, 35, 4, 5, lit); bars(g, x + 4, 35, 4, 5);
    windowAt(g, x + 20, 35, 4, 5, lit); bars(g, x + 20, 35, 4, 5);
    sign(g, x - 1, 33, true, coin);
    if (lit) {
      // gold finials on the ridge and the eaves, a lantern, the coffers by the door, a gold banner
      g.rect(x + w / 2 - 1, eaves - 18, 1, 3, P.goldL); g.set(x - 2, eaves - 1, P.goldL); g.set(x + w + 1, eaves - 1, P.goldL);
      lantern(g, x + 9, 38);
      chest(g, x + w + 2); chest(g, x + w + 4, GROUND - 5);
      banner(g, 2, 24, P.gtile);
      fx.set(x + 13, GROUND + 1, P.lamp); fx.set(x + 14, GROUND + 1, P.lampD);
    } else chest(g, x + w + 3);
  }
  return [g, fx];
}

// The Infirmary: a cot under a canvas awning, then whitewashed walls and herb beds, a long ward with two chimneys, and a lit
// white hall in its physic garden.
function infirmary(stage) {
  const g = new Grid(), fx = new Grid();
  const WHITE = [P.whiteL, P.white, P.whiteD];
  const awning = () => {
    g.rect(2, 37, 1, 10, P.woodD); g.rect(11, 39, 1, 8, P.woodD);
    for (let i = 1; i <= 12; i++) { const y = 35 + Math.floor((i - 1) / 4); g.rect(i, y, 1, 2, P.canvas); g.set(i, y + 2, i % 3 === 1 ? null : P.canvas); if (i % 4 === 0) g.set(i, y, P.whiteD); }
    g.rect(3, GROUND - 2, 8, 1, P.whiteL); g.set(3, GROUND - 3, P.whiteL); g.rect(3, GROUND - 1, 1, 2, P.woodD); g.rect(10, GROUND - 1, 1, 2, P.woodD);
    g.rect(5, GROUND - 3, 6, 1, P.red);
  };
  const beds = (x0, x1, flowers) => {
    g.rect(x0, GROUND - 1, x1 - x0 + 1, 2, P.soil);
    for (let i = x0; i <= x1; i += 2) {
      g.set(i, GROUND - 2, P.leaf); g.set(i, GROUND - 3, P.leafL);
      if (flowers) g.set(i, GROUND - 4, [P.flowerR, P.flowerY, P.flowerV][((i - x0) / 2) % 3]);
    }
  };
  const cross = (cx, cy, col) => { g.rect(cx - 1, cy, 3, 1, col); g.rect(cx, cy - 1, 1, 3, col); };
  if (stage === 1) { frameUp(g, 18, 30, 31, 'right'); awning(); }
  if (stage === 2) {
    wallsUp(g, 16, 30, 31, WHITE, [[29, 37, 5, 10, true], [20, 35, 3, 5], [39, 35, 3, 5]], 9, null);
    awning(); beds(47, 55, false);
  }
  if (stage >= 3) {
    const lit = stage === 4, x = 6, w = 44, eaves = 32;
    stoneWall(g, x, eaves + 1, w, GROUND - eaves, WHITE);
    for (const cx of [x + 8, x + w - 11]) { stoneWall(g, cx, eaves - 12, 3, 10); g.rect(cx - 1, eaves - 13, 5, 2, P.stoneD); if (lit) smoke(fx, cx + 1, eaves - 15); }
    longRoof(g, x - 2, w + 4, eaves, 7, [P.tileL, P.tile, P.tileD]);
    [x + 3, x + 11, x + 29, x + 37].forEach((wx) => windowAt(g, wx, 36, 3, 5, lit));
    door(g, x + 19, 6, 10);
    cross(x + 22, 34, lit ? P.redL : P.red);
    beds(x - 5 < 0 ? 0 : x - 5, x - 1, lit); beds(x + 27, x + 28, lit); beds(x + 14, x + 17, lit);
    if (lit) {
      beds(51, 55, true);
      lantern(g, x + 26, 37);
      g.rect(53, 22, 1, 25, P.woodD); g.set(53, 21, P.gold);
      g.rect(48, 23, 5, 7, P.whiteL); cross(50, 26, P.redL);
      fx.set(x + 21, GROUND + 1, P.lamp); fx.set(x + 22, GROUND + 1, P.lampD);
    }
  }
  return [g, fx];
}

// The Reliquary: a locked chest under a lean-to, then dark stone round a shrine niche, a vaulted room with a round window, and
// at the top a domed treasury in green copper.
function reliquary(stage) {
  const g = new Grid(), fx = new Grid();
  const DARK = [P.darkL, P.dark, P.darkD], x = 15, w = 26, eaves = 31;
  const leanTo = () => {
    g.rect(2, 38, 1, 9, P.woodD); g.rect(11, 36, 1, 11, P.woodD);
    for (let i = 1; i <= 12; i++) g.set(i, 38 - Math.floor((i - 1) / 4), P.woodL), g.set(i, 39 - Math.floor((i - 1) / 4), P.woodD);
    chest(g, 4);
  };
  const niche = (cx, top, lit) => {
    arch(g, cx - 2, top, 5, 8, P.ink);
    g.rect(cx, top + 2, 1, 4, P.gold); g.rect(cx - 1, top + 3, 3, 1, P.gold); g.rect(cx - 1, top + 6, 3, 1, P.goldL);
    if (lit) { fx.set(cx - 1, top + 1, P.lampD); fx.set(cx + 1, top + 1, P.lampD); }
  };
  const studdedDoor = (dx) => { door(g, dx, 6, 10, P.woodD); for (let j = GROUND - 7; j < GROUND; j += 3) { g.set(dx + 1, j, P.ironL); g.set(dx + 4, j, P.ironL); } };
  const buttress = (bx) => { g.rect(bx, 36, 3, 11, P.darkD); g.rect(bx, 40, 3, 1, P.darkL); g.rect(bx + 1, 34, 2, 2, P.darkD); };
  if (stage === 1) { frameUp(g, x, w, eaves, 'right'); leanTo(); }
  if (stage === 2) {
    wallsUp(g, x, w, eaves, DARK, [[x + 10, 37, 6, 10, true]], 13, 'right');
    niche(x + 5, 34, false); chest(g, 4);
  }
  if (stage === 3) {
    stoneWall(g, x, eaves + 1, w, GROUND - eaves, DARK);
    gableFront(g, x - 2, w + 4, eaves, 16, [P.slateL, P.slate, P.slateD], DARK);
    roundWin(g, x + w / 2 - 1, eaves - 6, 3, false);
    studdedDoor(x + 10);
    niche(x + 4, 34, false); niche(x + 21, 34, false);
    buttress(x - 3); buttress(x + w);
    chest(g, 4);
  }
  if (stage === 4) {
    const top = 29, cx = x + w / 2 - 1;
    stoneWall(g, x, top + 1, w, GROUND - top, DARK);
    merlons(g, x, top + 1, w, P.darkL);
    // the drum and dome in green copper, gold ribs and a gold lantern on top
    stoneWall(g, cx - 7, top - 4, 15, 5, DARK);
    const r = 9, base = top - 5;
    for (let j = 0; j <= r; j++) {
      const half = Math.round(Math.sqrt(r * r - j * j));
      for (let i = -half; i <= half; i++) {
        const t = (i + half) / (2 * half + 1);
        let c = t < 0.3 ? P.verdL : t < 0.75 ? P.verd : P.verdD;
        if (i === 0 || Math.abs(i) === Math.round(half * 0.55)) c = P.gold;
        g.set(cx + i, base - j, c);
      }
    }
    g.rect(cx - 1, base - r - 3, 3, 3, P.gold); g.set(cx, base - r - 2, P.lamp); g.rect(cx, base - r - 6, 1, 3, P.goldL);
    roundWin(g, cx, 33, 2, true);
    studdedDoor(x + 10);
    niche(x + 4, 34, true); niche(x + 21, 34, true);
    buttress(x - 3); buttress(x + w);
    banner(g, 2, 24, P.violet);
    lantern(g, x + 8, 39);
    fx.set(cx, GROUND + 1, P.lamp); fx.set(cx + 1, GROUND + 1, P.lampD);
    chest(g, 47);
  }
  return [g, fx];
}

// The Runeworks: a scribe's bench, then a workshop with a glowing rune, a tower with a lens, and at the top a spire with rune
// stones turning round it.
function runeworks(stage) {
  const g = new Grid(), fx = new Grid();
  const x = 6, w = 24, eaves = 33;
  const bench = (bx) => {
    g.rect(bx, GROUND - 4, 9, 1, P.woodL); g.rect(bx, GROUND - 3, 9, 1, P.woodD);
    g.rect(bx + 1, GROUND - 2, 1, 3, P.woodD); g.rect(bx + 7, GROUND - 2, 1, 3, P.woodD);
    g.rect(bx + 2, GROUND - 5, 4, 1, P.canvas); g.set(bx + 4, GROUND - 5, P.runeD);
    g.rect(bx + 7, GROUND - 6, 1, 2, P.limeL); g.set(bx + 7, GROUND - 7, P.lamp);
    g.rect(bx + 10, GROUND - 2, 3, 1, P.wood); g.rect(bx + 10, GROUND - 1, 1, 2, P.woodD); g.rect(bx + 12, GROUND - 1, 1, 2, P.woodD);
  };
  const rune = (rx, ry, lit) => {
    const c = lit ? P.rune : P.runeD;
    g.rect(rx + 1, ry, 1, 5, c); g.set(rx, ry + 1, c); g.set(rx + 2, ry + 1, c); g.set(rx, ry + 3, c); g.set(rx + 2, ry + 4, c);
    if (lit) [[-1, 2], [3, 2], [1, -1], [1, 5]].forEach(([dx, dy]) => fx.set(rx + dx, ry + dy, P.runeD));
  };
  const towerAt = 36, tw = 11;
  const lens = (cx, cy, lit) => {
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      const d = Math.hypot(i, j);
      if (d > 3.3) continue;
      g.set(cx + i, cy + j, d > 2.3 ? P.gold : i + j < -1 ? P.glow : lit ? P.rune : '#9ac8e0');
    }
    if (lit) [[-5, 0], [5, 0], [0, -5]].forEach(([dx, dy]) => fx.set(cx + dx, cy + dy, P.runeD));
  };
  if (stage === 1) { frameUp(g, x, w, eaves, 'left'); bench(40); }
  if (stage === 2) {
    wallsUp(g, x, w, eaves, undefined, [[x + 9, 38, 5, 9, true], [x + 3, 37, 3, 4]], 9, null);
    rune(x + 17, 37, true); bench(40);
  }
  if (stage >= 3) {
    const lit = stage === 4, top = lit ? 20 : 18;
    // the workshop
    stoneWall(g, x, eaves + 1, w, GROUND - eaves);
    gableRoof(g, x - 2, w + 4, eaves, 9, [P.slateL, P.slate, P.slateD]);
    door(g, x + 9, 5, 9);
    windowAt(g, x + 3, 37, 3, 4, lit);
    rune(x + 17, 37, true);
    // the tower, its lens, its roof (a spire at the top)
    stoneWall(g, towerAt, top, tw, GROUND - top + 1);
    windowAt(g, towerAt + 4, 34, 2, 4, lit);
    lens(towerAt + 5, top + 5, lit);
    g.rect(towerAt - 1, top - 1, tw + 2, 1, P.slateD);
    const spire = lit ? 16 : 8;
    for (let r = 0; r < spire; r++) {
      const half = Math.max(0, Math.round((tw + 1) / 2 - (r * (tw + 1)) / 2 / spire));
      g.rect(towerAt + 5 - half, top - 2 - r, half * 2 + 1, 1, r % 2 ? P.slate : P.slateL);
    }
    g.set(towerAt + 5, top - 2 - spire, P.rune);
    if (lit) {
      // rune stones turning round the spire, their path in faint light
      [[towerAt - 4, top - 6], [towerAt + 13, top - 10], [towerAt - 2, top - 14], [towerAt + 12, top + 1]].forEach(([sx, sy]) => {
        g.rect(sx, sy, 2, 2, P.stoneL); g.set(sx + 1, sy + 1, P.stone); g.set(sx, sy, P.rune);
      });
      for (let a = 0; a < 26; a++) {
        const t = (a / 26) * Math.PI * 2;
        fx.set(Math.round(towerAt + 5 + Math.cos(t) * 9), Math.round(top - 7 + Math.sin(t) * 3), a % 3 ? null : P.runeD);
      }
      fx.set(x + 11, GROUND + 1, P.runeD); fx.set(x + 12, GROUND + 1, P.rune);
      banner(g, 49, 26, P.violet);
    }
  }
  return [g, fx];
}

// The Chapel: a wayside altar, then pale stone walls with arched windows, a bell-cote, and at the top a tower and spire with
// lit coloured glass.
function chapel(stage) {
  const g = new Grid(), fx = new Grid();
  const x = 14, w = 26, eaves = 31, LIME = [P.limeL, P.lime, P.limeD];
  const altar = (ax) => { g.rect(ax, GROUND - 3, 5, 4, P.lime); g.rect(ax, GROUND - 3, 5, 1, P.limeL); g.rect(ax + 2, GROUND - 9, 1, 6, P.limeL); g.rect(ax + 1, GROUND - 7, 3, 1, P.limeL); };
  if (stage === 1) { frameUp(g, x, w, eaves, 'right'); altar(46); }
  if (stage === 2) {
    wallsUp(g, x, w, eaves, LIME, [[x + 10, 36, 6, 11, true], [x + 3, 35, 3, 6, true], [x + w - 6, 35, 3, 6, true]], 10, 'left');
    altar(46);
  }
  if (stage >= 3) {
    stoneWall(g, x, eaves + 1, w, GROUND - eaves, LIME);
    gableRoof(g, x - 2, w + 4, eaves, 10, [P.slateL, P.slate, P.slateD]);
    const lit = stage === 4;
    const glass = lit ? [P.red, P.lamp, P.blue, P.goldL, P.green, P.lamp] : null;
    windowAt(g, x + 3, 35, 3, 6, false, glass); windowAt(g, x + w - 6, 35, 3, 6, false, glass);
    door(g, x + 10, 6, 10);
    if (stage === 3) {
      stoneWall(g, x + 10, eaves - 16, 6, 7, LIME);
      g.rect(x + 12, eaves - 14, 2, 3, P.ink); g.rect(x + 12, eaves - 13, 2, 2, P.gold);
      g.rect(x + 12, eaves - 18, 2, 2, P.slate);
      g.rect(x + 12, eaves - 21, 1, 3, P.gold); g.rect(x + 11, eaves - 20, 3, 1, P.gold);
    } else {
      stoneWall(g, x + 8, eaves - 19, 10, 18, LIME);
      g.rect(x + 11, eaves - 16, 4, 5, P.ink); g.rect(x + 12, eaves - 14, 2, 3, P.gold); g.set(x + 12, eaves - 12, P.goldL);
      for (let r = 0; r < 9; r++) { const k = Math.round(r * 0.55); g.rect(x + 8 + k, eaves - 20 - r, 10 - 2 * k, 1, r % 2 ? P.slate : P.slateL); }
      g.rect(x + 12, eaves - 32, 2, 3, P.gold); g.rect(x + 11, eaves - 31, 4, 1, P.gold);
      roundWin(g, x + 12, eaves - 3, 2, false, [P.red, P.lamp, P.blue, P.goldL]);
      fx.set(x + 12, GROUND + 1, P.lamp); fx.set(x + 13, GROUND + 1, P.lampD);
      g.rect(x + 8, GROUND - 2, 1, 3, P.limeL); g.set(x + 8, GROUND - 3, P.lamp);
      g.rect(x + 17, GROUND - 2, 1, 3, P.limeL); g.set(x + 17, GROUND - 3, P.lamp);
      banner(g, 6, 22, P.blue);
    }
    altar(46);
  }
  return [g, fx];
}

// The Guild: a notice board, then a common room, a hall with a banner over its door, and at the top a great hall hung with the
// eight companions' banners.
function guild(stage) {
  const g = new Grid(), fx = new Grid();
  const x = 14, w = 28, eaves = 31;
  const board = (bx) => {
    g.rect(bx + 1, GROUND - 9, 1, 10, P.woodD); g.rect(bx + 7, GROUND - 9, 1, 10, P.woodD);
    g.rect(bx, GROUND - 10, 9, 6, P.wood); g.rect(bx, GROUND - 10, 9, 1, P.woodL);
    [[1, 1, 2, 3], [4, 2, 3, 2], [5, 0, 2, 1], [2, 4, 4, 1]].forEach(([dx, dy, pw, ph]) => g.rect(bx + dx, GROUND - 9 + dy, pw, ph, P.canvas));
    g.set(bx + 2, GROUND - 9, P.red); g.set(bx + 5, GROUND - 8, P.red);
  };
  const benchAt = (bx) => { g.rect(bx, GROUND - 2, 7, 1, P.woodL); g.rect(bx + 1, GROUND - 1, 1, 2, P.woodD); g.rect(bx + 5, GROUND - 1, 1, 2, P.woodD); };
  const hang = (hx, top, col, len = 8) => {
    g.rect(hx - 1, top, 5, 1, P.woodD);
    g.rect(hx, top + 1, 3, len, col); g.rect(hx, top + 1, 3, 1, P.gold);
    g.set(hx, top + len + 1, col); g.set(hx + 2, top + len + 1, col);
  };
  if (stage === 1) { frameUp(g, x, w, eaves, 'right'); board(2); }
  if (stage === 2) {
    wallsUp(g, x, w, eaves, undefined, [[x + 11, 37, 6, 10, true], [x + 4, 35, 4, 4], [x + 20, 35, 4, 4]], 12, null);
    board(2); benchAt(46);
  }
  if (stage === 3) {
    stoneWall(g, x, eaves + 1, w, GROUND - eaves);
    gableFront(g, x - 2, w + 4, eaves, 13, [P.tileL, P.tile, P.tileD], [P.woodL, P.wood, P.woodD]);
    door(g, x + 11, 6, 10);
    windowAt(g, x + 4, 35, 4, 4, false); windowAt(g, x + 20, 35, 4, 4, false);
    hang(x + 12, eaves - 7, P.red, 10);
    board(2); benchAt(46);
  }
  if (stage === 4) {
    const X = 3, Wd = 50, E = 29;
    const COLS = ['#d6d6de', '#d0602a', '#8e5a2e', '#5a6a86', '#4a8a5a', '#b89a3a', '#6e4a2a', '#7a4a8a'];
    stoneWall(g, X, E + 1, Wd, GROUND - E);
    for (const cx of [X + 9, X + Wd - 12]) { stoneWall(g, cx, E - 12, 3, 10); g.rect(cx - 1, E - 13, 5, 2, P.stoneD); smoke(fx, cx + 1, E - 15); }
    longRoof(g, X - 2, Wd + 4, E, 8, [P.tileL, P.tile, P.tileD]);
    [X + 2, X + 8, X + 14, X + 20, X + 27, X + 33, X + 39, X + 45].forEach((hx, i) => hang(hx, E + 2, COLS[i], 7));
    for (const wx of [X + 6, X + 12, X + 18, X + 31, X + 37, X + 43]) windowAt(g, wx, 41, 1, 3, true);
    door(g, X + 22, 6, 11);
    lantern(g, X + 20, 38); lantern(g, X + 29, 38);
    fx.set(X + 24, GROUND + 1, P.lamp); fx.set(X + 25, GROUND + 1, P.lampD);
  }
  return [g, fx];
}

const DRAW = { yard, counting, infirmary, reliquary, runeworks, chapel, guild };
export const PX_BUILDINGS = Object.keys(DRAW);

// ----- the courtyard behind: a dusk sky, the keep's curtain wall, flagstones -----
function courtyard(ctx) {
  const sky = ['#26243e', '#302c4a', '#3c3452', '#4c3c56', '#5e4656', '#765252', '#8e604e', '#a87048'];
  for (let y = 0; y < 22; y++) {
    const t = (y / 22) * (sky.length - 1), i = Math.floor(t), f = t - i;
    for (let x = 0; x < W; x++) {
      const pick = f > 0.5 + ((hash(x, y) % 50) - 25) / 100 ? i + 1 : i; // dithered between bands
      ctx.fillStyle = sky[Math.min(sky.length - 1, pick)];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  for (const [sx, sy] of [[7, 3], [23, 6], [41, 2], [50, 9], [33, 11]]) { ctx.fillStyle = '#d8d4e8'; ctx.fillRect(sx, sy, 1, 1); }
  // the curtain wall with its battlements
  for (let y = 18; y < 36; y++) for (let x = 0; x < W; x++) {
    const row = y - 22, merlon = y < 22 && (x % 8) >= 5;
    if (y < 22 && !merlon) continue;
    let c = '#48433e';
    if (row >= 0 && row % 4 === 3) c = '#36322e';
    else if (row >= 0 && (x + (Math.floor(row / 4) % 2) * 4) % 8 === 0) c = '#36322e';
    else if (y === 18 || row === 0) c = '#5c5650';
    ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1);
  }
  // the flagstones of the courtyard
  for (let y = 36; y < H; y++) for (let x = 0; x < W; x++) {
    const row = Math.floor((y - 36) / 4), off = row % 2 ? 5 : 0;
    let c = hash(Math.floor((x + off) / 10), row) < 40 ? '#55504a' : '#5e5852';
    if ((y - 36) % 4 === 3 || (x + off) % 10 === 0) c = '#433f3a';
    ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1);
  }
}

// Paint a grid with the sprites' outline round every filled square.
function paintGrid(ctx, g, outline = true) {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    let c = g.get(x, y);
    if (!c && outline && (g.get(x - 1, y) || g.get(x + 1, y) || g.get(x, y - 1) || g.get(x, y + 1))) c = P.ink;
    if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
}

// A canvas with one building at a stage (1 to 4) in the courtyard, shown `scale` times over.
export function buildingCanvas(id, stage, scale = 3) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  c.style.width = `${W * scale}px`; c.style.height = `${H * scale}px`;
  c.style.imageRendering = 'pixelated';
  const ctx = c.getContext('2d');
  courtyard(ctx);
  // a soft shadow where the building stands
  ctx.fillStyle = 'rgba(20,16,12,0.35)';
  ctx.fillRect(6, GROUND + 1, W - 12, 2);
  const [g, fx] = DRAW[id](stage);
  paintGrid(ctx, g);
  paintGrid(ctx, fx, false);
  return c;
}

// ----- the keep itself, with the seven buildings round its courtyard -----

// How far the keep's own walls have grown, from the levels built in all: 0 a lone tower behind a timber palisade, 1 a stone
// curtain wall from 14, 2 towers at the wall's ends from 35, 3 gold pennants on every tower and every window lit at 70.
export const keepStageOf = (total) => (total >= 70 ? 3 : total >= 35 ? 2 : total >= 14 ? 1 : 0);

const SW = 304, SH = 120;       // the scene, in sprite pixels
const BACK = 76, FRONT = 112;   // the ground lines of the back row and the front row
const WALL_TOP = 48, YARD = 66; // the curtain wall's top, and where the courtyard's floor begins
// where each building stands: its row and the left edge of its 56-pixel plot; the keep's tower stands between the back four
const SPOTS = {
  yard: ['back', 16], counting: ['back', 72], reliquary: ['back', 176], runeworks: ['back', 232],
  infirmary: ['front', 46], guild: ['front', 124], chapel: ['front', 206],
};
export const KEEP_SPOTS = SPOTS;

// a plot not built yet: stakes and a rope
function emptyPlot() {
  const g = new Grid();
  for (const x of [14, 24, 34, 42]) g.rect(x, GROUND - 3, 1, 4, P.woodL);
  for (let x = 14; x <= 42; x++) g.set(x, GROUND - 2, (x % 10 === 4) ? P.woodL : P.canvas);
  return g;
}

function sceneBack(ctx, stage) {
  // the sky, dithered from night down to the last of the light, with stars
  const sky = ['#22203a', '#2a2742', '#302c4a', '#3c3452', '#4c3c56', '#5e4656', '#765252', '#8e604e', '#a87048'];
  for (let y = 0; y < 58; y++) {
    const t = (y / 58) * (sky.length - 1), i = Math.floor(t), f = t - i;
    for (let x = 0; x < SW; x++) {
      ctx.fillStyle = sky[Math.min(sky.length - 1, f > 0.5 + ((hash(x, y) % 50) - 25) / 100 ? i + 1 : i)];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  ctx.fillStyle = '#d8d4e8';
  for (let k = 0; k < 26; k++) { const x = hash(k, 7) * 3 % SW, y = hash(k, 3) % 30; ctx.fillRect(x, y, 1, 1); }
  // far hills
  for (let x = 0; x < SW; x++) {
    const top = 46 + Math.round(4 * Math.sin(x / 23) + 3 * Math.sin(x / 9 + 1));
    ctx.fillStyle = '#3a3048'; ctx.fillRect(x, top, 1, 60 - top);
  }
  if (stage === 0) {
    // a timber palisade, its stakes pointed
    for (let x = 0; x < SW; x++) {
      const k = x % 4, top = 54 + (k === 1 || k === 2 ? 0 : 1);
      ctx.fillStyle = k === 3 ? '#3c2a1c' : k === 0 ? '#6a4a2e' : '#5a3e26';
      ctx.fillRect(x, top, 1, YARD - top);
    }
    ctx.fillStyle = '#3c2a1c'; ctx.fillRect(0, 59, SW, 1); ctx.fillRect(0, 63, SW, 1);
  } else {
    // the curtain wall with its battlements
    for (let y = WALL_TOP - 4; y < YARD; y++) for (let x = 0; x < SW; x++) {
      const row = y - WALL_TOP;
      if (row < 0 && x % 8 < 5) continue;
      let c = '#48433e';
      if (row >= 0 && row % 4 === 3) c = '#36322e';
      else if (row >= 0 && (x + (Math.floor(row / 4) % 2) * 4) % 8 === 0) c = '#36322e';
      else if (row === -4 || row === 0) c = '#5c5650';
      ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1);
    }
  }
  // the courtyard's floor: packed earth and grass inside a palisade, flagstones once the wall is stone
  for (let y = YARD; y < SH; y++) for (let x = 0; x < SW; x++) {
    let c;
    if (stage === 0) {
      c = hash(x, y) < 12 ? '#5a6a3a' : hash(x >> 2, y >> 1) < 45 ? '#5a4a38' : '#4e4030';
    } else {
      const row = Math.floor((y - YARD) / 4), off = row % 2 ? 5 : 0;
      c = hash(Math.floor((x + off) / 10), row) < 40 ? '#55504a' : '#5e5852';
      if ((y - YARD) % 4 === 3 || (x + off) % 10 === 0) c = '#433f3a';
    }
    ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1);
  }
}

// the keep's own stone: its tower always, the towers at the wall's ends from stage 2
function keepItself(stage) {
  const g = new Grid(SW, SH), fx = new Grid(SW, SH);
  const lit = stage === 3;
  const pennant = (x, top, col) => { g.rect(x, top, 1, 6, P.woodD); g.rect(x + 1, top, 4, 1, col); g.rect(x + 1, top + 1, 3, 1, col); g.set(x + 1, top + 2, col); };
  if (stage >= 2) for (const x of [0, SW - 15]) {
    stoneWall(g, x, 34, 15, YARD + 4 - 34);
    merlons(g, x, 34, 15);
    windowAt(g, x + 7, 42, 1, 4, lit); windowAt(g, x + 7, 54, 1, 4, lit);
    if (lit) pennant(x + 7, 25, P.gold);
  }
  // the tower: a square keep, its corner turrets from stage 1, a door up its steps, the banner on top
  const x = 134, w = 36, top = 16;
  stoneWall(g, x, top, w, BACK - top + 1);
  merlons(g, x, top, w);
  if (stage >= 1) for (const tx of [x - 2, x + w - 5]) { stoneWall(g, tx, top - 8, 7, 10); merlons(g, tx, top - 8, 7); }
  for (const [wx, wy] of [[x + 6, 24], [x + 17, 24], [x + 28, 24], [x + 6, 38], [x + 17, 38], [x + 28, 38], [x + 6, 52], [x + 28, 52]]) {
    windowAt(g, wx, wy, 2, 5, lit || (wy === 38 && wx === x + 17) || (stage >= 1 && wy === 52));
  }
  arch(g, x + 13, 60, 10, 15, P.ink); arch(g, x + 14, 61, 8, 14, P.woodD);
  for (let j = 62; j <= 74; j += 4) { g.set(x + 15, j, P.ironL); g.set(x + 20, j, P.ironL); }
  g.rect(x + 12, BACK - 1, 12, 1, P.stoneL); g.rect(x + 11, BACK, 14, 1, P.stoneD);
  lantern(g, x + 10, 63); lantern(g, x + 25, 63);
  g.rect(x + 17, 1, 1, 13, P.woodD); g.set(x + 17, 0, P.gold);
  g.rect(x + 18, 2, 9, 6, P.red); g.rect(x + 18, 2, 9, 1, lit ? P.goldL : P.redL);
  g.rect(x + 21, 4, 3, 2, P.gold); g.set(x + 26, 8, P.red); g.set(x + 24, 8, P.red);
  if (lit) { pennant(x, top - 16, P.gold); pennant(x + w - 2, top - 16, P.gold); }
  fx.set(x + 17, BACK + 1, P.lampD); fx.set(x + 18, BACK + 1, P.lamp);
  return [g, fx];
}

// The keep's picture: `levels` maps each building's id to its level (0 to 10). Shown `scale` times over; it is wider than a
// phone, so the lab (and later the keep's card) lets it scroll sideways.
export function keepSceneCanvas(levels, scale = 2) {
  const total = Object.values(levels).reduce((s, n) => s + (n || 0), 0), stage = keepStageOf(total);
  const c = document.createElement('canvas');
  c.width = SW; c.height = SH;
  c.style.width = `${SW * scale}px`; c.style.height = `${SH * scale}px`;
  c.style.imageRendering = 'pixelated';
  const ctx = c.getContext('2d');
  sceneBack(ctx, stage);
  const [kg, kfx] = keepItself(stage);
  paintGrid(ctx, kg); paintGrid(ctx, kfx, false);
  for (const row of ['back', 'front']) for (const [id, [r, x]] of Object.entries(SPOTS)) {
    if (r !== row) continue;
    const at = stageOf(levels[id] || 0), y = (row === 'back' ? BACK : FRONT) - GROUND;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(20,16,12,0.35)'; ctx.fillRect(6, GROUND + 1, W - 12, 2);
    if (at) { const [g, fx] = DRAW[id](at); paintGrid(ctx, g); paintGrid(ctx, fx, false); } else paintGrid(ctx, emptyPlot());
    ctx.restore();
  }
  return c;
}

// ----- the map's small keep -----

const MW = 30, MH = 24;
function markGrid(stage) {
  const g = new Grid(MW, MH), base = MH - 1;
  const crenel = (x, top, w) => { for (let i = 0; i < w; i += 2) g.set(x + i, top - 1, P.stoneL); };
  const pennant = (x, top, col) => { g.rect(x, top, 1, 4, P.woodD); g.rect(x + 1, top, 2, 1, col); g.set(x + 1, top + 1, col); };
  if (stage >= 2) for (const x of [1, MW - 6]) { g.rect(x, 9, 5, base - 8, P.stone); g.rect(x, 9, 5, 1, P.stoneL); crenel(x, 9, 5); g.set(x + 2, 13, P.ink); if (stage === 3) pennant(x + 2, 4, P.gold); }
  if (stage >= 1) { g.rect(4, 14, MW - 8, base - 13, P.stoneD); g.rect(4, 14, MW - 8, 1, P.stone); crenel(4, 14, MW - 8); }
  g.rect(10, 5, 10, base - 4, P.stoneL);
  g.rect(10, 5, 1, base - 4, P.stone); g.rect(19, 5, 1, base - 4, P.stoneD);
  for (let j = 8; j < base; j += 3) g.rect(11, j, 8, 1, P.stone);
  crenel(10, 5, 10);
  g.set(12, 9, stage === 3 ? P.lamp : P.ink); g.set(17, 9, stage === 3 ? P.lamp : P.ink); g.set(14, 13, P.lamp); g.set(15, 13, stage >= 1 ? P.lamp : P.ink);
  g.rect(13, base - 4, 4, 5, P.woodD); g.rect(14, base - 5, 2, 1, P.woodD);
  g.rect(14, 0, 1, 4, P.woodD); g.rect(15, 0, 4, 2, P.red); g.set(15, 2, P.red);
  if (stage === 3) { pennant(10, 0, P.gold); pennant(19, 0, P.gold); }
  return g;
}
// the map's keep at the levels built in all, as a canvas shown `scale` times over
export function keepMarkCanvas(total, scale = 2) {
  const c = document.createElement('canvas');
  c.width = MW; c.height = MH;
  c.style.width = `${MW * scale}px`; c.style.height = `${MH * scale}px`;
  c.style.imageRendering = 'pixelated';
  paintGrid(c.getContext('2d'), markGrid(keepStageOf(total)));
  return c;
}
// the same as a picture the map's SVG can show (an <image> with this href, pixelated)
export const keepMarkURL = (total) => keepMarkCanvas(total, 1).toDataURL('image/png');
export const KEEP_MARK_SIZE = [MW, MH];
