#!/usr/bin/env node
// Dev-time sprite tool, taken from Tavernborn and extended for Realmwalker II. The game never recolours
// anything; this script does it once.
//
//   node tools/sprites.mjs check   check every layer against the LPC definitions, write tools/looks-report.md
//   node tools/sprites.mjs fetch   pull only the needed layer PNGs into the local LPC clone
//   node tools/sprites.mjs bake    recolour, shorten, and copy layers into assets/lpc, write data/sprite-layers.js,
//                                  data/credits.js, CREDITS.md and tools/art-size.md
//
// Options: --lpc <path>  local clone of the LPC generator repository (default: .lpc-source)
// See tools/README.md for how to make that clone.
//
// New in Realmwalker II:
//  - four more animations: spellcast, sit, combat stance (combat_idle), and run
//  - the Halfling's shortened body: SHORT_BODIES in data/races.js, rows in SHORT below
//  - stand-ins for animations a piece has no art for, from its walk sheet (`standIn` on a layer ref)
//  - layers listed by data/items.js, data/classes.js, data/companions.js and data/foes.js, each saying which bodies and
//    animations it is needed for, so nothing is baked that is never drawn

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { decodePng, encodePng } from './png.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const cmd = args[0];
const lpcArg = args.indexOf('--lpc');
const LPC = path.resolve(lpcArg >= 0 ? args[lpcArg + 1] : path.join(ROOT, '.lpc-source'));
const OUT = path.join(ROOT, 'assets', 'lpc');

const load = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
const { RACES, BODY_TYPES, SHORT_BODIES, HAIR_STYLES, HAIR_COLORS, BEARDS } = await load('data/races.js');
const { gearRefs, BODY_FALLBACK } = await load('data/items.js');
const { classRefs } = await load('data/classes.js');
const { setRefs } = await load('data/sets.js');
const { FOES, foeRefs } = await load('data/foes.js');
const { companionRefs } = await load('data/companions.js');
const { treasureRefs } = await load('data/treasures.js');
const { layerKey } = await load('js/layer-key.js');

// Animations the game draws, by LPC file name. Every layer is baked in each one it has art for.
const ANIMS = ['walk', 'slash', 'thrust', 'shoot', 'hurt', 'spellcast', 'sit', 'combat_idle', 'run'];
// Oversize weapon animations and the standard ones they map onto. Frame lists are body-frame indices; an
// oversize sheet has one column per list entry.
const CUSTOM = {
  slash_128: { anim: 'slash', size: 128, frames: [0, 1, 2, 3, 4, 5] },
  slash_oversize: { anim: 'slash', size: 192, frames: [0, 1, 2, 3, 4, 5] },
  slash_reverse_oversize: { anim: 'slash', size: 192, frames: [5, 4, 3, 2, 1, 0] },
  thrust_128: { anim: 'thrust', size: 128, frames: [0, 1, 2, 3, 4, 5, 6, 7] },
  thrust_oversize: { anim: 'thrust', size: 192, frames: [0, 1, 2, 3, 4, 5, 6, 7] },
  walk_128: { anim: 'walk', size: 128, frames: [0, 1, 2, 3, 4, 5, 6, 7, 8], skip: 1 },
};
// Columns in each standard sheet.
const ANIM_COLUMNS = { walk: 9, slash: 6, thrust: 8, shoot: 13, hurt: 6, spellcast: 7, sit: 3, combat_idle: 2, run: 8 };

// The Halfling's shortened body: these rows of every 64 px frame (counted from the top) are removed from
// every layer a Halfling can wear, and everything above them drops down to close the gap, so the feet stay
// on the ground. Three rows go from the chest and four from the shins. Sitting, the legs lie flat, so only
// the chest rows go.
const SHORT = {
  rows: {
    default: [39, 40, 41, 54, 55, 56, 57],
    sit: [38, 39, 40, 41],
  },
};

// Stray pixels in LPC's own art, erased at bake time: source folder -> animation -> [x, y] in the sheet.
// The gloves' sitting sheet has a lone dot above the right shoulder (facing down, second pose).
const SPECKS = {
  'arms/hands/gloves/': { sit: [[117, 139]] },
};
const specksOf = (src, anim) => Object.entries(SPECKS).find(([dir]) => src.startsWith(dir))?.[1][anim] ?? null;

// ---------- load upstream data ----------

function walkDir(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkDir(p, out);
    else out.push(p);
  }
  return out;
}

function loadDefs() {
  const defs = {};
  for (const f of walkDir(path.join(LPC, 'sheet_definitions'))) {
    const stem = path.basename(f, '.json');
    if (!f.endsWith('.json') || stem.startsWith('meta_')) continue;
    defs[stem] = { ...JSON.parse(fs.readFileSync(f, 'utf8')), _file: path.relative(LPC, f).replaceAll('\\', '/') };
  }
  return defs;
}

function loadPalettes() {
  const mats = {};
  const dir = path.join(LPC, 'palette_definitions');
  for (const m of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!m.isDirectory()) continue;
    const meta = JSON.parse(fs.readFileSync(path.join(dir, m.name, `meta_${m.name}.json`), 'utf8'));
    const versions = {};
    for (const f of fs.readdirSync(path.join(dir, m.name))) {
      const hit = f.match(new RegExp(`^${m.name}_(\\w+)\\.json$`));
      if (hit) versions[hit[1]] = JSON.parse(fs.readFileSync(path.join(dir, m.name, f), 'utf8'));
    }
    mats[m.name] = { ...meta, versions };
  }
  return mats;
}

const git = (...a) => execFileSync('git', ['-C', LPC, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });

function loadTree() {
  return new Set(git('ls-tree', '-r', '--name-only', 'HEAD', 'spritesheets').split('\n').map((l) => l.replace(/^spritesheets\//, '')));
}

// ---------- every layer ref the game can ask for ----------

// Each ref is baked for the bodies and animations it is needed in. `short` marks what a Halfling can wear:
// those layers also get the shortened copies.
function allRefs() {
  const refs = new Map();
  const add = (ref, where, { bodies = BODY_TYPES, anims = ANIMS, short = false } = {}) => {
    const key = layerKey(ref);
    if (!refs.has(key)) refs.set(key, { ref, where: [], bodies: new Set(), anims: new Set(), short: false });
    const r = refs.get(key);
    r.where.push(where);
    bodies.forEach((b) => r.bodies.add(b));
    anims.forEach((a) => r.anims.add(a));
    r.short ||= short;
  };
  const fill = (ref, skin, hair) => ({ ...ref, color: ref.color === '$skin' ? skin : ref.color === '$hair' ? hair : ref.color });
  const sheetOf = (body) => SHORT_BODIES[body] ?? body;
  for (const [raceId, race] of Object.entries(RACES)) {
    const bodies = [...new Set(race.builds.map((b) => sheetOf(b.body)))];
    const short = !!race.short;
    for (const skin of race.skins) {
      add({ def: 'body', color: skin }, `race ${raceId}`, { bodies, short });
      for (const b of race.builds) add({ def: b.head, color: skin }, `race ${raceId} head`, { bodies: [sheetOf(b.body)], short });
      for (const e of [...race.extras, ...(race.tail ?? [])]) add(fill(e, skin), `race ${raceId} extra`, { bodies, short });
    }
    const bearded = race.builds.filter((b) => b.beard).map((b) => sheetOf(b.body));
    if (bearded.length) for (const beard of BEARDS) for (const l of beard.layers) for (const hair of HAIR_COLORS) add(fill(l, null, hair), `race ${raceId} beard`, { bodies: bearded, short });
  }
  for (const s of HAIR_STYLES) for (const c of HAIR_COLORS) add({ def: s.def, color: c }, 'hair', { short: true });
  for (const [ref, where] of [...gearRefs(), ...classRefs(), ...setRefs()]) add(ref, where, { short: true });
  for (const [ref, where, anims] of treasureRefs()) add(ref, where, { anims: anims ?? ANIMS, short: true });
  // a companion's layers only for the sheet they are drawn on (and its shortened copy for a short companion)
  for (const [ref, where, { sheet, short }] of companionRefs()) add(ref, where, { bodies: [sheet], short });
  for (const [id, foe] of Object.entries(FOES)) for (const ref of [...foe.layers, ...(foe.champion ?? [])]) add(ref, `foe ${id}`, { bodies: [foe.body], anims: foe.anims });
  if (foeRefs().length !== Object.values(FOES).reduce((n, f) => n + f.layers.length + (f.champion?.length ?? 0), 0)) throw new Error('foe list mismatch');
  return refs;
}

// ---------- resolve one ref against the sheet definitions ----------

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

function slotPalettes(mats, slot, color, issues, forced) {
  // source colours: an explicit list, or the material's base palette
  let from = slot.source;
  if (!from) {
    const meta = mats[slot.material];
    const [ver, name] = slot.base ? (slot.base.includes('.') ? slot.base.split('.') : [meta.default, slot.base]) : [meta.default, meta.base];
    from = meta.versions[ver]?.[name];
    if (!from) issues.push(`base palette ${slot.material}.${ver}.${name} not found`);
  }
  // target colours: first palette in the item's recolors list that has this name
  let to = null;
  for (const p of slot.palettes) {
    const [mat, ver] = p.includes('.') ? p.split('.') : [slot.material, p];
    to = mats[mat]?.versions[ver]?.[color];
    if (to) break;
  }
  if (!to) {
    const offered = slot.palettes.map((p) => {
      const [mat, ver] = p.includes('.') ? p.split('.') : [slot.material, p];
      return `${p}: ${Object.keys(mats[mat]?.versions[ver] ?? {}).join(' ')}`;
    });
    issues.push(`CHECK 2: colour "${color}" is not ${forced ? 'in' : 'offered by'} its recolors list (${offered.join(' | ')})`);
  }
  return from && to ? { from: from.map(hex), to: to.map(hex) } : null;
}

// `standIn` on a ref: { anim: 'stand' | 'walk' }, or a list of animations (all 'stand'), as in Tavernborn.
const standIns = (ref) => (Array.isArray(ref.standIn) ? Object.fromEntries(ref.standIn.map((a) => [a, 'stand'])) : ref.standIn ?? {});

function resolve(entry, defs, mats, tree) {
  const { ref } = entry;
  const issues = [], notes = [];
  const animsHere = ANIMS.filter((a) => entry.anims.has(a));
  const bodiesHere = BODY_TYPES.filter((b) => entry.bodies.has(b));
  const def = defs[ref.def];
  if (!def) return { ref, key: layerKey(ref), issues: [`no sheet definition named ${ref.def}`], notes, sublayers: [], maps: [], credits: [] };

  const plain = !def.recolors && !def.variants; // one look, no colour to pick (the skeleton)
  const variantMode = !def.recolors && !plain;
  let variant = null, maps = [];
  if (plain) {
    if (ref.color) issues.push(`CHECK 2: this item has no colours, but "${ref.color}" was asked for`);
  } else if (variantMode && ref.force) {
    variant = (ref.variant ?? def.variants[0]).replaceAll(' ', '_');
    const m = slotPalettes(mats, { material: ref.force, palettes: [mats[ref.force].default] }, ref.color, issues, true);
    // `ramp`: the art is not drawn in the material's palette at all, so every pixel but the outline is
    // given the target colour of the same brightness instead
    if (m) maps.push(ref.ramp ? { ramp: m.to } : m);
    notes.push(`forced ${ref.force} recolour to "${ref.color}"${ref.ramp ? ' by brightness' : ''}: upstream ships this item in one fixed colour`);
  } else if (variantMode) {
    if (!(def.variants ?? []).includes(ref.color)) {
      issues.push(`CHECK 2: "${ref.color}" is not one of this item's variants (${(def.variants ?? []).join(', ')})`);
    }
    variant = String(ref.color).replaceAll(' ', '_');
  } else {
    const slots = def.recolors.material ? [def.recolors] : Object.keys(def.recolors).sort().map((k) => def.recolors[k]);
    [ref.color, ref.color2].forEach((c, i) => {
      if (!c) return;
      if (!slots[i]) return issues.push(`item has no recolour slot ${i + 1}`);
      const slot = i === 0 && ref.base ? { ...slots[i], base: ref.base } : slots[i];
      if (slot !== slots[i]) notes.push(`base colour overridden to "${ref.base}": the art does not match the definition's stated base`);
      const m = slotPalettes(mats, slot, c, issues, false);
      if (m) maps.push(m);
    });
  }
  const suffix = (maps.length ? '.' + [ref.color, ref.color2].filter(Boolean).join('+').replaceAll(' ', '_') : '') + (ref.mirror ? '.mirror' : '');

  const wanted = standIns(ref);
  const sublayers = [];
  const missingBody = new Set(), fallbackBody = new Set();
  const animSeen = new Set(), stoodIn = new Map();
  const customFor = {};
  for (const k of Object.keys(def).filter((k) => /^layer_\d+$/.test(k)).sort((a, b) => a.slice(6) - b.slice(6))) {
    const layer = def[k];
    const custom = layer.custom_animation;
    if (custom && !CUSTOM[custom]) continue; // an animation the game does not use
    if (custom && !animsHere.includes(CUSTOM[custom].anim)) continue;
    // some weapons ship two swings for one animation (slash and reverse slash): keep the first
    if (custom) {
      const base = CUSTOM[custom].anim;
      customFor[base] ??= custom;
      if (customFor[base] !== custom) continue;
    }
    const sub = { z: layer.zPos, custom, files: {} };
    for (const bt of bodiesHere) {
      let p = layer[bt];
      const other = (ref.bodies ?? BODY_FALLBACK)[bt];
      if (!p && other && layer[other]) {
        p = layer[other];
        fallbackBody.add(`${bt} draws the ${other} sheet`);
      }
      if (!p) { missingBody.add(bt); continue; }
      if (!p.endsWith('/')) p += '/';
      sub.files[bt] = {};
      for (const anim of animsHere) {
        if (custom && CUSTOM[custom].anim !== anim) continue;
        const src = custom
          ? (variant ? `${p}${variant}.png` : `${p.slice(0, -1)}.png`)
          : (variant ? `${p}${anim}/${variant}.png` : `${p}${anim}.png`);
        if (!tree.has(src)) continue;
        sub.files[bt][anim] = { src, out: suffix ? src.replace(/\.png$/, `${suffix}.png`) : src, anim, cell: custom ? CUSTOM[custom].size : 64 };
        animSeen.add(anim);
      }
      // `standIn`: an animation the art lacks is made from the walk sheet, so the piece stays on
      for (const [anim, how] of Object.entries(wanted)) {
        const walk = sub.files[bt].walk;
        if (custom || sub.files[bt][anim] || !walk || !animsHere.includes(anim)) continue;
        sub.files[bt][anim] = { ...walk, out: walk.out.replace(`${p}walk`, `${p}${anim}`).replace(/\.png$/, '.standin.png'), anim, standIn: { anim, how } };
        stoodIn.set(anim, how);
      }
    }
    // the Halfling's shortened copies, made from the sheet of the body they are short for
    if (entry.short) {
      for (const [sbt, from] of Object.entries(SHORT_BODIES)) {
        if (!sub.files[from]) continue;
        sub.files[sbt] = Object.fromEntries(Object.entries(sub.files[from]).map(([anim, f]) => [anim, { ...f, out: f.out.replace(/\.png$/, '.short.png'), short: true }]));
      }
    }
    if (Object.values(sub.files).some((f) => Object.keys(f).length)) sublayers.push(sub);
  }
  for (const bt of missingBody) issues.push(`CHECK 1: no ${bt} files`);
  for (const f of fallbackBody) notes.push(`CHECK 1 swap: ${f}`);
  const noArt = animsHere.filter((a) => !animSeen.has(a));
  if (noArt.length === animsHere.length) issues.push('no image files found for any animation');
  else if (noArt.length) {
    const still = noArt.filter((a) => stoodIn.has(a)), gone = noArt.filter((a) => !stoodIn.has(a));
    for (const a of still) notes.push(`no ${a} art: drawn from its walk sheet (${stoodIn.get(a) === 'walk' ? 'the walk cycle' : 'the standing frame'})`);
    if (gone.length) notes.push(`no ${gone.join('/')} art: the item is not drawn during ${gone.join('/')}`);
  }

  const used = sublayers.flatMap((s) => Object.values(s.files).flatMap((f) => Object.values(f).map((x) => x.src)));
  let credits = (def.credits ?? []).filter((c) => used.some((u) => u.startsWith(c.file.replace(/\/?$/, '/')) || u.startsWith(c.file)));
  if (!credits.length) credits = def.credits ?? [];
  return { ref, key: layerKey(ref), def, issues, notes, sublayers, maps, credits, missing: noArt.filter((a) => !stoodIn.has(a)), stoodIn: Object.fromEntries(stoodIn) };
}

function resolveAll() {
  const defs = loadDefs(), mats = loadPalettes(), tree = loadTree();
  const out = [];
  for (const entry of allRefs().values()) out.push({ ...resolve(entry, defs, mats, tree), where: entry.where });
  return out;
}

// ---------- commands ----------

function report(resolved) {
  const lines = ['# Sprite looks check report', '', `Generated by \`node tools/sprites.mjs check\`. ${resolved.length} layers checked.`, ''];
  const problems = resolved.filter((r) => r.issues.length), noted = resolved.filter((r) => !r.issues.length && r.notes.length);
  lines.push(`## Failing checks (${problems.length})`, '');
  for (const r of problems) {
    lines.push(`- **${r.key}** (${[...new Set(r.where)].slice(0, 6).join('; ')})`);
    for (const i of r.issues) lines.push(`  - ${i}`);
    for (const n of r.notes) lines.push(`  - note: ${n}`);
  }
  lines.push('', `## Passing with notes (${noted.length})`, '');
  for (const r of noted) {
    lines.push(`- **${r.key}** (${[...new Set(r.where)].slice(0, 6).join('; ')})`);
    for (const n of r.notes) lines.push(`  - ${n}`);
  }
  lines.push('');
  fs.writeFileSync(path.join(ROOT, 'tools', 'looks-report.md'), lines.join('\n'));
  console.log(problems.map((r) => `${r.key}: ${r.issues.join('; ')}`).join('\n'));
  console.log(`${problems.length} failing, ${noted.length} with notes, ${resolved.length - problems.length - noted.length} clean (details in tools/looks-report.md)`);
  return problems.length;
}

function sources(resolved) {
  const map = new Map(); // out -> what to do
  for (const r of resolved) {
    for (const s of r.sublayers) for (const f of Object.values(s.files)) for (const x of Object.values(f)) map.set(x.out, { ...x, maps: r.maps, mirror: !!r.ref.mirror });
  }
  return map;
}

function fetch(resolved) {
  const files = [...new Set([...sources(resolved).values()].map((v) => v.src))];
  const patterns = ['/sheet_definitions/', '/palette_definitions/', '/CREDITS.csv', '/LICENSE', ...files.map((f) => '/spritesheets/' + f)];
  execFileSync('git', ['-C', LPC, 'sparse-checkout', 'set', '--no-cone', '--stdin'], { input: patterns.join('\n') + '\n', stdio: ['pipe', 'inherit', 'inherit'] });
  console.log(`sparse checkout now holds ${files.length} layer images`);
}

function recolor(img, maps) {
  const d = img.data;
  let hits = 0;
  const ramp = maps.find((m) => m.ramp)?.ramp;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    if (ramp) {
      const lum = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
      if (lum < 24) continue; // the outline stays
      const to = ramp[Math.max(1, Math.min(ramp.length - 1, 1 + Math.round(((lum - 50) / 160) * (ramp.length - 2))))];
      d[i] = to[0]; d[i + 1] = to[1]; d[i + 2] = to[2];
      hits++;
      continue;
    }
    search: for (const m of maps) {
      for (let c = 0; c < m.from.length; c++) {
        const f = m.from[c];
        if (Math.abs(d[i] - f[0]) <= 1 && Math.abs(d[i + 1] - f[1]) <= 1 && Math.abs(d[i + 2] - f[2]) <= 1) {
          d[i] = m.to[c][0]; d[i + 1] = m.to[c][1]; d[i + 2] = m.to[c][2];
          hits++;
          break search;
        }
      }
    }
  }
  return hits;
}

// A stand-in sheet made from a walk sheet. 'stand' repeats the standing frame (column 0) of each row;
// 'walk' plays the walk cycle (columns 1 to 8) across the animation's columns.
function standInSheet(img, anim, how) {
  const { width, height, data } = img, F = 64, cols = ANIM_COLUMNS[anim], w = cols * F;
  const out = Buffer.alloc(w * height * 4);
  for (let c = 0; c < cols; c++) {
    const from = how === 'walk' ? 1 + (c % 8) : 0;
    if ((from + 1) * F > width) continue;
    for (let y = 0; y < height; y++) data.copy(out, (y * w + c * F) * 4, (y * width + from * F) * 4, (y * width + (from + 1) * F) * 4);
  }
  img.width = w;
  img.data = out;
}

// The Halfling's shortened sheet: in every cell, the listed rows (in 64 px frame terms; an oversize cell has the
// frame in its middle) are removed and everything above them moves down to close the gap.
function shortenSheet(img, cell, anim) {
  const cut = new Set(SHORT.rows[anim] ?? SHORT.rows.default);
  const off = (cell - 64) / 2;
  const { width, height, data } = img;
  const out = Buffer.alloc(data.length);
  const rowBytes = width * 4;
  for (let top = 0; top + cell <= height; top += cell) {
    let to = top + cell - 1;
    for (let y = cell - 1; y >= 0; y--) {
      if (cut.has(y - off)) continue;
      data.copy(out, to * rowBytes, (top + y) * rowBytes, (top + y + 1) * rowBytes);
      to--;
    }
  }
  img.data = out;
}

// Move a walk sheet's item into the other hand (Tavernborn's cane). Kept for later weapons drawn in the shield hand.
function mirrorWalk(img) {
  const { width, height, data } = img, F = 64;
  const out = Buffer.alloc(data.length);
  for (let row = 0; row < height / F; row++) {
    const srcRow = row === 1 ? 3 : row === 3 ? 1 : row;
    for (let col = 0; col < width / F; col++) {
      const srcCol = (row === 0 || row === 2) && col > 0 ? ((col + 3) % 8) + 1 : col;
      for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
        const s = ((srcRow * F + y) * width + srcCol * F + (F - 1 - x)) * 4;
        const d = ((row * F + y) * width + col * F + x) * 4;
        out[d] = data[s]; out[d + 1] = data[s + 1]; out[d + 2] = data[s + 2]; out[d + 3] = data[s + 3];
      }
    }
  }
  img.data = out;
}

function bake(resolved) {
  const bad = resolved.filter((r) => r.issues.length);
  if (bad.length) {
    console.error(`Refusing to bake: ${bad.length} layers fail the checks. Run "check" and fix the data files.`);
    process.exit(1);
  }
  const want = sources(resolved);
  const hitsByOut = new Map();
  const sizes = [];
  let written = 0;
  for (const [out, job] of want) {
    const from = path.join(LPC, 'spritesheets', job.src);
    if (!fs.existsSync(from)) { console.error(`missing ${job.src}: run "fetch" first`); process.exit(1); }
    let buf = fs.readFileSync(from);
    const specks = specksOf(job.src, job.anim);
    if (job.maps.length || job.mirror || job.standIn || job.short || specks) {
      const img = decodePng(buf);
      for (const [x, y] of specks ?? []) img.data.fill(0, (y * img.width + x) * 4, (y * img.width + x) * 4 + 4);
      if (job.maps.length) hitsByOut.set(out, recolor(img, job.maps));
      if (job.mirror) mirrorWalk(img);
      if (job.standIn) standInSheet(img, job.standIn.anim, job.standIn.how);
      if (job.short) shortenSheet(img, job.cell, job.anim);
      buf = encodePng(img);
    }
    const to = path.join(OUT, out);
    // an image already there and the same is left alone: the folder syncs every file written (OneDrive), and most never change
    if (!fs.existsSync(to) || !fs.readFileSync(to).equals(buf)) {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, buf);
      written++;
    }
    sizes.push({ out, anim: job.anim, short: !!job.short, standIn: !!job.standIn, bytes: buf.length });
  }
  // images no layer asks for any more
  const stale = fs.existsSync(OUT) ? walkDir(OUT).filter((f) => !want.has(path.relative(OUT, f).replaceAll('\\', '/'))) : [];
  for (const f of stale) fs.rmSync(f);
  console.log(`${written} images written, ${stale.length} no longer used removed`);
  // a recolour that changed nothing means the base-colour assumption is wrong for that item
  for (const r of resolved) {
    if (!r.maps.length) continue;
    const outs = r.sublayers.flatMap((s) => Object.values(s.files).flatMap((f) => Object.values(f).map((x) => x.out)));
    if (outs.every((o) => !hitsByOut.get(o))) console.warn(`WARNING ${r.key}: recolour matched no pixels`);
  }

  // manifest for sprite.js
  const allBodies = [...BODY_TYPES, ...Object.keys(SHORT_BODIES)];
  const layers = {};
  const usedCustom = {};
  for (const r of resolved) {
    layers[r.key] = r.sublayers.map((s) => {
      const sets = [], by = {};
      for (const bt of allBodies) {
        if (!s.files[bt]) continue;
        const set = Object.fromEntries(Object.entries(s.files[bt]).map(([a, x]) => [a, x.out]));
        const json = JSON.stringify(set);
        let idx = sets.findIndex((x) => JSON.stringify(x) === json);
        if (idx < 0) idx = sets.push(set) - 1;
        by[bt] = idx;
      }
      if (s.custom) usedCustom[s.custom] = CUSTOM[s.custom];
      return { z: s.z, ...(s.custom ? { c: s.custom } : {}), b: by, f: sets };
    });
  }
  const mats = loadPalettes();
  const mid = (mat, names) => Object.fromEntries(names.map((n) => [n, mats[mat].versions[mats[mat].default][n]?.[3]]));
  const swatches = { skin: mid('body', [...new Set(Object.values(RACES).flatMap((r) => r.skins))]), hair: mid('hair', HAIR_COLORS) };
  const head = '// GENERATED by tools/sprites.mjs bake. Do not edit by hand.\n';
  fs.writeFileSync(path.join(ROOT, 'data', 'sprite-layers.js'),
    `${head}// Draw order (z), oversize animation (c), body type -> file set index (b), file sets by animation (f).\n` +
    `export const CUSTOM_ANIMS = ${JSON.stringify(usedCustom)};\n\n// A mid-tone of each skin and hair palette, for colour buttons.\nexport const SWATCHES = ${JSON.stringify(swatches)};\n\n` +
    `// Animations each layer has no art for (and no stand-in), so it is not drawn in them.\nexport const MISSING = ${JSON.stringify(Object.fromEntries(resolved.filter((r) => r.missing?.length).map((r) => [r.key, r.missing])))};\n\n` +
    `// Animations each layer draws from its own walk sheet: 'stand' (the standing frame) or 'walk' (the walk cycle).
export const STAND_INS = ${JSON.stringify(Object.fromEntries(resolved.filter((r) => Object.keys(r.stoodIn ?? {}).length).map((r) => [r.key, r.stoodIn])))};

` +
    `// The LPC name of each sheet definition, for labels in the sprite lab.
export const NAMES = ${JSON.stringify(Object.fromEntries(resolved.map((r) => [r.ref.def, r.def.name])))};

` +
    `export const LAYERS = ${JSON.stringify(layers, null, 0).replaceAll('],"', '],\n"')};\n`);

  // credits
  const commit = git('rev-parse', 'HEAD').trim();
  const byDef = new Map();
  for (const r of resolved) if (!byDef.has(r.ref.def)) byDef.set(r.ref.def, r);
  const items = [...byDef.values()].sort((a, b) => a.def._file.localeCompare(b.def._file)).map((r) => ({
    name: r.def.name, def: r.def._file,
    credits: r.credits.map((c) => ({ file: c.file, notes: c.notes ?? '', authors: c.authors ?? [], licenses: c.licenses ?? [], urls: c.urls ?? [] })),
  }));
  fs.writeFileSync(path.join(ROOT, 'data', 'credits.js'), `${head}export const LPC_COMMIT = '${commit}';\nexport const CREDITS = ${JSON.stringify(items, null, 1)};\n`);
  const authors = [...new Set(items.flatMap((i) => i.credits.flatMap((c) => c.authors)))].sort((a, b) => a.localeCompare(b));
  const licenses = [...new Set(items.flatMap((i) => i.credits.flatMap((c) => c.licenses)))].sort();
  const md = [
    '# Credits', '',
    'Realmwalker II\'s character sprites are built from Liberated Pixel Cup (LPC) art, taken from the',
    '[Universal LPC Spritesheet Character Generator](https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator)',
    `at commit \`${commit}\`.`, '',
    'This file is generated by `node tools/sprites.mjs bake` from the `credits` entries in the sheet',
    'definitions of exactly the layers copied into `assets/lpc/`. Do not edit it by hand.', '',
    'Many layers were recoloured with the generator\'s own palettes before being saved here, and the Halfling\'s',
    'layers were shortened by removing rows. Some animations a piece lacks were filled from its own walk sheet.',
    `Those images are derivative works and are offered under the same licenses as their sources (${licenses.join(', ')}).`,
    'The generator repository README explains how to comply when a piece lists several licenses.', '',
    '## Artists', '', authors.join(', ') + '.', '',
    '## Layers', '',
  ];
  for (const it of items) {
    md.push(`### ${it.name}`, '', `Definition: \`${it.def}\``, '');
    for (const c of it.credits) {
      md.push(`- \`${c.file}\``);
      if (c.notes) md.push(`  - Notes: ${c.notes}`);
      md.push(`  - Authors: ${c.authors.join(', ')}`, `  - Licenses: ${c.licenses.join(', ')}`);
      for (const u of c.urls) md.push(`  - ${u}`);
    }
    md.push('');
  }
  fs.writeFileSync(path.join(ROOT, 'CREDITS.md'), md.join('\n'));

  // what the art weighs
  const total = sizes.reduce((n, s) => n + s.bytes, 0);
  const mb = (b) => (b / 1048576).toFixed(2) + ' MB';
  const group = (keyOf) => {
    const g = new Map();
    for (const s of sizes) { const k = keyOf(s); const v = g.get(k) ?? { n: 0, bytes: 0 }; v.n++; v.bytes += s.bytes; g.set(k, v); }
    return [...g.entries()].sort((a, b) => b[1].bytes - a[1].bytes).map(([k, v]) => `| ${k} | ${v.n} | ${mb(v.bytes)} |`);
  };
  const size = [
    '# Art size', '', 'Generated by `node tools/sprites.mjs bake`.', '',
    `${sizes.length} images, ${mb(total)}.`, '',
    '## By kind of layer', '', '| Folder | Images | Size |', '| --- | --- | --- |', ...group((s) => s.out.split('/')[0]), '',
    '## By animation', '', '| Animation | Images | Size |', '| --- | --- | --- |', ...group((s) => s.anim), '',
    '## The Halfling\'s shortened copies', '', '| Kind | Images | Size |', '| --- | --- | --- |', ...group((s) => (s.short ? 'shortened copies' : 'everything else')), '',
    '## Stand-ins made from walk sheets', '', '| Kind | Images | Size |', '| --- | --- | --- |', ...group((s) => (s.standIn ? 'stand-ins' : 'LPC art')), '',
  ];
  fs.writeFileSync(path.join(ROOT, 'tools', 'art-size.md'), size.join('\n'));
  console.log(`baked ${want.size} images (${mb(total)}), ${Object.keys(layers).length} layers, credits for ${items.length} items by ${authors.length} artists`);
}

if (!['check', 'fetch', 'bake'].includes(cmd)) {
  console.log('usage: node tools/sprites.mjs <check|fetch|bake> [--lpc <path to LPC generator clone>]');
  process.exit(1);
}
if (!fs.existsSync(path.join(LPC, 'sheet_definitions'))) {
  console.error(`No LPC generator clone at ${LPC}. See tools/README.md.`);
  process.exit(1);
}
const resolved = resolveAll();
if (cmd === 'check') process.exit(report(resolved) ? 2 : 0);
if (cmd === 'fetch') fetch(resolved);
if (cmd === 'bake') bake(resolved);
