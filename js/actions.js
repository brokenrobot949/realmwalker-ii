// What the player does: start a hero, send them questing, wear or sell a piece from the bag. Each action changes
// the save and returns events, as `advance` does, so the Chronicle tells them the same way. Nothing here touches
// the page. The game runs the simulation up to the present before any action.

import { ZONE_BY_ID, START_ZONE } from '../data/zones.js';
import { createHero } from './hero.js';
import { wearFromBag, sellFromBag } from './loot.js';
import { newTask, arrive } from './sim.js';

export const zoneOpen = (hero, zone) => hero.level >= zone.level;

// A new hero, who sets out at once in Millbrook Fields: close the game straight after creating them and they will
// have levelled by morning.
export function beginHero(save, { name, cls, look }) {
  const hero = createHero({ name, cls, look, now: save.clock });
  save.hero = hero;
  save.activity = { kind: 'camp', zone: START_ZONE, secs: 0, beat: 0, task: 0, xpAcc: 0, goldAcc: 0, opened: null };
  return [{ type: 'begin', at: save.clock }, ...startQuest(save, START_ZONE)];
}

// A questing session in an open zone: eight hours from now. Starting again (here or elsewhere) starts the eight
// hours afresh, as in Realmwalker. The part-XP already earned is kept.
export function startQuest(save, zoneId) {
  const hero = save.hero, zone = ZONE_BY_ID[zoneId];
  if (!hero || !zone || !zoneOpen(hero, zone)) return [];
  const was = save.activity;
  const again = hero.stats.sessions > 0 && was.zone === zoneId;
  save.activity = { kind: 'quest', zone: zoneId, secs: 0, beat: 0, task: newTask(save, zone), xpAcc: was.xpAcc, goldAcc: was.goldAcc, opened: null };
  hero.stats.sessions += 1;
  const events = [{ type: 'questStart', zone: zoneId, again, at: save.clock }];
  arrive(save, events, save.clock);
  return events;
}

export function wear(save, id) {
  const done = wearFromBag(save.hero, id);
  return done ? [{ type: 'wear', ...done, at: save.clock }] : [];
}

export function sell(save, ids) {
  const done = sellFromBag(save.hero, ids);
  return done ? [{ type: 'sell', ...done, at: save.clock }] : [];
}
