// The rules of treasure maps (data/treasures.js; tools/vows-errands-maps-plan.md, part three), shared by the simulation, the actions, the
// screens, the checks and the simulator. No page.
//
// The map belongs to the save (`save.map`), so an unfinished one passes to the next hero. A rumour (js/errands.js) brings its pieces, from
// level 12. It is begun with the zone it really marks (`zone`), one whose treasure is still buried among those the hero has open, and the
// zones it may be (`zones`, six at most, the real one always among them); each piece leaves fewer (KEEP), and so does a dig in the wrong
// place. When every treasure in the zones open has been dug up, a map leads to a cache of gold and dust. A dig takes half an hour at the
// start of an outing (kind 'dig', in js/sim.js), rolls nothing and never wounds. What is dug up stands in the Cabinet (`save.cabinet`) for
// every hero after; a look among them goes into each one's wardrobe, free to show (js/looks.js).
//
// The game's own dice are never rolled: a map's come from dice of their own, seeded by the hero, the maps begun and what the map holds.

import { ZONES } from '../data/zones.js';
import { TREASURES, TREASURE_IN, TREASURE_BY_ID, RIDDLES, MAP_TEXT } from '../data/treasures.js';
import { bestZone } from './runs.js';
import { chance, randInt } from './rng.js';

export const MAP_LEVEL = 12;
export const DIG_SECONDS = 1800;
export const PIECES = 4;
export const KEEP = [6, 3, 2, 1]; // the zones a map may still mark with one piece, two, three and four
export const CACHE = { hours: 2, dust: 100 }; // hours of the best open zone's gold

const seed = (text) => { let h = 2166136261; for (const c of text) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const diceFor = (save, what) => ({ rng: seed(`${save.hero.id}|map|${save.maps}|${what}`) });
const draw = (dice, list) => list.splice(randInt(dice, 0, list.length - 1), 1)[0];
const inOrder = (ids) => ZONES.map((z) => z.id).filter((id) => ids.includes(id));

export const dugUp = (save, id) => save.cabinet.some((x) => x.id === id);
const openTo = (hero) => ZONES.filter((z) => z.level <= hero.level).map((z) => z.id);
// The zones open to this hero whose treasure is still in the ground.
export const stillBuried = (save) => openTo(save.hero).filter((id) => !dugUp(save, TREASURE_IN[id].id));
// The one place left, or null while it may be more than one.
export const mapKnown = (map) => (map?.zones.length === 1 ? map.zones[0] : null);
// The riddles in hand, in order: one of the first two, the third, the fourth, one of the last two.
export const riddlesOf = (map) => [map.first, 2, 3, map.last].slice(0, map.pieces).map((i) => RIDDLES[map.zone][i]);

// Why nobody can follow a rumour now, or null: 'young', 'whole' (or one place left), or 'enough' (somebody is already after the last piece).
export function rumourBlocked(save) {
  const map = save.map, out = save.hero.errands.filter((x) => x.id === 'rumour').length;
  if (save.hero.level < MAP_LEVEL) return 'young';
  if (!map) return null;
  if (map.pieces >= PIECES || mapKnown(map)) return 'whole';
  return map.pieces + out >= PIECES ? 'enough' : null;
}

// A piece of a map comes to hand: the first begins one, each after leaves fewer places.
export function addPiece(save) {
  if (!save.map) {
    save.maps += 1;
    const dice = diceFor(save, 'new'), buried = stillBuried(save), from = buried.length ? buried : openTo(save.hero);
    const zone = draw(dice, from), others = [];
    while (from.length && others.length < KEEP[0] - 1) others.push(draw(dice, from));
    save.map = { zone, zones: inOrder([zone, ...others]), pieces: 1, first: chance(dice, 0.5) ? 0 : 1, last: chance(dice, 0.5) ? 4 : 5, wrong: 0, by: save.hero.name };
    return;
  }
  const map = save.map;
  if (map.pieces >= PIECES) return;
  map.pieces += 1;
  const dice = diceFor(save, map.pieces), others = map.zones.filter((id) => id !== map.zone);
  while (others.length + 1 > KEEP[map.pieces - 1]) draw(dice, others);
  map.zones = inOrder([map.zone, ...others]);
}

// Why the hero cannot dig there now, or null: 'map' (none, or ruled out), 'closed' (not opened yet), 'busy' (a run, the sand or a duel) or 'dig'.
export function digBlocked(save, zoneId) {
  const k = save.activity.kind;
  if (!save.hero || !save.map?.zones.includes(zoneId)) return 'map';
  if (!openTo(save.hero).includes(zoneId)) return 'closed';
  return k === 'run' || k === 'arena' || k === 'duel' ? 'busy' : k === 'dig' ? 'dig' : null;
}

// What the dig in `zoneId` turned up, the map and the Cabinet brought up to date: { found } a treasure, { gold, dust } a cache for the simulation
// to pay, or { wrong } which of the wrong-place lines to tell, with the places `left`.
export function unearth(save, zoneId) {
  const map = save.map;
  if (map && map.zone === zoneId) {
    save.map = null;
    const t = TREASURE_IN[zoneId];
    if (dugUp(save, t.id)) return { gold: Math.round(bestZone(save.hero).goldPerHour * CACHE.hours), dust: CACHE.dust };
    save.cabinet = [...save.cabinet, { id: t.id, by: save.hero.name, level: save.hero.level, at: save.clock, told: false }];
    giveLooks(save);
    return { found: t.id };
  }
  const n = seed(`${save.hero.id}|${save.maps}`) + (map?.wrong ?? 0);
  if (map) Object.assign(map, { zones: map.zones.filter((id) => id !== zoneId), wrong: map.wrong + 1 });
  return { wrong: n % MAP_TEXT.wrong.length, left: map?.zones.length ?? 0 };
}

// Every look in the Cabinet hangs in the living hero's wardrobe.
export const treasureLook = (id) => `${TREASURE_BY_ID[id].slot}:tr:${id}`;
export function giveLooks(save) {
  const w = save.hero?.wardrobe;
  for (const x of save.cabinet) if (w && TREASURE_BY_ID[x.id].kind === 'look' && !w.includes(treasureLook(x.id))) w.push(treasureLook(x.id));
}
// Treasures dug up and not yet shown to the player.
export const unseen = (save) => save.cabinet.filter((x) => !x.told);
// For redrawing.
export const mapSig = (save) => `${save.map ? `${save.map.pieces}:${save.map.zones.join()}` : '-'}:${save.cabinet.length}`;
