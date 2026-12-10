// The numbers every system shares: the XP curve, questing's clock, and a hero's bonuses. Nothing here touches the
// page or changes the save.

import { RACE_BONUS, START_CLASSES, CLASS_PLAY } from '../data/heroes.js';
import { CLASSES } from '../data/classes.js';
import { fxOf } from './skills.js';
import { PROP_SLOTS, propSize } from '../data/loot.js';
import { DRINKS } from '../data/town.js';
import { decreeFx } from './decree.js';
import { boonFx } from './boons.js';
import { keepFx } from './stronghold.js';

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

// A hero's multipliers. The race's always count. A starting class's perk counts until the hero evolves (the Apprentice's
// XP, the Scout's drops, the Squire's fewer injuries); an evolved class's bonuses work only in runs (`power`, `speed`,
// `injury`, `rest`, `reward`: data/heroes.js CLASS_PLAY), and so do the skills' passives of those kinds (Phase 4, step 4:
// js/skills.js; each kind's ranks add up, then multiply). Power bonuses also count toward the power the Hero tab shows.
// The properties on the worn weapon and relic (Phase 5, step 2: `propsOf`) count everywhere, questing and runs alike, and so
// do the tavern's drinks while they last (step 3: `drinkFx`). The day's decree (Phase 6, step 2: js/decree.js) counts
// everywhere too: XP, gold, finds, injuries and rests; a run's pay (`reward`) and length (`speed`, so the half floor and the
// Forgotten Beyond's rule hold for it as for a class's speed). No decree touches power. The boons left by heroes who retired
// (Phase 7, step 2: js/boons.js) count everywhere: XP, gold, finds, injuries, rests and power; they are the only power that
// carries across a rebirth.
export function bonuses(hero) {
  const race = RACE_BONUS[hero.race] ?? {};
  const perk = START_CLASSES[hero.cls]?.perk ?? {};
  const cls = CLASS_PLAY[hero.cls]?.bonus ?? {};
  const fx = fxOf(hero);
  const p = propsOf(hero);
  const k = drinkFx(hero);
  const day = decreeFx(hero);
  const boon = boonFx(hero);
  const keep = keepFx(hero);
  return {
    xp: (race.xp ?? 1) * (perk.xp ?? 1) * (1 + p.xp) * (1 + k.xp) * day.xp * boon.xp * keep.xp,
    gold: (race.gold ?? 1) * (1 + p.gold) * day.gold * boon.gold * keep.gold,
    drop: (perk.drop ?? 1) * (1 + p.drop) * (1 + k.drop) * day.drop * boon.drop * keep.drop,
    power: (race.power?.[classType(hero.cls)] ?? 1) * (cls.power ?? 1) * (1 + fx.power) * boon.power,
    injury: (perk.injury ?? 1) * (cls.injury ?? 1) * (1 + fx.injury) * (1 - p.injury) * (1 - k.injury) * day.injury * boon.injury,
    rest: (cls.rest ?? 1) * (1 + fx.rest) * (1 - p.rest) * (1 - k.rest) * day.rest * boon.rest * keep.rest,
    speed: (cls.speed ?? 1) * (1 + fx.speed) * day.length,
    reward: (cls.reward ?? 1) * (1 + fx.reward) * day.pay,
    renown: 1 + fx.renown,
  };
}

// The tavern's drinks still working (Phase 5, step 3), each kind as a fraction: { xp: 0.1, ... }.
export function drinkFx(hero) {
  const out = { xp: 0, drop: 0, injury: 0, rest: 0 };
  for (const d of DRINKS) if (hero.drinks?.[d.id] > 0) for (const [key, n] of Object.entries(d.fx)) out[key] += n;
  return out;
}

// The properties of what the hero wears (Phase 5, step 2), each kind added up as a fraction: { xp: 0.06, ... }. Only the
// weapon and the relic hold one.
export function propsOf(hero) {
  const out = { xp: 0, gold: 0, drop: 0, injury: 0, rest: 0 };
  for (const slot of PROP_SLOTS) {
    const item = hero.gear?.[slot];
    if (item?.prop) out[item.prop] += propSize(item.prop, slot, item.rarity) / 100;
  }
  return out;
}

// ----- classes and evolutions (Phase 4, step 2) ----------------------------------------------------------------------
// The traits a class answers in runs: one for a starting or a level-20 class, two for a level-40 one. Only the current
// class's count (doc, Classes and evolutions).
export const classAnswers = (cls) => CLASS_PLAY[cls]?.answers ?? (START_CLASSES[cls] ? [START_CLASSES[cls].answers] : []);
// The classes a class can become (two, or none past 40), and the ones this hero may choose now: once they reach the
// level of the fork ahead. The choice waits for the player (Rob's Phase 4 choice 4): the hero keeps their class until then.
export const nextClasses = (cls) => Object.keys(CLASSES).filter((id) => CLASSES[id].from === cls);
export function evolveOptions(hero) {
  const next = nextClasses(hero.cls);
  return next.length && hero.level >= CLASSES[next[0]].level ? next : [];
}
// The classes a hero has been, from the starting class to the one they are now.
export function lineOf(cls) {
  const out = [cls];
  while (CLASSES[out[0]]?.from) out.unshift(CLASSES[out[0]].from);
  return out;
}
// A class's bonuses in words: a starting class's perk, or an evolved class's run bonuses ("+8% power in runs, 8% fewer
// injuries").
const pct = (x) => Math.round(Math.abs(x - 1) * 100);
export function classBonusText(cls) {
  if (START_CLASSES[cls]) return START_CLASSES[cls].perk.text;
  const b = CLASS_PLAY[cls]?.bonus ?? {};
  const out = [];
  if (b.power) out.push(`+${pct(b.power)}% power in runs`);
  if (b.speed) out.push(`runs ${pct(b.speed)}% shorter`);
  if (b.reward) out.push(`+${pct(b.reward)}% XP and gold from runs`);
  if (b.injury) out.push(`${pct(b.injury)}% ${b.injury < 1 ? 'fewer' : 'more'} injuries`);
  if (b.rest) out.push(`rests ${pct(b.rest)}% shorter`);
  return out.join(', ');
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
