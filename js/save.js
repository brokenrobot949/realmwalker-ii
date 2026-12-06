// The save: every saved field listed in one place, a version number with a chain of upgrades, storing and loading,
// and the save string for export and import (design doc, How it is built: Saves).
//
// FIELDS below is the whole save. Loading keeps only the fields listed there, fills any that are missing with their
// starting value, and puts back anything that cannot be read. A field the game writes but FIELDS does not list
// would be lost on the next load, as fields were in Realmwalker, so `tools/check.mjs` runs heroes for weeks and
// fails if the save holds anything FIELDS does not list (`unlisted`).
//
// To change the save's shape: add or change the field here, raise SAVE_VERSION, and add an upgrade to UPGRADES
// that turns a save of the version before into the new shape. Upgrades run in order, oldest first.

import { RACES, HAIR_STYLES, HAIR_COLORS, BEARDS } from '../data/races.js';
import { CLASSES } from '../data/classes.js';
import { SLOTS, RARITIES } from '../data/items.js';
import { ZONE_BY_ID, START_ZONE } from '../data/zones.js';
import { BEAT, SESSION } from './rules.js';
import { newSeed } from './rng.js';

export const SAVE_VERSION = 1;
const SAVE_KEY = 'realmwalker2.save';
const EXPORT_PREFIX = 'RW2.';

// ----- the field kinds -----
// Each kind has `make()` (the starting value) and `read(value)` (the value cleaned, or the starting value if it
// cannot be read). `fields` lists an object's own fields, for `unlisted`.
const whole = (min, max, start = min) => ({ make: () => start, read: (v) => (Number.isInteger(v) ? Math.min(max, Math.max(min, v)) : start) });
const time = () => ({ make: () => Date.now(), read: (v) => (Number.isFinite(v) && v > 0 ? v : Date.now()) });
const text = (start = '', max = 400) => ({ make: () => start, read: (v) => (typeof v === 'string' ? v.slice(0, max) : start) });
const oneOf = (list, start = list[0]) => ({ make: () => start, read: (v) => (list.includes(v) ? v : start) });
const flag = () => ({ make: () => false, read: (v) => v === true });
const maybe = (kind) => ({ make: () => null, read: (v) => (v == null ? null : kind.read(v)), inner: kind });
const listOf = (kind, max = Infinity) => ({ make: () => [], read: (v) => (Array.isArray(v) ? v.map((x) => kind.read(x)).filter((x) => x != null).slice(-max) : []), each: kind });
const record = (fields, check = () => true) => ({
  fields,
  make: () => Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.make()])),
  read(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return this.make();
    const out = Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, f.read(v[k])]));
    return check(out) ? out : this.make();
  },
});
// a list of records that drops the unreadable ones rather than putting in blanks
const rows = (fields, check, max) => {
  const r = record(fields, check);
  return listOf({ ...r, read: (v) => { const out = r.read(v); return check(out) && v && typeof v === 'object' ? out : null; } }, max);
};

const SLOT_IDS = SLOTS.map((s) => s.id);
const KINDS = ['sword', 'bow', 'staff', 'dagger', 'cloth', 'leather', 'mail', 'plate'];

// A piece of gear.
const ITEM = {
  id: whole(1, Number.MAX_SAFE_INTEGER),
  slot: oneOf(SLOT_IDS),
  rarity: whole(0, RARITIES.length - 1),
  power: whole(1, 100000, 1),
  name: text('Unlabelled Piece', 60),
  kind: maybe(oneOf(KINDS)), // weapon family or armour style; none for a relic or cloak
  zone: maybe(oneOf(Object.keys(ZONE_BY_ID))), // where it was found (none for the starting kit)
  at: time(),
};
const item = record(ITEM, (i) => i.name.length > 0);
const goodItem = (slot) => ({ ...maybe(item), read: (v) => { const i = v == null ? null : item.read(v); return i && i.slot === slot ? i : null; } });

// ----- the whole save -----
export const FIELDS = record({
  version: whole(1, SAVE_VERSION, SAVE_VERSION),
  clock: time(), // the moment (ms) the simulation has been run up to
  rng: whole(0, 0xffffffff, 1), // the seeded generator's state
  hero: maybe(record({
    id: text('h0', 40),
    name: text('Nameless', 20),
    race: oneOf(Object.keys(RACES)),
    build: text('male', 20),
    skin: text('light', 20),
    hairStyle: oneOf(['none', ...HAIR_STYLES.map((h) => h.id)], 'none'),
    hairColor: oneOf(HAIR_COLORS, 'chestnut'),
    beard: maybe(oneOf(BEARDS.map((b) => b.id))),
    tail: flag(),
    cls: oneOf(Object.keys(CLASSES), 'squire'),
    born: time(),
    level: whole(1, 999),
    xp: whole(0, Number.MAX_SAFE_INTEGER, 0), // XP into the current level
    gold: whole(0, Number.MAX_SAFE_INTEGER, 0),
    gear: record(Object.fromEntries(SLOT_IDS.map((id) => [id, goodItem(id)]))), // each slot: a piece for it, or nothing
    bag: rows(ITEM, (i) => i.name.length > 0, 200),
    nextItem: whole(0, Number.MAX_SAFE_INTEGER, 0), // the last piece's id
    seen: listOf(oneOf(Object.keys(ZONE_BY_ID), null), 50), // zones the hero has quested in
    recent: listOf(text('', 40), 20), // story moments told lately, so they are not told again too soon
    stats: record({
      xp: whole(0, Number.MAX_SAFE_INTEGER, 0), // all-time totals
      gold: whole(0, Number.MAX_SAFE_INTEGER, 0),
      found: whole(0, Number.MAX_SAFE_INTEGER, 0),
      sold: whole(0, Number.MAX_SAFE_INTEGER, 0),
      sessions: whole(0, Number.MAX_SAFE_INTEGER, 0),
      questSeconds: whole(0, Number.MAX_SAFE_INTEGER, 0),
    }),
  })),
  activity: record({
    kind: oneOf(['camp', 'quest']), // camp: waiting; quest: a questing session under way
    zone: oneOf(Object.keys(ZONE_BY_ID), START_ZONE),
    secs: whole(0, SESSION), // seconds into the session
    beat: whole(0, BEAT), // seconds into the two-minute step
    task: whole(0, 50),
    xpAcc: whole(0, 3599 * 1000), // part-XP and part-gold carried over (in XP-seconds and gold-seconds)
    goldAcc: whole(0, 3599 * 1000),
    opened: maybe(oneOf(Object.keys(ZONE_BY_ID))), // a zone just opened, moved to at the end of the step
  }),
  chronicle: rows({
    at: time(),
    k: oneOf(['story', 'road', 'level', 'find', 'trade']), // what kind of line: its colour and icon
    text: text('', 600),
    hl: flag(), // a highlight, kept longest
    r: maybe(whole(0, RARITIES.length - 1)), // a find's rarity
  }, (l) => l.text.length > 0, 1000),
});

// ----- the chain of upgrades -----
// UPGRADES[n] turns a version-n save into version n + 1. There are none yet: version 1 is the first build.
export const UPGRADES = {};

export function newSave(now = Date.now(), seed = newSeed()) {
  const save = FIELDS.make();
  save.clock = now;
  save.rng = seed >>> 0;
  save.hero = null;
  return save;
}

// Bring any save up to the current version and shape, or throw if it is not a save at all.
export function migrate(raw) {
  if (!raw || typeof raw !== 'object' || !('version' in raw) || !('clock' in raw)) throw new Error('That is not a Realmwalker II save.');
  if (!Number.isInteger(raw.version) || raw.version < 1) throw new Error('That save has no version this game can read.');
  if (raw.version > SAVE_VERSION) throw new Error('That save is from a newer version of Realmwalker II.');
  const save = structuredClone(raw);
  for (let v = save.version; v < SAVE_VERSION; v++) { UPGRADES[v](save); save.version = v + 1; }
  const out = FIELDS.read(save);
  if (out.hero) tidyHero(out);
  else out.activity = FIELDS.fields.activity.make();
  out.chronicle = out.chronicle.map((l) => trimLine(l));
  return out;
}

// What the field kinds cannot check alone.
function tidyHero(save) {
  const h = save.hero;
  const race = RACES[h.race];
  if (!race.builds.some((b) => b.id === h.build)) h.build = race.builds[0].id;
  if (!race.skins.includes(h.skin)) h.skin = race.skins[0];
  if (!race.builds.find((b) => b.id === h.build).beard) h.beard = null;
  if (!race.tail) h.tail = false;
  // ids stay unique and below the counter
  const ids = new Set();
  const all = [...Object.values(h.gear).filter(Boolean), ...h.bag];
  for (const i of all) { if (ids.has(i.id)) i.id = ++h.nextItem; ids.add(i.id); }
  h.nextItem = Math.max(h.nextItem, ...ids, 0);
  // a questing session in a zone the hero has not reached is ended
  const a = save.activity;
  if (h.level < ZONE_BY_ID[a.zone].level) Object.assign(a, { kind: 'camp', zone: START_ZONE });
  if (a.kind === 'quest' && a.secs >= SESSION) a.kind = 'camp';
}

// Chronicle lines store `hl` and `r` only where they apply, to keep the save small.
function trimLine(l) {
  const out = { at: l.at, k: l.k, text: l.text };
  if (l.hl) out.hl = true;
  if (l.r != null) out.r = l.r;
  return out;
}

// Paths in `value` that FIELDS does not list (empty for a sound save). For the checks.
export function unlisted(value, kind = FIELDS, path = 'save') {
  const k = kind.inner ?? kind;
  if (value == null || typeof value !== 'object') return [];
  if (Array.isArray(value)) return k.each ? value.flatMap((x, i) => unlisted(x, k.each, `${path}[${i}]`)) : [];
  if (!k.fields) return [path];
  return Object.entries(value).flatMap(([key, v]) => (k.fields[key] ? unlisted(v, k.fields[key], `${path}.${key}`) : [`${path}.${key}`]));
}

// What is stored: only the listed fields (`r` and `hl` as they are).
export function toStored(save) {
  return { ...save, chronicle: save.chronicle.map(trimLine) };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? migrate(JSON.parse(raw)) : null;
  } catch (err) {
    console.warn('Could not read the save', err);
    return null;
  }
}

export function storeSave(save) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(toStored(save)));
    return true;
  } catch (err) {
    console.warn('Could not write the save', err);
    return false;
  }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing stored */ }
}

// The save string: the save as JSON, UTF-8, base64, with a short prefix so it is recognisable.
export function exportSave(save) {
  const bytes = new TextEncoder().encode(JSON.stringify(toStored(save)));
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return EXPORT_PREFIX + btoa(bin);
}

export function importSave(textIn) {
  const s = String(textIn).replace(/\s+/g, '');
  if (!s.startsWith(EXPORT_PREFIX)) throw new Error('That does not look like a Realmwalker II save string. It should start with "RW2."');
  let parsed;
  try {
    const bin = atob(s.slice(EXPORT_PREFIX.length));
    parsed = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
  } catch {
    throw new Error('That save string is damaged or incomplete.');
  }
  return migrate(parsed);
}
