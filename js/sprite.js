// LPC layer compositing and animation, from Tavernborn. Layers are pre-coloured PNGs in assets/lpc (see
// tools/sprites.mjs). This module only stacks them in zPos order on a small buffer and scales the result up
// with smoothing off. New in Realmwalker II: four more animations, the level-40 glow in the class's colour,
// the mythic shimmer, a look's own scale, and a hero keeping their weapon where LPC has no art for it (animFor).

import { LAYERS, CUSTOM_ANIMS, MISSING } from '../data/sprite-layers.js';
import { RACES, HAIR_STYLES, BEARDS } from '../data/races.js';
import { SLOTS, UNDERCLOTHES, slotLayers } from '../data/items.js';
import { CLASSES } from '../data/classes.js';
import { layerKey } from './layer-key.js';

export const FRAME = 64;
export const SCALE = 4;
const ASSET_ROOT = new URL('../assets/lpc/', import.meta.url).href;

// Standard LPC sheets: one row per facing (hurt has a single row), frames listed per cycle.
export const ANIMS = {
  walk: { name: 'Walk', frames: [1, 2, 3, 4, 5, 6, 7, 8], fps: 9, rows: 4 },
  run: { name: 'Run', frames: [0, 1, 2, 3, 4, 5, 6, 7], fps: 13, rows: 4 },
  slash: { name: 'Slash', frames: [0, 1, 2, 3, 4, 5], fps: 10, rows: 4, rest: 350 },
  thrust: { name: 'Thrust', frames: [0, 1, 2, 3, 4, 5, 6, 7], fps: 10, rows: 4, rest: 350 },
  shoot: { name: 'Shoot', frames: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], fps: 12, rows: 4, rest: 300 },
  spellcast: { name: 'Spellcast', frames: [0, 1, 2, 3, 4, 5, 6], fps: 10, rows: 4, rest: 400 },
  combat_idle: { name: 'Combat stance', frames: [0, 1], fps: 2.5, rows: 4 },
  // LPC's three sitting poses (on the ground, cross-legged, on a seat), shown one after another
  sit: { name: 'Sit', frames: [0, 1, 2], fps: 0.6, rows: 4 },
  hurt: { name: 'Hurt', frames: [0, 1, 2, 3, 4, 5], fps: 8, rows: 1, rest: 900 },
};
export const FACINGS = ['up', 'left', 'down', 'right'];

const images = new Map();
function loadImage(file) {
  if (!images.has(file)) {
    images.set(file, new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => { console.warn('missing sprite layer', file); resolve(null); };
      img.src = ASSET_ROOT + file;
    }));
  }
  return images.get(file);
}

// The layer refs for a hero: underclothes, body, head, race extras, hair, beard, then each gear slot.
//   gear     slot id -> rarity index (0 Common to 5 Mythic), or { rarity, kind } (the weapon family or armour
//            style the piece was found in), or null for an empty slot
//   cls      the class (data/classes.js): its armour style and weapon family, and from level 20 its emblem,
//            from level 40 its signature pieces and glow
//   style, family  override the class's armour style and weapon family (the sprite lab's swaps)
// The Halfling wears the shortened body (Rob's choice in Phase 0): rows cut out of every layer at bake time.
export function heroLook({ race, build, skin, hairStyle, hairColor, beard = null, tail = false, cls, gear, style = null, family = null }) {
  const r = RACES[race];
  const b = r.builds.find((x) => x.id === build) ?? r.builds[0];
  const c = CLASSES[cls];
  const fill = (ref) => ({ ...ref, color: ref.color === '$skin' ? skin : ref.color === '$hair' ? hairColor : ref.color });

  const worn = [];
  for (const slot of SLOTS) {
    const sig = c.level >= 40 ? c.signature?.[slot.id] : null;
    const g = gear?.[slot.id];
    if (g == null) continue;
    // a slot holds a rarity, or (in the game) { rarity, kind }: a piece keeps the family or style it was found in
    const rarity = typeof g === 'object' ? g.rarity : g;
    const kind = typeof g === 'object' ? g.kind : null;
    const looks = {
      style: style ?? (slot.id !== 'weapon' && kind ? kind : c.style),
      family: family ?? (slot.id === 'weapon' && kind ? kind : c.weapon),
    };
    const pieces = sig ?? slotLayers(slot.id, rarity, looks);
    // the weapon slot's pieces are marked, so animFor can keep them on screen
    worn.push(...(slot.id === 'weapon' ? pieces.map((p) => ({ ...p, weapon: true })) : pieces));
  }
  if (c.level >= 20) worn.push(...c.emblem);
  // a piece that brings its own shirt or trousers replaces the underclothes'
  const under = UNDERCLOTHES.filter((u) => !worn.some((g) => g.def === u.def));
  const refs = [...under, { def: 'body', color: skin }, { def: b.head, color: skin }, ...r.extras.map(fill)];
  if (tail && r.tail) refs.push(...r.tail.map(fill));
  const hair = HAIR_STYLES.find((s) => s.id === hairStyle);
  if (hair && !worn.some((g) => g.hideHair)) refs.push({ def: hair.def, color: hairColor });
  const beardLook = b.beard && BEARDS.find((x) => x.id === beard);
  if (beardLook) refs.push(...beardLook.layers.map(fill));
  refs.push(...worn);
  const fx = c.level >= 40 && c.glow ? { glow: c.glow } : null;
  return { body: b.body, refs, fx, scale: SCALE };
}

// What a look really plays when an animation is asked for. LPC has run art for no weapon, and combat stance art
// only for the arming sword and the heater shield. Rather than let the weapon vanish, a hero whose weapon (or
// shield or quiver) lacks the art walks instead of running, and stands still (the walk's standing frame,
// 'stand') instead of taking a combat stance. Pieces never drawn walking (the arrow) do not count.
const KEEP_WEAPON = { run: 'walk', combat_idle: 'stand' };
export function animFor(look, anim) {
  if (!KEEP_WEAPON[anim]) return anim;
  const lacks = look.refs.some((ref) => {
    const gone = ref.weapon ? MISSING[layerKey(ref)] : null;
    return gone?.includes(anim) && !gone.includes('walk');
  });
  return lacks ? KEEP_WEAPON[anim] : anim;
}

// A foe from data/foes.js: its own layers on its own body.
export function foeLook(foe) {
  return { body: foe.body, refs: foe.layers, fx: null, scale: SCALE };
}

// LPC draws the front of a shield (110 to 115) over the head but under hats (120 to 139), so a
// wide brim or a big jaw cuts into it. The front is lifted above every hat, in the same order,
// and stays under the weapon (140 and up).
const shieldFront = (ref, z) => (ref.def.startsWith('shield_') && z >= 110 && z < 120 ? 139 + (z - 109) / 10 : z);

// Flatten refs into drawable sub-layers for one body type, sorted by draw order.
function sublayers(look) {
  const out = [];
  look.refs.forEach((ref, order) => {
    const subs = LAYERS[layerKey(ref)];
    if (!subs) { console.warn('no baked layer for', layerKey(ref)); return; }
    for (const s of subs) {
      const set = s.f[s.b[look.body]];
      if (set) out.push({ z: shieldFront(ref, s.z), order, shield: ref.def.startsWith('shield_'), shimmer: !!ref.shimmer, custom: s.c ? CUSTOM_ANIMS[s.c] : null, files: set });
    }
  });
  return out.sort((a, b) => a.z - b.z || a.order - b.order);
}

// Work out what to draw for one animation: the frame cycle, buffer size, and the layer images. The animation
// asked for may give way to another that keeps the weapon (animFor); `timing` is the one really shown.
async function prepare(look, asked) {
  const play = animFor(look, asked);
  const anim = play === 'stand' ? 'walk' : play;
  const subs = sublayers(look).filter((s) => s.files[anim]);
  const oversize = subs.filter((s) => s.custom);
  const size = Math.max(FRAME, ...oversize.map((s) => s.custom.size));
  // An oversize weapon sheet dictates the cycle; its columns are indexed by position in that cycle.
  let cycle = ANIMS[anim].frames.map((f) => ({ body: f, col: f }));
  if (oversize.length) {
    const c = oversize[0].custom;
    cycle = c.frames.map((f, i) => ({ body: f, col: i })).slice(c.skip ?? 0);
  }
  if (play === 'stand') cycle = [{ body: 0, col: 0 }];
  const layers = (await Promise.all(subs.map(async (s) => ({ img: await loadImage(s.files[anim]), z: s.z, shield: s.shield, shimmer: s.shimmer, cell: s.custom ? s.custom.size : FRAME, custom: !!s.custom })))).filter((l) => l.img);
  // Walking left or right, the shield goes behind the body, as LPC's heater shield draws it (its
  // side views are only in its back layer). The older shields draw them in front, so walking right the
  // shield covered the sword arm. Attacks keep the shield in front, as all the art does.
  const side = (anim === 'walk' || anim === 'run') && layers.some((l) => l.shield)
    ? layers.map((l) => ({ ...l, z: l.shield ? 2 : l.z })).sort((a, b) => a.z - b.z) : null;
  return { size, cycle, layers, side, rows: ANIMS[anim].rows, timing: ANIMS[anim], shimmer: layers.some((l) => l.shimmer) };
}

function drawFrame(ctx, prep, step, row, only = null) {
  const { size, cycle } = prep;
  const layers = prep.side && (row === 1 || row === 3) ? prep.side : prep.layers;
  const f = cycle[step % cycle.length];
  for (const l of layers) {
    if (only && !only(l)) continue;
    const col = l.custom ? f.col : f.body;
    const off = (size - l.cell) / 2;
    const sx = col * l.cell, sy = row * l.cell;
    if (sx + l.cell > l.img.width || sy + l.cell > l.img.height) continue;
    ctx.drawImage(l.img, sx, sy, l.cell, l.cell, off, off, l.cell, l.cell);
  }
}

// The level-40 glow, drawn in code behind the hero in the class's colour. `cx, cy` is the middle of the body
// frame in canvas pixels and `unit` one sprite pixel.
function drawGlow(ctx, fx, cx, cy, unit, t = 0) {
  if (!fx?.glow) return;
  const [r, g, b] = fx.glow;
  const rad = unit * (34 + 2 * Math.sin(t / 900));
  const grad = ctx.createRadialGradient(cx, cy + unit * 6, unit * 4, cx, cy + unit * 6, rad);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.6)`);
  grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.24)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(cx - rad, cy + unit * 6 - rad, 2 * rad, 2 * rad);
}

// The mythic shimmer: a band of light that sweeps along the weapon's own pixels every two seconds, and a few
// sparks that wink on it. Drawn on a buffer holding only the weapon, then added over the hero.
const shine = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(192, 192) : null;
function drawShimmer(ctx, prep, step, row, dx, dy, unit, t) {
  if (!prep.shimmer || !shine) return;
  const s = shine.getContext('2d');
  s.globalCompositeOperation = 'source-over';
  s.clearRect(0, 0, 192, 192);
  // only the parts of the weapon in front of the body, so the shine never shows through the hero
  drawFrame(s, prep, step, row, (l) => l.shimmer && l.z > 10);
  s.globalCompositeOperation = 'source-in';
  const p = ((t % 2000) / 2000) * 2.4 - 0.7;
  const grad = s.createLinearGradient(0, 0, prep.size, prep.size);
  grad.addColorStop(Math.max(0, Math.min(1, p - 0.12)), 'rgba(255, 120, 70, 0)');
  grad.addColorStop(Math.max(0, Math.min(1, p)), 'rgba(255, 245, 225, 0.95)');
  grad.addColorStop(Math.max(0, Math.min(1, p + 0.12)), 'rgba(255, 120, 70, 0)');
  s.fillStyle = grad;
  s.fillRect(0, 0, prep.size, prep.size);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalCompositeOperation = 'lighter';
  ctx.drawImage(shine, 0, 0, prep.size, prep.size, dx, dy, prep.size * unit, prep.size * unit);
  ctx.restore();
}

// Draw one still frame of a hero onto a canvas. Used for line-ups and portraits.
export async function drawStill(canvas, look, { anim = 'walk', facing = 'down', scale = 2, step = 0, wide = false } = {}) {
  const prep = await prepare(look, anim);
  const buf = new OffscreenCanvas(prep.size, prep.size);
  const row = prep.rows === 1 ? 0 : FACINGS.indexOf(facing);
  // step 0 of walk is mid-stride; use the standing frame (column 0) for stills
  const still = { ...prep, cycle: anim === 'walk' && step === 0 ? [{ body: 0, col: 0 }] : prep.cycle };
  drawFrame(buf.getContext('2d'), still, step, row);
  // `wide` keeps the whole oversize buffer so weapon swings are not cropped
  const view = wide ? prep.size : FRAME;
  // a look with its own scale keeps its feet on the same ground line
  const unit = scale * (look.scale ?? SCALE) / SCALE;
  canvas.width = view * scale;
  canvas.height = view * scale;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const off = (prep.size - view) / 2;
  const x = (canvas.width - view * unit) / 2, y = canvas.height - view * unit;
  drawGlow(ctx, look.fx, x + (view * unit) / 2, y + (view * unit) / 2, unit);
  ctx.drawImage(buf, off, off, view, view, x, y, view * unit, view * unit);
}

// Several figures side by side on one canvas, each in its own column of `colW` stage pixels, all standing on
// one ground line. Used for line-ups (every race, every rarity, the evolutions, the Halfling beside a human).
// A member is { look, anim, facing }; each keeps its own frame count, so different cycles do not drift.
export class SpriteGroup {
  constructor(canvas, { colW = 30, stageH = 70, ground = 4, scale = SCALE } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.colW = colW;
    this.stageH = stageH;
    this.ground = ground;
    this.viewScale = scale;
    this.buf = new OffscreenCanvas(192, 192);
    this.members = [];
    this.token = 0;
    this.frameReq = requestAnimationFrame((t) => this.tick(t));
  }

  async set(members) {
    const token = ++this.token;
    const preps = await Promise.all(members.map((m) => (m.look ? prepare(m.look, m.anim) : null)));
    if (token !== this.token) return;
    const old = this.members;
    this.members = members.map((m, i) => {
      const was = old[i];
      const keep = was && was.anim === m.anim && was.prep?.cycle.length === preps[i]?.cycle.length;
      return { ...m, prep: preps[i], step: keep ? was.step : 0, nextAt: keep ? was.nextAt : 0 };
    });
    const w = Math.max(1, members.length) * this.colW * this.viewScale;
    if (this.canvas.width !== w) { this.canvas.width = w; this.canvas.style.width = w + 'px'; }
    const h = this.stageH * this.viewScale;
    if (this.canvas.height !== h) { this.canvas.height = h; this.canvas.style.height = h + 'px'; }
    this.render();
  }

  destroy() { cancelAnimationFrame(this.frameReq); this.token++; }

  tick(t) {
    this.frameReq = requestAnimationFrame((n) => this.tick(n));
    if (!this.canvas.isConnected) return;
    let dirty = false;
    for (const m of this.members) {
      if (!m.prep) continue;
      if (m.look?.fx || m.prep.shimmer) dirty = true;
      if (t < m.nextAt) continue;
      const a = m.prep.timing;
      m.step = (m.step + 1) % m.prep.cycle.length;
      const hold = m.step === m.prep.cycle.length - 1 ? a.rest ?? 0 : 0;
      m.nextAt = t + 1000 / a.fps + hold;
      dirty = true;
    }
    if (dirty && t - (this.drawnAt ?? 0) > 30) this.render(t);
  }

  render(t = performance.now()) {
    this.drawnAt = t;
    const { ctx, buf } = this;
    const bctx = buf.getContext('2d');
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.imageSmoothingEnabled = false;
    const groundY = (this.stageH - this.ground) * this.viewScale;
    this.members.forEach((m, i) => {
      const { prep } = m;
      if (!prep) return;
      bctx.clearRect(0, 0, 192, 192);
      const row = prep.rows === 1 ? 0 : FACINGS.indexOf(m.facing);
      drawFrame(bctx, prep, m.step, row);
      const unit = this.viewScale * (m.look.scale ?? SCALE) / SCALE;
      const cx = (i + 0.5) * this.colW * this.viewScale;
      const frameX = cx - (FRAME * unit) / 2, frameY = groundY - FRAME * unit;
      const off = ((prep.size - FRAME) / 2) * unit;
      ctx.save();
      // each figure is clipped to its own column, so a long swing does not cover its neighbour
      ctx.beginPath();
      ctx.rect(i * this.colW * this.viewScale, 0, this.colW * this.viewScale, this.canvas.height);
      ctx.clip();
      drawGlow(ctx, m.look.fx, cx, frameY + (FRAME * unit) / 2, unit, t);
      ctx.drawImage(buf, 0, 0, prep.size, prep.size, frameX - off, frameY - off, prep.size * unit, prep.size * unit);
      drawShimmer(ctx, prep, m.step, row, frameX - off, frameY - off, unit, t);
      ctx.restore();
    });
  }
}

// An animated hero on a stage canvas. The stage is wider and taller than one 64 px frame so
// oversize weapon swings have room; anything beyond the stage is clipped. The canvas is drawn at SCALE
// screen pixels per stage pixel; a look with its own scale is drawn at that size, standing on the same ground.
export class SpriteView {
  constructor(canvas, { stageW = 96, stageH = 96, ground = 10, shadow = false, scale = SCALE } = {}) {
    this.canvas = canvas;
    this.shadow = shadow;
    this.ctx = canvas.getContext('2d');
    this.stageW = stageW;
    this.stageH = stageH;
    this.ground = ground;
    this.viewScale = scale;
    this.buf = new OffscreenCanvas(192, 192);
    this.bctx = this.buf.getContext('2d');
    this.look = null;
    this.anim = 'walk';
    this.facing = 'down';
    this.prep = null;
    this.step = 0;
    this.nextAt = 0;
    this.fxAt = 0;
    this.token = 0;
    this.resize(stageW);
    this.frameReq = requestAnimationFrame((t) => this.tick(t));
  }

  resize(stageW, stageH = this.stageH) {
    this.stageW = stageW;
    this.stageH = stageH;
    this.canvas.width = stageW * this.viewScale;
    this.canvas.height = stageH * this.viewScale;
    this.canvas.style.width = stageW * this.viewScale + 'px';
    this.canvas.style.height = stageH * this.viewScale + 'px';
    this.render();
  }

  async set({ look = this.look, anim = this.anim, facing = this.facing, still = false } = {}) {
    const restart = anim !== this.anim;
    this.still = still && anim === 'walk';
    this.look = look;
    this.anim = anim;
    this.facing = facing;
    if (!look) return;
    const token = ++this.token;
    const prep = await prepare(look, anim);
    if (token !== this.token) return; // a newer request superseded this one
    this.prep = prep;
    if (restart) { this.step = 0; this.nextAt = 0; }
    this.render();
  }

  destroy() { cancelAnimationFrame(this.frameReq); }

  tick(t) {
    this.frameReq = requestAnimationFrame((n) => this.tick(n));
    if (!this.prep || !this.canvas.offsetParent) return; // nothing to do while the stage is hidden
    const a = this.prep.timing;
    const moving = this.look?.fx || this.prep.shimmer;
    // a glow or a shimmer moves on its own, smoother than the frame rate
    if (moving && t < this.nextAt && t - this.fxAt > 40) { this.fxAt = t; this.render(t); }
    if (t < this.nextAt) return;
    if (this.still) { this.nextAt = t + 60; if (moving) this.render(t); return; }
    this.step = (this.step + 1) % this.prep.cycle.length;
    // hold the last frame of an attack or a fall for a moment before looping
    const hold = this.step === this.prep.cycle.length - 1 ? a.rest ?? 0 : 0;
    this.nextAt = t + 1000 / a.fps + hold;
    this.fxAt = t;
    this.render(t);
  }

  render(t = performance.now()) {
    const { ctx, bctx, prep } = this;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    if (!prep) return;
    bctx.clearRect(0, 0, 192, 192);
    const row = prep.rows === 1 ? 0 : FACINGS.indexOf(this.facing);
    const shown = this.still ? { ...prep, cycle: [{ body: 0, col: 0 }] } : prep;
    const step = this.still ? 0 : this.step;
    drawFrame(bctx, shown, step, row);
    ctx.imageSmoothingEnabled = false;
    // one sprite pixel in canvas pixels, and the 64 px body frame centred with its feet on the ground line
    const unit = this.viewScale * (this.look?.scale ?? SCALE) / SCALE;
    const groundY = (this.stageH - this.ground) * this.viewScale;
    const frameX = this.canvas.width / 2 - (FRAME * unit) / 2, frameY = groundY - FRAME * unit;
    const off = ((prep.size - FRAME) / 2) * unit;
    const cx = frameX + (FRAME * unit) / 2, cy = frameY + (FRAME * unit) / 2;
    if (this.shadow) {
      ctx.fillStyle = 'rgba(20, 12, 6, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, groundY - 3 * unit, 13 * unit, 3 * unit, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawGlow(ctx, this.look?.fx, cx, cy, unit, t);
    ctx.drawImage(this.buf, 0, 0, prep.size, prep.size, frameX - off, frameY - off, prep.size * unit, prep.size * unit);
    drawShimmer(ctx, shown, step, row, frameX - off, frameY - off, unit, t);
  }
}
