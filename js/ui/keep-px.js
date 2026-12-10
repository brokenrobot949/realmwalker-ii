// The keep's buildings as pixel art (Phase 7, step 1, Rob's option A after the first drawing looked too much like a picture
// book): each building drawn on a small grid, one grid square to a sprite pixel, and shown three or four times over with
// smoothing off, as the heroes are. Muted stone, timber and slate, at dusk, standing in the keep's courtyard. A building grows
// as a real one would: pegs and a timber frame under scaffolding (level 1), the walls up (4), roofed and finished (7), then
// lived in, with lit windows, banners and smoke (10). Every shape gets the sprites' dark outline. This first test draws the
// Training Yard and the Chapel; the other five follow once Rob has judged these.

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
};
const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100;

// A grid of colours (null for empty). Drawing past the edge is ignored.
class Grid {
  constructor() { this.c = new Array(W * H).fill(null); }
  get(x, y) { return x < 0 || y < 0 || x >= W || y >= H ? null : this.c[y * W + x]; }
  set(x, y, col) { if (x >= 0 && y >= 0 && x < W && y < H && col) this.c[y * W + x] = col; }
  rect(x, y, w, h, col) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, col); }
  clear(x, y, w, h) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) this.c[j * W + i] = null; }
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

// ----- the two buildings of the test -----

// The Training Yard: a barracks hall, with its dummies and weapon racks in front.
function yard(stage) {
  const g = new Grid(), fx = new Grid(); // fx: drawn without an outline (smoke, glow)
  const x = 10, w = 32, eaves = 30;
  if (stage === 1) {
    pegs(g, [x, x + w - 1]);
    [x, x + 15, x + w - 2].forEach((px) => post(g, px, eaves + 1));
    beam(g, x, eaves, w);
    scaffold(g, x - 3, x + 4, eaves - 6, [eaves - 6, 38]);
    dummy(g, 46);
  }
  if (stage === 2) {
    stoneWall(g, x, eaves + 1, w, GROUND - eaves);
    g.rect(x + 13, 37, 6, 10, P.ink);
    g.rect(x + 4, 35, 4, 4, P.ink); g.rect(x + 24, 35, 4, 4, P.ink);
    rafters(g, x - 1, w + 2, eaves, 11);
    scaffold(g, x + w - 4, x + w + 3, eaves - 4, [eaves - 4, 38]);
    dummy(g, 47);
    rack(g, 1, false);
  }
  if (stage >= 3) {
    stoneWall(g, x, eaves + 1, w, GROUND - eaves);
    stoneWall(g, x + 22, eaves - 12, 4, 10);
    gableRoof(g, x - 2, w + 4, eaves, 11, [P.tileL, P.tile, P.tileD]);
    g.rect(x + 21, eaves - 13, 6, 2, P.stoneD);
    door(g, x + 13, 6, 10);
    const lit = stage === 4;
    windowAt(g, x + 4, 35, 4, 4, lit); windowAt(g, x + 24, 35, 4, 4, lit);
    dummy(g, 47);
    rack(g, 1, lit);
    if (lit) {
      banner(g, 49, 18);
      g.clear(47, GROUND - 13, 5, 14); dummy(g, 44); // the dummy steps aside for the banner
      smoke(fx, x + 24, eaves - 15);
      fx.set(x + 15, GROUND + 1, P.lampD); fx.set(x + 16, GROUND + 1, P.lamp); fx.set(x + 17, GROUND + 1, P.lampD);
      g.rect(x + 10, 38, 1, 2, P.ink); g.rect(x + 10, 40, 1, 1, P.lamp); // a lantern by the door
    }
  }
  return [g, fx];
}

// The Chapel: pale stone, a slate roof, then a bell-cote, then a tower and spire with lit coloured glass.
function chapel(stage) {
  const g = new Grid(), fx = new Grid();
  const x = 14, w = 26, eaves = 31, LIME = [P.limeL, P.lime, P.limeD];
  const altar = (ax) => { g.rect(ax, GROUND - 3, 5, 4, P.lime); g.rect(ax, GROUND - 3, 5, 1, P.limeL); g.rect(ax + 2, GROUND - 9, 1, 6, P.limeL); g.rect(ax + 1, GROUND - 7, 3, 1, P.limeL); };
  if (stage === 1) {
    pegs(g, [x, x + w - 1]);
    [x, x + 12, x + w - 2].forEach((px) => post(g, px, eaves + 1));
    beam(g, x, eaves, w);
    scaffold(g, x + w - 4, x + w + 3, eaves - 6, [eaves - 6, 39]);
    altar(46);
  }
  if (stage === 2) {
    stoneWall(g, x, eaves + 1, w, GROUND - eaves, LIME);
    arch(g, x + 10, 36, 6, 11, P.ink);
    arch(g, x + 3, 35, 3, 6, P.ink); arch(g, x + w - 6, 35, 3, 6, P.ink);
    rafters(g, x - 1, w + 2, eaves, 10);
    scaffold(g, x - 4, x + 3, eaves - 4, [eaves - 4, 39]);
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
      // a bell-cote on the ridge
      stoneWall(g, x + 10, eaves - 16, 6, 7, LIME);
      g.rect(x + 12, eaves - 14, 2, 3, P.ink); g.rect(x + 12, eaves - 13, 2, 2, P.gold);
      g.rect(x + 12, eaves - 18, 2, 2, P.slate);
      g.rect(x + 12, eaves - 21, 1, 3, P.gold); g.rect(x + 11, eaves - 20, 3, 1, P.gold);
    } else {
      // the tower and its spire, a rose window over the door, candlelight on the step
      stoneWall(g, x + 8, eaves - 19, 10, 18, LIME);
      g.rect(x + 11, eaves - 16, 4, 5, P.ink); g.rect(x + 12, eaves - 14, 2, 3, P.gold); g.set(x + 12, eaves - 12, P.goldL);
      for (let r = 0; r < 9; r++) { const k = Math.round(r * 0.55); g.rect(x + 8 + k, eaves - 20 - r, 10 - 2 * k, 1, r % 2 ? P.slate : P.slateL); }
      g.rect(x + 12, eaves - 32, 2, 3, P.gold); g.rect(x + 11, eaves - 31, 4, 1, P.gold);
      g.rect(x + 11, eaves - 5, 4, 4, P.ink); g.set(x + 12, eaves - 4, P.red); g.set(x + 13, eaves - 4, P.blue); g.set(x + 12, eaves - 3, P.goldL); g.set(x + 13, eaves - 3, P.lamp);
      fx.set(x + 12, GROUND + 1, P.lamp); fx.set(x + 13, GROUND + 1, P.lampD);
      g.rect(x + 8, GROUND - 2, 1, 3, P.limeL); g.set(x + 8, GROUND - 3, P.lamp);
      g.rect(x + 17, GROUND - 2, 1, 3, P.limeL); g.set(x + 17, GROUND - 3, P.lamp);
      banner(g, 6, 22, P.blue);
    }
    altar(46);
  }
  return [g, fx];
}

const DRAW = { yard, chapel };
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
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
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
