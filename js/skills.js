// Skill trees (design doc, Skills; Phase 4, step 4, Rob's choices 16 to 21): the rules shared by the simulation, the
// screens, the checks and the simulator. Nothing here touches the page, the clock or the dice. The trees are in
// data/skills.js.
//
// A skill point every two levels, for the tree of the class tier it was earned at: the starting class's tree gets the
// points of levels 2 to 18 (9), the level-20 class's those of 20 to 38 (10), the level-40 class's those of 40 to 60 (11).
// The six of levels 62 to 72 are free (Rob's option A, 12 December 2026): each goes into any tree of the hero's line, so no
// hero can fill every tree and builds stay apart (36 points in all, 49 places). Points wait for the player: until they are
// spent, and until the hero has evolved into the class whose tree they belong to (the free ones into a level-40 class).
// A tree's skills keep working after the hero evolves. No suggested build (Rob, after reading the list): the player
// spends every point.
//
// Skills work only in runs (the rests they shorten too, as class bonuses do). Not changed in a run: the run plays out as
// it began, with the odds its card showed.

import { TREES } from '../data/skills.js';
import { CLASSES } from '../data/classes.js';

export const MAX_RANK = 5;
export const FORK_AT = 3; // the rank at which a branch forks: ranks 1 and 2 shared, ranks 3 to 5 the version picked
export const MOVE_POINTS = 5; // points in a tree before its signature move opens
export const CAPSTONE_POINTS = 10; // points in a level-40 tree before its capstone opens
export const POINT_LEVELS = [[2, 18], [20, 38], [40, 72]]; // the levels whose points go to each tier's tree
export const FREE_FROM = 62; // the level-40 tier's points from here on are free: any tree of the line
export const TIER_LEVELS = [1, 20, 40];

// Every skill by id: its tree, what kind it is (branch, move, capstone) and, for a branch, its place in the tree.
export const SKILLS = {};
for (const [tree, t] of Object.entries(TREES)) {
  t.branches.forEach((b, i) => { SKILLS[b.id] = { ...b, tree, kind: 'branch', index: i }; });
  SKILLS[t.move.id] = { ...t.move, tree, kind: 'move' };
  if (t.capstone) SKILLS[t.capstone.id] = { ...t.capstone, tree, kind: 'capstone' };
}
export const SKILL_IDS = Object.keys(SKILLS);
export const BRANCH_IDS = SKILL_IDS.filter((id) => SKILLS[id].kind === 'branch');
export const maxRank = (id) => (SKILLS[id].kind === 'branch' ? MAX_RANK : 1);

// The tier of a class's tree: 0 for a starting class, 1 at 20, 2 at 40.
export const tierOf = (cls) => TIER_LEVELS.indexOf(CLASSES[cls].level);
// The classes this hero has been, starting class first: the trees they may spend in.
export function treesOf(hero) {
  const out = [hero.cls];
  while (CLASSES[out[0]]?.from) out.unshift(CLASSES[out[0]].from);
  return out;
}
// Points earned by `level` for a tree of tier `tier`.
export function pointsEarned(level, tier) {
  const [lo, hi] = POINT_LEVELS[tier];
  const top = Math.min(level, hi);
  return top < lo ? 0 : Math.floor((top - lo) / 2) + 1;
}
// Points earned by `level` for a tree of tier `tier` that only that tree may take (the level-40 tier's stop before the free ones).
export const ownPoints = (level, tier) => pointsEarned(tier === 2 ? Math.min(level, FREE_FROM - 2) : level, tier);
// The free points earned by `level` (levels 62 to 72), for any tree of the line.
export const freeEarned = (level) => pointsEarned(level, 2) - ownPoints(level, 2);
// The most a tree can take: three branches of five, the move, and a level-40 tree's capstone.
export const treeSize = (tree) => TREES[tree].branches.length * MAX_RANK + 1 + (TREES[tree].capstone ? 1 : 0);
export const rankOf = (hero, id) => hero.skills?.[id] ?? 0;
export const forkOf = (hero, id) => hero.forks?.[id] || '';
export function spentIn(hero, tree) {
  const t = TREES[tree];
  return [...t.branches.map((b) => b.id), t.move.id, ...(t.capstone ? [t.capstone.id] : [])].reduce((s, id) => s + rankOf(hero, id), 0);
}
// A tree's own points not spent yet (none in a tree of a class the hero has not become).
export function ownLeft(hero, tree) {
  if (!treesOf(hero).includes(tree)) return 0;
  return Math.max(0, Math.min(ownPoints(hero.level, tierOf(tree)), treeSize(tree)) - spentIn(hero, tree));
}
// The free points not spent yet: what the trees hold past their own points uses them up. None until the hero is a level-40 class.
export function freeLeft(hero) {
  if (tierOf(hero.cls) !== 2) return 0;
  const used = treesOf(hero).reduce((n, tree) => n + Math.max(0, spentIn(hero, tree) - ownPoints(hero.level, tierOf(tree))), 0);
  return Math.max(0, freeEarned(hero.level) - used);
}
// Points this hero can spend in a tree now: its own, and the free ones while it has room.
export function pointsLeft(hero, tree) {
  if (!treesOf(hero).includes(tree)) return 0;
  return Math.min(treeSize(tree) - spentIn(hero, tree), ownLeft(hero, tree) + freeLeft(hero));
}
export function pointsToSpend(hero) {
  const trees = treesOf(hero), own = trees.reduce((n, tree) => n + ownLeft(hero, tree), 0);
  const room = trees.reduce((n, tree) => n + treeSize(tree) - spentIn(hero, tree), 0) - own;
  return own + Math.min(freeLeft(hero), room);
}
// Points earned for a tier the hero has not evolved into yet: they wait for the choice.
export function pointsWaiting(hero) {
  const tier = tierOf(hero.cls);
  let n = 0;
  for (let t = tier + 1; t < POINT_LEVELS.length; t++) n += pointsEarned(hero.level, t);
  return n;
}

// Why this hero cannot take the next rank of skill `id` (with `pick`, 'a' or 'b', at the fork), or null if they can.
export function learnBlocked(hero, id, pick = '') {
  const s = SKILLS[id];
  if (!s) return 'No such skill.';
  if (!treesOf(hero).includes(s.tree)) return 'Not this hero\'s tree.';
  if (pointsLeft(hero, s.tree) < 1) return 'No points to spend in this tree.';
  const rank = rankOf(hero, id);
  if (rank >= maxRank(id)) return 'Already at its highest rank.';
  if (s.kind === 'move' && spentIn(hero, s.tree) < MOVE_POINTS) return `Opens at ${MOVE_POINTS} points in this tree.`;
  if (s.kind === 'capstone' && spentIn(hero, s.tree) < CAPSTONE_POINTS) return `Opens at ${CAPSTONE_POINTS} points in this tree.`;
  if (s.kind === 'branch' && rank + 1 === FORK_AT && !forkOf(hero, id) && pick !== 'a' && pick !== 'b') return 'Pick one of the two versions.';
  return null;
}

// ----- what a hero's skills add up to ---------------------------------------------------------------------------
const SUMS = ['power', 'fight', 'trap', 'boss', 'injury', 'trapWound', 'bossWound', 'rest', 'speed', 'reward', 'renown', 'blessing', 'luckyFind', 'lockpick',
  'first', 'raise', 'raid', 'treasure', 'contract'];
const FLAGS = ['fast', 'trapSafe', 'mending', 'grab', 'halfRest', 'boldSafe', 'killShot', 'cache', 'trapTwice', 'allBlessings'];
const none = () => ({ ...Object.fromEntries(SUMS.map((k) => [k, 0])), ...Object.fromEntries(FLAGS.map((k) => [k, false])), vs: {}, answers: [], surplus: 1, rerolls: [], moves: [] });
const add = (out, fx, n = 1) => {
  for (const [k, v] of Object.entries(fx)) {
    if (SUMS.includes(k)) out[k] += v * n;
    else if (k === 'vs') for (const [t, x] of Object.entries(v)) out.vs[t] = (out.vs[t] ?? 0) + x * n;
  }
};
const cache = new WeakMap();
// Everything this hero's skills do, summed over the trees of their line. A move or capstone's own effects are listed
// with it (`moves`: the ids of those taken; `rerolls`: the moves that roll a failed room again, each with the tier of
// its tree, which marks it used on the run).
export function fxOf(hero) {
  if (!hero?.skills) return none();
  const key = JSON.stringify([hero.cls, hero.skills, hero.forks]);
  const hit = cache.get(hero);
  if (hit?.key === key) return hit.fx;
  const out = none();
  for (const tree of treesOf(hero)) {
    const t = TREES[tree];
    for (const b of t.branches) {
      const r = rankOf(hero, b.id);
      if (!r) continue;
      add(out, b.base, Math.min(r, FORK_AT - 1));
      const v = b[forkOf(hero, b.id)];
      if (v && r >= FORK_AT) add(out, v.fx, r - FORK_AT + 1);
    }
    for (const s of [t.move, t.capstone]) {
      if (!s || !rankOf(hero, s.id)) continue;
      out.moves.push(s.id);
      const fx = s.fx;
      add(out, fx);
      for (const k of FLAGS) if (fx[k]) out[k] = true;
      if (fx.answers) out.answers.push(fx.answers);
      if (fx.surplus) out.surplus = fx.surplus;
      if (fx.reroll) out.rerolls.push({ ...fx.reroll, id: s.id, tier: tierOf(tree) });
    }
  }
  // the most likely to save a run first: the widest reroll at the best chance
  out.rerolls.sort((x, y) => y.frac - x.frac || tierRank(y) - tierRank(x));
  cache.set(hero, { key, fx: out });
  return out;
}
const tierRank = (r) => r.tier;

// A reroll move fits a failed room: its kind, its trait, or any room.
export const fits = (r, kind, trait) => (r.kind ? r.kind === kind : r.trait ? r.trait === trait : true);

// ----- in words, for the screens ------------------------------------------------------------------------------------
const pc = (x) => `${Math.round(Math.abs(x) * 1000) / 10}%`;
// What a passive effect (or `n` ranks of it) does: "+3% power in Fight rooms", "6% fewer injuries".
export function fxWords(fx, n = 1) {
  const out = [];
  for (const [k, v] of Object.entries(fx)) {
    const x = typeof v === 'number' ? v * n : v;
    switch (k) {
      case 'power': out.push(`+${pc(x)} power`); break;
      case 'fight': out.push(`+${pc(x)} power in Fight rooms`); break;
      case 'trap': out.push(`+${pc(x)} power in Trap rooms`); break;
      case 'boss': out.push(`+${pc(x)} power against the boss`); break;
      case 'vs': for (const [t, y] of Object.entries(v)) out.push(`+${pc(y * n)} power in ${t} rooms`); break;
      case 'injury': out.push(`${pc(x)} ${x < 0 ? 'fewer' : 'more'} injuries`); break;
      case 'trapWound': out.push(`${pc(x)} fewer wounds from failed Traps`); break;
      case 'bossWound': out.push(`${pc(x)} fewer wounds from a lost boss fight`); break;
      case 'rest': out.push(`rests ${pc(x)} shorter`); break;
      case 'speed': out.push(`runs ${pc(x)} quicker`); break;
      case 'reward': out.push(`+${pc(x)} XP and gold from runs`); break;
      case 'renown': out.push(`+${pc(x)} renown`); break;
      case 'blessing': out.push(`shrine blessings ${pc(x)} stronger`); break;
      case 'luckyFind': out.push(`${pc(x)} chance of one more find in a Treasure room`); break;
      case 'lockpick': out.push(`${pc(x)} chance a Treasure room's find comes a rarity better`); break;
      default: break;
    }
  }
  return out.join(', ');
}
// What a branch does at this hero's rank now ('' for nothing yet), and what its next rank adds (null at rank 5; at the
// fork, each version's).
export function branchNow(hero, id) {
  const b = SKILLS[id], r = rankOf(hero, id), v = b[forkOf(hero, id)];
  if (!r) return '';
  // the shared ranks and the version's, added together where they are the same kind ("+6% XP and gold from runs")
  const sum = { ...none(), vs: {} };
  add(sum, b.base, Math.min(r, FORK_AT - 1));
  if (v && r >= FORK_AT) add(sum, v.fx, r - FORK_AT + 1);
  const fx = Object.fromEntries(Object.entries(sum).filter(([k, x]) => SUMS.includes(k) && x));
  if (Object.keys(sum.vs).length) fx.vs = sum.vs;
  return fxWords(fx);
}
