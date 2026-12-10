// Runs in stages: the rules every part of the game shares (the simulation, the run card, the checks and the
// simulator). Nothing here touches the page, the clock or the dice; it only works numbers out from the save.
// Design doc, Runs in stages; the numbers are Rob's Phase 3 decisions (CLAUDE.md).
//
// A run is rooms in a fixed order and a boss. Fight and Trap rooms and the boss each roll; the first failure ends
// the run and the hero keeps what was banked. Treasure and Shrine rooms have no roll.
//   A roll fails with chance (difficulty / power)^4.5: failure halves for about 17% more power. The boss fails twice
//   as often as a room. An answered trait makes a room's failure 0.81 times as likely, about 5 points on a run.
//   Every roll succeeds between 5% and 99% of the time.
//   Power is 10 + 5 x level + everything worn, times the race's bonus (Elf magical, Orc martial: 1.1), the class's
//   (an evolved class, Phase 4) and a Striker companion's (Phase 4, step 3; js/guild.js).
//   Power past what the hardest roll needs for 99% (surplus) makes the run faster and injuries less likely.
// Pay: for the run's length, twice (a dungeon), two and a half times (a raid) or three times (a campaign chapter) the
// questing XP an hour of the best zone open at the run's level, gold one twentieth of the XP. The Fight rooms bank 40% between them; the boss pays the
// other 60%, the rest of the drops and the renown.
// The approach (doc, The approach setting; step 3): Cautious is slower and wounds less on a failed roll; Bold is faster
// and wounds more. It never changes the odds. Each run's loot under each (its XP and gold) is set by the simulator so
// the three pay the same an hour for the typical hero at the run's level once the rest injuries force is counted
// (`loot` in data/dungeons.js, from `node tools/simulate.mjs tune`): rest weighs more on a short dungeon than on a
// long raid, so no one number would do for every run.
// Ascended tiers (step 5; doc: "three harder replays of cleared content"): a dungeon or raid this hero has cleared can be
// played again at Ascended I, then II, then III, each opened by clearing the one before. Realmwalker's numbers (Rob's
// Phase 3 decisions): 1.4, 2 and 2.8 times as hard; 2, 4 and 8 times the XP and gold; 1.5, 2 and 3 times the renown;
// finds one, two and three tiers better; injuries 1.25, 1.5 and 1.8 times as likely. Every tier adds a room before the
// boss (each run's `deeper` rooms, each a share of the run's length), and the first adds a second trait to a one-trait
// run. An Ascended run is a copy of the run with those numbers (`ascend`), so every rule below plays it unchanged.
// The Forgotten Beyond (step 5): an endless run with a hidden length, no boss and no approach; see data/dungeons.js.

import { RUN_BY_ID } from '../data/dungeons.js';
import { STORIES, STORY_BY_ID } from '../data/stories.js';
import { CAMPAIGN } from '../data/campaign.js';
import { ZONES } from '../data/zones.js';
import { RACE_BONUS } from '../data/heroes.js';
import { bonuses, classAnswers } from './rules.js';
import { companionIn, roleOf, answersOf } from './guild.js';
import { setAnswers, setHome } from './sets.js';
import { fxOf, fits } from './skills.js';
import { COMPANIONS } from '../data/companions.js';
import { WORLD_BOSS, WORLD_RUNS } from '../data/bosses.js';
import { keepFx } from './stronghold.js';

export const STEEP = 4.5;
export const ROLL_MIN = 0.05;
export const ROLL_MAX = 0.99;
export const BOSS_FAIL = 2;
export const ANSWERED = 0.81;
export const ROOM_SHARE = 0.4;
export const PAY_RATE = { dungeon: 2, raid: 2.5, chapter: 3, beyond: 1.2 }; // times questing XP an hour while running (Realmwalker's)
export const INJURY_ON_FAIL = 0.6; // a failed Fight or boss
export const INJURY_ON_TRAP = 1; // a failed Trap always wounds
export const MAX_INJURIES = 2; // two, and the hero must rest
export const REST_ONE = 4 * 3600; // a rest of four hours heals one injury
export const REST_BOTH = 6 * 3600; // six heal both
export const FLOOR = 0.5; // rest time and injury chance never below half their base (doc, Economy)
export const ESCORT_LEVEL = 5; // a chapter's story companion answers one trait from level 5 (as the Warden escort did before Phase 4)
export const BLESSINGS = ['mending', 'fortune', 'wisdom']; // a Shrine offers two of these for the rest of the run
export const WISDOM = 1.25; // the blessing of wisdom: the rest of the run's XP and gold (XP alone until Phase 4, step 5)
// The approaches: the run's length and the injury chance on a failed roll, each times this (and the run's loot).
export const APPROACHES = {
  cautious: { name: 'Cautious', length: 1.1, injury: 0.5 },
  steady: { name: 'Steady', length: 1, injury: 1 },
  bold: { name: 'Bold', length: 0.9, injury: 1.6 },
};
export const lootOf = (d, approach = 'steady') => (approach === 'steady' ? 1 : d.loot?.[approach] ?? 1);
export const APPROACH_IDS = Object.keys(APPROACHES);
const approachOf = (id) => APPROACHES[id] ?? APPROACHES.steady;

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const runOf = (id) => RUN_BY_ID[id];
export const isRolled = (room) => room.kind === 'fight' || room.kind === 'trap' || room.kind === 'boss';
export const isEndless = (d) => d.type === 'beyond';
// A World Boss (Phase 6, step 5): every phase rolled like a boss room, the last its climax.
export const isWorldBoss = (d) => d?.type === 'worldboss';

// The run's rooms with the boss last, as the simulation walks them (the Forgotten Beyond: its places, no boss; an
// expedition walks the first of them, as many as its hidden length).
export const roomsOf = (d) => (isEndless(d) ? d.rooms : [...d.rooms, { kind: 'boss', name: d.boss.room }]);

// ----- Ascended tiers ------------------------------------------------------------------------------------------
// Realmwalker's numbers, but for the pay: an Ascended tier pays XP and gold as a run of its kind would at the level its
// difficulty matches (`paysLike` in data/dungeons.js, set by the simulator), not 2, 4 and 8 times the run's own pay,
// which let the old runs' upper tiers pay far more than going on (Rob, after step 5).
export const ASCENDED = [
  null,
  { name: 'Ascended I', difficulty: 1.4, renown: 1.5, tier: 1, injury: 1.25 },
  { name: 'Ascended II', difficulty: 2, renown: 2, tier: 2, injury: 1.5 },
  { name: 'Ascended III', difficulty: 2.8, renown: 3, tier: 3, injury: 1.8 },
];
export const TIERS = [0, 1, 2, 3];
const DEEPER_KINDS = ['fight', 'trap', 'fight'];
export const canAscend = (d) => d.type === 'dungeon' || d.type === 'raid';
const ascended = new Map();
// The run at an Ascended tier (0: as it is): harder, a room longer for each tier, paid as a run of the level it matches,
// its finds better.
export function ascend(d, t = 0) {
  if (t && isWorldBoss(d) && d.endless) return regrown(d, t);
  if (!t || !d || !canAscend(d)) return d;
  const key = `${d.id}:${t}`;
  if (!ascended.has(key)) {
    const A = ASCENDED[t], shares = d.rooms.length + 2;
    ascended.set(key, {
      ...d, base: d, ascended: t, name: `${d.name}, ${A.name}`,
      difficulty: d.difficulty * A.difficulty,
      minutes: Math.round((d.minutes * (shares + t)) / shares),
      traits: d.traits.length === 1 && d.ascendTrait ? [...d.traits, d.ascendTrait] : d.traits,
      rooms: [...d.rooms, ...d.deeper.slice(0, t).map((name, i) => ({ kind: DEEPER_KINDS[i], name }))],
      tier: d.tier + A.tier, payLevel: Math.max(d.level, d.paysLike?.[t - 1] ?? d.level), renownMult: A.renown, injury: A.injury,
    });
  }
  return ascended.get(key);
}
// The endless rung felled `kills` times: 5% harder for each, paying 5% more XP and renown (Realmwalker's). The activity keeps the
// count it was fought at in `tier`, so its terms are fixed as it starts.
function regrown(d, kills) {
  const key = `${d.id}:${kills}`;
  if (!ascended.has(key)) {
    const m = Math.pow(WORLD_BOSS.endless, kills);
    ascended.set(key, { ...d, kills, difficulty: Math.round(d.difficulty * m * 100) / 100, xp: Math.round(d.xp * m), renown: Math.round(d.renown * m) });
  }
  return ascended.get(key);
}
// The run as an event or the activity names it: its id and its Ascended tier.
export const runFor = (id, t = 0) => ascend(RUN_BY_ID[id], t ?? 0);
export const playing = (a) => runFor(a.run, a.tier);
// How far this hero has taken a run: 0 never cleared, 1 cleared, 2 to 4 Ascended I to III cleared. Tier t is open once
// the run is cleared at the tier before it.
export const ascentsOf = (hero, d) => hero.ascents?.[d.id] ?? 0;
export const tierOpen = (hero, d, t) => t === 0 || (canAscend(d) && ascentsOf(hero, d) >= t) || (isWorldBoss(d) && d.endless && t === (hero.endless ?? 0));

// ----- the hero ----------------------------------------------------------------------------------------------
export function gearPower(hero) {
  let sum = 0;
  for (const item of Object.values(hero.gear)) if (item) sum += item.power;
  return sum;
}
// The hero's power going into run `d` (with no run named: into a dungeon), with a Striker companion's share; a campaign
// chapter's story companion adds none.
// The Warlord's Warband adds its power in raids; a full set its own in its own run (js/sets.js setHome).
export const runPower = (hero, d = null) => Math.round((10 + 5 * hero.level + gearPower(hero)) * bonuses(hero).power * roleOf(hero, d).power * (d?.type === 'raid' ? 1 + fxOf(hero).raid : 1) * setHome(hero, d));

// The traits the hero answers, and who answers each of a run's traits: the hero's class (its current class only: one
// trait, two from level 40), then the companion in the slot, who answers their own trait if the class does not (the same
// trait never counts twice). In a campaign chapter the chapter's story companion (from level 5) answers the first trait
// the class does not, as the Warden escort did. Two pieces of a set answer its trait, everywhere (Phase 5, step 5): after the
// companion in a dungeon, a raid or the Forgotten Beyond, before a chapter's story companion, who then takes the next.
export function answers(hero, d) {
  const out = {};
  const own = [...classAnswers(hero.cls), ...fxOf(hero).answers]; // the Paladin's Aura of Devotion answers Armoured too
  for (const t of d.traits) if (own.includes(t)) out[t] = 'class';
  const sets = setAnswers(hero);
  if (d.type === 'chapter') {
    for (const t of d.traits) if (!out[t] && sets.includes(t)) out[t] = 'set';
    const left = hero.level >= ESCORT_LEVEL && d.traits.find((t) => !out[t]);
    if (left) out[left] = 'escort';
    return out;
  }
  const c = companionIn(hero, d);
  for (const t of c ? answersOf(hero, c) : []) if (d.traits.includes(t) && !out[t]) out[t] = 'companion'; // a spared rival answers two
  for (const t of d.traits) if (!out[t] && sets.includes(t)) out[t] = 'set';
  return out;
}

// ----- rolls -----------------------------------------------------------------------------------------------------
// `k` (a hero's skills in this room, `skillRoom`): `mult` their power here; `killShot` the boss fails no more often than a
// room; `twice` a Trap rolled twice, passing if either roll does.
export function rollChance(d, power, kind, answered, k = null) {
  // a World Boss's phases are rolled like its climax (Kill Shot works on the climax alone)
  const bossy = kind === 'boss' ? !k?.killShot : isWorldBoss(d) && kind === 'fight';
  const fail = Math.pow(d.difficulty / Math.max(1, power * (k?.mult ?? 1)), STEEP) * (bossy ? BOSS_FAIL : 1) * (answered ? ANSWERED : 1);
  const p = clamp(1 - fail, ROLL_MIN, ROLL_MAX);
  return kind === 'trap' && k?.twice ? 1 - (1 - p) * (1 - p) : p;
}

// A hero's skills in room `i` of run `d` with trait `trait` (Phase 4, step 4): power in that kind of room, against that
// trait, in the first room (Dragon's Charge, Pounce), in the room after the first Fight room (Raise the Fallen); the
// Sharpshooter's Kill Shot and the Shadowdancer's Shadowmeld. Null for a hero with none.
export function skillRoom(hero, d, i, kind, trait) {
  const fx = fxOf(hero);
  if (!fx.moves.length && !hasPassives(fx)) return null;
  const rooms = roomsOf(d);
  const firstFight = rooms.findIndex((r) => r.kind === 'fight');
  const raised = fx.raise && firstFight >= 0 && i === firstFight + 1 ? fx.raise : 0;
  const mult = 1 + (fx[kind] ?? 0) + (fx.vs[trait] ?? 0) + (i === 0 ? fx.first : 0) + raised;
  return { mult, killShot: fx.killShot, twice: fx.trapTwice };
}
const hasPassives = (fx) => fx.fight || fx.trap || fx.boss || Object.keys(fx.vs).length;
// Room `i`'s chance for this hero with the power they went in with.
export const heroRoll = (hero, d, power, i, kind, trait) => rollChance(d, power, kind, !!answers(hero, d)[trait], skillRoom(hero, d, i, kind, trait));

// The traits a room may carry, each as likely: the boss carries the first; in a one-trait run every room does.
// A World Boss's climax carries either of its traits, as its other phases do.
export const traitsFor = (d, room) => (room.kind === 'boss' && !isWorldBoss(d) ? [d.traits[0]] : d.traits);

// Each rolled room's chance, given what is answered: `known` is the room's trait when it has been rolled already
// (a run under way), else the chance is the average over the traits the room may carry. `hero`: their skills too.
export function roomChances(d, power, answered, known = null, hero = null) {
  return roomsOf(d).map((room, i) => {
    if (!isRolled(room)) return null;
    const ts = known?.[i] ? [known[i]] : traitsFor(d, room);
    const each = ts.map((t) => rollChance(d, power, room.kind, !!answered[t], hero ? skillRoom(hero, d, i, room.kind, t) : null));
    return { mean: each.reduce((a, b) => a + b, 0) / each.length, each, ts, kind: room.kind };
  });
}

// The chance of clearing the whole run from room `from` on. Halfling luck: once a run (unless used), a failed room
// is rolled again at half its chance. `rerolls`: a hero's moves that roll a failed room again, once a run each, tried
// first in their order (js/skills.js), those already used this run marked in `used` (bits by the tier of their tree).
export function clearFrom(chances, lucky, from = 0, rerolls = [], used = 0) {
  const rest = chances.slice(from).filter(Boolean);
  if (!rerolls.length) {
    // no moves: every room passed, or one failed room saved by Halfling luck
    const all = rest.reduce((a, c) => a * c.mean, 1);
    if (!lucky) return all;
    let extra = 0;
    rest.forEach((c, j) => {
      const others = rest.reduce((a, o, i) => (i === j ? a : a * o.mean), 1);
      extra += (c.each.reduce((a, p) => a + (1 - p) * (p / 2), 0) / c.each.length) * others;
    });
    return all + extra;
  }
  // the chance of being here with each set of rerolls still to use (bit n: reroll n used) and luck still to use
  let states = new Map([[key(0, lucky), 1]]);
  const left = rerolls.map((r) => !(used & (1 << r.tier)));
  for (const c of rest) {
    const next = new Map();
    const put = (k, w) => next.set(k, (next.get(k) ?? 0) + w);
    for (const [k, w] of states) {
      const [mask, luck] = unkey(k);
      c.each.forEach((p, j) => {
        const q = w / c.each.length;
        put(k, q * p);
        let failing = q * (1 - p), m = mask;
        rerolls.forEach((r, n) => {
          if (!left[n] || m & (1 << n) || !fits(r, c.kind, c.ts[j])) return;
          m |= 1 << n;
          put(key(m, luck), failing * p * r.frac);
          failing *= 1 - p * r.frac;
        });
        if (luck) put(key(m, false), failing * (p / 2));
      });
    }
    states = next;
  }
  let sum = 0;
  for (const w of states.values()) sum += w;
  return sum;
}
const key = (mask, luck) => `${mask}:${luck ? 1 : 0}`;
const unkey = (k) => { const [m, l] = k.split(':'); return [Number(m), l === '1']; };

export const isLucky = (hero) => hero.race === 'halfling';

// The chance to clear a run; for the Forgotten Beyond, to come back whole from an expedition of `places` places, or
// (by default) the average over every length it may have, each as likely.
export function oddsOf(d, power, answered, lucky = false, places = null, hero = null) {
  const chances = roomChances(d, power, answered, null, hero);
  const rerolls = hero ? fxOf(hero).rerolls : [];
  if (!isEndless(d)) return clearFrom(chances, lucky, 0, rerolls);
  if (places) return clearFrom(chances.slice(0, places), lucky, 0, rerolls);
  let sum = 0;
  for (let n = d.shortest; n <= d.longest; n++) sum += clearFrom(chances.slice(0, n), lucky, 0, rerolls);
  return sum / (d.longest - d.shortest + 1);
}

// The headline: this hero's chance to clear the run, as the run card shows it, their skills counted exactly.
export function clearChance(hero, d, power = runPower(hero, d), places = null) {
  return oddsOf(d, power, answers(hero, d), isLucky(hero), places, hero);
}

// ----- the Forgotten Beyond --------------------------------------------------------------------------------------
// The chance of a Mythic weapon on coming back whole from `places` places: 5% after the shortest expedition (half an
// hour) to 75% after the longest (six hours), growing with each place (Realmwalker's). Nothing Mythic otherwise.
export const MYTHIC_LOW = 0.05;
export const MYTHIC_HIGH = 0.75;
export const mythicChance = (d, places) =>
  Math.min(MYTHIC_HIGH, Math.max(MYTHIC_LOW, MYTHIC_LOW + ((MYTHIC_HIGH - MYTHIC_LOW) * (places - d.shortest)) / (d.longest - d.shortest)));

// ----- surplus, injuries, rest ---------------------------------------------------------------------------------
// The power at which even an unanswered boss succeeds 99% of the time; power past it is surplus.
export const capRatio = () => Math.pow(BOSS_FAIL / (1 - ROLL_MAX), 1 / STEEP);
export const surplus = (d, power) => Math.max(1, power / d.difficulty / capRatio());
export const speedOf = (s) => Math.max(0.5, 1 - 0.2 * Math.log2(s)); // Realmwalker's: 20% faster for each doubling
export const safetyOf = (s) => Math.max(0.25, 1 - 0.25 * Math.log2(s)); // 25% fewer wounds for each doubling

// Everything that changes how likely injuries are, together, never below half (Dwarf, the Squire until they evolve, an
// evolved class, skills, a Guard companion, surplus, a blessing, the approach: Cautious lowers it, Bold raises it; an
// Ascended tier raises it). `kind`: a failed Trap's or a lost boss fight's own skills (Phase 4, step 4).
export function injuryMult(hero, d, power, blessing = null, approach = 'steady', kind = null) {
  const fx = fxOf(hero);
  const race = RACE_BONUS[hero.race]?.injury ?? 1;
  const cls = bonuses(hero).injury;
  const bless = blessed(hero, blessing, 'mending') ? 0.5 / (1 + fx.blessing) : 1;
  const ap = approach === 'bold' && fx.boldSafe ? 1 : approachOf(approach).injury;
  const own = kind === 'trap' ? 1 + fx.trapWound : kind === 'boss' ? 1 + fx.bossWound : 1;
  return Math.max(FLOOR, race * cls * own * roleOf(hero, d).injury * safetyOf(surplus(d, power) ** fx.surplus) * bless * ap * (d.injury ?? 1));
}
export const injuryChance = (hero, d, power, kind, blessing = null, approach = 'steady') =>
  Math.min(1, (kind === 'trap' ? INJURY_ON_TRAP : d.onFail ?? INJURY_ON_FAIL) * injuryMult(hero, d, power, blessing, approach, kind));
// A World Boss wounds even when it falls (Realmwalker's 35%), with every reduction and the half floor, as a lost climax would.
export const clearWoundChance = (hero, d, power, blessing = null, approach = 'steady') =>
  Math.min(1, (d.onClear ?? 0) * injuryMult(hero, d, power, blessing, approach, 'boss'));
// Whether a blessing works on this run: the one a Shrine gave (`blessing`); all three once a Shrine is passed for a hero
// with Divine Favour; mending from the start for one with Benediction.
export function blessed(hero, blessing, name) {
  const fx = fxOf(hero);
  return blessing === name || (!!blessing && fx.allBlessings) || (name === 'mending' && fx.mending);
}
// The blessing of wisdom's XP and gold, a little more for a skill that makes blessings work better.
export const wisdomOf = (hero, blessing) => (blessed(hero, blessing, 'wisdom') ? 1 + (WISDOM - 1) * (1 + fxOf(hero).blessing) : 1);

// How long a rest takes to heal `injuries` (one: four hours, two: six), shortened by the Elf, by a class that mends
// quickly (the Acolyte, the Cleric, the Paladin) and by a Mender companion, never below half.
export function restSeconds(hero, injuries) {
  const base = injuries >= 2 ? REST_BOTH : REST_ONE;
  const mult = Math.max(FLOOR, (RACE_BONUS[hero.race]?.rest ?? 1) * bonuses(hero).rest * roleOf(hero).rest);
  return Math.round(base * mult);
}

// ----- length and pay --------------------------------------------------------------------------------------------
// Seconds in one share of the run: each room takes one share, the boss two. Surplus makes them shorter, and so do
// Bold and a fast class (`classSpeed`, the Dragoon's; never below half the length together); Cautious makes them longer.
// `boost`: the Archmage's Celestial Power counts surplus twice.
export function shareSeconds(d, power, approach = 'steady', classSpeed = 1, boost = 1) {
  if (isEndless(d)) return d.roomMinutes * 60; // nothing shortens the Forgotten Beyond
  const shares = d.rooms.length + 2;
  const speed = Math.max(0.5, speedOf(surplus(d, power) ** boost) * approachOf(approach).length * classSpeed);
  return Math.max(1, Math.round((d.minutes * 60 * speed) / shares));
}
export const roomSeconds = (share, room) => share * (room.kind === 'boss' ? 2 : 1);
// The run's whole length; for the Forgotten Beyond, an expedition of `places` places (by default the longest).
export const runSeconds = (d, power, approach = 'steady', places = d.longest, classSpeed = 1, boost = 1) =>
  shareSeconds(d, power, approach, classSpeed, boost) * (isEndless(d) ? places : d.rooms.length + 2);
// A room's time for this hero: the Dragoon's Dragon's Charge takes the first room in no time (not in the Forgotten
// Beyond, which nothing shortens).
export const roomTime = (hero, d, share, i, room) => (i === 0 && !isEndless(d) && fxOf(hero).fast ? 0 : roomSeconds(share, room));
// The run's whole length for this hero going in now: their class's speed, their skills (Celestial Power, Dragon's Charge).
export function heroRunSeconds(hero, d, power, approach = 'steady', places = d.longest) {
  const share = shareSeconds(d, power, approach, bonuses(hero).speed, fxOf(hero).surplus);
  if (isEndless(d)) return share * places;
  return roomsOf(d).reduce((n, r, i) => n + roomTime(hero, d, share, i, r), 0);
}

// The best zone open at a run's level (the Gilded Ossuary aside): what the run's pay and drops are measured against.
// For every dungeon it is the dungeon's own zone. An Ascended tier is paid at the level its difficulty matches.
export const payZone = (d) => ZONES.filter((z) => z.moveOn !== false && z.level <= (d.payLevel ?? d.level)).at(-1);

// A clear's whole pay with the hero's bonuses (none when `hero` is null): XP, gold, renown; with the approach's share of
// XP and gold and a class's reward (an Ascended tier paid as a run of the level it matches, for its own length). For the
// Forgotten Beyond: what each place pays as it is crossed, and the renown for coming back whole from `places` of them.
export function runPay(d, hero = null, approach = 'steady', places = 1) {
  const b = hero ? bonuses(hero) : { xp: 1, gold: 1, reward: 1, renown: 1 };
  // a World Boss: its own XP (Realmwalker's, times 0.953) and renown; no gold
  if (isWorldBoss(d)) return { xp: Math.round(d.xp * lootOf(d, approach) * b.xp * b.reward), gold: 0, renown: Math.max(1, Math.round(d.renown * b.renown)) };
  const minutes = isEndless(d) ? d.roomMinutes : d.minutes;
  const xp = PAY_RATE[d.type] * payZone(d).xpPerHour * (minutes / 60) * lootOf(d, approach);
  const raid = hero && d.type === 'raid' ? 1 + fxOf(hero).raid : 1; // the Warlord's Warband
  return { xp: Math.round(xp * b.xp * b.reward * raid), gold: Math.round((xp / 20) * b.gold * b.reward * raid),
    renown: Math.max(1, Math.round(renownFor(d, isEndless(d) ? d.roomMinutes * places : d.minutes) * b.renown)) };
}
// Renown grows with the run: paid by its level and its length (doc, Economy), 6 an hour at level 0 and a quarter
// more for each level (times an Ascended tier's).
// The renown a cleared run pays an hour at a level (also what the Arena's renown is measured in).
export const renownRate = (level) => 6 + level / 4;
export const renownFor = (d, minutes = d.minutes) => Math.max(1, Math.round((minutes / 60) * renownRate(d.level) * (d.renownMult ?? 1)));

// What each Fight room banks, and what the boss pays: the Fight rooms share 40% of the run's XP and gold.
// (In the Forgotten Beyond each place crossed banks what it pays.)
export function shares(d, hero, approach = 'steady') {
  const pay = runPay(d, hero, approach);
  if (isEndless(d)) return { room: { xp: pay.xp, gold: pay.gold }, boss: { xp: 0, gold: 0, renown: 0 }, pay }; // each place pays alike
  const fights = d.rooms.filter((r) => r.kind === 'fight').length;
  const room = { xp: Math.floor((pay.xp * ROOM_SHARE) / Math.max(1, fights)), gold: Math.floor((pay.gold * ROOM_SHARE) / Math.max(1, fights)) };
  const boss = { xp: pay.xp - room.xp * fights, gold: pay.gold - room.gold * fights, renown: pay.renown };
  return { room, boss, pay };
}
export const bossDrops = (d) => (isEndless(d) || isWorldBoss(d) ? 0 : Math.max(1, d.drops - d.rooms.filter((r) => r.kind === 'treasure').length));

// ----- the temple --------------------------------------------------------------------------------------------------
// The temple in Millbrook sells back the time a rest takes (Rob's Phase 3 decision): healing at once costs twice the
// gold the best zone open would pay over the rest it saves (one injury: twice a four-hour rest's gold). Halving a rest
// is priced the same way on the time it saves, and never takes a rest below half its base length (doc, Economy).
export const TITHE = 2;
export const bestZone = (hero) => ZONES.filter((z) => z.moveOn !== false && z.level <= hero.level).at(-1);
// Unlearning every skill (Phase 4, Rob's choice 21): two hours of the best open zone's gold.
export const RESPEC_HOURS = 2;
// The keep's Chapel takes its share off both (Phase 7, step 3).
export const respecPrice = (hero) => Math.max(1, Math.ceil(bestZone(hero).goldPerHour * RESPEC_HOURS * keepFx(hero).temple));
export const templePrice = (hero, secs) => Math.max(1, Math.ceil((TITHE * bestZone(hero).goldPerHour * secs * keepFx(hero).temple) / 3600));
// The rest still ahead: what is left of the one under way, or the whole rest the hero's injuries need.
export const restAhead = (hero, a) => (a.kind === 'rest' ? Math.max(0, a.restFor - a.elapsed) : restSeconds(hero, hero.injuries));
export const healPrice = (hero, a) => templePrice(hero, restAhead(hero, a));
// Halving: the rest under way keeps what is done and halves what is left; a rest not yet begun is half as long. Null
// when the floor leaves less than a minute to save.
export function halving(hero, a) {
  const base = hero.injuries >= 2 ? REST_BOTH : REST_ONE;
  const done = a.kind === 'rest' ? a.elapsed : 0;
  const whole = a.kind === 'rest' ? a.restFor : restSeconds(hero, hero.injuries);
  const restFor = Math.max(Math.round(base * FLOOR), Math.round(done + (whole - done) / 2));
  const saved = whole - restFor;
  return saved < 60 ? null : { restFor, saved, price: templePrice(hero, saved) };
}

// ----- telling -----------------------------------------------------------------------------------------------------
export const isBeaten = (save, d) => save.beaten.includes(d.id);
// The boss as the game may tell it: by name once beaten on this save, veiled until then.
export const bossLabel = (save, d) => (!d.boss ? '' : isBeaten(save, d) ? d.boss.name : d.boss.veil);
export const canRun = (hero, d, t = 0) => hero.level >= d.level && (d.type !== 'chapter' || chapterState(hero, d) === 'next') && (!isWorldBoss(d) || stirring(hero)?.id === d.id) && tierOpen(hero, d, t);

// ----- the campaign ------------------------------------------------------------------------------------------------
// Ten chapters in a line, of the story this hero tells (`hero.arc`, data/stories.js): one opens when the one before it is finished and
// the hero has reached its level, and a finished chapter is not played again. `hero.chapters` counts the chapters this hero has
// finished. Another story's chapter is 'other': never this hero's to play.
export const storyOf = (hero) => STORY_BY_ID[hero.arc] ?? STORIES[0];
export const nextChapter = (hero) => storyOf(hero).chapters[hero.chapters] ?? null; // null once the story is told
export const chapterState = (hero, d) => (d.arc !== storyOf(hero).id ? 'other' : d.chapter <= hero.chapters ? 'done' : d.chapter === hero.chapters + 1 ? 'next' : 'later');
export const campaignDone = (hero) => hero.chapters >= storyOf(hero).chapters.length;
// People walk north only while the Footprints North is being told: road moments and encounters about them read otherwise after it
// (Phase 8, step 4), and for any hero telling another story, who lives after it.
export const walkersNorth = (hero) => !!hero && hero.arc === CAMPAIGN.id && !campaignDone(hero);

// ----- the World Bosses (Phase 6, step 5) ------------------------------------------------------------------------
// The ladder opens once the campaign is told; one rung stirs at a time, the next once it is felled (`hero.ladder`, the rungs
// felled), and the last, the endless rung, stays (`hero.endless`, the times it has been felled).
export const ladderOf = (hero) => hero.ladder ?? 0;
export const stirring = (hero) => (campaignDone(hero) ? WORLD_RUNS[Math.min(ladderOf(hero), WORLD_RUNS.length - 1)] : null);
// The rung as it is fought now: the endless one grown by the times it has been felled.
export const bossNow = (hero, d) => (d.endless ? ascend(d, hero.endless ?? 0) : d);
