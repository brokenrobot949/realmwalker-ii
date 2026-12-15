// The other monsters drawn in code, as pixel art at the heroes' scale, as the dragons are (js/ui/dragon-px.js, with the kit
// they share, js/ui/px-kit.js): one grid square to a sprite pixel, shown three times over in a run with smoothing off, lit from
// the upper left, in the sprites' dark outline. The first drawings were Tavernborn's small maps (js/ui/foes.js), one for each
// kind of foe, recoloured and drawn at four to six screen pixels to their pixel. Here each kind has a body of its own (`form`),
// from its first drawing's `shape` unless the foe names one: a wolf, rats in a swarm, a crow, a spider, a fire spirit, a
// floating eye, an ink blot, a walking tree, imps and a giant. Colours come from the foe's palette (`pal`), as before: a main
// colour with its shade and light (a, b, c), a second colour (d), the eyes (e), bone, teeth or metal (w), and dark (k).
// In the sprite lab only, for Rob to judge, until he passes them (14 December 2026).

import { tint, mix, ramp4, ramp5, clamp, lerp, hash, curve, tube, ellipse, polygon, domed, litOf, toneOf, Drawing, limb, lump,
  pixelsOf, paintPixels, pixelCanvas } from './px-kit.js';

// ----- colours -----

// Each kind's own colours, its first drawing's (js/ui/foes.js), for whatever a foe's palette leaves out; and the size of the
// first drawing's pixel (`px`), since a foe drawn larger than its kind (a boss) is drawn as many times larger here.
export const KINDS = {
  wolf: { shape: 'beast', px: 4, pal: { a: '#6a5444', b: '#4a3a2e', c: '#8a7460', e: '#ffcc40', k: '#2a2020', w: '#f0ead0' } },
  rats: { shape: 'critter', px: 4, pal: { a: '#7a6a5a', b: '#5a4a3e', c: '#9a8a78', d: '#c08080', e: '#ff4040', k: '#2a2020', w: '#f0ead0' } },
  crow: { shape: 'bird', px: 4, pal: { a: '#e8e2d8', b: '#b8b0a4', c: '#ffffff', d: '#e08a2a', e: '#202020' } },
  spider: { shape: 'spider', px: 4, pal: { a: '#3a3040', b: '#2a2030', c: '#5a4a62', e: '#ff3a3a', k: '#2a2030', w: '#f0ead0' } },
  flame: { shape: 'flame', px: 4, pal: { d: '#e0602a', c: '#ffb040', w: '#fff0b0', e: '#5a2010' } },
  eye: { shape: 'eye', px: 4, pal: { a: '#7a4a8a', b: '#5a3a6a', c: '#9a6aaa', e: '#ff4040', k: '#1a1020', w: '#f0e8f0' } },
  goblins: { shape: 'small', px: 4, pal: { a: '#6f9a3a', b: '#4f7a2a', c: '#8fb85a', d: '#7a5a3a', e: '#ffd040', k: '#3a2a20', w: '#f0ead0' } },
  giant: { shape: 'big', px: 5, pal: { a: '#a08c5c', b: '#76643e', c: '#c0ac7c', d: '#6a4a2a', e: '#ff5a3a', k: '#4a3020', w: '#f0ead0' } },
  treant: { shape: 'tree', px: 4, pal: { a: '#4f7a3a', b: '#3a5a2a', c: '#6f9a4a', e: '#ffcc40', k: '#5a3e26', w: '#2a1a10' } },
  ooze: { shape: 'blob', px: 4, pal: { a: '#9ab83a', b: '#6a8a2a', c: '#c8e070', e: '#2a2a10', w: '#2a2a10' } },
};

// The colours of a monster from its palette and its kind's.
function looksOf(pal, def = {}) {
  const p = { ...def, ...pal };
  const w = p.w ?? '#f0ead0';
  return {
    body: p.a ? ramp5(p.b, p.a, p.c) : null,
    second: ramp4(p.d ?? '#7a5a3a'),
    eye: p.e ?? '#ffcf4a', eyeL: tint(p.e ?? '#ffcf4a', 0.18),
    bone: [tint(w, -0.46), tint(w, -0.3), tint(w, -0.14), w],
    tooth: w,
    dark: p.k ?? (p.b ? tint(p.b, -0.2) : '#1c1418'),
    pal: p,
  };
}
const darker = (ramp, k) => ramp.map((c) => tint(c, -0.08 * k));

// ----- pieces -----

// Fur: a tube shaded round, with short darker strokes running along it and a lighter underside (`under`, its own ramp).
function furTube(D, look, pts, radii, { dark = 0, under = null, underBand = 0.4, strokes = true, lift = 0 } = {}) {
  const body = darker(look.body, dark);
  const p = D.part({ ramp: body });
  const u = under ? D.part({ ramp: darker(under, dark), line: false }) : null;
  const samples = curve(pts, radii);
  for (const q of tube(samples)) {
    let t = toneOf(litOf(q.N)) + lift;
    if (u && q.u > 1 - underBand * 2 && q.r > 1.8) { D.put(u, q.x, q.y, Math.min(3, toneOf(litOf(q.N), [0.12, 0.34, 0.6]) + 1)); continue; }
    if (strokes && t >= 1) {
      const v = q.u * q.r, lane = Math.floor((v + 40) / 1.6);
      if (((Math.floor((q.s + (lane % 2) * 1.3) / 2.6) + lane) % 3) === 0 && hash(q.x, q.y) < 70) t -= 1;
    }
    D.put(p, q.x, q.y, t);
  }
  return samples;
}

// Tufts of fur standing off a body's back: little spikes of the body's colour, leaning back.
function tufts(D, look, samples, from, to, gap, size, dark = 0) {
  const p = D.part({ ramp: darker(look.body, dark), cast: false });
  const length = samples[samples.length - 1].s;
  for (let s = from; s < Math.min(length, to); s += gap) {
    const q = samples.find((x) => x.s >= s);
    if (!q) continue;
    const nx = -q.ty, ny = q.tx;
    const base = [q.x - nx * (q.r - 0.6), q.y - ny * (q.r - 0.6)];
    const tip = [base[0] - nx * size + q.tx * size * 0.9, base[1] - ny * size + q.ty * size * 0.9];
    for (const c of polygon([[base[0] - q.tx * 1.3, base[1] - q.ty * 1.3], tip, [base[0] + q.tx * 1.1, base[1] + q.ty * 1.1]])) D.put(p, c.x, c.y, 2);
  }
}

// A filled shape, domed and shaded.
function blobOf(D, ramp, pts, round = 2.2, opts = {}) {
  const p = D.part({ ramp, ...opts });
  const cuts = ramp.length === 4 ? [0.2, 0.45, 0.75] : undefined;
  for (const q of domed(polygon(pts), round)) D.put(p, q.x, q.y, toneOf(litOf(q.N), cuts) + (opts.lift ?? 0));
  return p;
}

// ----- the monsters -----

// A wolf, stalking: head low, a deep chest, a brush of a tail held low. 48 by 34 at full size, `z` times that.
function wolf(pal, { z = 1 } = {}) {
  const P = (x, y) => [x * z, y * z], R = (v) => v * z;
  const D = new Drawing(Math.ceil(48 * z), Math.ceil(34 * z)), look = looksOf(pal, KINDS.wolf.pal);
  const under = ramp4(look.pal.c), fine = z >= 0.8; // a small wolf (the Beastmaster's, at heel) is drawn without its fur's strokes and tufts
  // the far legs, behind and darker
  furTube(D, look, [P(20, 20), P(18.5, 26), P(17.5, 31.5)], [R(2.4), R(1.8), R(1.5)], { dark: 2, strokes: false });
  furTube(D, look, [P(17.5, 31.5), P(15.2, 32.6)], [R(1.5), R(1.2)], { dark: 2, strokes: false });
  furTube(D, look, [P(33, 20), P(31.5, 24.5), P(35, 28.5), P(34, 32.4)], [R(3.2), R(2.2), R(1.6), R(1.4)], { dark: 2, strokes: false });
  furTube(D, look, [P(34, 32.4), P(31.8, 33)], [R(1.4), R(1.1)], { dark: 2, strokes: false });
  // the tail, low and bushy
  const tail = furTube(D, look, [P(37.5, 15.5), P(41.5, 17), P(44.5, 21), P(45.5, 26)], [R(2.2), R(3), R(2.7), R(1.3)], { strokes: fine });
  if (fine) tufts(D, look, tail, R(2), R(14), R(2.2), R(1.4));
  // the body: a deep chest, the belly tucked up, the hips
  const body = furTube(D, look, [P(15, 18.5), P(21, 18), P(27, 17.2), P(33, 16.6), P(38, 17)], [R(6.2), R(5.8), R(4.4), R(5.2), R(4.4)], { under, underBand: 0.3, strokes: fine });
  if (fine) tufts(D, look, body, R(1), R(12), R(2.1), R(1.6));
  // the near hind leg: the thigh, then the long shin back to the hock and down
  lump(D, look.body, ...P(34, 19.5), R(4.4), R(5.6), 0.35, { line: false });
  furTube(D, look, [P(34, 22), P(32.5, 25), P(36.5, 28.5), P(35.5, 32.4)], [R(3), R(2.3), R(1.7), R(1.5)], { strokes: false });
  furTube(D, look, [P(35.5, 32.4), P(33, 33)], [R(1.5), R(1.15)], { strokes: false });
  // the neck and the ruff about it, then the near foreleg
  const neck = furTube(D, look, [P(19, 15.5), P(14, 14), P(10, 13.6)], [R(5.2), R(4.6), R(3.8)], { under, underBand: 0.25, strokes: fine });
  if (fine) tufts(D, look, neck, R(0.5), R(9), R(1.8), R(1.8));
  furTube(D, look, [P(19.5, 21), P(18.5, 26.5), P(18.8, 31.8)], [R(2.8), R(2), R(1.7)], { strokes: false });
  furTube(D, look, [P(18.8, 31.8), P(16.2, 33)], [R(1.7), R(1.3)], { strokes: false });
  // the head, facing left: ears, the skull and long muzzle, the jaw a little open on its teeth
  // (the head drawn 1.15 times over about the back of the skull, so it is not dwarfed by the chest)
  const H = (x, y) => P(13 + (x - 13) * 1.15, 13 + (y - 13) * 1.15);
  const ear = (pts, dark) => blobOf(D, darker(look.body, dark), pts.map(([x, y]) => H(x, y)), 1);
  ear([[11.5, 10.5], [13.2, 4.6], [15, 10.8]], 2);
  const jaw = blobOf(D, darker(look.body, 1), [H(10, 15), H(3.4, 15.6), H(1.6, 16.4), H(4, 17.4), H(10.5, 17.6)], 1.2);
  const mouth = D.part({ ramp: ['#1a0a0c', '#2e1014', '#5a1a20', '#7a2a2a'], line: false, cast: false });
  for (const q of polygon([H(9.5, 14.6), H(2.4, 14.6), H(2.6, 15.8), H(9.5, 15.9)])) if (D.ownerAt(q.x, q.y) !== jaw.id) D.put(mouth, q.x, q.y, 1);
  blobOf(D, look.body, [H(14.5, 9.6), H(11, 8.4), H(7, 9.4), H(4.4, 11), H(1.2, 12), H(0.2, 13.2), H(0.8, 14.6), H(4, 14.8), H(9.5, 15.4), H(14.6, 15.6), H(16, 12.4)], 2);
  ear([[8.8, 10.2], [10.6, 3.8], [12.8, 9.6]], 0);
  // the eye under a dark brow, the nose, the teeth
  const at = (x, y) => H(x, y).map(Math.round);
  const [ex, ey] = at(6.4, 10.9);
  D.dab(ex - 1, ey - 1, look.body[0]); D.dab(ex, ey - 1, look.body[0]); D.dab(ex + 1, ey - 1, look.body[1]);
  D.dab(ex, ey, look.eye); D.dab(ex - 1, ey, look.eyeL);
  const [nx, ny] = at(0.8, 12.8);
  D.dab(nx, ny, look.dark); D.dab(nx + 1, ny, look.dark);
  for (const fx of [2.8, 5.6, 8.2]) { const [x, y] = at(fx, 14.7); if (D.ownerAt(x, y) === mouth.id) D.dab(x, y, look.tooth); }
  for (const fx of [3.6, 7]) { const [x, y] = at(fx, 15.6); if (D.ownerAt(x, y) === mouth.id) D.dab(x, y, look.tooth); }
  return D;
}

// A rat: a round body, a pointed head with round ears and a pink nose, a long bare tail. 20 by 11, `z` times that, at (ox, oy).
function rat(D, look, ox, oy, z = 1, dark = 0) {
  const P = (x, y) => [ox + x * z, oy + y * z], R = (v) => v * z;
  const pink = ramp4(look.pal.d ?? '#c08080'), body = darker(look.body, dark);
  limb(D, darker(pink, dark), [P(14, 7), P(17, 6.5), P(19.5, 8), P(21.5, 10)], [R(0.75), R(0.6), R(0.5), R(0.4)], { cast: false, line: false });
  // the feet, then the body, the head and its ear
  for (const fx of [5, 7.4, 11, 13.2]) { const p = D.part({ ramp: darker(pink, dark + 1), line: false, cast: false }); D.put(p, Math.round(ox + fx * z), Math.round(oy + 9.6 * z), 2); D.put(p, Math.round(ox + fx * z) - 1, Math.round(oy + 9.6 * z), 1); }
  lump(D, body, ...P(10.5, 6), R(5.6), R(3.8), -0.08, {});
  lump(D, body, ...P(4.6, 5.8), R(3.4), R(2.5), 0.25, {});
  blobOf(D, body, [P(2.6, 4.4), P(-0.6, 6.4), P(-0.4, 7.2), P(3.4, 7.6), P(5, 6)], 1);
  const ear = lump(D, darker(pink, dark), ...P(5.6, 2.8), R(1.6), R(1.5), 0, { cast: false });
  D.dab(Math.round(ox + 5.6 * z), Math.round(oy + 2.8 * z), body[1]);
  D.dab(Math.round(ox + 2.6 * z), Math.round(oy + 5 * z), look.eye);
  D.dab(Math.round(ox - 0.4 * z), Math.round(oy + 6.4 * z), pink[2]);
  return ear;
}
// Rats in a swarm: `n` of them (3 unless the foe says), the nearer ones lower and lighter.
function rats(pal, { z = 1, n = 3 } = {}) {
  const look = looksOf(pal, KINDS.rats.pal);
  const at = [[13, 2, 0.9, 1], [1.5, 8, 1, 0], [19, 10, 1.05, 0]].slice(0, n);
  const D = new Drawing(Math.ceil(44 * z), Math.ceil(22 * z));
  at.sort((a, b) => a[1] - b[1]).forEach(([x, y, k, dark]) => rat(D, look, x * z, y * z, k * z, dark));
  return D;
}

// A wing's long feathers: from each root along the hand out to its tip, each a tapering quill, the nearer drawn over the
// farther; `darkBy` darkens them all (the far wing).
function feathers(D, ramp, roots, tips, w = 1.2) {
  roots.forEach((r, i) => limb(D, ramp, [r, [lerp(r[0], tips[i][0], 0.55), lerp(r[1], tips[i][1], 0.55)], tips[i]], [w, w * 0.85, 0.45], { cast: false }));
}
// A crow on the wing, both wings raised, its tail fanned: about 30 by 28 at full size, `z` times that, at (ox, oy).
function crowAt(D, look, ox, oy, z = 1, dark = 0) {
  const P = (x, y) => [ox + x * z, oy + y * z], R = (v) => v * z;
  const body = darker(look.body, dark), beak = ramp4(look.pal.d);
  // the far wing, raised behind the near one and leaning forward
  const far = darker(body, 2);
  blobOf(D, far, [P(11, 15), P(9.5, 9), P(10, 4.5), P(13, 6), P(15, 12)], 1.2);
  feathers(D, far, [P(10, 5), P(10.8, 6.2), P(11.8, 7.4), P(12.8, 8.6)], [P(5.5, -1.5), P(8.2, -2.6), P(11, -2.4), P(13.6, -1)], R(1.05));
  // the tail, a fan of feathers
  feathers(D, darker(body, 1), [P(20, 16), P(20, 16.6), P(20, 17.2)], [P(28.6, 13.8), P(29.4, 16.4), P(28.4, 19)], R(1.25));
  // the body and head
  lump(D, body, ...P(15, 15.6), R(6.8), R(3.9), -0.2);
  lump(D, body, ...P(8.4, 12.4), R(3.4), R(3.1), 0);
  // the beak, heavy and dark
  blobOf(D, beak, [P(5.8, 11.2), P(0.4, 12.8), P(5.6, 14)], 0.8, { line: false });
  // the near wing, raised high: its arm, the coverts, then the long feathers fanning back from the hand
  const arm = D.part({ ramp: body });
  for (const q of domed(polygon([P(12, 14), P(12.6, 8), P(15.6, 2.4), P(18.6, 0.6), P(20.4, 4.2), P(19.4, 9.6), P(17.4, 14.8)]), 1.6)) D.put(arm, q.x, q.y, toneOf(litOf(q.N)));
  feathers(D, body, [P(16, 2.2), P(17.4, 2.6), P(18.6, 3.4), P(19.4, 4.6), P(19.6, 6.2), P(19.4, 8)],
    [P(17.6, -6.8), P(21, -6.4), P(24, -4.8), P(26.6, -2.4), P(27.6, 0.8), P(27, 4)], R(1.2));
  // the feet tucked under, the eye
  limb(D, beak, [P(15, 19), P(16.6, 21.4)], [R(0.5), R(0.45)], { cast: false, line: false });
  D.dab(Math.round(ox + 7.6 * z), Math.round(oy + 11.6 * z), look.eye);
  if (look.dim) D.dab(Math.round(ox + 7.6 * z) + 1, Math.round(oy + 11.6 * z), look.body[1]);
}
function crow(pal, { z = 1, n = 1 } = {}) {
  const look = looksOf(pal, KINDS.crow.pal);
  // a dark eye on a dark bird would not show: its first drawing's eye is dark, so a dark bird's is lit
  const lum = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return 0.3 * r + 0.59 * g + 0.11 * b; };
  if (!pal.e && lum(look.pal.a) < 110) look.eye = '#e8d890';
  const D = new Drawing(Math.ceil((n > 1 ? 46 : 32) * z), Math.ceil(36 * z));
  if (n > 1) { crowAt(D, look, 16 * z, 6 * z, 0.72 * z, 1); crowAt(D, look, 0, 12 * z, z, 0); }
  else crowAt(D, look, 1 * z, 9 * z, z, 0);
  return D;
}

// A spider: a great round abdomen behind, the head with its cluster of eyes and its fangs in front, eight legs bent high and
// down to the ground, in its dark colour (k) with a little of its main one. 42 by 26, `z` times that.
function spider(pal, { z = 1 } = {}) {
  const P = (x, y) => [x * z, y * z], R = (v) => v * z;
  const D = new Drawing(Math.ceil(44 * z), Math.ceil(27 * z)), look = looksOf(pal, KINDS.spider.pal);
  const legBase = mix(look.pal.k, look.pal.a, 0.45);
  const legRamp = [tint(legBase, -0.12), legBase, tint(legBase, 0.08), tint(legBase, 0.18)];
  const legs = (set, dark) => set.forEach(([hip, knee, foot]) => {
    const ramp = darker(legRamp, dark), mid = [lerp(knee[0], foot[0], 0.45), lerp(knee[1], foot[1], 0.4) - 1];
    limb(D, ramp, [P(...hip), P(...knee)], [R(1.05), R(0.85)], { cast: false });
    limb(D, ramp, [P(...knee), P(...mid), P(...foot)], [R(0.85), R(0.7), R(0.45)], { cast: false });
  });
  // the far legs, behind the body and darker
  legs([[[15, 15], [10.5, 8.5], [5.5, 25.5]], [[18, 15], [17, 7.5], [13.5, 25.5]], [[21, 15], [27, 8.5], [30, 25.5]], [[23, 15], [35, 10], [40.5, 25.5]]], 3);
  // the abdomen, a band of pale chevrons down its back
  const abd = D.part({ ramp: look.body });
  const [ax, ay] = [30, 12.5];
  for (const q of ellipse(...P(ax, ay), R(9.8), R(7.8), -0.15)) {
    let t = toneOf(litOf(q.N));
    const dx = (q.x + 0.5) / z - ax, dy = (q.y + 0.5) / z - ay;
    const chev = dy < -1 && dy > -6.5 && Math.abs(((dx + Math.abs(dy + 4) * 0.9) % 3.6 + 3.6) % 3.6 - 1.8) < 0.55 && dx > -7 && dx < 6;
    D.put(abd, q.x, q.y, chev ? 4 : t);
  }
  // the head
  lump(D, look.body, ...P(16, 15), R(6.2), R(4.6), 0.12);
  // the fangs, and the feelers by them
  limb(D, look.bone, [P(11.5, 17), P(10.2, 19.6), P(11.6, 21)], [R(1.15), R(0.85), R(0.45)], { cast: false });
  limb(D, legRamp, [P(12.5, 15.5), P(8.4, 15.8), P(6.6, 19.2)], [R(0.8), R(0.7), R(0.55)], { cast: false });
  // the near legs, in front, spread wide
  legs([[[13.5, 17], [6.5, 7.5], [1, 26]], [[16.5, 18], [12.5, 6], [8.5, 26]], [[20, 18], [24.5, 6], [25.5, 26]], [[22.5, 17], [32.5, 8], [36.5, 26]]], 0);
  // eyes: a pair of big ones and two small pairs
  for (const [x, y, big] of [[11.2, 12.6, 1], [13.4, 12, 1], [12.6, 10.8, 0], [15, 10.6, 0], [10.6, 14.2, 0]]) {
    const [ex, ey] = P(x, y).map(Math.round);
    D.dab(ex, ey, look.eye); if (big) D.dab(ex, ey - 1, look.eyeL);
  }
  return D;
}

// A fire spirit: a living flame, five tongues licking up, two arms of fire, a scowling face in its heart, floating over the
// ground with embers rising off it. Its colours from the edge in: d, c, then w at the heart, e the face (Cindrach's grey
// without and burning within is a fire of ash). 30 by 42, `z` times that.
function flame(pal, { z = 1 } = {}) {
  const P = (x, y) => [x * z, y * z];
  const p = { ...KINDS.flame.pal, ...pal };
  const D = new Drawing(Math.ceil(30 * z), Math.ceil(42 * z));
  const out = ramp4(p.d), mid = ramp4(p.c), core = [tint(p.w, -0.1), p.w, tint(p.w, 0.06), tint(p.w, 0.1)];
  const fire = D.part({ ramp: out, line: false });
  // its bands by how deep inside it a pixel is: the outer flame two pixels deep, the middle two more, the heart within
  const paint = (pts) => {
    const px = polygon(pts.map(([x, y]) => P(x, y)));
    const inside = new Set(px.map((q) => q.y * 4096 + q.x)), edge = [];
    for (const q of px) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!inside.has((q.y + dy) * 4096 + q.x + dx)) edge.push([q.x + dx, q.y + dy]);
    for (const q of domed(px, 3 * z)) {
      let deep = Infinity;
      for (const [ex, ey] of edge) deep = Math.min(deep, Math.hypot(q.x - ex, q.y - ey));
      const band = deep <= 2.2 * z ? 0 : deep <= 4.4 * z ? 1 : 2;
      const lit = q.N[0] < -0.2 || q.N[1] < -0.3; // the upper left of each band a little brighter
      const col = [lit ? out[3] : out[2], lit ? mid[3] : mid[2], core[1]][band];
      const flick = hash(q.x, Math.floor(q.y / 2)) < 16 && band < 2;
      D.put(fire, q.x, q.y, 2, flick ? (band ? core[0] : mid[1]) : col);
    }
  };
  // the arms, licking up at the sides
  paint([[7, 25], [2.6, 20.5], [1.2, 13.5], [3.6, 16.4], [4.8, 12.8], [6.4, 18], [10, 21]]);
  paint([[21.5, 25], [26.4, 20], [28, 12.6], [25.4, 16], [24.6, 12.4], [22.8, 18], [18.6, 21]]);
  // the body: wide in the middle, five tongues at the top, a wisp trailing below
  paint([[14.6, 40], [11.6, 36.4], [8.2, 31.6], [6.6, 25.4], [7.4, 18.6], [8.2, 13.2], [6.6, 7.2], [10, 11], [10.8, 4.6], [13.2, 9],
    [14.6, 0.6], [16.6, 8.4], [19, 3.4], [19.6, 10.6], [22.6, 6.6], [21.8, 14], [22.6, 19.6], [22.2, 26], [20, 31.6], [17.2, 36]]);
  // the face in the heart: a scowl over two eyes, an open mouth
  const dab = (x, y, c = p.e) => D.dab(...P(x, y).map(Math.round), c);
  for (const [x, y] of [[11.6, 18.6], [12.6, 19.2], [17.8, 18.6], [16.8, 19.2]]) dab(x, y);
  for (const [x, y] of [[12.4, 20.2], [13.2, 20.2], [16.2, 20.2], [17, 20.2]]) dab(x, y);
  for (let x = 13; x <= 16.6; x += 0.9) dab(x, 23.4);
  for (let x = 13.6; x <= 16; x += 0.9) dab(x, 24.4);
  // embers rising
  for (const [x, y, k] of [[5, 5, 0], [23.5, 2, 1], [26, 8.5, 0], [3, 1, 1], [17.5, -0.6, 0], [9, 0.4, 1], [27.5, 4, 1]]) {
    const [ex, ey] = P(x, y).map(Math.round);
    if (ey >= 0) D.spark(ex, ey, k ? core[1] : mid[3]);
  }
  return D;
}

// A floating eye: a fleshy orb with one great eye looking left, small eyes about it, tendrils hanging below, hovering over
// the ground. 32 by 38, `z` times that.
function eye(pal, { z = 1 } = {}) {
  const P = (x, y) => [x * z, y * z], R = (v) => v * z;
  const D = new Drawing(Math.ceil(32 * z), Math.ceil(40 * z));
  const look = looksOf(pal, KINDS.eye.pal);
  const white = [tint(look.pal.w, -0.3), tint(look.pal.w, -0.16), look.pal.w, tint(look.pal.w, 0.05)];
  // the tendrils, swaying
  [[10, 23, -1], [14, 25, 1], [18, 25, -1], [22, 23, 1], [16, 24, 0]].forEach(([x, y, sway], i) => {
    limb(D, darker(look.body, i === 4 ? 0 : 1), [P(x, y), P(x + sway * 1.6, y + 4.5), P(x - sway * 0.8, y + 8.5), P(x + sway * 1.2, y + 12)], [R(1.6), R(1.3), R(1), R(0.5)], { cast: false });
  });
  // the orb
  lump(D, look.body, ...P(16, 14.5), R(12), R(11), 0);
  // the great eye: its lid, the white, the iris and pupil looking left
  lump(D, darker(look.body, 1), ...P(13.5, 14), R(7.4), R(6.2), 0, { cast: false });
  const ew = D.part({ ramp: white, line: false });
  for (const q of ellipse(...P(13.2, 14.6), R(6.2), R(4.8))) D.put(ew, q.x, q.y, toneOf(litOf(q.N), [0.2, 0.45, 0.75]));
  const iris = ramp4(look.eye);
  const ir = D.part({ ramp: iris, line: false, cast: false });
  for (const q of ellipse(...P(11, 14.6), R(3.4), R(3.6))) D.put(ir, q.x, q.y, toneOf(litOf(q.N), [0.2, 0.45, 0.75]));
  for (const q of ellipse(...P(10.4, 14.6), R(1.5), R(2.4))) D.dab(q.x, q.y, look.pal.k);
  D.dab(...P(11.6, 13).map(Math.round), '#ffffff');
  // small eyes about it, each with its lid
  for (const [x, y, r] of [[22, 7.5, 2], [24.5, 15, 1.8], [20.5, 22, 1.6], [7.5, 5.8, 1.5]]) {
    lump(D, darker(look.body, 1), ...P(x, y), R(r + 0.9), R(r + 0.6), 0, { cast: false });
    const sw = D.part({ ramp: white, line: false, cast: false });
    for (const q of ellipse(...P(x, y), R(r), R(r * 0.75))) D.put(sw, q.x, q.y, 2);
    D.dab(...P(x - r * 0.35, y).map(Math.round), look.eye);
  }
  return D;
}

// A goblin, facing left: a big head with long pointed ears, eyes glowing, a toothy grin, a ragged tunic (d), a club (k)
// raised in its near hand, bare feet. 20 by 28, `k` times that, at (ox, oy); `dark` the one behind.
function goblin(D, look, ox, oy, k = 1, dark = 0) {
  const P = (x, y) => [ox + x * k, oy + y * k], R = (v) => v * k;
  const skin = darker(look.body, dark), cloth = darker(look.second, dark), wood = darker(ramp4(look.pal.k), dark - 2);
  const shape = (pts) => pts.map(([x, y]) => P(x, y));
  // the far arm, then the legs
  limb(D, darker(skin, 2), [P(13.6, 13.6), P(16.4, 17), P(15.4, 20)], [R(1.25), R(1.05), R(1)]);
  for (const [hip, knee, ankle, toe, d] of [[[12.4, 20], [14, 23.4], [12.8, 26.4], [10.6, 27], 2], [[8.8, 20], [7.6, 23.4], [8.6, 26.4], [6, 27], 0]]) {
    limb(D, darker(skin, d), [P(...hip), P(...knee), P(...ankle)], [R(1.5), R(1.2), R(1.05)]);
    limb(D, darker(skin, d), [P(...ankle), P(...toe)], [R(1.05), R(0.75)]);
  }
  // the tunic, ragged at the hem, with a rope belt
  blobOf(D, cloth, shape([[7.2, 12.4], [14.2, 12], [15.4, 16], [15.8, 21], [14.4, 20.4], [13, 21.6], [11.6, 20.6], [10.2, 21.8], [8.8, 20.6],
    [7.2, 21.4], [6.6, 17]]), 1.6);
  const belt = D.part({ ramp: wood, line: false, cast: false });
  for (let x = 7; x <= 15.4; x += 0.5) D.put(belt, Math.round(ox + x * k), Math.round(oy + 17.6 * k), 2);
  // the head and its ears, the far ear darker and behind
  blobOf(D, darker(skin, 2), shape([[13.4, 6], [19.8, 2.6], [17.8, 5.8], [14.6, 9.2]]), 1);
  lump(D, skin, ...P(10.4, 7.6), R(5.2), R(4.7), 0);
  blobOf(D, skin, shape([[7.2, 6.2], [0.4, 3.6], [2.6, 6.4], [6.6, 9.2]]), 1);
  // the face: a heavy brow, glowing eyes, a long nose, a grin with teeth
  const at = (x, y) => P(x, y).map(Math.round);
  const [e1x, e1y] = at(8.4, 7.4), [e2x, e2y] = at(12, 7.4);
  for (const [x, y] of [[e1x, e1y], [e2x, e2y]]) { D.dab(x, y - 1, skin[0]); D.dab(x + 1, y - 1, skin[0]); D.dab(x, y, look.eye); D.dab(x + 1, y, look.eyeL); }
  lump(D, skin, ...P(9.2, 9.6), R(1.5), R(1.2), 0.3, { cast: false });
  const [mx, my] = at(7.8, 11);
  for (let i = 0; i < 5; i++) D.dab(mx + i, my, look.dark);
  D.dab(mx + 1, my, look.tooth); D.dab(mx + 3, my, look.tooth);
  // the club, raised in the near hand
  limb(D, wood, [P(5, 14.6), P(3.6, 9), P(2.2, 3.4)], [R(0.85), R(1.25), R(2.1)]);
  limb(D, skin, [P(8.4, 13.4), P(5.6, 16), P(4.8, 14)], [R(1.3), R(1.1), R(1.2)]);
}
// Goblins in a pack (or imps, or sprites: their colours say which), two unless the foe says: 34 by 30, `z` times that.
function goblins(pal, { z = 1, n = 2 } = {}) {
  const look = looksOf(pal, KINDS.goblins.pal);
  const D = new Drawing(Math.ceil((n > 1 ? 36 : 21) * z), Math.ceil(31 * z));
  if (n > 1) goblin(D, look, 14 * z, 0.4 * z, 0.86 * z, 1);
  goblin(D, look, 0.6 * z, 2.6 * z, z, 0);
  return D;
}

// A giant, hulking, facing left: a small head low between great shoulders, tusks and glowing eyes, long arms, a band of its
// second colour (d) across the chest and at the waist, a club (k) in its near hand resting on the ground. 46 by 56, `z` times.
function giant(pal, { z = 1 } = {}) {
  const P = (x, y) => [x * z, y * z], R = (v) => v * z;
  const D = new Drawing(Math.ceil(46 * z), Math.ceil(56 * z)), look = looksOf(pal, KINDS.giant.pal);
  const skin = look.body, far = darker(skin, 2), wood = ramp4(look.pal.k), shape = (pts) => pts.map(([x, y]) => P(x, y));
  // the far arm and leg, behind and darker
  limb(D, far, [P(32.5, 18.5), P(37.5, 28), P(38, 37)], [R(4), R(3.4), R(3)]);
  lump(D, far, ...P(38.2, 39.6), R(3.2), R(3.4), 0);
  limb(D, far, [P(27, 37.5), P(29, 45), P(28, 52)], [R(5), R(4.2), R(3.8)]);
  lump(D, darker(wood, 1), ...P(27, 53.6), R(5), R(2.4), 0);
  // the body: a great hunched chest, the belly below
  const torso = D.part({ ramp: skin });
  for (const q of domed(polygon(shape([[9.5, 21], [13, 15], [21, 12.4], [29.5, 13.4], [35.4, 17.6], [36.6, 25], [34, 32.6], [31.6, 38.4],
    [24.4, 40.6], [16, 40.2], [11.6, 34], [9.6, 27]])), 5.5 * z)) {
    // a darker line under the chest
    const chest = Math.abs((q.y + 0.5) / z - (26.2 + 0.08 * ((q.x + 0.5) / z - 20))) < 0.5 && (q.x + 0.5) / z > 13 && (q.x + 0.5) / z < 32;
    D.put(torso, q.x, q.y, toneOf(litOf(q.N)) - (chest ? 1 : 0));
  }
  // the sash from the near shoulder to the far hip, the belt and the cloth hanging from it
  const sash = D.part({ ramp: look.second, line: false });
  for (const q of polygon(shape([[13.8, 16.4], [18, 14.4], [33.6, 33], [30.8, 36.6]]))) D.put(sash, q.x, q.y, toneOf(litOf([-0.3, -0.2, 0.93]), [0.2, 0.45, 0.75]) - ((q.x + q.y) % 4 === 0 ? 1 : 0));
  blobOf(D, look.second, shape([[11.6, 34.6], [32.4, 34.2], [32, 39], [12.4, 39.4]]), 1.2, { line: false });
  blobOf(D, look.second, shape([[16.6, 39], [25.4, 39], [24.8, 46.4], [21, 45], [17.2, 46.6]]), 1.4);
  // the near leg and its foot
  limb(D, skin, [P(17, 39), P(15.2, 46.4), P(16.2, 52)], [R(5.4), R(4.4), R(4)]);
  lump(D, wood, ...P(13.6, 53.6), R(5.6), R(2.6), 0);
  // the head, low and forward: a heavy brow over glowing eyes, tusks up from the jaw
  lump(D, skin, ...P(13, 13.4), R(5.4), R(5.2), 0);
  const at = (x, y) => P(x, y).map(Math.round);
  const [bx, by] = at(8.6, 11.4);
  for (let i = 0; i < 9 * z; i++) D.dab(bx + i, by, skin[1]);
  for (const [x, y] of [at(9.8, 12.6), at(14.2, 12.6)]) { D.dab(x, y, look.eye); D.dab(x + 1, y, look.eyeL); }
  const [jx, jy] = at(9, 16.4);
  for (let i = 0; i < 7 * z; i++) D.dab(jx + i, jy, skin[0]);
  for (const x of [at(9.6, 0)[0], at(14, 0)[0]]) { D.dab(x, jy, look.tooth); D.dab(x, jy - 1, look.tooth); }
  // the club, its head on the ground, then the near arm over it, the hand gripping it
  limb(D, wood, [P(8.6, 37.6), P(6.2, 45), P(3.4, 52.6)], [R(1.5), R(2.4), R(3.6)]);
  lump(D, skin, ...P(14.6, 20.4), R(5.4), R(5.2), 0.2);
  limb(D, skin, [P(13.6, 22.4), P(9.4, 30), P(8.4, 36)], [R(4.6), R(3.8), R(3.2)]);
  lump(D, skin, ...P(8.4, 38.6), R(3.4), R(3.4), 0);
  return D;
}

// A walking tree: a crown of leaves, a trunk with a face in its bark (eyes glowing in hollows, a mouth), branches for arms
// with twigs for fingers, roots for legs. Its bark is its dark colour (k, else d). 36 by 54, `z` times that.
function treant(pal, { z = 1 } = {}) {
  const P = (x, y) => [x * z, y * z], R = (v) => v * z;
  const D = new Drawing(Math.ceil(37 * z), Math.ceil(54 * z)), look = looksOf(pal, KINDS.treant.pal);
  const barkC = pal.k ?? pal.d ?? KINDS.treant.pal.k;
  const bark = [tint(barkC, -0.12), tint(barkC, -0.05), barkC, tint(barkC, 0.08), tint(barkC, 0.16)];
  const leaves = look.body, hollow = look.pal.w;
  // the crown: one mass of leaves, the lobes given joined, its edge bumpy with little clumps, lit as a whole, and over it
  // clusters of leaves, each lit at its upper left and shaded in a crescent at its lower right
  const crown = (lobes, dark = 0) => {
    const p = D.part({ ramp: darker(leaves, dark) });
    const inside = (x, y) => lobes.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
    const px = new Map();
    const add = (q) => px.set(q.y * 4096 + q.x, q);
    for (const [cx, cy, rx, ry] of lobes) for (const q of ellipse(...P(cx, cy), R(rx), R(ry))) add(q);
    // bumps along the edge
    for (const [cx, cy, rx, ry] of lobes) for (let a = 0; a < Math.PI * 2; a += 0.42) {
      const bx = cx + Math.cos(a) * rx * 0.94, by = cy + Math.sin(a) * ry * 0.94;
      if (by > cy + ry * 0.55) continue; // not under the crown, where the trunk comes out
      const r = 1.8 + (hash(Math.round(bx * 5), Math.round(by * 5)) / 255) * 1.1;
      for (const q of ellipse(...P(bx, by), R(r), R(r * 0.9))) add(q);
    }
    const all = domed([...px.values()].map(({ x, y }) => ({ x, y })), 6 * z);
    for (const q of all) {
      const x = (q.x + 0.5) / z, y = (q.y + 0.5) / z;
      let t = toneOf(litOf(q.N));
      // the cluster this pixel is in: the nearest of a jittered grid of them, about four pixels apart, of varied sizes
      let best = Infinity, dx = 0, dy = 0, size = 2;
      const row0 = Math.floor(y / 3.4);
      for (let row = row0 - 1; row <= row0 + 1; row++) {
        const sh = (((row % 2) + 2) % 2) * 2.1, col0 = Math.floor((x + sh) / 4.2);
        for (let col = col0 - 1; col <= col0 + 1; col++) {
          const cx = col * 4.2 - sh + 2.1 + (hash(col + 40, row + 40) / 255 - 0.5) * 2.2, cy = row * 3.4 + 1.7 + (hash(row + 49, col + 40) / 255 - 0.5) * 1.8;
          const k = 0.75 + hash(col + 13, row + 77) / 255 * 0.6, d = Math.hypot(x - cx, y - cy) / k;
          if (d < best) { best = d; dx = x - cx; dy = y - cy; size = k; }
        }
      }
      if (best > 1.45 && dx + dy > 0.7 * size) t -= 1; // the crescent of shade
      else if (best < 1.1 && dx + dy < -0.2) t += 1; // the cluster's light
      D.put(p, q.x, q.y, t);
    }
    return inside;
  };
  // the far branch, behind, and the roots
  limb(D, darker(bark, 2), [P(22, 22), P(29, 16.5), P(33.4, 10)], [R(2.2), R(1.6), R(1)]);
  limb(D, darker(bark, 2), [P(33.4, 10), P(34.4, 6)], [R(0.9), R(0.5)], { cast: false });
  limb(D, darker(bark, 2), [P(33.4, 10), P(36, 8.6)], [R(0.9), R(0.5)], { cast: false });
  limb(D, darker(bark, 1), [P(21, 40), P(24, 46.6), P(27.4, 52.4)], [R(3.2), R(2.5), R(1.4)]);
  limb(D, bark, [P(14.4, 40), P(12, 46.6), P(7.6, 52.4)], [R(3.6), R(2.7), R(1.5)]);
  limb(D, bark, [P(17.6, 41), P(17.8, 47), P(16.6, 52.6)], [R(2.4), R(2), R(1.2)]);
  // the trunk, its grain running up it
  const trunk = D.part({ ramp: bark });
  for (const q of domed(polygon([[11, 17], [24.6, 17], [25.6, 30], [24.8, 42.6], [10.2, 42.6], [9.4, 30]].map(([x, y]) => P(x, y))), 3.5 * z)) {
    const lane = Math.floor(((q.x + 0.5) / z + Math.sin((q.y + 0.5) / z / 3.2) * 0.8) / 2.6);
    const groove = ((q.x + 0.5) / z + Math.sin((q.y + 0.5) / z / 3.2) * 0.8) % 2.6 < 0.7 && hash(lane, Math.floor(q.y / 5)) < 170;
    D.put(trunk, q.x, q.y, toneOf(litOf(q.N)) - (groove ? 1 : 0));
  }
  // the face: hollows with eyes glowing in them, a jagged mouth
  const at = (x, y) => P(x, y).map(Math.round);
  for (const [x, y] of [at(13.6, 26.4), at(19.6, 26.4)]) {
    for (const [dx, dy] of [[-1, 0], [0, 0], [1, 0], [0, -1], [-1, 1], [0, 1], [1, 1]]) D.dab(x + dx, y + dy, hollow);
    D.dab(x, y, look.eye); D.dab(x - 1, y, look.eyeL);
  }
  const [mx, my] = at(13.4, 33);
  for (let i = 0; i < 7 * z; i++) { D.dab(mx + i, my + (i % 3 === 1 ? -1 : 0), hollow); D.dab(mx + i, my + 1, hollow); }
  // the crown of leaves
  crown([[17.6, 11.4, 12.6, 8.6], [8.4, 15, 7, 5.2], [26.6, 14, 8, 6], [17, 5.2, 8.6, 4.8]]);
  // the near branch reaching out, twigs for fingers, a few leaves on them
  limb(D, bark, [P(12.4, 24), P(6.4, 28), P(2.6, 33.6)], [R(2.4), R(1.8), R(1.1)]);
  for (const t of [[0.4, 37.4], [3.8, 38], [0.2, 32.4]]) limb(D, bark, [P(2.6, 33.6), P(...t)], [R(0.9), R(0.45)], { cast: false });
  crown([[1.6, 31.4, 2, 1.6]]);
  return D;
}

// An ooze, or a thing of ink and paper: a mound slumping to the ground, its head reared toward the hero, two stubby arms
// reaching, drips at its foot and a face, and if it has a second colour (d), hatched in it on its shaded side like a drawing,
// with a few stray strokes about it, as a sketch's. 38 by 28, `z` times that.
function ooze(pal, { z = 1 } = {}) {
  const P = (x, y) => [x * z, y * z];
  const D = new Drawing(Math.ceil(38 * z), Math.ceil(28 * z)), look = looksOf(pal, KINDS.ooze.pal);
  const ink = pal.d ?? null;
  const hatch = (part, pts, round) => {
    for (const q of domed(polygon(pts.map(([x, y]) => P(x, y))), round * z)) {
      const t = toneOf(litOf(q.N));
      D.put(part, q.x, q.y, t);
      const face = (q.x + 0.5) / z > 7 && (q.x + 0.5) / z < 21 && (q.y + 0.5) / z > 8 && (q.y + 0.5) / z < 19;
      if (ink && !face && ((t <= 2 && (q.x + q.y) % 4 === 0) || (t <= 1 && (q.x - q.y + 400) % 4 === 0))) D.dab(q.x, q.y, ink);
    }
  };
  // the far arm, behind; the drips at its foot
  hatch(D.part({ ramp: darker(look.body, 1) }), [[27, 14], [33.4, 9.6], [36, 10.6], [34.6, 13.4], [30, 18]], 1.4);
  lump(D, look.body, ...P(4.6, 25.8), 2.4 * z, 1.3 * z, 0);
  lump(D, look.body, ...P(33.4, 25.8), 2.8 * z, 1.3 * z, 0);
  // the mound, reared up at the front
  hatch(D.part({ ramp: look.body }), [[2.4, 26.6], [2.6, 22], [3.4, 16], [4.6, 10.2], [7.6, 5.2], [12, 2.6], [17, 3], [20.6, 6], [23.4, 10.6],
    [27.6, 14.4], [31.2, 19], [34, 23.4], [35.8, 26.6]], 4.6);
  // the near arm, reaching toward the hero
  hatch(D.part({ ramp: look.body }), [[6, 17.6], [1.2, 15.4], [0.4, 17.4], [2.2, 19.6], [6.6, 21.6]], 1.3);
  // the face: two eyes under a scowl, an open maw with teeth
  const at = (x, y) => P(x, y).map(Math.round);
  const brow = look.body[0];
  for (const [x, y, s] of [[...at(9.4, 10), 1], [...at(15, 10), -1]]) {
    D.dab(x, y, look.eye); D.dab(x + 1, y, look.eye); D.dab(x, y + 1, look.eye); D.dab(x + 1, y + 1, look.eye);
    D.dab(x + (s > 0 ? 0 : 1), y - 2, brow); D.dab(x + (s > 0 ? 1 : 0), y - 1, brow); D.dab(x + (s > 0 ? 2 : -1), y - 1, brow);
  }
  const [mx, my] = at(9, 14.2), n = Math.round(8 * z), tooth = tint(look.pal.c ?? '#ffffff', 0.05);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) if (!((i === 0 || i === n - 1) && j !== 1)) D.dab(mx + i, my + j, look.pal.w);
  for (const i of [1, 3, n - 3]) D.dab(mx + i, my, tooth);
  for (const i of [2, n - 2]) D.dab(mx + i, my + 2, tooth);
  // stray strokes about it, as a sketch's
  if (ink) for (const [x, y, dx, dy, k] of [[0, 11, 1, -1, 3], [36, 6, 0, 1, 3], [21, 0.5, 1, 0, 4], [27, 6, 1, 1, 2], [37, 18, 0, 1, 3]]) {
    for (let i = 0; i < k; i++) { const [sx, sy] = P(x + dx * i, y + dy * i).map(Math.round); D.spark(sx, sy, ink); }
  }
  return D;
}

const FORMS = { wolf, rats, crow, spider, flame, eye, goblins, giant, treant, ooze };
export const MONSTER_FORMS = Object.keys(FORMS);
// the body each first drawing's shape becomes
export const FORM_OF_SHAPE = Object.fromEntries(Object.entries(KINDS).map(([form, k]) => [k.shape, form]));
export const formOf = (spec) => spec.form ?? FORM_OF_SHAPE[spec.shape] ?? null;

// how much larger than its kind a foe is drawn: its own `size`, else as much larger as its first drawing's pixel was (a boss's)
export const sizeOf = (spec) => spec.size ?? (spec.px ?? KINDS[formOf(spec)].px) / KINDS[formOf(spec)].px;

const drawn = new Map();
export function monsterPixels(spec) {
  const key = JSON.stringify([formOf(spec), spec.detail, sizeOf(spec), spec.count, spec.pal]);
  if (!drawn.has(key)) {
    const make = FORMS[formOf(spec)];
    drawn.set(key, pixelsOf(make({ ...spec.pal }, { z: sizeOf(spec), n: spec.count, detail: spec.detail })));
  }
  return drawn.get(key);
}
export function paintMonster(c, spec, ground = true) { return paintPixels(c, monsterPixels(spec), ground); }
export function monsterCanvas(spec, scale = 3) { return pixelCanvas(monsterPixels(spec), scale); }
