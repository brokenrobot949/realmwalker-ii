// The temple in Millbrook (Phase 3, step 3): for a tithe the priests heal a hurt hero at once, or halve a rest, the one
// under way or one begun now (js/runs.js prices both on the time they save). Shown in the town's card on the map and
// on the Hero tab's hurt card.

import { healPrice, halving, restAhead, respecPrice } from '../runs.js';
import { SKILL_IDS, rankOf } from '../skills.js';
import { el, btn, num, shortTime, confirmBtn } from './dom.js';
import { waxed } from './seal.js';

// The temple also unbinds every skill the hero has learned (Phase 4, step 4), for two hours of their best zone's gold;
// the points wait to be spent again. Not in a run.
export function respecPart(save, app) {
  const hero = save.hero;
  const points = SKILL_IDS.reduce((n, id) => n + rankOf(hero, id), 0);
  if (!points || save.activity.kind === 'run') return null;
  const price = respecPrice(hero), short = hero.gold < price;
  const b = confirmBtn(`Unbind all skills: ${num(price)} gold${short ? ` (${num(price - hero.gold)} short)` : ''}`, `Unbind ${points} points? Tap again`, () => app.respec(), 'btn wide temple-btn');
  b.disabled = short;
  waxed(b, hero, 'respec');
  return el('div', { className: 'temple' },
    el('p', { className: 'sub', textContent: `The priests can unbind ${hero.name}'s training: all ${points} skill points, in every tree, to spend again.` }), b);
}

// `town`: the town's card on the map, which also offers unbinding skills (the Hero tab's hurt card offers healing only).
export function templeCard(save, app, town = false) {
  const hero = save.hero, a = save.activity;
  const unbind = town ? respecPart(save, app) : null;
  if (!hero.injuries) return el('div', { className: 'temple' }, el('p', { className: 'sub', textContent: `${hero.name} is unhurt. For a tithe the priests heal the hurts of dungeons and raids at once, or halve a rest.` }), unbind);
  if (a.kind === 'run' || a.kind === 'arena' || a.kind === 'duel' || a.kind === 'dig') return el('p', { className: 'sub', textContent: `${hero.name} is ${a.kind === 'arena' ? "on the Arena's sand" : a.kind === 'duel' ? 'in a duel' : a.kind === 'dig' ? 'digging' : 'in a run'}; the temple can help once they are ${a.kind === 'dig' ? 'done' : 'out'}.` });
  const heal = healPrice(hero, a);
  const half = halving(hero, a);
  const ahead = restAhead(hero, a);
  const short = (gold) => (hero.gold < gold ? ` (${num(gold - hero.gold)} short)` : '');
  return el('div', { className: 'temple' },
    el('p', { className: 'sub', textContent: `${a.kind === 'rest' ? `${shortTime(ahead)} of the rest left.` : `Resting would take ${shortTime(ahead)}.`} ${hero.name} has ${num(hero.gold)} gold.` }),
    waxed(btn(`Heal now: ${num(heal)} gold${short(heal)}`, () => app.tithe(), 'btn wide temple-btn', { disabled: hero.gold < heal }), hero, 'tithe'),
    half ? waxed(btn(`${a.kind === 'rest' ? 'Halve what is left' : 'Rest half as long'}: ${num(half.price)} gold${short(half.price)}`, () => app.halve(), 'btn wide temple-btn', { disabled: hero.gold < half.price }), hero, 'halve') : null,
    unbind);
}
