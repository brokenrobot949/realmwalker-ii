// Achievements and titles (Phase 7, step 4; data/achievements.js, js/honours.js): the Legacy tab's Achievements page, each with what
// it takes and its title, earned ones in gold and the rest with how far they have come; and the card that picks the title shown
// beside the hero's name (`showTitles`, from the Hero tab).

import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, TITLE_TEXT } from '../../data/achievements.js';
import { progressOf, isEarned } from '../honours.js';
import { renownTitle, titleOf } from '../legacy.js';
import { el, put, btn, num } from './dom.js';
import { icon } from './icons.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const dateOf = (ms) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function row(save, a) {
  const got = save.earned.find((x) => x.id === a.id);
  if (got) {
    return el('div', { className: 'ach got' }, icon('laurel', 'icon'), el('div', { className: 'ach-text' },
      el('b', { textContent: a.name }), el('p', { textContent: `${a.takes}.` }), el('p', { className: 'ach-title', textContent: a.title }),
      el('small', { textContent: `Earned by ${got.by}, ${dateOf(got.at)}` })));
  }
  const n = progressOf(save, a), bar = el('div', { className: 'book-bar', attrs: { 'aria-hidden': 'true' } }, el('i'));
  bar.firstChild.style.width = `${(100 * n) / a.need}%`;
  return el('div', { className: 'ach' }, icon('laurel', 'icon'), el('div', { className: 'ach-text' },
    el('b', { textContent: a.name }), el('p', { textContent: `${a.takes}.` }), el('p', { className: 'ach-title', textContent: a.title }), bar,
    el('small', { textContent: a.of === 'page' ? `${n}% recorded` : `${num(n)} of ${num(a.need)} ${a.unit}` })));
}

const NEAREST = 8; // shown before "Show the other"

export function mountAchievements(node) {
  let key = '', all = false, earnedOpen = false;
  return {
    update(save) {
      const k = `${save.earned.length}|${ACHIEVEMENTS.map((a) => progressOf(save, a)).join()}`;
      if (k === key) return;
      key = k;
      // the ones closest to done first, the far ones behind a button, and those earned folded, the latest first (the UI pass, item 14)
      const left = ACHIEVEMENTS.filter((a) => !isEarned(save, a.id)).map((a) => [a, progressOf(save, a) / a.need]).sort((x, y) => y[1] - x[1]).map(([a]) => a);
      const got = [...save.earned].sort((x, y) => y.at - x.at).map((x) => ACHIEVEMENT_BY_ID[x.id]);
      const shown = all ? left : left.slice(0, NEAREST), rest = left.length - shown.length;
      const list = (items) => el('div', { className: 'book-list' }, items.map((a) => row(save, a)));
      const redraw = () => { key = ''; this.update(save); };
      const fold = got.length ? el('details', { className: 'ach-fold', open: earnedOpen, ontoggle: () => { earnedOpen = fold.open; } }, el('summary', { textContent: `Earned (${got.length})` }), list(got)) : null;
      put(node, el('div', { className: 'card book-head' }, el('p', { className: 'sub', textContent: TITLE_TEXT.kept }), el('b', { textContent: `${got.length} of ${ACHIEVEMENTS.length} earned.` })), fold,
        left.length ? el('h2', { className: 'case-head', textContent: 'Closest to done' }) : null, left.length ? list(shown) : null,
        rest ? btn(`Show the other ${rest}`, () => { all = true; redraw(); }, 'btn wide show-more') : null);
    },
  };
}

// The title picker: the one renown brings (it changes by itself as renown grows), and every one earned.
export function showTitles(root, { save, app }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero;
  const close = () => overlay.remove();
  const pick = (id) => { app.title(id); close(); };
  const one = (id, title, from) => el('button', { type: 'button', className: 'title-pick', attrs: { 'aria-pressed': String(hero.title === id) }, onclick: () => pick(id) },
    el('b', { textContent: title }), el('small', { textContent: from }));
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'titles-title' } },
    el('div', { className: 'card titles' },
      el('h2', { id: 'titles-title', textContent: `${hero.name}, ${titleOf(hero)}` }),
      el('p', { className: 'sub', textContent: fill(TITLE_TEXT.intro, { name: hero.name }) }),
      el('div', { className: 'title-list' }, one('', renownTitle(hero.renown), fill(TITLE_TEXT.own, { n: num(hero.renown) })),
        save.earned.map((x) => one(x.id, ACHIEVEMENT_BY_ID[x.id].title, ACHIEVEMENT_BY_ID[x.id].name))),
      btn('Close', close, 'btn wide')));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  root.append(overlay);
  overlay.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
}
