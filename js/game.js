// The one path game time takes, on the phone and in the checks alike: run the simulation, then write the
// Chronicle from what it returned. Nothing here touches the page.
//   catchUp(save, now)  run the save up to `now` (ms): every second while playing, and the whole gap on opening, and tell
//                       the day's decree when it has changed
//   act(save, events)   write the Chronicle for a player's action (js/actions.js), after catching up to now: first what it met or
//                       earned (js/honours.js, Phase 7, step 4; the simulation does its own)
// Both note the hero's highest power so far, for the Hall (js/legacy.js notePeak).

import { advance } from './sim.js';
import { record } from './chronicle.js';
import { decreeEvent } from './decree.js';
import { honour } from './honours.js';
import { notePeak } from './legacy.js';
import { errandsBack, tidyErrands } from './errands.js';

export function catchUp(save, now) {
  let seconds = Math.floor((now - save.clock) / 1000);
  if (seconds < 0) { save.clock = now; seconds = 0; tidyErrands(save); } // the device's clock was moved back: carry on from now
  const was = save.hero?.decree, from = save.clock;
  const events = advance(save, seconds);
  notePeak(save);
  // the day's decree, when the catch-up ends on a new one (Phase 6, step 2): told once, however many midnights it crossed
  const told = decreeEvent(save, was);
  if (told) events.push(told);
  events.push(...errandsBack(save, from)); // companions back from an errand (js/errands.js): they wait to be met
  const written = record(save, events);
  return { seconds, events, written };
}

export function act(save, events) {
  notePeak(save);
  if (events.length) honour(save, events, 0, true);
  return record(save, events);
}
