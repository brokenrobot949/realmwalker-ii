// A player, for the dev tools (check.mjs and simulate.mjs): makes a hero the way the creation screen does, then
// opens the game at set times and does what a player does. Every minute of game time goes through catchUp in
// js/game.js, the one function the phone calls, so what the tools report is what happens on the phone.
//
//   fresh(race, cls, seed, at)     a new hero, begun at `at` (ms) with the game's dice seeded by `seed`
//   visit(save, at, next)          open the game at `at`: catch up, quest again if needed, evolve, tidy the bag
//   play(save, visits, opts)       a visit at each time in `visits`
//   schedule(pattern, from, days, seed)   visit times for a play pattern, with a person's unevenness
//   PATTERNS                       the play patterns the simulator plays
//   readyFor(save, d)              before a run: hire or take along the companion its card suggests

import { newSave } from '../js/save.js';
import { beginHero, startQuest, wear, sell, evolve, hire, takeAlong } from '../js/actions.js';
import { suggestFor, guildOpen, isHired, hireFee } from '../js/guild.js';
import { catchUp, act } from '../js/game.js';
import { defaultLook } from '../js/hero.js';
import { outclassed } from '../js/loot.js';
import { SESSION, evolveOptions } from '../js/rules.js';

export const HOUR = 3600e3;
export const DAY = 24 * HOUR;
export const NIGHT = Date.UTC(2026, 0, 5, 22, 0); // a Monday, 10 pm (the simulation does not use the time of day)

export function fresh(race, cls, seed = 7, at = NIGHT) {
  const save = newSave(at, seed);
  act(save, beginHero(save, { name: 'Check Hero', cls, look: defaultLook(race) }));
  return save;
}

// One visit: run the game up to `at`, then do what a player does on opening. They send the hero questing again if
// the hero is at camp, or (when `next` is given, the time they mean to look in again) if the session would end
// before then, as anyone does before bed. Once the hero reaches a fork (level 20, then 40) they choose at once (`choose`
// picks one of the two; the first by default), unless the hero is in a run. They sell what they won't wear once the bag
// passes 20, and put on any piece in the bag that is better than what is worn. Returns catchUp's result.
export const FIRST = (options) => options[0];
export function visit(save, at, next = null, step = (s, t) => catchUp(s, t), choose = FIRST) {
  const out = step(save, at);
  const options = evolveOptions(save.hero);
  if (options.length) act(save, evolve(save, choose(options, save)));
  const a = save.activity;
  const ending = a.kind === 'quest' && next != null && (SESSION - a.secs) * 1000 < next - at;
  if (a.kind === 'camp' || ending) act(save, startQuest(save, a.zone));
  const h = save.hero;
  if (h.bag.length > 20) act(save, sell(save, outclassed(h).map((i) => i.id)));
  const better = h.bag.find((i) => (h.gear[i.slot]?.power ?? 0) < i.power);
  if (better) act(save, wear(save, better.id));
  return out;
}

// A visit at each time in `visits`. `step` runs each gap: one call (as on opening) or many (as while open).
// `planned` tells the player when they mean to come back (off: they only restart a session at camp).
export function play(save, visits, { step, planned = false, onVisit, choose } = {}) {
  visits.forEach((t, i) => {
    const before = { clock: save.clock, quest: save.hero.stats.questSeconds };
    const out = visit(save, t, planned ? visits[i + 1] ?? null : null, step, choose);
    onVisit?.(out, before, save);
  });
}

// Before a run, the player takes the companion the run card suggests (the one who answers the first trait the class does
// not), hiring them at the Guild when they can pay the fee; otherwise whoever went last goes again. Returns the events.
export function readyFor(save, d) {
  const h = save.hero, id = guildOpen(h) ? suggestFor(h, d) : null;
  if (!id) return [];
  if (isHired(h, id)) return takeAlong(save, id);
  return h.gold >= (hireFee(h) ?? Infinity) ? hire(save, id) : [];
}

export const visitsEvery = (from, hours, count) => Array.from({ length: count }, (_, i) => from + (i + 1) * hours * HOUR);

// The tools' own dice (never the game's): mulberry32 from a seed, so a schedule is the same every run.
export function dice(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Play patterns. `hours` are the times of day a player means to look in (24-hour clock), `days` which days of the
// week (0 is Monday). A person is uneven: each look comes up to `drift` hours early or late, and one in ten is
// missed. A career starts at the pattern's first look.
export const PATTERNS = {
  twice: { name: 'Morning and evening', hours: [7.5, 22], days: [0, 1, 2, 3, 4, 5, 6], drift: 1 },
  daily: { name: 'Once a day', hours: [20], days: [0, 1, 2, 3, 4, 5, 6], drift: 1 },
  weekends: { name: 'Weekends only', hours: [9, 21], days: [5, 6], drift: 1 },
  keen: { name: 'Keen (every 3 hours, 7 am to 10 pm)', hours: [7, 10, 13, 16, 19, 22], days: [0, 1, 2, 3, 4, 5, 6], drift: 0.5 },
};
export const MISSED = 0.1;

// Planned look-ins for `days` days from the Monday `from`, each moved by the player's drift and some missed, in
// order. The first look is never missed (that is when the hero is made).
export function schedule(pattern, from, days, seed) {
  const p = PATTERNS[pattern], r = dice(seed);
  const out = [];
  for (let d = 0; d < days; d++) {
    if (!p.days.includes(d % 7)) continue;
    for (const h of p.hours) {
      const at = from + d * DAY + (h + (r() * 2 - 1) * p.drift) * HOUR;
      if (out.length && r() < MISSED) continue;
      out.push(Math.round(at / 1000) * 1000);
    }
  }
  return out.sort((a, b) => a - b);
}
