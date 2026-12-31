// What waits for the player (the UI pass): one reading of the save, shared by the Map's row of tiles (js/ui/map.js) and the dots on
// the tabs at the foot of the screen (js/main.js), so the two never disagree. No page, no clock, no dice.

import { evolveOptions } from '../rules.js';
import { retireBlocked } from '../legacy.js';
import { pointsToSpend } from '../skills.js';
import { holds } from '../vows.js';
import { sealedSlots } from '../looks.js';
import { piecesToDraw } from '../sets.js';
import { roadBlocked } from '../encounters.js';
import { backNow } from '../errands.js';

// The fork, once reached, or with none waiting the skill points to spend (not in a run); sealed finds; set pieces whose sigils the
// enchanter can draw (not in a run); encounters on the road; companions back from an errand; whether the hero may retire.
// (a vow against evolving or learning keeps its notice quiet: js/vows.js)
export function waitingOn(save) {
  const hero = save.hero, running = save.activity.kind === 'run';
  const fork = holds(hero, 'old_road') ? [] : evolveOptions(hero);
  return {
    fork, points: fork.length || running || holds(hero, 'untaught') ? 0 : pointsToSpend(hero),
    sealed: sealedSlots(hero).length, toDraw: running ? 0 : piecesToDraw(hero).length,
    road: hero.road.length, back: backNow(save).length, retire: !retireBlocked(save),
  };
}

// Which tabs carry a dot, and why, in words for a screen reader. Only what can be done now: nothing that waits for a run to end.
export function tabDots(save) {
  const w = waitingOn(save), running = save.activity.kind === 'run', n = (k, one, many) => (k === 1 ? one : `${k} ${many}`);
  const map = [save.activity.kind === 'camp' && 'at camp', w.road && !roadBlocked(save) && n(w.road, 'something happened on the road', 'things happened on the road'), w.back && n(w.back, 'a companion is back', 'companions are back')];
  const hero = [w.fork.length && !running && 'a class to choose', w.points && n(w.points, 'a skill point to spend', 'skill points to spend'), w.sealed && n(w.sealed, 'a find to open', 'finds to open')];
  return { map: map.filter(Boolean).join(', '), hero: hero.filter(Boolean).join(', ') };
}
