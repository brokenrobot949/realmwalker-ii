// The dragons as pixel art, drawn in code at the heroes' scale (as js/ui/keep-px.js draws the keep): one grid square to a
// sprite pixel, shown three times over in a run with smoothing off, as the heroes are. The first drawings were one small map
// recoloured (js/ui/foes.js, `dragon`), drawn at four to six screen pixels to its pixel; js/ui/foes.js now hands every foe with
// a body of its own (`form`) here, for a run's scene and the Bestiary (Rob, 14 December 2026). Here each beast is built from round
// shapes (a body that bends along a curve, ellipses, wings of bone and skin), shaded by a light from the upper left as the
// keep is lit, with scales, belly plates, spines, horns, claws and teeth, and the sprites' dark outline round the whole.
// Each has a body to suit its name (`form`): a winged dragon, a wyvern on two legs, a heavy wingless drake, and a wyrm
// that lies along the ground in a hump; colours come from the foe's own palette (`pal`, as the first drawings used it).

import { tint, mix, ramp4, ramp5, clamp, hash, curve, tube, ellipse, polygon, bowed, domed, litOf, toneOf, Drawing, limb, lump,
  smokeFrom, pixelsOf, paintPixels, pixelCanvas } from './px-kit.js';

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
  return pixelsOf(D);
}

// Paints the beast on canvas `c` (a page's or an offscreen one), sized to it, one canvas pixel to a sprite pixel; `ground`
// its shadow on the ground under it (a run's scene has it; the Bestiary's box does not).
export function paintDragon(c, spec, ground = true) { return paintPixels(c, dragonPixels(spec), ground); }

// The beast on a canvas of the page, shown `scale` times over (a run's scene draws the heroes 3 times over).
export function dragonCanvas(spec, scale = 3) { return pixelCanvas(dragonPixels(spec), scale); }
