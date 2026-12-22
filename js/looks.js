// What the hero looks like, apart from what they wear (Phase 5, step 4): sealed finds and the wardrobe. Shared by the
// simulation, the actions, the screens, the checks and the simulator; nothing here touches the page or the dice.
//
// Sealed finds (Rob's choice 1): a find better than what is worn goes on at once, so a run's odds never wait for the
// player, but it arrives sealed (`sealed` on the piece: a bundle from questing, a chest from a run's rooms, a coffer from
// a boss, or anything Legendary or better) and the sprite keeps the look the slot had before it came (`veil`) until the
// player opens it. One sealed find a slot: a better one takes its place and the older goes to the bag opened.
//
// The wardrobe (choice 14): every look the hero has shown is kept (`hero.wardrobe`, a list of look ids), the level-40
// signature pieces too. One can be shown over what is worn (`hero.show`, a look id or null for each slot) for twice its
// rarity's salvage in dust; showing what is worn again is free. A weapon shows only the class's own family (a bow on a
// Knight would make him shoot). The glow, the emblem and the wolf always show: they come with the class, not a slot.
//
// A look id: "helm:3:plate" (slot, rarity, kind; the kind empty for a relic or cloak), "helm:4:plate:rimelock" (a set
// piece, Phase 5, step 5: its set's look at Epic or Legendary), or "helm:sig:warlord", a level-40 class's signature piece
// for that slot; or "helm:tr:thinking_hat", a look dug up with a treasure map (data/treasures.js), free to show.

import { CLASSES } from '../data/classes.js';
import { SLOTS, STYLES, WEAPONS, RARITIES } from '../data/items.js';
import { SALVAGE_DUST } from '../data/loot.js';
import { SET_BY_ID, SET_SLOTS, SET_RARITIES } from '../data/sets.js';
import { TREASURE_BY_ID } from '../data/treasures.js';

export const WRAPS = ['bundle', 'chest', 'coffer'];
const LEGENDARY = 4;
const MYTHIC = RARITIES.length - 1;
const SLOT_IDS = SLOTS.map((s) => s.id);
const ARMOUR = ['helm', 'armour', 'gloves', 'boots'];

// How a find comes wrapped: `from` is 'quest', 'room' (a run's rooms) or 'boss'.
export const wrapFor = (item, from) => (from === 'boss' || item.rarity >= LEGENDARY ? 'coffer' : from === 'room' ? 'chest' : 'bundle');

// ----- look ids -----
export const lookId = (slot, look) => (look.sig ? `${slot}:sig:${look.sig}` : `${slot}:${look.rarity}:${look.kind ?? ''}${look.set ? `:${look.set}` : ''}`);
// { slot, rarity, kind, sig, set }, or null for an id that is not a look.
export function lookFrom(id) {
  if (typeof id !== 'string') return null;
  const [slot, r, k = '', set, extra] = id.split(':');
  if (!SLOT_IDS.includes(slot) || extra != null) return null;
  if (r === 'tr') {
    const t = TREASURE_BY_ID[k];
    return set == null && t?.kind === 'look' && t.slot === slot ? { slot, rarity: LEGENDARY, kind: null, sig: null, set: null, treasure: k } : null;
  }
  if (r === 'sig') return set == null && CLASSES[k]?.level >= 40 && CLASSES[k].signature?.[slot] ? { slot, rarity: LEGENDARY, kind: null, sig: k, set: null } : null;
  if (set != null) {
    const rarity = Number(r);
    const ok = SET_BY_ID[set] && SET_SLOTS.includes(slot) && SET_RARITIES.includes(rarity) && String(rarity) === r && STYLES.some((s) => s.id === k);
    return ok ? { slot, rarity, kind: k, sig: null, set } : null;
  }
  const rarity = Number(r);
  if (!Number.isInteger(rarity) || rarity < 0 || rarity > MYTHIC || String(rarity) !== r) return null;
  if (rarity === MYTHIC && slot !== 'weapon') return null;
  const kinds = slot === 'weapon' ? Object.keys(WEAPONS) : ARMOUR.includes(slot) ? STYLES.map((s) => s.id) : [''];
  return kinds.includes(k) ? { slot, rarity, kind: k || null, sig: null, set: null } : null;
}
export const isLook = (id) => lookFrom(id) != null;
// A look as heroLook draws it: a treasure's brings its own layers.
export const slotOf = (l) => ({ rarity: l.rarity, kind: l.kind, sig: l.sig, set: l.set, ...(l.treasure ? { treasure: l.treasure, layers: TREASURE_BY_ID[l.treasure].layers } : {}) });

// ----- what is drawn -----
// The look a worn piece gives its slot before the wardrobe: its own, or while sealed the look the slot had before it came
// (null: the slot was empty).
export const wornLook = (item) => (!item ? null : item.sealed ? item.veil : { rarity: item.rarity, kind: item.kind, set: item.set ?? null });
// The class's signature piece covers this slot (from 40, whenever something is worn there).
const sigFor = (cls, slot) => (CLASSES[cls].level >= 40 && CLASSES[cls].signature?.[slot] ? cls : null);
// The id of what the slot shows with no look picked from the wardrobe: the signature piece, else the worn look; null when
// nothing is there.
export function wornId(hero, slot) {
  const w = wornLook(hero.gear[slot]);
  if (!w) return null;
  const sig = sigFor(hero.cls, slot);
  return sig ? lookId(slot, { sig }) : lookId(slot, w);
}
// Each slot as heroLook draws it: { rarity, kind } (the class's signature piece still replacing it from 40), or from the
// wardrobe { rarity, kind, sig } (sig null: a piece's own look, even over a signature slot), or null for nothing.
export function drawnGear(hero, gear = hero.gear, show = hero.show) {
  return Object.fromEntries(Object.keys(gear).map((slot) => {
    const shown = lookFrom(show?.[slot]);
    if (shown) return [slot, slotOf(shown)];
    const w = wornLook(gear[slot]);
    return [slot, w ? { rarity: w.rarity, kind: w.kind, set: w.set ?? null } : null];
  }));
}
// Finds still sealed, in slot order.
export const sealedSlots = (hero) => SLOT_IDS.filter((slot) => hero.gear[slot]?.sealed);

// ----- the wardrobe -----
// Keep the look of every slot as it is shown now (each piece worn and opened, and the class's signature pieces); returns
// the ids new to the wardrobe.
export function keepLooks(hero) {
  const added = [];
  const keep = (id) => { if (!hero.wardrobe.includes(id)) { hero.wardrobe.push(id); added.push(id); } };
  for (const slot of SLOT_IDS) {
    const item = hero.gear[slot];
    if (!item || item.sealed) continue;
    keep(lookId(slot, wornLook(item)));
    const sig = sigFor(hero.cls, slot);
    if (sig) keep(lookId(slot, { sig }));
  }
  return added;
}
// What showing a look costs in dust: twice its rarity's salvage (a signature piece as a Legendary one); nothing for the look a
// hero before left this one (Phase 7, step 2: `hero.kept`).
export const showCost = (id, hero = null) => { const l = lookFrom(id); return !l || l.treasure || (hero && hero.kept === id) ? 0 : 2 * SALVAGE_DUST[l.sig ? LEGENDARY : l.rarity]; };
// May this hero show the look at all: a weapon only of the class's own family (or the class's own signature weapon).
export function canShow(hero, id) {
  const l = lookFrom(id);
  if (!l) return false;
  if (l.slot !== 'weapon') return true;
  return l.sig ? l.sig === hero.cls : l.kind === CLASSES[hero.cls].weapon;
}
// Why the look cannot be shown in the slot now, or null. Showing what is worn is free and always allowed.
export function showBlocked(hero, slot, id) {
  if (id == null || id === wornId(hero, slot)) return hero.show[slot] ? null : 'Already shown.';
  const l = lookFrom(id);
  if (!l || l.slot !== slot || !hero.wardrobe.includes(id)) return 'Not in the wardrobe.';
  if (!canShow(hero, id)) return 'A weapon can only show its own kind.';
  if (hero.show[slot] === id) return 'Already shown.';
  if (hero.dust < showCost(id, hero)) return 'Not enough dust.';
  return null;
}
// Show a look (or what is worn, with null or its own id), paying its dust. Returns the dust paid.
export function showLook(hero, slot, id) {
  if (id == null || id === wornId(hero, slot)) { hero.show[slot] = null; return 0; }
  const cost = showCost(id, hero);
  hero.dust -= cost;
  hero.stats.wardrobe += cost;
  hero.show[slot] = id;
  return cost;
}
// Looks that can no longer be shown go back to what is worn: one not in the wardrobe, a weapon of another family after
// evolving. `covered`: also the slots the class's signature pieces now cover (evolving at 40 shows them).
export function tidyShow(hero, covered = false) {
  for (const slot of SLOT_IDS) {
    const id = hero.show[slot];
    if (id && (!hero.wardrobe.includes(id) || !canShow(hero, id) || lookFrom(id).slot !== slot || (covered && sigFor(hero.cls, slot)))) hero.show[slot] = null;
  }
}
