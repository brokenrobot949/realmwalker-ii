// The pixel-art kit the monsters drawn in code share (the dragons first, js/ui/dragon-px.js; then the other monsters,
// js/ui/monster-px.js): one grid square to a sprite pixel at the heroes' scale, shapes shaded by a light from the upper left
// as the keep is lit (js/ui/keep-px.js), parts laid down one over another with a line where one lies over another and a
// shadow cast down and to the right, and the sprites' dark outline round the whole. Pure but for the last two functions,
// which paint on a canvas: the checks and tools can call the rest.

export const INK = '#1c1418';
export const SHADOW = [20, 12, 6, 0.28]; // the ground shadow, as a hero's (js/sprite.js)
export const LIGHT = norm([-0.42, -0.7, 0.58]); // from the upper left and a little in front

export function norm(v) { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100;

// ----- colours -----

export const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const hexOf = (c) => '#' + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
export function toHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
export function fromHsl([h, s, l]) {
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = ((t % 1) + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => v * 255);
}
// `c` lighter (dl > 0) or darker, its hue turned a little toward warm light or cool shade, as pixel artists shade
export function tint(c, dl, turn = 0.035) {
  const [h, s, l] = toHsl(rgbOf(c));
  const goal = dl > 0 ? 1 / 6 : 2 / 3;
  let dh = goal - h; if (dh > 0.5) dh -= 1; if (dh < -0.5) dh += 1;
  const nh = h + Math.sign(dh) * Math.min(Math.abs(dh), turn * Math.min(1, Math.abs(dl) * 6));
  return hexOf(fromHsl([nh, clamp(s + (dl > 0 ? -0.04 : 0.05) * Math.min(1, Math.abs(dl) * 6), 0, 1), clamp(l + dl, 0, 1)]));
}
export const mix = (a, b, t) => { const x = rgbOf(a), y = rgbOf(b); return hexOf(x.map((v, i) => lerp(v, y[i], t))); };
// five tones, darkest first, from a shade, a main colour and a light one
export const ramp5 = (b, a, c) => [tint(b, -0.08), b, a, c, tint(c, 0.1)];
// four, from one colour
export const ramp4 = (d) => [tint(d, -0.22), tint(d, -0.11), d, tint(d, 0.1)];

// ----- shapes: each gives the pixels it covers and, for each, which way the surface faces -----

// A smooth curve through `pts` (Catmull-Rom), its radius from `radii` (one for each point), sampled finely, with each
// sample's length along the curve and its direction.
export function curve(pts, radii) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 0.2));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const at = (j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      out.push({ x: at(0), y: at(1), r: lerp(radii[i], radii[i + 1], t * t * (3 - 2 * t)) });
    }
  }
  const last = pts[pts.length - 1];
  out.push({ x: last[0], y: last[1], r: radii[radii.length - 1] });
  let s = 0;
  out.forEach((p, i) => {
    if (i) s += Math.hypot(p.x - out[i - 1].x, p.y - out[i - 1].y);
    p.s = s;
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)];
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    p.tx = (b.x - a.x) / l; p.ty = (b.y - a.y) / l;
  });
  return out;
}

// The pixels of a tube along a curve: each with `u`, where it lies across the tube (-1 its back, 0 its middle, 1 its
// belly: `n` points to the belly side, the curve's direction turned a quarter to its right), `s`, how far along, and the
// surface's facing.
export function tube(samples, grow = 0) {
  const px = [];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of samples) { x0 = Math.min(x0, p.x - p.r); y0 = Math.min(y0, p.y - p.r); x1 = Math.max(x1, p.x + p.r); y1 = Math.max(y1, p.y + p.r); }
  for (let y = Math.floor(y0) - 1; y <= Math.ceil(y1); y++) for (let x = Math.floor(x0) - 1; x <= Math.ceil(x1); x++) {
    const cx = x + 0.5, cy = y + 0.5;
    let best = -Infinity, bp = null;
    for (const p of samples) { const v = p.r - Math.hypot(cx - p.x, cy - p.y); if (v > best) { best = v; bp = p; } }
    if (best < -grow) continue;
    const nx = -bp.ty, ny = bp.tx;
    const u = clamp(((cx - bp.x) * nx + (cy - bp.y) * ny) / Math.max(bp.r, 0.5), -1, 1);
    const w = Math.sqrt(Math.max(0, 1 - u * u));
    px.push({ x, y, u, s: bp.s, r: bp.r, n: [nx, ny], N: [nx * u, ny * u, w] });
  }
  return px;
}

// The pixels of an ellipse (an egg-shaped lump seen from the side), turned by `rot`.
export function ellipse(cx, cy, rx, ry, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot), R = Math.max(rx, ry) + 1, px = [];
  for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
    const lx = (dx * c + dy * s) / rx, ly = (-dx * s + dy * c) / ry, q = lx * lx + ly * ly;
    if (q > 1) continue;
    px.push({ x, y, q, N: norm([lx * c - ly * s, lx * s + ly * c, Math.sqrt(1 - q) * 1.1]) });
  }
  return px;
}

// The pixels inside a polygon.
export function polygon(pts) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), px = [];
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
    const cx = x + 0.5, cy = y + 0.5;
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > cy) !== (yj > cy) && cx < ((xj - xi) * (cy - yi)) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) px.push({ x, y });
  }
  return px;
}
// points along a gentle curve from a to b, bowed toward `toward` by `bow` (a wing's scalloped edge)
export function bowed(a, b, toward, bow, n = 6) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = [lerp(m[0], toward[0], bow), lerp(m[1], toward[1], bow)];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  });
}

// A shape's pixels given the facing of a rounded lump: highest in its middle, falling away over `round` pixels from its edge.
export function domed(px, round = 2.5) {
  const key = (x, y) => y * 4096 + x;
  const inside = new Set(px.map((p) => key(p.x, p.y)));
  const border = [];
  for (const p of px) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!inside.has(key(p.x + dx, p.y + dy))) border.push([p.x + dx, p.y + dy]);
  const height = new Map();
  for (const p of px) {
    let d = Infinity;
    for (const [bx, by] of border) d = Math.min(d, Math.hypot(p.x - bx, p.y - by));
    const t = Math.min(d, round) / round;
    height.set(key(p.x, p.y), Math.sqrt(t * (2 - t)));
  }
  const hAt = (x, y) => height.get(key(x, y)) ?? 0;
  return px.map((p) => ({ ...p, N: norm([(hAt(p.x - 1, p.y) - hAt(p.x + 1, p.y)) * 1.2, (hAt(p.x, p.y - 1) - hAt(p.x, p.y + 1)) * 1.2, 1]) }));
}

// how lit a surface facing N is, 0 to 1, and that as a tone of `n` (0 darkest)
export const litOf = (N) => clamp(N[0] * LIGHT[0] + N[1] * LIGHT[1] + N[2] * LIGHT[2], 0, 1);
export const TONE5 = [0.18, 0.4, 0.64, 0.86];
export const toneOf = (lit, cuts = TONE5) => cuts.filter((c) => lit >= c).length;

// ----- the drawing: colours laid down part by part, the later in front -----

export class Drawing {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.col = new Array(w * h).fill(null);
    this.own = new Int16Array(w * h).fill(-1);
    this.tone = new Int8Array(w * h);
    this.rampAt = new Array(w * h).fill(null);
    this.parts = [];
    this.fixed = new Uint8Array(w * h);
    this.sparks = []; // drawn last, with no outline: embers, smoke, glints in the air
  }
  spark(x, y, col) { this.sparks.push([x, y, col]); }
  // a new part: its colours (`ramp`, darkest first), whether a line is drawn where it lies over a part behind it, and
  // whether it casts a shadow on the parts behind it
  part({ ramp, line = true, cast = true }) {
    const p = { id: this.parts.length, ramp, line: line ? tint(ramp[0], -0.06) : null, cast };
    this.parts.push(p);
    return p;
  }
  put(part, x, y, tone, col = null) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x, t = clamp(tone, 0, part.ramp.length - 1);
    this.col[i] = col ?? part.ramp[t];
    this.own[i] = part.id; this.tone[i] = t; this.rampAt[i] = col ? null : part.ramp; this.fixed[i] = 0;
  }
  // set a pixel's colour without changing who owns it (eyes, teeth, glints), kept as it is from then on
  dab(x, y, col) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h || this.own[y * this.w + x] < 0) return;
    this.col[y * this.w + x] = col; this.fixed[y * this.w + x] = 1;
  }
  ownerAt(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.own[y * this.w + x]; }
  // one tone darker where a part in front casts its shadow down and to the right, and a line where a part lies over one
  // behind it
  finish() {
    const { w, h } = this, col = this.col.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, me = this.own[i];
      if (me < 0 || this.fixed[i]) continue;
      const near = [this.ownerAt(x - 1, y), this.ownerAt(x + 1, y), this.ownerAt(x, y - 1), this.ownerAt(x, y + 1)];
      const part = this.parts[me];
      if (part.line && near.some((o) => o >= 0 && o < me)) { col[i] = part.line; continue; }
      const shade = [this.ownerAt(x - 1, y - 1), this.ownerAt(x, y - 1), this.ownerAt(x - 1, y)].some((o) => o > me && this.parts[o].cast);
      if (shade && this.rampAt[i]) col[i] = this.rampAt[i][Math.max(0, this.tone[i] - 1)];
    }
    this.col = col;
  }
}

// ----- pieces any beast may be made of -----

// a limb or horn: a tube shaded round, in `ramp`
export function limb(D, ramp, pts, radii, opts = {}) {
  const p = D.part({ ramp, ...opts });
  for (const q of tube(curve(pts, radii), opts.grow ?? 0)) D.put(p, q.x, q.y, toneOf(litOf(q.N), ramp.length === 4 ? [0.2, 0.45, 0.75] : TONE5) + (opts.lift ?? 0));
  return p;
}
// a lump: an ellipse shaded round
export function lump(D, ramp, cx, cy, rx, ry, rot = 0, opts = {}) {
  const p = D.part({ ramp, ...opts });
  for (const q of ellipse(cx, cy, rx, ry, rot)) D.put(p, q.x, q.y, toneOf(litOf(q.N), ramp.length === 4 ? [0.2, 0.45, 0.75] : TONE5) + (opts.lift ?? 0));
  return p;
}

// a wisp of smoke rising from (x, y), leaning toward `lean` (-1 left, 1 right)
export function smokeFrom(D, x, y, lean) {
  [[0, 0], [lean, -1], [lean, -2], [0, -3], [-lean, -4], [-lean, -5], [0, -6], [lean, -7]].forEach(([dx, dy], k) => {
    D.spark(x + dx, y + dy, k % 3 ? 'rgba(150,140,140,0.75)' : 'rgba(190,180,176,0.85)');
    if (k > 2 && k % 2) D.spark(x + dx + lean, y + dy, 'rgba(150,140,140,0.5)');
  });
}

// ----- the finished drawing -----

// The drawing as rows of colours (null where empty), with the outline round it and a pixel to spare on every side; the
// ground shadow apart, as a mask, since it is see-through; sparks over everything, where nothing solid is.
export function pixelsOf(D) {
  D.finish();
  const w = D.w + 2, h = D.h + 2, out = new Array(w * h).fill(null);
  for (let y = 0; y < D.h; y++) for (let x = 0; x < D.w; x++) out[(y + 1) * w + x + 1] = D.col[y * D.w + x];
  const filled = (x, y) => x >= 0 && y >= 0 && x < w && y < h && out[y * w + x] && out[y * w + x] !== INK;
  const lined = out.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (out[y * w + x]) continue;
    if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) lined[y * w + x] = INK;
  }
  // the shadow on the ground under the feet: the lowest filled row, as wide as the beast stands
  let ground = 0, left = w, right = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (lined[y * w + x]) { ground = Math.max(ground, y); }
  for (let x = 0; x < w; x++) for (let y = ground - 3; y <= ground; y++) if (lined[y * w + x]) { left = Math.min(left, x); right = Math.max(right, x); }
  const shadow = new Uint8Array(w * h), cx = (left + right) / 2, rx = (right - left) / 2 + 2;
  for (let y = ground - 2; y <= ground + 1 && y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - (ground - 0.2)) / 1.9;
    if (dx * dx + dy * dy <= 1) shadow[y * w + x] = 1;
  }
  // sparks over everything, where nothing solid is
  for (const [x, y, col] of D.sparks) {
    const i = (y + 1) * w + x + 1;
    if (x + 1 >= 0 && y + 1 >= 0 && x + 1 < w && y + 1 < h && !lined[i]) lined[i] = col;
  }
  return { w, h, col: lined, shadow };
}

// Paints a drawing's pixels on canvas `c` (a page's or an offscreen one), sized to it, one canvas pixel to a sprite pixel;
// `ground` its shadow on the ground under it (a run's scene has it; the Bestiary's box does not).
export function paintPixels(c, { w, h, col, shadow }, ground = true) {
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (ground) {
    g.fillStyle = `rgba(${SHADOW.join(',')})`;
    for (let i = 0; i < w * h; i++) if (shadow[i] && !col[i]) g.fillRect(i % w, Math.floor(i / w), 1, 1);
  }
  for (let i = 0; i < w * h; i++) if (col[i]) { g.fillStyle = col[i]; g.fillRect(i % w, Math.floor(i / w), 1, 1); }
  return { w, h };
}

// A drawing on a canvas of the page, shown `scale` times over (a run's scene draws the heroes 3 times over).
export function pixelCanvas(px, scale = 3) {
  const c = document.createElement('canvas');
  const { w, h } = paintPixels(c, px);
  c.className = 'foe-px';
  c.style.width = `${w * scale}px`; c.style.height = `${h * scale}px`;
  c.style.imageRendering = 'pixelated';
  return c;
}
