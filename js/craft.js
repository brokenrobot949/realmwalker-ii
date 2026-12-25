// Crafting at the smith (tools/crafting-plan.md, approved by Rob 24 December 2026), shared by the actions, the screens, the checks and
// the simulator; nothing here touches the page, or the game's dice.
//
// Once a day the smith makes a piece for the slot picked, and may beat the best this hero has ever found for it (`hero.best`, js/loot.js
// `noteBest`). More gold and dust (the level of `work`, 0 to 2) bring a better chance of that, and then better odds of a higher rarity
// and a better roll. A piece that falls short has the best's rarity and no more base power than it (Rob: never a guarantee). It comes as any new piece does: at +0, with a relic's own property and a weapon with none (Rob:
// a new piece needs its own upgrades), so one worn at +5 may have more power until the smith has worked on it. Never Mythic: a Mythic
// weapon beats all the smith can make, so its slot shuts by itself.

import { CRAFT, SMITH } from '../data/town.js';
import { POWER_RANGES, TIER_STEP, NAMES, PROP_IDS } from '../data/loot.js';
import { bestZone } from './runs.js';
import { townPrice, upPower, upgradePrice } from './town.js';
import { kindFor, newPiece, MYTHIC } from './loot.js';
import { dayOf } from './decree.js';
import { random, randInt, pick } from './rng.js';

const LEGENDARY = MYTHIC - 1;

// The piece to beat: the best found for the slot, or nothing yet.
export const toBeat = (hero, slot) => hero.best[slot] ?? { name: '', rarity: 0, base: 0 };
const least = (mark) => Math.max(mark.base + 1, Math.ceil(mark.base * (1 + CRAFT.least)));

// What the smith may make for the slot at a level of work: [{ rarity, p, lo, hi, short }], `lo` to `hi` its base power: first a piece that
// falls short (none when there is nothing to beat), then those that beat the best found, lowest rarity first. A rarity that cannot beat it
// passes its share to the next one up. Null: nothing the smith makes would beat it.
export function craftOdds(hero, slot, work) {
  const mark = toBeat(hero, slot), tier = bestZone(hero).tier + CRAFT.tierUp, need = least(mark), out = [];
  const top = Math.max(tier >= CRAFT.legendTier ? LEGENDARY : LEGENDARY - 1, Math.min(mark.rarity, LEGENDARY));
  const range = (r) => POWER_RANGES[r].map((x) => Math.round(x * (1 + TIER_STEP * (tier - 1))));
  const [one, two] = CRAFT.work[work].up, beats = mark.base ? CRAFT.work[work].beats : 1;
  for (const [up, p] of [[0, 1 - one - two], [1, one], [2, two]]) {
    if (!p) continue;
    let r = Math.min(mark.rarity + up, top);
    while (r <= top && range(r)[1] < need) r += 1;
    if (r > top) return null;
    const [lo, hi] = range(r), same = out.find((o) => o.rarity === r);
    if (same) same.p += p; else out.push({ rarity: r, p, lo: Math.max(lo, need), hi });
  }
  for (const o of out) o.p *= beats;
  if (beats < 1) out.unshift({ rarity: Math.min(mark.rarity, LEGENDARY), p: 1 - beats, lo: Math.max(1, Math.ceil(mark.base * CRAFT.short)), hi: mark.base, short: true });
  return out;
}
// The chance to beat the best found.
export const craftChance = (hero, slot, work) => craftOdds(hero, slot, work).reduce((sum, o) => sum + (o.short ? 0 : o.p), 0);
// The base power it comes to on average when it beats the best found (a power roll is the best of `rolls`, evenly spread).
export function craftMean(hero, slot, work) {
  const n = CRAFT.work[work].rolls;
  return craftOdds(hero, slot, work).reduce((sum, o) => sum + (o.short ? 0 : o.p * (o.lo + (o.hi - o.lo) * n / (n + 1))), 0) / craftChance(hero, slot, work);
}

// ----- prices, by the rarity of the piece to beat -----
const rank = (hero, slot) => Math.min(toBeat(hero, slot).rarity, LEGENDARY);
export const craftGold = (hero, slot, work) => townPrice(hero, CRAFT.hours[rank(hero, slot)] * CRAFT.work[work].times);
export const craftDust = (hero, slot, work) => CRAFT.dust[rank(hero, slot)] * CRAFT.work[work].times;

// ----- when -----
const today = (save) => dayOf(save.clock, save.tz ?? 0);
export const craftedToday = (save) => save.hero.stats.crafts > 0 && save.hero.craftDay === today(save);
// Why nothing can be crafted now, whatever the slot: 'level', 'run' or 'today'; or null.
export function craftWaits(save) {
  if (save.hero.level < CRAFT.level) return 'level';
  if (save.activity.kind === 'run') return 'run';
  return craftedToday(save) ? 'today' : null;
}
// Why nothing can be crafted for this slot: 'sealed' (a find in it not opened yet) or 'top' (nothing would beat the best found); or null.
export const slotShut = (hero, slot) => (hero.gear[slot]?.sealed ? 'sealed' : craftOdds(hero, slot, 0) ? null : 'top');
export function craftBlocked(save, slot, work) {
  const hero = save.hero;
  if (!(slot in hero.gear) || !CRAFT.work[work]) return 'none';
  const why = craftWaits(save) ?? slotShut(hero, slot);
  if (why) return why;
  return hero.gold < craftGold(hero, slot, work) ? 'gold' : hero.dust < craftDust(hero, slot, work) ? 'dust' : null;
}
// Something can be made and paid for now: the dot on the Smith's tab.
export const canCraft = (save) => !craftWaits(save) && Object.keys(save.hero.gear).some((slot) => !craftBlocked(save, slot, 0));

// ----- the work -----
const seed = (text) => { let h = 2166136261; for (const c of text) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// The piece, from the craft's own dice, fixed for this hero and this craft: one roll picks from the odds, those that fall short first, so
// the same luck never does worse for spending more.
export function craftPiece(save, slot, work) {
  const hero = save.hero, dice = { rng: seed(`${hero.id}|${hero.stats.crafts}|craft`) };
  const odds = craftOdds(hero, slot, work);
  let u = random(dice), got = odds.at(-1), roll = 0;
  for (const o of odds) { u -= o.p; if (u < 0) { got = o; break; } }
  for (let i = 0; i < CRAFT.work[work].rolls; i++) roll = Math.max(roll, random(dice));
  const kind = kindFor(hero.cls, slot), names = kind ? NAMES[slot][kind] : NAMES[slot];
  return newPiece(hero, { slot, rarity: got.rarity, power: Math.round(got.lo + (got.hi - got.lo) * roll), name: names[randInt(dice, 0, names.length - 1)], kind, zone: null,
    at: save.clock, prop: slot === 'relic' ? pick(dice, PROP_IDS) : null, crafted: true });
}

// ----- the new piece against what is worn -----
export const atTop = (item) => upPower(item.base, SMITH.max);
// The upgrades `item` needs to have more power than `worn` has now, and their gold at today's prices. Null: not even at +5.
export function toPass(hero, item, worn) {
  for (let up = item.up, gold = 0; ; up++) {
    if (upPower(item.base, up) > worn.power) return { ups: up - item.up, gold };
    if (up >= SMITH.max) return null;
    gold += upgradePrice(hero, { ...item, up });
  }
}
