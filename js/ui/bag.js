// The Bag tab: pieces the hero is not wearing, to put on, salvage for enchanter's dust or sell for gold (Phase 5, step 2: dust
// replaces the Phase 1 stand-in of selling). One short row a piece (the UI pass, item 7): its picture, its name, what it is, and
// its base power against what is worn; tapped, the row opens on the rest and on Wear, Salvage and Sell (Epic and better ask twice).
// Eight buttons above show one slot at a time. Auto-salvage is set here: finds no better than what is worn, up to a rarity, are
// salvaged as they are found; a full bag salvages its weakest piece.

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
import { el, put, btn, pressBtn, confirmBtn, explain, num, lookOf, PET_REACH } from './dom.js';
import { MAP_TEXT } from '../../data/treasures.js';
import { treasureName } from './treasure.js';
import { lookFrom, slotOf, wornId, canShow, showCost, showBlocked } from '../looks.js';
import { SpriteView } from '../sprite.js';
import { lookArt, paint, SLOT_NAME, setWords } from './gear.js';
import { icon } from './icons.js';
import { firstName } from '../chronicle.js';

const SLOT_ORDER = Object.fromEntries(SLOTS.map((s, i) => [s.id, i]));

const EPIC = 3;
const HELP = 'Finds better than what is worn go straight on; the rest come here. Salvage pieces for enchanter\'s dust, or sell them for gold. When the bag is full, the weakest piece is salvaged to make room. '
  + 'The button for every piece no better than worn leaves out set pieces whose sigil is not drawn, and any piece with better base power than what is worn: the smith could make it the stronger one.';

export function mountBag(section, app) {
  const head = el('div', { className: 'card' });
  const auto = el('div', { className: 'card' });
  const list = el('div', { className: 'bag-list' });
  const robe = el('div', { className: 'card wardrobe' });
  section.append(el('div', { className: 'pad' }, head, list, auto, robe));
  const wardrobe = mountWardrobe(robe, app);
  let key = '', save = null;
  let only = null; // the slot shown alone, or null for all
  let open = null; // the piece tapped open

  // the pieces, one short row each; `only` picks a slot
  function drawList() {
    const hero = save.hero;
    if (only && !hero.bag.some((i) => i.slot === only)) only = null;
    const count = (slot) => hero.bag.filter((i) => i.slot === slot).length;
    const pick = (slot, name, ic, n) => {
      const b = el('button', { type: 'button', className: 'bag-slot', disabled: !n, onclick: () => { only = slot; drawList(); }, attrs: { 'aria-pressed': String(only === slot), 'aria-label': `${name}: ${n} piece${n === 1 ? '' : 's'}` } },
        ic ? icon(ic, 'icon') : el('span', { className: 'bag-slot-all', textContent: name }), el('b', { textContent: String(n) }));
      b.title = name;
      return b;
    };
    const items = hero.bag.filter((i) => !only || i.slot === only).sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot] || b.power - a.power);
    put(list,
      new Set(hero.bag.map((i) => i.slot)).size > 1 ? el('div', { className: 'bag-slots', attrs: { role: 'group', 'aria-label': 'Show one slot' } }, pick(null, 'All', null, hero.bag.length), SLOTS.map((s) => pick(s.id, s.name, `slot_${s.id}`, count(s.id)))) : null,
      items.length ? items.map(row) : el('p', { className: 'hint', textContent: 'The bag is empty. Pieces the hero does not wear end up here.' }));
  }
  function row(item) {
    const hero = save.hero, worn = hero.gear[item.slot], isOpen = open === item.id;
    const diff = item.base - (worn?.base ?? 0); // by base power, before the smith's upgrades, as the shop
    const art = el('canvas', { attrs: { width: 40, height: 40, 'aria-hidden': 'true' } });
    lookArt(hero, item.slot, { rarity: item.rarity, kind: item.kind, set: item.set ?? null }).then((pic) => paint(art, pic));
    const head = el('button', { type: 'button', className: 'bag-row', onclick: () => { open = isOpen ? null : item.id; drawList(); list.querySelector(`[data-piece="${item.id}"] .bag-row`)?.focus({ preventScroll: true }); }, attrs: { 'aria-expanded': String(isOpen) } },
      el('span', { className: 'bag-art' }, art),
      el('span', { className: 'bag-text' }, el('span', { className: 'n rarity', textContent: `${itemName(item)}${upMark(item)}` }),
        el('small', { textContent: [SLOT_NAME[item.slot], itemName(item).startsWith(RARITIES[item.rarity].name) ? null : RARITIES[item.rarity].name, item.set ? `${SET_BY_ID[item.set].word} set` : null, propWords(item) || null].filter(Boolean).join(' · ') })),
      el('span', { className: `bag-vs${diff > 0 ? ' up' : diff < 0 ? ' down' : ''}` }, el('b', { textContent: worn ? `${diff > 0 ? '+' : diff < 0 ? '−' : ''}${num(Math.abs(diff))}` : 'New' }), el('small', { textContent: worn ? 'base' : 'slot empty' })));
    const node = el('div', { className: `piece${isOpen ? ' open' : ''}`, attrs: { 'data-piece': item.id } }, head, isOpen ? details(hero, item, worn, diff) : null);
    node.style.setProperty('--r', RARITIES[item.rarity].color);
    return node;
  }
  function details(hero, item, worn, diff) {
    const dust = salvageValue(item), gold = sellValue(item);
    // what is gone is gone: Epic and better ask for a second tap
    const part = (label, again, go) => (item.rarity >= EPIC ? confirmBtn(label, again, go, 'btn small') : btn(label, go, 'btn small'));
    return el('div', { className: 'piece-more' },
      el('p', { className: 'd', textContent: `Power ${num(item.power)}${item.up ? `, base ${num(item.base)}` : ''}. ${worn ? `Worn: ${worn.sealed ? 'a find not opened yet' : `${itemName(worn)}${upMark(worn)}, power ${num(worn.power)}${worn.up ? `, base ${num(worn.base)}` : ''}`}.` : 'Nothing is worn there.'}` }),
      waitsInBag(hero, item) && worn && !worn.sealed ? el('p', { className: 'd up', textContent: `Crafted. Both at +${SMITH.max}: ${num(atTop(item))} power, against ${num(atTop(worn))} for what's worn` }) : null,
      item.set ? el('p', { className: 'd set', textContent: setWords(hero, item) }) : null,
      el('div', { className: 'acts' },
        waxed(btn('Wear', () => app.wear(item.id), `btn small${diff > 0 ? ' primary' : ''}`), hero, 'wear', item),
        part(`Salvage: ${num(dust)} dust`, `Salvage it? Tap again`, () => app.salvage([item.id])),
        part(`Sell: ${num(gold)} gold`, `Sell it? Tap again`, () => app.sell([item.id]))));
  }

  return {
    update(next) {
      save = next;
      const hero = save.hero;
      wardrobe.update(save);
      const k = `${hero.cls}|${hero.bag.map((i) => i.id).join(',')}|${Object.values(hero.gear).map((i) => `${i?.id}.${i?.power}.${i?.sealed ?? ''}`).join(',')}|${JSON.stringify(hero.sigils)}|${hero.dust}|${save.salvage}|${vowKey(hero)}`;
      if (k === key) return;
      key = k;
      const spare = outclassed(hero);
      const spareDust = spare.reduce((sum, i) => sum + salvageValue(i), 0);
      const spareGold = spare.reduce((sum, i) => sum + sellValue(i), 0);
      put(head,
        explain('bag', [el('h2', { textContent: `Bag: ${hero.bag.length} of ${BAG_SIZE}` })], HELP),
        spare.length ? el('div', { className: 'bag-all' },
          confirmBtn(`Salvage ${spare.length} no better than worn: ${num(spareDust)} dust`, 'Tap again to salvage them', () => app.salvage(spare.map((i) => i.id)), 'btn wide'),
          confirmBtn(`Sell them instead: ${num(spareGold)} gold`, 'Tap again to sell them', () => app.sell(spare.map((i) => i.id)), 'btn wide')) : null);
      drawList();
      // auto-salvage
      put(auto, explain('auto-salvage', [el('h2', { textContent: 'Auto-salvage' })], 'Finds that don\'t beat what\'s worn, up to the rarity picked here, are salvaged as they are found.'),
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
          lookArt(hero, slot, slotOf(l)).then((pic) => paint(art, pic));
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
      explain('wardrobe', [el('p', { className: 'sub', textContent: `Show a look over what ${firstName(hero)} wears.` })], `Every look ${hero.name} has worn is kept here. Showing one changes nothing but the look. A weapon can only show its own kind: a Knight's sword stays a sword.`),
      el('div', { className: 'robe-top' }, el('div', { className: 'robe-hero' }, canvas), pick),
      body);
    draw();
  }
}
