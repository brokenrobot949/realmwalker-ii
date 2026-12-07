// The model: what is not built yet, worked out from the design doc's rules and Realmwalker's numbers, so the
// simulator can report on it before it is built. Nothing here is game code and nothing in the game reads it. What is
// left of it is the class forks (Phase 4): the level-20 and level-40 classes' bonuses, valued per hour in questing,
// dungeons and raids. Runs themselves are real since Phase 3 (js/runs.js), and the forks are played by the real run
// rules: the same rolls, trait answers, injuries, rest, surplus and pay. Raids are real since Phase 3, step 3; for
// the forks a raid is shaped here as the Old Realm's are: about six rooms and a boss at 66%.
//
// Its one input from the real game is the gear real heroes wear at each level (gearSurvey in simulate.mjs).
// Every number below says where it comes from: "doc" (Realmwalker II design document) or "RW" (the first game).

import { ZONES } from '../data/zones.js';
import { RARITY_WEIGHTS, SELL_VALUE } from '../data/loot.js';
import { rollChance, clearFrom, surplus, speedOf, safetyOf, INJURY_ON_FAIL, REST_BOTH, FLOOR, ROOM_SHARE, PAY_RATE } from '../js/runs.js';

const power = (level, gear, mult = 1) => (10 + 5 * level + gear) * mult; // as js/runs.js runPower
const HOURS_PER_INJURY = REST_BOTH / 3600 / 2; // a six-hour rest heals two (js/runs.js)

// The level-20 and level-40 classes' bonuses (RW EVOLUTIONS perks, after its fork rebalances). The doc keeps "the
// current evolution's bonuses, as now" and gives no new numbers. `answers` are the doc's trait answers.
export const CLASSES = {
  knight: { name: 'Knight', tier: 2, power: 1.08, injury: 0.92, answers: ['Armoured'] },
  berserker: { name: 'Berserker', tier: 2, power: 1.11, answers: ['Swarm'] },
  ranger: { name: 'Ranger', tier: 2, xp: 1.08, answers: ['Beasts'] },
  thief: { name: 'Thief', tier: 2, gold: 1.10, reward: 1.12, answers: ['Elusive'] },
  mage: { name: 'Mage', tier: 2, power: 1.06, answers: ['Warded'] },
  acolyte: { name: 'Acolyte', tier: 2, power: 1.02, rest: 0.90, answers: ['Undead'] },
  paladin: { name: 'Paladin', tier: 3, power: 1.18, injury: 0.85, rest: 0.95, answers: ['Undead', 'Infernal'] },
  dragoon: { name: 'Dragoon', tier: 3, power: 1.08, timer: 0.80, answers: ['Armoured', 'Beasts'] },
  warlord: { name: 'Warlord', tier: 3, power: 1.15, reward: 1.10, answers: ['Armoured', 'Swarm'] },
  raider: { name: 'Raider', tier: 3, power: 1.10, injury: 1.30, reward: 1.25, answers: ['Swarm', 'Beasts'] },
  beastmaster: { name: 'Beastmaster', tier: 3, power: 1.13, drop: 1.15, reward: 1.10, answers: ['Beasts', 'Elusive'] },
  sharpshooter: { name: 'Sharpshooter', tier: 3, power: 1.22, injury: 0.95, answers: ['Elusive', 'Armoured'] },
  assassin: { name: 'Assassin', tier: 3, power: 1.13, reward: 1.14, gold: 1.05, answers: ['Elusive', 'Warded'] },
  shadowdancer: { name: 'Shadowdancer', tier: 3, power: 1.12, injury: 0.78, drop: 1.12, reward: 1.06, answers: ['Venomous', 'Warded'] },
  archmage: { name: 'Archmage', tier: 3, power: 1.22, xp: 1.05, answers: ['Swarm', 'Warded'] },
  warlock: { name: 'Warlock', tier: 3, power: 1.11, gold: 1.20, reward: 1.15, injury: 1.10, answers: ['Infernal', 'Venomous'] },
  cleric: { name: 'Cleric', tier: 3, power: 1.05, rest: 0.75, injury: 0.80, answers: ['Undead', 'Venomous'] },
  necromancer: { name: 'Necromancer', tier: 3, power: 1.15, drop: 1.05, xp: 1.05, answers: ['Undead', 'Infernal'] },
};
export const FORKS = [
  ['knight', 'berserker'], ['ranger', 'thief'], ['mage', 'acolyte'],
  ['paladin', 'dragoon'], ['warlord', 'raider'], ['beastmaster', 'sharpshooter'],
  ['assassin', 'shadowdancer'], ['archmage', 'warlock'], ['cleric', 'necromancer'],
];
const TRAITS = 8; // doc: Undead, Infernal, Armoured, Swarm, Warded, Elusive, Beasts, Venomous
// The class power content is set against: the average of every class at that stage, as RW anchored it.
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const rosterPower = (level) => (level < 20 ? 1 : mean(Object.values(CLASSES).filter((c) => c.tier === (level < 40 ? 2 : 3)).map((c) => c.power ?? 1)));

// ----- Run shapes for the forks ---------------------------------------------------------------------------------
// Rolled rooms before the boss, the target clear chance at the run's own level (Rob's Phase 3 targets), hours,
// pay as times questing XP an hour, drops on a clear. Dungeons as built: three rolled rooms and a boss, 75%.
export const SHAPES = {
  dungeon: { name: 'Dungeon', rooms: 3, target: 0.75, hours: (L) => (15 + 1.1 * L) / 60, pay: PAY_RATE.dungeon, drops: 3 },
  raid: { name: 'Raid', rooms: 6, target: 0.66, hours: (L) => (80 + 2.67 * L) / 60, pay: PAY_RATE.raid, drops: 5 },
};
const TWO_TRAIT_SHARE = 0.5; // how many runs carry two traits (five of the six Old Realm dungeons carry two)

// Each roll's chance and the clear chance, for a hero of power `p` against difficulty `d`, with `answered` the share
// of rooms whose trait is answered (the boss carries the main trait: answered when any is).
function rolls(shape, p, d, answered) {
  const dd = { difficulty: d };
  const n = Math.round(shape.rooms * answered);
  const out = [];
  for (let i = 0; i < shape.rooms; i++) { const q = rollChance(dd, p, 'fight', i < n); out.push({ mean: q, each: [q] }); }
  const b = rollChance(dd, p, 'boss', answered > 0);
  out.push({ mean: b, each: [b] });
  return out;
}
const clear = (ps) => clearFrom(ps, false);
// The difficulty that sets a run at its target for the typical hero.
function anchor(shape, p, answered = 1) {
  let lo = p / 5, hi = p * 5;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (clear(rolls(shape, p, mid, answered)) >= shape.target) lo = mid; else hi = mid;
  }
  return lo;
}
const gearAt = (gear, L, q = 0.5) => quantile(gear[Math.min(60, Math.max(2, L))].map((g) => g.power), q);
function quantile(xs, q) {
  const s = [...xs].sort((a, b) => a - b), i = (s.length - 1) * q, lo = Math.floor(i);
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (i - lo);
}

// ----- Class forks (RW's perks under the real staged runs) -------------------------------------------------------
// Value per hour of a hero's time, injuries' rest included, in XP, with gold counted at `goldWeight` (0 worthless,
// 1 a coin is worth the 20 XP it comes with; RW's fork audit learned to test several). Drops count at their sale price.
const zoneAt = (L) => ZONES.filter((z) => z.moveOn !== false && z.level <= L).at(-1);
const dropValue = (tier) => { const w = RARITY_WEIGHTS(tier); const sum = w.reduce((a, b) => a + b, 0); return w.reduce((a, x, r) => a + (x / sum) * SELL_VALUE[r], 0); };
const floor = (x) => Math.max(FLOOR, x);

function questValue(c, L, g) {
  const z = zoneAt(L);
  const xp = z.xpPerHour * (c.xp ?? 1), gold = z.goldPerHour * (c.gold ?? 1) + z.dropChance * 30 * (c.drop ?? 1) * dropValue(z.tier);
  return xp + g * 20 * gold;
}

function runValue(c, L, g, shape, gear) {
  const z = zoneAt(L);
  const p = power(L, gearAt(gear, L), c.power ?? 1);
  const typical = power(L, gearAt(gear, L), rosterPower(L));
  const d1 = anchor(shape, typical, 1), d2 = anchor(shape, typical, 0.5);
  // traits: a one-trait run is answered by the companion; a two-trait run is answered in full when the class
  // answers one of its traits (the companion takes the other), else half (doc: the same trait never counts twice)
  const nAns = c.answers.length;
  const covers = 1 - (choose(TRAITS - nAns, 2) / choose(TRAITS, 2));
  let value = 0, hours = 0;
  for (const [share, answered, d] of [[1 - TWO_TRAIT_SHARE, 1, d1], [TWO_TRAIT_SHARE * covers, 1, d2], [TWO_TRAIT_SHARE * (1 - covers), 0.5, d2]]) {
    const ps = rolls(shape, p, d, answered).map((r) => r.mean);
    const s = surplus({ difficulty: d }, p);
    const time = shape.hours(L) * (c.timer ?? 1) * speedOf(s);
    // walk the rooms: pay banked room by room, the boss's share and drops only on a clear
    let alive = 1, pay = 0, spent = 0, injuries = 0;
    ps.forEach((pr, i) => {
      const boss = i === ps.length - 1;
      spent += alive * time / ps.length;
      injuries += alive * (1 - pr) * INJURY_ON_FAIL * floor(c.injury ?? 1) * safetyOf(s);
      alive *= pr;
      pay += alive * (boss ? 1 - ROOM_SHARE : ROOM_SHARE / shape.rooms);
    });
    const base = shape.pay * z.xpPerHour * shape.hours(L) * (c.reward ?? 1);
    const xp = base * pay * (c.xp ?? 1), gold = (base / 20) * pay * (c.gold ?? 1) + alive * shape.drops * dropValue(z.tier + 1);
    value += share * (xp + g * 20 * gold);
    hours += share * (spent + injuries * HOURS_PER_INJURY * floor(c.rest ?? 1));
  }
  return value / hours;
}
const choose = (n, k) => (k > n ? 0 : k === 2 ? (n * (n - 1)) / 2 : 1);

// Play mixes: share of the hero's time questing, in dungeons, in raids.
export const MIXES = {
  questing: { name: 'Questing only', quest: 1, dungeon: 0, raid: 0 },
  mixed: { name: 'Mixed', quest: 0.5, dungeon: 0.25, raid: 0.25 },
  runs: { name: 'Runs only', quest: 0, dungeon: 0.5, raid: 0.5 },
};
export const GOLD_WEIGHTS = [0, 0.5, 1, 2];
export const FORK_SLACK = 0.03; // Phase 2 proposal: a fork's two sides within 3% (RW fixed gaps of 4 to 6%)

function value(cls, mix, g, gear) {
  const c = CLASSES[cls], levels = c.tier === 2 ? [20, 25, 30, 35] : [40, 45, 50, 55, 60];
  return mean(levels.map((L) => {
    const m = MIXES[mix];
    let v = 0;
    if (m.quest) v += m.quest * questValue(c, L, g);
    if (m.dungeon) v += m.dungeon * runValue(c, L, g, SHAPES.dungeon, gear);
    if (m.raid) v += m.raid * runValue(c, L, g, SHAPES.raid, gear);
    return v;
  }));
}

export function forksModel(gear) {
  const checks = [], rows = [];
  for (const [a, b] of FORKS) {
    const ratio = (mix, g) => value(a, mix, g, gear) / value(b, mix, g, gear);
    const r = (x) => `${x >= 1 ? '+' : ''}${((x - 1) * 100).toFixed(1)}%`;
    const counted = [];
    for (const mix of ['mixed', 'runs']) for (const g of GOLD_WEIGHTS) counted.push(ratio(mix, g));
    const worst = counted.reduce((w, x) => (Math.abs(x - 1) > Math.abs(w - 1) ? x : w), 1);
    const ok = Math.abs(worst - 1) <= FORK_SLACK;
    checks.push({ ok, due: 4, what: `fork ${CLASSES[a].name} or ${CLASSES[b].name}: within ${FORK_SLACK * 100}% in mixed and run play at every gold value (widest ${r(worst)}; model)` });
    rows.push([`${CLASSES[a].name} vs ${CLASSES[b].name}`, r(ratio('questing', 1)),
      ...GOLD_WEIGHTS.map((g) => r(ratio('mixed', g))), r(ratio('runs', 1)), ok ? 'within 3%' : `**${r(worst)}**`]);
  }
  const tables = [{
    title: 'How much more the first class earns per hour than the second (XP, gold at a weight, drops at sale price; injuries\' rest counted):',
    head: ['Fork', 'Questing only', 'Mixed, gold worth 0', 'Mixed, 0.5', 'Mixed, 1', 'Mixed, 2', 'Runs only (gold 1)', 'Widest (mixed and runs)'],
    rows,
    notes: [
      'Read "+5%" as: the first class earns 5% more per hour than the second. Gold worth 1 means a coin counts as much as the 20 XP it comes with.',
      'Under the real run rules (rolls up to 99%, failure falling steeply with power), power decides most forks, and by a lot: Realmwalker\'s',
      'bonuses were balanced for one roll a run. Phase 4 sets each class\'s bonuses again with the simulator.',
    ],
  }];
  return { tables, checks };
}

// ----- Words for the report ------------------------------------------------------------------------------------
export const MODEL_NOTES = {
  forks: [
    'Not built yet (Phase 4). The doc keeps "the current evolution\'s bonuses, as now" and gives no new numbers, so these are Realmwalker\'s',
    'level-20 and level-40 bonuses (power, XP, gold, rewards, drops, injuries, rest, speed) played under the doc\'s staged runs above. Each',
    'class is valued across its stage (levels 20 to 35, or 40 to 60), in its best zone and in dungeons and raids at its own level: value per',
    `hour of the hero's time, played by the real run rules (js/runs.js): ${HOURS_PER_INJURY} hours of rest per injury, injury on ${Math.round(INJURY_ON_FAIL * 100)}% of failed rolls, rest and injury`,
    `never below half, surplus power paying in speed and safety; ${TWO_TRAIT_SHARE * 100}% of runs carrying two traits. Mixed play is half`,
    'questing, a quarter dungeons, a quarter raids. The target (Phase 2 proposal): a fork\'s two sides within 3% in mixed and run play, at every',
    'gold value. Questing-only is shown but not judged, since class power does nothing there. Skills, companion roles and bond are left out.',
  ],
  later: [
    '- The forks are valued going in Steady, with no temple (raids, the approaches and the temple are real since Phase 3, step 3).',
    '- The forks are valued in dungeons and raids shaped as the Old Realm\'s, at Normal; the Ascended tiers and the Forgotten Beyond (real',
    '  since Phase 3, step 5) are left out of the fork values until Phase 4 builds the forks.',
    '- Skills, companion roles and bond: no numbers yet (Phase 4).',
    '- Realmwalker\'s last hard rules (Arena gold never paying for healing, only rebirth boons carrying power across rebirths) are listed in',
    '  `tools/check.mjs` and checked as their systems are built (Phases 6 and 7).',
  ],
};
