// The Nemesis is built like a hero, with every choice worked out from their name, so the same rival always
// looks the same (design doc, Activities: The Nemesis). From Phase 6 (Rob's plan): their class is one of the twelve
// level-40 classes, and they walk its line as their defeats climb: the starting class until 5 defeats, the level-20
// class until 10, the level-40 class (its signature pieces and glow) after. Their gear steps up a rarity every three
// defeats (Legendary from 12); after the fifteenth comes the Reckoning, where their weapon is Mythic.

import { RACES, HAIR_STYLES, HAIR_COLORS, BEARDS } from '../data/races.js';
import { SLOTS } from '../data/items.js';
import { CLASSES } from '../data/classes.js';
import { heroLook } from './sprite.js';

// FNV-1a: a small, steady hash, so a name gives the same numbers on every device.
function hash(text) {
  let h = 2166136261;
  for (const ch of text.trim().toLowerCase()) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// A little generator seeded by the name; each call gives the next pick.
function picker(name) {
  let s = hash(name) || 1;
  return (list) => {
    s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return list[s % list.length];
  };
}

export const RECKONING_AT = 15; // defeats before the Reckoning
export const CLASS_STEPS = [5, 10]; // defeats at which the Nemesis takes the next class of their line
const FINAL = Object.keys(CLASSES).filter((id) => CLASSES[id].level === 40);

// The hero-style choices for a name (everything heroLook needs but the gear).
export function nemesisOf(name) {
  const pick = picker(name || 'Nemesis');
  const raceId = pick(Object.keys(RACES));
  const race = RACES[raceId];
  const build = pick(race.builds);
  return {
    race: raceId,
    build: build.id,
    skin: pick(race.skins),
    hairStyle: pick(HAIR_STYLES).id,
    hairColor: pick(HAIR_COLORS.slice(0, 19)), // natural shades only
    beard: build.beard ? pick([null, ...BEARDS.map((b) => b.id)]) : null,
    tail: !!race.tail && pick([true, false]),
    cls: pick(FINAL), // the class they become; nemesisClass gives the one they are now
  };
}

// The class of their line they are at after this many defeats.
export function nemesisClass(name, defeats) {
  let cls = nemesisOf(name).cls;
  const steps = CLASS_STEPS.filter((d) => defeats < d).length; // how far below the level-40 class
  for (let i = 0; i < steps; i++) cls = CLASSES[cls].from;
  return cls;
}

// Their gear's rarity after this many defeats: a rarity every three, Legendary at most.
export const nemesisRarity = (defeats) => Math.min(4, Math.floor(defeats / 3));

// Their look after this many defeats; at the Reckoning (`reckoning`) the weapon is Mythic.
export function nemesisLook(name, defeats, reckoning = false) {
  const n = nemesisOf(name);
  const cls = nemesisClass(name, reckoning ? RECKONING_AT : defeats);
  const gear = Object.fromEntries(SLOTS.map((s) => [s.id, nemesisRarity(reckoning ? RECKONING_AT : defeats)]));
  if (reckoning) gear.weapon = 5;
  return { ...heroLook({ ...n, cls, gear }), who: { ...n, cls } };
}
