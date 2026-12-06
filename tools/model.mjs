// The model (Phase 2): what is not built yet, worked out from the design doc's rules and Realmwalker's numbers, so
// the simulator can report clear chances and class forks before Phases 3 and 4 build them. Nothing here is game
// code and nothing in the game reads it. Each piece is replaced by the real thing as it is built: runs, traits and
// injuries in Phase 3, the evolutions' bonuses and skills in Phase 4.
//
// Its one input from the real game is the gear real heroes wear at each level (gearSurvey in simulate.mjs).
// Every number below says where it comes from: "doc" (Realmwalker II design document) or "RW" (the first game).

import { ZONES } from '../data/zones.js';
import { RARITY_WEIGHTS, SELL_VALUE } from '../data/loot.js';

// ----- Realmwalker's rules (RW) -----------------------------------------------------------------------------------
// Success chance from hero power / difficulty: 70% at 1.0, 95% at 1.2, never below 5% (RW successChance).
export const curve = (ratio, cap = 0.95) => Math.min(cap, Math.max(0.05, 0.7 * Math.pow(ratio, 1.675)));
// Hero power: 10 + 5 x level + gear, times the race's and class's power bonus (RW computePower).
const power = (level, gear, mult = 1) => (10 + 5 * level + gear) * mult;
// Surplus power past the 95% point pays in speed and safety, never in odds (RW SURPLUS POWER; doc: "Power beyond what
// a room needs still pays, as in Realmwalker: rooms resolve faster and injuries get less likely").
const surplus = (ratio) => Math.max(1, ratio / 1.2);
const speedOf = (s) => Math.max(0.5, 1 - 0.2 * Math.log2(s));
const safetyOf = (s) => Math.max(0.25, 1 - 0.25 * Math.log2(s));
const INJURY_ON_FAIL = 0.6; // RW CONTENT_INJURY_CHANCE_FAILURE (doc: a failed roll ends the run and rolls for injury)
const HOURS_PER_INJURY = 3; // RW: "one injury is worth ~3h of forgone questing" (a 6-hour rest clears two)
const FLOOR = 0.5; // doc, Economy: rest time and injury chance never drop below half their base value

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

// ----- Runs (doc: Runs in stages; numbers RW) ---------------------------------------------------------------------
// Rooms with a roll before the boss (doc: a dungeon 3 or 4 rooms, a raid 5 or 6, a chapter 2 to 4 scenes and a
// climax; here every room rolls, as in the doc's "4 rooms and a boss"). Target clear chance at the run's own level
// (RW's anchors: dungeon 75%, raid 66%, campaign 82%). Hours a run takes, and its XP as hours of best-zone
// questing per hour of the run (RW: dungeons pay 2x, raids 2.5x, chapters 3x, while running).
export const SHAPES = {
  dungeon: { name: 'Dungeon (4 rooms and a boss)', rooms: 4, target: 0.75, hours: (L) => (15 + 0.75 * L) / 60, pay: 2, drops: 3 },
  raid: { name: 'Raid (6 rooms and a boss)', rooms: 6, target: 0.66, hours: (L) => (80 + 2.67 * L) / 60, pay: 2.5, drops: 5 },
  chapter: { name: 'Campaign chapter (3 scenes and a climax)', rooms: 3, target: 0.82, hours: (L) => (20 + 1.2 * L) / 60, pay: 3, drops: 2 },
};
const BOSS = 1.1; // the boss is the hardest roll (doc): 10% harder than the rooms (model's choice)
const ROOM_SHARE = 0.4; // rooms bank 40% of a run's pay between them, the boss 60% (model's choice)
const TWO_TRAIT_SHARE = 0.5; // how many runs carry two traits: the doc does not say (model's choice)

// The rules a run is played by. `cap` the most a roll can be; `bonus` the power an answered trait adds to a room.
export const RULES = {
  doc: { name: 'The doc as written', cap: 0.95, bonus: 1.08 },
  cap99: { name: 'Rooms up to 99%', cap: 0.99, bonus: 1.08 },
  gentle: { name: 'Rooms up to 99%, a gentler trait bonus', cap: 0.99, bonus: null }, // bonus sized below
};

// The chance of every roll in turn, for a hero of power `p` against rooms of difficulty `d`. `answered` is the
// share of rooms whose trait is answered (1 for a one-trait run with the companion answering it).
function rolls(shape, rules, p, d, answered) {
  const out = [];
  const nAns = Math.round(shape.rooms * answered);
  for (let i = 0; i < shape.rooms; i++) out.push(curve((p * (i < nAns ? rules.bonus : 1)) / d, rules.cap));
  out.push(curve((p * (answered >= 1 ? rules.bonus : 1)) / (d * BOSS), rules.cap)); // the boss carries the main trait
  return out;
}
const clear = (ps) => ps.reduce((a, b) => a * b, 1);
// Halfling luck (doc): once a run, a failed room is rolled again.
const clearLucky = (ps) => clear(ps) * (1 + ps.reduce((a, p) => a + (1 - p), 0));

// The difficulty that sets a run at its target for the typical hero, or as hard as it can be while every roll is
// still at the cap when the target cannot be reached. `answered`: the share of rooms the typical hero answers (doc:
// difficulty assumes the hero and companion answer one of the run's traits: every room of a one-trait run, about
// half of a two-trait run's).
function anchor(shape, rules, p, answered = 1) {
  const target = Math.min(shape.target, best(shape, rules) - 0.0005);
  let lo = p / 5, hi = p * 5;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (clear(rolls(shape, rules, p, mid, answered)) >= target) lo = mid; else hi = mid;
  }
  return lo;
}
function best(shape, rules) { return Math.pow(rules.cap, shape.rooms + 1); }

const gearAt = (gear, L, q = 0.5) => quantile(gear[Math.min(60, Math.max(2, L))].map((g) => g.power), q);
function quantile(xs, q) {
  const s = [...xs].sort((a, b) => a - b), i = (s.length - 1) * q, lo = Math.floor(i);
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (i - lo);
}
const pct = (x) => `${Math.round(x * 100)}%`;

export function runsModel(gear) {
  // the gentle bonus: what makes ignoring the companion cost 5 points on a level-40 dungeon, rooms up to 99%
  const p40 = power(40, gearAt(gear, 40), rosterPower(40));
  let lo = 1, hi = 1.08;
  for (let i = 0; i < 60; i++) {
    const b = (lo + hi) / 2, r = { cap: 0.99, bonus: b };
    const d = anchor(SHAPES.dungeon, r, p40);
    if (SHAPES.dungeon.target - clear(rolls(SHAPES.dungeon, r, p40, d, 0)) > 0.05) hi = b; else lo = b;
  }
  RULES.gentle.bonus = Math.round(lo * 1000) / 1000;

  const tables = [];
  const L = 40;
  for (const [key, rules] of Object.entries(RULES)) {
    const rows = [];
    for (const shape of Object.values(SHAPES)) {
      const p = power(L, gearAt(gear, L), rosterPower(L));
      const d = anchor(shape, rules, p);
      const at = (pw, answered = 1) => clear(rolls(shape, rules, pw, d, answered));
      const weak = power(L, gearAt(gear, L, 0.1), rosterPower(L)), strong = power(L, gearAt(gear, L, 0.9), rosterPower(L));
      const up = (n) => power(L + n, gearAt(gear, L + n), rosterPower(L + n));
      rows.push([shape.name, pct(best(shape, rules)), pct(at(p)) + (at(p) < shape.target - 0.005 ? ` (target ${pct(shape.target)})` : ''),
        pct(at(p, 0)), pct(clearLucky(rolls(shape, rules, p, d, 1))),
        `${pct(at(weak))} to ${pct(at(strong))}`, pct(at(up(5))), pct(at(up(10)))]);
    }
    tables.push({
      title: `**${rules.name}** (a roll is at most ${pct(rules.cap)}; an answered trait adds ${Math.round((rules.bonus - 1) * 1000) / 10}% power to its room). At level ${L}:`,
      head: ['Run (one trait)', 'Best possible without luck', 'Typical hero, trait answered', 'Trait not answered', 'Halfling, answered', 'Unlucky to lucky gear', '5 levels above', '10 levels above'],
      rows,
    });
  }
  // the same at levels 20 and 60, to show the level does not change the picture
  const spread = [];
  for (const [key, rules] of Object.entries(RULES)) for (const shape of Object.values(SHAPES)) {
    const vals = [20, 40, 60].map((lv) => {
      const p = power(lv, gearAt(gear, lv), rosterPower(lv));
      const d = anchor(shape, rules, p);
      return clear(rolls(shape, rules, p, d, 0));
    });
    spread.push(Math.max(...vals) - Math.min(...vals));
  }
  tables[tables.length - 1].notes = [
    `Levels 20 and 60 give the same picture as level 40 (the "trait not answered" column moves by at most ${Math.round(Math.max(...spread) * 100)} points between them).`,
    '',
    'What the model shows:',
    '- Under the doc as written, a run can never show more than 95% to the power of its rolls (77% for a dungeon, 70% for a raid, 81% for',
    '  a chapter, so the campaign\'s 82% cannot be reached), and a stronger or higher-level hero gains nothing on the headline chance.',
    '- A run of several rolls is far steeper than one roll. On Realmwalker\'s curve a roll\'s chance moves about 1.7% for each 1% of power;',
    '  over five rolls that becomes about 8% of the whole run. So the 8% trait bonus moves a run by 30 to 40 points, and ordinary luck with',
    '  drops (the middle 80% of real heroes) spans 27% to 95% on a dungeon set at 75%.',
    '- Halfling luck (one failed room rolled again) lifts a 75% dungeon to about 95%: most failures in a run of likely rolls are single',
    '  failures, and luck undoes exactly those. Every other race\'s bonus is worth a few percent.',
  ];
  return { tables };
}

// ----- Class forks (RW's perks under the doc's staged runs) -------------------------------------------------------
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

function runValue(c, L, g, shape, rules, gear) {
  const z = zoneAt(L);
  const p = power(L, gearAt(gear, L), c.power ?? 1);
  const typical = power(L, gearAt(gear, L), rosterPower(L));
  const d1 = anchor(shape, rules, typical, 1), d2 = anchor(shape, rules, typical, 0.5);
  // traits: a one-trait run is answered by the companion; a two-trait run is answered in full when the class
  // answers one of its traits (the companion takes the other), else half (doc: the same trait never counts twice)
  const nAns = c.answers.length;
  const covers = 1 - (choose(TRAITS - nAns, 2) / choose(TRAITS, 2));
  let value = 0, hours = 0;
  for (const [share, answered, d] of [[1 - TWO_TRAIT_SHARE, 1, d1], [TWO_TRAIT_SHARE * covers, 1, d2], [TWO_TRAIT_SHARE * (1 - covers), 0.5, d2]]) {
    const ps = rolls(shape, rules, p, d, answered);
    const s = surplus(p * rules.bonus / d);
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
    const xp = base * pay * (c.xp ?? 1), gold = (base / 20) * pay * (c.gold ?? 1) + alive * shape.drops * (c.drop ?? 1) * dropValue(z.tier + 1);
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

function value(cls, mix, g, rules, gear) {
  const c = CLASSES[cls], levels = c.tier === 2 ? [20, 25, 30, 35] : [40, 45, 50, 55, 60];
  return mean(levels.map((L) => {
    const m = MIXES[mix];
    let v = 0;
    if (m.quest) v += m.quest * questValue(c, L, g);
    if (m.dungeon) v += m.dungeon * runValue(c, L, g, SHAPES.dungeon, rules, gear);
    if (m.raid) v += m.raid * runValue(c, L, g, SHAPES.raid, rules, gear);
    return v;
  }));
}

export function forksModel(gear) {
  const tables = [], checks = [];
  for (const rulesKey of ['doc', 'cap99']) {
    const rules = RULES[rulesKey];
    const rows = [];
    for (const [a, b] of FORKS) {
      const ratio = (mix, g) => value(a, mix, g, rules, gear) / value(b, mix, g, rules, gear);
      const r = (x) => `${x >= 1 ? '+' : ''}${((x - 1) * 100).toFixed(1)}%`;
      const counted = [];
      for (const mix of ['mixed', 'runs']) for (const g of GOLD_WEIGHTS) counted.push(ratio(mix, g));
      const worst = counted.reduce((w, x) => (Math.abs(x - 1) > Math.abs(w - 1) ? x : w), 1);
      const ok = Math.abs(worst - 1) <= FORK_SLACK;
      if (rulesKey === 'doc') checks.push({ ok, due: 4, what: `fork ${CLASSES[a].name} or ${CLASSES[b].name}: within ${FORK_SLACK * 100}% in mixed and run play at every gold value (widest ${r(worst)}; model)` });
      rows.push([`${CLASSES[a].name} vs ${CLASSES[b].name}`, r(ratio('questing', 1)),
        ...GOLD_WEIGHTS.map((g) => r(ratio('mixed', g))), r(ratio('runs', 1)), ok ? 'within 3%' : `**${r(worst)}**`]);
    }
    tables.push({
      title: `**${rules.name}.** How much more the first class earns per hour than the second (XP, gold at a weight, drops at sale price; injuries' rest counted):`,
      head: ['Fork', 'Questing only', 'Mixed, gold worth 0', 'Mixed, 0.5', 'Mixed, 1', 'Mixed, 2', 'Runs only (gold 1)', 'Widest (mixed and runs)'],
      rows,
    });
  }
  tables[0].notes = [
    'Read "+5%" as: the first class earns 5% more per hour than the second. Gold worth 1 means a coin counts as much as the 20 XP it comes with.',
    'With rolls capped at 95%, a typical hero\'s rooms sit at the cap, so power above the average buys little and power below it costs a lot;',
    'gold and reward bonuses decide most forks. With rooms up to 99%, power decides them, and by far more (a run is steep, above). Either',
    'way Realmwalker\'s bonuses, balanced for one roll a run, do not balance under staged runs; they are Phase 4\'s to set once Phase 3 fixes the run rules.',
    'Trait answers do not separate a fork\'s two sides here: both answer the same number of traits, and the model gives every trait the same share of runs. They will once Phase 3 decides which traits each run carries.',
  ];
  return { tables, checks };
}

// ----- Words for the report ------------------------------------------------------------------------------------
export const MODEL_NOTES = {
  runs: [
    'Not built yet (Phase 3). Worked out from the design doc\'s rules (rooms each with a roll; a failed roll ends the run and keeps what',
    'was banked; the boss is the hardest roll; an answered trait makes a room "about 8% easier", which on Realmwalker\'s curve is 8% more',
    'power, turning an 80% room into 91% as the doc says; Halfling luck rolls one failed room again) and Realmwalker\'s numbers (its success',
    'curve, 70% when power equals difficulty and 95% at 1.2 times, capped at 95%; its power, 10 + 5 x level + gear, times the class\'s bonus;',
    'its clear targets, dungeons 75%, raids 66%, the campaign 82%).', '',
    'Each run is set Realmwalker\'s way, so that a typical hero at its own level clears it at the target: the middle of the real gear above,',
    'the average class bonus at that stage, and a companion answering the run\'s trait (doc: difficulty assumes one trait answered). Every',
    `room rolls and the boss is ${Math.round((BOSS - 1) * 100)}% harder. "Unlucky to lucky gear" is the 10th to 90th percentile of the real gear. Three sets of rules side by side:`,
    'the doc as written; the same with each room allowed up to 99%; and 99% with a trait bonus sized so that ignoring the companion choice',
    'costs about 5 points on a dungeon (the doc: such a hero is "a little below the intended success chance").',
  ],
  forks: [
    'Not built yet (Phase 4). The doc keeps "the current evolution\'s bonuses, as now" and gives no new numbers, so these are Realmwalker\'s',
    'level-20 and level-40 bonuses (power, XP, gold, rewards, drops, injuries, rest, speed) played under the doc\'s staged runs above. Each',
    'class is valued across its stage (levels 20 to 35, or 40 to 60), in its best zone and in dungeons and raids at its own level: value per',
    `hour of the hero's time, with ${HOURS_PER_INJURY} hours of rest per injury (Realmwalker), injury on ${Math.round(INJURY_ON_FAIL * 100)}% of failed rolls, rest and injury never below half`,
    `(doc), surplus power paying in speed and safety (Realmwalker), ${TWO_TRAIT_SHARE * 100}% of runs carrying two traits (the doc does not say). Mixed play is half`,
    'questing, a quarter dungeons, a quarter raids. The target (Phase 2 proposal): a fork\'s two sides within 3% in mixed and run play, at every',
    'gold value. Questing-only is shown but not judged, since class power does nothing there. Skills, companion roles and bond are left out.',
  ],
  later: [
    '- Renown per hour by content: the doc sets the rule (paid by content level and run length) but no numbers. Measured once runs exist (Phase 3).',
    '- The approach setting (Cautious, Steady, Bold): the doc leaves its numbers to the simulator, once runs exist (Phase 3).',
    '- Skills, companion roles and bond: no numbers yet (Phase 4).',
    '- Realmwalker\'s other hard rules (unbeaten bosses never named, Arena gold never paying for healing, reductions stopping at half, only rebirth',
    '  boons carrying power across rebirths) are listed in `tools/check.mjs` and checked as their systems are built (Phases 3, 6 and 7).',
    '- Past level 60 the doc sets no pace. The hero keeps levelling in the Unmade Country on the same curve (Realmwalker steepened its curve past 60).',
  ],
};
