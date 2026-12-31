// Crafting on the smith's tab (js/craft.js): the seven slots as tiles, each with the base power of the best found for it; under them the
// slot picked, the piece to beat and the three levels of work, each with its price, its chance to beat it and what it then comes to. Everything is held up
// by base power, with both pieces at +5 beside it, since a new piece starts at +0 (Rob: the player should see it is the better one in the
// long run). Then the piece off the anvil (`showCraft`), in the reveal's card.

import { RARITIES } from '../../data/items.js';
import { CRAFT, CRAFT_TEXT as TEXT, SMITH } from '../../data/town.js';
import { VOW_BY_ID } from '../../data/vows.js';
import { SLOT_IDS, itemName, upMark, propWords, waitsInBag, salvageValue } from '../loot.js';
import { firstName } from '../chronicle.js';
import { upPower } from '../town.js';
import { breaks } from '../vows.js';
import { craftWaits, craftOdds, craftChance, craftMean, craftGold, craftDust, craftBlocked, slotShut, canCraft, toBeat, atTop, toPass } from '../craft.js';
import { SpriteView } from '../sprite.js';
import { el, btn, num, lookOf, PET_REACH, explain, confirmBtn } from './dom.js';
import { icon } from './icons.js';
import { SLOT_NAME, artBox, lookArt } from './gear.js';
import { waxed } from './seal.js';

const EPIC = 3;
const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => vals[k] ?? m);
const hint = (text, cls = 'hint') => el('p', { className: cls, textContent: text });
const tinted = (node, rarity) => { node.style.setProperty('--r', RARITIES[rarity].color); return node; };
const range = (lo, hi) => (lo === hi ? num(lo) : `${num(lo)} to ${num(hi)}`);
// "+43%", or how many times as much once a percentage says little
const more = (to, from) => (to / from >= 2 ? `${(to / from).toFixed(1)} times` : `+${Math.round((to / from - 1) * 100)}%`);

let picked = null; // the slot picked, kept while the game runs

export function craftPane(save, app, redraw) {
  const hero = save.hero, first = firstName(hero), wait = craftWaits(save);
  if (wait === 'level') return [hint(fill(TEXT.level, { n: CRAFT.level }), 'sub')];
  // the slot with the least base power is marked: the one a craft helps most
  const open = SLOT_IDS.filter((slot) => !slotShut(hero, slot));
  const weakest = [...open].sort((a, b) => toBeat(hero, a).base - toBeat(hero, b).base)[0];
  const tiles = el('div', { className: 'craft-tiles' }, SLOT_IDS.map((slot) => {
    const shut = slotShut(hero, slot), best = toBeat(hero, slot), says = shut === 'sealed' ? '?' : shut === 'top' ? 'at the top' : slot === weakest ? 'weakest' : '';
    return tinted(el('button', { type: 'button', className: `craft-tile${shut ? ' shut' : ''}${slot === weakest ? ' weakest' : ''}`, onclick: () => { picked = slot; redraw(); },
      attrs: { 'aria-pressed': String(slot === picked), 'aria-label': `${SLOT_NAME[slot]}: ${shut === 'sealed' ? 'a find not opened yet' : `best found ${num(best.base)} base power`}${says && says !== '?' ? `, ${says}` : ''}` } },
      artBox(hero, slot, 40, 36), el('b', { textContent: shut === 'sealed' ? '?' : num(best.base) }), el('span', { textContent: SLOT_NAME[slot] }), says && says !== '?' ? el('em', { textContent: says }) : null), best.rarity);
  }));
  return [explain('craft', TEXT.lead, fill(TEXT.intro, { first })), wait === 'today' ? hint(TEXT.today, 'craft-today') : null, tiles, picked ? slotPart(save, app, picked) : hint('Tap a slot.')];
}

function slotPart(save, app, slot) {
  const hero = save.hero, best = toBeat(hero, slot), worn = hero.gear[slot], shut = slotShut(hero, slot);
  if (shut === 'sealed') return el('div', { className: 'craft-slot' }, hint(TEXT.sealed), btn('Open', () => app.reveal(slot), 'btn small'));
  const name = best.base ? `Best found: ${itemName({ ...best, slot })}, ${num(best.base)} base power.` : TEXT.none;
  const now = worn && `Worn now: ${itemName(worn)}${upMark(worn)}, ${num(worn.base)} base power${worn.up ? `, ${num(worn.power)} with its upgrades` : ''}.`;
  const miss = craftOdds(hero, slot, 0)?.find((o) => o.short); // (the same at every level of work)
  const vows = [...new Set(craftOdds(hero, slot, 0) ? breaks(hero, 'wear', { slot, rarity: craftOdds(hero, slot, 2).at(-1).rarity }) : [])];
  return el('div', { className: 'craft-slot' },
    tinted(el('p', { className: 'craft-best rarity', textContent: name }), best.rarity), now ? hint(now) : null,
    shut === 'top' ? hint(TEXT.top, 'craft-top') : null,
    miss ? hint(fill(TEXT.miss, { n: range(miss.lo, miss.hi) })) : null,
    vows.map((id) => hint(fill(TEXT.vow, { first: firstName(hero), vow: VOW_BY_ID[id].name }))),
    shut ? null : CRAFT.work.map((w, i) => workRow(save, app, slot, i, best, worn)));
}

function workRow(save, app, slot, i, best, worn) {
  const hero = save.hero, w = CRAFT.work[i], odds = craftOdds(hero, slot, i), chance = craftChance(hero, slot, i), wins = odds.filter((o) => !o.short), mean = Math.round(craftMean(hero, slot, i));
  const gold = craftGold(hero, slot, i), dust = craftDust(hero, slot, i), short = [hero.gold < gold && `${num(gold - hero.gold)} gold`, hero.dust < dust && `${num(dust - hero.dust)} dust`].filter(Boolean);
  return el('div', { className: 'town-row craft-work' },
    el('div', { className: 'town-head' }, el('span', { className: 'n', textContent: w.name }), el('span', { className: 'craft-chance', textContent: wins.length < odds.length ? `${Math.round(chance * 100)}% to beat it` : 'Sure to beat it' })),
    el('span', { className: 'town-vs up', textContent: `If it does: ${range(wins[0].lo, wins.at(-1).hi)} base power, ${num(mean)} on average${best.base ? ` (${more(mean, best.base)}${mean / best.base >= 2 ? ' the best found' : ' on the best found'})` : ''}` }),
    el('div', { className: 'craft-odds' }, wins.map((o) => tinted(el('span', { textContent: `${Math.round(o.p / chance * 100)}% ${RARITIES[o.rarity].name}`, attrs: { title: `${range(o.lo, o.hi)} base power` } }), o.rarity))),
    worn ? el('span', { className: 'hint', textContent: `Both at +${SMITH.max}: about ${num(upPower(mean, SMITH.max))} power, against ${num(atTop(worn))}.` }) : null,
    el('div', { className: 'town-ways' }, waxed(btn(`Craft: ${num(gold)} gold, ${num(dust)} dust${short.length ? ` (${short.join(' and ')} short)` : ''}`, () => app.craft(slot, i), 'btn small town-btn',
      { disabled: !!craftBlocked(save, slot, i) }), hero, 'craft')));
}

// What redraws the pane: the best found, the day's craft, and what can be paid for.
export function craftKey(save) {
  const hero = save.hero, wait = craftWaits(save);
  if (wait === 'level') return wait;
  return `${wait}|${canCraft(save)}|${SLOT_IDS.map((slot) => `${toBeat(hero, slot).base}${slotShut(hero, slot) ? '-' : CRAFT.work.map((w, i) => (craftBlocked(save, slot, i) ? 'n' : 'y')).join('')}`).join()}`;
}

// ----- off the anvil -----
// The piece just made (`made`, the craft's event). It goes on if it already has more power than what was worn; if not, it is in the bag, and
// the card says what the smith's upgrades would take to pass the old one, with "Wear it" and "Keep it in the bag". A piece that fell short
// of the best found, and has no more base power than what is worn, offers its salvage instead.
export function showCraft(root, { save, app, made }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero, { item } = made, slot = item.slot, old = made.worn ? made.replaced : hero.gear[slot], bright = made.beat && item.rarity >= EPIC;
  const gone = made.scrapped?.id === item.id, spare = !made.worn && !gone && !waitsInBag(hero, item);
  const canvas = el('canvas', { attrs: { 'aria-label': `${hero.name} in what is worn` } });
  const view = new SpriteView(canvas, { stageW: 2 * PET_REACH + 4, stageH: 62, ground: 3, shadow: true, scale: 3 });
  const art = el('canvas', { className: 'reveal-piece craft-piece', attrs: { width: 64, height: 64, 'aria-hidden': 'true' } });
  const stage = el('div', { className: `reveal-stage craft-stage${bright ? ' bright' : ''}` }, el('div', { className: 'craft-anvil' }, icon('anvil', 'icon')), art,
    el('div', { className: 'reveal-hero' }, bright ? el('div', { className: 'reveal-beam' }) : null, canvas));
  const acts = el('div', { className: 'reveal-acts' });
  const close = () => { view.destroy(); overlay.remove(); };
  const drawHero = () => view.set({ look: lookOf(hero), anim: 'walk', facing: 'down', still: true });
  const title = tinted(el('h2', { id: 'reveal-title', className: 'rarity', textContent: itemName(item) }), item.rarity);
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'reveal-title' } },
    el('div', { className: 'card reveal' }, el('p', { className: 'reveal-kicker', textContent: `${RARITIES[item.rarity].name}, crafted${made.beat ? '' : ', falls short'}` }), title, stage,
      el('div', { className: 'reveal-text' }, el('p', { className: 'reveal-line', textContent: fill(!made.beat ? TEXT.fell : bright ? TEXT.madeBright : TEXT.made, { item: itemName(item) }) }),
        item.prop ? hint(`${propWords(item)}.`, 'sub') : null, old ? versus(item, old) : null, hint(verdict(hero, made, old, gone, spare), 'sub')), acts));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  stage.style.setProperty('--r', RARITIES[item.rarity].color);
  lookArt(hero, slot, { rarity: item.rarity, kind: item.kind, set: null }).then((pic) => {
    if (!pic) return;
    const ctx = art.getContext('2d'), k = Math.max(1, Math.floor(Math.min(64 / pic.width, 64 / pic.height)));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pic, Math.round((64 - pic.width * k) / 2), Math.round((64 - pic.height * k) / 2), pic.width * k, pic.height * k);
  });
  const on = () => { art.classList.add('goes'); setTimeout(drawHero, 650); acts.replaceChildren(btn('Done', close, 'btn primary wide')); acts.firstChild.focus({ preventScroll: true }); };
  root.append(overlay);
  if (made.worn) {
    // the hero in what they wore until the piece reaches them
    view.set({ look: lookOf(hero, { ...hero.gear, [slot]: old }), anim: 'walk', facing: 'down', still: true });
    on();
    return;
  }
  drawHero();
  if (gone) { acts.replaceChildren(btn('Done', close, 'btn primary wide')); acts.firstChild.focus({ preventScroll: true }); return; }
  if (spare) {
    const keep = btn('Keep it in the bag', close, 'btn wide');
    const words = `Salvage it: ${num(salvageValue(item))} dust`, go = () => { app.salvage([item.id]); close(); };
    acts.replaceChildren(item.rarity >= EPIC ? confirmBtn(words, `Salvage this ${RARITIES[item.rarity].name} piece? Tap again`, go, 'btn wide') : btn(words, go, 'btn wide'), keep);
    keep.focus({ preventScroll: true });
    return;
  }
  const wear = btn('Wear it', () => app.wear(item.id, on), 'btn primary wide'); // (a vow may ask first)
  acts.replaceChildren(waxed(wear, hero, 'wear', item), btn('Keep it in the bag', close, 'btn small wide'));
  wear.focus({ preventScroll: true });
}

// The two pieces side by side: base power, power now, and power with every upgrade.
function versus(item, old) {
  const row = (what, a, b) => el('tr', {}, el('th', { textContent: what, attrs: { scope: 'row' } }), el('td', { className: a > b ? 'up' : a < b ? 'down' : '', textContent: num(a) }), el('td', { textContent: num(b) }));
  return el('table', { className: 'versus' }, el('thead', {}, el('tr', {}, el('td'), el('th', { textContent: 'New', attrs: { scope: 'col' } }), el('th', { textContent: `Old${upMark(old)}`, attrs: { scope: 'col' } }))),
    el('tbody', {}, row('Base power', item.base, old.base), row('Power now', item.power, old.power), row(`Power at +${SMITH.max}`, atTop(item), atTop(old))));
}
function verdict(hero, { item, beat, worn, dust }, old, gone, spare) {
  const why = beat ? '' : `${fill(TEXT.fellWhy, { first: firstName(hero), n: num(toBeat(hero, item.slot).base) })} `;
  if (gone) return why + fill(TEXT.fellGone, { n: num(dust) });
  if (worn && !beat) return why + TEXT.fellOn;
  if (spare) return why.trim();
  if (!old) return `${firstName(hero)} had nothing there. It is on.`;
  const lead = atTop(item) - atTop(old);
  if (worn) return `Stronger already, and it is on. With every upgrade it ends ${num(lead)} ahead.`;
  const need = toPass(hero, item, old);
  if (need && !need.ups) return 'It waits in the bag.'; // (stronger now, but a vow keeps it off)
  return `The old one leads for now, on its upgrades. ${need ? `${need.ups === 1 ? 'One upgrade' : `${need.ups} upgrades`} on the new one (${num(need.gold)} gold) and it pulls ahead; ` : ''}with every upgrade it ends ${num(lead)} ahead.`;
}
