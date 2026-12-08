// The hero's gear as the Hero tab shows it: each worn piece drawn on its own, cut out of the hero's own sprite (the same
// LPC layers, the same colours), in a frame of its rarity's colour. `dollTile` is a slot beside the hero on the tab's
// stage (the art and the power); `gearRow` is the slot in the Gear list (the art, the name, the rarity and kind, the
// power). A slot with nothing in it shows a faint outline of what goes there.

import { SLOTS, RARITIES, STYLES } from '../../data/items.js';
import { drawStill } from '../sprite.js';
import { itemName, propWords, upMark } from '../loot.js';
import { el, lookOf } from './dom.js';
import { icon } from './icons.js';

export const SLOT_NAME = Object.fromEntries(SLOTS.map((s) => [s.id, s.name]));
const FAMILY = { sword: 'Sword and shield', bow: 'Bow', staff: 'Staff', dagger: 'Dagger', axe: 'Axe' };
const STYLE = Object.fromEntries(STYLES.map((s) => [s.id, s.name]));
// Which way the piece is drawn: a cloak from behind (from the front it hides behind the hero), the rest face on.
const FACING = { cloak: 'up' };

// "Plate", "Sword and shield": what kind of piece it is (relics and cloaks go by rarity alone).
export const kindName = (item) => (item.slot === 'weapon' ? FAMILY[item.kind] : STYLE[item.kind]) ?? '';

// The layers one slot adds to the hero: everything in their look that is not there with the slot left empty.
function pieceLook(hero, slot) {
  const full = lookOf(hero);
  const bare = new Set(lookOf(hero, { ...hero.gear, [slot]: null }).refs.map((r) => JSON.stringify(r)));
  return { ...full, refs: full.refs.filter((r) => !bare.has(JSON.stringify(r))), fx: null };
}

// The piece's art, cut to its own pixels (a canvas one sprite pixel to a pixel), kept per piece and body.
const cache = new Map();
export function pieceArt(hero, slot) {
  const item = hero.gear[slot];
  if (!item) return Promise.resolve(null);
  const key = [hero.race, hero.build, hero.cls, slot, item.rarity, item.kind].join('|');
  if (!cache.has(key)) {
    cache.set(key, (async () => {
      const look = pieceLook(hero, slot);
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
  const canvas = el('canvas', { className: 'gear-art', attrs: { width: w, height: h, 'aria-hidden': 'true' } });
  pieceArt(hero, slot).then((art) => paint(canvas, art));
  return canvas;
}

const rarityOf = (item) => RARITIES[item.rarity];
function tint(node, item) {
  if (!item) return node;
  node.style.setProperty('--r', rarityOf(item).color);
  node.dataset.rarity = rarityOf(item).id;
  return node;
}

// A slot beside the hero on the stage: the piece in its rarity's frame and its power. Tapping it shows the piece in the
// Gear list.
export function dollTile(hero, slot, onTap) {
  const item = hero.gear[slot];
  const label = item ? `${SLOT_NAME[slot]}: ${itemName(item)}${upMark(item)}, ${rarityOf(item).name}, power ${item.power}` : `${SLOT_NAME[slot]}: nothing yet`;
  return tint(el('button', { type: 'button', className: 'doll-tile' + (item ? '' : ' empty'), onclick: () => onTap(slot), attrs: { 'aria-label': label } },
    artBox(hero, slot, 44, 36),
    item ? el('span', { className: 'doll-power', textContent: String(item.power) }) : el('span', { className: 'doll-slot', textContent: SLOT_NAME[slot] })), item);
}

// A slot in the Gear list: the piece, its name in its rarity's colour, what it is, and its power.
export function gearRow(hero, slot) {
  const item = hero.gear[slot];
  return tint(el('div', { className: 'gear-row' + (item ? '' : ' empty'), attrs: { 'data-slot': slot } },
    el('div', { className: 'gear-frame' }, artBox(hero, slot, 46, 46)),
    el('div', { className: 'gear-text' },
      el('span', { className: 'gear-name', textContent: item ? `${itemName(item)}${upMark(item)}` : 'Nothing yet' }),
      el('span', { className: 'gear-kind', textContent: item ? [SLOT_NAME[slot], rarityOf(item).name, kindName(item)].filter(Boolean).join(' · ') : SLOT_NAME[slot] }),
      item?.prop ? el('span', { className: 'gear-prop', textContent: propWords(item) }) : null),
    item ? el('span', { className: 'gear-power' }, el('b', { textContent: String(item.power) }), el('small', { textContent: 'power' })) : null), item);
}
