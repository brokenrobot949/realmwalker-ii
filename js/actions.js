// What the player does: start a hero, send them questing, into a run (a dungeon, a raid or the next campaign chapter,
// with an approach) or to rest, pay the temple to heal or to halve a rest, wear or sell a piece from the bag, and mark a
// chapter's ending as seen. Each action changes
// the save and returns events, as `advance` does, so the Chronicle tells them the same way. Nothing here touches
// the page. The game runs the simulation up to the present before any action.

import { ZONE_BY_ID, START_ZONE } from '../data/zones.js';
import { RUN_BY_ID } from '../data/dungeons.js';
import { createHero } from './hero.js';
import { wearFromBag, sellFromBag } from './loot.js';
import { newTask, arrive, beginRest, carryOn } from './sim.js';
import { pick } from './rng.js';
import { roomsOf, isRolled, traitsFor, runPower, shareSeconds, canRun, clearChance, healPrice, halving, chapterState, MAX_INJURIES, APPROACHES } from './runs.js';

export const zoneOpen = (hero, zone) => hero.level >= zone.level;

// A new hero, who sets out at once in Millbrook Fields: close the game straight after creating them and they will
// have levelled by morning.
export function beginHero(save, { name, cls, look }) {
  const hero = createHero({ name, cls, look, now: save.clock });
  save.hero = hero;
  save.activity = { ...idle(), zone: START_ZONE };
  return [{ type: 'begin', at: save.clock }, ...startQuest(save, START_ZONE)];
}

// An activity with nothing under way (the parts of a run and a rest cleared).
const idle = () => ({
  kind: 'camp', zone: START_ZONE, secs: 0, beat: 0, task: 0, xpAcc: 0, goldAcc: 0, opened: null,
  run: null, room: 0, elapsed: 0, share: 0, power: 0, traits: [], lucky: false, blessing: null, approach: 'steady', bank: { xp: 0, gold: 0, finds: 0 }, restFor: 0,
});
// A new outing keeps where the hero quests, the part-XP and part-gold, and a zone they are about to walk to.
const outing = (was, more) => ({ ...idle(), zone: was.zone, task: was.task, xpAcc: was.xpAcc, goldAcc: was.goldAcc, opened: was.opened, ...more });

// A questing session in an open zone: eight hours from now. Starting again (here or elsewhere) starts the eight
// hours afresh, as in Realmwalker. The part-XP already earned is kept. A run under way is not broken off; a rest is
// (its injuries stay).
export function startQuest(save, zoneId) {
  const hero = save.hero, zone = ZONE_BY_ID[zoneId];
  if (!hero || !zone || !zoneOpen(hero, zone) || save.activity.kind === 'run') return [];
  const was = save.activity;
  const again = hero.stats.sessions > 0 && was.zone === zoneId;
  save.activity = outing(was, { kind: 'quest', zone: zoneId, task: newTask(save, zone), opened: null });
  hero.stats.sessions += 1;
  const events = [{ type: 'questStart', zone: zoneId, again, at: save.clock }];
  arrive(save, events, save.clock);
  return events;
}

// Why the hero cannot go into a run now, or null if they can.
export function runBlocked(save, d) {
  const hero = save.hero;
  if (!hero || !d) return 'No such run.';
  if (d.type === 'chapter' && chapterState(hero, d) === 'done') return 'This chapter is told.';
  if (d.type === 'chapter' && chapterState(hero, d) === 'later') return `Chapter ${d.chapter - 1} comes first.`;
  if (!canRun(hero, d)) return `Opens at level ${d.level}.`;
  if (save.activity.kind === 'run') return 'Already in a run.';
  if (hero.injuries >= MAX_INJURIES) return 'Badly hurt: the hero must rest first.';
  return null;
}

// Into a run: a new outing, the run first and then questing for the rest of the eight hours, played with the approach
// chosen (remembered for the next run card). Each room's trait is rolled now, and the hero's power is taken as they
// go in.
export function startRun(save, runId, approach = save.approach) {
  const hero = save.hero, d = RUN_BY_ID[runId];
  if (runBlocked(save, d) || !APPROACHES[approach]) return [];
  const power = runPower(hero);
  const chance = clearChance(hero, d, power);
  const traits = roomsOf(d).map((room) => (isRolled(room) ? pick(save, traitsFor(d, room)) : ''));
  save.approach = approach;
  save.activity = outing(save.activity, { kind: 'run', run: d.id, power, share: shareSeconds(d, power, approach), traits, approach });
  hero.stats.runs += 1;
  return [{ type: 'runStart', run: d.id, chance, approach, at: save.clock }];
}

// A rest the player chooses: four hours heal one injury, six heal both; then questing for the rest of the outing.
export function startRest(save) {
  const hero = save.hero;
  if (!hero || hero.injuries < 1 || save.activity.kind === 'run' || save.activity.kind === 'rest') return [];
  save.activity = outing(save.activity, {});
  const events = [];
  beginRest(save, events, false);
  return events;
}

// The temple in Millbrook heals a hurt hero at once for a tithe (js/runs.js prices it on the rest it saves). A rest
// under way ends, and the hero quests for whatever is left of the outing.
export function tithe(save) {
  const hero = save.hero, a = save.activity;
  if (!hero || hero.injuries < 1 || a.kind === 'run') return [];
  const price = healPrice(hero, a);
  if (hero.gold < price) return [];
  pay(hero, price);
  const events = [{ type: 'tithe', gold: price, healed: hero.injuries, at: save.clock }];
  hero.injuries = 0;
  if (a.kind === 'rest') {
    a.elapsed = 0;
    a.restFor = 0;
    carryOn(save, events);
  }
  return events;
}

// Or the temple halves a rest: what is left of the one under way, or a new one begun now (a new outing, as resting
// is), never below half its base length. Priced on the time it saves.
export function halveRest(save) {
  const hero = save.hero, a = save.activity;
  if (!hero || hero.injuries < 1 || a.kind === 'run') return [];
  const plan = halving(hero, a);
  if (!plan || hero.gold < plan.price) return [];
  pay(hero, plan.price);
  const events = [{ type: 'halve', gold: plan.price, saved: plan.saved, at: save.clock }];
  if (a.kind === 'rest') a.restFor = plan.restFor;
  else {
    save.activity = outing(a, {});
    beginRest(save, events, false, plan.restFor);
  }
  return events;
}
const pay = (hero, gold) => {
  hero.gold -= gold;
  hero.stats.temple += gold;
};

// The player has seen a finished chapter's ending (shown when they next look after it ends).
export function seenEnding(save) {
  if (save.hero) save.hero.ending = 0;
  return [];
}

export function wear(save, id) {
  const done = wearFromBag(save.hero, id);
  return done ? [{ type: 'wear', ...done, at: save.clock }] : [];
}

export function sell(save, ids) {
  const done = sellFromBag(save.hero, ids);
  return done ? [{ type: 'sell', ...done, at: save.clock }] : [];
}
