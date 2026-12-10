// The Hall's plinths in pixel art (Phase 8, step 6), drawn as the keep is (js/ui/keep-px.js): a small grid, one square to a
// sprite pixel, shown two or three times over with smoothing off, every shape in the sprites' dark outline. Five, from what
// every legend starts on to what late gold raises them to (`PLINTHS` in data/legacy.js): plain stone, coursed and chipped;
// white marble, veined, with an inset panel; dark stone bound in bronze with a riveted bronze plaque; pale marble trimmed in
// silver with a star; black marble veined and trimmed in gold, a gold laurel on its face and a glint on its cap.

const W = 66, H = 20;
const INK = '#1c1418';
const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100;

// body: the stone [lit, middle, shade]; trim: the cap, band and base's edge (the body's own when none); vein; joint; panel
const LOOKS = {
  stone: { body: ['#a39a8a', '#878074', '#6a645a'], joint: '#4e493f', panel: 'none', chip: true },
  marble: { body: ['#f6f3ec', '#e2ddd2', '#bdb6a8'], vein: '#a8a194', panel: 'inset' },
  bronze: { body: ['#6a625a', '#524b45', '#3c3632'], trim: ['#eab474', '#b97b3c', '#7a4a20'], panel: 'plaque' },
  silver: { body: ['#dde2e8', '#c0c7d0', '#99a2ae'], trim: ['#ffffff', '#cfd6df', '#8a93a0'], vein: '#aab2bd', panel: 'star' },
  gold: { body: ['#423d3a', '#2e2a28', '#1f1b1a'], trim: ['#fff0a0', '#e0b840', '#9a7420'], vein: '#6a5a2c', panel: 'laurel', glint: true },
};
export const PLINTH_LOOKS = Object.keys(LOOKS);

function grid() {
  const c = new Array(W * H).fill(null);
  return {
    get: (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? null : c[y * W + x]),
    set: (x, y, col) => { if (x >= 0 && y >= 0 && x < W && y < H && col) c[y * W + x] = col; },
    clear: (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) c[y * W + x] = null; },
  };
}

function draw(id) {
  const m = LOOKS[id], [bL, bM, bD] = m.body, [tL, tM, tD] = m.trim ?? m.body;
  const g = grid(), fx = grid();
  // the cap: a slab lit along its top, its ends lit and shaded
  for (let y = 1; y <= 3; y++) for (let x = 2; x <= 63; x++) g.set(x, y, y === 1 || x === 2 ? tL : y === 3 || x === 63 ? tD : tM);
  // the shadow under it
  for (let x = 4; x <= 61; x++) g.set(x, 4, bD);
  // the body
  for (let y = 5; y <= 13; y++) for (let x = 6; x <= 59; x++) {
    let c = x === 6 ? bL : x >= 58 || y === 5 ? bD : bM;
    if (m.joint) {
      const off = y < 9 ? 0 : 4;
      if (y === 9 || ((x - 6 + off) % 9 === 8 && x > 6 && x < 58)) c = m.joint;
      else if (hash(Math.floor((x - 6 + off) / 9), y < 9 ? 0 : 1) < 25 && x > 6 && x < 58 && y > 5) c = bD;
    }
    g.set(x, y, c);
  }
  // veins across the body and the cap
  if (m.vein) for (const [k, len] of [[9, 8], [30, 6], [47, 8]]) for (let i = 0; i < len; i++) {
    const x = k + i + (hash(k, i) < 35 ? 1 : 0), y = 5 + i;
    if (x > 6 && x < 58 && y <= 13) g.set(x, y, m.vein);
  }
  if (m.vein) for (const x of [14, 15, 38, 39, 40, 52]) g.set(x, 2, m.vein);
  // the face
  const px = 24, py = 6, pw = 18, ph = 7;
  const box = (fill, lit, shade) => {
    for (let y = py; y < py + ph; y++) for (let x = px; x < px + pw; x++)
      g.set(x, y, y === py || x === px ? lit : y === py + ph - 1 || x === px + pw - 1 ? shade : fill);
  };
  if (m.panel === 'inset') box(bM, bD, bL);
  if (m.panel === 'plaque') {
    box(tM, tL, tD);
    for (const [x, y] of [[px + 1, py + 1], [px + pw - 2, py + 1], [px + 1, py + ph - 2], [px + pw - 2, py + ph - 2]]) g.set(x, y, tD);
    for (let x = px + 4; x < px + pw - 4; x++) { g.set(x, py + 2, tD); if (x % 3) g.set(x, py + 4, tD); } // lines of lettering
  }
  if (m.panel === 'star') {
    box('#6e7784', tD, tL);
    // a five-pointed star in silver-white
    const cx = px + pw / 2 - 1, cy = py + 1;
    const star = ['...X...', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.'];
    star.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'X') g.set(cx - 3 + i, cy + j, j < 2 || i === 3 ? '#ffffff' : tM); }));
  }
  if (m.panel === 'laurel') {
    box(bD, tM, tD);
    // a wreath: two sprays of leaves curving up from a red tie
    const L = [[-1, 5], [-3, 5], [-4, 4], [-5, 3], [-5, 2], [-4, 1], [-3, 0]];
    const leaf = [[-2, 4], [-4, 5], [-5, 4], [-6, 3], [-6, 2], [-5, 1], [-4, 0]];
    for (const s of [-1, 1]) {
      const at = (dx) => (s < 0 ? 32 + dx : 33 - dx);
      for (const [dx, dy] of L) g.set(at(dx), py + dy, tL);
      for (const [dx, dy] of leaf) g.set(at(dx), py + dy, tM);
    }
    g.set(32, py + 5, '#c83a3a'); g.set(33, py + 5, '#e05a4a'); g.set(32, py + 6, '#c83a3a'); g.set(33, py + 6, '#c83a3a');
  }
  // the band
  for (let x = 4; x <= 61; x++) g.set(x, 14, x === 4 ? tL : x === 61 ? tD : m.trim ? tM : bL);
  // the base: its edge in the trim, then the stone
  for (let y = 15; y <= 18; y++) for (let x = 1; x <= 64; x++)
    g.set(x, y, y === 15 ? (x === 1 ? tL : x === 64 ? tD : m.trim ? tL : bL) : x === 1 ? bL : x === 64 || y === 18 ? bD : bM);
  // plain stone is worn: a chipped corner and a crack
  if (m.chip) {
    g.clear(63, 1); g.clear(62, 1); g.clear(63, 2);
    g.clear(1, 15);
    for (const [x, y] of [[40, 10], [41, 11], [41, 12], [42, 13]]) g.set(x, y, m.joint);
  }
  // gold catches the light
  if (m.glint) {
    fx.set(10, 0, '#ffffff'); fx.set(9, 1, '#ffffff'); fx.set(10, 1, '#ffffff'); fx.set(11, 1, '#ffffff'); fx.set(10, 2, '#fff6c8');
    fx.set(50, 15, '#ffffff');
  }
  return [g, fx];
}

function paint(ctx, g, outline) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let c = g.get(x, y);
    if (!c && outline && (g.get(x - 1, y) || g.get(x + 1, y) || g.get(x, y - 1) || g.get(x, y + 1))) c = INK;
    if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
  }
}

// A canvas with one plinth ('stone', 'marble', 'bronze', 'silver' or 'gold'), shown `scale` times over.
export function plinthCanvas(id, scale = 2) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  c.className = 'plinth-px';
  c.style.width = `${W * scale}px`; c.style.height = `${H * scale}px`;
  c.style.imageRendering = 'pixelated';
  c.setAttribute('aria-hidden', 'true');
  const [g, fx] = draw(LOOKS[id] ? id : 'stone');
  paint(c.getContext('2d'), g, true);
  paint(c.getContext('2d'), fx, false);
  return c;
}
export const PLINTH_SIZE = [W, H];
