// The enchanter in Millbrook (Phase 5, step 2): for enchanter's dust, a property bound into the worn weapon or relic.
// Inscribe binds a first one at random into a piece with none; Reroll trades it for one at random; Choose binds the one
// picked, dearer. Shown in the town's card on the map. Not in a run.

import { PROP_IDS, PROP_NAMES, propSize, propText } from '../../data/loot.js';
import { RARITIES } from '../../data/items.js';
import { itemName, enchantCost, propWords } from '../loot.js';
import { el, btn, num } from './dom.js';

const SLOTS = [['weapon', 'Weapon'], ['relic', 'Relic']];

export function enchanterCard(save, app) {
  const hero = save.hero;
  if (save.activity.kind === 'run') return el('p', { className: 'sub', textContent: `${hero.name} is in a run; the enchanter works once they are back.` });
  const choosing = { slot: null };
  const box = el('div', { className: 'enchanter' });
  const draw = () => {
    box.replaceChildren(
      el('p', { className: 'sub' }, `Dust binds a property into ${hero.name}'s weapon or relic: more XP, gold or finds, fewer injuries or shorter rests, everywhere. ${hero.name} has `,
        el('b', { className: 'dust', textContent: `${num(hero.dust)} dust` }), '; salvage pieces in the Bag for more.'),
      ...SLOTS.map(([slot, label]) => pieceRow(slot, label)));
  };
  const cost = (item, way) => enchantCost(item, way);
  const afford = (n) => hero.dust >= n;
  const priced = (text, n) => `${text}: ${num(n)} dust${afford(n) ? '' : ` (${num(n - hero.dust)} short)`}`;
  function pieceRow(slot, label) {
    const item = hero.gear[slot];
    if (!item) return el('div', { className: 'ench-piece empty' }, el('b', { textContent: label }), el('span', { className: 'sub', textContent: ` · nothing worn yet` }));
    const head = el('div', { className: 'ench-head' },
      el('span', { className: 'n rarity', textContent: itemName(item) }),
      el('span', { className: item.prop ? 'ench-prop' : 'ench-prop none', textContent: item.prop ? propWords(item) : 'no property' }));
    head.style.setProperty('--r', RARITIES[item.rarity].color);
    const ways = item.prop
      ? [btn(priced('Reroll', cost(item, 'reroll')), () => app.enchant(slot, 'reroll'), 'btn small ench-btn', { disabled: !afford(cost(item, 'reroll')) })]
      : [btn(priced('Inscribe', cost(item, 'inscribe')), () => app.enchant(slot, 'inscribe'), 'btn small ench-btn', { disabled: !afford(cost(item, 'inscribe')) })];
    const pick = cost(item, 'choose');
    ways.push(btn(choosing.slot === slot ? 'Choose: pick one below' : priced('Choose', pick), () => { choosing.slot = choosing.slot === slot ? null : slot; draw(); },
      `btn small ench-btn${choosing.slot === slot ? ' on' : ''}`, { disabled: !afford(pick) }));
    const options = choosing.slot === slot ? el('div', { className: 'ench-pick' }, PROP_IDS.filter((k) => k !== item.prop).map((k) =>
      btn(propText(k, propSize(k, slot, item.rarity)), () => app.enchant(slot, 'choose', k), 'btn small', { attrs: { 'aria-label': `${PROP_NAMES[k]}, ${num(pick)} dust` } }))) : null;
    const how = item.prop ? 'Reroll trades it for another at random (it may come up the same); Choose binds the one you pick.'
      : `Inscribe binds a first property, one of the five at random; Choose binds the one you pick.`;
    return el('div', { className: 'ench-piece' }, el('b', { className: 'ench-slot', textContent: label }), head, el('p', { className: 'hint', textContent: how }),
      el('div', { className: 'ench-ways' }, ways), options);
  }
  draw();
  return box;
}
