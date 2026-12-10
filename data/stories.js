// Every story a hero may tell (Phase 7, step 5): the first hero's, the Footprints North (data/campaign.js), and the five of later heroes
// (data/arcs.js: their people, titles and climaxes; data/arc-words.js: their words). All six run on the campaign's ten chapters: a
// later story's chapter is the campaign's with the same zone, level, length, traits, finds, difficulty, loot and rooms, kind for kind,
// and only its people, words and climax its own, so every number the simulator sets for the campaign holds for all of them.
//   STORIES    { id, name, told, cast, chapters }, the Footprints North first
//   a chapter  a run (type `chapter`) of its own: `arc` its story, `spot` the campaign's chapter it runs on (where its scroll is drawn
//              on the map, data/map.js), `id` "ch4" in the Footprints North and "second_bell_4" in a later story

import { CAMPAIGN, CAST, CHAPTERS } from './campaign.js';
import { ARCS } from './arcs.js';
import { ARC_WORDS } from './arc-words.js';

const chapterOf = (arc, spine, i) => {
  const c = arc.chapters[i], w = ARC_WORDS[arc.id][i];
  return {
    ...spine, id: `${arc.id}_${spine.chapter}`, arc: arc.id, title: c.title, name: `Chapter ${spine.chapter}, ${c.title}`, escort: c.escort,
    blurb: w.blurb, intro: w.intro, outro: w.outro,
    rooms: spine.rooms.map((room, r) => ({ ...room, name: w.rooms[r][0], text: w.rooms[r][1] })),
    boss: { name: c.boss.name, room: w.lair, veil: c.boss.veil, foe: c.boss.foe },
  };
};

export const STORIES = [
  { ...CAMPAIGN, cast: CAST, chapters: CHAPTERS },
  ...ARCS.map((arc) => ({ id: arc.id, name: arc.name, told: arc.told, cast: arc.cast, chapters: CHAPTERS.map((spine, i) => chapterOf(arc, spine, i)) })),
];
export const STORY_IDS = STORIES.map((s) => s.id);
export const STORY_BY_ID = Object.fromEntries(STORIES.map((s) => [s.id, s]));
// the later stories' chapters: played by the run rules, but apart from RUNS (their numbers are the campaign's, tuned once)
export const STORY_RUNS = STORIES.slice(1).flatMap((s) => s.chapters);
// One of the people of a chapter's story.
export const castOf = (d, who) => STORY_BY_ID[d.arc].cast[who];
