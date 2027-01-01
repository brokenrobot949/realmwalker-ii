// The rules of vows (data/vows.js), shared by the simulation, the actions, the screens and the checks. No page, no clock, no dice, and
// read by no rule of power, pay or chance: a vow only keeps a hero from doing something.
//
// A vow is `{ id, state, level }` on the hero: state '' while it is held, 'kept' once the story is told, 'broken' with the level it was
// broken at. `breaks(hero, kind, x)` is the one list of what breaks which: the screens ask it before an action (js/main.js `guard`),
// and `settleVows` asks it of the events the game returns, at the same fixed moments as js/honours.js, so a gap in one call
// breaks and keeps the same vows at the same second as a second at a time.

import { RUN_BY_ID } from '../data/dungeons.js';
import { STORY_BY_ID } from '../data/stories.js';
import { VOW_BY_ID, VOWS_MOST } from '../data/vows.js';

const RARE = 2;
const SPENDS = new Set(['buy', 'upgrade', 'reforge', 'craft', 'drink', 'tithe', 'halve', 'respec']); // gold paid in Millbrook
const settled = (hero) => hero.rival.fate === 'finished' || hero.rival.fate === 'spared';
const lastChapter = (hero, run) => STORY_BY_ID[hero.arc].chapters.at(-1).id === run;

// What breaks each vow. Kinds: 'along' (a companion taken along), 'wear' (x a piece), 'run' (x a run's id), 'failed' (a run lost, x its id),
// 'hurt', 'told' (the story), 'learn', 'evolve', the town's own (SPENDS; 'reforge' with x the piece as it comes back), and two only
// asked about before they happen: 'arena' (it always wounds) and 'risky' (a door that may).
const BROKEN_BY = {
  solitude: (h, k) => k === 'along',
  first_blade: (h, k, x) => k === 'wear' && x.slot === 'weapon',
  plain_blade: (h, k) => k === 'upgrade' || k === 'reforge' || k === 'craft',
  settled_score: (h, k, x) => (k === 'told' || (k === 'run' && lastChapter(h, x))) && !settled(h),
  straight_road: (h, k, x) => k === 'run' && RUN_BY_ID[x].type !== 'chapter',
  untaught: (h, k) => k === 'learn',
  old_road: (h, k) => k === 'evolve',
  empty_purse: (h, k) => SPENDS.has(k),
  one_try: (h, k, x) => k === 'failed' && RUN_BY_ID[x].type === 'chapter',
  unscarred: (h, k) => k === 'hurt' || k === 'arena' || k === 'risky',
  threadbare: (h, k, x) => (k === 'wear' || k === 'reforge') && x.rarity > RARE,
};

export const holds = (hero, id) => hero.vows.some((v) => v.id === id && !v.state);
export const breaks = (hero, kind, x = null) => hero.vows.filter((v) => !v.state && BROKEN_BY[v.id](hero, kind, x)).map((v) => v.id);
// A find a vow keeps off the hero (js/loot.js `takeDrop`): it goes to the bag instead, so the game never breaks a vow by itself.
export const refuses = (hero, item) => breaks(hero, 'wear', item).length > 0;

// The vows kept over the whole save, each once: the legends' and the living hero's.
export const vowsKept = (save) => [...new Set([...save.hall, save.hero].filter(Boolean).flatMap((h) => h.vows.filter((v) => v.state === 'kept').map((v) => v.id)))];
// The first hero of the save who kept a vow, by name, the legends before the living hero; null if nobody has. The rite's card and Every Word Kept say it.
export const vowKeeper = (save, id) => [...save.hall, save.hero].filter(Boolean).find((h) => h.vows.some((v) => v.id === id && v.state === 'kept'))?.name ?? null;
// How many the next hero may swear: one, or two once a hero of the save has kept one.
export const vowsAllowed = (save) => (vowsKept(save).length ? VOWS_MOST : 1);
export const canSwear = (save, ids) => ids.length <= vowsAllowed(save) && new Set(ids).size === ids.length && ids.every((id) => VOW_BY_ID[id]);
export const sworn = (ids) => ids.map((id) => ({ id, state: '', level: 0 }));
// For redrawing: changes whenever a vow is broken or kept.
export const vowKey = (hero) => hero.vows.map((v) => `${v.id}${v.state}`).join();

// An event as a kind above.
function kindOf(hero, e) {
  switch (e.type) {
    case 'hire': case 'along': return hero.companion === e.companion ? ['along'] : null;
    case 'wear': return ['wear', e.item];
    case 'reforge': return ['reforge', e.item];
    case 'runStart': return ['run', e.run];
    case 'runEnd': return e.cleared ? null : ['failed', e.run];
    case 'injury': return ['hurt'];
    case 'dare': return e.hurt ? ['hurt'] : null;
    case 'campaignDone': return ['told'];
    case 'learn': case 'evolve': return [e.type];
    default: return SPENDS.has(e.type) ? [e.type] : null;
  }
}
// Read the events from `from` on, in order: break what they break, and once the story is told keep the rest. Adds an event for each.
export function settleVows(save, events, from = 0) {
  const hero = save.hero;
  if (!hero?.vows.some((v) => !v.state)) return;
  for (const e of events.slice(from)) {
    const [kind, x] = kindOf(hero, e) ?? [];
    if (!kind) continue;
    for (const id of breaks(hero, kind, x)) {
      Object.assign(hero.vows.find((v) => v.id === id), { state: 'broken', level: hero.level });
      events.push({ type: 'vowBroken', vow: id, level: hero.level, at: e.at ?? save.clock });
    }
    if (kind !== 'told') continue;
    for (const v of hero.vows) if (!v.state) { v.state = 'kept'; events.push({ type: 'vowKept', vow: v.id, at: e.at ?? save.clock }); }
  }
}
