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

import { BUILDINGS, MAX_LEVEL } from '../data/stronghold.js';
import { RACES, HAIR_STYLES, HAIR_COLORS, BEARDS } from '../data/races.js';
import { CLASSES } from '../data/classes.js';
import { SLOTS, RARITIES } from '../data/items.js';
import { ZONE_BY_ID, START_ZONE } from '../data/zones.js';
import { RUN_BY_ID, RUNS, TRAITS, CHAPTERS, BEYOND } from '../data/dungeons.js';
import { BEAT, SESSION } from './rules.js';
import { MAX_INJURIES, BLESSINGS, APPROACH_IDS, ASCENDED, canAscend, runFor, roomsOf, isEndless, isWorldBoss, campaignDone, chapterState } from './runs.js';
import { WORLD_RUNS } from '../data/bosses.js';
import { newSeed } from './rng.js';
import { COMPANIONS } from '../data/companions.js';
import { PROP_IDS, AUTO_SALVAGE, AUTO_SALVAGE_START } from '../data/loot.js';
import { SHOP, SMITH, DRINK_IDS, DRINK_HOURS } from '../data/town.js';
import { WRAPS, isLook, keepLooks, tidyShow, lookFrom } from './looks.js';
import { SETS, SET_SLOTS, SET_RARITIES } from '../data/sets.js';
import { DECREE_IDS } from '../data/decrees.js';
import { ENCOUNTER, ENCOUNTER_IDS } from '../data/encounters.js';
import { NEMESIS, GIVEN, FAMILY, EPITHETS, STORIES, TROPHY } from '../data/nemesis.js';
import { BOON_IDS, BOON_OFFER, DEEDS, HALL_MAX, PLINTHS } from '../data/legacy.js';
import { ACHIEVEMENT_IDS } from '../data/achievements.js';
import { BOOK_ZONES, BOOK_RUNS, BOOK_FOES, BOOK_BOSSES, BOOK_TALES, BOOK_ENCOUNTERS, BOOK_SETS } from '../data/bestiary.js';
import { recall, isEarned } from './honours.js';
import { recallPeaks } from './legacy.js';
import { isMythic, mythicName, MYTHIC_NAME_SET, noteBest } from './loot.js';
import { CAMPAIGN } from '../data/campaign.js';
import { ERRANDS, ERRAND_PAY } from '../data/errands.js';
import { tidyErrands } from './errands.js';
import { TREASURE_BY_ID } from '../data/treasures.js';
import { giveLooks, KEEP, PIECES } from './treasure.js';
import { VOW_IDS, VOWS_MOST } from '../data/vows.js';
import { STORY_IDS } from '../data/stories.js';
import { SKILL_IDS, BRANCH_IDS, SKILLS, treesOf, spentIn, ownPoints, freeEarned, tierOf as treeTier, treeSize, maxRank, FORK_AT, MOVE_POINTS, CAPSTONE_POINTS } from './skills.js';

export const SAVE_VERSION = 26;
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
const RUN_IDS = Object.keys(RUN_BY_ID);
const ASCENDABLE = RUNS.filter(canAscend).map((d) => d.id); // dungeons and raids
const MAX_ROOMS = 30; // a run's rooms, the boss and an Ascended tier's rooms, or the Forgotten Beyond's places
const BIG = Number.MAX_SAFE_INTEGER;
const KINDS = ['sword', 'bow', 'staff', 'dagger', 'axe', 'cloth', 'leather', 'mail', 'plate'];
const COMPANION_IDS = Object.keys(COMPANIONS);
const SET_IDS = SETS.map((s) => s.id);
const STYLE_IDS = ['cloth', 'leather', 'mail', 'plate'];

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
  prop: maybe(oneOf(PROP_IDS)), // its property (Phase 5, step 2): a relic's from the start, a weapon's from the enchanter
  base: whole(1, 100000, 1), // the power it was found with (Phase 5, step 3), which the smith's upgrades add to
  up: whole(0, SMITH.max, 0), // the smith's upgrades, +0 to +5
  reforged: flag(), // reforged once already
  // a find not opened yet (Phase 5, step 4): how it came wrapped, and the look its slot had before it came (none: empty)
  sealed: maybe(oneOf(WRAPS)),
  veil: maybe(record({ rarity: whole(0, RARITIES.length - 1), kind: maybe(oneOf(KINDS)), set: maybe(oneOf(SET_IDS)) })),
  set: maybe(oneOf(SET_IDS)), // the set it belongs to (Phase 5, step 5), or none
  trophy: flag(), // a rival's weapon, taken when they were finished (Phase 6, step 4; marked from Phase 7, step 2, for the glass case)
  crafted: flag(), // made by the smith (version 26; js/craft.js)
};
const item = record(ITEM, (i) => i.name.length > 0);
// a look kept in the wardrobe (js/looks.js: "helm:3:plate", "helm:sig:warlord"); anything else reads as nothing
const look = { make: () => null, read: (v) => (isLook(v) ? v : null) };
const goodItem = (slot) => ({ ...maybe(item), read: (v) => { const i = v == null ? null : item.read(v); return i && i.slot === slot ? i : null; } });

// A hero's totals, all-time (the Hall keeps a legend's as they were at the end).
const STATS = record({
  xp: whole(0, Number.MAX_SAFE_INTEGER, 0), // all-time totals
  gold: whole(0, Number.MAX_SAFE_INTEGER, 0),
  found: whole(0, Number.MAX_SAFE_INTEGER, 0),
  sold: whole(0, Number.MAX_SAFE_INTEGER, 0),
  sessions: whole(0, Number.MAX_SAFE_INTEGER, 0),
  questSeconds: whole(0, Number.MAX_SAFE_INTEGER, 0),
  runs: whole(0, BIG, 0), // runs begun, and cleared
  clears: whole(0, BIG, 0),
  hurt: whole(0, BIG, 0), // injuries taken
  runSeconds: whole(0, BIG, 0),
  restSeconds: whole(0, BIG, 0),
  renown: whole(0, BIG, 0),
  temple: whole(0, BIG, 0), // gold paid to the temple
  guild: whole(0, BIG, 0), // gold paid to the Guild for hiring
  respec: whole(0, BIG, 0), // gold paid to the temple to unlearn skills
  dust: whole(0, BIG, 0), // dust gained, pieces salvaged, and dust paid to the enchanter (Phase 5, step 2)
  salvaged: whole(0, BIG, 0),
  enchant: whole(0, BIG, 0),
  shop: whole(0, BIG, 0), // gold paid at the shop, the smith and the tavern (Phase 5, step 3)
  smith: whole(0, BIG, 0),
  tavern: whole(0, BIG, 0),
  wardrobe: whole(0, BIG, 0), // dust paid to show looks (Phase 5, step 4)
  arenaRuns: whole(0, BIG, 0), // the Arena (Phase 6, step 2): runs, fights won, gold won, the most wins in one run
  arenaWins: whole(0, BIG, 0),
  arenaGold: whole(0, BIG, 0),
  arenaBest: whole(0, BIG, 0),
  road: whole(0, BIG, 0), // encounters dealt with, gold paid at the safe door, risky doors taken (Phase 6, step 3)
  tolls: whole(0, BIG, 0),
  dares: whole(0, BIG, 0),
  duels: whole(0, BIG, 0), // duels with the Nemesis fought and won, and the gold they paid (Phase 6, step 4)
  duelWins: whole(0, BIG, 0),
  duelGold: whole(0, BIG, 0),
  bossFights: whole(0, BIG, 0), // World Boss fights gone into, and bosses felled (Phase 6, step 5)
  felled: whole(0, BIG, 0),
  dungeons: whole(0, BIG, 0), // dungeons and raids cleared, Forgotten Beyond expeditions back whole and the longest in places,
  raids: whole(0, BIG, 0), // for the Hall's record (Phase 7, step 2)
  beyond: whole(0, BIG, 0),
  longest: whole(0, BIG, 0),
  keep: whole(0, Number.MAX_SAFE_INTEGER, 0), // gold paid to raise the keep's buildings (Phase 7, step 3)
  plinths: whole(0, Number.MAX_SAFE_INTEGER, 0), // gold paid to raise legends' plinths in the Hall (Phase 8, step 6)
  rests: whole(0, BIG, 0), // rests slept to their end (Phase 7, step 4)
  sigils: whole(0, BIG, 0), // dust paid to draw sigils (the Sigils)
  crafts: whole(0, BIG, 0), // pieces crafted at the smith, and the gold and dust paid for them (version 26)
  craft: whole(0, BIG, 0),
  craftDust: whole(0, BIG, 0),
});
// A legend in the Hall (Phase 7, step 2; js/legacy.js legendOf): who they were, their final look (what they wore, opened, and the
// looks shown), how far they went, who went with them, the boon they left, how their rivalry ended, their record, up to 30 of
// their deeds, and the Mythic weapons and trophies they carried (the glass case).
// The vows sworn at the rite (version 23; js/vows.js): '' while held, 'kept', or 'broken' at a level.
const VOWS_FIELD = rows({ id: oneOf(VOW_IDS, null), state: oneOf(['', 'kept', 'broken'], ''), level: whole(0, 999, 0) }, (v) => v.id != null, VOWS_MOST);
const LEGEND = {
  id: text('h0', 40),
  name: text('', 20),
  race: oneOf(Object.keys(RACES)),
  build: text('male', 20),
  skin: text('light', 20),
  hairStyle: oneOf(['none', ...HAIR_STYLES.map((h) => h.id)], 'none'),
  hairColor: oneOf(HAIR_COLORS, 'chestnut'),
  beard: maybe(oneOf(BEARDS.map((b) => b.id))),
  tail: flag(),
  cls: oneOf(Object.keys(CLASSES), 'squire'),
  level: whole(1, 999),
  peak: whole(0, BIG, 0), // the highest power they ever had (version 22); `peakLeast`: they retired before it was kept, so at least this
  peakLeast: flag(),
  renown: whole(0, BIG, 0),
  title: text('the Untried', 40),
  born: time(),
  retired: time(),
  chapters: whole(0, CHAPTERS.length, 0),
  arc: oneOf(STORY_IDS, CAMPAIGN.id),
  vows: VOWS_FIELD,
  gear: record(Object.fromEntries(SLOT_IDS.map((id) => [id, goodItem(id)]))),
  show: record(Object.fromEntries(SLOT_IDS.map((id) => [id, maybe(look)]))),
  companion: maybe(oneOf(COMPANION_IDS)),
  rank: whole(0, 5, 0),
  boon: oneOf(BOON_IDS),
  rival: record({ name: text('', 80), fate: oneOf(['', 'finished', 'spared', 'never'], ''), defeats: whole(0, NEMESIS.reckoning, 0) }),
  stats: STATS,
  deeds: rows({ at: time(), k: text('story', 20), text: text('', 600) }, (d) => d.text.length > 0, DEEDS),
  case: rows(ITEM, (i) => i.name.length > 0 && i.slot === 'weapon', 20),
  plinth: whole(0, PLINTHS.length - 1, 0), // what they stand on: plain stone, marble, bronze, silver, gold (Phase 8, step 6)
};

// ----- the whole save -----
export const FIELDS = record({
  version: whole(1, SAVE_VERSION, SAVE_VERSION),
  clock: time(), // the moment (ms) the simulation has been run up to
  // the phone's time zone (Phase 6, step 2), minutes as Date.getTimezoneOffset gives them, so the simulation knows where
  // midnight falls and which decree is read without looking at the device; none: no decree (the dev tools' heroes)
  tz: maybe(whole(-900, 900, 0)),
  rng: whole(0, 0xffffffff, 1), // the seeded generator's state
  beaten: listOf(oneOf(RUN_IDS, null), RUN_IDS.length), // runs whose boss has been beaten on this save: only these bosses are named
  approach: oneOf(APPROACH_IDS, 'steady'), // the approach the player last chose for a run: the run card starts on it
  salvage: oneOf(AUTO_SALVAGE.map((o) => o.id), AUTO_SALVAGE_START), // auto-salvage: finds no better than worn, up to this rarity (-1 off)
  // the shop's stock (Phase 5, step 3): the six-hour window it was rolled for, and the pieces still for sale
  shop: maybe(record({ window: whole(0, BIG, 0), items: listOf(maybe(item), SHOP.size) })),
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
    peak: whole(0, BIG, 0), // the highest power they have had, for the Hall (version 22)
    xp: whole(0, Number.MAX_SAFE_INTEGER, 0), // XP into the current level
    gold: whole(0, Number.MAX_SAFE_INTEGER, 0),
    dust: whole(0, BIG, 0), // enchanter's dust (Phase 5, step 2), from salvage and Treasure rooms
    drinks: record(Object.fromEntries(DRINK_IDS.map((id) => [id, whole(0, DRINK_HOURS * 3600, 0)]))), // the tavern's: seconds left
    injuries: whole(0, MAX_INJURIES, 0), // from failed runs; two, and the hero must rest
    decree: oneOf(['', ...DECREE_IDS], ''), // the day's decree where the simulation has reached (Phase 6, step 2; '' none)
    renown: whole(0, BIG, 0), // from cleared runs
    arc: oneOf(STORY_IDS, CAMPAIGN.id), // the story this hero tells (Phase 7, step 5; data/stories.js)
    chapters: whole(0, CHAPTERS.length, 0), // its chapters finished, in order
    ending: whole(0, CHAPTERS.length, 0), // a finished chapter whose ending the player has not seen yet (0: none)
    // how far the hero has taken each dungeon and raid: 0 never cleared, 1 cleared, 2 to 4 Ascended I to III cleared
    ascents: record(Object.fromEntries(ASCENDABLE.map((id) => [id, whole(0, ASCENDED.length, 0)]))),
    // the Adventurers' Guild (Phase 4, step 3): the companions hired, in the order hired (the next fee rises with how many);
    // each one's bond, in seconds of runs together; and the one who goes along (one of those hired, or nobody)
    hired: listOf(oneOf(COMPANION_IDS, null), COMPANION_IDS.length),
    bond: record(Object.fromEntries(COMPANION_IDS.map((id) => [id, whole(0, BIG, 0)]))),
    companion: maybe(oneOf([...COMPANION_IDS, 'rival'])), // 'rival': the Nemesis, spared at the Reckoning (Phase 6, step 4)
    // errands (version 24; js/errands.js): who is away or back and not met yet, on which, until when (ms), whether they went along before,
    // which of their lines they say, and what they bring, fixed as they set out; and the errands each has been sent on
    errands: rows({ who: oneOf(COMPANION_IDS, null), id: oneOf(ERRANDS.map((e) => e.id), null), until: whole(0, BIG, 0), along: flag(), line: whole(0, 2, 0), n: whole(0, BIG, 0), drink: maybe(oneOf(ERRAND_PAY.drinks)) },
      (x) => x.who != null && x.id != null, COMPANION_IDS.length),
    sent: record(Object.fromEntries(COMPANION_IDS.map((id) => [id, whole(0, BIG, 0)]))),
    // the skill trees (Phase 4, step 4): each skill's rank (a branch 0 to 5, a move or capstone 0 or 1), and the version
    // picked at each branch's fork ('' until rank 3)
    skills: record(Object.fromEntries(SKILL_IDS.map((id) => [id, whole(0, maxRank(id), 0)]))),
    forks: record(Object.fromEntries(BRANCH_IDS.map((id) => [id, oneOf(['', 'a', 'b'], '')]))),
    // crafting (version 26; js/craft.js): the best piece ever found for each slot, and the day (js/decree.js dayOf) of the last craft
    best: record(Object.fromEntries(SLOT_IDS.map((id) => [id, maybe(record({ name: text('', 60), rarity: whole(0, RARITIES.length - 1), base: whole(1, 100000, 1) }))]))),
    craftDay: whole(0, BIG, 0),
    gear: record(Object.fromEntries(SLOT_IDS.map((id) => [id, goodItem(id)]))), // each slot: a piece for it, or nothing
    bag: rows(ITEM, (i) => i.name.length > 0, 200),
    // the wardrobe (Phase 5, step 4): every look shown, and the look picked to show over each slot (none: what is worn)
    wardrobe: listOf(look, 500),
    show: record(Object.fromEntries(SLOT_IDS.map((id) => [id, maybe(look)]))),
    nextItem: whole(0, Number.MAX_SAFE_INTEGER, 0), // the last piece's id
    seen: listOf(oneOf(Object.keys(ZONE_BY_ID), null), 50), // zones the hero has quested in
    recent: listOf(text('', 40), 20), // story moments told lately, so they are not told again too soon
    // encounters on the road waiting for the player (Phase 6, step 3; js/encounters.js), oldest first, each with what it is
    // worth fixed as it happened: the safe door's toll, the risky door's (or a boon's) XP and gold, a boon's dust
    road: rows({
      id: oneOf(ENCOUNTER_IDS, ''),
      zone: oneOf(Object.keys(ZONE_BY_ID), START_ZONE),
      at: time(),
      toll: whole(0, BIG, 0),
      xp: whole(0, BIG, 0),
      gold: whole(0, BIG, 0),
      dust: whole(0, 1000, 0),
    }, (m) => m.id !== '', ENCOUNTER.waiting),
    // the Nemesis (Phase 6, step 4; js/nemesis.js, js/duel.js): their name and story (indices into data/nemesis.js's lists; given
    // -1 until met), the zone where they were last seen, their defeats, the moment (ms) they are back after one, whether the
    // meeting has been shown, how it ended ('choose' after the Reckoning is won, until the player finishes or spares them),
    // and the Reckoning's XP and gold, kept for finishing it
    // the World Bosses (Phase 6, step 5): the rungs of the ladder felled (the next one stirs), and the times the endless rung has been
    ladder: whole(0, WORLD_RUNS.length - 1, 0),
    endless: whole(0, BIG, 0),
    rival: record({
      given: whole(-1, GIVEN.length - 1, -1),
      family: whole(0, FAMILY.length - 1, 0),
      epithet: whole(0, EPITHETS.length - 1, 0),
      story: whole(0, STORIES.length - 1, 0),
      zone: oneOf(Object.keys(ZONE_BY_ID), START_ZONE),
      defeats: whole(0, NEMESIS.reckoning, 0),
      back: whole(0, BIG, 0),
      told: flag(),
      fate: oneOf(['', 'choose', 'finished', 'spared'], ''),
      haul: record({ xp: whole(0, BIG, 0), gold: whole(0, BIG, 0) }),
    }),
    stats: STATS, // all-time totals
    // rebirth (Phase 7, step 2; js/legacy.js): the boons the heroes before left (times each was taken; handed down at each rite),
    // the look one of them left this hero (shown free), and the three boons offered at this hero's own rite once rolled
    vows: VOWS_FIELD,
    boons: record(Object.fromEntries(BOON_IDS.map((id) => [id, whole(0, 99, 0)]))),
    kept: maybe(look),
    offer: listOf(oneOf(BOON_IDS, null), BOON_OFFER),
    nextArc: oneOf(['', ...STORY_IDS], ''), // the story the next hero will tell, drawn with them (step 5)
    keep: record(Object.fromEntries(BUILDINGS.map((b) => [b.id, whole(0, MAX_LEVEL, 0)]))), // the Stronghold's levels (Phase 7, step 3), carried hero to hero
    title: oneOf(['', ...ACHIEVEMENT_IDS], ''), // the title shown (Phase 7, step 4): an achievement's, or '' the one renown brings
    // the Sigil Book (the Sigils, tools/sigils-plan.md): the slots whose sigil is drawn, for each set, and the set whose sigil is
    // carried in each set slot ('' none)
    sigils: record(Object.fromEntries(SET_IDS.map((id) => [id, listOf(oneOf(SET_SLOTS, null), SET_SLOTS.length)]))),
    carry: record(Object.fromEntries(SET_SLOTS.map((slot) => [slot, oneOf(['', ...SET_IDS], '')]))),
  })),
  // the Hall of Legends (Phase 7, step 2): every hero who retired, oldest first, as they were at the end
  hall: rows(LEGEND, (l) => l.name.length > 0, HALL_MAX),
  // the Bestiary (Phase 7, step 4; js/honours.js): what any hero of this save has met, each with who met it first ('' not yet)
  book: record({
    zones: record(Object.fromEntries(BOOK_ZONES.map((id) => [id, text('', 20)]))),
    runs: record(Object.fromEntries(BOOK_RUNS.map((id) => [id, record({ by: text('', 20), n: whole(0, BIG, 0) })]))), // and the times cleared
    foes: record(Object.fromEntries(BOOK_FOES.map((id) => [id, record({ by: text('', 20), n: whole(0, BIG, 0) })]))), // "run:trait", and the times beaten
    bosses: record(Object.fromEntries(BOOK_BOSSES.map((id) => [id, text('', 20)]))),
    tales: record(Object.fromEntries(BOOK_TALES.map((id) => [id, text('', 20)]))), // the later stories' climaxes (step 5)
    met: listOf(oneOf(BOOK_ENCOUNTERS, null), BOOK_ENCOUNTERS.length), // encounters dealt with, in the book's order
    sets: record(Object.fromEntries(BOOK_SETS.map((id) => [id, listOf(oneOf(SET_SLOTS, null), SET_SLOTS.length)]))), // the pieces found of each
  }),
  // treasure maps (version 25; js/treasure.js): the map in hand, the save's own, so it passes to the next hero: the zone it marks, those it may
  // be, its pieces, which riddles it uses, the wrong digs and who found its first piece; how many maps have been begun; and the Cabinet, what
  // any hero dug up, by whom, at what level, when, and whether the player has seen it
  map: maybe(record({ zone: maybe(oneOf(Object.keys(ZONE_BY_ID))), zones: listOf(oneOf(Object.keys(ZONE_BY_ID), null), KEEP[0]), pieces: whole(0, PIECES, 0), first: whole(0, 1, 0), last: whole(4, 5, 4), wrong: whole(0, BIG, 0), by: text('', 20) })),
  maps: whole(0, BIG, 0),
  cabinet: rows({ id: oneOf(Object.keys(TREASURE_BY_ID), ''), by: text('', 20), level: whole(1, BIG, 1), at: time(), told: flag() }, (x) => x.id !== '', 15),
  // achievements earned, in order: when, and by which hero
  earned: rows({ id: oneOf(ACHIEVEMENT_IDS, ''), at: time(), by: text('', 20) }, (x) => x.id !== '', ACHIEVEMENT_IDS.length),
  // An outing: eight hours from the moment the player sends the hero out. A run or a rest comes first, then questing
  // for whatever is left of the eight hours (a rest after a run may carry it past eight hours), then camp.
  activity: record({
    kind: oneOf(['camp', 'quest', 'run', 'rest', 'arena', 'duel', 'dig']), // camp: waiting; quest, run, rest, arena, duel: the part of the outing under way
    zone: oneOf(Object.keys(ZONE_BY_ID), START_ZONE), // where the hero quests (a run is a detour from here)
    secs: whole(0, 4 * SESSION), // seconds into the outing
    beat: whole(0, BEAT), // seconds into the two-minute step
    task: whole(0, 50),
    xpAcc: whole(0, 3599 * 1000), // part-XP and part-gold carried over (in XP-seconds and gold-seconds)
    goldAcc: whole(0, 3599 * 1000),
    opened: maybe(oneOf(Object.keys(ZONE_BY_ID))), // a zone just opened, moved to at the end of the step
    // a run under way
    run: maybe(oneOf(RUN_IDS)),
    tier: whole(0, BIG, 0), // the run's Ascended tier (0: as it is); a World Boss's endless rung: the times it had been felled as it began
    until: whole(0, BEYOND.longest, 0), // the Forgotten Beyond: the places this expedition has, rolled as it set out and never shown
    room: whole(0, MAX_ROOMS), // the room under way (the boss is the last)
    elapsed: whole(0, 4 * SESSION), // seconds into this room, or into the rest
    share: whole(0, 4 * SESSION), // seconds in one share of the run: a room takes one, the boss two
    power: whole(0, BIG, 0), // the hero's power as they went in
    traits: listOf(oneOf(['', ...TRAITS], ''), MAX_ROOMS), // each room's trait, rolled as the run began ('' for no roll)
    lucky: flag(), // Halfling luck already used on this run
    blessing: maybe(oneOf(BLESSINGS)), // from a Shrine, for the rest of the run
    approach: oneOf(APPROACH_IDS, 'steady'), // how the run is played: Cautious, Steady or Bold
    moved: flag(), // the companion's move (bond rank 5) already used on this run
    cast: whole(0, 7, 0), // the class moves that roll a failed room again already used on this run: a bit for each tree's tier
    bank: record({ xp: whole(0, BIG, 0), gold: whole(0, BIG, 0), finds: whole(0, 50, 0) }), // banked so far
    // a rest under way
    restFor: whole(0, 4 * SESSION), // its length in seconds
    // the Arena (Phase 6, step 2): the fight under way (from 1), its fighter's kind and word (or champion); `power`, `elapsed`
    // and `bank` are shared with a run
    fight: whole(0, 1000, 0),
    foe: whole(0, 50, 0),
    word: whole(0, 50, 0),
    // a duel with the Nemesis (Phase 6, step 4), its terms fixed as it started: the hero's power (`power`), the rival's, its length
    // in seconds, and what a win pays in `bank` (XP, gold and finds); `elapsed` is shared with a run
    rival: whole(0, BIG, 0),
    duelFor: whole(0, 4 * SESSION, 0),
    home: maybe(oneOf(Object.keys(ZONE_BY_ID))), // in a dig: the zone the hero goes back to after it (version 25)
  }),
  chronicle: rows({
    at: time(),
    k: oneOf(['story', 'road', 'level', 'find', 'trade', 'run', 'raid', 'chapter', 'beyond', 'hurt', 'guild', 'arena', 'decree', 'encounter', 'nemesis', 'worldboss', 'legacy', 'keep', 'map']), // what kind of line: its colour and mark
    text: text('', 600),
    hl: flag(), // a highlight, kept longest
    r: maybe(whole(0, RARITIES.length - 1)), // a find's rarity
  }, (l) => l.text.length > 0, 1000),
});

// ----- the chain of upgrades -----
// UPGRADES[n] turns a version-n save into version n + 1.
export const UPGRADES = {
  // Version 2 (Phase 3, runs): injuries, renown and the run totals on the hero; the bosses beaten on this save; an
  // outing can be a run or a rest as well as questing. A version-1 hero comes across unhurt, with no renown, doing
  // what they were doing.
  1(save) {
    save.beaten = [];
    if (save.hero) {
      save.hero.injuries = 0;
      save.hero.renown = 0;
      Object.assign(save.hero.stats ?? {}, { runs: 0, clears: 0, hurt: 0, runSeconds: 0, restSeconds: 0, renown: 0 });
    }
    if (save.activity) Object.assign(save.activity, { run: null, room: 0, elapsed: 0, share: 0, power: 0, traits: [], lucky: false, blessing: null, bank: { xp: 0, gold: 0, finds: 0 }, restFor: 0 });
  },
  // Version 3 (Phase 3, step 3: raids, the approaches, the temple): the approach the player chose, for the run card and
  // the run under way (a run already under way goes on as Steady, as it began), and the gold paid to the temple.
  2(save) {
    save.approach = 'steady';
    if (save.hero?.stats) save.hero.stats.temple = 0;
    if (save.activity) save.activity.approach = 'steady';
  },
  // Version 4 (Phase 3, step 4: the campaign): the chapters the hero has finished, none yet, and no ending waiting.
  3(save) {
    if (save.hero) Object.assign(save.hero, { chapters: 0, ending: 0 });
  },
  // Version 5 (Phase 3, step 5: the far regions, Ascended tiers, the Forgotten Beyond): every dungeon and raid whose boss
  // was beaten on this save counts as cleared by the hero, so its Ascended I is open; a run under way is played as it is.
  4(save) {
    if (save.hero) save.hero.ascents = Object.fromEntries((save.beaten ?? []).filter((id) => ASCENDABLE.includes(id)).map((id) => [id, 1]));
    if (save.activity) Object.assign(save.activity, { tier: 0, until: 0 });
  },
  // Version 6 (Phase 4, step 3: the Adventurers' Guild): nobody hired yet, so the first hire is free (Rob's choice 7), no
  // bond, nobody along; a run under way goes on without a companion, as it began with the Warden escort's answer gone.
  5(save) {
    if (save.hero) {
      Object.assign(save.hero, { hired: [], bond: {}, companion: null });
      if (save.hero.stats) save.hero.stats.guild = 0;
    }
    if (save.activity) save.activity.moved = false;
  },
  // Version 7 (Phase 4, step 4: the skill trees): nothing learned yet, so every point earned waits to be spent; a run
  // under way goes on with no move used.
  6(save) {
    if (save.hero) {
      Object.assign(save.hero, { skills: {}, forks: {} });
      if (save.hero.stats) save.hero.stats.respec = 0;
    }
    if (save.activity) save.activity.cast = 0;
  },
  // Version 8 (Phase 5, step 2: dust, salvage and the enchanter): no dust yet, auto-salvage up to Uncommon, and each relic
  // already found takes a property as if it had been found with one (picked from its id, so the dice are untouched);
  // weapons have none until the enchanter binds one.
  7(save) {
    save.salvage = AUTO_SALVAGE_START;
    const h = save.hero;
    if (!h) return;
    h.dust = 0;
    if (h.stats) Object.assign(h.stats, { dust: 0, salvaged: 0, enchant: 0 });
    for (const i of [...Object.values(h.gear ?? {}), ...(h.bag ?? [])]) if (i) i.prop = i.slot === 'relic' && Number.isInteger(i.id) ? PROP_IDS[i.id % PROP_IDS.length] : null;
  },
  // Version 9 (Phase 5, step 3: the shop, the smith and the tavern): every piece as found (its power its base, +0, never
  // reforged), no drinks, the shop not stocked yet, nothing spent in town.
  8(save) {
    save.shop = null;
    const h = save.hero;
    if (!h) return;
    h.drinks = Object.fromEntries(DRINK_IDS.map((id) => [id, 0]));
    if (h.stats) Object.assign(h.stats, { shop: 0, smith: 0, tavern: 0 });
    for (const i of [...Object.values(h.gear ?? {}), ...(h.bag ?? [])]) if (i) Object.assign(i, { base: i.power, up: 0, reforged: false });
  },
  // Version 10 (Phase 5, step 4: sealed finds and the wardrobe): every piece already opened; the wardrobe holds the looks
  // worn now (the level-40 signature pieces among them), each slot showing what is worn; no dust spent on looks.
  9(save) {
    const h = save.hero;
    if (!h) return;
    for (const i of [...Object.values(h.gear ?? {}), ...(h.bag ?? [])]) if (i) Object.assign(i, { sealed: null, veil: null });
    h.wardrobe = [];
    h.show = {};
    if (h.stats) h.stats.wardrobe = 0;
    if (h.gear && CLASSES[h.cls]) keepLooks(h);
  },
  // Version 11 (Phase 5, step 5: the sets): no piece belongs to a set yet (a veil neither).
  10(save) {
    const h = save.hero;
    if (!h) return;
    for (const i of [...Object.values(h.gear ?? {}), ...(h.bag ?? [])]) if (i) { i.set = null; if (i.veil) i.veil.set = null; }
  },
  // Version 12 (Phase 6, step 2: the Arena and the Daily Decree): no time zone yet (the phone sets it on opening, and the
  // decree is read from then on), never in the Arena.
  11(save) {
    save.tz = null;
    const h = save.hero;
    if (h) {
      h.decree = '';
      if (h.stats) Object.assign(h.stats, { arenaRuns: 0, arenaWins: 0, arenaGold: 0, arenaBest: 0 });
    }
    if (save.activity) Object.assign(save.activity, { fight: 0, foe: 0, word: 0 });
  },
  // Version 13 (Phase 6, step 3: encounters): nothing has happened on the road yet.
  12(save) {
    const h = save.hero;
    if (!h) return;
    h.road = [];
    if (h.stats) Object.assign(h.stats, { road: 0, tolls: 0, dares: 0 });
  },
  // Version 14 (Phase 6, step 4: the Nemesis): no rival met yet (a hero past level 5 meets theirs at the end of their next
  // two-minute questing step), no duels, and no duel under way.
  13(save) {
    const h = save.hero;
    if (h) {
      h.rival = { given: -1, family: 0, epithet: 0, story: 0, zone: START_ZONE, defeats: 0, back: 0, told: false, fate: '', haul: { xp: 0, gold: 0 } };
      if (h.stats) Object.assign(h.stats, { duels: 0, duelWins: 0, duelGold: 0 });
    }
    if (save.activity) Object.assign(save.activity, { rival: 0, duelFor: 0 });
  },
  // Version 15 (Phase 6, step 5: the World Bosses): no rung felled (the first stirs once the campaign is told, for a hero who has
  // told it already too), no fights.
  14(save) {
    const h = save.hero;
    if (!h) return;
    Object.assign(h, { ladder: 0, endless: 0 });
    if (h.stats) Object.assign(h.stats, { bossFights: 0, felled: 0 });
  },
  // Version 16 (Phase 7, step 2: rebirth and the Hall of Legends): the Hall empty; the hero carries no boons and no look left
  // to them, and no rite has been opened; the records the Hall keeps start at nought (dungeons and raids cleared, expeditions);
  // a rival's weapon already taken is marked as the trophy it is, for the glass case.
  15(save) {
    save.hall = [];
    const h = save.hero;
    if (!h) return;
    Object.assign(h, { boons: {}, kept: null, offer: [] });
    if (h.stats) Object.assign(h.stats, { dungeons: 0, raids: 0, beyond: 0, longest: 0 });
    const r = h.rival;
    const given = r && r.fate === 'finished' && Number.isInteger(r.given) && r.given >= 0 ? GIVEN[r.given] : null;
    for (const i of [...Object.values(h.gear ?? {}), ...(h.bag ?? [])]) {
      if (!i) continue;
      i.trophy = !!given && i.slot === 'weapon' && Object.values(TROPHY).some((t) => t.replace('{F}', given) === i.name);
    }
  },
  // Version 17 (Phase 7, step 3: the Stronghold): nothing built, no gold paid to the keep; the Chronicle's kind `keep`.
  16(save) {
    const h = save.hero;
    if (!h) return;
    h.keep = {};
    if (h.stats) h.stats.keep = 0;
  },
  // Version 18 (Phase 7, step 4: the Bestiary, achievements and titles): the book empty and nothing earned (`recall` in js/honours.js
  // then writes in what the save remembers), the title renown brings, the rests slept worked out from the hours at about five each,
  // and a settled rival's ten defeats on their legend's page.
  17(save) {
    Object.assign(save, { book: {}, earned: [] });
    const rests = (s) => { if (s) s.rests = Math.floor((s.restSeconds ?? 0) / (5 * 3600)); };
    for (const l of save.hall ?? []) {
      rests(l?.stats);
      if (l?.rival) l.rival.defeats = ['finished', 'spared'].includes(l.rival.fate) ? NEMESIS.reckoning : 0;
    }
    if (!save.hero) return;
    save.hero.title = '';
    rests(save.hero.stats);
  },
  // Version 19 (Phase 7, step 5: the five later stories): every hero so far tells the Footprints North, but a reborn one who has not
  // begun it takes up a later story instead, picked by their id (the dice are untouched); none of the later stories' climaxes beaten.
  18(save) {
    if (save.book) save.book.tales = {};
    const h = save.hero;
    if (!h) return;
    const begun = h.chapters > 0 || (save.activity?.kind === 'run' && CHAPTERS.some((d) => d.id === save.activity.run));
    const later = STORY_IDS.filter((id) => id !== CAMPAIGN.id);
    h.arc = begun || !save.hall?.length ? CAMPAIGN.id : later[[...String(h.id)].reduce((n, c) => n + c.charCodeAt(0), 0) % later.length];
    h.nextArc = '';
  },
  // Version 20 (Phase 8, step 6: a use for late gold): every legend stands on plain stone, and no gold has gone on plinths.
  19(save) {
    for (const l of save.hall ?? []) {
      if (!l) continue;
      l.plinth = 0;
      if (l.stats) l.stats.plinths = 0;
    }
    if (save.hero?.stats) save.hero.stats.plinths = 0;
  },
  // Version 21 (the Sigils): nobody loses a set. Every set piece the hero wears, carries in the bag or keeps in the wardrobe has its
  // sigil drawn free, and the sigils of the pieces worn now are carried (sealed ones too: they counted toward their set before).
  20(save) {
    const h = save.hero;
    if (!h) return;
    const sigils = Object.fromEntries(SET_IDS.map((id) => [id, []]));
    const carry = Object.fromEntries(SET_SLOTS.map((slot) => [slot, '']));
    const add = (set, slot) => { if (SET_IDS.includes(set) && SET_SLOTS.includes(slot) && !sigils[set].includes(slot)) sigils[set].push(slot); };
    for (const i of [...Object.values(h.gear ?? {}), ...(h.bag ?? [])]) if (i?.set) add(i.set, i.slot);
    for (const id of h.wardrobe ?? []) { const l = lookFrom(id); if (l?.set) add(l.set, l.slot); }
    for (const slot of SET_SLOTS) { const i = h.gear?.[slot]; if (i?.set && sigils[i.set]?.includes(slot)) carry[slot] = i.set; }
    Object.assign(h, { sigils, carry });
    if (h.stats) h.stats.sigils = 0;
  },
  // Version 22 (the highest power in the Hall): none kept yet; `migrate` works them out from the cleaned save (js/legacy.js recallPeaks).
  21(save) {
    for (const l of save.hall ?? []) if (l) Object.assign(l, { peak: 0, peakLeast: true });
    if (save.hero) save.hero.peak = 0;
  },
  // version 23, the vows: nobody has sworn one
  22(save) {
    for (const l of save.hall ?? []) if (l) l.vows = [];
    if (save.hero) save.hero.vows = [];
  },
  // version 24, errands: nobody has been sent on one
  23(save) {
    if (save.hero) Object.assign(save.hero, { errands: [], sent: {} });
  },
  // version 25, treasure maps: no map, and nothing dug up
  24(save) {
    Object.assign(save, { map: null, maps: 0, cabinet: [] });
    if (save.activity) save.activity.home = null;
  },
  // version 26, crafting: nothing made yet; the best found for each slot is the best of what is worn and carried (`tidyHero`)
  25(save) {
    if (save.hero) Object.assign(save.hero, { best: {}, craftDay: 0 });
  },
};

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
  out.cabinet = out.cabinet.filter((x, i, all) => all.findIndex((y) => y.id === x.id) === i); // each treasure once
  if (out.hero) { giveLooks(out); tidyHero(out); }
  else out.activity = FIELDS.fields.activity.make();
  tidyMap(out);
  tidyHonours(out);
  nameMythics(out);
  if (raw.version < 18) recall(out);
  if (raw.version < 22) recallPeaks(out);
  out.chronicle = out.chronicle.map((l) => trimLine(l));
  return out;
}

// Every Mythic weapon carries its class's name (Rob, after the Sigils): one found before then, with an ordinary weapon's name,
// takes the name of the class of its hero's line that fights with its family, the living hero's and every legend's in the Hall.
function nameMythics(save) {
  const name = (cls, items) => { for (const i of items) if (i && isMythic(i) && !MYTHIC_NAME_SET.has(i.name)) i.name = mythicName(cls, i.kind); };
  if (save.hero) name(save.hero.cls, [...Object.values(save.hero.gear), ...save.hero.bag]);
  for (const l of save.hall) name(l.cls, l.case);
}

// A map marks a zone, always among those it may be; a dig needs a map.
function tidyMap(save) {
  const m = save.map;
  if (m) {
    m.zones = Object.keys(ZONE_BY_ID).filter((id) => m.zones.includes(id));
    if (!m.zones.includes(m.zone) || m.pieces < 1) save.map = null;
  }
  if (save.activity.kind === 'dig' && !save.map) Object.assign(save.activity, { kind: 'camp', home: null });
}

// Each achievement earned once, and only an earned one's title shown; the Bestiary's lists in the book's order, each entry once.
function tidyHonours(save) {
  save.earned = save.earned.filter((x, i, all) => all.findIndex((y) => y.id === x.id) === i);
  if (save.hero?.title && !isEarned(save, save.hero.title)) save.hero.title = '';
  save.book.met = BOOK_ENCOUNTERS.filter((id) => save.book.met.includes(id));
  for (const id of BOOK_SETS) save.book.sets[id] = SET_SLOTS.filter((slot) => save.book.sets[id].includes(slot));
}

// Skills only in the trees of the hero's line; a fork picked only from rank 3 (a rank 3 or more with none picked goes back
// to 2); and a tree with more spent in it than it has earned (its own points and the free ones past level 60), or a move
// or capstone taken before its tree had the points to open it, is unlearned (its points wait to be spent again).
function tidySkills(h) {
  const trees = treesOf(h);
  for (const id of SKILL_IDS) {
    const s = SKILLS[id];
    if (!trees.includes(s.tree)) h.skills[id] = 0;
    if (s.kind !== 'branch') continue;
    if (h.skills[id] >= FORK_AT && !h.forks[id]) h.skills[id] = FORK_AT - 1;
    if (h.skills[id] < FORK_AT) h.forks[id] = '';
  }
  const free = treeTier(h.cls) === 2 ? freeEarned(h.level) : 0; // the free points past level 60, for any tree
  const unlearn = (tree) => { for (const id of SKILL_IDS.filter((x) => SKILLS[x].tree === tree)) { h.skills[id] = 0; if (SKILLS[id].kind === 'branch') h.forks[id] = ''; } };
  for (const tree of trees) {
    const ids = SKILL_IDS.filter((id) => SKILLS[id].tree === tree);
    const branches = ids.filter((id) => SKILLS[id].kind === 'branch').reduce((n, id) => n + h.skills[id], 0);
    const bad = spentIn(h, tree) > Math.min(ownPoints(h.level, treeTier(tree)) + free, treeSize(tree))
      || ids.some((id) => SKILLS[id].kind === 'move' && h.skills[id] && branches < MOVE_POINTS)
      || ids.some((id) => SKILLS[id].kind === 'capstone' && h.skills[id] && spentIn(h, tree) - 1 < CAPSTONE_POINTS);
    if (bad) unlearn(tree);
  }
  // more free points used across the trees than were earned: the trees over their own points are unlearned
  const over = (tree) => spentIn(h, tree) > ownPoints(h.level, treeTier(tree));
  if (trees.reduce((n, tree) => n + Math.max(0, spentIn(h, tree) - ownPoints(h.level, treeTier(tree))), 0) > free) trees.filter(over).forEach(unlearn);
}

// What the field kinds cannot check alone.
function tidyHero(save) {
  const h = save.hero;
  const race = RACES[h.race];
  if (!race.builds.some((b) => b.id === h.build)) h.build = race.builds[0].id;
  if (!race.skins.includes(h.skin)) h.skin = race.skins[0];
  if (!race.builds.find((b) => b.id === h.build).beard) h.beard = null;
  if (!race.tail) h.tail = false;
  if (h.ending > h.chapters) h.ending = 0; // only a finished chapter's ending can wait to be seen
  h.hired = [...new Set(h.hired)]; // each companion hired once; only one of them goes along
  if (h.companion && !(h.companion === 'rival' ? h.rival.fate === 'spared' : h.hired.includes(h.companion))) h.companion = null;
  h.errands = h.errands.filter((x, i, all) => h.hired.includes(x.who) && all.findIndex((y) => y.who === x.who) === i); // each hired companion on one errand
  tidyErrands(save);
  if (h.errands.some((x) => x.who === h.companion && x.until > save.clock)) h.companion = null; // nobody away goes along
  // a rival not met has no story yet; one met has a zone the hero has reached
  if (h.rival.given < 0) Object.assign(h.rival, { family: 0, epithet: 0, story: 0, zone: START_ZONE, defeats: 0, back: 0, told: false, fate: '', haul: { xp: 0, gold: 0 } });
  if (h.level < ZONE_BY_ID[h.rival.zone].level) h.rival.zone = START_ZONE;
  if (h.rival.fate === 'choose' && h.rival.defeats < NEMESIS.reckoning) h.rival.fate = '';
  h.vows = h.vows.filter((v, i, all) => all.findIndex((x) => x.id === v.id) === i); // each vow once
  tidySkills(h);
  // only a worn piece can be sealed (one in the bag is opened); a look shown must be one kept that the hero may show
  for (const i of h.bag) Object.assign(i, { sealed: null, veil: null });
  for (const i of Object.values(h.gear)) if (i && !i.sealed) i.veil = null;
  // a set piece is armour of a style, Epic or Legendary (a veil's set look the same)
  const setOk = (x) => SET_SLOTS.includes(x.slot) && x.rarity >= SET_RARITIES[0] && x.rarity <= SET_RARITIES[1] && STYLE_IDS.includes(x.kind);
  for (const i of [...Object.values(h.gear).filter(Boolean), ...h.bag]) {
    if (i.set && !setOk(i)) i.set = null;
    if (i.veil?.set && !setOk({ ...i.veil, slot: i.slot })) i.veil.set = null;
  }
  // rebirth (Phase 7, step 2): three different boons offered, or none rolled yet; the look left to the hero is in their wardrobe
  h.offer = [...new Set(h.offer)];
  if (h.offer.length !== BOON_OFFER) h.offer = [];
  if (!campaignDone(h)) h.nextArc = ''; // drawn only once this hero's own story is told
  if (h.kept && !h.wardrobe.includes(h.kept)) h.wardrobe.push(h.kept);
  tidyShow(h);
  // the Sigil Book: each slot once, in order; a sigil carried only if it is drawn
  for (const id of SET_IDS) h.sigils[id] = SET_SLOTS.filter((slot) => h.sigils[id].includes(slot));
  for (const slot of SET_SLOTS) if (h.carry[slot] && !h.sigils[h.carry[slot]].includes(slot)) h.carry[slot] = '';
  for (const i of [...Object.values(h.gear).filter(Boolean), ...h.bag]) noteBest(h, i); // whatever the hero has, they have found
  // ids stay unique and below the counter
  const ids = new Set();
  const all = [...Object.values(h.gear).filter(Boolean), ...h.bag];
  for (const i of all) { if (ids.has(i.id)) i.id = ++h.nextItem; ids.add(i.id); }
  h.nextItem = Math.max(h.nextItem, ...ids, 0);
  // a questing session in a zone the hero has not reached is ended
  const a = save.activity;
  if (h.level < ZONE_BY_ID[a.zone].level) Object.assign(a, { kind: 'camp', zone: START_ZONE });
  if (a.kind === 'quest' && a.secs >= SESSION) a.kind = 'camp';
  // a run that cannot be carried on (no run, or rooms that do not match it) ends, keeping what was banked; so does
  // a rest of no length
  const base = RUN_BY_ID[a.run];
  const run = base && (a.tier === 0 || (canAscend(base) && a.tier < ASCENDED.length) || (isWorldBoss(base) && base.endless)) ? runFor(a.run, a.tier) : null;
  const rooms = !run ? 0 : isEndless(run) ? a.until : roomsOf(run).length;
  const sound = run && (!isEndless(run) || (a.until >= run.shortest && a.tier === 0));
  if (a.kind === 'run' && base?.type === 'chapter' && chapterState(h, base) !== 'next') a.kind = 'camp'; // not the chapter this hero is at
  if (a.kind === 'run' && (!sound || a.traits.length !== rooms || a.room >= rooms || a.share < 1)) a.kind = 'camp';
  if (a.kind !== 'run') { a.tier = 0; a.until = 0; }
  if (a.kind === 'rest' && a.restFor < 1) a.kind = 'camp';
  if (a.kind !== 'run') a.run = null;
  // a fight that cannot be carried on ends (nothing banked is lost but the purse)
  if (a.kind === 'arena' && (a.fight < 1 || a.power < 1)) a.kind = 'camp';
  if (a.kind !== 'arena') Object.assign(a, { fight: 0, foe: 0, word: 0 });
  // a duel that cannot be carried on ends (nothing is lost: a duel's pay comes at its end)
  if (a.kind === 'duel' && (h.rival.given < 0 || h.rival.fate || a.duelFor < 1 || a.power < 1 || a.rival < 1)) a.kind = 'camp';
  if (a.kind !== 'duel') Object.assign(a, { rival: 0, duelFor: 0 });
  if (a.kind !== 'dig' || (a.home && h.level < ZONE_BY_ID[a.home].level)) a.home = null;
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
