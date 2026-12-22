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

import { ZONES } from '../data/zones.js';
import { RUN_BY_ID, BEYOND } from '../data/dungeons.js';
import { WORLD_RUNS } from '../data/bosses.js';
import { ENCOUNTERS } from '../data/encounters.js';
import { CLASSES } from '../data/classes.js';
import { RARITIES } from '../data/items.js';
import { MAX_LEVEL } from '../data/stronghold.js';
import { SET_SLOTS } from '../data/sets.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { BOOK_ZONES, BOOK_RUNS, BOOK_FOES, BOOK_BOSSES, BOOK_ENCOUNTERS, BOOK_SETS, BOOK_PIECES, foeId } from '../data/bestiary.js';
import { COMPANION_IDS, rankOf } from './guild.js';
import { setsCarried } from './sets.js';
import { lookFrom } from './looks.js';
import { lineOf } from './rules.js';
import { campaignDone } from './runs.js';
import { renownTitle } from './legacy.js';
import { settleVows, vowsKept } from './vows.js';
import { VOW_IDS } from '../data/vows.js';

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
