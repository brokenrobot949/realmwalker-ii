// The simulator (Phase 2): node tools/simulate.mjs
// Plays hundreds of hero careers and writes what it found to tools/sim-report.md (design doc, The simulator and
// checks). Two kinds of result, kept apart in the report:
//   Real game code   questing, levels, gold, drops, gear and (Phase 3) dungeons, injuries, rest and renown: every
//                    hero is played through catchUp in js/game.js, the one function the phone calls, by the player in
//                    tools/play.mjs. What these sections report is what happens on the phone.
//   Model            the class forks, not built yet (Phase 4): tools/model.mjs works them out from Realmwalker's
//                    bonuses under the real run rules, using the gear the real heroes here actually wear.
//
//   node tools/simulate.mjs                                   everything, and write tools/sim-report.md
//   node tools/simulate.mjs replay <pattern> <race> <class> <seed>   one career again, level by level
//   node tools/simulate.mjs tune                              the difficulty that sets each dungeon at its target
// Every career is seeded, so any run can be repeated exactly. tools/check.mjs uses `pacing` for its pacing check.

import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { startQuest, startRun, runBlocked } from '../js/actions.js';
import { catchUp, act } from '../js/game.js';
import { SESSION, goldRate, xpToNext } from '../js/rules.js';
import { RACES } from '../data/races.js';
import { START_CLASSES } from '../data/heroes.js';
import { ZONES, ZONE_BY_ID } from '../data/zones.js';
import { RARITIES } from '../data/items.js';
import { DUNGEONS, DUNGEON_BY_ID } from '../data/dungeons.js';
import { roomChances, clearFrom, runSeconds, runPay, renownFor, surplus, speedOf, ESCORT_LEVEL } from '../js/runs.js';
import { HOUR, DAY, fresh, visit, schedule, PATTERNS, MISSED } from './play.mjs';
import { forksModel, MODEL_NOTES } from './model.mjs';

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
  while (save.hero.level < upTo) {
    const { events } = catchUp(save, save.clock + SESSION * 1000);
    for (const e of events) if (e.type === 'level') reached[e.level] = (e.at - start) / HOUR;
    act(save, startQuest(save, save.activity.zone));
  }
  return { reached, save };
}

// ---------------------------------------------------------------------------------------------------------------
// One career: a hero played by a pattern's player until level 60 or CAREER_DAYS days. Returns what happened.
const careerSeed = (pattern, race, cls, s) => 1000 * (Object.keys(PATTERNS).indexOf(pattern) + 1) + 100 * RACE_IDS.indexOf(race) + 10 * CLASS_IDS.indexOf(cls) + s;

export function career(pattern, race, cls, s, { log = false } = {}) {
  const seed = careerSeed(pattern, race, cls, s);
  const visits = schedule(pattern, NIGHT_MONDAY, CAREER_DAYS + 7, seed);
  const start = visits[0];
  const save = fresh(race, cls, seed, start);
  const out = { pattern, race, cls, seed, day: {}, hours: {}, gold: {}, levelAt: {}, idlePeak: 0, idlePeakAt: null, lines: [] };
  const rest = visits.slice(1).filter((t) => t <= start + CAREER_DAYS * DAY);
  for (let i = 0; i < rest.length && save.hero.level < 60; i++) {
    const before = { clock: save.clock, quest: save.hero.stats.questSeconds };
    let zone = save.activity.zone; // where the hero is as each event happens (they move on during a catch-up)
    const r = visit(save, rest[i], rest[i + 1] ?? null);
    const h = save.hero;
    for (const e of r.events) {
      if (e.type === 'moveOn') zone = e.zone;
      if (e.type !== 'level' || out.day[e.level] != null) continue;
      out.day[e.level] = (e.at - start) / DAY;
      // questing runs unbroken from the start of a catch-up until the session ends, so this is exact
      out.hours[e.level] = (before.quest + (e.at - before.clock) / 1000) / 3600;
      if (log) out.lines.push(`day ${one(out.day[e.level])}, ${one(out.hours[e.level])} questing hours: level ${e.level} in ${ZONE_BY_ID[zone].name}`);
    }
    for (const L of MILESTONES) if (h.level >= L && !out.gold[L]) out.gold[L] = { held: h.gold, earned: h.stats.gold };
    const idle = h.gold / goldRate(h, bestZone(h.level));
    if (idle > out.idlePeak) { out.idlePeak = idle; out.idlePeakAt = h.level; }
  }
  // the level reached by day 1, 7, 14 and 30 (a career ends at 60)
  for (const d of [1, 7, 14, 30]) out.levelAt[d] = Math.max(1, ...Object.keys(out.day).filter((L) => out.day[L] <= d).map(Number));
  out.finalLevel = save.hero.level;
  out.finds = save.hero.stats.found;
  out.sold = save.hero.stats.sold;
  return out;
}
const NIGHT_MONDAY = Date.UTC(2026, 0, 5, 0, 0);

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
export function gearSurvey(upTo = 60) {
  const at = {}; // level -> list of { power, filled, rarities }
  for (const race of RACE_IDS) for (const cls of CLASS_IDS) for (let s = 1; s <= SEEDS; s++) {
    const save = fresh(race, cls, 5000 + 100 * RACE_IDS.indexOf(race) + 10 * CLASS_IDS.indexOf(cls) + s);
    let seen = 1;
    while (save.hero.level < upTo) {
      catchUp(save, save.clock + HOUR);
      if (save.activity.kind === 'camp') act(save, startQuest(save, save.activity.zone));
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
// Runs (Phase 3). Each dungeon is set against the typical hero at its own level (Rob's Phase 3 decisions): the middle
// of the real gear above, no race bonus to power, and one trait answered (the Warden escort's, from level 5).
// Targets: 75% to clear, the Ashen Crypt about 95%. tools/check.mjs holds each within RUN_SLACK.
export const RUN_TARGET = { ashen_crypt: 0.95 };
export const runTarget = (d) => RUN_TARGET[d.id] ?? 0.75;
export const RUN_SLACK = 0.03;
const middleGear = (gear, L, q = 0.5) => quantile(gear[Math.min(60, Math.max(2, L))].map((g) => g.power), q);
export const typicalPower = (gear, L, q = 0.5, mult = 1) => Math.round((10 + 5 * L + middleGear(gear, L, q)) * mult);
// The escort answers the run's first trait from level 5; `extra` answers the second as well (a class that answers it).
export const typicalAnswers = (d, L, extra = false) => (L >= ESCORT_LEVEL ? Object.fromEntries(d.traits.slice(0, extra ? 2 : 1).map((t) => [t, 'escort'])) : {});
export const odds = (d, power, answered, lucky = false) => clearFrom(roomChances(d, power, answered), lucky);
export const typicalOdds = (gear, d, L = d.level, more = {}) =>
  odds(d, typicalPower(gear, L, more.q ?? 0.5, more.mult ?? 1), more.none ? {} : typicalAnswers(d, L, more.both), more.lucky);

// The difficulty that sets a dungeon at its target for the typical hero at its level.
export function tune(gear) {
  return Object.fromEntries(DUNGEONS.map((d) => {
    const p = typicalPower(gear, d.level), ans = typicalAnswers(d, d.level);
    let lo = p / 10, hi = p * 2;
    for (let i = 0; i < 100; i++) {
      const mid = (lo + hi) / 2;
      if (odds({ ...d, difficulty: mid }, p, ans) >= runTarget(d)) lo = mid; else hi = mid;
    }
    return [d.id, Math.round(lo * 100) / 100];
  }));
}

// Real runs through catchUp: a hero at the dungeon's level with the typical power (worn as one weapon of that power),
// sent into the run again and again with fresh dice. Measures the game's own engine against the odds worked out.
export function playRuns(gear, d, times = 2000, { race = 'dwarf', cls = 'squire', level = d.level } = {}) {
  let cleared = 0, hurt = 0, seconds = 0, renown = 0;
  const gearPower = middleGear(gear, level);
  for (let n = 0; n < times; n++) {
    const save = fresh(race, cls, 100000 * (DUNGEONS.indexOf(d) + 1) + n); // each dungeon its own dice
    const h = save.hero;
    h.level = level;
    h.gear = { ...Object.fromEntries(Object.keys(h.gear).map((k) => [k, null])), weapon: { ...h.gear.weapon, power: Math.round(gearPower) } };
    const before = save.clock;
    act(save, startRun(save, d.id));
    const { events } = catchUp(save, save.clock + runSeconds(d, save.activity.power) * 1000 + 1000);
    const end = events.find((e) => e.type === 'runEnd');
    if (end.cleared) cleared += 1;
    if (h.injuries) hurt += 1;
    renown += h.renown;
    seconds += (end.at - before) / 1000;
  }
  return { cleared: cleared / times, hurt: hurt / times, hours: seconds / times / 3600, renown: renown / times };
}

// Careers that run dungeons: the morning-and-evening player, who on each look sends the hero into the newest dungeon
// open to them (the run first, then questing for the rest of the eight hours) unless badly hurt, else quests.
export function runnerCareer(race, cls, s, { days = CAREER_DAYS, onVisit } = {}) {
  const seed = 7000 + 100 * RACE_IDS.indexOf(race) + 10 * CLASS_IDS.indexOf(cls) + s;
  const visits = schedule('twice', NIGHT_MONDAY, days + 7, seed);
  const start = visits[0];
  const save = fresh(race, cls, seed, start);
  const out = { race, cls, seed, day: {}, runs: 0, clears: 0, hurt: 0, restHours: 0 };
  for (const t of visits.slice(1).filter((x) => x <= start + days * DAY)) {
    if (save.hero.level >= 60) break;
    const r = visit(save, t, null, (sv, at) => catchUp(sv, at));
    for (const e of r.events) if (e.type === 'level' && out.day[e.level] == null) out.day[e.level] = (e.at - start) / DAY;
    onVisit?.(save, r);
    const h = save.hero;
    const open = DUNGEONS.filter((d) => !runBlocked(save, d)).at(-1);
    if (open && save.activity.kind !== 'run') {
      const ev = startRun(save, open.id);
      const w = act(save, ev);
      onVisit?.(save, { events: ev, written: w, action: true });
    }
  }
  const h = save.hero;
  Object.assign(out, { runs: h.stats.runs, clears: h.stats.clears, hurt: h.stats.hurt, restHours: h.stats.restSeconds / 3600, runHours: h.stats.runSeconds / 3600, renown: h.renown, level: h.level, save });
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The report.
function report() {
  const t0 = performance.now();
  const md = [];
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
    '`catchUp` in `js/game.js`, exactly as the phone does. The section marked **Model** works out what is not built yet',
    '(class forks) from Realmwalker\'s bonuses under the real run rules, in `tools/model.mjs`.', '');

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
    'end before their next look, sell what they will not wear once the bag passes 20, and put on anything better.',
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
    'Gold earned and still held, by level, across all careers (middle value). Nothing can be bought until Phase 5, so every coin',
    'earned is still held, apart from pieces sold. "Hours of income" is the gold held divided by an hour of gold in the hero\'s best zone.', '');
  table(['Level', 'Gold earned', 'Gold held', 'Hours of income held'], MILESTONES.map((L) => {
    const g = all.map((c) => c.gold[L]).filter(Boolean);
    const held = median(g.map((x) => x.held));
    return [L, fmt(median(g.map((x) => x.earned))), fmt(held), one(held / goldRate({ race: 'dwarf', cls: 'squire' }, bestZone(L)))];
  }));
  const peak = median(all.map((c) => c.idlePeak));
  const goldOk = check(peak <= IDLE_GOLD_HOURS, `gold: at most ${IDLE_GOLD_HOURS} hours of income held with nothing to buy (a typical hero peaks at ${one(peak)} hours; nothing to buy until Phase 5)`, 5);
  say(`The doc's rule, read as at most ${IDLE_GOLD_HOURS} hours of best-zone income held: ${goldOk ? 'met' : `**not met yet** (a typical hero's gold peaks at ${one(peak)} hours of income, just before a new zone raises the hourly rate). ` +
    'This is expected: Phase 5 brings the shop, blacksmith, enchanter, temple and Stronghold. It is reported, not counted as a failure, until then.'}`, '');
  say(`Selling pays little: a typical career finds ${fmt(median(all.map((c) => c.finds)))} pieces by level 60 and sells ${fmt(median(all.map((c) => c.sold)))}.`, '');

  // ----- gear
  const gear = gearSurvey();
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
    'Phase 3 should set run difficulty against real gear like this, as the model below does.', '');

  // ----- dungeons
  const pct = (x) => `${Math.round(x * 100)}%`;
  say('## Dungeons (Real game code)', '',
    'The Old Realm\'s six dungeons (Phase 3, step 2), each set against the typical hero at its own level: the middle of the real gear',
    'above, no race bonus to power, one trait answered (the Warden escort\'s, from level 5). "Worked out" is the exact chance from the',
    'rules in `js/runs.js`; "Played" is 2,000 runs through `catchUp` with fresh dice (a Dwarf Squire, who answers none of these traits',
    'but Cinder Maw\'s Swarm). The other columns are worked out: no trait answered, both answered, a Halfling (one failed room rolled',
    'again at half its chance), an Elf or Orc (10% more power), unlucky to lucky gear (the 10th to 90th percentile), and the same hero',
    '5 and 10 levels later.', '');
  const drows = [];
  for (const d of DUNGEONS) {
    const L = d.level, target = runTarget(d), got = typicalOdds(gear, d);
    const played = playRuns(gear, d, 2000, { cls: d.traits.includes('Swarm') ? 'scout' : 'squire' });
    check(Math.abs(got - target) <= RUN_SLACK, `${d.name}: ${pct(got)} to clear for a typical hero at level ${L} (target ${pct(target)}, within ${RUN_SLACK * 100} points)`, 3);
    check(Math.abs(played.cleared - got) <= 0.03, `${d.name}: 2,000 real runs cleared ${pct(played.cleared)} (worked out ${pct(got)})`, 3);
    const rooms = `${d.rooms.length} rooms and a boss`;
    drows.push([d.name, L, rooms, d.traits.join(', '), pct(target), pct(got), pct(played.cleared),
      pct(typicalOdds(gear, d, L, { none: true })), d.traits.length > 1 ? pct(typicalOdds(gear, d, L, { both: true })) : '-',
      pct(typicalOdds(gear, d, L, { lucky: true })), pct(typicalOdds(gear, d, L, { mult: 1.1 })),
      `${pct(typicalOdds(gear, d, L, { q: 0.1 }))} to ${pct(typicalOdds(gear, d, L, { q: 0.9 }))}`,
      pct(odds(d, typicalPower(gear, L + 5), typicalAnswers(d, L + 5))), pct(odds(d, typicalPower(gear, L + 10), typicalAnswers(d, L + 10)))]);
  }
  table(['Dungeon', 'Level', 'Rooms', 'Traits', 'Target', 'Worked out', 'Played', 'No trait', 'Both traits', 'Halfling', 'Elf or Orc', 'Unlucky to lucky gear', '5 levels on', '10 levels on'], drows);
  say('The Ashen Crypt opens at level 1, before the escort joins at 5, so its 95% is set with no trait answered.', '');

  say('What a dungeon pays, for the typical hero at its level. XP and gold are for a clear (the Fight rooms bank 40% of it as they go;',
    'a failed run keeps that). "Per hour" counts failures and the time they save: the average a run pays for an hour inside, against',
    'questing in the dungeon\'s own zone. Renown comes only with a clear, paid by the run\'s level and length. Injuries are per run.', '');
  table(['Dungeon', 'Minutes', 'XP', 'Gold', 'Drops', 'Renown', 'Renown an hour (cleared)', 'XP an hour against questing', 'Injured after a run'], DUNGEONS.map((d) => {
    const pay = runPay(d), played = playRuns(gear, d, 1000, { cls: 'squire' });
    const zone = ZONE_BY_ID[d.zone];
    const p = typicalPower(gear, d.level);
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

  // careers that run dungeons
  const runners = [];
  for (const race of RACE_IDS) for (const cls of CLASS_IDS) for (let s = 1; s <= SEEDS; s++) runners.push(runnerCareer(race, cls, s));
  const questers = all.filter((c) => c.pattern === 'twice');
  say('Careers that run dungeons (the morning-and-evening player): on each look the hero goes into the newest dungeon open to them, then',
    'quests for the rest of the eight hours; a hero with two injuries rests six hours first (on their own, as the game does). Against the same',
    `player questing only. ${runners.length} careers, middle values.`, '');
  table(['Play', 'Days to 12', 'Days to 25', 'Days to 40', 'Days to 60', 'Runs to 60', 'Cleared', 'Injuries a run', 'Hours resting', 'Renown at 60'], [
    ['Questing only', ...[12, 25, 40, 60].map((L) => one(median(questers.map((c) => c.day[L])))), '-', '-', '-', '-', '-'],
    ['Dungeons, then questing', ...[12, 25, 40, 60].map((L) => one(median(runners.map((c) => c.day[L])))),
      fmt(median(runners.map((c) => c.runs))), pct(median(runners.map((c) => c.clears / c.runs))), (median(runners.map((c) => c.hurt / c.runs))).toFixed(2),
      one(median(runners.map((c) => c.restHours))), fmt(median(runners.map((c) => c.renown)))],
  ]);
  say('Every dungeon here is in the Old Realm (levels 1 to 29); past level 28 the runner keeps going into the Cinder Maw, which pays',
    'little by then. The far regions\' dungeons and raids come in Phase 3, steps 3 and 5.', '');

  // ----- model

  say('## Class forks (Model)', '', ...MODEL_NOTES.forks, '');
  const forks = forksModel(gear);
  for (const block of forks.tables) { say(block.title, ''); table(block.head, block.rows); for (const n of block.notes ?? []) say(n); if (block.notes) say(''); }
  for (const c of forks.checks) checks.push(c);

  say('## Not measured yet', '', ...MODEL_NOTES.later, '');

  say('## Summary', '');
  table(['Result', 'What'], checks.map((c) => [status(c), c.what]));
  say(`Took ${((performance.now() - t0) / 1000).toFixed(1)} seconds.`);
  return { md: md.join('\n') + '\n', checks, base, all };
}

// ---------------------------------------------------------------------------------------------------------------
function main() {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'tune') {
    const gear = gearSurvey();
    const t = tune(gear);
    for (const d of DUNGEONS) console.log(`  ${d.id}: difficulty ${t[d.id]} (now ${d.difficulty}; typical power ${typicalPower(gear, d.level)} at level ${d.level})`);
    return;
  }
  if (cmd === 'replay') {
    const [pattern = 'twice', race = 'human', cls = 'squire', s = '1'] = args;
    const c = career(pattern, race, cls, Number(s), { log: true });
    console.log(`${PATTERNS[pattern].name}, ${RACES[race].name} ${cls}, seed ${c.seed}:`);
    for (const l of c.lines) console.log('  ' + l);
    return;
  }
  const { md, checks } = report();
  const path = fileURLToPath(new URL('./sim-report.md', import.meta.url));
  writeFileSync(path, md);
  for (const c of checks) console.log(`  ${c.ok ? 'ok   ' : c.due > 2 ? `Ph ${c.due}` : 'FAIL '}  ${c.what}`);
  console.log(`\nWrote ${path}`);
  const failed = checks.filter((c) => !c.ok && c.due <= 2).length;
  console.log(failed ? `${failed} Phase 2 result(s) not met.` : 'Every Phase 2 result met (the rest belong to later phases).');
  process.exit(failed ? 1 : 0);
}
const status = (c) => (c.ok ? 'met' : c.due > 2 ? `not yet (Phase ${c.due})` : '**NOT MET**');

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
