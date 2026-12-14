// The dragons as pixel art, drawn in code at the heroes' scale (as js/ui/keep-px.js draws the keep): one grid square to a
// sprite pixel, shown three times over in a run with smoothing off, as the heroes are. The first drawings were one small map
// recoloured (js/ui/foes.js, `dragon`), drawn at four to six screen pixels to its pixel; js/ui/foes.js now hands every foe with
// a body of its own (`form`) here, for a run's scene and the Bestiary (Rob, 14 December 2026). Here each beast is built from round
// shapes (a body that bends along a curve, ellipses, wings of bone and skin), shaded by a light from the upper left as the
// keep is lit, with scales, belly plates, spines, horns, claws and teeth, and the sprites' dark outline round the whole.
// Each has a body to suit its name (`form`): a winged dragon, a wyvern on two legs, a heavy wingless drake, and a wyrm
// that lies along the ground in a hump; colours come from the foe's own palette (`pal`, as the first drawings used it).

const INK = '#1c1418';
const SHADOW = [20, 12, 6, 0.28]; // the ground shadow, as a hero's (js/sprite.js)
const LIGHT = norm([-0.42, -0.7, 0.58]); // from the upper left and a little in front

function norm(v) { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 100;

// ----- colours -----

const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hexOf = (c) => '#' + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
function toHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function fromHsl([h, s, l]) {
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = ((t % 1) + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => v * 255);
}
// `c` lighter (dl > 0) or darker, its hue turned a little toward warm light or cool shade, as pixel artists shade
function tint(c, dl, turn = 0.035) {
  const [h, s, l] = toHsl(rgbOf(c));
  const goal = dl > 0 ? 1 / 6 : 2 / 3;
  let dh = goal - h; if (dh > 0.5) dh -= 1; if (dh < -0.5) dh += 1;
  const nh = h + Math.sign(dh) * Math.min(Math.abs(dh), turn * Math.min(1, Math.abs(dl) * 6));
  return hexOf(fromHsl([nh, clamp(s + (dl > 0 ? -0.04 : 0.05) * Math.min(1, Math.abs(dl) * 6), 0, 1), clamp(l + dl, 0, 1)]));
}
const mix = (a, b, t) => { const x = rgbOf(a), y = rgbOf(b); return hexOf(x.map((v, i) => lerp(v, y[i], t))); };
// five tones, darkest first, from a shade, a main colour and a light one
const ramp5 = (b, a, c) => [tint(b, -0.08), b, a, c, tint(c, 0.1)];
// four, from one colour
const ramp4 = (d) => [tint(d, -0.22), tint(d, -0.11), d, tint(d, 0.1)];

// ----- shapes: each gives the pixels it covers and, for each, which way the surface faces -----

// A smooth curve through `pts` (Catmull-Rom), its radius from `radii` (one for each point), sampled finely, with each
// sample's length along the curve and its direction.
function curve(pts, radii) {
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
function tube(samples, grow = 0) {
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
function ellipse(cx, cy, rx, ry, rot = 0) {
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
function polygon(pts) {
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
function bowed(a, b, toward, bow, n = 6) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = [lerp(m[0], toward[0], bow), lerp(m[1], toward[1], bow)];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  });
}

// A shape's pixels given the facing of a rounded lump: highest in its middle, falling away over `round` pixels from its edge.
function domed(px, round = 2.5) {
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
const litOf = (N) => clamp(N[0] * LIGHT[0] + N[1] * LIGHT[1] + N[2] * LIGHT[2], 0, 1);
const TONE5 = [0.18, 0.4, 0.64, 0.86];
const toneOf = (lit, cuts = TONE5) => cuts.filter((c) => lit >= c).length;

// ----- the drawing: colours laid down part by part, the later in front -----

class Drawing {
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

// ----- the pieces dragons are made of -----

// the body, neck and tail as one tube: shaded round, scaled, with a band of belly plates and spines along its back; `cell` the
// size of its scales, `moss` growing on its lit back, `embers` glowing between its scales
function trunk(D, look, pts, radii, { spines = true, spineGap = 4, from = 3, to = 3, belly = 0.45, cell = [3, 2.2], moss = null, embers = null } = {}) {
  const samples = curve(pts, radii), length = samples[samples.length - 1].s;
  if (spines) {
    const sp = D.part({ ramp: look.spine, cast: false });
    for (let s = from; s < length - to; s += spineGap) {
      const p = samples.find((q) => q.s >= s);
      if (!p || p.r < 1.2) continue;
      const nx = -p.ty, ny = p.tx, hgt = clamp(p.r * 0.45, 1.4, 3.6);
      const base = [p.x - nx * p.r * 0.8, p.y - ny * p.r * 0.8];
      const tip = [base[0] - nx * (hgt + p.r * 0.2) + p.tx * hgt * 0.6, base[1] - ny * (hgt + p.r * 0.2) + p.ty * hgt * 0.6];
      const b1 = [base[0] - p.tx * 1.6, base[1] - p.ty * 1.6], b2 = [base[0] + p.tx * 1.6, base[1] + p.ty * 1.6];
      for (const q of polygon([b1, tip, b2])) {
        const side = (q.x + 0.5 - base[0]) * p.tx + (q.y + 0.5 - base[1]) * p.ty;
        D.put(sp, q.x, q.y, side < 0 ? 3 : 1);
      }
    }
  }
  const body = D.part({ ramp: look.body });
  const bel = D.part({ ramp: look.belly, line: false });
  const px = tube(samples);
  for (const q of px) {
    const t = toneOf(litOf(q.N));
    const band = clamp(q.r * belly, 1, 3.6);
    if (q.u * q.r > q.r - band - 0.2 && q.r > 1.6) {
      // belly plates, a darker line every three pixels along
      const plate = (q.s % 3) < 0.9;
      D.put(bel, q.x, q.y, toneOf(litOf(q.N), [0.12, 0.34, 0.6]) - (plate ? 1 : 0));
      continue;
    }
    // scales: a darker crescent in a staggered pattern that follows the body's curve
    const [cs, cv] = cell, v = q.u * q.r, row = Math.floor((v + 40) / cv), sh = (row % 2) * cs / 2;
    const fs = (((q.s + sh) % cs) + cs) % cs, fv = (((v + 40) % cv) + cv) % cv;
    const crescent = fv > cv * 0.6 && fs > cs * 0.27 && fs < cs * 0.73;
    D.put(body, q.x, q.y, t - (t >= 2 && crescent ? 1 : 0));
    if (embers && crescent && hash(row + 7, Math.floor((q.s + sh) / cs)) < 34) D.dab(q.x, q.y, embers[fs > cs * 0.38 && fs < cs * 0.62 ? 1 : 0]);
    else if (moss && t >= 3 && hash(Math.floor(q.x / 2) + 3, Math.floor(q.y / 2)) < 40) D.dab(q.x, q.y, moss[t - 1]);
  }
  return samples;
}

// an arrowhead at the tail's tip, pointing on along the tail
function barb(D, look, samples, size) {
  const e = samples[samples.length - 1], nx = -e.ty, ny = e.tx;
  const tip = [e.x + e.tx * size * 1.4, e.y + e.ty * size * 1.4], back = [e.x - e.tx * size * 0.6, e.y - e.ty * size * 0.6];
  const p = D.part({ ramp: look.spine });
  for (const q of polygon([tip, [back[0] + nx * size, back[1] + ny * size], [e.x, e.y], [back[0] - nx * size, back[1] - ny * size]])) {
    const side = (q.x + 0.5 - e.x) * nx + (q.y + 0.5 - e.y) * ny;
    D.put(p, q.x, q.y, side < 0 ? 3 : 1);
  }
}

// pale old scars across the hide, each a short slanting line from (x, y)
function scars(D, look, at) {
  for (const [x, y, n] of at) for (let i = 0; i < n; i++) {
    const owner = D.ownerAt(x + i, y - i);
    if (owner >= 0 && D.parts[owner].ramp === look.body) D.dab(x + i, y - i, tint(look.body[3], 0.12));
  }
}

// a rope of pale old hemp, twisted, through the points given; `dim` tones darker where it lies behind
const HEMP = ['#4e4636', '#7e7356', '#ad9f78', '#d8cca0'];
function rope(D, pts, r = 1.2, { dim = 0, cast = false } = {}) {
  const p = D.part({ ramp: HEMP, cast });
  for (const q of tube(curve(pts, pts.map(() => r)), 0.15)) {
    const twist = Math.floor((q.s + q.u * 1.6) / 1.6) % 2;
    D.put(p, q.x, q.y, (q.u < -0.25 ? 3 : q.u < 0.35 ? 2 : 1) - twist - dim);
  }
}
// turns of rope round the body, each where it passes nearest the point given, slanting back across it
function bound(D, samples, at) {
  for (const [x, y] of at) {
    const p = samples.reduce((a, q) => (Math.hypot(q.x - x, q.y - y) < Math.hypot(a.x - x, a.y - y) ? q : a));
    const nx = -p.ty, ny = p.tx, w = p.r + 0.4;
    const along = (k) => 1.3 * k + 0.7 * (1 - k * k);
    rope(D, [-1, -0.5, 0, 0.5, 1].map((k) => [p.x + nx * w * k + p.tx * along(k), p.y + ny * w * k + p.ty * along(k)]), 1, { cast: true });
  }
}

// a limb or horn: a tube shaded round, in `ramp`
function limb(D, ramp, pts, radii, opts = {}) {
  const p = D.part({ ramp, ...opts });
  for (const q of tube(curve(pts, radii), opts.grow ?? 0)) D.put(p, q.x, q.y, toneOf(litOf(q.N), ramp.length === 4 ? [0.2, 0.45, 0.75] : TONE5) + (opts.lift ?? 0));
  return p;
}
// a lump: an ellipse shaded round
function lump(D, ramp, cx, cy, rx, ry, rot = 0, opts = {}) {
  const p = D.part({ ramp, ...opts });
  for (const q of ellipse(cx, cy, rx, ry, rot)) D.put(p, q.x, q.y, toneOf(litOf(q.N), ramp.length === 4 ? [0.2, 0.45, 0.75] : TONE5) + (opts.lift ?? 0));
  return p;
}
// claws: little hooked points, ending at each of `tips`
function claws(D, look, tips, dir = [-1, 0.6]) {
  const p = D.part({ ramp: look.horn, line: false, cast: false });
  for (const [x, y] of tips) {
    D.put(p, Math.floor(x), Math.floor(y), 2);
    D.put(p, Math.floor(x + dir[0] * 0.9), Math.floor(y + dir[1] * 0.9), 3);
  }
}

// a leg: thigh, shin and foot with claws, seen from the side, facing left; `dark` lowers every tone (the far legs)
function leg(D, look, { hip, knee, ankle, toe, thigh, shin }, dark = 0) {
  const body = dark ? look.body.map((c) => tint(c, -0.1 * dark)) : look.body;
  if (thigh) lump(D, body, hip[0], hip[1], thigh[0], thigh[1], thigh[2] ?? 0, { lift: -dark });
  limb(D, body, [hip, knee, ankle], [shin[0], shin[1], shin[2]], { lift: -dark });
  limb(D, body, [ankle, toe], [shin[2] * 0.85, 1.1], { lift: -dark });
  const h = dark ? look.horn.map((c) => tint(c, -0.12 * dark)) : look.horn;
  const p = D.part({ ramp: h, line: false, cast: false });
  for (let k = 0; k < 3; k++) {
    const x = Math.round(toe[0] + k * 1.6 - 0.6), y = Math.round(toe[1] + 0.4);
    D.put(p, x - 1, y, 2); D.put(p, x - 2, y, 1);
  }
}

// a wing of bone and skin: the arm from shoulder to elbow to wrist, fingers fanning back from the wrist, the skin
// between them scalloped along its edge and shaded in pleats, darker between each pair of fingers
function wing(D, look, { shoulder, elbow, wrist, tips, root }, dark = 0, torn = false) {
  const skin = look.skin.map((c) => (dark ? tint(c, -0.07 * dark) : c));
  const bone = look.body.map((c) => (dark ? tint(c, -0.07 * dark) : c));
  // the skin, as a fan of panels from the wrist
  const edge = [wrist];
  for (let i = 0; i < tips.length - 1; i++) edge.push(...bowed(tips[i], tips[i + 1], wrist, 0.28).slice(0, -1));
  edge.push(tips[tips.length - 1], ...bowed(tips[tips.length - 1], root, wrist, 0.18).slice(1, -1), root, shoulder, elbow);
  const membrane = D.part({ ramp: skin, line: !dark });
  const angle = (p) => Math.atan2(p[1] - wrist[1], p[0] - wrist[0]);
  const angles = tips.map(angle);
  for (const q of polygon(edge)) {
    const a = angle([q.x + 0.5, q.y + 0.5]);
    let tone = 1;
    for (let i = 0; i < angles.length - 1; i++) {
      const a0 = angles[i], a1 = angles[i + 1];
      if (a >= Math.min(a0, a1) && a <= Math.max(a0, a1)) {
        const f = (a - a0) / (a1 - a0);
        tone = f < 0.3 ? 3 : f < 0.72 ? 2 : 1;
      }
    }
    if (a > angles[angles.length - 1] || a < Math.min(...angles) - 0.2) tone = 1;
    const far = Math.hypot(q.x + 0.5 - wrist[0], q.y + 0.5 - wrist[1]);
    if (far < 4) tone = Math.min(3, tone + 1);
    if (torn && torn.some(([tx, ty, tr]) => Math.hypot(q.x + 0.5 - tx, q.y + 0.5 - ty) <= tr)) continue;
    D.put(membrane, q.x, q.y, tone);
  }
  // the bones over it
  limb(D, bone, [shoulder, elbow], [2.1, 1.5]);
  limb(D, bone, [elbow, wrist], [1.5, 1.2]);
  tips.forEach((t) => limb(D, bone, [wrist, t], [0.85, 0.45], { line: false, cast: false }));
  // the thumb's claw at the wrist
  const c = D.part({ ramp: look.horn, line: false, cast: false });
  D.put(c, Math.round(wrist[0]) - 1, Math.round(wrist[1]) - 1, 3 - dark);
  D.put(c, Math.round(wrist[0]) - 2, Math.round(wrist[1]), 2 - dark);
}

// the head, facing left, its jaw open: `at` is the back of the skull, where the neck meets it; `k` its size; `open` how far
// the jaw hangs; `horns` swept back, a crown of them, or none; `fire` in its mouth
function head(D, look, at, { k = 1, horns = 'swept', open = 1, fire = false } = {}) {
  const P = (x, y) => [at[0] + x * k, at[1] + y * k];
  const shape = (pts) => polygon(pts.map(([x, y]) => P(x, y)));
  const R = (p) => [Math.round(p[0]), Math.round(p[1])];
  const drop = 2.6 * open;
  // the horns and a frill at the jaw's hinge, behind the skull
  if (horns === 'swept') {
    limb(D, look.horn, [P(-1.5, -3.6), P(1.5, -6.8), P(5.5, -8.6), P(9.5, -8.2)], [1.9 * k, 1.4 * k, 0.9 * k, 0.4]);
    limb(D, look.horn, [P(0.5, -1.4), P(4, -3.1), P(7.8, -2.6)], [1.4 * k, 0.85 * k, 0.4], { cast: false });
  } else if (horns === 'crown') {
    limb(D, look.horn, [P(-3.5, -4.2), P(-3, -7.4), P(-1, -9.6)], [1.5 * k, 0.9 * k, 0.4]);
    limb(D, look.horn, [P(-0.5, -3.6), P(2, -6.6), P(5, -8.2)], [1.6 * k, 1 * k, 0.4]);
    limb(D, look.horn, [P(1, -1.2), P(4.5, -2.2), P(8, -1.4)], [1.3 * k, 0.8 * k, 0.4], { cast: false });
  }
  limb(D, look.spine, [P(0.5, 3), P(3.2, 4.8)], [1.1 * k, 0.4], { cast: false });
  limb(D, look.spine, [P(-1, 4), P(1.4, 6.4)], [0.9 * k, 0.35], { cast: false });
  // the mouth, behind the jaws: dark, or full of fire
  const mouth = D.part({ ramp: look.mouth, line: false, cast: false });
  for (const q of shape([[-1, 1.6], [-13.4, 0.9], [-12.8, 2.8 + drop], [-1, 3.4]])) {
    const deep = Math.hypot(q.x + 0.5 - P(-2, 2)[0], q.y + 0.5 - P(-2, 2)[1]) / k;
    D.put(mouth, q.x, q.y, fire ? (deep < 6 ? 3 : 2) : deep < 5 ? 0 : 1);
  }
  // the lower jaw, a little in shadow, its underside the belly's colour
  const jaw = D.part({ ramp: look.body });
  const jawPx = domed(shape([[-0.4, 2.3], [-12.6, 2.2 + drop], [-13.4, 3.2 + drop], [-11.8, 4.4 + drop], [-5, 4.6 + drop * 0.45], [-0.2, 4.6]]), 1.6);
  const jawSet = new Set(jawPx.map((q) => q.y * 4096 + q.x));
  for (const q of jawPx) D.put(jaw, q.x, q.y, toneOf(litOf(q.N)) - 1);
  for (const q of jawPx) if (!jawSet.has((q.y + 1) * 4096 + q.x)) D.dab(q.x, q.y, look.belly[1]);
  // the skull and snout
  const skull = D.part({ ramp: look.body });
  for (const q of domed(shape([[1.2, -3.8], [-2.5, -5.2], [-6, -4.8], [-8.6, -3.4], [-11.6, -2.6], [-13.9, -1.8], [-15, -0.5],
    [-14.6, 0.9], [-12.6, 1.4], [-6, 1.9], [-1.5, 3], [1.6, 2], [2.2, -1.4]]), 2.6)) D.put(skull, q.x, q.y, toneOf(litOf(q.N)));
  // a heavy brow over the eye, the eye, the nostril
  const [ex, ey] = R(P(-6.6, -2.1));
  for (let i = -2; i <= 1; i++) D.dab(ex + i, ey - 1, look.body[i === -2 ? 1 : 0]);
  D.dab(ex - 1, ey, look.eyeL); D.dab(ex, ey, look.eye); D.dab(ex + 1, ey, look.body[0]);
  const [nx, ny] = R(P(-13.4, -0.9));
  D.dab(nx, ny, look.body[0]);
  // fangs down from the upper jaw and up from the lower, white against the mouth
  for (const fx of [-12, -8.6, -5.2]) {
    const [x, y] = R(P(fx, 1.4));
    for (let j = 0; j < 3; j++) if (D.ownerAt(x, y + j) === mouth.id) { D.dab(x, y + j, look.tooth); if (j >= (fx === -12 ? 1 : 0)) break; }
  }
  for (const fx of [-11, -7]) {
    const t = (fx + 0.4) / -12.2, [x, y] = R(P(fx, 2.2 + drop * t - 0.6));
    if (D.ownerAt(x, y) === mouth.id) D.dab(x, y, look.tooth);
  }
  // a glowing mouth breathes embers, and smoke curls from the nostril
  if (fire) {
    const [mx, my] = P(-13.4, 2 + drop * 0.5);
    [[-2, -1, 2], [-4, 1, 3], [-3, 3, 1], [-6, -2, 2], [-7, 2, 1], [-9, 0, 3]].forEach(([dx, dy, t]) => D.spark(Math.round(mx + dx), Math.round(my + dy), look.fire[t]));
    smokeFrom(D, nx - 1, ny - 1, -1);
  }
}

// a wisp of smoke rising from (x, y), leaning toward `lean` (-1 left, 1 right)
function smokeFrom(D, x, y, lean) {
  [[0, 0], [lean, -1], [lean, -2], [0, -3], [-lean, -4], [-lean, -5], [0, -6], [lean, -7]].forEach(([dx, dy], k) => {
    D.spark(x + dx, y + dy, k % 3 ? 'rgba(150,140,140,0.75)' : 'rgba(190,180,176,0.85)');
    if (k > 2 && k % 2) D.spark(x + dx + lean, y + dy, 'rgba(150,140,140,0.5)');
  });
}

// boulders along the back, half sunk in it, moss on their tops (the drake's hide of stone)
function plates(D, look, samples, from, to, gap) {
  const length = samples[samples.length - 1].s;
  for (let s = from, k = 0; s < length - to; s += gap, k++) {
    const p = samples.find((q) => q.s >= s);
    if (!p || p.r < 2) continue;
    const nx = -p.ty, ny = p.tx, size = clamp(p.r * 0.42, 1.6, 4.2) * (k % 2 ? 0.8 : 1);
    const cx = p.x - nx * (p.r - size * 0.35), cy = p.y - ny * (p.r - size * 0.35);
    const part = lump(D, look.stone, cx, cy, size * 1.25, size, Math.atan2(p.ty, p.tx) + (k % 3 - 1) * 0.3);
    if (look.moss) {
      for (const q of ellipse(cx, cy, size * 1.25, size, Math.atan2(p.ty, p.tx))) {
        if (q.N[1] < -0.55 && hash(q.x, q.y) < 70 && D.ownerAt(q.x, q.y) === part.id) D.dab(q.x, q.y, look.moss[q.N[0] < -0.2 ? 3 : 2]);
      }
    }
  }
}

// ----- the beasts -----

// The colours of a beast from its palette: a main colour, its shade and light (a, b, c), the belly and spines (d), the
// eyes (e), horns and claws and teeth (w), and its own skin for the wings (m) if it has one.
function looksOf(pal) {
  const d = pal.d ?? '#d8a050', w = pal.w ?? '#e8dcc0';
  return {
    body: ramp5(pal.b, pal.a, pal.c),
    belly: ramp4(d),
    spine: ramp4(pal.s ?? mix(d, pal.b, 0.35)),
    skin: ramp4(pal.m ?? mix(tint(pal.a, -0.04), d, 0.22)),
    horn: [tint(w, -0.5), tint(w, -0.34), tint(w, -0.17), w],
    mouth: ['#1a0a0c', '#3a1014', '#ff7a2a', '#ffd060'],
    fire: ['#8a2a10', '#e0601e', '#ffa030', '#ffe28a'],
    eye: pal.e ?? '#ffcf4a', eyeL: tint(pal.e ?? '#ffcf4a', 0.18),
    tooth: tint(w, 0.05),
  };
}

// A winged dragon on four legs, its near wing raised over its back: 64 by 52. `detail` 'fire': its mouth glows and smokes.
function dragon(pal, { detail } = {}) {
  const D = new Drawing(64, 52), look = looksOf(pal);
  const W = { shoulder: [31, 26], elbow: [37, 16], wrist: [30, 6], tips: [[45, 0], [56, 3], [62, 12], [60, 21], [53, 26]], root: [46, 28] };
  // the far wing and far legs, behind and darker
  wing(D, look, { shoulder: [24.5, 25.5], elbow: [23, 15], wrist: [19.5, 7.5], tips: [[30, 1], [39, 1], [45, 7], [45, 17]], root: [37, 27] }, 1);
  leg(D, look, { hip: [48, 35], knee: [45, 40.5], ankle: [47.5, 45.5], toe: [42.5, 48], thigh: [5.5, 6.5, 0.3], shin: [2.7, 2.3, 1.9] }, 1);
  leg(D, look, { hip: [29, 34], knee: [30.5, 40.5], ankle: [28.5, 46], toe: [24, 48], shin: [3.2, 2.4, 1.9] }, 1);
  trunk(D, look, [[17.5, 15], [18.5, 21], [20.5, 26.5], [25, 30.5], [33, 32], [41, 32], [47, 34], [53, 38.5], [58, 42], [61, 45.5], [62.5, 49.5]],
    [3.3, 3.6, 4.6, 7.4, 8.6, 8.2, 6.6, 4.4, 3, 1.8, 0.8]);
  leg(D, look, { hip: [44, 37], knee: [40.5, 42.5], ankle: [43.5, 46.5], toe: [37.5, 48.5], thigh: [6, 7.5, 0.3], shin: [3, 2.5, 2.1] });
  wing(D, look, W);
  leg(D, look, { hip: [25, 34], knee: [27, 40.5], ankle: [24.5, 46.5], toe: [19.5, 48.5], shin: [3.5, 2.6, 2] });
  head(D, look, [17.5, 14], { k: 1.1, fire: detail === 'fire' });
  return D;
}

// A wyvern: two legs, its wings its arms, held up and spread, a long tail ending in a barb: 64 by 56 at full size, `z`
// times that (the young of the Split Stair are smaller). `detail` 'scars': an old one, its wing torn and its hide scarred.
function wyvern(pal, { z = 1, detail } = {}) {
  const P = (x, y) => [x * z, y * z], R = (v) => v * z;
  const D = new Drawing(Math.ceil(64 * z), Math.ceil(56 * z)), look = looksOf(pal), old = detail === 'scars';
  wing(D, look, { shoulder: P(24, 27.5), elbow: P(22.5, 15), wrist: P(19.5, 6.5), tips: [P(30, 0.5), P(39, 0.5), P(45, 7), P(46, 17)], root: P(38, 30) }, 1);
  leg(D, look, { hip: P(43, 37), knee: P(40, 43), ankle: P(43, 48.5), toe: P(37.5, 53), thigh: [R(5.5), R(7), 0.4], shin: [R(3), R(2.5), R(2)] }, 1);
  const samples = trunk(D, look, [P(16.5, 18), P(17.5, 24), P(20.5, 29), P(26, 31.5), P(33, 34), P(40, 37), P(47, 41), P(53, 46), P(58, 49.5), P(61.5, 48.5), P(62.5, 45)],
    [R(3.1), R(3.4), R(4.3), R(7.2), R(8), R(7), R(4.8), R(3.2), R(2), R(1.3), R(0.8)]);
  barb(D, look, samples, R(2.3));
  leg(D, look, { hip: P(38, 38), knee: P(34, 44), ankle: P(37.5, 49), toe: P(31.5, 53), thigh: [R(6.5), R(8), 0.4], shin: [R(3.4), R(2.8), R(2.2)] });
  wing(D, look, { shoulder: P(31, 28), elbow: P(39, 17), wrist: P(33, 5), tips: [P(47, 0.5), P(57, 4), P(63, 13), P(61, 23), P(53, 30)], root: P(45, 33) }, 0,
    old ? [[...P(58.5, 17), R(1.8)], [...P(54, 27.5), R(1.4)], [...P(50, 14), R(1)]] : false);
  head(D, look, P(17, 17), { k: z * 1.05, horns: 'crown', open: 0.9 });
  if (old) scars(D, look, [[Math.round(28 * z), Math.round(36 * z), 4], [Math.round(33 * z), Math.round(38 * z), 3], [Math.round(36 * z), Math.round(45 * z), 3]]);
  return D;
}

// A drake: no wings, four thick legs, a heavy body with boulders along its back and moss on them, a great open maw: 70 by 48.
function drake(pal) {
  const D = new Drawing(70, 48);
  const look = looksOf({ ...pal, c: tint(pal.a, 0.12), s: pal.d });
  look.stone = [tint(pal.d, -0.32), tint(pal.d, -0.2), tint(pal.d, -0.08), pal.d, tint(pal.d, 0.1)];
  look.moss = ramp4(pal.c);
  leg(D, look, { hip: [55, 31], knee: [52, 37], ankle: [55, 41.5], toe: [49.5, 45.5], thigh: [6.5, 7.5, 0.3], shin: [4, 3.4, 3] }, 1);
  leg(D, look, { hip: [36, 31], knee: [38, 37.5], ankle: [35.5, 42], toe: [30.5, 45.5], shin: [4.4, 3.6, 3] }, 1);
  const samples = trunk(D, look, [[21, 22.5], [23.5, 25.5], [28, 27.5], [35, 26.5], [43, 25.5], [51, 27], [58, 31], [62.5, 35.5], [66, 40], [68.5, 44.5]],
    [5, 5.8, 8.6, 10.5, 11, 10, 7.4, 4.8, 2.8, 1.2], { spines: false, cell: [5, 3.4], moss: look.moss, belly: 0.38 });
  plates(D, look, samples, 4, 6, 4.2);
  leg(D, look, { hip: [51, 33], knee: [47.5, 38.5], ankle: [50.5, 42.5], toe: [45, 46], thigh: [7.5, 8.5, 0.3], shin: [4.4, 3.8, 3.2] });
  leg(D, look, { hip: [32, 33], knee: [34, 39], ankle: [31, 43], toe: [25.5, 46], shin: [4.8, 3.8, 3.2] });
  head(D, look, [21.5, 20], { k: 1.3, horns: 'crown', open: 1.5 });
  return D;
}

// A wyrm: a long body lying along the ground in a hump, its head raised, two small forelegs and no wings: 64 by 50.
// `detail` 'rope': it holds a rope in its jaws; 'embers': it smoulders, embers between its scales and smoke at its nostrils.
function wyrm(pal, { detail } = {}) {
  const D = new Drawing(64, 50), look = looksOf(pal);
  const embers = detail === 'embers' ? [pal.d ?? '#c8502a', pal.e ?? '#ff8a3a'] : null;
  leg(D, look, { hip: [30, 40], knee: [28.5, 44], ankle: [27, 46.5], toe: [23.5, 48], shin: [2.4, 1.9, 1.6] }, 1);
  const samples = trunk(D, look, [[16, 15], [17.5, 21], [19.5, 27.5], [22.5, 34], [27, 40], [33.5, 43.5], [41, 43], [46, 38], [51, 34.5], [56, 36], [59.5, 41], [61.5, 46], [62.5, 48.5]],
    [3.4, 3.8, 4.4, 5, 5.6, 6, 6, 5.6, 5.2, 4.4, 3.2, 1.8, 0.8], { spineGap: 3, embers });
  leg(D, look, { hip: [25.5, 41], knee: [23, 44.5], ankle: [21, 47], toe: [17, 48.5], shin: [2.6, 2, 1.7] });
  head(D, look, [16.5, 14], { k: 1.05, horns: 'swept', open: detail === 'rope' ? 0.55 : 0.85 });
  if (detail === 'rope') {
    // bound in the hauliers' rope, the end of it in its jaws
    bound(D, samples, [[21, 31], [38.5, 44], [51, 34.5]]);
    rope(D, [[4.6, 17.2], [4.6, 22.5], [6.4, 28], [10, 32.2], [14, 34.6], [16.9, 34.3]]);
  }
  if (embers) {
    smokeFrom(D, 3, 12, 1);
    [[40, 24], [47, 22], [44, 18], [52, 25]].forEach(([x, y], k) => D.spark(x, y, k % 2 ? embers[1] : embers[0]));
  }
  return D;
}

const FORMS = { dragon, wyvern, drake, wyrm };
export const DRAGON_FORMS = Object.keys(FORMS);

// The drawing of a beast as rows of colours (null where empty), with the outline round it and a pixel to spare on every
// side; the ground shadow apart, as a mask, since it is see-through. Pure: the checks and tools can call it. Each is worked
// out once and kept.
const drawn = new Map();
export function dragonPixels(spec) {
  const key = JSON.stringify([spec.form, spec.detail, spec.size, spec.pal]);
  if (!drawn.has(key)) drawn.set(key, draw(spec));
  return drawn.get(key);
}
function draw(spec) {
  const D = (FORMS[spec.form] ?? dragon)({ ...spec.pal }, { z: spec.size, detail: spec.detail });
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

// Paints the beast on canvas `c` (a page's or an offscreen one), sized to it, one canvas pixel to a sprite pixel; `ground`
// its shadow on the ground under it (a run's scene has it; the Bestiary's box does not).
export function paintDragon(c, spec, ground = true) {
  const { w, h, col, shadow } = dragonPixels(spec);
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (ground) {
    g.fillStyle = `rgba(${SHADOW.join(',')})`;
    for (let i = 0; i < w * h; i++) if (shadow[i] && !col[i]) g.fillRect(i % w, Math.floor(i / w), 1, 1);
  }
  for (let i = 0; i < w * h; i++) if (col[i]) { g.fillStyle = col[i]; g.fillRect(i % w, Math.floor(i / w), 1, 1); }
  return { w, h };
}

// The beast on a canvas of the page, shown `scale` times over (a run's scene draws the heroes 3 times over).
export function dragonCanvas(spec, scale = 3) {
  const c = document.createElement('canvas');
  const { w, h } = paintDragon(c, spec);
  c.className = 'foe-px';
  c.style.width = `${w * scale}px`; c.style.height = `${h * scale}px`;
  c.style.imageRendering = 'pixelated';
  return c;
}
