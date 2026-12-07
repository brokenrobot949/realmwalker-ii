// The evolution card (Phase 4, step 2): at level 20, and again at 40, the hero's class forks in two (design doc, Classes
// and evolutions). The card shows both classes side by side, each with the hero drawn as they would look the moment they
// chose it, the traits it answers in runs and its bonuses. The player picks one, then confirms it; "Not yet" leaves the
// choice waiting (Rob's Phase 4 choice 4: the hero keeps their class until it is made). The choice is for good.

import { CLASSES } from '../../data/classes.js';
import { CLASS_PLAY } from '../../data/heroes.js';
import { SpriteView } from '../sprite.js';
import { classAnswers, classBonusText, evolveOptions } from '../rules.js';
import { el, btn, lookOf, attackOf, PET_REACH } from './dom.js';

const STYLE_NOUN = { plate: 'plate', mail: 'mail', leather: 'leathers', cloth: 'robes' };
const FAMILY_NOUN = { sword: 'swords', axe: 'axes', bow: 'bows', staff: 'staves', dagger: 'daggers' };
const an = (name) => (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name;

// What changes in what the hero finds from now on (pieces already found keep their family and style).
function findsLine(from, to) {
  const a = CLASSES[from], b = CLASSES[to];
  if (a.style === b.style && a.weapon === b.weapon) return null;
  return `Finds ${STYLE_NOUN[b.style]} and ${FAMILY_NOUN[b.weapon]} from now on; what is already found keeps its look.`;
}

export function showEvolve(root, { save, onChoose, onClose = () => {} }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero;
  const options = evolveOptions(hero);
  if (!options.length) return;
  const level = CLASSES[options[0]].level;
  const now = CLASSES[hero.cls].name;
  // the wolf at heel needs a wider stage; both sides of a fork get the same one
  const looks = options.map((id) => lookOf({ ...hero, cls: id }));
  const stageW = looks.some((l) => l.fx?.pet) ? 2 * PET_REACH : 56;
  const views = [];
  let picked = null;

  const confirm = btn('Pick one of the two', () => { if (picked) { close(); onChoose(picked); } }, 'btn primary wide');
  confirm.disabled = true;
  const cards = options.map((id, i) => {
    const canvas = el('canvas', { attrs: { 'aria-hidden': 'true' } });
    const view = new SpriteView(canvas, { stageW, stageH: 58, ground: 3, shadow: true, scale: 2 });
    view.set({ look: looks[i], anim: attackOf(hero, id), facing: 'right' });
    views.push(view);
    const c = CLASSES[id];
    const card = el('button', { type: 'button', className: 'evolve-option', attrs: { 'aria-pressed': 'false' }, onclick: () => pick(id) },
      el('div', { className: 'evolve-stage' }, canvas),
      el('b', { className: 'evolve-name', textContent: c.name }),
      el('span', { className: 'evolve-blurb', textContent: CLASS_PLAY[id].blurb }),
      el('span', { className: 'evolve-answers' }, 'Answers ', el('strong', { textContent: classAnswers(id).join(' and ') })),
      el('span', { className: 'evolve-bonus', textContent: classBonusText(id) }),
      findsLine(hero.cls, id) ? el('span', { className: 'evolve-finds', textContent: findsLine(hero.cls, id) }) : null);
    card.dataset.cls = id;
    return card;
  });
  function pick(id) {
    picked = id;
    for (const card of cards) card.setAttribute('aria-pressed', String(card.dataset.cls === id));
    confirm.disabled = false;
    confirm.textContent = `Become ${an(CLASSES[id].name)}`;
  }
  function close() {
    for (const v of views) v.destroy();
    overlay.remove();
  }

  const later = btn('Not yet', () => { close(); onClose(); }, 'btn wide');
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'evolve-title' } },
    el('div', { className: 'card evolve' },
      el('p', { className: 'evolve-kicker', textContent: `Level ${level}` }),
      el('h2', { id: 'evolve-title', textContent: `${hero.name}'s road forks` }),
      el('p', { className: 'sub', textContent: `${an(now).replace(/^a/, 'A')} can become one of these two. The choice is for good: the look changes at once, and only the new class's answers and bonuses count from then on.` }),
      el('div', { className: 'evolve-options' }, cards),
      confirm, later));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) { close(); onClose(); } });
  root.append(overlay);
  cards[0].focus({ preventScroll: true });
}
