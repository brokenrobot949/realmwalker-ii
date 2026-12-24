// The Map tab, the game's home screen (doc: "The map is the main screen"). From the top: one line on what the hero
// is doing (with "Quest again" at camp), the map with the hero standing on it in their own gear, then the hero at work
// in their zone's scene (or the room of a run) and the session's numbers.
// The map has two views. The world: four regions along one road, north at the top (positions in data/map.js), each
// zone's dot and each run's small mark; a region not reached lies under fog with a padlock and its opening level.
// Tapping an open region fills the map with its close-up (Rob's option C, step 3): every zone, dungeon, raid and place
// a marker a fingertip can hit, with its name and a run's chance; "World" goes back. The map opens on the close-up of
// the hero's region and follows the hero from region to region. Tapping a marker in a close-up slides up a card
// (js/ui/sheet.js): a zone opens its region's card, in sections (Questing: the zones with their round dots; Dungeons
// and Raids: each with its chance), a dungeon or raid its run card (the odds, who answers which trait, the approach,
// the rooms, the pay, the risk, and "Go in"), the town its temple.
// When the hero changes zone, their sprite walks the road to it; the walk is only shown, never waited on.
// The map is redrawn only when something on it changes (the level, the zone, the view, the card picked), so a tap is
// never lost to the once-a-second update.
// One mark for each kind of adventure wherever it shows: a round dot for questing, a door for a dungeon, a banner for
// a raid, a scroll for the campaign (step 4). Only the next chapter of the campaign is on the map (a scroll with its
// chance); every region's card lists its chapters: the finished ones to read again, the next one to play, and the
// later ones by number and level only (a chapter not reached never shows its story).
// Step 5: the far regions' dungeons and raids; a run cleared opens its Ascended tiers, picked on the run card (Normal,
// Ascended I to III: harder, a room deeper, richer); the Forgotten Beyond is a rift in the Threshold, its card telling
// the chance to come back whole and of a Mythic weapon, and while the hero is out there nothing on screen gives away
// how long the expedition will be.

import { SET_BY_RUN } from '../../data/sets.js';
import { firstName } from '../chronicle.js';
import { setLine, setAnswering, setAnswers, sigilsDrawn, allCarried, piecesToDraw } from '../sets.js';
import { ZONES, ZONE_BY_ID, REGIONS } from '../../data/zones.js';
import { RUNS, RUN_BY_ID } from '../../data/dungeons.js';
import { castOf } from '../../data/stories.js';
import { CLASSES } from '../../data/classes.js';
import { BLESSING_TEXT } from '../../data/story.js';
import { MAP_W, MAP_H, SPOTS, PLACES, REGION_MAP, RUN_SPOTS, CLOSE_UPS } from '../../data/map.js';
import { BEAT, SESSION, xpToNext, xpRate, goldRate, dropChance, bonuses, evolveOptions } from '../rules.js';
import { zoneOpen, runBlocked } from '../actions.js';
import { roomsOf, roomTime, heroRunSeconds, runSeconds, runPower, restSeconds, clearChance, clearFrom, roomChances, answers, isLucky, runPay, bossLabel, isBeaten, payZone,
  INJURY_ON_FAIL, ROOM_SHARE, APPROACHES, APPROACH_IDS, lootOf, chapterState, nextChapter, storyOf, ascend, playing, ascentsOf, tierOpen, canAscend,
  isEndless, ASCENDED, TIERS, mythicChance, MYTHIC_LOW, MYTHIC_HIGH, isWorldBoss, stirring, bossNow, clearWoundChance, campaignDone } from '../runs.js';
import { BOSS_BY_ID, WORLD_BOSS, WORLD_RUNS } from '../../data/bosses.js';
import { SpriteView } from '../sprite.js';
import { makeScene, stillScene } from './scene.js';
import { makeRunScene, stillRun } from './run-scene.js';
import { makeSheet } from './sheet.js';
import { templeCard } from './temple.js';
import { enchanterCard } from './enchanter.js';
import { shopCard, smithCard, tavernCard, townKey } from './town.js';
import { canCraft } from '../craft.js';
import { arenaCard, arenaKey, heraldPart, decreeStrip, ARENA_RUN, arenaRoom } from './arena.js';
import { winChance, woundChance, purseOf, foeName, isChampion } from '../arena.js';
import { ARENA } from '../../data/arena.js';
import { pointsToSpend, fxOf, SKILLS } from '../skills.js';
import { sealedSlots } from '../looks.js';
import { guildCard, alongPart } from './guild.js';
import { retireBlocked } from '../legacy.js';
import { waxed } from './seal.js';
import { awayNow, backNow, errandKey } from '../errands.js';
import { backTitle } from './errands.js';
import { holds, vowKey } from '../vows.js';
import { keepScene, buildingsPart, keepKey } from './stronghold.js';
import { keepMarkURL, keepStageOf, KEEP_MARK_SIZE } from './keep-px.js';
import { keepTotal } from '../stronghold.js';
import { KEEP_TEXT } from '../../data/stronghold.js';
import { COMPANIONS, GUILD_LEVEL } from '../../data/companions.js';
import { guildOpen, companionIn, rankOf, hireFee, companionNames } from '../guild.js';
import { rivalCard, rivalKey, duelRun, duelRoom } from './rival.js';
import { metRival, rivalFirst, rivalName, rivalLook, RECKONING_AT } from '../nemesis.js';
import { duelChance, rivalAway } from '../duel.js';
import { drawStill } from '../sprite.js';
import { icon, markOf, markClass, KMARK } from './icons.js';
import { DIG_SECONDS, mapKnown, mapSig } from '../treasure.js';
import { MAP_TEXT } from '../../data/treasures.js';
import { digLook, digStage } from './treasure.js';
import { el, put, btn, bar, num, compact, pct, setText, clockTime, countdown, lookOf, noPet, gearKey, partnerOf } from './dom.js';

const NS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, ...kids) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...kids.flat().filter(Boolean));
  return node;
};
const words = (tag, attrs, text) => { const t = svg(tag, attrs); t.textContent = text; return t; };
// "an Archmage", "an 8% chance", "an 11% chance"
const an = (name) => (/^([aeiou]|8|1[18](?!\d))/i.test(name) ? 'an ' : 'a ') + name;
// The hero's class and injuries, in words ("A Knight is hurt 8% less often."), or nothing when the class changes nothing.
function classRisk(hero) {
  const x = bonuses(hero).injury;
  return Math.abs(x - 1) < 0.005 ? '' : ` ${an(CLASSES[hero.cls].name).replace(/^a/, 'A')} is hurt ${Math.round(Math.abs(1 - x) * 100)}% ${x < 1 ? 'less' : 'more'} often.`;
}
// "Rest 4 hours first", "Rest 5.4 hours first": the rest this hero's injuries need (an Elf or a class that mends quickly
// rests less).
// The hero's class moves and capstones at work in runs (Phase 4, step 4), by name; what each does is on the Hero tab.
// Their passives are counted in the chance shown.
function movesLine(hero) {
  const fx = fxOf(hero);
  if (!fx.moves.length) return null;
  return el('p', { className: 'sub moves', textContent: `${hero.name}'s skills count in the chance, with ${fx.moves.length === 1 ? 'one move' : 'these moves'}: ${fx.moves.map((id) => SKILLS[id].name).join(', ')}.` });
}
const restLabel = (hero) => `Rest ${Math.round(restSeconds(hero, hero.injuries) / 360) / 10} hours first`;

const plain = (name) => name.replace(/^The /, '');
const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const inLine = (name) => name.replace(/^The /, 'the ');

// The regions in order, each with its zones and the levels it covers.
const AREAS = REGIONS.map((r, i) => {
  const zones = ZONES.filter((z) => z.region === r.id);
  return { ...r, zones, opens: Math.min(...zones.map((z) => z.level)), ...REGION_MAP[r.id], index: i };
});
AREAS.forEach((r, i) => { r.levels = AREAS[i + 1] ? `Levels ${r.opens} to ${AREAS[i + 1].opens - 1}` : `From level ${r.opens}`; });
const AREA_BY_ID = Object.fromEntries(AREAS.map((r) => [r.id, r]));
const regionOpen = (hero, r) => hero.level >= r.opens;
// each region's dungeons and raids, in the order they open
const RUNS_IN = Object.fromEntries(REGIONS.map((r) => [r.id, RUNS.filter((d) => d.type !== 'chapter' && ZONE_BY_ID[d.zone].region === r.id).sort((a, b) => a.level - b.level)]));
// and the campaign's chapters told in each region, in order
const chaptersIn = (hero, region) => storyOf(hero).chapters.filter((d) => ZONE_BY_ID[d.zone].region === region); // of the story this hero tells
const KIND_ICON = { fight: 'fight', trap: 'trap', treasure: 'chest', shrine: 'shrine', boss: 'skull' };
const KIND_NAME = { fight: 'a fight', trap: 'a trap', treasure: 'treasure', shrine: 'a shrine' };
const TYPE_NAME = { dungeon: 'a dungeon', raid: 'a raid', chapter: 'a campaign chapter', beyond: 'an expedition' };
const hours = (minutes) => (minutes >= 90 ? `${Math.round(minutes / 6) / 10} hours` : `${minutes} minutes`);

// The road through a list of points, as smooth legs from each point to the next (a Catmull-Rom curve written as cubic
// segments, as in Tavernborn).
function curve(pts) {
  const at = (j) => pts[Math.max(0, Math.min(pts.length - 1, j))];
  return pts.slice(1).map((_, i) => {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = [p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6];
    const c2 = [p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6];
    return `M${p1.x} ${p1.y} C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2.x} ${p2.y}`;
  });
}
const spurPath = (f, s) => `M${f.x} ${f.y} Q${((f.x + s.x) / 2).toFixed(1)} ${(Math.max(f.y, s.y) + 14).toFixed(1)} ${s.x} ${s.y}`;

// A view's layout: its size, where each zone, run and place is, and its road (the legs between the zones on it, in
// the order of ZONES; the spurs to zones off it; in a close-up, the road coming in and going on at the edges).
const ON_ROAD = ZONES.filter((z) => !SPOTS[z.id].spur).map((z) => z.id);
function layout(id) {
  if (id === 'world') {
    return { id, w: MAP_W, h: MAP_H, spots: SPOTS, runs: RUN_SPOTS, chapters: RUN_SPOTS, bosses: {}, places: PLACES, road: ON_ROAD, legs: curve(ON_ROAD.map((z) => SPOTS[z])), ends: [],
      spurs: Object.fromEntries(ZONES.filter((z) => SPOTS[z.id].spur).map((z) => [z.id, spurPath(SPOTS[SPOTS[z.id].spur], SPOTS[z.id])])) };
  }
  const c = CLOSE_UPS[id];
  const road = ON_ROAD.filter((z) => c.spots[z]);
  const pts = [c.entry, ...road.map((z) => c.spots[z]), c.exit].filter(Boolean);
  const all = curve(pts);
  const legs = all.slice(c.entry ? 1 : 0, (c.entry ? 1 : 0) + road.length - 1);
  const ends = [c.entry ? all[0] : null, c.exit ? all.at(-1) : null];
  const places = PLACES.filter((p) => c.places[p.id]).map((p) => ({ ...p, ...c.places[p.id] }));
  return { id, w: MAP_W, h: c.h, region: id, spots: c.spots, runs: c.runs, chapters: c.chapters ?? {}, rivals: c.rivals ?? {}, bosses: c.bosses ?? {}, places, road, legs, ends, art: c.art, entry: c.entry, exit: c.exit,
    spurs: Object.fromEntries(Object.keys(c.spots).filter((z) => SPOTS[z].spur && c.spots[SPOTS[z].spur]).map((z) => [z, spurPath(c.spots[SPOTS[z].spur], c.spots[z])])) };
}
const LAYOUTS = Object.fromEntries(['world', ...REGIONS.map((r) => r.id)].map((id) => [id, layout(id)]));

const p = (cls, d, more = {}) => svg('path', { class: cls, d, ...more });
// The gradients and blurs both views draw with.
function defs() {
  const stop = (offset, color, opacity) => svg('stop', { offset, 'stop-color': color, 'stop-opacity': opacity });
  return svg('defs', {},
    svg('filter', { id: 'fog', x: '-20%', y: '-20%', width: '140%', height: '140%' }, svg('feGaussianBlur', { stdDeviation: 6 })),
    svg('filter', { id: 'soft', x: '-20%', y: '-20%', width: '140%', height: '140%' }, svg('feGaussianBlur', { stdDeviation: 3 })),
    svg('radialGradient', { id: 'burn', r: '75%' }, stop('0.7', '#8a6a3a', '0'), stop('1', '#5a3c18', '0.45')),
    svg('radialGradient', { id: 'seal' }, stop('0', '#ffb35a', '0.85'), stop('1', '#ffb35a', '0')),
    svg('radialGradient', { id: 'ember' }, stop('0', '#c0603a', '0.45'), stop('1', '#8a6a5a', '0')),
    svg('radialGradient', { id: 'unmade', cx: '1', cy: '0', r: '0.9' }, stop('0', '#ffffff', '0.95'), stop('0.6', '#ffffff', '0.4'), stop('1', '#ffffff', '0')),
    svg('clipPath', { id: 'vale-clip' }, svg('path', { d: REGION_MAP.vale.area })));
}

// The world's land, drawn under the road: each region's own marks, whether it is open or not (fog covers a locked one).
function terrain() {
  // the Unmapped Vale's survey grid, every 16 units, kept inside the Vale
  let grid = '';
  for (let x = 160; x <= MAP_W; x += 16) grid += `M${x} 130V275`;
  for (let y = 140; y <= 275; y += 16) grid += `M150 ${y}H${MAP_W}`;
  return svg('g', { class: 'terrain', 'aria-hidden': 'true' },
    defs(),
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

// A close-up's land, in the same hand as the world's, each kind drawn where data/map.js puts it (x, y), larger.
const tri = (cls, pts, x, y) => p(cls, pts.map(([dx, dy, s = 1]) => `M${x + dx - 5 * s} ${y + dy}l${5 * s} ${-12 * s}l${5 * s} ${12 * s}z`).join(' '));
const ART = {
  fields: (x, y) => p('fields', `M${x - 22} ${y - 4}l22 -5l2 11l-22 5z M${x + 6} ${y - 10}l20 -4l2 10l-20 4z M${x - 12} ${y + 10}h18v9h-18z`),
  trees: (x, y) => tri('trees', [[0, 0], [10, 6], [-9, 9], [19, -3], [3, 14, 0.8]], x, y),
  pines: (x, y) => tri('pines', [[0, 0], [9, 7], [-8, 9], [17, -2, 0.9], [2, 15, 0.8]], x, y),
  river: (x, y, c) => svg('g', {}, p('river', `M340 296 C318 314 300 334 292 356 C284 380 298 420 324 ${c.h}`),
    p('river-glint', 'M326 306l-6 5 M296 344l-3 7 M300 410l3 7')),
  quarry: (x, y) => p('quarry', `M${x} ${y}h22 M${x + 3} ${y + 6}h17 M${x + 6} ${y + 12}h12 M${x + 9} ${y + 18}h7 M${x - 3} ${y - 4}l16 28`),
  bog: (x, y) => svg('ellipse', { class: 'bog', cx: x, cy: y, rx: 34, ry: 12, filter: 'url(#soft)' }),
  reeds: (x, y) => p('reeds', `M${x} ${y}v-8 M${x + 3} ${y}v-11 M${x + 6} ${y}v-7 M${x + 30} ${y + 4}v-8 M${x + 33} ${y + 4}v-11 M${x + 36} ${y + 4}v-7`),
  ash: (x, y) => svg('ellipse', { cx: x, cy: y, rx: 46, ry: 22, fill: 'url(#ember)' }),
  ruins: (x, y) => p('ruins', `M${x} ${y}v-11 M${x + 6} ${y}v-15 M${x + 12} ${y}v-7 M${x - 4} ${y}h20 M${x + 58} ${y + 6}v-9 M${x + 64} ${y + 6}v-13 M${x + 55} ${y + 6}h13`),
  gilt: (x, y) => p('gilt', `M${x - 22} ${y - 6}h6 M${x - 19} ${y - 9}v6 M${x + 18} ${y + 2}h6 M${x + 21} ${y - 1}v6`),
  hills: (x, y) => p('hills', `M${x - 20} ${y}q10 -12 20 0q10 -14 22 0`),
  snow: (x, y, c) => svg('rect', { class: 'wash snow', x: 0, y: 0, width: MAP_W, height: c.h, filter: 'url(#soft)' }),
  vault: (x, y) => svg('g', {}, p('vault', `M${x - 26} ${y}q26 -36 52 0z`), p('vault-door', `M${x - 5} ${y}v-10a5 5 0 0 1 10 0v10z`)),
  mounds: (x, y) => p('mounds', `M${x - 24} ${y}q11 -15 22 0z M${x} ${y - 8}q10 -13 20 0z M${x + 22} ${y}q9 -12 18 0z`),
  peaks: (x, y) => svg('g', {}, p('peaks', `M${x} ${y}l16 -26l7 7l12 -28l11 15l6 -5l14 30z`), p('caps', `M${x + 28} ${y - 40}l5 -7l4 4z`)),
  grid: (x, y, c) => {
    let d = '';
    for (let gx = 8; gx <= MAP_W; gx += 20) d += `M${gx} 0V${c.h}`;
    for (let gy = 10; gy <= c.h; gy += 20) d += `M0 ${gy}H${MAP_W}`;
    return p('grid', d);
  },
  lake: (x, y) => svg('ellipse', { class: 'lake', cx: x, cy: y, rx: 24, ry: 9 }),
  stake: (x, y) => svg('g', {}, p('stake', `M${x} ${y}v-20`), p('flag', `M${x} ${y - 20}l11 4l-11 4z`)),
  contour: (x, y) => p('contour', `M${x - 60} ${y}q30 -16 58 -7q20 6 40 -2`),
  seal: (x, y) => svg('ellipse', { cx: x, cy: y, rx: 40, ry: 12, fill: 'url(#seal)' }),
  unmade: (x, y, c) => svg('rect', { x: 120, y: 0, width: MAP_W - 120, height: c.h * 0.55, fill: 'url(#unmade)' }),
  unfinished: (x, y) => svg('g', {}, p('unfinished', `M${x - 40} ${y + 10}q20 -28 40 0 M${x + 20} ${y - 6}q14 -20 28 0`), p('unfinished half', `M${x - 22} ${y + 2}q9 -12 18 6`)),
};
function closeLand(L) {
  const r = AREA_BY_ID[L.region];
  return svg('g', { class: 'terrain', 'aria-hidden': 'true' }, defs(),
    svg('rect', { class: 'tint', x: 0, y: 0, width: MAP_W, height: L.h, fill: r.color }),
    L.art.map(([kind, x, y]) => ART[kind](x, y, L)),
    svg('rect', { x: 0, y: 0, width: MAP_W, height: L.h, fill: 'url(#burn)' }));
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

// The keep on the map (Phase 7, step 3): the pixel-art keep, growing with the levels built in all (one picture a stage).
const KEEP_MARKS = {};
function keepMark(hero) {
  const stage = keepStageOf(keepTotal(hero)), [w, h] = KEEP_MARK_SIZE;
  KEEP_MARKS[stage] ??= keepMarkURL([0, 14, 35, 70][stage]);
  return svg('image', { href: KEEP_MARKS[stage], x: -w / 2, y: 8 - h, width: w, height: h, class: 'keep-mark' });
}
// The little drawings of the places that are not zones: a cluster of roofs, and the keep's tower.
const PLACE_ART = {
  town: 'M-14 6v-9l6 -6l6 6v9z M-2 6v-12l7 -7l7 7v12z M-11 6v-4h3v4 M3 6v-5h4v5',
  keep: 'M-9 8v-16h4v3h3v-3h4v3h3v-3h4v16z M-2 8v-5a2 2 0 0 1 4 0v5 M0 -8v-7l7 2.5l-7 2.5',
};

// A name longer than 14 letters on two lines, split where the longer line is shortest ("Emberfall / Catacombs").
function splitName(name) {
  if (name.length <= 14) return [name];
  const w = name.split(' ');
  let best = null;
  for (let i = 1; i < w.length; i++) {
    const lines = [w.slice(0, i).join(' '), w.slice(i).join(' ')];
    const m = Math.max(...lines.map((l) => l.length));
    if (!best || m < best.m) best = { m, lines };
  }
  return best ? best.lines : [name];
}

// A spot's name, placed below, above, left or right of its dot.
function spotLabel(name, where, r) {
  const at = { below: { x: 0, y: r + 12 }, above: { x: 0, y: -r - 5 }, left: { x: -r - 4, y: 4 }, right: { x: r + 4, y: 4 } }[where ?? 'below'];
  return words('text', { class: `map-name ${where ?? 'below'}`, ...at }, name);
}

export function mountMap(section, app) {
  // the line at the top: what the hero is doing, and "Quest again" at camp
  const nowMark = el('span', { className: 'now-mark' }); // the kind of adventure: a round dot, a dungeon's door, a raid's banner
  const nowName = el('span');
  const nowTitle = el('strong', {}, nowMark, nowName);
  const nowLine = el('span');
  const nowBar = bar('thin');
  const nowAct = el('div', { className: 'now-act' });
  // the time left of what the hero is doing, big enough to read at a glance (in the Forgotten Beyond, the time out there)
  const clockNum = el('b');
  const clockWord = el('small');
  const nowClock = el('div', { className: 'now-clock', attrs: { role: 'timer' } }, clockNum, clockWord);
  const now = el('div', { className: 'now' }, el('div', { className: 'now-text' }, nowTitle, nowLine), nowClock, nowAct, nowBar);
  // under it, what waits for the player (Phase 8: one tile each, two to a row): retiring, the fork, skill points, finds, the road
  const waiting = el('div', { className: 'waiting', hidden: true });
  const decreeNote = el('div', { className: 'decree-note', hidden: true }); // the day's decree (Phase 6, step 2)
  // a short pointer for a player's very first hero (Phase 8, step 4), until "Got it" is tapped; remembered on the phone, not in the save
  const WELCOMED = 'realmwalker2.welcomed';
  const welcomed = () => { try { return localStorage.getItem(WELCOMED) === '1'; } catch { return false; } };
  const welcome = el('div', { className: 'welcome-note', hidden: true, attrs: { role: 'note' } },
    el('b', { textContent: 'Welcome to the road.' }),
    el('p', { textContent: 'Your hero quests on their own, even while the game is closed. Come back whenever you like to see what happened.' }),
    el('p', { textContent: 'Tap a place on the map to see what it offers. Dungeons and raids show your chance before you go in.' }),
    el('p', { textContent: 'Better gear goes on by itself. Levels 20 and 40 bring a choice of class, and it waits until you make it.' }),
    btn('Got it', () => { try { localStorage.setItem(WELCOMED, '1'); } catch { /* private browsing: it shows again next time */ } welcome.hidden = true; }, 'btn small'));

  // the map, with a bar over it (the region shown and "World", or the world and what tapping does), and the hero's
  // sprite laid over it
  const mapBar = el('div', { className: 'map-bar' });
  const walkCanvas = el('canvas', { attrs: { 'aria-hidden': 'true' } });
  // the companion along, drawn smaller: beside the hero where that covers no name, else a step behind them (sideAt)
  const compCanvas = el('canvas', { className: 'walk-partner', attrs: { 'aria-hidden': 'true' } });
  const walker = el('div', { className: 'map-walker', hidden: true }, compCanvas, walkCanvas);
  const walkView = new SpriteView(walkCanvas, { stageW: 64, stageH: 64, ground: 1, scale: 1 });
  const compView = new SpriteView(compCanvas, { stageW: 64, stageH: 64, ground: 1, scale: 1 });
  // the Nemesis (Phase 6, step 4): standing where they were last seen, in a close-up (CLOSE_UPS rivals), under the hero
  const rivalCanvas = el('canvas', { attrs: { 'aria-hidden': 'true' } });
  const rivalFig = el('div', { className: 'map-rival', hidden: true }, rivalCanvas);
  const frame = el('div', { className: 'map-frame' }, mapBar, rivalFig, walker);

  // the hero at work, and the session's numbers; in a run, the room under way and the rooms in order
  const scene = makeScene({ label: 'The hero at work' });
  const runScene = makeRunScene();
  // run moments (Phase 8, step 5): the run scene's last picture, kept so a room lost can be shown with the hero's fall for a moment
  // after the run has ended (`fallen`); the moves' names are said over the hero as they fire (`moments`, from js/main.js)
  const FALL_MS = 4500;
  let lastRun = null, fallen = null;
  const runBox = el('div', { className: 'run-box' });
  const where = el('div', { className: 'scene-label' });
  const sceneClock = el('div', { className: 'scene-clock', attrs: { 'aria-hidden': 'true' } }); // the same clock, on the scene
  const task = el('span');
  const beatBar = bar('thin');
  // the time left in this room (a run's room, a duel, an Arena fight), small, beside its bar (Rob's ask after Phase 6)
  const beatClock = el('span', { className: 'beat-clock', hidden: true, attrs: { 'aria-label': 'Time left in this room' } });
  const roomLeft = (secs) => { beatClock.hidden = secs == null; if (secs != null) setText(beatClock, countdown(secs)); };
  const rates = el('p', { className: 'sub' });
  const levelLine = el('div', { className: 'split' });
  const xpBar = bar('xp');
  const nextRoll = el('p', { className: 'sub' });
  section.append(
    el('div', { className: 'pad map-top' }, now, welcome, decreeNote, waiting, frame),
    el('div', { className: 'scene-wrap' }, scene.node, runScene.node, where, sceneClock, el('div', { className: 'scene-task' }, task, el('div', { className: 'beat-row' }, beatBar, beatClock))),
    el('div', { className: 'pad' }, el('div', { className: 'card' }, runBox, levelLine, xpBar, rates, nextRoll)));

  let picked = null; // the card on show: { region, zone }, { region, zone, run } or { place }
  let approach = null; // the approach picked on the run card (from the save's last choice when the card opens)
  let tier = 0; // the Ascended tier picked on the run card (Normal when the card opens, or the tier the hero is in)
  const sheet = makeSheet({ label: 'Region', onClose: () => { picked = null; redraw(); } });
  let save = null;
  let mapKey = '';
  let sheetKey = '';
  let nowKey = '';
  let waitKey = '';
  let decreeKey = null;
  let svgNow = null;
  let shown = LAYOUTS.world; // the layout drawn
  let view = null; // 'world' or a region's id; null until the first update, then the hero's region
  let follow = true; // the close-up follows the hero from region to region (until the player picks another)
  let zoom = null; // { origin, dir }: the zoom to play when the view changes by a tap
  let legPaths = []; // the road's legs as unseen paths, for walking the sprite along them
  let spurPaths = {};

  function openCard(pick) {
    picked = pick;
    if (pick.run) { approach = save.approach; tier = startTier(pick.run); }
    sheetKey = '';
    sheet.show((body) => fillCard(body));
    redraw();
  }
  // Into a region's close-up, or out to the world, zooming from or to the region on the world map.
  function setView(next) {
    if (next === view) return;
    const r = AREA_BY_ID[next === 'world' ? view : next];
    const box = r ? regionBox(r) : null;
    zoom = box ? { origin: `${(box.x / MAP_W) * 100}% ${(box.y / MAP_H) * 100}%`, dir: next === 'world' ? 'out' : 'in' } : null;
    view = next;
    follow = next !== 'world' && next === heroRegion(save);
    redraw();
  }
  // the middle of a region on the world map, from its zones' dots
  const regionBox = (r) => {
    const pts = r.zones.map((z) => SPOTS[z.id]);
    return { x: pts.reduce((n, q) => n + q.x, 0) / pts.length, y: pts.reduce((n, q) => n + q.y, 0) / pts.length };
  };
  const startTier = (id) => (save.activity.kind === 'run' && save.activity.run === id ? save.activity.tier ?? 0 : 0);
  // where the hero is on the map: their zone, or a run's marker while in it
  const mapZone = (a) => (a.kind === 'run' ? RUN_BY_ID[a.run].zone : a.kind === 'arena' ? ZONES[0].id : a.kind === 'duel' ? save.hero.rival.zone : a.zone); // the Arena is in Millbrook; a duel where the rival is
  const heroRegion = (sv) => ZONE_BY_ID[mapZone(sv.activity)].region;

  // ----- the map -----
  function draw(hero, a) {
    const L = shown = LAYOUTS[view];
    const map = svg('svg', { viewBox: `0 0 ${L.w} ${L.h}`, class: 'worldmap' + (view === 'world' ? ' world' : ' close'), role: 'group',
      'aria-label': view === 'world' ? 'World map' : `Map of ${AREA_BY_ID[view].name}` });
    if (view === 'world') drawWorld(map, L, hero, a); else drawClose(map, L, hero, a);
    if (zoom) {
      map.classList.add(`zoom-${zoom.dir}`);
      map.style.transformOrigin = zoom.origin;
      walker.hidden = true;
      map.addEventListener('animationend', () => { map.classList.remove(`zoom-${zoom?.dir}`); zoom = null; placeWalker(); placeRival(); }, { once: true });
    }
    return map;
  }

  // the road: a pale bed, a dashed track, and a solid line as far as it is open; unseen copies of each leg to walk on
  function drawRoad(map, L, hero, extra = []) {
    const lastOpen = L.road.reduce((n, id, i) => (zoneOpen(hero, ZONE_BY_ID[id]) ? i : n), 0);
    const roadD = [...L.legs, ...extra.map((e) => e.d)].join(' ');
    map.append(
      svg('path', { d: roadD, class: 'road-bed' }),
      ...Object.values(L.spurs).map((d) => svg('path', { d, class: 'road-bed' })),
      svg('path', { d: roadD, class: 'road' }),
      ...Object.values(L.spurs).map((d) => svg('path', { d, class: 'road spur' })),
      svg('path', { d: [...L.legs.slice(0, lastOpen), ...extra.filter((e) => e.done).map((e) => e.d)].join(' '), class: 'road-done' }),
      ...Object.entries(L.spurs).filter(([id]) => zoneOpen(hero, ZONE_BY_ID[id])).map(([, d]) => svg('path', { d, class: 'road-done' })));
    legPaths = L.legs.map((d) => svg('path', { d, fill: 'none', stroke: 'none' }));
    spurPaths = Object.fromEntries(Object.entries(L.spurs).map(([id, d]) => [id, svg('path', { d, fill: 'none', stroke: 'none' })]));
    map.append(svg('g', { 'aria-hidden': 'true' }, legPaths, Object.values(spurPaths)));
  }

  // the dotted tracks from each zone to its runs (and the chapter shown), under the dots
  const ties = (L, hero, runs) => svg('g', { 'aria-hidden': 'true' }, runs.map((d) => {
    const z = L.spots[d.zone], at = L.runs[d.id] ?? L.chapters[d.spot];
    return svg('path', { class: 'tie' + (hero.level >= d.level ? '' : ' shut') + (d.type === 'dungeon' ? '' : ` ${d.type}`), d: `M${z.x} ${z.y} L${at.x} ${at.y}` });
  }));

  // The faint red cross on a zone the treasure map in hand may still mark (js/treasure.js).
  const mapCross = () => svg('path', { class: 'map-cross', d: 'M-15 -15L15 15M15 -15L-15 15', 'aria-hidden': 'true' });

  // A zone's dot: in the region's colour with the level it opens at, a pulse where the hero is, its name below.
  function zoneMark(L, z, hero, a, live) {
    const s = L.spots[z.id], r = AREA_BY_ID[z.region];
    const open = zoneOpen(hero, z);
    const here = z.id === a.zone;
    const state = here ? 'here' : open ? 'open' : 'locked';
    const node = svg('g', { transform: `translate(${s.x} ${s.y})`, class: `spot ${state}${z.id === 'gilded_ossuary' ? ' gilded' : ''}`, style: `--region: ${r.color}`,
      ...(live ? { role: 'button', tabindex: 0, 'aria-label': `${z.name}, from level ${z.level}${here ? (a.kind === 'quest' ? ', questing here' : a.kind === 'dig' ? ', digging here' : ', at camp here') : open ? '' : ', locked'}` } : {}) },
      live ? svg('circle', { r: 22, class: 'hit' }) : null,
      here ? svg('circle', { r: 11, class: 'pulse' }) : null,
      open && save.map?.zones.includes(z.id) ? mapCross() : null, // under the dot, so its number still reads
      svg('circle', { r: 11, class: 'dot' }),
      live && picked?.zone === z.id && !picked?.run ? svg('circle', { r: 16, class: 'ring' }) : null,
      open ? words('text', { y: 3.6, class: 'map-num' }, String(z.level)) : mapLock('translate(-6.6 -7.2) scale(0.55)'),
      spotLabel(plain(z.name), s.label, 11));
    if (live) tappable(node, () => openCard({ region: r.id, zone: z.id }));
    return node;
  }

  // A run's marker: a dark door edged in ember for a dungeon, a purple banner for a raid, a rift in the parchment
  // burning Mythic red for the Forgotten Beyond; dimmed and dashed until it opens, glowing while the hero is in it. In a close-up it is tapped to open the run card, with its name and the
  // chance (or the level it opens at, or "Inside") beside it; on the world map it is a small mark.
  function runMark(L, d, hero, a, live) {
    const at = L.runs[d.id], open = hero.level >= d.level;
    const inside = a.kind === 'run' && a.run === d.id;
    const raid = d.type === 'raid', rift = isEndless(d);
    const chance = Math.round(clearChance(hero, d) * 100);
    const state = inside ? (rift ? 'Out there' : 'Inside') : open ? `${chance}%` : `Lv ${d.level}`;
    const shape = rift
      ? [svg('ellipse', { class: 'glow', cx: 0, cy: -2, rx: 9, ry: 13 }), svg('path', { class: 'tear', d: 'M0 -15L3.5 -7L0.5 -3L5 3L0 10L-3.5 4L-0.5 -1L-4.5 -8Z' })]
      : raid
        ? [svg('path', { class: 'pole', d: 'M-5 10V-14' }), svg('path', { class: 'flag', d: 'M-5 -13H10L5.5 -6.5L10 0H-5Z' }), svg('path', { class: 'step', d: 'M-9 10h8' })]
        : [svg('path', { class: 'arch', d: 'M-8 7V-3a8 8 0 0 1 16 0V7z' }), svg('path', { class: 'step', d: 'M-10 7h20' })];
    const node = svg('g', { transform: `translate(${at.x} ${at.y})${live ? '' : ' scale(0.7)'}`, class: `site ${rift ? 'rift' : raid ? 'banner' : 'door'}${open ? '' : ' shut'}${inside ? ' inside' : ''}`,
      ...(live ? { role: 'button', tabindex: 0, 'aria-label': `${d.name}, ${TYPE_NAME[d.type]}, ${open ? `${chance}% to ${rift ? 'come back whole' : 'clear'}` : `opens at level ${d.level}`}${inside ? `, ${hero.name} is ${rift ? 'out there' : 'inside'}` : ''}` } : {}) },
      live ? svg('circle', { r: 22, class: 'hit' }) : null,
      live && picked?.run === d.id ? svg('circle', { r: 17, cy: -2, class: 'ring' }) : null,
      ...shape,
      live ? runLabel(plain(d.name), state, at.label) : null);
    if (live) tappable(node, () => openCard({ region: ZONE_BY_ID[d.zone].region, zone: d.zone, run: d.id }));
    return node;
  }
  // A run's name (on two lines when long) with the chance after it, below the marker, or to its left or right.
  function runLabel(name, state, side = 'below') {
    const lines = splitName(name);
    const lh = 11;
    const anchor = side === 'left' ? { x: -14 } : side === 'right' ? { x: 14 } : { x: 0 };
    const top = side === 'below' ? 21 : 2 - ((lines.length - 1) * lh) / 2;
    return svg('text', { class: `map-name run-name ${side}`, ...anchor },
      lines.map((line, i) => svg('tspan', { x: anchor.x, y: top + i * lh }, line, i === lines.length - 1 ? svg('tspan', { class: 'run-odds' }, ` ${state}`) : null)));
  }

  // The next chapter of the campaign: a scroll, gold, with "Chapter 3" and the chance beside it in a close-up (or the
  // level it opens at, or "Inside"); on the world map a small scroll. Finished and later chapters are not on the map.
  function chapterMark(L, d, hero, a, live) {
    const at = L.chapters[d.spot], open = hero.level >= d.level;
    const inside = a.kind === 'run' && a.run === d.id;
    const chance = Math.round(clearChance(hero, d) * 100);
    const state = inside ? 'Inside' : open ? `${chance}%` : `Lv ${d.level}`;
    const node = svg('g', { transform: `translate(${at.x} ${at.y})${live ? '' : ' scale(0.7)'}`, class: `site scroll${open ? '' : ' shut'}${inside ? ' inside' : ''}`,
      ...(live ? { role: 'button', tabindex: 0, 'aria-label': `Chapter ${d.chapter}, ${d.title}, ${open ? `${chance}% to finish` : `opens at level ${d.level}`}${inside ? `, ${hero.name} is in it` : ''}` } : {}) },
      live ? svg('circle', { r: 22, class: 'hit' }) : null,
      live && picked?.run === d.id ? svg('circle', { r: 17, cy: -2, class: 'ring' }) : null,
      svg('path', { class: 'sheet', d: 'M-7 -10H7V7H-7Z' }),
      svg('path', { class: 'roll', d: 'M-9.5 -13.5H9.5A2.5 2.5 0 0 1 9.5 -8.5H-9.5A2.5 2.5 0 0 1 -9.5 -13.5Z M-9.5 5H9.5A2.5 2.5 0 0 1 9.5 10H-9.5A2.5 2.5 0 0 1 -9.5 5Z' }),
      svg('path', { class: 'writing', d: 'M-4 -5H4M-4 -1.5H4M-4 2H1.5' }),
      live ? runLabel(`Chapter ${d.chapter}`, state, at.label) : null);
    if (live) tappable(node, () => openCard({ region: ZONE_BY_ID[d.zone].region, zone: d.zone, run: d.id }));
    return node;
  }
  // the chapter shown on the map: the next one, in this view
  const shownChapter = (L, hero) => { const d = nextChapter(hero); return d && L.chapters[d.spot] ? d : null; };

  function placeMark(pl, live) {
    const node = svg('g', { transform: `translate(${pl.x} ${pl.y})`, class: 'spot place', ...(live ? { role: 'button', tabindex: 0, 'aria-label': pl.id === 'town' ? 'Millbrook, the town: the shop, the blacksmith, the tavern, the enchanter and the temple' : pl.name } : {}) },
      live ? svg('circle', { r: 22, class: 'hit' }) : null,
      pl.id === 'keep' ? keepMark(save.hero) : svg('path', { d: PLACE_ART[pl.id], class: 'place-art' }),
      live && picked?.place === pl.id ? svg('circle', { r: 17, class: 'ring' }) : null,
      spotLabel(pl.name, pl.label, 10));
    if (live) tappable(node, () => openCard({ place: pl.id }));
    return node;
  }

  // The world: the regions along the road; an open region is tapped to see its close-up, a fogged one opens its card.
  function drawWorld(map, L, hero, a) {
    map.append(terrain());
    for (const r of AREAS) if (regionOpen(hero, r)) map.append(svg('path', { class: 'tint', d: r.area, fill: r.color, filter: 'url(#soft)' }));
    map.append(svg('rect', { x: 3, y: 3, width: MAP_W - 6, height: MAP_H - 6, rx: 10, class: 'map-edge' }));
    drawRoad(map, L, hero);
    const opened = AREAS.filter((x) => regionOpen(hero, x));
    // each open region is one tap target, under its marks
    for (const r of opened) {
      const hit = svg('path', { class: 'region-hit', d: r.area, role: 'button', tabindex: 0, 'aria-label': `${r.name}: look closer` });
      tappable(hit, () => setView(r.id));
      map.append(hit);
    }
    for (const r of AREAS.filter((x) => !regionOpen(hero, x))) {
      const fog = svg('g', { class: 'fogged', role: 'button', tabindex: 0, 'aria-label': `${r.name}, opens at level ${r.opens}` },
        svg('path', { class: 'fog', d: r.area, filter: 'url(#fog)' }),
        svg('g', { transform: `translate(${r.lock.x} ${r.lock.y})` },
          svg('circle', { r: 15, class: 'lock-disc' }), mapLock('translate(-8.4 -9.2) scale(0.7)'),
          words('text', { y: 28, class: 'lock-level' }, `Level ${r.opens}`)));
      tappable(fog, () => openCard({ region: r.id }));
      map.append(fog);
    }
    const marks = svg('g', { class: 'marks' });
    const runs = opened.flatMap((r) => RUNS_IN[r.id]);
    const shown = shownChapter(L, hero), ch = shown && regionOpen(hero, AREA_BY_ID[ZONE_BY_ID[shown.zone].region]) ? shown : null;
    marks.append(ties(L, hero, ch ? [...runs, ch] : runs));
    for (const r of opened) for (const z of r.zones) marks.append(zoneMark(L, z, hero, a, false));
    for (const d of runs) marks.append(runMark(L, d, hero, a, false));
    if (ch) marks.append(chapterMark(L, ch, hero, a, false));
    const wb = stirring(hero);
    if (wb) { const z = SPOTS[wb.zone]; marks.append(svg('g', { transform: `translate(${z.x + 15} ${z.y - 13}) scale(0.6)`, class: 'site swirl', 'aria-hidden': 'true' }, swirlShape())); }
    for (const pl of PLACES) marks.append(placeMark(pl, false));
    map.append(marks);
    for (const r of AREAS) {
      const name = r.name.toUpperCase(), cut = name.lastIndexOf(' ');
      const lines = r.title.wrap ? [name.slice(0, cut), name.slice(cut + 1)] : [name];
      map.append(svg('text', { class: 'region-name' + (regionOpen(hero, r) ? '' : ' dim') },
        lines.map((line, i) => words('tspan', { x: r.title.x, y: r.title.y + i * 11 }, line))));
    }
    map.append(compass());
  }

  // A region's close-up: its land, the road coming in and going on, every zone, run and place a marker of its own.
  function drawClose(map, L, hero, a) {
    const r = AREA_BY_ID[L.region], next = AREAS[r.index + 1], before = AREAS[r.index - 1];
    map.append(closeLand(L), svg('rect', { x: 3, y: 3, width: MAP_W - 6, height: L.h - 6, rx: 10, class: 'map-edge' }));
    const ends = [];
    if (L.ends[0]) ends.push({ d: L.ends[0], done: true });
    if (L.ends[1]) ends.push({ d: L.ends[1], done: regionOpen(hero, next) });
    drawRoad(map, L, hero, ends);
    // where the road goes: a signpost at each edge, a tap target that goes on to that region's close-up (Rob's ask after Phase
    // 6), or to its locked card while it is under fog. Drawn under the markers, so a marker it overlaps still takes its taps.
    if (L.exit && next) map.append(roadSign(next, `↑ ${plain(next.name)}`, L.exit.x, L.exit.y + 16, hero));
    if (L.entry && before) map.append(roadSign(before, `↓ ${plain(before.name)}`, L.entry.x, L.entry.y - 8, hero));
    const runs = RUNS_IN[r.id].filter((d) => L.runs[d.id]);
    const ch = shownChapter(L, hero);
    map.append(ties(L, hero, ch ? [...runs, ch] : runs));
    for (const z of r.zones) map.append(zoneMark(L, z, hero, a, true));
    for (const d of runs) map.append(runMark(L, d, hero, a, true));
    if (ch) map.append(chapterMark(L, ch, hero, a, true));
    for (const pl of L.places) map.append(placeMark(pl, true));
    const rs = rivalSpot(L, hero);
    if (rs) map.append(rivalMark(rs, hero));
    // the World Boss that stirs (Phase 6, step 5), once the campaign is told: a dark swirl by its zone, tied to it
    const wb = stirring(hero);
    if (wb && L.bosses[wb.bossId]) {
      const z = L.spots[wb.zone], at = L.bosses[wb.bossId];
      map.append(svg('path', { class: 'tie worldboss', d: `M${z.x} ${z.y} L${at.x} ${at.y}`, 'aria-hidden': 'true' }), bossMark(L, wb, hero, a));
    }
  }

  // A road sign at a close-up's edge: its words on a small board, with a hit area at least 44 units tall around it.
  function roadSign(r, text, ex, y, hero) {
    const right = ex > MAP_W / 2, x = ex + (right ? -8 : 8);
    const w = Math.round(text.length * 4.7 + 14), left = right ? x - w + 7 : x - 7;
    const open = regionOpen(hero, r);
    const node = svg('g', { class: 'road-go', role: 'button', tabindex: 0, 'aria-label': open ? `Go to ${plain(r.name)}` : `${plain(r.name)}, opens at level ${r.opens}` },
      svg('rect', { class: 'hit', x: left - 4, y: y - 28, width: w + 8, height: 44 }),
      svg('rect', { class: 'board', x: left, y: y - 12, width: w, height: 17, rx: 5 }),
      words('text', { class: 'road-sign', x, y, 'text-anchor': right ? 'end' : 'start' }, text));
    tappable(node, () => (open ? setView(r.id) : openCard({ region: r.id })));
    return node;
  }

  // A World Boss's marker: a dark swirl, "Something stirs" (or, once felled, the endless rung's name) and the chance to fell it, or
  // "Fighting" while the hero is at it. Tapping it opens its card.
  const swirlShape = () => [svg('circle', { class: 'glow', r: 12, cy: -2 }),
    svg('path', { class: 'curl', d: 'M0 -2.4C1.1 -2.4 1.5 -3.4 1 -4.1C0.3 -5.2 -1.8 -4.8 -2.3 -3.3C-3 -1.2 -1.1 0.9 1.3 0.5C4.2 0 5.4 -3.4 4 -5.9C2.2 -9 -2.5 -9.1 -4.8 -6.2C-7.5 -2.8 -5.9 2.7 -1.7 4C3.2 5.4 8.4 2.2 8.8 -3.2C9.1 -8.8 4.4 -12.9 -0.9 -12.4' })];
  function bossMark(L, d, hero, a) {
    const at = L.bosses[d.bossId], D = bossNow(hero, d), fighting = a.kind === 'run' && a.run === d.id;
    const chance = Math.round(clearChance(hero, D) * 100);
    const label = isBeaten(save, d) ? d.boss.name.split(',')[0] : 'Something stirs';
    const node = svg('g', { transform: `translate(${at.x} ${at.y})`, class: `site swirl${fighting ? ' inside' : ''}`, role: 'button', tabindex: 0,
      'aria-label': `${isBeaten(save, d) ? d.boss.name : d.name}, a World Boss, ${chance}% to fell${fighting ? `, ${hero.name} is fighting it` : ''}` },
      svg('circle', { r: 22, class: 'hit' }),
      picked?.run === d.id ? svg('circle', { r: 17, cy: -2, class: 'ring' }) : null,
      ...swirlShape(),
      runLabel(label, fighting ? 'Fighting' : `${chance}%`, at.label));
    tappable(node, () => openCard({ region: ZONE_BY_ID[d.zone].region, zone: d.zone, run: d.id }));
    return node;
  }

  // The Nemesis on the map (Phase 6, step 4): until the rivalry is settled, where they were last seen, in that region's
  // close-up; their given name under them, the whole a tap target that opens their card. Their figure is laid over the map
  // (`placeRival`), dimmed while they are away.
  const rivalShown = (hero) => metRival(hero) && (hero.rival.fate === '' || hero.rival.fate === 'choose');
  const rivalSpot = (L, hero) => (rivalShown(hero) && L.rivals?.[hero.rival.zone]) || null;
  function rivalMark(at, hero) {
    const node = svg('g', { transform: `translate(${at.x} ${at.y})`, class: 'spot rival-spot', role: 'button', tabindex: 0,
      'aria-label': `${rivalName(hero.rival)}, your rival: ${hero.rival.defeats} of ${RECKONING_AT} defeats` },
      svg('circle', { cy: -20, r: 22, class: 'hit' }),
      picked?.rival ? svg('circle', { cy: -20, r: 22, class: 'ring' }) : null,
      words('text', { y: 12, class: 'map-name rival-name', 'text-anchor': 'middle' }, rivalFirst(hero.rival)));
    tappable(node, () => openCard({ rival: true }));
    return node;
  }
  let rivalDrawn = '';
  function placeRival() {
    const hero = save.hero, at = svgNow && view !== 'world' && !zoom ? rivalSpot(shown, hero) : null;
    rivalFig.hidden = !at || section.hidden || !svgNow.getBoundingClientRect().width;
    if (rivalFig.hidden) return;
    const k = `${hero.rival.given}|${hero.rival.defeats}|${hero.rival.fate}`;
    if (k !== rivalDrawn) { rivalDrawn = k; drawStill(rivalCanvas, rivalLook(hero), { anim: 'walk', facing: 'down', scale: 1 }); }
    rivalFig.classList.toggle('away', rivalAway(save) > 0);
    const [x, y] = toPixels(at);
    rivalFig.style.left = `${x}px`;
    rivalFig.style.top = `${y}px`;
  }

  function tappable(node, go) {
    node.addEventListener('click', go);
    node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  }

  // the bar over the map: in a close-up, "World" and the region's name; on the world map, what a tap does; and on both, quick
  // buttons for Millbrook and the keep (Rob's ask after Phase 6), which open their cards from anywhere on the map
  let barKey = '';
  const quick = () => el('div', { className: 'map-quick' },
    el('button', { type: 'button', className: 'btn small map-go', onclick: () => openCard({ place: 'town' }), attrs: { 'aria-label': 'Millbrook, the town' } }, icon('town', 'icon smark'), el('span', { textContent: 'Millbrook' })),
    el('button', { type: 'button', className: 'btn small map-go', onclick: () => openCard({ place: 'keep' }), attrs: { 'aria-label': 'Your keep and the Adventurers\' Guild' } }, icon('keep', 'icon gmark'), el('span', { textContent: 'Keep' })));
  function drawBar(hero) {
    const k = `${view}|${hero.level}`;
    if (k === barKey) return;
    barKey = k;
    if (view === 'world') {
      put(mapBar, el('span', { className: 'map-bar-text' }, el('b', { textContent: 'The world' }), el('span', { textContent: 'Tap a region to look closer' })), quick());
      return;
    }
    const r = AREA_BY_ID[view];
    put(mapBar, btn('World', () => setView('world'), 'btn small map-world'),
      el('span', { className: 'map-bar-text' }, el('b', { textContent: r.name.replace(/^The /, '') }), el('span', { textContent: r.levels })), quick());
    mapBar.style.setProperty('--region', r.color);
  }

  // ----- the region card -----
  function fillCard(body) {
    const hero = save.hero, a = save.activity;
    if (picked?.rival) return put(body, strip(ZONE_BY_ID[hero.rival.zone].backdrop, ZONE_BY_ID[hero.rival.zone].name), ...rivalCard(save, app));
    if (picked?.place) {
      const pl = PLACES.find((x) => x.id === picked.place);
      const town = pl.id === 'town';
      const head = el('div', { className: 'card-head' }, el('h2', { textContent: pl.name }), el('p', { className: 'thread', textContent: pl.text }));
      if (town) {
        const tab = TOWN_TABS.find((t) => t.id === townTab);
        put(body, strip('fields', 'Millbrook'), head, heraldPart(hero), townBar(hero), el('section', { className: 'card-part town-pane', attrs: { role: 'tabpanel', 'aria-label': tab.name } }, tab.card()));
      } else put(body, head, keepScene(hero), guildPart(),
        part(KEEP_TEXT.buildings, icon('keep', 'icon gmark'), buildingsPart(save, app)));
      return;
    }
    if (picked?.run) return runCard(body, RUN_BY_ID[picked.run]);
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
    const dungeons = RUNS_IN[r.id].filter((d) => d.type === 'dungeon'), raids = RUNS_IN[r.id].filter((d) => d.type === 'raid');
    const beyond = RUNS_IN[r.id].filter(isEndless);
    put(body, strip(zone.backdrop, zone.name), head,
      part('Questing', el('span', { className: 'qmark' }), el('div', { className: 'zone-rows' }, r.zones.map((z) => zoneRow(z, z.id === zone.id)))),
      part('Campaign', icon('scroll', 'icon cmark'), el('p', { className: 'sub later', textContent: `${storyOf(hero).name}: chapters ${chaptersIn(hero, r.id)[0].chapter} to ${chaptersIn(hero, r.id).at(-1).chapter} of ${storyOf(hero).chapters.length} are told here.` }),
        el('div', { className: 'run-rows' }, chaptersIn(hero, r.id).map((d) => chapterRow(d)))),
      part('Dungeons', icon('door', 'icon dmark'), el('div', { className: 'run-rows' }, dungeons.map((d) => runRow(d)))),
      part('Raids', icon('banner', 'icon rmark'), el('div', { className: 'run-rows' }, raids.map((d) => runRow(d)))),
      beyond.length ? part('The Forgotten Beyond', icon('rift', 'icon bmark'), el('div', { className: 'run-rows' }, beyond.map((d) => runRow(d)))) : null,
      worldPart(r));
    body.style.setProperty('--region', r.color);
  }

  // Millbrook's card: a row of tabs, one for each place in town (six from Phase 6, so the Blacksmith's tab says "Smith"), held at the top of the card while it scrolls, with the
  // hero's gold and dust beneath them; under it the place picked (the shop when the card first opens).
  const TOWN_TABS = [
    { id: 'shop', name: 'Shop', mark: 'coin', cls: 'smark', card: () => shopCard(save, app) },
    { id: 'smith', name: 'Blacksmith', short: 'Smith', mark: 'anvil', cls: 'smark', card: () => smithCard(save, app, () => sheet.refresh(fillCard)), dot: () => canCraft(save) },
    { id: 'tavern', name: 'Tavern', mark: 'mug', cls: 'smark', card: () => tavernCard(save, app) },
    { id: 'enchanter', name: 'Enchanter', mark: 'spark', cls: 'emark', card: () => enchanterCard(save, app) },
    { id: 'temple', name: 'Temple', mark: 'heart', cls: 'tmark',
      card: () => templeCard(save, { tithe: () => { sheet.hide(); app.tithe(); }, halve: () => { sheet.hide(); app.halve(); }, respec: () => { sheet.hide(); app.respec(); } }, true) },
    { id: 'arena', name: 'Arena', mark: 'fight', cls: 'amark', card: () => arenaCard(save, { arena: () => { sheet.hide(); app.arena(); } }) },
  ];
  let townTab = 'shop';
  let purseGold = null, purseDust = null; // kept up to date every second, without redrawing the card
  function townBar(hero) {
    purseGold = el('b', { textContent: num(hero.gold) });
    purseDust = el('b', { textContent: num(hero.dust) });
    // the gold and dust on top, beside the card's close button, so the tabs beneath are never under it
    return el('div', { className: 'town-bar' },
      el('div', { className: 'town-purse' },
        el('span', { className: 'purse-gold' }, icon('coin', 'icon smark'), purseGold, ' gold'),
        el('span', { className: 'purse-dust' }, icon('spark', 'icon emark'), purseDust, ' dust')),
      el('div', { className: 'town-tabs', attrs: { role: 'tablist', 'aria-label': 'Places in Millbrook' } }, TOWN_TABS.map((t) =>
        el('button', { type: 'button', className: `town-tab${t.dot?.() ? ' dot' : ''}`, attrs: { role: 'tab', 'aria-selected': String(t.id === townTab) }, onclick: (e) => pickTown(t.id, e.currentTarget) },
          icon(t.mark, `icon ${t.cls}`), el('span', { textContent: t.short ?? t.name, attrs: t.short ? { 'aria-label': t.name } : {} })))));
  }
  // a new place starts at its top: if the card was scrolled past the tabs, it goes back to just under them
  function pickTown(id, node) {
    if (id === townTab) return;
    townTab = id;
    const body = node.closest('.sheet-body');
    sheet.refresh(fillCard);
    const tabs = body.querySelector('.town-bar'), head = tabs.previousElementSibling;
    const under = head.offsetTop + head.offsetHeight + parseFloat(getComputedStyle(body).rowGap || 0) - body.offsetTop;
    if (body.scrollTop > under) body.scrollTop = under;
  }

  // The World Boss section of a region's card (Phase 6, step 5): the rung that stirs here, a row that opens its card; before the
  // campaign is told, a line on what waits.
  function worldPart(r) {
    const hero = save.hero, wb = stirring(hero);
    if (!campaignDone(hero)) return r.id === AREAS.at(-1).id ? part('World Bosses', icon('swirl', 'icon wmark'), later('Once the campaign is told, something stirs somewhere in the realm.')) : null;
    if (!wb || ZONE_BY_ID[wb.zone].region !== r.id) return null;
    const a = save.activity, fighting = a.kind === 'run' && a.run === wb.id, D = bossNow(hero, wb);
    const row = el('button', { type: 'button', className: 'run-row worldboss' + (fighting ? ' inside' : ''),
      onclick: () => { picked = { region: r.id, zone: wb.zone, run: wb.id }; approach = save.approach; sheet.refresh(fillCard); sheet.toTop(); redraw(); } },
    icon('swirl', 'icon wmark'),
    el('span', { className: 'run-text' }, el('span', { className: 'name', textContent: isBeaten(save, wb) ? wb.boss.name : wb.name }),
      el('span', { className: 'where', textContent: `Rung ${wb.rung} of ${WORLD_RUNS.length}${wb.endless ? ', the endless rung' : ''} · ${roomsOf(D).length} phases` }),
      el('span', { className: 'pay' }, el('span', { className: 'pay-time', textContent: hours(Math.round(heroRunSeconds(hero, D, runPower(hero, D), APPROACHES[save.approach] ? save.approach : 'steady') / 60)).replace('minutes', 'min') }),
        el('span', { className: 'pay-xp', textContent: `${compact(runPay(D, hero, APPROACHES[save.approach] ? save.approach : 'steady').xp)} XP` }))),
    fighting ? el('em', { textContent: 'Fighting' }) : el('span', { className: 'odds-small', textContent: `${Math.round(clearChance(hero, D) * 100)}%` }));
    return part('World Boss', icon('swirl', 'icon wmark'), el('div', { className: 'run-rows' }, row));
  }

  // A section of a region's card: one kind of adventure under its own mark.
  const part = (title, mark, ...content) => el('section', { className: 'card-part' }, el('h3', {}, mark, el('span', { textContent: title })), ...content);
  const later = (text) => el('p', { className: 'sub later', textContent: text });
  // The Adventurers' Guild in the keep's card, folded shut until its heading is tapped (Rob's ask after Phase 7, step 3), so the
  // buildings are close; folded it still says who goes along. It stays as left while the game runs, and "To the Guild" opens it.
  let guildUnfolded = false;
  function guildPart() {
    const hero = save.hero, along = companionIn(hero);
    const says = !guildOpen(hero) ? `Opens at level ${GUILD_LEVEL}` : along ? `${companionNames(hero, along).short} goes along` : awayNow(save).length ? '' : hireFee(hero) === 0 ? 'The first hire is free' : 'Nobody goes along';
    const head = el('button', { type: 'button', className: 'fold-head', attrs: { 'aria-expanded': String(guildUnfolded) },
      onclick: () => { guildUnfolded = !guildUnfolded; const next = guildPart(); node.replaceWith(next); next.querySelector('.fold-head').focus({ preventScroll: true }); } },
      icon('guild', 'icon gmark'), el('span', { className: 'fold-name', textContent: 'The Adventurers\' Guild' }),
      el('span', { className: 'fold-says', textContent: [says, awayNow(save).length ? `${awayNow(save).length} away` : ''].filter(Boolean).join(', ') }), el('span', { className: 'robe-fold', attrs: { 'aria-hidden': 'true' }, textContent: guildUnfolded ? '▴' : '▾' }));
    const node = el('section', { className: 'card-part' }, el('h3', {}, head), guildUnfolded ? guildCard(save, app) : null);
    return node;
  }
  const toGuild = () => { guildUnfolded = true; openCard({ place: 'keep' }); };
  // the town's card on the enchanter's tab (the Map's tile of set pieces to draw)
  const toEnchanter = () => { townTab = 'enchanter'; openCard({ place: 'town' }); };
  // What a zone, run or chapter pays, at a glance: "18.2k XP · 910 gold an hour", "40 min · 52.1k XP · 2.6k gold".
  const payLine = (time, pay, tail = '') => el('span', { className: 'pay' }, time ? el('span', { className: 'pay-time', textContent: time }) : null,
    el('span', { className: 'pay-xp', textContent: `${compact(pay.xp)} XP` }), el('span', { className: 'pay-gold', textContent: `${compact(pay.gold)} gold${tail}` }));
  // a run's pay for one go (with the approach last chosen, as its card opens), and how long it takes this hero
  function runPayLine(d) {
    const hero = save.hero, choice = APPROACHES[save.approach] ? save.approach : 'steady';
    if (isEndless(d)) return payLine(`${d.roomMinutes} min a place`, runPay(d, hero));
    return payLine(hours(Math.round(heroRunSeconds(hero, d, runPower(hero, d), choice) / 60)).replace('minutes', 'min'), runPay(d, hero, choice));
  }

  function strip(backdrop, caption, fogged = false) {
    return el('div', { className: 'strip' + (fogged ? ' fogged' : '') }, stillScene(backdrop),
      caption ? el('span', { className: 'strip-name', textContent: caption }) : null);
  }

  function zoneRow(z, chosen) {
    const hero = save.hero, a = save.activity;
    const open = zoneOpen(hero, z);
    const here = z.id === a.zone;
    const questing = a.kind === 'quest';
    const tag = here ? el('em', { textContent: questing ? 'Questing' : a.kind === 'dig' ? 'Digging' : 'Camp' }) : open ? null : el('span', { className: 'lv', textContent: `Level ${z.level}` });
    // the zone's round dot, as on the map: the level it opens at, or a padlock
    const dot = el('span', { className: 'qdot' + (open ? '' : ' shut') + (z.id === 'gilded_ossuary' ? ' gilded' : '') }, open ? String(z.level) : icon('lock', ''));
    const head = el('button', { type: 'button', className: 'zone-head', attrs: { 'aria-expanded': String(chosen) },
      onclick: () => { picked = { region: z.region, zone: z.id }; sheet.refresh(fillCard); redraw(); } },
    dot, el('span', { className: 'zone-text' }, el('span', { className: 'name', textContent: z.name }), payLine(null, { xp: xpRate(hero, z), gold: goldRate(hero, z) }, ' an hour')), tag);
    const row = el('div', { className: 'zone-row' + (here ? ' here' : '') + (open ? '' : ' locked') + (chosen ? ' open' : '') }, head);
    if (!chosen) return row;
    const go = () => { sheet.hide(); app.quest(z.id); };
    const running = a.kind === 'run';
    row.append(el('div', { className: 'zone-more' },
      el('p', { className: 'blurb', textContent: z.blurb }),
      open ? el('p', { className: 'sub', textContent: `${num(xpRate(hero, z))} XP and ${num(goldRate(hero, z))} gold an hour; about ${Math.round(dropChance(hero, z) * 30 * 10) / 10} finds an hour.` }) : null,
      !open ? el('p', { className: 'locked-note' }, icon('lock'), el('span', { textContent: `Opens at level ${z.level}.` }))
        : running ? btn(`${hero.name} is in ${inLine(playing(a).name)}`, null, 'btn wide', { disabled: true })
          : a.kind === 'dig' ? btn(fill(MAP_TEXT.digging, { zone: inLine(ZONE_BY_ID[a.zone].name) }), null, 'btn wide', { disabled: true })
          : here && questing ? btn(`${hero.name} is questing here`, null, 'btn wide', { disabled: true })
            : btn(here ? 'Quest again here' : 'Quest here', go, 'btn primary wide')));
    return row;
  }

  // A run's row in its region's card: its mark (a door, a banner, the Beyond's rift), its name, where it is and how big
  // (and how far this hero has taken its Ascended tiers), and the chance to clear it (or the level it opens at). It opens
  // the run card.
  function runRow(d) {
    const hero = save.hero, a = save.activity, open = hero.level >= d.level;
    const inside = a.kind === 'run' && a.run === d.id;
    const asc = ascentsOf(hero, d);
    const size = isEndless(d) ? 'half an hour to six hours' : `${d.rooms.length} rooms and a boss${asc >= 2 ? ` · ${ASCENDED[asc - 1].name} cleared` : asc === 1 && canAscend(d) ? ' · Ascended open' : ''}`;
    return el('button', { type: 'button', className: 'run-row' + (d.type === 'dungeon' ? '' : ` ${d.type}`) + (open ? '' : ' locked') + (inside ? ' inside' : ''),
      onclick: () => { picked = { region: ZONE_BY_ID[d.zone].region, zone: d.zone, run: d.id }; approach = save.approach; tier = startTier(d.id); sheet.refresh(fillCard); sheet.toTop(); redraw(); } },
    icon(markOf(d), markClass(d)),
    el('span', { className: 'run-text' }, el('span', { className: 'name', textContent: d.name }),
      el('span', { className: 'where', textContent: `${plain(ZONE_BY_ID[d.zone].name)} · ${size}` }), runPayLine(d)),
    inside ? el('em', { textContent: isEndless(d) ? 'Out there' : 'Inside' })
      : open ? el('span', { className: 'odds-small', textContent: `${Math.round(clearChance(hero, d) * 100)}%` })
        : el('span', { className: 'lv' }, icon('lock'), `Level ${d.level}`));
  }

  // A chapter's row in its region's card: finished (read it again), the next one (its chance; it opens the chapter's
  // card), or later (its number and level only: a chapter not reached never shows its story).
  function chapterRow(d) {
    const hero = save.hero, a = save.activity, state = chapterState(hero, d), open = hero.level >= d.level;
    const inside = a.kind === 'run' && a.run === d.id;
    if (state === 'later') {
      return el('div', { className: 'run-row chapter later' }, icon('scroll', 'icon cmark'),
        el('span', { className: 'run-text' }, el('span', { className: 'name', textContent: `Chapter ${d.chapter}` }),
          el('span', { className: 'where', textContent: `After chapter ${d.chapter - 1}` })),
        el('span', { className: 'lv' }, icon('lock'), `Level ${d.level}`));
    }
    const go = state === 'done' ? () => { sheet.hide(); app.read(d.id); }
      : () => { picked = { region: ZONE_BY_ID[d.zone].region, zone: d.zone, run: d.id }; approach = save.approach; sheet.refresh(fillCard); sheet.toTop(); redraw(); };
    return el('button', { type: 'button', className: `run-row chapter ${state}` + (open ? '' : ' locked') + (inside ? ' inside' : ''), onclick: go },
      icon(state === 'done' ? 'check' : 'scroll', 'icon cmark'),
      el('span', { className: 'run-text' }, el('span', { className: 'name', textContent: `Chapter ${d.chapter}, ${d.title}` }),
        el('span', { className: 'where', textContent: state === 'done' ? 'Told. Tap to read it again.' : `${plain(ZONE_BY_ID[d.zone].name)} · ${d.rooms.length} scenes and a climax` }),
        state === 'done' ? null : runPayLine(d)),
      state === 'done' ? el('em', { textContent: 'Read' })
        : inside ? el('em', { textContent: 'Inside' })
          : open ? el('span', { className: 'odds-small', textContent: `${Math.round(clearChance(hero, d) * 100)}%` })
            : el('span', { className: 'lv' }, icon('lock'), `Level ${d.level}`));
  }

  // ----- the run card -----
  // Who answers which trait, as one sentence: "Knight answers Undead; nobody answers Elusive or Warded" (Phase 8, step 4: those
  // nobody answers are named together, not "nobody answers Elusive; nobody answers Warded").
  const answerSentence = (list) => {
    const nobody = list.filter((x) => x.startsWith('nobody answers ')).map((x) => x.slice(15));
    const parts = [...list.filter((x) => !x.startsWith('nobody answers ')),
      ...(nobody.length ? [`nobody answers ${nobody.length === 1 ? nobody[0] : `${nobody.slice(0, -1).join(', ')} or ${nobody.at(-1)}`}`] : [])];
    return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')}; ${parts.at(-1)}`;
  };
  // Who answers a trait, in words: the class, the companion along or nobody. (A chapter's card names its story companion.)
  const answerer = (who, x, cls, hero) => (who[x] === 'class' ? `${cls} answers ${x}` : who[x] === 'companion' ? `${companionNames(hero, hero.companion).short} answers ${x}`
    : who[x] === 'set' ? `the ${setAnswering(hero, x).word} set answers ${x}` : `nobody answers ${x}`);
  // The run's own set (Phase 5, step 5; the Sigils): how many of its sigils are drawn and carried, what two and four do, "Carry
  // them" when some drawn are not carried (not in a run), and how its pieces are found.
  function setPart(d) {
    const set = SET_BY_RUN[d.id];
    if (!set) return null;
    const hero = save.hero;
    const odds = d.type === 'raid' ? 'One clear in two' : 'One clear in four';
    // the same trait never counts twice: say who answers it here when the set's answer is not needed
    const by = answers(hero, d)[set.trait];
    const already = setAnswers(hero).includes(set.trait) && by !== 'set'
      ? ` Here ${by === 'class' ? `the ${CLASSES[hero.cls].name}` : (hero.companion ? companionNames(hero, hero.companion).short : 'another')} answers it already.` : '';
    const carry = sigilsDrawn(hero, set.id) && !allCarried(hero, set.id) && save.activity.kind !== 'run'
      ? btn('Carry them', () => app.carrySet(set.id), 'btn small') : null;
    return el('div', { className: 'card-part set-part' }, el('h3', {}, icon('sigil', 'icon'), el('span', { textContent: `The ${set.word} set` })),
      el('p', { className: 'sub', textContent: setLine(hero, set) + already }), carry,
      el('p', { className: 'sub', textContent: `${odds} brings one of its pieces (a helm, armour, gloves or boots whose sigil ${firstName(hero)} lacks, in their own style): Epic, or Legendary at an Ascended tier. A failed run brings none.` }));
  }
  // The run card's "Who goes along": pick a hired companion (free, not in a run), or go to the Guild in the keep.
  const alongCard = (d) => el('div', { className: 'card-part along-part' }, el('h3', {}, icon('guild', 'icon gmark'), el('span', { textContent: 'Who goes along' })),
    alongPart(save, app, d, { toGuild }));
  // What each approach does to this run, from its numbers (js/runs.js, data/dungeons.js): its length, its XP and gold,
  // its injuries.
  function approachText(d, id) {
    const ap = APPROACHES[id], loot = lootOf(d, id);
    if (id === 'steady') return 'The run as planned. Each way pays about the same an hour once resting from injuries is counted.';
    const parts = [];
    parts.push(ap.length < 1 ? `${Math.round((1 - ap.length) * 100)}% faster` : `${Math.round((ap.length - 1) * 100)}% slower`);
    const what = isWorldBoss(d) ? 'XP' : 'XP and gold';
    parts.push(loot > 1 ? `${Math.round((loot - 1) * 100)}% more ${what}` : `${Math.round((1 - loot) * 100)}% less ${what}`);
    parts.push(ap.injury === 0.5 ? 'half as likely to be hurt' : ap.injury < 1 ? `${Math.round((1 - ap.injury) * 100)}% less likely to be hurt` : `${ap.injury} times as likely to be hurt`);
    return `${parts.join(', ')}. The odds stay the same.`.replace(/^./, (c) => c.toUpperCase());
  }

  // What an Ascended tier does to this run (Realmwalker's numbers, js/runs.js; its pay that of a run of the level it
  // matches), with this hero's chance at it.
  function tierText(d, t, chance) {
    if (!t) return 'The run as it is. Clearing it opens Ascended I; clearing each tier opens the next.';
    const A = ASCENDED[t], open = tierOpen(save.hero, d, t);
    const more = t === 1 && d.traits.length === 1 && d.ascendTrait ? `, with ${d.ascendTrait} in its rooms as well` : '';
    return `${Math.round(chance * 100)}% to clear. ${A.difficulty} times as hard and ${t === 1 ? 'a room' : `${t} rooms`} deeper${more}; ` +
      `the XP and gold of a level-${ascend(d, t).payLevel} ${d.type}, ${A.renown} times the renown, finds ${t + 1} tiers better than questing; ${A.injury} times as likely to be hurt.` +
      (open ? '' : ` Opens once ${t === 1 ? 'the run is cleared' : `${ASCENDED[t - 1].name} is cleared`}.`);
  }

  // Every run's card has the same shape (Phase 8, Rob's choice): the chance, who goes along, the approach and the pay first, the
  // details folded under "More about this" (left as the player last had it), and the button to go in always at the card's foot.
  let moreOpen = false;
  const moreBox = (...kids) => el('details', { className: 'more', open: moreOpen, ontoggle: (e) => { moreOpen = e.target.open; } }, el('summary', { textContent: 'More about this' }), kids);
  const goBar = (...kids) => el('div', { className: 'go-bar' }, kids);
  const paySum = (what, pay, finds) => el('p', { className: 'pay-sum' }, el('span', { textContent: `${what} pays` }), el('b', { textContent: `${num(pay.xp)} XP` }), pay.gold ? el('b', { className: 'gold', textContent: `${num(pay.gold)} gold` }) : null,
    finds ? el('b', { textContent: `${finds} finds` }) : null, pay.renown ? el('b', { textContent: `${pay.renown} renown` }) : null);

  function runCard(body, d) {
    if (d.type === 'chapter') return chapterCard(body, d);
    if (isWorldBoss(d)) return bossCard(body, d);
    if (isEndless(d)) return beyondCard(body, d);
    const hero = save.hero, a = save.activity, zone = ZONE_BY_ID[d.zone];
    const choice = APPROACHES[approach] ? approach : 'steady';
    const t = canAscend(d) && TIERS.includes(tier) ? tier : 0;
    const D = ascend(d, t); // the run at the tier picked
    const power = runPower(hero, D);
    const chance = clearChance(hero, D, power);
    const blocked = runBlocked(save, d, t);
    const pay = runPay(D, hero, choice);
    const who = answers(hero, D);
    const cls = CLASSES[hero.cls].name;
    const matchup = D.traits.map((x) => answerer(who, x, cls, hero));
    const sentence = answerSentence;
    const lucky = isLucky(hero) ? ' (with Halfling luck)' : '';
    const length = hours(Math.round(heroRunSeconds(hero, D, power, choice) / 60));
    const inside = a.kind === 'run' && a.run === d.id;
    const done = t ? (ascentsOf(hero, d) > t ? ' · cleared' : '') : isBeaten(save, d) ? ' · beaten' : '';
    const back = btn(`‹ ${zone.name}`, () => { picked = { region: zone.region, zone: zone.id }; sheet.refresh(fillCard); sheet.toTop(); redraw(); }, 'btn small back');
    const go = () => app.guard('run', d.id, () => { sheet.hide(); app.run(d.id, choice, t); });
    const injuries = hero.injuries;
    const risk = `A failed fight or boss hurts the hero ${Math.round(INJURY_ON_FAIL * 100)}% of the time, a failed trap always (less with surplus power, a Dwarf, a Guard along or going in Cautious, more going in Bold${t ? ` or at ${ASCENDED[t].name}` : ''}; never below half).${classRisk(hero)} ` +
      (injuries ? `${hero.name} has ${injuries === 1 ? 'one injury' : 'two injuries'}; two, and the hero must rest six hours.` : `${hero.name} is unhurt; two injuries, and the hero must rest six hours.`);
    const pick = el('div', { className: 'approach', attrs: { role: 'radiogroup', 'aria-label': 'Approach' } },
      APPROACH_IDS.map((id) => el('button', { type: 'button', className: 'appr' + (id === choice ? ' on' : ''), attrs: { role: 'radio', 'aria-checked': String(id === choice) },
        onclick: () => { approach = id; sheet.refresh(fillCard); } }, APPROACHES[id].name)));
    // the Ascended tiers, once the run is open: Normal, I, II, III; a tier not yet opened can be looked at, not gone into
    const tiers = canAscend(d) && hero.level >= d.level ? el('div', { className: 'card-part tier-part' }, el('h3', {}, el('span', { textContent: 'How deep: the Ascended tiers' })),
      el('div', { className: 'approach tiers', attrs: { role: 'radiogroup', 'aria-label': 'Ascended tier' } },
        TIERS.map((n) => el('button', { type: 'button', className: 'appr' + (n === t ? ' on' : '') + (tierOpen(hero, d, n) ? '' : ' shut'),
          attrs: { role: 'radio', 'aria-checked': String(n === t), 'aria-label': n ? `${ASCENDED[n].name}${tierOpen(hero, d, n) ? '' : ', not open yet'}` : 'Normal' },
          onclick: () => { tier = n; sheet.refresh(fillCard); } }, tierOpen(hero, d, n) ? null : icon('lock'), n ? ASCENDED[n].name.replace('Ascended ', '') : 'Normal'))),
      el('p', { className: 'sub', textContent: tierText(d, t, chance) })) : null;
    const deep = canAscend(d) && ascentsOf(hero, d) > 0; // a tier is open: its picker stays in reach; before that it is under "More"
    put(body,
      el('div', { className: 'strip' }, stillRun(d), el('span', { className: 'strip-name' }, icon(markOf(d), markClass(d)), ` ${d.name}`)),
      el('div', { className: 'card-head' }, back,
        el('h2', { textContent: d.name }),
        el('p', { className: 'levels', textContent: `Level ${d.level} · ${TYPE_NAME[d.type]}${t ? `, ${ASCENDED[t].name}` : ''} · ${D.rooms.length} rooms and a boss · about ${length}${done}` }),
        el('p', { className: 'thread', textContent: d.blurb })),
      hero.level >= d.level ? el('p', { className: 'odds' + (d.type === 'raid' ? ' raid' : '') }, `${Math.round(chance * 100)}%`, el('small', { textContent: `to clear${t ? ` ${ASCENDED[t].name}` : ''}${lucky}` })) : null,
      el('p', { className: 'matchup', textContent: `Traits: ${D.traits.join(' and ')}. ${sentence(matchup).replace(/^./, (c) => c.toUpperCase())}.` }),
      alongCard(D),
      deep ? tiers : null,
      el('div', { className: 'card-part approach-part' }, el('h3', {}, el('span', { textContent: 'How to go in' })), pick, el('p', { className: 'sub', textContent: approachText(d, choice) })),
      paySum('A clear', pay, D.drops),
      injuries ? el('p', { className: 'sub hurt', textContent: risk }) : null,
      moreBox(deep ? null : tiers,
        setPart(d),
        movesLine(hero),
        el('ol', { className: 'room-list' },
          D.rooms.map((room, i) => el('li', { className: i >= d.rooms.length ? 'deeper' : '' }, `${room.name[0].toUpperCase()}${room.name.slice(1)} `, el('span', { textContent: `(${KIND_NAME[room.kind]})` }))),
          el('li', { className: 'boss' }, icon('skull'), ` The boss: ${bossLabel(save, d)}`)),
        el('p', { className: 'sub', textContent: `Its finds are ${t ? `${t + 1} tiers` : 'a tier'} better than questing in ${inLine(payZone(d).name)}. ` +
          `The fights bank ${Math.round(ROOM_SHARE * 100)}% of the XP and gold as they go, and a failed run keeps what was banked. Afterwards ${hero.name} quests in ${inLine(ZONE_BY_ID[a.zone].name)} for the rest of the eight hours.` }),
        injuries ? null : el('p', { className: 'sub', textContent: risk })),
      goBar(
        inside ? btn(`${hero.name} is in there now`, null, 'btn wide', { disabled: true })
          : blocked ? btn(blocked, null, 'btn wide', { disabled: true })
            : waxed(btn(`Go in, ${APPROACHES[choice].name}${t ? `, ${ASCENDED[t].name}` : ''}${a.kind === 'quest' ? ' (the eight hours start again)' : ''}`, go, 'btn primary wide'), hero, 'run', d.id),
        injuries && a.kind !== 'run' && a.kind !== 'rest' && a.kind !== 'arena' && a.kind !== 'duel' && a.kind !== 'dig' ? btn(restLabel(hero), () => { sheet.hide(); app.rest(); }, 'btn wide') : null));
  }

  // The Forgotten Beyond's card: the chance to come back whole (on average over every length, and for a short, a middling
  // and the longest expedition), who answers which of its eight traits, the Mythic chance, what each place pays, and
  // "Set out". It has no approach and nothing shortens it; its length is rolled on setting out and never shown.
  function beyondCard(body, d) {
    const hero = save.hero, a = save.activity, zone = ZONE_BY_ID[d.zone];
    const power = runPower(hero, d);
    const pc = (x) => `${Math.round(x * 100)}%`;
    const mid = Math.round((d.shortest + d.longest) / 2);
    const chance = clearChance(hero, d, power);
    const [short, middle, long] = [d.shortest, mid, d.longest].map((n) => clearChance(hero, d, power, n));
    const blocked = runBlocked(save, d);
    const pay = runPay(d, hero);
    const hourRenown = runPay(d, hero, 'steady', 60 / d.roomMinutes).renown;
    const who = answers(hero, d);
    const cls = CLASSES[hero.cls].name;
    // "Paladin answers Undead and Infernal; Garrick answers Swarm"
    const by = (k) => d.traits.filter((x) => who[x] === k);
    const answered = [['class', cls], ['companion', hero.companion ? companionNames(hero, hero.companion).short : '']].filter(([k]) => by(k).length)
      .map(([k, name]) => `${name} answers ${by(k).join(' and ')}`)
      .concat(by('set').map((x) => `the ${setAnswering(hero, x).word} set answers ${x}`));
    const others = d.traits.filter((x) => !who[x]).length;
    const lucky = isLucky(hero) ? ' (with Halfling luck)' : '';
    const inside = a.kind === 'run' && a.run === d.id;
    const back = btn(`‹ ${zone.name}`, () => { picked = { region: zone.region, zone: zone.id }; sheet.refresh(fillCard); sheet.toTop(); redraw(); }, 'btn small back');
    const go = () => app.guard('run', d.id, () => { sheet.hide(); app.run(d.id, 'steady'); });
    const injuries = hero.injuries;
    const hurtNote = el('p', { className: 'sub' + (injuries ? ' hurt' : ''), textContent: `A place gone wrong hurts the hero ${Math.round(INJURY_ON_FAIL * 100)}% of the time, a trap always (less with surplus power, a Dwarf or a Guard along; never below half), and ends the expedition.${classRisk(hero)} ` +
        (injuries ? `${hero.name} has ${injuries === 1 ? 'one injury' : 'two injuries'}; two, and the hero must rest six hours.` : `${hero.name} is unhurt.`) });
    put(body,
      el('div', { className: 'strip' }, stillRun(d), el('span', { className: 'strip-name' }, icon('rift', 'icon bmark'), ` ${d.name}`)),
      el('div', { className: 'card-head' }, back,
        el('h2', { textContent: d.name }),
        el('p', { className: 'levels', textContent: `Level ${d.level} · ${TYPE_NAME[d.type]} · ${d.shortest} to ${d.longest} places, ${hours(d.shortest * d.roomMinutes)} to ${hours(d.longest * d.roomMinutes)}${isBeaten(save, d) ? ' · crossed' : ''}` }),
        el('p', { className: 'thread', textContent: d.blurb })),
      hero.level >= d.level ? el('p', { className: 'odds beyond' }, pc(chance), el('small', { textContent: `to come back whole${lucky}` })) : null,
      el('p', { className: 'matchup', textContent: `Every trait is out there, each place one of them at random. ${answered.length ? `${answered.join('; ').replace(/^./, (c) => c.toUpperCase())}; nobody answers the other ${others}.` : 'Nobody answers any of them.'}` }),
      alongCard(d),
      el('p', { className: 'sub mythic', textContent: `Back whole, ${hero.name} brings a Mythic weapon home ${pc(MYTHIC_LOW)} of the time after the shortest expedition, more for each place crossed, ${pc(MYTHIC_HIGH)} after the longest. An expedition that falls brings nothing Mythic back, and nothing else Mythic is ever found.` }),
      paySum('Each place crossed', { ...pay, renown: 0 }, 0),
      injuries ? hurtNote : null,
      moreBox(
        el('p', { className: 'sub', textContent: `That is over every length an expedition may have, each as likely: the shortest (${hours(d.shortest * d.roomMinutes)}) ${pc(short)}, a middling one (${hours(mid * d.roomMinutes)}) ${pc(middle)}, the longest (${hours(d.longest * d.roomMinutes)}) ${pc(long)}. Nobody knows how long an expedition will be until it is over.` }),
        movesLine(hero),
        el('p', { className: 'sub', textContent: `Each place crossed pays ${num(pay.xp)} XP and ${num(pay.gold)} gold, kept if the expedition falls; coming back whole pays renown for the time out there (${hourRenown} an hour). ` +
          `Nothing shortens the Beyond: there is no approach to pick, and surplus power does not hurry it. Afterwards ${hero.name} quests in ${inLine(ZONE_BY_ID[a.zone].name)} for the rest of the eight hours.` }),
        injuries ? null : hurtNote),
      goBar(
        inside ? btn(`${hero.name} is out there now`, null, 'btn wide', { disabled: true })
          : blocked ? btn(blocked, null, 'btn wide', { disabled: true })
            : waxed(btn(`Set out${a.kind === 'quest' ? ' (the eight hours start again)' : ''}`, go, 'btn primary wide'), hero, 'run', d.id),
        injuries && a.kind !== 'run' && a.kind !== 'rest' && a.kind !== 'arena' && a.kind !== 'duel' && a.kind !== 'dig' ? btn(restLabel(hero), () => { sheet.hide(); app.rest(); }, 'btn wide') : null));
  }

  // A World Boss's card (Phase 6, step 5): "Something stirs at {zone}" until it is felled, then its name; the rung, its phases (the
  // last veiled), the chance to fell it, who answers which trait, who goes along, the approach, the pay (XP and renown, no gold, no
  // finds) and the warning that it hurts the hero even when it falls.
  function bossCard(body, d) {
    const hero = save.hero, a = save.activity, zone = ZONE_BY_ID[d.zone];
    const D = bossNow(hero, d), named = isBeaten(save, d);
    const choice = APPROACHES[approach] ? approach : 'steady';
    const power = runPower(hero, D), chance = clearChance(hero, D, power);
    const blocked = runBlocked(save, d, d.endless ? hero.endless : 0);
    const pay = runPay(D, hero, choice);
    const who = answers(hero, D), cls = CLASSES[hero.cls].name;
    const matchup = D.traits.map((x) => answerer(who, x, cls, hero));
    const sentence = answerSentence;
    const lucky = isLucky(hero) ? ' (with Halfling luck)' : '';
    const length = hours(Math.round(heroRunSeconds(hero, D, power, choice) / 60));
    const fighting = a.kind === 'run' && a.run === d.id;
    const injuries = hero.injuries;
    const pc = (x) => `${Math.round(x * 100)}%`;
    const back = btn(`‹ ${zone.name}`, () => { picked = { region: zone.region, zone: zone.id }; sheet.refresh(fillCard); sheet.toTop(); redraw(); }, 'btn small back');
    const go = () => { sheet.hide(); app.run(d.id, choice, d.endless ? hero.endless : 0); };
    const pick = el('div', { className: 'approach', attrs: { role: 'radiogroup', 'aria-label': 'Approach' } },
      APPROACH_IDS.map((id) => el('button', { type: 'button', className: 'appr' + (id === choice ? ' on' : ''), attrs: { role: 'radio', 'aria-checked': String(id === choice) },
        onclick: () => { approach = id; sheet.refresh(fillCard); } }, APPROACHES[id].name)));
    const grown = d.endless && hero.endless ? ` Felled ${hero.endless === 1 ? 'once' : `${hero.endless} times`}: each time it comes back ${Math.round((WORLD_BOSS.endless - 1) * 100)}% stronger, and pays ${Math.round((WORLD_BOSS.endless - 1) * 100)}% more.` : '';
    put(body,
      el('div', { className: 'strip' }, stillRun(d), el('span', { className: 'strip-name' }, icon('swirl', 'icon wmark'), ` ${named ? d.boss.name : d.name}`)),
      el('div', { className: 'card-head' }, back,
        el('p', { className: 'kicker' }, icon('swirl', 'icon wmark'), el('span', { textContent: `World Boss, rung ${d.rung} of ${WORLD_RUNS.length}${d.endless ? ', the endless rung' : ''}` })),
        el('h2', { textContent: named ? d.boss.name : d.name }),
        el('p', { className: 'levels', textContent: `${roomsOf(D).length} phases · about ${length} · ${D.traits.join(' and ')}` }),
        el('p', { className: 'thread', textContent: named ? BOSS_BY_ID[d.bossId].felled : d.blurb })),
      el('p', { className: 'odds worldboss' }, pc(chance), el('small', { textContent: `to fell it${lucky}` })),
      el('p', { className: 'sub', textContent: `Every phase is fought like a boss: lose one and the fight is over.${grown}` }),
      el('p', { className: 'matchup', textContent: `Traits: ${D.traits.join(' and ')}, either in any phase. ${sentence(matchup).replace(/^./, (c) => c.toUpperCase())}.` }),
      alongCard(D),
      el('div', { className: 'card-part approach-part' }, el('h3', {}, el('span', { textContent: 'How to go in' })), pick, el('p', { className: 'sub', textContent: approachText(D, choice) })),
      paySum('Felling it', pay, 0),
      el('p', { className: 'sub hurt', textContent: `It may wound ${hero.name} even when it falls: ${pc(clearWoundChance(hero, D, power, null, choice))} of the time, going in ${APPROACHES[choice].name}.${injuries ? ` ${hero.name} has ${injuries === 1 ? 'one injury' : 'two injuries'}; two, and the hero must rest six hours.` : ''}` }),
      moreBox(
        movesLine(hero),
        el('ol', { className: 'room-list' },
          D.rooms.map((room) => el('li', {}, `${room.name[0].toUpperCase()}${room.name.slice(1)}`)),
          el('li', { className: 'boss' }, icon('skull'), ` Last: ${named ? D.boss.room : 'what waits at the end'}`)),
        el('p', { className: 'sub', textContent: `Each phase held banks ${Math.round(ROOM_SHARE * 100)}% of the XP, shared out, and a lost fight keeps what was banked. ` +
          (d.endless ? 'It never stays down: felled, it rises again here.' : `Felled, it is gone, and something else stirs.`) + ` Afterwards ${hero.name} quests in ${inLine(ZONE_BY_ID[a.zone].name)} for the rest of the eight hours.` }),
        el('p', { className: 'sub' + (injuries ? ' hurt' : ''), textContent: `A World Boss hurts the hero even when it falls: ${pc(WORLD_BOSS.onClear)} of the time after a win, ${pc(WORLD_BOSS.onFail)} after a lost phase (less with surplus power, fewer-injury bonuses and Cautious, never below half). ` +
          `For ${hero.name} going in ${APPROACHES[choice].name}: ${pc(clearWoundChance(hero, D, power, null, choice))} after felling it.${classRisk(hero)} ` +
          (injuries ? `${hero.name} has ${injuries === 1 ? 'one injury' : 'two injuries'}; two, and the hero must rest six hours.` : `${hero.name} is unhurt; two injuries, and the hero must rest six hours.`) })),
      goBar(
        fighting ? btn(`${hero.name} is fighting it now`, null, 'btn wide', { disabled: true })
          : blocked ? btn(blocked, null, 'btn wide', { disabled: true })
            : btn(`Go in, ${APPROACHES[choice].name}${a.kind === 'quest' ? ' (the eight hours start again)' : ''}`, go, 'btn primary wide'),
        injuries && a.kind !== 'run' && a.kind !== 'rest' && a.kind !== 'arena' && a.kind !== 'duel' && a.kind !== 'dig' ? btn(restLabel(hero), () => { sheet.hide(); app.rest(); }, 'btn wide') : null));
  }

  // A campaign chapter's card: the run card's parts, told as a chapter (scenes and a climax, who travels with the hero),
  // with "Set out"; a finished chapter's card offers its story to read again.
  function chapterCard(body, d) {
    const hero = save.hero, a = save.activity, zone = ZONE_BY_ID[d.zone];
    const choice = APPROACHES[approach] ? approach : 'steady';
    const state = chapterState(hero, d);
    const power = runPower(hero, d);
    const chance = clearChance(hero, d, power);
    const blocked = runBlocked(save, d);
    const pay = runPay(d, hero, choice);
    const who = answers(hero, d);
    const cls = CLASSES[hero.cls].name, escort = d.escort ? castOf(d, d.escort).short : 'the Warden escort';
    const matchup = d.traits.map((t) => (who[t] === 'class' ? `${cls} answers ${t}` : who[t] === 'escort' ? `${escort} answers ${t}`
      : who[t] === 'set' ? `the ${setAnswering(hero, t).word} set answers ${t}` : `nobody answers ${t}`));
    const sentence = answerSentence;
    const lucky = isLucky(hero) ? ' (with Halfling luck)' : '';
    const minutes = Math.round(heroRunSeconds(hero, d, power, choice) / 60);
    const inside = a.kind === 'run' && a.run === d.id;
    const back = btn(`‹ ${zone.name}`, () => { picked = { region: zone.region, zone: zone.id }; sheet.refresh(fillCard); sheet.toTop(); redraw(); }, 'btn small back');
    const head = el('div', { className: 'card-head' }, back,
      el('p', { className: 'kicker' }, icon('scroll', 'icon cmark'), el('span', { textContent: `${storyOf(hero).name}, chapter ${d.chapter} of ${storyOf(hero).chapters.length}` })),
      el('h2', { textContent: d.title }),
      el('p', { className: 'levels', textContent: `Level ${d.level} · ${d.rooms.length} scenes and a climax · about ${minutes} minutes${d.escort ? ` · with ${castOf(d, d.escort).short}` : ''}` }),
      el('p', { className: 'thread', textContent: d.blurb }));
    const strip = el('div', { className: 'strip' }, stillRun(d), el('span', { className: 'strip-name' }, icon('scroll', 'icon cmark'), ` Chapter ${d.chapter}`));
    if (state === 'done') {
      put(body, strip, head, el('p', { className: 'sub', textContent: `This chapter is told. ${hero.name} beat ${d.boss.name}.` }),
        btn('Read it again', () => { sheet.hide(); app.read(d.id); }, 'btn primary wide'));
      return;
    }
    const injuries = hero.injuries;
    const go = () => app.guard('run', d.id, () => { sheet.hide(); app.run(d.id, choice); });
    const pick = el('div', { className: 'approach', attrs: { role: 'radiogroup', 'aria-label': 'Approach' } },
      APPROACH_IDS.map((id) => el('button', { type: 'button', className: 'appr' + (id === choice ? ' on' : ''), attrs: { role: 'radio', 'aria-checked': String(id === choice) },
        onclick: () => { approach = id; sheet.refresh(fillCard); } }, APPROACHES[id].name)));
    const hurtNote = el('p', { className: 'sub' + (injuries ? ' hurt' : ''), textContent: `A failed fight or climax hurts the hero ${Math.round(INJURY_ON_FAIL * 100)}% of the time, a failed trap always (less going Cautious, more going Bold; never below half).${classRisk(hero)} ` +
        (injuries ? `${hero.name} has ${injuries === 1 ? 'one injury' : 'two injuries'}; two, and the hero must rest six hours.` : `${hero.name} is unhurt.`) });
    put(body, strip, head,
      hero.level >= d.level ? el('p', { className: 'odds chapter' }, `${Math.round(chance * 100)}%`, el('small', { textContent: `to finish${lucky}` })) : null,
      el('p', { className: 'matchup', textContent: `Traits: ${d.traits.join(' and ')}. ${sentence(matchup).replace(/^./, (c) => c.toUpperCase())}.` }),
      companionIn(hero) && d.escort ? el('p', { className: 'sub', textContent: `${castOf(d, d.escort).short} travels with ${hero.name} in this chapter; ${companionNames(hero, companionIn(hero)).short} waits at camp until it is over.` }) : null,
      el('div', { className: 'card-part approach-part' }, el('h3', {}, el('span', { textContent: 'How to go' })), pick, el('p', { className: 'sub', textContent: approachText(d, choice) })),
      paySum('Finishing it', pay, d.drops),
      injuries ? hurtNote : null,
      moreBox(
        movesLine(hero),
        el('ol', { className: 'room-list' },
          d.rooms.map((room) => el('li', {}, `${room.name[0].toUpperCase()}${room.name.slice(1)} `, el('span', { textContent: `(${KIND_NAME[room.kind]})` }))),
          el('li', { className: 'boss' }, icon('skull'), ` The climax: ${bossLabel(save, d)}`)),
        el('p', { className: 'sub', textContent: `Finishing it opens ${d.chapter < storyOf(hero).chapters.length ? `chapter ${d.chapter + 1}` : 'the Hall of Legends to the hero'}. ` +
          `The fights bank ${Math.round(ROOM_SHARE * 100)}% of the XP and gold as they go; a chapter that goes wrong keeps what was banked and can be tried again. Afterwards ${hero.name} quests in ${inLine(ZONE_BY_ID[a.zone].name)} for the rest of the eight hours.` }),
        injuries ? null : hurtNote),
      goBar(
        inside ? btn(`${hero.name} is in this chapter now`, null, 'btn wide', { disabled: true })
          : blocked ? btn(blocked, null, 'btn wide', { disabled: true })
            : waxed(btn(`Set out, ${APPROACHES[choice].name}${a.kind === 'quest' ? ' (the eight hours start again)' : ''}`, go, 'btn primary wide'), hero, 'run', d.id),
        injuries && a.kind !== 'run' && a.kind !== 'rest' && a.kind !== 'arena' && a.kind !== 'duel' && a.kind !== 'dig' ? btn(restLabel(hero), () => { sheet.hide(); app.rest(); }, 'btn wide') : null));
  }

  // ----- the hero on the map -----
  // Standing on their zone's dot; when the zone changes while the map is on screen, walking the road there.
  let shownZone = null;
  let trip = null; // { legs: [{ path, rev, len }], total, t0, ms }
  let pose = '';
  function setPose(hero, facing, still) {
    const partner = partnerOf(save);
    const want = `${gearKey(hero)}|${facing}|${still}|${partner?.key ?? ''}`;
    if (want === pose) return;
    pose = want;
    walkView.set({ look: noPet(lookOf(hero)), anim: 'walk', facing, still }); // too small for the wolf at heel
    compCanvas.hidden = !partner;
    walker.classList.toggle('face-left', facing === 'left'); // the companion a step behind, whichever way the hero walks
    if (partner) compView.set({ look: partner.look, anim: 'walk', facing, still });
  }
  function toPixels(pt) {
    const box = svgNow.getBoundingClientRect(), f = frame.getBoundingClientRect();
    return [box.left - f.left + (pt.x / shown.w) * box.width, box.top - f.top + (pt.y / shown.h) * box.height];
  }
  function stand(at) {
    const [x, y] = toPixels(at);
    walker.style.left = `${x}px`;
    walker.style.top = `${y}px`;
  }
  // the road from one zone to another in the view drawn: along the spur to the road if starting off it, along the
  // road, out along a spur
  function route(from, to) {
    const legs = [];
    const index = (id) => shown.road.indexOf(id);
    const onRoad = (id) => (index(id) >= 0 ? index(id) : index(SPOTS[id].spur));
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
    setSide(null);
    stand(pt);
    requestAnimationFrame(stepTrip);
  }
  // where the hero stands in the view drawn: on their zone's dot, or at a run's marker while in it; nowhere when that is
  // in another region's close-up
  const standAt = (a) => (a.kind === 'run' ? shown.runs[a.run] ?? shown.chapters[RUN_BY_ID[a.run]?.spot] ?? shown.bosses[RUN_BY_ID[a.run]?.bossId] ?? shown.spots[RUN_BY_ID[a.run]?.zone] : a.kind === 'arena' ? shown.places.find((p) => p.id === 'town') : shown.spots[a.kind === 'duel' ? save.hero.rival.zone : a.zone]);
  function rest() {
    const at = standAt(save.activity);
    if (!at) { walker.hidden = true; return; }
    setPose(save.hero, 'down', true);
    stand({ x: at.x, y: at.y + 7 });
    setSide(sideAt(at));
  }
  // Where the companion stands while the hero stands still: beside them, on whichever side covers no name on the map
  // drawn (measured from the names themselves; the left when both are clear), else a step behind them. Walking, a step
  // behind, away from the way the hero faces.
  let namesOf = null, namesBoxes = [];
  function sideAt(at) {
    if (compCanvas.hidden || !svgNow) return null;
    if (namesOf !== svgNow) { namesOf = svgNow; namesBoxes = [...svgNow.querySelectorAll('.map-name')].map((t) => t.getBBox()); }
    const clear = (x0, x1) => at.x + x0 > 3 && at.x + x1 < shown.w - 3 &&
      !namesBoxes.some((b) => b.x < at.x + x1 && at.x + x0 < b.x + b.width && b.y < at.y - 4 && at.y - 50 < b.y + b.height);
    return clear(-26, -8) ? 'left' : clear(8, 26) ? 'right' : null;
  }
  function setSide(side) {
    walker.classList.toggle('side-left', side === 'left');
    walker.classList.toggle('side-right', side === 'right');
  }
  let shownView = null;
  function placeWalker() {
    const a = save.activity, zone = mapZone(a);
    const visible = !section.hidden && !zoom && svgNow && svgNow.getBoundingClientRect().width > 0 && !!standAt(a);
    walker.hidden = !visible;
    if (!visible) { trip = null; shownZone = zone; shownView = view; return; }
    if (zone !== shownZone) {
      const from = shownZone;
      shownZone = zone;
      // walked only along the road drawn, and only when the view has not changed under it
      if (from && shownView === view && !document.hidden && shown.spots[from] && shown.spots[zone]) { walkTo(from, zone); return; }
      trip = null;
    }
    shownView = view;
    if (!trip) rest();
  }
  new ResizeObserver(() => { if (save && !trip) placeWalker(); if (save) placeRival(); }).observe(frame);

  function redraw() {
    if (!save) return;
    mapKey = '';
    update(save);
  }

  function update(next) {
    save = next;
    const hero = save.hero, a = save.activity, zone = ZONE_BY_ID[a.zone];
    // the view: the close-up of the hero's region, unless the player picked another (or the world)
    if (view === null || (follow && view !== heroRegion(save))) { view = heroRegion(save); follow = true; }
    drawBar(hero);
    const questing = a.kind === 'quest', running = a.kind === 'run', resting = a.kind === 'rest', fighting = a.kind === 'arena', dueling = a.kind === 'duel', digging = a.kind === 'dig';
    const d = running ? playing(a) : null; // the run at its Ascended tier
    const rooms = d ? roomsOf(d) : [], room = rooms[a.room];
    const endless = running && isEndless(d);

    // the line at the top, and the clock
    let clock = null;
    if (running) {
      const done = rooms.slice(0, a.room).reduce((n, r, i) => n + roomTime(hero, d, a.share, i, r), 0) + a.elapsed;
      const chapter = d.type === 'chapter';
      const boss = isWorldBoss(d), named = boss && isBeaten(save, d);
      setText(nowName, named ? d.boss.name : d.name);
      if (boss) {
        // a World Boss (Phase 6, step 5): its phases, the last veiled until it is felled
        const total = rooms.reduce((n, r, i) => n + roomTime(hero, d, a.share, i, r), 0);
        setText(nowLine, `Phase ${a.room + 1} of ${rooms.length}, ${room.kind === 'boss' ? (named ? room.name : 'what waits at the end') : room.name}.`);
        nowBar.set(done / total);
        clock = { at: total - done, word: 'left of the fight' };
      } else if (endless) {
        // the Forgotten Beyond: how long out so far, never how long to go; the bar runs against the longest expedition
        setText(nowLine, `Place ${a.room + 1}, ${room.name}. Nobody knows how much longer.`);
        nowBar.set(done / runSeconds(d, a.power));
        clock = { at: done, word: 'out there' };
      } else {
        const total = rooms.reduce((n, r, i) => n + roomTime(hero, d, a.share, i, r), 0);
        setText(nowLine, `${chapter ? 'Scene' : 'Room'} ${a.room + 1} of ${rooms.length}, ${room.kind === 'boss' ? (chapter ? 'the climax' : 'the boss') : room.name}.`);
        nowBar.set(done / total);
        clock = { at: total - done, word: `left of the ${chapter ? 'chapter' : 'run'}` };
      }
    } else if (fighting) {
      // the Arena (Phase 6, step 2): the fight under way, its fighter and the chance to win it
      setText(nowName, 'The Arena in Millbrook');
      setText(nowLine, `Fight ${a.fight} against ${isChampion(a.fight) ? foeName(a) : `a ${foeName(a).replace(/^./, (c) => c.toLowerCase())}`}, ${pct(winChance(hero.level, a.power, a.fight))} to win.`);
      nowBar.set(a.elapsed / ARENA.fightSeconds);
      clock = { at: ARENA.fightSeconds - a.elapsed, word: 'left of the fight' };
    } else if (dueling) {
      // a duel with the Nemesis (Phase 6, step 4): its chance, fixed as it began, and the time left
      setText(nowName, `A duel with ${rivalFirst(hero.rival)}`);
      setText(nowLine, `At ${ZONE_BY_ID[hero.rival.zone].name.replace(/^The /, 'the ')}, ${pct(duelChance(a.power, a.rival))} to win.`);
      nowBar.set(a.elapsed / a.duelFor);
      clock = { at: a.duelFor - a.elapsed, word: 'left of the duel' };
    } else if (digging) {
      // a treasure map's dig (js/treasure.js), then questing there
      setText(nowName, fill(MAP_TEXT.digging, { zone: inLine(zone.name) }));
      setText(nowLine, save.map?.zones.length > 1 ? `${fill(MAP_TEXT.chance, { n: save.map.zones.length })} that it's the right place.` : 'This has to be the place.');
      nowBar.set(a.elapsed / DIG_SECONDS);
      clock = { at: DIG_SECONDS - a.elapsed, word: 'left of the dig' };
    } else if (resting) {
      setText(nowName, `Resting near ${zone.name.replace(/^The /, 'the ')}`);
      setText(nowLine, `Then ${hero.injuries >= 2 ? 'both injuries are' : 'the injury is'} healed.`);
      nowBar.set(a.elapsed / a.restFor);
      clock = { at: a.restFor - a.elapsed, word: 'left of the rest' };
    } else {
      setText(nowName, zone.name);
      setText(nowLine, questing ? 'Questing for eight hours, then camp' : 'At camp. The eight hours are done.');
      nowBar.set(a.secs / SESSION);
      if (questing) clock = { at: SESSION - a.secs, word: 'left questing' };
    }
    nowBar.hidden = a.kind === 'camp';
    nowClock.hidden = sceneClock.hidden = !clock;
    if (clock) {
      setText(clockNum, countdown(clock.at));
      setText(clockWord, clock.word);
      setText(sceneClock, `${countdown(clock.at)} ${clock.word === 'out there' ? 'out there' : 'left'}`);
    }
    const nk = `${a.kind}|${a.zone}|${hero.injuries}|${a.run}`;
    if (nk !== nowKey) {
      nowKey = nk;
      const restBtn = hero.injuries && (questing || a.kind === 'camp') ? btn('Rest', () => app.rest(), 'btn') : null;
      put(nowAct, restBtn, a.kind === 'camp' ? btn('Quest again', () => app.quest(zone.id), 'btn primary') : null);
      now.classList.toggle('camp', a.kind === 'camp');
      put(nowMark, running ? icon(markOf(d), markClass(d)) : fighting ? icon('fight', 'icon amark') : dueling ? icon('mask', 'icon rmark') : digging ? icon(KMARK.map, 'icon mapmark') : el('span', { className: 'qmark' }));
      now.style.setProperty('--region', AREA_BY_ID[zone.region].color);
    }

    welcome.hidden = welcomed() || save.hall.length > 0; // only for the first hero a player makes
    // the day's decree (Phase 6, step 2), under the top line; tapping it opens Millbrook's card at the herald
    if (hero.decree !== decreeKey) {
      decreeKey = hero.decree;
      const strip = decreeStrip(hero, () => openCard({ place: 'town' }));
      decreeNote.hidden = !strip;
      put(decreeNote, strip);
    }

    // what waits for the player. The story told: the hero may retire (Phase 7; not in a run, on the sand or in a duel). The fork,
    // once reached (it waits until a run is over), or with none waiting the skill points to spend (not in a run). Sealed finds and
    // encounters on the road, in a run too (opening a find changes only the look; the road's card says it waits).
    // (a vow against evolving or learning keeps its notice quiet: js/vows.js)
    const options = holds(hero, 'old_road') ? [] : evolveOptions(hero);
    const points = options.length || running || holds(hero, 'untaught') ? 0 : pointsToSpend(hero);
    const sealed = sealedSlots(hero).length, road = hero.road.length, retire = !retireBlocked(save);
    const toDraw = running ? 0 : piecesToDraw(hero).length; // set pieces whose sigils the enchanter can draw (not in a run)
    const wk = `${hero.id}|${retire}|${options.join()}|${running}|${points}|${sealed}|${road}|${toDraw}|${errandKey(save)}|${digging}|${mapSig(save)}`;
    if (wk !== waitKey) {
      waitKey = wk;
      const tile = (ic, title, sub, go) => el('button', { type: 'button', className: 'wait-tile', onclick: go, disabled: !go }, icon(ic, 'icon'), el('span', {}, el('b', { textContent: title }), el('small', { textContent: sub })));
      const tiles = [
        options.length ? tile('signfork', 'Choose a class', running ? 'once the run is over' : options.map((id) => CLASSES[id].name).join(' or '), running ? null : () => app.choose()) : null,
        points ? tile('spark', `${points} skill point${points === 1 ? '' : 's'}`, 'to spend', () => app.skills()) : null,
        sealed ? tile('coffer', `${sealed} find${sealed === 1 ? '' : 's'}`, 'to open', () => app.reveal()) : null,
        toDraw ? tile('sigil', `${toDraw} set piece${toDraw === 1 ? '' : 's'}`, 'to draw', () => toEnchanter()) : null,
        road ? tile('signpost', 'On the road', road === 1 ? 'something happened' : `${road} things happened`, () => app.road()) : null,
        backNow(save).length ? tile('guild', backTitle(save), 'from an errand', () => app.errandsBack()) : null,
        save.map && !digging ? tile(KMARK.map, MAP_TEXT.title, mapKnown(save.map) ? 'one place left' : `${save.map.pieces} of 4 pieces`, () => app.map()) : null,
        retire ? tile('laurel', 'Retire', 'the story is told', () => app.retire()) : null,
      ].filter(Boolean);
      waiting.hidden = !tiles.length;
      put(waiting, tiles);
    }

    // the map
    const along = companionIn(hero);
    const key = `${mapSig(save)}|${view}|${hero.level}|${hero.arc}|${hero.chapters}|${a.zone}|${a.kind}|${a.run ?? ''}|${hero.injuries}|${along ?? ''}|${along ? rankOf(hero, along) : ''}|${hero.hired.length}|${hero.rival.given}|${hero.rival.zone}|${hero.rival.fate}|${hero.rival.defeats}|${picked?.rival ? 'r' : ''}|${picked?.region ?? ''}|${picked?.zone ?? ''}|${picked?.place ?? ''}|${picked?.run ?? ''}|${keepStageOf(keepTotal(hero))}`;
    if (key !== mapKey) {
      mapKey = key;
      svgNow?.remove();
      svgNow = draw(hero, a);
      mapBar.after(svgNow);
    }
    placeWalker();
    placeRival();

    // the card, while it is open
    // (the town's card also once a minute: the temple's price falls as a rest goes on)
    // (and the keep's when the hero comes to afford the next hire)
    // (and when the enchanter, the smith, the shop or the tavern has worked, or what can be afforded has changed)
    const ck = picked?.run ? `${key}|${errandKey(save)}|${Object.values(hero.carry).join()}|${JSON.stringify(hero.sigils)}` : picked?.rival ? `${key}|${rivalKey(save)}` : picked?.place === 'town' ? `${key}|${Math.floor(save.clock / 60000)}|${townKey(save)}|${arenaKey(save)}` : picked?.place === 'keep' ? `${key}|${hero.gold >= (hireFee(hero) ?? Infinity)}|${keepKey(hero)}|${vowKey(hero)}|${errandKey(save)}` : key;
    if (sheet.open && ck !== sheetKey) { sheetKey = ck; sheet.refresh(fillCard); }
    if (sheet.open && picked?.place === 'town' && purseGold) { setText(purseGold, num(hero.gold)); setText(purseDust, num(hero.dust)); }

    // the scene and the numbers
    const falling = fallen && Date.now() < fallen.until && !running && !fighting && !dueling;
    if (!falling) fallen = null;
    scene.node.hidden = running || fighting || dueling || falling;
    runScene.node.hidden = !running && !fighting && !dueling && !falling;
    const showRun = (args) => { lastRun = args; runScene.update(args); };
    if (falling) {
      runScene.update({ ...fallen.args, fall: true }); // the words above and below stay as they were the second it was lost
    } else if (dueling) {
      // the duel: the hero alone against the rival, out in their zone (no companion: it is one on one)
      const { room: dr, trait } = duelRoom(hero);
      showRun({ d: duelRun(hero), room: dr, trait, hero, look: lookOf(hero), key: gearKey(hero), partner: null, carried: [] });
      setText(where, ZONE_BY_ID[hero.rival.zone].name);
      setText(task, `Dueling ${rivalName(hero.rival)}`);
      beatBar.hidden = false;
      beatBar.set(a.elapsed / a.duelFor);
      roomLeft(a.duelFor - a.elapsed);
    } else if (fighting) {
      // the Arena: the hero alone on the sand against the fighter of the moment (no companion: it is one on one)
      const { room: fr, trait } = arenaRoom(a);
      showRun({ d: ARENA_RUN, room: fr, trait, hero, look: lookOf(hero), key: gearKey(hero), partner: null, carried: [] });
      setText(where, 'The Arena');
      setText(task, `Fight ${a.fight}: ${isChampion(a.fight) ? foeName(a) : `the ${foeName(a).replace(/^./, (c) => c.toLowerCase())}`}`);
      beatBar.hidden = false;
      beatBar.set(a.elapsed / ARENA.fightSeconds);
      roomLeft(ARENA.fightSeconds - a.elapsed);
    } else if (running) {
      showRun({ d, room, trait: a.traits[a.room], hero, look: lookOf(hero), key: gearKey(hero), partner: partnerOf(save),
        carried: Object.values(hero.gear).filter((i) => i?.sealed === 'chest' || i?.sealed === 'coffer').map((i) => i.sealed) });
      setText(where, `${room.name[0].toUpperCase()}${room.name.slice(1)}`); // the boss's room is named, never the boss
      const boss = bossLabel(save, d);
      setText(task, endless ? `Crossing ${room.name}` : { fight: `Fighting through ${room.name}`, trap: `Getting past ${room.name}`, treasure: `Searching ${room.name}`,
        shrine: `At ${room.name}`, boss: `Facing ${boss}` }[room.kind]);
      beatBar.hidden = false;
      const inRoom = Math.max(1, roomTime(hero, d, a.share, a.room, room));
      beatBar.set(a.elapsed / inRoom);
      roomLeft(inRoom - a.elapsed);
    } else {
      lastRun = null;
      scene.update({ zone, backdrop: zone.backdrop, walking: questing, camp: !questing && !digging, sit: resting, dig: digging ? digStage(a) : null, look: digging ? digLook(hero) : lookOf(hero), key: gearKey(hero), partner: partnerOf(save) });
      setText(where, zone.name);
      setText(task, questing ? zone.tasks[a.task] ?? zone.tasks[0] : digging ? `${fill(MAP_TEXT.digging, { zone: inLine(zone.name) })}.` : resting ? `${hero.name} is resting by the fire.` : `${hero.name} is at camp, waiting for word.`);
      beatBar.hidden = !questing && !resting && !digging;
      beatBar.set(digging ? a.elapsed / DIG_SECONDS : resting ? a.elapsed / a.restFor : a.beat / BEAT);
      roomLeft(null);
    }
    runBox.hidden = !running;
    if (running) drawRunBox(hero, a, d, rooms);
    const need = xpToNext(hero.level);
    put(levelLine, el('span', { textContent: `Level ${hero.level}` }), el('span', { textContent: `${num(hero.xp)} / ${num(need)} XP` }));
    xpBar.set(hero.xp / need);
    if (dueling) {
      setText(rates, `A win pays ${num(a.bank.xp)} XP, ${num(a.bank.gold)} gold and ${a.bank.finds} find${a.bank.finds === 1 ? '' : 's'}. A loss costs nothing.`);
      setText(nextRoll, `Then questing in ${inLine(zone.name)} for the rest of the eight hours.`);
    } else if (fighting) {
      const b = a.bank;
      setText(rates, `Won so far: ${num(b.xp)} XP and ${num(b.gold)} gold; the crowd's purse ×${purseOf(a.fight - 1).toFixed(1)}. A loss or a wound ends the run, and it always ends in a wound.`);
      setText(nextRoll, `${pct(winChance(hero.level, a.power, a.fight))} to win this fight; ${pct(woundChance(hero, a.fight))} to be carried off wounded after it. Then questing in ${inLine(zone.name)} for the rest of the eight hours.`);
    } else if (endless) {
      const b = a.bank;
      setText(rates, `Gathered so far: ${num(b.xp)} XP and ${num(b.gold)} gold. A fall keeps it.`);
      setText(nextRoll, `Back whole after this place, a ${Math.round(mythicChance(d, a.room + 1) * 100)}% chance of a Mythic weapon; more for each place after it.`);
    } else if (running && isWorldBoss(d)) {
      setText(rates, `Banked so far: ${num(a.bank.xp)} XP. A lost phase keeps it; felling it pays the rest and the renown.`);
      setText(nextRoll, `Then questing in ${inLine(zone.name)} for the rest of the eight hours.`);
    } else if (running) {
      const b = a.bank;
      setText(rates, `Banked so far: ${num(b.xp)} XP, ${num(b.gold)} gold, ${b.finds} ${b.finds === 1 ? 'find' : 'finds'}. A failed room keeps it.`);
      setText(nextRoll, a.blessing ? `Blessed: ${BLESSING_TEXT[a.blessing]} for the rest of the run.` : `Then questing in ${zone.name.replace(/^The /, 'the ')} for the rest of the eight hours.`);
    } else if (digging) {
      setText(rates, 'No fights and no wounds. If it\'s the wrong place, it\'s crossed off the map.');
      setText(nextRoll, `Then questing in ${inLine(ZONE_BY_ID[a.home ?? a.zone].name)} for the rest of the eight hours.`);
    } else if (resting) {
      setText(rates, `Resting heals: four hours for one injury, six for both (the temple in Millbrook heals sooner, for gold). Then questing in ${inLine(zone.name)} for whatever is left of the eight hours.`);
      setText(nextRoll, `${hero.injuries === 1 ? 'One injury' : `${hero.injuries} injuries`} now.`);
    } else {
      setText(rates, `${num(xpRate(hero, zone))} XP and ${num(goldRate(hero, zone))} gold an hour, ${an(pct(dropChance(hero, zone)))} chance of a find every two minutes.`); // an 8% chance
      setText(nextRoll, questing ? `Next find roll in ${clockTime(BEAT - a.beat)}.` : 'Nothing is found at camp.');
    }
  }

  // The rooms in order (cleared, under way, ahead; the boss last) and the chance to clear the rest from here.
  let boxKey = '';
  function drawRunBox(hero, a, d, rooms) {
    const k = `${d.id}|${a.tier}|${hero.stats.runs}|${a.room}|${a.lucky}|${a.blessing}|${a.cast}`;
    if (k === boxKey) return;
    boxKey = k;
    if (isEndless(d)) return drawBeyondBox(hero, a, d, rooms);
    const known = a.traits.map((t) => t || null);
    const left = clearFrom(roomChances(d, a.power, answers(hero, d), known, hero), isLucky(hero) && !a.lucky, a.room, fxOf(hero).rerolls, a.cast);
    // a chapter's latest scene, as the Chronicle told it (or its opening, before the first)
    const told = d.type === 'chapter' ? (a.room > 0 ? d.rooms[a.room - 1].text : d.blurb).replace(/\{name\}/g, hero.name) : null;
    put(runBox,
      el('div', { className: 'split' }, el('strong', { textContent: isWorldBoss(d) && isBeaten(save, d) ? d.boss.name : d.name }),
        el('span', { textContent: `${Math.round(left * 100)}% to ${d.type === 'chapter' ? 'finish' : isWorldBoss(d) ? 'fell it' : 'clear'} from here` })),
      told ? el('p', { className: 'run-told', textContent: told }) : null,
      el('div', { className: 'rooms', attrs: { role: 'list', 'aria-label': 'The rooms' } }, rooms.map((r, i) => el('div', {
        className: `pip${i < a.room ? ' done' : i === a.room ? ' now' : ''}${r.kind === 'boss' ? ' boss' : ''}`,
        attrs: { role: 'listitem', 'aria-label': `${r.kind === 'boss' ? bossLabel(save, d) : r.name}${i < a.room ? ', cleared' : i === a.room ? ', under way' : ''}` },
      }, icon(i < a.room ? 'check' : KIND_ICON[r.kind])))));
  }
  // The Forgotten Beyond under way: the places crossed and the one under way, then the unknown. The chance to come back
  // whole from here is the average over every length the expedition may still have (each as likely), taking the traits
  // met so far as known, so the real length is never given away.
  function drawBeyondBox(hero, a, d, rooms) {
    const known = a.traits.map((t, i) => (i <= a.room ? t || null : null));
    const chances = roomChances(d, a.power, answers(hero, d), known, hero);
    const lucky = isLucky(hero) && !a.lucky;
    const from = Math.max(d.shortest, a.room + 1);
    let sum = 0;
    for (let n = from; n <= d.longest; n++) sum += clearFrom(chances.slice(0, n), lucky, a.room, fxOf(hero).rerolls, a.cast);
    const left = sum / (d.longest - from + 1);
    put(runBox,
      el('div', { className: 'split' }, el('strong', { textContent: d.name }), el('span', { textContent: `${Math.round(left * 100)}% to come back whole from here` })),
      el('div', { className: 'rooms beyond', attrs: { role: 'list', 'aria-label': 'The places crossed' } },
        rooms.slice(0, a.room + 1).map((r, i) => el('div', { className: `pip${i < a.room ? ' done' : ' now'}`,
          attrs: { role: 'listitem', 'aria-label': `${r.name}${i < a.room ? ', crossed' : ', under way'}` } }, icon(i < a.room ? 'check' : KIND_ICON[r.kind]))),
        el('div', { className: 'pip unknown', textContent: '?', attrs: { role: 'listitem', 'aria-label': 'Further places, how many nobody knows' } })));
  }

  // the keep's card, opened from elsewhere (the Hero tab's "To the Guild")
  const guild = () => { if (save) toGuild(); };
  // The live events of a second (js/main.js): a room, a fight or a duel lost shows the hero's fall; a move fired says its name.
  function moments(events) {
    for (const e of events) {
      if (((e.type === 'runEnd' && !e.cleared) || (e.type === 'fight' && !e.won) || (e.type === 'duel' && !e.won)) && lastRun) fallen = { until: Date.now() + FALL_MS, args: lastRun };
      if (e.type === 'cast' && SKILLS[e.move]) runScene.say(SKILLS[e.move].name, 'hero');
      if (e.type === 'move' && COMPANIONS[e.companion]) runScene.say(COMPANIONS[e.companion].move.name, 'partner');
    }
  }

  return { update, guild, moments, enchanter: () => { if (save) toEnchanter(); } };
}
