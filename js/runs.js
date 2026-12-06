// Runs in stages: the rules every part of the game shares (the simulation, the run card, the checks and the
// simulator). Nothing here touches the page, the clock or the dice; it only works numbers out from the save.
// Design doc, Runs in stages; the numbers are Rob's Phase 3 decisions (CLAUDE.md).
//
// A run is rooms in a fixed order and a boss. Fight and Trap rooms and the boss each roll; the first failure ends
// the run and the hero keeps what was banked. Treasure and Shrine rooms have no roll.
//   A roll fails with chance (difficulty / power)^4.5: failure halves for about 17% more power. The boss fails twice
//   as often as a room. An answered trait makes a room's failure 0.81 times as likely, about 5 points on a run.
//   Every roll succeeds between 5% and 99% of the time.
//   Power is 10 + 5 x level + everything worn, times the race's bonus (Elf magical, Orc martial: 1.1).
//   Power past what the hardest roll needs for 99% (surplus) makes the run faster and injuries less likely.
// Pay: twice the dungeon zone's questing XP an hour for the run's length, gold one twentieth of the XP. The Fight
// rooms bank 40% between them; the boss pays the other 60%, the rest of the drops and the renown.

import { DUNGEON_BY_ID } from '../data/dungeons.js';
import { ZONE_BY_ID } from '../data/zones.js';
import { RACE_BONUS, START_CLASSES } from '../data/heroes.js';
import { bonuses, startClassOf } from './rules.js';

export const STEEP = 4.5;
export const ROLL_MIN = 0.05;
export const ROLL_MAX = 0.99;
export const BOSS_FAIL = 2;
export const ANSWERED = 0.81;
export const ROOM_SHARE = 0.4;
export const PAY_RATE = { dungeon: 2 }; // times questing XP an hour while running (Realmwalker; raids 2.5, chapters 3 later)
export const INJURY_ON_FAIL = 0.6; // a failed Fight or boss
export const INJURY_ON_TRAP = 1; // a failed Trap always wounds
export const MAX_INJURIES = 2; // two, and the hero must rest
export const REST_ONE = 4 * 3600; // a rest of four hours heals one injury
export const REST_BOTH = 6 * 3600; // six heal both
export const FLOOR = 0.5; // rest time and injury chance never below half their base (doc, Economy)
export const ESCORT_LEVEL = 5; // a Warden escort answers one trait from level 5, until companions (Phase 4)
export const BLESSINGS = ['mending', 'fortune', 'wisdom']; // a Shrine offers two of these for the rest of the run
export const WISDOM = 1.25; // the blessing of wisdom: the rest of the run's XP

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const runOf = (id) => DUNGEON_BY_ID[id];
export const isRolled = (room) => room.kind === 'fight' || room.kind === 'trap' || room.kind === 'boss';

// The run's rooms with the boss last, as the simulation walks them.
export const roomsOf = (d) => [...d.rooms, { kind: 'boss', name: d.boss.room }];

// ----- the hero ----------------------------------------------------------------------------------------------
export function gearPower(hero) {
  let sum = 0;
  for (const item of Object.values(hero.gear)) if (item) sum += item.power;
  return sum;
}
export const runPower = (hero) => Math.round((10 + 5 * hero.level + gearPower(hero)) * bonuses(hero).power);

// The traits the hero answers, and who answers each of a run's traits: the hero's class, then the Warden escort
// (from level 5) for the first trait the class does not answer.
export function answers(hero, d) {
  const out = {};
  const own = START_CLASSES[startClassOf(hero.cls)]?.answers;
  for (const t of d.traits) if (t === own) out[t] = 'class';
  if (hero.level >= ESCORT_LEVEL) {
    const left = d.traits.find((t) => !out[t]);
    if (left) out[left] = 'escort';
  }
  return out;
}

// ----- rolls -----------------------------------------------------------------------------------------------------
export function rollChance(d, power, kind, answered) {
  const fail = Math.pow(d.difficulty / Math.max(1, power), STEEP) * (kind === 'boss' ? BOSS_FAIL : 1) * (answered ? ANSWERED : 1);
  return clamp(1 - fail, ROLL_MIN, ROLL_MAX);
}

// The traits a room may carry, each as likely: the boss carries the first; in a one-trait run every room does.
export const traitsFor = (d, room) => (room.kind === 'boss' ? [d.traits[0]] : d.traits);

// Each rolled room's chance, given what is answered: `known` is the room's trait when it has been rolled already
// (a run under way), else the chance is the average over the traits the room may carry.
export function roomChances(d, power, answered, known = null) {
  return roomsOf(d).map((room, i) => {
    if (!isRolled(room)) return null;
    const ts = known?.[i] ? [known[i]] : traitsFor(d, room);
    const each = ts.map((t) => rollChance(d, power, room.kind, !!answered[t]));
    return { mean: each.reduce((a, b) => a + b, 0) / each.length, each };
  });
}

// The chance of clearing the whole run from room `from` on. Halfling luck: once a run (unless used), a failed room
// is rolled again at half its chance.
export function clearFrom(chances, lucky, from = 0) {
  const rest = chances.slice(from).filter(Boolean);
  const all = rest.reduce((a, c) => a * c.mean, 1);
  if (!lucky) return all;
  let extra = 0;
  rest.forEach((c, j) => {
    const others = rest.reduce((a, o, i) => (i === j ? a : a * o.mean), 1);
    const saved = c.each.reduce((a, p) => a + (1 - p) * (p / 2), 0) / c.each.length;
    extra += saved * others;
  });
  return all + extra;
}

export const isLucky = (hero) => hero.race === 'halfling';

// The headline: this hero's chance to clear the run, as the run card shows it.
export function clearChance(hero, d, power = runPower(hero)) {
  return clearFrom(roomChances(d, power, answers(hero, d)), isLucky(hero));
}

// ----- surplus, injuries, rest ---------------------------------------------------------------------------------
// The power at which even an unanswered boss succeeds 99% of the time; power past it is surplus.
export const capRatio = () => Math.pow(BOSS_FAIL / (1 - ROLL_MAX), 1 / STEEP);
export const surplus = (d, power) => Math.max(1, power / d.difficulty / capRatio());
export const speedOf = (s) => Math.max(0.5, 1 - 0.2 * Math.log2(s)); // Realmwalker's: 20% faster for each doubling
export const safetyOf = (s) => Math.max(0.25, 1 - 0.25 * Math.log2(s)); // 25% fewer wounds for each doubling

// Everything that makes injuries less likely, together, never below half (Dwarf, Squire, surplus, a blessing).
export function injuryMult(hero, d, power, blessing = null) {
  const race = RACE_BONUS[hero.race]?.injury ?? 1;
  const perk = START_CLASSES[startClassOf(hero.cls)]?.perk?.injury ?? 1;
  const bless = blessing === 'mending' ? 0.5 : 1;
  return Math.max(FLOOR, race * perk * safetyOf(surplus(d, power)) * bless);
}
export const injuryChance = (hero, d, power, kind, blessing = null) =>
  (kind === 'trap' ? INJURY_ON_TRAP : INJURY_ON_FAIL) * injuryMult(hero, d, power, blessing);

// How long a rest takes to heal `injuries` (one: four hours, two: six), shortened by the Elf, never below half.
export function restSeconds(hero, injuries) {
  const base = injuries >= 2 ? REST_BOTH : REST_ONE;
  const mult = Math.max(FLOOR, RACE_BONUS[hero.race]?.rest ?? 1);
  return Math.round(base * mult);
}

// ----- length and pay --------------------------------------------------------------------------------------------
// Seconds in one share of the run: each room takes one share, the boss two. Surplus makes them shorter.
export function shareSeconds(d, power) {
  const shares = d.rooms.length + 2;
  return Math.max(1, Math.round((d.minutes * 60 * speedOf(surplus(d, power))) / shares));
}
export const roomSeconds = (share, room) => share * (room.kind === 'boss' ? 2 : 1);
export const runSeconds = (d, power) => shareSeconds(d, power) * (d.rooms.length + 2);

// A clear's whole pay before the hero's bonuses: XP, gold, renown.
export function runPay(d, hero = null) {
  const zone = ZONE_BY_ID[d.zone];
  const xp = PAY_RATE.dungeon * zone.xpPerHour * (d.minutes / 60);
  const b = hero ? bonuses(hero) : { xp: 1, gold: 1 };
  return { xp: Math.round(xp * b.xp), gold: Math.round((xp / 20) * b.gold), renown: renownFor(d) };
}
// Renown grows with the run: paid by its level and its length (doc, Economy), 6 an hour at level 0 and a quarter
// more for each level.
export const renownFor = (d) => Math.max(1, Math.round((d.minutes / 60) * (6 + d.level / 4)));

// What each Fight room banks, and what the boss pays: the Fight rooms share 40% of the run's XP and gold.
export function shares(d, hero) {
  const pay = runPay(d, hero);
  const fights = d.rooms.filter((r) => r.kind === 'fight').length;
  const room = { xp: Math.floor((pay.xp * ROOM_SHARE) / Math.max(1, fights)), gold: Math.floor((pay.gold * ROOM_SHARE) / Math.max(1, fights)) };
  const boss = { xp: pay.xp - room.xp * fights, gold: pay.gold - room.gold * fights, renown: pay.renown };
  return { room, boss, pay };
}
export const bossDrops = (d) => Math.max(1, d.drops - d.rooms.filter((r) => r.kind === 'treasure').length);

// ----- telling -----------------------------------------------------------------------------------------------------
export const isBeaten = (save, d) => save.beaten.includes(d.id);
// The boss as the game may tell it: by name once beaten on this save, veiled until then.
export const bossLabel = (save, d) => (isBeaten(save, d) ? d.boss.name : d.boss.veil);
export const canRun = (hero, d) => hero.level >= d.level;
