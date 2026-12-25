// What the player does: start a hero, choose the class they evolve into, hire a companion at the Guild and choose who goes
// along, send them questing, into a run (a dungeon or a raid, at an Ascended tier once
// cleared, the next campaign chapter, with an approach, or out into the Forgotten Beyond) or to rest, pay the temple to heal or to halve a rest, wear or sell a piece from the bag, and mark a
// chapter's ending as seen. Each action changes
// the save and returns events, as `advance` does, so the Chronicle tells them the same way. Nothing here touches
// the page. The game runs the simulation up to the present before any action.

import { buildBlocked, nextCost } from './stronghold.js';
import { hasSigil, sigilsDrawn, drawBlocked, sigilPrice } from './sets.js';
import { SET_BY_ID, SET_SLOTS } from '../data/sets.js';
import { ZONE_BY_ID, START_ZONE } from '../data/zones.js';
import { RUN_BY_ID } from '../data/dungeons.js';
import { COMPANIONS } from '../data/companions.js';
import { guildOpen, isHired, hireFee } from './guild.js';
import { createHero, cleanName } from './hero.js';
import { fxOf, learnBlocked, SKILLS, SKILL_IDS, FORK_AT, rankOf, forkOf } from './skills.js';
import { wearFromBag, sellFromBag, salvageFromBag, refitGear, enchantBlocked, enchantPiece, takeDrop, rollDrop, noteBest } from './loot.js';
import { shopFresh, stockShop, shopPrice, upgradeBlocked, upgradePrice, upPower, reforgeBlocked, reforgePrice, reforgeBase, drinkBlocked, drinkPrice,
  DRINK_SECONDS } from './town.js';
import { craftBlocked, craftGold, craftDust, craftPiece, toBeat } from './craft.js';
import { dayOf } from './decree.js';
import { AUTO_SALVAGE } from '../data/loot.js';
import { keepLooks, tidyShow, showBlocked, showLook, sealedSlots, lookFrom, canShow } from './looks.js';
import { seePieces, isEarned } from './honours.js';
import { retireBlocked, offerBoons, drawStory, legendOf, inheritance, legendById, nextPlinth, plinthBlocked } from './legacy.js';
import { HALL_MAX } from '../data/legacy.js';
import { START_CLASSES } from '../data/heroes.js';
import { newTask, arrive, beginRest, carryOn, rollFighter, earn } from './sim.js';
import { encounterOf, tollNow, riskOf, roadBlocked, zoneOfMet } from './encounters.js';
import { arenaBlocked, arenaPower, winChance } from './arena.js';
import { duelBlocked, duelTerms } from './duel.js';
import { isSpared, rivalFirst } from './nemesis.js';
import { addPiece, digBlocked, giveLooks } from './treasure.js';
import { errandShut, sendBlocked, collectBlocked, newErrand, errandOf, isAway, OPEN_ERRANDS } from './errands.js';
import { ERRAND_PAY } from '../data/errands.js';
import { holds, canSwear, sworn } from './vows.js';
import { NEMESIS, TROPHY } from '../data/nemesis.js';
import { trophyWeapon, kindFor } from './loot.js';
import { pick, randInt, chance } from './rng.js';
import { bonuses, evolveOptions } from './rules.js';
import { roomsOf, isRolled, traitsFor, runPower, shareSeconds, canRun, clearChance, healPrice, halving, chapterState, ascend, canAscend, tierOpen, isEndless, bestZone,
  respecPrice, MAX_INJURIES, APPROACHES, ASCENDED, isWorldBoss, campaignDone, stirring, ladderOf } from './runs.js';

export const zoneOpen = (hero, zone) => hero.level >= zone.level;

// A new hero, who sets out at once in Millbrook Fields: close the game straight after creating them and they will
// have levelled by morning.
export function beginHero(save, { name, cls, look }) {
  const hero = createHero({ name, cls, look, now: save.clock });
  save.hero = hero;
  save.activity = { ...idle(), zone: START_ZONE };
  return [{ type: 'begin', at: save.clock }, ...startQuest(save, START_ZONE)];
}

// An activity with nothing under way (the parts of a run and a rest cleared).
const idle = () => ({
  kind: 'camp', zone: START_ZONE, secs: 0, beat: 0, task: 0, xpAcc: 0, goldAcc: 0, opened: null,
  run: null, tier: 0, until: 0, room: 0, elapsed: 0, share: 0, power: 0, traits: [], lucky: false, blessing: null, approach: 'steady', moved: false, cast: 0, bank: { xp: 0, gold: 0, finds: 0 }, restFor: 0,
  fight: 0, foe: 0, word: 0, rival: 0, duelFor: 0, home: null,
});
// In a run, on the Arena's sand (Phase 6, step 2) or in a duel (step 4): none is broken off, so questing, resting and the temple wait.
const away = (a) => a.kind === 'run' || a.kind === 'arena' || a.kind === 'duel' || a.kind === 'dig'; // (or digging: js/treasure.js)
// A new outing keeps where the hero quests, the part-XP and part-gold, and a zone they are about to walk to.
const outing = (was, more) => ({ ...idle(), zone: was.zone, task: was.task, xpAcc: was.xpAcc, goldAcc: was.goldAcc, opened: was.opened, ...more });

// A questing session in an open zone: eight hours from now. Starting again (here or elsewhere) starts the eight
// hours afresh, as in Realmwalker. The part-XP already earned is kept. A run under way is not broken off; a rest is
// (its injuries stay).
export function startQuest(save, zoneId) {
  const hero = save.hero, zone = ZONE_BY_ID[zoneId];
  if (!hero || !zone || !zoneOpen(hero, zone) || away(save.activity)) return [];
  const was = save.activity;
  const again = hero.stats.sessions > 0 && was.zone === zoneId;
  save.activity = outing(was, { kind: 'quest', zone: zoneId, task: newTask(save, zone), opened: null });
  hero.stats.sessions += 1;
  const events = [{ type: 'questStart', zone: zoneId, again, at: save.clock }];
  arrive(save, events, save.clock);
  return events;
}

// Why the hero cannot go into a run now (at Ascended tier `t`), or null if they can.
export function runBlocked(save, d, t = 0) {
  const hero = save.hero;
  if (!hero || !d) return 'No such run.';
  if (d.type === 'chapter' && chapterState(hero, d) === 'other') return 'Another hero\'s story.';
  if (d.type === 'chapter' && chapterState(hero, d) === 'done') return 'This chapter is told.';
  if (d.type === 'chapter' && chapterState(hero, d) === 'later') return `Chapter ${d.chapter - 1} comes first.`;
  if (isWorldBoss(d)) {
    if (!campaignDone(hero)) return 'Tell the campaign first.';
    if (stirring(hero)?.id !== d.id) return ladderOf(hero) >= d.rung ? 'Felled.' : 'Nothing stirs here yet.';
  } else if (t && !canAscend(d)) return 'No Ascended tiers here.';
  if (hero.level < d.level) return `Opens at level ${d.level}.`;
  if (!tierOpen(hero, d, t)) return t === 1 ? 'Clear it first.' : `Clear ${ASCENDED[t - 1].name} first.`;
  if (!canRun(hero, d, t)) return `Opens at level ${d.level}.`;
  if (save.activity.kind === 'run') return 'Already in a run.';
  if (save.activity.kind === 'duel') return 'In a duel.';
  if (save.activity.kind === 'dig') return 'Digging.';
  if (save.activity.kind === 'arena') return 'On the Arena\'s sand.';
  if (hero.injuries >= MAX_INJURIES) return 'Badly hurt: the hero must rest first.';
  return null;
}

// Into a run: a new outing, the run first and then questing for the rest of the eight hours, played with the approach
// chosen (remembered for the next run card) at the Ascended tier chosen. Each room's trait is rolled now, and the
// hero's power is taken as they go in. The Forgotten Beyond has no approach, and its length (its places) is rolled now
// and never shown.
export function startRun(save, runId, approach = save.approach, t = 0) {
  const hero = save.hero, base = RUN_BY_ID[runId];
  if (isWorldBoss(base)) t = base.endless ? hero.endless : 0; // the endless rung as grown by the times it has been felled
  if (runBlocked(save, base, t) || !APPROACHES[approach]) return [];
  const d = ascend(base, t), endless = isEndless(d);
  const way = endless ? 'steady' : approach;
  const power = runPower(hero, d);
  const chance = clearChance(hero, d, power);
  const until = endless ? randInt(save, d.shortest, d.longest) : 0;
  const rooms = endless ? roomsOf(d).slice(0, until) : roomsOf(d);
  const traits = rooms.map((room) => (isRolled(room) ? pick(save, traitsFor(d, room)) : ''));
  if (!endless) save.approach = approach;
  save.activity = outing(save.activity, { kind: 'run', run: d.id, tier: t, until, power, share: shareSeconds(d, power, way, bonuses(hero).speed, fxOf(hero).surplus), traits, approach: way });
  hero.stats.runs += 1;
  if (isWorldBoss(d)) hero.stats.bossFights += 1;
  return [{ type: 'runStart', run: d.id, ...(t ? { tier: t } : {}), chance, approach: way, at: save.clock }];
}

// Onto the Arena's sand (Phase 6, step 2): a new outing, the Arena first and then questing for the rest of the eight hours,
// as a run is. The hero's Arena power is taken now (level, gear and race), and the first fighter is rolled.
export function enterArena(save) {
  const hero = save.hero;
  if (arenaBlocked(save)) return [];
  const power = arenaPower(hero);
  save.activity = outing(save.activity, { kind: 'arena', fight: 1, power, bank: { xp: 0, gold: 0, finds: 0 } });
  rollFighter(save);
  hero.stats.arenaRuns += 1;
  return [{ type: 'arenaStart', power, chance: winChance(hero.level, power, 1), at: save.clock }];
}

// The hero becomes one of the two classes of the fork ahead, once they have reached its level (20, then 40). The class
// changes at once: the look (its emblem at 20; its signature pieces and glow at 40), the traits it answers, its bonuses,
// what the hero wears, refitted to the class's weapon family and armour style (Rob, after step 2; pieces in the bag keep
// theirs), and what is found from now on. Not in a run: the run plays to its end as it began, with the odds its card
// showed. The event lists the slots refitted.
export function evolve(save, cls) {
  const hero = save.hero;
  if (!hero || save.activity.kind === 'run' || !evolveOptions(hero).includes(cls)) return [];
  const from = hero.cls, worn = hero.gear;
  hero.cls = cls;
  hero.gear = refitGear(worn, cls);
  const refit = Object.keys(worn).filter((slot) => hero.gear[slot]?.kind !== worn[slot]?.kind);
  // the wardrobe (Phase 5, step 4): a weapon shown of another family goes, and so does any look over a slot the new class's
  // signature pieces cover (they are the evolution's look); what is now shown is kept
  tidyShow(hero, true);
  keepLooks(hero);
  // a weapon look left by a hero before (Phase 7, step 2), waiting for a class that carries its family, shows once it does
  if (hero.kept && lookFrom(hero.kept).slot === 'weapon' && !hero.show.weapon && canShow(hero, hero.kept)) hero.show.weapon = hero.kept;
  return [{ type: 'evolve', from, to: cls, refit, at: save.clock }];
}

// Spend a skill point (Phase 4, step 4): the next rank of a branch (at its fork, `pick` 'a' or 'b' chooses the version
// for ranks 3 to 5), or a tree's move or capstone. Not in a run: it plays out with the odds its card showed.
export function learn(save, id, pick = '') {
  const hero = save.hero;
  if (!hero || save.activity.kind === 'run' || learnBlocked(hero, id, pick)) return [];
  const s = SKILLS[id], rank = rankOf(hero, id) + 1;
  hero.skills = { ...hero.skills, [id]: rank };
  if (s.kind === 'branch' && rank === FORK_AT && !forkOf(hero, id)) hero.forks = { ...hero.forks, [id]: pick };
  return [{ type: 'learn', skill: id, rank, pick: s.kind === 'branch' && rank >= FORK_AT ? forkOf(hero, id) : '', at: save.clock }];
}

// The temple unbinds every skill the hero has learned, in all their trees, for two hours of their best zone's gold; the
// points wait to be spent again. Not in a run.
export function respec(save) {
  const hero = save.hero;
  if (!hero || save.activity.kind === 'run') return [];
  const points = SKILL_IDS.reduce((n, id) => n + rankOf(hero, id), 0);
  const price = respecPrice(hero);
  if (!points || hero.gold < price) return [];
  pay(hero, price);
  hero.stats.respec += price;
  hero.skills = {};
  hero.forks = {};
  // the field kinds fill every skill back in at 0 on the next load; here they are set now
  for (const id of SKILL_IDS) { hero.skills[id] = 0; if (SKILLS[id].kind === 'branch') hero.forks[id] = ''; }
  return [{ type: 'respec', gold: price, points, at: save.clock }];
}

// The Adventurers' Guild in the keep, from level 5: hire a companion for the fee the next hire costs (the first is free).
// Outside a run the new hire goes along at once; in a run the one already along stays until it is over.
export function hire(save, id) {
  const hero = save.hero;
  if (!hero || !COMPANIONS[id] || !guildOpen(hero) || isHired(hero, id)) return [];
  const fee = hireFee(hero);
  if (fee == null || hero.gold < fee) return [];
  hero.gold -= fee;
  hero.stats.guild += fee;
  hero.hired = [...hero.hired, id];
  const along = save.activity.kind !== 'run' && !holds(hero, 'solitude'); // sworn to go alone: hired, but not taken along
  if (along) hero.companion = id;
  return [{ type: 'hire', companion: id, gold: fee, along, at: save.clock }];
}

// Choose which hired companion goes with the hero: free, but not in a run (it plays out with the companion it began with).
export function takeAlong(save, id) {
  const hero = save.hero;
  if (!hero || !(id === 'rival' ? isSpared(hero) : isHired(hero, id)) || hero.companion === id || save.activity.kind === 'run' || isAway(save, id)) return [];
  hero.companion = id;
  return [{ type: 'along', companion: id, at: save.clock }];
}

// Errands (js/errands.js). Send a hired companion away for eight hours; the one who goes along leaves the slot empty. Setting out writes
// nothing in the Chronicle.
export function sendErrand(save, who, id) {
  const hero = save.hero;
  if (!hero || !OPEN_ERRANDS.some((e) => e.id === id) || sendBlocked(save, who) || errandShut(save, id)) return [];
  hero.errands = [...hero.errands, newErrand(save, who, id)];
  hero.sent[who] += 1;
  if (hero.companion === who) hero.companion = null;
  return [];
}
const comeHome = (hero, x, inRun) => {
  hero.errands = hero.errands.filter((y) => y !== x);
  if (x.along && !hero.companion && !inRun) hero.companion = x.who; // back in the slot, if nobody has taken it
};
// Called back early: home at once, with nothing.
export function recallErrand(save, who) {
  const x = save.hero && errandOf(save.hero, who);
  if (x && x.until > save.clock) comeHome(save.hero, x, save.activity.kind === 'run');
  return [];
}
// Somebody back is met: what they brought is the hero's. `drink`: the one a Mender is asked to brew.
export function collect(save, who, drink = null) {
  const hero = save.hero, x = hero && errandOf(hero, who);
  if (!x || x.until > save.clock || collectBlocked(save, x)) return [];
  const brew = x.id === 'herbs' ? x.drink ?? drink : null;
  if (x.id === 'herbs' && !ERRAND_PAY.drinks.includes(brew)) return [];
  if (x.id === 'nest') { hero.dust += x.n; hero.stats.dust += x.n; }
  if (x.id === 'cart') { hero.gold += x.n; hero.stats.gold += x.n; }
  if (brew) hero.drinks[brew] = DRINK_SECONDS; // topped up to its full eight hours
  if (x.id === 'rumour' && x.n) addPiece(save);
  comeHome(hero, x, false);
  return [{ type: 'errand', companion: who, errand: x.id, n: x.n, line: x.line, ...(brew ? { drink: brew } : {}), at: save.clock }];
}

// Digging where the map may mark (js/treasure.js): a new outing, half an hour with a spade there first, then back to
// questing where the hero was for the rest of it, as after a run.
export function startDig(save, zoneId) {
  if (digBlocked(save, zoneId)) return [];
  save.activity = outing(save.activity, { kind: 'dig', zone: zoneId, home: save.activity.zone });
  const events = [];
  arrive(save, events, save.clock);
  return events;
}
// The treasures dug up have been shown.
export function seenTreasures(save) {
  save.cabinet = save.cabinet.map((x) => (x.told ? x : { ...x, told: true }));
  return [];
}

// A rest the player chooses: four hours heal one injury, six heal both; then questing for the rest of the outing.
export function startRest(save) {
  const hero = save.hero;
  if (!hero || hero.injuries < 1 || away(save.activity) || save.activity.kind === 'rest') return [];
  save.activity = outing(save.activity, {});
  const events = [];
  beginRest(save, events, false);
  return events;
}

// The temple in Millbrook heals a hurt hero at once for a tithe (js/runs.js prices it on the rest it saves). A rest
// under way ends, and the hero quests for whatever is left of the outing.
export function tithe(save) {
  const hero = save.hero, a = save.activity;
  if (!hero || hero.injuries < 1 || away(a)) return [];
  const price = healPrice(hero, a);
  if (hero.gold < price) return [];
  pay(hero, price);
  const events = [{ type: 'tithe', gold: price, healed: hero.injuries, at: save.clock }];
  hero.injuries = 0;
  if (a.kind === 'rest') {
    a.elapsed = 0;
    a.restFor = 0;
    carryOn(save, events);
  }
  return events;
}

// Or the temple halves a rest: what is left of the one under way, or a new one begun now (a new outing, as resting
// is), never below half its base length. Priced on the time it saves.
export function halveRest(save) {
  const hero = save.hero, a = save.activity;
  if (!hero || hero.injuries < 1 || away(a)) return [];
  const plan = halving(hero, a);
  if (!plan || hero.gold < plan.price) return [];
  pay(hero, plan.price);
  const events = [{ type: 'halve', gold: plan.price, saved: plan.saved, at: save.clock }];
  if (a.kind === 'rest') a.restFor = plan.restFor;
  else {
    save.activity = outing(a, {});
    beginRest(save, events, false, plan.restFor);
  }
  return events;
}
const pay = (hero, gold) => {
  hero.gold -= gold;
  hero.stats.temple += gold;
};

// The player has seen a finished chapter's ending (shown when they next look after it ends).
export function seenEnding(save) {
  if (save.hero) save.hero.ending = 0;
  return [];
}

export function wear(save, id) {
  const done = wearFromBag(save.hero, id);
  if (done) keepLooks(save.hero);
  return done ? [{ type: 'wear', ...done, at: save.clock }] : [];
}

export function sell(save, ids) {
  const done = sellFromBag(save.hero, ids);
  return done ? [{ type: 'sell', ...done, at: save.clock }] : [];
}

// Salvage pieces from the bag for enchanter's dust (Phase 5, step 2).
export function salvage(save, ids) {
  const done = salvageFromBag(save.hero, ids);
  return done ? [{ type: 'salvage', ...done, at: save.clock }] : [];
}

// Auto-salvage: finds that do not beat what is worn, up to this rarity (-1: off), are salvaged as they are found.
export function setSalvage(save, upTo) {
  if (!AUTO_SALVAGE.some((o) => o.id === upTo)) return [];
  save.salvage = upTo;
  return [];
}

// The enchanter in the town: Inscribe, Reroll or Choose a property on the worn weapon or relic, for dust. Not in a run
// (the hero is away from town).
export function enchant(save, slot, way, key = null) {
  const hero = save.hero;
  if (!hero || save.activity.kind === 'run' || enchantBlocked(hero, slot, way, key)) return [];
  return [{ type: 'enchant', ...enchantPiece(save, slot, way, key), at: save.clock }];
}

// ----- the Sigils (tools/sigils-plan.md): set bonuses kept in the hero's Sigil Book, not in what is worn -----
// The enchanter draws the sigil of the set piece `id` (worn or in the bag) into the Sigil Book, for dust; the piece is left as it
// was. Not in a run (the hero is away from town). The new sigil is carried at once if nothing is carried in its slot.
export function drawSigil(save, id) {
  const hero = save.hero;
  if (!hero || save.activity.kind === 'run') return [];
  const item = [...Object.values(hero.gear), ...hero.bag].find((i) => i?.id === id);
  if (!item || drawBlocked(hero, item)) return [];
  const dust = sigilPrice(hero, item.set);
  hero.dust -= dust;
  hero.stats.sigils += dust;
  hero.sigils[item.set] = SET_SLOTS.filter((s) => s === item.slot || hero.sigils[item.set].includes(s));
  const carried = !hero.carry[item.slot];
  if (carried) hero.carry[item.slot] = item.set;
  return [{ type: 'sigil', item, set: item.set, slot: item.slot, count: sigilsDrawn(hero, item.set), carried, dust, at: save.clock }];
}
// Carry a drawn sigil in its slot (`set` '' carries none there). Free, but not in a run: it plays out with the sigils it began with.
export function carrySigil(save, slot, set) {
  const hero = save.hero;
  if (!hero || save.activity.kind === 'run' || !SET_SLOTS.includes(slot) || (set && !hasSigil(hero, set, slot)) || hero.carry[slot] === set) return [];
  hero.carry[slot] = set;
  return [];
}
// Carry every drawn sigil of a set at once.
export function carrySet(save, set) {
  const hero = save.hero;
  if (!hero || save.activity.kind === 'run' || !SET_BY_ID[set]) return [];
  for (const slot of hero.sigils[set]) hero.carry[slot] = set;
  return [];
}

// ----- the town (Phase 5, step 3): the shop, the blacksmith and the tavern; none while in a run -----
const spend = (hero, where, gold) => {
  hero.gold -= gold;
  hero.stats[where] += gold;
};
// Looking in the shop: its stock is rolled the first time anyone looks in a six-hour window.
export function lookInShop(save) {
  if (save.hero && shopFresh(save)) stockShop(save);
  return [];
}
// Buying a piece: it goes on if it is better than what is worn (as a find does), else in the bag.
export function buy(save, id) {
  const hero = save.hero;
  if (!hero || save.activity.kind === 'run' || shopFresh(save)) return [];
  const item = save.shop.items.find((i) => i.id === id);
  if (!item) return [];
  const price = shopPrice(hero, item);
  if (hero.gold < price) return [];
  spend(hero, 'shop', price);
  save.shop.items = save.shop.items.filter((i) => i !== item);
  const got = takeDrop(hero, { ...item, at: save.clock }, -1);
  keepLooks(hero);
  return [{ type: 'buy', ...got, gold: price, at: save.clock }];
}
// The smith: +1 on a worn piece, or reforging one at +5 a rarity up.
export function upgrade(save, slot) {
  const hero = save.hero, item = hero?.gear[slot];
  if (!hero || save.activity.kind === 'run' || upgradeBlocked(hero, item)) return [];
  const price = upgradePrice(hero, item);
  spend(hero, 'smith', price);
  const up = item.up + 1;
  hero.gear[slot] = { ...item, up, power: upPower(item.base, up) };
  return [{ type: 'upgrade', item: hero.gear[slot], gold: price, at: save.clock }];
}
export function reforge(save, slot) {
  const hero = save.hero, item = hero?.gear[slot];
  if (!hero || save.activity.kind === 'run' || reforgeBlocked(hero, item)) return [];
  const price = reforgePrice(hero, item);
  spend(hero, 'smith', price);
  const base = reforgeBase(item);
  hero.gear[slot] = { ...item, rarity: item.rarity + 1, base, power: upPower(base, item.up), reforged: true };
  noteBest(hero, hero.gear[slot]);
  keepLooks(hero);
  return [{ type: 'reforge', item: hero.gear[slot], gold: price, at: save.clock }];
}
// Crafting (js/craft.js), once a day; `beat`, whether it beat the best found for the slot. It goes on if it has more power than what is worn, as a piece bought does, else it waits in the bag for
// the player to put it on and have it upgraded. `paid` is the dust it cost (`dust` is what a piece salvaged from a full bag gave back).
export function craft(save, slot, work) {
  const hero = save.hero;
  if (!hero || craftBlocked(save, slot, work)) return [];
  const gold = craftGold(hero, slot, work), paid = craftDust(hero, slot, work), item = craftPiece(save, slot, work), beat = item.base > toBeat(hero, slot).base;
  spend(hero, 'craft', gold);
  hero.dust -= paid;
  hero.stats.craftDust += paid;
  hero.stats.crafts += 1;
  hero.craftDay = dayOf(save.clock, save.tz ?? 0);
  const got = takeDrop(hero, item, -1);
  keepLooks(hero);
  return [{ type: 'craft', ...got, beat, gold, paid, at: save.clock }];
}
// The tavern: a drink for this outing (eight hours of the hero's time), one of each at a time.
export function drink(save, id) {
  const hero = save.hero;
  if (!hero || drinkBlocked(save, id)) return [];
  const price = drinkPrice(hero, id);
  spend(hero, 'tavern', price);
  hero.drinks[id] = DRINK_SECONDS;
  return [{ type: 'drink', drink: id, gold: price, at: save.clock }];
}

// ----- the Stronghold (Phase 7, step 3): a building raised a level, paid in gold, at any time (it changes no chance) -----
export function build(save, id) {
  const hero = save.hero;
  if (!hero || buildBlocked(hero, id)) return [];
  const gold = nextCost(hero, id);
  spend(hero, 'keep', gold);
  hero.keep[id] += 1;
  return [{ type: 'build', building: id, level: hero.keep[id], gold, at: save.clock }];
}

// Raise a legend's plinth in the Hall one step (Phase 8, step 6), with the living hero's gold.
export function raisePlinth(save, id) {
  if (plinthBlocked(save, id)) return [];
  const l = legendById(save, id), next = nextPlinth(l);
  spend(save.hero, 'plinths', next.price);
  l.plinth += 1;
  return [{ type: 'plinth', legend: l.name, plinth: l.plinth, gold: next.price, at: save.clock }];
}

// ----- sealed finds and the wardrobe (Phase 5, step 4), allowed in a run: they change nothing but the look -----
// Open the sealed find worn in `slot`: the sprite takes its look, and the wardrobe keeps it.
export function openFind(save, slot) {
  const hero = save.hero, item = hero?.gear[slot];
  if (!item?.sealed) return [];
  const wrap = item.sealed;
  hero.gear[slot] = { ...item, sealed: null, veil: null };
  keepLooks(hero);
  return [{ type: 'open', item: hero.gear[slot], wrap, ...(item.set ? { drawn: hasSigil(hero, item.set, slot) } : {}), at: save.clock }];
}
// Show a look from the wardrobe over `slot` (or what is worn: null), for its dust.
export function show(save, slot, id) {
  const hero = save.hero;
  if (!hero || showBlocked(hero, slot, id)) return [];
  const dust = showLook(hero, slot, id);
  return [{ type: 'show', slot, look: hero.show[slot], dust, at: save.clock }];
}

// ----- encounters on the road (Phase 6, step 3; js/encounters.js), not in a run or on the Arena's sand -----
// Deal with the waiting encounter `id`: 'on' after lore, 'take' a boon, or a dilemma's 'safe' door (its toll, never more than
// the gold held) or 'risky' one (half an hour of the zone's XP and gold either way, and perhaps a wound: two injuries, and the
// hero rests).
export function meet(save, id, door) {
  const hero = save.hero;
  const at = hero?.road.findIndex((m) => m.id === id) ?? -1;
  if (at < 0 || roadBlocked(save)) return [];
  const met = hero.road[at], e = encounterOf(id);
  const ok = e.kind === 'lore' ? door === 'on' : e.kind === 'boon' ? door === 'take' : door === 'safe' || door === 'risky';
  if (!ok) return [];
  hero.road = hero.road.filter((_, i) => i !== at);
  hero.stats.road += 1;
  const events = [], when = save.clock, base = { id, zone: met.zone, at: when };
  if (e.kind === 'lore') return [{ type: 'lore', ...base }];
  if (e.kind === 'boon') {
    events.push({ type: 'boon', ...base, gift: e.gift, xp: met.xp, gold: met.gold, dust: met.dust });
    if (e.gift === 'dust') { hero.dust += met.dust; hero.stats.dust += met.dust; }
    else if (e.gift === 'find') {
      const found = takeDrop(hero, rollDrop(save, zoneOfMet(met)), save.salvage, 'quest');
      hero.stats.found += 1;
      events.push({ type: 'drop', ...found, zone: met.zone, at: when });
    } else earn(save, met.xp, met.gold, events, { road: true });
    return events;
  }
  if (door === 'safe') {
    const gold = tollNow(hero, met);
    hero.gold -= gold;
    hero.stats.tolls += gold;
    return [{ type: 'toll', ...base, gold }];
  }
  const hurt = chance(save, riskOf(hero));
  hero.stats.dares += 1;
  events.push({ type: 'dare', ...base, xp: met.xp, gold: met.gold, hurt }); // told before the levels it brings
  earn(save, met.xp, met.gold, events, { road: true });
  if (hurt) {
    if (hero.injuries < MAX_INJURIES) { hero.injuries += 1; hero.stats.hurt += 1; }
    if (hero.injuries >= MAX_INJURIES && save.activity.kind !== 'rest') beginRest(save, events, true);
  }
  return events;
}

// ----- the Nemesis (Phase 6, step 4; js/nemesis.js, js/duel.js) -----
// A duel: a new outing, the duel first and then questing for the rest of the eight hours, as the Arena is. Its terms are fixed
// now: the hero's power and the rival's, its length, and what a win pays (kept in `bank` until its end).
export function duel(save) {
  const hero = save.hero;
  if (duelBlocked(save)) return [];
  const t = duelTerms(hero);
  save.activity = outing(save.activity, { kind: 'duel', power: t.power, rival: t.foe, duelFor: t.secs, bank: { xp: t.xp, gold: t.gold, finds: t.finds } });
  hero.stats.duels += 1;
  return [{ type: 'duelStart', zone: hero.rival.zone, chance: t.chance, secs: t.secs, reckoning: t.reckoning, at: save.clock }];
}

// The meeting has been shown.
export function seenRival(save) {
  if (save.hero?.rival.given >= 0) save.hero.rival.told = true;
  return [];
}

// After the Reckoning is won: finish it (three times the Reckoning's XP and gold, three finds, and their weapon, a Legendary of
// the hero's own family named for them, all at the best open zone's tier), or spare them (they go along at once, a companion
// for the rest of the hero's life). Not in a run.
export function finishRival(save) {
  const hero = save.hero;
  if (!hero || hero.rival.fate !== 'choose' || save.activity.kind === 'run') return [];
  const at = save.clock, zone = bestZone(hero), haul = hero.rival.haul, events = [];
  hero.rival.fate = 'finished';
  const weapon = trophyWeapon(hero, zone, TROPHY[kindFor(hero.cls, 'weapon')].replace('{F}', rivalFirst(hero.rival)), at);
  events.push({ type: 'rivalFate', fate: 'finished', xp: haul.xp, gold: haul.gold, weapon: weapon.name, at }); // told before the levels it brings
  earn(save, haul.xp, haul.gold, events, { duel: true });
  for (let i = 0; i < NEMESIS.finishFinds; i++) {
    const found = takeDrop(hero, rollDrop(save, zone), save.salvage, 'boss');
    hero.stats.found += 1;
    events.push({ type: 'drop', ...found, zone: zone.id, duel: true, at });
  }
  const found = takeDrop(hero, weapon, -1, 'boss');
  hero.stats.found += 1;
  events.push({ type: 'drop', ...found, zone: zone.id, duel: true, trophy: true, at });
  return events;
}
export function spareRival(save) {
  const hero = save.hero;
  if (!hero || hero.rival.fate !== 'choose' || save.activity.kind === 'run') return [];
  hero.rival.fate = 'spared';
  if (!holds(hero, 'solitude')) hero.companion = 'rival';
  return [{ type: 'rivalFate', fate: 'spared', at: save.clock }];
}

// ----- titles (Phase 7, step 4): show one earned beside the name, or ('') the one the hero's renown brings -----
export function setTitle(save, id) {
  if (save.hero && (id === '' || isEarned(save, id))) save.hero.title = id;
  return [];
}

// ----- rebirth (Phase 7, step 2; js/legacy.js) -----
// The rite is opened: the three boons it offers and the story the next hero will tell are rolled with the save's dice, the first
// time only.
export function openRite(save) {
  if (save.hero && !retireBlocked(save)) { offerBoons(save); drawStory(save); }
  return [];
}
// The hero retires to the Hall of Legends and a new one sets out from Millbrook at level 1 (Rob's choices 1 to 7): never in a
// run, on the sand or in a duel; whatever questing or rest was under way is left. The legend is kept as they were, with what
// they still carried sealed opened first. The new hero tells the story drawn at the rite (step 5), and carries every boon the old one did and the one picked now (one of the
// three offered), a tenth of the old hero's gold (at most 500), and the look kept (one of the old wardrobe's, or none), shown
// from the first day when the class may show it, and the vows sworn (`vows`, js/vows.js: one, or two once a hero has kept one). The companions hired stay hired, their bond from nothing; a spared rival
// leaves with the old hero. The bosses beaten stay named (`save.beaten`); everything else of the old hero's starts over.
export function rebirth(save, { boon, kept = null, vows = [], name, cls, look }) {
  const old = save.hero;
  if (!old || retireBlocked(save) || !old.offer.includes(boon) || !START_CLASSES[cls] || !cleanName(name) || !canSwear(save, vows)) return [];
  if (kept != null && (!old.wardrobe.includes(kept) || !lookFrom(kept) || lookFrom(kept).treasure)) return [];
  const at = save.clock;
  const opened = sealedSlots(old);
  for (const slot of opened) old.gear[slot] = { ...old.gear[slot], sealed: null, veil: null };
  if (opened.length) keepLooks(old);
  seePieces(save, old); // a set piece opened only now is in the Bestiary too (Phase 7, step 4)
  old.companion ??= old.errands.find((x) => x.along)?.who ?? null; // the one who went along, though out on an errand (dropped here)
  const legend = legendOf(save, boon, at);
  save.hall = [...save.hall, legend].slice(-HALL_MAX);
  const gold = inheritance(old);
  const events = [{ type: 'retire', name: old.name, level: old.level, title: legend.title, boon, gold, opened: opened.length, at }];
  const hero = createHero({ name, cls, look, now: at });
  if (hero.id === old.id || save.hall.some((l) => l.id === hero.id)) hero.id = `${hero.id}.${save.hall.length}`;
  hero.boons = { ...hero.boons, ...old.boons, [boon]: (old.boons[boon] ?? 0) + 1 };
  hero.keep = { ...hero.keep, ...old.keep }; // the Stronghold stays (Phase 7, step 3)
  hero.hired = [...old.hired];
  hero.arc = drawStory(save); // the story drawn as the rite was opened (step 5)
  hero.gold = gold;
  hero.vows = sworn(vows);
  if (kept) {
    hero.kept = kept;
    if (!hero.wardrobe.includes(kept)) hero.wardrobe.push(kept);
    if (canShow(hero, kept)) hero.show[lookFrom(kept).slot] = kept;
  }
  save.hero = hero;
  giveLooks(save); // the Cabinet's looks are every hero's
  save.shop = null;
  save.activity = { ...idle(), zone: START_ZONE };
  events.push({ type: 'begin', at }, { type: 'reborn', from: old.name, gold, at }, ...vows.map((vow) => ({ type: 'vowSworn', vow, at })), ...startQuest(save, START_ZONE));
  return events;
}
