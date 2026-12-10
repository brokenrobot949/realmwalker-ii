// Achievements and titles (Phase 7, step 4; data/achievements.js, js/honours.js): the Legacy tab's Achievements page, each with what
// it takes and its title, earned ones in gold and the rest with how far they have come; and the card that picks the title shown
// beside the hero's name (`showTitles`, from the Hero tab).

import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, TITLE_TEXT } from '../../data/achievements.js';
import { progressOf } from '../honours.js';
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

export function mountAchievements(node) {
  let key = '';
  return {
    update(save) {
      const k = `${save.earned.length}|${ACHIEVEMENTS.map((a) => progressOf(save, a)).join()}`;
      if (k === key) return;
      key = k;
      put(node, el('div', { className: 'card book-head' }, el('p', { className: 'sub', textContent: TITLE_TEXT.kept }), el('b', { textContent: `${save.earned.length} of ${ACHIEVEMENTS.length} earned.` })),
        el('div', { className: 'book-list' }, ACHIEVEMENTS.map((a) => row(save, a))));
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
