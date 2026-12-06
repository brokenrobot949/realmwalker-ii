// The simulation. `advance(save, seconds)` is the only way game time moves (design doc, How it is built).
//
// It never touches the page, the device's clock or Math.random: everything it needs is in the save, and every
// random number comes from the seeded generator kept there. It changes the save in place and returns the list of
// what happened; the Chronicle, "While you were away" and the screens read that list.
//
// The live game calls it once a second; on opening, it is called once with the time since the save was last run.
// A long gap runs activity by activity, not second by second: questing moves in two-minute steps (one drop roll
// each), a session ends after eight hours, and time at camp passes in one step. A night away is about 240 steps.
//
// Pay and rolls are arranged so that time run a second at a time and the same time run at once give exactly the
// same save: XP and gold are paid in whole numbers with the remainder kept (`xpAcc`, `goldAcc`, in XP-seconds), a
// level is dated to the second it was reached, and everything random happens at the end of a two-minute step.

import { ZONES, ZONE_BY_ID } from '../data/zones.js';
import { BEAT, SESSION, MOMENT_CHANCE, RECENT_MOMENTS, xpToNext, xpRate, goldRate, dropChance } from './rules.js';
import { gainXp } from './hero.js';
import { rollDrop, takeDrop } from './loot.js';
import { chance, randInt } from './rng.js';

export function advance(save, seconds) {
  const events = [];
  let left = Math.max(0, Math.floor(seconds));
  while (left > 0) {
    const a = save.activity;
    if (!save.hero || a.kind !== 'quest') { save.clock += left * 1000; break; } // at camp, nothing happens
    const step = Math.min(left, BEAT - a.beat, SESSION - a.secs);
    work(save, step, events);
    left -= step;
    if (a.beat >= BEAT) endBeat(save, events);
    if (a.secs >= SESSION) endSession(save, events);
  }
  return events;
}

// `step` seconds of questing: XP and gold at the zone's rate, and any levels reached on the way.
function work(save, step, events) {
  const hero = save.hero, a = save.activity, zone = ZONE_BY_ID[a.zone];
  const start = save.clock;
  const xr = xpRate(hero, zone), gr = goldRate(hero, zone);
  const goldDue = a.goldAcc + gr * step;
  const gold = Math.floor(goldDue / 3600);
  a.goldAcc = goldDue % 3600;
  const xpDue = a.xpAcc + xr * step;
  const xp = Math.floor(xpDue / 3600);
  let paid = 0;
  while (hero.xp + xp - paid >= xpToNext(hero.level)) {
    const need = xpToNext(hero.level) - hero.xp;
    paid += need;
    gainXp(hero, need);
    // the second within this step the XP reached the level
    const t = Math.ceil((paid * 3600 - a.xpAcc) / xr);
    const at = start + t * 1000;
    events.push({ type: 'level', level: hero.level, at });
    // the zone the hero walks to at this level moves them at the end of this two-minute step; a zone they never
    // walk to on their own (the Ossuary, which opens at 60 with the Unmade Country) is only told as opening
    const opening = ZONES.filter((z) => z.level === hero.level);
    const walkTo = opening.find((z) => z.moveOn !== false) ?? opening[0];
    if (walkTo) a.opened = walkTo.id;
    for (const z of opening) if (z !== walkTo) events.push({ type: 'zoneOpens', zone: z.id, level: z.level, at });
  }
  gainXp(hero, xp - paid);
  a.xpAcc = xpDue % 3600;
  hero.gold += gold;
  hero.stats.gold += gold;
  hero.stats.questSeconds += step;
  a.secs += step;
  a.beat += step;
  save.clock += step * 1000;
  if (xp || gold) events.push({ type: 'pay', xp, gold, zone: zone.id, at: save.clock });
}

// The end of a two-minute step: a roll for a drop, perhaps a story moment, a new task, and moving on to a zone that
// has just opened (Rob's choice for Phase 1: the hero walks on to each new zone by themselves).
function endBeat(save, events) {
  const hero = save.hero, a = save.activity;
  let zone = ZONE_BY_ID[a.zone];
  const at = save.clock;
  a.beat = 0;
  if (chance(save, dropChance(hero, zone))) {
    const found = takeDrop(hero, rollDrop(save, zone));
    hero.stats.found += 1;
    events.push({ type: 'drop', ...found, zone: zone.id, at });
  }
  if (chance(save, MOMENT_CHANCE)) {
    const key = (i) => `${zone.id}:${i}`;
    const fresh = zone.moments.map((_, i) => i).filter((i) => !hero.recent.includes(key(i)));
    const pool = fresh.length ? fresh : zone.moments.map((_, i) => i);
    const i = pool[randInt(save, 0, pool.length - 1)];
    hero.recent = [...hero.recent, key(i)].slice(-RECENT_MOMENTS);
    events.push({ type: 'moment', zone: zone.id, index: i, at });
  }
  if (a.opened) {
    const to = ZONE_BY_ID[a.opened];
    a.opened = null;
    if (to.moveOn === false || to.id === zone.id) events.push({ type: 'zoneOpens', zone: to.id, level: to.level, at });
    else {
      events.push({ type: 'moveOn', from: zone.id, zone: to.id, level: to.level, at });
      a.zone = to.id;
      zone = to;
      arrive(save, events, at);
    }
  }
  a.task = newTask(save, zone, a.task);
}

function endSession(save, events) {
  const a = save.activity;
  a.kind = 'camp';
  a.beat = 0;
  events.push({ type: 'sessionEnd', zone: a.zone, at: save.clock });
}

// A different task from the one before, in the zone's list.
export function newTask(save, zone, was = -1) {
  if (zone.tasks.length < 2) return 0;
  const i = randInt(save, 0, zone.tasks.length - 2);
  return i >= was && was >= 0 ? i + 1 : i;
}

// The first time a hero quests in a zone, the Chronicle marks it.
export function arrive(save, events, at) {
  const hero = save.hero, zone = save.activity.zone;
  if (hero.seen.includes(zone)) return;
  hero.seen = [...hero.seen, zone];
  events.push({ type: 'arrive', zone, at });
}
