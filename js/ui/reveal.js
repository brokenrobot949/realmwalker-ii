// The reveal (Phase 5, step 4; doc, Gear: "Drops arrive sealed ... and opening one is a moment"): the sealed finds the hero
// wears, one at a time. Each shows its wrapping beside the hero, still in the slot's old look; "Open" unwraps it, the piece
// flies to the hero and the sprite takes its look; Epic and better arrive in a beam of light. Opened from the notices on
// the Map, the Hero tab and "While you were away", and from a sealed piece's row in Gear.

import { RARITIES } from '../../data/items.js';
import { LINES } from '../../data/story.js';
import { SpriteView } from '../sprite.js';
import { itemName, propWords } from '../loot.js';
import { sealedSlots } from '../looks.js';
import { setWords, lookArt, SLOT_NAME, WRAP_NAME } from './gear.js';
import { el, btn, lookOf, PET_REACH } from './dom.js';
import { propCanvas } from './prop-px.js';

const EPIC = 3;
const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => vals[k] ?? m);

// `onNext`, when given, is what comes after "Done" or "Later" (js/main.js, `walk`).
export function showReveal(root, { save, app, first = null, onNext = null }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero;
  const queue = sealedSlots(hero);
  if (first && queue.includes(first)) queue.splice(queue.indexOf(first), 1), queue.unshift(first);
  if (!queue.length) return;
  const canvas = el('canvas', { attrs: { 'aria-label': `${hero.name} in what is shown` } });
  const view = new SpriteView(canvas, { stageW: 2 * PET_REACH + 4, stageH: 62, ground: 3, shadow: true, scale: 3 });
  const kicker = el('p', { className: 'reveal-kicker' });
  const title = el('h2', { id: 'reveal-title' });
  const stage = el('div', { className: 'reveal-stage' });
  const text = el('div', { className: 'reveal-text' });
  const acts = el('div', { className: 'reveal-acts' });
  const close = () => { view.destroy(); overlay.remove(); };
  const done = () => { close(); onNext?.(); };
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'reveal-title' } },
    el('div', { className: 'card reveal' }, kicker, title, stage, text, acts));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  root.append(overlay);
  let left = queue.length;

  const drawHero = () => view.set({ look: lookOf(hero), anim: 'walk', facing: 'down', still: true });
  // a find still sealed: its wrapping beside the hero, who still shows the slot's old look
  function sealed(slot) {
    const item = hero.gear[slot];
    stage.classList.remove('bright');
    kicker.textContent = left > 1 ? `${left} finds to open` : 'A find to open';
    title.textContent = WRAP_NAME[item.sealed];
    drawHero();
    stage.replaceChildren(el('div', { className: `reveal-wrap w-${item.sealed}` }, propCanvas(item.sealed, 3)), el('div', { className: 'reveal-hero' }, canvas));
    text.replaceChildren(el('p', { className: 'sub', textContent: `For the ${SLOT_NAME[slot].toLowerCase()}. ${hero.name} is already wearing it; opening it is how you see it.` }));
    const open = btn('Open', () => opened(slot), 'btn primary wide');
    acts.replaceChildren(open, btn('Later', done, 'btn small wide'));
    open.focus({ preventScroll: true });
  }
  // opened: the piece flies to the hero, who takes its look; Epic and better in a beam of light
  function opened(slot) {
    app.open(slot);
    left -= 1;
    const item = hero.gear[slot];
    if (!item || item.sealed) { done(); return; }
    const bright = item.rarity >= EPIC;
    const color = RARITIES[item.rarity].color;
    const art = el('canvas', { className: 'reveal-piece', attrs: { width: 64, height: 64, 'aria-hidden': 'true' } });
    lookArt(hero, slot, { rarity: item.rarity, kind: item.kind, set: item.set ?? null }).then((pic) => {
      if (!pic) return;
      const ctx = art.getContext('2d');
      const k = Math.max(1, Math.floor(Math.min(64 / pic.width, 64 / pic.height)));
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pic, Math.round((64 - pic.width * k) / 2), Math.round((64 - pic.height * k) / 2), pic.width * k, pic.height * k);
    });
    art.style.setProperty('--r', color);
    stage.replaceChildren(art, el('div', { className: 'reveal-hero' }, bright ? el('div', { className: 'reveal-beam' }) : null, canvas));
    stage.style.setProperty('--r', color);
    stage.classList.toggle('bright', bright);
    // the sprite changes as the piece reaches the hero
    setTimeout(drawHero, 650);
    kicker.textContent = RARITIES[item.rarity].name;
    title.textContent = `${itemName(item)}`;
    title.style.color = color;
    text.replaceChildren(...[ // (a null left in would be written out as the word "null")
      el('p', { className: 'reveal-line', textContent: fill(bright ? LINES.unwrapBright : LINES.unwrap, { name: hero.name, item: itemName(item) }) }),
      el('p', { className: 'sub', textContent: `${SLOT_NAME[slot]}, power ${item.power}${item.prop ? `, ${propWords(item)}` : ''}.` }),
      item.set ? el('p', { className: 'gear-set', textContent: `${setWords(hero, item)}.` }) : null].filter(Boolean));
    const next = sealedSlots(hero);
    const more = next.length ? btn(`Open the next (${next.length} left)`, () => { title.style.color = ''; sealed(next[0]); }, 'btn primary wide') : null;
    acts.replaceChildren(...[more, btn('Done', done, more ? 'btn small wide' : 'btn primary wide')].filter(Boolean));
    (more ?? acts.lastChild).focus({ preventScroll: true });
  }
  sealed(queue[0]);
}
