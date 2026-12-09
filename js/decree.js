// The Daily Decree's rules (Phase 6, step 2), shared by the simulation, the screens, the checks and the simulator. A
// decree is a pure function of the day on the phone's own calendar, as in Realmwalker: the same date gives the same decree
// everywhere. The simulation never reads the device: the phone's time zone is kept in the save (`save.tz`, minutes as
// Date.getTimezoneOffset gives them; js/main.js sets it), and the decree of the moment the simulation has reached is kept
// on the hero (`hero.decree`), so every bonus can read it. A save with no time zone (the dev tools' heroes, unless they
// set one) has no decree. Questing ends a step at midnight, so a gap run in one call equals it a second at a time.

import { DECREES, DECREE_BY_ID, DECREE_KEYS } from '../data/decrees.js';

const DAY = 86400000;

// Days since 1970 on the phone's calendar, at `clock` (ms) in time zone `tz`.
export const dayOf = (clock, tz) => Math.floor((clock - tz * 60000) / DAY);
// The moment (ms) the next day begins.
export const nextMidnight = (clock, tz) => (dayOf(clock, tz) + 1) * DAY + tz * 60000;
export const dayStart = (clock, tz) => dayOf(clock, tz) * DAY + tz * 60000;
// Seconds of the hero's time until the decree changes (Infinity with no time zone): a questing step ends there.
export const toMidnight = (save) => (save.tz == null ? Infinity : Math.max(1, Math.ceil((nextMidnight(save.clock, save.tz) - save.clock) / 1000)));

// Realmwalker's day mixer (the mulberry32 finisher), so the decrees do not come round in a fixed order.
function mix(seed) {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (t ^ (t >>> 14)) >>> 0;
}
export const decreeOn = (day) => DECREES[mix(day) % DECREES.length];

// The decree in force where the simulation has reached: '' with no time zone.
export const decreeAt = (save) => (save.tz == null ? '' : decreeOn(dayOf(save.clock, save.tz)).id);

// Bring the hero's decree up to date. It raises no event: a long gap crosses many midnights at camp in one step, so the
// Chronicle's line comes from js/game.js, which tells the decree the catch-up ends on (`decreeEvent`).
export function today(save) {
  const hero = save.hero;
  if (hero) hero.decree = decreeAt(save);
}
// The event telling a new decree, when the hero's decree is not the one it was (`was`), dated to the midnight it began.
export const decreeEvent = (save, was) =>
  (save.hero?.decree && save.hero.decree !== was ? { type: 'decree', decree: save.hero.decree, at: Math.max(save.hero.born, dayStart(save.clock, save.tz)) } : null);

// What the hero's decree multiplies, every key there (1 where it changes nothing).
const NONE = Object.fromEntries(DECREE_KEYS.map((k) => [k, 1]));
export const decreeFx = (hero) => {
  const d = DECREE_BY_ID[hero?.decree];
  return d ? { ...NONE, ...d.fx } : NONE;
};
export const decreeOf = (hero) => DECREE_BY_ID[hero?.decree] ?? null;
