// The rite of retiring (Phase 7, step 2; js/legacy.js): a card in four steps over the game, then the creation screen headed "A
// new hero" (js/ui/create.js). 1, what retiring means, with "Go on" and "Not yet"; 2, the boon, one of the three offered, each
// with what it gives now; 3, one look from the wardrobe to keep, or none; 4, a vow for the new hero, or none (js/vows.js). Nothing happens until the new hero begins: closing the
// card, or going back from creation, leaves the hero as they were (the same three boons are offered next time). Also the notice
// the Map and the Hero tab show once the story is told (`riteNote`).

import { CLASSES } from '../../data/classes.js';
import { RARITIES, SLOTS } from '../../data/items.js';
import { SET_BY_ID } from '../../data/sets.js';
import { RITE, BOON_BY_ID, STORY_TEXT } from '../../data/legacy.js';
import { STORY_BY_ID } from '../../data/stories.js';
import { storyOf } from '../runs.js';
import { retireBlocked, boonOfferText, inheritance } from '../legacy.js';
import { lookFrom } from '../looks.js';
import { lookArt } from './gear.js';
import { treasureName } from './treasure.js';
import { el, put, btn, num } from './dom.js';
import { icon } from './icons.js';
import { sealSvg } from './seal.js';
import { VOWS, VOW_BY_ID, VOW_TEXT } from '../../data/vows.js';
import { vowsAllowed, vowsKept, vowKeeper } from '../vows.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const FAMILY_ONE = { sword: 'a sword', axe: 'an axe', bow: 'a bow', staff: 'a staff', dagger: 'a dagger' };
const SLOT_NAME = Object.fromEntries(SLOTS.map((s) => [s.id, s.name]));
const ORDER = SLOTS.map((s) => s.id);

// A look in words: "Rare plate", "Epic Rimelock plate", "the Warlord's own".
export const lookName = (id) => {
  const l = lookFrom(id);
  if (!l) return '';
  return l.treasure ? treasureName(id) : l.sig ? `the ${CLASSES[l.sig].name}'s own ${SLOT_NAME[l.slot].toLowerCase()}` : `${RARITIES[l.rarity].name}${l.set ? ` ${SET_BY_ID[l.set].word}` : ''}${l.kind ? ` ${l.kind}` : ''} ${SLOT_NAME[l.slot].toLowerCase()}`;
};

// The notice once the story is told: the Map's under its top line, the Hero tab's under the name. null before.
export function riteNote(save, app) {
  const hero = save.hero, why = retireBlocked(save);
  if (why === 'story') return null;
  return [el('p', {}, icon('laurel', 'icon lmark'), ' ', fill(RITE.notice, { name: hero.name }), why ? el('span', { className: 'sub', textContent: ` ${RITE.wait[why]}` }) : null),
    why ? null : btn('Retire', () => app.retire(), 'btn gold')];
}
// Before it is told, the Hero tab's Record says when retiring opens.
export const riteLater = (hero) => fill(RITE.notYet, { name: hero.name, n: hero.chapters, total: storyOf(hero).chapters.length });
const inLine = (name) => name.replace(/^The /, 'the ');
// The story a hero has not begun yet (step 5): "Wenna Holt will tell the Second Bell."
export const willTell = (hero) => fill(STORY_TEXT.will, { new: hero.name, arc: inLine(storyOf(hero).name) });

// The card. `onDone({ boon, kept, vows })` goes on to the new hero.
export function showRite(root, { save, onDone }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero;
  if (!hero || retireBlocked(save) || hero.offer.length !== 3) return;
  let step = 0, boon = null, kept = null, vows = [];
  const body = el('div', { className: 'card rite' });
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rite-title' } }, body);
  const close = () => overlay.remove();
  const name = hero.name;
  const head = (text) => el('h2', { id: 'rite-title' }, icon('laurel', 'icon lmark'), ` ${text}`);
  const steps = () => el('p', { className: 'rite-steps', textContent: `Step ${step + 1} of 5` });

  function draw(stay = false) { // `stay`: the same step again, left where it was scrolled
    const at = body.scrollTop;
    if (step === 0) {
      const weapon = hero.gear.weapon?.name.toLowerCase() ?? 'pack';
      put(body, steps(), head(fill(RITE.title, { name })),
        el('p', { textContent: fill(RITE.intro, { name, weapon }) }),
        el('p', { className: 'sub', textContent: RITE.stays }),
        el('p', { className: 'sub', textContent: RITE.over }),
        el('p', { className: 'rite-final', textContent: RITE.final }),
        btn('Go on', () => { step = 1; draw(); }, 'btn primary wide'),
        btn('Not yet', close, 'btn wide'));
    } else if (step === 1) {
      put(body, steps(), head(fill(RITE.boonTitle, { name })),
        el('p', { className: 'sub', textContent: fill(RITE.boonIntro, { name }) }),
        el('div', { className: 'rite-boons' }, hero.offer.map((id) => {
          const b = BOON_BY_ID[id];
          const card = el('button', { type: 'button', className: 'rite-boon', attrs: { 'aria-pressed': String(boon === id) }, onclick: () => { boon = id; draw(); } },
            el('b', { textContent: b.name }), el('span', { className: 'rite-size', textContent: boonOfferText(hero, id) }),
            el('span', { className: 'sub', textContent: fill(b.line, { name }) }));
          return card;
        })),
        btn(boon ? `Leave ${BOON_BY_ID[boon].name.replace(/^The /, 'the ')}` : 'Pick one of the three', () => { if (boon) { step = 2; draw(); } }, 'btn primary wide', boon ? {} : { disabled: true }),
        btn('Back', () => { step = 0; draw(); }, 'btn wide'));
    } else if (step === 3) {
      const most = vowsAllowed(save), n = vowsKept(save).length;
      // one vow: a tap picks it in place of the last; two allowed: a tap adds it or takes it off, the oldest making room
      const pick = (id) => { vows = vows.includes(id) ? vows.filter((v) => v !== id) : [...vows, id].slice(-most); draw(true); };
      const card = (on, onclick, ...kids) => el('button', { type: 'button', className: 'rite-boon rite-vow', attrs: { 'aria-pressed': String(on) }, onclick }, kids);
      put(body, steps(), head(VOW_TEXT.head),
        el('p', { className: 'sub', textContent: VOW_TEXT.intro }), most > 1 ? el('p', { className: 'sub', textContent: VOW_TEXT.two }) : null,
        el('p', { className: 'rite-tally' }, n ? icon('check', 'icon') : null, n ? fill(VOW_TEXT.tally, { n, all: VOWS.length }) : VOW_TEXT.tallyNone),
        el('div', { className: 'rite-boons' },
          card(!vows.length, () => { vows = []; draw(true); }, el('span', { className: 'rite-vow-text' }, el('b', { textContent: VOW_TEXT.none }), el('span', { className: 'sub', textContent: VOW_TEXT.noneLine }))),
          VOWS.map((v) => {
            const name = vowKeeper(save, v.id); // already kept by a hero of the save: ticked, and it may be sworn again
            const b = card(vows.includes(v.id), () => pick(v.id), sealSvg(v.id, 40),
              el('span', { className: 'rite-vow-text' }, el('b', { textContent: `The Vow of ${v.name}` }), el('span', { className: 'sub', textContent: v.line }),
                el('span', { className: 'rite-vow-foot' }, el('span', { className: `rite-hard ${v.hard.toLowerCase()}`, textContent: v.hard }),
                  name ? el('span', { className: 'rite-keptby' }, icon('check', 'icon'), fill(VOW_TEXT.keptBy, { name })) : null)));
            if (name) b.classList.add('kept');
            return b;
          })),
        el('div', { className: 'go-bar' }, btn(vows.length ? `Swear ${vows.length > 1 ? 'both' : 'it'}, and make the new hero` : 'Make the new hero', () => { close(); onDone({ boon, kept, vows }); }, 'btn primary wide'),
          btn('Back', () => { step = 2; draw(); }, 'btn wide')));
    } else {
      const bySlot = Object.fromEntries(ORDER.map((slot) => [slot, []]));
      for (const id of hero.wardrobe) { const l = lookFrom(id); if (l && !l.treasure) bySlot[l.slot].push(id); }
      const l = kept ? lookFrom(kept) : null;
      put(body, steps(), head(RITE.lookTitle),
        el('p', { className: 'sub', textContent: fill(RITE.lookIntro, { name }) }),
        el('div', { className: 'robe-slots' }, ORDER.filter((slot) => bySlot[slot].length).map((slot) => el('div', { className: 'robe-row' },
          el('span', { className: 'robe-slot', textContent: SLOT_NAME[slot] }),
          el('div', { className: 'robe-tiles' }, bySlot[slot].map((id) => {
            const look = lookFrom(id);
            const art = el('canvas', { attrs: { width: 36, height: 36, 'aria-hidden': 'true' } });
            lookArt(hero, slot, { rarity: look.rarity, kind: look.kind, sig: look.sig, set: look.set }).then((pic) => {
              if (!pic) return;
              const ctx = art.getContext('2d'), k = Math.max(1, Math.floor(Math.min(36 / pic.width, 36 / pic.height)));
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(pic, Math.round((36 - pic.width * k) / 2), Math.round((36 - pic.height * k) / 2), pic.width * k, pic.height * k);
            });
            const tile = el('button', { type: 'button', className: 'robe-tile' + (id === kept ? ' shown' : ''), onclick: () => { kept = id; draw(); },
              attrs: { 'aria-pressed': String(id === kept), 'aria-label': `${SLOT_NAME[slot]}: ${lookName(id)}` } }, art);
            tile.style.setProperty('--r', look.sig ? 'var(--gold-bright)' : RARITIES[look.rarity].color);
            return tile;
          })))),
        ),
        el('p', { className: 'rite-kept', textContent: kept ? `Kept: ${lookName(kept)}.${l.slot === 'weapon' && !l.sig ? ` ${fill(RITE.lookWeapon, { family: FAMILY_ONE[l.kind] })}` : ''}` : 'No look kept.' }),
        kept ? btn(RITE.lookNone, () => { kept = null; draw(); }, 'btn small') : null,
        el('p', { className: 'sub', textContent: fill(RITE.gold, { name, gold: num(inheritance(hero)) }) }),
        btn('Go on', () => { step = 3; draw(); }, 'btn primary wide'),
        btn('Back', () => { step = 1; draw(); }, 'btn wide'));
    }
    body.scrollTop = stay ? at : 0;
  }
  draw();
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); }); // the hero is unchanged until the last step
  root.append(overlay);
}

// The line under "A new hero" on the creation screen: "From Brynn: 500 gold, the Finder's Luck, the Epic plate armour. The new hero
// will tell the Second Bell."
export function fromLine(hero, { boon, kept, vows = [] }) {
  const tells = STORY_BY_ID[hero.nextArc] ? ` ${fill(STORY_TEXT.next, { arc: inLine(STORY_BY_ID[hero.nextArc].name) })}` : '';
  return fill(RITE.from, { name: hero.name, gold: num(inheritance(hero)), boon: BOON_BY_ID[boon].name.replace(/^The /, 'the '), look: kept ? `, the ${lookName(kept).replace(/^the /, '')}` : '' }) + tells +
    (vows.length ? ` ${fill(VOW_TEXT.from, { vows: vows.map((id) => `the Vow of ${VOW_BY_ID[id].name}`).join(' and ') })}` : '');
}
