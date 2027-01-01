// Achievements and titles (Phase 7, step 4; data/achievements.js, js/honours.js): the Legacy tab's Achievements page, each with what
// it takes and its title, earned ones in gold and the rest with how far they have come, those made of named parts (Every Road's
// eighteen classes) with a drop-down of the parts done and still to do (`partsOf`); and the card that picks the title shown
// beside the hero's name (`showTitles`, from the Hero tab).

import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID, PART_TEXT, TITLE_TEXT } from '../../data/achievements.js';
import { progressOf, isEarned, partsOf } from '../honours.js';
import { renownTitle, titleOf } from '../legacy.js';
import { el, put, btn, num } from './dom.js';
import { icon } from './icons.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const dateOf = (ms) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// The parts done, ticked, then those still to do. `opened`: the achievements whose drop-down is open, kept through a redraw.
function partsBox(save, a, opened) {
  const parts = partsOf(save, a);
  if (!parts) return null;
  const list = (title, items, mark) => (items.length ? [el('h4', { textContent: title }), el('ul', { className: `ach-list ${mark}${items.some((p) => p.note.length > 40) ? ' under' : ''}` }, items.map((p) => el('li', {}, icon(mark === 'done' ? 'check' : 'ring', 'icon'),
    el('span', {}, el('span', { className: 'part', textContent: p.name }), p.note ? el('small', { textContent: p.note }) : null))))] : null);
  const box = el('details', { className: 'ach-fold ach-parts', open: opened.has(a.id), ontoggle: () => { if (box.open) opened.add(a.id); else opened.delete(a.id); } },
    el('summary', { textContent: PART_TEXT.open }), parts.lead ? el('p', { textContent: parts.lead }) : null, list(PART_TEXT.done, parts.done, 'done'), list(PART_TEXT.left, parts.left, 'left'));
  return box;
}

function row(save, a, opened) {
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
    el('small', { textContent: a.of === 'page' ? `${n}% recorded` : `${num(n)} of ${num(a.need)} ${a.unit}` }), partsBox(save, a, opened)));
}

const NEAREST = 8; // shown before "Show the other"

export function mountAchievements(node) {
  let shape = '', all = false, earnedOpen = false, last = null;
  const opened = new Set(), rows = new Map();
  // Each row is kept, and drawn again alone when what it says has changed: gold and XP count up every second, and a tap on a
  // drop-down is lost if the page is rebuilt under the finger.
  const rowOf = (save, a) => {
    const got = save.earned.find((x) => x.id === a.id), old = rows.get(a.id);
    const now = got ? `earned|${got.by}|${got.at}` : `${progressOf(save, a)}|${JSON.stringify(partsOf(save, a))}`;
    if (old?.now === now) return old.node;
    const fresh = row(save, a, opened);
    old?.node.replaceWith(fresh);
    rows.set(a.id, { now, node: fresh });
    return fresh;
  };
  return {
    update(save) {
      last = save;
      // the ones closest to done first, the far ones behind a button, and those earned folded, the latest first (the UI pass, item 14)
      const left = ACHIEVEMENTS.filter((a) => !isEarned(save, a.id)).map((a) => [a, progressOf(save, a) / a.need]).sort((x, y) => y[1] - x[1]).map(([a]) => a);
      const got = [...save.earned].sort((x, y) => y.at - x.at).map((x) => ACHIEVEMENT_BY_ID[x.id]);
      const shown = all ? left : left.slice(0, NEAREST), rest = left.length - shown.length;
      const earnedRows = got.map((a) => rowOf(save, a)), leftRows = shown.map((a) => rowOf(save, a));
      const k = `${got.map((a) => a.id)}|${shown.map((a) => a.id)}|${rest}`;
      if (k === shape) return;
      shape = k;
      const list = (items) => el('div', { className: 'book-list' }, items);
      const fold = got.length ? el('details', { className: 'ach-fold', open: earnedOpen, ontoggle: () => { earnedOpen = fold.open; } }, el('summary', { textContent: `Earned (${got.length})` }), list(earnedRows)) : null;
      put(node, el('div', { className: 'card book-head' }, el('p', { className: 'sub', textContent: TITLE_TEXT.kept }), el('b', { textContent: `${got.length} of ${ACHIEVEMENTS.length} earned.` })), fold,
        left.length ? el('h2', { className: 'case-head', textContent: 'Closest to done' }) : null, left.length ? list(leftRows) : null,
        rest ? btn(`Show the other ${rest}`, () => { all = true; this.update(last); }, 'btn wide show-more') : null);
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
