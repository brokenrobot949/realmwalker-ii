// The simulation. `advance(save, seconds)` is the only way game time moves (design doc, How it is built).
//
// It never touches the page, the device's clock or Math.random: everything it needs is in the save, and every
// random number comes from the seeded generator kept there. It changes the save in place and returns the list of
// what happened; the Chronicle, "While you were away" and the screens read that list.
//
// The live game calls it once a second; on opening, it is called once with the time since the save was last run.
// A long gap runs activity by activity, not second by second: questing moves in two-minute steps (one drop roll
// each), a session ends after eight hours, and time at camp passes in one step. A night away is about 240 steps.
//
// Pay and rolls are arranged so that time run a second at a time and the same time run at once give exactly the
// same save: XP and gold are paid in whole numbers with the remainder kept (`xpAcc`, `goldAcc`, in XP-seconds), a
// level is dated to the second it was reached, and everything random happens at the end of a two-minute step.
//
// An outing can begin with a run (Phase 3): a dungeon, a raid or a campaign chapter, played with the approach the
// player chose. The rooms
// resolve one by one, each at its end, with its dice then; the rules are in js/runs.js. After the run, a hero with two
// injuries rests (six hours, then they are whole); then the hero quests for whatever is left of the eight hours. A
// rest the player chooses works the same way, and so does one the temple halves (js/actions.js).
// A dungeon or raid may be played at an Ascended tier (a harder copy of it: js/runs.js `ascend`), and the Forgotten
// Beyond is an expedition of a hidden number of places with no boss: each place crossed banks its pay, and coming back
// whole pays renown and rolls for a Mythic weapon (`comeBack`). Events from a run carry its tier when it has one.
// The companion in the slot (Phase 4, step 3; js/guild.js) gains bond as each room ends, a Delver's finds come a rarity
// better, and from bond rank 5 their move works once a run (`ready`): none changes a roll.
// The hero's skills (Phase 4, step 4; js/skills.js) count in every roll, and a class's signature move works once a run when
// its moment comes (a `cast` event): a failed roll rolled again (`a.cast` marks each tree's move used), a wound turned
// aside, a failed run's pay, a shorter rest; the capstones as data/skills.js lists them.
// The Arena (Phase 6, step 2; js/arena.js) is a part of an outing too: a fight every ten seconds, each with its dice at its
// end (`endFight`), until the hero is beaten or wounded (`leaveArena`: the purse paid, and always a wound). The day's decree
// (js/decree.js) is brought up to date after every step, and questing ends a step at midnight, where it changes.
// Encounters (Phase 6, step 3; js/encounters.js): a roll at the end of each two-minute questing step, and what it brings waits
// on the hero (`hero.road`) for the player.
// The Nemesis (Phase 6, step 4; js/nemesis.js, js/duel.js): met at the end of the first two-minute questing step at level 5 or
// more (`meetRival`, their name and story worked out from the hero, no dice); a duel is a part of an outing too, its terms fixed as it starts and its
// dice at its end (`endDuel`): a win pays, counts a defeat and sends the rival away for four hours to another zone, a loss
// costs nothing; the Reckoning won waits for the player to finish them or spare them.
// The World Bosses (Phase 6, step 5): each rung is a run (js/runs.js, type 'worldboss') of phases rolled like a boss room; felling
// it pays XP and renown alone, may still wound (`clearWoundChance`, after the companion's healing), names it from then on and stirs
// the next rung (the endless one grows instead). The first stirs as the campaign is told.
// The Bestiary, achievements and titles (Phase 7, step 4; js/honours.js) read each fixed moment's events as it ends and add their own.

import { ZONES, ZONE_BY_ID } from '../data/zones.js';
import { BEAT, SESSION, MOMENT_CHANCE, RECENT_MOMENTS, xpToNext, xpRate, goldRate, dropChance, bonuses } from './rules.js';
import { TREASURE_DUST } from '../data/loot.js';
import { gainXp } from './hero.js';
import { rollDrop, takeDrop, mythicWeapon, setPiece } from './loot.js';
import { SET_BY_RUN, SET_CHANCE } from '../data/sets.js';
import { chance, randInt, random } from './rng.js';
import { roomsOf, roomTime, heroRoll, injuryChance, isLucky, shares, bossDrops, restSeconds, chapterState, campaignDone, playing, isEndless, canAscend, ascentsOf,
  mythicChance, runPay, blessed, wisdomOf, bestZone, BLESSINGS, MAX_INJURIES, REST_ONE, REST_BOTH, FLOOR, isWorldBoss, clearWoundChance, stirring } from './runs.js';
import { fxOf, fits } from './skills.js';
import { companionIn, rankOf, roleOf, moverIn } from './guild.js';
import { ARENA, FIGHTERS, WORDS, CHAMPIONS } from '../data/arena.js';
import { winChance, woundChance, safeFights, winPay, endPay, isChampion, foeName, fighterOf } from './arena.js';
import { today, toMidnight } from './decree.js';
import { ENCOUNTER } from '../data/encounters.js';
import { rollEncounter } from './encounters.js';
import { NEMESIS } from '../data/nemesis.js';
import { CLASS_STEPS, rivalClass, rivalFor } from './nemesis.js';
import { duelChance, fallBackTo } from './duel.js';
import { keepFx } from './stronghold.js';
import { honour } from './honours.js';
import { DIG_SECONDS, unearth } from './treasure.js';
import { everyStoryTold } from './legacy.js';

// What a run's events carry besides its id: its Ascended tier, when it has one.
const tierOf = (a) => (a.tier ? { tier: a.tier } : {});

export function advance(save, seconds) {
  const events = [];
  let left = Math.max(0, Math.floor(seconds));
  while (left > 0) {
    const a = save.activity, from = events.length;
    today(save);
    if (!save.hero || a.kind === 'camp') { save.clock += left * 1000; today(save); break; } // at camp, nothing happens
    if (a.kind === 'run') {
      const d = playing(a), room = roomsOf(d)[a.room], len = roomTime(save.hero, d, a.share, a.room, room);
      const step = Math.min(left, len - a.elapsed);
      pass(save, step);
      sip(save.hero, step);
      save.hero.stats.runSeconds += step;
      left -= step;
      today(save);
      if (a.elapsed >= len) { endRoom(save, events); honour(save, events, from); }
      continue;
    }
    if (a.kind === 'arena') {
      const step = Math.min(left, ARENA.fightSeconds - a.elapsed);
      pass(save, step);
      sip(save.hero, step);
      save.hero.stats.runSeconds += step;
      left -= step;
      today(save);
      if (a.elapsed >= ARENA.fightSeconds) { endFight(save, events); honour(save, events, from); }
      continue;
    }
    if (a.kind === 'duel') {
      const step = Math.min(left, a.duelFor - a.elapsed);
      pass(save, step);
      sip(save.hero, step);
      save.hero.stats.runSeconds += step;
      left -= step;
      today(save);
      if (a.elapsed >= a.duelFor) { endDuel(save, events); honour(save, events, from); }
      continue;
    }
    if (a.kind === 'dig') { // half an hour with a spade (js/treasure.js), then questing where they were
      const step = Math.min(left, DIG_SECONDS - a.elapsed);
      pass(save, step);
      sip(save.hero, step);
      left -= step;
      today(save);
      if (a.elapsed >= DIG_SECONDS) { endDig(save, events); honour(save, events, from); }
      continue;
    }
    if (a.kind === 'rest') {
      const step = Math.min(left, a.restFor - a.elapsed);
      pass(save, step);
      sip(save.hero, step);
      save.hero.stats.restSeconds += step;
      left -= step;
      today(save);
      if (a.elapsed >= a.restFor) { endRest(save, events); honour(save, events, from); }
      continue;
    }
    // a drink running out changes questing's pay, and so does the decree changing at midnight, so a step ends there (as it
    // would a second at a time)
    const step = Math.min(left, BEAT - a.beat, SESSION - a.secs, drinkLeft(save.hero), toMidnight(save));
    work(save, step, events);
    sip(save.hero, step);
    left -= step;
    today(save);
    if (a.beat >= BEAT) { endBeat(save, events); honour(save, events, from); }
    if (a.secs >= SESSION) endSession(save, events);
  }
  return events;
}

// The tavern's drinks (Phase 5, step 3) wear off with the hero's time out (questing, a run, a rest; never camp).
const drinkLeft = (hero) => Math.min(Infinity, ...Object.values(hero.drinks).filter((n) => n > 0));
function sip(hero, step) {
  for (const id of Object.keys(hero.drinks)) if (hero.drinks[id] > 0) hero.drinks[id] = Math.max(0, hero.drinks[id] - step);
}

// Time in a room or at rest: nothing happens until its end.
function pass(save, step) {
  const a = save.activity;
  a.elapsed += step;
  a.secs += step;
  save.clock += step * 1000;
}

// XP and gold paid all at once (a room's share, a boss's), banked for the run, with any levels reached (`earn`).
function pay(save, xp, gold, events, where, more = {}) {
  const a = save.activity;
  a.bank.xp += xp;
  a.bank.gold += gold;
  earn(save, xp, gold, events, { ...(where ? { run: where } : {}), ...tierOf(a), ...more });
}
// XP and gold paid all at once, with any levels reached, dated to now (also an encounter's, js/actions.js). A zone opening
// at a new level is walked to when questing next ends a two-minute step, as when questing.
export function earn(save, xp, gold, events, more = {}) {
  const hero = save.hero, a = save.activity, at = save.clock;
  let left = xp;
  while (hero.xp + left >= xpToNext(hero.level)) {
    const need = xpToNext(hero.level) - hero.xp;
    left -= need;
    gainXp(hero, need);
    events.push({ type: 'level', level: hero.level, at });
    const opening = ZONES.filter((z) => z.level === hero.level);
    const walkTo = opening.find((z) => z.moveOn !== false) ?? opening[0];
    if (walkTo) a.opened = walkTo.id;
    for (const z of opening) if (z !== walkTo) events.push({ type: 'zoneOpens', zone: z.id, level: z.level, at });
  }
  gainXp(hero, left);
  hero.gold += gold;
  hero.stats.gold += gold;
  if (xp || gold) events.push({ type: 'pay', xp, gold, ...more, at });
}

// A found piece from a run, at the run's tier (`better`: a Delver's rarity better): a chest from its rooms, a coffer from
// its boss (Hidden Cache's find, made as the hero reaches the boss, is a chest).
// `set`: the run's set, when this find is one of its pieces (Phase 5, step 5).
function runDrop(save, d, events, room, better = 0, more = {}, set = null) {
  const from = roomsOf(d)[room]?.kind === 'boss' && !more.cache ? 'boss' : 'room';
  const piece = set ? setPiece(save, d, set, save.activity.tier, better) : rollDrop(save, { tier: d.tier, id: d.zone }, better);
  const found = takeDrop(save.hero, piece, save.salvage, from);
  save.hero.stats.found += 1;
  save.activity.bank.finds += 1;
  events.push({ type: 'drop', ...found, zone: d.zone, run: d.id, ...tierOf(save.activity), room, ...more, at: save.clock });
}
// A skill's chance, rolled only when the hero has it (so a hero without it uses the dice as before).
const maybe = (save, p) => p > 0 && chance(save, Math.min(1, p));
// A class's signature move used (Phase 4, step 4).
const cast = (events, move, more) => events.push({ type: 'cast', move, ...more });

// The companion in the slot whose move is ready (bond rank 5, not used yet this run): `id`, or null.
const ready = (save, id) => !save.activity.moved && moverIn(save.hero, playing(save.activity)) === id;
// A move used: once a run.
function moved(save, events, id, more = {}) {
  const a = save.activity;
  a.moved = true;
  events.push({ type: 'move', companion: id, run: a.run, ...tierOf(a), ...more, at: save.clock });
}

// Bond: the room's time with the companion in the slot, and a new rank when it is reached.
function together(save, events, secs) {
  const hero = save.hero, id = companionIn(hero, playing(save.activity));
  if (!id || id === 'rival') return; // a spared rival has no bond
  const was = rankOf(hero, id);
  hero.bond[id] += Math.round(secs * keepFx(hero).bond); // faster with the keep's Guild hall (Phase 7, step 3)
  const now = rankOf(hero, id);
  if (now > was) events.push({ type: 'bond', companion: id, rank: now, at: save.clock });
}

// The end of a room: its roll, or its treasure or blessing, and on to the next room, or the end of the run.
function endRoom(save, events) {
  const hero = save.hero, a = save.activity, d = playing(a);
  const rooms = roomsOf(d), i = a.room, room = rooms[i], at = save.clock;
  const base = { run: d.id, ...tierOf(a), room: i, at };
  together(save, events, a.elapsed);
  a.elapsed = 0;
  if (room.kind === 'treasure') {
    const role = roleOf(hero, d), fx = fxOf(hero);
    // a Thief's Lockpick may make the find a rarity better; the Raider's Sack and the Scout's Lucky Find add finds
    const better = () => role.treasure + (maybe(save, fx.lockpick) ? 1 : 0);
    runDrop(save, d, events, i, better());
    if (ready(save, 'tamsin')) {
      moved(save, events, 'tamsin', { room: i });
      runDrop(save, d, events, i, better());
    }
    const extra = fx.treasure + (maybe(save, fx.luckyFind) ? 1 : 0);
    for (let n = 0; n < extra; n++) runDrop(save, d, events, i, better());
    // one Treasure room in three also holds a pouch of enchanter's dust (Phase 5, step 2)
    if (chance(save, TREASURE_DUST.chance)) {
      const dust = randInt(save, TREASURE_DUST.min, TREASURE_DUST.max);
      hero.dust += dust;
      hero.stats.dust += dust;
      events.push({ type: 'dust', dust, ...base });
    }
    events.push({ type: 'room', ...base, kind: room.kind });
  } else if (room.kind === 'shrine') {
    // two of the three blessings, and the hero takes the one they need: mending when hurt, else fortune, else wisdom
    const first = randInt(save, 0, BLESSINGS.length - 1);
    const second = (first + randInt(save, 1, BLESSINGS.length - 1)) % BLESSINGS.length;
    const offered = [BLESSINGS[first], BLESSINGS[second]];
    const order = hero.injuries > 0 && !fxOf(hero).mending ? ['mending', 'fortune', 'wisdom'] : ['fortune', 'wisdom', 'mending'];
    a.blessing = order.find((b) => offered.includes(b));
    events.push({ type: 'room', ...base, kind: room.kind, offered, blessing: a.blessing });
  } else {
    const trait = a.traits[i];
    const p = heroRoll(hero, d, a.power, i, room.kind, trait);
    let ok = random(save) < p, pact = false;
    // a class's move rolls a failed room again, once a run each (the order js/skills.js gives), then Halfling luck
    if (!ok) for (const r of fxOf(hero).rerolls) {
      if (a.cast & (1 << r.tier) || !fits(r, room.kind, trait)) continue;
      a.cast |= 1 << r.tier;
      ok = random(save) < p * r.frac;
      if (!ok && r.wound) pact = true;
      cast(events, r.id, { ...base, saved: ok });
      if (ok) break;
    }
    if (!ok && isLucky(hero) && !a.lucky) {
      a.lucky = true;
      ok = random(save) < p / 2;
      events.push({ type: 'luck', ...base, saved: ok });
    }
    if (!ok) return failRun(save, events, room, pact);
    const s = shares(d, hero, a.approach);
    const wise = wisdomOf(hero, a.blessing);
    if (room.kind === 'boss') return clearRun(save, events, s, wise);
    // a Fight room banks its share; in the Forgotten Beyond every place crossed does (twice, the first fight Durra breaks)
    if (room.kind === 'fight' || isEndless(d)) {
      const twice = room.kind === 'fight' && ready(save, 'durra');
      if (twice) moved(save, events, 'durra', { room: i });
      pay(save, Math.round(s.room.xp * wise) * (twice ? 2 : 1), Math.round(s.room.gold * wise) * (twice ? 2 : 1), events, d.id);
    }
    events.push({ type: 'room', ...base, kind: room.kind, trait });
    // the Necromancer's Raise the Fallen: the first foe beaten in a Fight room helps with the next room
    if (fxOf(hero).raise && room.kind === 'fight' && i === rooms.findIndex((r) => r.kind === 'fight') && i + 1 < rooms.length) cast(events, 'raise_the_fallen', { ...base, room: i + 1 });
  }
  a.room += 1;
  // the Assassin's Hidden Cache: one more find before the boss
  if (!isEndless(d) && !isWorldBoss(d) && fxOf(hero).cache && rooms[a.room]?.kind === 'boss') runDrop(save, d, events, a.room, 0, { cache: true });
  if (isEndless(d) && a.room >= a.until) comeBack(save, events);
}

function clearRun(save, events, s, wise) {
  const hero = save.hero, a = save.activity, d = playing(a), at = save.clock;
  // the first clear: of the run on this save (its boss is named from now on), or of this Ascended tier by this hero
  const first = a.tier && canAscend(d) ? ascentsOf(hero, d) <= a.tier : !save.beaten.includes(d.id);
  if (!save.beaten.includes(d.id)) save.beaten = [...save.beaten, d.id];
  if (canAscend(d)) hero.ascents = { ...hero.ascents, [d.id]: Math.max(ascentsOf(hero, d), a.tier + 1) };
  // Sable's Ashfire: the boss pays a quarter more; Liesl's Unseal: one more find from its hoard
  const ash = ready(save, 'sable') ? 1.25 : 1;
  if (ash > 1) moved(save, events, 'sable', { room: a.room });
  pay(save, Math.round(s.boss.xp * wise * ash), Math.round(s.boss.gold * wise * ash), events, d.id);
  // a World Boss has no hoard: no finds, so neither Liesl's Unseal nor a find bonus (Phase 6, step 5)
  if (!isWorldBoss(d)) {
    const unseal = ready(save, 'liesl') ? 1 : 0;
    if (unseal) moved(save, events, 'liesl', { room: a.room });
    const fx = fxOf(hero);
    const fortune = blessed(hero, a.blessing, 'fortune') ? 1 + (maybe(save, fx.blessing) ? 1 : 0) : 0;
    // finds count in runs too (Phase 5, step 2): +10% finds is a one-in-ten chance of one more piece from the boss
    const more = bonuses(hero).drop - 1;
    const drops = bossDrops(d) + fortune + unseal + (maybe(save, more) ? 1 : 0);
    // a dungeon's or raid's set (Phase 5, step 5): the boss's first find is one of its pieces, 1 in 4 (a raid 1 in 2)
    const set = SET_BY_RUN[d.id] && chance(save, SET_CHANCE[d.type] ?? 0) ? SET_BY_RUN[d.id] : null;
    for (let n = 0; n < drops; n++) runDrop(save, d, events, a.room, roleOf(hero, d).boss, {}, n === 0 ? set : null);
  }
  hero.renown += s.boss.renown;
  hero.stats.renown += s.boss.renown;
  hero.stats.clears += 1;
  if (d.type === 'dungeon') hero.stats.dungeons += 1; // the Hall's record (Phase 7, step 2)
  if (d.type === 'raid') hero.stats.raids += 1;
  events.push({ type: 'runEnd', run: d.id, ...tierOf(a), cleared: true, first, room: a.room, renown: s.boss.renown, ...a.bank, at });
  // a World Boss felled: the next rung stirs (the endless rung grows instead)
  if (isWorldBoss(d)) {
    hero.stats.felled += 1;
    if (d.endless) hero.endless = (hero.endless ?? 0) + 1;
    else hero.ladder = d.rung;
    events.push({ type: 'felled', run: d.id, rung: d.rung, kills: d.endless ? hero.endless : 0, xp: a.bank.xp, renown: s.boss.renown, at });
    if (!d.endless) events.push({ type: 'bossStirs', run: stirring(hero).id, at });
  }
  // a chapter finished: the next one opens, and its ending waits to be shown (hero.ending) until the player has seen it
  if (d.type === 'chapter' && chapterState(hero, d) === 'next') {
    hero.chapters = d.chapter;
    hero.ending = d.chapter;
    events.push({ type: 'chapterDone', run: d.id, chapter: d.chapter, at });
    if (campaignDone(hero)) {
      events.push({ type: 'campaignDone', arc: hero.arc, at });
      if (everyStoryTold(save)) events.push({ type: 'storiesDone', at }); // the last of the six: all open again
      events.push({ type: 'bossStirs', run: stirring(hero).id, at });
    }
  }
  afterRun(save, events, true);
}

// The Forgotten Beyond's hidden length has run out and the hero comes back whole: renown for the time out there, and the
// roll for a Mythic weapon, better the more places were crossed (the only way one is ever made).
function comeBack(save, events) {
  const hero = save.hero, a = save.activity, d = playing(a), at = save.clock;
  const places = a.until;
  const renown = runPay(d, hero, 'steady', places).renown;
  const first = !save.beaten.includes(d.id);
  if (first) save.beaten = [...save.beaten, d.id];
  hero.renown += renown;
  hero.stats.renown += renown;
  hero.stats.clears += 1;
  hero.stats.beyond += 1; // expeditions back whole, and the longest (the Hall's record, Phase 7, step 2)
  hero.stats.longest = Math.max(hero.stats.longest, places);
  const odds = mythicChance(d, places);
  const mythic = chance(save, odds) ? takeDrop(hero, mythicWeapon(save, d), -1, 'boss') : null;
  events.push({ type: 'runEnd', run: d.id, cleared: true, first, room: places - 1, places, renown, odds, mythic: mythic?.item ?? null, ...a.bank, at });
  if (mythic) {
    hero.stats.found += 1;
    events.push({ type: 'drop', ...mythic, zone: d.zone, run: d.id, room: places - 1, mythic: true, at });
  }
  afterRun(save, events, true);
}

// A failed roll ends the run: the hero keeps what was banked and may be hurt (a failed Trap always wounds).
function failRun(save, events, room, pact = false) {
  const hero = save.hero, a = save.activity, d = playing(a), at = save.clock, fx = fxOf(hero);
  let hurt = chance(save, injuryChance(hero, d, a.power, room.kind, a.blessing, a.approach)) || pact;
  // the Raider's Grab and Run banks a Fight room's share; the Warlock's Infernal Contract part of the boss's pay
  const s = shares(d, hero, a.approach), base = { run: d.id, ...tierOf(a), room: a.room, at };
  const paid = (move, xp, gold) => { pay(save, xp, gold, events, d.id); cast(events, move, { ...base, xp, gold }); };
  if (fx.grab) paid('grab_and_run', s.room.xp, s.room.gold);
  if (fx.contract && !isEndless(d)) paid('infernal_contract', Math.round(s.boss.xp * fx.contract), Math.round(s.boss.gold * fx.contract));
  events.push({ type: 'runEnd', run: d.id, ...tierOf(a), cleared: false, named: save.beaten.includes(d.id), room: a.room, kind: room.kind, trait: a.traits[a.room], renown: 0, ...a.bank, at });
  // the Thief's Vanish: a failed Trap never wounds
  if (hurt && room.kind === 'trap' && fx.trapSafe) { hurt = false; cast(events, 'vanish', base); }
  // a Guard's move turns the wound aside: Garrick the one that would be the hero's second, Rusk one from a lost boss fight
  const guard = hurt && hero.injuries === 1 && ready(save, 'garrick') ? 'garrick' : hurt && room.kind === 'boss' && ready(save, 'rusk') ? 'rusk' : null;
  if (guard) { hurt = false; moved(save, events, guard, { room: a.room }); }
  if (hurt && hero.injuries < MAX_INJURIES) {
    hero.injuries += 1;
    hero.stats.hurt += 1;
    events.push({ type: 'injury', run: d.id, named: save.beaten.includes(d.id), injuries: hero.injuries, at });
  }
  afterRun(save, events);
}

// After a run: rest if badly hurt, else quest for what is left of the outing, else camp. A Mender's move first: after a
// clear (`cleared`, which never wounds, but for a World Boss) Osric heals an injury the hero carried in; Nell's poultice halves a rest the run
// forces (never below half its length).
function afterRun(save, events, cleared = false) {
  const hero = save.hero, a = save.activity;
  if (cleared && hero.injuries > 0 && ready(save, 'osric')) {
    hero.injuries -= 1;
    moved(save, events, 'osric', { injuries: hero.injuries });
  }
  // a World Boss wounds even when it falls (after the companion's healing, so Last Rites never takes it away); Garrick's Shield
  // Wall turns aside the wound that would be the second, as after a lost fight
  const d = cleared && a.run ? playing(a) : null;
  if (d && isWorldBoss(d) && chance(save, clearWoundChance(hero, d, a.power, a.blessing, a.approach))) {
    if (hero.injuries === 1 && ready(save, 'garrick')) moved(save, events, 'garrick', { room: a.room });
    else if (hero.injuries < MAX_INJURIES) {
      hero.injuries += 1;
      hero.stats.hurt += 1;
      events.push({ type: 'injury', run: d.id, felled: true, injuries: hero.injuries, at: save.clock });
    }
  }
  const forced = hero.injuries >= MAX_INJURIES;
  let secs = forced ? restSeconds(hero, hero.injuries) : 0;
  const floor = Math.round((hero.injuries >= 2 ? REST_BOTH : REST_ONE) * FLOOR);
  // the Cleric's Healing Prayer halves a forced rest, never below half its length
  if (forced && fxOf(hero).halfRest && Math.max(floor, Math.round(secs / 2)) < secs) {
    const half = Math.max(floor, Math.round(secs / 2));
    cast(events, 'healing_prayer', { saved: secs - half, at: save.clock });
    secs = half;
  }
  if (forced && ready(save, 'nell')) {
    const half = Math.max(Math.round((hero.injuries >= 2 ? REST_BOTH : REST_ONE) * FLOOR), Math.round(secs / 2));
    if (half < secs) { moved(save, events, 'nell', { saved: secs - half }); secs = half; }
  }
  Object.assign(a, { run: null, tier: 0, until: 0, room: 0, elapsed: 0, share: 0, power: 0, traits: [], lucky: false, blessing: null, approach: 'steady', moved: false, cast: 0 });
  if (forced) return beginRest(save, events, true, secs);
  carryOn(save, events);
}

// ----- the Arena (Phase 6, step 2) -----
// The end of a fight: won or lost on the hero's Arena power as they stepped onto the sand. A win banks its XP and gold, then
// may wound (never the Orc's first); a loss or a wound ends the run.
function endFight(save, events) {
  const hero = save.hero, a = save.activity, n = a.fight, at = save.clock;
  a.elapsed = 0;
  const foe = { fighter: fighterOf(a).id, champion: isChampion(n), foe: foeName(a) };
  if (random(save) >= winChance(hero.level, a.power, n)) {
    events.push({ type: 'fight', n, won: false, ...foe, at });
    return leaveArena(save, events, n - 1);
  }
  const won = winPay(hero, n);
  a.bank.xp += won.xp;
  a.bank.gold += won.gold;
  hero.stats.arenaWins += 1;
  const safe = n <= safeFights(hero);
  const hurt = !safe && random(save) < woundChance(hero, n);
  events.push({ type: 'fight', n, won: true, hurt, safe, ...foe, xp: won.xp, gold: won.gold, at });
  if (hurt) return leaveArena(save, events, n);
  a.fight += 1;
  rollFighter(save);
}

// The next fighter: one of the eight kinds, and the word in front of it (a champion's name every fifth fight).
export function rollFighter(save) {
  const a = save.activity;
  a.foe = randInt(save, 0, FIGHTERS.length - 1);
  a.word = randInt(save, 0, (isChampion(a.fight) ? CHAMPIONS : WORDS).length - 1);
}

// The run is over: what the wins banked is paid with the crowd's purse (the gold never past its cap), and the hero always
// leaves wounded. Two injuries, and they rest; else they quest for the rest of the outing.
function leaveArena(save, events, wins) {
  const hero = save.hero, a = save.activity, at = save.clock;
  const fights = a.fight, e = endPay(hero, a.bank, wins);
  a.bank = { xp: 0, gold: 0, finds: 0 };
  events.push({ type: 'arenaEnd', fights, wins, xp: e.xp, gold: e.gold, renown: e.renown, mult: e.mult, beaten: wins < fights, at }); // told before the levels it brings
  pay(save, e.xp, e.gold, events, null, { arena: true });
  hero.renown += e.renown;
  hero.stats.renown += e.renown;
  hero.stats.arenaGold += e.gold;
  hero.stats.arenaBest = Math.max(hero.stats.arenaBest, wins);
  if (hero.injuries < MAX_INJURIES) {
    hero.injuries += 1;
    hero.stats.hurt += 1;
  }
  events.push({ type: 'injury', arena: true, injuries: hero.injuries, at });
  Object.assign(a, { fight: 0, foe: 0, word: 0, power: 0, elapsed: 0 });
  if (hero.injuries >= MAX_INJURIES) return beginRest(save, events, true);
  carryOn(save, events);
}

// ----- the Nemesis (Phase 6, step 4) -----
// Met: their name, epithet and story rolled now, waiting at the zone the hero quests in. The meeting is shown to the player
// the next time they look (`told`).
function meetRival(save, events, zone, at) {
  const r = save.hero.rival;
  Object.assign(r, { ...rivalFor(save.hero), zone: zone.id, defeats: 0, back: 0, told: false, fate: '' });
  events.push({ type: 'rivalMet', zone: zone.id, at });
}

// The end of a duel, on the terms fixed as it began. Won: its pay and finds, a defeat counted (the class they walk steps up at 3
// and 7), and they fall back to another zone for four hours; the tenth, and they stop running (the Reckoning is next, at
// once); the Reckoning won, and the choice waits for the player, its XP and gold kept for finishing it. Lost: nothing changes.
function endDuel(save, events) {
  const hero = save.hero, a = save.activity, r = hero.rival, at = save.clock;
  const reckoning = r.defeats >= NEMESIS.reckoning, zone = r.zone, stake = { ...a.bank };
  const won = random(save) < duelChance(a.power, a.rival);
  Object.assign(a, { elapsed: 0, rival: 0, duelFor: 0, power: 0 });
  if (!won) {
    events.push({ type: 'duel', won: false, zone, reckoning, defeats: r.defeats, at });
    return carryOn(save, events);
  }
  let to = zone;
  if (reckoning) Object.assign(r, { fate: 'choose', haul: { xp: stake.xp * NEMESIS.finishTimes, gold: stake.gold * NEMESIS.finishTimes } });
  else {
    r.defeats += 1;
    if (r.defeats < NEMESIS.reckoning) {
      const away = fallBackTo(hero, zone);
      if (away.length) to = away[randInt(save, 0, away.length - 1)].id;
      r.zone = to;
      r.back = at + NEMESIS.away * 1000;
    }
  }
  hero.stats.duelWins += 1;
  hero.stats.duelGold += stake.gold;
  events.push({ type: 'duel', won: true, zone, to, reckoning, defeats: r.defeats, xp: stake.xp, gold: stake.gold, at }); // told before the levels it brings
  earn(save, stake.xp, stake.gold, events, { duel: true });
  const best = bestZone(hero);
  for (let i = 0; i < stake.finds; i++) {
    const found = takeDrop(hero, rollDrop(save, best), save.salvage, 'boss');
    hero.stats.found += 1;
    events.push({ type: 'drop', ...found, zone: best.id, duel: true, at });
  }
  if (!reckoning && CLASS_STEPS.includes(r.defeats)) events.push({ type: 'rivalClass', defeats: r.defeats, cls: rivalClass(hero), at });
  if (!reckoning && r.defeats === NEMESIS.reckoning) events.push({ type: 'rivalStops', zone, at });
  carryOn(save, events);
}

// The end of a dig: no dice. A treasure for the Cabinet, a cache paid, or the wrong place crossed off the map; then questing where the hero was.
function endDig(save, events) {
  const hero = save.hero, a = save.activity, at = save.clock, zone = a.zone;
  Object.assign(a, { elapsed: 0, zone: a.home ?? zone, home: null });
  const up = unearth(save, zone);
  events.push({ type: 'dig', zone, ...up, at });
  if (up.gold) {
    hero.dust += up.dust;
    hero.stats.dust += up.dust;
    earn(save, 0, up.gold, events, { dig: true });
  }
  carryOn(save, events);
}

// A rest heals every injury the hero has as it begins (four hours for one, six for both); `secs` is shorter when the
// temple halves it.
export function beginRest(save, events, forced = false, secs = restSeconds(save.hero, save.hero.injuries)) {
  const hero = save.hero, a = save.activity;
  a.kind = 'rest';
  a.elapsed = 0;
  a.restFor = secs;
  events.push({ type: 'restStart', injuries: hero.injuries, secs: a.restFor, forced, at: save.clock });
}

function endRest(save, events) {
  const hero = save.hero, a = save.activity;
  const healed = hero.injuries;
  hero.injuries -= healed;
  hero.stats.rests += 1;
  a.elapsed = 0;
  a.restFor = 0;
  events.push({ type: 'healed', healed, injuries: hero.injuries, at: save.clock });
  carryOn(save, events);
}

// Quest for the rest of the outing, or make camp if the eight hours are gone.
export function carryOn(save, events) {
  const a = save.activity;
  a.bank = { xp: 0, gold: 0, finds: 0 };
  if (a.secs >= SESSION) {
    moveOn(save, events, save.clock); // a zone opened by the run is still walked to
    return endSession(save, events);
  }
  a.kind = 'quest';
  a.beat = 0;
  a.task = newTask(save, ZONE_BY_ID[a.zone], a.task);
  events.push({ type: 'questOn', zone: a.zone, at: save.clock });
}

// `step` seconds of questing: XP and gold at the zone's rate, and any levels reached on the way.
function work(save, step, events) {
  const hero = save.hero, a = save.activity, zone = ZONE_BY_ID[a.zone];
  const start = save.clock;
  const xr = xpRate(hero, zone), gr = goldRate(hero, zone);
  const goldDue = a.goldAcc + gr * step;
  const gold = Math.floor(goldDue / 3600);
  a.goldAcc = goldDue % 3600;
  const xpDue = a.xpAcc + xr * step;
  const xp = Math.floor(xpDue / 3600);
  let paid = 0;
  while (hero.xp + xp - paid >= xpToNext(hero.level)) {
    const need = xpToNext(hero.level) - hero.xp;
    paid += need;
    gainXp(hero, need);
    // the second within this step the XP reached the level
    const t = Math.ceil((paid * 3600 - a.xpAcc) / xr);
    const at = start + t * 1000;
    events.push({ type: 'level', level: hero.level, at });
    // the zone the hero walks to at this level moves them at the end of this two-minute step; a zone they never
    // walk to on their own (the Ossuary, which opens at 60 with the Unmade Country) is only told as opening
    const opening = ZONES.filter((z) => z.level === hero.level);
    const walkTo = opening.find((z) => z.moveOn !== false) ?? opening[0];
    if (walkTo) a.opened = walkTo.id;
    for (const z of opening) if (z !== walkTo) events.push({ type: 'zoneOpens', zone: z.id, level: z.level, at });
  }
  gainXp(hero, xp - paid);
  a.xpAcc = xpDue % 3600;
  hero.gold += gold;
  hero.stats.gold += gold;
  hero.stats.questSeconds += step;
  a.secs += step;
  a.beat += step;
  save.clock += step * 1000;
  if (xp || gold) events.push({ type: 'pay', xp, gold, zone: zone.id, at: save.clock });
}

// The end of a two-minute step: a roll for a drop, perhaps a story moment, a new task, and moving on to a zone that
// has just opened (Rob's choice for Phase 1: the hero walks on to each new zone by themselves).
function endBeat(save, events) {
  const hero = save.hero, a = save.activity;
  let zone = ZONE_BY_ID[a.zone];
  const at = save.clock;
  a.beat = 0;
  if (chance(save, dropChance(hero, zone))) {
    const found = takeDrop(hero, rollDrop(save, zone), save.salvage, 'quest');
    hero.stats.found += 1;
    events.push({ type: 'drop', ...found, zone: zone.id, at });
  }
  if (chance(save, MOMENT_CHANCE)) {
    const key = (i) => `${zone.id}:${i}`;
    const fresh = zone.moments.map((_, i) => i).filter((i) => !hero.recent.includes(key(i)));
    const pool = fresh.length ? fresh : zone.moments.map((_, i) => i);
    const i = pool[randInt(save, 0, pool.length - 1)];
    hero.recent = [...hero.recent, key(i)].slice(-RECENT_MOMENTS);
    events.push({ type: 'moment', zone: zone.id, index: i, at });
  }
  // something on the road (Phase 6, step 3), waiting for the player; while three wait, nothing more happens
  if (chance(save, ENCOUNTER.chance) && hero.road.length < ENCOUNTER.waiting) {
    const met = rollEncounter(save, zone, a.secs, at, hero.road.map((m) => m.id));
    hero.road = [...hero.road, met];
    events.push({ type: 'encounter', id: met.id, zone: zone.id, at });
  }
  // the Nemesis, met at level 5 (Phase 6, step 4)
  if (hero.level >= NEMESIS.level && hero.rival.given < 0) meetRival(save, events, zone, at);
  zone = moveOn(save, events, at);
  a.task = newTask(save, zone, a.task);
}

// A zone opened during the step (or the run) just ended: the hero walks there, unless it is one they never walk to.
function moveOn(save, events, at) {
  const a = save.activity, zone = ZONE_BY_ID[a.zone];
  if (!a.opened) return zone;
  const to = ZONE_BY_ID[a.opened];
  a.opened = null;
  if (to.moveOn === false || to.id === zone.id) {
    events.push({ type: 'zoneOpens', zone: to.id, level: to.level, at });
    return zone;
  }
  events.push({ type: 'moveOn', from: zone.id, zone: to.id, level: to.level, at });
  a.zone = to.id;
  arrive(save, events, at);
  return to;
}

function endSession(save, events) {
  const a = save.activity;
  a.kind = 'camp';
  a.beat = 0;
  a.elapsed = 0;
  events.push({ type: 'sessionEnd', zone: a.zone, at: save.clock });
}

// A different task from the one before, in the zone's list.
export function newTask(save, zone, was = -1) {
  if (zone.tasks.length < 2) return 0;
  const i = randInt(save, 0, zone.tasks.length - 2);
  return i >= was && was >= 0 ? i + 1 : i;
}

// The first time a hero quests in a zone, the Chronicle marks it.
export function arrive(save, events, at) {
  const hero = save.hero, zone = save.activity.zone;
  if (hero.seen.includes(zone)) return;
  hero.seen = [...hero.seen, zone];
  events.push({ type: 'arrive', zone, at });
}
