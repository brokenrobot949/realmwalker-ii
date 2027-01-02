// Encounters on the road (Phase 6, step 3), shared by the simulation, the actions, the screens, the checks and the simulator.
// No page, no clock.
//
// At the end of a two-minute questing step, one roll in twenty: something happens (`rollEncounter`, in js/sim.js), and it
// waits for the player on the hero (`hero.road`, at most three; while three wait, nothing more happens). A third are lore, a
// third boons, a third dilemmas; each is one of the four of its kind that happen anywhere or the zone's own. What it is worth
// is fixed as it happens, from the zone and the outing so far: the safe door's toll, the risky door's pay (also a boon's gold
// or XP), a boon's dust. A boon's find is rolled when it is taken. The player deals with them on the encounter card
// (js/ui/road.js) through `meet` in js/actions.js; not in a run or on the Arena's sand.

import { ZONE_BY_ID } from '../data/zones.js';
import { ENCOUNTER, KINDS, ANYWHERE, BY_ZONE, ENCOUNTERS, LATER } from '../data/encounters.js';
import { walkersNorth } from './runs.js';
import { randInt } from './rng.js';
import { arenaInjury } from './arena.js';

export const encounterOf = (id) => ENCOUNTERS[id];

// What happens now, in `zone`, `secs` into the outing; `waiting` the ids already waiting, so the same one does not wait twice.
export function rollEncounter(save, zone, secs, at, waiting = []) {
  const kind = KINDS[randInt(save, 0, KINDS.length - 1)];
  const pool = [...ANYWHERE.map((e) => `any:${e.id}`), ...(BY_ZONE[zone.id] ?? []).map((e) => `${zone.id}:${e.id}`)]
    .filter((id) => ENCOUNTERS[id].kind === kind && !waiting.includes(id));
  const id = pool[randInt(save, 0, pool.length - 1)];
  const e = ENCOUNTERS[id];
  return {
    id, zone: zone.id, at,
    toll: e.kind === 'dilemma' ? tollFor(zone, secs) : 0,
    xp: e.kind === 'dilemma' || e.gift === 'xp' ? Math.round(ENCOUNTER.hours * zone.xpPerHour) : 0,
    gold: e.kind === 'dilemma' || e.gift === 'gold' ? Math.round(ENCOUNTER.hours * zone.goldPerHour) : 0,
    dust: e.gift === 'dust' ? randInt(save, ...ENCOUNTER.dust) : 0,
  };
}

// The safe door's price: 15% of what the outing's time so far is worth in the zone's gold, at most an hour of it (and when
// paid, never more than the gold held: `tollNow`).
export const tollFor = (zone, secs) => Math.max(1, Math.round(Math.min(ENCOUNTER.tollCap, (ENCOUNTER.toll * secs) / 3600) * zone.goldPerHour));
export const tollNow = (hero, met) => Math.min(met.toll, hero.gold);

// The risky door's chance of a wound: `ENCOUNTER.risk` (12%) times the hero's injury bonuses outside a run (race, a starting class's perk, the
// worn properties, the brew, the decree), never below half (as the Arena's; no class or skills).
export const riskOf = (hero) => Math.min(1, ENCOUNTER.risk * arenaInjury(hero));

// Why nothing can be done about an encounter now ('' when it can): it waits until a run or the Arena is over.
export function roadBlocked(save) {
  const k = save.activity.kind;
  return k === 'run' ? 'run' : k === 'arena' ? 'arena' : k === 'duel' ? 'duel' : k === 'dig' ? 'dig' : '';
}

// A boon in words, for its button and the Chronicle: "+120 gold", "+2,000 XP", "+31 dust", "a find".
export function giftWords(met) {
  const e = ENCOUNTERS[met.id];
  if (e.gift === 'gold') return `+${met.gold.toLocaleString('en-GB')} gold`;
  if (e.gift === 'xp') return `+${met.xp.toLocaleString('en-GB')} XP`;
  if (e.gift === 'dust') return `+${met.dust} dust`;
  return 'a find';
}

export const zoneOfMet = (met) => ZONE_BY_ID[met.zone];
// An encounter's words for this hero: the walkers north are only walking while the Footprints North is being told (Phase 8, step 4).
export const encounterText = (e, hero) => (!walkersNorth(hero) && LATER[e.id]) || e.text;
