// The Stronghold's parts of the keep's card on the map (Phase 7, step 3): the keep in pixel art at the top, swiped sideways,
// and under the Adventurers' Guild the seven buildings, each drawn at its stage with its level, what it gives, the next
// level's price and "Build", gold when the hero can pay for it and grey when not. Building is allowed at any time.

import { BUILDINGS, MAX_LEVEL, KEEP_TEXT, stageOf } from '../../data/stronghold.js';
import { levelOf, nextCost, buildingWords, keepFx } from '../stronghold.js';
import { keepSceneCanvas, buildingCanvas } from './keep-px.js';
import { el, btn, num } from './dom.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const levelsOf = (hero) => Object.fromEntries(BUILDINGS.map((b) => [b.id, levelOf(hero, b.id)]));

// The keep's picture, opened on the tower in its middle.
export function keepScene(hero) {
  const scroller = el('div', { className: 'keep-scroll' }, keepSceneCanvas(levelsOf(hero), 2));
  requestAnimationFrame(() => { scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2; });
  return el('div', { className: 'keep-top' }, scroller);
}

// The seven buildings.
export function buildingsPart(save, app) {
  const hero = save.hero;
  return el('div', { className: 'keep-rows' }, BUILDINGS.map((b) => {
    const n = levelOf(hero, b.id), cost = nextCost(hero, b.id), stage = stageOf(n);
    const art = buildingCanvas(b.id, Math.max(1, stage), 1.5);
    if (!n) art.classList.add('unbuilt');
    const now = n ? fill(KEEP_TEXT.line, { building: b.name, n, gives: buildingWords(b.id, n) }) : fill(KEEP_TEXT.none, { building: b.name });
    const next = cost == null ? null : fill(KEEP_TEXT.raise, { n: n + 1, gives: buildingWords(b.id, n + 1), price: num(cost) });
    const short = cost != null && hero.gold < cost;
    return el('div', { className: 'keep-row' }, art,
      el('div', { className: 'keep-text' },
        el('div', { className: 'keep-head' }, el('span', { className: 'n', textContent: b.name }), el('span', { className: 'keep-level', textContent: `${n} of ${MAX_LEVEL}` })),
        el('span', { className: 'hint', textContent: now }),
        next ? el('span', { className: 'hint', textContent: next }) : el('span', { className: 'hint keep-top-line', textContent: KEEP_TEXT.top }),
        cost == null ? null : btn(short ? `${KEEP_TEXT.build}: ${num(cost)} gold (${num(cost - hero.gold)} short)` : `${KEEP_TEXT.build}: ${num(cost)} gold`,
          () => app.build(b.id), `btn small town-btn${short ? '' : ' primary'}`, { disabled: short })));
  }));
}

// The Guild card's line when the keep's Guild hall speeds bond.
export function guildHallLine(hero) {
  const n = Math.round((keepFx(hero).bond - 1) * 100);
  return n > 0 ? el('p', { className: 'hint', textContent: fill(KEEP_TEXT.guildLine, { n }) }) : null;
}
// What redraws the card: the gold against each next price, and the levels.
export const keepKey = (hero) => BUILDINGS.map((b) => `${levelOf(hero, b.id)}${hero.gold >= (nextCost(hero, b.id) ?? Infinity) ? '+' : ''}`).join('');
