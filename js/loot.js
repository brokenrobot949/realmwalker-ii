// Making, judging, wearing and selling gear. `rollDrop` is the one place a found piece is made. Nothing here
// touches the page; every random number comes from the save.

import { SLOTS, RARITIES } from '../data/items.js';
import { CLASSES } from '../data/classes.js';
import { POWER_RANGES, TIER_STEP, RARITY_WEIGHTS, SELL_VALUE, NAMES, MYTHIC_NAMES, STARTING_NAMES, STARTING_POWER, SALVAGE_DUST, PROP_IDS, PROP_SLOTS,
  ENCHANT_COST, ENCHANT_WAYS, propSize, propText } from '../data/loot.js';
import { BAG_SIZE } from './rules.js';
import { random, randInt, pick, pickWeighted } from './rng.js';
import { wrapFor, wornLook } from './looks.js';
import { SET_SLOTS, SET_RARITIES } from '../data/sets.js';
import { setName, hasSigil, undrawn } from './sets.js';
import { keepFx } from './stronghold.js';
import { refuses } from './vows.js';

export const SLOT_IDS = SLOTS.map((s) => s.id);
export const ARMOUR_SLOTS = ['helm', 'armour', 'gloves', 'boots'];

// A piece's look and name come from its kind: the weapon family for a weapon, the armour style for armour, and
// nothing for a relic or a cloak (they go by rarity alone). The kind is the class's when the piece was found; what the
// hero wears is refitted when they evolve (`refit`), and pieces in the bag keep theirs.
export function kindFor(cls, slot) {
  if (slot === 'weapon') return CLASSES[cls].weapon;
  if (ARMOUR_SLOTS.includes(slot)) return CLASSES[cls].style;
  return null;
}

// Evolving refits what the hero wears to the new class's weapon family and armour style at once (Rob, after Phase 4,
// step 2): a new Knight's mail becomes plate, a new Berserker's sword an axe, a new Thief's bow a dagger. Rarity, power
// and the piece itself stay; its name takes the same place in the new kind's list ("Riveted Mail", third of the mail,
// becomes "Kingsguard Plate", third of the plate), and the starting kit stays threadbare.
// A sealed piece's veil (the look shown until it is opened) is refitted with it.
export function refit(piece, cls) {
  const kind = kindFor(cls, piece.slot);
  const veil = piece.veil?.kind && kind && piece.veil.kind !== kind ? { ...piece.veil, kind } : piece.veil ?? null;
  const item = veil === (piece.veil ?? null) ? piece : { ...piece, veil };
  if (!item.kind || !kind || item.kind === kind) return item;
  if (item.set) return { ...item, kind, name: setName(item, kind) };
  if (isMythic(item)) return { ...item, kind, name: mythicName(cls, kind) };
  if (STARTING_NAMES[item.slot]?.[item.kind] === item.name) return { ...item, kind, name: STARTING_NAMES[item.slot][kind] };
  const from = NAMES[item.slot][item.kind] ?? [], to = NAMES[item.slot][kind];
  return { ...item, kind, name: to[Math.max(0, from.indexOf(item.name)) % to.length] };
}
// Every worn slot, refitted for `cls` (a slot's piece is the same object when nothing changes).
export const refitGear = (gear, cls) => Object.fromEntries(Object.entries(gear).map(([slot, item]) => [slot, item ? refit(item, cls) : null]));

// "Rare Riveted Coif"; a relic's name and a Mythic weapon's stand alone.
export const itemName = (item) => (item.slot === 'relic' || isMythic(item) ? item.name : `${RARITIES[item.rarity].name} ${item.name}`);

// A Mythic weapon's name (`MYTHIC_NAMES`): the class's own, or, for a weapon of another family than the class's (one in the
// bag of an older save), the nearest class of the hero's line back that fights with that family, else the first that does.
export const isMythic = (item) => item?.slot === 'weapon' && item.rarity === RARITIES.length - 1;
export const MYTHIC_NAME_SET = new Set(Object.values(MYTHIC_NAMES));
export function mythicName(cls, kind) {
  for (let c = cls; c; c = CLASSES[c]?.from) if (CLASSES[c]?.weapon === kind) return MYTHIC_NAMES[c];
  return MYTHIC_NAMES[Object.keys(CLASSES).find((c) => CLASSES[c].weapon === kind) ?? cls];
}
export const sellValue = (item) => SELL_VALUE[item.rarity] ?? 1;
// Salvaging pays enchanter's dust by rarity (Phase 5, step 2).
// Each smith's upgrade on a piece adds a quarter (Phase 5, step 3).
export const salvageValue = (item) => Math.round((SALVAGE_DUST[item.rarity] ?? 1) * (1 + 0.25 * (item.up ?? 0)));
// The smith's mark after the name: " +3", or '' for none.
export const upMark = (item) => (item?.up ? ` +${item.up}` : '');
// A piece's property in words ("+6% XP"), or '' for none.
export const propWords = (item) => (item?.prop ? propText(item.prop, propSize(item.prop, item.slot, item.rarity)) : '');

function nextId(hero) {
  hero.nextItem += 1;
  return hero.nextItem;
}

// The kit every new hero starts in: a Common weapon and armour of the class's own kind, at a fixed power.
export function startingGear(hero) {
  const gear = Object.fromEntries(SLOT_IDS.map((id) => [id, null]));
  for (const slot of ['weapon', 'armour']) {
    const kind = kindFor(hero.cls, slot);
    gear[slot] = { id: nextId(hero), slot, rarity: 0, power: STARTING_POWER, name: STARTING_NAMES[slot][kind], kind, zone: null, at: hero.born, prop: null, ...FRESH(STARTING_POWER) };
  }
  return gear;
}

// What every piece starts with for the smith (Phase 5, step 3): the power it was found with, no upgrades, never reforged;
// (step 4) not sealed; (step 5) of no set; and not made by the smith (js/craft.js).
const FRESH = (power) => ({ base: power, up: 0, reforged: false, sealed: null, veil: null, set: null, trophy: false, crafted: false });
// A new piece from its parts, as found (js/craft.js makes one of its own).
export const newPiece = (hero, { power, crafted = false, ...parts }) => ({ id: nextId(hero), ...parts, power, ...FRESH(power), crafted });
// The best piece the hero has ever had for each slot, by base power (`hero.best`): what crafting must beat. Kept when it is sold.
export function noteBest(hero, item) {
  const best = hero.best[item.slot];
  if (!best || item.base > best.base || (item.base === best.base && item.rarity > best.rarity)) hero.best[item.slot] = { name: item.name, rarity: item.rarity, base: item.base };
}
// A crafted piece waiting in the bag for its upgrades: more base power than what is worn. No button or full bag salvages it by itself.
export const waitsInBag = (hero, item) => item.crafted && item.base > (hero.gear[item.slot]?.base ?? 0);
// A sealed piece opened as it leaves the hero's back for the bag.
const opened = (item) => (item.sealed ? { ...item, sealed: null, veil: null } : item);

// A drop from questing in `zone`: a slot, a rarity from the zone tier's odds, a power rolled in the rarity's range
// and raised by the tier, and a name. `better` raises the rarity rolled (a Delver companion's finds in a run), never to
// Mythic; `rolls` rolls the rarity that many times and keeps the best (the shop's two).
export function rollDrop(save, zone, better = 0, rolls = 1) {
  const hero = save.hero;
  const slot = pick(save, SLOT_IDS);
  let rolled = 0;
  for (let i = 0; i < rolls; i++) rolled = Math.max(rolled, pickWeighted(save, RARITIES.map((_, i) => i), RARITY_WEIGHTS(zone.tier)));
  const rarity = better ? Math.max(rolled, Math.min(MYTHIC - 1, rolled + better)) : rolled;
  const [lo, hi] = POWER_RANGES[rarity];
  const power = Math.max(1, Math.round((lo + random(save) * (hi - lo)) * (1 + TIER_STEP * (zone.tier - 1))));
  const kind = kindFor(hero.cls, slot);
  const list = kind ? NAMES[slot][kind] : NAMES[slot];
  const name = list[randInt(save, 0, list.length - 1)];
  // a relic is found with a property (Phase 5, step 2); a weapon takes one only from the enchanter
  const prop = slot === 'relic' ? pick(save, PROP_IDS) : null;
  return { id: nextId(hero), slot, rarity, power, name, kind, zone: zone.id, at: save.clock, prop, ...FRESH(power) };
}

// A piece of a run's set (Phase 5, step 5): the helm, armour, gloves or boots, in the hero's own armour style; its rarity
// rolled at the run's tier as any find's, then at least Epic (Legendary at an Ascended tier) and `better` (a Delver's) on
// top, never past Legendary; its power in that rarity's range at the run's tier. Its slot is one whose sigil the hero has not
// drawn (the Sigils), or any once all four are drawn.
export function setPiece(save, d, set, ascended = 0, better = 0) {
  const hero = save.hero;
  const open = SET_SLOTS.filter((s) => !hasSigil(hero, set.id, s));
  const slot = pick(save, open.length ? open : SET_SLOTS);
  const rolled = pickWeighted(save, RARITIES.map((_, i) => i), RARITY_WEIGHTS(d.tier));
  const rarity = Math.min(SET_RARITIES[1], Math.max(rolled, SET_RARITIES[0] + (ascended ? 1 : 0)) + better);
  const [lo, hi] = POWER_RANGES[rarity];
  const power = Math.max(1, Math.round((lo + random(save) * (hi - lo)) * (1 + TIER_STEP * (d.tier - 1))));
  const kind = kindFor(hero.cls, slot);
  return { id: nextId(hero), slot, rarity, power, name: setName({ set: set.id, slot }, kind), kind, zone: d.zone, at: save.clock, prop: null, ...FRESH(power), set: set.id };
}

// A Mythic weapon, the only way one is ever made (doc: "Mythic is still weapons only, from the Forgotten Beyond alone"):
// the hero's own weapon family, Mythic's power range raised by the Beyond's tier, the class's Mythic name. The roll that
// once picked an ordinary weapon's name is still made, so the dice after it are as they were.
export const MYTHIC = RARITIES.length - 1;
export function mythicWeapon(save, d) {
  const hero = save.hero;
  const [lo, hi] = POWER_RANGES[MYTHIC];
  const power = Math.max(1, Math.round((lo + random(save) * (hi - lo)) * (1 + TIER_STEP * (d.tier - 1))));
  const kind = kindFor(hero.cls, 'weapon');
  randInt(save, 0, NAMES.weapon[kind].length - 1);
  return { id: nextId(hero), slot: 'weapon', rarity: MYTHIC, power, name: mythicName(hero.cls, kind), kind, zone: d.zone, at: save.clock, prop: null, ...FRESH(power) };
}

// The Nemesis's weapon, the trophy of finishing it (Phase 6, step 4): a Legendary weapon in the hero's own family, named for
// the rival (`name`), at the top of Legendary's power range at the best open zone's tier. No dice: its power is fixed.
export function trophyWeapon(hero, zone, name, at) {
  const rarity = MYTHIC - 1, power = Math.round(POWER_RANGES[rarity][1] * (1 + TIER_STEP * (zone.tier - 1)));
  return { id: nextId(hero), slot: 'weapon', rarity, power, name, kind: kindFor(hero.cls, 'weapon'), zone: zone.id, at, prop: null, ...FRESH(power), trophy: true };
}

// A found piece goes on if it is stronger than what is worn in its slot (Rob's choice for Phase 1: drops that beat
// what is worn are put on at once, and the old piece goes in the bag). Anything else is salvaged for dust as it is found
// if its rarity is at or below `autoUpTo` (auto-salvage, the Bag's setting; -1 off), else it goes in the bag. A full bag
// salvages its weakest piece to make room. A find (`from` 'quest', 'room' or 'boss'; null for a piece bought) goes on
// sealed, keeping the slot's look until it is opened (Phase 5, step 4); a sealed piece it replaces goes to the bag opened.
// A piece one of the hero's vows forbids is never put on: it is treated as one that does not beat what is worn.
// Returns what happened, for the event.
export function takeDrop(hero, item, autoUpTo = -1, from = null) {
  const worn = hero.gear[item.slot];
  noteBest(hero, item);
  const out = { item, worn: false, replaced: null, salvaged: false, scrapped: null, dust: 0, sealed: null };
  if ((!worn || item.power > worn.power) && !refuses(hero, item)) {
    if (from) Object.assign(item, { sealed: wrapFor(item, from), veil: wornLook(worn) });
    hero.gear[item.slot] = item;
    out.worn = true;
    out.sealed = item.sealed ?? null;
    if (worn) { out.replaced = opened(worn); putInBag(hero, out.replaced, out); }
  } else if (item.rarity <= autoUpTo && !undrawn(hero, item)) { // a set piece is never salvaged as it is found until its sigil is drawn
    out.salvaged = true;
    out.dust = salvaged(hero, [item]);
  } else putInBag(hero, item, out);
  return out;
}

function putInBag(hero, item, out) {
  hero.bag.push(item);
  if (hero.bag.length <= BAG_SIZE) return;
  // the weakest piece (lowest power, then the oldest) is salvaged to make room; a set piece whose sigil is not drawn, or a crafted
  // piece waiting for its upgrades, only when the bag holds nothing else
  let weakest = 0;
  const kept = (i) => undrawn(hero, i) || waitsInBag(hero, i);
  const worse = (a, b) => (kept(a) !== kept(b) ? !kept(a) : a.power < b.power);
  for (let i = 1; i < hero.bag.length; i++) if (worse(hero.bag[i], hero.bag[weakest])) weakest = i;
  const [gone] = hero.bag.splice(weakest, 1);
  out.scrapped = gone;
  out.dust = salvaged(hero, [gone]);
}
// Dust for pieces salvaged, paid to the hero and counted; returns it.
function salvaged(hero, items) {
  const dust = items.reduce((n, i) => n + salvageValue(i), 0);
  hero.dust += dust;
  hero.stats.dust += dust;
  hero.stats.salvaged += items.length;
  return dust;
}

// By hand, from the Bag tab: put a piece on (what was worn goes in its place in the bag) or sell it.
export function wearFromBag(hero, id) {
  const at = hero.bag.findIndex((i) => i.id === id);
  if (at < 0) return null;
  const item = hero.bag[at];
  const old = hero.gear[item.slot] && opened(hero.gear[item.slot]);
  if (old) hero.bag[at] = old; else hero.bag.splice(at, 1);
  hero.gear[item.slot] = item;
  return { item, old };
}

export function sellFromBag(hero, ids) {
  const want = new Set(ids);
  const sold = hero.bag.filter((i) => want.has(i.id));
  if (!sold.length) return null;
  hero.bag = hero.bag.filter((i) => !want.has(i.id));
  const gold = sold.reduce((sum, i) => sum + sellValue(i), 0);
  hero.gold += gold;
  hero.stats.sold += sold.length;
  return { sold, gold };
}

// By hand, from the Bag tab: salvage pieces for dust.
export function salvageFromBag(hero, ids) {
  const want = new Set(ids);
  const gone = hero.bag.filter((i) => want.has(i.id));
  if (!gone.length) return null;
  hero.bag = hero.bag.filter((i) => !want.has(i.id));
  return { salvaged: gone, dust: salvaged(hero, gone) };
}

// ----- the enchanter (Phase 5, step 2) -----
// The worn weapon and relic only. Inscribe binds a first property, at random, into a piece with none; Reroll trades it for
// one at random (it may come up the same); Choose binds the one picked (`key`, not the one it holds). Priced in dust by the
// piece's rarity.
// less with the keep's Runeworks (Phase 7, step 3)
export const enchantCost = (item, way, hero = null) => Math.round(ENCHANT_COST[item.rarity] * ENCHANT_WAYS[way] * keepFx(hero).dust);
export function enchantBlocked(hero, slot, way, key = null) {
  const item = hero.gear[slot];
  if (!PROP_SLOTS.includes(slot) || !item) return 'Nothing to enchant.';
  if (item.sealed) return 'Open it first.';
  if (!(way in ENCHANT_WAYS)) return 'No such enchantment.';
  if (way === 'inscribe' && item.prop) return 'It already holds a property.';
  if (way === 'reroll' && !item.prop) return 'It holds no property yet.';
  if (way === 'choose' && (!PROP_IDS.includes(key) || key === item.prop)) return 'Pick another property.';
  if (hero.dust < enchantCost(item, way, hero)) return 'Not enough dust.';
  return null;
}
export function enchantPiece(save, slot, way, key = null) {
  const hero = save.hero, item = hero.gear[slot];
  const cost = enchantCost(item, way, hero);
  const was = item.prop ?? null;
  const prop = way === 'choose' ? key : pick(save, PROP_IDS);
  hero.dust -= cost;
  hero.stats.enchant += cost;
  hero.gear[slot] = { ...item, prop };
  return { item: hero.gear[slot], was, way, dust: cost };
}

// Pieces in the bag no better than what is worn in their slot, by power now and by base power (the "salvage what you won't wear"
// button; Rob: a piece with better base power than what is worn is never taken, crafted or not, since the smith could make it the
// stronger one). Set pieces whose sigil is not drawn are left out too (worth keeping for the enchanter); each has its own Salvage and Sell.
export const outclassed = (hero) => hero.bag.filter((i) => !undrawn(hero, i) && hero.gear[i.slot] && i.power <= hero.gear[i.slot].power && i.base <= hero.gear[i.slot].base);
