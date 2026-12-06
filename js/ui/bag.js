// The Bag tab: pieces the hero is not wearing, to put on or sell. A stand-in until Phase 5 brings auto-salvage,
// dust and the wardrobe: for now a full bag sells its weakest piece by itself.

import { SLOTS, RARITIES } from '../../data/items.js';
import { BAG_SIZE } from '../rules.js';
import { itemName, sellValue, outclassed } from '../loot.js';
import { el, put, btn, confirmBtn, num } from './dom.js';

const SLOT_ORDER = Object.fromEntries(SLOTS.map((s, i) => [s.id, i]));
const SLOT_NAME = Object.fromEntries(SLOTS.map((s) => [s.id, s.name]));

export function mountBag(section, app) {
  const head = el('div', { className: 'card' });
  const list = el('div', { className: 'slots' });
  section.append(el('div', { className: 'pad' }, head, list));
  let key = '';
  return {
    update(save) {
      const hero = save.hero;
      const k = `${hero.bag.map((i) => i.id).join(',')}|${Object.values(hero.gear).map((i) => i?.id).join(',')}`;
      if (k === key) return;
      key = k;
      const spare = outclassed(hero);
      const spareGold = spare.reduce((sum, i) => sum + sellValue(i), 0);
      put(head,
        el('h2', { textContent: `Bag: ${hero.bag.length} of ${BAG_SIZE}` }),
        el('p', { className: 'sub', textContent: 'Finds better than what is worn go straight on; the rest come here. When the bag is full, the weakest piece is sold to make room.' }),
        spare.length ? confirmBtn(`Sell ${spare.length} that ${spare.length === 1 ? 'is' : 'are'} no better than worn (${num(spareGold)} gold)`, 'Tap again to sell them', () => app.sell(spare.map((i) => i.id)), 'btn wide') : null);
      const sorted = [...hero.bag].sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot] || b.power - a.power);
      put(list, sorted.length ? sorted.map((item) => {
        const worn = hero.gear[item.slot];
        const diff = worn ? item.power - worn.power : item.power;
        const row = el('div', { className: 'piece' },
          el('span', { className: 'n rarity', textContent: itemName(item) }),
          el('span', { className: 'acts' },
            btn('Wear', () => app.wear(item.id), 'btn small'),
            btn(`Sell ${sellValue(item)}g`, () => app.sell([item.id]), 'btn small')),
          el('span', { className: 'd' }, `${SLOT_NAME[item.slot]}, ${RARITIES[item.rarity].name}, power ${item.power} `,
            el('span', { className: diff > 0 ? 'up' : diff < 0 ? 'down' : '', textContent: worn ? `(${diff > 0 ? '+' : ''}${diff} on worn)` : '(slot empty)' })));
        row.style.setProperty('--r', RARITIES[item.rarity].color);
        return row;
      }) : el('p', { className: 'hint', textContent: 'The bag is empty. Pieces the hero does not wear end up here.' }));
    },
  };
}
