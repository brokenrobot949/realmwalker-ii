// A player, for the dev tools (check.mjs and simulate.mjs): makes a hero the way the creation screen does, then
// opens the game at set times and does what a player does. Every minute of game time goes through catchUp in
// js/game.js, the one function the phone calls, so what the tools report is what happens on the phone.
//
//   fresh(race, cls, seed, at)     a new hero, begun at `at` (ms) with the game's dice seeded by `seed`
//   visit(save, at, next)          open the game at `at`: catch up, quest again if needed, evolve, tidy the bag
//   play(save, visits, opts)       a visit at each time in `visits`
//   schedule(pattern, from, days, seed)   visit times for a play pattern, with a person's unevenness
//   PATTERNS                       the play patterns the simulator plays
//   readyFor(save, d)              before a run: hire or take along the companion its card suggests
//   nextSkill(hero, rand)          the skill a player spends their next point on (`spend` spends them all on a visit)
//   shopping(save)                 gold spent on a visit (Phase 5, step 3); `reserveOf` the gold kept for the next hire
//   meetAll(save)                  every encounter on the road dealt with (Phase 6, step 3): lore read, boons taken, the safe door
//   darer(save, when)              a player who takes the risky door instead, when unhurt or every time
//   crafter(save, way)             a player who crafts every day (js/craft.js), and wears the piece once the smith's upgrades pass the old one
//   collector(save)                a player who draws every sigil found (the Sigils) and carries the best sets for each run
//                                  (`carryBest`); the typical player never draws one, so difficulty is set without sets

import { digBlocked } from '../js/treasure.js';
import { newSave } from '../js/save.js';
import { beginHero, startQuest, wear, salvage, enchant, evolve, hire, takeAlong, learn, tithe, lookInShop, buy, upgrade, reforge, drink, openFind, meet } from '../js/actions.js';
import { sendErrand, startDig, collect } from '../js/actions.js';
import { backNow, sendBlocked, collectBlocked, suits, OPEN_ERRANDS, errandShut } from '../js/errands.js';
import { encounterOf } from '../js/encounters.js';
import { sealedSlots } from '../js/looks.js';
import { shopPrice, upgradeBlocked, upgradePrice, upgradeGain, reforgeBlocked, reforgePrice, reforgeGain, drinkBlocked, drinkPrice } from '../js/town.js';
import { healPrice } from '../js/runs.js';
import { TREES } from '../data/skills.js';
import { treesOf, learnBlocked, pointsToSpend, rankOf, forkOf, FORK_AT } from '../js/skills.js';
import { suggestFor, guildOpen, isHired, hireFee } from '../js/guild.js';
import { catchUp, act } from '../js/game.js';
import { defaultLook } from '../js/hero.js';
import { enchantBlocked, MYTHIC } from '../js/loot.js';
import { build, raisePlinth, drawSigil, carrySigil, craft } from '../js/actions.js';
import { craftBlocked, craftGold, craftMean, craftChance, craftWaits, toPass } from '../js/craft.js';
import { waitsInBag } from '../js/loot.js';
import { piecesToDraw, setsDrawn } from '../js/sets.js';
import { clearChance } from '../js/runs.js';
import { nextPlinth } from '../js/legacy.js';
import { BUILDING_IDS, nextCost } from '../js/stronghold.js';
import { SMITH } from '../data/town.js';
import { SESSION, evolveOptions } from '../js/rules.js';

export const HOUR = 3600e3;
export const DAY = 24 * HOUR;
export const NIGHT = Date.UTC(2026, 0, 5, 22, 0); // a Monday, 10 pm (the simulation does not use the time of day)

export function fresh(race, cls, seed = 7, at = NIGHT) {
  const save = newSave(at, seed);
  act(save, beginHero(save, { name: 'Check Hero', cls, look: defaultLook(race) }));
  return save;
}

// One visit: run the game up to `at`, then do what a player does on opening. They send the hero questing again if
// the hero is at camp, or (when `next` is given, the time they mean to look in again) if the session would end
// before then, as anyone does before bed. Once the hero reaches a fork (level 20, then 40) they choose at once (`choose`
// picks one of the two; the first by default), unless the hero is in a run. They salvage what they won't wear once the bag
// passes 20, put on any piece in the bag that is better than what is worn, and inscribe a weapon with no property once the
// dust is there (Phase 5, step 2). Returns catchUp's result.
export const FIRST = (options) => options[0];
export function visit(save, at, next = null, step = (s, t) => catchUp(s, t), choose = FIRST) {
  const out = step(save, at);
  meetAll(save);
  bringHome(save);
  openAll(save);
  drawAll(save);
  const options = evolveOptions(save.hero);
  if (options.length) act(save, evolve(save, choose(options, save)));
  spend(save);
  shopping(save);
  const a = save.activity;
  const ending = a.kind === 'quest' && next != null && (SESSION - a.secs) * 1000 < next - at;
  if (a.kind === 'camp' || ending) act(save, startQuest(save, a.zone));
  const h = save.hero;
  // set pieces (Phase 5, step 5) are judged by power alone, as any piece: the typical hero sets difficulty without sets
  if (h.bag.length > 20) act(save, salvage(save, h.bag.filter((i) => h.gear[i.slot] && !waitsInBag(h, i) && i.power <= h.gear[i.slot].power).map((i) => i.id)));
  const better = h.bag.find((i) => (h.gear[i.slot]?.power ?? 0) < i.power);
  if (better) act(save, wear(save, better.id));
  // dust (Phase 5, step 2): a weapon with no property is inscribed as soon as the dust is there
  if (!enchantBlocked(h, 'weapon', 'inscribe')) act(save, enchant(save, 'weapon', 'inscribe'));
  return out;
}

// The Sigils (tools/sigils-plan.md): a collector draws every sigil it can on each visit, before the enchanter's other work, and
// before a run carries the sets that give it the best chance there (each set's sigils tried on top of the best so far, twice
// over, so two sets of two can come together). The typical player never draws a sigil.
const COLLECT = new WeakSet();
export const collector = (save) => { COLLECT.add(save); return save; };
export function drawAll(save) {
  if (!COLLECT.has(save) || save.activity.kind === 'run') return;
  for (const i of piecesToDraw(save.hero)) act(save, drawSigil(save, i.id));
}
export function carryBest(save, d) {
  const h = save.hero;
  if (!COLLECT.has(save) || save.activity.kind === 'run') return;
  let best = { ...h.carry }, top = clearChance(h, d);
  for (let pass = 0; pass < 2; pass++) {
    for (const s of setsDrawn(h)) {
      h.carry = { ...best };
      for (const slot of h.sigils[s.id]) h.carry[slot] = s.id;
      const c = clearChance(h, d);
      if (c > top + 1e-9) { top = c; best = { ...h.carry }; }
    }
  }
  h.carry = Object.fromEntries(Object.keys(best).map((slot) => [slot, '']));
  for (const [slot, set] of Object.entries(best)) act(save, carrySigil(save, slot, set));
}

// Crafting (js/craft.js): a player who crafts on the first visit of each day, before the smith's other work: whatever is likeliest to
// add the most base power, the chance of it counted, among all they can pay for ('best'), or one level of work only ('plain', 'fine', 'master'). A piece with less power than the one worn
// waits in the bag until the gold is there for the upgrades that pass it. The typical player never crafts, so difficulty is set without it.
const CRAFTS = new WeakMap();
export const crafter = (save, way = 'best') => { CRAFTS.set(save, { way, made: [] }); return save; };
export const craftsOf = (save) => CRAFTS.get(save)?.made ?? []; // each craft so far: its level of work, the chance shown and whether it beat the best found
export function craftNow(save) {
  const plan = CRAFTS.get(save), h = save.hero;
  if (!plan) return;
  const { way, made } = plan;
  putOn(save);
  if (craftWaits(save)) return;
  let best = null, most = 0;
  for (const slot of Object.keys(h.gear)) for (const work of way === 'plain' ? [0] : way === 'fine' ? [1] : way === 'master' ? [2] : [0, 1, 2]) {
    if (craftBlocked(save, slot, work) || h.gold - craftGold(h, slot, work) < reserveOf(h)) continue;
    const chance = craftChance(h, slot, work), gain = chance * (craftMean(h, slot, work) - (h.gear[slot]?.base ?? 0));
    if (gain > most) { most = gain; best = [slot, work, chance]; }
  }
  if (best) { const ev = craft(save, best[0], best[1]); act(save, ev); made.push({ work: best[1], chance: best[2], beat: ev[0].beat }); }
  putOn(save);
}
function putOn(save) {
  const h = save.hero;
  for (const item of h.bag.filter((i) => waitsInBag(h, i)).sort((a, b) => b.base - a.base)) {
    if (!waitsInBag(h, item)) continue; // (a better one went on first)
    const need = h.gear[item.slot] ? toPass(h, item, h.gear[item.slot]) : { ups: 0, gold: 0 };
    if (!need || h.gold - need.gold < reserveOf(h)) continue;
    act(save, wear(save, item.id));
    for (let i = 0; i < need.ups; i++) act(save, upgrade(save, item.slot));
  }
}

// Errands (js/errands.js): a player who meets everybody back on each visit and, once the run is under way, sends out whoever is free
// (`sendOut`), those whose role suits an errand first. `way`: 'mixed' (each errand in turn), or one errand always. The typical player
// sends nobody, so difficulty and the gold rule are set without errands.
const ERRANDS_BY = new WeakMap();
export const errander = (save, way = 'mixed') => { ERRANDS_BY.set(save, way); return save; };
export function bringHome(save) {
  if (!ERRANDS_BY.has(save)) return;
  for (const x of backNow(save)) if (!collectBlocked(save, x)) act(save, collect(save, x.who, x.drink ?? (save.hero.injuries ? 'posset' : 'brew')));
}
// A dig once the map leaves two places or fewer (the first of them): for 'mixed' and 'maps', on a visit, which then has no run.
export function digNow(save) {
  const way = ERRANDS_BY.get(save), m = save.map;
  if ((way !== 'mixed' && way !== 'maps') || !m || m.zones.length > 2) return false;
  const zone = m.zones.find((id) => !digBlocked(save, id));
  if (!zone) return false;
  act(save, startDig(save, zone));
  return true;
}
export function sendOut(save) {
  const way = ERRANDS_BY.get(save), h = save.hero;
  if (!way) return;
  for (;;) {
    const free = h.hired.filter((who) => !sendBlocked(save, who));
    if (!free.length) return;
    const sent = Object.values(h.sent).reduce((a, b) => a + b, 0), open = OPEN_ERRANDS.filter((e) => !errandShut(save, e.id)).map((e) => e.id);
    const id = way === 'maps' ? (open.includes('rumour') ? 'rumour' : 'nest') : way === 'mixed' ? open[sent % open.length] : way;
    act(save, sendErrand(save, free.find((who) => suits(who, id)) ?? free[0], id));
  }
}

// Every sealed find opened (Phase 5, step 4): the player opens them on each visit, so the smith and enchanter can work.
export function openAll(save) {
  for (const slot of sealedSlots(save.hero)) act(save, openFind(save, slot));
}

// Every encounter waiting on the road (Phase 6, step 3), dealt with on each visit before anything else: lore read, a boon
// taken, a dilemma's safe door (its toll is never more than the gold held). The safe door keeps the typical hero unhurt, so
// difficulty and the gold rule are set against a player who never gambles; the risky door's worth is reported. Never in a run
// or on the sand (the encounters wait).
export function meetAll(save) {
  for (const met of [...save.hero.road]) {
    const kind = encounterOf(met.id).kind, dare = DARES.get(save);
    const risky = kind === 'dilemma' && dare && (dare === 'always' || !save.hero.injuries);
    act(save, meet(save, met.id, kind === 'lore' ? 'on' : kind === 'boon' ? 'take' : risky ? 'risky' : 'safe'));
  }
}
// A player who takes the risky door instead: whenever the hero is unhurt ('unhurt'), or every time ('always').
const DARES = new WeakMap();
export const darer = (save, when = 'unhurt') => { DARES.set(save, when); return save; };

// A visit at each time in `visits`. `step` runs each gap: one call (as on opening) or many (as while open).
// `planned` tells the player when they mean to come back (off: they only restart a session at camp).
export function play(save, visits, { step, planned = false, onVisit, choose } = {}) {
  visits.forEach((t, i) => {
    const before = { clock: save.clock, quest: save.hero.stats.questSeconds };
    const out = visit(save, t, planned ? visits[i + 1] ?? null : null, step, choose);
    onVisit?.(out, before, save);
  });
}

// Gold (Phase 5, step 3, Rob's choice 10), on each visit outside a run: heal if hurt; keep the next Guild hire's fee (saving for
// it counts as having something to buy); then the smith or the shop, whatever gives the most power a coin, again and again
// while the gold lasts; then a drink each of the Emberroot Ale and the Foxglove Tonic, the Widow's Brew once the hero runs, and
// the Hearthmoss Posset when hurt.
export const reserveOf = (hero) => (guildOpen(hero) ? hireFee(hero) ?? 0 : 0);
export function shopping(save) {
  const h = save.hero;
  if (!h || save.activity.kind === 'run') return;
  openAll(save);
  if (h.injuries && h.gold >= healPrice(h, save.activity)) act(save, tithe(save));
  act(save, lookInShop(save));
  craftNow(save);
  for (let deal = bestDeal(save); deal; deal = bestDeal(save)) act(save, deal());
  const want = ['ale', 'tonic', ...(h.stats.runs ? ['brew'] : []), ...(h.injuries ? ['posset'] : [])];
  for (const id of want) if (!drinkBlocked(save, id) && h.gold - drinkPrice(h, id) >= reserveOf(h)) act(save, drink(save, id));
  building(save);
}
// The Stronghold (Phase 7, step 3, choice 15): power first, then drinks, then the keep. The player builds only when nothing is
// left to buy for power at any price (every piece worn at +5 and reforged as far as it goes, and nothing better in the shop),
// so the gold saved for the next upgrade is never spent on the keep: the cheapest next level of the seven (the first in the
// list on a tie), again and again, with the gold over the reserve.
export function powerLeft(save) {
  const h = save.hero;
  for (const item of Object.values(h.gear)) {
    if (!item || item.sealed) continue;
    if (item.up < SMITH.max) return true;
    if (!item.reforged && item.rarity < MYTHIC - 1) return true; // reforging goes as high as Legendary
  }
  return (save.shop?.items ?? []).some((item) => item.power > (h.gear[item.slot]?.power ?? 0));
}
// `noKeep(save)` marks a save whose player never builds (the check that a month reaches about level 100 measures the curve).
const NO_KEEP = new WeakSet();
export const noKeep = (save) => { NO_KEEP.add(save); return save; };
export function building(save) {
  const h = save.hero;
  if (NO_KEEP.has(save) || powerLeft(save)) return;
  for (;;) {
    const id = BUILDING_IDS.filter((b) => nextCost(h, b) != null).sort((a, b) => nextCost(h, a) - nextCost(h, b))[0];
    if (!id) break;
    if (h.gold - nextCost(h, id) < reserveOf(h)) return;
    act(save, build(save, id));
  }
  // the keep built to the top (Phase 8, step 6): the Hall's plinths, the cheapest next step first (the oldest legend on a tie)
  for (;;) {
    const l = save.hall.filter((x) => nextPlinth(x)).sort((a, b) => nextPlinth(a).price - nextPlinth(b).price)[0];
    if (!l || h.gold - nextPlinth(l).price < reserveOf(h)) return;
    act(save, raisePlinth(save, l.id));
  }
}
// The most power a coin among the smith's upgrades and reforging of what is worn and the shop's pieces better than what is
// worn, within the gold over the reserve: the action, or null.
function bestDeal(save) {
  const h = save.hero, purse = h.gold - reserveOf(h);
  let best = null, worth = 0;
  const consider = (gain, price, go) => {
    if (gain > 0 && price <= purse && gain / price > worth) { worth = gain / price; best = go; }
  };
  for (const [slot, item] of Object.entries(h.gear)) {
    if (!item) continue;
    if (!upgradeBlocked(h, item)) consider(upgradeGain(item), upgradePrice(h, item), () => upgrade(save, slot));
    if (!reforgeBlocked(h, item)) consider(reforgeGain(item), reforgePrice(h, item), () => reforge(save, slot));
  }
  for (const item of save.shop?.items ?? []) consider(item.power - (h.gear[item.slot]?.power ?? 0), shopPrice(h, item), () => buy(save, item.id));
  return best;
}

// Before a run, the player takes the companion the run card suggests (the one who answers the first trait the class does
// not), hiring them at the Guild when they can pay the fee; otherwise whoever went last goes again. Returns the events.
export function readyFor(save, d) {
  const h = save.hero, id = guildOpen(h) ? suggestFor(h, d) : null;
  if (!id) return [];
  if (isHired(h, id)) return takeAlong(save, id);
  return h.gold >= (hireFee(h) ?? Infinity) ? hire(save, id) : [];
}

// Skill points (Phase 4, step 4; there is no suggested build, so the player picks): a tree's move or capstone as soon as it
// opens, else a rank in one of the branches of the tree, each as likely, and at a fork either way. `rand` is the tools'
// own dice (never the game's), seeded from the hero, so a career spends the same way every time it is played.
export function nextSkill(hero, rand) {
  for (const tree of treesOf(hero)) {
    const t = TREES[tree];
    const special = [t.move, t.capstone].find((s) => s && !learnBlocked(hero, s.id));
    if (special) return [special.id, ''];
  }
  const open = treesOf(hero).flatMap((tree) => TREES[tree].branches.map((b) => b.id)).filter((id) => !learnBlocked(hero, id, 'a'));
  if (!open.length) return null;
  const id = open[Math.floor(rand() * open.length)];
  const pick = rankOf(hero, id) + 1 === FORK_AT && !forkOf(hero, id) ? (rand() < 0.5 ? 'a' : 'b') : '';
  return [id, pick];
}
const skillSeed = (hero) => [...hero.id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, hero.level);
export function spend(save) {
  const hero = save.hero;
  if (save.activity.kind === 'run' || !pointsToSpend(hero)) return;
  const rand = dice(skillSeed(hero));
  for (let next = nextSkill(hero, rand); next; next = nextSkill(hero, rand)) act(save, learn(save, ...next));
}

export const visitsEvery = (from, hours, count) => Array.from({ length: count }, (_, i) => from + (i + 1) * hours * HOUR);

// The tools' own dice (never the game's): mulberry32 from a seed, so a schedule is the same every run.
export function dice(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Play patterns. `hours` are the times of day a player means to look in (24-hour clock), `days` which days of the
// week (0 is Monday). A person is uneven: each look comes up to `drift` hours early or late, and one in ten is
// missed. A career starts at the pattern's first look.
export const PATTERNS = {
  twice: { name: 'Morning and evening', hours: [7.5, 22], days: [0, 1, 2, 3, 4, 5, 6], drift: 1 },
  daily: { name: 'Once a day', hours: [20], days: [0, 1, 2, 3, 4, 5, 6], drift: 1 },
  weekends: { name: 'Weekends only', hours: [9, 21], days: [5, 6], drift: 1 },
  keen: { name: 'Keen (every 3 hours, 7 am to 10 pm)', hours: [7, 10, 13, 16, 19, 22], days: [0, 1, 2, 3, 4, 5, 6], drift: 0.5 },
};
export const MISSED = 0.1;

// Planned look-ins for `days` days from the Monday `from`, each moved by the player's drift and some missed, in
// order. The first look is never missed (that is when the hero is made).
export function schedule(pattern, from, days, seed) {
  const p = PATTERNS[pattern], r = dice(seed);
  const out = [];
  for (let d = 0; d < days; d++) {
    if (!p.days.includes(d % 7)) continue;
    for (const h of p.hours) {
      const at = from + d * DAY + (h + (r() * 2 - 1) * p.drift) * HOUR;
      if (out.length && r() < MISSED) continue;
      out.push(Math.round(at / 1000) * 1000);
    }
  }
  return out.sort((a, b) => a - b);
}
