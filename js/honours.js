// The Bestiary, achievements and titles (Phase 7, step 4), shared by the simulation, the actions, the screens and the checks.
// No page, no clock, no dice. Honours only (Rob's choice 20): nothing here is read by any rule of power, pay or chance.
//
// Everything is read from the events the game already returns. `honour(save, events, from)` looks at the events since `from`: it
// writes what they met into the Bestiary (`save.book`), and pushes an event of its own for each achievement now earned (kept for
// ever in `save.earned`) and for a new renown title. The simulation calls it at its fixed moments (the end of a two-minute step, a
// room, a fight, a duel, a rest), so a gap in one call earns the same things at the same second as a second at a time; a
// player's action goes through it in js/game.js `act`.
//
// Totals run across heroes: the legends' records in the Hall and the living hero's own (`COUNTS`), so nothing is counted twice and
// nothing more needs saving. `recall` fills the Bestiary for a save from before it, as far as the save remembers.

import { ZONES, REGIONS, ZONE_BY_ID } from '../data/zones.js';
import { RUN_BY_ID, BEYOND } from '../data/dungeons.js';
import { WORLD_RUNS } from '../data/bosses.js';
import { ENCOUNTERS } from '../data/encounters.js';
import { CLASSES, TREE } from '../data/classes.js';
import { RARITIES } from '../data/items.js';
import { MAX_LEVEL, BUILDINGS } from '../data/stronghold.js';
import { SETS, SET_SLOTS } from '../data/sets.js';
import { STORIES } from '../data/stories.js';
import { COMPANIONS } from '../data/companions.js';
import { TREASURES } from '../data/treasures.js';
import { ACHIEVEMENTS, PART_TEXT } from '../data/achievements.js';
import { BOOK_PAGES, BOOK_ZONES, BOOK_RUNS, BOOK_FOES, BOOK_BOSSES, BOOK_ENCOUNTERS, BOOK_SETS, BOOK_PIECES, foeId } from '../data/bestiary.js';
import { COMPANION_IDS, rankOf } from './guild.js';
import { setsCarried, setCount, sigilsDrawn, hasSigil } from './sets.js';
import { lookFrom } from './looks.js';
import { lineOf } from './rules.js';
import { campaignDone, storyOf } from './runs.js';
import { renownTitle } from './legacy.js';
import { settleVows, vowsKept } from './vows.js';
import { VOW_IDS, VOWS } from '../data/vows.js';

const MYTHIC = RARITIES.length - 1;

// ----- the Bestiary -----
const has = (list, x) => list.includes(x);
const carried = (hero) => [...Object.values(hero.gear).filter(Boolean), ...(hero.bag ?? [])];
function foundPiece(book, item) {
  if (item?.set && !item.sealed && book.sets[item.set] && !has(book.sets[item.set], item.slot)) book.sets[item.set] = SET_SLOTS.filter((s) => s === item.slot || has(book.sets[item.set], s));
}
// The set pieces a hero carries, opened: a sealed one is recorded once it is seen.
export function seePieces(save, hero = save.hero) {
  for (const item of carried(hero)) foundPiece(save.book, item);
}
function seeFoe(book, run, trait, name, beaten) {
  const f = book.foes[foeId(run, trait)];
  if (!f) return; // a chapter's or a World Boss's: not one of the Foes
  if (!f.by) f.by = name;
  if (beaten) f.n += 1;
}
function note(save, e) {
  const book = save.book, name = save.hero.name;
  switch (e.type) {
    case 'arrive': if (!book.zones[e.zone]) book.zones[e.zone] = name; break;
    case 'room': if (e.kind === 'fight') seeFoe(book, e.run, e.trait, name, true); break;
    case 'runEnd': {
      if (!e.cleared) { if (e.kind === 'fight') seeFoe(book, e.run, e.trait, name, false); break; }
      const r = book.runs[e.run];
      if (r) { if (!r.by) r.by = name; r.n += 1; }
      if (book.bosses[e.run] === '') book.bosses[e.run] = name;
      if (book.tales[e.run] === '') book.tales[e.run] = name; // a later story's climax (step 5): listed, never counted
      break;
    }
    case 'lore': case 'boon': case 'toll': case 'dare':
      if (!has(book.met, e.id)) book.met = BOOK_ENCOUNTERS.filter((id) => id === e.id || has(book.met, id));
      break;
    case 'drop': if (e.item?.set) { if (!e.sealed) foundPiece(book, e.item); seePieces(save); } break;
    case 'open': foundPiece(book, e.item); break;
  }
}

// How much of each page is filled: [n, all]. Rivals and the later stories' climaxes are listed, never counted.
export function bookCounts(book) {
  const some = (o) => Object.values(o).filter((v) => (typeof v === 'string' ? v : v.by)).length;
  return {
    places: [some(book.zones) + some(book.runs), BOOK_ZONES.length + BOOK_RUNS.length],
    foes: [some(book.foes), BOOK_FOES.length],
    bosses: [some(book.bosses), BOOK_BOSSES.length],
    encounters: [book.met.length, BOOK_ENCOUNTERS.length],
    sets: [Object.values(book.sets).reduce((n, s) => n + s.length, 0), BOOK_PIECES],
  };
}
// The whole, in whole per cent: 100 only when every page is filled.
export function bookPercent(book) {
  const all = Object.values(bookCounts(book));
  return Math.floor((100 * all.reduce((n, [x]) => n + x, 0)) / all.reduce((n, [, x]) => n + x, 0));
}
// Every rival met, oldest first: the legends' and the living hero's.
export function rivalsMet(save, nameOf, keyOf) {
  const past = save.hall.filter((l) => l.rival.name).map((l) => ({ name: l.rival.name, key: l.rival.name.split(',')[0], of: l.name, defeats: l.rival.defeats, fate: l.rival.fate }));
  const r = save.hero?.rival;
  return r && r.given >= 0 ? [...past, { name: nameOf(r), key: keyOf(r), of: save.hero.name, defeats: r.defeats, fate: r.fate }] : past;
}

// ----- achievements -----
const sum = (key) => (save) => save.hall.reduce((n, l) => n + l.stats[key], save.hero?.stats[key] ?? 0);
const most = (of, hall = () => 0) => (save) => Math.max(0, save.hero ? of(save.hero) : 0, ...save.hall.map(hall));
const different = (list) => new Set(list).size;
// What each achievement counts (`of` in data/achievements.js), from the save.
export const COUNTS = {
  dungeons: sum('dungeons'), raids: sum('raids'), arenaWins: sum('arenaWins'), gold: sum('gold'), found: sum('found'), hurt: sum('hurt'), rests: sum('rests'),
  xp: sum('xp'), felled: sum('felled'),
  chapters: (save) => save.hall.reduce((n, l) => n + l.chapters, save.hero?.chapters ?? 0),
  mythic: most((h) => carried(h).filter((i) => i.slot === 'weapon' && i.rarity === MYTHIC).length, (l) => l.case.filter((i) => i.rarity === MYTHIC).length),
  longest: most((h) => h.stats.longest, (l) => l.stats.longest),
  rungs: (save) => WORLD_RUNS.filter((d) => save.beaten.includes(d.id)).length,
  classes: (save) => different([...save.hall, save.hero].filter(Boolean).flatMap((h) => lineOf(h.cls)).filter((id) => CLASSES[id].level > 1)),
  arcs: (save) => different([...save.hall.map((l) => l.arc), ...(save.hero && campaignDone(save.hero) ? [save.hero.arc] : [])]),
  finished: (save) => save.hall.filter((l) => l.rival.fate === 'finished').length + (save.hero?.rival.fate === 'finished' ? 1 : 0),
  spared: (save) => save.hall.filter((l) => l.rival.fate === 'spared').length + (save.hero?.rival.fate === 'spared' ? 1 : 0),
  matched: most((h) => Math.max(0, ...Object.values(setsCarried(h)))), // sigils carried of one set (the Sigils)
  ascended: most((h) => Math.max(0, ...Object.values(h.ascents)) - 1),
  friend: most((h) => Math.max(0, ...COMPANION_IDS.filter((id) => h.hired.includes(id)).map((id) => rankOf(h, id))), (l) => l.rank),
  hired: most((h) => h.hired.length),
  encounters: (save) => save.book.met.length,
  buildings: most((h) => Object.values(h.keep).filter((n) => n >= MAX_LEVEL).length),
  retired: (save) => save.hall.length,
  page: (save) => bookPercent(save.book),
  vows: (save) => vowsKept(save).length,
  treasures: (save) => save.cabinet.length,
  ...Object.fromEntries(VOW_IDS.map((id) => [`vow_${id}`, (save) => (vowsKept(save).includes(id) ? 1 : 0)])),
};
export const isEarned = (save, id) => save.earned.some((x) => x.id === id);
// How far an achievement has come, never past what it needs.
export const progressOf = (save, a) => Math.min(a.need, COUNTS[a.of](save));

// What an achievement made of named parts is made of, by its `of`: `[done, name, note]` for each, in the game's own order, for the
// drop-down under it (js/ui/achievements.js). Read the same way as its count, so the two never disagree (tools/check.mjs, section 44).
const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const lc = (name) => name.replace(/^The /, 'the ');
const cap = (name) => name.replace(/^./, (c) => c.toUpperCase());
const T = PART_TEXT;
// The first hero of the save that `did` it, the legends before the living hero, as a note: "by Brynn Ashford".
const firstBy = (save, did) => { const h = [...save.hall, save.hero].filter(Boolean).find(did); return h ? fill(T.by, { name: h.name }) : null; };
const PARTS = {
  classes: (save) => TREE.flatMap(([start, twenty]) => twenty.flatMap(([mid, forty]) => [[mid, start], ...forty.map((id) => [id, mid])])).map(([id, from]) => {
    const by = firstBy(save, (h) => lineOf(h.cls).includes(id));
    return [!!by, CLASSES[id].name, by ?? fill(T.evolve, { from: CLASSES[from].name, n: CLASSES[id].level })];
  }),
  arcs: (save) => STORIES.map((s) => {
    const h = save.hero, by = firstBy(save, (x) => x.arc === s.id && (x !== h || campaignDone(h)));
    return [!!by, s.name, by ?? (h && storyOf(h).id === s.id ? fill(T.telling, { name: h.name, n: h.chapters, all: s.chapters.length }) : '')];
  }),
  // never named until it is felled (Realmwalker's hard rule)
  rungs: (save) => WORLD_RUNS.map((d) => (save.beaten.includes(d.id) ? [true, cap(d.boss.name), fill(T.rungDone, { n: d.rung })]
    : [false, fill(T.rung, { n: d.rung }), fill(T.rungLeft, { zone: lc(ZONE_BY_ID[d.zone].name) })])),
  hired: (save) => COMPANION_IDS.map((id) => [!!save.hero?.hired.includes(id), COMPANIONS[id].name, '']),
  // a place's together, as in the Bestiary: done once all of its own are met
  encounters: (save) => [null, ...ZONES].map((z) => {
    const all = BOOK_ENCOUNTERS.filter((id) => ENCOUNTERS[id].zone === (z?.id ?? null)), n = all.filter((id) => has(save.book.met, id)).length;
    return [n === all.length, z?.name ?? T.anywhere, fill(T.met, { n, all: all.length })];
  }),
  buildings: (save) => BUILDINGS.map((b) => { const n = save.hero?.keep[b.id] ?? 0; return [n >= MAX_LEVEL, b.name, fill(T.level, { n, all: MAX_LEVEL })]; }),
  page: (save) => { const counts = bookCounts(save.book); return BOOK_PAGES.filter(([id]) => counts[id]).map(([id, name]) => [counts[id][0] >= counts[id][1], name, fill(T.filled, { n: counts[id][0], all: counts[id][1] })]); },
  vows: (save) => VOWS.map((v) => {
    const by = firstBy(save, (h) => h.vows.some((x) => x.id === v.id && x.state === 'kept'));
    return [!!by, cap(v.name), by ?? (save.hero?.vows.some((x) => x.id === v.id && !x.state) ? fill(T.holding, { name: save.hero.name }) : v.line)];
  }),
  // dug up by name; the rest by region only, as in the Cabinet
  treasures: (save) => {
    const dug = (t) => save.cabinet.find((x) => x.id === t.id);
    const left = REGIONS.map((r) => [r.name, TREASURES.filter((t) => ZONE_BY_ID[t.zone].region === r.id && !dug(t)).length]).filter(([, n]) => n);
    return [...TREASURES.filter(dug).map((t) => [true, cap(t.name), fill(T.by, { name: dug(t).by })]), ...left.map(([name, n]) => [false, name, fill(T.buried, { n })])];
  },
  // the set nearest to done: the most of its sigils carried, then drawn
  matched: (save) => {
    const h = save.hero, set = nearestSet(h);
    return SET_SLOTS.map((slot) => [!!set && h.carry[slot] === set.id, fill(T.sigil, { slot: cap(slot) }), set && hasSigil(h, set.id, slot) ? (h.carry[slot] === set.id ? '' : T.sigilDrawn) : T.sigilNot]);
  },
};
const nearestSet = (h) => (h ? SETS.filter((s) => sigilsDrawn(h, s.id)).sort((a, b) => setCount(h, b.id) - setCount(h, a.id) || sigilsDrawn(h, b.id) - sigilsDrawn(h, a.id))[0] ?? null : null);
// The parts of an achievement, done and still to do, with a line above them where one is needed; null for one that is a plain count
// or that any one of them earns (X Marks It).
export function partsOf(save, a) {
  if (!PARTS[a.of] || a.need === 1) return null;
  const parts = PARTS[a.of](save).map(([done, name, note]) => ({ done, name, note })), set = a.of === 'matched' ? nearestSet(save.hero) : null;
  return { lead: set ? fill(T.closest, { set: set.word }) : '', done: parts.filter((p) => p.done), left: parts.filter((p) => !p.done) };
}

// What questing alone moves: looked at every two minutes. The rest only when something that could move it has happened.
const STEADY = ACHIEVEMENTS.filter((a) => ['gold', 'found', 'xp'].includes(a.of));
const MOMENTS = new Set(['runEnd', 'arenaEnd', 'duel', 'healed', 'bond', 'arrive', 'dig']);
// `quiet`: no events (a save from before achievements).
function award(save, events, list, quiet = false) {
  for (const a of list) {
    if (isEarned(save, a.id) || COUNTS[a.of](save) < a.need) continue;
    save.earned = [...save.earned, { id: a.id, at: save.clock, by: save.hero?.name ?? save.hall.at(-1)?.name ?? '' }];
    if (!quiet) events.push({ type: 'achievement', id: a.id, at: save.clock });
  }
}

// Read the events from `from` on: into the Bestiary, then the titles and achievements they bring, added to the events. `all`:
// look at every achievement (after a player's action).
export function honour(save, events, from = 0, all = false) {
  const hero = save.hero;
  if (!hero) return events;
  settleVows(save, events, from); // before the achievements they earn
  let full = all, renown = 0;
  for (const e of events.slice(from)) {
    note(save, e);
    if (MOMENTS.has(e.type)) full = true;
    if (e.type === 'runEnd' || e.type === 'arenaEnd') renown += e.renown;
  }
  if (renown && renownTitle(hero.renown) !== renownTitle(Math.max(0, hero.renown - renown))) events.push({ type: 'titled', title: renownTitle(hero.renown), at: save.clock });
  award(save, events, full ? ACHIEVEMENTS : STEADY);
  return events;
}

// ----- a save from before the Bestiary (version 17 and older) -----
// What it remembers: the zones its heroes walked (a legend every zone on the road up to their level), the bosses beaten with
// their runs and foes (once each, put down to the first of its heroes), the set pieces carried or kept in a wardrobe, and the
// encounters the Chronicle still tells of. Achievements already reached are earned now, without a line each in the Chronicle.
export function recall(save) {
  const { hero, hall, book } = save;
  if (!hero && !hall.length) return;
  for (const l of hall) for (const z of ZONES) if (z.level <= l.level && z.moveOn !== false && !book.zones[z.id]) book.zones[z.id] = l.name;
  for (const id of hero?.seen ?? []) if (!book.zones[id]) book.zones[id] = hero.name;
  const first = hall[0]?.name ?? hero.name;
  for (const id of save.beaten) {
    if (book.bosses[id] === '') book.bosses[id] = first;
    if (!book.runs[id]) continue;
    book.runs[id] = { by: first, n: 1 };
    const d = RUN_BY_ID[id];
    for (const trait of id === BEYOND.id ? Object.keys(d.foes) : d.traits) book.foes[foeId(id, trait)] = { by: first, n: 1 };
  }
  for (const h of [...hall, hero].filter(Boolean)) {
    seePieces(save, h);
    for (const id of h.wardrobe ?? []) { const l = lookFrom(id); foundPiece(book, l && { set: l.set, slot: l.slot }); }
  }
  const told = save.chronicle.filter((l) => l.k === 'encounter').map((l) => l.text);
  const tells = (e) => (e.kind === 'boon' ? [`took ${e.title}`] : e.kind === 'dilemma' ? [e.safePast, e.riskyPast] : []).some((w) => told.some((t) => t.includes(` ${w}:`)));
  book.met = BOOK_ENCOUNTERS.filter((id) => book.met.includes(id) || tells(ENCOUNTERS[id]));
  award(save, [], ACHIEVEMENTS, true);
}
