// The Bag tab: pieces the hero is not wearing, to put on, salvage for enchanter's dust or sell for gold (Phase 5, step 2:
// dust replaces the Phase 1 stand-in of selling). Auto-salvage is set here: finds no better than what is worn, up to a
// rarity, are salvaged as they are found; a full bag salvages its weakest piece.

import { SLOTS, RARITIES } from '../../data/items.js';
import { AUTO_SALVAGE } from '../../data/loot.js';
import { BAG_SIZE } from '../rules.js';
import { itemName, sellValue, salvageValue, outclassed, propWords, upMark } from '../loot.js';
import { el, put, btn, pressBtn, confirmBtn, num } from './dom.js';

const SLOT_ORDER = Object.fromEntries(SLOTS.map((s, i) => [s.id, i]));
const SLOT_NAME = Object.fromEntries(SLOTS.map((s) => [s.id, s.name]));

export function mountBag(section, app) {
  const head = el('div', { className: 'card' });
  const auto = el('div', { className: 'card' });
  const list = el('div', { className: 'slots' });
  section.append(el('div', { className: 'pad' }, head, list, auto));
  let key = '';
  return {
    update(save) {
      const hero = save.hero;
      const k = `${hero.bag.map((i) => i.id).join(',')}|${Object.values(hero.gear).map((i) => i?.id).join(',')}|${hero.dust}|${save.salvage}`;
      if (k === key) return;
      key = k;
      const spare = outclassed(hero);
      const spareDust = spare.reduce((sum, i) => sum + salvageValue(i), 0);
      const spareGold = spare.reduce((sum, i) => sum + sellValue(i), 0);
      put(head,
        el('div', { className: 'bag-head' }, el('h2', { textContent: `Bag: ${hero.bag.length} of ${BAG_SIZE}` }),
          el('span', { className: 'dust-chip' }, el('b', { textContent: num(hero.dust) }), ' dust')),
        el('p', { className: 'sub', textContent: 'Finds better than what is worn go straight on; the rest come here. Salvage pieces for enchanter\'s dust, or sell them for gold. When the bag is full, the weakest piece is salvaged to make room.' }),
        spare.length ? el('div', { className: 'bag-all' },
          confirmBtn(`Salvage ${spare.length} that ${spare.length === 1 ? 'is' : 'are'} no better than worn (${num(spareDust)} dust)`, 'Tap again to salvage them', () => app.salvage(spare.map((i) => i.id)), 'btn wide'),
          confirmBtn(`Sell them instead (${num(spareGold)} gold)`, 'Tap again to sell them', () => app.sell(spare.map((i) => i.id)), 'btn small wide')) : null);
      const sorted = [...hero.bag].sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot] || b.power - a.power);
      put(list, sorted.length ? sorted.map((item) => {
        const worn = hero.gear[item.slot];
        const diff = worn ? item.power - worn.power : item.power;
        const row = el('div', { className: 'piece' },
          el('span', { className: 'n rarity', textContent: `${itemName(item)}${upMark(item)}` }),
          el('span', { className: 'd' }, `${SLOT_NAME[item.slot]}, ${RARITIES[item.rarity].name}, power ${item.power} `,
            el('span', { className: diff > 0 ? 'up' : diff < 0 ? 'down' : '', textContent: worn ? `(${diff > 0 ? '+' : ''}${diff} on worn)` : '(slot empty)' })),
          item.prop ? el('span', { className: 'd prop', textContent: propWords(item) }) : null,
          el('span', { className: 'acts' },
            btn('Wear', () => app.wear(item.id), 'btn small'),
            btn(`Salvage: ${salvageValue(item)} dust`, () => app.salvage([item.id]), 'btn small'),
            btn(`Sell: ${sellValue(item)} gold`, () => app.sell([item.id]), 'btn small')));
        row.style.setProperty('--r', RARITIES[item.rarity].color);
        return row;
      }) : el('p', { className: 'hint', textContent: 'The bag is empty. Pieces the hero does not wear end up here.' }));
      // auto-salvage
      put(auto, el('h2', { textContent: 'Auto-salvage' }),
        el('p', { className: 'sub', textContent: 'Salvage finds that don\'t beat what\'s worn as they are found:' }),
        el('div', { className: 'salvage-pick' }, AUTO_SALVAGE.map((o) =>
          pressBtn(o.name, o.id === save.salvage, () => app.autoSalvage(o.id), 'btn small'))));
    },
  };
}
