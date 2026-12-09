// The town's rules (Phase 5, step 3): the shop, the blacksmith and the tavern. Shared by the actions, the screens, the checks
// and the simulator; nothing here touches the page. Every price is hours of the gold the hero's best open zone pays an hour
// (no bonuses, as the temple's), so a price hurts the same at every level; a Tiefling pays 10% less at all three.

import { SHOP, SMITH, DRINKS, DRINK_BY_ID, DRINK_HOURS, DISCOUNT } from '../data/town.js';
import { POWER_RANGES } from '../data/loot.js';
import { RARITIES } from '../data/items.js';
import { bestZone } from './runs.js';
import { rollDrop, MYTHIC } from './loot.js';
import { decreeFx } from './decree.js';

const HOUR = 3600 * 1000;
const LEGENDARY = MYTHIC - 1;

// ----- prices -----
export const goldHour = (hero) => bestZone(hero).goldPerHour;
export const discountOf = (hero) => DISCOUNT[hero.race] ?? 1;
// the day's decree (Phase 6, step 2) may raise or lower them
export const townPrice = (hero, hours) => Math.max(1, Math.ceil(hours * goldHour(hero) * discountOf(hero) * decreeFx(hero).price));

// ----- the shop -----
// Six hours of game time make a window; its stock is rolled the first time anyone looks in it (`stockShop`), so a hero
// away a week finds one fresh stock, not twenty-eight.
export const shopWindow = (save) => Math.max(0, Math.floor((save.clock - save.hero.born) / (SHOP.restockHours * HOUR)));
export const restockIn = (save) => (shopWindow(save) + 1) * SHOP.restockHours * HOUR + save.hero.born - save.clock; // ms
export const shopFresh = (save) => !save.shop || save.shop.window !== shopWindow(save);
// Four pieces in the hero's own kind, at the best open zone's tier, the rarity the better of two rolls (never Mythic).
export function stockShop(save) {
  const zone = bestZone(save.hero);
  const items = [];
  for (let i = 0; i < SHOP.size; i++) items.push(rollDrop(save, zone, 0, 2));
  save.shop = { window: shopWindow(save), items };
  return save.shop;
}
export const shopPrice = (hero, item) => townPrice(hero, SHOP.hours[Math.min(item.rarity, LEGENDARY)]);

// ----- the blacksmith -----
// Power from the power a piece was found with (`base`) and its upgrades: 10% of it each, 1.5 times at +5.
export const upPower = (base, up) => Math.max(1, Math.round(base * (1 + SMITH.step * up)));
export const upgradePrice = (hero, item) => townPrice(hero, SMITH.hours[item.up] * SMITH.rarity[item.rarity]);
export const upgradeGain = (item) => upPower(item.base, item.up + 1) - item.power;
export function upgradeBlocked(hero, item) {
  if (!item) return 'Nothing to work on.';
  if (item.sealed) return 'Open it first.';
  if (item.up >= SMITH.max) return `It is at +${SMITH.max} already.`;
  if (hero.gold < upgradePrice(hero, item)) return 'Not enough gold.';
  return null;
}
// Reforging, once a piece at +5: one rarity up (Legendary at most), the +5 kept, the power the piece was found with moved
// to the same place in the new rarity's range (its tier's raise kept), about 1.4 times buying that rarity and taking it
// to +5.
const mid = (r) => (POWER_RANGES[r][0] + POWER_RANGES[r][1]) / 2;
export const reforgeBase = (item) => Math.max(1, Math.round((item.base * mid(item.rarity + 1)) / mid(item.rarity)));
export const reforgeGain = (item) => upPower(reforgeBase(item), item.up) - item.power;
export function reforgePrice(hero, item) {
  const r = item.rarity + 1;
  const toFive = SMITH.hours.reduce((n, h) => n + h * SMITH.rarity[r], 0);
  return townPrice(hero, SMITH.reforge * (SHOP.hours[r] + toFive));
}
export function reforgeBlocked(hero, item) {
  if (!item) return 'Nothing to work on.';
  if (item.sealed) return 'Open it first.';
  if (item.reforged) return 'It has been reforged once already.';
  if (item.rarity >= LEGENDARY) return `${RARITIES[item.rarity].name} is as high as reforging goes.`;
  if (item.up < SMITH.max) return `Only at +${SMITH.max}.`;
  if (hero.gold < reforgePrice(hero, item)) return 'Not enough gold.';
  return null;
}

// ----- the tavern -----
// Each drink lasts one outing (eight hours of the hero's time: questing, a run or a rest, never camp), one of each at a time.
export const DRINK_SECONDS = DRINK_HOURS * 3600;
export const drinkPrice = (hero, id) => townPrice(hero, DRINK_BY_ID[id].hours);
export function drinkBlocked(save, id) {
  const hero = save.hero;
  if (!DRINK_BY_ID[id]) return 'No such drink.';
  if (save.activity.kind === 'run') return 'Not while in a run.';
  if (hero.drinks[id] > 0) return 'One at a time: it is still working.';
  if (hero.gold < drinkPrice(hero, id)) return 'Not enough gold.';
  return null;
}
export const drinksOn = (hero) => DRINKS.filter((d) => hero.drinks?.[d.id] > 0);
