// Boot, tabs, and the once-a-second loop. The page never changes the game itself: once a second it asks the game
// to catch up to the present (js/game.js: the simulation, then the Chronicle), then redraws the tab on show. A
// closed tab, a sleeping phone and a slow timer are all the same thing to it: a bigger gap to catch up. On opening,
// the whole time away is caught up in one call, and "While you were away" tells what happened.

import { loadSave, newSave, storeSave, clearSave, importSave } from './save.js';
import { catchUp, act } from './game.js';
import { enterArena, beginHero, startQuest, startRun, startRest, tithe, halveRest, seenEnding, wear, sell, salvage, setSalvage, enchant, drawSigil, carrySigil, carrySet, evolve, hire, takeAlong, learn, respec, sendErrand, recallErrand, collect,
  lookInShop, buy, upgrade, reforge, craft, drink, openFind, show, meet, duel, startDig, seenTreasures, seenRival, finishRival, spareRival, openRite, rebirth, build, raisePlinth, setTitle } from './actions.js';
import { storyOf } from './runs.js';
import { RUN_BY_ID } from '../data/dungeons.js';
import { AWAY_SECONDS } from './rules.js';
import { CLASSES } from '../data/classes.js';
import { el, put, num, compact, setNewcomer } from './ui/dom.js';
import { tabDots, waitingOn } from './ui/waiting.js';
import { roadBlocked } from './encounters.js';
import { icon } from './ui/icons.js';
import { mountCreate } from './ui/create.js';
import { mountMap } from './ui/map.js';
import { mountHero } from './ui/hero-tab.js';
import { mountBag } from './ui/bag.js';
import { mountLegacy } from './ui/legacy-tab.js';
import { crestSvg } from './ui/crest.js';
import { titleOf } from './legacy.js';
import { showTitles } from './ui/achievements.js';
import { showRite, fromLine } from './ui/rite.js';
import { RITE } from '../data/legacy.js';
import { mountSettings } from './ui/settings.js';
import { showAway } from './ui/away.js';
import { showTale } from './ui/tale.js';
import { showEvolve } from './ui/evolve.js';
import { showReveal } from './ui/reveal.js';
import { showCraft } from './ui/craft.js';
import { showRoad } from './ui/road.js';
import { showRivalMet, showRivalChoice } from './ui/rival.js';
import { showErrands, showBack } from './ui/errands.js';
import { showMap, showTreasure } from './ui/treasure.js';
import { unseen } from './treasure.js';
import { askVow } from './ui/seal.js';
import { breaks } from './vows.js';
import { openSheet } from './ui/sheet.js';
import { watchBack } from './ui/back.js';
import { startSound, playEvents, playAway } from './audio.js';

const SAVE_EVERY = 10; // seconds between automatic saves
const TABS = [['map', 'Map', 'map'], ['hero', 'Hero', 'hero'], ['bag', 'Bag', 'bag'], ['legacy', 'Legacy', 'hall'], ['settings', 'Settings', 'cog']]; // Legacy took the Chronicle's place (Phase 7, step 2)

const root = document.getElementById('game');
let save = loadSave() ?? newSave();
let screen = null; // { views, sections, buttons, hud } while the game is showing
let creating = null;
let reborn = null; // { boon, kept, vows }: the rite of retiring is done and the new hero is being made (Phase 7, step 2)
let tab = 'map';
let sinceStore = 0;
let hudKey = ''; // what the header last showed

const app = {
  currentSave: () => save,
  store: () => storeSave(save),
  // the vows (js/vows.js): an action that would break one asks first; `may`: it only risks it. Then `go`, at once when none is touched.
  guard(kind, x, go, may = false) {
    const ids = breaks(save.hero, kind, x);
    if (ids.length) askVow(root, { hero: save.hero, ids, may, onBreak: go }); else go();
  },
  quest(zoneId) { perform(() => startQuest(save, zoneId)); showTab('map'); },
  run(runId, approach, tier = 0) {
    perform(() => startRun(save, runId, approach, tier));
    showTab('map');
    // a campaign chapter opens with its scene
    const d = RUN_BY_ID[runId];
    if (d.type === 'chapter' && save.activity.run === runId) showTale(root, { save, d, part: 'intro', onDone: () => showEnding() });
  },
  read(runId) { showTale(root, { save, d: RUN_BY_ID[runId], part: 'all' }); },
  // the evolution card: the two classes of the fork the hero has reached; choosing one evolves them
  choose() { showEvolve(root, { save, onChoose: (cls) => app.guard('evolve', null, () => perform(() => evolve(save, cls))) }); },
  rest() { perform(() => startRest(save)); showTab('map'); },
  arena() { app.guard('arena', null, () => { perform(() => enterArena(save)); showTab('map'); }); }, // onto the Arena's sand (Phase 6, step 2)
  // encounters on the road (Phase 6, step 3): the card, and a choice on it (the lines it wrote, for the card to show)
  road() { showRoad(root, { save, app }); },
  meet(id, door) { return perform(() => meet(save, id, door)); },
  // the Nemesis (Phase 6, step 4): a duel, the choice after the Reckoning (the lines it wrote, for the card to show)
  duel() { perform(() => duel(save)); showTab('map'); },
  reckoning() { showRivalChoice(root, { save, app }); },
  settle(way) { return perform(() => (way === 'finish' ? finishRival(save) : spareRival(save))); },
  // the Adventurers' Guild in the keep: hire a companion, or choose who goes along; and the keep's card from another tab
  hire(id) { perform(() => hire(save, id)); },
  along(id) { app.guard('along', null, () => perform(() => takeAlong(save, id))); },
  // errands (js/errands.js): the card that picks one, sending, calling back, and meeting those back
  errands(who) { showErrands(root, { save, app, who }); },
  send(who, id) { perform(() => sendErrand(save, who, id)); },
  recall(who) { perform(() => recallErrand(save, who)); },
  errandsBack(who = null) { showBack(root, { save, app, who }); },
  // treasure maps (js/treasure.js): the map card, and a dig
  map() { showMap(root, { save, app }); },
  dig(zoneId) { perform(() => startDig(save, zoneId)); showTab('map'); },
  collect(who, drink) { perform(() => collect(save, who, drink)); },
  guild() { showTab('map'); screen?.views.map.guild(); },
  // the skill trees on the Hero tab (Phase 4, step 4): spend a point, unbind them all at the temple
  skills() { showTab('hero'); screen?.views.hero.show('skills'); },
  learn(id, pick) { app.guard('learn', null, () => perform(() => learn(save, id, pick))); },
  respec() { app.guard('respec', null, () => perform(() => respec(save))); },
  tithe() { app.guard('tithe', null, () => perform(() => tithe(save))); },
  halve() { app.guard('halve', null, () => perform(() => halveRest(save))); },
  wear(id, done = null) { app.guard('wear', save.hero.bag.find((i) => i.id === id), () => { perform(() => wear(save, id)); done?.(); }); },
  sell(ids) { perform(() => sell(save, ids)); },
  // dust and the enchanter (Phase 5, step 2)
  salvage(ids) { perform(() => salvage(save, ids)); },
  autoSalvage(upTo) { perform(() => setSalvage(save, upTo)); },
  enchant(slot, way, key) { perform(() => enchant(save, slot, way, key)); },
  // the Sigils: the enchanter draws a set piece's sigil; the hero carries sigils (one a set slot, or every one of a set)
  drawSigil(id) { perform(() => drawSigil(save, id)); },
  carry(slot, set) { perform(() => carrySigil(save, slot, set)); },
  carrySet(set) { perform(() => carrySet(save, set)); },
  enchanter() { showTab('map'); screen?.views.map.enchanter(); },
  // the town (Phase 5, step 3): the shop's stock is rolled the first time it is looked at in a six-hour window (no redraw:
  // the card is drawing it)
  stockShop() { act(save, lookInShop(save)); storeSave(save); },
  buy(id) { app.guard('buy', null, () => perform(() => buy(save, id))); },
  build(id) { perform(() => build(save, id)); }, // the Stronghold (Phase 7, step 3)
  raisePlinth(id) { perform(() => raisePlinth(save, id)); }, // the Hall's plinths (Phase 8, step 6)
  upgrade(slot) { app.guard('upgrade', null, () => perform(() => upgrade(save, slot))); },
  reforge(slot) { app.guard('reforge', { slot, rarity: save.hero.gear[slot].rarity + 1 }, () => perform(() => reforge(save, slot))); },
  // crafting (js/craft.js): the piece, then the card that shows it off the anvil
  craft(slot, work) {
    app.guard('craft', null, () => {
      let made = null;
      perform(() => { const ev = craft(save, slot, work); made = ev[0] ?? null; return ev; });
      if (made) showCraft(root, { save, app, made });
    });
  },
  drink(id) { app.guard('drink', null, () => perform(() => drink(save, id))); },
  // sealed finds and the wardrobe (Phase 5, step 4)
  reveal(slot = null) { showReveal(root, { save, app, first: slot }); },
  open(slot) { perform(() => openFind(save, slot)); },
  show(slot, id) { perform(() => show(save, slot, id)); },
  // rebirth (Phase 7, step 2): the rite's card (its boons rolled the first time it opens), then the new hero's creation screen
  retire() { perform(() => openRite(save)); showRite(root, { save, onDone: (choice) => { reborn = choice; start(); } }); },
  // titles (Phase 7, step 4): the card that picks the one shown beside the name
  titles() { showTitles(root, { save, app }); },
  title(id) { perform(() => setTitle(save, id)); },
  load(text) { const next = importSave(text); save = next; storeSave(save); start(); },
  startOver() { clearSave(); save = newSave(); start(); },
};

// A player's action: first run the game up to now, so the action happens at the present moment. Returns the Chronicle lines it wrote.
// One sound for the whole of it (Phase 8, step 2): whatever mattered most, in the action or in the seconds before it.
function perform(action) {
  const before = tick({ quiet: true });
  const events = action();
  const written = act(save, events);
  storeSave(save);
  screen?.views.map.moments?.(before);
  render();
  playEvents([...before, ...events]);
  return written;
}

function start() {
  creating?.destroy();
  creating = null;
  screen = null;
  hudKey = ''; // the header is made afresh below
  root.replaceChildren();
  if (save.hero && reborn) {
    creating = mountCreate(root, save, (choice) => {
      tick({ quiet: true }); // the old hero's time runs up to now; the new one begins now, however long creation took
      const events = rebirth(save, { ...reborn, ...choice });
      act(save, events);
      reborn = null;
      storeSave(save);
      start();
      playEvents(events);
    }, null, { title: RITE.newTitle, from: fromLine(save.hero, reborn), onBack: () => { reborn = null; start(); } });
    window.scrollTo(0, 0);
    return;
  }
  if (!save.hero) {
    creating = mountCreate(root, save, (choice) => {
      save.clock = Date.now(); // the hero begins now, however long creation took
      act(save, beginHero(save, choice));
      storeSave(save);
      start();
    }, (text) => { app.load(text); tick(); });
    return;
  }
  setNewcomer(!save.hall.length && save.hero.level < 12); // the words that explain stand open for somebody new (js/ui/dom.js)
  const sections = Object.fromEntries(TABS.map(([id]) => [id, el('section', { className: 'view', id: 'view-' + id, attrs: { role: 'tabpanel' } })]));
  const buttons = Object.fromEntries(TABS.map(([id, label, ic]) => [id, el('button', { type: 'button', onclick: () => showTab(id), attrs: { role: 'tab', 'aria-label': label } }, icon(ic, ''), el('span', { textContent: label }))]));
  const hud = el('header', { className: 'hud' });
  root.append(hud, el('main', { className: 'views' }, Object.values(sections)),
    el('nav', { className: 'tabbar', attrs: { role: 'tablist', 'aria-label': 'Sections' } }, Object.values(buttons)));
  screen = {
    sections, buttons, hud,
    views: {
      map: mountMap(sections.map, app), hero: mountHero(sections.hero, app), bag: mountBag(sections.bag, app),
      legacy: mountLegacy(sections.legacy, app), settings: mountSettings(sections.settings, app),
    },
  };
  showTab('map');
}

function showTab(id) {
  if (!screen) return;
  const changed = id !== tab;
  tab = id;
  for (const [key, section] of Object.entries(screen.sections)) section.hidden = key !== id;
  for (const [key, b] of Object.entries(screen.buttons)) b.setAttribute('aria-selected', String(key === id));
  render();
  if (changed) window.scrollTo(0, 0);
}

function render() {
  if (!screen || !save.hero) return;
  const hero = save.hero;
  const title = titleOf(hero), k = `${hero.name}|${title}|${hero.level}|${hero.gold}|${hero.dust}|${hero.cls}|${hero.race}`;
  if (k !== hudKey) {
    hudKey = k;
    put(screen.hud, crestSvg(hero, 32), el('span', { className: 'who' }, el('span', {}, hero.name, el('span', { className: 'title', textContent: `, ${title}` })), el('small', { textContent: `Level ${hero.level} ${CLASSES[hero.cls].name}` })), el('span', { className: 'purse' },
      el('span', { className: 'purse-gold', attrs: { 'aria-label': `${num(hero.gold)} gold` } }, icon('coin', 'icon smark'), el('b', { textContent: hero.gold < 1e6 ? num(hero.gold) : compact(hero.gold) })),
      el('span', { className: 'purse-dust', attrs: { 'aria-label': `${num(hero.dust)} dust` } }, icon('spark', 'icon emark'), el('b', { textContent: num(hero.dust) }))));
  }
  // a dot on a tab where something waits for the player
  const dots = tabDots(save);
  for (const [id, label] of TABS) {
    const b = screen.buttons[id], why = dots[id] ? `${label}: ${dots[id]}` : label;
    b.classList.toggle('dot', !!dots[id]);
    if (b.getAttribute('aria-label') !== why) b.setAttribute('aria-label', why);
  }
  screen.views[tab].update(save);
}

// A finished chapter's ending, the first time the player looks after it: over the game once nothing else is open. Then the
// Nemesis met (Phase 6, step 4), the first time; then the choice after the Reckoning, while it waits (not in a run). None opens over a
// card the player is reading (a sheet or another card): it waits until that is closed.
function showEnding() {
  const hero = save.hero;
  if (!hero || !screen || root.querySelector('.overlay') || openSheet()) return;
  const n = hero.ending;
  if (n) return showTale(root, { save, d: storyOf(hero).chapters[n - 1], part: 'outro', onDone: () => perform(() => seenEnding(save)) });
  if (hero.rival.given >= 0 && !hero.rival.told) return showRivalMet(root, { save, onDone: () => { perform(() => seenRival(save)); showEnding(); } });
  if (unseen(save).length) return showTreasure(root, { save, app, onDone: () => { perform(() => seenTreasures(save)); showEnding(); } });
  if (hero.rival.fate === 'choose' && !choiceShown && save.activity.kind !== 'run') { choiceShown = true; showRivalChoice(root, { save, app }); }
}
// Through everything that waits, one card after another (from "While you were away"): the finds, the road, the companions back. Each
// card's "Done" or "Later" goes on to the next kind; closing one any other way ends the walk, and the rest keeps its tile on the Map.
function walk(from = 0) {
  const w = waitingOn(save);
  const steps = [[w.sealed, (next) => showReveal(root, { save, app, onNext: next })], [w.road && !roadBlocked(save), (next) => showRoad(root, { save, app, onNext: next })],
    [w.back, (next) => showBack(root, { save, app, onNext: next })]];
  const at = steps.findIndex(([n], i) => i >= from && n);
  if (at < 0) return showEnding();
  steps[at][1](() => walk(at + 1));
}
let choiceShown = false; // the Reckoning's choice is put in front of the player once a visit; after that it waits on the map

// Run the game up to now. A long gap (the page was asleep, or the game was just opened) is told, with one chime; a live second plays at most
// one sound. A quiet tick (before an action) tells and plays nothing, and returns the live events for the action to play with its own.
function tick({ quiet = false } = {}) {
  if (!save.hero) return [];
  save.tz = new Date().getTimezoneOffset(); // where midnight falls on this phone: the Daily Decree changes there (Phase 6, step 2)
  const { seconds, events, written } = catchUp(save, Date.now());
  sinceStore += seconds;
  if (seconds >= AWAY_SECONDS) {
    storeSave(save);
    sinceStore = 0;
    if (!quiet && screen) { playAway(); showAway(root, { save, seconds, events, written, onQuest: (zoneId) => app.quest(zoneId), onWalk: () => walk(), onClose: () => showEnding() }); }
  }
  if (sinceStore >= SAVE_EVERY) { sinceStore = 0; storeSave(save); }
  const live = seconds < AWAY_SECONDS ? events : [];
  if (!quiet) { screen?.views.map.moments?.(live); render(); showEnding(); playEvents(live); }
  return live;
}

startSound();
watchBack(root);
start();
tick(); // the time away, caught up at once
setInterval(tick, 1000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (save.hero) storeSave(save); } else tick();
});
addEventListener('pagehide', () => { if (save.hero) storeSave(save); });
