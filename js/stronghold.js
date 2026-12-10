// The Stronghold (Phase 7, step 3): seven buildings on the keep above Millbrook, ten levels each, bought with gold and kept
// through rebirth (`hero.keep`, carried to each new hero as the boons are). None adds power. Shared by the bonuses
// (js/rules.js), the temple's and the enchanter's prices, the bond (js/sim.js), the actions, the screens, the checks and the
// simulator. Apart from the rest so js/rules.js can read it without a loop of imports.

import { BUILDINGS, BUILDING_BY_ID, MAX_LEVEL, buildCost } from '../data/stronghold.js';

export const BUILDING_IDS = BUILDINGS.map((b) => b.id);
export const levelOf = (hero, id) => hero?.keep?.[id] ?? 0;
export const keepTotal = (hero) => BUILDING_IDS.reduce((n, id) => n + levelOf(hero, id), 0);
// What a building gives at a level, as a fraction: the Training Yard at 4, 0.06.
export const buildingSize = (id, level) => BUILDING_BY_ID[id].per * level;
// The keep's multipliers by the bonus each building adds to: more XP, gold and finds; shorter rests; less dust at the
// enchanter; less at the temple; faster bond.
export function keepFx(hero) {
  const size = (kind) => BUILDINGS.filter((b) => b.kind === kind).reduce((n, b) => n + buildingSize(b.id, levelOf(hero, b.id)), 0);
  return {
    xp: 1 + size('xp'), gold: 1 + size('gold'), drop: 1 + size('drop'), rest: 1 - size('rest'),
    dust: 1 - size('dust'), temple: 1 - size('temple'), bond: 1 + size('bond'),
  };
}
// The price of the next level, or null at the top.
export const nextCost = (hero, id) => (levelOf(hero, id) >= MAX_LEVEL ? null : buildCost(levelOf(hero, id)));
// Why a building cannot be raised now, or null. Building is allowed at any time, in a run too: it changes no chance.
export function buildBlocked(hero, id) {
  if (!BUILDING_BY_ID[id]) return 'No such building.';
  const cost = nextCost(hero, id);
  if (cost == null) return 'Built to the top.';
  if (hero.gold < cost) return `${cost.toLocaleString('en-GB')} gold. ${hero.name} has ${hero.gold.toLocaleString('en-GB')}.`;
  return null;
}

// ----- words -----
const pct = (x) => `${+(x * 100).toFixed(1)}%`;
// What a building gives at a level, in words: "+6% XP", "rests 4% shorter", "12% less dust at the enchanter".
export function buildingWords(id, level) {
  const n = pct(buildingSize(id, level));
  return { xp: `+${n} XP`, gold: `+${n} gold`, drop: `+${n} finds`, rest: `rests ${n} shorter`, dust: `${n} less dust at the enchanter`,
    temple: `${n} off the temple`, bond: `bond ${n} faster` }[BUILDING_BY_ID[id].kind];
}
// What the keep gives, for the Record: ["+6% XP", "rests 4% shorter"], only the buildings built.
export const keepWords = (hero) => BUILDING_IDS.filter((id) => levelOf(hero, id) > 0).map((id) => buildingWords(id, levelOf(hero, id)));
// "the Training Yard" (a building's name inside a line)
export const buildingIn = (id) => BUILDING_BY_ID[id].name.replace(/^The /, 'the ');
