// The temple in Millbrook (Phase 3, step 3): for a tithe the priests heal a hurt hero at once, or halve a rest, the one
// under way or one begun now (js/runs.js prices both on the time they save). Shown in the town's card on the map and
// on the Hero tab's hurt card.

import { healPrice, halving, restAhead } from '../runs.js';
import { el, btn, num, shortTime } from './dom.js';

export function templeCard(save, app) {
  const hero = save.hero, a = save.activity;
  if (!hero.injuries) return el('p', { className: 'sub', textContent: `${hero.name} is unhurt. For a tithe the priests heal the hurts of dungeons and raids at once, or halve a rest.` });
  if (a.kind === 'run') return el('p', { className: 'sub', textContent: `${hero.name} is in a run; the temple can help once they are out.` });
  const heal = healPrice(hero, a);
  const half = halving(hero, a);
  const ahead = restAhead(hero, a);
  const short = (gold) => (hero.gold < gold ? ` (${num(gold - hero.gold)} short)` : '');
  return el('div', { className: 'temple' },
    el('p', { className: 'sub', textContent: `${a.kind === 'rest' ? `${shortTime(ahead)} of the rest left.` : `Resting would take ${shortTime(ahead)}.`} ${hero.name} has ${num(hero.gold)} gold.` }),
    btn(`Heal now: ${num(heal)} gold${short(heal)}`, () => app.tithe(), 'btn wide temple-btn', { disabled: hero.gold < heal }),
    half ? btn(`${a.kind === 'rest' ? 'Halve what is left' : 'Rest half as long'}: ${num(half.price)} gold${short(half.price)}`, () => app.halve(), 'btn wide temple-btn', { disabled: hero.gold < half.price }) : null);
}
