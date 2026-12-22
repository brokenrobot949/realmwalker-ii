// The rules of errands (data/errands.js; tools/vows-errands-maps-plan.md, part two), shared by the actions, the screens, the checks and
// the simulator. No page.
//
// A hired companion is sent away for eight hours by the clock, whatever the hero does (`hero.errands`: who, which, `until`, and what they
// bring, fixed as they set out). While away they cannot go along. Back, they wait to be met (`collect` in js/actions.js), and the gold,
// dust or drink is the hero's then. The simulation knows nothing of errands: coming back is a moment on the clock (`errandsBack`, read
// by js/game.js), so a gap in one call equals the same a second at a time.
//
// The game's own dice are never rolled: what an errand brings comes from dice of its own, seeded by the hero, the companion and how many
// errands that companion has run (`hero.sent`), so sending somebody changes no find, roll or run.

import { ERRANDS, ERRAND_HOURS, ERRAND_PAY, SECOND_AT, LINES } from '../data/errands.js';
import { COMPANIONS } from '../data/companions.js';
import { guildOpen, isHired, companionIn } from './guild.js';
import { levelOf } from './stronghold.js';
import { bestZone, playing } from './runs.js';
import { chance, randInt } from './rng.js';
import { rumourBlocked } from './treasure.js';

export const ERRAND_SECONDS = ERRAND_HOURS * 3600;
export const ERRAND_BY_ID = Object.fromEntries(ERRANDS.map((e) => [e.id, e]));
export const OPEN_ERRANDS = ERRANDS; // a rumour only while there is a map to find (js/treasure.js rumourBlocked)

export const errandOf = (hero, who) => hero.errands.find((x) => x.who === who) ?? null;
export const isAway = (save, who) => (errandOf(save.hero, who)?.until ?? 0) > save.clock;
export const awayNow = (save) => save.hero.errands.filter((x) => x.until > save.clock);
export const backNow = (save) => save.hero.errands.filter((x) => x.until <= save.clock);
// How many may be away at once: one, or two from level 5 of the keep's Guild hall.
export const errandSlots = (hero) => (levelOf(hero, 'guild') >= SECOND_AT ? 2 : 1);
export const suits = (who, id) => COMPANIONS[who].role === ERRAND_BY_ID[id].role;

// Why a companion cannot be sent now, or null: 'run' (with the hero in one; in a chapter they wait at camp, and can go), 'away', 'back'
// (met first) or 'full'.
export function sendBlocked(save, who) {
  const hero = save.hero, a = save.activity;
  if (!guildOpen(hero) || !isHired(hero, who)) return 'hire';
  const x = errandOf(hero, who);
  if (x) return x.until > save.clock ? 'away' : 'back';
  if (a.kind === 'run' && companionIn(hero, playing(a)) === who) return 'run';
  return awayNow(save).length >= errandSlots(hero) ? 'full' : null;
}
// Why this errand cannot be run now, whoever goes, or null: only a rumour ever (js/treasure.js).
export const errandShut = (save, id) => (id === 'rumour' ? rumourBlocked(save) : null);
// Why somebody back cannot be met yet: a drink waits until a run is over, as the tavern's do, and so does the companion who went along
// before, since they step back into the slot.
export const collectBlocked = (save, x) => (save.activity.kind === 'run' && (x.id === 'herbs' || x.along) ? 'run' : null);

const seed = (text) => { let h = 2166136261; for (const c of text) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

// The errand as it sets out.
export function newErrand(save, who, id) {
  const hero = save.hero, sent = hero.sent[who], dice = { rng: seed(`${hero.id}|${who}|${sent}|errand`) };
  const better = suits(who, id) ? ERRAND_PAY.suited : 1;
  return {
    who, id, until: save.clock + ERRAND_SECONDS * 1000, along: hero.companion === who,
    line: sent % LINES[who][id].length, // their three lines in turn
    // the dust, the gold, or 1 for a piece of a map (one time in two; always for a Delver)
    n: id === 'rumour' ? (better > 1 || chance(dice, 0.5) ? 1 : 0) : id === 'nest' ? Math.round(randInt(dice, ...ERRAND_PAY.dust) * better) : id === 'cart' ? Math.round(bestZone(hero).goldPerHour * ERRAND_PAY.hours * better) : 0,
    drink: id === 'herbs' && better === 1 ? ERRAND_PAY.drinks[chance(dice, 0.5) ? 0 : 1] : null, // none: a Mender lets the player pick
  };
}

// The errands that ended after `was` (ms) and by now, as events: for "While you were away".
export const errandsBack = (save, was) => (save.hero?.errands ?? []).filter((x) => x.until > was && x.until <= save.clock)
  .sort((a, b) => a.until - b.until).map((x) => ({ type: 'errandBack', companion: x.who, errand: x.id, at: x.until }));
// Nobody is away longer than an errand takes (the phone's clock was moved back).
export function tidyErrands(save) {
  for (const x of save.hero?.errands ?? []) x.until = Math.min(x.until, save.clock + ERRAND_SECONDS * 1000);
}
// For redrawing: changes when somebody is sent, comes back or is met, and with the slots.
export const errandKey = (save) => `${errandSlots(save.hero)}:${save.hero.errands.map((x) => `${x.who}${x.until > save.clock ? 'away' : 'back'}`).join()}`;
