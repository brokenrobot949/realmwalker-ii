// The class forks (Phase 4, step 5): what each class is worth an hour, worked out exactly from the game's own run rules,
// so a fork's two sides can be held within 3% of each other (Rob's Phase 2 and Phase 4 decisions, choice 6). Used by
// tools/simulate.mjs (the report and `tune`) and tools/check.mjs. Replaces tools/model.mjs, which modelled the forks before
// they were built.
//
// A hero of a class at a level: human (the race's XP counts the same for every class), the middle of the gear real heroes
// wear at that level, their points spent as the player in tools/play.mjs spends them (`nextSkill`: there is no suggested
// build, Rob's choice after step 4), BUILDS builds each, and the companion the run card suggests (the one who answers the
// first trait the class does not) at the bond rank expected at the level, going Steady.
//
// What a run is worth to them (`runValue`), worked out, not rolled: the run's rooms in order, each roll's chance with every
// skill counted exactly (the class's moves that roll a failed room again tried in their order, once a run each, as
// js/sim.js does), and from that the XP and gold each room banks, the finds (a Treasure room's, the boss's, a Delver's
// rarity better, Lockpick, Lucky Find, Sack, Hidden Cache, fortune), Grab and Run and Infernal Contract on a failure, the
// companion's move at bond rank 5, the blessing a Shrine gives (as the hero picks it: mending when hurt, else fortune,
// else wisdom), the time in the run (Dragon's Charge, speed, surplus) and the chance of a wound at each failure.
// The rest the wounds bring: a run begins with no injury or with one (a hero carries one and keeps going). From none, a
// wound carries one; from one, a wound forces a rest (Nell's Poultice and Healing Prayer halve it), Last Rites mends one
// after a clear, and Garrick's Shield Wall turns the second aside. Over many runs the share of runs begun with one is
// the chain's (w0 / (w0 + w1 + h1)), so the rests a run brings are w0 x w1 / (w0 + w1 + h1).
//
// Value: XP plus, at a gold worth g (0, 0.5, 1, 2), twenty times g for each gold, the gold finds sell for counted
// (Realmwalker's way: the doc's "at every value of gold"). Questing pays the same for every class (choice 5), so it adds
// the same to both sides of a fork in mixed play.

import { RUNS, BEYOND } from '../data/dungeons.js';
import { ZONES } from '../data/zones.js';
import { CLASSES } from '../data/classes.js';
import { COMPANIONS, BOND_HOURS, GUILD_LEVEL } from '../data/companions.js';
import { RARITY_WEIGHTS, SELL_VALUE } from '../data/loot.js';
import { SET_BY_RUN, SET_CHANCE, SET_RARITIES } from '../data/sets.js';
import { RARITIES } from '../data/items.js';
import { roomsOf, roomChances, shares, runPower, answers, injuryChance, restSeconds, shareSeconds, roomTime, bossDrops, wisdomOf,
  blessed, isRolled, isEndless, ascend, canAscend, isLucky, mythicChance, REST_BOTH, FLOOR, clearChance, heroRunSeconds } from '../js/runs.js';
import { fxOf, fits } from '../js/skills.js';
import { bonuses, lineOf, classAnswers, xpRate, goldRate, dropChance, BEAT } from '../js/rules.js';
import { roleOf, rankOf, COMPANION_IDS } from '../js/guild.js';
import { nextSkill, dice, fresh } from './play.mjs';
import { startRun } from '../js/actions.js';
import { catchUp, act } from '../js/game.js';
import { sellValue } from '../js/loot.js';

export const FORK_SLACK = 0.03; // Rob's Phase 2 decision: a fork's two sides within 3% an hour
export const GOLD_WEIGHTS = [0, 0.5, 1, 2];
export const BUILDS = 12;
// The nine forks: the two classes each class evolves into.
export const FORKS = Object.keys(CLASSES).filter((id) => Object.values(CLASSES).filter((c) => c.from === id).length === 2)
  .map((id) => Object.keys(CLASSES).filter((c) => CLASSES[c].from === id));
// Choice 6: a level-20 class is judged over levels 20 to 39; a level-40 class over 40 to 59 and, apart, from 60 on (to 72,
// where the last skill point comes).
export const SPANS = { 20: [[20, 39]], 40: [[40, 59], [60, 72]] };
const rankAt = (L) => (L >= 60 ? 5 : L >= 30 ? 3 : 1); // the bond expected (BOND_LEVEL in tools/simulate.mjs)

// ----- the heroes ---------------------------------------------------------------------------------------------------
const built = new Map();
// Build `s` of class `cls` at level L: every point of the line spent as the player spends them.
export function heroOf(cls, L, s) {
  const key = `${cls}|${L}|${s}`;
  if (built.has(key)) return built.get(key);
  const h = { id: `fork-${cls}-${s}`, race: 'human', cls, level: L, skills: {}, forks: {}, gear: {}, hired: [], bond: {}, companion: null, injuries: 0, ascents: {} };
  const rand = dice(31000 + 100 * s + L);
  for (let next = nextSkill(h, rand); next; next = nextSkill(h, rand)) {
    const [id, pick] = next;
    h.skills = { ...h.skills, [id]: (h.skills[id] ?? 0) + 1 };
    if (pick) h.forks = { ...h.forks, [id]: pick };
  }
  built.set(key, h);
  return h;
}
// The hero going into run `d` with the gear `gearPower`: the companion the run card suggests, at the bond expected (in the
// Forgotten Beyond, which suggests nobody, the one who answers the first trait the class does not).
export function readyHero(h, d, gearPower) {
  const own = [...classAnswers(h.cls), ...fxOf(h).answers];
  const t = d.traits.find((x) => !own.includes(x));
  const id = h.level >= GUILD_LEVEL && t ? COMPANION_IDS.find((c) => COMPANIONS[c].answers === t) : null;
  return { ...h, gear: { weapon: { slot: 'weapon', rarity: 3, power: gearPower } }, hired: id ? [id] : [], companion: id, bond: id ? { [id]: BOND_HOURS[rankAt(h.level)] * 3600 } : {} };
}

// ----- finds --------------------------------------------------------------------------------------------------------
// What a find sells for on average at a tier, a rarity better `better` times (never to Mythic), as js/loot.js rolls it.
const findWorth = new Map();
export function findValue(tier, better = 0) {
  const key = `${tier}|${better}`;
  if (findWorth.has(key)) return findWorth.get(key);
  const w = RARITY_WEIGHTS(tier), total = w.reduce((a, b) => a + b, 0), top = RARITIES.length - 2;
  const v = w.reduce((a, x, r) => a + (x / total) * SELL_VALUE[better ? Math.max(r, Math.min(top, r + better)) : r], 0);
  findWorth.set(key, v);
  return v;
}
// What a set piece sells for on average (Phase 5, step 5): the rarity rolled, at least Epic (Legendary at an Ascended tier),
// `better` on top, never past Legendary, as js/loot.js setPiece makes it.
export function setValue(tier, ascended = 0, better = 0) {
  const w = RARITY_WEIGHTS(tier), total = w.reduce((a, b) => a + b, 0);
  return w.reduce((a, x, r) => a + (x / total) * SELL_VALUE[Math.min(SET_RARITIES[1], Math.max(r, SET_RARITIES[0] + (ascended ? 1 : 0)) + better)], 0);
}
// The chance the boss's first find is one of the run's set pieces.
const setChance = (d) => (SET_BY_RUN[d.id] ? SET_CHANCE[d.type] ?? 0 : 0);

// ----- one run, worked out -------------------------------------------------------------------------------------------
// The DP over the moves still unused (a bit each) and Halfling luck, as `clearFrom` in js/runs.js, but keeping, room by
// room, the chance of reaching it, of passing it, and of failing it (and of failing it after the Warlock's Pact).
function walk(h, d, chances) {
  const rerolls = fxOf(h).rerolls, lucky = isLucky(h);
  let states = new Map([[`0:${lucky ? 1 : 0}`, 1]]);
  return chances.map((c) => {
    let reach = 0;
    for (const w of states.values()) reach += w;
    if (!c) return { reach, pass: reach, fail: 0, pact: 0 };
    const next = new Map(), put = (k, w) => next.set(k, (next.get(k) ?? 0) + w);
    let fail = 0, pact = 0;
    for (const [k, w] of states) {
      const [mask, luck] = k.split(':').map(Number);
      c.each.forEach((p, j) => {
        const q = w / c.each.length;
        put(k, q * p);
        let failing = q * (1 - p), m = mask, wound = false;
        rerolls.forEach((r, n) => {
          if (m & (1 << n) || !fits(r, c.kind, c.ts[j])) return;
          m |= 1 << n;
          put(`${m}:${luck}`, failing * p * r.frac);
          failing *= 1 - p * r.frac;
          if (r.wound) wound = true;
        });
        if (luck) { put(`${m}:0`, failing * (p / 2)); failing *= 1 - p / 2; }
        if (wound) pact += failing; else fail += failing;
      });
    }
    states = next;
    let pass = 0;
    for (const w of next.values()) pass += w;
    return { reach, pass, fail, pact };
  });
}

// A run's worth to hero `h` (ready for it), begun with `carried` injuries (0 or 1), with blessing `blessing` once its
// Shrine is passed (null: none, or no Shrine): XP, gold, the finds' sale value, seconds in the run, the chance of a wound,
// the chance to clear. For the Forgotten Beyond, an expedition of `places` places.
function runWith(h, d, carried, blessing, places = null) {
  const hero = { ...h, injuries: carried };
  const fx = fxOf(hero), role = roleOf(hero, d), power = runPower(hero, d);
  const rooms = isEndless(d) ? roomsOf(d).slice(0, places) : roomsOf(d);
  const chances = roomChances(d, power, answers(hero, d), null, hero).slice(0, rooms.length);
  const steps = walk(hero, d, chances);
  const s = shares(d, hero, 'steady');
  const share = shareSeconds(d, power, 'steady', bonuses(hero).speed, fx.surplus);
  const mover = role.id && role.rank >= 5 ? role.id : null;
  const shrine = rooms.findIndex((r) => r.kind === 'shrine');
  const firstFight = rooms.findIndex((r) => r.kind === 'fight');
  const firstTreasure = rooms.findIndex((r) => r.kind === 'treasure');
  const lockpick = Math.min(1, fx.lockpick);
  const treasureFind = (1 - lockpick) * findValue(d.tier, role.treasure) + lockpick * findValue(d.tier, role.treasure + 1);
  let xp = 0, gold = 0, finds = 0, secs = 0, wound = 0, clear = 0;
  rooms.forEach((room, i) => {
    const st = steps[i], b = shrine >= 0 && i > shrine ? blessing : null;
    secs += st.reach * roomTime(hero, d, share, i, room);
    if (room.kind === 'treasure') {
      const n = 1 + (mover === 'tamsin' && i === firstTreasure ? 1 : 0) + fx.treasure + Math.min(1, fx.luckyFind);
      finds += st.reach * n * treasureFind;
    }
    if (!isRolled(room)) {
      if (!isEndless(d) && fx.cache && rooms[i + 1]?.kind === 'boss') finds += st.reach * findValue(d.tier);
      return;
    }
    const wise = wisdomOf(hero, b);
    if (room.kind === 'boss') {
      const ash = mover === 'sable' ? 1.25 : 1;
      xp += st.pass * Math.round(s.boss.xp * wise * ash);
      gold += st.pass * Math.round(s.boss.gold * wise * ash);
      const fortune = blessed(hero, b, 'fortune') ? 1 + Math.min(1, fx.blessing) : 0;
      finds += st.pass * ((bossDrops(d) + fortune + (mover === 'liesl' ? 1 : 0)) * findValue(d.tier, role.boss)
        + setChance(d) * (setValue(d.tier, d.ascended ?? 0, role.boss) - findValue(d.tier, role.boss)));
      clear = st.pass;
    } else if (room.kind === 'fight' || isEndless(d)) {
      const twice = room.kind === 'fight' && mover === 'durra' && i === firstFight ? 2 : 1;
      xp += st.pass * Math.round(s.room.xp * wise) * twice;
      gold += st.pass * Math.round(s.room.gold * wise) * twice;
    }
    if (!isEndless(d) && fx.cache && rooms[i + 1]?.kind === 'boss') finds += st.pass * findValue(d.tier);
    // a failure here: what Grab and Run and Infernal Contract bank, and the wound
    const failed = st.fail + st.pact;
    if (fx.grab) { xp += failed * s.room.xp; gold += failed * s.room.gold; }
    if (fx.contract && !isEndless(d)) { xp += failed * Math.round(s.boss.xp * fx.contract); gold += failed * Math.round(s.boss.gold * fx.contract); }
    const turned = (room.kind === 'trap' && fx.trapSafe) || (mover === 'garrick' && carried === 1) || (mover === 'rusk' && room.kind === 'boss');
    if (!turned) wound += st.fail * injuryChance(hero, d, power, room.kind, b, 'steady') + st.pact;
  });
  if (isEndless(d)) {
    clear = steps.at(-1).pass;
    finds += clear * mythicChance(d, places) * SELL_VALUE[RARITIES.length - 1];
  }
  return { xp, gold, finds, secs, wound, clear };
}
const add = (a, b, k = 1) => { for (const x of Object.keys(b)) a[x] = (a[x] ?? 0) + b[x] * k; return a; };
// Begun with `carried` injuries: the Shrine's blessing as the hero picks it (two of the three offered, each pair as likely).
function runFrom(h, d, carried, places) {
  const hasShrine = !isEndless(d) && roomsOf(d).some((r) => r.kind === 'shrine');
  if (!hasShrine) return runWith(h, d, carried, null, places);
  const hurt = carried > 0 && !fxOf(h).mending;
  const odds = hurt ? { mending: 2 / 3, fortune: 1 / 3 } : { fortune: 2 / 3, wisdom: 1 / 3 };
  return Object.entries(odds).reduce((sum, [b, p]) => add(sum, runWith(h, d, carried, b, places), p), {});
}
// One run's worth an hour of run and rest, over many runs: the chain over the injuries carried in.
export function runValue(h, d) {
  const lengths = isEndless(d) ? Array.from({ length: d.longest - d.shortest + 1 }, (_, i) => d.shortest + i) : [null];
  const mean = (carried) => lengths.reduce((sum, n) => add(sum, runFrom(h, d, carried, n), 1 / lengths.length), {});
  const r0 = mean(0), r1 = mean(1);
  const heal = rankOf(h, h.companion) >= 5 && h.companion === 'osric' ? r1.clear : 0;
  const pi1 = r0.wound + r1.wound + heal > 0 ? r0.wound / (r0.wound + r1.wound + heal) : 0;
  const per = add(add({}, r0, 1 - pi1), r1, pi1);
  const rests = pi1 * r1.wound;
  const sick = { ...h, injuries: 2 };
  let rest = restSeconds(sick, 2);
  const floor = Math.round(REST_BOTH * FLOOR);
  if (fxOf(h).halfRest) rest = Math.max(floor, Math.round(rest / 2));
  if (h.companion === 'nell' && rankOf(h, 'nell') >= 5) rest = Math.max(floor, Math.round(rest / 2));
  return { ...per, rest: rests * rest, hours: (per.secs + rests * rest) / 3600 };
}
// Its worth an hour at gold worth g.
export const perHour = (v, g) => (v.xp + 20 * g * (v.gold + v.finds)) / v.hours;

// ----- questing ------------------------------------------------------------------------------------------------------
// The best zone open at level L, an hour of it (the same for every class).
export function questValue(L, g) {
  const z = ZONES.filter((x) => x.moveOn !== false && x.level <= L).at(-1);
  const h = { race: 'human', cls: 'knight', level: L, skills: {}, forks: {} };
  const finds = (3600 / BEAT) * dropChance(h, z) * findValue(z.tier);
  return xpRate(h, z) + 20 * g * (goldRate(h, z) + finds);
}

// ----- a class at a level --------------------------------------------------------------------------------------------
// The newest dungeon and raid open at level L.
export const newest = (L, type) => RUNS.filter((d) => d.type === type && d.level <= L).sort((a, b) => a.level - b.level).at(-1);
// From 60 on (choice 6): the Ascended tiers this hero clears two times in three, of a dungeon (`type`) or a raid, each
// with its worth; the one played is the one that pays best an hour at the gold worth judged (the hardest often pays no
// more, its pay level held at 60, and clears less often, so more power would sometimes be worth less).
export function tiersCleared(h, gearPower, type) {
  const out = [];
  for (const base of RUNS.filter((d) => d.type === type)) for (const t of [1, 2, 3]) {
    const d = ascend(base, t), ready = readyHero(h, d, gearPower);
    if (clearChance(ready, d) >= 2 / 3) out.push({ d, v: runValue(ready, d) });
  }
  return out;
}
export const bestTier = (tiers, g) => tiers.reduce((b, x) => (!b || perHour(x.v, g) > perHour(b.v, g) ? x : b), null);
// What the runs are worth an hour to build `s` of class `cls` at level L, at each gold worth: `runs` the newest dungeon
// and raid half each (from 60, half the Forgotten Beyond and half the Ascended tiers, a dungeon's and a raid's a
// quarter each: raids pay more an hour, so one tier alone would say more about which kind a class's answers suit than
// about the class), and `mixed` half questing, half those runs (choice 6, by time).
// `extra`: fields of the hero beside (a reborn hero's boons and keep, Phase 7, step 5).
export function classHour(cls, L, s, gear, extra = null) {
  const h = extra ? { ...heroOf(cls, L, s), ...extra } : heroOf(cls, L, s), gp = gear(L);
  const tiers = L >= 60 ? ['dungeon', 'raid'].map((k) => tiersCleared(h, gp, k)) : null;
  const fixed = tiers ? [[runValue(readyHero(h, BEYOND, gp), BEYOND), 2]]
    : ['dungeon', 'raid'].map((k) => { const d = newest(L, k); return [d && runValue(readyHero(h, d, gp), d), 1]; });
  return Object.fromEntries(GOLD_WEIGHTS.map((g) => {
    const vals = tiers ? [...fixed, ...tiers.map((list) => [bestTier(list, g)?.v, 1])] : fixed;
    const played = vals.filter(([v]) => v), weight = played.reduce((a, [, w]) => a + w, 0);
    const run = played.reduce((a, [v, w]) => a + w * perHour(v, g), 0) / weight;
    return [g, { runs: run, mixed: (run + questValue(L, g)) / 2 }];
  }));
}
// A class over a span of levels: its average worth an hour over the levels and builds, for each play and gold worth.
export function classSpan(cls, [from, to], gear, builds = BUILDS, extra = null) {
  const out = Object.fromEntries(GOLD_WEIGHTS.map((g) => [g, { runs: 0, mixed: 0 }]));
  let n = 0;
  for (let L = from; L <= to; L++) for (let s = 0; s < builds; s++) {
    const v = classHour(cls, L, s, gear, extra);
    for (const g of GOLD_WEIGHTS) { out[g].runs += v[g].runs; out[g].mixed += v[g].mixed; }
    n += 1;
  }
  for (const g of GOLD_WEIGHTS) { out[g].runs /= n; out[g].mixed /= n; }
  return out;
}
// Every fork in every span, play and gold worth: each side's worth an hour and the gap (the first side's over the
// second's, less one).
export function forkTable(gear, builds = BUILDS, extra = null) {
  return FORKS.flatMap(([a, b]) => SPANS[CLASSES[a].level].map((span) => {
    const va = classSpan(a, span, gear, builds, extra), vb = classSpan(b, span, gear, builds, extra);
    const cells = GOLD_WEIGHTS.flatMap((g) => ['mixed', 'runs'].map((play) => ({ g, play, a: va[g][play], b: vb[g][play], gap: va[g][play] / vb[g][play] - 1 })));
    return { a, b, span, cells, worst: cells.reduce((w, c) => (Math.abs(c.gap) > Math.abs(w.gap) ? c : w)) };
  }));
}

// ----- played, to check the working out -------------------------------------------------------------------------------
// The same hero sent into run `d` `n` times through catchUp (js/game.js), as the phone plays it, half the runs begun with
// one injury, each with fresh dice: what a run pays, finds, takes and wounds on average, begun with none and with one, put
// together by the same chain as `runValue`. Compared with `runValue` in the report and by tools/check.mjs.
export function playValue(h, d, n, seed = 1) {
  const save = fresh('human', lineOf(h.cls)[0], seed);
  const out = [0, 1].map(() => ({ xp: 0, gold: 0, finds: 0, secs: 0, wound: 0, clear: 0, heal: 0, n: 0 }));
  const base = d.base ?? d, t = d.ascended ?? 0;
  for (let i = 0; i < n; i++) {
    const hero = save.hero, carried = i % 2, o = out[carried];
    Object.assign(hero, { level: h.level, xp: 0, cls: h.cls, skills: { ...h.skills }, forks: { ...h.forks }, hired: [...h.hired], companion: h.companion,
      bond: { ...h.bond }, injuries: carried, bag: [], ascents: t ? { [base.id]: t } : {} });
    hero.gear = { ...Object.fromEntries(Object.keys(hero.gear).map((k) => [k, null])), weapon: { ...h.gear.weapon, id: 'w' } };
    const start = save.clock;
    act(save, startRun(save, base.id, 'steady', t));
    const { events } = catchUp(save, save.clock + heroRunSeconds(hero, d, save.activity.power, 'steady') * 1000 + 1000);
    for (const e of events) {
      if (e.type === 'pay' && e.run) { o.xp += e.xp; o.gold += e.gold; }
      if (e.type === 'drop' && e.run) o.finds += sellValue(e.item);
      if (e.type === 'injury') o.wound += 1;
      if (e.type === 'move' && e.companion === 'osric') o.heal += 1;
      if (e.type === 'runEnd') { o.secs += (e.at - start) / 1000; if (e.cleared) o.clear += 1; }
    }
    o.n += 1;
    if (save.activity.kind === 'rest') catchUp(save, save.clock + (save.activity.restFor - save.activity.elapsed) * 1000 + 1000);
  }
  const [r0, r1] = out.map((o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === 'n' ? v : v / o.n])));
  const pi1 = r0.wound + r1.wound + r1.heal > 0 ? r0.wound / (r0.wound + r1.wound + r1.heal) : 0;
  return { ...add(add({}, r0, 1 - pi1), r1, pi1), w0: r0.wound, w1: r1.wound };
}
