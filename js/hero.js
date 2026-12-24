// Making a hero, and their growth: XP and levels. Nothing here touches the page.

import { BUILDINGS } from '../data/stronghold.js';
import { RACES, HAIR_STYLES, HAIR_COLORS, BEARDS } from '../data/races.js';
import { NAME_PARTS, NAME_MAX, START_CLASSES } from '../data/heroes.js';
import { xpToNext, classType } from './rules.js';
import { startingGear, noteBest, SLOT_IDS } from './loot.js';
import { keepLooks } from './looks.js';
import { RUNS } from '../data/dungeons.js';
import { START_ZONE } from '../data/zones.js';
import { canAscend } from './runs.js';
import { random, pick, chance } from './rng.js';
import { COMPANIONS } from '../data/companions.js';
import { SKILL_IDS, BRANCH_IDS } from './skills.js';
import { BOON_IDS } from '../data/legacy.js';
import { CAMPAIGN } from '../data/campaign.js';
import { SETS, SET_SLOTS } from '../data/sets.js';

// The look a race starts from in creation: its first build, first skin, its own hair style.
export function defaultLook(race) {
  const r = RACES[race];
  const build = r.builds[0];
  return { race, build: build.id, skin: r.skins[0], hairStyle: r.hair, hairColor: 'chestnut', beard: build.beardOn ? 'long' : null, tail: !!r.tail };
}

export function randomLook(save, race) {
  const r = RACES[race];
  const build = pick(save, r.builds);
  return {
    race, build: build.id, skin: pick(save, r.skins),
    hairStyle: pick(save, HAIR_STYLES).id, hairColor: pick(save, HAIR_COLORS.slice(0, 19)), // natural shades only
    beard: build.beard && chance(save, 0.6) ? pick(save, BEARDS).id : null,
    tail: !!r.tail && chance(save, 0.7),
  };
}

// Realmwalker's race-styled names (data/heroes.js).
export function randomName(save, race, cls) {
  const pool = NAME_PARTS[race] ?? NAME_PARTS.human;
  const given = pick(save, pool.given);
  const surnames = pool.surname[classType(cls)] ?? pool.surname.general;
  if (random(save) >= (pool.surnameChance ?? 1)) return given;
  const full = `${given} ${pick(save, surnames)}`;
  return full.length <= NAME_MAX ? full : given;
}

export const cleanName = (text) => String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);

// A new hero at level 1 in their starting kit. `look` is what creation chose; `now` the moment they begin.
export function createHero({ name, cls, look, now }) {
  if (!START_CLASSES[cls]) throw new Error('A hero starts as a Squire, a Scout or an Apprentice.');
  const r = RACES[look.race];
  const build = r.builds.find((b) => b.id === look.build) ?? r.builds[0];
  const hero = {
    id: `h${now.toString(36)}`,
    name: cleanName(name) || 'Nameless',
    race: look.race, build: build.id, skin: r.skins.includes(look.skin) ? look.skin : r.skins[0],
    hairStyle: look.hairStyle, hairColor: look.hairColor,
    beard: build.beard ? look.beard ?? null : null,
    tail: !!r.tail && !!look.tail,
    cls, born: now, level: 1, peak: 0, xp: 0, gold: 0, dust: 0, drinks: { ale: 0, tonic: 0, brew: 0, posset: 0 }, injuries: 0, decree: '', renown: 0, arc: CAMPAIGN.id, chapters: 0, ending: 0,
    ascents: Object.fromEntries(RUNS.filter(canAscend).map((d) => [d.id, 0])), // each dungeon and raid: never cleared yet
    hired: [], bond: Object.fromEntries(Object.keys(COMPANIONS).map((id) => [id, 0])), companion: null, // the Guild opens at level 5
    errands: [], sent: Object.fromEntries(Object.keys(COMPANIONS).map((id) => [id, 0])), // nobody on an errand (js/errands.js)
    skills: Object.fromEntries(SKILL_IDS.map((id) => [id, 0])), forks: Object.fromEntries(BRANCH_IDS.map((id) => [id, ''])), // no points yet
    best: Object.fromEntries(SLOT_IDS.map((id) => [id, null])), craftDay: 0, // the best found for each slot, and the day of the last craft (js/craft.js)
    gear: {}, bag: [], wardrobe: [], show: Object.fromEntries(SLOT_IDS.map((id) => [id, null])), nextItem: 0,
    seen: [], recent: [], road: [],
    // the Nemesis (Phase 6, step 4): not met yet
    ladder: 0,
    endless: 0,
    rival: { given: -1, family: 0, epithet: 0, story: 0, zone: START_ZONE, defeats: 0, back: 0, told: false, fate: '', haul: { xp: 0, gold: 0 } },
    stats: { xp: 0, gold: 0, found: 0, sold: 0, sessions: 0, questSeconds: 0, runs: 0, clears: 0, hurt: 0, runSeconds: 0, restSeconds: 0, renown: 0, temple: 0, guild: 0, respec: 0, dust: 0, salvaged: 0, enchant: 0, shop: 0, smith: 0, tavern: 0, wardrobe: 0, arenaRuns: 0, arenaWins: 0, arenaGold: 0, arenaBest: 0, road: 0, tolls: 0, dares: 0, duels: 0, duelWins: 0, duelGold: 0, bossFights: 0, felled: 0, dungeons: 0, raids: 0, beyond: 0, longest: 0, keep: 0, plinths: 0, rests: 0, sigils: 0, crafts: 0, craft: 0, craftDust: 0 },
    // rebirth (Phase 7, step 2): the boons left by heroes before (times each was taken), the look one of them left (shown free),
    // and the three boons offered at this hero's own rite, with the story the next will tell, once they are rolled
    vows: [], // sworn at the rite (js/vows.js); a save's first hero swears none
    boons: Object.fromEntries(BOON_IDS.map((id) => [id, 0])), kept: null, offer: [], nextArc: '', keep: Object.fromEntries(BUILDINGS.map((b) => [b.id, 0])),
    title: '', // the title shown: the one renown brings, until another is picked (Phase 7, step 4)
    // the Sigil Book (tools/sigils-plan.md): no sigil drawn, none carried
    sigils: Object.fromEntries(SETS.map((x) => [x.id, []])), carry: Object.fromEntries(SET_SLOTS.map((slot) => [slot, ''])),
  };
  hero.gear = startingGear(hero);
  for (const i of Object.values(hero.gear)) if (i) noteBest(hero, i);
  keepLooks(hero); // the starting kit is the wardrobe's first look
  return hero;
}

// Add XP and return each level reached, lowest first. `xp` is the XP into the current level.
export function gainXp(hero, amount) {
  const reached = [];
  hero.xp += amount;
  hero.stats.xp += amount;
  while (hero.xp >= xpToNext(hero.level)) {
    hero.xp -= xpToNext(hero.level);
    hero.level += 1;
    reached.push(hero.level);
  }
  return reached;
}
