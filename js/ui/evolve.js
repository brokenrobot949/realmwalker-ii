// The evolution card (Phase 4, step 2): at level 20, and again at 40, the hero's class forks in two (design doc, Classes
// and evolutions). The card shows both classes side by side, each with the hero drawn as they would look the moment they
// chose it (what they wear refitted to the class's style: js/loot.js refit), the traits it answers in runs and its bonuses. The player picks one, then confirms it; "Not yet" leaves the
// choice waiting (Rob's Phase 4 choice 4: the hero keeps their class until it is made). The choice is for good.

import { CLASSES } from '../../data/classes.js';
import { CLASS_PLAY } from '../../data/heroes.js';
import { SpriteView } from '../sprite.js';
import { classAnswers, classBonusText, evolveOptions } from '../rules.js';
import { refitGear } from '../loot.js';
import { el, btn, lookOf, attackOf, PET_REACH } from './dom.js';
import { tidyShow } from '../looks.js';

const STYLE_NOUN = { plate: 'plate', mail: 'mail', leather: 'leathers', cloth: 'robes' };
const FAMILY_ONE = { sword: 'a sword', axe: 'an axe', bow: 'a bow', staff: 'a staff', dagger: 'a dagger' };
const an = (name) => (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name;

// What the class refits at once among the pieces worn, and finds from then on; null when nothing worn changes.
function refitLine(hero, to) {
  const now = refitGear(hero.gear, to);
  const changed = Object.keys(now).filter((slot) => now[slot] !== hero.gear[slot]);
  if (!changed.length) return null;
  const b = CLASSES[to];
  const what = [changed.some((s) => s !== 'weapon') ? STYLE_NOUN[b.style] : null, changed.includes('weapon') ? FAMILY_ONE[b.weapon] : null].filter(Boolean);
  return `What is worn is refitted as ${what.join(' and ')} at once, and finds come that way from now on. The bag keeps its own.`;
}

export function showEvolve(root, { save, onChoose, onClose = () => {} }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero;
  const options = evolveOptions(hero);
  if (!options.length) return;
  const level = CLASSES[options[0]].level;
  const now = CLASSES[hero.cls].name;
  // the wolf at heel needs a wider stage; both sides of a fork get the same one
  // each side as it would be: refitted, and the wardrobe's looks it would keep (js/looks.js, tidyShow)
  const refitted = options.map((id) => { const h = { ...hero, cls: id, gear: refitGear(hero.gear, id), show: { ...hero.show } }; tidyShow(h, true); return h; });
  const looks = refitted.map((h) => lookOf(h));
  const stageW = looks.some((l) => l.fx?.pet) ? 2 * PET_REACH : 56;
  const views = [];
  let picked = null;

  const confirm = btn('Pick one of the two', () => { if (picked) { close(); onChoose(picked); } }, 'btn primary wide');
  confirm.disabled = true;
  const cards = options.map((id, i) => {
    const canvas = el('canvas', { attrs: { 'aria-hidden': 'true' } });
    const view = new SpriteView(canvas, { stageW, stageH: 58, ground: 3, shadow: true, scale: 2 });
    view.set({ look: looks[i], anim: attackOf(refitted[i]), facing: 'right' });
    views.push(view);
    const c = CLASSES[id];
    const card = el('button', { type: 'button', className: 'evolve-option', attrs: { 'aria-pressed': 'false' }, onclick: () => pick(id) },
      el('div', { className: 'evolve-stage' }, canvas),
      el('b', { className: 'evolve-name', textContent: c.name }),
      el('span', { className: 'evolve-blurb', textContent: CLASS_PLAY[id].blurb }),
      el('span', { className: 'evolve-answers' }, 'Answers ', el('strong', { textContent: classAnswers(id).join(' and ') })),
      el('span', { className: 'evolve-bonus', textContent: classBonusText(id) }),
      refitLine(hero, id) ? el('span', { className: 'evolve-finds', textContent: refitLine(hero, id) }) : null);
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
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); onClose(); } });
  root.append(overlay);
  cards[0].focus({ preventScroll: true });
}
