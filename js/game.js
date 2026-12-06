// The one path game time takes, on the phone and in the checks alike: run the simulation, then write the
// Chronicle from what it returned. Nothing here touches the page.
//   catchUp(save, now)  run the save up to `now` (ms): every second while playing, and the whole gap on opening
//   act(save, events)   write the Chronicle for a player's action (js/actions.js), after catching up to now

import { advance } from './sim.js';
import { record } from './chronicle.js';

export function catchUp(save, now) {
  let seconds = Math.floor((now - save.clock) / 1000);
  if (seconds < 0) { save.clock = now; seconds = 0; } // the device's clock was moved back: carry on from now
  const events = advance(save, seconds);
  const written = record(save, events);
  return { seconds, events, written };
}

export function act(save, events) {
  return record(save, events);
}
