// The numbers every system shares: the XP curve, questing's clock, and a hero's bonuses. Nothing here touches the
// page or changes the save.

import { RACE_BONUS, START_CLASSES } from '../data/heroes.js';
import { CLASSES } from '../data/classes.js';

// XP to go from `level` to the next: Realmwalker's curve, 100 x level^1.9 (doc, Pacing: pacing matches Realmwalker).
// Past level 60 each level costs more, ramping up as Realmwalker's did (its xpNeeded): 15% more over the twenty levels
// after 60, then on top of that 35% more over the twenty after 80, and on at those rates. A level costs 1.075 times
// as much at 70, 1.15 at 80, 1.44 at 90, 1.76 at 100. Levels 1 to 60 are untouched, so the pacing marks are too.
const ramp = (level, from, by) => 1 + (by * Math.max(0, level - from)) / 20;
export const xpToNext = (level) => {
  const L = Math.max(1, level);
  return Math.round(100 * Math.pow(L, 1.9) * ramp(L, 60, 0.15) * ramp(L, 80, 0.35));
};

export const BEAT = 120; // seconds: questing rolls for a drop, and picks a new task, every two minutes (Realmwalker)
export const SESSION = 8 * 3600; // seconds: a questing session ends after eight hours (doc, Activities)
export const MOMENT_CHANCE = 1 / 36; // a story moment on a two-minute roll: six or seven in a full session
export const RECENT_MOMENTS = 5; // a story moment is not told again until five others have been
export const BAG_SIZE = 30;
export const CHRONICLE_MAX = 250; // lines kept; highlights outlive ordinary lines, up to HIGHLIGHTS_KEPT of them
export const HIGHLIGHTS_KEPT = 80;
export const AWAY_SECONDS = 600; // "While you were away" opens after more than ten minutes away

// The starting class a class grew from (every class traces back to one of the three).
export function startClassOf(cls) {
  let c = cls;
  while (CLASSES[c]?.from) c = CLASSES[c].from;
  return c;
}
export const classType = (cls) => START_CLASSES[startClassOf(cls)]?.type ?? 'martial';

// A hero's multipliers. Only bonuses that touch questing apply in Phase 1: the Human's XP, the Tiefling's gold, the
// Apprentice's XP and the Scout's drops. Power bonuses (Elf, Orc) count toward the power shown on the Hero tab.
export function bonuses(hero) {
  const race = RACE_BONUS[hero.race] ?? {};
  const perk = START_CLASSES[startClassOf(hero.cls)]?.perk ?? {};
  return {
    xp: (race.xp ?? 1) * (perk.xp ?? 1),
    gold: race.gold ?? 1,
    drop: perk.drop ?? 1,
    power: race.power?.[classType(hero.cls)] ?? 1,
  };
}

// XP and gold an hour in a zone, bonuses included, rounded to whole numbers so that pay adds up exactly the same
// whether time passes a second at a time or eight hours at once.
export const xpRate = (hero, zone) => Math.round(zone.xpPerHour * bonuses(hero).xp);
export const goldRate = (hero, zone) => Math.round(zone.goldPerHour * bonuses(hero).gold);
export const dropChance = (hero, zone) => zone.dropChance * bonuses(hero).drop;

// The hero's power: everything worn, with the race's bonus for the class. It decides nothing yet (runs, in Phase 3,
// set their odds by it), but it is how "better" is judged when a piece drops.
export function heroPower(hero) {
  let sum = 0;
  for (const item of Object.values(hero.gear)) if (item) sum += item.power;
  return Math.round(sum * bonuses(hero).power);
}
