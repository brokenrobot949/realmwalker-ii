// Errands on the screen (js/errands.js): on the Guild's card, each hired companion's "Send on an errand", or when they are away until and
// "Call back" (`errandPart`); the card that picks the errand (`showErrands`); and the card that meets somebody back (`showBack`): what they
// say, what they bring, and "Take it". Opened from the Map's tile, "While you were away" and the Guild.

import { ERRAND_TEXT, LINES } from '../../data/errands.js';
import { ROAD_TEXT } from '../../data/encounters.js';
import { COMPANIONS } from '../../data/companions.js';
import { DRINK_BY_ID } from '../../data/town.js';
import { OPEN_ERRANDS, errandOf, isAway, awayNow, backNow, sendBlocked, collectBlocked, suits, ERRAND_BY_ID } from '../errands.js';
import { ERRAND_PAY } from '../../data/errands.js';
import { errandShut } from '../errands.js';
import { MAP_TEXT } from '../../data/treasures.js';
import { NOTHING } from '../../data/errands.js';
import { pieceLine } from './treasure.js';
import { rankOf } from '../guild.js';
import { firstName } from '../chronicle.js';
import { portrait } from './guild.js';
import { el, btn, put, num, timeOfLine, confirmBtn } from './dom.js';
import { icon } from './icons.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const shortOf = (who) => COMPANIONS[who].short;
export const awayLine = (save, who) => fill(ERRAND_TEXT.away, { first: shortOf(who), time: timeOfLine(errandOf(save.hero, who).until) });
// "Durra is back." or, more than one, "2 companions are back."
export const backTitle = (save) => { const b = backNow(save); return b.length === 1 ? `${shortOf(b[0].who)} is back` : `${b.length} companions are back`; };

// What a companion's row on the Guild's card says and offers about errands.
export function errandPart(save, app, who) {
  const first = shortOf(who), why = sendBlocked(save, who);
  if (why === 'away') {
    return el('div', { className: 'errand-part' }, el('p', { className: 'errand-away' }, icon('signpost', 'icon'), el('span', { textContent: `${ERRAND_BY_ID[errandOf(save.hero, who).id].name}. ${awayLine(save, who)}` })),
      confirmBtn(fill(ERRAND_TEXT.recall, { first }), fill(ERRAND_TEXT.recallAsk, { first }), () => app.recall(who), 'btn small wide'));
  }
  if (why === 'back') return btn(fill(ERRAND_TEXT.back, { first }), () => app.errandsBack(who), 'btn gold wide');
  if (why === 'run') return el('p', { className: 'sub', textContent: fill(ERRAND_TEXT.busy, { first, hero: firstName(save.hero) }) });
  return btn(ERRAND_TEXT.send, () => app.errands(who), 'btn wide', { disabled: !!why });
}

function card(root, label, ...parts) {
  root.querySelector('.overlay')?.remove();
  const close = () => overlay.remove();
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': label } }, el('div', { className: 'card road errand' }, ...parts));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  root.append(overlay);
  return close;
}
const figure = (save, who) => el('div', { className: 'comp-figure errand-figure' }, portrait(who, rankOf(save.hero, who)));

// Where should they go?
export function showErrands(root, { save, app, who }) {
  const first = shortOf(who), acts = el('div', { className: 'road-acts' });
  const close = card(root, ERRAND_TEXT.send, el('p', { className: 'road-kicker' }, icon('guild', 'icon'), 'The Adventurers\' Guild'), el('h2', { textContent: ERRAND_TEXT.send }), figure(save, who),
    el('p', { className: 'sub', textContent: fill(ERRAND_TEXT.pick, { first, hero: firstName(save.hero) }) }), acts);
  put(acts, OPEN_ERRANDS.map((e) => {
    const own = suits(who, e.id), shut = errandShut(save, e.id); // a rumour only while there is a piece to find
    if (shut) return el('button', { type: 'button', className: 'btn wide road-door', disabled: true }, el('span', { textContent: e.name }), el('small', { textContent: fill(shut === 'enough' ? MAP_TEXT.enough : ERRAND_TEXT[shut], { hero: firstName(save.hero) }) }));
    return el('button', { type: 'button', className: `btn wide road-door${own ? ' suits' : ''}`, onclick: () => { close(); app.send(who, e.id); } },
      el('span', { textContent: e.name }), el('small', { textContent: `${e.brings}${own ? `, ${e.best}` : ''}`.replace(/^./, (c) => c.toUpperCase()) }),
      own ? el('small', { className: 'suits-line', textContent: fill(ERRAND_TEXT.suits, { first }) }) : null);
  }), btn('Later', close, 'btn small wide'));
  acts.querySelector('.btn').focus({ preventScroll: true });
}

// Those back, one at a time; `who` first when given.
// `onNext`, when given, is what comes after "Done" or "Later" (js/main.js, `walk`).
export function showBack(root, { save, app, who = null, onNext = null }) {
  const x = backNow(save).find((y) => y.who === who) ?? backNow(save)[0];
  if (!x) return;
  const hero = save.hero, first = shortOf(x.who), acts = el('div', { className: 'road-acts' }), gift = el('div', { className: 'road-body' });
  const drinkWords = (id) => fill(ERRAND_TEXT.gift.herbs, { drink: DRINK_BY_ID[id].name, does: DRINK_BY_ID[id].does });
  const close = card(root, fill(ERRAND_TEXT.back, { first }), el('p', { className: 'road-kicker' }, icon('signpost', 'icon'), ERRAND_BY_ID[x.id].name), el('h2', { textContent: fill(ERRAND_TEXT.back, { first }) }), figure(save, x.who),
    el('p', { className: 'road-text', textContent: `“${x.id === 'rumour' && !x.n ? NOTHING[x.who] : LINES[x.who][x.id][x.line]}”` }), gift, acts);
  const done = () => { close(); onNext?.(); };
  const take = (drink) => {
    app.collect(x.who, drink);
    const piece = x.id === 'rumour' && x.n && save.map;
    const left = backNow(save).length;
    put(gift, piece ? el('p', { className: 'road-text', textContent: pieceLine(save.map) }) : null, el('p', { className: 'sub', textContent: hero.companion === x.who && x.along ? fill(ERRAND_TEXT.again, { first, hero: firstName(hero) }) : '' }));
    put(acts, left ? btn(`Next (${left} left)`, () => showBack(root, { save, app, onNext }), 'btn primary wide') : btn('Done', done, 'btn primary wide'), piece ? btn('Look at the map', () => app.map(), 'btn wide') : null,
      sendBlocked(save, x.who) ? null : btn(`Send ${first} out again`, () => showErrands(root, { save, app, who: x.who }), 'btn wide'));
    acts.querySelector('.btn').focus({ preventScroll: true });
  };
  if (collectBlocked(save, x)) {
    put(gift, el('p', { className: 'sub', textContent: ROAD_TEXT.waits }));
    put(acts, btn('Later', done, 'btn wide'));
  } else if (x.id === 'herbs' && !x.drink) {
    put(gift, el('p', { className: 'road-gift', textContent: fill(ERRAND_TEXT.drink, { first }) }));
    put(acts, ERRAND_PAY.drinks.map((id) => btn(drinkWords(id), () => take(id), 'btn gold wide errand-drink')));
  } else {
    put(gift, el('p', { className: 'road-gift', textContent: x.id === 'herbs' ? drinkWords(x.drink) : x.id === 'rumour' && !x.n ? '' : fill(ERRAND_TEXT.gift[x.id], { n: num(x.n) }) }));
    put(acts, btn(x.id === 'herbs' ? 'Drink it' : x.id === 'rumour' && !x.n ? 'Never mind' : 'Take it', () => take(null), 'btn primary wide'));
  }
  acts.querySelector('.btn').focus({ preventScroll: true });
}
