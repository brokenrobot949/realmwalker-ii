// Treasure maps on the screen (js/treasure.js): the map card (`showMap`: the pieces laid together, their riddles, and each zone it may still
// mark with "Dig here (1 in 3)"), what a dig brought up (`showTreasure`, over the game the next time the player looks), the hero with a spade
// for the scene (`digLook`, `digStage`) and the Cabinet under the Hall's glass case (`cabinetBox`).

import { MAP_TEXT, TREASURES, TREASURE_BY_ID, SPADE } from '../../data/treasures.js';
import { ZONE_BY_ID, REGIONS } from '../../data/zones.js';
import { DIG_SECONDS, PIECES, digBlocked, mapKnown, riddlesOf, treasureLook, unseen } from '../treasure.js';
import { drawnGear, lookFrom, slotOf } from '../looks.js';
import { heroLook, SpriteView } from '../sprite.js';
import { firstName, inLine } from '../chronicle.js';
import { keepsakeCanvas, mapCanvas } from './treasure-px.js';
import { lookArt } from './gear.js';
import { el, btn, put, lookOf, PET_REACH } from './dom.js';
import { icon, KMARK } from './icons.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));

// Where the map stands: "2 of 4 pieces. 3 places it could be."
export function mapLine(map) {
  const known = mapKnown(map), zone = known ? inLine(ZONE_BY_ID[known].name) : '';
  if (!known) return fill(MAP_TEXT.pieces, { n: map.pieces, left: map.zones.length });
  return fill(map.pieces >= PIECES ? MAP_TEXT.whole : MAP_TEXT.only, { n: map.pieces, zone });
}
// The newest piece's words, as it is handed over.
export const pieceLine = (map) => fill(map.pieces === 1 ? MAP_TEXT.first : MAP_TEXT.piece, { riddle: riddlesOf(map).at(-1) });

function overlayCard(root, label, cls, ...parts) {
  root.querySelector('.overlay')?.remove();
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': label } }, el('div', { className: `card road ${cls}` }, ...parts));
  root.append(overlay);
  return overlay;
}

export function showMap(root, { save, app }) {
  const map = save.map;
  if (!map) return;
  const hero = save.hero, first = firstName(hero), body = el('div', { className: 'road-body' }), acts = el('div', { className: 'road-acts' });
  const overlay = overlayCard(root, MAP_TEXT.title, 'map-card', el('p', { className: 'road-kicker map-kicker' }, icon(KMARK.map, 'icon'), mapLine(map)), el('h2', { textContent: MAP_TEXT.title }),
    el('div', { className: 'map-paper' }, mapCanvas(map.pieces, 3)), body, acts);
  const close = () => overlay.remove();
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  const chance = fill(MAP_TEXT.chance, { n: map.zones.length });
  const places = () => {
    const whys = map.zones.map((id) => digBlocked(save, id));
    put(body, map.by && map.by !== hero.name && map.pieces < PIECES ? el('p', { className: 'sub', textContent: fill(MAP_TEXT.passed, { hero: map.by, first }) }) : null,
      el('ol', { className: 'riddles' }, riddlesOf(map).map((r) => el('li', { textContent: r }))),
      whys.some((w) => w === 'busy') ? el('p', { className: 'sub', textContent: fill(MAP_TEXT.waits, { first }) })
        : whys.includes('dig') ? el('p', { className: 'sub', textContent: fill(MAP_TEXT.digging, { zone: inLine(ZONE_BY_ID[save.activity.zone].name) }) }) : null);
    put(acts, map.zones.map((id, i) => {
      const z = ZONE_BY_ID[id];
      return el('button', { type: 'button', className: 'btn wide road-door dig-place', disabled: !!whys[i], onclick: () => ask(z) }, el('span', { textContent: z.name }),
        el('small', { textContent: whys[i] === 'closed' ? fill(MAP_TEXT.closed, { n: z.level }) : map.zones.length > 1 ? `${MAP_TEXT.dig} (${chance})` : MAP_TEXT.dig }));
    }), btn('Later', close, 'btn small wide'));
    acts.querySelector('.btn:not(:disabled)').focus({ preventScroll: true });
  };
  const ask = (z) => {
    put(body, el('ol', { className: 'riddles' }, riddlesOf(map).map((r) => el('li', { textContent: r }))), el('p', { className: 'road-text', textContent: fill(MAP_TEXT.digAsk, { first, zone: inLine(z.name) }) }));
    put(acts, btn(`${MAP_TEXT.dig}${map.zones.length > 1 ? ` (${chance})` : ''}`, () => { close(); app.dig(z.id); }, 'btn primary wide'), btn('Back', places, 'btn wide'));
    acts.querySelector('.btn').focus({ preventScroll: true });
  };
  places();
}

// What was dug up: a keepsake, or a look on the hero, with its story.
export function showTreasure(root, { save, app, onDone }) {
  const x = unseen(save)[0];
  if (!x) return;
  const t = TREASURE_BY_ID[x.id], hero = save.hero, look = t.kind === 'look';
  const stage = el('div', { className: 'treasure-stage' });
  let view = null;
  if (look) {
    const canvas = el('canvas', { attrs: { 'aria-label': `${hero.name} wearing ${t.name}` } });
    view = new SpriteView(canvas, { stageW: 2 * PET_REACH + 4, stageH: 66, ground: 3, shadow: true, scale: 3 });
    view.set({ look: lookOf(hero, hero.gear, { ...hero.show, [t.slot]: treasureLook(t.id) }), anim: 'walk', facing: t.slot === 'cloak' ? 'up' : 'down', still: true });
    stage.append(canvas);
  } else stage.append(keepsakeCanvas(t.id, 4));
  const done = () => { view?.destroy(); overlay.remove(); onDone(); };
  const acts = el('div', { className: 'road-acts' }, look ? btn('Wear it', () => { app.show(t.slot, treasureLook(t.id)); done(); }, 'btn primary wide') : null, btn(look ? 'Not now' : 'Done', done, look ? 'btn wide' : 'btn primary wide'));
  const overlay = overlayCard(root, t.name, 'treasure-found', el('p', { className: 'road-kicker map-kicker' }, icon(KMARK.map, 'icon'), ZONE_BY_ID[t.zone].name), el('h2', { textContent: t.name }), stage,
    el('p', { className: 'road-text', textContent: t.story }), el('p', { className: 'sub', textContent: look ? MAP_TEXT.lookNote : MAP_TEXT.keepNote }), acts);
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') done(); });
  acts.querySelector('.btn').focus({ preventScroll: true });
}

// The hero with their weapon put down and a spade in hand.
export const digLook = (hero) => heroLook({ race: hero.race, build: hero.build, skin: hero.skin, hairStyle: hero.hairStyle, hairColor: hero.hairColor, beard: hero.beard, tail: hero.tail, cls: hero.cls,
  gear: { ...drawnGear(hero), weapon: { rarity: 0, layers: [SPADE] } } });
// The hole grows over the half hour; its last stage, the box struck, is never shown before the end.
export const digStage = (a) => Math.min(2, Math.floor((a.elapsed / DIG_SECONDS) * 3));

// A look's name in the wardrobe: a treasure's own.
export const treasureName = (id) => { const t = lookFrom(id)?.treasure; return t ? TREASURE_BY_ID[t].name : null; };

// The Cabinet: what is found, in the order of their zones, then a line a region for what is still buried there (the UI pass, item 15).
export function cabinetBox(save) {
  const hero = save.hero;
  const buried = TREASURES.filter((t) => !save.cabinet.some((x) => x.id === t.id));
  const left = REGIONS.map((r) => [r, buried.filter((t) => ZONE_BY_ID[t.zone].region === r.id).length]).filter(([, n]) => n);
  return [el('h2', { className: 'case-head', textContent: `${MAP_TEXT.cabinet} (${save.cabinet.length} of ${TREASURES.length})` }), el('p', { className: 'sub', textContent: MAP_TEXT.cabinetIntro }),
    el('div', { className: 'cabinet' }, TREASURES.map((t) => {
      const x = save.cabinet.find((y) => y.id === t.id), art = el('div', { className: 'cabinet-art' });
      if (!x) return null;
      if (t.kind === 'keepsake') art.append(keepsakeCanvas(t.id, 3));
      else if (hero) {
        lookArt(hero, t.slot, slotOf(lookFrom(treasureLook(t.id)))).then((pic) => {
          if (!pic) return;
          const k = Math.max(1, Math.min(3, Math.floor(108 / pic.width), Math.floor(96 / pic.height))), c = el('canvas', { attrs: { width: pic.width * k, height: pic.height * k, 'aria-hidden': 'true' } }), g = c.getContext('2d');
          g.imageSmoothingEnabled = false;
          g.drawImage(pic, 0, 0, c.width, c.height);
          art.append(c);
        });
      }
      return el('div', { className: 'cabinet-tile' }, art, el('div', {}, el('b', { textContent: t.name }), el('p', { textContent: t.story }), el('small', { textContent: fill(MAP_TEXT.by, { hero: x.by, n: x.level }) })));
    })),
    left.length ? el('ul', { className: 'cabinet-left' }, left.map(([r, n]) => el('li', { textContent: fill(MAP_TEXT.empty, { region: inLine(r.name), n }) }))) : null];
}
