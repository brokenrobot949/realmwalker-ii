// The Map tab, the game's home screen (doc: "The map is the main screen"). From the top: one line on what the hero
// is doing (with "Quest again" at camp), the world map drawn in code with the hero standing on it in their own gear,
// then the hero at work in their zone's scene and the session's numbers.
// The map: four regions along one road, north at the top (positions in data/map.js). A region the hero has not
// reached lies under fog with a padlock and its opening level. Tapping a zone, a region or the fog slides up the
// region's card (js/ui/sheet.js): a strip of the zone's backdrop, the region's thread, and its zones, each with a
// button to quest there. When the hero changes zone, by themselves or sent, their sprite walks the road to it; the
// walk is only shown, never waited on.
// The map is redrawn only when something on it changes (the level, the zone, questing or camp, the card picked), so
// a tap is never lost to the once-a-second update.
// Runs (Phase 3): each dungeon is a place of its own on the map, a door tied to its zone's dot by a dotted track, with
// this hero's chance under it; tapping it opens its run card (the odds, who answers which trait, the rooms, the pay,
// the risk, and "Go in"). A region's card is in sections, each kind of adventure in its own look: Questing (the zones,
// each with its round dot as on the map), Dungeons (every dungeon of the region, a door and the chance) and Raids.
// During a run the hero stands at the door on the map, the scene below shows the room under way, and the card the
// rooms cleared so far. One mark for each kind wherever it shows: a round dot for questing, a door for a dungeon.

import { ZONES, ZONE_BY_ID, REGIONS } from '../../data/zones.js';
import { DUNGEONS, DUNGEON_BY_ID } from '../../data/dungeons.js';
import { CLASSES } from '../../data/classes.js';
import { BLESSING_TEXT } from '../../data/story.js';
import { MAP_W, MAP_H, SPOTS, PLACES, REGION_MAP, RUN_SPOTS } from '../../data/map.js';
import { BEAT, SESSION, xpToNext, xpRate, goldRate, dropChance } from '../rules.js';
import { zoneOpen, runBlocked } from '../actions.js';
import { roomsOf, roomSeconds, runSeconds, runPower, clearChance, clearFrom, roomChances, answers, isLucky, runPay, bossLabel, isBeaten, restSeconds,
  INJURY_ON_FAIL, ROOM_SHARE } from '../runs.js';
import { SpriteView } from '../sprite.js';
import { makeScene, stillScene } from './scene.js';
import { makeRunScene, stillRun } from './run-scene.js';
import { makeSheet } from './sheet.js';
import { icon } from './icons.js';
import { el, put, btn, bar, num, pct, setText, shortTime, clockTime, lookOf, gearKey } from './dom.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, ...kids) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...kids.flat().filter(Boolean));
  return node;
};
const words = (tag, attrs, text) => { const t = svg(tag, attrs); t.textContent = text; return t; };

const plain = (name) => name.replace(/^The /, '');

// The regions in order, each with its zones and the levels it covers.
const AREAS = REGIONS.map((r, i) => {
  const zones = ZONES.filter((z) => z.region === r.id);
  return { ...r, zones, opens: Math.min(...zones.map((z) => z.level)), ...REGION_MAP[r.id], index: i };
});
AREAS.forEach((r, i) => { r.levels = AREAS[i + 1] ? `Levels ${r.opens} to ${AREAS[i + 1].opens - 1}` : `From level ${r.opens}`; });
const AREA_BY_ID = Object.fromEntries(AREAS.map((r) => [r.id, r]));
const regionOpen = (hero, r) => hero.level >= r.opens;
// each region's dungeons, in the order they open; where a dungeon's door is on the map
const RUNS_IN = Object.fromEntries(REGIONS.map((r) => [r.id, DUNGEONS.filter((d) => ZONE_BY_ID[d.zone].region === r.id).sort((a, b) => a.level - b.level)]));
const doorAt = (d) => RUN_SPOTS[d.id];
const KIND_ICON = { fight: 'fight', trap: 'trap', treasure: 'chest', shrine: 'shrine', boss: 'skull' };
const KIND_NAME = { fight: 'a fight', trap: 'a trap', treasure: 'treasure', shrine: 'a shrine' };

// The road: the zones on it in order, as smooth legs through every spot (a Catmull-Rom curve written as cubic
// segments, as in Tavernborn), and a short spur to each zone off it.
const ROAD = ZONES.filter((z) => !SPOTS[z.id].spur).map((z) => z.id);
const ROAD_INDEX = Object.fromEntries(ROAD.map((id, i) => [id, i]));
function roadLeg(i) {
  const at = (j) => SPOTS[ROAD[Math.max(0, Math.min(ROAD.length - 1, j))]];
  const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
  const c1 = [p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6];
  const c2 = [p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6];
  return `M${p1.x} ${p1.y} C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2.x} ${p2.y}`;
}
const LEGS = ROAD.slice(1).map((_, i) => roadLeg(i));
const SPURS = Object.fromEntries(ZONES.filter((z) => SPOTS[z.id].spur).map((z) => {
  const s = SPOTS[z.id], f = SPOTS[s.spur];
  return [z.id, `M${f.x} ${f.y} Q${((f.x + s.x) / 2).toFixed(1)} ${(Math.max(f.y, s.y) + 14).toFixed(1)} ${s.x} ${s.y}`];
}));

// The land, drawn under the road: each region's own marks, whether it is open or not (fog covers a locked one).
function terrain() {
  const stop = (offset, color, opacity) => svg('stop', { offset, 'stop-color': color, 'stop-opacity': opacity });
  const p = (cls, d, more = {}) => svg('path', { class: cls, d, ...more });
  // the Unmapped Vale's survey grid, every 16 units, kept inside the Vale
  let grid = '';
  for (let x = 160; x <= MAP_W; x += 16) grid += `M${x} 130V275`;
  for (let y = 140; y <= 275; y += 16) grid += `M150 ${y}H${MAP_W}`;
  return svg('g', { class: 'terrain', 'aria-hidden': 'true' },
    svg('defs', {},
      svg('filter', { id: 'fog', x: '-20%', y: '-20%', width: '140%', height: '140%' }, svg('feGaussianBlur', { stdDeviation: 6 })),
      svg('filter', { id: 'soft', x: '-20%', y: '-20%', width: '140%', height: '140%' }, svg('feGaussianBlur', { stdDeviation: 3 })),
      svg('radialGradient', { id: 'burn', r: '75%' }, stop('0.7', '#8a6a3a', '0'), stop('1', '#5a3c18', '0.45')),
      svg('radialGradient', { id: 'seal' }, stop('0', '#ffb35a', '0.85'), stop('1', '#ffb35a', '0')),
      svg('radialGradient', { id: 'ember' }, stop('0', '#c0603a', '0.45'), stop('1', '#8a6a5a', '0')),
      svg('radialGradient', { id: 'unmade', cx: '1', cy: '0', r: '0.9' }, stop('0', '#ffffff', '0.95'), stop('0.6', '#ffffff', '0.4'), stop('1', '#ffffff', '0')),
      svg('clipPath', { id: 'vale-clip' }, svg('path', { d: REGION_MAP.vale.area }))),
    // the Frostmarch's snow and the Threshold's grey stone, as washes of colour
    p('wash snow', REGION_MAP.frostmarch.area, { filter: 'url(#soft)' }),
    p('wash stone', REGION_MAP.threshold.area, { filter: 'url(#soft)' }),
    // the Old Realm: Millbrook's fields, Thornwood's trees, the river through the Ford, the quarry's cuts, the marsh,
    // Emberfall's ash and broken columns
    p('fields', 'M62 449l24 -5l2 11l-24 5z M92 442l20 -4l2 10l-20 4z M118 446h18v9h-18z M68 430l18 -4l2 8l-18 4z'),
    p('trees', 'M150 465l5 -11l5 11z M158 473l5 -11l5 11z M144 477l4 -9l4 9z M204 465l5 -11l5 11z M212 473l5 -11l5 11z M220 463l4 -9l4 9z M226 477l4 -9l4 9z'),
    p('river', 'M340 427 C316 434 292 446 270 463 C252 477 244 497 238 530'),
    p('river-glint', 'M326 432 l-8 3 M286 451 l-8 5 M250 494 l-3 7'),
    p('quarry', 'M258 354h20 M261 360h16 M264 366h12 M267 372h8 M255 350l14 26'),
    svg('ellipse', { class: 'bog', cx: 222, cy: 415, rx: 28, ry: 10, filter: 'url(#soft)' }),
    p('reeds', 'M178 411v-7 M181 411v-10 M184 411v-6 M252 415v-7 M255 415v-10 M258 415v-6'),
    svg('ellipse', { cx: 146, cy: 387, rx: 30, ry: 16, fill: 'url(#ember)' }),
    p('ruins', 'M112 387v-10 M117 387v-14 M122 387v-6 M108 387h18 M170 387v-8 M175 387v-12 M167 387h12'),
    // the Frostmarch: the hills along its north edge, the Frostbound Vault's door, Hollowpine's pines, the barrows
    p('peaks', 'M104 240l14 -22l14 22z M124 242l18 -28l18 28z'),
    p('caps', 'M114 224l4 -6l4 6z M137 220l5 -6l5 6z'),
    p('vault', 'M22 332q20 -28 40 0z'),
    p('vault-door', 'M38 332v-8a4 4 0 0 1 8 0v8z'),
    p('pines', 'M126 278l5 -12l5 12z M134 284l5 -12l5 12z M120 288l5 -11l5 11z M188 270l5 -12l5 12z M196 276l5 -12l5 12z M190 284l4 -10l4 10z'),
    p('mounds', 'M266 322q9 -12 18 0z M280 316q8 -10 16 0z M212 324q8 -10 16 0z'),
    // the Unmapped Vale: the survey grid, Stillwater's lakes, a surveyor's stake and its flag at the Margins
    p('grid', grid, { 'clip-path': 'url(#vale-clip)' }),
    svg('ellipse', { class: 'lake', cx: 248, cy: 192, rx: 18, ry: 7 }),
    svg('ellipse', { class: 'lake', cx: 186, cy: 230, rx: 11, ry: 5 }),
    p('stake', 'M322 222v-16'),
    p('flag', 'M322 206l9 3l-9 3z'),
    p('contour', 'M262 262q24 -14 46 -6q16 5 32 -2'),
    // the Threshold: the broken peaks, the seal glowing at their foot below the Watch, and the Unmade Country fading
    // to blank parchment, its hills half drawn
    p('peaks', 'M0 150l12 -20l6 6l10 -24l9 12l5 -4l12 26z M54 150l12 -16l8 8l6 -14l14 22z M222 132l14 -22l5 5l8 -15l10 18l4 -3l12 17z'),
    p('caps', 'M24 118l4 -6l3 3z M78 130l4 -6l3 4z M246 104l4 -8l4 5z'),
    svg('ellipse', { cx: 186, cy: 140, rx: 30, ry: 9, fill: 'url(#seal)' }),
    svg('rect', { x: 150, y: 0, width: 190, height: 150, fill: 'url(#unmade)' }),
    p('unfinished', 'M214 54q18 -26 36 0 M290 40q16 -22 32 0 M302 104q10 -10 4 -22q-6 -10 6 -20'),
    p('unfinished half', 'M232 48q8 -12 18 6'),
    svg('rect', { x: 0, y: 0, width: MAP_W, height: MAP_H, fill: 'url(#burn)' }));
}

// A compass rose in the top left corner.
const compass = () => svg('g', { class: 'compass', transform: 'translate(24 34)', 'aria-hidden': 'true' },
  svg('circle', { r: 13 }),
  svg('path', { class: 'needle', d: 'M0 -11l3.5 11l-3.5 11l-3.5 -11z' }),
  svg('path', { class: 'needle-n', d: 'M0 -11l3.5 11h-7z' }),
  words('text', { y: -16, class: 'compass-n' }, 'N'));

// The padlock drawn on the map (the same shape as icons.js's lock).
const mapLock = (transform) => svg('g', { class: 'map-lock', transform },
  svg('rect', { x: 5, y: 11, width: 14, height: 10, rx: 2 }), svg('path', { d: 'M8 11V8C8 5.5 9.8 4 12 4C14.2 4 16 5.5 16 8V11' }));

// The little drawings of the places that are not zones: a cluster of roofs, and the keep's tower.
const PLACE_ART = {
  town: 'M-14 6v-9l6 -6l6 6v9z M-2 6v-12l7 -7l7 7v12z M-11 6v-4h3v4 M3 6v-5h4v5',
  keep: 'M-9 8v-16h4v3h3v-3h4v3h3v-3h4v16z M-2 8v-5a2 2 0 0 1 4 0v5 M0 -8v-7l7 2.5l-7 2.5',
};

// A spot's name, placed below, above, left or right of its dot.
function spotLabel(name, where, r) {
  const at = { below: { x: 0, y: r + 12 }, above: { x: 0, y: -r - 5 }, left: { x: -r - 4, y: 4, 'text-anchor': 'end' }, right: { x: r + 4, y: 4, 'text-anchor': 'start' } }[where ?? 'below'];
  return words('text', { class: 'map-name', ...at }, name);
}

export function mountMap(section, app) {
  // the line at the top: what the hero is doing, and "Quest again" at camp
  const nowMark = el('span', { className: 'now-mark' }); // the kind of adventure: a round dot, or a dungeon's door
  const nowName = el('span');
  const nowTitle = el('strong', {}, nowMark, nowName);
  const nowLine = el('span');
  const nowBar = bar('thin');
  const nowAct = el('div', { className: 'now-act' });
  const now = el('div', { className: 'now' }, el('div', { className: 'now-text' }, nowTitle, nowLine), nowAct, nowBar);

  // the map, with the hero's sprite laid over it
  const walkCanvas = el('canvas', { attrs: { 'aria-hidden': 'true' } });
  const walker = el('div', { className: 'map-walker', hidden: true }, walkCanvas);
  const walkView = new SpriteView(walkCanvas, { stageW: 64, stageH: 64, ground: 1, scale: 1 });
  const frame = el('div', { className: 'map-frame' }, walker);

  // the hero at work, and the session's numbers; in a run, the room under way and the rooms in order
  const scene = makeScene({ label: 'The hero at work' });
  const runScene = makeRunScene();
  const runBox = el('div', { className: 'run-box' });
  const where = el('div', { className: 'scene-label' });
  const task = el('span');
  const beatBar = bar('thin');
  const rates = el('p', { className: 'sub' });
  const levelLine = el('div', { className: 'split' });
  const xpBar = bar('xp');
  const nextRoll = el('p', { className: 'sub' });
  section.append(
    el('div', { className: 'pad map-top' }, now, frame),
    el('div', { className: 'scene-wrap' }, scene.node, runScene.node, where, el('div', { className: 'scene-task' }, task, beatBar)),
    el('div', { className: 'pad' }, el('div', { className: 'card' }, runBox, levelLine, xpBar, rates, nextRoll)));

  let picked = null; // the card on show: { region, zone } or { place }
  const sheet = makeSheet({ label: 'Region', onClose: () => { picked = null; redraw(); } });
  let save = null;
  let mapKey = '';
  let sheetKey = '';
  let nowKey = '';
  let svgNow = null;
  let legPaths = []; // the road's legs as unseen paths, for walking the sprite along them
  let spurPaths = {};

  function openCard(pick) {
    picked = pick;
    sheetKey = '';
    sheet.show((body) => fillCard(body));
    redraw();
  }

  // ----- the map -----
  function draw(hero, a) {
    const map = svg('svg', { viewBox: `0 0 ${MAP_W} ${MAP_H}`, class: 'worldmap', role: 'group', 'aria-label': 'World map' });
    map.append(terrain());
    // open regions are washed in their colour
    for (const r of AREAS) if (regionOpen(hero, r)) map.append(svg('path', { class: 'tint', d: r.area, fill: r.color, filter: 'url(#soft)' }));
    // the road, solid as far as it is open
    const lastOpen = ROAD.reduce((n, id, i) => (zoneOpen(hero, ZONE_BY_ID[id]) ? i : n), 0);
    const roadD = LEGS.join(' ');
    map.append(
      svg('rect', { x: 3, y: 3, width: MAP_W - 6, height: MAP_H - 6, rx: 10, class: 'map-edge' }),
      svg('path', { d: roadD, class: 'road-bed' }),
      ...Object.values(SPURS).map((d) => svg('path', { d, class: 'road-bed' })),
      svg('path', { d: roadD, class: 'road' }),
      ...Object.values(SPURS).map((d) => svg('path', { d, class: 'road spur' })),
      svg('path', { d: LEGS.slice(0, lastOpen).join(' '), class: 'road-done' }),
      ...Object.entries(SPURS).filter(([id]) => zoneOpen(hero, ZONE_BY_ID[id])).map(([, d]) => svg('path', { d, class: 'road-done' })));
    legPaths = LEGS.map((d) => svg('path', { d, fill: 'none', stroke: 'none' }));
    spurPaths = Object.fromEntries(Object.entries(SPURS).map(([id, d]) => [id, svg('path', { d, fill: 'none', stroke: 'none' })]));
    map.append(svg('g', { 'aria-hidden': 'true' }, legPaths, Object.values(spurPaths)));

    // fog over the regions not reached yet, each with a padlock and the level it opens at
    for (const r of AREAS.filter((x) => !regionOpen(hero, x))) {
      const fog = svg('g', { class: 'fogged', role: 'button', tabindex: 0, 'aria-label': `${r.name}, opens at level ${r.opens}` },
        svg('path', { class: 'fog', d: r.area, filter: 'url(#fog)' }),
        svg('g', { transform: `translate(${r.lock.x} ${r.lock.y})` },
          svg('circle', { r: 15, class: 'lock-disc' }), mapLock('translate(-8.4 -9.2) scale(0.7)'),
          words('text', { y: 28, class: 'lock-level' }, `Level ${r.opens}`)));
      tappable(fog, () => openCard({ region: r.id }));
      map.append(fog);
    }
    // the dotted tracks from each zone to its dungeons, under the dots
    const runsOpen = AREAS.filter((x) => regionOpen(hero, x)).flatMap((r) => RUNS_IN[r.id]);
    map.append(svg('g', { 'aria-hidden': 'true' }, runsOpen.map((d) => {
      const z = SPOTS[d.zone], at = doorAt(d);
      return svg('path', { class: 'tie' + (hero.level >= d.level ? '' : ' shut'), d: `M${z.x} ${z.y} L${at.x} ${at.y}` });
    })));
    // the zones of open regions
    for (const r of AREAS.filter((x) => regionOpen(hero, x))) {
      for (const z of r.zones) {
        const s = SPOTS[z.id];
        const open = zoneOpen(hero, z);
        const here = z.id === a.zone;
        const chosen = picked?.zone === z.id;
        const state = here ? 'here' : open ? 'open' : 'locked';
        const node = svg('g', {
          transform: `translate(${s.x} ${s.y})`, class: `spot ${state}${z.id === 'gilded_ossuary' ? ' gilded' : ''}`,
          role: 'button', tabindex: 0, style: `--region: ${r.color}`,
          'aria-label': `${z.name}, from level ${z.level}${here ? (a.kind === 'quest' ? ', questing here' : ', at camp here') : open ? '' : ', locked'}`,
        },
          svg('circle', { r: 22, class: 'hit' }),
          here ? svg('circle', { r: 11, class: 'pulse' }) : null,
          svg('circle', { r: 11, class: 'dot' }),
          chosen ? svg('circle', { r: 16, class: 'ring' }) : null,
          open ? words('text', { y: 3.6, class: 'map-num' }, String(z.level)) : mapLock('translate(-6.6 -7.2) scale(0.55)'),
          spotLabel(plain(z.name), s.label, 11));
        tappable(node, () => openCard({ region: r.id, zone: z.id }));
        map.append(node);
      }
    }
    // the dungeons: a door each, tapped to open its run card, with the chance (or the level it opens at) under it
    for (const d of runsOpen) {
      const at = doorAt(d), open = hero.level >= d.level;
      const inside = a.kind === 'run' && a.run === d.id;
      const chance = Math.round(clearChance(hero, d) * 100);
      const node = svg('g', {
        transform: `translate(${at.x} ${at.y})`, class: `site door${open ? '' : ' shut'}${inside ? ' inside' : ''}`, role: 'button', tabindex: 0,
        'aria-label': `${d.name}, a dungeon, ${open ? `${chance}% to clear` : `opens at level ${d.level}`}${inside ? `, ${hero.name} is inside` : ''}`,
      },
        svg('circle', { r: 22, class: 'hit' }),
        picked?.run === d.id ? svg('circle', { r: 17, cy: -2, class: 'ring' }) : null,
        svg('path', { class: 'arch', d: 'M-8 7V-3a8 8 0 0 1 16 0V7z' }),
        svg('path', { class: 'step', d: 'M-10 7h20' }),
        words('text', at.label === 'left' ? { x: -12, y: 4, class: 'door-odds left' } : { y: 19, class: 'door-odds' }, inside ? 'Inside' : open ? `${chance}%` : `Lv ${d.level}`));
      tappable(node, () => openCard({ region: ZONE_BY_ID[d.zone].region, zone: d.zone, run: d.id }));
      map.append(node);
    }
    // the town and the keep
    for (const pl of PLACES) {
      const node = svg('g', { transform: `translate(${pl.x} ${pl.y})`, class: 'spot place', role: 'button', tabindex: 0, 'aria-label': pl.name },
        svg('circle', { r: 22, class: 'hit' }),
        svg('path', { d: PLACE_ART[pl.id], class: 'place-art' }),
        picked?.place === pl.id ? svg('circle', { r: 17, class: 'ring' }) : null,
        spotLabel(pl.name, pl.label, 10));
      tappable(node, () => openCard({ place: pl.id }));
      map.append(node);
    }
    // the regions' names, then the compass
    for (const r of AREAS) {
      const name = r.name.toUpperCase(), cut = name.lastIndexOf(' ');
      const lines = r.title.wrap ? [name.slice(0, cut), name.slice(cut + 1)] : [name];
      map.append(svg('text', { class: 'region-name' + (regionOpen(hero, r) ? '' : ' dim') },
        lines.map((line, i) => words('tspan', { x: r.title.x, y: r.title.y + i * 11 }, line))));
    }
    map.append(compass());
    return map;
  }

  function tappable(node, go) {
    node.addEventListener('click', go);
    node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  }

  // ----- the region card -----
  function fillCard(body) {
    const hero = save.hero, a = save.activity;
    if (picked?.place) {
      const pl = PLACES.find((x) => x.id === picked.place);
      put(body,
        pl.id === 'town' ? strip('fields', 'Millbrook') : null,
        el('div', { className: 'card-head' }, el('h2', { textContent: pl.name }), el('p', { className: 'thread', textContent: pl.text })),
        el('p', { className: 'sub later', textContent: 'Opens in a later update.' }));
      return;
    }
    if (picked?.run) return runCard(body, DUNGEON_BY_ID[picked.run]);
    const r = AREA_BY_ID[picked.region];
    const open = regionOpen(hero, r);
    const head = el('div', { className: 'card-head' },
      el('h2', { textContent: r.name }), el('p', { className: 'levels', textContent: r.levels }), el('p', { className: 'thread', textContent: r.thread }));
    if (!open) {
      put(body, strip(r.zones[0].backdrop, null, true), head,
        el('p', { className: 'locked-note' }, icon('lock'), el('span', { textContent: `Opens at level ${r.opens}. ${hero.name} is level ${hero.level}.` })));
      return;
    }
    const zone = ZONE_BY_ID[picked.zone] ?? r.zones.find((z) => z.id === a.zone) ?? r.zones[0];
    const runs = RUNS_IN[r.id];
    put(body, strip(zone.backdrop, zone.name), head,
      part('Questing', el('span', { className: 'qmark' }), el('div', { className: 'zone-rows' }, r.zones.map((z) => zoneRow(z, z.id === zone.id)))),
      part('Dungeons', icon('door', 'icon dmark'), runs.length ? el('div', { className: 'run-rows' }, runs.map((d) => runRow(d))) : later('The dungeons here open in a later update.')),
      part('Raids', icon('banner', 'icon rmark'), later('The raids open in a later update.')));
    body.style.setProperty('--region', r.color);
  }

  // A section of a region's card: one kind of adventure under its own mark.
  const part = (title, mark, ...content) => el('section', { className: 'card-part' }, el('h3', {}, mark, el('span', { textContent: title })), ...content);
  const later = (text) => el('p', { className: 'sub later', textContent: text });

  function strip(backdrop, caption, fogged = false) {
    return el('div', { className: 'strip' + (fogged ? ' fogged' : '') }, stillScene(backdrop),
      caption ? el('span', { className: 'strip-name', textContent: caption }) : null);
  }

  function zoneRow(z, chosen) {
    const hero = save.hero, a = save.activity;
    const open = zoneOpen(hero, z);
    const here = z.id === a.zone;
    const questing = a.kind === 'quest';
    const tag = here ? el('em', { textContent: questing ? 'Questing' : 'Camp' }) : open ? null : el('span', { className: 'lv', textContent: `Level ${z.level}` });
    // the zone's round dot, as on the map: the level it opens at, or a padlock
    const dot = el('span', { className: 'qdot' + (open ? '' : ' shut') + (z.id === 'gilded_ossuary' ? ' gilded' : '') }, open ? String(z.level) : icon('lock', ''));
    const head = el('button', { type: 'button', className: 'zone-head', attrs: { 'aria-expanded': String(chosen) },
      onclick: () => { picked = { region: z.region, zone: z.id }; sheet.refresh(fillCard); redraw(); } },
    dot, el('span', { className: 'name', textContent: z.name }), tag);
    const row = el('div', { className: 'zone-row' + (here ? ' here' : '') + (open ? '' : ' locked') + (chosen ? ' open' : '') }, head);
    if (!chosen) return row;
    const go = () => { sheet.hide(); app.quest(z.id); };
    const running = a.kind === 'run';
    row.append(el('div', { className: 'zone-more' },
      el('p', { className: 'blurb', textContent: z.blurb }),
      open ? el('p', { className: 'sub', textContent: `${num(xpRate(hero, z))} XP and ${num(goldRate(hero, z))} gold an hour; about ${Math.round(dropChance(hero, z) * 30 * 10) / 10} finds an hour.` }) : null,
      !open ? el('p', { className: 'locked-note' }, icon('lock'), el('span', { textContent: `Opens at level ${z.level}.` }))
        : running ? btn(`${hero.name} is in ${DUNGEON_BY_ID[a.run].name.replace(/^The /, 'the ')}`, null, 'btn wide', { disabled: true })
          : here && questing ? btn(`${hero.name} is questing here`, null, 'btn wide', { disabled: true })
            : btn(here ? 'Quest again here' : 'Quest here', go, 'btn primary wide')));
    return row;
  }

  // A dungeon's row in its region's card: its door, its name, where it is and how long, and the chance to clear it
  // (or the level it opens at). It opens the run card.
  function runRow(d) {
    const hero = save.hero, a = save.activity, open = hero.level >= d.level;
    const inside = a.kind === 'run' && a.run === d.id;
    return el('button', { type: 'button', className: 'run-row' + (open ? '' : ' locked') + (inside ? ' inside' : ''),
      onclick: () => { picked = { region: ZONE_BY_ID[d.zone].region, zone: d.zone, run: d.id }; sheet.refresh(fillCard); sheet.toTop(); redraw(); } },
    icon('door', 'icon dmark'),
    el('span', { className: 'run-text' }, el('span', { className: 'name', textContent: d.name }),
      el('span', { className: 'where', textContent: `${plain(ZONE_BY_ID[d.zone].name)} · ${d.rooms.length} rooms and a boss` })),
    inside ? el('em', { textContent: 'Inside' })
      : open ? el('span', { className: 'odds-small', textContent: `${Math.round(clearChance(hero, d) * 100)}%` })
        : el('span', { className: 'lv' }, icon('lock'), `Level ${d.level}`));
  }

  // ----- the run card -----
  function runCard(body, d) {
    const hero = save.hero, a = save.activity, zone = ZONE_BY_ID[d.zone];
    const power = runPower(hero);
    const chance = clearChance(hero, d, power);
    const blocked = runBlocked(save, d);
    const rooms = roomsOf(d);
    const pay = runPay(d, hero);
    const who = answers(hero, d);
    const cls = CLASSES[hero.cls].name;
    const matchup = d.traits.map((t) => (who[t] === 'class' ? `${cls} answers ${t}` : who[t] === 'escort' ? `the Warden escort answers ${t}` : `nobody answers ${t}`));
    const sentence = (list) => (list.length === 1 ? list[0] : `${list.slice(0, -1).join(', ')}; ${list.at(-1)}`);
    const lucky = isLucky(hero) ? ' (with Halfling luck)' : '';
    const minutes = Math.round(runSeconds(d, power) / 60);
    const inside = a.kind === 'run' && a.run === d.id;
    const back = btn(`‹ ${ZONE_BY_ID[d.zone].name}`, () => { picked = { region: zone.region, zone: zone.id }; sheet.refresh(fillCard); sheet.toTop(); redraw(); }, 'btn small back');
    const go = () => { sheet.hide(); app.run(d.id); };
    const injuries = hero.injuries;
    const risk = `A failed fight or boss hurts the hero ${Math.round(INJURY_ON_FAIL * 100)}% of the time, a failed trap always (less with surplus power, a Dwarf or a Squire, never below half). ` +
      (injuries ? `${hero.name} has ${injuries === 1 ? 'one injury' : 'two injuries'}; two, and the hero must rest six hours.` : `${hero.name} is unhurt; two injuries, and the hero must rest six hours.`);
    put(body,
      el('div', { className: 'strip' }, stillRun(d), el('span', { className: 'strip-name', textContent: d.name })),
      el('div', { className: 'card-head' }, back,
        el('h2', { textContent: d.name }),
        el('p', { className: 'levels', textContent: `Level ${d.level} · ${d.rooms.length} rooms and a boss · about ${minutes} minutes${isBeaten(save, d) ? ' · beaten' : ''}` }),
        el('p', { className: 'thread', textContent: d.blurb })),
      hero.level >= d.level ? el('p', { className: 'odds' }, `${Math.round(chance * 100)}%`, el('small', { textContent: `to clear${lucky}` })) : null,
      el('p', { className: 'matchup', textContent: `Traits: ${d.traits.join(' and ')}. ${sentence(matchup).replace(/^./, (c) => c.toUpperCase())}.` }),
      el('ol', { className: 'room-list' },
        d.rooms.map((room) => el('li', {}, `${room.name[0].toUpperCase()}${room.name.slice(1)} `, el('span', { textContent: `(${KIND_NAME[room.kind]})` }))),
        el('li', { className: 'boss' }, icon('skull'), ` The boss: ${bossLabel(save, d)}`)),
      el('p', { className: 'sub', textContent: `A clear pays ${num(pay.xp)} XP, ${num(pay.gold)} gold, ${d.drops} finds (a tier better than questing in ${zone.name.replace(/^The /, 'the ')}) and ${pay.renown} renown. ` +
        `The fights bank ${Math.round(ROOM_SHARE * 100)}% of the XP and gold as they go, and a failed run keeps what was banked. Afterwards ${hero.name} quests in ${ZONE_BY_ID[a.zone].name.replace(/^The /, 'the ')} for the rest of the eight hours.` }),
      el('p', { className: 'sub' + (injuries ? ' hurt' : ''), textContent: risk }),
      inside ? btn(`${hero.name} is in there now`, null, 'btn wide', { disabled: true })
        : blocked ? btn(blocked, null, 'btn wide', { disabled: true })
          : btn(a.kind === 'quest' ? 'Go in (the eight hours start again)' : 'Go in', go, 'btn primary wide'),
      injuries && a.kind !== 'run' && a.kind !== 'rest' ? btn(`Rest ${injuries >= 2 ? 'six' : 'four'} hours first`, () => { sheet.hide(); app.rest(); }, 'btn wide') : null);
  }

  // ----- the hero on the map -----
  // Standing on their zone's dot; when the zone changes while the map is on screen, walking the road there.
  let shownZone = null;
  let trip = null; // { legs: [{ path, rev, len }], total, t0, ms }
  let pose = '';
  function setPose(hero, facing, still) {
    const want = `${gearKey(hero)}|${facing}|${still}`;
    if (want === pose) return;
    pose = want;
    walkView.set({ look: lookOf(hero), anim: 'walk', facing, still });
  }
  function toPixels(pt) {
    const box = svgNow.getBoundingClientRect(), f = frame.getBoundingClientRect();
    return [box.left - f.left + (pt.x / MAP_W) * box.width, box.top - f.top + (pt.y / MAP_H) * box.height];
  }
  function stand(at) {
    const [x, y] = toPixels(at);
    walker.style.left = `${x}px`;
    walker.style.top = `${y}px`;
  }
  // the road from one zone to another: along the spur to the road if starting off it, along the road, out along a spur
  function route(from, to) {
    const legs = [];
    const onRoad = (id) => ROAD_INDEX[id] ?? ROAD_INDEX[SPOTS[id].spur];
    if (SPOTS[from].spur) legs.push({ path: spurPaths[from], rev: true });
    const i = onRoad(from), j = onRoad(to);
    for (let k = i; k !== j; k += j > i ? 1 : -1) legs.push({ path: legPaths[Math.min(k, k + (j > i ? 1 : -1))], rev: j < i });
    if (SPOTS[to].spur) legs.push({ path: spurPaths[to], rev: false });
    for (const l of legs) l.len = l.path.getTotalLength();
    return legs;
  }
  function walkTo(from, to) {
    const legs = route(from, to);
    const total = legs.reduce((n, l) => n + l.len, 0);
    trip = { legs, total, t0: performance.now(), ms: Math.min(6000, Math.max(1500, total * 9)) };
    requestAnimationFrame(stepTrip);
  }
  function pointOn(d) {
    for (const l of trip.legs) {
      if (d <= l.len) {
        const at = (x) => l.path.getPointAtLength(l.rev ? l.len - x : x);
        return [at(d), at(Math.min(l.len, d + 2)), at(Math.max(0, d - 2))];
      }
      d -= l.len;
    }
    return null;
  }
  function stepTrip(t) {
    if (!trip || !svgNow) return;
    const share = Math.min(1, (t - trip.t0) / trip.ms);
    const found = pointOn(share * trip.total);
    if (share >= 1 || !found) { trip = null; rest(); return; }
    const [pt, ahead, behind] = found;
    const dx = ahead.x - behind.x, dy = ahead.y - behind.y;
    const facing = Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 'up' : 'down') : dx < 0 ? 'left' : 'right';
    setPose(save.hero, facing, false);
    stand(pt);
    requestAnimationFrame(stepTrip);
  }
  // where the hero is on the map: their zone, or a dungeon's door while in a run
  const mapZone = (a) => (a.kind === 'run' ? DUNGEON_BY_ID[a.run].zone : a.zone);
  function rest() {
    const a = save.activity;
    const at = a.kind === 'run' ? doorAt(DUNGEON_BY_ID[a.run]) : SPOTS[a.zone];
    setPose(save.hero, 'down', true);
    stand({ x: at.x, y: at.y + 7 });
  }
  function placeWalker() {
    const a = save.activity, zone = mapZone(a);
    const visible = !section.hidden && svgNow && svgNow.getBoundingClientRect().width > 0;
    walker.hidden = !visible;
    if (!visible) { trip = null; shownZone = zone; return; }
    if (zone !== shownZone) {
      const from = shownZone;
      shownZone = zone;
      if (from && !document.hidden) { walkTo(from, zone); return; }
      trip = null;
    }
    if (!trip) rest();
  }
  new ResizeObserver(() => { if (save && !trip) placeWalker(); }).observe(frame);

  function redraw() {
    if (!save) return;
    mapKey = '';
    update(save);
  }

  function update(next) {
    save = next;
    const hero = save.hero, a = save.activity, zone = ZONE_BY_ID[a.zone];
    const questing = a.kind === 'quest', running = a.kind === 'run', resting = a.kind === 'rest';
    const d = running ? DUNGEON_BY_ID[a.run] : null;
    const rooms = d ? roomsOf(d) : [], room = rooms[a.room];

    // the line at the top
    if (running) {
      const total = a.share * (d.rooms.length + 2);
      const done = rooms.slice(0, a.room).reduce((n, r) => n + roomSeconds(a.share, r), 0) + a.elapsed;
      setText(nowName, d.name);
      setText(nowLine, `Room ${a.room + 1} of ${rooms.length}, ${room.kind === 'boss' ? 'the boss' : room.name}. ${shortTime(total - done)} left of the run.`);
      nowBar.set(done / total);
    } else if (resting) {
      setText(nowName, `Resting near ${zone.name.replace(/^The /, 'the ')}`);
      setText(nowLine, `${shortTime(a.restFor - a.elapsed)} left, then ${a.restFor >= restSeconds(hero, 2) && hero.injuries >= 2 ? 'both injuries are' : 'one injury is'} healed.`);
      nowBar.set(a.elapsed / a.restFor);
    } else {
      setText(nowName, zone.name);
      setText(nowLine, questing ? `Questing, ${shortTime(SESSION - a.secs)} left of eight hours` : 'At camp. The eight hours are done.');
      nowBar.set(a.secs / SESSION);
    }
    nowBar.hidden = a.kind === 'camp';
    const nk = `${a.kind}|${a.zone}|${hero.injuries}`;
    if (nk !== nowKey) {
      nowKey = nk;
      const restBtn = hero.injuries && (questing || a.kind === 'camp') ? btn('Rest', () => app.rest(), 'btn') : null;
      put(nowAct, restBtn, a.kind === 'camp' ? btn('Quest again', () => app.quest(zone.id), 'btn primary') : null);
      now.classList.toggle('camp', a.kind === 'camp');
      put(nowMark, running ? icon('door', 'icon dmark') : el('span', { className: 'qmark' }));
      now.style.setProperty('--region', AREA_BY_ID[zone.region].color);
    }

    // the map
    const key = `${hero.level}|${a.zone}|${a.kind}|${a.run ?? ''}|${hero.injuries}|${picked?.region ?? ''}|${picked?.zone ?? ''}|${picked?.place ?? ''}|${picked?.run ?? ''}`;
    if (key !== mapKey) {
      mapKey = key;
      svgNow?.remove();
      svgNow = draw(hero, a);
      frame.prepend(svgNow);
    }
    placeWalker();

    // the card, while it is open
    if (sheet.open && key !== sheetKey) { sheetKey = key; sheet.refresh(fillCard); }

    // the scene and the numbers
    scene.node.hidden = running;
    runScene.node.hidden = !running;
    if (running) {
      runScene.update({ d, room, trait: a.traits[a.room], hero, look: lookOf(hero), key: gearKey(hero) });
      setText(where, `${room.name[0].toUpperCase()}${room.name.slice(1)}`); // the boss's room is named, never the boss
      const boss = bossLabel(save, d);
      setText(task, { fight: `Fighting through ${room.name}`, trap: `Getting past ${room.name}`, treasure: `Searching ${room.name}`,
        shrine: `At ${room.name}`, boss: `Facing ${boss}` }[room.kind]);
      beatBar.hidden = false;
      beatBar.set(a.elapsed / roomSeconds(a.share, room));
    } else {
      scene.update({ backdrop: zone.backdrop, walking: questing, camp: !questing, sit: resting, look: lookOf(hero), key: gearKey(hero) });
      setText(where, zone.name);
      setText(task, questing ? zone.tasks[a.task] ?? zone.tasks[0] : resting ? `${hero.name} is resting by the fire.` : `${hero.name} is at camp, waiting for word.`);
      beatBar.hidden = !questing && !resting;
      beatBar.set(resting ? a.elapsed / a.restFor : a.beat / BEAT);
    }
    runBox.hidden = !running;
    if (running) drawRunBox(hero, a, d, rooms);
    const need = xpToNext(hero.level);
    put(levelLine, el('span', { textContent: `Level ${hero.level}` }), el('span', { textContent: `${num(hero.xp)} / ${num(need)} XP` }));
    xpBar.set(hero.xp / need);
    if (running) {
      const b = a.bank;
      setText(rates, `Banked so far: ${num(b.xp)} XP, ${num(b.gold)} gold, ${b.finds} ${b.finds === 1 ? 'find' : 'finds'}. A failed room keeps it.`);
      setText(nextRoll, a.blessing ? `Blessed: ${BLESSING_TEXT[a.blessing]} for the rest of the run.` : `Then questing in ${zone.name.replace(/^The /, 'the ')} for the rest of the eight hours.`);
    } else if (resting) {
      setText(rates, `Resting heals: four hours for one injury, six for both. Then questing in ${zone.name.replace(/^The /, 'the ')} for whatever is left of the eight hours.`);
      setText(nextRoll, `${hero.injuries === 1 ? 'One injury' : `${hero.injuries} injuries`} now.`);
    } else {
      setText(rates, `${num(xpRate(hero, zone))} XP and ${num(goldRate(hero, zone))} gold an hour, a ${pct(dropChance(hero, zone))} chance of a find every two minutes.`);
      setText(nextRoll, questing ? `Next find roll in ${clockTime(BEAT - a.beat)}.` : 'Nothing is found at camp.');
    }
  }

  // The rooms in order (cleared, under way, ahead; the boss last) and the chance to clear the rest from here.
  let boxKey = '';
  function drawRunBox(hero, a, d, rooms) {
    const k = `${d.id}|${a.room}|${a.lucky}|${a.blessing}`;
    if (k === boxKey) return;
    boxKey = k;
    const known = a.traits.map((t) => t || null);
    const left = clearFrom(roomChances(d, a.power, answers(hero, d), known), isLucky(hero) && !a.lucky, a.room);
    put(runBox,
      el('div', { className: 'split' }, el('strong', { textContent: d.name }), el('span', { textContent: `${Math.round(left * 100)}% to clear from here` })),
      el('div', { className: 'rooms', attrs: { role: 'list', 'aria-label': 'The rooms' } }, rooms.map((r, i) => el('div', {
        className: `pip${i < a.room ? ' done' : i === a.room ? ' now' : ''}${r.kind === 'boss' ? ' boss' : ''}`,
        attrs: { role: 'listitem', 'aria-label': `${r.kind === 'boss' ? bossLabel(save, d) : r.name}${i < a.room ? ', cleared' : i === a.room ? ', under way' : ''}` },
      }, icon(i < a.room ? 'check' : KIND_ICON[r.kind])))));
  }

  return { update };
}
