// The hero's gear as the Hero tab shows it: each worn piece drawn on its own, cut out of the hero's own sprite (the same
// LPC layers, the same colours), in a frame of its rarity's colour. `dollTile` is a slot beside the hero on the tab's
// stage (the art and the power); `gearRow` is the slot in the Gear list (the art, the name, the rarity and kind, the
// power). A slot with nothing in it shows a faint outline of what goes there.

import { SLOTS, RARITIES, STYLES } from '../../data/items.js';
import { drawStill, heroLook } from '../sprite.js';
import { itemName, propWords, upMark } from '../loot.js';
import { el, btn } from './dom.js';
import { icon } from './icons.js';
import { SET_BY_ID, SET_ANSWER_AT, SET_ROLE_AT } from '../../data/sets.js';
import { setCount, setRoleWords } from '../sets.js';
import { ROLES } from '../../data/companions.js';

// A set piece's line in Gear and the Bag (Phase 5, step 5): "Rimelock set, 2 of 4 worn: answers Armoured".
export function setWords(hero, id) {
  const set = SET_BY_ID[id], n = setCount(hero, id);
  const does = n >= SET_ROLE_AT ? `: answers ${set.trait}; ${ROLES[set.role].name}, ${setRoleWords(set)}` : n >= SET_ANSWER_AT ? `: answers ${set.trait}` : '';
  return `${set.word} set, ${n} of 4 worn${does}`;
}

export const SLOT_NAME = Object.fromEntries(SLOTS.map((s) => [s.id, s.name]));
// How each wrapping is named in Gear and on the reveal card.
export const WRAP_NAME = { bundle: 'A bundle, tied with twine', chest: 'A small chest, unopened', coffer: 'A coffer, sealed and stamped' };
const FAMILY = { sword: 'Sword and shield', bow: 'Bow', staff: 'Staff', dagger: 'Dagger', axe: 'Axe' };
const STYLE = Object.fromEntries(STYLES.map((s) => [s.id, s.name]));
// Which way the piece is drawn: a cloak from behind (from the front it hides behind the hero), the rest face on.
const FACING = { cloak: 'up' };

// "Plate", "Sword and shield": what kind of piece it is (relics and cloaks go by rarity alone).
export const kindName = (item) => (item.slot === 'weapon' ? FAMILY[item.kind] : STYLE[item.kind]) ?? '';

// The layers one slot adds to the hero: everything in their look with only that slot filled that is not there with
// nothing worn. `g` is the slot as heroLook takes it: { rarity, kind } (the class's signature piece replacing it from 40),
// or a wardrobe look with `sig` (js/looks.js).
function slotLook(hero, slot, g) {
  const body = { race: hero.race, build: hero.build, skin: hero.skin, hairStyle: hero.hairStyle, hairColor: hero.hairColor, beard: hero.beard, tail: hero.tail, cls: hero.cls };
  const full = heroLook({ ...body, gear: { [slot]: g } });
  const bare = new Set(heroLook({ ...body, gear: {} }).refs.map((r) => JSON.stringify(r)));
  return { ...full, refs: full.refs.filter((r) => !bare.has(JSON.stringify(r))), fx: null };
}

// A look's art, cut to its own pixels (a canvas one sprite pixel to a pixel), kept per look and body.
const cache = new Map();
export function lookArt(hero, slot, g) {
  const key = [hero.race, hero.build, hero.cls, slot, g.rarity, g.kind, 'sig' in g ? `/${g.sig}` : '', g.set ?? ''].join('|');
  if (!cache.has(key)) {
    cache.set(key, (async () => {
      const look = slotLook(hero, slot, g);
      if (!look.refs.length) return null;
      const buf = document.createElement('canvas');
      await drawStill(buf, look, { anim: 'walk', facing: FACING[slot] ?? 'down', scale: 1, wide: true });
      const ctx = buf.getContext('2d', { willReadFrequently: true });
      const { data, width, height } = ctx.getImageData(0, 0, buf.width, buf.height);
      let x0 = width, y0 = height, x1 = -1, y1 = -1;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (data[(y * width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        }
      }
      if (x1 < 0) return null;
      const out = document.createElement('canvas');
      out.width = x1 - x0 + 1;
      out.height = y1 - y0 + 1;
      out.getContext('2d').drawImage(buf, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
      return out;
    })().catch(() => null));
  }
  return cache.get(key);
}
// The art of the piece worn in `slot` as it really is (sealed or not, whatever the wardrobe shows).
export function pieceArt(hero, slot) {
  const item = hero.gear[slot];
  return item ? lookArt(hero, slot, { rarity: item.rarity, kind: item.kind, set: item.set ?? null }) : Promise.resolve(null);
}

// Draw a piece's art as big as fits the canvas in whole pixels, centred, sharp.
function paint(canvas, art) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!art) return;
  const k = Math.max(1, Math.floor(Math.min(canvas.width / art.width, canvas.height / art.height)));
  ctx.imageSmoothingEnabled = false;
  const w = art.width * k, h = art.height * k;
  ctx.drawImage(art, Math.round((canvas.width - w) / 2), Math.round((canvas.height - h) / 2), w, h);
}

// A canvas showing the piece in `slot` (or the slot's outline when it is empty), drawn once the art is ready.
function artBox(hero, slot, w, h) {
  const item = hero.gear[slot];
  if (!item) return el('span', { className: 'gear-empty' }, icon(`slot_${slot}`, 'icon'));
  if (item.sealed) return el('span', { className: `gear-sealed w-${item.sealed}` }, icon(item.sealed, 'icon')); // a parcel until opened
  const canvas = el('canvas', { className: 'gear-art', attrs: { width: w, height: h, 'aria-hidden': 'true' } });
  pieceArt(hero, slot).then((art) => paint(canvas, art));
  return canvas;
}

const rarityOf = (item) => RARITIES[item.rarity];
function tint(node, item) {
  if (!item || item.sealed) return node; // a sealed find keeps its rarity to itself
  node.style.setProperty('--r', rarityOf(item).color);
  node.dataset.rarity = rarityOf(item).id;
  return node;
}

// A slot beside the hero on the stage: the piece in its rarity's frame and its power. Tapping it shows the piece in the
// Gear list.
export function dollTile(hero, slot, onTap) {
  const item = hero.gear[slot];
  if (item?.sealed) {
    return el('button', { type: 'button', className: 'doll-tile sealed', onclick: () => onTap(slot), attrs: { 'aria-label': `${SLOT_NAME[slot]}: a sealed find, not opened yet` } },
      artBox(hero, slot, 44, 36), el('span', { className: 'doll-power', textContent: '?' }));
  }
  const label = item ? `${SLOT_NAME[slot]}: ${itemName(item)}${upMark(item)}, ${rarityOf(item).name}, power ${item.power}` : `${SLOT_NAME[slot]}: nothing yet`;
  return tint(el('button', { type: 'button', className: 'doll-tile' + (item ? '' : ' empty'), onclick: () => onTap(slot), attrs: { 'aria-label': label } },
    artBox(hero, slot, 44, 36),
    item ? el('span', { className: 'doll-power', textContent: String(item.power) }) : el('span', { className: 'doll-slot', textContent: SLOT_NAME[slot] })), item);
}

// A slot in the Gear list: the piece, its name in its rarity's colour, what it is, and its power. A sealed find shows its
// wrapping and "Open" (`onOpen`).
export function gearRow(hero, slot, onOpen = null) {
  const item = hero.gear[slot];
  if (item?.sealed) {
    return el('div', { className: 'gear-row sealed', attrs: { 'data-slot': slot } },
      el('div', { className: 'gear-frame' }, artBox(hero, slot, 46, 46)),
      el('div', { className: 'gear-text' },
        el('span', { className: 'gear-name', textContent: WRAP_NAME[item.sealed] }),
        el('span', { className: 'gear-kind', textContent: `${SLOT_NAME[slot]} · worn, not opened yet` })),
      onOpen ? btn('Open', () => onOpen(slot), 'btn primary small') : null);
  }
  return tint(el('div', { className: 'gear-row' + (item ? '' : ' empty'), attrs: { 'data-slot': slot } },
    el('div', { className: 'gear-frame' }, artBox(hero, slot, 46, 46)),
    el('div', { className: 'gear-text' },
      el('span', { className: 'gear-name', textContent: item ? `${itemName(item)}${upMark(item)}` : 'Nothing yet' }),
      el('span', { className: 'gear-kind', textContent: item ? [SLOT_NAME[slot], rarityOf(item).name, kindName(item)].filter(Boolean).join(' · ') : SLOT_NAME[slot] }),
      item?.prop ? el('span', { className: 'gear-prop', textContent: propWords(item) }) : null,
      item?.set ? el('span', { className: 'gear-set', textContent: setWords(hero, item.set) }) : null),
    item ? el('span', { className: 'gear-power' }, el('b', { textContent: String(item.power) }), el('small', { textContent: 'power' })) : null), item);
}
