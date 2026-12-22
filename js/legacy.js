// Rebirth and the Hall of Legends (Phase 7, step 2), shared by the actions, the screens, the checks and the simulator. Nothing
// here touches the page; only `offerBoons` and `drawStory` roll the save's dice.
//
// Once a hero's story is told they may retire (Rob's choice 1: never in a run, on the sand or in a duel). They leave a boon to
// every hero after them (choice 2: three of the six offered, a repeat worth half the last), a tenth of their gold, at most 500
// (choice 3), and one look from their wardrobe (choice 5). They stand in the Hall of Legends in their final look (choice 8),
// and every Mythic weapon and rival's trophy they carried goes in the glass case (choice 9). Boons are a hero's own field
// (`hero.boons`, how many times each was taken), handed down at each rite: only they carry power across a rebirth (the fifth
// hard rule; js/rules.js `bonuses`, js/arena.js `arenaPower`).

import { BOON_IDS, BOON_OFFER, INHERIT, DEEDS, RENOWN_TITLES, PLINTHS } from '../data/legacy.js';
import { ACHIEVEMENT_BY_ID } from '../data/achievements.js';
import { STORY_IDS } from '../data/stories.js';
import { RARITIES } from '../data/items.js';
import { BOND_HOURS } from '../data/companions.js';
import { campaignDone, runPower } from './runs.js';
import { isHired, rankOf, companionIn } from './guild.js';
import { rivalName, isSpared } from './nemesis.js';
import { random, pick } from './rng.js';

const MYTHIC = RARITIES.length - 1;

export { boonSize, boonsOf, boonFx, boonEffect, boonOfferText, boonList } from './boons.js';

// ----- retiring -----
export const renownTitle = (renown) => RENOWN_TITLES.filter(([at]) => renown >= at).at(-1)[1];
// The title shown beside a hero's name (step 4): one earned and picked on the Hero tab, else the one their renown has brought them.
export const titleOf = (hero) => ACHIEVEMENT_BY_ID[hero.title]?.title ?? renownTitle(hero.renown);
// Why the hero cannot retire now: 'story' (not told yet), 'run', 'arena', 'duel' or 'dig'; null when they can.
export function retireBlocked(save) {
  const hero = save.hero;
  if (!hero || !campaignDone(hero)) return 'story';
  const k = save.activity.kind;
  return k === 'run' || k === 'arena' || k === 'duel' || k === 'dig' ? k : null;
}
// The three boons offered at this hero's rite: rolled with the save's dice the first time the rite is opened, then kept, so
// opening it again offers the same three.
export function offerBoons(save) {
  const hero = save.hero;
  if (hero.offer.length === BOON_OFFER) return hero.offer;
  const left = [...BOON_IDS];
  hero.offer = [];
  while (hero.offer.length < BOON_OFFER) hero.offer.push(left.splice(Math.floor(random(save) * left.length), 1)[0]);
  return hero.offer;
}
// The stories the next hero may draw (step 5; Rob's choice 24): those not told since all six last were, never the one told last. With
// the sixth told all open again, but for that one. Every legend told theirs before retiring; the living hero's counts once told.
function storiesTold(save) {
  const told = [...save.hall.map((l) => l.arc), ...(save.hero && campaignDone(save.hero) ? [save.hero.arc] : [])];
  let round = new Set(); // since all six last were
  for (const id of told) {
    if (round.size === STORY_IDS.length) round = new Set();
    round.add(id);
  }
  return { last: told.at(-1), round, all: round.size === STORY_IDS.length };
}
export function storiesOpen(save) {
  const { last, round, all } = storiesTold(save);
  return STORY_IDS.filter((id) => id !== last && (all || !round.has(id)));
}
// The sixth of the six has just been told.
export const everyStoryTold = (save) => storiesTold(save).all;
// The story the next hero will tell: drawn the first time the rite is opened, then kept, as the boons offered are.
export function drawStory(save) {
  const hero = save.hero;
  if (!hero.nextArc) hero.nextArc = pick(save, storiesOpen(save));
  return hero.nextArc;
}
// ----- the highest power (save version 22) -----
// The most power a hero has ever had, kept on them (`hero.peak`) and then on their legend: the number the Hero tab shows beside
// their name (js/runs.js runPower, no run named). Noted after every catch-up and every action (js/game.js). While time passes
// power only rises (levels, better finds, bond), so a gap run in one call notes what a second at a time would; unbinding skills,
// a weaker piece or another companion may lower it after, and the highest stays. Read by no rule: it changes nothing.
export const peakOf = (hero) => Math.max(hero.peak, runPower(hero));
export function notePeak(save) {
  if (save.hero) save.hero.peak = peakOf(save.hero);
}
// A save from before version 22: the living hero's starts from their power now. A legend's is worked out from what the Hall kept of
// them at the end (level, class, race, gear, companion, and the boons of the legends before them). Their skills were not kept, so
// it is the least it can have been (`peakLeast`, and the Hall says so).
export function recallPeaks(save) {
  const boons = {};
  for (const l of save.hall) {
    const c = l.companion;
    l.peak = runPower({ ...l, boons: { ...boons }, hired: c ? [c] : [], bond: c ? { [c]: (BOND_HOURS[l.rank] ?? 0) * 3600 } : {} });
    l.peakLeast = true;
    boons[l.boon] = (boons[l.boon] ?? 0) + 1;
  }
  notePeak(save);
}
// The gold the next hero starts with.
export const inheritance = (hero) => Math.min(INHERIT.most, Math.floor(hero.gold * INHERIT.share));

// The highlights of this hero's life kept on their page: the Chronicle's highlights since they began, but for the ordinary
// level-ups (every tenth level stays), spread evenly over the life if there are more than 30, oldest first.
export function deedsOf(save, hero) {
  const lines = save.chronicle.filter((l) => l.hl && l.at >= hero.born && !(l.k === 'level' && /reached level (\d+)/.test(l.text) && Number(l.text.match(/reached level (\d+)/)[1]) % 10));
  if (lines.length <= DEEDS) return lines.map(({ at, k, text }) => ({ at, k, text }));
  const out = [];
  for (let i = 0; i < DEEDS; i++) out.push(lines[Math.round((i * (lines.length - 1)) / (DEEDS - 1))]);
  return out.map(({ at, k, text }) => ({ at, k, text }));
}
// How the rivalry ended: '' never met, 'finished', 'spared', or 'never' (met and never settled).
export const rivalEnd = (hero) => (hero.rival.given < 0 ? '' : hero.rival.fate === 'finished' ? 'finished' : isSpared(hero) ? 'spared' : 'never');
// The pieces for the glass case: every Mythic weapon and rival's trophy the hero carries, worn or in the bag.
export const caseOf = (hero) => [...Object.values(hero.gear).filter(Boolean), ...hero.bag].filter((i) => i.slot === 'weapon' && (i.rarity === MYTHIC || i.trophy));

// The legend a hero becomes: everything the Hall shows of them, with what they wear already opened.
export function legendOf(save, boon, now = save.clock) {
  const h = save.hero;
  const along = companionIn(h);
  const companion = along && along !== 'rival' && isHired(h, along) ? along : null;
  return {
    id: h.id, name: h.name, race: h.race, build: h.build, skin: h.skin, hairStyle: h.hairStyle, hairColor: h.hairColor, beard: h.beard, tail: h.tail,
    cls: h.cls, level: h.level, peak: peakOf(h), peakLeast: false, renown: h.renown, title: titleOf(h), born: h.born, retired: now,
    chapters: h.chapters, arc: h.arc,
    vows: structuredClone(h.vows),
    gear: structuredClone(h.gear), show: { ...h.show },
    companion, rank: companion ? rankOf(h, companion) : 0,
    boon,
    rival: { name: h.rival.given >= 0 ? rivalName(h.rival) : '', fate: rivalEnd(h), defeats: h.rival.defeats },
    stats: { ...h.stats },
    deeds: deedsOf(save, h),
    case: structuredClone(caseOf(h)),
    plinth: 0, // every legend starts on plain stone (Phase 8, step 6)
  };
}

// ----- the Hall's plinths (Phase 8, step 6): looks only, raised a step at a time with the living hero's gold -----
export const legendById = (save, id) => save.hall.find((l) => l.id === id) ?? null;
export const nextPlinth = (l) => PLINTHS[l.plinth + 1] ?? null;
// Why a legend's plinth cannot be raised now ('' when it can): at any time, a run included, since it changes no chance.
export function plinthBlocked(save, id) {
  const l = legendById(save, id), next = l && nextPlinth(l);
  if (!save.hero || !l) return 'none';
  if (!next) return 'top';
  if (save.hero.gold < next.price) return 'gold';
  return '';
}
