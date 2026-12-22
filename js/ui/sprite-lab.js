// The sprite lab: one hero with every look option, and line-ups for judging the rarities, the races, the Halfling
// beside a human, the evolutions, the companions and the foes. Nothing here is game logic; the page exists so the
// LPC looks can be judged on a phone before they go in the game (design doc, Build phases: Phase 0; Phase 4, step 1
// added the twelve classes not drawn before, the axe, the Beastmaster's wolf and the eight companions; Phase 5, step 1 the
// nineteen sets; Phase 7, step 1 the Legacy page: the crests, the keep growing, the Hall of Legends and its glass case; and
// the Stories page: the five story arcs' people and climaxes; after Phase 8, the Dragons page: the dragons redrawn at the
// heroes' scale, each in its run beside the hero, beside the first drawing; the game's since Rob passed them; then the
// Monsters page: every other monster drawn in code, redrawn the same way, the rooms' things and the finds' wrappings, the
// game's too since Rob passed them; then the Treasures page, step 2 of vows, errands and maps: the torn map, the dig and the
// fifteen treasures).

import { creditsBody } from './credits.js';
import { RACES, HAIR_STYLES, HAIR_COLORS, BEARDS } from '../../data/races.js';
import { CLASSES, TREE, START_IDS, treeOf } from '../../data/classes.js';
import { COMPANIONS, ROLES } from '../../data/companions.js';
import { startClassOf } from '../rules.js';
import { SLOTS, RARITIES, STYLES } from '../../data/items.js';
import { FOES } from '../../data/foes.js';
import { SETS, SET_BY_ID, SET_SLOTS, SET_NOUNS } from '../../data/sets.js';
import { DUNGEONS, RAIDS } from '../../data/dungeons.js';
import { ZONES, ZONE_BY_ID, REGIONS } from '../../data/zones.js';
import { ROLES as SET_ROLES } from '../../data/companions.js';
import * as BAKED from '../../data/sprite-layers.js';
import { SpriteView, SpriteGroup, heroLook, foeLook, companionLook, lineupColumns, animFor, ANIMS, FACINGS, SCALE } from '../sprite.js';
import { nemesisLook, nemesisOf, nemesisClass, nemesisRarity, RECKONING_AT, CLASS_STEPS } from '../nemesis.js';
import { BOSSES } from '../../data/bosses.js';
import { foeCanvas, firstCanvas } from './foes.js';
import { dragonCanvas } from './dragon-px.js';
import { monsterCanvas, formOf } from './monster-px.js';
import { propCanvas } from './prop-px.js';
import { icon } from './icons.js';
import { noPet } from './dom.js';
import { stillRun } from './run-scene.js';
import { stillScene } from './scene.js';
import { TREASURES, TREASURE_IN, RIDDLES, SPADE } from '../../data/treasures.js';
import { keepsakeCanvas, holeCanvas, mapCanvas, HOLES } from './treasure-px.js';
import { RUN_BY_ID } from '../../data/dungeons.js';
import { STORY_RUNS } from '../../data/stories.js';
import { layerKey } from '../layer-key.js';
import { crestSvg, RACE_COLORS } from './crest.js';
import { buildingCanvas, PX_BUILDINGS, keepSceneCanvas, keepMarkCanvas, keepStageOf } from './keep-px.js';
import { plinthCanvas } from './plinth-px.js';
import { PLINTHS } from '../../data/legacy.js';
import { lookArt } from './gear.js';
import { BUILDINGS, STAGES, buildCost } from '../../data/stronghold.js';
import { ARCS } from '../../data/arcs.js';
import { CHAPTERS } from '../../data/campaign.js';

const STORE_KEY = 'realmwalker2.spriteLab.v1';

const FAMILIES = [
  { id: 'sword', name: 'Sword and shield' },
  { id: 'bow', name: 'Bow' },
  { id: 'staff', name: 'Staff' },
  { id: 'dagger', name: 'Dagger' },
  { id: 'axe', name: 'Axe' },
];

const TABS = [
  ['hero', 'Hero'], ['gear', 'Gear'], ['rarities', 'Rarities'], ['races', 'Races'],
  ['halfling', 'Halfling'], ['evolution', 'Evolution'], ['companions', 'Companions'], ['sets', 'Sets'], ['foes', 'Foes'], ['dragons', 'Dragons'], ['monsters', 'Monsters'], ['treasures', 'Treasures'],
  ['legacy', 'Legacy'], ['stories', 'Stories'], ['credits', 'Credits'],
];

// Each race's look in the race line-up, when it is not the hero's own choice.
const SHOWCASE = {
  human: { skin: 'light' }, dwarf: { skin: 'amber' }, elf: { skin: 'light' },
  orc: { skin: 'green' }, halfling: { skin: 'olive' }, tiefling: { skin: 'lavender' },
};

const NEMESIS_NAMES = ['Vargoth the Red', 'Silas Thorn', 'Mirela Ashgrave', 'Old Brannoc', 'Kessa Nightvein', 'Grumm Ironjaw', 'Tamsin Hollow', 'Edric the Pale', 'Ysolde Crane', 'Mott the Unkind'];

const DEFAULTS = {
  tab: 'hero', anim: 'walk', facing: 'down', dark: false,
  race: 'human', build: 'male', skin: 'light', hairStyle: 'parted', hairColor: 'chestnut', beard: null, tail: true,
  cls: 'squire', style: null, family: null,
  gear: Object.fromEntries(SLOTS.map((s) => [s.id, 0])),
  lineupBuild: 'male', evoAnim: 'shared', evoTree: null, nemesis: NEMESIS_NAMES[0], stage: 2, champion: false,
  set: SETS[0].id, setView: 'one', setStyle: 'plate', setRarity: 4,
  crestRace: 'human', keep: Object.fromEntries(BUILDINGS.map((b) => [b.id, 4])), arc: ARCS[0].id, dragonOld: false,
  mapPieces: 2, digZone: 'marsh', digStage: 2,
};

// The stages' sizes in sprite pixels: the main stage, and each row of a line-up.
const MAIN = { stageH: 70, ground: 4 };
const LINE = { stageH: 66, ground: 3 };
const TURN = ['down', 'left', 'up', 'right'];
const ARROW = { up: '↑', left: '←', down: '↓', right: '→' };

function loadState() {
  const d = structuredClone(DEFAULTS);
  let s = null;
  try { s = JSON.parse(localStorage.getItem(STORE_KEY)); } catch { /* no saved state */ }
  if (!s || !RACES[s.race] || !CLASSES[s.cls]) return d;
  const out = { ...d, ...s, gear: { ...d.gear, ...s.gear } };
  if (!ANIMS[out.anim]) out.anim = 'walk';
  if (!FACINGS.includes(out.facing)) out.facing = 'down';
  if (!TABS.some(([id]) => id === out.tab)) out.tab = 'hero';
  if (!SET_BY_ID[out.set]) out.set = SETS[0].id;
  if (!RACES[out.crestRace]) out.crestRace = 'human';
  out.keep = { ...d.keep, ...s.keep };
  if (!ARCS.some((a) => a.id === out.arc)) out.arc = ARCS[0].id;
  if (!TREASURE_IN[out.digZone]) out.digZone = 'marsh';
  return out;
}

function el(tag, props = {}, ...kids) {
  const { attrs, ...rest } = props;
  const node = Object.assign(document.createElement(tag), rest);
  for (const [k, v] of Object.entries(attrs ?? {})) node.setAttribute(k, v);
  node.append(...kids.flat().filter((k) => k != null && k !== false && k !== ''));
  return node;
}

// Replace a node's children, skipping empty options and flattening lists.
const put = (node, ...kids) => node.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== false && k !== ''));

function btn(label, pressed, onClick, { cls = 'btn', title, aria, color } = {}) {
  const b = el('button', { type: 'button', className: cls, textContent: label, onclick: onClick });
  if (pressed != null) b.setAttribute('aria-pressed', String(!!pressed));
  if (title) b.title = title;
  if (aria) b.setAttribute('aria-label', aria);
  if (color) b.style.setProperty('--r', color);
  return b;
}

const field = (label, ...kids) => el('div', { className: 'field' },
  el('span', { className: 'label' }, label), el('div', { className: 'opts' }, ...kids));
const help = (html) => { const p = el('p', { className: 'help' }); p.innerHTML = html; return p; };
// Plainer names where LPC's own are vague ("Solid", "Armour", "Normal").
const LABELS = {
  body: 'Body', legs_armour: 'Leg armour', arms_armour: 'Arm armour', feet_armour: 'Foot armour',
  torso_armour_plate: 'Plate armour', torso_armour_leather: 'Leather armour', hat_helmet_mail: 'Mail coif',
  hat_magic_wizard: 'Wizard hat', hat_magic_celestial_trim: 'Celestial hat trim', shoulders_mantal: 'Mantle',
  weapon_ranged_bow_normal: 'Bow', weapon_ranged_bow_recurve: 'Recurve bow', weapon_ranged_bow_great: 'Great bow',
  weapon_ranged_bow_arrow: 'Arrow', weapon_magic_crystal: 'Crystal staff', cape_tattered: 'Tattered cape', cape_solid: 'Cape',
  shield_heater_revised_wood: 'Heater shield', shield_heater_revised_paint: 'Shield paint', shield_heater_revised_trim: 'Shield trim',
};
const nameOf = (def) => LABELS[def] ?? BAKED.NAMES?.[def] ?? def.replaceAll('_', ' ');
const pretty = (id) => id.replaceAll('_', ' ');

// The sets' pages: each set's run and region, and the weapon a hero of each armour style is shown with.
// The dragons, each in the run where it is met: its drawing, and the run whose scene it stands in.
const chapterWith = (boss) => STORY_RUNS.find((d) => d.boss.name === boss);
const DRAGONS = [
  { name: 'The Breath Below', run: RUN_BY_ID.cinder_maw, spec: RUN_BY_ID.cinder_maw.boss.foe, boss: true,
    where: 'The Cinder Maw\'s boss (Emberfall Ruins, level 28). A dragon on four legs, its wings raised; its mouth glows, and smoke curls from its nostril.' },
  { name: 'The Old Wyvern of the Split', run: RUN_BY_ID.split_stair, spec: RUN_BY_ID.split_stair.boss.foe, boss: true,
    where: 'The Split Stair\'s boss (the Shattered Peaks, level 53). A wyvern: two legs, its wings its arms, held up and spread, a barb at its tail\'s end. Old: its wing torn, pale scars on its hide.' },
  { name: 'A wyvern of the Split Stair', run: RUN_BY_ID.split_stair, spec: RUN_BY_ID.split_stair.foes.Beasts,
    where: 'Met in the Split Stair\'s Beasts rooms. The same beast, younger, four fifths the size.' },
  { name: 'Grathmaw, the Stone That Eats', run: RUN_BY_ID.wb_grathmaw, spec: RUN_BY_ID.wb_grathmaw.boss.foe, boss: true,
    where: 'The third World Boss (Cragside Quarry). A drake: no wings, four thick legs, boulders and moss along its back, a great maw.' },
  { name: 'The Rope-Wyrm', run: chapterWith('the Rope-Wyrm'), spec: chapterWith('the Rope-Wyrm').boss.foe, boss: true,
    where: 'The climax of chapter 5 of the Second Bell (Hollowpine Reach). A wyrm lying along the ground in a hump, bound in the hauliers\' rope, the end of it in its jaws.' },
  { name: 'The Charcoal Wyrm', run: chapterWith('the Charcoal Wyrm'), spec: chapterWith('the Charcoal Wyrm').boss.foe, boss: true,
    where: 'The climax of chapter 5 of Eleven Blades (Hollowpine Reach). A wyrm that smoulders: embers between its scales, smoke at its nostril.' },
];

// The other monsters drawn in code, by kind: each look the game draws, where it is first met (a boss by its name).
const MONSTER_KINDS = [['wolf', 'Wolves'], ['rats', 'Rats'], ['crow', 'Birds'], ['spider', 'Spiders'], ['flame', 'Fire'], ['eye', 'Eyes'],
  ['goblins', 'Goblins'], ['giant', 'Giants'], ['treant', 'Trees'], ['ooze', 'Oozes'], ['props', 'Rooms and finds']];
const arcName = (d) => (d.arc ? ` (${ARCS.find((a) => a.id === d.arc)?.name ?? ''})` : '');
const MONSTERS = (() => {
  const seen = new Map();
  const add = (spec, name, d) => {
    const form = spec && !spec.lpc && !spec.form && formOf(spec);
    const k = JSON.stringify(spec);
    if (form && !seen.has(k)) seen.set(k, { spec, form, name, where: `${d.name}${arcName(d)}`, run: d });
  };
  for (const d of Object.values(RUN_BY_ID)) {
    if (d.boss?.foe) add(d.boss.foe, d.boss.name.replace(/^the /, 'The '), d);
    for (const [trait, f] of Object.entries(d.foes ?? {})) add(f, `A foe of its ${trait} rooms`, d);
  }
  return [...seen.values()];
})();
// the rooms whose things are drawn: a Treasure room, a Trap room and a Shrine room, each in a run that has one
const PROP_ROOMS = [['treasure', 'A Treasure room\'s chest', 'drowned_chapel'], ['trap', 'A Trap room\'s spikes, and the stone that falls', 'gallows_hill'],
  ['shrine', 'A Shrine room\'s pedestal, its light the run\'s own', 'drowned_chapel']];
const WRAPS = [['bundle', 'A bundle, from questing', '#e6cf98'], ['chest', 'A small chest, from a run\'s rooms', '#b07a3c'], ['coffer', 'A coffer, from a boss', '#c9a23a']];

const RUN_OF = Object.fromEntries([...DUNGEONS, ...RAIDS].map((r) => [r.id, r]));
const regionOf = (set) => ZONE_BY_ID[RUN_OF[set.run].zone].region;
const SETS_BY_LEVEL = [...SETS].sort((a, b) => RUN_OF[a.run].level - RUN_OF[b.run].level);
const STYLE_WEAPON = { plate: 'sword', mail: 'axe', leather: 'bow', cloth: 'staff' };
const STYLE_ATTACK = { plate: 'slash', mail: 'slash', leather: 'shoot', cloth: 'spellcast' };
const SET_RARITY_NAMES = { 3: 'Epic', 4: 'Legendary' };
const RANKS = [1, 3, 5];

// The Legacy page's Hall: four example legends, each alone on a plinth (Rob, after step 1), the first in the lab hero's looks
// as the level-40 class of their tree.
const allGear = (r, weapon = r) => ({ helm: r, armour: r, gloves: r, boots: r, cloak: r, relic: r, weapon });
function hallOf(state) {
  const start = startClassOf(state.cls);
  const forty = TREE.find(([s]) => s === start)[1][0][1][0];
  const me = { race: state.race, build: state.build, skin: state.skin, hairStyle: state.hairStyle, hairColor: state.hairColor, beard: state.beard, tail: state.tail };
  return [
    { name: 'Brynn', title: 'the Far-Famed', line: `${RACES[state.race].name} ${CLASSES[forty].name}, level 74, 1,820 renown.`,
      look: { ...me, cls: forty, gear: allGear(4, 5) }, plinth: 'gold' },
    { name: 'Aelin Vow', title: 'the Storied', line: 'Elf Beastmaster, level 61, 690 renown.',
      look: { race: 'elf', build: 'female', skin: 'light', hairStyle: 'long', hairColor: 'platinum', cls: 'beastmaster', gear: allGear(3) }, plinth: 'silver' },
    { name: 'Pip Marrowby', title: 'the Open Hand', line: 'Halfling Warlock, level 68, 1,240 renown.',
      look: { race: 'halfling', build: 'male', skin: 'olive', hairStyle: 'curly_short', hairColor: 'chestnut', cls: 'warlock', gear: allGear(4, 5) }, plinth: 'bronze' },
    { name: 'Hilde Stonebrow', title: 'the Tested', line: 'Dwarf Raider, level 60, 260 renown.',
      look: { race: 'dwarf', build: 'female', skin: 'amber', hairStyle: 'braid', hairColor: 'ginger', cls: 'raider', gear: allGear(3) }, plinth: 'marble' },
  ];
}
// The glass case's examples: Mythic weapons from the Forgotten Beyond and a rival's trophy.
const CASE = [
  { cls: 'knight', kind: 'sword', rarity: 5, name: 'Dawnbreaker', line: 'Mythic, carried by Brynn' },
  { cls: 'ranger', kind: 'bow', rarity: 5, name: 'Farwhisper', line: 'Mythic, carried by Aelin Vow' },
  { cls: 'mage', kind: 'staff', rarity: 4, name: 'Tobias\'s Last Word', line: 'Legendary, taken from Tobias Kell by Pip Marrowby' },
  { cls: 'berserker', kind: 'axe', rarity: 5, name: 'Splitwinter', line: 'Mythic, carried by Hilde Stonebrow' },
];

// The floor band behind the figures, level with their feet.
function floorOn(box, { stageH, ground }) {
  box.style.setProperty('--floor-y', `${(((stageH - ground - 5) / stageH) * 100).toFixed(2)}%`);
}

export function mountSpriteLab(root) {
  const state = loadState();
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* private mode */ } };

  // ----- the dock: stage, animation buttons, page tabs -----
  const canvas = el('canvas', { attrs: { 'aria-label': 'Your hero, animated' } });
  const note = el('p', { className: 'stage-note', attrs: { 'aria-live': 'polite' } });
  const stage = el('div', { className: 'stage' }, canvas, note);
  floorOn(stage, MAIN);
  const stageBox = el('div', { className: 'stage-box' }, stage);
  const view = new SpriteView(canvas, { stageW: 84, stageH: MAIN.stageH, ground: MAIN.ground, shadow: true });

  const turnBtn = btn('', null, () => { state.facing = TURN[(TURN.indexOf(state.facing) + 1) % 4]; refresh(); }, { cls: 'btn turn' });
  const nightBtn = btn('Night', false, () => { state.dark = !state.dark; refresh(); }, { aria: 'Dark backdrop' });
  const animBtns = Object.entries(ANIMS).map(([id, a]) => [id, btn(a.name, false, () => { state.anim = id; refresh(); })]);
  const animRow = el('div', { className: 'scroller fade', attrs: { role: 'group', 'aria-label': 'Facing and animation' } },
    turnBtn, nightBtn, el('span', { className: 'sep' }), animBtns.map(([, b]) => b));
  const tabBtns = TABS.map(([id, name]) => [id, btn(name, false, () => showTab(id))]);
  const tabRow = el('nav', { className: 'scroller tabs fade', attrs: { 'aria-label': 'Lab pages' } }, tabBtns.map(([, b]) => b));
  // the stage and the animation buttons stay on screen while the page scrolls; the tabs scroll away
  const dock = el('div', { className: 'dock' }, stageBox, animRow);
  const panel = el('section', { className: 'panel' });
  root.append(dock, tabRow, panel);

  const fitStage = () => {
    const room = Math.min(dock.clientWidth - 24, 420) - 4;
    const w = Math.max(64, Math.min(100, Math.floor(room / SCALE)));
    if (w !== view.stageW) view.resize(w);
  };
  new ResizeObserver(fitStage).observe(dock);

  // ----- helpers shared by the pages -----
  const heroOf = (over = {}) => heroLook({ ...state, ...over });
  const allAt = (r) => Object.fromEntries(SLOTS.map((s) => [s.id, r]));

  function setRace(id) {
    const race = RACES[id];
    state.race = id;
    if (!race.builds.some((b) => b.id === state.build)) state.build = (race.builds.find((b) => b.id === 'male') ?? race.builds[0]).id;
    if (!race.skins.includes(state.skin)) state.skin = race.skins[0];
    state.hairStyle = race.hair;
    state.beard = race.builds.find((b) => b.id === state.build).beardOn ? 'long' : null;
  }

  const swatches = (names, palette, value, onPick) => names.map((n) => {
    const b = btn('', value === n, () => { onPick(n); refresh(); }, { cls: 'btn swatch', title: pretty(n), aria: pretty(n) });
    b.style.background = palette[n] ?? '#888';
    return b;
  });

  // a row with an empty-slot dash and one button per rarity, in the rarity's colour
  const rarityRow = (label, value, onPick, tag = null) => el('div', { className: 'field' },
    el('span', { className: 'label' }, label, tag && el('span', { className: 'tag', textContent: tag })),
    el('div', { className: 'rarities' },
      btn('–', value === null, () => { onPick(null); refresh(); }, { cls: 'btn rar', aria: `${label}: empty`, title: 'Empty', color: '#d8ccb0' }),
      RARITIES.map((r, i) => btn(r.name[0], value === i, () => { onPick(i); refresh(); }, { cls: 'btn rar', aria: `${label}: ${r.name}`, title: r.name, color: r.color }))));
  const legend = () => el('div', { className: 'legend' }, RARITIES.map((r) => {
    const s = el('span', { textContent: r.name });
    s.style.setProperty('--r', r.color);
    return s;
  }));

  // What the current animation leaves out: a weapon with no art for it (the hero walks or stands still
  // instead, see animFor), layers LPC has no art for, and layers drawn from their walk art.
  function stageNote(look, anim) {
    const play = animFor(look, anim);
    const shown = play === 'stand' ? 'walk' : play;
    const gone = new Set(), borrowed = new Set();
    for (const ref of look.refs) {
      const key = layerKey(ref);
      if (BAKED.MISSING?.[key]?.includes(shown)) gone.add(nameOf(ref.def));
      if (BAKED.STAND_INS?.[key]?.[shown]) borrowed.add(nameOf(ref.def));
    }
    const instead = play !== anim && `The weapon has no ${ANIMS[anim].name.toLowerCase()} art, so the hero ${play === 'stand' ? 'stands still' : 'walks'} instead.`;
    const a = ANIMS[shown].name.toLowerCase();
    return [instead, gone.size && `No ${a} art, so not drawn: ${[...gone].join(', ')}.`, borrowed.size && `Drawn from walk art: ${[...borrowed].join(', ')}.`]
      .filter(Boolean).join(' ');
  }

  let layersOpen = false;
  function layersList(look) {
    const list = el('ul', { className: 'layers' }, look.refs.map((ref) => {
      const key = layerKey(ref);
      const gone = BAKED.MISSING?.[key] ?? [];
      const stood = Object.entries(BAKED.STAND_INS?.[key] ?? {});
      const why = [
        gone.length && `no art for ${gone.map((a) => ANIMS[a].name.toLowerCase()).join(', ')}`,
        stood.length && stood.map(([a, how]) => `${ANIMS[a].name.toLowerCase()} uses its ${how === 'walk' ? 'walk cycle' : 'standing frame'}`).join(', '),
      ].filter(Boolean).join('; ');
      return el('li', {}, nameOf(ref.def), ' ', el('code', { textContent: key }), why && el('div', { className: 'why', textContent: why }));
    }));
    const d = el('details', {}, el('summary', { textContent: `Layers drawn, bottom to top (${look.refs.length})` }), list);
    d.open = layersOpen;
    d.ontoggle = () => { layersOpen = d.open; };
    return d;
  }

  // A line-up: figures in columns on one canvas with a name under each. On a phone at four times size, two
  // fit side by side with room for shields and swings; three fit if their edges may be trimmed. A figure with an
  // animal at heel takes a wider column, and the others in its row narrow to make room.
  const room = () => Math.floor((panel.clientWidth - 28 - 4) / SCALE);
  const colW = (perRow = 3, most = 40) => Math.max(24, Math.min(most, Math.floor(room() / perRow)));
  function lineup(title = null, perRow = 3, most = 40) {
    const c = el('canvas');
    const box = el('div', { className: 'lineup' }, c);
    floorOn(box, LINE);
    const names = el('div', { className: 'names' });
    const head = el('div', { className: 'line-title', textContent: title ?? '' });
    head.hidden = !title;
    const wrap = el('div', { className: 'lineup-wrap' }, head, box, names);
    const group = new SpriteGroup(c, { colW: colW(perRow, most), stageH: LINE.stageH, ground: LINE.ground });
    return {
      wrap,
      title(text) { head.textContent = text; head.hidden = !text; },
      destroy: () => group.destroy(),
      set(members) {
        const shown = members.map((m) => ({ look: m.look, anim: m.anim ?? state.anim, facing: m.facing ?? state.facing }));
        const span = (w) => lineupColumns(shown, w).reduce((sum, c) => sum + c.left + c.right, 0);
        let w = colW(perRow, most);
        while (w > 20 && span(w) > room()) w--;
        group.colW = w;
        names.style.gridTemplateColumns = lineupColumns(shown, w).map((c) => `${(c.left + c.right) * SCALE}px`).join(' ');
        names.replaceChildren(...members.map((m) => {
          const s = el('span', {}, m.name, m.sub && el('small', { textContent: m.sub }));
          if (m.color) { s.style.borderTop = `4px solid ${m.color}`; s.style.paddingTop = '2px'; }
          return s;
        }));
        group.set(shown);
      },
    };
  }

  // ----- pages: each is built once when its tab opens, and updated after every change -----
  const PAGES = {
    hero() {
      return {
        update() {
          const race = RACES[state.race];
          const build = race.builds.find((b) => b.id === state.build) ?? race.builds[0];
          const hair = el('select', { className: 'pick', attrs: { 'aria-label': 'Hair style' }, onchange: () => { state.hairStyle = hair.value; refresh(); } },
            [['none', 'None'], ...HAIR_STYLES.map((h) => [h.id, pretty(h.id)])].map(([v, t]) => el('option', { value: v, textContent: t, selected: v === state.hairStyle })));
          put(panel,
            el('h2', { textContent: 'Hero' }),
            field('Race', Object.entries(RACES).map(([id, r]) => btn(r.name, state.race === id, () => { setRace(id); refresh(); }))),
            field('Build', race.builds.map((b) => btn(b.label, build.id === b.id, () => { state.build = b.id; refresh(); }))),
            field('Skin', swatches(race.skins, BAKED.SWATCHES.skin, state.skin, (n) => { state.skin = n; })),
            field('Hair', hair),
            field('Hair colour', swatches(HAIR_COLORS, BAKED.SWATCHES.hair, state.hairColor, (n) => { state.hairColor = n; })),
            build.beard && field('Beard',
              btn('None', !state.beard, () => { state.beard = null; refresh(); }),
              BEARDS.map((b) => btn(b.label, state.beard === b.id, () => { state.beard = b.id; refresh(); }))),
            race.tail && field('Tail',
              btn('Without', !state.tail, () => { state.tail = false; refresh(); }),
              btn('With', state.tail, () => { state.tail = true; refresh(); })),
            el('h2', { textContent: 'Class' }),
            help('From level 20 a class wears its emblem, a clasp at the neck in its colours. At 40 it gets its signature pieces and a glow drawn in code (and the Beastmaster a wolf at heel).'),
            START_IDS.map((start) => field(`${CLASSES[start].name}'s tree`, treeOf(start).map((id) => {
              const c = CLASSES[id];
              return btn(`${c.name} · ${c.level}`, state.cls === id, () => { state.cls = id; state.evoTree = null; refresh(); }, { aria: `${c.name}, level ${c.level}` });
            }))),
            el('div', { className: 'opts' }, btn('Start over', null, () => {
              if (!confirm('Put every choice in the lab back to how it started?')) return;
              Object.assign(state, structuredClone(DEFAULTS), { tab: 'hero' });
              refresh();
            })),
          );
        },
      };
    },

    gear() {
      return {
        update() {
          const c = CLASSES[state.cls];
          const styleName = STYLES.find((s) => s.id === c.style).name;
          const famName = FAMILIES.find((f) => f.id === c.weapon).name;
          const values = SLOTS.map((s) => state.gear[s.id] ?? null);
          const same = values.every((v) => v === values[0]) ? values[0] : undefined;
          put(panel,
            el('h2', { textContent: 'Gear' }),
            help(`Tap a rarity for each of the seven slots, or the dash to leave a slot empty. The armour style and weapon follow the class (${c.name}: ${styleName.toLowerCase()}, ${famName.toLowerCase()}) unless you pick one here.`),
            field('Armour style',
              btn(`Class's own`, state.style == null, () => { state.style = null; refresh(); }, { aria: `Class's own: ${styleName}` }),
              STYLES.map((s) => btn(s.name, state.style === s.id, () => { state.style = s.id; refresh(); }))),
            field('Weapon',
              btn(`Class's own`, state.family == null, () => { state.family = null; refresh(); }, { aria: `Class's own: ${famName}` }),
              FAMILIES.map((f) => btn(f.name, state.family === f.id, () => { state.family = f.id; refresh(); }))),
            rarityRow('Every slot', same, (r) => { for (const s of SLOTS) state.gear[s.id] = r; }),
            SLOTS.map((slot) => {
              const sig = c.level >= 40 && c.signature?.[slot.id] ? `${c.name}'s signature look` : null;
              return rarityRow(slot.name, state.gear[slot.id] ?? null, (r) => { state.gear[slot.id] = r; }, sig);
            }),
            legend(),
            help('Mythic weapons shimmer. In the game Mythic is a weapon-only rarity, but every slot has a Mythic look here so it can be judged.'),
            layersList(heroOf()),
          );
        },
      };
    },

    rarities() {
      const controls = el('div', { className: 'field' });
      const rows = [lineup(null, 2), lineup(null, 2), lineup(null, 2)];
      panel.append(
        el('h2', { textContent: 'Six rarities' }),
        help('Every slot at one rarity, Common to Mythic, on your hero. Shown on the starting class of its tree, so no emblem or signature pieces get in the way.'),
        controls, el('div', { className: 'lineups' }, rows.map((r) => r.wrap)), legend());
      return {
        destroy: () => rows.forEach((r) => r.destroy()),
        update() {
          const base = startClassOf(state.cls);
          const st = state.style ?? CLASSES[base].style, fam = state.family ?? CLASSES[base].weapon;
          put(controls, 
            field('Armour style', STYLES.map((s) => btn(s.name, st === s.id, () => { state.style = s.id; refresh(); }))),
            field('Weapon', FAMILIES.map((f) => btn(f.name, fam === f.id, () => { state.family = f.id; refresh(); }))));
          const members = RARITIES.map((r, i) => ({ look: heroOf({ cls: base, style: st, family: fam, gear: allAt(i) }), name: r.name, color: r.color }));
          rows.forEach((row, i) => row.set(members.slice(2 * i, 2 * i + 2)));
        },
      };
    },

    races() {
      const controls = el('div');
      const rows = [lineup(null, 2), lineup(null, 2), lineup(null, 2)];
      panel.append(
        el('h2', { textContent: 'Six races' }),
        help("Each race in its own look from the design doc's Races table, wearing your hero's gear and class."),
        controls, el('div', { className: 'lineups' }, rows.map((r) => r.wrap)));
      return {
        destroy: () => rows.forEach((r) => r.destroy()),
        update() {
          put(controls, field('Show',
            btn('Men', state.lineupBuild === 'male', () => { state.lineupBuild = 'male'; refresh(); }),
            btn('Women', state.lineupBuild === 'female', () => { state.lineupBuild = 'female'; refresh(); })));
          const members = Object.entries(RACES).map(([id, r]) => {
            const b = r.builds.find((x) => x.id === state.lineupBuild) ?? r.builds[0];
            const look = heroOf({ race: id, build: b.id, skin: SHOWCASE[id].skin, hairStyle: r.hair, beard: b.beardOn ? 'long' : null, tail: true });
            return { look, name: r.name };
          });
          rows.forEach((row, i) => row.set(members.slice(2 * i, 2 * i + 2)));
        },
      };
    },

    halfling() {
      const controls = el('div');
      const row = lineup(null, 2);
      panel.append(
        el('h2', { textContent: 'The Halfling' }),
        help('LPC has no short adult body, so the Halfling is <b>shortened</b>: rows are cut out of the body and out of every piece of gear when the art is prepared, and it is drawn at the usual four times size. A human stands beside it for scale.'),
        help('Check it in every animation and facing, especially <b>Hurt</b> (the fall) and <b>Sit</b>, and with gear on.'),
        controls, el('div', { className: 'lineups' }, row.wrap));
      return {
        destroy: () => row.destroy(),
        update() {
          put(controls, field('Show',
            btn('Men', state.lineupBuild === 'male', () => { state.lineupBuild = 'male'; refresh(); }),
            btn('Women', state.lineupBuild === 'female', () => { state.lineupBuild = 'female'; refresh(); })));
          const own = state.race === 'halfling';
          const look = {
            build: state.lineupBuild,
            skin: RACES.halfling.skins.includes(state.skin) ? state.skin : SHOWCASE.halfling.skin,
            hairStyle: own ? state.hairStyle : RACES.halfling.hair,
          };
          row.set([
            { look: heroOf({ ...look, race: 'human', beard: null }), name: 'Human', sub: 'for scale' },
            { look: heroOf({ ...look, race: 'halfling' }), name: 'Halfling', sub: 'shortened' },
          ]);
        },
      };
    },

    evolution() {
      const controls = el('div');
      // the tree on show: its starting class and two level-20 classes, then each level-20 class's two level-40 ones
      // side by side (a fork's two sides)
      const rows = [lineup(null, 3), lineup(null, 2), lineup(null, 2)];
      panel.append(
        el('h2', { textContent: 'Evolutions' }),
        help("A tree at a time, in your hero's looks and gear: the starting class at level 1 and the two it can become at 20, then the two each of those can become at 40. Level 20 adds the class emblem (a clasp in the class's colours) and sometimes a new armour style or weapon. Level 40 adds the signature pieces and the glow."),
        controls, el('div', { className: 'lineups' }, rows.map((r) => r.wrap)));
      const member = (id) => {
        const c = CLASSES[id];
        return {
          look: heroOf({ cls: id, style: null, family: null }),
          anim: state.evoAnim === 'attack' ? c.attack : state.anim,
          name: c.name, sub: `level ${c.level}`,
        };
      };
      return {
        destroy: () => rows.forEach((r) => r.destroy()),
        update() {
          const start = state.evoTree ?? startClassOf(state.cls);
          const [, twenty] = TREE.find(([s]) => s === start);
          put(controls,
            field('Tree', START_IDS.map((id) => btn(`${CLASSES[id].name}'s`, start === id, () => { state.evoTree = id; refresh(); }, { aria: `The ${CLASSES[id].name}'s tree` }))),
            field('Animation',
              btn('As chosen above', state.evoAnim === 'shared', () => { state.evoAnim = 'shared'; refresh(); }),
              btn("Each class's attack", state.evoAnim === 'attack', () => { state.evoAnim = 'attack'; refresh(); })));
          rows[0].title('Level 1, then 20');
          rows[0].set([member(start), ...twenty.map(([t]) => member(t))]);
          twenty.forEach(([t, forty], i) => {
            rows[i + 1].title(`The ${CLASSES[t].name} at 40`);
            rows[i + 1].set(forty.map((id) => member(id)));
          });
        },
      };
    },

    companions() {
      const controls = el('div');
      const rows = Object.values(COMPANIONS).map(() => lineup(null, 3));
      const whos = Object.values(COMPANIONS).map(() => el('p', { className: 'help who' }));
      panel.append(
        el('h2', { textContent: 'Companions' }),
        help("The eight companions of the Adventurers' Guild, each at bond rank 1, 3 and 5. Their outfit improves with bond: Common at rank 1, one rarity better each rank, Legendary at rank 5, always in their own style. Their weapon and what marks them out (a helm, an amulet, a cape, an apron) are worn at every rank."),
        controls,
        el('div', { className: 'lineups' }, rows.map((r, i) => el('div', { className: 'companion' }, r.wrap, whos[i]))));
      return {
        destroy: () => rows.forEach((r) => r.destroy()),
        update() {
          put(controls, field('Animation',
            btn('As chosen above', state.evoAnim === 'shared', () => { state.evoAnim = 'shared'; refresh(); }),
            btn('Their attack', state.evoAnim === 'attack', () => { state.evoAnim = 'attack'; refresh(); })));
          Object.values(COMPANIONS).forEach((c, i) => {
            rows[i].title(`${c.name} · ${c.race}`);
            whos[i].textContent = `${c.who} Answers ${c.answers}. ${ROLES[c.role].name}: ${ROLES[c.role].does}.`;
            rows[i].set(RANKS.map((rank) => ({
              look: companionLook(c, rank),
              anim: state.evoAnim === 'attack' ? c.attack : state.anim,
              name: `Rank ${rank}`, sub: RARITIES[rank - 1].name, color: RARITIES[rank - 1].color,
            })));
          });
        },
      };
    },

    foes() {
      const input = el('input', { className: 'text', type: 'text', value: state.nemesis, maxLength: 40, attrs: { 'aria-label': 'Nemesis name', autocomplete: 'off' } });
      input.oninput = () => { state.nemesis = input.value; refresh(); };
      const another = btn('Another name', null, () => {
        const others = NEMESIS_NAMES.filter((n) => n !== state.nemesis);
        state.nemesis = others[Math.floor(Math.random() * others.length)];
        input.value = state.nemesis;
        refresh();
      });
      const RECK = RECKONING_AT + 1; // the defeats picker's last button: the Reckoning
      const stages = el('div');
      const who = el('p', { className: 'help' });
      const nemRow = lineup('After this many defeats');
      const lineRow = lineup('The line they walk');
      const champ = el('div');
      const arenaRows = [lineup(null), lineup(null), lineup(null)];
      const bossList = el('div', { className: 'boss-list' });
      const townRow = lineup(null, 2);
      const runRow = lineup(null, 2);
      panel.append(
        el('h2', { textContent: 'The Nemesis' }),
        help('The Nemesis is built like a hero, every choice worked out from their name, so a name always gives the same rival. Their class is one of the twelve level-40 classes, and they walk its line as you beat them: the starting class until 3 defeats, the level-20 class until 7, the level-40 class after. Their gear steps up a rarity every two defeats. After the tenth comes the Reckoning, with a Mythic weapon.'),
        field('Nemesis name', input, another), stages, who,
        el('div', { className: 'lineups' }, nemRow.wrap, lineRow.wrap),
        el('h2', { textContent: 'The Arena' }),
        help('Eight kinds of fighter, one at random each fight. Every fifth fight is a named champion, who wears a red cape with a gold clasp over the same figure.'),
        champ,
        el('div', { className: 'lineups' }, arenaRows.map((r) => r.wrap)),
        el('h2', { textContent: 'World Bosses' }),
        help('The eleven rungs of the ladder, in order, walking the road north. Three are drawn in code (a drake, a fire, a spider), like the runs\' beasts; the others with LPC layers. The game shows none of this until a boss is felled: only "Something stirs".'),
        bossList,
        el('h2', { textContent: 'The town' }),
        help('The herald reads the Daily Decree at the top of the town\'s card.'),
        el('div', { className: 'lineups' }, townRow.wrap),
        el('h2', { textContent: 'Run foes' }),
        el('div', { className: 'lineups' }, runRow.wrap),
        help('A foe is only drawn in the animations its art has. Where it has none for the one chosen, it walks instead (or attacks with its own weapon). Like a hero, it walks or stands still rather than lose its weapon.'));
      const attackOf = (foe) => foe.anims.find((a) => a === 'slash' || a === 'thrust' || a === 'spellcast');
      const foeAnim = (foe) => {
        if (foe.anims.includes(state.anim)) return state.anim;
        return ['slash', 'thrust', 'shoot', 'spellcast'].includes(state.anim) ? attackOf(foe) ?? 'walk' : 'walk';
      };
      const member = (f, extra = []) => {
        const look = foeLook({ ...f, layers: [...f.layers, ...extra] }), anim = foeAnim(f), shown = animFor(look, anim);
        const sub = shown === 'stand' ? 'stands still' : shown !== state.anim ? `${ANIMS[shown].name.toLowerCase()} instead` : null;
        return { look, anim, name: f.name, sub };
      };
      // The bosses, each its own figure: an LPC one on a small stage, a code one as its canvas.
      const views = [];
      const bossFigures = BOSSES.map((b, i) => {
        const box = el('div', { className: 'lineup boss-fig' });
        let view = null;
        if (b.look.lpc) {
          const c = el('canvas');
          box.append(c);
          floorOn(box, { stageH: 66, ground: 3 });
          view = new SpriteView(c, { stageW: 80, stageH: 66, ground: 3, shadow: true, scale: 2 });
          views.push(view);
        } else {
          const c = foeCanvas(b.look);
          const w = parseFloat(c.style.width), h = parseFloat(c.style.height), k = Math.min(1, 150 / w, 132 / h);
          c.style.width = `${w * k}px`; c.style.height = `${h * k}px`;
          box.append(c);
          box.classList.add('boss-code');
        }
        const zone = ZONE_BY_ID[b.zone].name;
        const text = el('div', { className: 'boss-text' },
          el('b', { textContent: `${i + 1}. ${b.name}` }),
          el('div', { className: 'help', textContent: `${zone}. ${b.traits.join(' and ')}. ${b.phases.length} phases${b.endless ? '; the endless rung' : ''}.` }),
          el('div', { className: 'help', textContent: b.look.lpc ? 'LPC' : 'Drawn in code' }));
        bossList.append(el('div', { className: 'boss-row' }, box, text));
        return { b, view };
      });
      return {
        destroy: () => { [nemRow, lineRow, ...arenaRows, townRow, runRow].forEach((r) => r.destroy()); views.forEach((v) => v.destroy()); },
        update() {
          const d = Math.min(state.stage, RECK);
          const reck = d === RECK, defeats = reck ? RECKONING_AT : d;
          put(stages, field('Defeats', Array.from({ length: RECK + 1 }, (_, i) =>
            btn(i === RECK ? 'Reckoning' : String(i), d === i, () => { state.stage = i; refresh(); }))));
          const n = nemesisOf(state.nemesis), cls = nemesisClass(state.nemesis, defeats);
          const r = RACES[n.race], b = r.builds.find((x) => x.id === n.build);
          who.textContent = `${state.nemesis.trim() || 'Nemesis'}: ${r.name}, ${b.label.toLowerCase()}, a ${CLASSES[n.cls].name} in the end, ${pretty(n.hairColor)} ${pretty(n.hairStyle)} hair` +
            `${b.beard && n.beard ? `, ${n.beard} beard` : ''}${r.tail && n.tail ? ', a tail' : ''}. ` +
            `Now a ${CLASSES[cls].name}, ` + (reck ? 'Legendary gear and a Mythic weapon: the Reckoning.' : `all gear ${RARITIES[nemesisRarity(defeats)].name}.`);
          nemRow.set([{ look: nemesisLook(state.nemesis, defeats, reck), name: CLASSES[cls].name, sub: reck ? 'the Reckoning' : `${defeats} defeats` }]);
          const steps = [0, ...CLASS_STEPS];
          lineRow.set(steps.map((s) => ({ look: nemesisLook(state.nemesis, s), name: CLASSES[nemesisClass(state.nemesis, s)].name, sub: `from ${s} defeats` })));
          put(champ, field('Show', btn('Fighters', !state.champion, () => { state.champion = false; refresh(); }), btn('Champions', state.champion, () => { state.champion = true; refresh(); })));
          const fighters = Object.values(FOES).filter((f) => f.arena).map((f) => member(f, state.champion ? f.champion : []));
          arenaRows.forEach((row, i) => row.set(fighters.slice(i * 3, i * 3 + 3)));
          for (const { b, view } of bossFigures) {
            if (!view) continue;
            const f = FOES[b.look.lpc];
            const look = foeLook(f);
            view.set({ look, anim: foeAnim(f), facing: state.facing });
          }
          townRow.set(Object.values(FOES).filter((f) => f.npc).map((f) => member(f)));
          runRow.set(Object.values(FOES).filter((f) => !f.arena && !f.boss && !f.npc).map((f) => member(f)));
        },
      };
    },

    treasures() {
      const pick = el('div');
      const mapBox = el('div', { className: 'treasure-map' });
      const digControls = el('div');
      const scene = el('div', { className: 'treasure-dig run-scene', attrs: { 'data-tpl': 'road', 'aria-hidden': 'true' } });
      const list = el('div', { className: 'treasure-list' });
      const digger = el('canvas', { className: 'rs-hero' });
      digger.style.left = `calc(34% - ${(192 * 3) / 2}px)`;
      const hole = el('div', { className: 'treasure-hole' });
      const view = new SpriteView(digger, { stageW: 192, stageH: 93, ground: 11, shadow: true, scale: 3 });
      panel.append(
        el('h2', { textContent: 'Treasures' }),
        help('What the treasure maps will need, for you to judge. None of it is in the game yet. The words are in <b>tools/errands-maps-words.md</b>.'),
        el('h3', { textContent: 'The map' }),
        help('Four pieces, torn from one another. Each brings a line of riddle, and the cross shows once it is whole.'),
        pick, mapBox,
        el('h3', { textContent: 'The dig' }),
        help('Your hero puts their weapon down and digs, in the scene of the place they chose. The hole and its heap grow over the half hour.'),
        digControls, scene,
        el('h3', { textContent: 'The fifteen treasures' }),
        help('One in each questing zone. Eight are looks any hero may wear, on your hero and beside them on an Orc or a Halfling; seven are keepsakes for the Cabinet. The animation buttons above move the figures.'),
        list);
      const lines = [];
      for (const t of TREASURES) {
        const line = t.kind === 'look' ? (t.id === 'thinking_hat' ? lineup(null, 1, 64) : lineup(null, 2)) : null; // that hat is wider than a column
        if (line) lines.push({ t, line });
        list.append(el('div', { className: 'treasure-card' },
          line ? line.wrap : el('div', { className: 'treasure-thing' }, keepsakeCanvas(t.id, 4)),
          el('b', { textContent: t.name }),
          el('small', { textContent: `${ZONE_BY_ID[t.zone].name}. ${t.kind === 'look' ? `A look, worn as ${t.slot === 'cloak' ? 'a cloak' : t.slot === 'armour' ? 'armour' : 'a helm'}` : 'A keepsake'}.` }),
          el('p', { textContent: t.story })));
      }
      let shown = '';
      return {
        destroy: () => { view.destroy(); lines.forEach(({ line }) => line.destroy()); },
        update() {
          const zone = ZONE_BY_ID[state.digZone], n = state.mapPieces;
          put(pick,
            field('Pieces', [1, 2, 3, 4].map((k) => btn(String(k), n === k, () => { state.mapPieces = k; refresh(); }))),
            field('Buried in', el('select', { className: 'pick', onchange: (e) => { state.digZone = e.target.value; refresh(); }, attrs: { 'aria-label': 'Where the treasure is buried' } },
              ZONES.map((z) => el('option', { value: z.id, textContent: z.name, selected: z.id === zone.id })))));
          const r = RIDDLES[zone.id];
          put(mapBox, mapCanvas(n, 3), el('ol', {}, [r[0], r[2], r[3], r[5]].slice(0, n).map((x) => el('li', { textContent: x }))));
          put(digControls, field('How far along', HOLES.map((name, i) => btn(name, state.digStage === i, () => { state.digStage = i; refresh(); }))));
          const key = `${zone.id}|${state.digStage}`;
          if (key !== shown) {
            shown = key;
            put(hole, holeCanvas(state.digStage));
            put(scene, stillScene(zone.backdrop), hole, digger);
          }
          view.set({ look: heroOf({ gear: { ...state.gear, weapon: { rarity: 0, layers: [SPADE] } } }), anim: 'thrust', facing: 'right' });
          for (const { t, line } of lines) {
            // a cloak from behind; a cloak or armour with no weapon, shield or hood over it
            const g = { ...(t.slot === 'helm' ? {} : { helm: null, cloak: null, weapon: null, relic: null }), [t.slot]: { rarity: 4, layers: t.layers } };
            const facing = t.slot === 'cloak' && state.facing === 'down' ? 'up' : undefined;
            const other = state.race === 'orc'
              ? { race: 'halfling', build: 'female', skin: 'olive', hairStyle: 'curly_short', hairColor: 'chestnut', beard: null, name: 'A Halfling' }
              : { race: 'orc', build: RACES.orc.builds.at(-1).id, skin: 'green', hairStyle: RACES.orc.hair, hairColor: 'black', beard: null, name: 'An Orc' };
            line.set([{ look: noPet(heroOf({ gear: { ...state.gear, ...g } })), name: 'Your hero', facing }, { look: noPet(heroOf({ ...other, cls: 'scout', gear: { ...allAt(0), ...g } })), name: other.name, facing }].slice(0, t.id === 'thinking_hat' ? 1 : 2));
          }
        },
      };
    },

    dragons() {
      const controls = el('div');
      const list = el('div', { className: 'dragon-list' });
      panel.append(
        el('h2', { textContent: 'Dragons' }),
        help('The six dragons the game draws in code, redrawn as pixel art at the heroes\' scale, as the keep was: one pixel of the drawing is one of the hero\'s, three times over in a run, shaded by a light from the upper left, with scales, belly plates, spines, horns, claws and teeth, and the heroes\' dark outline. Each has a body to suit its name: a dragon, wyverns, a drake, wyrms. Each stands where it is met, facing the hero you made on the Hero page. The game draws them so in its runs and the Bestiary; <b>As first drawn</b> shows the drawing it used before.'),
        controls, list);
      const views = [];
      const rows = DRAGONS.map((g) => {
        const scene = stillRun(g.run);
        scene.style.height = '280px';
        const heroCanvas = el('canvas', { className: 'rs-hero', attrs: { 'aria-hidden': 'true' } });
        heroCanvas.style.left = `calc(30% - ${(192 * 3) / 2}px)`;
        const view = new SpriteView(heroCanvas, { stageW: 192, stageH: 93, ground: 11, shadow: true, scale: 3 });
        views.push(view);
        const slot = el('div', { className: 'rs-foe' + (g.boss ? ' boss' : '') });
        scene.append(slot, heroCanvas);
        list.append(el('div', { className: 'dragon-row' },
          el('b', { textContent: g.name }), el('p', { className: 'help', textContent: g.where }), scene));
        return { g, slot, view };
      });
      return {
        destroy: () => views.forEach((v) => v.destroy()),
        update() {
          put(controls, field('Drawing',
            btn('New', !state.dragonOld, () => { state.dragonOld = false; refresh(); }),
            btn('As first drawn', state.dragonOld, () => { state.dragonOld = true; refresh(); })));
          const look = heroOf(), anim = CLASSES[state.cls].attack;
          for (const { g, slot, view } of rows) {
            view.set({ look, anim, facing: 'right' });
            put(slot, state.dragonOld ? firstCanvas(g.spec) : dragonCanvas(g.spec));
          }
        },
      };
    },

    monsters() {
      const controls = el('div');
      const body = el('div');
      panel.append(
        el('h2', { textContent: 'Monsters' }),
        help('Every other monster the game draws in code, redrawn as the dragons were: pixel art at the heroes\' scale, shaded by a light from the upper left, in the heroes\' dark outline, each kind with a body of its own and in its own colours, a boss as much larger as before. Pick a kind; the first of it stands in its run facing the hero you made on the Hero page, and every look of that kind the game draws is below it: tap one to stand it in the scene. <b>Rooms and finds</b> has the things in a run\'s rooms, the wrappings a find comes in and the Beastmaster\'s wolf. The game draws them so in its runs, the Bestiary and the Hero tab; <b>As first drawn</b> shows the drawings it used before. The people the game draws in code are drawn as before.'),
        controls, body);
      const views = [];
      const stage = (run) => {
        const scene = stillRun(run);
        scene.style.height = '280px';
        const heroCanvas = el('canvas', { className: 'rs-hero', attrs: { 'aria-hidden': 'true' } });
        heroCanvas.style.left = `calc(30% - ${(192 * 3) / 2}px)`;
        const view = new SpriteView(heroCanvas, { stageW: 192, stageH: 93, ground: 11, shadow: true, scale: 3 });
        views.push(view);
        scene.append(heroCanvas);
        return { scene, view };
      };
      const clear = () => { views.splice(0).forEach((v) => v.destroy()); };
      const drawn = (spec, scale = 3) => (state.monsterOld ? firstCanvas(spec) : monsterCanvas(spec, scale));
      let shown = null;
      return {
        destroy: clear,
        update() {
          const k = MONSTER_KINDS.some(([id]) => id === state.monsterKind) ? state.monsterKind : 'wolf';
          put(controls,
            field('Drawing',
              btn('New', !state.monsterOld, () => { state.monsterOld = false; refresh(); }),
              btn('As first drawn', state.monsterOld, () => { state.monsterOld = true; refresh(); })),
            field('Kind', MONSTER_KINDS.map(([id, name]) => btn(name, k === id, () => { state.monsterKind = id; state.monsterPick = 0; refresh(); }))));
          const look = heroOf(), anim = CLASSES[state.cls].attack;
          const key = `${k}|${state.monsterOld}|${state.monsterPick}`;
          if (key !== shown) {
            shown = key;
            clear();
            if (k === 'props') {
              const rooms = PROP_ROOMS.map(([prop, name, run]) => {
                const { scene, view } = stage(RUN_BY_ID[run]);
                view.set({ look, anim: 'walk', facing: 'right' });
                // as a run's scene draws them (js/ui/run-scene.js, css/runs.css), or as the CSS drew them before (css/lab.css)
                const thing = el('div', { className: 'rs-prop' + (state.monsterOld ? ' first' : '') });
                thing.dataset.prop = prop;
                const art = (id, cls) => Object.assign(propCanvas(id), { className: cls });
                if (state.monsterOld) thing.append(el('i'), el('i'));
                else if (prop === 'treasure') thing.append(art('treasure', 'chest'));
                else if (prop === 'trap') thing.append(art('spikes', 'spikes'), art('stone', 'stone'));
                else thing.append(art('pedestal', 'pedestal'), el('i', { className: 'orb' }));
                scene.append(thing);
                return el('div', { className: 'dragon-row' }, el('b', { textContent: name }), scene);
              });
              const wraps = WRAPS.map(([id, name, fill]) => {
                let art;
                if (state.monsterOld) {
                  art = icon(id, 'icon');
                  const svg = art.querySelector('svg') ?? art;
                  Object.assign(svg.style, { width: '64px', height: '64px', fill, stroke: '#6b4a22', strokeWidth: '1.5' });
                } else art = propCanvas(id, 4);
                return el('div', { className: 'monster-wrap' }, art, el('span', { textContent: name }));
              });
              const pet = CLASSES.beastmaster.pet;
              const wolf = state.monsterOld ? firstCanvas(pet) : monsterCanvas(pet, 3);
              if (state.monsterOld) { wolf.style.width = `${wolf.width * 3}px`; wolf.style.height = `${wolf.height * 3}px`; }
              const heroCanvas = el('canvas', { attrs: { 'aria-hidden': 'true' } });
              const heel = new SpriteView(heroCanvas, { stageW: 64, stageH: 64, ground: 2, shadow: true, scale: 3 });
              views.push(heel);
              heel.set({ look: noPet(look), anim: 'walk', facing: 'left' });
              put(body, el('div', { className: 'dragon-list' }, rooms),
                el('h3', { textContent: 'The wrappings a find comes in' }), el('div', { className: 'monster-wraps' }, wraps),
                el('h3', { textContent: 'The Beastmaster\'s wolf, at heel' }), el('div', { className: 'monster-heel' }, heroCanvas, wolf));
              return;
            }
            const list = MONSTERS.filter((m) => m.form === k);
            const at = list[Math.min(state.monsterPick ?? 0, list.length - 1)] ?? list[0];
            const { scene, view } = stage(at.run);
            const slot = el('div', { className: 'rs-foe' + (at.name.startsWith('A foe') ? '' : ' boss') }, drawn(at.spec));
            scene.append(slot);
            const tiles = list.map((m, i) => {
              const art = drawn(m.spec, 2);
              if (state.monsterOld) { art.style.width = `${parseFloat(art.style.width) / 2}px`; art.style.height = `${parseFloat(art.style.height) / 2}px`; }
              const b = el('button', { type: 'button', className: 'monster-tile', onclick: () => { state.monsterPick = i; refresh(); } }, art, el('span', { textContent: m.name.startsWith('A foe') ? m.where : m.name }));
              b.setAttribute('aria-pressed', String(m === at));
              return b;
            });
            put(body, el('div', { className: 'dragon-row' }, el('b', { textContent: at.name }), el('p', { className: 'help', textContent: at.where }), scene),
              el('div', { className: 'monster-tiles' }, tiles));
          }
          for (const v of views) v.set({ look: v === views[views.length - 1] && k === 'props' ? noPet(look) : look, anim: k === 'props' ? 'walk' : anim, facing: v === views[views.length - 1] && k === 'props' ? 'left' : 'right' });
        },
      };
    },

    sets() {
      const controls = el('div');
      const about = el('div');
      const box = el('div', { className: 'lineups' });
      let rows = [];
      panel.append(
        el('h2', { textContent: 'Sets' }),
        help("Each dungeon and raid has a set of four pieces: helm, armour, gloves and boots. The pieces are drawn in the hero's own armour style, in the set's colours, so each set is shown here in all four styles. A set piece is never below Epic; Legendary adds a plume, a feather, a mask or a trim, and shoulders. The weapon is shown at the same rarity, and the relic and cloak are left off, so nothing but the weapon gets in the way of the set."),
        controls, about, box);
      const setRows = (n, perRow) => {
        if (rows.length !== n || rows.perRow !== perRow) {
          rows.forEach((r) => r.destroy());
          rows = Array.from({ length: n }, () => lineup(null, perRow));
          rows.perRow = perRow;
          put(box, rows.map((r) => r.wrap));
        }
        return rows;
      };
      // a hero of the lab's looks in a set: the starting class of their tree (no emblem or signature pieces), the four
      // pieces of the set in `style`, the weapon of that style's usual family at the same rarity, no relic or cloak
      const inSet = (set, style, rarity) => heroOf({
        cls: startClassOf(state.cls), style, family: STYLE_WEAPON[style],
        gear: { ...allAt(null), weapon: rarity, ...Object.fromEntries(SET_SLOTS.map((slot) => [slot, { rarity, kind: style, set: set.id }])) },
      });
      return {
        destroy: () => rows.forEach((r) => r.destroy()),
        update() {
          const set = SET_BY_ID[state.set];
          const run = RUN_OF[set.run];
          put(controls,
            field('Show',
              btn('One set, every style', state.setView === 'one', () => { state.setView = 'one'; refresh(); }),
              btn('Every set, one style', state.setView === 'all', () => { state.setView = 'all'; refresh(); })),
            state.setView === 'one'
              ? REGIONS.map((reg) => field(reg.name, SETS_BY_LEVEL.filter((x) => regionOf(x) === reg.id).map((x) => btn(x.word, state.set === x.id, () => { state.set = x.id; refresh(); }))))
              : [field('Armour style', STYLES.map((st) => btn(st.name, state.setStyle === st.id, () => { state.setStyle = st.id; refresh(); }))),
                field('Rarity', [3, 4].map((r) => btn(SET_RARITY_NAMES[r], state.setRarity === r, () => { state.setRarity = r; refresh(); }, { color: RARITIES[r].color })))],
            field('Animation',
              btn('As chosen above', state.evoAnim === 'shared', () => { state.evoAnim = 'shared'; refresh(); }),
              btn('Each style\'s attack', state.evoAnim === 'attack', () => { state.evoAnim = 'attack'; refresh(); })));
          const anim = (style) => (state.evoAnim === 'attack' ? STYLE_ATTACK[style] : state.anim);
          if (state.setView === 'one') {
            const role = SET_ROLES[set.role];
            put(about, help(`<b>The ${set.word} set</b>, from ${run.name} (${run.type === 'raid' ? 'a raid' : 'a dungeon'}, level ${run.level}). Two pieces answer <b>${set.trait}</b>; four add the <b>${role.name}</b>'s ${role.does}.`));
            const r4 = setRows(STYLES.length, 2);
            STYLES.forEach((st, i) => {
              r4[i].title(`${st.name}: ${SET_SLOTS.map((slot) => `${set.word} ${SET_NOUNS[st.id][slot]}`).join(', ')}`);
              r4[i].set([3, 4].map((r) => ({ look: inSet(set, st.id, r), anim: anim(st.id), name: SET_RARITY_NAMES[r], color: RARITIES[r].color })));
            });
          } else {
            put(about, help(`All nineteen sets in ${STYLES.find((x) => x.id === state.setStyle).name.toLowerCase()} at ${SET_RARITY_NAMES[state.setRarity]}, in the order the hero meets their runs (by the run's level). Tap a name in <b>One set, every style</b> to see one closer.`));
            const all = SETS_BY_LEVEL.map((x) => ({ look: inSet(x, state.setStyle, state.setRarity), anim: anim(state.setStyle), name: x.word, sub: `${x.trait}, ${SET_ROLES[x.role].name}, level ${RUN_OF[x.run].level}` }));
            const rs = setRows(Math.ceil(all.length / 3), 3);
            rs.forEach((row, i) => row.set(all.slice(3 * i, 3 * i + 3)));
          }
        },
      };
    },

    legacy() {
      const HALL = hallOf(state);
      const crests = el('div');
      const keepBox = el('div', { className: 'keep-box' });
      const keepRows = el('div', { className: 'keep-rows' });
      const marks = el('div', { className: 'keep-marks' });
      const hallRows = HALL.map(() => lineup(null, 2));
      const plaques = HALL.map((h) => {
        const p = el('div', { className: 'plaque' });
        put(p, crestSvg(h.look, 30), el('div', {}, el('b', { textContent: `${h.name}, ${h.title}` }), el('small', { textContent: h.line })));
        return p;
      });
      const caseBox = el('div', { className: 'glass-case' });
      const pxBox = el('div', { className: 'px-keep' }, PX_BUILDINGS.map((id) => {
        const b = BUILDINGS.find((x) => x.id === id);
        return el('div', {}, el('div', { className: 'line-title', textContent: b.name }),
          el('div', { className: 'px-row' }, STAGES.map((lv) => el('figure', { className: 'px-cell' }, buildingCanvas(id, STAGES.indexOf(lv) + 1, 3),
            el('figcaption', { textContent: `Level ${lv}` })))));
      }));
      panel.append(
        el('h2', { textContent: 'The crest' }),
        help('The hero\'s badge beside their name, worked out from race, class and evolutions: a shield on a dark field, the class\'s mark in the race\'s colour, the border bronze for a starting class, silver from level 20 and gold from 40.'),
        crests,
        el('h2', { textContent: 'The keep' }),
        help('The Stronghold on the rise above Millbrook, in pixel art: the keep\'s tower in the middle of its courtyard and the seven buildings round it, each drawn as it grows at levels 1, 4, 7 and 10; a plot not built yet is pegged out with stakes and a rope. The keep\'s own walls grow with the levels built in all: a timber palisade round a lone tower, a stone curtain wall and corner turrets from 14, towers at the wall\'s ends from 35, gold pennants and every window lit at 70. The picture is wider than a phone: swipe it sideways.'),
        keepBox, keepRows,
        el('h3', { textContent: 'On the map' }),
        help('The keep\'s small drawing on the world map grows the same way: a lone tower, a wall, the wall\'s towers, gold pennants. Shown here at three times the map\'s size, on grass.'),
        marks,
        el('h3', { textContent: 'Each building at its four stages' }),
        help('A timber frame under scaffolding at level 1, the walls up at 4, roofed at 7, lived in at 10 (lit windows, banners, smoke).'),
        pxBox,
        el('h2', { textContent: 'The Hall of Legends' }),
        help('Every retired hero stands alone on a plinth in their final look. These four are examples; the first is made from your hero\'s looks on the Hero page. The plaque has the crest, the name and title, the class, the level and the renown.'),
        el('div', { className: 'hall' }, hallRows.map((r, i) => el('div', { className: 'hall-legend' }, r.wrap, plinthCanvas(HALL[i].plinth, 3), plaques[i]))),
        el('h3', { textContent: 'The plinths' }),
        help('A use for late gold (Phase 8, step 6): every legend starts on plain stone, and any later hero\'s gold raises a legend\'s plinth one step at a time, to marble, bronze, silver and gold. Looks only: no power, no chance, no pay. The price is the gold for that step from the one before (1,850,000 from plain stone to gold); these prices are a first proposal. The four legends above stand on gold, silver, bronze and marble.'),
        el('div', { className: 'plinth-row' }, PLINTHS.map((p) => el('figure', { className: 'plinth-cell' }, plinthCanvas(p.id, 3),
          el('figcaption', {}, el('b', { textContent: p.name }), el('small', { textContent: p.price ? `${p.price.toLocaleString('en-GB')} gold` : 'Free: every legend starts here' }),
            el('small', { textContent: p.words }))))),
        el('h3', { textContent: 'The glass case' }),
        help('Every Mythic weapon and every rival\'s trophy a legend carried at the end. Mythic weapons shimmer in the game; here each is drawn on its own, as the Hero tab draws gear.'),
        caseBox);
      const heroBits = () => ({ race: state.race, build: state.build, skin: state.skin, hairStyle: state.hairStyle, hairColor: state.hairColor, beard: state.beard, tail: state.tail });
      // the glass case: the pieces are drawn once
      for (const piece of CASE) {
        const c = el('canvas', { className: 'case-art', attrs: { width: 72, height: 72, 'aria-hidden': 'true' } });
        lookArt({ ...heroBits(), cls: piece.cls }, 'weapon', { rarity: piece.rarity, kind: piece.kind }).then((art) => {
          const g = c.getContext('2d');
          g.imageSmoothingEnabled = false;
          if (!art) return;
          const k = Math.max(1, Math.floor(Math.min(72 / art.width, 72 / art.height)));
          g.drawImage(art, Math.round((72 - art.width * k) / 2), Math.round((72 - art.height * k) / 2), art.width * k, art.height * k);
        });
        const tile = el('div', { className: 'case-tile' }, c, el('b', { textContent: piece.name }), el('small', { textContent: piece.line }));
        tile.style.setProperty('--r', RARITIES[piece.rarity].color);
        caseBox.append(tile);
      }
      return {
        destroy: () => hallRows.forEach((r) => r.destroy()),
        update() {
          // crests: every class of the three trees in the race picked, by level
          const byLevel = [1, 20, 40].map((lv) => Object.entries(CLASSES).filter(([, c]) => c.level === lv).map(([id]) => id));
          put(crests,
            field('Race', Object.entries(RACES).map(([id, r]) => btn(r.name, state.crestRace === id, () => { state.crestRace = id; refresh(); }, { color: RACE_COLORS[id] }))),
            byLevel.map((ids, i) => el('div', {},
              el('div', { className: 'line-title', textContent: ['Starting classes: bronze', 'Level 20: silver', 'Level 40: gold'][i] }),
              el('div', { className: 'crest-grid' }, ids.map((id) => el('figure', { className: 'crest-cell' }, crestSvg({ race: state.crestRace, cls: id }, 56), el('figcaption', { textContent: CLASSES[id].name })))))),
            el('div', { className: 'line-title', textContent: `Every race, as a ${CLASSES[state.cls].name}` }),
            el('div', { className: 'crest-grid' }, Object.entries(RACES).map(([id, r]) => el('figure', { className: 'crest-cell' }, crestSvg({ race: id, cls: state.cls }, 56), el('figcaption', { textContent: r.name })))));
          // the keep
          const total = BUILDINGS.reduce((s, b) => s + state.keep[b.id], 0);
          const scroller = el('div', { className: 'keep-scroll' }, keepSceneCanvas(state.keep, 2));
          put(keepBox, scroller,
            field('Every building', [0, ...STAGES].map((lv) => btn(lv ? `Level ${lv}` : 'None', BUILDINGS.every((b) => state.keep[b.id] === lv), () => {
              for (const b of BUILDINGS) state.keep[b.id] = lv;
              refresh();
            }))),
            help(`${total} of 70 levels built. ${['The keep is a lone tower behind a timber palisade.', 'A stone curtain wall runs round the courtyard, and turrets crown the keep.', 'Towers stand at the wall\'s ends.', 'Gold pennants fly from every tower, and every window is lit.'][keepStageOf(total)]}`));
          requestAnimationFrame(() => { if (!scroller.dataset.placed) { scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2; scroller.dataset.placed = '1'; } });
          put(keepRows, BUILDINGS.map((b) => {
            const lv = state.keep[b.id];
            const pct = Math.round(b.per * lv * 1000) / 10;
            const at = STAGES.filter((s) => lv >= s).length;
            return el('div', { className: 'field' },
              el('span', { className: 'label' }, b.name, el('span', { className: 'tag', textContent: lv ? `level ${lv}: ${pct}% ${b.does}` : 'not built' })),
              el('div', { className: 'opts' }, [0, ...STAGES].map((s) => btn(s ? String(s) : '–', lv === s, () => { state.keep[b.id] = s; refresh(); }, { aria: `${b.name}, level ${s}` }))),
              el('p', { className: 'help', textContent: (at ? `Drawn: ${b.stages[at - 1]}.` : 'Drawn: an empty plot.') + (lv < 10 ? ` Level ${lv + 1} costs ${buildCost(lv).toLocaleString('en-GB')} gold.` : ' Built to the top.') }));
          }));
          put(marks, [0, 14, 35, 70].map((t, i) => el('figure', { className: 'crest-cell' }, keepMarkCanvas(t, 3),
            el('figcaption', { textContent: ['Under 14 levels', 'From 14', 'From 35', 'All 70'][i] }))));
          // the Hall
          HALL.forEach((h, i) => hallRows[i].set([{ look: heroLook(h.look), name: '' }]));
        },
      };
    },

    stories() {
      const controls = el('div');
      const about = el('div');
      const castRows = [lineup(null, 3), lineup(null, 3)];
      const chapters = el('div', { className: 'arc-chapters' });
      panel.append(
        el('h2', { textContent: 'The story arcs' }),
        help('The five stories a later hero may tell, each on the same ten chapters as the Footprints North (the same places, levels, traits and pay). Here: each arc\'s people, drawn as heroes are, and each chapter\'s climax, drawn as the campaign\'s are. In the game a climax is never named until it is beaten; its veil is all anyone sees. The words are in tools/phase7-words.md.'),
        controls, about,
        el('div', { className: 'lineups' }, castRows.map((r) => r.wrap)),
        chapters);
      return {
        destroy: () => castRows.forEach((r) => r.destroy()),
        update() {
          const arc = ARCS.find((a) => a.id === state.arc);
          put(controls, field('Arc', ARCS.map((a) => btn(a.name, a.id === arc.id, () => { state.arc = a.id; refresh(); }))));
          put(about, help(`<b>${arc.name}.</b> ${arc.follows}`));
          const people = Object.values(arc.cast).map((p) => ({ look: heroLook(p.look), name: p.short, sub: CLASSES[p.look.cls].name }));
          castRows[0].set(people.slice(0, 3));
          castRows[1].set(people.slice(3));
          castRows[1].wrap.hidden = people.length <= 3;
          put(chapters, arc.chapters.map((ch, i) => {
            const spine = CHAPTERS[i], zone = ZONE_BY_ID[spine.zone];
            const fig = foeCanvas(ch.boss.foe);
            const w = parseFloat(fig.style.width), h = parseFloat(fig.style.height), k = Math.min(1, 110 / w, 110 / h);
            fig.style.width = `${w * k}px`; fig.style.height = `${h * k}px`;
            return el('div', { className: 'boss-row arc-row' },
              el('div', { className: 'lineup boss-fig boss-code' }, fig),
              el('div', { className: 'boss-text' },
                el('b', { textContent: `${i + 1}. ${ch.title}` }),
                el('div', { className: 'help', textContent: `${zone.name}, level ${spine.level}. ${spine.traits.join(' and ')}. With ${arc.cast[ch.escort].short}.` }),
                el('div', { className: 'help', textContent: ch.outline }),
                el('div', { className: 'help' }, el('b', { textContent: ch.boss.name }), ` (veiled as "${ch.boss.veil}")`)));
          }), help(`<b>Told:</b> ${arc.told}`));
        },
      };
    },

    credits() {
      panel.append(el('h2', { textContent: 'Credits' }), creditsBody());
      return {};
    },
  };

  // ----- tabs and refresh -----
  let current = null;
  function showTab(id) {
    current?.destroy?.();
    state.tab = id;
    put(panel);
    current = PAGES[id]();
    refresh();
    window.scrollTo(0, 0);
  }

  function refresh() {
    save();
    root.classList.toggle('dark', state.dark);
    for (const [id, b] of tabBtns) b.setAttribute('aria-pressed', String(state.tab === id));
    for (const [id, b] of animBtns) b.setAttribute('aria-pressed', String(state.anim === id));
    nightBtn.setAttribute('aria-pressed', String(state.dark));
    turnBtn.textContent = `Turn ${ARROW[state.facing]}`;
    turnBtn.setAttribute('aria-label', `Facing ${state.facing}. Tap to turn.`);
    const onStage = state.tab === 'hero' || state.tab === 'gear';
    stageBox.hidden = !onStage;
    animRow.hidden = state.tab === 'credits';
    if (onStage) {
      const look = heroOf();
      view.set({ look, anim: state.anim, facing: state.facing });
      note.textContent = stageNote(look, state.anim);
      note.hidden = !note.textContent;
    }
    current?.update?.();
  }

  // a phone turned sideways gives the line-ups wider columns
  let lastCol = 0;
  new ResizeObserver(() => { const c = colW(3); if (c !== lastCol) { lastCol = c; current?.update?.(); } }).observe(panel);

  showTab(state.tab);
}
