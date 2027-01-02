// The simulator (Phase 2): node tools/simulate.mjs
// Plays hundreds of hero careers and writes what it found to tools/sim-report.md (design doc, The simulator and
// checks). Two kinds of result, kept apart in the report:
//   Real game code   questing, levels, gold, drops, gear and (Phase 3) dungeons, raids, the campaign, injuries, rest and renown: every
//                    hero is played through catchUp in js/game.js, the one function the phone calls, by the player in
//                    tools/play.mjs. What these sections report is what happens on the phone.
//   Worked out       the class forks (Phase 4, step 5): tools/forks.mjs works out what each class is worth an hour
//                    from the game's own run rules (js/runs.js, the skills, the companions), exactly, and checks the
//                    working out against runs played through catchUp.
//
//   node tools/simulate.mjs                                   everything, and write tools/sim-report.md
//   node tools/simulate.mjs replay <pattern> <race> <class> <seed>   one career again, level by level
//   node tools/simulate.mjs tune                              the difficulty that sets each run (dungeon, raid, chapter, the
//                                                             Forgotten Beyond) at its target, and its loot under Cautious and Bold,
//                                                             and the hours in runs each companion bond rank takes; the
//                                                             Arena's typical gear and its XP a win (Phase 6, step 2)
// Every career is seeded, so any run can be repeated exactly. tools/check.mjs uses `pacing` for its pacing check.

import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startQuest, startRun, runBlocked, evolve, duel, finishRival } from '../js/actions.js';
import { duelBlocked, duelTerms, rivalAim, rivalShare } from '../js/duel.js';
import { NEMESIS } from '../data/nemesis.js';
import { catchUp, act } from '../js/game.js';
import { SESSION, BEAT, goldRate, xpToNext, evolveOptions, bonuses, classBonusText } from '../js/rules.js';
import { ENCOUNTER, ENCOUNTERS } from '../data/encounters.js';
import { RACES } from '../data/races.js';
import { START_CLASSES, CLASS_PLAY } from '../data/heroes.js';
import { CLASSES } from '../data/classes.js';
import { ZONES, ZONE_BY_ID } from '../data/zones.js';
import { RARITIES } from '../data/items.js';
import { RUNS, RUN_BY_ID, CHAPTERS, BEYOND } from '../data/dungeons.js';
import { roomChances, clearFrom, runSeconds, runPay, renownFor, surplus, speedOf, roomsOf, roomSeconds, shareSeconds, injuryChance, payZone,
  ESCORT_LEVEL, ROOM_SHARE, REST_BOTH, APPROACHES, APPROACH_IDS, nextChapter, campaignDone, oddsOf, isEndless, canAscend, ascend, ASCENDED, mythicChance,
  PAY_RATE, answers } from '../js/runs.js';
import { HOUR, DAY, fresh, visit, schedule, PATTERNS, MISSED, readyFor, nextSkill, dice, shopping, reserveOf, noKeep, collector, crafter, craftsOf, carryBest, errander, sendOut, digNow, darer } from './play.mjs';
import { keepTotal, BUILDING_IDS } from '../js/stronghold.js';
import { BUILDING_BY_ID, buildCost } from '../data/stronghold.js';
import { fxOf } from '../js/skills.js';
import { COMPANIONS, ROLES, GUILD_LEVEL, STRONGER_AT, BOND_HOURS } from '../data/companions.js';
import { COMPANION_IDS, roleOf, rankFor } from '../js/guild.js';
import { SETS, SET_CHANCE, SET_ANSWER_AT, SET_ROLE_AT, SET_HOME_POWER } from '../data/sets.js';
import { setsCarried } from '../js/sets.js';
import { ARENA, TYPICAL_GEAR } from '../data/arena.js';
import { arenaOdds, typicalArena, goldCapOf } from '../js/arena.js';
import { bestZone as heroBestZone, healPrice, REST_ONE, TITHE, clearWoundChance, stirring, ladderOf, clearChance, bossNow as bossNowOf, renownRate, runPower } from '../js/runs.js';
import { WORLD_BOSS, WORLD_RUNS, BOSS_BY_ID } from '../data/bosses.js';
import { duelChance, rivalPower } from '../js/duel.js';
import { CRAFT } from '../data/town.js';
import { lineCareer, withStep } from './lives.mjs';
import { boonSize } from '../js/boons.js';
import { BOON_IDS } from '../data/legacy.js';
import { forkTable, FORK_SLACK, GOLD_WEIGHTS, BUILDS as FORK_BUILDS, heroOf, readyHero, runValue, playValue } from './forks.mjs';

// The agreed pacing target (Rob, Phase 2), from the design doc's Pacing section: questing alone, before any bonus,
// level 12 after about 16 hours, 25 after 35, 40 after 74, 60 after 143; the simulator holds them within 10%.
export const PACING_MARKS = [[12, 16], [25, 35], [40, 74], [60, 143]];
export const PACING_SLACK = 0.1;
// "At no point should a hero sit on more than a few hours of income with nothing worth buying" (doc, Economy):
// read as three hours of best-zone gold (Phase 2 proposal). Nothing can be bought until Phase 5.
export const IDLE_GOLD_HOURS = 3;

const RACE_IDS = Object.keys(RACES), CLASS_IDS = Object.keys(START_CLASSES);
const SEEDS = 5;
const CAREER_DAYS = 120;
const MILESTONES = [5, 12, 20, 25, 30, 40, 50, 60];
const WALK_ZONES = ZONES.filter((z) => z.moveOn !== false);
// Which class a career's player picks at each fork (Phase 4, step 2): the seed decides, so the five careers of a starting
// class cover all four of its lines (seeds 1 to 5: the second fork and then the second, the first and the second, ...).
const chooser = (s) => (options) => options[(CLASSES[options[0]].level >= 40 ? Math.floor(s / 2) : s) % 2];

const fmt = (n) => Math.round(n).toLocaleString('en-GB');
const one = (n) => (n == null ? '-' : n.toFixed(1));
const quantile = (xs, q) => {
  const s = xs.filter((x) => x != null).sort((a, b) => a - b);
  if (!s.length) return null;
  const i = (s.length - 1) * q, lo = Math.floor(i);
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (i - lo);
};
const median = (xs) => quantile(xs, 0.5);
// The best zone a hero of `level` walks to (the doc's "best-zone income").
const bestZone = (level) => WALK_ZONES.filter((z) => z.level <= level).at(-1);

// ---------------------------------------------------------------------------------------------------------------
// Pacing: sessions back to back, so the clock counts questing hours. XP has no dice, so one hero answers for every
// hero with the same bonuses. A Dwarf Squire has none that touch questing.
export function pacing(race = 'dwarf', cls = 'squire', seed = 77, upTo = 60) {
  const save = fresh(race, cls, seed);
  const start = save.clock, reached = {};
  // no bonuses: a relic's property (Phase 5) is taken off as it is found, two minutes at a time, before it pays anything
  const plain = () => { for (const i of Object.values(save.hero.gear)) if (i?.prop) i.prop = null; };
  while (save.hero.level < upTo) {
    for (let t = 0; t < SESSION; t += BEAT) {
      const { events } = catchUp(save, save.clock + BEAT * 1000);
      for (const e of events) if (e.type === 'level') reached[e.level] = (e.at - start) / HOUR;
      plain();
    }
    act(save, startQuest(save, save.activity.zone));
  }
  return { reached, save };
}

// ---------------------------------------------------------------------------------------------------------------
// One career: a hero played by a pattern's player until level 60 or CAREER_DAYS days. Returns what happened.
const careerSeed = (pattern, race, cls, s) => 1000 * (Object.keys(PATTERNS).indexOf(pattern) + 1) + 100 * RACE_IDS.indexOf(race) + 10 * CLASS_IDS.indexOf(cls) + s;

// `upTo` and `days` play on past 60 (the gold past 60, reported to a month).
export function career(pattern, race, cls, s, { log = false, upTo = 60, days = CAREER_DAYS, keep = true } = {}) {
  const seed = careerSeed(pattern, race, cls, s);
  const visits = schedule(pattern, NIGHT_MONDAY, days + 7, seed);
  const start = visits[0];
  const save = fresh(race, cls, seed, start);
  save.tz = 0; // the Daily Decree read (Phase 6, step 2), changing at midnight
  if (!keep) noKeep(save); // a player who never builds the keep (Phase 7, step 3), for the comparison past 60
  const out = { pattern, race, cls, seed, day: {}, hours: {}, gold: {}, levelAt: {}, idlePeak: 0, idlePeakAt: null, idleLate: 0, lines: [] };
  const rest = visits.slice(1).filter((t) => t <= start + days * DAY);
  for (let i = 0; i < rest.length && save.hero.level < upTo; i++) {
    const before = { clock: save.clock, quest: save.hero.stats.questSeconds };
    let zone = save.activity.zone; // where the hero is as each event happens (they move on during a catch-up)
    const r = visit(save, rest[i], rest[i + 1] ?? null, undefined, chooser(s));
    const h = save.hero;
    for (const e of r.events) {
      if (e.type === 'moveOn') zone = e.zone;
      if (e.type !== 'level' || out.day[e.level] != null) continue;
      out.day[e.level] = (e.at - start) / DAY;
      // questing runs unbroken from the start of a catch-up until the session ends, so this is exact
      out.hours[e.level] = (before.quest + (e.at - before.clock) / 1000) / 3600;
      if (log) out.lines.push(`day ${one(out.day[e.level])}, ${one(out.hours[e.level])} questing hours: level ${e.level} in ${ZONE_BY_ID[zone].name}`);
    }
    // gold held with nothing to buy: what is left after spending, less what is kept for the next hire (Phase 5, step 3); the
    // rule holds to level 60, and past it is reported
    const idle = Math.max(0, h.gold - reserveOf(h)) / bestZone(h.level).goldPerHour;
    for (const L of MILESTONES) if (h.level >= L && !out.gold[L]) out.gold[L] = { held: h.gold, earned: h.stats.gold, idle };
    if (h.level <= 60 && idle > out.idlePeak) { out.idlePeak = idle; out.idlePeakAt = h.level; }
    if (h.level > 60) out.idleLate = Math.max(out.idleLate, idle);
    if (h.stats.keep && out.keepDay == null) out.keepDay = (save.clock - start) / DAY; // the keep (Phase 7, step 3)
    if (h.level <= 60) { out.keepBy60 = h.stats.keep; out.goldBy60 = h.stats.gold; }
  }
  const st = save.hero.stats;
  out.spent = { earned: st.gold, smith: st.smith, shop: st.shop, tavern: st.tavern, temple: st.temple, guild: st.guild, keep: st.keep };
  out.keep = { ...save.hero.keep }; // the Stronghold's levels (Phase 7, step 3)
  out.held = save.hero.gold;
  // the level reached by day 1, 7, 14 and 30 (a career ends at 60)
  for (const d of [1, 7, 14, 30]) out.levelAt[d] = Math.max(1, ...Object.keys(out.day).filter((L) => out.day[L] <= d).map(Number));
  out.finalLevel = save.hero.level;
  out.idleEnd = Math.max(0, save.hero.gold - reserveOf(save.hero)) / bestZone(save.hero.level).goldPerHour;
  out.finds = save.hero.stats.found;
  out.salvaged = save.hero.stats.salvaged;
  out.dust = save.hero.stats.dust;
  out.road = { met: st.road, tolls: st.tolls, earned: st.gold }; // encounters dealt with, gold paid at the safe door (Phase 6, step 3)
  return out;
}
const NIGHT_MONDAY = Date.UTC(2026, 0, 5, 0, 0);

// The gold past 60 (Phase 5, step 3, reported): a morning-and-evening career of each race and starting class played for a month.
// From Phase 7, step 3 the player builds the keep with the gold left once there is no power to buy; `keep: false` never builds.
export function goldPast60(keep = true) {
  const out = [];
  for (const race of RACE_IDS) for (const cls of CLASS_IDS) out.push(career('twice', race, cls, 1, { upTo: Infinity, days: 30, keep }));
  return out;
}

export function careers() {
  const all = [];
  for (const pattern of Object.keys(PATTERNS)) for (const race of RACE_IDS) for (const cls of CLASS_IDS) for (let s = 1; s <= SEEDS; s++) {
    all.push(career(pattern, race, cls, s));
  }
  return all;
}

// ---------------------------------------------------------------------------------------------------------------
// Gear: heroes questing back to back (gear depends on questing time, not on the calendar), looked at every hour.
// At each level: the power worn in all seven slots together, and the rarities worn.
// With `crafts`, heroes who craft every day (js/craft.js; tools/play.mjs `crafter`).
export function gearSurvey(upTo = 60, crafts = false) {
  const at = Object.defineProperty({}, 'top', { value: upTo }); // level -> list of { power, filled, rarities }; `top`, not listed, the last level
  for (const race of RACE_IDS) for (const cls of CLASS_IDS) for (let s = 1; s <= SEEDS; s++) {
    const save = fresh(race, cls, 5000 + 100 * RACE_IDS.indexOf(race) + 10 * CLASS_IDS.indexOf(cls) + s);
    if (crafts) { save.hero.id += `.${race}.${cls}.${s}`; crafter(save); } // (all made at one moment, so one id: a craft's luck comes from it)
    let seen = 1;
    while (save.hero.level < upTo) {
      catchUp(save, save.clock + HOUR);
      const options = evolveOptions(save.hero);
      if (options.length) act(save, evolve(save, chooser(s)(options)));
      // gold is spent as a player spends it on a visit (Phase 5, step 3), each time the hero is sent out again
      if (save.activity.kind === 'camp') { shopping(save); act(save, startQuest(save, save.activity.zone)); }
      const h = save.hero;
      while (seen < h.level) {
        seen += 1;
        const worn = Object.values(h.gear).filter(Boolean);
        (at[seen] ??= []).push({ power: worn.reduce((a, i) => a + i.power, 0), filled: worn.length, rarities: worn.map((i) => i.rarity) });
      }
    }
  }
  return at;
}

// ---------------------------------------------------------------------------------------------------------------
// Runs (Phase 3). Each dungeon and raid is set against the typical hero at its own level (Rob's Phase 3 decisions):
// the middle of the real gear above, no race bonus to power, the average class power of the classes a hero is at that
// level (Phase 4, step 2: the six level-20 classes' from 20, the twelve level-40 classes' from 40, as Realmwalker
// anchored its content), its companion (Phase 4, step 3: see `typicalCompanion`), and one trait answered (the companion's,
// from level 5; in a campaign chapter its story companion's, as the Warden escort's was before Phase 4). Targets: dungeons 75% to clear (the Ashen Crypt about 95%, the Shattered Throne 60%), raids 66% (the Shattered
// Vigil 52%), campaign chapters 82% (chapter 1 about 95%), the Forgotten Beyond 75% to come back whole, averaged over
// every length. tools/check.mjs holds each within RUN_SLACK. Ascended tiers are reported, not targeted.
export const RUN_TARGET = { ashen_crypt: 0.95, ch1: 0.95, shattered_throne: 0.6, shattered_vigil: 0.52, forgotten_beyond: 0.75 };
export const runTarget = (d) => RUN_TARGET[d.id] ?? (d.type === 'worldboss' ? WORLD_BOSS.target : d.type === 'raid' ? 0.66 : d.type === 'chapter' ? 0.82 : 0.75);
export const RUN_SLACK = 0.03;
// The gear worn at level L, from a survey (`gearSurvey`): past the level it was played to, that level's.
export const middleGear = (gear, L, q = 0.5) => quantile(gear[Math.min(gear.top, Math.max(2, L))].map((g) => g.power), q);
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
export const rosterPower = (L) => {
  const tier = L >= 40 ? 40 : L >= 20 ? 20 : 1;
  return tier === 1 ? 1 : mean(Object.keys(CLASS_PLAY).filter((id) => CLASSES[id].level === tier).map((id) => CLASS_PLAY[id].bonus.power ?? 1));
};
// The companion is part of the typical hero (doc, How it fits the power model: "difficulty is set assuming one is there at
// the expected bond rank"): from level 5, in any run but a chapter, the one who answers the run's first trait, at the bond
// expected at the level (BOND_LEVEL: rank 3 about level 30, rank 5 about 60, as BOND_HOURS is set). Two of the eight are
// Strikers, so the typical hero has a quarter of a Striker's power; a chapter's story companion adds none.
export const BOND_LEVEL = { 3: 30, 5: 60 };
export const expectedRank = (L) => (L >= BOND_LEVEL[5] ? 5 : L >= BOND_LEVEL[3] ? 3 : 1);
const STRIKERS = COMPANION_IDS.filter((id) => COMPANIONS[id].role === 'striker').length / COMPANION_IDS.length;
export const typicalCompanion = (L, d) =>
  (!d || d.type === 'chapter' || L < GUILD_LEVEL ? 1 : 1 + STRIKERS * (ROLES.striker.power[expectedRank(L) >= STRONGER_AT ? 1 : 0] - 1));
// Skills (Phase 4, step 4) are part of the typical hero too. There is no suggested build (Rob), so the typical hero has spent
// their points as the player in tools/play.mjs does (`nextSkill`): BUILDS builds for every class a hero can be at level L,
// each with every point of its line spent. What they are worth in run `d` is put as power (`typicalSkill`, a multiplier):
// how much more power clears the run, without skills, as often as those heroes do on average with theirs (their passives,
// moves, capstones and power counted exactly by the run rules). It is measured where the run is set, at the power that
// clears it at its target without skills (or a little under the best the 99% cap allows), where the odds are steep;
// far from there every power clears nearly always or nearly never and the comparison says nothing.
export const BUILDS = 6;
const skillBuilds = new Map();
export function skillHeroes(L) {
  if (skillBuilds.has(L)) return skillBuilds.get(L);
  const tier = L >= 40 ? 40 : L >= 20 ? 20 : 1;
  const heroes = Object.keys(CLASSES).filter((id) => CLASSES[id].level === tier).flatMap((cls) => Array.from({ length: BUILDS }, (_, s) => {
    const h = { id: `build-${cls}-${s}`, race: 'human', cls, level: L, skills: {}, forks: {} };
    const rand = dice(7000 + 100 * s + L);
    for (let next = nextSkill(h, rand); next; next = nextSkill(h, rand)) {
      const [id, pick] = next;
      h.skills = { ...h.skills, [id]: (h.skills[id] ?? 0) + 1 };
      if (pick) h.forks = { ...h.forks, [id]: pick };
    }
    return h;
  }));
  skillBuilds.set(L, heroes);
  return heroes;
}
// The skilled heroes' average chance to clear run `d` at level L, at the power `raw` they would have without skills (each
// build's own skill power on top), with `answered` answered. In the Forgotten Beyond, where every trait is met, each
// build's class answers its own two traits there too, with the companion who answers the first of the rest (as played).
// (`answered` empty: nobody answers anything, there too.) `places`: an expedition of that many places.
export function skilledOdds(d, L, raw, answered, lucky = false, places = null) {
  if (L < 2) return odds(d, raw, answered, lucky, places);
  return mean(skillHeroes(L).map((h) => {
    const fx = fxOf(h);
    const power = raw * (1 + fx.power) * (d.type === 'raid' ? 1 + fx.raid : 1);
    if (isEndless(d) && Object.keys(answered).length) {
      const full = { ...h, ascents: {}, hired: [], bond: {} };
      companionFor(full, d);
      return oddsOf(d, power, answers(full, d), lucky, places, full);
    }
    const ans = Object.keys(answered).length ? { ...answered, ...Object.fromEntries(fx.answers.filter((t) => d.traits.includes(t)).map((t) => [t, 'skill'])) } : {};
    return oddsOf(d, power, ans, lucky, places, h);
  }));
}
const skillWorth = new Map();
// Measured at the hero's own power `raw` where the odds there say something (between 5% and 97%, and reachable without
// skills), else where the run is set.
export function typicalSkill(L, d, raw = null) {
  if (!d || L < 2) return 1;
  const key = `${L}|${d.id}|${d.tier ?? 0}|${d.difficulty}|${Math.round(raw ?? 0)}`;
  if (skillWorth.has(key)) return skillWorth.get(key);
  const ans = typicalAnswers(d, L);
  if (raw) {
    const here = skilledOdds(d, L, raw, ans);
    if (here > 0.05 && here < 0.97 && odds(d, raw * 3, ans) > here) {
      let lo = 0.8, hi = 3;
      for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (odds(d, raw * m, ans) < here) lo = m; else hi = m; }
      skillWorth.set(key, (lo + hi) / 2);
      return (lo + hi) / 2;
    }
  }
  const want = Math.min(runTarget(d), odds(d, 1e9, ans) - 0.02);
  let a = d.difficulty / 10, b = d.difficulty * 10;
  for (let i = 0; i < 50; i++) { const p = Math.sqrt(a * b); if (odds(d, p, ans) < want) a = p; else b = p; }
  const set = Math.sqrt(a * b);
  const withSkills = skilledOdds(d, L, set, ans);
  // (a power that cannot be reached, as in the Forgotten Beyond, where moves beat the 99% cap, is held at 3 times)
  let lo = 0.8, hi = 3;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (odds(d, set * m, ans) < withSkills) lo = m; else hi = m; }
  const m = (lo + hi) / 2;
  skillWorth.set(key, m);
  return m;
}
// The typical hero's power at level L (`q`: the gear quantile; `mult`: a race's bonus), going into run `d`: `rawPower`
// without skills, `typicalPower` with what their skills are worth as power (for a run's length, pay an hour and the heroes
// played without skills; the chance itself is `typicalOdds`, the skilled heroes' own).
export const rawPower = (gear, L, q = 0.5, mult = 1, d = null) => (10 + 5 * L + middleGear(gear, L, q)) * rosterPower(L) * typicalCompanion(L, d) * mult;
export const typicalPower = (gear, L, q = 0.5, mult = 1, d = null) => { const raw = rawPower(gear, L, q, mult, d); return Math.round(raw * typicalSkill(L, d, raw)); };
// The companion answers the run's first trait from level 5 (in a chapter its story companion); `extra` answers the second
// as well (a class that answers it).
export const typicalAnswers = (d, L, extra = false) => (L >= ESCORT_LEVEL ? Object.fromEntries(d.traits.slice(0, extra ? 2 : 1).map((t) => [t, d.type === 'chapter' ? 'escort' : 'companion'])) : {});
// The bond a companion has at the rank expected at level L (the least time in runs that reaches it).
const bondAt = (L) => BOND_HOURS[expectedRank(L)] * 3600;
// Takes along, hired, the companion who answers the run's first trait (as the run card suggests), with the bond expected at
// the hero's level; not in a chapter (its story companion travels), nor before the Guild opens.
function companionFor(h, d) {
  if (d.type === 'chapter' || h.level < GUILD_LEVEL) return;
  const id = COMPANION_IDS.find((c) => COMPANIONS[c].answers === d.traits[0]);
  h.hired = [id];
  h.companion = id;
  h.bond = { ...h.bond, [id]: bondAt(h.level) };
}
export const odds = (d, power, answered, lucky = false, places = null) => oddsOf(d, power, answered, lucky, places);
export const typicalOdds = (gear, d, L = d.level, more = {}) =>
  skilledOdds(d, L, rawPower(gear, L, more.q ?? 0.5, more.mult ?? 1, d), more.none ? {} : typicalAnswers(d, L, more.both), more.lucky);

// The difficulty that sets a run at its target for the typical hero at its level, their skills counted exactly.
export function tune(gear) {
  return Object.fromEntries(RUNS.map((d) => {
    const p = rawPower(gear, d.level, 0.5, 1, d), ans = typicalAnswers(d, d.level);
    let lo = p / 10, hi = p * 2;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (skilledOdds({ ...d, difficulty: mid }, d.level, p, ans) >= runTarget(d)) lo = mid; else hi = mid;
    }
    return [d.id, Math.round(lo * 100) / 100];
  }));
}

// ----- the World Bosses (Phase 6, step 5) -----
// Rung 1's difficulty: the typical level-60 hero (their skills, the companion answering its first trait) fells it WORLD_BOSS.target
// of the time; every other rung follows from it, WORLD_BOSS.step times harder each.
export function tuneWorld(gear) {
  const d = WORLD_RUNS[0], L = WORLD_BOSS.level, p = rawPower(gear, L, 0.5, 1, d), ans = typicalAnswers(d, L);
  let lo = p / 10, hi = p * 2;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (skilledOdds({ ...d, difficulty: mid }, L, p, ans) >= WORLD_BOSS.target) lo = mid; else hi = mid;
  }
  const first = Math.round(lo * 100) / 100;
  // the approaches' XP: each pays what Steady does an hour, rest counted, for the typical hero at rung 1 (the same for every rung)
  const one = { ...d, difficulty: first };
  const steady = typicalHourly(gear, one, 'steady').perHour;
  const loot = {};
  for (const id of APPROACH_IDS.filter((x) => x !== 'steady')) {
    const plain = typicalHourly(gear, { ...one, loot: { ...one.loot, [id]: 1 } }, id).perHour;
    const even = Math.round((steady / plain) * 100) / 100;
    loot[id] = id === 'cautious' ? Math.min(0.99, even) : Math.max(1.01, even);
  }
  return { first, loot };
}

// ----- the Arena (Phase 6, step 2) -----
// What an Arena run is worth to a hero with no bonus that touches it (a Tiefling Scout) at level L with gear of the q-th
// quantile: its XP, as a multiple of what questing the best zone pays in the time the wound costs (half the six-hour rest
// two wounds force: a player who fights twice then rests), its wins, its gold in hours of the best zone's and its renown.
// The Arena is where renown is won (Rob, after Phase 6): about 0.4 times questing's XP an hour (it was Realmwalker's 1.2), and
// about twice the renown an hour of a cleared run of the hero's level, the rest counted.
export const ARENA_TARGET = 0.4;
export const ARENA_RENOWN_TARGET = 2;
export const ARENA_COST = REST_BOTH / 2 / 3600;
const arenaHero = fresh('tiefling', 'scout', 3).hero;
export function arenaWorth(gear, L, q = 0.5) {
  const h = { ...arenaHero, level: L }, z = heroBestZone(h), o = arenaOdds(h, 10 + 5 * L + middleGear(gear, L, q));
  return { ratio: o.xp / z.xpPerHour / ARENA_COST, wins: o.wins, gold: o.gold / z.goldPerHour, renown: o.renown, fame: o.renown / ARENA_COST / renownRate(L), first: o.first, fights: o.fights };
}
const ARENA_LEVELS = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
// The typical gear the fighters are matched to, and the XP and renown a win that bring the middle hero to the targets.
export function tuneArena(gear) {
  const typical = Array.from({ length: 51 }, (_, i) => Math.round(middleGear(gear, 10 + i)));
  const now = median(ARENA_LEVELS.map((L) => arenaWorth(gear, L).ratio));
  const fame = median(ARENA_LEVELS.map((L) => arenaWorth(gear, L).fame));
  return { typical, xp: Math.round((ARENA.xp * ARENA_TARGET / now) * 1000) / 1000, now,
    renown: Math.round((ARENA.renown * ARENA_RENOWN_TARGET / fame) * 100) / 100, fame };
}

// The level an Ascended tier pays as (Rob, after step 5): the level at which the typical hero clears the tier as often
// as the run itself was set to be cleared (its target). No zone pays more past 60, so 60 at most. A tier whose odds cannot
// reach the target however strong the hero (the Ashen Crypt's deeper tiers, held under 95% by the 99% cap on each roll)
// is matched to a point under the best it can reach.
export function matchLevel(gear, base, t) {
  const d = ascend(base, t), at = (L) => skilledOdds(d, L, rawPower(gear, L, 0.5, 1, d), typicalAnswers(d, L));
  const want = Math.min(runTarget(base), odds(d, 1e9, typicalAnswers(d, 60)) - 0.01);
  for (let L = base.level; L < 60; L++) if (at(L) >= want) return L;
  return 60;
}
export const tunePays = (gear) => Object.fromEntries(RUNS.filter(canAscend).map((d) => [d.id, [1, 2, 3].map((t) => matchLevel(gear, d, t))]));

// The approaches (doc, The approach setting): "the three settings pay about the same per hour once rest time for
// injuries is counted". What a run pays an hour, worked out from the rules for the typical hero at its level, going in
// again and again: each run's XP (the Fight rooms' shares as they are reached, the boss's on a clear) over its time
// (each room played until the first failure) and the rest it brings. Each run adds at most one injury, and a second
// forces six hours of rest that heals both, so a run that hurts with chance q brings q / 2 rests: half the runs begin
// with one injury already. Gold is one twentieth of the XP, so it pays the same against Steady.
const TYPICAL = { race: 'human', cls: 'apprentice' }; // no race or class change to injuries
export function hourly(d, power, answered, approach = 'steady') {
  const chances = roomChances(d, power, answered);
  const share = shareSeconds(d, power, approach);
  const pay = runPay(d, null, approach);
  const fights = d.rooms.filter((r) => r.kind === 'fight').length;
  const room = Math.floor((pay.xp * ROOM_SHARE) / Math.max(1, fights));
  let alive = 1, t = 0, xp = 0, q = 0;
  roomsOf(d).forEach((r, i) => {
    t += alive * roomSeconds(share, r);
    if (chances[i]) {
      q += alive * (1 - chances[i].mean) * injuryChance(TYPICAL, d, power, r.kind, null, approach);
      alive *= chances[i].mean;
    }
    if (r.kind === 'fight') xp += alive * room;
    if (r.kind === 'boss') xp += alive * (pay.xp - room * fights);
  });
  // a World Boss wounds even when it falls
  if (d.onClear) q += alive * clearWoundChance(TYPICAL, d, power, null, approach);
  const rest = (q / 2) * REST_BOTH;
  return { xp, t, q, rest, perHour: xp / ((t + rest) / 3600) };
}
export const typicalHourly = (gear, d, approach) => hourly(d, typicalPower(gear, d.level, 0.5, 1, d), typicalAnswers(d, d.level), approach);
// Each run's loot under Cautious and Bold (its XP and gold, times this), so that each pays what Steady does an hour.
// Cautious always brings at least 1% less and Bold 1% more (the doc's table): on a long raid, where rest is a small part
// of the hour, being a tenth faster nearly pays for Bold's injuries on its own, and the loot would come out the same.
export function tuneLoot(gear) {
  return Object.fromEntries(RUNS.filter((d) => !isEndless(d)).map((d) => {
    const steady = typicalHourly(gear, d, 'steady').perHour;
    const loot = {};
    for (const id of APPROACH_IDS.filter((x) => x !== 'steady')) {
      const plain = typicalHourly(gear, { ...d, loot: { ...d.loot, [id]: 1 } }, id).perHour;
      const even = Math.round((steady / plain) * 100) / 100;
      loot[id] = id === 'cautious' ? Math.min(0.99, even) : Math.max(1.01, even);
    }
    return [d.id, loot];
  }));
}

// Real runs through catchUp: a hero at the dungeon's level with the typical power (the middle gear, the average class
// power of that level and the typical companion's, worn as one weapon of that power; the hero keeps their starting class,
// and takes along the companion who answers the run's first trait at the bond expected), sent into the run again and
// again with fresh dice. Measures the game's own engine against the odds worked out.
// An Ascended copy (`d.base`) is played at its tier, its tier opened first; the Forgotten Beyond rolls its own length. The
// heroes have no skills, their power standing for them (`typicalPower`), but in the Forgotten Beyond, where moves are worth
// more than any power, each plays one of the skilled builds the Beyond is set against (`skilledOdds`), in turn.
export function playRuns(gear, d, times = 2000, { race = 'dwarf', cls = 'squire', level = d.level, approach = 'steady' } = {}) {
  let cleared = 0, hurt = 0, seconds = 0, renown = 0, mythic = 0, places = 0, xp = 0;
  const skilled = isEndless(d) ? skillHeroes(level) : null;
  const base = d.base ?? d, tier = d.ascended ?? 0;
  for (let n = 0; n < times; n++) {
    const save = fresh(race, cls, 100000 * (RUNS.indexOf(base) + 1) + 10000000 * tier + n); // each run its own dice
    const h = save.hero;
    h.level = level;
    if (d.type === 'chapter') h.chapters = d.chapter - 1; // the chapters before it told
    if (d.type === 'worldboss') { h.chapters = CHAPTERS.length; h.ladder = d.rung - 1; } // the campaign told, the rungs below felled
    if (tier) h.ascents[base.id] = tier;
    const build = skilled?.[n % skilled.length];
    if (build) Object.assign(h, { cls: build.cls, skills: { ...build.skills }, forks: { ...build.forks } });
    companionFor(h, d);
    const want = build ? rawPower(gear, level, 0.5, 1, d) * (1 + fxOf(h).power) : typicalPower(gear, level, 0.5, 1, d);
    const gearPower = want / (bonuses(h).power * roleOf(h, d).power) - (10 + 5 * level); // a Striker's power counted in
    h.gear = { ...Object.fromEntries(Object.keys(h.gear).map((k) => [k, null])), weapon: { ...h.gear.weapon, power: Math.round(gearPower) } };
    const before = save.clock;
    act(save, startRun(save, base.id, approach, tier));
    const { events } = catchUp(save, save.clock + runSeconds(d, save.activity.power, approach) * 1000 + 1000);
    const end = events.find((e) => e.type === 'runEnd');
    if (end.cleared) cleared += 1;
    if (end.mythic) mythic += 1;
    places += end.cleared ? end.places ?? 0 : end.room;
    if (h.injuries) hurt += 1;
    renown += h.renown;
    xp += h.stats.xp;
    seconds += (end.at - before) / 1000;
  }
  return { cleared: cleared / times, hurt: hurt / times, hours: seconds / times / 3600, renown: renown / times, mythic: mythic / times, places: places / times, xpPerHour: xp / (seconds / 3600) };
}

const BOND_MARKS = [10, 20, 30, 40, 50, 60];
// Every race and starting class, SEEDS careers each.
// The collectors (the Sigils): two of each race and starting class, the same seeds as the first two runners of each, so each is
// held against the runner it would have been.
export const allCollectors = () => RACE_IDS.flatMap((race) => CLASS_IDS.flatMap((cls) => Array.from({ length: 2 }, (_, i) => runnerCareer(race, cls, i + 1, { collect: true }))));
export const allRunners = () => RACE_IDS.flatMap((race) => CLASS_IDS.flatMap((cls) => Array.from({ length: SEEDS }, (_, i) => runnerCareer(race, cls, i + 1))));
// The hours in runs together each bond rank takes (BOND_HOURS in data/companions.js; Rob's Phase 4 choice 11): rank 3 the
// middle bond of the companion used most as the runners reach level 30, rank 5 as they reach 60, rank 2 two fifths of rank
// 3's, rank 4 halfway between; each to the half hour.
const half = (h) => Math.max(0.5, Math.round(h * 2) / 2);
export function tuneBond(careers = allRunners()) {
  const at = (L) => median(careers.map((c) => c.bond[L]).filter((x) => x != null));
  const r3 = half(at(30)), r5 = half(at(60));
  return [null, 0, half(r3 * 0.4), r3, half((r3 + r5) / 2), r5];
}
// Careers that run dungeons and raids: the morning-and-evening player, who on each look sends the hero into the newest
// run open to them, dungeon or raid (the run first, then questing for the rest of the eight hours), unless badly hurt,
// else quests. With `campaign`, the player who follows the story: the next chapter whenever it is open, else the
// newest dungeon or raid, until the campaign is told (or the days run out). Each chapter's tries are counted.
// With `collect`, the player draws every sigil found and carries the best sets for each run (the Sigils; play.mjs `collector`).
export function runnerCareer(race, cls, s, { days = CAREER_DAYS, onVisit, campaign = false, collect = false, errands = null, dare = null } = {}) {
  const seed = (campaign ? 8000 : 7000) + 100 * RACE_IDS.indexOf(race) + 10 * CLASS_IDS.indexOf(cls) + s;
  const visits = schedule('twice', NIGHT_MONDAY, days + 7, seed);
  const start = visits[0];
  const save = fresh(race, cls, seed, start);
  save.tz = 0; // the Daily Decree read (Phase 6, step 2)
  if (collect) collector(save);
  if (errands) errander(save, errands);
  if (dare) darer(save, dare);
  const out = { race, cls, seed, day: {}, runs: 0, clears: 0, hurt: 0, restHours: 0, tries: {}, firstClear: {}, told: {}, level: {}, bond: {}, setFound: 0 };
  for (const t of visits.slice(1).filter((x) => x <= start + days * DAY)) {
    if (campaign ? campaignDone(save.hero) : save.hero.level >= 60) break;
    const r = visit(save, t, null, (sv, at) => catchUp(sv, at), chooser(s));
    for (const e of r.events) {
      if (e.type === 'level' && out.day[e.level] == null) out.day[e.level] = (e.at - start) / DAY;
      if (e.type === 'drop' && e.item?.set) out.setFound += 1;
      if (e.type === 'runEnd' && RUN_BY_ID[e.run].type === 'chapter') {
        const id = e.run;
        out.tries[id] = (out.tries[id] ?? 0) + 1;
        if (out.firstClear[id] == null) out.firstClear[id] = e.cleared;
        if (e.cleared) out.told[id] = (e.at - start) / DAY;
      }
    }
    onVisit?.(save, r);
    const h = save.hero;
    if (h.level <= 60) out.idle = Math.max(out.idle ?? 0, Math.max(0, h.gold - reserveOf(h)) / bestZone(h.level).goldPerHour);
    // the bond of the companion used most, in hours in runs together, as the hero first stands at each level
    for (const L of BOND_MARKS) if (h.level >= L && out.bond[L] == null) out.bond[L] = Math.max(0, ...Object.values(h.bond)) / 3600;
    if (errands && digNow(save)) { sendOut(save); continue; }
    const next = campaign ? nextChapter(h) : null;
    const open = next && !runBlocked(save, next) ? next
      : RUNS.filter((d) => (d.type === 'dungeon' || d.type === 'raid') && !runBlocked(save, d)).sort((a, b) => a.level - b.level).at(-1);
    if (open?.type === 'chapter' && save.activity.kind !== 'run' && out.level[open.id] == null) out.level[open.id] = h.level;
    if (open && save.activity.kind !== 'run') {
      carryBest(save, open); // a collector's sets (the Sigils), before the companion its card then suggests
      act(save, readyFor(save, open));
      const ev = startRun(save, open.id);
      const w = act(save, ev);
      onVisit?.(save, { events: ev, written: w, action: true });
    }
    sendOut(save); // whoever is not in the run
  }
  const h = save.hero;
  const full = Object.values(h.sigils).filter((x) => x.length === 4).length, drawn = Object.values(h.sigils).reduce((n, x) => n + x.length, 0);
  Object.assign(out, { sets: setsCarried(h), sigils: drawn, full, sigilDust: h.stats.sigils, dustAll: h.stats.dust, runs: h.stats.runs, clears: h.stats.clears, hurt: h.stats.hurt, restHours: h.stats.restSeconds / 3600, runHours: h.stats.runSeconds / 3600, renown: h.renown, reached: h.level, chapters: h.chapters, save });
  return out;
}

// The Nemesis (Phase 6, step 4): the morning-and-evening runner who, on each look, duels the rival whenever they are there
// (the duel first, then questing; no run that visit), else goes into the newest run as `runnerCareer` does; the Reckoning won,
// they finish it. Played on past 60, for `days` days. Each defeat's day, level and the chance the duel was started at are kept.
export function duelCareer(race, cls, s, { days = 40 } = {}) {
  const seed = 9000 + 100 * RACE_IDS.indexOf(race) + 10 * CLASS_IDS.indexOf(cls) + s;
  const visits = schedule('twice', NIGHT_MONDAY, days + 7, seed);
  const start = visits[0];
  const save = fresh(race, cls, seed, start);
  save.tz = 0;
  const out = { race, cls, seed, met: null, defeats: [], losses: 0, duels: 0, chances: [], reckoning: null, finished: null, day60: null, duelXp: 0, xp: 0, held: [], payHours: [] };
  for (const t of visits.slice(1).filter((x) => x <= start + days * DAY)) {
    const r = visit(save, t, null, (sv, at) => catchUp(sv, at), chooser(s));
    for (const e of r.events) {
      const day = (e.at - start) / DAY;
      if (e.type === 'rivalMet') out.met = { day, level: save.hero.level };
      if (e.type === 'level' && e.level === 60 && out.day60 == null) out.day60 = day;
      if (e.type === 'pay') out.xp += e.xp ?? 0;
      if (e.type === 'duel') {
        if (!e.won) out.losses += 1;
        else if (e.reckoning) out.reckoning = { day, level: save.hero.level };
        else out.defeats.push({ day, level: save.hero.level });
        if (e.won) { out.duelXp += e.xp; out.payHours.push(e.xp / heroBestZone(save.hero).xpPerHour); } // the best zone after its levels: a little under
      }
    }
    const h = save.hero;
    if (h.level < 60) out.held.push(h.gold / heroBestZone(h).goldPerHour);
    if (h.rival.fate === 'choose' && save.activity.kind !== 'run') { act(save, finishRival(save)); out.finished = (t - start) / DAY; }
    if (!duelBlocked(save)) {
      out.chances.push({ defeats: h.rival.defeats, chance: duelTerms(h).chance, level: h.level });
      out.duels += 1;
      act(save, duel(save));
      continue;
    }
    const open = RUNS.filter((d) => (d.type === 'dungeon' || d.type === 'raid') && !runBlocked(save, d)).sort((a, b) => a.level - b.level).at(-1);
    if (open && save.activity.kind !== 'run') { act(save, readyFor(save, open)); act(save, startRun(save, open.id)); }
  }
  out.save = save;
  return out;
}

// The World Bosses (Phase 6, step 5): the morning-and-evening runner who follows the story (as `runnerCareer` with the campaign),
// and once it is told, on each look, fights the rung that stirs whenever their chance to fell it is at least BOSS_NERVE (the fight
// first, then questing), else goes into the newest dungeon or raid.
export const BOSS_NERVE = 0.4;
export function bossCareer(race, cls, s, { days = 40, onVisit } = {}) {
  const seed = 9500 + 100 * RACE_IDS.indexOf(race) + 10 * CLASS_IDS.indexOf(cls) + s;
  const visits = schedule('twice', NIGHT_MONDAY, days + 7, seed);
  const start = visits[0];
  const save = fresh(race, cls, seed, start);
  save.tz = 0;
  const out = { race, cls, seed, told: null, fights: 0, felled: [], hurt: 0, bossXp: 0, xp: 0, renown: 0, chances: [] };
  for (const t of visits.slice(1).filter((x) => x <= start + days * DAY)) {
    const r = visit(save, t, null, (sv, at) => catchUp(sv, at), chooser(s));
    for (const e of r.events) {
      const day = (e.at - start) / DAY;
      if (e.type === 'campaignDone') out.told = { day, level: save.hero.level };
      if (e.type === 'pay') { out.xp += e.xp ?? 0; if (RUN_BY_ID[e.run]?.type === 'worldboss') out.bossXp += e.xp ?? 0; }
      if (e.type === 'felled') out.felled.push({ day, at: e.at, level: save.hero.level, rung: e.rung });
      if (e.type === 'injury' && RUN_BY_ID[e.run]?.type === 'worldboss') out.hurt += 1;
    }
    onVisit?.(save, r);
    const h = save.hero;
    if (save.activity.kind === 'run') continue;
    const boss = stirring(h), next = nextChapter(h);
    const go = next && !runBlocked(save, next) ? next
      : boss && !runBlocked(save, boss) && clearChance(h, bossNowOf(h, boss)) >= BOSS_NERVE ? boss
        : RUNS.filter((d) => (d.type === 'dungeon' || d.type === 'raid') && !runBlocked(save, d)).sort((a, b) => a.level - b.level).at(-1);
    if (!go) continue;
    act(save, readyFor(save, go));
    if (go === boss) { out.fights += 1; out.chances.push({ rung: boss.rung, level: h.level, chance: clearChance(h, bossNowOf(h, boss)) }); }
    const ev = startRun(save, go.id);
    onVisit?.(save, { events: ev, written: act(save, ev), action: true });
  }
  out.renown = save.hero.renown;
  out.reached = save.hero.level;
  out.save = save;
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The class forks (Phase 4, step 5), worked out by tools/forks.mjs: each fork's two sides an hour, in every span, play and
// gold worth (Rob's choice 6), held within FORK_SLACK; the class bonuses that do it; and the working out against runs
// played through catchUp.
export const FORK_PLAYED = [['knight', 25, 'emberfall_catacombs', 0], ['raider', 45, 'frozen_host', 0], ['warlock', 50, 'mirror_grotto', 0],
  ['necromancer', 66, 'sunken_court', 3], ['cleric', 64, 'forgotten_beyond', 0]];
export const FORK_PLAYS = 6000;
export function forkPlayed(gear) {
  return FORK_PLAYED.map(([cls, L, id, t], s) => {
    const d = ascend(RUN_BY_ID[id], t), h = readyHero(heroOf(cls, L, s), d, middleGear(gear, L));
    return { cls, L, d, worked: runValue(h, d), played: playValue(h, d, FORK_PLAYS, 61000 + s) };
  });
}
export const playedAgrees = (r) => ['xp', 'gold', 'secs'].every((k) => Math.abs(r.played[k] / r.worked[k] - 1) < 0.02) &&
  Math.abs(r.played.wound - r.worked.wound) < 0.01 && Math.abs(r.played.clear - r.worked.clear) < 0.015;
function forkSection(gear, say, table, check) {
  const pct = (x) => `${x >= 0 ? '+' : ''}${(x * 100).toFixed(1)}%`;
  say('## Class forks (Worked out)', '',
    'Phase 4, step 5 (Rob\'s choice 6): a fork\'s two classes within 3% an hour of each other, a level-20 fork over levels 20 to 39, a level-40',
    'fork over 40 to 59 and, apart, 60 to 72; in mixed play (half questing, half runs) and runs only; at gold worth 0, 0.5, 1 and 2 (a coin',
    'counted as that many times the 20 XP it comes with; finds at what they sell for). Runs: the newest dungeon and raid half each; from 60, half',
    'the Forgotten Beyond and half Ascended tiers, a dungeon\'s and a raid\'s a quarter each, the tier the hero clears two times in three that',
    'pays best an hour. Each class: a human at every level of the span, the middle of the real gear, ' + `${FORK_BUILDS} builds with every point spent as the player`,
    'spends them (there is no suggested build), the companion the run card suggests at the bond expected, going Steady. A run\'s worth is',
    'worked out exactly from the run rules (every skill, the companion\'s move, the shrine\'s blessing, wounds and the rest they force, as a',
    'chain over the injury carried into a run), not rolled, so a 3% gap is not lost in the dice. Read "+2%" as: the first class earns 2% more.', '');
  const rows = forkTable((L) => middleGear(gear, L));
  table(['Fork', 'Levels', 'First an hour (runs, gold 1)', 'Second', ...GOLD_WEIGHTS.map((g) => `Runs, gold ${g}`), ...GOLD_WEIGHTS.map((g) => `Mixed, gold ${g}`), ''], rows.map((f) => {
    const cell = (g, play) => f.cells.find((c) => c.g === g && c.play === play);
    const ok = check(f.cells.every((c) => Math.abs(c.gap) <= FORK_SLACK),
      `the ${CLASSES[f.a].name}–${CLASSES[f.b].name} fork, levels ${f.span.join(' to ')}: within ${FORK_SLACK * 100}% in every play and gold worth (widest ${pct(f.worst.gap)}, ${f.worst.play}, gold ${f.worst.g})`, 4);
    return [`${CLASSES[f.a].name} / ${CLASSES[f.b].name}`, f.span.join(' to '), fmt(cell(1, 'runs').a), fmt(cell(1, 'runs').b),
      ...GOLD_WEIGHTS.map((g) => pct(cell(g, 'runs').gap)), ...GOLD_WEIGHTS.map((g) => pct(cell(g, 'mixed').gap)), ok ? 'within 3%' : 'OFF'];
  }));
  say('The class bonuses that do it (data/heroes.js; they work only in runs). The level-20 forks came out within 2% with the bonuses of step 2;',
    'the level-40 classes were set again here, with four skills (see CLAUDE.md, Phase 4 step 5), and once more after Phase 7, for the gear really worn past 60 and for reborn heroes:', '');
  const evolved = Object.keys(CLASS_PLAY);
  table(['Class', 'Level', 'Answers', 'In runs'], evolved.map((id) => [CLASSES[id].name, CLASSES[id].level, CLASS_PLAY[id].answers.join(', '), classBonusText(id)]));
  const played = forkPlayed(gear);
  say(`Worked out against played: each hero sent into the run ${fmt(FORK_PLAYS)} times through \`catchUp\`, half the runs begun with an injury, an average run:`, '');
  table(['Hero', 'Run', 'XP (worked / played)', 'Gold', 'Finds sell for', 'Minutes', 'Wounded', 'Cleared', ''], played.map((r) => {
    const ok = check(playedAgrees(r), `forks: a level-${r.L} ${CLASSES[r.cls].name}'s ${r.d.name} worked out as played (XP ${fmt(r.worked.xp)} / ${fmt(r.played.xp)}, cleared ${pct(r.worked.clear).slice(1)} / ${pct(r.played.clear).slice(1)})`, 4);
    return [`${CLASSES[r.cls].name}, level ${r.L}`, r.d.name, `${fmt(r.worked.xp)} / ${fmt(r.played.xp)}`, `${fmt(r.worked.gold)} / ${fmt(r.played.gold)}`,
      `${fmt(r.worked.finds)} / ${fmt(r.played.finds)}`, `${one(r.worked.secs / 60)} / ${one(r.played.secs / 60)}`, `${pct(r.worked.wound).slice(1)} / ${pct(r.played.wound).slice(1)}`,
      `${pct(r.worked.clear).slice(1)} / ${pct(r.played.clear).slice(1)}`, ok ? 'agree' : 'APART'];
  }));
}

// ---------------------------------------------------------------------------------------------------------------
// The report.
// The sets (Phase 5, step 5; Rob's choices 11 and 13): what a set's two and four pieces do to its own run for the typical
// hero at its level (worked out), how many clears its pieces take, and what careers that run dungeons and raids find. Sets
// sit above the baseline: difficulty is set without them, so a hero who wears the right set clears more often.
// With the set's trait answered, the companion along answers the run's other trait (the run card suggests the one who does);
// at four pieces a Striker set's power counts with the companion's (the stronger where both are Strikers).
export function setOdds(gear, set, pieces, home = 1 + SET_HOME_POWER) {
  const d = RUN_BY_ID[set.run], L = d.level;
  let ans = typicalAnswers(d, L);
  if (pieces >= SET_ANSWER_AT) {
    ans = { [set.trait]: 'set' };
    const other = d.traits.find((t) => t !== set.trait);
    if (other && L >= ESCORT_LEVEL) ans[other] = 'companion';
  }
  let raw = rawPower(gear, L, 0.5, 1, d);
  if (pieces >= SET_ROLE_AT && set.role === 'striker') {
    const cs = L < GUILD_LEVEL ? 1 : ROLES.striker.power[expectedRank(L) >= STRONGER_AT ? 1 : 0];
    const setP = ROLES.striker.power[0];
    const withSet = L < GUILD_LEVEL ? setP : 1 + STRIKERS * (Math.max(cs, setP) - 1) + (1 - STRIKERS) * (setP - 1);
    raw *= withSet / typicalCompanion(L, d);
  }
  if (pieces >= SET_ROLE_AT) raw *= home;
  return skilledOdds(d, L, raw, ans);
}
// Errands (tools/vows-errands-maps-plan.md, part two): the runners again, the same seeds, sending companions out on every look: each errand
// in turn, then only one of them. They pass when none reaches level 60 more than 5% sooner and all keep the gold rule.
export const ERRAND_SLACK = 0.05;
export function errandCareers() {
  const run = (way) => RACE_IDS.flatMap((race) => CLASS_IDS.flatMap((cls) => Array.from({ length: SEEDS }, (_, i) => runnerCareer(race, cls, i + 1, { errands: way }))));
  return ['mixed', 'maps', 'nest', 'herbs', 'cart'].map((way) => ({ way, careers: run(way) }));
}
// A player who hunts treasure: a rumour on every look, a dig as soon as the map is certain, else the newest run. The day of each treasure.
const HUNT_DAYS = 60;
function huntCareer(race, cls) {
  const visits = schedule('twice', NIGHT_MONDAY, HUNT_DAYS + 7, 9500 + 10 * RACE_IDS.indexOf(race) + CLASS_IDS.indexOf(cls)), start = visits[0], save = errander(fresh(race, cls, 9500 + 10 * RACE_IDS.indexOf(race) + CLASS_IDS.indexOf(cls), start), 'maps');
  save.tz = 0;
  for (const t of visits.slice(1).filter((x) => x <= start + HUNT_DAYS * DAY)) {
    visit(save, t, null, (sv, at) => catchUp(sv, at), chooser(1));
    if (save.map?.zones.length === 1 && digNow(save)) { sendOut(save); continue; }
    const open = RUNS.filter((d) => (d.type === 'dungeon' || d.type === 'raid') && !runBlocked(save, d)).sort((a, b) => a.level - b.level).at(-1);
    if (open && save.activity.kind !== 'run') { act(save, readyFor(save, open)); act(save, startRun(save, open.id)); }
    sendOut(save);
  }
  return save.cabinet.map((x) => (x.at - start) / DAY);
}
function errandSection(say, table, check, runners) {
  const sent = (c) => Object.values(c.save.hero.sent).reduce((a, b) => a + b, 0), day = (cs) => median(cs.map((c) => c.day[60]).filter((x) => x != null)); // (60 reached by a boon on the road has no day)
  const NAME = { mixed: 'Each in turn, and digging', maps: 'Rumours first, and digging', nest: 'Nests only (dust)', herbs: 'Herbs only (drinks)', cart: 'Carts only (gold)' };
  const all = [{ way: null, careers: runners }, ...errandCareers()], base = day(runners);
  say('## Errands (Real game code)', '',
    'The typical player sends nobody, so every run, chapter, fork and the gold rule above stand without errands. Here the same runners (the newest dungeon or raid on',
    'every look, morning and evening, to level 60) send a companion who is not in the run on every look, whoever suits the errand first. The first two also dig once a map leaves two places or fewer, which takes that look\'s run. Middle careers.', '');
  table(['Errands', 'Sent by 60', 'Level 60, day', 'Against none', 'Dust gathered', 'Gold earned', 'Hours of gold held, most', 'Runs cleared'], all.map(({ way, careers: cs }) => [NAME[way] ?? 'None', fmt(median(cs.map(sent))), (day(cs)).toFixed(2),
    way ? `${((day(cs) / base - 1) * 100).toFixed(1)}%` : '', fmt(median(cs.map((c) => c.dustAll))), fmt(median(cs.map((c) => c.save.hero.stats.gold))), one(median(cs.map((c) => c.idle))),
    `${Math.round((cs.reduce((n, c) => n + c.clears, 0) / cs.reduce((n, c) => n + c.runs, 0)) * 100)}%`]));
  const quick = Math.min(...all.slice(1).map((x) => day(x.careers) / base - 1)), held = Math.max(...all.slice(1).map((x) => median(x.careers.map((c) => c.idle))));
  const hunts = RACE_IDS.flatMap((race) => CLASS_IDS.map((cls) => huntCareer(race, cls))), dayOf = (n) => hunts.map((h) => h[n]).filter((x) => x != null);
  say(`Treasure hunters (${hunts.length}, morning and evening for ${HUNT_DAYS} days, a rumour on every look and a dig once the map is certain): the first treasure on day ${one(median(dayOf(0)))}, the fifth on day ${one(median(dayOf(4)))}, ` +
    `the tenth on day ${one(median(dayOf(9)))} and all fifteen on day ${dayOf(14).length ? one(median(dayOf(14))) : '-'} (${dayOf(14).length} of ${hunts.length}).`, '');
  check(quick >= -ERRAND_SLACK, `errands: no way of sending them reaches level 60 more than ${ERRAND_SLACK * 100}% sooner (the quickest ${(quick * 100).toFixed(1)}%)`);
  check(held <= IDLE_GOLD_HOURS, `errands: at most ${IDLE_GOLD_HOURS} hours of income held to 60 (the middle career's most ${one(held)})`);
}
// The risky door on the road (Phase 6, step 3; 12% since 2 January 2027). What the safe door costs when it is really met, in hours of the
// zone's gold, for the morning-and-evening player: encounters stop at three waiting, so they come early in an outing, while the toll is small.
export function roadTolls(heroes = 18, days = 21) {
  const out = [];
  for (let i = 0; i < heroes; i++) {
    const visits = schedule('twice', NIGHT_MONDAY, days, 9700 + i), save = fresh(RACE_IDS[i % RACE_IDS.length], CLASS_IDS[i % CLASS_IDS.length], 9700 + i, visits[0]);
    for (const t of visits.slice(1)) visit(save, t, null, (sv, at) => {
      const r = catchUp(sv, at);
      for (const m of sv.hero.road) if (ENCOUNTERS[m.id].kind === 'dilemma') out.push(m.toll / ZONE_BY_ID[m.zone].goldPerHour);
      return r;
    });
  }
  return out;
}
// The chance of a wound at which the two doors are worth the same to an unhurt hero: the risky one's XP and gold and the toll saved, against healing
// the wound (four hours' rest, or twice that in gold at the temple, so an hour's XP and an hour's gold count alike).
export const evenRisk = (toll) => (2 * ENCOUNTER.hours + toll) / (TITHE * REST_ONE / 3600);
function roadSection(say, table, check) {
  const run = (dare) => RACE_IDS.flatMap((race) => CLASS_IDS.flatMap((cls) => Array.from({ length: SEEDS }, (_, i) => runnerCareer(race, cls, i + 1, { dare }))));
  const all = [['Always the safe door', run(null)], ['The risky door when unhurt', run('unhurt')], ['Always the risky door', run('always')]];
  const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length, st = (cs, k) => mean(cs.map((c) => c.save.hero.stats[k]));
  const day = (cs) => mean(cs.map((c) => c.day[60]).filter((x) => x != null)), power = (cs) => mean(cs.map((c) => runPower(c.save.hero)));
  const tolls = roadTolls(), toll = mean(tolls), even = evenRisk(toll);
  say(`The safe door's toll, when a morning-and-evening player meets it, averages ${toll.toFixed(2)} hours of the zone's gold (15% of the outing's gold so far, at most an hour; they come early in`,
    `an outing). The risky door pays ${ENCOUNTER.hours} hours of the zone's XP and gold and wounds ${pct(ENCOUNTER.risk)} of the time (less with the hero's injury bonuses, never below half).`,
    `Healing the wound costs ${TITHE * REST_ONE / 3600} hours of the best zone's gold, so for an unhurt hero the doors are worth the same at ${pct(even)}. It was 35% until 2 January 2027, when it was never worth taking (Rob).`, '');
  say('The same runners (the newest dungeon or raid on every look, morning and evening, to level 60), by the door they take. Averages.', '');
  table(['Door', 'Level 60, day', 'Against the safe door', 'Power at 60', 'Risky doors', 'Wounds, all told', 'Tolls', 'Temple'], all.map(([name, cs], i) => [name, day(cs).toFixed(2), i ? `${((day(cs) / day(all[0][1]) - 1) * 100).toFixed(1)}%` : '',
    fmt(power(cs)), one(st(cs, 'dares')), one(st(cs, 'hurt')), fmt(st(cs, 'tolls')), fmt(st(cs, 'temple'))]));
  const quick = day(all[1][1]) / day(all[0][1]) - 1, strong = power(all[1][1]) / power(all[0][1]) - 1;
  check(ENCOUNTER.risk < even, `the road: the risky door's ${pct(ENCOUNTER.risk)} is under the ${pct(even)} where an unhurt hero gains nothing by it`);
  check(quick >= -ERRAND_SLACK && Math.abs(strong) <= 0.03, `the road: taking it when unhurt reaches level 60 no more than ${ERRAND_SLACK * 100}% sooner (${(quick * 100).toFixed(1)}%), with the same power (${(strong * 100).toFixed(1)}%)`);
}
// Crafting (js/craft.js, tools/crafting-plan.md): the morning-and-evening runner (the newest dungeon or raid on every look), who never crafts, or
// crafts every day in the way given (`crafter` in play.mjs): to level 60, or for `days` days. `collect`: also draws every sigil found; `reborn`: a later
// hero, with every boon twice and the keep at 7. They pass when none reaches 60 more than 5% sooner and all keep the gold rule.
export const CRAFT_SLACK = 0.05;
const CRAFT_MARKS = [20, 30, 40, 50, 60, 80, 100];
export function craftCareer(race, cls, s, way, { days = CAREER_DAYS, to = 60, collect = false, reborn = false } = {}) {
  const seed = 7000 + 100 * RACE_IDS.indexOf(race) + 10 * CLASS_IDS.indexOf(cls) + s, visits = schedule('twice', NIGHT_MONDAY, days + 7, seed), start = visits[0], save = fresh(race, cls, seed, start);
  save.tz = 0;
  if (way) crafter(save, way);
  if (collect) collector(save);
  if (reborn) Object.assign(save.hero, { boons: { ...REBORN.boons }, keep: { ...save.hero.keep, ...REBORN.keep } });
  const out = { at: {}, idle: 0, day: null };
  for (const t of visits.slice(1).filter((x) => x <= start + days * DAY)) {
    if (save.hero.level >= to) break;
    const r = visit(save, t, null, (sv, at) => catchUp(sv, at), chooser(s)), h = save.hero;
    for (const e of r.events) if (e.type === 'level' && e.level === 60) out.day = (e.at - start) / DAY;
    if (h.level <= 60) out.idle = Math.max(out.idle, Math.max(0, h.gold - reserveOf(h)) / bestZone(h.level).goldPerHour);
    for (const L of CRAFT_MARKS) if (h.level >= L && !out.at[L]) out.at[L] = { power: runPower(h), dust: h.dust, crafts: h.stats.crafts, worn: Object.values(h.gear).filter((i) => i?.crafted).length };
    const open = RUNS.filter((d) => (d.type === 'dungeon' || d.type === 'raid') && !runBlocked(save, d)).sort((a, b) => a.level - b.level).at(-1);
    if (open && save.activity.kind !== 'run') { if (collect) carryBest(save, open); act(save, readyFor(save, open)); act(save, startRun(save, open.id)); }
  }
  return Object.assign(out, { save, made: craftsOf(save).map((m, n) => ({ ...m, key: `${save.hero.id}|${n}|${m.work}` })), runs: save.hero.stats.runs, clears: save.hero.stats.clears });
}
const craftPlay = (seeds, way, more) => RACE_IDS.flatMap((race) => CLASS_IDS.flatMap((cls) => Array.from({ length: seeds }, (_, i) => craftCareer(race, cls, i + 1, way, more))));
const craftMid = (cs, L, k) => median(cs.map((c) => c.at[L]?.[k])), craftUp = (a, b) => `${a >= b ? '+' : ''}${((a / b - 1) * 100).toFixed(1)}%`;
// How often each level of work beat the best found in play, against the chance its card showed. The same hero in two rows has the same luck
// for the same craft, so it counts once; `off` in standard errors, what chance alone explains being about 3 at most.
const craftShares = (cs) => CRAFT.work.map((w, i) => { const m = [...new Map(cs.flatMap((c) => c.made).filter((x) => x.work === i).map((x) => [x.key, x])).values()], of = (f) => m.reduce((n, x) => n + f(x), 0) / m.length, shown = of((x) => x.chance), beat = of((x) => (x.beat ? 1 : 0)); return { w, n: m.length, shown, beat, off: Math.abs(beat - shown) / Math.sqrt(shown * (1 - shown) / m.length) }; });
function craftSection(say, table, check) {
  const play = craftPlay, mid = craftMid, up = craftUp, day = (cs) => median(cs.map((c) => c.day));
  const rate = (cs) => `${Math.round((cs.reduce((n, c) => n + c.clears, 0) / cs.reduce((n, c) => n + c.runs, 0)) * 100)}%`;
  say('## Crafting (Real game code)', '',
    'The typical player never crafts, so every run, chapter, fork and the gold rule above stand without it (Rob: the runs\' difficulty is left alone). Here the same runners (the newest',
    'dungeon or raid on every look, morning and evening) craft once a day whatever is likeliest to add the most base power for what they hold. Nothing is guaranteed (Rob):',
    `plain work, fine work and a masterwork beat the best found ${CRAFT.work.map((w) => `${Math.round(w.beats * 100)}%`).join(', ')} of the time. A new piece starts at +0 and waits in the bag`,
    'until the gold is there for the upgrades that pass the old one. Middle careers, each against the same careers without crafting.', '');
  const rows = [['Never', 5, null, {}], ['Every day, the best they can pay for', 5, 'best', {}], ['Every day, plain work only', 5, 'plain', {}], ['Masterwork only, whenever they can pay', 5, 'master', {}], ['Collectors who never craft', 1, null, { collect: true }],
    ['Collectors who craft', 1, 'best', { collect: true }], ['Later heroes who never craft', 1, null, { reborn: true }], ['Later heroes who craft', 1, 'best', { reborn: true }]].map(([name, seeds, way, more]) => ({ name, way, cs: play(seeds, way, more) }));
  table(['Crafting', 'Careers', 'Pieces made by 60', 'Worn at 60', 'Power at 40', 'Power at 60', 'Level 60, day', 'Runs cleared', 'Dust held at 60', 'Hours of gold held, most'], rows.map(({ name, way, cs }, i) => {
    const base = rows[way && i > 3 ? i - 1 : 0].cs, vs = (k, L) => `${fmt(mid(cs, L, k))}${way ? ` (${up(mid(cs, L, k), mid(base, L, k))})` : ''}`;
    return [name, cs.length, fmt(mid(cs, 60, 'crafts')), fmt(mid(cs, 60, 'worn')), vs('power', 40), vs('power', 60), `${day(cs).toFixed(2)}${way ? ` (${up(day(cs), day(base))})` : ''}`, rate(cs), fmt(mid(cs, 60, 'dust')), one(median(cs.map((c) => c.idle)))];
  }));
  const crafters = rows.filter((r) => r.way), quick = Math.min(...rows.slice(1, 4).map((r) => day(r.cs) / day(rows[0].cs) - 1)), held = Math.max(...crafters.map((r) => median(r.cs.map((c) => c.idle))));
  const shares = craftShares(crafters.flatMap((r) => r.cs));
  table(['Level of work', 'Pieces, each hero\'s once', 'Chance to beat the best found, as shown', 'Beat it'], shares.map((x) => [x.w.name, fmt(x.n), `${Math.round(x.shown * 100)}%`, `${Math.round(x.beat * 100)}%`]));
  check(shares.every((x) => x.off <= 3), `crafting: each level of work beats the best found as often as its card says, within what luck allows (${shares.map((x) => `${Math.round(x.beat * 100)}% of ${fmt(x.n)}`).join(', ')})`);
  check(quick >= -CRAFT_SLACK, `crafting: no crafter reaches level 60 more than ${CRAFT_SLACK * 100}% sooner (the quickest ${(quick * 100).toFixed(1)}%)`);
  check(held <= IDLE_GOLD_HOURS, `crafting: at most ${IDLE_GOLD_HOURS} hours of income held to 60 (the middle crafter's most ${one(held)})`);
}
// Past 60, and what goes by gear alone: the Arena and the duel.
function craftLateSection(say, table, check) {
  const mid = craftMid, up = craftUp, [never, best] = [null, 'best'].map((way) => craftPlay(2, way, { days: 30, to: Infinity }));
  say(`Past 60, a month of play (${best.length} careers each). Crafting is where late gold and dust go: gear at +5 hardly improves by finds alone.`, '');
  table(['Level', 'Power, never crafting', 'Power, crafting', '', 'Pieces made', 'Dust held, never', 'Dust held, crafting'], [60, 80, 100].map((L) => [L, fmt(mid(never, L, 'power')), fmt(mid(best, L, 'power')), up(mid(best, L, 'power'), mid(never, L, 'power')),
    fmt(mid(best, L, 'crafts')), fmt(mid(never, L, 'dust')), fmt(mid(best, L, 'dust'))]));
  const odds = (cs, d) => `${Math.round(median(cs.map((c) => clearChance({ ...c.save.hero, injuries: 0 }, d))) * 100)}%`, throne = RUN_BY_ID.shattered_throne;
  table(['At the month\'s end, the chance to clear', 'Never crafting', 'Crafting'], [...[0, 4, 7, 10].map((i) => [`World Boss rung ${i + 1}`, WORLD_RUNS[i]]), ['The Shattered Throne', throne], ['at Ascended I', ascend(throne, 1)], ['at Ascended II', ascend(throne, 2)]]
    .map(([name, d]) => [name, odds(never, d), odds(best, d)]));
  const gears = [gearSurvey(100), gearSurvey(100, true)];
  say('The Arena and the duel go by gear, so they get easier too (worked out for the middle gear of heroes who quest and spend as the player does):', '');
  table(['Level', 'Gear, never crafting', 'Gear, crafting', 'Arena wins a visit', 'crafting', 'Arena renown, times a run\'s', 'crafting', 'Tenth duel won', 'crafting'], [40, 50, 60, 80, 100].map((L) => [L, ...gears.map((g) => fmt(middleGear(g, L))),
    ...['wins', 'fame'].flatMap((k) => gears.map((g) => one(arenaWorth(g, L)[k]))), ...gears.map((g) => `${Math.round(duelChance(10 + 5 * L + middleGear(g, L), rivalPower(L, 9)) * 100)}%`)]));
}
// The class forks in crafters' gear: a first hero's held to the 3%, a reborn hero's (every boon twice, the keep at 7) reported.
function craftForkSection(say, table, check, extra) {
  const gear = gearSurvey(100, true), rows = forkTable((L) => middleGear(gear, L), FORK_BUILDS, extra ? REBORN : null), wide = rows.reduce((w, f) => (Math.abs(f.worst.gap) > Math.abs(w.worst.gap) ? f : w));
  say(`### Class forks for ${extra ? 'a reborn hero who crafts (every boon twice, the keep at 7)' : 'heroes who craft'} (Worked out)`, '', extra
    ? 'The far end of what one hero can have. Reported, not held to the 3%.' : 'As the class forks below, in the gear crafters wear.', '');
  table(['Fork', 'Levels', 'Widest gap'], rows.map((f) => [`${CLASSES[f.a].name} / ${CLASSES[f.b].name}`, f.span.join(' to '), signed(f.worst.gap) + (Math.abs(f.worst.gap) > FORK_SLACK ? ' (outside 3%)' : '')]));
  if (!extra) check(Math.abs(wide.worst.gap) <= FORK_SLACK, `every class fork within ${FORK_SLACK * 100}% for heroes who craft (widest ${signed(wide.worst.gap)}, the ${CLASSES[wide.a].name}–${CLASSES[wide.b].name})`);
}
function setSection(gear, say, table, check, runners, collectors) {
  const pct = (x) => `${Math.round(x * 100)}%`;
  const pts = (x) => `${x >= 0 ? '+' : ''}${(x * 100).toFixed(1)}`;
  say('## The sets (Worked out, and Real game code)', '',
    "Phase 5, step 5 (Rob's choices 11 and 13), and the Sigils (tools/sigils-plan.md). Each dungeon and raid drops its own set: when a run is cleared, its boss's first find is one",
    "of the set's four pieces (helm, armour, gloves, boots), 1 in 4 from a dungeon and 1 in 2 from a raid; Epic at least, Legendary at an",
    "Ascended tier; none from a failed run; always a slot whose sigil the hero has not drawn. The enchanter draws a piece's sigil for dust (10 + 2 x the run's level, less the",
    "Runeworks' share) and the hero carries up to four, one a slot. Two carried answer the set's trait everywhere; four add its role at a rank-1 companion's",
    `strength and, Rob's option C after Phase 5, +${Math.round(SET_HOME_POWER * 100)}% power in the set's own run and its Ascended tiers. Sets sit above the baseline: every run is set for the typical hero without one (Rob's choice with the Sigils). The columns are the typical hero at the run's`,
    "level in the set's own run (worked out): as the run is set, with two sigils (the set answers its trait and the companion along answers",
    "the other, as the run card then suggests), and with four (the power at home on top, and a Striker set's; the other roles change injuries, rests or",
    "finds, not the odds). \"Clears\" is the clears it takes on average to draw two and all four sigils, no slot dropping twice; \"Dust\" is the four sigils' price.", '');
  const rows = [], lifts = [];
  for (const set of SETS) {
    const d = RUN_BY_ID[set.run];
    const base = setOdds(gear, set, 0), two = setOdds(gear, set, 2), four = setOdds(gear, set, 4);
    lifts.push({ set, d, lift: four - base });
    const p = SET_CHANCE[d.type];
    rows.push([set.word, d.name, d.level, `${set.trait}, ${ROLES[set.role].name}`, d.traits.join(', '), pct(base), `${pct(two)} (${pts(two - base)})`, `${pct(four)} (${pts(four - base)})`,
      `${one(2 / p)}, ${one(4 / p)}`, fmt(4 * (10 + 2 * d.level))]);
  }
  table(['Set', 'Run', 'Level', 'Answers, role', "Run's traits", 'As set', 'Two sigils', 'Four sigils', 'Clears for 2, 4', 'Dust'], rows);
  const two = lifts.filter((x) => x.d.traits.length > 1).map((x) => x.lift);
  const lone = lifts.filter((x) => x.d.traits.length === 1).map((x) => x.set.word);
  say(`A full set lifts its own run by ${pts(median(two))} points in the middle (${pts(Math.min(...two))} to ${pts(Math.max(...two))}) over the runs with two traits. Answering both`,
    "traits alone was worth about 2 points (the skills' moves, since Phase 4, roll a failed room again and carry much of what an answered trait",
    `carried), so Rob chose option C: four sigils add +${Math.round(SET_HOME_POWER * 100)}% power in their own run, set for about 4 points there, the plan's 3 to 5.`,
    `The set's answer also works in every other run with its trait. ${lone.length ? `${lone.join(', ')} drops from a run with one trait, which the companion answers already: its sigils lift it at an Ascended tier, where a second trait comes in, and in every other run with its trait.` : ''}`, '');
  const found = runners.map((c) => c.setFound);
  say(`Careers that run the newest dungeon or raid on every look (${runners.length}, morning and evening, to level 60): ${fmt(median(found))} set pieces found by level 60 in the middle (${fmt(quantile(found, 0.1))} to ${fmt(quantile(found, 0.9))}). The typical player draws no sigil.`, '');
  // the collectors against the runners they would have been (the same seeds)
  const twin = collectors.map((c) => runners.find((r) => r.race === c.race && r.cls === c.cls && r.seed === c.seed)).filter(Boolean);
  const rate = (cs) => cs.reduce((n, c) => n + c.clears, 0) / cs.reduce((n, c) => n + c.runs, 0);
  const share = collectors.map((c) => (c.dustAll ? c.sigilDust / c.dustAll : 0));
  say(`Collectors (${collectors.length}, the same careers drawing every sigil they find, the dust first to sigils, and carrying the sets that give the best chance in each run): ` +
    `${fmt(median(collectors.map((c) => c.sigils)))} sigils drawn by level 60 in the middle (${fmt(quantile(collectors.map((c) => c.sigils), 0.1))} to ${fmt(quantile(collectors.map((c) => c.sigils), 0.9))}), ` +
    `${fmt(median(collectors.map((c) => c.full)))} full sets (${fmt(Math.min(...collectors.map((c) => c.full)))} to ${fmt(Math.max(...collectors.map((c) => c.full)))}), ` +
    `${fmt(median(collectors.map((c) => c.sigilDust)))} dust on sigils (${pct(median(share))} of the dust gathered). They clear ${pct(rate(collectors))} of their runs against ` +
    `${pct(rate(twin))} for the same careers drawing none (${pts(rate(collectors) - rate(twin))} points), and reach level 60 on day ${one(median(collectors.map((c) => c.day[60])))} against ${one(median(twin.map((c) => c.day[60])))}.`, '');
}

// The slow sections that need nothing from the others, each worked out in a thread of its own at the same time as the rest (the same
// seeds, so the same numbers): the whole report takes as long as its slowest part.
const PARTS = {
  road: (kit) => roadSection(kit.say, kit.table, kit.check),
  errands: (kit) => errandSection(kit.say, kit.table, kit.check, allRunners()),
  crafting: (kit) => craftSection(kit.say, kit.table, kit.check),
  craftlate: (kit) => craftLateSection(kit.say, kit.table, kit.check),
  craftforks: (kit) => craftForkSection(kit.say, kit.table, kit.check, false),
  craftreborn: (kit) => craftForkSection(kit.say, kit.table, kit.check, true),
  forks: (kit) => forkSection(gearSurvey(100), kit.say, kit.table, kit.check),
  lives: (kit) => livesSection(kit),
  reborn: (kit) => rebornSection({ ...kit, wide: gearSurvey(100) }),
  ladder: (kit) => ladderSection({ ...kit, wide: gearSurvey(100) }),
};
const inThread = (name) => new Promise((done, fail) => {
  const w = new Worker(new URL(import.meta.url), { workerData: { part: name } });
  w.once('message', done); w.once('error', fail);
});
function runPart(name) {
  const md = [], checks = [];
  const say = (...lines) => md.push(...lines);
  const table = (head, rows) => {
    say(`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`);
    for (const r of rows) say(`| ${r.join(' | ')} |`);
    say('');
  };
  PARTS[name]({ say, table, check: (ok, what, due = 2) => { checks.push({ ok, what, due }); return ok; } });
  return { md, checks };
}

async function report() {
  const t0 = performance.now();
  const running = Object.fromEntries(Object.keys(PARTS).map((name) => [name, inThread(name)]));
  for (const p of Object.values(running)) p.catch(() => {}); // a part that fails is told where it is waited for
  const md = [];
  const part = async (name) => { const r = await running[name]; md.push(...r.md); checks.push(...r.checks); };
  const say = (...lines) => md.push(...lines);
  const table = (head, rows) => {
    say(`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`);
    for (const r of rows) say(`| ${r.join(' | ')} |`);
    say('');
  };
  // `due` is the phase a result belongs to: Phase 2's must be met; later ones are reported until their phase
  const checks = [];
  const check = (ok, what, due = 2) => { checks.push({ ok, what, due }); return ok; };

  say('# Realmwalker II: simulator report', '',
    'Generated by `node tools/simulate.mjs`; do not edit by hand. Sections marked **Real game code** play heroes through',
    '`catchUp` in `js/game.js`, exactly as the phone does. The class forks are **Worked out** from the same rules',
    '(`tools/forks.mjs`), exactly, and checked against runs played through `catchUp`.', '');

  // ----- pacing
  const base = pacing();
  say('## Pacing (Real game code)', '',
    'The agreed target: questing alone, before any bonus, levels 12, 25, 40 and 60 after about 16, 35, 74 and 143 hours,',
    `within ${PACING_SLACK * 100}% (design doc, Pacing). Sessions back to back, so the clock counts questing hours. A Dwarf Squire has no bonus that touches questing.`, '');
  table(['Level', 'Target (hours)', 'Allowed', 'Measured (hours)', 'Off by', ''], PACING_MARKS.map(([L, target]) => {
    const got = base.reached[L], off = (got - target) / target;
    const ok = check(Math.abs(off) <= PACING_SLACK, `pacing: level ${L} after ${one(got)} questing hours (target ${target})`);
    return [L, target, `${one(target * (1 - PACING_SLACK))} to ${one(target * (1 + PACING_SLACK))}`, one(got), `${off >= 0 ? '+' : ''}${(off * 100).toFixed(1)}%`, ok ? 'on target' : 'OFF'];
  }));
  const zoneHours = WALK_ZONES.map((z) => `${z.name} ${one(base.reached[z.level] ?? 0)}`).join(', ');
  say(`Each zone is reached at (hours): ${zoneHours}.`, '');
  const bonusRows = [];
  for (const race of RACE_IDS) for (const cls of CLASS_IDS) {
    const r = pacing(race, cls, 77).reached;
    bonusRows.push({ race, cls, h: r[60], h40: r[40] });
  }
  const fastest = bonusRows.reduce((a, b) => (b.h < a.h ? b : a)), slowest = bonusRows.reduce((a, b) => (b.h > a.h ? b : a));
  say(`With bonuses: every race and starting class reaches 60 after ${one(fastest.h)} to ${one(slowest.h)} questing hours; the fastest is a ` +
    `${RACES[fastest.race].name} ${fastest.cls} (Human +10% XP, Apprentice +5% XP).`, '');

  // ----- careers
  const all = careers();
  say('## Careers by play pattern (Real game code)', '',
    `${all.length} careers: ${RACE_IDS.length} races x ${CLASS_IDS.length} starting classes x ${Object.keys(PATTERNS).length} play patterns x ${SEEDS} seeds,`,
    `each played until level 60 or ${CAREER_DAYS} days. A player means to look in at set times; each look comes an hour early or late`,
    `(half an hour for the keen player), and ${MISSED * 100}% are missed. On each look they send the hero questing again if the session would`,
    'end before their next look, salvage what they will not wear once the bag passes 20, put on anything better, and inscribe a',
    'weapon with no property once the dust is there (Phase 5, step 2: auto-salvage takes Common and Uncommon finds no better than worn).',
    'Days count from the moment the hero is made (a weekend player makes theirs on a Saturday morning). Middle value, with the',
    'range of the middle 80% of careers in brackets.', '');
  const span = (xs) => { const m = median(xs); return m == null ? '-' : `${one(m)} (${one(quantile(xs, 0.1))} to ${one(quantile(xs, 0.9))})`; };
  const byPattern = Object.keys(PATTERNS).map((p) => [p, all.filter((c) => c.pattern === p)]);
  table(['Play pattern', 'Questing a day', 'Days to 12', 'Days to 25', 'Days to 40', 'Days to 60', 'Level after a week', 'After two weeks'],
    byPattern.map(([p, cs]) => {
      const perDay = median(cs.map((c) => c.hours[60] / c.day[60]));
      return [PATTERNS[p].name, `${one(perDay)} h`, span(cs.map((c) => c.day[12])), span(cs.map((c) => c.day[25])), span(cs.map((c) => c.day[40])), span(cs.map((c) => c.day[60])),
        Math.round(median(cs.map((c) => c.levelAt[7]))), Math.round(median(cs.map((c) => c.levelAt[14])))];
    }));
  const unfinished = all.filter((c) => c.day[60] == null);
  say(`${unfinished.length ? `${unfinished.length} careers did not reach 60 in ${CAREER_DAYS} days.` : `Every career reached level 60 within ${CAREER_DAYS} days.`} ` +
    'A career ends at 60, where rebirth will open. Past 60 the hero keeps levelling in the Unmade Country, each level costing a little more ' +
    '(doc, Pacing): a month of morning-and-evening play reaches about level 100 (`tools/check.mjs` holds it there).', '');
  // questing hours by race and class, across all patterns (bonuses show here)
  say('Questing hours to level 60, by race and starting class (all patterns; only questing hours count, so patterns agree):', '');
  table(['Race', ...CLASS_IDS.map((c) => c[0].toUpperCase() + c.slice(1))], RACE_IDS.map((race) => [RACES[race].name,
    ...CLASS_IDS.map((cls) => one(median(all.filter((c) => c.race === race && c.cls === cls).map((c) => c.hours[60]))))]));

  // ----- gold
  say('## Gold (Real game code)', '',
    "From Phase 5, step 3 the player spends gold on every visit (`shopping` in `tools/play.mjs`, Rob's choice 10): heal if hurt, keep the",
    "next Guild hire's fee, then the smith or the shop, whatever gives the most power a coin, while the gold lasts, then the tavern's",
    "drinks. \"Hours of income held\" is the gold left after spending, less the fee kept, over an hour of gold in the hero's best zone.", '');
  table(['Level', 'Gold earned', 'Gold held', 'Hours of income held (middle)', 'Unlucky tenth'], MILESTONES.map((L) => {
    const g = all.map((c) => c.gold[L]).filter(Boolean);
    return [L, fmt(median(g.map((x) => x.earned))), fmt(median(g.map((x) => x.held))), one(median(g.map((x) => x.idle))), one(quantile(g.map((x) => x.idle), 0.9))];
  }));
  const peak = median(all.map((c) => c.idlePeak)), unlucky = quantile(all.map((c) => c.idlePeak), 0.9);
  const goldOk = check(peak <= IDLE_GOLD_HOURS, `gold: at most ${IDLE_GOLD_HOURS} hours of income held after spending, at every level to 60 (the middle career's most is ${one(peak)} hours; the unlucky tenth's ${one(unlucky)})`);
  say(`The doc's rule, read as at most ${IDLE_GOLD_HOURS} hours of best-zone income held after spending at every level to 60: ${goldOk ? 'met' : '**not met**'}. ` +
    `The most a career holds at any visit to 60: ${one(peak)} hours in the middle career, ${one(unlucky)} for the unlucky tenth; by pattern:`, '');
  table(['Pattern', 'Most held, middle', 'Unlucky tenth'], Object.keys(PATTERNS).map((p) => {
    const c = all.filter((x) => x.pattern === p);
    return [PATTERNS[p].name, one(median(c.map((x) => x.idlePeak))), one(quantile(c.map((x) => x.idlePeak), 0.9))];
  }));
  const share = (k) => `${Math.round(median(all.map((c) => c.spent[k] / c.spent.earned)) * 100)}%`;
  say(`Where the gold earned to 60 goes (middle career): the smith ${share('smith')}, the shop ${share('shop')}, the tavern ${share('tavern')}, ` +
    `the temple ${share('temple')}, the Guild ${share('guild')}.`, '');
  const late = goldPast60(), hoard = goldPast60(false);
  say(`Past 60 (reported, not held): ${late.length} morning-and-evening careers played for a month reach level ${one(median(late.map((c) => c.finalLevel)))}; ` +
    `past 60 they hold at most ${one(median(late.map((c) => c.idleLate)))} hours of income (the unlucky tenth ${one(quantile(late.map((c) => c.idleLate), 0.9))}), ` +
    `and ${one(median(late.map((c) => c.idleEnd)))} hours at the month's end.`, '');
  // ----- the Stronghold (Phase 7, step 3)
  say('## The Stronghold (Real game code)', '',
    'The simulated player builds the keep with the gold left once there is no power to buy (every piece worn at +5 and reforged as far as it goes, ' +
    'nothing better in the shop) and after the drinks: the cheapest next level of the seven, again and again (choice 15). So the typical hero\'s power is ' +
    'unchanged, and every run is tuned as before.', '');
  say(`The same ${late.length} careers played for a month: before level 60 the keep takes ${one(median(late.map((c) => (c.keepBy60 ?? 0) / Math.max(1, c.goldBy60 ?? 1) * 100)))}% of the gold earned ` +
    `in the middle career; by the month's end ${fmt(median(late.map((c) => c.spent.keep)))} gold (${Math.round(median(late.map((c) => c.spent.keep / c.spent.earned)) * 100)}% of all earned), ` +
    `${median(late.map((c) => BUILDING_IDS.reduce((n, id) => n + c.keep[id], 0)))} levels in all (${one(quantile(late.map((c) => BUILDING_IDS.reduce((n, id) => n + c.keep[id], 0)), 0.1))} to ` +
    `${one(quantile(late.map((c) => BUILDING_IDS.reduce((n, id) => n + c.keep[id], 0)), 0.9))}), the first level built on day ${one(median(late.map((c) => c.keepDay ?? 99)))}.`, '');
  table(['Building', 'Level after a month (middle)', 'Lowest', 'Highest'], BUILDING_IDS.map((id) =>
    [BUILDING_BY_ID[id].name, median(late.map((c) => c.keep[id])), Math.min(...late.map((c) => c.keep[id])), Math.max(...late.map((c) => c.keep[id]))]));
  say(`Gold past 60 with the keep: at most ${one(median(late.map((c) => c.idleLate)))} hours of income held (the unlucky tenth ${one(quantile(late.map((c) => c.idleLate), 0.9))}), ` +
    `${one(median(late.map((c) => c.idleEnd)))} at the month's end; a player who never builds holds at most ${one(median(hoard.map((c) => c.idleLate)))} hours ` +
    `(${one(median(hoard.map((c) => c.idleEnd)))} at the month's end). What the builder holds is gold saved toward the keep's next level (level 10 costs ` +
    `${one(buildCost(9) / heroBestZone({ level: 60 }).goldPerHour)} hours of the best zone's gold). The keep's XP and gold carry a first life to level ${one(median(late.map((c) => c.finalLevel)))} in the month ` +
    `against ${one(median(hoard.map((c) => c.finalLevel)))} without it; to 60 the two are the same (${one(median(late.map((c) => c.day[60])))} and ${one(median(hoard.map((c) => c.day[60])))} days).`, '');
  say(`Dust (Phase 5, step 2): a typical career finds ${fmt(median(all.map((c) => c.finds)))} pieces by level 60 and salvages ${fmt(median(all.map((c) => c.salvaged)))} of them, for ${fmt(median(all.map((c) => c.dust)))} dust in all.`, '');

  // ----- gear
  // `wide` is the same heroes played on to 100, for what is measured past 60: until Phase 7, step 5 those measures kept level 60's gear
  const gear = gearSurvey(), wide = gearSurvey(100);
  say('## Gear worn (Real game code)', '',
    `${RACE_IDS.length * CLASS_IDS.length * SEEDS} heroes questing back to back, looked at every hour. Power is all seven slots together, as the game counts it;`,
    'Realmwalker\'s column is its own expected gear (best of four drops a slot, six slots), for comparison.', '');
  const RW_PER_SLOT = { 1: 8.14, 2: 11.08, 3: 14.66, 4: 20.01, 5: 26.72, 6: 34.71, 7: 43.8 };
  const rwTier = (L) => (L >= 55 ? 7 : L >= 45 ? 6 : L >= 28 ? 5 : L >= 20 ? 4 : L >= 12 ? 3 : L >= 5 ? 2 : 1);
  table(['Level', 'Zone', 'Power worn (middle 80%)', 'Slots filled', 'Rarest worn (typical)', 'Realmwalker, 6 slots'], [5, 12, 20, 25, 30, 40, 50, 60].map((L) => {
    const g = gear[L];
    const rarest = median(g.map((x) => Math.max(...x.rarities)));
    return [L, bestZone(L).name, `${fmt(median(g.map((x) => x.power)))} (${fmt(quantile(g.map((x) => x.power), 0.1))} to ${fmt(quantile(g.map((x) => x.power), 0.9))})`,
      one(median(g.map((x) => x.filled))), RARITIES[Math.round(rarest)].name, fmt(6 * RW_PER_SLOT[rwTier(L)])];
  }));
  say('From level 25 on, real heroes wear far more than Realmwalker\'s table, which assumed the best of four drops a slot: by level 60 a',
    'hero has found about 60 pieces a slot and wears the best of them, usually Legendary. Realmwalker learned the same (its v7 re-anchor);',
    'Runs are set against real gear like this (Phase 3).', '');

  // ----- dungeons
  const pct = (x) => `${Math.round(x * 100)}%`;
  say('## Dungeons and raids (Real game code)', '',
    'Every region\'s dungeons and raids: the Old Realm\'s six dungeons (Phase 3, step 2) and three raids (step 3), and the far regions\'',
    'seven dungeons and three raids (step 5), each set against the typical hero at its own level: the middle of the real gear',
    'above, the average class power at that level, no race bonus to power, from level 5 a companion along who answers one trait (a',
    'Striker\'s power counted for the quarter of heroes who take one, at the bond rank expected at that level: rank 3 from level 30, 5',
    'from 60). "Worked out" is the exact chance from the rules in `js/runs.js`; "Played" is 2,000 runs through `catchUp` with fresh dice',
    '(a Dwarf Squire, who answers neither trait, or a Scout where Swarm is one, taking along the companion the run card suggests). The other columns are worked out: no trait answered, both answered, a Halfling (one failed room rolled',
    'again at half its chance), an Elf or Orc (10% more power), unlucky to lucky gear (the 10th to 90th percentile), and the same hero',
    '5 and 10 levels later. Past level 60 the gear is level 60\'s.', '');
  const drows = [];
  for (const d of RUNS.filter((x) => x.type === 'dungeon' || x.type === 'raid')) {
    const L = d.level, target = runTarget(d), got = typicalOdds(gear, d);
    const played = playRuns(gear, d, 2000, { cls: d.traits.includes('Swarm') ? (d.traits.includes('Beasts') ? 'apprentice' : 'scout') : 'squire' });
    check(Math.abs(got - target) <= RUN_SLACK, `${d.name}: ${pct(got)} to clear for a typical hero at level ${L} (target ${pct(target)}, within ${RUN_SLACK * 100} points)`, 3);
    check(Math.abs(played.cleared - got) <= 0.03, `${d.name}: 2,000 real runs cleared ${pct(played.cleared)} (worked out ${pct(got)})`, 3);
    const rooms = `${d.rooms.length} rooms and a boss`;
    drows.push([d.name, L, rooms, d.traits.join(', '), pct(target), pct(got), pct(played.cleared),
      pct(typicalOdds(gear, d, L, { none: true })), d.traits.length > 1 ? pct(typicalOdds(gear, d, L, { both: true })) : '-',
      pct(typicalOdds(gear, d, L, { lucky: true })), pct(typicalOdds(gear, d, L, { mult: 1.1 })),
      `${pct(typicalOdds(gear, d, L, { q: 0.1 }))} to ${pct(typicalOdds(gear, d, L, { q: 0.9 }))}`,
      pct(odds(d, typicalPower(gear, L + 5, 0.5, 1, d), typicalAnswers(d, L + 5))), pct(odds(d, typicalPower(gear, L + 10, 0.5, 1, d), typicalAnswers(d, L + 10)))]);
  }
  table(['Run', 'Level', 'Rooms', 'Traits', 'Target', 'Worked out', 'Played', 'No trait', 'Both traits', 'Halfling', 'Elf or Orc', 'Unlucky to lucky gear', '5 levels on', '10 levels on'], drows);
  say('The Ashen Crypt opens at level 1, before the Guild opens at 5, so its 95% is set with no trait answered. The Shattered Throne and',
    'the Shattered Vigil are the Threshold\'s level-60 finale, set harder: 60% and 52%.', '');

  say('What a run pays, for the typical hero at its level. XP and gold are for a clear (the Fight rooms bank 40% of it as they go;',
    'a failed run keeps that). "Per hour" counts failures and the time they save: the average a run pays for an hour inside, against',
    'questing in the best zone open at its level (a dungeon pays twice that zone\'s XP an hour while clearing, a raid two and a half times,',
    'a campaign chapter three times).',
    'Renown comes only with a clear, paid by the run\'s level and length. Injuries are per run.', '');
  table(['Run', 'Minutes', 'XP', 'Gold', 'Drops', 'Renown', 'Renown an hour (cleared)', 'XP an hour against questing', 'Injured after a run'], RUNS.filter((d) => !isEndless(d)).map((d) => {
    const pay = runPay(d), played = playRuns(gear, d, 1000, { cls: 'squire' });
    const zone = payZone(d);
    const p = typicalPower(gear, d.level, 0.5, 1, d);
    const chances = roomChances(d, p, typicalAnswers(d, d.level)).filter(Boolean).map((c) => c.mean);
    // expected XP: each Fight room's share as it is reached, the boss's on a clear
    const fights = d.rooms.filter((r) => r.kind === 'fight').length;
    let alive = 1, xp = 0, k = 0;
    for (const room of [...d.rooms, { kind: 'boss' }]) {
      if (room.kind === 'fight' || room.kind === 'trap' || room.kind === 'boss') alive *= chances[k++];
      if (room.kind === 'fight') xp += alive * (pay.xp * 0.4) / fights;
      if (room.kind === 'boss') xp += alive * pay.xp * 0.6;
    }
    const perHour = xp / played.hours;
    return [d.name, d.minutes, fmt(pay.xp), fmt(pay.gold), d.drops, renownFor(d), one(renownFor(d) / ((runSeconds(d, p)) / 3600)),
      `${(perHour / zone.xpPerHour).toFixed(2)} times`, pct(played.hurt)];
  }));

  // the approaches
  say('### The approaches (Real game code)', '',
    'Cautious is a tenth slower and half as likely to wound on a failed roll; Bold a tenth faster and 1.6 times as likely; neither changes',
    'the odds (`js/runs.js`). Each run\'s XP and gold under each (its loot) is set by `node tools/simulate.mjs tune` so that the three pay',
    'the same an hour for the typical hero at its level, going in again and again, once the six-hour rests that a second injury forces are',
    'counted (doc: "the three settings pay about the same per hour once rest time for injuries is counted"). Rest weighs more on a short',
    'dungeon than a long raid, so each run has its own loot. Worked out from the rules; "Played" is 1,000 real runs of each through',
    '`catchUp`, for the injuries.', '');
  table(['Run', 'Loot (Cautious, Bold)', 'Hurt a run (C, S, B)', 'Rest share of the hour (C, S, B)', 'Pay an hour against Steady (C, B)', 'Played: hurt a run (C, S, B)'], RUNS.filter((d) => !isEndless(d)).map((d) => {
    const h = Object.fromEntries(APPROACH_IDS.map((id) => [id, typicalHourly(gear, d, id)]));
    const vs = (id) => h[id].perHour / h.steady.perHour;
    for (const id of ['cautious', 'bold']) check(Math.abs(vs(id) - 1) <= 0.03, `${d.name}: ${APPROACHES[id].name} pays ${pct(vs(id))} of Steady an hour, rest included (within 3%)`, 3);
    const played = Object.fromEntries(APPROACH_IDS.map((id) => [id, playRuns(gear, d, 1000, { race: 'human', cls: 'apprentice', approach: id })]));
    return [d.name, `${d.loot.cautious}, ${d.loot.bold}`, APPROACH_IDS.map((id) => h[id].q.toFixed(2)).join(', '),
      APPROACH_IDS.map((id) => pct(h[id].rest / (h[id].t + h[id].rest))).join(', '), `${pct(vs('cautious'))}, ${pct(vs('bold'))}`,
      APPROACH_IDS.map((id) => played[id].hurt.toFixed(2)).join(', ')];
  }));

  // careers that run dungeons and raids
  const runners = allRunners();
  const questers = all.filter((c) => c.pattern === 'twice');
  say('Careers that run dungeons and raids (the morning-and-evening player): on each look the hero goes into the newest run open to them, then',
    'quests for the rest of the eight hours; a hero with two injuries rests six hours first (on their own, as the game does). Against the same',
    `player questing only. ${runners.length} careers, middle values.`, '');
  table(['Play', 'Days to 12', 'Days to 25', 'Days to 40', 'Days to 60', 'Runs to 60', 'Cleared', 'Injuries a run', 'Hours resting', 'Renown at 60'], [
    ['Questing only', ...[12, 25, 40, 60].map((L) => one(median(questers.map((c) => c.day[L])))), '-', '-', '-', '-', '-'],
    ['Runs, then questing', ...[12, 25, 40, 60].map((L) => one(median(runners.map((c) => c.day[L])))),
      fmt(median(runners.map((c) => c.runs))), pct(median(runners.map((c) => c.clears / c.runs))), (median(runners.map((c) => c.hurt / c.runs))).toFixed(2),
      one(median(runners.map((c) => c.restHours))), fmt(median(runners.map((c) => c.renown)))],
  ]);
  say('The runner goes into the newest dungeon or raid of any region, so from level 30 the far regions\' runs (step 5). These careers leave',
    'the campaign and the Forgotten Beyond alone (see below).', '');

  // ----- companions and bond
  {
    const bond = tuneBond(runners);
    const at = (L) => runners.map((c) => c.bond[L]).filter((x) => x != null);
    const most = (c) => Object.entries(c.save.hero.bond).sort((x, y) => y[1] - x[1]).find((b) => b[1] > 0)?.[0];
    say('### Companions and bond (Real game code)', '',
      'From level 5 the runner above takes along the companion each run\'s card suggests (the one who answers the first trait their class does',
      'not), hiring them at the Guild when the fee can be paid (Phase 4, step 3). Bond is the time in runs a companion spends with the hero,',
      'each their own. Rob\'s choice: the companion used most reaches rank 3 about level 30 and rank 5 about level 60. The hours each rank',
      `takes (\`BOND_HOURS\` in \`data/companions.js\`, set by \`node tools/simulate.mjs tune\`): ${BOND_HOURS.slice(2).map((h, i) => `rank ${i + 2} ${h}`).join(', ')}`,
      `(measured now: ${bond.slice(2).join(', ')}). The bond of the companion used most, in hours, as the hero first stands at each level:`, '');
    table(['Level', ...BOND_MARKS], [
      ['10th percentile', ...BOND_MARKS.map((L) => one(quantile(at(L), 0.1)))],
      ['Middle', ...BOND_MARKS.map((L) => one(median(at(L))))],
      ['90th percentile', ...BOND_MARKS.map((L) => one(quantile(at(L), 0.9)))],
      ['Rank of the middle', ...BOND_MARKS.map((L) => rankFor(median(at(L)) * 3600))],
    ]);
    for (const [L, r] of [[30, 3], [60, 5]]) {
      const share = at(L).filter((h) => rankFor(h * 3600) >= r).length / runners.length;
      check(share >= 0.4 && share <= 0.7, `the companion used most is at bond rank ${r} or more by level ${L} in ${pct(share)} of ${runners.length} runner careers (about half)`, 4);
    }
    const counts = Object.fromEntries(COMPANION_IDS.map((id) => [id, runners.filter((c) => most(c) === id).length]));
    say(`By level 60 the runner has hired ${median(runners.map((c) => c.save.hero.hired.length))} of the eight (middle) and spent ${fmt(median(runners.map((c) => c.save.hero.stats.guild)))} gold at the Guild.`,
      `The companion used most: ${COMPANION_IDS.filter((id) => counts[id]).sort((a, b) => counts[b] - counts[a]).map((id) => `${COMPANIONS[id].short} in ${counts[id]}`).join(', ')} careers.`, '');
  }

  // ----- the Forgotten Beyond
  {
    const d = BEYOND, L = d.level, raw = rawPower(gear, L, 0.5, 1, d), ans = typicalAnswers(d, L);
    const back = (n) => skilledOdds(d, L, raw, ans, false, n);
    const target = runTarget(d), got = typicalOdds(gear, d);
    check(Math.abs(got - target) <= RUN_SLACK, `${d.name}: ${pct(got)} of expeditions come back whole for a typical hero at level ${L}, every length alike (target ${pct(target)}, within ${RUN_SLACK * 100} points)`, 3);
    const played = playRuns(gear, d, 2000, { cls: 'squire' });
    check(Math.abs(played.cleared - got) <= 0.03, `${d.name}: 2,000 real expeditions came back whole ${pct(played.cleared)} (worked out ${pct(got)})`, 3);
    // the Mythic chance an expedition carries: back whole from n places, then the roll at n places
    let mythic = 0;
    for (let n = d.shortest; n <= d.longest; n++) mythic += back(n) * mythicChance(d, n);
    mythic /= d.longest - d.shortest + 1;
    const zone = payZone(d);
    say('### The Forgotten Beyond (Real game code)', '',
      `An expedition into the Unmade Country from level ${L} (step 5; doc, The Forgotten Beyond): places keep coming, a quarter of an hour each, until`,
      `a roll fails or its hidden length runs out, 30 minutes to 6 hours (${d.shortest} to ${d.longest} places, each length as likely), rolled as the hero sets out and`,
      'never shown. Nothing shortens it. Every place rolls, any of the eight traits, and banks its pay as it is crossed: ' +
        `${PAY_RATE.beyond} times ${zone.name}'s questing XP an hour (${fmt(runPay(d).xp)} XP and ${fmt(runPay(d).gold)} gold a place).`,
      'No ordinary finds. Coming back whole pays renown for the time out there and rolls for a Mythic weapon, 5% after half an hour to 75%',
      'after six; an expedition that does not come back whole brings nothing Mythic. Set so the typical level-60 hero comes back whole from',
      'about 75% of expeditions, averaged over every length. Out there every trait is met, so the typical hero here is each level-40 class in',
      `turn (its own two answers and a companion answering one more), with its skills: ${BUILDS} builds each, spent as a player does. Its moves`,
      'roll failed places again, which no amount of power does past the 99% cap, so the Beyond is set against them.', '');
    table(['Length', 'Places', 'Back whole (typical hero)', 'Mythic if back whole', 'Mythic an expedition', 'Renown if back whole'],
      [2, 4, 8, 12, 16, 20, 24].map((n) => [n * d.roomMinutes >= 60 ? `${n * d.roomMinutes / 60} hour${n * d.roomMinutes === 60 ? '' : 's'}` : `${n * d.roomMinutes} minutes`, n, pct(back(n)),
        pct(mythicChance(d, n)), pct(back(n) * mythicChance(d, n)), renownFor(d, n * d.roomMinutes)]));
    say(`Worked out, over every length: back whole ${pct(got)}, a Mythic weapon from ${pct(mythic)} of expeditions (one in about ${one(1 / mythic)}). Played,`,
      `2,000 expeditions through \`catchUp\` (Dwarves of every level-40 class in turn, with those builds): back whole ${pct(played.cleared)}, ${one(played.places)} places crossed on average, ${pct(played.hurt)} hurt, a Mythic`,
      `weapon from ${pct(played.mythic)}, ${one(played.hours)} hours out on average, ${(played.xpPerHour / zone.xpPerHour).toFixed(2)} times ${zone.name}'s questing XP an hour while out. Other heroes:`,
      `no trait answered ${pct(typicalOdds(gear, d, L, { none: true }))}, a Halfling ${pct(typicalOdds(gear, d, L, { lucky: true }))}, an Elf or Orc ${pct(typicalOdds(gear, d, L, { mult: 1.1 }))}, unlucky to lucky gear`,
      `${pct(typicalOdds(gear, d, L, { q: 0.1 }))} to ${pct(typicalOdds(gear, d, L, { q: 0.9 }))}, 10 levels on ${pct(typicalOdds(gear, d, L + 10))}, 40 levels on (level 100) ${pct(typicalOdds(gear, d, L + 40))}.`, '');
  }

  // ----- Ascended tiers: reported, not targeted (Rob's Phase 3 decisions); paid as the level they match (Rob, after step 5)
  {
    say('### Ascended tiers (Real game code, reported)', '',
      'A dungeon or raid the hero has cleared can be played again at Ascended I, then II, then III (step 5), each opened by clearing the one',
      "before: Realmwalker's numbers, 1.4, 2 and 2.8 times as hard; 1.5, 2 and 3 times the renown; finds one to three tiers better; 1.25 to",
      '1.8 times as likely to wound; a room more for each tier (and a second trait for the Ashen Crypt). Rob chose these numbers to be',
      "reported, not targeted. The pay is not Realmwalker's 2, 4 and 8 times: after step 5 Rob chose to pay each tier XP and gold as a run of",
      'its kind would at the level its difficulty matches, for its own length (`paysLike` in `data/dungeons.js`, set by `tune`): the level at',
      'which the typical hero clears the tier as often as the run itself was set to be cleared, 60 at most, since no zone pays more past it.',
      'For each run and tier: that level (searched to 100), what the tier pays an hour there (failures and rest counted, Steady) against',
      'questing in the best zone open at that level and against the newest run of its kind open at that level (Steady).', '');
    const rows = [], gear = wide; // past 60 the gear heroes really wear there
    let most = { ratio: 0 };
    for (const base of RUNS.filter(canAscend)) for (const t of [1, 2, 3]) {
      const d = ascend(base, t), want = runTarget(base);
      let L = base.level;
      while (L < 100 && odds(d, typicalPower(gear, L, 0.5, 1, d), typicalAnswers(d, L)) < want) L++;
      const reached = odds(d, typicalPower(gear, L, 0.5, 1, d), typicalAnswers(d, L)) >= want;
      const h = hourly(d, typicalPower(gear, L, 0.5, 1, d), typicalAnswers(d, L)).perHour;
      const quest = bestZone(L).xpPerHour;
      const peer = RUNS.filter((x) => x.type === base.type && x.level <= L).at(-1);
      const ph = hourly(peer, typicalPower(gear, L, 0.5, 1, peer), typicalAnswers(peer, L)).perHour;
      if (reached && h / ph > most.ratio) most = { ratio: h / ph, what: `${d.name} at level ${L}`, peer, quest: h / quest };
      rows.push([base.name, ASCENDED[t].name, reached ? L : 'past 100', d.payLevel, fmt(runPay(d).xp), pct(odds(d, typicalPower(gear, L, 0.5, 1, d), typicalAnswers(d, L))),
        `${(h / quest).toFixed(1)} times`, `${(h / ph).toFixed(1)} times (${peer.name})`]);
    }
    table(['Run', 'Tier', 'Level as hard as the run', 'Pays as level', 'XP a clear', 'Chance there', 'XP an hour against questing', 'XP an hour against the newest run of its kind'], rows);
    say(`The richest: ${most.what}, ${most.ratio.toFixed(1)} times what ${most.peer.name} (level ${most.peer.level}), the newest ${most.peer.type} open there, pays an hour`,
      `(${most.quest.toFixed(1)} times questing). Both sides count the rest that injuries bring, so a tier at about 1 pays an hour as going on does;`,
      'it is played for its better finds and its renown. A tier that matches a level past 60 pays as a level-60 run of its kind for its own length.', '');
  }

  // ----- the campaign: Phase 3's done-when
  say('## The campaign (Real game code)', '',
    'Phase 3 is done when "a simulated hero clears the campaign at the intended odds". The Footprints North (Phase 3, step 4) is ten',
    'chapters, played by the run rules: chapter 1 at about 95% for a hero at level 1 (no trait answered: the story companion answers from level 5), chapters',
    '2 to 10 at 82% each for the typical hero at the chapter\'s level with one trait answered (Rob\'s Phase 3 decisions). The chapters',
    'open one after another and a told chapter is never played again. Each chapter\'s difficulty and its loot under Cautious and Bold are',
    'set by `node tools/simulate.mjs tune`. Columns as for the dungeons above; "Played" is 2,000 chapters through `catchUp`, by a hero',
    'of a starting class that answers none of the chapter\'s traits.', '');
  const crows = [];
  for (const d of CHAPTERS) {
    const L = d.level, target = runTarget(d), got = typicalOdds(gear, d);
    const cls = ['squire', 'scout', 'apprentice'].find((c) => !d.traits.includes(START_CLASSES[c].answers));
    const played = playRuns(gear, d, 2000, { cls });
    check(Math.abs(got - target) <= RUN_SLACK, `${d.name}: ${pct(got)} to finish for a typical hero at level ${L} (target ${pct(target)}, within ${RUN_SLACK * 100} points)`, 3);
    check(Math.abs(played.cleared - got) <= 0.03, `${d.name}: 2,000 real chapters finished ${pct(played.cleared)} (worked out ${pct(got)})`, 3);
    crows.push([`${d.chapter}. ${d.title}`, L, ZONE_BY_ID[d.zone].name, d.minutes, `${d.rooms.length} and the climax`, d.traits.join(', '), pct(target), pct(got), pct(played.cleared),
      pct(typicalOdds(gear, d, L, { none: true })), pct(typicalOdds(gear, d, L, { both: true })), pct(typicalOdds(gear, d, L, { lucky: true })),
      pct(typicalOdds(gear, d, L, { mult: 1.1 })), `${pct(typicalOdds(gear, d, L, { q: 0.1 }))} to ${pct(typicalOdds(gear, d, L, { q: 0.9 }))}`,
      pct(odds(d, typicalPower(gear, L + 5, 0.5, 1, d), typicalAnswers(d, L + 5)))]);
  }
  table(['Chapter', 'Level', 'Zone', 'Minutes', 'Scenes', 'Traits', 'Target', 'Worked out', 'Played', 'No trait', 'Both traits', 'Halfling', 'Elf or Orc', 'Unlucky to lucky gear', '5 levels on'], crows);

  const story = [];
  for (const race of RACE_IDS) for (const cls of CLASS_IDS) for (let s = 1; s <= SEEDS; s++) story.push(runnerCareer(race, cls, s, { campaign: true }));
  const toldAll = story.filter((c) => c.chapters === CHAPTERS.length);
  check(toldAll.length === story.length, `every one of ${story.length} careers that follow the story tells all ten chapters within ${CAREER_DAYS} days (${toldAll.length} did)`, 3);
  say(`Careers that follow the story (the morning-and-evening player): on each look the hero sets out on the next chapter if it is open,`,
    'else goes into the newest dungeon or raid open to them, then quests for the rest of the eight hours (a hero with two injuries rests',
    `first). ${story.length} careers, every race and starting class. Real heroes come to a chapter with their own gear, race and class, often a`,
    'level or two past it, so they finish more often than the typical hero above. "First try" is the share of careers that finished',
    'the chapter at the first attempt.', '');
  table(['Chapter', 'Level', 'Target', 'First try', 'Tries (middle, most)', 'Level when played (middle)', 'Day told (middle)'], CHAPTERS.map((d) => {
    const went = story.filter((c) => c.tries[d.id]);
    const first = went.filter((c) => c.firstClear[d.id]).length / Math.max(1, went.length);
    return [`${d.chapter}. ${d.title}`, d.level, pct(runTarget(d)), pct(first), `${median(went.map((c) => c.tries[d.id]))}, ${Math.max(...went.map((c) => c.tries[d.id]))}`,
      median(went.map((c) => c.level[d.id])), one(median(went.map((c) => c.told[d.id])))];
  }));
  const allTries = story.map((c) => Object.values(c.tries).reduce((x, y) => x + y, 0));
  const firsts = story.flatMap((c) => CHAPTERS.filter((d) => c.tries[d.id]).map((d) => (c.firstClear[d.id] ? 1 : 0)));
  const done = story.map((c) => c.told.ch10).filter((x) => x != null);
  say(`The whole campaign: told in ${median(allTries)} tries (middle; ${Math.min(...allTries)} to ${Math.max(...allTries)}), ${pct(firsts.reduce((x, y) => x + y, 0) / firsts.length)} of chapters finished at the first`,
    `try, the tenth chapter told on day ${one(median(done))} (middle; ${one(quantile(done, 0.1))} to ${one(quantile(done, 0.9))} for the 10th to 90th percentile). Renown at the end:`,
    `${fmt(median(story.map((c) => c.renown)))} (middle).`, '');

  // ----- the sets (Phase 5, step 5)
  setSection(gear, say, table, check, runners, allCollectors());
  await part('errands');
  await part('crafting');
  await part('craftlate');
  await part('craftforks');
  await part('craftreborn');

  // ----- class forks
  await part('forks');

  // ----- the Arena (Phase 6, step 2)
  {
    say('## The Arena (Worked out)', '',
      'An Arena run worked out exactly (`arenaOdds` in `js/arena.js`) for a hero with no bonus that touches it, at each level, with the',
      "unlucky tenth's, the middle and the lucky tenth's gear. Its worth is its XP as a multiple of what questing the best zone pays in the",
      `time its wound costs (${ARENA_COST} hours: half the six-hour rest two wounds force). XP a win: ${ARENA.xp} hours of the best zone's XP`,
      `times the fight's number, to fight ${ARENA.xpGrowsTo}. The target: about ${ARENA_TARGET} times for the middle hero (Rob, after Phase 6: the`,
      `Arena is for renown, not XP). Renown a win: ${ARENA.renown} times what a cleared run pays an hour at the hero's level (6 + level / 4);`,
      `its fame is the run's renown over the same time as a multiple of that, the target about ${ARENA_RENOWN_TARGET}.`, '');
    const rows = ARENA_LEVELS.map((L) => { const w = [0.1, 0.5, 0.9].map((q) => arenaWorth(gear, L, q)); return { L, w }; });
    table(['Level', 'Worth (unlucky, middle, lucky)', 'Wins (middle)', "Gold, hours of the best zone's", 'Renown (middle)', 'Fame (unlucky, middle, lucky)'], rows.map(({ L, w }) =>
      [L, w.map((x) => x.ratio.toFixed(2)).join(', '), w[1].wins.toFixed(2), w[1].gold.toFixed(3), w[1].renown.toFixed(1), w.map((x) => x.fame.toFixed(2)).join(', ')]));
    const mid = median(rows.map((r) => r.w[1].ratio));
    check(Math.abs(mid - ARENA_TARGET) <= 0.1, `the Arena: the middle hero's run worth ${mid.toFixed(2)} times questing's XP, the rest counted (target about ${ARENA_TARGET})`, 6);
    const fame = median(rows.map((r) => r.w[1].fame));
    check(Math.abs(fame - ARENA_RENOWN_TARGET) <= 0.2, `the Arena: the middle hero's run worth ${fame.toFixed(2)} times a cleared run's renown an hour, the rest counted (target about ${ARENA_RENOWN_TARGET})`, 6);
    // the hard rule: Arena gold never pays for healing. A run's gold is capped at half an hour of the best zone's; healing the
    // wound it ends in costs at least four hours of it (the rest floor, two hours, at twice)
    const worst = Math.max(...ARENA_LEVELS.map((L) => { const h = { ...arenaHero, level: L, injuries: 1 }; return goldCapOf(h) / healPrice(h, { kind: 'quest' }); }));
    check(worst < 1, `hard rule: Arena gold never pays for healing (a run's gold at most ${(worst * 100).toFixed(0)}% of healing its wound)`, 6);
    say(`A run's gold is capped at ${ARENA.goldCap} hours of the best zone's gold; healing one wound at the temple costs at least four`,
      `(the most a run pays is ${(worst * 100).toFixed(0)}% of it), so Arena gold never pays for healing. The Orc's first fight never rolls for a wound.`, '');
  }

  // ----- encounters on the road (Phase 6, step 3)
  {
    const twice = all.filter((c) => c.pattern === 'twice');
    say('## Encounters on the road (Real game code, and Worked out)', '',
      `While questing, one roll in ${Math.round(1 / ENCOUNTER.chance)} at the end of each two-minute step (about one every ${Math.round(2 / ENCOUNTER.chance)} minutes), at most ${ENCOUNTER.waiting} waiting:`,
      'a player who looks in morning and evening finds three nearly every time. A third are lore, a third boons (half an hour of the',
      "zone's gold or XP, 20 to 40 dust, or a find), a third dilemmas. The simulated player reads the lore, takes the boons and takes the",
      "safe door, so difficulty and the gold rule are set against a hero who never gambles (`meetAll` in `tools/play.mjs`).", '');
    say(`A morning-and-evening career deals with ${fmt(median(twice.map((c) => c.road.met)))} encounters on the way to 60 (every pattern: ${fmt(median(all.map((c) => c.road.met)))}); `,
      `the tolls take ${(median(all.map((c) => c.road.tolls / c.road.earned)) * 100).toFixed(1)}% of the gold it earns.`, '');
    await part('road');
  }

  // ----- the Nemesis (Phase 6, step 4)
  {
    const careers = RACE_IDS.flatMap((race) => ['squire', 'scout', 'apprentice'].map((cls, i) => duelCareer(race, cls, i + 1)));
    const q = (xs, p) => { const v = xs.filter((x) => x != null).sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(p * v.length))] : null; };
    const d1 = (x) => (x == null ? 'not reached' : x.toFixed(1));
    const R = NEMESIS.reckoning;
    say('## The Nemesis (Real game code)', '',
      `The rival's power keeps pace with the hero's level: a typical hero of that level wins the first duel ${Math.round(rivalAim(0) * 100)}% of the time (the rival at`,
      `${Math.round(rivalShare(0) * 100)}% of their Arena power), sliding evenly to ${Math.round(rivalAim(R - 1) * 100)}% for the ${R === 10 ? 'tenth' : R + 'th'} defeat (${Math.round(rivalShare(R - 1) * 100)}%), and ${Math.round(rivalAim(R, true) * 100)}% at the Reckoning (${Math.round(rivalShare(R, true) * 100)}%)`,
      `(ten defeats, not fifteen, and the growth reshaped: Rob, after step 4). A won duel pays ${NEMESIS.hours} hours of the best open zone's XP and gold`,
      `x the challenge (the rival's power over the hero's) and ${NEMESIS.finds} + the challenge's whole part in finds (it was an hour x challenge^1.5 and one find).`,
      `${careers.length} morning-and-evening careers (every race, the three starting classes) that duel whenever the rival is there and`,
      'otherwise run the newest dungeon or raid, played 40 days (past 60). The simulated player of every other measure never duels.', '');
    const marks = Array.from({ length: R }, (_, i) => i + 1);
    const pct = (x) => (x == null ? '-' : `${(x * 100).toFixed(0)}%`);
    table(['Defeats', 'Day (middle)', 'Level (middle)', 'Day (slowest tenth)', 'Chance at the duel (middle)'], marks.map((n) => {
      const at = careers.map((c) => c.defeats[n - 1]);
      return [n, d1(q(at.map((x) => x?.day), 0.5)), d1(q(at.map((x) => x?.level), 0.5)), d1(q(at.map((x) => x?.day), 0.9)),
        pct(q(careers.flatMap((c) => c.chances.filter((x) => x.defeats === n - 1).map((x) => x.chance)), 0.5))];
    }));
    const rk = careers.map((c) => c.reckoning);
    const rkChance = q(careers.flatMap((c) => c.chances.filter((x) => x.defeats >= R).map((x) => x.chance)), 0.5);
    const hours = careers.flatMap((c) => c.payHours);
    say(`Met on day ${d1(q(careers.map((c) => c.met?.day), 0.5))} (at the end of the first two-minute step past level ${NEMESIS.level}). The middle chance at the Reckoning: ${pct(rkChance)}.`,
      `A won duel paid ${q(hours, 0.5).toFixed(1)} hours of the best zone's XP in the middle (${q(hours, 0.1).toFixed(1)} to ${q(hours, 0.9).toFixed(1)}, the tenths), with the hero's bonuses.`,
      `The Reckoning won by ${rk.filter(Boolean).length} of ${careers.length} careers in 40 days (middle day ${d1(q(rk.map((x) => x?.day), 0.5))}, level ${d1(q(rk.map((x) => x?.level), 0.5))}).`,
      `Duels started: ${fmt(q(careers.map((c) => c.duels), 0.5))} a career (${fmt(q(careers.map((c) => c.losses), 0.5))} lost); duels paid ${((q(careers.map((c) => c.duelXp / Math.max(1, c.xp)), 0.5)) * 100).toFixed(0)}% of the XP earned.`,
      `Level 60 on day ${d1(q(careers.map((c) => c.day60), 0.5))} (the runners who never duel: ${d1(median(runners.map((c) => c.day[60]).filter((x) => x != null)))}).`,
      `Gold held to 60, hours of the best zone's: the middle career's most ${q(careers.map((c) => Math.max(0, ...c.held)), 0.5).toFixed(1)}.`, '');
  }

  // ----- the World Bosses (Phase 6, step 5)
  {
    const pct = (x) => `${Math.round(x * 100)}%`;
    say('## The World Bosses (Real game code)', '',
      `Rob's plan, Phase 6 choice 5: the ladder opens once the campaign is told, one rung at a time; each phase is rolled like a boss room, with the`,
      `companion along; rung 1 about ${pct(WORLD_BOSS.target)} for a typical level-60 hero (difficulty ${WORLD_BOSS.first}, set by \`tune\`), each rung ${Math.round((WORLD_BOSS.step - 1) * 100)}% harder, the endless`,
      `rung ${Math.round((WORLD_BOSS.endless - 1) * 100)}% harder (and paying ${Math.round((WORLD_BOSS.endless - 1) * 100)}% more) each time it falls. Realmwalker's lengths, renown and XP (x ${WORLD_BOSS.xp}); no gold, no finds;`,
      `a wound ${pct(WORLD_BOSS.onClear)} of the time after felling it, ${pct(WORLD_BOSS.onFail)} after a lost phase, with every reduction and the half floor.`,
      `Cautious brings ${pct(WORLD_BOSS.loot.cautious)} of the XP and Bold ${pct(WORLD_BOSS.loot.bold)}, so the three pay alike an hour (a World Boss wounds so often that`,
      'the rest it forces weighs heavily).', '',
      'The chance to fell each rung for a typical hero (worked out: the middle gear of each level, the companion answering the first trait, the',
      'skills spent as the simulated player spends them):', '');
    const LV = [60, 70, 80, 90, 100];
    table(['Rung', 'Boss', 'Phases', 'Length', 'XP', 'Renown', ...LV.map((L) => `Level ${L}`)], WORLD_RUNS.map((d) => [d.rung + (d.endless ? ' (endless)' : ''),
      BOSS_BY_ID[d.bossId].name, roomsOf(d).length, `${Math.floor(d.minutes / 60)}h ${String(d.minutes % 60).padStart(2, '0')}`, fmt(d.xp), d.renown,
      ...LV.map((L) => pct(typicalOdds(wide, d, L)))]));
    const one = WORLD_RUNS[0], worked = typicalOdds(gear, one, 60), played = playRuns(gear, one, 2000, { cls: 'scout' }); // a Scout answers neither of its traits
    check(Math.abs(worked - WORLD_BOSS.target) <= 0.03, `World Bosses: rung 1 ${pct(worked)} to fell for a typical level-60 hero (target ${pct(WORLD_BOSS.target)}, within 3 points)`, 6);
    check(Math.abs(played.cleared - worked) <= 0.03, `World Bosses: rung 1 played 2,000 times through catchUp, ${pct(played.cleared)} felled (worked out ${pct(worked)})`, 6);
    say(`Rung 1 played 2,000 times through catchUp by a typical level-60 hero: felled ${pct(played.cleared)} (worked out ${pct(worked)}); hurt after ${pct(played.hurt)} of fights;`,
      `${played.hours.toFixed(1)} hours a fight on average. Rob chose 5% a rung after Phase 7's report (it was 20%,`,
      'which no career climbed past the fourth rung). Other steps are worked out under "The ladder at other steps".', '');
    const careers = RACE_IDS.flatMap((race) => ['squire', 'scout', 'apprentice'].map((cls, i) => bossCareer(race, cls, i + 1)));
    const q = (xs, p) => { const v = xs.filter((x) => x != null).sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(p * v.length))] : null; };
    const d1 = (x) => (x == null ? 'none' : x.toFixed(1));
    const first = careers.map((c) => c.felled[0]);
    say(`${careers.length} morning-and-evening careers (every race, the three starting classes) that follow the story and, once it is told, fight the rung that`,
      `stirs whenever their chance is at least ${pct(BOSS_NERVE)}, else run the newest dungeon or raid, played 40 days. The simulated player of every other measure`,
      'never fights one.', '',
      `The campaign told on day ${d1(q(careers.map((c) => c.told?.day), 0.5))} (level ${d1(q(careers.map((c) => c.told?.level), 0.5))}). Rung 1 felled by ${first.filter(Boolean).length} of ${careers.length}, in the middle on day ${d1(q(first.map((x) => x?.day), 0.5))}`,
      `(level ${d1(q(first.map((x) => x?.level), 0.5))}); rungs felled by day 40: ${q(careers.map((c) => c.felled.length), 0.5)} in the middle (${q(careers.map((c) => c.felled.length), 0.1)} to ${q(careers.map((c) => c.felled.length), 0.9)}, the tenths);`,
      `level ${q(careers.map((c) => c.reached), 0.5)} at day 40. Fights: ${q(careers.map((c) => c.fights), 0.5)} a career, the middle chance going in ${pct(q(careers.flatMap((c) => c.chances.map((x) => x.chance)), 0.5) ?? 0)};`,
      `World Bosses paid ${(q(careers.map((c) => c.bossXp / Math.max(1, c.xp)), 0.5) * 100).toFixed(0)}% of the XP earned and wounded ${q(careers.map((c) => c.hurt), 0.5)} times a career.`, '');
  }

  for (const name of ['lives', 'reborn', 'ladder']) await part(name);

  say('## Summary', '');
  table(['Result', 'What'], checks.map((c) => [status(c), c.what]));
  say(`Took ${((performance.now() - t0) / 1000).toFixed(1)} seconds.`);
  return { md: md.join('\n') + '\n', checks, base, all };
}

// ---------------------------------------------------------------------------------------------------------------
// The final balance report's own sections (Phase 7, step 5): lives after the first, the forks past 60 and for a reborn hero, and the
// World Boss ladder at other steps with the late runs' Ascended tiers (Rob's choices 26 and 27).
export const LADDER_STEPS = [1.05, 1.1, 1.12, 1.2];
export const REBORN = { boons: Object.fromEntries(BOON_IDS.map((id) => [id, 2])), keep: Object.fromEntries(BUILDING_IDS.map((id) => [id, 7])) };
const pct = (x) => `${Math.round(x * 100)}%`, signed = (x) => `${x >= 0 ? '+' : ''}${(x * 100).toFixed(1)}%`;
function livesSection({ say, table, check }) {
  const lines = (stay) => RACE_IDS.flatMap((race, i) => ['squire', 'scout', 'apprentice'].flatMap((cls, j) => [1, 2, 3].map((s) => lineCareer(race, cls, s, { seed: 9900 + 100 * i + 10 * j + s, stay }))));
  say('## Lives after the first (Real game code)', '',
    '54 lines of heroes (every race and starting class, three each), four lives each: morning and evening, following the story drawn for that',
    'life, then the World Boss that stirs or the newest run. Each new hero is the same race and starting class, with a boon picked at random',
    'from the three offered, the gold left and the keep. Middle values; days are counted from the start of that life.', '');
  for (const [stay, what] of [[0, 'Retiring as soon as the story is told:'], [30, 'Staying a month in each life:']]) {
    const all = lines(stay), of = (n, f) => median(all.map((c) => c.lives[n]).filter(Boolean).map(f));
    say(what, '');
    table(['Life', 'Day level 60 is reached', 'Against the first', 'Story told on day', 'Chapters at the first try', 'Retired at level', 'Training Yard at the start', 'Most gold held to 60 (hours)', 'Most held past 60 (hours)', 'Gold on plinths', 'Rungs felled'],
      [0, 1, 2, 3].map((n) => {
        const lives = all.map((c) => c.lives[n]).filter(Boolean), tries = lives.flatMap((l) => Object.values(l.chapters));
        return [n + 1, one(of(n, (l) => l.day60)), n ? signed(of(n, (l) => l.day60) / of(0, (l) => l.day60) - 1) : '-', one(of(n, (l) => l.told.day)), pct(tries.filter(Boolean).length / tries.length),
          one(of(n, (l) => l.level)), one(of(n, (l) => l.yard)), one(of(n, (l) => l.held)), one(of(n, (l) => l.late)), fmt(of(n, (l) => l.plinths ?? 0)), one(of(n, (l) => l.rungs))];
      }));
    const held = Math.max(...[0, 1, 2, 3].map((n) => of(n, (l) => l.held)));
    check(held <= 3, `gold in every life${stay ? ', staying a month' : ''}: at most 3 hours of income held to level 60 (the middle line's most is ${one(held)})`, 7);
  }
  say('A hero who retires as soon as the story is told has built nothing in the keep (gold goes to power first), so only the boons carry over.',
    'Once all seven buildings stand at 10 the simulated player raises the Hall\'s plinths (Phase 8, step 6), the cheapest next step first: marble 100,000,',
    'bronze 250,000, silver 500,000 and gold 1,000,000 gold, looks only. "Gold on plinths" is what that life paid for them.', '');
}

function rebornSection({ wide, say, table, check }) {
  say('## The forks for a reborn hero (Worked out)', '',
    'The forks again, for a first hero (as above) and for a reborn one with every boon twice and every building at 7. Runs only; the widest gap over',
    'the four gold worths. Until after Phase 7 the forks from 60 were judged in level-60 gear; heroes\' gear goes on getting better to about level 90',
    `(${fmt(middleGear(wide, 60))} power worn at 60, ${fmt(middleGear(wide, 72))} at 72, ${fmt(middleGear(wide, 100))} at 100), and the level-40 classes were set again for it.`, '');
  const at = (L) => middleGear(wide, L), wideGap = (f) => f.cells.filter((c) => c.play === 'runs').reduce((w, c) => (Math.abs(c.gap) > Math.abs(w) ? c.gap : w), 0);
  const first = forkTable(at), again = forkTable(at, FORK_BUILDS, REBORN);
  table(['Fork', 'Levels', 'First hero', 'Reborn hero'], first.map((f, i) => [`${CLASSES[f.a].name} / ${CLASSES[f.b].name}`, f.span.join(' to '),
    ...[f, again[i]].map((x) => signed(wideGap(x)) + (Math.abs(wideGap(x)) > FORK_SLACK ? ' OFF' : ''))]));
  for (const f of again) check(Math.abs(f.worst.gap) <= FORK_SLACK, `the ${CLASSES[f.a].name}–${CLASSES[f.b].name} fork for a reborn hero, levels ${f.span.join(' to ')}: within ${FORK_SLACK * 100}% (widest ${signed(f.worst.gap)})`, 7);
}

function ladderSection({ wide, say, table }) {
  say('## The ladder at other steps (Real game code)', '',
    `Choice 27: the ladder as built (${pct(WORLD_BOSS.step - 1)} a rung) and at steeper steps; rung 1 is the same in all. First the typical hero's chance at each rung at level 100,`,
    `and in brackets a reborn hero's with the power boon twice (+${(boonSize('power', 2) * 100).toFixed(1)}% power); then 18 careers of 90 days (one life, as under The World Bosses), the`,
    'rungs felled by each day: the middle career, and in brackets the slowest and quickest tenth.', '');
  const mult = 1 + boonSize('power', 2);
  const q = (xs, p) => xs.slice().sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(p * xs.length))];
  const steps = LADDER_STEPS.map((step) => withStep(step, () => {
    const cs = RACE_IDS.flatMap((race) => ['squire', 'scout', 'apprentice'].map((cls, i) => bossCareer(race, cls, i + 1, { days: 90 })));
    const by = (day) => cs.map((c) => new Set(c.felled.filter((f) => f.day <= day).map((f) => f.rung)).size);
    return { step, odds: WORLD_RUNS.map((d) => `${pct(typicalOdds(wide, d, 100))} (${pct(typicalOdds(wide, d, 100, { mult }))})`),
      days: [14, 30, 60, 90].map((n) => `${q(by(n), 0.5)} (${q(by(n), 0.1)} to ${q(by(n), 0.9)})`), top: cs.filter((c) => c.felled.some((f) => f.rung === WORLD_RUNS.length)).length, n: cs.length,
      level: q(cs.map((c) => c.reached), 0.5), xp: q(cs.map((c) => c.bossXp / Math.max(1, c.xp)), 0.5) };
  }));
  table(['Rung', ...steps.map((s) => `${pct(s.step - 1)} a rung`)], WORLD_RUNS.map((d, i) => [d.rung, ...steps.map((s) => s.odds[i])]));
  table(['Step', 'Day 14', 'Day 30', 'Day 60', 'Day 90', 'Felled the top rung', 'Level at day 90', 'XP from World Bosses'], steps.map((s) => [`${pct(s.step - 1)} a rung`, ...s.days, `${s.top} of ${s.n}`, s.level, pct(s.xp)]));
  say('The late runs at their Ascended tiers: the typical hero\'s chance at levels 60, 80 and 100, and in brackets the reborn hero\'s.', '');
  table(['Run', 'Tier', 'Level 60', 'Level 80', 'Level 100'], RUNS.filter((d) => canAscend(d) && d.level >= 48).flatMap((base) => [1, 2, 3].map((t) => {
    const d = ascend(base, t);
    return [base.name, ASCENDED[t].name, ...[60, 80, 100].map((L) => `${pct(typicalOdds(wide, d, L))} (${pct(typicalOdds(wide, d, L, { mult }))})`)];
  })));
}

// ---------------------------------------------------------------------------------------------------------------
async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'tune') {
    const gear = gearSurvey();
    const t = tune(gear);
    for (const d of RUNS) console.log(`  ${d.id}: difficulty ${t[d.id]} (now ${d.difficulty}; typical power ${typicalPower(gear, d.level, 0.5, 1, d)} at level ${d.level})`);
    const tuned = RUNS.map((d) => ({ ...d, difficulty: t[d.id] }));
    const loot = tuneLoot(gear);
    for (const d of tuned.filter((x) => !isEndless(x))) {
      const h = Object.fromEntries(APPROACH_IDS.map((id) => [id, hourly(d, typicalPower(gear, d.level, 0.5, 1, d), typicalAnswers(d, d.level), id)]));
      console.log(`  ${d.id}: loot ${JSON.stringify(loot[d.id])} (now ${JSON.stringify(d.loot ?? {})}); hurt a run ${APPROACH_IDS.map((id) => h[id].q.toFixed(3)).join(' / ')}; rest share of the hour ${APPROACH_IDS.map((id) => (h[id].rest / (h[id].t + h[id].rest)).toFixed(2)).join(' / ')}`);
    }
    const pays = tunePays(gear);
    for (const [id, levels] of Object.entries(pays)) console.log(`  ${id}: paysLike ${JSON.stringify(levels)} (now ${JSON.stringify(RUN_BY_ID[id].paysLike ?? [])})`);
    console.log(`  bond: hours ${JSON.stringify(tuneBond())} (now ${JSON.stringify(BOND_HOURS)})`);
    const world = tuneWorld(gear);
    console.log(`  world bosses: first ${world.first} (now ${WORLD_BOSS.first}); loot ${JSON.stringify(world.loot)} (now ${JSON.stringify(WORLD_BOSS.loot)})`);
    const arena = tuneArena(gear);
    console.log(`  arena: TYPICAL_GEAR ${JSON.stringify(arena.typical)}${JSON.stringify(arena.typical) === JSON.stringify(TYPICAL_GEAR) ? ' (unchanged)' : ' (changed)'}`);
    console.log(`  arena: xp ${arena.xp} (now ${ARENA.xp}, worth ${arena.now.toFixed(2)} times questing)`);
    console.log(`  arena: renown ${arena.renown} (now ${ARENA.renown}, ${arena.fame.toFixed(2)} times a cleared run's renown an hour)`);
    return;
  }
  if (cmd === 'replay') {
    const [pattern = 'twice', race = 'human', cls = 'squire', s = '1'] = args;
    const c = career(pattern, race, cls, Number(s), { log: true });
    console.log(`${PATTERNS[pattern].name}, ${RACES[race].name} ${cls}, seed ${c.seed}:`);
    for (const l of c.lines) console.log('  ' + l);
    return;
  }
  const { md, checks } = await report();
  const path = fileURLToPath(new URL('./sim-report.md', import.meta.url));
  writeFileSync(path, md);
  for (const c of checks) console.log(`  ${c.ok ? 'ok   ' : c.due > 2 ? `Ph ${c.due}` : 'FAIL '}  ${c.what}`);
  console.log(`\nWrote ${path}`);
  const failed = checks.filter((c) => !c.ok && c.due <= 2).length;
  console.log(failed ? `${failed} Phase 2 result(s) not met.` : 'Every Phase 2 result met (the rest belong to later phases).');
  process.exit(failed ? 1 : 0);
}
const status = (c) => (c.ok ? 'met' : c.due > 2 ? `not yet (Phase ${c.due})` : '**NOT MET**');

if (!isMainThread && workerData?.part) parentPort.postMessage(runPart(workerData.part));
else if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
