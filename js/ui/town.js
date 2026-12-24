// The town's shops in Millbrook's card (Phase 5, step 3): the shop (four pieces, fresh every six hours), the blacksmith
// (+1 to +5 on what is worn, and reforging once at +5) and the tavern (a drink for the outing). Every price is in gold; a
// Tiefling pays 10% less at all three. None of them opens while the hero is in a run.

import { piecesToDraw } from '../sets.js';
import { RARITIES } from '../../data/items.js';
import { DRINKS } from '../../data/town.js';
import { SLOT_IDS, itemName, upMark, propWords } from '../loot.js';
import { shopPrice, restockIn, upgradePrice, upgradeGain, upgradeBlocked, reforgePrice, reforgeGain, reforgeBlocked, drinkPrice, discountOf,
  shopFresh } from '../town.js';
import { SMITH } from '../../data/town.js';
import { el, btn, num, duration } from './dom.js';
import { SLOT_NAME, kindName } from './gear.js';
import { waxed } from './seal.js';
import { vowKey } from '../vows.js';
import { waitsInBag } from '../loot.js';
import { canCraft } from '../craft.js';
import { CRAFT_TEXT } from '../../data/town.js';
import { craftPane, craftKey } from './craft.js';

const away = (save, what) => el('p', { className: 'sub', textContent: `${save.hero.name} is in a run; ${what} once they are back.` });
const priced = (hero, text, n) => `${text}: ${num(n)} gold${hero.gold >= n ? '' : ` (${num(n - hero.gold)} short)`}`;
const tinted = (node, item) => { node.style.setProperty('--r', RARITIES[item.rarity].color); return node; };

// "A Tiefling pays 10% less here."
export const discountLine = (hero) => (discountOf(hero) < 1 ? el('p', { className: 'hint town-discount', textContent: 'A Tiefling pays 10% less here.' }) : null);

// The shop: its four pieces (fewer once bought), each against what is worn in its slot.
export function shopCard(save, app) {
  const hero = save.hero;
  if (save.activity.kind === 'run') return away(save, 'the shop opens');
  if (shopFresh(save)) app.stockShop();
  const items = save.shop?.items ?? [];
  const hours = Math.max(1, Math.ceil(restockIn(save) / 3600e3));
  return el('div', { className: 'town-part' },
    el('p', { className: 'sub' }, `Pieces in ${hero.name}'s own kind, never better than a find in their best zone. Each is held up against what is worn by base power, before the smith's upgrades. `, el('b', { textContent: `Fresh stock in ${hours} hour${hours === 1 ? '' : 's'}.` })),
    discountLine(hero),
    items.length ? items.map((item) => {
      const worn = hero.gear[item.slot];
      // held up by base power, the power each piece was found with, before the smith's upgrades (Rob, after the Sigils), so
      // the player sees what each can become: the smith adds a tenth of a piece's base for each upgrade
      const gain = item.base - (worn?.base ?? 0);
      const price = shopPrice(hero, item);
      const name = worn && `${itemName(worn)}${upMark(worn)} (base ${num(worn.base)})`;
      const share = worn?.base > 0 ? Math.max(1, Math.round(Math.abs(gain) / worn.base * 100)) : 0;
      const pct = share && share <= 100 ? ` (${gain > 0 ? '+' : '−'}${share}%)` : share ? ': more than double' : '';
      const vs = !worn ? 'Nothing worn there' : gain > 0 ? `+${num(gain)} base power over ${name}${pct}`
        : gain < 0 ? `−${num(-gain)} base power against ${name}${pct}` : `The same base power as ${name}`;
      const now = worn?.up ? `With the smith's${upMark(worn)}, the worn piece has ${num(worn.power)} power now.` : null;
      return tinted(el('div', { className: 'town-row' },
        el('div', { className: 'town-head' }, el('span', { className: 'n rarity', textContent: itemName(item) }), el('span', { className: 'town-power', textContent: `${num(item.power)} power` })),
        el('span', { className: 'hint', textContent: [SLOT_NAME[item.slot], RARITIES[item.rarity].name, kindName(item), propWords(item)].filter(Boolean).join(' · ') }),
        el('span', { className: `town-vs${gain > 0 || !worn ? ' up' : gain < 0 ? ' down' : ''}`, textContent: vs }),
        now ? el('span', { className: 'hint', textContent: now }) : null,
        el('div', { className: 'town-ways' }, waxed(btn(priced(hero, 'Buy', price), () => app.buy(item.id), 'btn small town-btn', { disabled: hero.gold < price }), hero, 'buy'))), item);
    }) : el('p', { className: 'hint', textContent: 'Sold out until the fresh stock comes in.' }));
}

// The blacksmith, in two halves: Upgrade (each worn piece, its next upgrade and, at +5, reforging) and Craft (js/ui/craft.js), with a dot
// while a piece can be made today. `redraw` draws the card again; the half picked is kept while the game runs.
let smithWay = 'upgrade';
export function smithCard(save, app, redraw) {
  const hero = save.hero;
  if (save.activity.kind === 'run') return away(save, 'the smith works');
  const ways = el('div', { className: 'approach smith-ways' }, [['upgrade', 'Upgrade'], ['craft', 'Craft']].map(([id, name]) => {
    const dot = id === 'craft' && canCraft(save);
    return el('button', { type: 'button', className: `appr${id === smithWay ? ' on' : ''}${dot ? ' dot' : ''}`, onclick: () => { smithWay = id; redraw(); },
      attrs: { 'aria-pressed': String(id === smithWay), ...(dot ? { 'aria-label': `${name}: a piece can be made today` } : {}) } }, el('span', { textContent: name }));
  }));
  if (smithWay === 'craft') return el('div', { className: 'town-part' }, ways, discountLine(hero), craftPane(save, app, redraw));
  const rows = SLOT_IDS.map((slot) => hero.gear[slot] && smithRow(hero, slot, app)).filter(Boolean);
  return el('div', { className: 'town-part' }, ways,
    el('p', { className: 'sub', textContent: `The smith works on what ${hero.name} wears: each upgrade adds a tenth of the power it was found with, up to +${SMITH.max}.` }),
    discountLine(hero), rows);
}
function smithRow(hero, slot, app) {
  const item = hero.gear[slot];
  const ways = [];
  if (item.up < SMITH.max) {
    const price = upgradePrice(hero, item);
    ways.push(waxed(btn(priced(hero, `Upgrade: +${item.up} to +${item.up + 1}, ${num(upgradeGain(item))} more power`, price), () => app.upgrade(slot), 'btn small town-btn',
      { disabled: !!upgradeBlocked(hero, item) }), hero, 'upgrade'));
  }
  const waiting = hero.bag.filter((i) => i.slot === slot && waitsInBag(hero, i)).sort((a, b) => b.base - a.base)[0]; // a crafted piece in the bag
  const why = reforgeBlocked(hero, item);
  const canReforge = !item.reforged && item.rarity < RARITIES.length - 2;
  if (canReforge && item.up >= SMITH.max) {
    const price = reforgePrice(hero, item);
    ways.push(waxed(btn(priced(hero, `Reforge: ${RARITIES[item.rarity].name} to ${RARITIES[item.rarity + 1].name}, ${num(reforgeGain(item))} more power`, price), () => app.reforge(slot), 'btn small town-btn reforge',
      { disabled: !!why }), hero, 'reforge', { slot, rarity: item.rarity + 1 }));
  }
  const note = item.up >= SMITH.max
    ? (item.reforged ? 'At +5 and reforged: as far as the smith goes.' : canReforge ? 'Reforge: once a piece, at +5, a rarity up. Its look changes with it.' : 'At +5: as far as the smith goes.')
    : canReforge ? `Reforge: once a piece, at +${SMITH.max}: ${RARITIES[item.rarity].name} to ${RARITIES[item.rarity + 1].name}. Its look changes with it.` : null;
  return tinted(el('div', { className: 'town-row' },
    el('div', { className: 'town-head' },
      el('span', { className: 'n rarity', textContent: `${itemName(item)}${upMark(item)}` }),
      el('span', { className: 'town-power', textContent: `${num(item.power)} power` })),
    el('span', { className: 'hint', textContent: [SLOT_NAME[slot], RARITIES[item.rarity].name, item.reforged ? 'reforged' : null].filter(Boolean).join(' · ') }),
    note ? el('span', { className: 'hint', textContent: note }) : null,
    waiting ? el('span', { className: 'town-vs up', textContent: CRAFT_TEXT.waits.replace('{item}', `${itemName(waiting)}, base ${num(waiting.base)}`) }) : null,
    ways.length ? el('div', { className: 'town-ways' }, ways) : null), item);
}

// The tavern: the four drinks, each for one outing; one still working shows how long it has left.
export function tavernCard(save, app) {
  const hero = save.hero;
  if (save.activity.kind === 'run') return away(save, 'the tavern pours');
  return el('div', { className: 'town-part' },
    el('p', { className: 'sub', textContent: 'Each drink lasts one outing (eight hours of the hero\'s time; not at camp), one of each at a time. None touches power or a run\'s odds.' }),
    discountLine(hero),
    DRINKS.map((d) => {
      const left = hero.drinks[d.id], price = drinkPrice(hero, d.id);
      return el('div', { className: 'town-row drink' },
        el('div', { className: 'town-head' }, el('span', { className: 'n', textContent: d.name }), el('span', { className: 'town-does', textContent: d.does })),
        el('span', { className: 'hint drink-line', textContent: d.line }),
        el('div', { className: 'town-ways' }, left > 0
          ? el('span', { className: 'town-left', textContent: `Working: ${duration(left)} left` })
          : waxed(btn(priced(hero, 'Drink', price), () => app.drink(d.id), 'btn small town-btn', { disabled: hero.gold < price }), hero, 'drink')));
    }));
}

// What the town's card shows changes with: the dust and gold that can be afforded, what is worn and how far upgraded, the
// shop's stock and the drinks working (by the hour).
export function townKey(save) {
  const h = save.hero;
  const gear = SLOT_IDS.map((s) => { const i = h.gear[s]; return i ? `${i.id}.${i.rarity}.${i.up}.${i.prop}.${h.gold >= upgradePrice(h, i)}.${!reforgeBlocked(h, i)}` : '-'; }).join(',');
  const shop = save.shop ? `${save.shop.window}:${save.shop.items.map((i) => `${i.id}.${h.gold >= shopPrice(h, i)}`).join(',')}` : '';
  const drinks = DRINKS.map((d) => (h.drinks[d.id] > 0 ? Math.ceil(h.drinks[d.id] / 60) : h.gold >= drinkPrice(h, d.id) ? 'y' : 'n')).join(',');
  const sigils = `${piecesToDraw(h).map((i) => i.id).join(',')}:${JSON.stringify(h.sigils)}`; // the enchanter's sigils (the Sigils)
  return `${h.dust}|${gear}|${shop}|${drinks}|${shopFresh(save)}|${sigils}|${vowKey(h)}|${craftKey(save)}`;
}
