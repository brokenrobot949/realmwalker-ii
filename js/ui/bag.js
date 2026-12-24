// The Bag tab: pieces the hero is not wearing, to put on, salvage for enchanter's dust or sell for gold (Phase 5, step 2:
// dust replaces the Phase 1 stand-in of selling). Auto-salvage is set here: finds no better than what is worn, up to a
// rarity, are salvaged as they are found; a full bag salvages its weakest piece.

import { waxed } from './seal.js';
import { vowKey } from '../vows.js';
import { SLOTS, RARITIES } from '../../data/items.js';
import { CLASSES } from '../../data/classes.js';
import { SET_BY_ID } from '../../data/sets.js';
import { AUTO_SALVAGE } from '../../data/loot.js';
import { BAG_SIZE } from '../rules.js';
import { itemName, sellValue, salvageValue, outclassed, propWords, upMark, waitsInBag } from '../loot.js';
import { atTop } from '../craft.js';
import { SMITH } from '../../data/town.js';
import { el, put, btn, pressBtn, confirmBtn, num, lookOf, PET_REACH } from './dom.js';
import { MAP_TEXT } from '../../data/treasures.js';
import { treasureName } from './treasure.js';
import { lookFrom, slotOf, wornId, canShow, showCost, showBlocked } from '../looks.js';
import { SpriteView } from '../sprite.js';
import { lookArt, SLOT_NAME, setWords } from './gear.js';
import { icon } from './icons.js';

const SLOT_ORDER = Object.fromEntries(SLOTS.map((s, i) => [s.id, i]));

export function mountBag(section, app) {
  const head = el('div', { className: 'card' });
  const auto = el('div', { className: 'card' });
  const list = el('div', { className: 'slots' });
  const robe = el('div', { className: 'card wardrobe' });
  section.append(el('div', { className: 'pad' }, head, list, auto, robe));
  const wardrobe = mountWardrobe(robe, app);
  let key = '';
  return {
    update(save) {
      const hero = save.hero;
      wardrobe.update(save);
      const k = `${hero.bag.map((i) => i.id).join(',')}|${Object.values(hero.gear).map((i) => i?.id).join(',')}|${hero.dust}|${save.salvage}|${vowKey(hero)}`;
      if (k === key) return;
      key = k;
      const spare = outclassed(hero);
      const spareDust = spare.reduce((sum, i) => sum + salvageValue(i), 0);
      const spareGold = spare.reduce((sum, i) => sum + sellValue(i), 0);
      put(head,
        el('div', { className: 'bag-head' }, el('h2', { textContent: `Bag: ${hero.bag.length} of ${BAG_SIZE}` }),
          el('span', { className: 'dust-chip' }, el('b', { textContent: num(hero.dust) }), ' dust')),
        el('p', { className: 'sub', textContent: 'Finds better than what is worn go straight on; the rest come here. Salvage pieces for enchanter\'s dust, or sell them for gold. When the bag is full, the weakest piece is salvaged to make room. Set pieces are never salvaged on their own, nor by the buttons for everything no better than worn.' }),
        spare.length ? el('div', { className: 'bag-all' },
          confirmBtn(`Salvage ${spare.length} that ${spare.length === 1 ? 'is' : 'are'} no better than worn (${num(spareDust)} dust)`, 'Tap again to salvage them', () => app.salvage(spare.map((i) => i.id)), 'btn wide'),
          confirmBtn(`Sell them instead (${num(spareGold)} gold)`, 'Tap again to sell them', () => app.sell(spare.map((i) => i.id)), 'btn small wide')) : null);
      const sorted = [...hero.bag].sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot] || b.power - a.power);
      put(list, sorted.length ? sorted.map((item) => {
        const worn = hero.gear[item.slot];
        const diff = worn ? item.base - worn.base : item.base; // by base power, before the smith's upgrades, as the shop
        const row = el('div', { className: 'piece' },
          el('span', { className: 'n rarity', textContent: `${itemName(item)}${upMark(item)}` }),
          el('span', { className: 'd' }, `${SLOT_NAME[item.slot]}, ${RARITIES[item.rarity].name}, power ${item.power}${item.up ? `, base ${item.base}` : ''} `,
            el('span', { className: diff > 0 ? 'up' : diff < 0 ? 'down' : '', textContent: worn ? `(${diff > 0 ? '+' : ''}${diff} base on worn)` : '(slot empty)' })),
          waitsInBag(hero, item) && worn && !worn.sealed ? el('span', { className: 'd up', textContent: `Crafted. Both at +${SMITH.max}: ${num(atTop(item))} power, against ${num(atTop(worn))} for what's worn` }) : null,
          item.prop ? el('span', { className: 'd prop', textContent: propWords(item) }) : null,
          item.set ? el('span', { className: 'd set', textContent: setWords(hero, item) }) : null,
          el('span', { className: 'acts' },
            waxed(btn('Wear', () => app.wear(item.id), 'btn small'), hero, 'wear', item),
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

// ----- the wardrobe (Phase 5, step 4) -----
// Every look the hero has shown, slot by slot, each drawn in its rarity's frame. Tapping one picks it: the hero beside the
// list shows it, and "Show" puts it over what is worn for its dust; "Show what's worn (free)" goes back. A weapon offers only
// the class's own family.
const ORDER = SLOTS.map((s) => s.id);
function mountWardrobe(card, app) {
  const canvas = el('canvas', { attrs: { 'aria-label': 'The hero as the wardrobe would show them' } });
  const view = new SpriteView(canvas, { stageW: 58, stageH: 62, ground: 3, shadow: true, scale: 2 });
  const body = el('div', { className: 'robe-slots' });
  const pick = el('div', { className: 'robe-pick' });
  let picked = null; // { slot, id }
  let key = '';
  let save = null;
  let open = false; // folded shut at first
  const preview = () => {
    const hero = save.hero;
    const show = { ...hero.show };
    if (picked) show[picked.slot] = picked.id === wornId(hero, picked.slot) ? null : picked.id;
    const look = lookOf(hero, hero.gear, show);
    const wide = look.fx?.pet ? 2 * PET_REACH + 4 : 58; // room for the wolf at heel
    if (view.stageW !== wide) view.resize(wide);
    view.set({ look, anim: 'walk', facing: 'down', still: true });
  };
  function draw() {
    const hero = save.hero;
    const bySlot = Object.fromEntries(ORDER.map((slot) => [slot, []]));
    for (const id of hero.wardrobe) { const l = lookFrom(id); if (l && canShow(hero, id)) bySlot[l.slot].push(id); }
    const rank = (id) => { const l = lookFrom(id); return l.treasure ? 98 : l.sig ? 99 : l.rarity * 10 + ['', 'cloth', 'leather', 'mail', 'plate', 'sword', 'bow', 'staff', 'dagger', 'axe'].indexOf(l.kind ?? '') + (l.set ? 0.5 : 0); };
    // only the slots with a look to choose (one look alone is what's worn)
    const choices = ORDER.filter((slot) => bySlot[slot].length > 1 || hero.show[slot]);
    if (!choices.length) put(body, el('p', { className: 'hint', textContent: 'Only what is worn so far. Each new look opened or put on is kept here.' }));
    else put(body, choices.map((slot) => {
      const shownId = hero.show[slot] ?? wornId(hero, slot);
      const worn = wornId(hero, slot);
      return el('div', { className: 'robe-row' },
        el('span', { className: 'robe-slot', textContent: SLOT_NAME[slot] }),
        el('div', { className: 'robe-tiles' }, bySlot[slot].sort((a, b) => rank(a) - rank(b)).map((id) => {
          const l = lookFrom(id);
          const art = el('canvas', { attrs: { width: 36, height: 36, 'aria-hidden': 'true' } });
          lookArt(hero, slot, slotOf(l)).then((pic) => {
            if (!pic) return;
            const ctx = art.getContext('2d'), k = Math.max(1, Math.floor(Math.min(36 / pic.width, 36 / pic.height)));
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(pic, Math.round((36 - pic.width * k) / 2), Math.round((36 - pic.height * k) / 2), pic.width * k, pic.height * k);
          });
          const name = treasureName(id) ?? (l.sig ? `the ${CLASSES[l.sig].name}'s own` : `${RARITIES[l.rarity].name}${l.set ? ` ${SET_BY_ID[l.set].word}` : ''}${l.kind ? ` ${l.kind}` : ''}`);
          const tile = el('button', { type: 'button', className: 'robe-tile' + (id === shownId ? ' shown' : '') + (id === worn ? ' worn' : ''),
            onclick: () => { picked = { slot, id }; draw(); },
            attrs: { 'aria-pressed': String(picked?.id === id), 'aria-label': `${SLOT_NAME[slot]}: ${name}${id === worn ? ', what is worn' : ''}${id === shownId ? ', shown now' : ''}` } }, art);
          tile.style.setProperty('--r', l.sig || l.treasure ? 'var(--gold-bright)' : RARITIES[l.rarity].color);
          return tile;
        })));
    }));
    // what the picked look costs, or the way back to what is worn
    if (!picked) put(pick, el('p', { className: 'hint', textContent: 'Tap a look to see it on the hero.' }));
    else {
      const free = picked.id === wornId(hero, picked.slot);
      const why = showBlocked(hero, picked.slot, free ? null : picked.id);
      const shownNow = (hero.show[picked.slot] ?? wornId(hero, picked.slot)) === picked.id;
      put(pick, free
        ? (hero.show[picked.slot] ? btn("Show what's worn (free)", () => { const at = picked.slot; picked = null; app.show(at, null); }, 'btn primary wide') : el('p', { className: 'hint', textContent: "That is what's worn, and it shows." }))
        : shownNow ? el('p', { className: 'hint', textContent: 'Shown now.' })
          : el('div', { className: 'robe-cost' }, el('p', { textContent: (showCost(picked.id, hero) ? `${num(showCost(picked.id, hero))} dust to show it.` : treasureName(picked.id) ? `${treasureName(picked.id)}. ${MAP_TEXT.free}` : 'Left by a hero before: free to show.') }),
            btn('Show', () => { const { slot, id } = picked; picked = null; app.show(slot, id); }, 'btn primary', why ? { disabled: true } : {}),
            why && why !== 'Already shown.' ? el('p', { className: 'hint', textContent: why }) : null),
        hero.show[picked.slot] && !free ? btn("Show what's worn (free)", () => { const at = picked.slot; picked = null; app.show(at, null); }, 'btn small wide') : null);
    }
    preview();
  }
  return {
    update(s) {
      save = s;
      const hero = s.hero;
      const k = `${hero.wardrobe.length}|${JSON.stringify(hero.show)}|${hero.dust}|${hero.cls}|${hero.race}|${Object.values(hero.gear).map((i) => (i ? `${i.rarity}${i.kind}${i.sealed ?? ''}${i.set ?? ''}` : '-')).join()}`;
      if (k === key) return;
      if (key && picked && !hero.wardrobe.includes(picked.id)) picked = null;
      key = k;
      fill();
    },
  };
  // Folded shut until tapped open (Rob's ask after Phase 6); it stays as left while the game runs.
  function fill() {
    const hero = save.hero;
    const head = el('button', { type: 'button', className: 'robe-head', onclick: () => { open = !open; fill(); }, attrs: { 'aria-expanded': String(open) } },
      el('h2', {}, icon('hanger', 'icon'), ' Wardrobe'),
      el('span', { className: 'robe-count', textContent: `${hero.wardrobe.length} look${hero.wardrobe.length === 1 ? '' : 's'}` }),
      el('span', { className: 'robe-fold', attrs: { 'aria-hidden': 'true' }, textContent: open ? '▴' : '▾' }));
    if (!open) return put(card, head);
    put(card, head,
      el('p', { className: 'sub', textContent: `Every look ${hero.name} has worn. Show one over what's worn; it changes nothing but the look.` }),
      el('div', { className: 'robe-top' }, el('div', { className: 'robe-hero' }, canvas), pick),
      body,
      el('p', { className: 'hint', textContent: "A weapon can only show its own kind: a Knight's sword stays a sword." }));
    draw();
  }
}
