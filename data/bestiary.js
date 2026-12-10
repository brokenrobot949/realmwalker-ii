// The Bestiary (Phase 7, step 4; Rob's choices 16 and 17; tools/phase7-words.md): everything the heroes of a save have met, across
// every life. This file lists its pages and their words; what has been met is kept in the save (`save.book`) by js/honours.js.
//   Places      the fifteen zones, the nineteen dungeons and raids, and the Forgotten Beyond
//   Foes        the foe of each trait of each dungeon and raid (the Ashen Crypt's Swarm comes only at its Ascended tiers), and the
//               Forgotten Beyond's eight
//   Bosses      each dungeon's, raid's and chapter's of the Footprints North, and the eleven World Bosses: never named or drawn until
//               beaten. The later stories' climaxes are listed under their story once beaten, and not counted (Rob, step 5)
//   Encounters  the fifty-seven on the road
//   Rivals      every hero's, once met (they are not counted: there is always another)
//   Sets        the nineteen sets, counted by the piece

import { ZONES } from './zones.js';
import { RUNS, BEYOND } from './dungeons.js';
import { CHAPTERS } from './campaign.js';
import { STORY_RUNS } from './stories.js';
import { WORLD_RUNS } from './bosses.js';
import { ENCOUNTER_IDS } from './encounters.js';
import { SETS, SET_SLOTS } from './sets.js';

const DEEP = RUNS.filter((d) => d.type === 'dungeon' || d.type === 'raid');

export const BOOK_ZONES = ZONES.map((z) => z.id);
export const BOOK_RUNS = [...DEEP, BEYOND].map((d) => d.id);
export const foeId = (run, trait) => `${run}:${trait}`;
export const BOOK_FOES = [...DEEP, BEYOND].flatMap((d) => Object.keys(d.foes).map((trait) => foeId(d.id, trait)));
export const BOOK_BOSSES = [...DEEP, ...CHAPTERS, ...WORLD_RUNS].map((d) => d.id);
export const BOOK_TALES = STORY_RUNS.map((d) => d.id);
export const BOOK_ENCOUNTERS = ENCOUNTER_IDS;
export const BOOK_SETS = SETS.map((s) => s.id);
export const BOOK_PIECES = BOOK_SETS.length * SET_SLOTS.length;

export const BOOK_PAGES = [['places', 'Places'], ['foes', 'Foes'], ['bosses', 'Bosses'], ['encounters', 'Encounters'], ['rivals', 'Rivals'], ['sets', 'Sets']];

export const BOOK_TEXT = {
  intro: 'The Bestiary. Everything your heroes have met, across every life.',
  whole: '{n}% of the realm recorded.',
  full: 'Every page is filled.',
  count: '{n} of {all}.',
  zone: 'First walked by {name}.',
  run: 'First cleared by {name}; cleared {times}.',
  zoneNot: 'Not reached yet. It lies in {region}.',
  runNot: 'Not cleared yet. It lies in {region}.',
  foe: 'The {trait} of {run}',
  foeMet: 'Met by {name}; beaten {times}.',
  foeNot: 'Not met yet. Search {run} in {zone}.',
  foeDeeper: 'Not met yet. Search {run} in {zone}, at an Ascended tier.',
  boss: 'Beaten by {name}.',
  bossNot: 'Not beaten yet. Something waits in {run}.',
  tales: '{story}: {n} of {all} beaten.',
  metZone: '{n} not met yet, on the road in {zone}.', // a place's together, not a row each
  metAny: '{n} not met yet, anywhere on the road.',
  rival: '{N}, rival of {name}',
  rivalNone: 'No rival met yet.',
  ends: { '': 'Not settled yet.', choose: 'Beaten at the Reckoning. The choice waits.', finished: 'Finished by {name}.', spared: 'Spared by {name}, and went along with them.', never: 'Never settled with.' },
  set: '{set} set: {n} of 4 pieces found.',
  setNot: 'Not found yet. It drops in {run}.',
};
