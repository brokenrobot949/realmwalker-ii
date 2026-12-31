// The Legacy tab (Phase 7, step 2; Rob's choice 10): it took the Chronicle tab's place, with four sub-tabs held at the top while
// they scroll. Hall: every hero who retired, alone on a stone plinth in their final look with a plaque (the crest, name and title,
// race and class, level and renown, the highest power they ever had); tapping one opens their page (who they were, their record, up to 30 deeds, how their rivalry
// ended); under them the glass case, every Mythic weapon and rival's trophy a legend carried at the end, and the Cabinet (js/ui/treasure.js). Bestiary and
// Achievements (step 4): js/ui/bestiary.js and js/ui/achievements.js. Chronicle: the hero's story, as the Chronicle tab was.

import { RACES } from '../../data/races.js';
import { CLASSES } from '../../data/classes.js';
import { RARITIES } from '../../data/items.js';
import { COMPANIONS } from '../../data/companions.js';
import { STORY_BY_ID } from '../../data/stories.js';
import { HALL, BOON_BY_ID, PLINTHS } from '../../data/legacy.js';
import { nextPlinth, plinthBlocked, legendById } from '../legacy.js';
import { plinthCanvas } from './plinth-px.js';
import { lineOf } from '../rules.js';
import { drawStill, SpriteView } from '../sprite.js';
import { crestSvg } from './crest.js';
import { lookArt } from './gear.js';
import { mountChronicle } from './chronicle-tab.js';
import { mountBestiary } from './bestiary.js';
import { mountAchievements } from './achievements.js';
import { el, put, btn, num, lookOf, PET_REACH, toPaneTop } from './dom.js';
import { icon, KMARK } from './icons.js';
import { sealSvg } from './seal.js';
import { cabinetBox } from './treasure.js';
import { VOW_BY_ID, VOW_TEXT } from '../../data/vows.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const PANES = [['hall', 'Hall'], ['bestiary', 'Bestiary'], ['achievements', 'Achievements'], ['chronicle', 'Chronicle']];
const dateOf = (ms) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const daysOf = (l) => { const d = Math.max(1, Math.round((l.retired - l.born) / 86400000)); return `${d} day${d === 1 ? '' : 's'}`; };
const lc = (name) => name.replace(/^The /, 'the ');

export function mountLegacy(section, app) {
  const panes = {
    hall: el('div', { className: 'pane' }),
    bestiary: el('div', { className: 'pane' }),
    achievements: el('div', { className: 'pane' }),
    chronicle: el('div', { className: 'pane' }),
  };
  const chronicle = mountChronicle(panes.chronicle), bestiary = mountBestiary(panes.bestiary), achievements = mountAchievements(panes.achievements);
  const tabs = Object.fromEntries(PANES.map(([id, label]) => [id, el('button', { type: 'button', attrs: { role: 'tab', 'aria-selected': 'false' }, onclick: () => show(id) }, el('span', { textContent: label }))]));
  const tabBar = el('div', { className: 'subtabs', attrs: { role: 'tablist', 'aria-label': 'Legacy' } }, Object.values(tabs));
  section.append(el('div', { className: 'pad' }, tabBar, Object.values(panes)));
  let pane = 'hall', save = null;
  function show(id) {
    pane = id;
    for (const [k, node] of Object.entries(panes)) node.hidden = k !== id;
    for (const [k, b] of Object.entries(tabs)) b.setAttribute('aria-selected', String(k === id));
    if (save) toPaneTop(tabBar, panes[id]);
    if (save) update(save);
  }

  let hallKey = '';
  function drawHall() {
    const hall = save.hall;
    if (!hall.length) return put(panes.hall, el('p', { className: 'hint', textContent: HALL.empty }), caseBox(hall), cabinetBox(save));
    put(panes.hall, el('div', { className: 'hall' }, hall.map((l, i) => legendCard(l, () => showLegend(section.closest('#game') ?? document.body, l, app)))), caseBox(hall), cabinetBox(save));
  }
  function update(s) {
    save = s;
    if (pane === 'chronicle') chronicle.update(s);
    if (pane === 'bestiary') bestiary.update(s);
    if (pane === 'achievements') achievements.update(s);
    if (pane === 'hall') {
      const k = `${s.hall.length}|${s.hall.at(-1)?.retired ?? ''}|${s.hall.map((l) => l.plinth).join('')}|${s.cabinet.length}`;
      if (k !== hallKey) { hallKey = k; drawHall(); }
    }
  }
  show('hall');
  return { update, show };
}

// A legend's figure, drawn once, standing.
function figure(l, scale = 3) {
  const look = lookOf(l);
  const c = el('canvas', { className: 'legend-fig', attrs: { 'aria-hidden': 'true' } });
  drawStill(c, look, { anim: 'walk', facing: 'down', scale, wide: !!look.fx?.pet });
  return c;
}
const peakWords = (l) => fill(l.peakLeast ? HALL.peakLeast : HALL.peak, { power: num(l.peak) });
const raceClass = (l) => `${RACES[l.race].name} ${CLASSES[l.cls].name}`;

// One legend on their plinth, with the plaque.
function legendCard(l, onOpen) {
  return el('button', { type: 'button', className: 'hall-legend', onclick: onOpen, attrs: { 'aria-label': `${l.name}, ${l.title}: open their page` } },
    el('div', { className: 'legend-stage' }, figure(l)),
    plinthCanvas(PLINTHS[l.plinth]?.id, 2),
    el('div', { className: 'plaque' }, crestSvg(l, 30), el('div', {},
      el('b', { textContent: `${l.name}, ${l.title}` }),
      el('small', { textContent: raceClass(l) }),
      el('small', { textContent: `Level ${l.level} · ${num(l.renown)} renown` }),
      el('small', { textContent: peakWords(l) }),
      l.vows.some((v) => v.state === 'kept') ? el('span', { className: 'plaque-seals' }, l.vows.filter((v) => v.state === 'kept').map((v) => sealSvg(v.id, 26))) : null)));
}

// The glass case: the Mythic weapons and trophies of every legend.
function caseBox(hall) {
  const pieces = hall.flatMap((l) => l.case.map((item) => ({ item, l })));
  const box = el('div', { className: 'glass-case' });
  for (const { item, l } of pieces) {
    const c = el('canvas', { className: 'case-art', attrs: { width: 72, height: 72, 'aria-hidden': 'true' } });
    lookArt(l, 'weapon', { rarity: item.rarity, kind: item.kind }).then((art) => {
      if (!art) return;
      const g = c.getContext('2d'), k = Math.max(1, Math.floor(Math.min(72 / art.width, 72 / art.height)));
      g.imageSmoothingEnabled = false;
      g.drawImage(art, Math.round((72 - art.width * k) / 2), Math.round((72 - art.height * k) / 2), art.width * k, art.height * k);
    });
    const tile = el('div', { className: 'case-tile' }, c, el('b', { textContent: fill(HALL.carried, { weapon: item.name, name: l.name }) }),
      item.trophy && l.rival.name ? el('small', { textContent: fill(HALL.taken, { N: l.rival.name }) }) : el('small', { textContent: RARITIES[item.rarity].name }));
    tile.style.setProperty('--r', RARITIES[item.rarity].color);
    box.append(tile);
  }
  return [el('h2', { className: 'case-head', textContent: HALL.caseTitle }),
    el('p', { className: 'sub', textContent: HALL.caseIntro }),
    pieces.length ? box : el('p', { className: 'hint', textContent: HALL.caseEmpty })];
}

// A legend's page, over the game.
export function showLegend(root, l, app = null) {
  root.querySelector('.overlay')?.remove();
  const canvas = el('canvas', { attrs: { 'aria-label': l.name } });
  const look = lookOf(l);
  const view = new SpriteView(canvas, { stageW: look.fx?.pet ? 2 * PET_REACH + 4 : 58, stageH: 62, ground: 3, shadow: true, scale: 3 });
  view.set({ look, anim: 'walk', facing: 'down' });
  const close = () => { view.destroy(); overlay.remove(); };
  const s = l.stats;
  const fact = (value, label) => el('div', { className: 'fact' }, el('b', { textContent: value }), el('span', { textContent: label }));
  const rival = l.rival.fate === 'finished' ? fill(HALL.finished, { N: l.rival.name }) : l.rival.fate === 'spared' ? fill(HALL.sparedRival, { N: l.rival.name })
    : l.rival.fate === 'never' ? fill(HALL.neverRival, { N: l.rival.name }) : null;
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'legend-title' } },
    el('div', { className: 'card legend-page' },
      el('div', { className: 'legend-top' }, el('div', { className: 'legend-stage big' }, canvas), crestSvg(l, 48)),
      el('h2', { id: 'legend-title', textContent: `${l.name}, ${l.title}` }),
      el('p', { className: 'sub', textContent: `${RACES[l.race].name}: ${lineOf(l.cls).map((id) => CLASSES[id].name).join(', ')}.` }),
      el('p', { textContent: `Level ${l.level} · ${num(l.renown)} renown. ${fill(HALL.told, { arc: lc(STORY_BY_ID[l.arc].name) })}` }),
      el('p', { textContent: fill(HALL.retired, { date: dateOf(l.retired), days: daysOf(l) }) }),
      el('p', { textContent: l.companion ? fill(HALL.along, { companion: COMPANIONS[l.companion].name, rank: l.rank }) : HALL.alone }),
      el('p', {}, icon('laurel', 'icon lmark'), ' ', fill(HALL.boon, { boon: lc(BOON_BY_ID[l.boon].name) })),
      rival ? el('p', {}, icon('mask', 'icon rmark'), ` ${rival}`) : null,
      l.vows.filter((v) => v.state).map((v) => el('p', { className: 'legend-vow' }, sealSvg(v.id, 26, v.state), el('span', { textContent: fill(v.state === 'kept' ? VOW_TEXT.legendKept : VOW_TEXT.legendBroken, { vow: VOW_BY_ID[v.id].name, n: v.level }) }))),
      plinthPart(root, l, app, () => close()),
      el('h3', { textContent: 'Their record' }),
      el('div', { className: 'facts' },
        fact(`${l.peakLeast ? 'At least ' : ''}${num(l.peak)}`, l.peakLeast ? 'Highest power (retired before it was recorded)' : 'Highest power'),
        fact(num(s.dungeons), 'Dungeons cleared'), fact(num(s.raids), 'Raids cleared'), fact(`${l.chapters} of 10`, 'Chapters told'),
        fact(s.beyond ? `${num(s.beyond)}, ${s.longest} places` : '0', 'Back from the Forgotten Beyond (the longest)'),
        fact(num(s.arenaWins), 'Arena wins'), fact(num(s.duelWins), 'Duels won'), fact(num(s.felled), 'World Bosses felled'),
        fact(num(s.clears), 'Runs cleared in all'), fact(num(s.gold), 'Gold earned'), fact(num(s.found), 'Pieces found'), fact(num(s.hurt), 'Injuries'), fact(num(l.renown), 'Renown')),
      el('h3', { textContent: 'Their deeds' }),
      el('div', { className: 'lines deeds' }, l.deeds.map((d) => el('div', { className: `line k-${d.k} hl` }, el('time', { textContent: new Date(d.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) }), el('p', {}, KMARK[d.k] ? icon(KMARK[d.k], 'icon kmark') : null, d.text)))),
      btn('Back to the Hall', close, 'btn primary wide')));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  root.append(overlay);
}

// The legend page's plinth (Phase 8, step 6): what they stand on, and the next step with its price, raised with the living hero's gold.
function plinthPart(root, l, app, close) {
  const save = app?.currentSave(), now = PLINTHS[l.plinth], next = nextPlinth(l);
  const why = save ? plinthBlocked(save, l.id) : 'none';
  const raise = () => {
    app.raisePlinth(l.id);
    const fresh = legendById(app.currentSave(), l.id);
    close();
    if (fresh) showLegend(root, fresh, app);
  };
  return el('div', { className: 'plinth-part' },
    el('h3', { textContent: HALL.plinthHead }),
    el('div', { className: 'plinth-now' }, plinthCanvas(now.id, 3)),
    el('p', { textContent: fill(HALL.plinthNow, { name: l.name, plinth: now.words.charAt(0).toLowerCase() + now.words.slice(1, -1) }) }),
    !next ? el('p', { className: 'hint', textContent: HALL.plinthTop })
      : save?.hero ? btn(fill(HALL.plinthRaise, { plinth: next.lower, gold: num(next.price) }) + (why === 'gold' ? ` (${num(next.price - save.hero.gold)} short)` : ''),
        raise, 'btn gold wide', { disabled: !!why }) : null);
}
