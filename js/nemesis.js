// The Nemesis is built like a hero, with every choice worked out from their name, so the same rival always
// looks the same (design doc, Activities: The Nemesis). From Phase 6 (Rob's plan): their class is one of the twelve
// level-40 classes, and they walk its line as their defeats climb: the starting class until 3 defeats, the level-20
// class until 7, the level-40 class (its signature pieces and glow) after. Their gear steps up a rarity every two
// defeats (Legendary from 8); after the tenth comes the Reckoning, where their weapon is Mythic (Rob, after step 4: ten
// defeats, not fifteen).
// From step 4 the hero's own rival (`hero.rival`): their name, worked out from the hero's id as they are met (data/nemesis.js;
// no dice, so meeting them leaves every roll after it as it was),
// is what they are built from; `rivalName` and the rest read them. The duel's rules are in js/duel.js.

import { RACES, HAIR_STYLES, HAIR_COLORS, BEARDS } from '../data/races.js';
import { SLOTS } from '../data/items.js';
import { CLASSES } from '../data/classes.js';
import { CLASS_PLAY } from '../data/heroes.js';
import { NEMESIS, GIVEN, FAMILY, EPITHETS, STORIES } from '../data/nemesis.js';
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

export const RECKONING_AT = NEMESIS.reckoning; // defeats before the Reckoning
export const CLASS_STEPS = [3, 7]; // defeats at which the Nemesis takes the next class of their line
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

// Their gear's rarity after this many defeats: a rarity every two, Legendary at most.
export const nemesisRarity = (defeats) => Math.min(4, Math.floor(defeats / 2));

// Their look after this many defeats; at the Reckoning (`reckoning`) the weapon is Mythic.
export function nemesisLook(name, defeats, reckoning = false) {
  const n = nemesisOf(name);
  const cls = nemesisClass(name, reckoning ? RECKONING_AT : defeats);
  const gear = Object.fromEntries(SLOTS.map((s) => [s.id, nemesisRarity(reckoning ? RECKONING_AT : defeats)]));
  if (reckoning) gear.weapon = 5;
  return { ...heroLook({ ...n, cls, gear }), who: { ...n, cls } };
}

// ----- the hero's rival (Phase 6, step 4) -----
// Who the hero's rival is: indices into the name lists and stories, from the hero's id and name (the same hero, the same rival).
export function rivalFor(hero) {
  let s = hash(`${hero.id}|${hero.name}|rival`) || 1;
  const next = (n) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s % n; };
  return { given: next(GIVEN.length), family: next(FAMILY.length), epithet: next(EPITHETS.length), story: next(STORIES.length) };
}
// `hero.rival`: given, family, epithet and story are indices into data/nemesis.js's lists (given -1 until met).
export const metRival = (hero) => (hero?.rival?.given ?? -1) >= 0; // (a hero the tools make by hand may have no rival field)
// The name they are built from ("Corin Vael"), their whole name ({N}: "Corin Vael, the Second Name") and their given name ({F}).
export const rivalKey = (r) => `${GIVEN[r.given]} ${FAMILY[r.family]}`;
export const rivalName = (r) => `${rivalKey(r)}, ${EPITHETS[r.epithet]}`;
export const rivalFirst = (r) => GIVEN[r.given];
// A line with the rival's names and the hero's filled in, and anything else given.
export const rivalWords = (text, hero, more = {}) => {
  const vals = { N: rivalName(hero.rival), F: rivalFirst(hero.rival), name: hero.name, ...more };
  return text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
};
export const rivalStory = (hero) => rivalWords(STORIES[hero.rival.story], hero);
// The class they are now, the level-40 class they become, and the two traits it answers (a spared rival's, as a companion).
export const rivalClass = (hero) => nemesisClass(rivalKey(hero.rival), hero.rival.defeats);
export const rivalFinal = (hero) => nemesisOf(rivalKey(hero.rival)).cls;
export const rivalAnswers = (hero) => CLASS_PLAY[rivalFinal(hero)].answers;
// At the Reckoning: fifteen defeats, and not settled yet.
export const atReckoning = (hero) => metRival(hero) && hero.rival.fate === '' && hero.rival.defeats >= RECKONING_AT;
// Spared at the Reckoning: a companion for the rest of the hero's life (js/guild.js, the id 'rival').
export const isSpared = (hero) => metRival(hero) && hero.rival.fate === 'spared';
// How they look now: by their defeats, at the Reckoning with the Mythic weapon; spared, in Legendary gear.
export const rivalLook = (hero) => nemesisLook(rivalKey(hero.rival), hero.rival.defeats, atReckoning(hero));
