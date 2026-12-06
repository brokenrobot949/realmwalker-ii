// The Nemesis is built like a hero, with every choice worked out from their name, so the same rival always
// looks the same (design doc, Activities: The Nemesis). Their gear steps up a rarity as their defeats climb
// toward the Reckoning; at the Reckoning their weapon is Mythic.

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

export const RECKONING = 5; // stages shown in the sprite lab: 0 to 4 step the rarity up, 5 is the Reckoning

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
    cls: pick(Object.keys(CLASSES)),
  };
}

export function nemesisLook(name, stage) {
  const n = nemesisOf(name);
  const rarity = Math.min(stage, 4);
  const gear = Object.fromEntries(SLOTS.map((s) => [s.id, rarity]));
  if (stage >= RECKONING) gear.weapon = 5;
  return { ...heroLook({ ...n, gear }), who: n };
}
