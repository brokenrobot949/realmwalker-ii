// Dev check for the core loop (Phase 1): node tools/check.mjs
// Proves offline progress without waiting overnight. Every check runs time through catchUp in js/game.js, the
// one function the phone calls: once a second while the game is open, and once for the whole gap on opening.
//   1. Overnight: each race and starting class, created at 10 pm and left 8, 9 and 10 hours with the game closed.
//   2. Catch-up time: how long opening the game takes after a night, a day and a month away.
//   3. The same either way: the same seed gives the same hero, and a gap run in one call equals the same gap run a
//      second at a time, over a night and over three days of a player coming and going.
//   4. The save string: a hero after a month of play comes back identical, and carries on identically; junk, a
//      newer version and damaged values are handled.
//   5. A month of play: nothing saved that the save's field list (FIELDS in js/save.js) does not list; the bag and
//      the Chronicle stay in bounds; drops come in every slot and in the rarities questing gives.
//   6. Pacing against the design doc: questing hours to levels 12, 25, 40 and 60 with no bonuses, within 10% (the
//      target Rob agreed for Phase 2).
//   7. The road: every zone's numbers and scene, regions in order, the hero walking on to each new zone, the world
//      map (every zone a spot of its own, far enough apart to tap) and each region's close-up (every zone, run and
//      place a marker far enough apart to tap, every name clear of the others and of the hero; the campaign's chapters too).
//   8. Realmwalker's hard rules (design doc, The simulator and checks): those whose systems exist are checked; the
//      rest are listed with the phase that builds them, so none is forgotten.
//   9. Runs (Phase 3): each dungeon, raid, chapter and the Forgotten Beyond at its target for the typical hero; the
//      approaches paying the same an hour; a run, a raid, a failure, an injury, a rest, a halved rest and Halfling luck
//      caught up in one call equal the same a second at a time; the temple's prices and what it heals; saves from
//      versions 1 and 2 load.
//  10. The campaign (step 4): each chapter's words and people, the chapters open one after another and never again once
//      told, a chapter caught up in one call equals the same a second at a time, careers that follow the story tell all
//      ten chapters and never tell a chapter before it is reached, every kind of Chronicle line survives the save
//      string, and a save from version 3 loads.
//  11. Step 5: the far regions' dungeons and raids (how many, where, drawn, a foe for every trait); the Ascended tiers
//      (Realmwalker's numbers, each opened by clearing the one before, an Ascended run caught up in one call equal to
//      the same a second at a time and through the save string); the Forgotten Beyond (its hidden length, no approach,
//      nothing shortening it, Mythic only on coming back whole, one call against a second at a time through the save
//      string); a save from version 4 loads.
//  12. Phase 4, step 2: the classes' answers as the doc has them and their bonuses of the kinds that work only in runs;
//      the fork at 20 and 40 waits for the player and never opens early, in a run or twice; evolving changes the answers,
//      the bonuses (a starting class's perk ends), the finds, the Chronicle and the away story; an evolved hero's run in
//      one call equals the same a second at a time and survives the save string; careers evolve at both forks.
//  13. Phase 4, step 3: the Adventurers' Guild (opening at level 5, the fees, who goes along and when), who answers what
//      (the class first, never the same trait twice; the story companion in a chapter), the four roles and bond rank 3,
//      every move at bond rank 5 (each run played twice from the same dice, so the move is the only difference: once a
//      run, never changing a roll), bond earned in runs and ranks told, nothing changed in questing, a run with a
//      companion at rank 5 in one call against a second at a time and through the save string, a save from version 5
//      loads, careers hire.
//  14. Phase 4, step 4: the skill trees (21 trees, 96 skills, every effect in words), the points (a tree's own levels, waiting
//      for the evolution), learning (the fork, the move at 5 points, the capstone at 10, never in a run), what skills add up
//      to (earlier trees still working), the run card's chance counting skills exactly against thousands of runs played
//      (each move once a run), skills changing nothing in questing, the half floor with every skill, a run with moves in
//      one call against a second at a time and through the save string, unbinding at the temple, a save from version 6
//      loads, careers spend their points.
//  15. Phase 4, step 5: every class fork within 3% (tools/forks.mjs: each span, mixed play and runs only, every gold
//      worth), the working out against runs played through catchUp, the blessing of wisdom paying XP and gold alike.
//  16. Phase 5, step 2: dust, salvage and the enchanter (Realmwalker's numbers; auto-salvage and a full bag; a Treasure room's
//      dust; relics found with a property and weapons only from the enchanter; the properties counting in questing and runs,
//      finds as a boss's extra piece, the half floors holding; Inscribe, Reroll and Choose; a run with dust in one call
//      against a second at a time; a save from version 7 loads; careers salvage and inscribe; the Chronicle's lines).
//  17. Phase 5, step 3: the town (the plan's numbers; prices in hours of best-zone gold and the Tiefling's 10% off where it
//      applies; the shop's stock, once a six-hour window, in the hero's own kind, never Mythic; buying; the smith's +1 to +5
//      and reforging; the tavern's drinks lasting eight hours of the hero's time, one of each, in one call against a second
//      at a time and through the save string; nothing in a run; a save from version 8 loads; careers spend their gold; the
//      gold rule; the Chronicle's lines).
//  18. Phase 5, step 4: sealed finds (the wrappings, one a slot, power counting at once, the smith and enchanter waiting), the
//      wardrobe (prices, refusals, nothing but the look), every rarity changing the sprite, a save from version 9 loads.
//  19. Phase 5, step 5: the sets (nineteen, one a dungeon and raid; a piece from 1 clear in 4, a raid 1 in 2, none from a
//      failure or a chapter, Epic or better, Legendary at an Ascended tier; two pieces answer, never twice, everywhere; four add
//      the role, the stronger with a companion of the same role; never salvaged on its own; the smith and reforging; evolving
//      refits a set piece; its look on the sprite and in the wardrobe; a run with a set piece in one call against a second at a
//      time; a save from version 10 loads; the Chronicle's lines).
//  20. Phase 6, step 2: the Arena and the Daily Decree (the twelve decrees, one a day by the phone's calendar, changing at its
//      midnight; their effects, none on power; the Arena's rules, every run ending in a wound, the Orc's safe first fight, its
//      odds against fights played, a run in one call against a second at a time and through the save string; the hard rule
//      that Arena gold never pays for healing; a save from version 11 loads; the Chronicle's lines).
//  21. Phase 6, step 3: encounters on the road (the 57 and their words; one roll in twenty a questing step, a third of each kind,
//      at most three waiting; one call equals a second at a time; the toll, the pay and the wound's chance, never below half;
//      each choice; nothing in a run or on the sand; questing never injures on its own; a save from version 12 loads).
//  22. Phase 6, step 4: the Nemesis (the words; met once at level 5, worked out from the hero with no dice; their power, class and
//      gear by defeats; a duel's terms, a win in one call against a second at a time and through the save string, a loss costing
//      nothing, what blocks a duel; the Reckoning, finishing it and the trophy, sparing them as a companion with no role, bond or
//      move; a save from version 13 loads; the Chronicle's lines).
//  23. Phase 6, step 5: the World Bosses (the eleven rungs and their numbers; the ladder opening once the campaign is told, one rung
//      at a time; rung 1 at its target; a fight in one call against a second at a time and through the save string; felling it:
//      XP and renown, no gold, no finds, the next rung stirring, the endless rung growing; the wounds after a win and a lost phase
//      against their chances; the hard rules for World Bosses: never named until felled, reductions stop at half; a save from
//      version 14 loads; the Chronicle's lines) and Realmwalker's hard rules together, Phase 6's done-when.
//  24. Phase 7, step 2: rebirth and the Hall.  25. Phase 7, step 3: the Stronghold.
//  26. Phase 7, step 4: the Bestiary, achievements and titles (the lists and their words; one call against a second at a time; only an
//      earned title shown; honours change no power, pay, chance or dice; unbeaten bosses unnamed; kept through the rite; a save from
//      version 17 loads).
//  27. Phase 7, step 5: the five later stories.  28. Phase 8, step 2: sound (one sound a moment, the doc's order; a sealed find gives
//      nothing away; questing is silent but for a find going on or a level; the settings stay out of the save).
//  30. Phase 8, step 6: the Hall's plinths (save version 20; looks only, raised with late gold).
//  29. Phase 8, step 5: weather (each zone's from its own list, by the phone's clock, never in the save or the dice).
//  34. After the Sigils: the dragons redrawn (every dragon drawn in the new pixel art, in a run's scene and the Bestiary, fitting both;
//      the other foes as before).  35. Every script of the game and the lab parses (the lab's page loads none of the checks' own).
//  36. After the dragons: the other monsters redrawn, in the game since Rob passed them (each kind a body of its own in its own
//      colours, a boss as much larger as before, fitting a run's scene and the Bestiary; the rooms' things, the wrappings and the
//      Beastmaster's wolf in pixel art; the people as before).
//  37. The highest power in the Hall: noted the same in one call as a second at a time, kept when power falls, kept on the legend,
//      begun again by the next hero, read by no rule; a save from version 21 loads (its legends' worked out, "at least").
//  40. Errands: who may be sent and when, what each brings, meeting those back, the game's dice and every chance untouched, one call
//      against a second at a time and through the save string, the rite, a save from version 23 loads.
//  38. The vows: sworn at the rite only, one at a time until one has been kept, then two; each broken by what it forbids and asked about
//      first, never by the game putting a find on; the same in one call as a second at a time; kept when the story is told; they
//      change no power, chance, pay or dice; the rite ticks those already kept; a save from version 22 loads.
//  41. Treasure maps: the pieces and the places they leave, rumours, the dig (one call against a second at a time), the Cabinet and its
//      looks, the rite, no chance or bonus changed, a save from version 24 loads.
//  42. Crafting at the smith: a chance to beat the best found that rises with what is spent, never sure, never Mythic, the odds shown the
//      odds rolled, a piece that falls short, one a day, no game dice, nothing carried over from the old piece, the bag keeping it safe, the vows, a save from version 25 loads.
//  43. The UI pass: "Salvage all" never takes a piece with better base power than what is worn; what waits, and the dots on the tabs; every
//      card over the game closes as the phone's Back button closes it; the second layout's file is loaded, last.
//  44. What an achievement is made of (Every Road's classes): the parts done and still to do agree with the count, in old saves and made
//      ones; earned only when nothing is left; no World Boss not felled and no treasure not dug up is named; reading changes nothing.
// Prints what it found and exits with an error if any check fails. The careers, gold, gear, dungeons and the class forks
// are in tools/simulate.mjs; both use the same player (tools/play.mjs).

import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { exportSave, importSave, migrate, unlisted, toStored, SAVE_VERSION } from '../js/save.js';
import { startQuest, startRun, startRest, tithe, halveRest, runBlocked, seenEnding, evolve, hire, takeAlong, learn, respec, salvage, setSalvage, enchant,
  lookInShop, buy, upgrade, reforge, drink, openFind, show } from '../js/actions.js';
import { startDig, seenTreasures } from '../js/actions.js';
import { addPiece, digBlocked, dugUp, giveLooks, riddlesOf, rumourBlocked, treasureLook, unseen } from '../js/treasure.js';
import { NOTHING as ERRAND_NOTHING } from '../data/errands.js';
import { wrapFor, lookId, lookFrom, wornId, drawnGear, sealedSlots, showCost, canShow } from '../js/looks.js';
import { heroLook } from '../js/sprite.js';
import { attackOf, PET_REACH } from '../js/ui/dom.js';
import { STYLES } from '../data/items.js';
import { SHOP, SMITH, DRINKS, DRINK_IDS, DRINK_HOURS, DISCOUNT } from '../data/town.js';
import { goldHour, townPrice, shopPrice, shopWindow, upPower, upgradePrice, reforgePrice, reforgeBase, drinkPrice, DRINK_SECONDS } from '../js/town.js';
import { POWER_RANGES, TIER_STEP } from '../data/loot.js';
import { TREES } from '../data/skills.js';
import { SKILLS, SKILL_IDS, BRANCH_IDS, treeSize, pointsEarned, pointsToSpend, pointsWaiting, pointsLeft, learnBlocked, fxOf, fxWords, rankOf, freeLeft, ownLeft, spentIn, treesOf } from '../js/skills.js';
import { catchUp, act } from '../js/game.js';
import { xpToNext, CHRONICLE_MAX, BAG_SIZE, SESSION, bonuses, evolveOptions, classAnswers, nextClasses, xpRate, goldRate, dropChance, propsOf } from '../js/rules.js';
import { awayStory } from '../js/chronicle.js';
import { RACES } from '../data/races.js';
import { START_CLASSES } from '../data/heroes.js';
import { ZONES, ZONE_BY_ID, REGIONS } from '../data/zones.js';
import { MAP_W, MAP_H, SPOTS, PLACES, REGION_MAP, RUN_SPOTS, CLOSE_UPS } from '../data/map.js';
import { SLOTS, RARITIES } from '../data/items.js';
import { RARITY_WEIGHTS, SALVAGE_DUST, PROP_IDS, PROP_SIZES, propSize, ENCHANT_COST, TREASURE_DUST, AUTO_SALVAGE_START } from '../data/loot.js';
import { refitGear, rollDrop, takeDrop, salvageValue, enchantCost, propWords, MYTHIC } from '../js/loot.js';
import { COMPANIONS, FEES, BOND_HOURS, GUILD_LEVEL, MOVE_AT, STRONGER_AT } from '../data/companions.js';
import { COMPANION_IDS, roleOf, hireFee, suggestFor, companionIn, rankFor } from '../js/guild.js';
import { RUNS, RUN_BY_ID, CHAPTERS, BEYOND } from '../data/dungeons.js';
import { CAST, CAMPAIGN } from '../data/campaign.js';
import { SOUNDS, BARS, DEFAULTS, pickSound } from '../js/audio.js';
import { RACE_BONUS, CLASS_PLAY } from '../data/heroes.js';
import { CLASSES } from '../data/classes.js';
import { BLESSINGS, FLOOR, REST_ONE, REST_BOTH, APPROACH_IDS, APPROACHES, TITHE, injuryMult, restSeconds, bossLabel, runPower, clearChance, healPrice, halving,
  bestZone, runSeconds, answers, chapterState, campaignDone, nextChapter, ascend, canAscend, isEndless, tierOpen, ASCENDED, TIERS, runPay, mythicChance, MYTHIC_LOW,
  MYTHIC_HIGH, shareSeconds, renownFor, PAY_RATE, gearPower, roomsOf, injuryChance, respecPrice, INJURY_ON_FAIL, INJURY_ON_TRAP, shares, wisdomOf, WISDOM, bossDrops } from '../js/runs.js';
import { HOUR, NIGHT, fresh, play, visitsEvery, spend, visit, noKeep } from './play.mjs';
import { heroRunSeconds } from '../js/runs.js';
import { career as playCareer, IDLE_GOLD_HOURS, PACING_MARKS, pacing, gearSurvey, typicalOdds, runTarget, RUN_SLACK, runnerCareer, typicalHourly, tunePays, forkPlayed, playedAgrees, FORK_PLAYS, middleGear } from './simulate.mjs';
import { forkTable, FORKS, FORK_SLACK, GOLD_WEIGHTS } from './forks.mjs';
import { SETS, SET_BY_ID, SET_BY_RUN, SET_SLOTS, SET_CHANCE, SET_RARITIES, SET_HOME_POWER, setPieceName } from '../data/sets.js';
import { setsCarried, setAnswers, setLine, setRole } from '../js/sets.js';
import { outclassed } from '../js/loot.js';
import { waitingOn, tabDots } from '../js/ui/waiting.js';
import { keepLooks } from '../js/looks.js';
import { enterArena, openFind as openFound, meet } from '../js/actions.js';
import { ENCOUNTER, ENCOUNTERS, ENCOUNTER_IDS, ANYWHERE, BY_ZONE, KINDS, ROAD_TEXT } from '../data/encounters.js';
import { rollEncounter, tollFor, tollNow, riskOf, roadBlocked, giftWords } from '../js/encounters.js';
import { meetAll, crafter, craftsOf } from './play.mjs';
import { duel, finishRival, spareRival } from '../js/actions.js';
import { NEMESIS, GIVEN, FAMILY, EPITHETS, STORIES, RIVAL_TEXT, TROPHY } from '../data/nemesis.js';
import { rivalFor, rivalName, rivalFirst, rivalClass, rivalFinal, rivalAnswers, metRival, atReckoning, nemesisRarity, RECKONING_AT } from '../js/nemesis.js';
import { duelTerms, duelBlocked, rivalAway, rivalPower, duelChance } from '../js/duel.js';
import { RIVAL, moverIn } from '../js/guild.js';
import { kindFor } from '../js/loot.js';
import { advance } from '../js/sim.js';
import { BOSSES, WORLD_BOSS, WORLD_RUNS, WORLD_LINES } from '../data/bosses.js';
import { isWorldBoss, stirring, bossNow, clearWoundChance, ladderOf, injuryChance as injuryChanceOf } from '../js/runs.js';
import { bossCareer, REBORN, roadTolls, evenRisk } from './simulate.mjs';
import { ARENA, FIGHTERS, CHAMPIONS } from '../data/arena.js';
import { arenaPower, arenaOdds, arenaBlocked, winChance, woundChance, goldCapOf, typicalArena, foePower } from '../js/arena.js';
import { DECREES, DECREE_BY_ID } from '../data/decrees.js';
import { decreeOn, decreeAt, dayOf, nextMidnight } from '../js/decree.js';
import { rebirth, openRite } from '../js/actions.js';
import { retireBlocked, renownTitle } from '../js/legacy.js';
import { boonSize, boonEffect } from '../js/boons.js';
import { BOONS, BOON_IDS, BOON_BY_ID } from '../data/legacy.js';
import { defaultLook } from '../js/hero.js';
import { mythicWeapon, trophyWeapon } from '../js/loot.js';
import { itemName as nameOf, isMythic, mythicName, refit as refitPiece } from '../js/loot.js';
import { MYTHIC_NAMES, NAMES as GEAR_NAMES } from '../data/loot.js';
import { aPiece } from '../js/chronicle.js';
import { random as roll1, randInt as rollInt } from '../js/rng.js';
import { duelPower } from '../js/duel.js';
import { rankOf as bondRank } from '../js/guild.js';
import { sendErrand, recallErrand, collect } from '../js/actions.js';
import { errandOf, sendBlocked, newErrand } from '../js/errands.js';
import { LINES as ERRAND_LINES } from '../data/errands.js';
import { BUILDINGS as KEEP_BUILDINGS, buildCost } from '../data/stronghold.js';
import { build } from '../js/actions.js';
import { buildBlocked, nextCost, keepTotal } from '../js/stronghold.js';
import { templePrice, respecPrice as respecCost } from '../js/runs.js';
import { arenaInjury } from '../js/arena.js';
import { building } from './play.mjs';
import { ACHIEVEMENTS, ACHIEVEMENT_BY_ID } from '../data/achievements.js';
import { BOOK_ZONES, BOOK_RUNS, BOOK_FOES, BOOK_BOSSES, BOOK_ENCOUNTERS, BOOK_PIECES, BOOK_TEXT } from '../data/bestiary.js';
import { COUNTS, bookCounts, bookPercent, isEarned, rivalsMet } from '../js/honours.js';
import { titleOf } from '../js/legacy.js';
import { setTitle } from '../js/actions.js';
import { rivalKey } from '../js/nemesis.js';
import { RENOWN_TITLES } from '../data/legacy.js';
import { ARCS } from '../data/arcs.js';
import { STORIES as TALES } from '../data/stories.js';
import { FOES } from '../data/foes.js';
import { DRAGON_FORMS, dragonPixels } from '../js/ui/dragon-px.js';
import { foeCanvas, foeBitmap, firstCanvas } from '../js/ui/foes.js';
import { MONSTER_FORMS, KINDS as MONSTER_KINDS, formOf, sizeOf, monsterPixels } from '../js/ui/monster-px.js';
import { PROP_LOOKS, propPixels } from '../js/ui/prop-px.js';
import { VOWS, VOW_IDS, VOW_BY_ID } from '../data/vows.js';
import { breaks, sworn, vowsAllowed, vowKeeper, vowsKept } from '../js/vows.js';
import { wear } from '../js/actions.js';
import { STORY_BY_ID } from '../data/stories.js';
import { TREASURES, TREASURE_IN, RIDDLES, treasureRefs } from '../data/treasures.js';
import { KEEPSAKES, keepsakePixels, holePixels, mapPixels, HOLES } from '../js/ui/treasure-px.js';
import { LAYERS as BAKED_LAYERS } from '../data/sprite-layers.js';
import { CREDITS as ART_CREDITS } from '../data/credits.js';
import { layerKey as keyOfLayer } from '../js/layer-key.js';
import { craft } from '../js/actions.js';
import { partsOf, progressOf as progressNow } from '../js/honours.js';
import { craftOdds, craftChance, craftMean, craftGold, craftDust, craftBlocked, craftWaits, craftPiece, canCraft, slotShut, toBeat, atTop, toPass } from '../js/craft.js';
import { noteBest, waitsInBag } from '../js/loot.js';
import { CRAFT, CRAFT_TEXT } from '../data/town.js';
// A hero given gear by hand has found it too, as loading a save would have it (js/save.js `tidyHero`).
const known = (s) => { for (const i of [...Object.values(s.hero.gear), ...s.hero.bag]) if (i) noteBest(s.hero, i); return s; };
// A hero as they were before version 26 (crafting), to hold against an older save's: without what crafting added.
const before26 = (hero) => {
  const h = structuredClone(hero);
  delete h.best; delete h.craftDay;
  for (const i of [...Object.values(h.gear), ...h.bag]) if (i) delete i.crafted;
  for (const k of ['crafts', 'craft', 'craftDust']) delete h.stats[k];
  return h;
};

let failures = 0;
function check(ok, what) {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${what}`);
  if (!ok) failures += 1;
}
const same = (a, b) => JSON.stringify(toStored(a)) === JSON.stringify(toStored(b));
const fmt = (n) => n.toLocaleString('en-GB');
const an = (name) => (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name;
const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

const timed = (fn) => { const t = performance.now(); const out = fn(); return [out, performance.now() - t]; };

// ---------------------------------------------------------------------------------------------------------------
console.log('\n1. Overnight: a fresh hero, the game closed straight after creating them at 10 pm');
const races = Object.keys(RACES), classes = Object.keys(START_CLASSES);
const night = [];
for (const race of races) for (const cls of classes) {
  const out = {};
  for (const hours of [8, 9, 10]) {
    const save = fresh(race, cls, races.indexOf(race) * 10 + classes.indexOf(cls) + 1);
    const [r, ms] = timed(() => catchUp(save, NIGHT + hours * HOUR));
    out[hours] = { save, r, ms };
  }
  night.push({ race, cls, ...out });
}
console.log(`  ${pad('Hero', 22)}${lpad('Level', 6)}${lpad('Gold', 7)}${lpad('Finds', 7)}${lpad('Worn', 6)}  Where they camped`);
for (const n of night) {
  const s = n[9].save, h = s.hero;
  const worn = n[9].r.events.filter((e) => e.type === 'drop' && e.worn).length;
  console.log(`  ${pad(`${RACES[n.race].name} ${n.cls}`, 22)}${lpad(h.level, 6)}${lpad(fmt(h.gold), 7)}${lpad(h.stats.found, 7)}${lpad(worn, 6)}  ${ZONE_BY_ID[s.activity.zone].name}`);
}
check(night.every((n) => n[8].save.hero.level >= 5), 'every hero levels overnight: level 5 or more after 8 hours (the hero starts at 1)');
check(night.every((n) => n[8].save.activity.kind === 'camp' && n[8].save.hero.stats.questSeconds === SESSION),
  'the session ends after 8 hours, and the hero makes camp');
check(night.every((n) => n[9].save.hero.level === n[8].save.hero.level && n[10].save.hero.gold === n[8].save.hero.gold),
  '9 and 10 hours away give the same as 8 (the 8-hour session cap)');
check(night.every((n) => n[9].save.activity.zone === 'thornwood'), 'every hero moved on to Thornwood Edge by themselves at level 5');
const plain = night.find((n) => n.race === 'dwarf' && n.cls === 'squire');
const human = night.find((n) => n.race === 'human' && n.cls === 'squire');
console.log(`  A hero with no bonuses (Dwarf Squire) after 8, 9, 10 hours: level ${[8, 9, 10].map((h) => plain[h].save.hero.level).join(', ')}; gold ${[8, 9, 10].map((h) => fmt(plain[h].save.hero.gold)).join(', ')}`);
console.log(`  A Human (+10% XP) after 9 hours: level ${human[9].save.hero.level}, ${fmt(human[9].save.hero.gold)} gold`);
const story = awayStory(plain[9].save, plain[9].r.events, plain[9].r.written);
check(story.moments.length >= 3 && story.tally.to === plain[9].save.hero.level, `"While you were away" tells the night in ${story.moments.length} moments, with the levels gained`);

// ---------------------------------------------------------------------------------------------------------------
console.log('\n2. Catch-up time when the game opens (the whole gap in one call, as on the phone)');
const nightMs = night.map((n) => n[9].ms);
console.log(`  After 9 hours away: median ${median(nightMs).toFixed(1)} ms, slowest ${Math.max(...nightMs).toFixed(1)} ms (18 heroes)`);
{
  const day = fresh('human', 'squire');
  const [, dayMs] = timed(() => catchUp(day, NIGHT + 24 * HOUR));
  const month = fresh('elf', 'apprentice');
  const [, monthMs] = timed(() => catchUp(month, NIGHT + 30 * 24 * HOUR));
  console.log(`  After a day away: ${dayMs.toFixed(1)} ms. After a month away: ${monthMs.toFixed(1)} ms.`);
  check(Math.max(...nightMs, dayMs, monthMs) < 250, 'every catch-up takes under a quarter of a second');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n3. The same either way');
{
  const a = fresh('tiefling', 'scout', 99), b = fresh('tiefling', 'scout', 99);
  catchUp(a, NIGHT + 9 * HOUR); catchUp(b, NIGHT + 9 * HOUR);
  check(same(a, b), 'the same seed and the same choices give the same hero');

  for (const [race, cls] of [['dwarf', 'squire'], ['halfling', 'apprentice']]) {
    const jump = fresh(race, cls, 4242), ticks = fresh(race, cls, 4242);
    catchUp(jump, NIGHT + 9 * HOUR);
    for (let s = 1; s <= 9 * 3600; s++) catchUp(ticks, NIGHT + s * 1000);
    check(same(jump, ticks), `a night in one call equals the same night a second at a time (${RACES[race].name} ${cls}, 32,400 calls)`);
  }

  // Three days of a player coming and going at uneven times; each gap run in one call, or a second at a time.
  let x = 12345;
  const rand = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  const visits = [];
  for (let t = NIGHT; t < NIGHT + 72 * HOUR;) { t += Math.floor(1000 + rand() * 6 * HOUR); visits.push(t); }
  const one = fresh('orc', 'squire', 555), many = fresh('orc', 'squire', 555);
  play(one, visits);
  play(many, visits, { step: (s, t) => { while (s.clock + 1000 <= t) catchUp(s, s.clock + 1000); return catchUp(s, t); } });
  check(same(one, many), `three days of ${visits.length} visits at uneven times: one call per gap equals a second at a time`);

  // Level 60, where two zones open at once: the hero walks on to the Unmade Country and the Ossuary is told as opening.
  const road = fresh('elf', 'scout', 6060);
  while (road.hero.level < 59) {
    catchUp(road, road.clock + HOUR);
    if (road.activity.kind === 'camp') act(road, startQuest(road, road.activity.zone));
  }
  act(road, startQuest(road, road.activity.zone));
  const jump = structuredClone(road), ticks = structuredClone(road);
  catchUp(jump, jump.clock + SESSION * 1000);
  for (let t = 1; t <= SESSION; t++) catchUp(ticks, road.clock + t * 1000);
  check(jump.hero.level >= 60 && same(jump, ticks), `crossing level 60 in one call equals the same 8 hours a second at a time (level ${road.hero.level} to ${jump.hero.level})`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n4. The save string');
const career = fresh('human', 'apprentice', 2026);
const questingEvents = new Set(); // every kind of event the month's catching up returned (for the hard rules, 8)
play(career, visitsEvery(NIGHT, 12, 60), { onVisit: (r) => r.events.forEach((e) => questingEvents.add(e.type)) }); // a month, checked morning and evening
{
  const text = exportSave(career);
  const back = importSave(text);
  check(same(career, back), `a hero after a month (level ${career.hero.level}, ${fmt(career.hero.gold)} gold, ${career.chronicle.length} Chronicle lines) comes back identical from a ${fmt(text.length)}-character save string`);
  check(same(career, importSave(`  ${text.slice(0, 50)}\n${text.slice(50)}  `)), 'spaces and line breaks picked up while copying do no harm');
  const later = NIGHT + 31 * 24 * HOUR;
  const c2 = structuredClone(career);
  catchUp(c2, later); catchUp(back, later);
  check(same(c2, back), 'the loaded hero carries on exactly as the original would (the dice carry over)');
  check(same(career, migrate(JSON.parse(JSON.stringify(toStored(career))))), 'a stored save loads back identical');
  const throws = (fn) => { try { fn(); return ''; } catch (e) { return e.message; } };
  const junk = throws(() => importSave('hello'));
  check(junk.startsWith('That does not look like'), `junk is refused in plain words: "${junk}"`);
  const damaged = throws(() => importSave(text.slice(0, 200)));
  check(damaged.length > 0, `a cut-off string is refused: "${damaged}"`);
  const newer = throws(() => importSave(exportSave({ ...career, version: SAVE_VERSION + 1 })));
  check(newer.includes('newer version'), `a save from a newer version is refused: "${newer}"`);
  const bad = JSON.parse(JSON.stringify(toStored(career)));
  bad.hero.level = -5; bad.hero.gold = 'lots'; bad.hero.gear.helm = { ...bad.hero.gear.weapon }; delete bad.hero.stats; bad.extra = 1;
  const fixed = migrate(bad);
  check(fixed.hero.level === 1 && fixed.hero.gold === 0 && fixed.hero.gear.helm === null && fixed.hero.stats.found === 0 && !('extra' in fixed),
    'damaged values are put back to safe ones, missing fields filled in, unknown ones dropped');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n5. A month of play, checked morning and evening');
{
  const h = career.hero;
  const stray = unlisted(toStored(career));
  check(stray.length === 0, `every saved field is listed in FIELDS${stray.length ? `: unlisted ${stray.slice(0, 5).join(', ')}` : ''}`);
  check(h.bag.length <= BAG_SIZE, `the bag stays within ${BAG_SIZE} (${h.bag.length})`);
  check(career.chronicle.length <= CHRONICLE_MAX, `the Chronicle stays within ${CHRONICLE_MAX} lines (${career.chronicle.length}, ${career.chronicle.filter((l) => l.hl).length} highlights)`);
  check(h.xp < xpToNext(h.level), 'XP into the level is below what the level needs');
  // drops across many heroes and a month each
  const slots = new Set(), rarities = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const s = fresh(races[seed % races.length], classes[seed % classes.length], seed * 31);
    // every find counted from the events (since Phase 8, step 4 the Chronicle joins the ordinary ones into one line)
    play(s, visitsEvery(NIGHT, 12, 60), { step: (x, t) => { const out = catchUp(x, t); for (const e of out.events) if (e.type === 'drop') rarities.add(e.item.rarity); return out; } });
    for (const i of [...Object.values(s.hero.gear), ...s.hero.bag]) if (i) { slots.add(i.slot); rarities.add(i.rarity); }
  }
  check(SLOTS.every((sl) => slots.has(sl.id)), `pieces drop in all seven slots (${[...slots].join(', ')})`);
  const canDrop = RARITIES.map((_, r) => [1, 2, 3, 4, 5].some((t) => RARITY_WEIGHTS(t)[r] > 0));
  check(canDrop.every((can, r) => !can || rarities.has(r)), `every rarity questing can give has dropped: ${[...rarities].sort().map((r) => RARITIES[r].name).join(', ')} (Mythic comes only from the Forgotten Beyond)`);
  console.log(`  The month's hero: level ${h.level} in ${ZONE_BY_ID[career.activity.zone].name}, ${fmt(h.stats.gold)} gold earned, ${h.stats.found} finds, ${h.stats.sessions} sessions`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n6. Pacing (the agreed target, from the design doc: questing alone, no bonuses, levels 12, 25, 40 and 60 after about 16, 35, 74 and 143 hours, within 10%)');
{
  const { reached, save } = pacing(); // sessions back to back (tools/simulate.mjs), so the clock counts questing hours
  for (const [level, target] of PACING_MARKS) {
    const got = reached[level];
    check(got != null && Math.abs(got - target) / target <= 0.1, `level ${level} after ${got?.toFixed(1)} questing hours (doc: about ${target})`);
  }
  console.log(`  Other marks: level 5 at ${reached[5].toFixed(1)} h, 18 at ${reached[18].toFixed(1)} h, 30 at ${reached[30].toFixed(1)} h, 50 at ${reached[50].toFixed(1)} h.`);
  // the same hero, with a player who checks in morning and evening (two 8-hour sessions a day)
  const p = fresh('dwarf', 'squire', 77);
  const day = {};
  for (let v = 1; v <= 40 && !day[60]; v++) {
    play(p, [NIGHT + v * 12 * HOUR]);
    for (const L of [12, 25, 40, 60]) if (!day[L] && p.hero.level >= L) day[L] = Math.ceil(v / 2);
  }
  console.log(`  Checked morning and evening (16 hours of questing a day): level 12 by day ${day[12]}, 25 by day ${day[25]}, 40 by day ${day[40]}, 60 by day ${day[60]}.`);
  // Past 60 (doc, Pacing): each level costs more, ramping up as Realmwalker's did, so a month of morning and evening
  // play reaches about level 100.
  const plain = (L) => Math.round(100 * Math.pow(L, 1.9));
  const ramp = [[70, 1.075], [80, 1.15], [90, 1.439], [100, 1.755]];
  check(Array.from({ length: 60 }, (_, i) => i + 1).every((L) => xpToNext(L) === plain(L)) &&
    ramp.every(([L, m]) => Math.abs(xpToNext(L) / plain(L) - m) < 0.001),
    'levels 1 to 60 cost what they always did; past 60 each level costs more, as in Realmwalker (1.075 times at 70, 1.15 at 80, 1.44 at 90, 1.76 at 100)');
  // the middle of six heroes, one of each race (one hero alone swings a level or two with its finds and its encounters), who never
  // build the keep (Phase 7, step 3): this measures the curve; the keep's speed past 60 is reported by the simulator
  const months = [['dwarf', 'squire', 77], ['human', 'scout', 78], ['elf', 'apprentice', 79], ['orc', 'squire', 80], ['halfling', 'scout', 81], ['tiefling', 'apprentice', 82]]
    .map(([race, cls, sd]) => { const m = noKeep(fresh(race, cls, sd)); play(m, visitsEvery(NIGHT, 12, 60)); return m.hero.level; }).sort((x, y) => x - y);
  const midMonth = (months[2] + months[3]) / 2;
  check(Math.abs(midMonth - 100) <= 5, `a month of morning and evening play reaches level ${midMonth} in the middle of six heroes (${months.join(', ')}; doc: about 100)`);
  check(save.hero.seen.join() === ZONES.filter((z) => z.moveOn !== false).map((z) => z.id).join(),
    'the hero walked on to every zone by themselves, in order, and never to the Gilded Ossuary');
  check(save.activity.zone === 'unmade_country' && save.chronicle.some((l) => l.text.includes('the Gilded Ossuary opened')),
    'at level 60 the hero went on to the Unmade Country, and the Chronicle told that the Ossuary had opened');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n7. The road: zones and regions');
{
  const walk = ZONES.filter((z) => z.moveOn !== false);
  check(ZONES.every((z) => z.moveOn === false || z.goldPerHour * 20 === z.xpPerHour),
    'gold is one twentieth of XP in every zone (doc, Economy), except the Gilded Ossuary, the best gold and worst XP');
  check(walk.every((z, i) => i === 0 || (z.level > walk[i - 1].level && z.xpPerHour > walk[i - 1].xpPerHour && z.tier >= walk[i - 1].tier && z.dropChance >= walk[i - 1].dropChance)),
    'each zone the hero walks on to opens later and pays more XP, with drops at least as good, than the one before');
  const firsts = REGIONS.map((r) => Math.min(...ZONES.filter((z) => z.region === r.id).map((z) => z.level)));
  check(ZONES.every((z) => REGIONS.some((r) => r.id === z.region)) && firsts.every((l, i) => i === 0 || l > firsts[i - 1]),
    `every zone is in a region, and the regions open in order (levels ${firsts.join(', ')}; doc: 1, 30, 42, 52)`);
  const css = readFileSync(new URL('../css/backdrops.css', import.meta.url), 'utf8');
  const undrawn = ZONES.filter((z) => !css.includes(`.scene[data-bg='${z.backdrop}'] .bd::before {`)).map((z) => z.name);
  check(!undrawn.length && new Set(ZONES.map((z) => z.backdrop)).size === ZONES.length,
    `every zone has a scene of its own, drawn in css/backdrops.css${undrawn.length ? `: missing ${undrawn.join(', ')}` : ''}`);
  // The world map (data/map.js, Phase 3): every zone and place has a spot on the parchment, far enough from the others
  // for a fingertip (44 map units is 45 pixels or more on a 375-pixel phone), every run its small mark, and every region
  // its outline.
  const spots = [...ZONES.map((z) => ({ name: z.name, ...SPOTS[z.id] })), ...PLACES];
  const missing = [...ZONES.filter((z) => !SPOTS[z.id]), ...RUNS.filter((d) => !RUN_SPOTS[d.id])].map((z) => z.name);
  const outside = spots.filter((s) => !(s.x >= 22 && s.x <= MAP_W - 22 && s.y >= 22 && s.y <= MAP_H - 22)).map((s) => s.name);
  let closest = Infinity, pair = '';
  spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d < closest) { closest = d; pair = `${a.name} and ${b.name}`; }
  }));
  check(!missing.length && !outside.length && closest >= 44,
    `every zone, the town and the keep have a spot on the world map, inside its edge, at least 44 units apart (closest: ${pair}, ${closest.toFixed(0)}), and every run its mark${missing.length ? `; no spot: ${missing.join(', ')}` : ''}${outside.length ? `; too near the edge: ${outside.join(', ')}` : ''}`);
  // Each region's close-up (step 3, Rob's option C): every zone, run and place of the region a marker, inside the edge,
  // at least 44 units from every other (a fingertip), every name (a run's with its chance) clear of every other name
  // and marker and of the hero standing on any zone or run. Names are measured roughly: 5.3 units a letter.
  const CH = 5.3, box = (x0, x1, y0, y1, who) => ({ x0, x1, y0, y1, who });
  const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  const plain = (n) => n.replace(/^The /, '');
  const split = (n) => (n.length <= 14 ? [n] : (() => { const w = n.split(' '); let best = null; for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')]; const m = Math.max(...l.map((x) => x.length)); if (!best || m < best.m) best = { m, l }; } return best.l; })());
  const closeOut = [];
  let closeNear = Infinity, closePair = '';
  for (const r of REGIONS) {
    const c = CLOSE_UPS[r.id];
    if (!c) { closeOut.push(`${r.name} has no close-up`); continue; }
    const marks = [], names = [], heroes = [];
    for (const z of ZONES.filter((x) => x.region === r.id)) {
      const s = c.spots[z.id];
      if (!s) { closeOut.push(`${z.name} not in its close-up`); continue; }
      const w = plain(z.name).length * CH + 6, side = s.label ?? 'below';
      marks.push({ name: z.name, x: s.x, y: s.y, b: box(s.x - 12, s.x + 12, s.y - 12, s.y + 12, z.name) });
      names.push(side === 'below' ? box(s.x - w / 2, s.x + w / 2, s.y + 13, s.y + 25, z.name) : side === 'right' ? box(s.x + 13, s.x + 13 + w, s.y - 6, s.y + 6, z.name) : box(s.x - 13 - w, s.x - 13, s.y - 6, s.y + 6, z.name));
      heroes.push(box(s.x - 15, s.x + 15, s.y - 58, s.y, `the hero on ${z.name}`));
    }
    for (const d of RUNS.filter((x) => x.type !== 'chapter' && ZONE_BY_ID[x.zone].region === r.id)) {
      const s = c.runs[d.id];
      if (!s) { closeOut.push(`${d.name} not in its close-up`); continue; }
      const lines = split(plain(d.name)); lines[lines.length - 1] += ' 00%';
      const w = Math.max(...lines.map((l) => l.length)) * CH + 6, h = lines.length * 11 + 2, side = s.label ?? 'below';
      marks.push({ name: d.name, x: s.x, y: s.y, b: box(s.x - 12, s.x + 12, s.y - 15, s.y + 10, d.name) });
      names.push(side === 'below' ? box(s.x - w / 2, s.x + w / 2, s.y + 12, s.y + 12 + h, d.name) : side === 'right' ? box(s.x + 14, s.x + 14 + w, s.y - h / 2 - 2, s.y + h / 2 - 2, d.name) : box(s.x - 14 - w, s.x - 14, s.y - h / 2 - 2, s.y + h / 2 - 2, d.name));
      heroes.push(box(s.x - 15, s.x + 15, s.y - 58, s.y, `the hero at ${d.name}`));
    }
    for (const pl of PLACES.filter((p) => c.places[p.id])) {
      const s = c.places[pl.id], w = pl.name.length * CH + 6;
      marks.push({ name: pl.name, x: s.x, y: s.y, b: box(s.x - 15, s.x + 15, s.y - 15, s.y + 10, pl.name) });
      names.push(box(s.x - w / 2, s.x + w / 2, s.y + 12, s.y + 24, pl.name));
    }
    for (const m of marks) if (!(m.x >= 22 && m.x <= MAP_W - 22 && m.y >= 22 && m.y <= c.h - 16)) closeOut.push(`${m.name} too near the edge`);
    marks.forEach((a, i) => marks.slice(i + 1).forEach((b) => { const dd = Math.hypot(a.x - b.x, a.y - b.y); if (dd < closeNear) { closeNear = dd; closePair = `${a.name} and ${b.name}`; } }));
    names.forEach((n, i) => {
      for (const o of names.slice(i + 1)) if (hit(n, o)) closeOut.push(`the names of ${n.who} and ${o.who} overlap`);
      for (const m of marks) if (m.name !== n.who && hit(n, m.b)) closeOut.push(`the name of ${n.who} covers ${m.name}`);
      for (const hh of heroes) if (!hh.who.endsWith(n.who) && hit(n, hh)) closeOut.push(`the name of ${n.who} is under ${hh.who}`);
      if (n.x0 < 3 || n.x1 > MAP_W - 3 || n.y1 > c.h - 3) closeOut.push(`the name of ${n.who} runs off the edge`);
    });
    // The campaign's chapters (step 4): a scroll with "Chapter 3" and the chance beside it. Only the next chapter is
    // ever shown, so each is held to everything above, never to the other chapters.
    for (const d of CHAPTERS.filter((x) => ZONE_BY_ID[x.zone].region === r.id)) {
      const s = c.chapters?.[d.id];
      if (!s) { closeOut.push(`${d.name} not in its close-up`); continue; }
      const w = `Chapter ${d.chapter} 00%`.length * CH + 6, h = 13, side = s.label ?? 'below';
      const mb = box(s.x - 12, s.x + 12, s.y - 15, s.y + 12, d.name);
      const n = side === 'below' ? box(s.x - w / 2, s.x + w / 2, s.y + 12, s.y + 12 + h, d.name) : side === 'right' ? box(s.x + 14, s.x + 14 + w, s.y - h / 2 - 2, s.y + h / 2 - 2, d.name) : box(s.x - 14 - w, s.x - 14, s.y - h / 2 - 2, s.y + h / 2 - 2, d.name);
      const me = box(s.x - 15, s.x + 15, s.y - 58, s.y, `the hero at ${d.name}`);
      if (!(s.x >= 22 && s.x <= MAP_W - 22 && s.y >= 22 && s.y <= c.h - 16)) closeOut.push(`${d.name} too near the edge`);
      for (const m of marks) {
        const dd = Math.hypot(m.x - s.x, m.y - s.y);
        if (dd < closeNear) { closeNear = dd; closePair = `${m.name} and ${d.name}`; }
        if (hit(n, m.b)) closeOut.push(`the name of ${d.name} covers ${m.name}`);
      }
      for (const o of names) {
        if (hit(n, o)) closeOut.push(`the names of ${d.name} and ${o.who} overlap`);
        if (hit(o, mb)) closeOut.push(`the name of ${o.who} covers ${d.name}`);
        if (hit(o, me)) closeOut.push(`the name of ${o.who} is under the hero at ${d.name}`);
      }
      for (const hh of heroes) if (hit(n, hh)) closeOut.push(`the name of ${d.name} is under ${hh.who}`);
      if (n.x0 < 3 || n.x1 > MAP_W - 3 || n.y1 > c.h - 3) closeOut.push(`the name of ${d.name} runs off the edge`);
    }
    // The Nemesis (Phase 6, step 4): where they stand while last seen at each zone, their figure (its feet at the spot) and their
    // given name under it, the widest of them all. Only one is ever shown: held to every marker, name and chapter, and to the
    // hero on its own zone (the hero standing elsewhere is drawn over them).
    const wide = Math.max(...GIVEN.map((g) => g.length)) * CH + 6;
    for (const z of ZONES.filter((x) => x.region === r.id)) {
      const s = c.rivals?.[z.id];
      if (!s) { closeOut.push(`the rival has no spot at ${z.name}`); continue; }
      const who = `the rival at ${z.name}`, cy = s.y - 20;
      const fig = box(s.x - 11, s.x + 11, s.y - 44, s.y, who), n = box(s.x - wide / 2, s.x + wide / 2, s.y + 3, s.y + 15, who);
      const own = box(c.spots[z.id].x - 15, c.spots[z.id].x + 15, c.spots[z.id].y - 58, c.spots[z.id].y);
      const chapters = CHAPTERS.filter((x) => ZONE_BY_ID[x.zone].region === r.id).map((d) => ({ name: d.name, ...c.chapters[d.id] }));
      for (const m of [...marks, ...chapters]) {
        const dd = Math.hypot(m.x - s.x, m.y - cy);
        if (dd < closeNear) { closeNear = dd; closePair = `${m.name} and ${who}`; }
        if (hit(fig, m.b ?? box(m.x - 12, m.x + 12, m.y - 15, m.y + 12)) || hit(n, m.b ?? box(m.x - 12, m.x + 12, m.y - 15, m.y + 12))) closeOut.push(`${who} covers ${m.name}`);
      }
      for (const o of names) if (hit(fig, o) || hit(n, o)) closeOut.push(`${who} covers the name of ${o.who}`);
      if (hit(fig, own) || hit(n, own)) closeOut.push(`${who} is under the hero there`);
      if (n.x0 < 3 || n.x1 > MAP_W - 3 || n.y1 > c.h - 3 || fig.y0 < 3) closeOut.push(`${who} runs off the edge`);
    }
  }
  check(!closeOut.length && closeNear >= 44,
    `every region has a close-up with every zone, dungeon, raid, chapter, place, the Forgotten Beyond and the rival a marker inside its edge, at least 44 units apart (closest: ${closePair}, ${closeNear.toFixed(0)}), every name clear of the rest and of the hero${closeOut.length ? `; ${closeOut.slice(0, 3).join('; ')}` : ''}`);
  check(REGIONS.every((r) => REGION_MAP[r.id]?.area && REGION_MAP[r.id].title && REGION_MAP[r.id].lock) &&
    ZONES.every((z) => !SPOTS[z.id]?.spur || (SPOTS[SPOTS[z.id].spur] && !SPOTS[SPOTS[z.id].spur].spur)),
    'every region has its outline, name and padlock on the map, and every spur leaves from a zone on the road');
  check(ZONES.every((z) => z.tasks.length >= 5 && z.moments.length >= 2 && z.arrive.includes('{name}')),
    'every zone has its tasks, its story moments and its arrival line');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n8. Realmwalker\'s hard rules (design doc, The simulator and checks)');
{
  // Questing never injures on its own: everything catching up returned over a month of play is one of these.
  const SAFE = ['pay', 'level', 'drop', 'moment', 'arrive', 'moveOn', 'zoneOpens', 'sessionEnd', 'encounter', 'rivalMet', 'achievement']; // achievements are honours only (Phase 7, step 4); an encounter waits for the player; the Nemesis is met (Phase 6, step 4)
  const odd = [...questingEvents].filter((t) => !SAFE.includes(t));
  check(!odd.length && career.hero.injuries === 0 && career.hero.stats.hurt === 0,
    `questing never injures on its own: a month of questing returned only ${[...questingEvents].join(', ')}${odd.length ? `; unexpected: ${odd.join(', ')}` : ''}`);

  // Unbeaten bosses are never named: heroes who run dungeons twice a day for a month; every line the game writes
  // (the Chronicle and "While you were away") names a boss only once that boss has been beaten on the save, and
  // until then the game calls it by its veil.
  let lines = 0, named = 0, veiled = 0, mythicElsewhere = 0;
  const early = [];
  const BOSSED = RUNS.filter((d) => d.boss); // the Forgotten Beyond has no boss
  for (const [race, cls, sd, campaign] of [['halfling', 'scout', 1, false], ['human', 'apprentice', 2, true], ['dwarf', 'squire', 3, false], ['orc', 'scout', 4, true]]) {
    runnerCareer(race, cls, sd, {
      days: 30,
      campaign,
      onVisit(save, r) {
        const texts = [...r.written.map((w) => w.line.text), ...(r.action ? [] : awayStory(save, r.events, r.written).moments.map((m) => m.text))];
        const beatenNow = new Set(save.beaten);
        // a boss beaten in this very gap may be named in the lines from its fall on
        const fellAt = Object.fromEntries(r.events.filter((e) => e.type === 'runEnd' && e.first).map((e) => [e.run, e.at]));
        mythicElsewhere += r.events.filter((e) => e.type === 'drop' && e.item.rarity === RARITIES.length - 1).length;
        for (const d of BOSSED) {
          const ok = (t, at) => !t.includes(d.boss.name) || (beatenNow.has(d.id) && (fellAt[d.id] == null || at >= fellAt[d.id]));
          for (const w of r.written) if (!ok(w.line.text, w.line.at)) early.push(w.line.text);
          if (!r.action) for (const m of awayStory(save, r.events, r.written).moments) if (!ok(m.text, m.at)) early.push(m.text);
          if (!beatenNow.has(d.id) && bossLabel(save, d) !== d.boss.veil) early.push(`label: ${bossLabel(save, d)}`);
        }
        lines += texts.length;
        named += texts.filter((t) => BOSSED.some((d) => t.includes(d.boss.name))).length;
        veiled += texts.filter((t) => BOSSED.some((d) => t.includes(d.boss.veil))).length;
      },
    });
  }
  check(!early.length && named > 0 && veiled > 0 && BOSSED.every((d) => !d.boss.veil.includes(d.boss.name)),
    `unbeaten bosses are never named: four heroes, a month of dungeons, raids and (two of them) the campaign, ${fmt(lines)} lines told, ${named} naming a beaten boss and ${veiled} a veiled one${early.length ? `; named too soon: ${early[0]}` : ''}`);

  // Reductions stop at half: every race and class (the starting classes' perks and the evolved classes' bonuses), every run at every Ascended tier, every blessing and
  // approach, power from none to a hundred times what a run needs, with and without a Guard along at bond rank 5; every
  // rest, as it is and halved by the temple (begun now or part done), with and without a Mender along at rank 5.
  let lowInjury = Infinity, lowRest = Infinity;
  const ALL = [...RUNS.flatMap((d) => (canAscend(d) ? TIERS.map((t) => ascend(d, t)) : [d])), ...WORLD_RUNS, ascend(WORLD_RUNS.at(-1), 20)]; // the World Bosses (Phase 6, step 5)
  const team = (c) => ({ level: 60, hired: c ? [c] : [], companion: c, bond: c ? { [c]: BOND_HOURS[MOVE_AT] * 3600 } : {} });
  for (const race of Object.keys(RACE_BONUS)) for (const cls of Object.keys(CLASSES)) for (const d of ALL) for (const [guard, mender] of [[null, null], ['garrick', 'osric']]) {
    const hero = { race, cls, gear: {}, ...team(guard) };
    for (const power of [1, d.difficulty, d.difficulty * 3, d.difficulty * 100]) for (const b of [null, ...BLESSINGS]) for (const ap of APPROACH_IDS) lowInjury = Math.min(lowInjury, injuryMult(hero, d, power, b, ap));
    for (const injuries of [1, 2]) {
      const base = injuries === 2 ? REST_BOTH : REST_ONE, h = { ...hero, ...team(mender), injuries };
      lowRest = Math.min(lowRest, restSeconds(h, injuries) / base);
      for (const done of [0, 0.25, 0.5, 0.75]) {
        const whole = restSeconds(h, injuries), half = halving(h, { kind: 'rest', restFor: whole, elapsed: Math.round(whole * done) });
        if (half) lowRest = Math.min(lowRest, half.restFor / base);
      }
      const fresh = halving(h, { kind: 'quest' });
      if (fresh) lowRest = Math.min(lowRest, fresh.restFor / base);
    }
  }
  check(lowInjury >= FLOOR && lowRest >= FLOOR,
    `reductions stop at half (World Bosses too): over every race and all ${Object.keys(CLASSES).length} classes, the lowest injury chance is ${lowInjury.toFixed(2)} of its base (a Dwarf Shadowdancer going in Cautious, far stronger than the run, blessed with mending, Garrick along), the shortest rest ${lowRest.toFixed(2)} of its length (an Elf Cleric's with Osric along, halved at the temple)`);

  // Mythic weapons come from the Forgotten Beyond alone (doc), and only from an expedition that comes back whole: none
  // in the month of runs above (dungeons, raids and the campaign; the far regions' and Ascended tiers' finds included);
  // over 300 expeditions into the Beyond, every Mythic weapon came home with a hero who crossed every place.
  {
    let whole = 0, fell = 0, mythic = 0, wrong = 0;
    for (let n = 0; n < 300; n++) {
      const save = fresh('human', 'squire', 9000 + n);
      save.hero.level = 60;
      save.hero.gear.weapon = { ...save.hero.gear.weapon, power: 700 };
      act(save, startRun(save, BEYOND.id));
      const r = catchUp(save, save.clock + 7 * HOUR);
      const end = r.events.find((e) => e.type === 'runEnd');
      const found = r.events.filter((e) => e.type === 'drop' && e.item.rarity === RARITIES.length - 1);
      if (end.cleared) whole += 1; else fell += 1;
      mythic += found.length;
      if (found.length && (!end.cleared || found.length > 1 || !found[0].mythic || end.mythic?.id !== found[0].item.id)) wrong += 1;
      if (!end.cleared && found.length) wrong += 1;
    }
    check(mythicElsewhere === 0 && wrong === 0 && mythic > 0 && fell > 0,
      `Mythic weapons come from the Forgotten Beyond alone, and only from an expedition that comes back whole: none in the month of runs above; ${mythic} from ${whole} expeditions back whole, none from ${fell} that fell`);
  }

  // The last, only rebirth boons carrying power across rebirths, is checked with rebirth (section 24).
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n9. Runs (Phase 3): the dungeons and raids, the approaches, injuries, rest and the temple');
{
  // Each dungeon and raid at its target for the typical hero at its level (Rob's Phase 3 decisions; tools/simulate.mjs).
  const gear = gearSurvey();
  for (const d of RUNS) {
    const got = typicalOdds(gear, d), want = runTarget(d);
    check(Math.abs(got - want) <= RUN_SLACK, `${d.name} (${d.type}, level ${d.level}): ${(got * 100).toFixed(1)}% to clear for a typical hero at its level (target ${Math.round(want * 100)}%, within ${RUN_SLACK * 100} points)`);
  }
  // Each Ascended tier pays as a run of the level its difficulty matches (Rob, after step 5): the levels in
  // data/dungeons.js are the ones the simulator works out from the runs as they are now.
  {
    const pays = tunePays(gear);
    const off = Object.entries(pays).filter(([id, l]) => JSON.stringify(RUN_BY_ID[id].paysLike) !== JSON.stringify(l));
    check(!off.length, `every Ascended tier pays as the level its difficulty matches, as the simulator works it out now (the Drowned Chapel's ${RUN_BY_ID.drowned_chapel.paysLike.join(', ')}; the Sunken Court's ${RUN_BY_ID.sunken_court.paysLike.join(', ')})` +
      (off.length ? `; ${off.map(([id, l]) => `${id} should be ${l.join(', ')}`).join('; ')} (copy them in with node tools/simulate.mjs tune)` : ''));
  }
  // The approaches pay the same an hour, rest included (doc, The approach setting), with less loot going in Cautious
  // and more going in Bold, as the doc's table has it.
  {
    let widest = 0, at = '';
    const wrong = [];
    for (const d of RUNS.filter((x) => !isEndless(x))) { // the Forgotten Beyond has no approach
      const steady = typicalHourly(gear, d, 'steady').perHour;
      for (const id of ['cautious', 'bold']) {
        const off = typicalHourly(gear, d, id).perHour / steady - 1;
        if (Math.abs(off) > Math.abs(widest)) { widest = off; at = `${APPROACHES[id].name} in ${d.name}`; }
      }
      if (!(d.loot.cautious < 1 && d.loot.bold > 1)) wrong.push(d.name);
    }
    check(Math.abs(widest) <= 0.03 && !wrong.length,
      `every run pays the same an hour going in Cautious, Steady or Bold once rest is counted, within 3% (widest: ${at}, ${(widest * 100).toFixed(1)}%); Cautious always brings less loot, Bold more${wrong.length ? `; not so in ${wrong.join(', ')}` : ''}`);
  }

  // A hero of `level` in plain starting gear, sent into a run. `injuries` already carried.
  const runner = (race, cls, seed, id, level, injuries = 0) => {
    const save = fresh(race, cls, seed);
    save.hero.level = level;
    save.hero.injuries = injuries;
    act(save, startRun(save, id));
    return save;
  };
  // One go against a second at a time, over nine hours: the run, then a rest if badly hurt, then questing, then camp.
  const both = (save) => {
    const jump = structuredClone(save), ticks = structuredClone(save);
    const r = catchUp(jump, save.clock + 9 * HOUR);
    for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, save.clock + t * 1000);
    return { same: same(jump, ticks), events: r.events, jump };
  };
  // A clear: a strong hero in the Drowned Chapel.
  {
    const save = runner('elf', 'apprentice', 11, 'drowned_chapel', 36);
    const { same: ok, events } = both(save);
    const end = events.find((e) => e.type === 'runEnd');
    check(ok && end?.cleared && events.some((e) => e.type === 'questOn') && events.at(-1).type === 'sessionEnd',
      `a cleared run, then questing for the rest of the eight hours, then camp: one call equals a second at a time (${events.filter((e) => e.type === 'room').length} rooms, the boss, ${events.filter((e) => e.type === 'drop').length} finds)`);
  }
  // A failure, a second injury and the rest it forces: a weak hero already hurt, in the Cinder Maw.
  {
    let found = null;
    for (let seed = 1; seed < 200 && !found; seed++) {
      const save = runner('human', 'squire', seed, 'cinder_maw', 28, 1);
      const probe = structuredClone(save);
      const r = catchUp(probe, probe.clock + 9 * HOUR);
      if (r.events.some((e) => e.type === 'restStart' && e.forced)) found = save;
    }
    const { same: ok, events, jump } = found ? both(found) : { same: false, events: [] };
    const healed = events.find((e) => e.type === 'healed');
    check(ok && healed && jump.hero.injuries === 0,
      `a failed run, a second injury, six hours of rest, then questing: one call equals a second at a time, and the hero is whole again`);
  }
  // Halfling luck: a failed room rolled again.
  {
    let found = null;
    for (let seed = 1; seed < 400 && !found; seed++) {
      const save = runner('halfling', 'scout', seed, 'gallows_hill', 12);
      const probe = structuredClone(save);
      if (catchUp(probe, probe.clock + 2 * HOUR).events.some((e) => e.type === 'luck' && e.saved)) found = save;
    }
    const { same: ok, events } = found ? both(found) : { same: false, events: [] };
    check(ok && events.filter((e) => e.type === 'luck').length === 1, 'Halfling luck saves a failed room once a run: one call equals a second at a time');
  }
  // A raid, gone into Bold: the Sunken Court for a hero at its level, over ten hours.
  {
    const save = runner('orc', 'apprentice', 9, 'sunken_court', 20);
    const bold = fresh('orc', 'apprentice', 9);
    bold.hero.level = 20;
    act(bold, startRun(bold, 'sunken_court', 'bold'));
    const jump = structuredClone(bold), ticks = structuredClone(bold);
    const r = catchUp(jump, bold.clock + 10 * HOUR);
    for (let t = 1; t <= 10 * 3600; t++) catchUp(ticks, bold.clock + t * 1000);
    const end = r.events.find((e) => e.type === 'runEnd');
    check(same(jump, ticks) && end && bold.activity.approach === 'bold' && bold.approach === 'bold' &&
      Math.abs(bold.activity.share * (RUN_BY_ID.sunken_court.rooms.length + 2) - runSeconds(RUN_BY_ID.sunken_court, bold.activity.power, 'bold')) < 1 &&
      runSeconds(RUN_BY_ID.sunken_court, save.activity.power, 'bold') < runSeconds(RUN_BY_ID.sunken_court, save.activity.power),
      `a raid gone into Bold (the Sunken Court, ${end?.cleared ? 'cleared' : 'failed'}): one call equals a second at a time, it runs shorter, and the next run card starts on Bold`);
  }
  // The temple: healing at once costs twice the best open zone's gold over the rest it saves; halving costs the same for
  // the time it saves; neither is sold during a run or to a hero who cannot pay; a rest halved in the middle comes out
  // the same in one call as a second at a time.
  {
    const save = fresh('human', 'squire', 21);
    save.hero.level = 20;
    save.hero.injuries = 1;
    save.hero.gold = 0;
    const want = Math.ceil((TITHE * bestZone(save.hero).goldPerHour * REST_ONE) / 3600);
    const broke = tithe(save);
    save.hero.gold = 100000;
    const price = healPrice(save.hero, save.activity);
    const ev = tithe(save);
    check(!broke.length && price === want && ev[0]?.type === 'tithe' && ev[0].gold === want && save.hero.injuries === 0 && save.hero.gold === 100000 - want && save.hero.stats.temple === want,
      `the temple heals at once for twice a four-hour rest's gold in the best zone open (${fmt(want)} gold at level 20), and not for a hero who cannot pay`);
    const two = fresh('elf', 'apprentice', 22);
    two.hero.level = 20; two.hero.injuries = 2; two.hero.gold = 100000;
    act(two, startRest(two));
    catchUp(two, two.clock + HOUR);
    const plan = halving(two.hero, two.activity);
    const left = two.activity.restFor - two.activity.elapsed;
    const ev2 = halveRest(two);
    const jump = structuredClone(two), ticks = structuredClone(two);
    const r = catchUp(jump, two.clock + 6 * HOUR);
    for (let t = 1; t <= 6 * 3600; t++) catchUp(ticks, two.clock + t * 1000);
    const healed = r.events.find((e) => e.type === 'healed');
    check(ev2[0]?.type === 'halve' && plan.saved === Math.round(left / 2) && two.activity.restFor === plan.restFor && same(jump, ticks) && healed?.healed === 2 && jump.hero.injuries === 0 &&
      (healed.at - two.clock) / 1000 === plan.restFor - two.activity.elapsed,
      `halving a six-hour rest an hour in saves half of what is left (${(plan.saved / 3600).toFixed(1)} hours, ${fmt(plan.price)} gold), heals both injuries at its end, and one call equals a second at a time`);
    const inRun = fresh('dwarf', 'squire', 23);
    inRun.hero.level = 20; inRun.hero.injuries = 1; inRun.hero.gold = 100000;
    act(inRun, startRun(inRun, 'drowned_chapel'));
    check(!tithe(inRun).length && !halveRest(inRun).length && inRun.hero.gold === 100000, 'the temple sells nothing while the hero is in a run');
  }
  // A run under way survives the save string and carries on the same.
  {
    const save = runner('tiefling', 'scout', 5, 'gallows_hill', 22);
    catchUp(save, save.clock + 4 * 60 * 1000);
    const back = importSave(exportSave(save));
    const a = structuredClone(save);
    catchUp(a, save.clock + 9 * HOUR); catchUp(back, save.clock + 9 * HOUR);
    check(save.activity.kind === 'run' && same(a, back), 'a run under way comes back identical from the save string and carries on the same');
  }
  // What a run costs and pays as the player sees it.
  {
    const save = fresh('dwarf', 'squire', 3);
    save.hero.level = 18;
    const d = RUN_BY_ID.drowned_chapel;
    check(save.hero.injuries === 0 && !startRest(save).length, 'an unhurt hero has nothing to rest for');
    save.hero.injuries = 2;
    check(!startRun(save, d.id).length && save.activity.kind !== 'run', 'a hero with two injuries cannot go into a run until rested');
    const ev = startRest(save);
    check(ev[0]?.type === 'restStart' && ev[0].secs === REST_BOTH, 'resting with two injuries takes six hours; with one, four');
    check(runPower(save.hero) === 10 + 5 * 18 + Object.values(save.hero.gear).filter(Boolean).reduce((a, i) => a + i.power, 0),
      'power is 10 + 5 x level + everything worn');
    save.hero.injuries = 0;
    check(clearChance({ ...save.hero, race: 'halfling' }, d) > clearChance(save.hero, d), 'a Halfling\'s luck shows in the chance the run card gives');
  }

  // A save from version 1 (before runs) loads: the hero comes across unhurt and carries on. (Gear is compared without the
  // properties version 8 adds.)
  // the fields later versions add to a piece (the property; the smith's base, upgrades and reforging) left out
  const bareGear = (g) => JSON.stringify(Object.values(g).map((i) => i && Object.fromEntries(Object.entries(i).filter(([k]) => !['prop', 'base', 'up', 'reforged', 'sealed', 'veil', 'set', 'trophy', 'crafted'].includes(k)))));
  {
    const v1 = JSON.parse(readFileSync(new URL('./fixtures/save-v1.json', import.meta.url), 'utf8'));
    const save = migrate(v1);
    const kept = ['name', 'race', 'cls', 'level', 'xp', 'gold'].every((k) => save.hero[k] === v1.hero[k]) &&
      bareGear(save.hero.gear) === bareGear(v1.hero.gear) && save.activity.zone === v1.activity.zone && save.activity.kind === v1.activity.kind &&
      save.chronicle.length === v1.chronicle.length;
    const later = structuredClone(save);
    catchUp(later, later.clock + 24 * HOUR);
    check(v1.version === 1 && save.version === SAVE_VERSION && kept && save.hero.injuries === 0 && save.hero.renown === 0 && save.beaten.length === 0 &&
      unlisted(toStored(later)).length === 0,
      `a version-1 save (a level-${v1.hero.level} ${v1.hero.race} ${v1.hero.cls} questing in ${ZONE_BY_ID[v1.activity.zone].name}) loads as version ${SAVE_VERSION}: the same hero, unhurt, carrying on`);
  }
  // A save from version 2 (Phase 3, step 2), made in the middle of a dungeon, loads: the run goes on as Steady.
  {
    const v2 = JSON.parse(readFileSync(new URL('./fixtures/save-v2.json', import.meta.url), 'utf8'));
    const save = migrate(v2);
    const kept = ['name', 'race', 'cls', 'level', 'xp', 'gold', 'injuries', 'renown'].every((k) => save.hero[k] === v2.hero[k]) &&
      bareGear(save.hero.gear) === bareGear(v2.hero.gear) && JSON.stringify(save.beaten) === JSON.stringify(v2.beaten) &&
      ['kind', 'zone', 'run', 'room', 'elapsed', 'share', 'power'].every((k) => JSON.stringify(save.activity[k]) === JSON.stringify(v2.activity[k]));
    const later = structuredClone(save);
    const r = catchUp(later, later.clock + 10 * HOUR);
    check(v2.version === 2 && save.version === SAVE_VERSION && kept && save.activity.approach === 'steady' && save.approach === 'steady' && save.hero.stats.temple === 0 &&
      r.events.some((e) => e.type === 'runEnd') && unlisted(toStored(later)).length === 0,
      `a version-2 save (a level-${v2.hero.level} ${v2.hero.race} ${v2.hero.cls} in ${RUN_BY_ID[v2.activity.run].name}) loads as version ${SAVE_VERSION}: the run goes on as Steady and ends`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n10. The campaign (Phase 3, step 4): the Footprints North');
{
  // Each chapter's words: only the hero's name to fill in, every speaker one of the people of the story, the rooms of
  // the kinds a run has, a foe for each of its traits, its zone's level or later.
  const bad = [];
  for (const d of CHAPTERS) {
    const texts = [d.blurb, ...d.intro.map((x) => x[1]), ...d.outro.map((x) => x[1]), ...d.rooms.map((r) => r.text)];
    for (const t of texts) if ((t.match(/\{(\w+)\}/g) ?? []).some((m) => m !== '{name}')) bad.push(`${d.name}: ${t}`);
    for (const [who] of [...d.intro, ...d.outro]) if (who && !CAST[who]) bad.push(`${d.name}: nobody called ${who}`);
    if (d.escort && !CAST[d.escort]) bad.push(`${d.name}: no escort ${d.escort}`);
    if (!d.rooms.every((r) => ['fight', 'trap', 'treasure', 'shrine'].includes(r.kind))) bad.push(`${d.name}: a room of no kind`);
    if (!d.traits.every((t) => d.foes[t])) bad.push(`${d.name}: a trait with no foe`);
    if (d.level < ZONE_BY_ID[d.zone].level) bad.push(`${d.name}: before its zone opens`);
    if (d.boss.veil.includes(d.boss.name) || texts.some((t) => t.includes(d.boss.name))) bad.push(`${d.name}: its boss named before beaten`);
  }
  // From Phase 8, step 3 (the story rewritten, as tools/footprints-words.mjs checked it before it went in): every line fits its card, and no
  // chapter names its own climax or a later one before that climax is beaten (the Draughtsman is his trade; his name waits for the end).
  const LATER = ['Tobin', 'Hindmost', 'Ansel', 'Sentinel', 'Antlered', 'Gatherer', 'Eraser', 'reflection of', 'Wrenna', 'Edric'];
  CHAPTERS.forEach((d, i) => {
    if (d.blurb.length > 170) bad.push(`${d.name}: its blurb is ${d.blurb.length} letters`);
    for (const [, t] of [...d.intro, ...d.outro]) { if (t.length > 165) bad.push(`${d.name}: a line of ${t.length}`); if (t.includes('{')) bad.push(`${d.name}: a name in a spoken line`); }
    for (const r of d.rooms) if (r.text.length > 160) bad.push(`${d.name}: a scene of ${r.text.length}`);
    const before = [d.blurb, ...d.intro.map((l) => l[1]), ...d.rooms.map((r) => r.text)].join('\n'), after = d.outro.map((l) => l[1]).join('\n');
    CHAPTERS.forEach((c, j) => { for (const n of [c.boss.name, LATER[j]]) if ((j >= i && before.includes(n)) || (j > i && after.includes(n))) bad.push(`${d.name}: names ${n} too soon`); });
  });
  const levels = CHAPTERS.map((d) => d.level).join(', ');
  check(!bad.length && CHAPTERS.length === 10 && CHAPTERS.every((d, i) => d.chapter === i + 1 && d.minutes >= 20 && d.minutes <= 90 && d.drops >= 2 && d.drops <= 4) &&
    levels === '1, 8, 16, 30, 34, 38, 42, 47, 56, 60',
    `ten chapters at levels ${levels}, 20 to 90 minutes, 2 to 4 finds; every line names only the hero, every speaker is one of the ${Object.keys(CAST).length} people of the story${bad.length ? `; ${bad[0]}` : ''}`);

  // The chapters open one after another, each at its level, and a told chapter is never played again.
  {
    const save = fresh('human', 'squire', 31);
    const h = save.hero;
    h.level = 60;
    const why = (id) => runBlocked(save, RUN_BY_ID[id]);
    const first = [why('ch1'), why('ch2'), why('ch10'), chapterState(h, RUN_BY_ID.ch1), nextChapter(h)?.id];
    h.chapters = 1;
    const second = [why('ch1'), why('ch2'), chapterState(h, RUN_BY_ID.ch1), chapterState(h, RUN_BY_ID.ch2), chapterState(h, RUN_BY_ID.ch3)];
    h.level = 7;
    const low = why('ch2');
    h.level = 60; h.chapters = 10;
    check(first[0] === null && first[1] === 'Chapter 1 comes first.' && first[2] === 'Chapter 9 comes first.' && first[3] === 'next' && first[4] === 'ch1' &&
      second[0] === 'This chapter is told.' && second[1] === null && second.slice(2).join() === 'done,next,later' && low === 'Opens at level 8.' &&
      campaignDone(h) && nextChapter(h) === null && !startRun(save, 'ch10').length && CHAPTERS.every((d) => why(d.id) === 'This chapter is told.'),
      'the chapters open one after another, each at its level; a told chapter is never played again, and the campaign ends after the tenth');
  }

  // A chapter told, and one that goes wrong: caught up in one call, each equals the same a second at a time. Telling it
  // moves the campaign on and keeps its ending to show; going wrong keeps what was banked and the chapter open.
  {
    const into = (seed, level) => {
      const save = fresh('elf', 'scout', seed);
      save.hero.level = level;
      save.hero.chapters = 3;
      act(save, startRun(save, 'ch4'));
      return save;
    };
    const clearSeed = [...Array(40).keys()].find((n) => { const sv = into(500 + n, 60); catchUp(sv, sv.clock + 2 * HOUR); return sv.hero.chapters === 4; });
    const failSeed = [...Array(40).keys()].find((n) => { const sv = into(600 + n, 30); catchUp(sv, sv.clock + 2 * HOUR); return sv.hero.chapters === 3; });
    const told = into(500 + clearSeed, 60);
    const a = (() => { const jump = structuredClone(told), ticks = structuredClone(told); const r = catchUp(jump, told.clock + 9 * HOUR);
      for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, told.clock + t * 1000); return { ok: same(jump, ticks), r, jump }; })();
    const lines = a.r.written.map((w) => w.line);
    const end = a.r.events.find((e) => e.type === 'chapterDone');
    check(a.ok && a.jump.hero.chapters === 4 && a.jump.hero.ending === 4 && end?.chapter === 4 && a.jump.beaten.includes('ch4') &&
      lines.filter((l) => l.k === 'chapter').length >= RUN_BY_ID.ch4.rooms.length + 1 && lines.some((l) => l.text.includes(RUN_BY_ID.ch4.rooms[0].text.replace('{name}', told.hero.name))) &&
      a.r.events.at(-1).type === 'sessionEnd',
      `chapter 4 told: one call equals a second at a time, the campaign moves on to chapter 5, its scenes are in the Chronicle (${lines.filter((l) => l.k === 'chapter').length} lines), and its ending waits to be shown`);
    const after = structuredClone(a.jump);
    seenEnding(after);
    check(after.hero.ending === 0 && after.hero.chapters === 4 && migrate({ ...structuredClone(a.jump), hero: { ...structuredClone(a.jump.hero), ending: 7 } }).hero.ending === 0,
      'once its ending is shown it is not shown again, and a save can never hold the ending of a chapter not yet told');
    const lost = into(600 + failSeed, 30);
    const jump = structuredClone(lost), ticks = structuredClone(lost);
    const r = catchUp(jump, lost.clock + 9 * HOUR);
    for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, lost.clock + t * 1000);
    const fell = r.events.find((e) => e.type === 'runEnd');
    check(same(jump, ticks) && fell && !fell.cleared && jump.hero.chapters === 3 && jump.hero.ending === 0 && !r.events.some((e) => e.type === 'chapterDone') &&
      chapterState(jump.hero, RUN_BY_ID.ch4) === 'next',
      `chapter 4 gone wrong (a hero at level 30 in starting gear): one call equals a second at a time, chapter 4 can be tried again`);
  }

  // Careers that follow the story (the morning-and-evening player: the next chapter whenever it is open, else the
  // newest dungeon or raid). Each tells all ten chapters, the Chronicle closes the tale, and no chapter's scenes or
  // ending are told before the hero reaches them.
  {
    const heroes = [['human', 'squire', 1], ['halfling', 'scout', 2], ['elf', 'apprentice', 3], ['tiefling', 'squire', 4], ['orc', 'apprentice', 5], ['dwarf', 'scout', 6]];
    const early = [];
    const results = heroes.map(([race, cls, sd]) => {
      const started = {}, toldAt = {};
      let closed = false;
      const c = runnerCareer(race, cls, sd, {
        campaign: true,
        onVisit(save, r) {
          for (const e of r.events) {
            if (e.type === 'runStart' && RUN_BY_ID[e.run].type === 'chapter') started[e.run] ??= e.at;
            if (e.type === 'chapterDone') toldAt[e.run] ??= e.at;
            if (e.type === 'campaignDone') closed = true;
          }
          for (const { line } of r.written) for (const d of CHAPTERS) {
            const fillName = (t) => t.replace(/\{name\}/g, save.hero.name);
            if (d.rooms.some((x) => line.text === fillName(x.text)) && !(started[d.id] <= line.at)) early.push(`${d.name}: ${line.text}`);
            if (d.outro.some(([, t]) => line.text.includes(fillName(t))) && !(toldAt[d.id] <= line.at)) early.push(`${d.name}: ${line.text}`);
          }
        },
      });
      return { ...c, closed };
    });
    const days = results.map((c) => c.told.ch10);
    const tries = results.map((c) => Object.values(c.tries).reduce((x, y) => x + y, 0));
    check(results.every((c) => c.chapters === 10 && c.closed && c.save.chronicle.some((l) => l.text === CAMPAIGN.told)) && !early.length,
      `six heroes who follow the story tell all ten chapters (in ${Math.min(...tries)} to ${Math.max(...tries)} tries, by day ${Math.min(...days).toFixed(1)} to ${Math.max(...days).toFixed(1)}), and no chapter is told before it is reached${early.length ? `; too soon: ${early[0]}` : ''}`);
  }

  // Every kind of Chronicle line keeps its kind through the save string (a raid's banner was lost on loading before
  // version 4), and a save from version 3, made in the middle of a raid, loads.
  {
    const save = fresh('human', 'squire', 41);
    const kinds = ['story', 'road', 'level', 'find', 'trade', 'run', 'raid', 'chapter', 'beyond', 'hurt'];
    save.chronicle = kinds.map((k, i) => ({ at: save.clock + i, k, text: `A ${k} line.` }));
    const back = importSave(exportSave(save));
    check(back.chronicle.map((l) => l.k).join() === kinds.join(), `every kind of Chronicle line keeps its kind through the save string (${kinds.join(', ')})`);
    const v3 = JSON.parse(readFileSync(new URL('./fixtures/save-v3.json', import.meta.url), 'utf8'));
    const up = migrate(v3);
    const kept = ['name', 'race', 'cls', 'level', 'xp', 'gold', 'injuries', 'renown'].every((k) => up.hero[k] === v3.hero[k]) && up.hero.stats.temple === v3.hero.stats.temple &&
      ['kind', 'run', 'room', 'approach'].every((k) => up.activity[k] === v3.activity[k]) && up.chronicle.filter((l) => l.k === 'raid').length === v3.chronicle.filter((l) => l.k === 'raid').length;
    const later = structuredClone(up);
    const r = catchUp(later, later.clock + 10 * HOUR);
    check(v3.version === 3 && up.version === SAVE_VERSION && kept && up.hero.chapters === 0 && up.hero.ending === 0 && nextChapter(up.hero)?.id === 'ch1' &&
      r.events.some((e) => e.type === 'runEnd') && unlisted(toStored(later)).length === 0,
      `a version-3 save (a level-${v3.hero.level} ${v3.hero.race} ${v3.hero.cls} in ${RUN_BY_ID[v3.activity.run].name}, going ${APPROACHES[v3.activity.approach].name}) loads as version ${SAVE_VERSION}: its raid lines keep their banner, the campaign starts at chapter 1, the raid goes on`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n11. Step 5: the far regions\' dungeons and raids, the Ascended tiers, the Forgotten Beyond');
{
  // The far regions (Rob's Phase 3 decisions): two or three dungeons and one raid each; the Frostbound Vault opens the
  // Frostmarch at level 30; the Shattered Throne and the Shattered Vigil are the Threshold's finale at 60. Every dungeon
  // and raid has its interior and feature drawn (six templates), a foe for each trait it may meet (an Ascended tier's
  // too) and three deeper rooms for the Ascended tiers.
  const css = readFileSync(new URL('../css/runs.css', import.meta.url), 'utf8');
  const TEMPLATES = ['crypt', 'cave', 'fortress', 'chapel', 'fire', 'vault'];
  const bad = [];
  const count = (r, type) => RUNS.filter((d) => d.type === type && ZONE_BY_ID[d.zone].region === r.id).length;
  for (const r of REGIONS.filter((x) => x.id !== 'old_realm')) if (count(r, 'dungeon') < 2 || count(r, 'dungeon') > 3 || count(r, 'raid') !== 1) bad.push(`${r.name}: ${count(r, 'dungeon')} dungeons, ${count(r, 'raid')} raids`);
  for (const d of RUNS.filter(canAscend)) {
    if (!TEMPLATES.includes(d.look.template) || !css.includes(`[data-tpl='${d.look.template}']`)) bad.push(`${d.name}: no interior ${d.look.template}`);
    if (!css.includes(`[data-feature='${d.look.feature}']`)) bad.push(`${d.name}: its feature (${d.look.feature}) is not drawn`);
    for (const t of new Set([...d.traits, ...(d.ascendTrait ? [d.ascendTrait] : [])])) if (!d.foes[t]) bad.push(`${d.name}: no foe for ${t}`);
    if (d.deeper?.length !== 3) bad.push(`${d.name}: not three deeper rooms`);
    if (d.traits.length === 1 && !d.ascendTrait) bad.push(`${d.name}: one trait, and none to add at Ascended I`);
    if (d.level < ZONE_BY_ID[d.zone].level) bad.push(`${d.name}: before its zone opens`);
  }
  const frost = RUNS.filter((d) => ZONE_BY_ID[d.zone].region === 'frostmarch' && d.type !== 'chapter');
  const vault = RUN_BY_ID.frostbound_vault, throne = RUN_BY_ID.shattered_throne, vigil = RUN_BY_ID.shattered_vigil;
  check(!bad.length && vault.level === 30 && frost.every((d) => d.level >= vault.level) && throne.level === 60 && vigil.level === 60 &&
    ZONE_BY_ID[throne.zone].region === 'threshold' && ZONE_BY_ID[vigil.zone].region === 'threshold' && vigil.type === 'raid',
    `the far regions: ${REGIONS.filter((x) => x.id !== 'old_realm').map((r) => `${r.name} ${count(r, 'dungeon')} dungeons and ${count(r, 'raid')} raid`).join(', ')}; the Frostbound Vault opens the Frostmarch at 30, the Shattered Throne and the Shattered Vigil close the Threshold at 60; every interior and feature drawn, a foe for every trait, three deeper rooms each${bad.length ? `; ${bad[0]}` : ''}`);

  // The Ascended tiers: Realmwalker's numbers (difficulty 1.4, 2, 2.8; renown 1.5, 2, 3; finds a tier, two, three
  // better; injury 1.25, 1.5, 1.8), paid as a run of its kind at the level the tier matches, for its own length (Rob,
  // after step 5), a room deeper for each tier, a second trait at the first for a one-trait run; none for the campaign or
  // the Beyond. Each tier opens once the tier before it is cleared.
  {
    const d = RUN_BY_ID.drowned_chapel, crypt = RUN_BY_ID.ashen_crypt;
    // what a run of its kind pays at level L for this length: its rate times the best zone's questing XP an hour there
    const like = (x, L) => { const xp = PAY_RATE[x.type] * bestZone({ level: L }).xpPerHour * (x.minutes / 60); return { xp: Math.round(xp), gold: Math.round(xp / 20) }; };
    const numbers = RUNS.filter(canAscend).every((b) => TIERS.slice(1).every((t) => {
      const A = ASCENDED[t], up = ascend(b, t), L = b.paysLike[t - 1], pay = runPay(up), as = like(up, L);
      return up.id === b.id && up.difficulty === b.difficulty * A.difficulty && up.rooms.length === b.rooms.length + t && up.tier === b.tier + A.tier &&
        up.renownMult === A.renown && up.injury === A.injury && up.payLevel === L && L >= b.level && L <= 60 && (t === 1 || L >= b.paysLike[t - 2]) &&
        pay.xp === as.xp && pay.gold === as.gold && pay.renown === renownFor(up) && up.boss === b.boss && up.name === `${b.name}, ${A.name}`;
    }));
    const save = fresh('human', 'squire', 51);
    save.hero.level = 40;
    const why = (t, x = d) => runBlocked(save, x, t);
    const before = [why(1), why(2), why(3)];
    save.hero.ascents.drowned_chapel = 2;
    const after = [why(1), why(2), why(3)];
    check(numbers && crypt.traits.length === 1 && ascend(crypt, 1).traits.length === 2 && ascend(BEYOND, 2) === BEYOND && ascend(RUN_BY_ID.ch3, 1) === RUN_BY_ID.ch3 &&
      before.join('|') === 'Clear it first.|Clear Ascended I first.|Clear Ascended II first.' && after[0] === null && after[1] === null && after[2] === 'Clear Ascended II first.' &&
      why(1, BEYOND) === 'No Ascended tiers here.' && why(1, RUN_BY_ID.ch1) === 'No Ascended tiers here.' && !startRun(save, 'drowned_chapel', 'steady', 3).length,
      `the Ascended tiers: Realmwalker's numbers (${TIERS.slice(1).map((t) => `${ASCENDED[t].name} ${ASCENDED[t].difficulty} times as hard, ${ASCENDED[t].renown} times the renown`).join('; ')}), each paid as a run of its kind at the level it matches (never below the run's own, never past 60, rising tier by tier; the Drowned Chapel's Ascended II ${fmt(runPay(ascend(d, 2)).xp)} XP, as a level-${d.paysLike[1]} dungeon of its length), a room deeper each, a second trait for the Ashen Crypt; each opens once the tier before is cleared; none for the campaign or the Beyond`);
  }
  // An Ascended run caught up: a strong hero going into the Drowned Chapel at Ascended II, Bold. One call equals a second
  // at a time, clearing it opens Ascended III, the Chronicle names the tier, and a run under way at its tier comes back
  // the same from the save string.
  {
    const into = (seed) => {
      const sv = fresh('elf', 'apprentice', seed);
      sv.hero.level = 45;
      sv.hero.ascents.drowned_chapel = 2;
      sv.hero.gear.weapon = { ...sv.hero.gear.weapon, power: 250 };
      act(sv, startRun(sv, 'drowned_chapel', 'bold', 2));
      return sv;
    };
    const seed = [...Array(60).keys()].map((n) => 700 + n).find((n) => { const sv = into(n); catchUp(sv, sv.clock + 3 * HOUR); return sv.hero.ascents.drowned_chapel === 3; });
    const sv = into(seed);
    const jump = structuredClone(sv), ticks = structuredClone(sv);
    const r = catchUp(jump, sv.clock + 9 * HOUR);
    for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, sv.clock + t * 1000);
    const lines = r.written.map((w) => w.line.text);
    const story = awayStory(jump, r.events, r.written).moments.map((m) => m.text);
    const up = ascend(RUN_BY_ID.drowned_chapel, 2);
    check(seed != null && same(jump, ticks) && sv.activity.tier === 2 && sv.activity.traits.length === up.rooms.length + 1 && jump.hero.ascents.drowned_chapel === 3 &&
      tierOpen(jump.hero, RUN_BY_ID.drowned_chapel, 3) && lines.some((t) => t.includes('Ascended II')) && story.some((t) => t.includes('Ascended II')) &&
      r.events.filter((e) => e.type === 'drop' && e.run).every((e) => e.tier === 2),
      `the Drowned Chapel at Ascended II, gone into Bold and cleared: one call equals a second at a time, Ascended III opens, and the Chronicle and "While you were away" name the tier (${up.rooms.length} rooms and the boss)`);
    const mid = into(seed);
    catchUp(mid, mid.clock + 10 * 60 * 1000);
    const back = importSave(exportSave(mid)), a = structuredClone(mid);
    const tierBack = back.activity.tier;
    catchUp(a, mid.clock + 9 * HOUR); catchUp(back, mid.clock + 9 * HOUR);
    check(mid.activity.kind === 'run' && mid.activity.tier === 2 && tierBack === 2 && same(a, back),
      'an Ascended run under way comes back identical from the save string and carries on the same');
  }

  // The Forgotten Beyond: its length (2 to 24 places, 30 minutes to 6 hours) is rolled on setting out and nothing
  // shortens it, not Bold and not surplus power; it takes no approach and leaves the run card's choice alone; its odds
  // are at their target for the typical hero; the Mythic chance runs from 5% after the shortest to 75% after the longest;
  // an expedition caught up in one call equals the same a second at a time, through the save string half way.
  {
    const strong = (seed, power = 700) => { const sv = fresh('human', 'squire', seed); sv.hero.level = 60; sv.hero.gear.weapon = { ...sv.hero.gear.weapon, power }; return sv; };
    const lengths = [], shares = new Set();
    let kept = true;
    for (let n = 0; n < 300; n++) {
      const sv = strong(9500 + n, n % 2 ? 560 : 60000);
      sv.approach = 'cautious';
      act(sv, startRun(sv, BEYOND.id, 'bold'));
      lengths.push(sv.activity.until);
      shares.add(sv.activity.share);
      if (sv.activity.approach !== 'steady' || sv.approach !== 'cautious' || sv.activity.traits.length !== sv.activity.until) kept = false;
    }
    check(Math.min(...lengths) === BEYOND.shortest && Math.max(...lengths) === BEYOND.longest && BEYOND.shortest * BEYOND.roomMinutes === 30 && BEYOND.longest * BEYOND.roomMinutes === 360 &&
      shares.size === 1 && [...shares][0] === BEYOND.roomMinutes * 60 && shareSeconds(BEYOND, 1e6, 'bold') === BEYOND.roomMinutes * 60 && kept,
      `the Forgotten Beyond: ${BEYOND.shortest} to ${BEYOND.longest} places of ${BEYOND.roomMinutes} minutes (half an hour to six hours), rolled on setting out (300 expeditions: ${Math.min(...lengths)} to ${Math.max(...lengths)}); nothing shortens it, not Bold nor a hundred times the power; it is always Steady and leaves the run card's approach alone`);
    const ends = [mythicChance(BEYOND, BEYOND.shortest), mythicChance(BEYOND, BEYOND.longest)];
    const rising = [...Array(BEYOND.longest - BEYOND.shortest).keys()].every((i) => mythicChance(BEYOND, BEYOND.shortest + i + 1) > mythicChance(BEYOND, BEYOND.shortest + i));
    check(ends[0] === MYTHIC_LOW && ends[1] === MYTHIC_HIGH && MYTHIC_LOW === 0.05 && MYTHIC_HIGH === 0.75 && rising && runBlocked(strong(1), BEYOND) === null &&
      runBlocked({ ...strong(1), hero: { ...strong(1).hero, level: 59 } }, BEYOND) === 'Opens at level 60.',
      'the Mythic chance on coming back whole runs from 5% after the shortest expedition to 75% after the longest, rising with every place; the Beyond opens at level 60');
    const long = [...Array(80).keys()].find((n) => { const x = strong(300 + n); act(x, startRun(x, BEYOND.id)); return x.activity.until >= 8; });
    const sv = strong(300 + long);
    act(sv, startRun(sv, BEYOND.id));
    const jump = structuredClone(sv);
    const r = catchUp(jump, sv.clock + 9 * HOUR);
    const half = structuredClone(sv);
    catchUp(half, sv.clock + Math.floor(sv.activity.until / 2) * BEYOND.roomMinutes * 60 * 1000 + 7000);
    const back = importSave(exportSave(half));
    for (let t = back.clock; t < jump.clock; t += 1000) catchUp(back, Math.min(jump.clock, t + 1000));
    const end = r.events.find((e) => e.type === 'runEnd');
    check(same(jump, back) && end && (end.cleared ? end.places === sv.activity.until : end.room < sv.activity.until) && half.activity.kind === 'run',
      `an expedition (${sv.activity.until} places, ${end?.cleared ? 'back whole' : 'fallen'}) caught up in one call equals the same a second at a time, through the save string half way`);
  }

  // A save from version 4 (Phase 3, step 4), made in the middle of chapter 4 going Bold, loads: its dungeons and raids
  // beaten count as cleared once (their Ascended I open), and the chapter goes on.
  {
    const v4 = JSON.parse(readFileSync(new URL('./fixtures/save-v4.json', import.meta.url), 'utf8'));
    const up = migrate(v4);
    const kept = ['name', 'race', 'cls', 'level', 'xp', 'gold', 'injuries', 'renown', 'chapters'].every((k) => up.hero[k] === v4.hero[k]) &&
      ['kind', 'run', 'room', 'approach'].every((k) => up.activity[k] === v4.activity[k]) && JSON.stringify(up.beaten) === JSON.stringify(v4.beaten);
    const ascents = RUNS.filter(canAscend).every((d) => up.hero.ascents[d.id] === (v4.beaten.includes(d.id) ? 1 : 0));
    const later = structuredClone(up);
    const r = catchUp(later, later.clock + 10 * HOUR);
    check(v4.version === 4 && up.version === SAVE_VERSION && kept && ascents && up.activity.tier === 0 && up.activity.until === 0 &&
      r.events.some((e) => e.type === 'runEnd') && unlisted(toStored(later)).length === 0,
      `a version-4 save (a level-${v4.hero.level} ${v4.hero.race} ${v4.hero.cls} in ${RUN_BY_ID[v4.activity.run].name}, going ${APPROACHES[v4.activity.approach].name}) loads as version ${SAVE_VERSION}: the ${v4.beaten.filter((id) => canAscend(RUN_BY_ID[id])).length} dungeons and raids it had beaten open their Ascended I, the chapter goes on`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n12. Phase 4, step 2: evolutions at levels 20 and 40');
{
  // The classes as the doc has them: each level-20 class answers one trait, each level-40 class two; every trait is
  // answered by three level-40 classes; the two sides of a fork answer something different; bonuses only of the kinds
  // that work in runs (Rob's Phase 4 choice 5: no XP, gold or drop bonuses).
  const TRAITS = ['Undead', 'Infernal', 'Armoured', 'Swarm', 'Warded', 'Elusive', 'Beasts', 'Venomous'];
  const twenty = Object.keys(CLASSES).filter((id) => CLASSES[id].level === 20), forty = Object.keys(CLASSES).filter((id) => CLASSES[id].level === 40);
  const DOC20 = { knight: 'Armoured', berserker: 'Swarm', ranger: 'Beasts', thief: 'Elusive', mage: 'Warded', acolyte: 'Undead' };
  const RUN_ONLY = ['power', 'speed', 'injury', 'rest', 'reward'];
  const forks = Object.keys(CLASSES).map(nextClasses).filter((f) => f.length);
  check(twenty.length === 6 && forty.length === 12 && twenty.every((id) => classAnswers(id).join() === DOC20[id]) &&
    forty.every((id) => classAnswers(id).length === 2 && classAnswers(id).every((t) => TRAITS.includes(t))) &&
    TRAITS.every((t) => forty.filter((id) => classAnswers(id).includes(t)).length === 3) &&
    forks.length === 9 && forks.every(([x, y]) => classAnswers(x).join() !== classAnswers(y).join()) &&
    [...twenty, ...forty].every((id) => CLASS_PLAY[id] && Object.keys(CLASS_PLAY[id].bonus).length && Object.keys(CLASS_PLAY[id].bonus).every((k) => RUN_ONLY.includes(k))),
    'the classes as the doc has them: six at 20 answering one trait each, twelve at 40 answering two, every trait answered by three level-40 classes, the sides of all nine forks answering something different; every bonus works only in runs');

  // The fork waits for the player: nothing below 20, the two at 20 (only those, never in a run), nothing more until 40,
  // the two at 40, then nothing ever.
  const save = fresh('human', 'apprentice', 61);
  const h = save.hero;
  h.level = 19;
  const early = evolveOptions(h).length + evolve(save, 'mage').length;
  h.level = 20;
  const at20 = evolveOptions(h).join();
  const stray = evolve(save, 'archmage').length + evolve(save, 'knight').length;
  const inRun = structuredClone(save);
  act(inRun, startRun(inRun, 'ashen_crypt'));
  const blocked = evolve(inRun, 'mage').length === 0 && inRun.hero.cls === 'apprentice';
  const xpBefore = bonuses(h).xp;
  const ev = evolve(save, 'mage');
  const lines = act(save, ev);
  h.level = 39;
  const between = evolveOptions(h).length + evolve(save, 'archmage').length;
  h.level = 40;
  const at40 = evolveOptions(h).join();
  act(save, evolve(save, 'archmage'));
  h.level = 100;
  check(!early && at20 === 'mage,acolyte' && !stray && blocked && ev[0]?.from === 'apprentice' && ev[0]?.to === 'mage' && !between && at40 === 'archmage,warlock' &&
    h.cls === 'archmage' && !evolveOptions(h).length && lines[0]?.line.k === 'level' && lines[0].line.hl && lines[0].line.text.includes('became a Mage') && lines[0].line.text.includes('Warded'),
    'the fork opens at 20 (a Mage or an Acolyte) and at 40 (an Archmage or a Warlock), never early, never in a run, only to its own two classes, and never again; choosing writes a highlight in the Chronicle');
  check(Math.abs(xpBefore - 1.1 * 1.05) < 1e-9 && bonuses(h).xp === 1.1 && bonuses(h).power === CLASS_PLAY.archmage.bonus.power && bonuses(fresh('elf', 'scout', 1).hero).drop === 1.05 &&
    bonuses({ race: 'elf', cls: 'ranger' }).drop === 1 && bonuses({ race: 'elf', cls: 'mage' }).power === 1.1 * 1.06,
    'a starting class keeps its perk until the hero evolves (an Apprentice\'s XP, a Scout\'s drops), then only the new class\'s bonuses count; questing pays the same for every evolved class; race and class power multiply');

  // Only the current class's answers count: a Squire answers Swarm, a Knight Armoured, a Paladin Undead and Infernal
  // (no longer Armoured); the companion along answers their own trait when the class does not (step 3).
  const catacombs = RUN_BY_ID.emberfall_catacombs, barrow = RUN_BY_ID.kingsbarrow;
  const who = (cls, d, level, c) => JSON.stringify(answers({ race: 'human', cls, level, hired: [c], companion: c, bond: {} }, d));
  check(who('squire', catacombs, 24, 'durra') === '{"Armoured":"companion"}' && who('knight', catacombs, 24, 'liesl') === '{"Armoured":"class","Warded":"companion"}' &&
    who('paladin', barrow, 40, 'durra') === '{"Undead":"class","Armoured":"companion"}' && who('paladin', catacombs, 40, 'durra') === '{"Armoured":"companion"}' &&
    who('dragoon', catacombs, 40, 'liesl') === '{"Armoured":"class","Warded":"companion"}',
    `only the current class's answers count: in Emberfall Catacombs (Armoured, Warded) a Squire has Durra's answer, a Knight answers Armoured and Liesl Warded; a Paladin answers Undead in Kingsbarrow but no longer Armoured`);

  // The run bonuses: a Dragoon's runs are 12% shorter, a Raider's pay more (20%; both set again after Phase 7), a Cleric rests a quarter
  // less, a Raider is hurt 30% more often (all never past half, section 8).
  const low = { race: 'human', level: 40, gear: {} };
  const share = (cls) => shareSeconds(barrow, 100, 'steady', bonuses({ ...low, cls }).speed);
  const plainPay = runPay(barrow, { race: 'dwarf', cls: 'necromancer' }), raiderPay = runPay(barrow, { race: 'dwarf', cls: 'raider' });
  const ratio = injuryMult({ ...low, cls: 'raider' }, barrow, 100) / injuryMult({ ...low, cls: 'archmage' }, barrow, 100);
  check(Math.abs(share('dragoon') / share('paladin') - CLASS_PLAY.dragoon.bonus.speed) < 0.01 && Math.abs(raiderPay.xp / plainPay.xp - CLASS_PLAY.raider.bonus.reward) < 0.001 && Math.abs(raiderPay.gold / plainPay.gold - CLASS_PLAY.raider.bonus.reward) < 0.01 &&
    restSeconds({ race: 'dwarf', cls: 'cleric' }, 1) === REST_ONE * 0.75 && restSeconds({ race: 'elf', cls: 'cleric' }, 1) === Math.round(REST_ONE * 0.9 * 0.75) && Math.abs(ratio - 1.3) < 1e-9,
    `the classes' run bonuses work: a Dragoon's run is ${Math.round((1 - CLASS_PLAY.dragoon.bonus.speed) * 100)}% shorter, a Raider's pays ${Math.round((CLASS_PLAY.raider.bonus.reward - 1) * 100)}% more XP and gold (${fmt(raiderPay.xp)} XP from Kingsbarrow) and is hurt 30% more often, a Cleric rests a quarter less (an Elf Cleric ${(REST_ONE * 0.675 / 3600).toFixed(1)} hours for one injury)`);

  // Evolving refits what the hero wears to the new class's family and style at once (Rob, after step 2): a new Berserker's
  // sword becomes an axe, a new Knight's mail plate, each the same piece (rarity, power) with its name in the same place
  // in the new list; the starting kit stays threadbare; the bag keeps its own; finds come in the new kind from then on.
  {
    const b = fresh('orc', 'squire', 62);
    b.hero.level = 20;
    const sword = { ...b.hero.gear.weapon, id: ++b.hero.nextItem, rarity: 2, power: 41, name: 'Falchion', zone: 'cragside' };
    b.hero.gear.weapon = sword;
    const spare = { ...sword, id: ++b.hero.nextItem, name: 'Cutlass' };
    b.hero.bag.push(spare);
    const mail = b.hero.gear.armour;
    const ev = evolve(b, 'berserker');
    const told = act(b, ev).map((w) => w.line);
    const axe = b.hero.gear.weapon;
    const refitted = axe.id === sword.id && axe.kind === 'axe' && axe.name === 'Battleaxe' && axe.rarity === 2 && axe.power === 41 &&
      b.hero.gear.armour === mail && b.hero.bag.find((i) => i.id === spare.id)?.kind === 'sword' && ev[0].refit.join() === 'weapon';
    const before = new Set([...Object.values(b.hero.gear), ...b.hero.bag].filter(Boolean).map((i) => i.id));
    act(b, startQuest(b, 'cragside'));
    for (let n = 0; n < 6; n++) { catchUp(b, b.clock + SESSION * 1000); act(b, startQuest(b, b.activity.zone)); }
    const all = [...Object.values(b.hero.gear), ...b.hero.bag].filter(Boolean);
    const found = all.filter((i) => !before.has(i.id));
    const weapons = found.filter((i) => i.slot === 'weapon'), armour = found.filter((i) => ['helm', 'armour', 'gloves', 'boots'].includes(i.slot));
    check(refitted && told[1]?.k === 'trade' && told[1].text.includes('refitted for a Berserker: an axe') &&
      weapons.length && weapons.every((i) => i.kind === 'axe') && armour.every((i) => i.kind === 'mail') && same(b, importSave(exportSave(b))),
      `a new Berserker's worn Falchion becomes a Battleaxe at once (the same piece, Rare, 41 power) while a sword in the bag stays a sword; the Chronicle says so; axes are found from then on (${weapons.length} in 48 hours); the hero comes back identical from the save string`);

    const k = fresh('human', 'squire', 65);
    k.hero.level = 20;
    k.hero.gear.helm = { ...k.hero.gear.armour, id: ++k.hero.nextItem, slot: 'helm', rarity: 1, power: 22, name: 'Riveted Coif', zone: 'thornwood' };
    k.hero.gear.armour = { ...k.hero.gear.armour, id: ++k.hero.nextItem, rarity: 3, power: 60, name: 'Riveted Mail', zone: 'cragside' };
    const kept = k.hero.gear.weapon;
    const kev = evolve(k, 'knight');
    const ktold = act(k, kev).map((w) => w.line);
    const g = k.hero.gear;
    check(g.armour.kind === 'plate' && g.armour.name === 'Kingsguard Plate' && g.armour.power === 60 && g.helm.kind === 'plate' && g.helm.name === 'Sable Visor' &&
      g.weapon === kept && kev[0].refit.join() === 'helm,armour' && ktold[1]?.text.includes('refitted for a Knight: plate.') &&
      refitGear({ armour: { ...g.armour, kind: 'mail', name: 'Threadbare Mail' } }, 'knight').armour.name === 'Threadbare Plate' &&
      refitGear({ weapon: { ...kept, kind: 'bow', name: 'Threadbare Bow' } }, 'thief').weapon.name === 'Threadbare Dagger',
      `a new Knight's Riveted Mail becomes Kingsguard Plate and the Riveted Coif a Sable Visor (third and fourth of their lists), the sword and shield untouched; the starting kit stays threadbare (Threadbare Mail to Threadbare Plate, a new Thief's Threadbare Bow to a Threadbare Dagger)`);
  }

  // The fork reached while away: the Chronicle tells it, and so does "While you were away", until the choice is made.
  {
    const s2 = fresh('dwarf', 'scout', 63);
    s2.hero.level = 19;
    s2.hero.xp = xpToNext(19) - 50;
    const r = catchUp(s2, s2.clock + HOUR);
    const told = s2.chronicle.some((l) => l.hl && l.text.includes('The road forks at level 20') && l.text.includes('a Ranger or a Thief'));
    const away = awayStory(s2, r.events, r.written).moments.some((m) => m.text.includes('may become a Ranger or a Thief'));
    act(s2, evolve(s2, 'thief'));
    const after = awayStory(s2, r.events, r.written).moments.some((m) => m.text.includes('may become'));
    check(s2.hero.level >= 20 && told && away && !after,
      'reaching level 20 while away writes the fork in the Chronicle and tells it in "While you were away" until the choice is made');
  }

  // An evolved hero in a run: a Dragoon going in Bold, one call against a second at a time, and through the save string.
  {
    const s3 = fresh('human', 'squire', 64);
    s3.hero.level = 20; act(s3, evolve(s3, 'knight'));
    s3.hero.level = 40; act(s3, evolve(s3, 'dragoon'));
    act(s3, startRun(s3, 'kingsbarrow', 'bold'));
    const jump = structuredClone(s3), ticks = structuredClone(s3);
    const r = catchUp(jump, s3.clock + 3 * HOUR);
    for (let t = 1; t <= 3 * 3600; t++) catchUp(ticks, s3.clock + t * 1000);
    const back = importSave(exportSave(s3));
    catchUp(back, s3.clock + 3 * HOUR);
    const end = r.events.find((e) => e.type === 'runEnd');
    check(end && same(jump, ticks) && same(jump, back) && Math.abs(s3.activity.share - shareSeconds(barrow, s3.activity.power, 'bold', CLASS_PLAY.dragoon.bonus.speed)) < 1,
      `a Dragoon going into Kingsbarrow Bold (${end?.cleared ? 'cleared' : 'failed'}, the run shorter by the Dragoon's speed as well): one call equals a second at a time and the save string`);
  }

  // Careers evolve at both forks (tools/play.mjs: the player chooses as soon as the fork opens).
  {
    const c = runnerCareer('human', 'scout', 3, { days: 30 });
    const cls = c.save.hero.cls;
    check(c.reached >= 40 && CLASSES[cls].level === 40 && CLASSES[CLASSES[cls].from].from === 'scout',
      `a morning-and-evening career evolves at both forks (a Scout became ${an(CLASSES[CLASSES[cls].from].name)}, then ${an(CLASSES[cls].name)}, by level ${c.reached})`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n13. Phase 4, step 3: the Adventurers\' Guild and its eight companions');
{
  const H = 3600;
  const guildLines = []; // every Guild line written below, checked at the end for words left unfilled
  const told = (written) => written.map((w) => w.line).filter((l) => l.k === 'guild');

  // Hiring: the Guild opens at level 5; the first hire is free and the fees rise with how many are hired (Rob's choices 7
  // and 8); nobody twice, never without the gold; a new hire goes along at once outside a run.
  {
    const s = fresh('human', 'squire', 71), h = s.hero;
    h.level = GUILD_LEVEL - 1;
    const shut = !hire(s, 'garrick').length && !h.hired.length;
    h.level = GUILD_LEVEL;
    h.gold = 0;
    const first = hire(s, 'garrick');
    const firstLine = told(act(s, first))[0];
    guildLines.push(firstLine);
    const again = hire(s, 'garrick').length, poor = hire(s, 'osric').length;
    const all = FEES.reduce((a, b) => a + b, 0);
    h.gold = all;
    const paid = [first[0]?.gold];
    for (const id of COMPANION_IDS.filter((x) => x !== 'garrick')) { const ev = hire(s, id); paid.push(ev[0]?.gold); guildLines.push(...told(act(s, ev))); }
    check(shut && first[0]?.gold === 0 && first[0].along && !again && !poor && paid.join() === FEES.join() && h.gold === 0 && h.stats.guild === all &&
      hireFee(h) == null && h.hired.length === 8 && h.companion === COMPANION_IDS.at(-1) && firstLine?.hl,
      `the Guild opens at level ${GUILD_LEVEL}; the first hire is free (a highlight in the Chronicle), then ${FEES.slice(1).map(fmt).join(', ')} gold (all eight for ${fmt(all)}); nobody is hired twice or without the gold; each new hire goes along at once`);
  }

  // Who goes along: switching is free, but not in a run (it plays out with the companion it began with); someone hired
  // during a run waits until it is over; only someone hired goes along.
  {
    const s = fresh('dwarf', 'apprentice', 72), h = s.hero;
    h.level = 10;
    act(s, hire(s, 'garrick'));
    h.gold = 1000;
    act(s, startRun(s, 'ashen_crypt'));
    const late = hire(s, 'osric');
    const stuck = !takeAlong(s, 'osric').length && h.companion === 'garrick';
    catchUp(s, s.clock + HOUR);
    const out = s.activity.kind !== 'run', gold = h.gold;
    const sw = takeAlong(s, 'osric');
    guildLines.push(...told(act(s, sw)));
    check(late[0]?.gold === 1000 && late[0].along === false && h.hired.join() === 'garrick,osric' && stuck && out && sw.length === 1 && h.companion === 'osric' &&
      h.gold === gold && !takeAlong(s, 'osric').length && !takeAlong(s, 'rusk').length,
      'switching who goes along is free and only outside a run: Osric, hired in the Ashen Crypt, goes along once it is over; nobody goes along who is not hired');
  }

  // Who answers what: the class first, then the companion along, their own trait only and never one the class answers (the
  // same trait never counts twice); the run card suggests the one who answers the first trait the class does not.
  {
    const cat = RUN_BY_ID.emberfall_catacombs; // Armoured, Warded
    const hero = (cls, c = null, level = 24) => ({ race: 'human', cls, level, hired: COMPANION_IDS, companion: c, bond: {} });
    const who = (cls, c) => JSON.stringify(answers(hero(cls, c), cat));
    check(who('knight', 'durra') === '{"Armoured":"class"}' && who('knight', 'liesl') === '{"Armoured":"class","Warded":"companion"}' && who('squire', 'osric') === '{}' &&
      suggestFor(hero('knight'), cat) === 'liesl' && suggestFor(hero('squire'), cat) === 'durra' && suggestFor(hero('paladin', null, 40), RUN_BY_ID.kingsbarrow) === 'durra' &&
      suggestFor(hero('cleric', null, 40), RUN_BY_ID.drowned_chapel) === null && suggestFor(hero('squire'), CHAPTERS[2]) === null && suggestFor(hero('squire'), BEYOND) === null && companionIn({ ...hero('knight', 'durra'), level: 4 }) === null,
      'a companion answers their own trait, never one the class answers (a Knight with Durra in Emberfall Catacombs answers Armoured once); the card suggests Liesl to a Knight there, Durra to a Squire, nobody to a Cleric in the Drowned Chapel (both traits answered), in a chapter or in the Forgotten Beyond; nobody goes along below level 5');
  }

  // A campaign chapter: its story companion answers (from level 5, as the Warden escort did); the companion hired waits at
  // camp, with no answer, no power, no bond and no move.
  {
    const s = fresh('human', 'scout', 73), h = s.hero, ch = CHAPTERS[1]; // In Step: Elusive, Beasts
    h.level = ch.level;
    h.chapters = 1;
    Object.assign(h, { hired: ['sable', 'tamsin'], companion: 'tamsin', bond: { ...h.bond, tamsin: BOND_HOURS[MOVE_AT] * H } });
    const plain = { ...h, hired: [], companion: null };
    const ans = JSON.stringify(answers(h, ch));
    const even = runPower(h, ch) === runPower(plain, ch) && clearChance(h, ch) === clearChance(plain, ch);
    act(s, startRun(s, ch.id));
    const r = catchUp(s, s.clock + 3 * HOUR);
    check(companionIn(h, ch) === null && ans === '{"Beasts":"class","Elusive":"escort"}' && even && r.events.some((e) => e.type === 'runEnd') &&
      !r.events.some((e) => e.type === 'move' || e.type === 'bond') && h.bond.tamsin === BOND_HOURS[MOVE_AT] * H,
      `in a chapter its story companion answers (a Scout in chapter 2 answers Beasts and ${CAST[ch.escort]?.short ?? 'the escort'} Elusive); Tamsin, hired and along, waits at camp: no answer, no power, no bond and no move`);
  }

  // The roles (Rob's choice 10), stronger from bond rank 3: a Striker's power, a Guard's fewer injuries, a Mender's shorter
  // rests (in runs or out); a Delver's Treasure-room finds a rarity better, and from rank 3 the boss's too (never Mythic).
  {
    const d = RUN_BY_ID.kingsbarrow;
    const at = (c, hours = 0) => ({ race: 'human', cls: 'mage', level: 40, gear: {}, hired: c ? [c] : [], companion: c, bond: c ? { [c]: hours * H } : {} });
    const rel = (f, c, hours) => f(at(c, hours)) / f(at(null));
    const near = (x, y, e = 1e-9) => Math.abs(x - y) < e;
    const pw = (h) => runPower(h, d), inj = (h) => injuryMult(h, d, 100), rest = (h) => restSeconds(h, 1);
    const r3 = BOND_HOURS[STRONGER_AT];
    const roles = near(rel(pw, 'sable'), 1.02, 0.005) && near(rel(pw, 'durra', r3), 1.035, 0.005) && near(rel(inj, 'garrick'), 0.85) && near(rel(inj, 'rusk', r3), 0.75) &&
      near(rel(rest, 'osric'), 0.85) && near(rel(rest, 'nell', r3), 0.75) && rel(pw, 'liesl', 9) === 1 && rel(inj, 'sable', 9) === 1 && rel(rest, 'garrick', 9) === 1 &&
      roleOf(at('liesl'), d).treasure === 1 && roleOf(at('liesl'), d).boss === 0 && roleOf(at('tamsin', r3), d).boss === 1 && roleOf(at('osric', r3), d).treasure === 0;
    let up = 0;
    for (let n = 0; n < 500; n++) {
      const a = fresh('human', 'apprentice', 7400 + n), b = structuredClone(a), zone = { tier: 4, id: 'sunken_marsh' };
      const x = rollDrop(a, zone), y = rollDrop(b, zone, 1);
      if (y.slot === x.slot && y.rarity === Math.min(MYTHIC - 1, x.rarity + 1)) up += 1;
    }
    check(roles && up === 500,
      'the roles: a Striker +2% power (+3.5% from bond rank 3), a Guard 15% fewer injuries (25%), a Mender rests 15% shorter (25%), out of runs too; a Delver\'s Treasure-room finds a rarity better (500 finds rolled again from the same dice, each one better, never Mythic), the boss\'s too from rank 3; nothing else changes');
  }

  // The moves (bond rank 5, once a run): each run played twice from the same dice, the companion at bond rank 4 (the same
  // role, no move) and at rank 5, so the move is the only difference. Seeds are tried until the move has its moment.
  const trial = (id, runId, k, injuries, want) => {
    const d = RUN_BY_ID[runId];
    for (let seed = 1; seed <= 400; seed++) {
      const [no, yes] = [BOND_HOURS[MOVE_AT - 1], BOND_HOURS[MOVE_AT]].map((hours) => {
        const s = fresh('human', 'apprentice', 7500 + seed), h = s.hero;
        h.level = d.level;
        Object.assign(h, { hired: [id], companion: id, bond: { ...h.bond, [id]: hours * H }, injuries });
        // power k times the run's difficulty
        h.gear.weapon = { ...h.gear.weapon, power: 0 };
        h.gear.weapon.power = Math.max(1, Math.round((k * d.difficulty) / (bonuses(h).power * roleOf(h, d).power) - (10 + 5 * h.level + gearPower(h))));
        act(s, startRun(s, runId));
        const begun = structuredClone(s);
        const r = catchUp(s, s.clock + 2 * HOUR);
        const end = r.events.findIndex((e) => e.type === 'runEnd');
        const ev = r.events.slice(0, end + 4);
        const pays = ev.filter((e) => e.type === 'pay' && e.run === d.id);
        return { s, begun, ev, end: r.events[end], moves: r.events.filter((e) => e.type === 'move'), pays, written: r.written,
          hurt: ev.some((e) => e.type === 'injury'), rest: ev.find((e) => e.type === 'restStart') };
      });
      if (no.end && yes.end && want(no, yes)) {
        guildLines.push(...told(yes.written));
        return { no, yes, ok: !no.moves.length && yes.moves.length === 1 && yes.moves[0].companion === id };
      }
    }
    return null;
  };
  const sameEnd = (t) => t.no.end.cleared === t.yes.end.cleared && t.no.end.room === t.yes.end.room;
  const firstFight = (d, t) => roomsOf(d)[t.yes.moves[0].room]?.kind === 'fight';
  const moves = {
    osric: trial('osric', 'drowned_chapel', 1.6, 1, (a, b) => a.end.cleared && b.s.hero.injuries === a.s.hero.injuries - 1),
    garrick: trial('garrick', 'cinder_maw', 1.25, 1, (a, b) => a.hurt && a.s.hero.injuries === 2 && !b.hurt),
    rusk: trial('rusk', 'wolfsbane_hollow', 1.6, 0, (a, b) => a.end.kind === 'boss' && a.hurt && !b.hurt),
    nell: trial('nell', 'drowned_chapel', 1.25, 1, (a, b) => a.rest?.forced && b.rest?.forced),
    durra: trial('durra', 'frostbound_vault', 1.6, 0, (a, b) => a.pays.length && b.end.xp > a.end.xp),
    sable: trial('sable', 'cinder_maw', 1.6, 0, (a, b) => a.end.cleared),
    liesl: trial('liesl', 'frostbound_vault', 1.6, 0, (a, b) => a.end.cleared),
    tamsin: trial('tamsin', 'inkwell', 1.6, 0, (a, b) => b.moves.length),
  };
  const m = moves;
  const osricFailed = trial('osric', 'drowned_chapel', 1.25, 1, (a) => !a.end.cleared);
  const found = COMPANION_IDS.every((id) => m[id]?.ok);
  const effects = found && {
    // and never after a run that fails: Osric's rites are said over a run cleared
    osric: sameEnd(m.osric) && m.osric.yes.moves[0].injuries === m.osric.yes.s.hero.injuries && osricFailed && !osricFailed.yes.moves.length,
    garrick: sameEnd(m.garrick) && m.garrick.yes.s.hero.injuries === 1 && !m.garrick.yes.rest,
    rusk: sameEnd(m.rusk) && m.rusk.yes.s.hero.injuries === 0,
    nell: sameEnd(m.nell) && m.nell.yes.rest.secs === Math.max(Math.round(REST_BOTH * FLOOR), Math.round(m.nell.no.rest.secs / 2)) && m.nell.yes.rest.secs >= REST_BOTH * FLOOR &&
      m.nell.yes.moves[0].saved === m.nell.no.rest.secs - m.nell.yes.rest.secs,
    durra: sameEnd(m.durra) && firstFight(RUN_BY_ID.frostbound_vault, m.durra) && m.durra.yes.end.xp - m.durra.no.end.xp === m.durra.no.pays[0].xp && m.durra.yes.end.gold - m.durra.no.end.gold === m.durra.no.pays[0].gold,
    sable: sameEnd(m.sable) && m.sable.yes.pays.at(-1).xp === Math.round(m.sable.no.pays.at(-1).xp * 1.25) && m.sable.yes.pays.at(-1).gold === Math.round(m.sable.no.pays.at(-1).gold * 1.25),
    liesl: sameEnd(m.liesl) && m.liesl.yes.end.finds === m.liesl.no.end.finds + 1,
    tamsin: roomsOf(RUN_BY_ID.inkwell)[m.tamsin.yes.moves[0].room]?.kind === 'treasure' &&
      m.tamsin.yes.ev.filter((e) => e.type === 'drop' && e.room === m.tamsin.yes.moves[0].room).length === 2 && m.tamsin.no.ev.filter((e) => e.type === 'drop' && e.room === m.tamsin.yes.moves[0].room).length === 1,
  };
  const wrong = effects ? COMPANION_IDS.filter((id) => !effects[id]) : [];
  check(found && !wrong.length,
    `every move at bond rank 5, once a run, the roll unchanged (each run played again from the same dice at rank 4): ${COMPANION_IDS.map((id) => COMPANIONS[id].move.name).join(', ')}${found ? '' : `; not seen: ${COMPANION_IDS.filter((id) => !m[id]?.ok).join(', ')}`}${wrong.length ? `; wrong: ${wrong.join(', ')}` : ''}`);

  // Bond: every second of a run with the companion along (not questing, not a chapter); a new rank is told in the Chronicle,
  // ranks 3 and 5 as highlights with what they bring.
  {
    const g = m.garrick?.yes;
    const credited = g && g.s.hero.bond.garrick - BOND_HOURS[MOVE_AT] * H === Math.round((g.end.at - g.begun.clock) / 1000);
    const rankUp = (rank) => {
      const s = fresh('elf', 'scout', 74 + rank), h = s.hero;
      h.level = 12;
      act(s, hire(s, 'osric'));
      h.bond.osric = BOND_HOURS[rank] * H - 30;
      act(s, startRun(s, 'gallows_hill'));
      const r = catchUp(s, s.clock + HOUR);
      guildLines.push(...told(r.written));
      return { e: r.events.find((x) => x.type === 'bond'), line: told(r.written).find((l) => l.text.includes('bond')) };
    };
    const [two, three, five] = [2, STRONGER_AT, MOVE_AT].map(rankUp);
    check(credited && two.e?.rank === 2 && !two.line.hl && three.e?.rank === 3 && three.line?.hl && three.line.text.includes('rests 25% shorter from now on') &&
      five.e?.rank === 5 && five.line?.hl && five.line.text.includes('Last Rites') && rankFor(BOND_HOURS[MOVE_AT] * H) === MOVE_AT && rankFor(BOND_HOURS[2] * H - 1) === 1,
      `bond grows with every second of a run together (${BOND_HOURS.slice(2).join(', ')} hours to ranks 2 to 5); a new rank is told in the Chronicle, ranks 3 and 5 as highlights ("${three.line?.text}")`);
  }

  // In questing a companion walks alongside and changes nothing (Rob's choice 14): eight hours with Rusk along and without,
  // from the same dice, end the same, and bring Rusk no bond.
  {
    const a = fresh('orc', 'scout', 77);
    a.hero.level = 6;
    act(a, startQuest(a, 'thornwood'));
    const b = structuredClone(a);
    act(b, hire(b, 'rusk'));
    catchUp(a, a.clock + 9 * HOUR);
    catchUp(b, b.clock + 9 * HOUR);
    const bond = b.hero.bond.rusk;
    Object.assign(b.hero, { hired: a.hero.hired, companion: a.hero.companion, bond: a.hero.bond });
    b.chronicle = a.chronicle;
    check(same(a, b) && bond === 0 && a.hero.level > 6, 'in questing a companion walks alongside and changes nothing: nine hours with Rusk along end exactly as nine hours without, and bring no bond');
  }

  // A run with a companion at bond rank 5 (Garrick's Shield Wall in the Cinder Maw): one call against a second at a time,
  // and through the save string.
  if (m.garrick) {
    const s = m.garrick.yes.begun;
    s.hero.hired = [...s.hero.hired, 'osric', 'nell'];
    s.hero.bond = { ...s.hero.bond, osric: 3 * H, nell: 6 * H };
    const jump = structuredClone(s), ticks = structuredClone(s);
    catchUp(jump, s.clock + 2 * HOUR);
    for (let t = 1; t <= 2 * 3600; t++) catchUp(ticks, s.clock + t * 1000);
    const back = importSave(exportSave(s));
    catchUp(back, s.clock + 2 * HOUR);
    check(same(jump, ticks) && same(jump, back) && same(s, importSave(exportSave(s))) && jump.chronicle.some((l) => l.k === 'guild' && l.text.startsWith('Shield Wall')),
      'a run with Garrick along at bond rank 5 (his Shield Wall turning a second wound aside): one call equals a second at a time and the save string, those hired and their bond included');
  } else check(false, 'a run with Garrick along at bond rank 5: no seed gave his move its moment');

  // A save from version 5 (a Dwarf Knight in Kingsbarrow going Cautious) loads as version 6: nobody hired, no bond, nobody
  // along, the first hire free; the run goes on without a companion.
  {
    const v5 = JSON.parse(readFileSync(new URL('./fixtures/save-v5.json', import.meta.url), 'utf8'));
    const up = migrate(v5);
    const kept = ['name', 'race', 'cls', 'level', 'xp', 'gold', 'injuries', 'renown', 'chapters'].every((k) => up.hero[k] === v5.hero[k]) &&
      ['kind', 'run', 'room', 'approach'].every((k) => up.activity[k] === v5.activity[k]);
    const later = structuredClone(up);
    const r = catchUp(later, later.clock + 10 * HOUR);
    check(v5.version === 5 && up.version === SAVE_VERSION && kept && !up.hero.hired.length && up.hero.companion === null && COMPANION_IDS.every((id) => up.hero.bond[id] === 0) &&
      up.hero.stats.guild === 0 && hireFee(up.hero) === 0 && r.events.some((e) => e.type === 'runEnd') && !r.events.some((e) => e.type === 'move' || e.type === 'bond') &&
      unlisted(toStored(later)).length === 0,
      `a version-5 save (a level-${v5.hero.level} ${v5.hero.race} ${v5.hero.cls} in ${RUN_BY_ID[v5.activity.run].name}, going ${APPROACHES[v5.activity.approach].name}) loads as version ${SAVE_VERSION}: nobody hired, the first hire free, the run going on without a companion`);
  }

  // Careers hire (tools/play.mjs: the player takes along the companion the run card suggests, hiring them when the gold is
  // there), and the companion taken most reaches bond rank 3 or more within the month.
  {
    const c = runnerCareer('dwarf', 'apprentice', 5, { days: 30 });
    const h = c.save.hero, most = Math.max(...Object.values(h.bond));
    check(h.hired.length >= 2 && h.companion && h.stats.guild > 0 && rankFor(most) >= STRONGER_AT && c.save.chronicle.some((l) => l.k === 'guild'),
      `a morning-and-evening career hires as it goes (a Dwarf Apprentice: ${h.hired.length} hired for ${fmt(h.stats.guild)} gold by level ${c.reached}, the one taken most at bond rank ${rankFor(most)})`);
  }

  // Every Guild line is filled in: no placeholder left, every companion named, all eight moves told.
  const bad = guildLines.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(guildLines.length && !bad.length && COMPANION_IDS.every((id) => guildLines.some((l) => l.text.includes(COMPANIONS[id].short))) &&
    COMPANION_IDS.every((id) => guildLines.some((l) => l.text.startsWith(`${COMPANIONS[id].move.name}:`))),
    `the Guild's Chronicle lines are whole (${guildLines.length} told above: hires, switching, bond ranks, all eight moves)${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);
}

console.log('\n14. Phase 4, step 4: the skill trees');
{
  const skillLines = []; // every skill line written below, checked at the end for words left unfilled
  const pct = (x) => `${Math.round(x * 1000) / 10}%`;
  const lines = (written) => written.map((w) => w.line);
  // A hero of class `cls` at `level`: made as its starting class, then that class (no refit, which nothing here needs).
  const make = (race, cls, level, seed) => {
    let start = cls;
    while (CLASSES[start].from) start = CLASSES[start].from;
    const s = fresh(race, start, seed);
    Object.assign(s.hero, { level, cls });
    return s;
  };
  // Power for a run: worn as one weapon, so the hero goes in with `p` (as tools/simulate.mjs plays its runs).
  const arm = (h, d, p) => {
    const g = p / (bonuses(h).power * roleOf(h, d).power * (d.type === 'raid' ? 1 + fxOf(h).raid : 1)) - (10 + 5 * h.level);
    h.gear = { ...Object.fromEntries(Object.keys(h.gear).map((k) => [k, null])), weapon: { ...h.gear.weapon, power: Math.max(0, Math.round(g)) } };
  };
  // The power at which this hero clears run d with chance `want`.
  const powerFor = (h, d, want) => {
    let lo = d.difficulty / 4, hi = d.difficulty * 4;
    for (let i = 0; i < 40; i++) { const m = Math.sqrt(lo * hi); arm(h, d, m); if (clearChance(h, d) < want) lo = m; else hi = m; }
    arm(h, d, hi);
    return clearChance(h, d);
  };

  // The trees: one for each of the 21 classes, three branches of five ranks with two versions each, a move, and a capstone
  // in every level-40 tree; 96 skills, every one of their effects told in words.
  {
    const trees = Object.keys(TREES);
    const told = (fx) => fxWords(fx).split(', ').length === Object.keys(fx).length + (fx.vs ? Object.keys(fx.vs).length - 1 : 0);
    check(trees.length === 21 && trees.every((t) => CLASSES[t]) && SKILL_IDS.length === 96 && new Set(SKILL_IDS).size === 96 &&
      trees.every((t) => TREES[t].branches.length === 3 && treeSize(t) === (CLASSES[t].level === 40 ? 17 : 16) && !!TREES[t].capstone === (CLASSES[t].level === 40)) &&
      BRANCH_IDS.every((id) => told(SKILLS[id].base) && told(SKILLS[id].a.fx) && told(SKILLS[id].b.fx)) &&
      SKILL_IDS.filter((id) => SKILLS[id].kind !== 'branch').every((id) => SKILLS[id].text && Object.keys(SKILLS[id].fx).length),
      `21 trees and 96 skills: three branches of five ranks in each (two versions from rank 3), a move, and a capstone in the twelve level-40 trees (16 points a tree, 17 at 40); every effect in words`);
  }

  // Points: one every two levels, each for the tree of the class tier it was earned at (Rob's choice 16): 9 for the
  // starting class (levels 2 to 18), 10 for the level-20 class, 11 for the level-40 class by 60 and on until it is full at
  // 72. Points for a class not yet chosen wait for the evolution.
  {
    const table = [[1, 0, 0], [2, 0, 1], [18, 0, 9], [19, 0, 9], [19, 1, 0], [20, 1, 1], [38, 1, 10], [60, 1, 10], [39, 2, 0], [40, 2, 1], [60, 2, 11], [72, 2, 17]];
    const pal = make('human', 'paladin', 60, 83).hero, old = make('human', 'paladin', 80, 83).hero, sq = make('human', 'squire', 26, 83).hero;
    check(table.every(([L, t, n]) => pointsEarned(L, t) === n) && pointsToSpend(pal) === 30 && pointsToSpend(old) === 36 && pointsToSpend(sq) === 9 && pointsWaiting(sq) === 4,
      `points: 9 for the starting class's tree by level 18, 10 for the level-20 class's by 38, 11 for the level-40 class's by 60 (30 in all), 17 at 72 (a level-80 Paladin has 36); a level-26 Squire who has not chosen has 9 to spend and 4 waiting`);
  }

  // Learning: a branch's ranks one at a time; rank 3 needs a version picked, kept from then on; the move opens at 5 points
  // in its tree, the capstone at 10; never more than the tree has earned, never in another class's tree, never in a run.
  {
    const s = make('human', 'squire', 12, 84), h = s.hero; // 6 points
    const ok1 = learn(s, 'shield_drill').length && learn(s, 'shield_drill').length;
    const needPick = !learn(s, 'shield_drill').length && learnBlocked(h, 'shield_drill') === 'Pick one of the two versions.';
    const fork = learn(s, 'shield_drill', 'a');
    skillLines.push(...lines(act(s, fork)));
    const early = !learn(s, 'second_wind').length && learnBlocked(h, 'second_wind').startsWith('Opens at 5');
    learn(s, 'swordwork'); learn(s, 'swordwork');
    const move = learn(s, 'second_wind');
    const moveLine = lines(act(s, move))[0];
    skillLines.push(moveLine);
    const spent = !learn(s, 'camp_discipline').length && pointsLeft(h, 'squire') === 0;
    const other = learnBlocked(h, 'unyielding') === 'Not this hero\'s tree.';
    h.level = 26;
    const kept = learn(s, 'shield_drill', 'b').length && h.forks.shield_drill === 'a' && rankOf(h, 'shield_drill') === 4;
    act(s, startRun(s, 'ashen_crypt'));
    const inRun = !learn(s, 'camp_discipline').length;
    const p = make('human', 'warlord', 60, 85);
    for (let n = 0; n < 5; n++) learn(p, 'command', 'a');
    const capEarly = learnBlocked(p.hero, 'warband');
    spend(p);
    const cap = rankOf(p.hero, 'warband') === 1 && rankOf(p.hero, 'take_the_field') === 1;
    check(ok1 && needPick && fork[0]?.pick === 'a' && h.forks.shield_drill === 'a' && early && move.length && moveLine?.hl && spent && other && kept && inRun &&
      capEarly?.startsWith('Opens at 10') && cap,
      `learning: ranks one at a time, rank 3 only with a version picked (kept from then on), the move at 5 points in its tree (a highlight in the Chronicle), the capstone at 10, nothing past the points earned, in another class's tree or in a run`);
  }

  // What skills add up to: ranks 1 and 2 the branch's own effect, ranks 3 to 5 the version picked; a starting class's
  // tree keeps working once the hero has evolved.
  {
    const s = make('human', 'paladin', 60, 86), h = s.hero;
    h.skills = { ...h.skills, shield_drill: 4 };
    h.forks = { ...h.forks, shield_drill: 'a' };
    const fx = fxOf(h);
    const close = (a, b) => Math.abs(a - b) < 1e-9;
    check(close(fx.injury, -0.06) && close(fx.trapWound, -0.2) && close(bonuses(h).injury, CLASS_PLAY.paladin.bonus.injury * 0.94) &&
      injuryChance(h, RUN_BY_ID.kingsbarrow, 1, 'trap') < injuryChance({ ...h, skills: {} }, RUN_BY_ID.kingsbarrow, 1, 'trap'),
      `skills add up: a Paladin with the Squire's Shield Drill at rank 4 (Hold Fast) is hurt 6% less often and 20% less by a failed Trap, on top of the Paladin's own`);
  }

  // The run card's chance counts skills exactly: three heroes whose moves roll failed rooms again (two of them Halflings,
  // whose luck comes after the moves), each sent into a run 2,000 times with fresh dice, clear as often as their card says
  // (within 3 points).
  // Each move works at most once a run.
  {
    const trials = [['halfling', 'warlock', 'shattered_throne', 87], ['human', 'shadowdancer', 'split_stair', 88], ['halfling', 'sharpshooter', 'split_stair', 89]];
    const out = trials.map(([race, cls, runId, seed]) => {
      const base = make(race, cls, 60, seed);
      spend(base);
      const d = RUN_BY_ID[runId];
      const want = powerFor(base.hero, d, 0.6);
      let cleared = 0, twice = false, saved = 0;
      for (let n = 0; n < 2000; n++) {
        const s = structuredClone(base);
        s.rng = (seed * 7919 + n * 2654435761) >>> 0;
        act(s, startRun(s, runId));
        const { events } = catchUp(s, s.clock + 10 * HOUR);
        if (events.find((e) => e.type === 'runEnd')?.cleared) cleared += 1;
        const casts = events.filter((e) => e.type === 'cast' && SKILLS[e.move]?.fx.reroll);
        if (new Set(casts.map((e) => e.move)).size < casts.length) twice = true;
        saved += casts.filter((e) => e.saved).length;
        for (const e of events.filter((x) => x.type === 'cast')) if (!skillLines.some((l) => l.move === e.move)) skillLines.push(...act(s, [e]).map((w) => ({ ...w.line, move: e.move })));
      }
      return { cls, d, want, got: cleared / 2000, twice, saved, moves: fxOf(base.hero).rerolls.length };
    });
    check(out.every((o) => Math.abs(o.got - o.want) <= 0.03 && !o.twice && o.saved > 0 && o.moves >= 2),
      `the run card's chance counts skills exactly: ${out.map((o) => `a ${CLASSES[o.cls].name} in ${o.d.name.replace(/^The /, 'the ')} ${pct(o.want)} worked out, ${pct(o.got)} in 2,000 played (${o.moves} moves that roll again)`).join('; ')}; each move rolled again at most once a run`);
  }

  // Skills work only in runs: nine hours of questing with every point spent end exactly as nine hours with none.
  {
    const a = make('human', 'archmage', 60, 90), b = structuredClone(a);
    spend(a);
    const all = pointsToSpend(a.hero) === 0;
    act(a, startQuest(a, 'unmade_country')); act(b, startQuest(b, 'unmade_country'));
    catchUp(a, a.clock + 9 * HOUR); catchUp(b, b.clock + 9 * HOUR);
    // (the highest power, kept for the Hall, follows the power the Hero tab shows, which skills raise)
    const strip = (s) => { const c = structuredClone(s); c.hero.skills = {}; c.hero.forks = {}; c.hero.peak = 0; c.chronicle = []; return JSON.stringify(c); };
    check(all && strip(a) === strip(b), 'skills work only in runs: nine hours of questing with all 30 points spent end exactly as nine hours with none');
  }

  // The half floor (Realmwalker's hard rule) with skills: every level-40 class with every branch of its line at rank 5 in
  // the version that hurts least or rests least, every move and capstone, a Guard and a Mender at bond rank 5, Cautious,
  // mending and a great surplus of power: injuries and rests never below half their base.
  {
    let low = Infinity, rest = Infinity;
    for (const cls of Object.keys(CLASSES).filter((c) => CLASSES[c].level === 40)) {
      const h = make('dwarf', cls, 72, 91).hero;
      const safer = (fx) => (fx.injury ?? 0) + (fx.trapWound ?? 0) + (fx.bossWound ?? 0) + (fx.rest ?? 0);
      for (const id of SKILL_IDS.filter((x) => Object.keys(TREES).includes(SKILLS[x].tree))) {
        const sk = SKILLS[id];
        h.skills[id] = sk.kind === 'branch' ? 5 : 1;
        if (sk.kind === 'branch') h.forks[id] = safer(sk.a.fx) <= safer(sk.b.fx) ? 'a' : 'b';
      }
      for (const [id, role] of [['garrick', 'guard'], ['nell', 'mender']]) {
        Object.assign(h, { hired: [id], companion: id, bond: { ...h.bond, [id]: BOND_HOURS[5] * 3600 } });
        for (const d of [RUN_BY_ID.kingsbarrow, RUN_BY_ID.frozen_host, ascend(RUN_BY_ID.frozen_host, 3)]) {
          for (const kind of ['fight', 'trap', 'boss']) low = Math.min(low, injuryChance(h, d, 1e6, kind, 'mending', 'cautious') / (kind === 'trap' ? INJURY_ON_TRAP : INJURY_ON_FAIL));
        }
        rest = Math.min(rest, restSeconds(h, 1) / REST_ONE, restSeconds(h, 2) / REST_BOTH);
      }
    }
    check(low >= FLOOR - 1e-9 && rest >= FLOOR - 1e-9,
      `injuries and rests never below half with every skill (all twelve level-40 classes, every branch at rank 5 the safer way, a Guard or Mender at bond rank 5, Cautious, mending, any surplus): the lowest injury chance ${pct(low)} of its base, the shortest rest ${pct(rest)}`);
  }

  // A run with moves, caught up in one call, equals the same a second at a time, and through the save string half way: a
  // Halfling Warlock whose Pact is called in and fails, and whose Infernal Contract pays for the failed run; a Dragoon
  // whose Dragon's Charge takes the first room in no time.
  {
    const findSeed = (race, cls, runId, test, p) => {
      for (let n = 0; n < 200; n++) {
        const s = make(race, cls, 60, 900 + n);
        spend(s);
        arm(s.hero, RUN_BY_ID[runId], p);
        act(s, startRun(s, runId));
        const probe = structuredClone(s);
        if (test(catchUp(probe, probe.clock + 10 * HOUR).events)) return s;
      }
      return null;
    };
    const throne = RUN_BY_ID.shattered_throne, vault = RUN_BY_ID.frostbound_vault;
    const warlock = findSeed('halfling', 'warlock', 'shattered_throne', (ev) => ev.some((e) => e.move === 'infernal_contract') && ev.some((e) => e.move === 'the_pact_called_in' && !e.saved), throne.difficulty * 1.2);
    const dragoon = findSeed('human', 'dragoon', 'frostbound_vault', (ev) => ev.some((e) => e.type === 'runEnd' && e.cleared), vault.difficulty * 1.6);
    const twoWays = (s) => {
      const jump = structuredClone(s), ticks = structuredClone(s);
      const r = catchUp(jump, s.clock + 10 * HOUR);
      for (let t = 1; t <= 10 * 3600; t++) catchUp(ticks, s.clock + t * 1000);
      const before = structuredClone(s);
      catchUp(before, s.clock + 0.5 * HOUR);
      const half = importSave(exportSave(before));
      catchUp(half, s.clock + 10 * HOUR);
      return { ok: same(jump, ticks) && same(jump, half), r };
    };
    const w = warlock && twoWays(warlock), g = dragoon && twoWays(dragoon);
    const room0 = g && g.r.events.find((e) => e.type === 'room');
    for (const e of w?.r.events ?? []) if (e.type === 'cast' && !skillLines.some((l) => l.move === e.move)) skillLines.push({ ...act(structuredClone(warlock), [e])[0].line, move: e.move });
    check(w?.ok && g?.ok && room0?.at === dragoon.clock && w.r.events.some((e) => e.type === 'injury') ,
      `a Halfling Warlock's failed Shattered Throne (the Pact called in and failing, so a wound; the Infernal Contract paying) and a Dragoon's Frostbound Vault (the first room in no time): one call equals a second at a time and the save string half way`);
  }

  // The temple unbinds every skill for two hours of the best open zone's gold (Rob's choice 21); the points wait to be
  // spent again. Not in a run, not without the gold, not with nothing learned.
  {
    const s = make('human', 'cleric', 60, 92), h = s.hero;
    const nothing = !respec(s).length;
    spend(s);
    const price = respecPrice(h);
    h.gold = price - 1;
    const poor = !respec(s).length;
    h.gold = price;
    const ev = respec(s);
    skillLines.push(...lines(act(s, ev)));
    check(nothing && poor && ev[0]?.gold === price && ev[0].points === 30 && h.gold === 0 && h.stats.respec === price && pointsToSpend(h) === 30 && !fxOf(h).moves.length &&
      price === Math.ceil(bestZone(h).goldPerHour * 2),
      `the temple unbinds every skill for two hours of the best zone's gold (${fmt(price)} at level 60): all 30 points back to spend, never in a run, without the gold or with nothing learned`);
  }

  // A save from version 6 (a level-68 Paladin in the Shattered Throne going Bold) loads as version 7: nothing learned, every
  // point earned waiting to be spent, the run going on with no move used.
  {
    const v6 = JSON.parse(readFileSync(new URL('./fixtures/save-v6.json', import.meta.url), 'utf8'));
    const up = migrate(v6);
    const later = structuredClone(up);
    const r = catchUp(later, later.clock + 10 * HOUR);
    spend(later);
    check(v6.version === 6 && up.version === SAVE_VERSION && SKILL_IDS.every((id) => up.hero.skills[id] === 0) && up.activity.cast === 0 && up.hero.stats.respec === 0 &&
      pointsToSpend(up.hero) === 9 + 10 + 15 && up.activity.run === v6.activity.run && r.events.some((e) => e.type === 'runEnd') && pointsToSpend(later.hero) === 0 &&
      unlisted(toStored(later)).length === 0,
      `a version-6 save (a level-${v6.hero.level} ${v6.hero.race} ${v6.hero.cls} in ${RUN_BY_ID[v6.activity.run].name}, going ${APPROACHES[v6.activity.approach].name}) loads as version ${SAVE_VERSION}: nothing learned, all 34 points waiting, the run going on`);
  }

  // Careers spend their points as they go (tools/play.mjs), and have all three moves by level 60.
  {
    const c = runnerCareer('elf', 'scout', 3, { days: 30 });
    const h = c.save.hero;
    check(c.reached >= 50 && pointsToSpend(h) === 0 && fxOf(h).moves.length >= 3 && c.save.chronicle.some((l) => l.text.includes('a move of their own')),
      `a morning-and-evening career spends its points as it goes (an Elf Scout, a ${CLASSES[h.cls].name} at level ${c.reached}: ${fxOf(h).moves.map((id) => SKILLS[id].name).join(', ')})`);
  }

  const bad = skillLines.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(skillLines.length >= 8 && !bad.length, `the skills' Chronicle lines are whole (${skillLines.length} told above: a fork, a move, the moves as they happen, unbinding)${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);
}

console.log('\n15. Phase 4, step 5: balance, every class fork within 3%');
{
  const gear = gearSurvey(72); // the gear really worn at every level judged (level-60 gear past 60 until after Phase 7)
  const middle = (L) => middleGear(gear, L);
  // Every fork, in every span, play and gold worth (Rob's choice 6), worked out exactly from the run rules.
  const rows = forkTable(middle);
  const pc = (x) => `${x >= 0 ? '+' : ''}${(x * 100).toFixed(1)}%`;
  check(rows.length === 15 && FORKS.length === 9 && rows.every((f) => f.cells.length === 2 * GOLD_WEIGHTS.length),
    `the nine forks are judged in fifteen spans (the three level-20 forks over 20 to 39; the six level-40 forks over 40 to 59 and 60 to 72), mixed and runs only, at gold worth ${GOLD_WEIGHTS.join(', ')}`);
  for (const f of rows) check(f.cells.every((c) => Math.abs(c.gap) <= FORK_SLACK),
    `the ${CLASSES[f.a].name}–${CLASSES[f.b].name} fork, levels ${f.span.join(' to ')}: within ${FORK_SLACK * 100}% (runs ${pc(f.cells.find((c) => c.g === 1 && c.play === 'runs').gap)}; widest ${pc(f.worst.gap)})`);

  const again = forkTable(middle, undefined, REBORN), widest = again.reduce((w, f) => (Math.abs(f.worst.gap) > Math.abs(w.worst.gap) ? f : w));
  check(again.every((f) => Math.abs(f.worst.gap) <= FORK_SLACK),
    `every fork for a reborn hero too (every boon twice, the keep at 7): within ${FORK_SLACK * 100}% (widest ${pc(widest.worst.gap)}, the ${CLASSES[widest.a].name}–${CLASSES[widest.b].name}, levels ${widest.span.join(' to ')})`);

  // The working out against the game: heroes sent into runs through catchUp, thousands of times each.
  for (const r of forkPlayed(gear)) check(playedAgrees(r),
    `a level-${r.L} ${CLASSES[r.cls].name}'s ${r.d.name} worked out as played ${FORK_PLAYS.toLocaleString('en-GB')} times: XP a run ${Math.round(r.worked.xp).toLocaleString('en-GB')} / ${Math.round(r.played.xp).toLocaleString('en-GB')}, minutes ${(r.worked.secs / 60).toFixed(1)} / ${(r.played.secs / 60).toFixed(1)}, wounded ${pc(r.worked.wound).slice(1)} / ${pc(r.played.wound).slice(1)}, cleared ${pc(r.worked.clear).slice(1)} / ${pc(r.played.clear).slice(1)}`);

  // The blessing of wisdom pays XP and gold alike (step 5; XP alone before): a Cleric with Divine Favour, every roll sure,
  // through a dungeon with a Shrine before a Fight room.
  {
    const d = RUNS.find((x) => x.type === 'dungeon' && x.rooms.findIndex((r) => r.kind === 'shrine') >= 0 &&
      x.rooms.findIndex((r) => r.kind === 'shrine') < x.rooms.map((r) => r.kind).lastIndexOf('fight'));
    const save = fresh('human', 'apprentice', 4040);
    Object.assign(save.hero, { level: Math.max(40, d.level), cls: 'cleric', skills: { divine_favour: 1 }, forks: {} });
    save.hero.gear.weapon.power = 100000;
    save.hero.gear.relic = { ...save.hero.gear.weapon, id: 999999, slot: 'relic', kind: null, name: 'Plain Stone', prop: null }; // no find replaces it, so no property changes the pay
    act(save, startRun(save, d.id, 'steady'));
    const { events } = catchUp(save, save.clock + 3 * HOUR);
    const s = shares(d, save.hero, 'steady'), wise = wisdomOf(save.hero, 'fortune');
    const shrine = d.rooms.findIndex((r) => r.kind === 'shrine');
    const pays = events.filter((e) => e.type === 'pay' && e.run);
    const after = pays.slice(d.rooms.slice(0, shrine).filter((r) => r.kind === 'fight').length);
    const boss = after.at(-1), rooms = after.slice(0, -1);
    check(wise === WISDOM && rooms.length >= 1 && rooms.every((p) => p.xp === Math.round(s.room.xp * wise) && p.gold === Math.round(s.room.gold * wise)) &&
      boss.xp === Math.round(s.boss.xp * wise) && boss.gold === Math.round(s.boss.gold * wise),
      `the blessing of wisdom pays a quarter more XP and gold (a Cleric with Divine Favour in ${d.name}: each Fight room after the Shrine ${rooms[0]?.xp.toLocaleString('en-GB')} XP and ${rooms[0]?.gold.toLocaleString('en-GB')} gold, not ${s.room.gold.toLocaleString('en-GB')})`);
  }
}

console.log('\n16. Phase 5, step 2: dust, salvage and the enchanter');
{
  const told = []; // every line written below, checked at the end for words left unfilled
  const written = (ev, save) => told.push(...act(save, ev).map((w) => w.line ?? w));
  const piece = (h, slot, rarity, power, more = {}) => ({ id: ++h.nextItem, slot, rarity, power, name: 'Test Piece', kind: h.gear.weapon.kind, zone: null, at: NIGHT, prop: null, base: power, up: 0, reforged: false, sealed: null, veil: null, set: null, trophy: false, crafted: false, ...more });

  // Realmwalker's numbers, as the plan has them.
  check(SALVAGE_DUST.join() === '2,5,14,40,100,250' && ENCHANT_COST.join() === '25,50,110,240,500,900' &&
    PROP_SIZES.relic.boost.join() === '2,4,6,9,12,15' && PROP_SIZES.relic.reduce.join() === '2,4,7,10,12,15' &&
    PROP_SIZES.weapon.boost.join() === '1,2,4,5,7,9' && PROP_SIZES.weapon.reduce.join() === '1,2,4,6,7,9' && PROP_IDS.length === 5 &&
    TREASURE_DUST.chance === 1 / 3 && TREASURE_DUST.min === 20 && TREASURE_DUST.max === 40 && AUTO_SALVAGE_START === 1,
    'salvage pays 2, 5, 14, 40, 100 and 250 dust by rarity; the enchanter asks 25 to 900; five properties, a relic\'s 2 to 15%, a weapon\'s 1 to 9%; a Treasure room\'s pouch one in three, 20 to 40; auto-salvage starts at Uncommon');

  // Finds: better goes on; no better and at or under the auto-salvage line is salvaged; else the bag; a full bag salvages
  // its weakest. Off salvages nothing.
  {
    const save = fresh('human', 'squire', 1601), h = save.hero;
    h.gear.helm = piece(h, 'helm', 2, 50);
    const better = takeDrop(h, piece(h, 'helm', 0, 60), 1);
    const common = takeDrop(h, piece(h, 'helm', 0, 10), 1);
    const uncommon = takeDrop(h, piece(h, 'helm', 1, 10), 1);
    const rare = takeDrop(h, piece(h, 'helm', 2, 10), 1);
    const off = takeDrop(h, piece(h, 'helm', 0, 10), -1);
    const rareKept = h.bag.some((i) => i.id === rare.item.id);
    const dustBefore = h.dust;
    while (h.bag.length < BAG_SIZE) h.bag.push(piece(h, 'boots', 3, 40));
    const weakest = h.bag.reduce((w, i) => (i.power < w.power ? i : w));
    const full = takeDrop(h, piece(h, 'helm', 3, 45), 1);
    check(better.worn && !better.salvaged && common.salvaged && common.dust === 2 && uncommon.salvaged && uncommon.dust === 5 && !rare.salvaged &&
      rareKept && !off.salvaged && full.scrapped?.id === weakest.id && full.dust === salvageValue(weakest) &&
      h.bag.length === BAG_SIZE && h.dust === dustBefore + full.dust && h.stats.dust === h.dust && h.stats.salvaged === 3 && h.stats.sold === 0,
      'a find that beats what is worn goes on; one no better, Common or Uncommon, is salvaged as it is found (auto-salvage up to Uncommon); a Rare one goes in the bag; with auto-salvage off nothing is; a full bag salvages its weakest piece for dust, never sells it');
    const ids = h.bag.filter((i) => i.slot === 'boots').slice(0, 3).map((i) => i.id);
    const ev = salvage(save, ids);
    const before = save.salvage;
    setSalvage(save, 3); const epic = save.salvage; setSalvage(save, 7);
    check(ev[0]?.dust === 3 * 40 && h.bag.length === BAG_SIZE - 3 && h.dust === dustBefore + full.dust + 120 && before === 1 && epic === 3 && save.salvage === 3,
      'pieces salvaged from the bag pay their dust (three Epic boots, 120); auto-salvage can be set from Off to Up to Epic, nothing else');
    written(ev, save);
  }

  // Relics are found with a property; nothing else is; a Mythic weapon too comes without one.
  {
    const save = fresh('elf', 'scout', 1602);
    const drops = Array.from({ length: 3000 }, () => rollDrop(save, ZONE_BY_ID.stillwater));
    const relics = drops.filter((i) => i.slot === 'relic');
    const each = Object.fromEntries(PROP_IDS.map((k) => [k, relics.filter((i) => i.prop === k).length / relics.length]));
    check(relics.length > 300 && relics.every((i) => PROP_IDS.includes(i.prop)) && drops.filter((i) => i.slot !== 'relic').every((i) => i.prop === null) &&
      Object.values(each).every((x) => Math.abs(x - 0.2) < 0.04),
      `every relic is found with one of the five properties, each as likely (${Object.values(each).map((x) => `${Math.round(x * 100)}%`).join(', ')}); nothing else is found with one`);
  }

  // The properties count everywhere: questing's XP, gold and finds; runs' pay and their boss's extra piece; injuries and rests,
  // never below half.
  {
    const save = fresh('human', 'squire', 1603), h = save.hero, zone = ZONE_BY_ID.thornwood;
    const plainXp = xpRate(h, zone), plainGold = goldRate(h, zone), plainDrop = dropChance(h, zone), plainPay = runPay(RUN_BY_ID.drowned_chapel, h);
    h.gear.relic = piece(h, 'relic', 3, 20, { kind: null, prop: 'xp' });
    h.gear.weapon = { ...h.gear.weapon, rarity: 4, prop: 'xp' };
    const xp = xpRate(h, zone), pay = runPay(RUN_BY_ID.drowned_chapel, h);
    h.gear.relic.prop = 'gold'; h.gear.weapon.prop = 'drop';
    check(propsOf(h).gold === 0.09 && propsOf(h).drop === 0.07 && xp === Math.round(zone.xpPerHour * 1.1 * 1.16) && plainXp === Math.round(zone.xpPerHour * 1.1) &&
      goldRate(h, zone) === Math.round(plainGold * 1.09) && Math.abs(dropChance(h, zone) - plainDrop * 1.07) < 1e-12 && pay.xp === Math.round(plainPay.xp * 1.16) &&
      propWords(h.gear.relic) === '+9% gold' && propWords(h.gear.weapon) === '+7% finds',
      `the worn weapon's and relic's properties add up and count in questing and in runs (an Epic relic's +9% and a Legendary weapon's +7% XP: ${fmt(plainXp)} to ${fmt(xp)} XP an hour in Thornwood Edge; the Drowned Chapel ${fmt(plainPay.xp)} to ${fmt(pay.xp)} XP)`);
    // finds in a run: a boss's extra piece as often as the property says (every roll sure, 1,500 runs)
    const d = RUN_BY_ID.drowned_chapel;
    let extra = 0, n = 1500;
    for (let i = 0, tries = n; i < tries; i++) {
      const s = fresh('human', 'squire', 20000 + i), hh = s.hero;
      Object.assign(hh, { level: 30 });
      hh.gear.weapon = { ...hh.gear.weapon, power: 100000, rarity: 5, prop: 'drop' };
      hh.gear.relic = piece(hh, 'relic', 4, 100000, { kind: null, prop: 'drop' });
      s.salvage = -1;
      act(s, startRun(s, d.id, 'steady'));
      const { events } = catchUp(s, s.clock + 3 * HOUR);
      if (!events.some((e) => e.type === 'runEnd' && e.cleared)) { n -= 1; continue; } // only cleared runs reach the boss's hoard
      const fromBoss = events.filter((e) => e.type === 'drop' && e.run === d.id && e.room === roomsOf(d).length - 1).length;
      const blessedFortune = events.some((e) => e.type === 'room' && e.blessing === 'fortune');
      extra += fromBoss - bossDrops(d) - (blessedFortune ? 1 : 0);
    }
    const want = 0.09 + 0.12;
    check(Math.abs(extra / n - want) < 0.035,
      `finds count in runs: +21% finds (a Mythic weapon's 9% and a Legendary relic's 12%) brings the boss's extra piece in ${Math.round((extra / n) * 100)}% of ${fmt(n)} cleared runs of ${d.name} (want 21%)`);
    // the half floors: every reduction there is together (a Dwarf Cleric with Garrick or Nell at rank 5, Cautious, mending,
    // the properties at their largest) stops at half
    const dw = fresh('dwarf', 'apprentice', 1604).hero;
    Object.assign(dw, { level: 60, cls: 'cleric', hired: ['garrick', 'nell'], companion: 'garrick', bond: { garrick: 1e9, nell: 1e9 } });
    dw.gear.weapon = { ...dw.gear.weapon, rarity: 5, prop: 'injury' };
    dw.gear.relic = { ...dw.gear.weapon, id: 99, slot: 'relic', kind: null, rarity: 4, prop: 'injury' };
    const injury = injuryMult(dw, RUN_BY_ID.shattered_throne, 1, 'mending', 'cautious');
    dw.companion = 'nell'; dw.gear.weapon.prop = 'rest'; dw.gear.relic.prop = 'rest';
    check(injury === FLOOR && restSeconds(dw, 2) === Math.round(REST_BOTH * FLOOR) && propsOf(dw).rest === 0.21,
      'with every reduction there is (a Dwarf Cleric, a Guard or a Mender at bond rank 5, Cautious, mending), the properties at their largest (21% fewer injuries, rests 21% shorter) included, injuries and rests stop at half');
  }

  // The enchanter: Inscribe a weapon with none, Reroll, Choose; priced by rarity; not in a run, not without the dust.
  {
    const save = fresh('human', 'squire', 1605), h = save.hero;
    h.gear.weapon = { ...h.gear.weapon, rarity: 2 };
    h.dust = 109;
    const poor = enchant(save, 'weapon', 'inscribe');
    h.dust = 1000;
    const ins = enchant(save, 'weapon', 'inscribe');
    const again = enchant(save, 'weapon', 'inscribe');
    const had = h.gear.weapon.prop;
    const re = enchant(save, 'weapon', 'reroll');
    const other = PROP_IDS.find((k) => k !== h.gear.weapon.prop);
    const same = enchant(save, 'weapon', 'choose', h.gear.weapon.prop);
    const ch = enchant(save, 'weapon', 'choose', other);
    const none = enchant(save, 'helm', 'inscribe');
    h.gear.relic = piece(h, 'relic', 3, 10, { kind: null, prop: 'xp' });
    const relic = enchant(save, 'relic', 'choose', 'rest');
    check(!poor.length && ins[0]?.dust === 110 && PROP_IDS.includes(had) && !again.length && re[0]?.dust === 66 && re[0].was === had && !same.length &&
      ch[0]?.dust === 165 && h.gear.weapon.prop === other && !none.length && relic[0]?.dust === 360 && h.gear.relic.prop === 'rest' &&
      h.dust === 1000 - 110 - 66 - 165 - 360 && h.stats.enchant === 110 + 66 + 165 + 360 && enchantCost(h.gear.weapon, 'choose') === 165,
      'the enchanter inscribes a Rare weapon with none for 110 dust, rerolls it for 66 and binds the one chosen for 165 (an Epic relic 360); a piece already inscribed, the same property chosen, a helm and too little dust are refused');
    [ins, re, ch, relic].forEach((ev) => written(ev, save));
    act(save, startRun(save, 'ashen_crypt', 'steady'));
    check(!enchant(save, 'weapon', 'reroll').length, 'nothing is enchanted while the hero is in a run');
  }

  // A run with a Treasure room's dust, auto-salvage and a full bag: one call equals a second at a time and the save string.
  {
    let found = null;
    for (let seed = 1; seed < 400 && !found; seed++) {
      const save = fresh('halfling', 'scout', 16000 + seed), h = save.hero;
      Object.assign(h, { level: 20 });
      for (const slot of Object.keys(h.gear)) h.gear[slot] = piece(h, slot, 2, 30, { kind: h.gear[slot]?.kind ?? null }); // most finds no better
      while (h.bag.length < BAG_SIZE) h.bag.push(piece(h, 'boots', 0, 1));
      act(save, startRun(save, 'drowned_chapel', 'bold'));
      const probe = structuredClone(save);
      const r = catchUp(probe, probe.clock + 9 * HOUR);
      if (r.events.some((e) => e.type === 'dust') && r.events.some((e) => e.type === 'drop' && e.salvaged) && r.events.some((e) => e.type === 'drop' && e.scrapped)) found = known(save);
    }
    const jump = structuredClone(found), ticks = structuredClone(found), half = importSave(exportSave(structuredClone(found)));
    const r = catchUp(jump, found.clock + 9 * HOUR);
    for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, found.clock + t * 1000);
    catchUp(half, found.clock + 9 * HOUR);
    const dust = r.events.filter((e) => e.type === 'dust');
    check(same(jump, ticks) && same(jump, half) && dust.length && dust.every((e) => e.dust >= 20 && e.dust <= 40),
      `a run with a pouch of dust (${dust.map((e) => e.dust).join(', ')}), finds salvaged as they come and a full bag: one call equals a second at a time, and the save string`);
    told.push(...act(structuredClone(found), r.events).map((w) => w.line ?? w));
  }

  // A pouch of dust in one Treasure room in three.
  {
    let rooms = 0, pouches = 0;
    for (let i = 0; i < 600; i++) {
      const s = fresh('human', 'squire', 30000 + i);
      Object.assign(s.hero, { level: 30 });
      s.hero.gear.weapon.power = 100000;
      act(s, startRun(s, 'drowned_chapel', 'steady'));
      const { events } = catchUp(s, s.clock + 3 * HOUR);
      rooms += events.filter((e) => e.type === 'room' && e.kind === 'treasure').length;
      pouches += events.filter((e) => e.type === 'dust').length;
    }
    check(Math.abs(pouches / rooms - 1 / 3) < 0.04, `a Treasure room holds a pouch of dust ${Math.round((pouches / rooms) * 100)}% of the time (${fmt(rooms)} rooms; want one in three)`);
  }

  // A save from version 7 (a Tiefling Ranger in the Drowned Chapel going Bold) loads as version 8: no dust, auto-salvage up to
  // Uncommon, every relic it had with a property and no weapon with one, the run going on.
  {
    const v7 = JSON.parse(readFileSync(new URL('./fixtures/save-v7.json', import.meta.url), 'utf8'));
    const up = migrate(v7);
    const all = [...Object.values(up.hero.gear).filter(Boolean), ...up.hero.bag];
    const later = structuredClone(up);
    const r = catchUp(later, later.clock + 10 * HOUR);
    check(v7.version === 7 && up.version === SAVE_VERSION && up.hero.dust === 0 && up.salvage === 1 && up.hero.stats.salvaged === 0 &&
      all.filter((i) => i.slot === 'relic').length >= 2 && all.every((i) => (i.slot === 'relic' ? PROP_IDS.includes(i.prop) : i.prop === null)) &&
      up.activity.run === v7.activity.run && r.events.some((e) => e.type === 'runEnd') && unlisted(toStored(later)).length === 0,
      `a version-7 save (a level-${v7.hero.level} ${v7.hero.race} ${v7.hero.cls} in ${RUN_BY_ID[v7.activity.run].name}, going ${APPROACHES[v7.activity.approach].name}) loads as version ${SAVE_VERSION}: no dust yet, auto-salvage up to Uncommon, each of its ${all.filter((i) => i.slot === 'relic').length} relics with a property, the run going on`);
  }

  // Careers salvage and inscribe as they go (tools/play.mjs).
  {
    const c = runnerCareer('dwarf', 'squire', 4, { days: 20 });
    const h = c.save.hero;
    check(h.stats.salvaged > 50 && h.stats.dust > 1000 && h.gear.weapon.prop && h.stats.enchant > 0 && h.stats.sold === 0,
      `a morning-and-evening career salvages and inscribes (level ${c.reached} after 20 days: ${fmt(h.stats.salvaged)} pieces salvaged, ${fmt(h.stats.dust)} dust, ${fmt(h.stats.enchant)} spent, the weapon ${propWords(h.gear.weapon)}, the relic ${propWords(h.gear.relic)})`);
  }

  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.length >= 6 && !bad.length, `the Chronicle's lines for salvage, dust and the enchanter are whole (${told.length} told above)${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);
}

console.log('\n17. Phase 5, step 3: the shop, the blacksmith and the tavern');
{
  const told = [];
  const keep = (save, events) => told.push(...act(save, events).map((w) => w.line ?? w));
  const piece = (h, slot, rarity, power, more = {}) => ({ id: ++h.nextItem, slot, rarity, power, name: 'Test Piece', kind: h.gear.weapon.kind, zone: null, at: NIGHT, prop: null, base: power, up: 0, reforged: false, sealed: null, veil: null, set: null, trophy: false, crafted: false, ...more });
  const at = (race, cls, level, seed = 1) => { const sv = fresh(race, cls, seed); Object.assign(sv.hero, { level, gold: 10_000_000 }); return sv; };

  // The plan's numbers.
  check(SHOP.size === 4 && SHOP.restockHours === 6 && SHOP.hours.join() === '0.1,0.25,0.58,1.25,2.5' && SMITH.max === 5 && SMITH.step === 0.1 &&
    SMITH.reforge === 1.4 && DRINK_HOURS === 8 && DRINKS.length === 4 && DRINKS.every((d) => d.hours === 1) && DISCOUNT.tiefling === 0.9 && !DRINKS.some((d) => d.fx.gold) &&
    DRINKS.map((d) => Object.entries(d.fx).map(([k, n]) => `${k}${n}`).join()).join() === 'xp0.1,drop0.2,injury0.2,rest0.2',
    `the plan's numbers: four pieces in the shop every six hours at ${SHOP.hours.join(', ')} hours of gold (Common to Legendary); the smith +1 to +${SMITH.max}, a tenth each, at ${SMITH.hours.join(', ')} hours for a Legendary piece (set by the simulator); four drinks of an hour's gold each, for eight hours: +10% XP, +20% finds, 20% fewer injuries, rests 20% shorter, none for gold`);

  // Prices: hours of the best open zone's gold, a Tiefling 10% less at the shop, the smith and the tavern only.
  {
    const dwarf = at('dwarf', 'squire', 30), tief = at('tiefling', 'squire', 30);
    dwarf.hero.injuries = tief.hero.injuries = 1;
    const g = bestZone(dwarf.hero).goldPerHour;
    const ale = drinkPrice(dwarf.hero, 'ale'), aleT = drinkPrice(tief.hero, 'ale');
    const w = piece(dwarf.hero, 'helm', 4, 100), wT = piece(tief.hero, 'helm', 4, 100);
    check(goldHour(dwarf.hero) === g && ale === g && aleT === Math.ceil(g * 0.9) && upgradePrice(dwarf.hero, w) === Math.ceil(SMITH.hours[0] * g) &&
      upgradePrice(tief.hero, wT) === Math.ceil(SMITH.hours[0] * g * 0.9) && shopPrice(dwarf.hero, w) === Math.ceil(2.5 * g) &&
      healPrice(tief.hero, { kind: 'quest' }) === healPrice(dwarf.hero, { kind: 'quest' }) && hireFee(tief.hero) === hireFee(dwarf.hero),
      `prices are hours of the best open zone's gold (level 30: ${fmt(g)} an hour; an ale ${fmt(ale)}, a Legendary +1 ${fmt(upgradePrice(dwarf.hero, w))}, a Legendary in the shop ${fmt(shopPrice(dwarf.hero, w))}); a Tiefling pays 10% less there (an ale ${fmt(aleT)}) but not at the temple or the Guild`);
  }

  // The shop: rolled the first time it is looked at in a window, the same until the next; one fresh stock however long away;
  // four pieces in the hero's own kind at the best zone's tier, never Mythic, never above Legendary's range there.
  {
    let mythic = 0, kindOk = true, top = true, n = 0, rarer = 0, rolled = 0;
    for (let seed = 1; seed <= 150; seed++) {
      const sv = at('human', ['squire', 'scout', 'apprentice'][seed % 3], 20 + (seed % 40), seed);
      act(sv, lookInShop(sv));
      const z = bestZone(sv.hero);
      for (const i of sv.shop.items) {
        n += 1;
        if (i.rarity >= MYTHIC) mythic += 1;
        if (i.kind && i.kind !== (i.slot === 'weapon' ? CLASSES[sv.hero.cls].weapon : CLASSES[sv.hero.cls].style)) kindOk = false;
        if (i.power > Math.round(POWER_RANGES[MYTHIC - 1][1] * (1 + TIER_STEP * (z.tier - 1)))) top = false;
        if (i.rarity >= 2) rarer += 1;
      }
      const probe = structuredClone(sv);
      for (let k = 0; k < 40; k++) { probe.rng = seed * 100 + k; rolled += rollDrop(probe, z).rarity >= 2 ? 1 : 0; }
    }
    const sv = at('elf', 'apprentice', 40, 3);
    act(sv, lookInShop(sv));
    const first = JSON.stringify(sv.shop);
    sv.clock += 2 * HOUR; act(sv, lookInShop(sv));
    const kept = JSON.stringify(sv.shop) === first;
    const w0 = shopWindow(sv);
    sv.clock += 7 * 24 * HOUR; act(sv, lookInShop(sv));
    check(n === 600 && !mythic && kindOk && top && kept && sv.shop.window === w0 + 28 && JSON.stringify(sv.shop) !== first && rarer / n > rolled / 6000,
      `the shop: four pieces in the hero's own kind, never Mythic nor above Legendary at the best zone's tier (${n} looked at); Rare or better ${Math.round((rarer / n) * 100)}% of the time against ${Math.round((rolled / 6000) * 100)}% for a find (the better of two rolls); the same stock all through its six hours, and one fresh stock after a week away`);
  }

  // Buying: gold paid, the piece on if it is better (the old one to the bag), else in the bag; gone from the shop.
  {
    const sv = at('dwarf', 'squire', 25, 4), h = sv.hero;
    act(sv, lookInShop(sv));
    const item = sv.shop.items[0], price = shopPrice(h, item), gold = h.gold, worn = h.gear[item.slot];
    h.gear[item.slot] = worn ? { ...worn, power: 1, base: 1 } : null;
    const e = buy(sv, item.id);
    keep(sv, e);
    const sv2 = at('dwarf', 'squire', 25, 4), h2 = sv2.hero;
    act(sv2, lookInShop(sv2));
    const item2 = sv2.shop.items[0];
    h2.gear[item2.slot] = piece(h2, item2.slot, 4, 99999);
    const e2 = buy(sv2, item2.id);
    check(e[0]?.worn && h.gear[item.slot].id === item.id && h.gold === gold - price && h.stats.shop === price && sv.shop.items.length === 3 &&
      !sv.shop.items.some((i) => i.id === item.id) && !e2[0]?.worn && h2.bag.some((i) => i.id === item2.id) && !buy(sv, item.id).length,
      `buying: ${fmt(price)} gold for a ${RARITIES[item.rarity].name} ${item.slot}, put on as it beats what was worn (a weaker one goes in the bag), and gone from the shop`);
  }

  // The smith: +1 to +5, each a tenth of the power the piece was found with (1.5 times at +5); no further.
  {
    const sv = at('human', 'squire', 50, 5), h = sv.hero;
    h.gear.helm = piece(h, 'helm', 3, 80);
    const powers = [];
    for (let k = 0; k < 5; k++) { keep(sv, upgrade(sv, 'helm')); powers.push(h.gear.helm.power); }
    const more = upgrade(sv, 'helm').length;
    h.gear.weapon = { ...h.gear.weapon, rarity: MYTHIC, power: 180, base: 180 };
    keep(sv, upgrade(sv, 'weapon'));
    check(powers.join() === '88,96,104,112,120' && h.gear.helm.up === 5 && !more && h.gear.weapon.power === 198 && h.gear.weapon.up === 1 && h.stats.smith > 0 &&
      salvageValue(h.gear.helm) === Math.round(SALVAGE_DUST[3] * 2.25) && upPower(80, 5) === 120,
      `the smith: a found power of 80 goes ${powers.join(', ')} from +1 to +5 and no further; the Mythic weapon too (180 to 198); salvaging a +5 piece pays twice and a quarter the dust`);
    // Reforging: once, at +5, a rarity up (Legendary at most), the +5 kept, the power moved to the same place in the new range.
    const before = h.gear.helm;
    const notYet = (() => { const t = structuredClone(sv); t.hero.gear.helm = { ...before, up: 4, power: upPower(80, 4) }; return reforge(t, 'helm').length; })();
    const price = reforgePrice(h, before);
    keep(sv, reforge(sv, 'helm'));
    const after = h.gear.helm;
    const again = reforge(sv, 'helm').length;
    const legendary = (() => { const t = structuredClone(sv); t.hero.gear.boots = piece(t.hero, 'boots', 4, 100, { up: 5, power: 150 }); return reforge(t, 'boots').length; })();
    const mythicRe = (() => { const t = structuredClone(sv); t.hero.gear.weapon = { ...t.hero.gear.weapon, up: 5, power: 270 }; return reforge(t, 'weapon').length; })();
    check(!notYet && after.rarity === 4 && after.up === 5 && after.reforged && after.base === reforgeBase(before) && after.base === Math.round((80 * 40) / 23) &&
      after.power === upPower(after.base, 5) && !again && !legendary && !mythicRe && price > 0,
      `reforging: only at +5, once, an Epic helm (80, +5: 120) to Legendary at ${fmt(price)} gold (found power ${after.base}, +5 kept: ${after.power}); never past Legendary, never the Mythic weapon`);
  }

  // The tavern: a drink lasts eight hours of the hero's time (questing, a run, a rest; not camp), one of each at a time.
  {
    const sv = at('human', 'squire', 30, 6), h = sv.hero;
    act(sv, startQuest(sv, 'pale_road'));
    const plainXp = xpRate(h, ZONE_BY_ID.pale_road);
    keep(sv, drink(sv, 'ale'));
    const twice = drink(sv, 'ale').length;
    const aleXp = xpRate(h, ZONE_BY_ID.pale_road);
    sv.activity.secs = SESSION - 2 * 3600; // two hours of the outing left: then six hours at camp
    catchUp(sv, sv.clock + 6 * HOUR);
    const leftAtCamp = h.drinks.ale;
    catchUp(sv, sv.clock + 10 * HOUR);
    const still = h.drinks.ale === leftAtCamp && sv.activity.kind === 'camp';
    act(sv, startQuest(sv, 'pale_road'));
    catchUp(sv, sv.clock + 6 * HOUR);
    check(Math.abs(aleXp / plainXp - 1.1) < 0.001 && !twice && leftAtCamp === DRINK_SECONDS - 2 * 3600 && still && h.drinks.ale === 0,
      `the tavern: an Emberroot Ale makes questing pay 10% more XP (${fmt(plainXp)} to ${fmt(aleXp)} an hour); one at a time; it wears off over eight hours of the hero's time, not at camp`);
    // A drink running out part way through questing, and others through a run: one call equals a second at a time, and the save string.
    const sv2 = at('human', 'scout', 40, 7);
    sv2.hero.gear.weapon = { ...sv2.hero.gear.weapon, power: 600, base: 600 };
    known(sv2);
    for (const id of DRINK_IDS) act(sv2, drink(sv2, id));
    act(sv2, startRun(sv2, 'frostbound_vault', 'bold'));
    sv2.hero.drinks.tonic = 1234; sv2.hero.drinks.posset = 5 * 3600 + 17;
    const jump = structuredClone(sv2), ticks = structuredClone(sv2), half = structuredClone(sv2);
    const r = catchUp(jump, sv2.clock + 9 * HOUR);
    for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, sv2.clock + t * 1000);
    catchUp(half, sv2.clock + 3 * HOUR + 7000);
    const back = importSave(exportSave(half));
    catchUp(back, sv2.clock + 9 * HOUR);
    check(same(jump, ticks) && same(jump, back) && r.events.some((e) => e.type === 'runEnd') && DRINK_IDS.every((id) => jump.hero.drinks[id] === 0),
      `drinks wearing off part way through a run and questing: one call equals a second at a time, and through the save string (${r.events.filter((e) => e.type === 'room').length} rooms)`);
    // Drinks count where they say: the tonic's finds, the brew's injuries, the posset's rest; never power.
    const plain = at('dwarf', 'squire', 40, 8), drunk = at('dwarf', 'squire', 40, 8);
    for (const id of DRINK_IDS) act(drunk, drink(drunk, id));
    const b0 = bonuses(plain.hero), b1 = bonuses(drunk.hero);
    check(Math.abs(b1.drop / b0.drop - 1.2) < 1e-9 && Math.abs(b1.injury / b0.injury - 0.8) < 1e-9 && Math.abs(b1.rest / b0.rest - 0.8) < 1e-9 && b1.power === b0.power &&
      b1.gold === b0.gold && runPower(drunk.hero, RUN_BY_ID.kingsbarrow) === runPower(plain.hero, RUN_BY_ID.kingsbarrow) &&
      clearChance(drunk.hero, RUN_BY_ID.kingsbarrow) === clearChance(plain.hero, RUN_BY_ID.kingsbarrow),
      'the Foxglove Tonic +20% finds, the Widow\'s Brew 20% fewer injuries, the Hearthmoss Posset rests 20% shorter; no drink changes power, gold or a run\'s odds');
  }

  // Nothing in a run: the shop, the smith and the tavern wait until the hero is back.
  {
    const sv = at('human', 'squire', 30, 9);
    act(sv, lookInShop(sv));
    sv.hero.gear.helm = piece(sv.hero, 'helm', 4, 50, { up: 5, power: 75 });
    sv.hero.gear.boots = piece(sv.hero, 'boots', 3, 50, { up: 5, power: 75 });
    act(sv, startRun(sv, 'frostbound_vault'));
    check(!buy(sv, sv.shop.items[0].id).length && !upgrade(sv, 'weapon').length && !reforge(sv, 'boots').length && !drink(sv, 'ale').length,
      'in a run nothing can be bought, upgraded, reforged or drunk');
  }

  // A save from version 8 (a Dwarf Knight in the Frostbound Vault) loads as version 9: every piece as found, no drinks, the
  // shop not stocked yet, the run going on.
  {
    const v8 = JSON.parse(readFileSync(new URL('./fixtures/save-v8.json', import.meta.url), 'utf8'));
    const up = migrate(v8);
    const all = [...Object.values(up.hero.gear).filter(Boolean), ...up.hero.bag];
    const later = structuredClone(up);
    const r = catchUp(later, later.clock + 10 * HOUR);
    check(v8.version === 8 && up.version === SAVE_VERSION && all.every((i) => i.base === i.power && i.up === 0 && !i.reforged) && up.shop === null &&
      DRINK_IDS.every((id) => up.hero.drinks[id] === 0) && up.hero.stats.smith === 0 && up.activity.run === v8.activity.run && r.events.some((e) => e.type === 'runEnd') &&
      unlisted(toStored(later)).length === 0,
      `a version-8 save (a level-${v8.hero.level} ${v8.hero.race} ${v8.hero.cls} in ${RUN_BY_ID[v8.activity.run].name}) loads as version ${SAVE_VERSION}: ${all.length} pieces as found (+0), no drinks, the shop to be stocked, the run going on`);
  }

  // Careers spend their gold (tools/play.mjs): the smith, the shop, the tavern; and the gold rule holds for them.
  {
    const c = runnerCareer('tiefling', 'scout', 2, { days: 20 });
    const h = c.save.hero;
    const ups = Object.values(h.gear).filter(Boolean).map((i) => i.up);
    check(h.stats.smith > 0 && h.stats.tavern > 0 && ups.every((n) => n >= 2) && h.stats.smith > h.stats.tavern,
      `a morning-and-evening career spends its gold (level ${c.reached} after 20 days: ${fmt(h.stats.smith)} at the smith, ${fmt(h.stats.shop)} at the shop, ${fmt(h.stats.tavern)} at the tavern; worn at +${ups.join(', +')})`);
    const peaks = [];
    for (const race of ['human', 'dwarf', 'tiefling']) for (const cls of ['squire', 'scout', 'apprentice']) peaks.push(playCareer('twice', race, cls, 1).idlePeak);
    check(median(peaks) <= IDLE_GOLD_HOURS, `gold held after spending: the middle of nine careers holds at most ${median(peaks).toFixed(1)} hours of best-zone gold at any visit to level 60 (the rule: ${IDLE_GOLD_HOURS})`);
  }

  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.length >= 9 && !bad.length && told.some((l) => /^Bought: /.test(l.text)) && told.some((l) => /to \+3/.test(l.text)) && told.some((l) => /^Reforged: /.test(l.text)) && told.some((l) => /drank an Emberroot Ale/.test(l.text)),
    `the Chronicle's lines for the shop, the smith and the tavern are whole (${told.length} told above: "${told.find((l) => /^Reforged/.test(l.text))?.text}")${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n18. Phase 5, step 4: sealed finds, the wardrobe, and every rarity on the sprite');
{
  const told = [];
  const written = (ev, save) => told.push(...act(save, ev).map((w) => w.line ?? w));
  const piece = (h, slot, rarity, power, more = {}) => ({ id: ++h.nextItem, slot, rarity, power, name: 'Test Piece', kind: slot === 'weapon' ? h.gear.weapon.kind : ['helm', 'armour', 'gloves', 'boots'].includes(slot) ? CLASSES[h.cls].style : null, zone: null, at: NIGHT, prop: null, base: power, up: 0, reforged: false, sealed: null, veil: null, set: null, trophy: false, crafted: false, ...more });
  const drawn = (h, slot) => JSON.stringify(drawnGear(h)[slot]);

  // The wrappings: a bundle from questing, a chest from a run's rooms, a coffer from a boss or anything Legendary or better.
  {
    const save = fresh('human', 'squire', 3), h = save.hero;
    const was = drawn(h, 'armour');
    const q = takeDrop(h, piece(h, 'helm', 1, 30), -1, 'quest');
    const r = takeDrop(h, piece(h, 'gloves', 2, 30), -1, 'room');
    const b = takeDrop(h, piece(h, 'boots', 1, 30), -1, 'boss');
    const leg = takeDrop(h, piece(h, 'armour', 4, 90), -1, 'quest');
    const bought = takeDrop(h, piece(h, 'relic', 1, 30), -1, null);
    check(q.sealed === 'bundle' && r.sealed === 'chest' && b.sealed === 'coffer' && leg.sealed === 'coffer' && bought.sealed === null &&
      wrapFor({ rarity: MYTHIC }, 'quest') === 'coffer' && sealedSlots(h).join() === 'helm,armour,gloves,boots',
      'a find that goes on arrives sealed: a bundle from questing, a chest from a run\'s rooms, a coffer from a boss and anything Legendary or better (a Mythic weapon too); a piece bought is not');
    check(drawn(h, 'armour') === was && drawnGear(h).helm === null && h.gear.helm.veil === null && JSON.parse(was).rarity === 0,
      'until it is opened the sprite keeps the slot\'s old look (the Common starting armour under a sealed Legendary one; an empty helm slot stays empty)');
    // one sealed find a slot: a better one takes its place, and the older goes to the bag opened, the veil kept
    const better = takeDrop(h, piece(h, 'armour', 4, 120), -1, 'room');
    const inBag = h.bag.find((i) => i.id === leg.item.id);
    check(better.worn && h.gear.armour.sealed === 'coffer' && inBag && inBag.sealed === null && inBag.veil === null && drawn(h, 'armour') === was,
      'one sealed find a slot: a better find takes its place, the older goes to the bag opened, and the sprite still keeps the look from before both');
    // the odds never wait for the player: a sealed piece counts at once
    const power = runPower(h);
    const opened = structuredClone(save);
    for (const slot of sealedSlots(opened.hero)) act(opened, openFind(opened, slot));
    check(power === runPower(opened.hero),
      `a sealed find counts at once: power ${power} sealed or opened`);
    // the smith and the enchanter wait for it to be opened
    h.gold = 1e9; h.dust = 1e6;
    check(!upgrade(save, 'armour').length && !enchant(save, 'relic', 'reroll').length, 'the smith and the enchanter will not work on a sealed find');
    // opening: the look, the wardrobe, the Chronicle's line (Epic and better in light)
    const before = h.wardrobe.length;
    written(openFind(save, 'armour'), save);
    written(openFind(save, 'helm'), save);
    check(!h.gear.armour.sealed && drawn(h, 'armour') === JSON.stringify({ rarity: 4, kind: 'mail', set: null }) && h.wardrobe.includes('armour:4:mail') && h.wardrobe.includes('helm:1:mail') &&
      h.wardrobe.length === before + 3 && h.wardrobe.includes('relic:1:') && !openFind(save, 'armour').length && told.some((l) => /^Light spills out of it: Legendary /.test(l.text)) && told.some((l) => /unwraps it: Uncommon /.test(l.text)),
      `opening a find shows it on the sprite and keeps its look in the wardrobe, with every look worn and not kept yet (the relic bought) ("${told[0]?.text}")`);
  }

  // A day questing and a run: worn finds come sealed and are told by their wrapping alone; one call equals a second at a time.
  {
    let found = null;
    for (let seed = 1; seed < 200 && !found; seed++) {
      const save = fresh('dwarf', 'squire', 18000 + seed), h = save.hero;
      Object.assign(h, { level: 12 });
      act(save, startRun(save, 'ashen_crypt', 'steady'));
      const probe = structuredClone(save);
      const r = catchUp(probe, probe.clock + 9 * HOUR);
      const drops = r.events.filter((e) => e.type === 'drop' && e.sealed);
      if (drops.some((e) => e.sealed === 'chest') && drops.some((e) => e.sealed === 'coffer') && drops.some((e) => e.sealed === 'bundle') && r.events.some((e) => e.type === 'runEnd' && e.cleared)) found = save;
    }
    if (!found) throw new Error('no run found for section 18');
    const jump = structuredClone(found), ticks = structuredClone(found), half = importSave(exportSave(structuredClone(found)));
    const r = catchUp(jump, found.clock + 9 * HOUR);
    for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, found.clock + t * 1000);
    catchUp(half, found.clock + 9 * HOUR);
    const drops = r.events.filter((e) => e.type === 'drop' && e.worn);
    const lines = act(structuredClone(found), r.events).map((w) => w.line ?? w).filter((l) => l?.k === 'find');
    check(found && same(jump, ticks) && same(jump, half) && drops.every((e) => e.sealed) && sealedSlots(jump.hero).length > 0,
      `a run and questing after it: every find that went on came sealed (${drops.map((e) => e.sealed).join(', ')}), and one call equals a second at a time and the save string`);
    const names = drops.map((e) => e.item.name);
    const wraps = lines.filter((l) => /^(Found: a bundle|A small chest|A coffer)/.test(l.text));
    check(wraps.length === drops.length && wraps.every((l) => !names.some((n) => l.text.includes(n))) && lines.some((l) => /^A small chest by the fallen foe/.test(l.text)) &&
      lines.some((l) => /^A coffer, sealed and stamped/.test(l.text)),
      `the Chronicle tells each of the ${wraps.length} sealed finds by its wrapping alone, never its name ("${lines.find((l) => /chest/.test(l.text))?.text}")`);
    const { moments } = awayStory(jump, r.events, act(structuredClone(found), r.events));
    check(!moments.some((m) => names.some((n) => m.text.includes(n))), '"While you were away" names no sealed find');
    told.push(...lines);
  }

  // The wardrobe: the starting kit kept; showing a look costs twice its rarity's salvage in dust, going back is free.
  {
    const save = fresh('human', 'squire', 5), h = save.hero;
    const kit = [...h.wardrobe];
    h.dust = 1000;
    takeDrop(h, piece(h, 'armour', 3, 60), -1, 'quest');
    act(save, openFind(save, 'armour'));
    const plain = lookId('armour', { rarity: 0, kind: 'mail' });
    const shown = show(save, 'armour', plain);
    const look1 = drawn(h, 'armour');
    const free = show(save, 'armour', null);
    takeDrop(h, piece(h, 'armour', 3, 50), -1, null);
    const notKept = show(save, 'armour', 'armour:5:mail');
    const otherStyle = 'armour:2:plate';
    h.wardrobe.push(otherStyle);
    const plate = show(save, 'armour', otherStyle);
    h.wardrobe.push('weapon:2:bow');
    const bow = show(save, 'weapon', 'weapon:2:bow');
    h.dust = 10;
    h.wardrobe.push('helm:4:mail');
    const poor = show(save, 'helm', 'helm:4:mail');
    check(kit.join() === 'weapon:0:sword,armour:0:mail' && SALVAGE_DUST.map((_, r) => showCost(`weapon:${r}:sword`)).join() === '4,10,28,80,200,500' &&
      shown[0]?.dust === 4 && look1 === JSON.stringify({ rarity: 0, kind: 'mail', sig: null, set: null }) && free[0]?.dust === 0 && h.show.weapon === null &&
      !notKept.length && plate[0]?.dust === 28 && h.show.armour === otherStyle && !bow.length && !canShow(h, 'weapon:2:bow') && !poor.length &&
      h.stats.wardrobe === 4 + 28 && h.dust === 10,
      'the wardrobe keeps the starting kit; showing a look costs twice its rarity\'s salvage (4 to 200 dust, a Mythic weapon 500) and going back is free; armour shows any style, a weapon only the class\'s family; a look never worn, or without the dust, is refused');
    // showing changes nothing but the look
    const a = structuredClone(save), b = structuredClone(save);
    b.hero.show = Object.fromEntries(Object.keys(b.hero.show).map((k) => [k, null]));
    catchUp(a, a.clock + 9 * HOUR);
    catchUp(b, b.clock + 9 * HOUR);
    check(a.hero.xp === b.hero.xp && a.hero.gold === b.hero.gold && a.hero.stats.found === b.hero.stats.found && runPower(a.hero) === runPower(b.hero),
      'a look shown changes nothing but the look: nine hours with and without it end the same');
  }

  // Evolving: a weapon shown of the old family goes; at 40 the signature pieces show, and are kept in the wardrobe.
  {
    const save = fresh('human', 'squire', 6), h = save.hero;
    Object.assign(h, { level: 20, dust: 100 });
    h.wardrobe.push('weapon:2:sword', 'helm:2:plate');
    act(save, show(save, 'weapon', 'weapon:2:sword'));
    act(save, show(save, 'helm', 'helm:2:plate'));
    act(save, evolve(save, 'berserker'));
    const berserker = h.show.weapon === null && h.show.helm === 'helm:2:plate' && h.wardrobe.includes('weapon:0:axe') && attackOf(h) === 'slash';
    const sv = fresh('human', 'scout', 7), g = sv.hero;
    Object.assign(g, { level: 40, cls: 'ranger', dust: 1000 });
    g.gear.cloak = piece(g, 'cloak', 2, 20);
    g.wardrobe.push('cloak:2:');
    act(sv, show(sv, 'cloak', 'cloak:2:'));
    act(sv, evolve(sv, 'beastmaster'));
    check(berserker && g.show.cloak === null && g.wardrobe.includes('cloak:sig:beastmaster') && wornId(g, 'cloak') === 'cloak:sig:beastmaster',
      'evolving: a new Berserker\'s sword shown goes back to the axe worn (a plate helm shown stays); a new Beastmaster\'s cloak shows its signature cape, kept in the wardrobe');
    // the plain cloak can be shown over the signature again, for its dust, and the sprite draws it
    const back = show(sv, 'cloak', 'cloak:2:');
    const refs = JSON.stringify(heroLook({ ...g, gear: drawnGear(g) }).refs);
    const sig = JSON.stringify(heroLook({ ...g, gear: drawnGear(g, g.gear, {}) }).refs);
    check(back[0]?.dust === 28 && refs !== sig && lookFrom('cloak:sig:beastmaster')?.sig === 'beastmaster' && lookFrom('cloak:sig:knight') === null && lookFrom('helm:5:plate') === null,
      'a plain cloak can be shown over the Beastmaster\'s signature cape (28 dust), and the sprite draws it');
  }

  // A sealed weapon keeps the old weapon's attack until opened.
  {
    const save = fresh('human', 'scout', 8), h = save.hero;
    Object.assign(h, { level: 20 });
    act(save, evolve(save, 'thief'));
    h.gear.weapon = { ...h.gear.weapon, kind: 'bow' }; // a bow still in hand (worn from the bag before evolving)
    takeDrop(h, piece(h, 'weapon', 2, 60, { kind: 'dagger' }), -1, 'quest');
    const sealedAttack = attackOf(h);
    act(save, openFind(save, 'weapon'));
    check(sealedAttack === 'shoot' && attackOf(h) === 'slash', 'a sealed weapon keeps the old one\'s attack until it is opened (a bow shoots, then the dagger slashes)');
  }

  // Every rarity changes the sprite: each step up, in every slot, for every class, armour style and weapon family.
  {
    const body = { race: 'human', build: 'male', skin: 'light', hairStyle: 'plain', hairColor: 'chestnut', beard: null, tail: false };
    let steps = 0;
    const flat = [];
    for (const cls of Object.keys(CLASSES)) for (const s of SLOTS) {
      const kinds = s.id === 'weapon' ? [CLASSES[cls].weapon] : ['helm', 'armour', 'gloves', 'boots'].includes(s.id) ? STYLES.map((x) => x.id) : [null];
      for (const kind of kinds) for (let r = 0; r < (s.id === 'weapon' ? MYTHIC : MYTHIC - 1); r++) {
        const at = (rarity) => JSON.stringify(heroLook({ ...body, cls, gear: { [s.id]: { rarity, kind, sig: null } } }).refs);
        steps += 1;
        if (at(r) === at(r + 1)) flat.push(`${cls} ${s.id} ${kind ?? ''} ${RARITIES[r].name}`);
      }
    }
    const sigSlots = Object.values(CLASSES).reduce((n, c) => n + Object.keys(c.signature ?? {}).length, 0);
    check(!flat.length, `every rarity changes the sprite: ${fmt(steps)} steps up (21 classes, every slot, every armour style, each class's weapon family, Common to Legendary, Mythic for weapons) each draw a different layer or colour${flat.length ? `; the same: ${flat.slice(0, 3).join('; ')}` : ''} (the ${sigSlots} signature pieces of the level-40 classes replace a slot's look at any rarity, as decided in Phase 0; the wardrobe can show the piece over them)`);
  }

  // A version-9 save loads as version 10: every piece opened, the wardrobe holding what is worn, the signature cape among them.
  {
    const v9 = JSON.parse(readFileSync(new URL('./fixtures/save-v9.json', import.meta.url), 'utf8'));
    const up = migrate(v9);
    const later = structuredClone(up);
    const r = catchUp(later, later.clock + 10 * HOUR);
    const all = [...Object.values(up.hero.gear).filter(Boolean), ...up.hero.bag];
    const worn = Object.keys(up.hero.gear).filter((s) => up.hero.gear[s]);
    check(v9.version === 9 && up.version === SAVE_VERSION && all.every((i) => i.sealed === null && i.veil === null) &&
      worn.every((s) => up.hero.wardrobe.includes(lookId(s, up.hero.gear[s]))) && up.hero.wardrobe.includes('cloak:sig:beastmaster') &&
      Object.values(up.hero.show).every((v) => v === null) && up.hero.stats.wardrobe === 0 && up.activity.run === v9.activity.run &&
      r.events.some((e) => e.type === 'runEnd') && unlisted(toStored(later)).length === 0,
      `a version-9 save (a level-${v9.hero.level} ${v9.hero.race} ${v9.hero.cls} in ${RUN_BY_ID[v9.activity.run].name}) loads as version ${SAVE_VERSION}: every piece opened, the ${up.hero.wardrobe.length} looks worn in the wardrobe (the signature cape among them), the run going on`);
    // a broken wardrobe is tidied: a look never kept is not shown, nonsense is dropped, a sealed piece in the bag is opened
    const bad = structuredClone(toStored(up));
    bad.hero.wardrobe.push('helm:9:plate', 'nonsense');
    bad.hero.show.helm = 'helm:3:cloth';
    if (bad.hero.bag[0]) Object.assign(bad.hero.bag[0], { sealed: 'chest', veil: { rarity: 0, kind: null } });
    const fixed = migrate(bad);
    check(!fixed.hero.wardrobe.includes('nonsense') && !fixed.hero.wardrobe.includes('helm:9:plate') && fixed.hero.show.helm === null && (!fixed.hero.bag[0] || fixed.hero.bag[0].sealed === null),
      'a damaged wardrobe loads tidied: looks that do not exist dropped, a look never kept not shown, nothing sealed in the bag');
  }

  // Careers open their finds as they visit, and the simulated player still reaches its marks.
  {
    const c = runnerCareer('elf', 'scout', 3, { days: 12 });
    const h = c.save.hero;
    check(sealedSlots(h).length <= 7 && h.wardrobe.length >= 14 && h.stats.smith > 0,
      `a morning-and-evening career opens its finds on each visit (level ${c.reached} after 12 days, ${h.wardrobe.length} looks in the wardrobe)`);
  }

  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.length >= 4 && !bad.length, `the Chronicle's lines for sealed finds and opening them are whole (${told.length} told above)${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n19. Phase 5, step 5: the sets');
{
  const told = [];
  const written = (ev, save) => told.push(...act(save, ev).map((w) => w.line ?? w));
  const setItem = (h, set, slot, rarity = 3, power = 60, more = {}) => {
    const kind = CLASSES[h.cls].style;
    return { id: ++h.nextItem, slot, rarity, power, name: setPieceName(SET_BY_ID[set], slot, kind), kind, zone: null, at: NIGHT, prop: null, base: power, up: 0, reforged: false, sealed: null, veil: null, set, trophy: false, ...more };
  };
  const wear = (h, set, slots, more = {}) => { for (const slot of slots) h.gear[slot] = setItem(h, set, slot, 3, 60, more); };
  // the Sigils: what counts is the sigils carried, not the pieces worn
  const carry = (h, set, slots) => { for (const slot of slots) { if (!h.sigils[set].includes(slot)) h.sigils[set].push(slot); h.carry[slot] = set; } };

  // Nineteen sets, one for each dungeon and raid, each answering one of its run's traits (the Ashen Crypt's its one).
  {
    const runs = RUNS.filter((d) => d.type === 'dungeon' || d.type === 'raid');
    check(SETS.length === 19 && runs.length === 19 && runs.every((d) => SET_BY_RUN[d.id]) && SETS.every((x) => RUN_BY_ID[x.run].traits.includes(x.trait) && ['guard', 'striker', 'mender', 'delver'].includes(x.role)),
      'nineteen sets, one for each dungeon and raid, each answering one of its run\'s traits with one of the four roles');
  }

  // Where set pieces come from: a cleared dungeon 1 in 4, a raid 1 in 2, the boss's first find; none from a failure.
  {
    const clears = (id, n, tier = 0, seed = 1) => {
      const save = fresh('human', 'squire', 19000 + seed), h = save.hero;
      Object.assign(h, { level: 60 });
      h.gear.weapon = { ...h.gear.weapon, power: 20000, base: 20000 };
      if (tier) h.ascents = { ...h.ascents, [id]: tier };
      let cleared = 0, pieces = 0;
      const got = [];
      for (let i = 0; i < n; i++) {
        h.injuries = 0;
        act(save, startRun(save, id, 'steady', tier));
        const r = catchUp(save, save.clock + 9 * HOUR);
        const end = r.events.find((e) => e.type === 'runEnd');
        if (end?.cleared) cleared += 1;
        const sets = r.events.filter((e) => e.type === 'drop' && e.item.set);
        pieces += sets.length;
        got.push(...sets.map((e) => e.item));
        h.bag = [];
      }
      return { cleared, pieces, got, h };
    };
    const dun = clears('frostbound_vault', 600), raid = clears('frozen_host', 300, 0, 2), asc = clears('frostbound_vault', 120, 1, 3);
    const rate = (x) => x.pieces / x.cleared;
    const okPiece = (i, h, set, min) => SET_SLOTS.includes(i.slot) && i.set === set && i.rarity >= min && i.rarity <= SET_RARITIES[1] && i.kind === CLASSES[h.cls].style && i.name === setPieceName(SET_BY_ID[set], i.slot, i.kind);
    check(dun.cleared > 500 && Math.abs(rate(dun) - SET_CHANCE.dungeon) < 0.05 && raid.cleared > 250 && Math.abs(rate(raid) - SET_CHANCE.raid) < 0.08 &&
      dun.got.every((i) => okPiece(i, dun.h, 'rimelock', 3)) && raid.got.every((i) => okPiece(i, raid.h, 'auroral', 3)) && asc.got.length && asc.got.every((i) => okPiece(i, asc.h, 'rimelock', 4)) &&
      new Set(dun.got.map((i) => i.slot)).size === 4,
      `a cleared dungeon brings a set piece ${(rate(dun) * 100).toFixed(1)}% of the time (want 25%), a raid ${(rate(raid) * 100).toFixed(1)}% (want 50%): helm, armour, gloves or boots in the hero's own style, Epic or better, Legendary at an Ascended tier (${asc.got.length} at Ascended I)`);
    // a failed run, a chapter and questing bring none
    const weak = fresh('human', 'squire', 19100), w = weak.hero;
    Object.assign(w, { level: 60 });
    let failed = 0, setFromFail = 0;
    for (let i = 0; i < 40; i++) {
      w.injuries = 0;
      act(weak, startRun(weak, 'shattered_vigil', 'steady'));
      const r = catchUp(weak, weak.clock + 30 * HOUR);
      if (r.events.some((e) => e.type === 'runEnd' && !e.cleared)) failed += 1;
      setFromFail += r.events.filter((e) => e.type === 'drop' && e.item.set).length;
    }
    const story = fresh('human', 'squire', 19200), sh = story.hero;
    sh.gear.weapon = { ...sh.gear.weapon, power: 20000, base: 20000 };
    let fromStory = 0;
    for (let n = 0; n < 6; n++) {
      const next = nextChapter(sh);
      sh.level = Math.max(sh.level, next.level);
      act(story, startRun(story, next.id, 'steady'));
      fromStory += catchUp(story, story.clock + 30 * HOUR).events.filter((e) => e.type === 'drop' && e.item.set).length;
    }
    check(failed >= 35 && setFromFail === 0 && sh.chapters >= 5 && fromStory === 0, `a failed run (${failed} lost) and a chapter (${sh.chapters} told) and the questing after them bring no set piece`);
  }

  // Two pieces answer the set's trait, everywhere, never twice; four add the role at a rank-1 companion's strength.
  {
    const save = fresh('human', 'squire', 19300), h = save.hero;
    Object.assign(h, { level: 30, gold: 1e6 });
    const vault = RUN_BY_ID.frostbound_vault; // Armoured, Warded
    h.gear.weapon = { ...h.gear.weapon, power: Math.round(vault.difficulty * 1.15) - 160, base: 1 };
    const before = clearChance(h, vault);
    carry(h, 'rimelock', ['helm']);
    const one = answers(h, vault);
    carry(h, 'rimelock', ['boots']);
    const two = answers(h, vault);
    const kingsbarrow = RUN_BY_ID.kingsbarrow; // Undead, Armoured: the set answers there too
    const chapter = CHAPTERS.find((d) => d.traits.includes('Armoured'));
    check(!one.Armoured && two.Armoured === 'set' && answers(h, kingsbarrow).Armoured === 'set' && answers(h, chapter).Armoured === 'set' &&
      setAnswers(h).join() === 'Armoured' && clearChance(h, vault) > before,
      `two Rimelock sigils carried answer Armoured in the Frostbound Vault, in Kingsbarrow and in ${chapter.title} (one does not); the chance goes from ${(before * 100).toFixed(1)}% to ${(clearChance(h, vault) * 100).toFixed(1)}%`);
    // never twice: a Knight answers Armoured himself; the run card then suggests the companion for Warded
    act(save, hire(save, 'durra'));
    act(save, takeAlong(save, 'durra'));
    const knight = { ...h, cls: 'knight' };
    check(answers(knight, vault).Armoured === 'class' && suggestFor(h, vault) === 'liesl' && answers(h, vault).Armoured === 'companion' && !answers(h, vault).Warded,
      'the same trait never counts twice (a Knight answers Armoured himself; Durra along answers it before the set), and with the set on, the run card suggests the companion who answers Warded');
    // four pieces: the role
    carry(h, 'rimelock', SET_SLOTS);
    const guard = roleOf(h, vault).injury;
    act(save, hire(save, 'garrick'));
    act(save, takeAlong(save, 'garrick'));
    h.bond.garrick = BOND_HOURS[STRONGER_AT] * 3600;
    const strongerGarrick = roleOf(h, vault).injury;
    act(save, takeAlong(save, 'durra'));
    const withStriker = roleOf(h, vault);
    const h2 = fresh('elf', 'scout', 19301).hero;
    Object.assign(h2, { level: 30 });
    const restBefore = restSeconds(h2, 1);
    carry(h2, 'tidebell', SET_SLOTS);
    const h3 = fresh('elf', 'scout', 19302).hero;
    carry(h3, 'silt' + 'court', SET_SLOTS);
    const h4 = fresh('elf', 'scout', 19303).hero;
    carry(h4, 'mawfire', SET_SLOTS);
    check(guard === 0.85 && strongerGarrick === 0.75 && withStriker.injury === 0.85 && withStriker.power === 1.02 &&
      Math.abs(restSeconds(h2, 1) / restBefore - 0.85) < 0.01 && setRole(h3).treasure === 1 && setRole(h4).power === 1.02 && roleOf(h4).power === 1.02,
      'four sigils add the role at a rank-1 companion\'s strength: a Guard set 15% fewer injuries (Garrick at rank 3 counts instead, 25%; with another companion both work), a Mender set rests 15% shorter, a Delver set Treasure-room finds a rarity better, a Striker set +2% power');
    // and power in the set's own run, any tier of it, nowhere else (Rob's option C after Phase 5)
    {
      const p4 = (d) => runPower(h, d), three = { ...h, carry: { ...h.carry, boots: '' } };
      const v1 = ascend(vault, 1);
      check(Math.abs(p4(vault) / runPower(three, vault) - (1 + SET_HOME_POWER)) < 0.01 &&
        Math.abs(p4(v1) / runPower(three, v1) - (1 + SET_HOME_POWER)) < 0.01 &&
        Math.abs(p4(kingsbarrow) / runPower(three, kingsbarrow) - 1) < 0.01,
        `four Rimelock sigils add +${Math.round(SET_HOME_POWER * 100)}% power in the Frostbound Vault and its Ascended tiers (power ${p4(vault)}), none in Kingsbarrow; three add none`);
    }
    const h6 = fresh('human', 'squire', 19306).hero;
    carry(h6, 'rimelock', ['helm', 'boots']);
    h6.sigils.rimelock.push('gloves');
    check(setLine(h, SET_BY_ID.rimelock) === 'Rimelock sigils: 4 drawn, 4 carried. Answers Armoured; Guard, 15% fewer injuries, and +2% power in the Frostbound Vault.' &&
      setLine(h6, SET_BY_ID.rimelock) === 'Rimelock sigils: 3 drawn, 2 carried. Two carried answer Armoured.' &&
      setLine(h2, SET_BY_ID.rimelock) === 'No Rimelock sigils drawn yet. Two carried answer Armoured; four add Guard, 15% fewer injuries, and +2% power in the Frostbound Vault.',
      `the run card's line: "${setLine(h, SET_BY_ID.rimelock)}"`);
    // pieces worn count for nothing now; only carried sigils do, and a sigil carried but not drawn counts for nothing either
    const h5 = fresh('human', 'squire', 19304).hero;
    wear(h5, 'rimelock', SET_SLOTS);
    const h7 = fresh('human', 'squire', 19307).hero;
    h7.carry = { helm: 'rimelock', armour: 'rimelock', gloves: 'rimelock', boots: 'rimelock' };
    check(!setAnswers(h5).length && !setRole(h5).set && !setAnswers(h7).length && !Object.keys(setsCarried(h7)).length,
      'four Rimelock pieces worn with no sigil drawn answer nothing and add no role; a sigil carried that was never drawn counts for nothing');
    // the floors hold with a Guard and a Mender set and everything else
    const low = fresh('dwarf', 'squire', 19305).hero;
    Object.assign(low, { level: 60, cls: 'cleric' });
    carry(low, 'rimelock', SET_SLOTS);
    check(injuryMult(low, ascend(RUN_BY_ID.frostbound_vault, 0), 1e6, 'mending', 'cautious') >= FLOOR, 'injuries never below half with a Guard set on top of everything else');
  }

  // Never salvaged on its own: not as found, not by a full bag while anything else is there, not by "no better than worn".
  {
    const save = fresh('human', 'squire', 19400), h = save.hero;
    h.gear.helm = setItem(h, 'rimelock', 'helm', 4, 500);
    const weak = setItem(h, 'ashwarden', 'helm', 3, 5);
    for (let i = 0; i < BAG_SIZE; i++) h.bag.push({ ...setItem(h, 'rimelock', 'helm', 1, 1 + i), set: null, name: 'Plain Coif' });
    const r = takeDrop(h, weak, 3, 'boss');
    const kept = !r.salvaged && !r.worn && h.bag.some((i) => i.id === weak.id) && h.bag.length === BAG_SIZE && !outclassed(h).some((i) => i.id === weak.id);
    // once its sigil is drawn it is ordinary gear: "salvage all" takes it, and so does auto-salvage up to Epic
    h.sigils.ashwarden = ['helm'];
    const again = takeDrop(h, setItem(h, 'ashwarden', 'helm', 3, 5), 3, 'boss');
    check(kept && outclassed(h).some((i) => i.id === weak.id) && again.salvaged,
      'a set piece whose sigil is not drawn goes to the bag even with auto-salvage up to Epic, a full bag salvages something else first, and "salvage all no better than worn" leaves it out; once its sigil is drawn it is salvaged like any piece');
  }

  // The smith works on set pieces; reforging an Epic one makes it Legendary and keeps the set; evolving refits it.
  {
    const save = fresh('human', 'squire', 19500), h = save.hero;
    Object.assign(h, { level: 20, gold: 1e9 });
    h.gear.armour = setItem(h, 'tidebell', 'armour', 3, 40);
    for (let i = 0; i < 5; i++) act(save, upgrade(save, 'armour'));
    act(save, reforge(save, 'armour'));
    const a = h.gear.armour;
    const look = drawnGear(h).armour;
    act(save, evolve(save, 'knight'));
    check(a.up === 5 && a.rarity === 4 && a.set === 'tidebell' && look.set === 'tidebell' && look.rarity === 4 && h.wardrobe.includes('armour:4:mail:tidebell') &&
      h.gear.armour.kind === 'plate' && h.gear.armour.name === 'Tidebell Plate' && h.gear.armour.set === 'tidebell' && a.name === 'Tidebell Hauberk',
      'the smith takes a set piece to +5 and reforging makes the Epic Tidebell Hauberk Legendary, still of its set; evolving into a Knight refits it to the Tidebell Plate');
  }

  // Its look: every set piece draws differently from the plain piece of its rarity, Epic from Legendary, in every style.
  {
    const body = { race: 'human', build: 'male', skin: 'light', hairStyle: 'plain', hairColor: 'chestnut', beard: null, tail: false, cls: 'squire' };
    const at = (slot, rarity, kind, set = null) => JSON.stringify(heroLook({ ...body, gear: { [slot]: { rarity, kind, set } } }).refs);
    let n = 0;
    const same = [];
    for (const x of SETS) for (const st of STYLES) for (const slot of SET_SLOTS) {
      n += 1;
      if (at(slot, 3, st.id, x.id) === at(slot, 3, st.id) || at(slot, 4, st.id, x.id) === at(slot, 4, st.id) || at(slot, 3, st.id, x.id) === at(slot, 4, st.id, x.id)) same.push(`${x.word} ${st.id} ${slot}`);
    }
    // in the wardrobe: kept, shown over a plain piece (it changes the look, never the set's bonus)
    const save = fresh('human', 'squire', 19600), h = save.hero;
    h.gear.helm = setItem(h, 'rimelock', 'helm');
    h.gear.boots = setItem(h, 'rimelock', 'boots');
    keepLooks(h);
    h.gear.helm = { ...setItem(h, 'rimelock', 'helm'), set: null, name: 'Plain Coif' };
    h.dust = 1000;
    act(save, show(save, 'helm', 'helm:3:mail:rimelock'));
    check(!same.length && n === 304 && lookFrom('helm:3:mail:rimelock')?.set === 'rimelock' && !lookFrom('helm:2:mail:rimelock') && !lookFrom('relic:3::rimelock') && !lookFrom('helm:3:mail:nosuch') &&
      drawnGear(h).helm.set === 'rimelock' && !setAnswers(h).length,
      `every set piece looks its own: ${n} pieces (19 sets, four styles, four slots) differ from the plain Epic and Legendary pieces and Epic from Legendary${same.length ? `; the same: ${same.slice(0, 3).join('; ')}` : ''}; a set look shown from the wardrobe changes the look, never the set's answer`);
  }

  // A run whose boss gives a set piece: one call equals a second at a time and the save string; the Chronicle tells it.
  {
    let found = null;
    for (let seed = 1; seed < 400 && !found; seed++) {
      const save = fresh('dwarf', 'squire', 19700 + seed), h = save.hero;
      Object.assign(h, { level: 40 });
      h.gear.weapon = { ...h.gear.weapon, power: 900, base: 900 };
      act(save, startRun(save, 'frozen_host', 'steady'));
      const probe = structuredClone(save);
      const r = catchUp(probe, probe.clock + 9 * HOUR);
      if (r.events.some((e) => e.type === 'drop' && e.item.set)) found = known(save);
    }
    if (!found) throw new Error('no run found for section 19');
    const jump = structuredClone(found), ticks = structuredClone(found), half = importSave(exportSave(structuredClone(found)));
    const r = catchUp(jump, found.clock + 9 * HOUR);
    for (let t = found.clock; t < found.clock + 9 * HOUR;) { t += 1000; catchUp(ticks, t); }
    catchUp(half, found.clock + 4 * HOUR);
    const mid = importSave(exportSave(half));
    catchUp(mid, found.clock + 9 * HOUR);
    const piece = r.events.find((e) => e.type === 'drop' && e.item.set);
    const lines = act(structuredClone(found), r.events).map((w) => w.line ?? w);
    check(same(jump, ticks) && same(jump, mid),
      `a Frozen Host cleared with a set piece from the boss (${piece.item.name}, ${piece.sealed ? 'sealed' : 'kept in the bag'}): one call equals a second at a time and the save string half way`);
    told.push(...lines);
    for (const slot of sealedSlots(jump.hero)) written(openFind(jump, slot), jump);
  }

  // The Chronicle: a set piece kept in the bag is named from the boss's hoard; opened, it says the enchanter can draw its sigil.
  {
    const save = fresh('human', 'squire', 19800), h = save.hero;
    h.gear.helm = setItem(h, 'rimelock', 'helm', 4, 900);
    const d = RUN_BY_ID.frostbound_vault;
    const bag = takeDrop(h, setItem(h, 'rimelock', 'helm', 3, 50), save.salvage, 'boss');
    written([{ type: 'drop', ...bag, zone: d.zone, run: d.id, room: d.rooms.length, at: save.clock }], save);
    h.gear.gloves = setItem(h, 'rimelock', 'gloves', 4, 900);
    const pair = takeDrop(h, setItem(h, 'rimelock', 'gloves', 3, 50), save.salvage, 'boss');
    written([{ type: 'drop', ...pair, zone: d.zone, run: d.id, room: d.rooms.length, at: save.clock }], save);
    h.gear.boots = setItem(h, 'rimelock', 'boots', 3, 50, { sealed: 'coffer', veil: null });
    written(openFind(save, 'boots'), save);
    check(told.some((l) => l.text === `From the Rime Gaoler's hoard: a Rimelock Coif (Epic, set piece). ${h.name.split(' ')[0]} kept it in the bag.`) &&
      told.some((l) => l.text === `From the Rime Gaoler's hoard: Rimelock Grips (Epic, set piece). ${h.name.split(' ')[0]} kept them in the bag.`) &&
      told.some((l) => l.text === 'Light spills out of it: Epic Rimelock Boots, a piece of the Rimelock set. The enchanter can draw its sigil.'),
      `the Chronicle's lines: "${told.filter((l) => /hoard/.test(l.text)).map((l) => l.text).join(" / ")}" and "${told.find((l) => /piece of the/.test(l.text))?.text}"`);
  }

  // A version-10 save loads as version 11: no piece of any set yet, the run going on.
  {
    const v10 = JSON.parse(readFileSync(new URL('./fixtures/save-v10.json', import.meta.url), 'utf8'));
    const up = migrate(v10);
    const later = structuredClone(up);
    const r = catchUp(later, later.clock + 10 * HOUR);
    const all = [...Object.values(up.hero.gear).filter(Boolean), ...up.hero.bag];
    check(v10.version === 10 && up.version === SAVE_VERSION && all.every((i) => i.set === null && (!i.veil || i.veil.set === null)) && sealedSlots(up.hero).length === sealedSlots(v10.hero).length &&
      up.activity.run === v10.activity.run && r.events.some((e) => e.type === 'runEnd') && unlisted(toStored(later)).length === 0,
      `a version-10 save (a level-${v10.hero.level} ${v10.hero.race} ${v10.hero.cls} in ${RUN_BY_ID[v10.activity.run].name}, ${sealedSlots(v10.hero).length} finds sealed) loads as version ${SAVE_VERSION}: no piece of a set, the sealed finds still sealed, the run going on`);
    // a broken set piece loads tidied: a relic of a set, a Common set piece and a set that does not exist lose their set
    const bad = structuredClone(toStored(up));
    bad.hero.gear.relic = bad.hero.gear.relic ? { ...bad.hero.gear.relic, set: 'rimelock' } : null;
    if (bad.hero.gear.helm) bad.hero.gear.helm = { ...bad.hero.gear.helm, rarity: 0, set: 'rimelock' };
    if (bad.hero.gear.boots) bad.hero.gear.boots = { ...bad.hero.gear.boots, set: 'nosuch' };
    const fixed = migrate(bad);
    check(Object.values(fixed.hero.gear).every((i) => !i || i.set === null), 'a damaged set piece loads tidied: a relic, a Common piece or a set that does not exist belongs to no set');
  }

  // Careers that run dungeons and raids find set pieces.
  {
    const c = runnerCareer('human', 'squire', 2, { days: 10 });
    check(c.setFound > 0, `a morning-and-evening career that runs the newest dungeon or raid finds set pieces (${c.setFound} in 10 days, level ${c.reached})`);
  }

  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.length >= 4 && !bad.length, `the Chronicle's lines for set pieces are whole (${told.length} told above)${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n20. Phase 6, step 2: the Arena and the Daily Decree');
{
  const told = [];
  const written = (ev, save) => told.push(...act(save, ev).map((w) => w.line ?? w));
  const same = (a, b) => JSON.stringify(toStored(a)) === JSON.stringify(toStored(b));
  const heroAt = (race, cls, level, sd) => {
    const save = fresh(race, cls, sd);
    let t = save.clock;
    while (save.hero.level < level) { t += 4 * HOUR; visit(save, t, t + 4 * HOUR); }
    return save;
  };

  // ----- the Daily Decree
  {
    const keys = new Set(DECREES.flatMap((d) => Object.keys(d.fx)));
    const bad = { injury: 1, rest: 1, price: 1, length: 1 }; // more of these is worse
    const goodBad = DECREES.every((d) => { const e = Object.entries(d.fx); return e.length === 2 && e.filter(([k, v]) => (bad[k] ? v < 1 : v > 1)).length === 1; });
    check(DECREES.length === 12 && goodBad && !keys.has('power') && ![...keys].some((k) => /chance|odds/.test(k)),
      `twelve decrees, each one thing better and one worse, none touching power or a run's odds (${[...keys].join(', ')})`);
    // one a day, the same for everyone on that date, every one of the twelve coming round
    const seen = new Set(), days = Array.from({ length: 120 }, (_, i) => 20500 + i);
    for (const d of days) seen.add(decreeOn(d).id);
    const repeats = days.filter((d, i) => i && decreeOn(d).id === decreeOn(d - 1).id).length;
    check(seen.size === 12 && decreeOn(20500).id === decreeOn(20500).id && repeats < 30,
      `a decree a day from the date alone: all twelve in 120 days (${repeats} days the same as the day before)`);
    // midnight on the phone's own clock: a time zone an hour ahead of Greenwich changes an hour earlier
    const at = Date.UTC(2026, 11, 8, 23, 30);
    check(dayOf(at, 0) === dayOf(at - 3600e3, 0) && dayOf(at, -60) === dayOf(at, 0) + 1 && nextMidnight(at, 0) === Date.UTC(2026, 11, 9, 0, 0) && nextMidnight(at, -60) === Date.UTC(2026, 11, 9, 23, 0),
      'the decree changes at midnight on the phone\'s own clock (a time zone an hour ahead changes an hour sooner)');
    // a hero questing across midnight: one call equals a second at a time, the decree changing at the very second
    const save = heroAt('human', 'scout', 12, 20001);
    save.tz = -120;
    act(save, startQuest(save, save.activity.zone));
    const a = structuredClone(save), b = structuredClone(save);
    const gap = Math.ceil((nextMidnight(save.clock, save.tz) - save.clock) / 1000) + 3 * 3600 + 17;
    const ea = advance(a, gap);
    for (let i = 0; i < gap; i++) advance(b, 1);
    const crossed = decreeAt(a) !== decreeAt({ ...save });
    check(same(a, b) && a.hero.decree === decreeAt(a) && crossed,
      `questing across midnight (${Math.round(gap / 3600)} hours, ${DECREE_BY_ID[save.hero.decree || decreeAt(save)]?.name ?? 'none'} to ${DECREE_BY_ID[a.hero.decree].name}): one call equals a second at a time`);
    // the catch-up tells a new decree once, however many midnights it crossed
    const week = structuredClone(save);
    const r = catchUp(week, week.clock + 7 * 24 * HOUR + 1000);
    const lines = r.written.filter((w) => w.line.k === 'decree');
    const away = awayStory(week, r.events, r.written).moments.filter((m) => m.k === 'decree');
    told.push(...lines.map((w) => w.line), ...away);
    check(lines.length === 1 && away.length === 1 && lines[0].line.text.includes(DECREE_BY_ID[week.hero.decree].name),
      `a week away tells the day's decree once: "${lines[0]?.line.text}" and "${away[0]?.text}"`);
    // a save with no time zone (the tools' heroes) has no decree: questing pays as it always did
    check(fresh('human', 'scout', 20002).hero.decree === '' && decreeAt({ tz: null, clock: Date.now() }) === '',
      'a save with no time zone has no decree (the pacing and the forks are measured without one)');
  }
  // the effects
  {
    const save = heroAt('dwarf', 'scout', 30, 20003);
    const h = save.hero;
    const as = (id) => ({ ...h, decree: id });
    const d = RUN_BY_ID.frostbound_vault;
    const len = (hh) => heroRunSeconds(hh, d, runPower(hh, d));
    const beyond = (hh) => heroRunSeconds({ ...hh, level: 60 }, BEYOND, 1000, 'steady', 8);
    check(Math.abs(bonuses(as('red_sky')).xp / bonuses(h).xp - 1.25) < 1e-9 && Math.abs(bonuses(as('market_day')).gold / bonuses(h).gold - 1.3) < 1e-9 &&
      Math.abs(bonuses(as('pedlars_fair')).drop / bonuses(h).drop - 1.35) < 1e-9 && townPrice(as('market_day'), 1) > townPrice(h, 1) && townPrice(as('clearance'), 1) < townPrice(h, 1) &&
      healPrice(as('market_day'), { kind: 'quest' }) === healPrice(h, { kind: 'quest' }) &&
      len(as('short_road')) < len(h) && len(as('muster')) > len(h) && beyond(as('forced_march')) === beyond(h) &&
      runPay(d, as('wardens_bounty')).xp > runPay(d, h).xp && runPower(as('red_sky'), d) === runPower(h, d) && clearChance(as('red_sky'), d) === clearChance(h, d) &&
      restSeconds(as('healers_round'), 1) < restSeconds(h, 1) && injuryMult(as('red_sky'), d, runPower(h, d)) > injuryMult(h, d, runPower(h, d)),
      'the decrees work: XP, gold and finds everywhere; prices at the shop, the smith and the tavern (never the temple); runs shorter or longer (never the Forgotten Beyond) and paying more; rests and injuries; never power or the odds');
    // the floors hold with the worst decrees for them: a hero stacked with every reduction never goes below half
    const stacked = { ...h, race: 'dwarf', decree: 'healers_round', drinks: { ale: 0, tonic: 0, brew: 3600, posset: 3600 } };
    check(injuryMult(stacked, d, 1e6) >= FLOOR && restSeconds(stacked, 1) >= REST_ONE * FLOOR && heroRunSeconds({ ...h, cls: 'dragoon', decree: 'forced_march' }, d, 1e6, 'bold') >= Math.floor(d.minutes * 60 * 0.5 / (d.rooms.length + 2)) * (d.rooms.length + 1),
      'injuries and rests never below half, and runs never below half their length, with the decrees on top of everything else');
  }

  // ----- the Arena
  {
    const save = heroAt('human', 'squire', 25, 20004);
    const h = save.hero;
    const low = fresh('human', 'squire', 20005);
    act(low, startQuest(low, low.activity.zone));
    check(arenaBlocked(low) === `The Arena opens at level ${ARENA.level}.` && !enterArena(low).length, `the Arena opens at level ${ARENA.level}`);
    const knight = { ...h, cls: 'knight', skills: { ...h.skills } };
    check(arenaPower(knight) === arenaPower(h) && arenaPower({ ...h, race: 'orc' }) === Math.round(arenaPower(h) * 1.1) && arenaPower(h) < runPower(h),
      `Arena power is level, gear and race alone (${arenaPower(h)}; a Knight the same, an Orc a tenth more; no companion, skills or set)`);
    // the run's dice: one call against a second at a time, and through the save string half way
    const a = structuredClone(save), b = structuredClone(save);
    const go = enterArena(a);
    act(b, structuredClone(go).length ? enterArena(b) : []);
    told.push(...act(a, go).map((w) => w.line));
    check(a.activity.kind === 'arena' && !startQuest(a, a.activity.zone).length && !startRest(a).length && !tithe(a).length && runBlocked(a, RUN_BY_ID.ashen_crypt) !== null && !enterArena(a).length,
      'on the sand: questing, resting, the temple, a run and the Arena again all wait until it is over');
    const ea = advance(a, 3600);
    const eb = [];
    for (let i = 0; i < 1800; i++) eb.push(...advance(b, 1));
    const c = importSave(exportSave(b));
    for (let i = 0; i < 1800; i++) eb.push(...advance(c, 1));
    told.push(...act(a, ea).map((w) => w.line));
    act(c, eb);
    const end = ea.find((e) => e.type === 'arenaEnd');
    check(same(a, c) && end && a.hero.injuries === 1 && a.activity.kind === 'quest',
      `an Arena run (${end?.fights} fights, ${end?.wins} won, ${end?.xp?.toLocaleString('en-GB')} XP, ${end?.gold} gold, ${end?.renown} renown): one call equals a second at a time and the save string half way; the hero leaves it wounded and quests on`);
    // two wounds and the hero rests; with two, no Arena
    const two = structuredClone(a);
    const r2 = advance(two, 0);
    act(two, enterArena(two));
    const e2 = advance(two, 600);
    check(two.hero.injuries === 2 && two.activity.kind === 'rest' && e2.some((e) => e.type === 'restStart' && e.forced) && arenaBlocked(two) === 'Too badly hurt to fight: rest first.' && r2.length === 0,
      'a second wound from the Arena and the hero rests on their own; badly hurt, they cannot step onto the sand');
  }
  // every run ends in a wound; the Orc's first fight never rolls for one; the odds worked out match fights played
  {
    const played = (race, n, sd) => {
      const base = heroAt(race, 'scout', 20, sd);
      const out = { runs: 0, wins: 0, xp: 0, gold: 0, wounds: 0, firstWound: 0, firstWon: 0, maxGold: 0, cap: goldCapOf(base.hero), odds: arenaOdds(base.hero) };
      for (let i = 0; i < n; i++) {
        const s = structuredClone(base);
        s.rng = (sd * 7919 + i * 104729) >>> 0;
        act(s, enterArena(s));
        const ev = advance(s, 3600);
        const end = ev.find((e) => e.type === 'arenaEnd');
        const first = ev.find((e) => e.type === 'fight' && e.n === 1);
        out.runs += 1; out.wins += end.wins; out.xp += end.xp; out.gold += end.gold; out.maxGold = Math.max(out.maxGold, end.gold);
        out.wounds += s.hero.injuries === 1 ? 1 : 0;
        if (first.won) out.firstWon += 1;
        if (first.won && first.hurt) out.firstWound += 1;
      }
      return out;
    };
    const human = played('human', 2000, 20101), orc = played('orc', 2000, 20102);
    const near = (x, y, slack) => Math.abs(x / y - 1) <= slack;
    check(human.wounds === human.runs && orc.wounds === orc.runs, `every Arena run ends in a wound (${human.runs + orc.runs} of ${human.runs + orc.runs})`);
    check(orc.firstWound === 0 && orc.firstWon > 1500 && human.firstWound > 50,
      `the Orc's first fight never rolls for a wound (0 of ${orc.firstWon} first wins; a Human was carried off after ${human.firstWound} of ${human.firstWon})`);
    check(near(human.wins / human.runs, human.odds.wins, 0.05) && near(human.xp / human.runs, human.odds.xp, 0.05) && near(orc.wins / orc.runs, orc.odds.wins, 0.05),
      `the Arena's odds worked out match 2,000 runs played: a Human ${(human.wins / human.runs).toFixed(2)} wins a run (${human.odds.wins.toFixed(2)} worked out), an Orc ${(orc.wins / orc.runs).toFixed(2)} (${orc.odds.wins.toFixed(2)})`);
    // the hard rule: Arena gold never pays for healing, for any hero at any level, with every rest reduction stacked
    let worst = 0;
    for (const race of Object.keys(RACES)) for (let L = ARENA.level; L <= 100; L += 5) {
      const hh = { ...fresh(race, 'scout', 20200).hero, level: L, injuries: 1, decree: 'healers_round', drinks: { ale: 0, tonic: 0, brew: 0, posset: 3600 } };
      worst = Math.max(worst, goldCapOf(hh) / healPrice(hh, { kind: 'quest' }));
    }
    check(worst < 1 && human.maxGold <= human.cap && orc.maxGold <= orc.cap,
      `hard rule: Arena gold never pays for healing (a run pays at most ${ARENA.goldCap} hours of the best zone's gold, ${(worst * 100).toFixed(0)}% of healing one wound at the cheapest; the most in 4,000 runs ${human.maxGold} of a ${human.cap} cap)`);
  }
  // a version-11 save loads as version 12: no time zone, no decree, never in the Arena, the run going on
  {
    const v11 = JSON.parse(readFileSync(new URL('./fixtures/save-v11.json', import.meta.url), 'utf8'));
    const up = migrate(v11);
    const later = structuredClone(up);
    later.tz = 0;
    const r = catchUp(later, later.clock + 10 * HOUR);
    check(v11.version === 11 && up.version === SAVE_VERSION && up.tz === null && up.hero.decree === '' && up.hero.stats.arenaRuns === 0 && up.activity.fight === 0 &&
      up.activity.run === v11.activity.run && r.events.some((e) => e.type === 'runEnd') && later.hero.decree !== '' && unlisted(toStored(later)).length === 0,
      `a version-11 save (a level-${v11.hero.level} ${v11.hero.race} ${v11.hero.cls} in ${RUN_BY_ID[v11.activity.run].name}) loads as version ${SAVE_VERSION}: no decree until the phone gives its time zone, the run going on`);
    const bad = structuredClone(toStored(up));
    Object.assign(bad.activity, { kind: 'arena', fight: 0, power: 0 });
    check(migrate(bad).activity.kind === 'camp', 'an Arena run that cannot be carried on loads as camp');
  }

  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.length >= 6 && !bad.length && told.some((l) => l.k === 'arena'), `the Chronicle's lines for the Arena and the decree are whole (${told.length} told above)${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n21. Phase 6, step 3: encounters on the road');
{
  const told = [];
  const written = (ev, save) => told.push(...act(save, ev).map((w) => w.line ?? w));
  const same = (a, b) => JSON.stringify(toStored(a)) === JSON.stringify(toStored(b));
  const questing = (race, cls, level, sd, zone = null) => {
    const save = fresh(race, cls, sd);
    let t = save.clock;
    while (save.hero.level < level) { t += 4 * HOUR; visit(save, t, t + 4 * HOUR); }
    meetAll(save);
    act(save, startQuest(save, zone ?? save.activity.zone));
    return save;
  };

  // ----- the words: 57, twelve anywhere (four of each kind) and one of each kind for every zone
  {
    const all = Object.values(ENCOUNTERS);
    const zonesOk = ZONES.every((z) => KINDS.every((k) => (BY_ZONE[z.id] ?? []).filter((e) => e.kind === k).length === 1));
    const anyOk = KINDS.every((k) => ANYWHERE.filter((e) => e.kind === k).length === 4);
    const whole = all.every((e) => e.title && e.text && (e.kind !== 'boon' || ['gold', 'xp', 'dust', 'find'].includes(e.gift)) &&
      (e.kind !== 'dilemma' || (e.safe && e.safePast && e.risky && e.riskyPast && e.warn)));
    check(all.length === 57 && ENCOUNTER_IDS.length === 57 && zonesOk && anyOk && whole,
      `57 encounters: twelve anywhere (four lore, four boons, four dilemmas) and a lore, a boon and a dilemma for each of the ${ZONES.length} zones, every one with its words`);
  }

  // ----- how often: one roll in twenty at the end of each questing step, a third of each kind, never more than three waiting
  {
    // two-minute steps with the road cleared after each, so every roll has room
    const save = questing('human', 'squire', 12, 4101);
    let met = 0, steps = 0;
    const kinds = { lore: 0, boon: 0, dilemma: 0 };
    for (let i = 0; i < 12000; i++) {
      if (save.activity.kind !== 'quest') act(save, startQuest(save, save.activity.zone));
      for (const e of advance(save, 120)) if (e.type === 'encounter') { met += 1; kinds[ENCOUNTERS[e.id].kind] += 1; }
      steps += 1;
      save.hero.road = [];
    }
    const rate = met / steps;
    check(Math.abs(rate - ENCOUNTER.chance) < 0.007 && Object.values(kinds).every((n) => n / met > 0.27 && n / met < 0.4),
      `about one encounter every 40 minutes of questing (${met} in ${steps} two-minute steps, ${(rate * 100).toFixed(1)}%; lore ${kinds.lore}, boons ${kinds.boon}, dilemmas ${kinds.dilemma})`);
    const away = questing('elf', 'scout', 8, 4102);
    const r = catchUp(away, away.clock + 7 * 24 * HOUR);
    const tries = Array.from({ length: 40 }, (_, i) => { const s = questing('human', 'apprentice', 3, 4200 + i); catchUp(s, s.clock + 8 * HOUR); return s.hero.road.length; });
    check(away.hero.road.length <= ENCOUNTER.waiting && r.events.filter((e) => e.type === 'encounter').length === away.hero.road.length && Math.max(...tries) === ENCOUNTER.waiting &&
      new Set(away.hero.road.map((m) => m.id)).size === away.hero.road.length,
      `a week away: ${away.hero.road.length} waiting (never more than ${ENCOUNTER.waiting}, never the same one twice), each told once`);
  }

  // ----- one call equals a second at a time, with encounters happening (and through the save string)
  {
    let save, gap = 6 * HOUR / 1000;
    for (let sd = 4300; ; sd++) { save = questing('dwarf', 'scout', 15, sd); const t = structuredClone(save); advance(t, gap); if (t.hero.road.length >= 2) break; }
    const a = structuredClone(save), b = structuredClone(save), c = importSave(exportSave(structuredClone(save)));
    advance(a, gap);
    for (let i = 0; i < gap; i++) advance(b, 1);
    advance(c, gap / 2); const c2 = importSave(exportSave(c)); advance(c2, gap / 2);
    check(same(a, b) && same(a, c2) && a.hero.road.length >= 2,
      `six hours of questing with ${a.hero.road.length} encounters: one call equals a second at a time, and through the save string`);
  }

  // ----- what each is worth: fixed as it happens, from the zone and the outing so far
  {
    const z = ZONE_BY_ID.marsh;
    const tolls = [0, 3600, 4 * 3600, 7.9 * 3600].map((secs) => tollFor(z, secs));
    check(tolls[0] === 1 && tolls[1] === Math.round(0.15 * z.goldPerHour) && tolls[2] === Math.round(0.6 * z.goldPerHour) && tolls[3] === z.goldPerHour,
      `the safe door's toll is 15% of the outing's gold so far, at most an hour of the zone's (the Sunken Marsh: ${tolls.join(', ')} gold at 0, 1, 4 and 8 hours in)`);
    const save = questing('human', 'scout', 20, 4400, 'marsh');
    const m = rollEncounter(save, z, 2 * 3600, save.clock);
    const e = ENCOUNTERS[m.id];
    const pays = e.kind === 'dilemma' ? m.xp === z.xpPerHour / 2 && m.gold === z.goldPerHour / 2 : true;
    save.hero.gold = 5;
    check(pays && tollNow(save.hero, { toll: 300 }) === 5, 'the risky door (and a boon of gold or XP) pays half an hour of the zone\'s XP and gold; the toll never more than the gold held');
  }

  // ----- each choice
  {
    const base = questing('human', 'scout', 24, 4500, 'emberfall');
    const z = ZONE_BY_ID.emberfall;
    const withMet = (id, more = {}) => { const s = structuredClone(base); s.hero.road = [{ id, zone: 'emberfall', at: s.clock, toll: 300, xp: z.xpPerHour / 2, gold: z.goldPerHour / 2, dust: 31, ...more }]; return s; };
    // lore: read, gone, nothing else changed
    const l = withMet('any:ballad'), l0 = structuredClone(l);
    written(meet(l, 'any:ballad', 'on'), l);
    const lb = structuredClone(l0); lb.hero.road = []; lb.hero.stats.road += 1;
    check(l.hero.road.length === 0 && same(l, lb) && meet(l0, 'any:ballad', 'take').length === 0, 'lore is read and gone, and changes nothing else; a wrong door does nothing');
    // boons: gold, XP (with its levels), dust, a find
    const g = withMet('emberfall:silver', { xp: 0 }), g0 = g.hero.gold;
    written(meet(g, 'emberfall:silver', 'take'), g);
    const x = withMet('any:correction', { gold: 0, xp: xpToNext(base.hero.level) * 3 }), x0 = x.hero.level;
    const xe = meet(x, 'any:correction', 'take'); written(xe, x);
    const d = withMet('any:grit'), d0 = d.hero.dust;
    written(meet(d, 'any:grit', 'take'), d);
    const f = withMet('any:pack'), f0 = f.hero.stats.found;
    const fe = meet(f, 'any:pack', 'take'); written(fe, f);
    check(g.hero.gold === g0 + z.goldPerHour / 2 && x.hero.level >= x0 + 2 && xe.some((e) => e.type === 'level') && d.hero.dust === d0 + 31 &&
      f.hero.stats.found === f0 + 1 && fe.some((e) => e.type === 'drop') && [g, x, d, f].every((s) => s.hero.road.length === 0),
      `boons taken: +${z.goldPerHour / 2} gold, XP with the levels it brings (${x0} to ${x.hero.level}), +31 dust, a find (sealed if it goes on)`);
    // the safe door: the toll, never more than held
    const sd = withMet('any:toll'); sd.hero.gold = 5000;
    const s0 = sd.hero.gold;
    written(meet(sd, 'any:toll', 'safe'), sd);
    const poor = withMet('any:toll'); poor.hero.gold = 40;
    meet(poor, 'any:toll', 'safe');
    check(sd.hero.gold === s0 - 300 && sd.hero.stats.tolls === base.hero.stats.tolls + 300 && poor.hero.gold === 0 && sd.hero.injuries === base.hero.injuries,
      'the safe door costs its toll and never wounds; a hero with less pays what they have');
    // the risky door: its pay either way, a wound about as often as its chance says
    let hurt = 0;
    const N = 4000;
    for (let i = 0; i < N; i++) {
      const r = withMet('any:bridge'); r.rng = (r.rng + i * 7919) >>> 0; r.hero.injuries = 0;
      const ev = meet(r, 'any:bridge', 'risky');
      if (ev.find((e) => e.type === 'dare').hurt) hurt += 1;
      if (i < 40) written(ev, r);
    }
    const p = riskOf(base.hero);
    check(Math.abs(hurt / N - p) < 0.025 && p === ENCOUNTER.risk,
      `the risky door wounds ${(hurt / N * 100).toFixed(1)}% of ${N} times (its chance for a Human: ${(p * 100).toFixed(0)}%)`);
    // and it is worth taking unhurt: under the chance at which healing the wound costs all it gains (Rob, 2 January 2027)
    const tolls = roadTolls(), toll = tolls.reduce((a, b) => a + b, 0) / tolls.length;
    check(tolls.length > 200 && ENCOUNTER.risk < evenRisk(toll) && ENCOUNTER.risk > evenRisk(toll) / 2,
      `the risky door's ${(ENCOUNTER.risk * 100).toFixed(0)}% is worth taking unhurt (the doors are even at ${(evenRisk(toll) * 100).toFixed(0)}%, the toll met averaging ${toll.toFixed(2)} hours of gold over ${tolls.length}), but is still a risk`);
    // a second wound: the hero rests at once
    let two;
    for (let i = 0; ; i++) { two = withMet('any:bridge'); two.rng = (two.rng + i * 104729) >>> 0; two.hero.injuries = 1; const ev = meet(two, 'any:bridge', 'risky'); if (ev.find((e) => e.type === 'dare').hurt) { written(ev, two); break; } }
    check(two.hero.injuries === 2 && two.activity.kind === 'rest', 'a second wound from the risky door: the hero rests at once');
    // the wound's chance with the hero's injury bonuses, never below half
    const dwarf = structuredClone(base); dwarf.hero.race = 'dwarf';
    const low = structuredClone(dwarf); low.hero.drinks.brew = 3600; low.hero.gear.relic = { ...low.hero.gear.relic, prop: 'injury', rarity: 5 };
    check(riskOf(dwarf.hero) < ENCOUNTER.risk && riskOf(low.hero) >= ENCOUNTER.risk / 2 - 1e-9,
      `the wound's chance counts the hero's injury bonuses, never below half (a Dwarf ${(riskOf(dwarf.hero) * 100).toFixed(1)}%, with the brew and a relic ${(riskOf(low.hero) * 100).toFixed(1)}%)`);
    // nothing in a run or on the sand
    const r = withMet('any:toll'); r.activity.kind = 'run';
    const ar = withMet('any:toll'); ar.activity.kind = 'arena';
    check(meet(r, 'any:toll', 'safe').length === 0 && r.hero.road.length === 1 && meet(ar, 'any:toll', 'risky').length === 0 && roadBlocked(r) === 'run' && roadBlocked(ar) === 'arena',
      'in a run or on the Arena\'s sand an encounter waits');
  }

  // ----- hard rule: questing never injures on its own (a wound only from the risky door, the player's own choice)
  {
    const save = questing('human', 'scout', 10, 4600);
    let t = save.clock, hurt = 0, met = 0;
    for (let day = 0; day < 30; day++) {
      t += 12 * HOUR;
      const r = catchUp(save, t);
      hurt += r.events.filter((e) => e.type === 'injury').length;
      met += r.events.filter((e) => e.type === 'encounter').length;
      act(save, startQuest(save, save.activity.zone));
    }
    check(hurt === 0 && save.hero.injuries === 0 && met > 0, `a month of questing with ${save.hero.road.length} encounters left waiting: never hurt`);
  }

  // ----- the away story and the save
  {
    const save = questing('orc', 'squire', 14, 4700);
    const r = catchUp(save, save.clock + 8 * HOUR);
    const { moments } = awayStory(save, r.events, r.written);
    const line = moments.find((m) => m.k === 'encounter');
    const n = save.hero.road.length;
    check(!n || line?.text === ROAD_TEXT.away(n), `"While you were away": ${line?.text ?? 'nothing happened on the road'}`);
    told.push(...r.written.map((w) => w.line));
    const v12 = JSON.parse(readFileSync(new URL('./fixtures/save-v12.json', import.meta.url), 'utf8'));
    const up = migrate(v12);
    const later = structuredClone(up);
    const lr = catchUp(later, later.clock + 8 * HOUR);
    check(v12.version === 12 && up.version === SAVE_VERSION && up.hero.road.length === 0 && up.hero.stats.road === 0 && up.activity.zone === v12.activity.zone &&
      lr.events.some((e) => e.type === 'pay') && unlisted(toStored(later)).length === 0,
      `a version-12 save (a level-${v12.hero.level} ${v12.hero.race} ${v12.hero.cls} questing in ${ZONE_BY_ID[v12.activity.zone].name}) loads as version ${SAVE_VERSION}: nothing waiting on the road yet`);
    const bad = structuredClone(toStored(later));
    bad.hero.road = [{ id: 'nowhere:nothing', zone: 'marsh', at: 1, toll: 1, xp: 1, gold: 1, dust: 0 }, ...bad.hero.road];
    check(migrate(bad).hero.road.every((m) => ENCOUNTERS[m.id]), 'an encounter the game does not know is tidied away on load');
  }

  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  const kinds = new Set(told.map((l) => l.k));
  check(told.length >= 8 && !bad.length && kinds.has('encounter'), `the Chronicle's lines for encounters are whole (${told.length} told above)${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);
}

console.log('\n22. Phase 6, step 4: the Nemesis');
{
  const told = [];
  const written = (ev, save) => told.push(...act(save, ev).map((w) => w.line ?? w));
  const same = (a, b) => JSON.stringify(toStored(a)) === JSON.stringify(toStored(b));
  const grown = (race, cls, level, sd) => {
    const save = fresh(race, cls, sd);
    let t = save.clock;
    while (save.hero.level < level) { t += 4 * HOUR; told.push(...visit(save, t, t + 4 * HOUR).written.map((w) => w.line)); }
    meetAll(save);
    if (save.activity.kind === 'run') { t += 8 * HOUR; visit(save, t); }
    act(save, startQuest(save, save.activity.zone));
    save.hero.injuries = 0;
    return save;
  };
  // a duel started on `save` that ends as `won` says (the dice moved until it does), and the clone it was played on
  const duelTo = (save, won) => {
    for (let i = 0; ; i++) {
      const s = structuredClone(save); s.rng = (s.rng + i * 7919) >>> 0;
      const ev = duel(s);
      const t = structuredClone(s); advance(t, t.activity.duelFor);
      if (t.hero.stats.duelWins > s.hero.stats.duelWins === won) return { s, ev };
    }
  };

  // ----- the words
  {
    const lines = ['waiting', 'soon', 'away', 'costs', 'won', 'wonLast', 'lost', 'becomes', 'reckoning', 'finish', 'spare', 'finished', 'spared', 'companion', 'awayWon', 'awayLost', 'met', 'start', 'reckoningWon', 'choose', 'waits', 'waitsArena'];
    check(GIVEN.length >= 20 && FAMILY.length >= 10 && EPITHETS.length >= 16 && STORIES.length >= 12 && lines.every((k) => typeof RIVAL_TEXT[k] === 'string' && RIVAL_TEXT[k]) &&
      ['sword', 'bow', 'staff', 'dagger', 'axe'].every((k) => TROPHY[k]?.includes('{F}')),
      `the Nemesis's words: ${GIVEN.length} given names, ${FAMILY.length} families, ${EPITHETS.length} epithets, ${STORIES.length} stories, every line, a trophy for each weapon family`);
  }

  // ----- the meeting: at the end of a questing step at level 5, once, the rival worked out from the hero (no dice)
  let met;
  {
    const save = fresh('human', 'squire', 5100);
    let t = save.clock, events = [];
    for (let i = 0; i < 12; i++) { t += 4 * HOUR; const r = visit(save, t, t + 4 * HOUR); events.push(...r.events); told.push(...r.written.map((w) => w.line)); }
    const meetings = events.filter((e) => e.type === 'rivalMet');
    const atLevel = meetings[0] && events.filter((e) => e.type === 'level' && e.at <= meetings[0].at).map((e) => e.level).at(-1);
    const r = save.hero.rival, want = rivalFor(save.hero);
    check(meetings.length === 1 && atLevel >= NEMESIS.level && atLevel <= NEMESIS.level + 1 && r.given === want.given && r.family === want.family && r.epithet === want.epithet && r.story === want.story,
      `met once, at level ${atLevel} (${rivalName(r)} at ${ZONE_BY_ID[r.zone].name}); who they are follows from the hero alone`);
    // no dice: a hero who has already met them rolls the same dice through the meeting's step
    const a = fresh('elf', 'scout', 5101); let ta = a.clock;
    while (a.hero.level < NEMESIS.level - 1) { ta += HOUR; catchUp(a, ta); }
    const b = structuredClone(a); Object.assign(b.hero.rival, rivalFor(b.hero), { zone: a.activity.zone });
    advance(a, 2 * HOUR); advance(b, 2 * HOUR);
    check(metRival(a.hero) && a.rng === b.rng && a.hero.xp === b.hero.xp && a.hero.gold === b.hero.gold, 'meeting the rival rolls no dice: every roll after it is as it was');
    met = save;
  }

  // ----- their power, their class and gear by defeats
  {
    // their power keeps pace with the hero's level: a typical hero of the level wins 85% of the first duel, 75% of the tenth, 55%
    // of the Reckoning (each within a point, the power rounded)
    const typ = (L, d, rk = false) => duelChance(typicalArena(L), rivalPower(L, d, rk));
    const levels = [5, 20, 40, 60, 80];
    const aims = levels.flatMap((L) => [[typ(L, 0), 0.85], [typ(L, 9), 0.75], [typ(L, 10, true), 0.55], [typ(L, 4), 0.85 - 0.1 * 4 / 9]]);
    check(NEMESIS.reckoning === 10 && RECKONING_AT === 10 && aims.every(([c, want]) => Math.abs(c - want) < 0.01) &&
      rivalPower(40, 3) > rivalPower(20, 3) && rivalPower(40, 9) > rivalPower(40, 0) && rivalPower(40, 12) === rivalPower(40, 9),
      `their power keeps pace with the hero's level: at level 40 ${rivalPower(40, 0)}, ${rivalPower(40, 9)} for the tenth defeat and ${rivalPower(40, 10, true)} at the Reckoning against the typical ${typicalArena(40)} (85%, 75% and 55% to win at every level)`);
    const rar = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(nemesisRarity);
    check(rar.join() === '0,0,1,1,2,2,3,3,4,4,4', `their gear a rarity every two defeats, Legendary from 8 (${rar.join(', ')})`);
    const h = structuredClone(met.hero);
    const at = (n) => { h.rival.defeats = n; return CLASSES[rivalClass(h)].level ?? 0; };
    const steps = [0, 2, 3, 6, 7, 10].map(at);
    check(START_CLASSES[(h.rival.defeats = 0, rivalClass(h))] && steps[1] === steps[0] && steps[2] === 20 && steps[3] === 20 && steps[4] === 40 && steps[5] === 40 &&
      rivalClass({ ...h, rival: { ...h.rival, defeats: 10 } }) === rivalFinal(h) && CLASS_PLAY[rivalFinal(h)].answers.length === 2,
      `they walk their line: the starting class to 3 defeats, the level-20 class to 7, then ${CLASSES[rivalFinal(h)].name} (answering ${rivalAnswers(h).join(' and ')})`);
  }

  // ----- the duel's terms, fixed as it starts
  {
    const save = grown('dwarf', 'scout', 22, 5200);
    const t = duelTerms(save.hero);
    const z = bestZone(save.hero), m = Math.pow(t.challenge, NEMESIS.steepPay);
    check(t.foe === rivalPower(save.hero.level, save.hero.rival.defeats) && t.secs === Math.max(NEMESIS.least, Math.round(NEMESIS.minutes * t.challenge)) * 60 &&
      Math.abs(t.xp - z.xpPerHour * NEMESIS.hours * m * bonuses(save.hero).xp) <= 1 && NEMESIS.hours === 4 && NEMESIS.steepPay === 1 && t.finds === 2 + Math.floor(t.challenge) && t.power === arenaPower(save.hero),
      `a duel's terms: power ${t.power} against ${t.foe}, challenge ${t.challenge.toFixed(2)}, ${t.secs / 60} minutes, a win ${t.xp} XP, ${t.gold} gold and ${t.finds} find${t.finds === 1 ? '' : 's'}, ${(t.chance * 100).toFixed(0)}% to win`);
    // won: one call equals a second at a time, and through the save string
    const { s: w, ev } = duelTo(save, true);
    written(ev, w);
    const a = structuredClone(w), b = structuredClone(w), c = structuredClone(w), gap = w.activity.duelFor + 1800;
    const ra = { events: advance(a, gap) }; told.push(...act(structuredClone(w), ra.events).map((x) => x.line));
    for (let i = 0; i < gap; i++) advance(b, 1);
    advance(c, gap / 2); const c2 = importSave(exportSave(c)); advance(c2, gap / 2);
    const r0 = w.hero.rival, r1 = a.hero.rival;
    check(same(a, b) && same(a, c2) && r1.defeats === r0.defeats + 1 && r1.zone !== r0.zone && ZONE_BY_ID[r1.zone].level <= a.hero.level &&
      r1.back === w.clock + w.activity.duelFor * 1000 + NEMESIS.away * 1000 && a.activity.kind === 'quest' && a.hero.stats.duelWins === 1 &&
      ra.events.filter((e) => e.type === 'drop' && e.duel).length === t.finds,
      `a duel won, in one call equal to a second at a time and through the save string: a defeat counted, ${t.finds} find${t.finds === 1 ? '' : 's'}, and they fall back to ${ZONE_BY_ID[r1.zone].name} for four hours`);
    const back = structuredClone(a); advance(back, 60);
    check(duelBlocked(back) === 'Not back yet.' && rivalAway(back) > 3 * 3600 && duel(back).length === 0, 'after a win they are away four hours, and no duel can start');
    // lost: nothing changes but the time
    const { s: l, ev: lev } = duelTo(save, false);
    written(lev, l);
    const l0 = structuredClone(l);
    const lr = catchUp(l, l.clock + l.activity.duelFor * 1000); told.push(...lr.written.map((x) => x.line));
    check(l.hero.injuries === l0.hero.injuries && l.hero.gold === l0.hero.gold && l.hero.xp === l0.hero.xp && l.hero.rival.defeats === l0.hero.rival.defeats &&
      l.hero.rival.zone === l0.hero.rival.zone && !rivalAway(l) && !lr.events.some((e) => e.type === 'injury' || e.type === 'drop') && l.activity.kind === 'quest',
      'a duel lost costs nothing: no wound, no gold, no defeat counted, and the rival is there to fight again');
    // what blocks a duel
    const inRun = structuredClone(save); inRun.activity.kind = 'run';
    const hurt = structuredClone(save); hurt.hero.injuries = 2;
    const dueling = structuredClone(w);
    const fresh5 = fresh('human', 'squire', 5300);
    check(duelBlocked(inRun) && duelBlocked(hurt) && duelBlocked(dueling) === 'Already in a duel.' && duelBlocked(fresh5) && !duelBlocked(save) &&
      runBlocked(dueling, RUN_BY_ID.ashen_crypt) && arenaBlocked(dueling) && roadBlocked(dueling) === 'duel',
      'no duel in a run, badly hurt, before the rival is met or while one is under way; no run, Arena or encounter while in a duel');
  }

  // ----- the Reckoning, and after it: finish it, or spare them
  {
    const save = grown('orc', 'apprentice', 44, 5400);
    save.hero.rival.defeats = 9;
    save.hero.gear = Object.fromEntries(Object.entries(save.hero.gear).map(([k, v]) => [k, v && { ...v, power: v.power * 4 }]));
    const { s: f, ev: fe } = duelTo(save, true);
    written(fe, f);
    const fr = catchUp(f, f.clock + f.activity.duelFor * 1000); told.push(...fr.written.map((x) => x.line));
    check(f.hero.rival.defeats === 10 && fr.events.some((e) => e.type === 'rivalStops') && !rivalAway(f) && atReckoning(f.hero) && duelTerms(f.hero).foe === rivalPower(f.hero.level, 10, true),
      'the tenth defeat: they stop running, and the Reckoning waits at once, stronger again');
    const { s: rk, ev: rke } = duelTo(f, true);
    written(rke, rk);
    const stake = { ...rk.activity.bank };
    const rr = catchUp(rk, rk.clock + rk.activity.duelFor * 1000); told.push(...rr.written.map((x) => x.line));
    check(rk.hero.rival.fate === 'choose' && rk.hero.rival.haul.xp === stake.xp * 3 && rk.hero.rival.haul.gold === stake.gold * 3 && duelBlocked(rk) && rr.events.some((e) => e.type === 'duel' && e.reckoning && e.won),
      `the Reckoning won: the choice waits, finishing it worth ${stake.xp * 3} XP and ${stake.gold * 3} gold`);
    // finish it
    const fin = structuredClone(rk), fin0 = structuredClone(rk);
    const run = structuredClone(rk); run.activity.kind = 'run';
    check(finishRival(run).length === 0 && spareRival(run).length === 0, 'not in a run');
    const ev = finishRival(fin); written(ev, fin);
    const trophy = ev.filter((e) => e.type === 'drop' && e.trophy).map((e) => e.item)[0];
    const finds = ev.filter((e) => e.type === 'drop' && !e.trophy).length;
    check(fin.hero.rival.fate === 'finished' && fin.hero.stats.xp === fin0.hero.stats.xp + rk.hero.rival.haul.xp && finds === NEMESIS.finishFinds &&
      trophy?.rarity === MYTHIC - 1 && trophy.name === TROPHY[kindFor(fin.hero.cls, 'weapon')].replace('{F}', rivalFirst(fin.hero.rival)) && trophy.slot === 'weapon' &&
      duelBlocked(fin) === 'The rivalry is over.' && finishRival(fin).length === 0,
      `finished: three times the Reckoning's pay, ${finds} finds, and ${trophy?.name}, Legendary, never Mythic (${trophy?.power} power)`);
    // spare them
    const sp = structuredClone(rk);
    written(spareRival(sp), sp);
    const h = sp.hero, [t1, t2] = rivalAnswers(h);
    const d = RUNS.find((x) => x.type !== 'chapter' && x.traits.includes(t1) && !classAnswers(h.cls).includes(t1)) ?? RUNS.find((x) => x.traits.includes(t1));
    const bond0 = JSON.stringify(h.bond);
    const played = structuredClone(sp); act(played, startRun(played, d.id)); catchUp(played, played.clock + 12 * HOUR);
    check(h.companion === RIVAL && companionIn(h, d) === RIVAL && answers(h, d)[t1] && roleOf(h, d).rank === 0 && roleOf(h, d).power === roleOf({ ...h, companion: null }, d).power && moverIn(h, d) == null &&
      JSON.stringify(played.hero.bond) === bond0 && !('rival' in played.hero.bond),
      `spared: ${rivalFirst(h.rival)} goes along, answering ${t1} and ${t2} (${d.name}), with no role, bond or move`);
    const other = structuredClone(sp); act(other, takeAlong(other, other.hero.hired[0] ?? COMPANION_IDS[0]));
    const again = structuredClone(other); act(again, takeAlong(again, RIVAL));
    const st = importSave(exportSave(sp));
    check(again.hero.companion === RIVAL && st.hero.companion === RIVAL && st.hero.rival.fate === 'spared',
      'a spared rival can be taken along again after another, and stays through the save string');
    const sneaky = structuredClone(toStored(f)); sneaky.hero.companion = 'rival';
    check(migrate(sneaky).hero.companion !== 'rival', 'a rival not spared is never along (tidied on load)');
  }

  // ----- the save
  {
    const v13 = JSON.parse(readFileSync(new URL('./fixtures/save-v13.json', import.meta.url), 'utf8'));
    const up = migrate(v13);
    const later = structuredClone(up);
    const lr = catchUp(later, later.clock + 10 * HOUR); told.push(...lr.written.map((x) => x.line));
    check(v13.version === 13 && up.version === SAVE_VERSION && up.hero.rival.given === -1 && up.hero.stats.duels === 0 && up.activity.run === v13.activity.run &&
      metRival(later.hero) && lr.events.some((e) => e.type === 'rivalMet') && unlisted(toStored(later)).length === 0,
      `a version-13 save (a level-${v13.hero.level} ${v13.hero.race} ${v13.hero.cls} in ${RUN_BY_ID[v13.activity.run].name}) loads as version ${SAVE_VERSION}: the rival not met yet, then met questing after the run`);
  }

  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  const kinds = new Set(told.map((l) => l.k));
  check(told.length >= 10 && !bad.length && kinds.has('nemesis'), `the Chronicle's lines for the Nemesis are whole (${told.filter((l) => l?.k === 'nemesis').length} told above)${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n23. Phase 6, step 5: the World Bosses, and Realmwalker\'s hard rules together');
{
  const told = []; // every line written below, checked at the end for words left unfilled
  const written = (ev, save) => told.push(...act(save, ev).map((w) => w.line ?? w));
  // ----- the rungs: Realmwalker's lengths, XP (x 0.953) and renown; rung 1's difficulty set by the simulator, each 5% harder (Rob, after Phase 7)
  const RW = [[150, 400000, 40], [167, 520000, 52], [185, 676000, 68], [205, 879000, 88], [228, 1143000, 114], [253, 1486000, 149],
    [281, 1931000, 193], [312, 2511000, 251], [346, 3264000, 327], [384, 4243000, 425], [420, 5091600, 510]];
  check(BOSSES.length === 11 && WORLD_RUNS.every((d, i) => d.rung === i + 1 && d.type === 'worldboss' && d.minutes === RW[i][0] && d.xp === Math.round(RW[i][1] * WORLD_BOSS.xp) &&
    d.renown === RW[i][2] && Math.abs(d.difficulty - Math.round(WORLD_BOSS.first * WORLD_BOSS.step ** i * 100) / 100) < 0.01 && d.traits.length === 2 &&
    roomsOf(d).length === BOSSES[i].phases.length && roomsOf(d).at(-1).kind === 'boss' && d.drops === 0 && !!d.endless === (i === 10) && RUN_BY_ID[d.id] === d && !RUNS.includes(d)) &&
    BOSSES.map((b) => b.phases.length).join() === '3,3,3,4,4,4,4,5,5,5,5' && new Set(BOSSES.map((b) => b.zone)).size === BOSSES.length,
    `the eleven rungs, each in a zone of its own: Realmwalker's lengths (${RW[0][0]} to ${RW[10][0]} minutes), XP x ${WORLD_BOSS.xp} and renown; rung 1 difficulty ${WORLD_BOSS.first}, each ${Math.round((WORLD_BOSS.step - 1) * 100)}% harder; 3, 4 or 5 phases; no finds; the last endless`);
  const shown = (d) => [d.name, d.boss.veil, d.blurb, ...roomsOf(d).map((r) => r.name)];
  check(WORLD_RUNS.every((d) => !shown(d).some((t) => t.includes(d.boss.name.split(',')[0]))),
    'a World Boss\'s name is in nothing shown before it is felled: its marker\'s words, its card, its veil and its phases');
  const gear = gearSurvey(), want = WORLD_BOSS.target, at60 = WORLD_RUNS.map((d) => typicalOdds(gear, d, 60));
  check(Math.abs(at60[0] - want) <= 0.03 && at60.every((x, i) => !i || x <= at60[i - 1] + 1e-4),
    `rung 1: ${Math.round(at60[0] * 100)}% to fell for a typical level-60 hero (target ${Math.round(want * 100)}%, within 3 points); each rung after it as hard or harder (rung 2 ${(at60[1] * 100).toFixed(1)}%, rung 3 ${(at60[2] * 100).toFixed(1)}%)`);

  // A level-62 Scout (who answers none of the bosses' traits), armed to the power given.
  const armed = (seed, power, level = 62) => {
    const save = fresh('human', 'scout', seed);
    const h = save.hero;
    h.level = level;
    h.gear = { ...Object.fromEntries(Object.keys(h.gear).map((k) => [k, null])), weapon: { ...h.gear.weapon, power } };
    return save;
  };
  // ----- the ladder opens once the campaign is told, one rung at a time
  {
    const s = armed(2300, 9000);
    const before = !stirring(s.hero) && runBlocked(s, WORLD_RUNS[0]) === 'Tell the campaign first.';
    s.hero.chapters = CHAPTERS.length - 1;
    act(s, startRun(s, CHAPTERS.at(-1).id));
    const r = catchUp(s, s.clock + 3 * HOUR); written(r.events, s);
    const stirs = r.events.filter((e) => e.type === 'bossStirs');
    check(before && campaignDone(s.hero) && stirs.length === 1 && stirs[0].run === WORLD_RUNS[0].id && stirring(s.hero) === WORLD_RUNS[0] &&
      runBlocked(s, WORLD_RUNS[1]) === 'Nothing stirs here yet.' && r.written.some((w) => w.line.k === 'worldboss' && w.line.hl && w.line.text === 'Something stirs at Millbrook Fields.'),
      'the ladder opens as the campaign is told: "Something stirs at Millbrook Fields." (a highlight), rung 1 stirs and no other');
  }
  // ----- a fight in one call equals a second at a time, and through the save string (a hero about even with rung 1)
  {
    const d = WORLD_RUNS[0];
    let lo = 100, hi = 20000;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, t = armed(1, m); t.hero.chapters = CHAPTERS.length; if (clearChance(t.hero, d) < 0.5) lo = m; else hi = m; }
    let same3 = 0, ended = 0;
    for (const seed of [2301, 2302, 2303]) {
      const w = armed(seed, Math.round(lo)); w.hero.chapters = CHAPTERS.length;
      act(w, startRun(w, d.id, 'bold'));
      const a = structuredClone(w), b = structuredClone(w), c = structuredClone(w), gap = d.minutes * 60 + 1800;
      const ev = advance(a, gap); written(ev, structuredClone(w));
      for (let i = 0; i < gap; i++) advance(b, 1);
      advance(c, gap / 2); const c2 = importSave(exportSave(c)); advance(c2, gap / 2);
      if (same(a, b) && same(a, c2)) same3 += 1;
      if (ev.some((e) => e.type === 'runEnd')) ended += 1;
    }
    check(same3 === 3 && ended === 3, `three fights with ${d.name.replace('Something stirs at ', 'whatever stirs at ')}, going in Bold: one call equals a second at a time, and through the save string`);
  }
  // ----- felling it: XP and renown, no gold, no finds; it is named from then on, and the next rung stirs
  {
    const d = WORLD_RUNS[0], s = armed(2310, 50000); s.hero.chapters = CHAPTERS.length;
    const renown0 = s.hero.renown, gold0 = s.hero.gold;
    act(s, startRun(s, d.id));
    const r = catchUp(s, s.clock + 4 * HOUR); written(r.events, s);
    const end = r.events.find((e) => e.type === 'runEnd'), pay = runPay(d, s.hero);
    const runGold = r.events.filter((e) => e.type === 'pay' && e.run === d.id).reduce((n, e) => n + e.gold, 0);
    const runXp = r.events.filter((e) => e.type === 'pay' && e.run === d.id).reduce((n, e) => n + e.xp, 0);
    check(end.cleared && runGold === 0 && Math.abs(runXp - pay.xp) <= 2 && !r.events.some((e) => e.type === 'drop' && e.run === d.id) && s.hero.renown - renown0 === pay.renown &&
      ladderOf(s.hero) === 1 && s.beaten.includes(d.id) && stirring(s.hero) === WORLD_RUNS[1] && r.events.some((e) => e.type === 'bossStirs' && e.run === WORLD_RUNS[1].id) &&
      s.hero.stats.felled === 1 && s.hero.stats.bossFights === 1 && runBlocked(s, d) === 'Felled.' &&
      r.written.some((w) => w.line.hl && w.line.text.includes(`fells ${d.boss.name}, at Millbrook Fields`)),
      `felled: ${runXp.toLocaleString('en-GB')} XP and ${pay.renown} renown, no gold and no finds; named from then on ("fells ${d.boss.name}"), and the next rung stirs`);
    // the endless rung: felled again and again, 5% harder and paying 5% more each time, the terms fixed as the fight starts
    const e = armed(2311, 900000); Object.assign(e.hero, { chapters: CHAPTERS.length, ladder: 10, endless: 3 });
    const top = WORLD_RUNS[10], grown = bossNow(e.hero, top);
    act(e, startRun(e, top.id));
    const tier = e.activity.tier;
    const er = catchUp(e, e.clock + 9 * HOUR); written(er.events, e);
    check(tier === 3 && Math.abs(grown.difficulty - top.difficulty * WORLD_BOSS.endless ** 3) < 0.02 && grown.renown === Math.round(top.renown * WORLD_BOSS.endless ** 3) &&
      e.hero.endless === 4 && ladderOf(e.hero) === 10 && stirring(e.hero) === top && !er.events.some((x) => x.type === 'bossStirs') &&
      er.events.find((x) => x.type === 'runEnd')?.renown === Math.round(grown.renown * bonuses(e.hero).renown),
      `the endless rung felled for the fourth time: ${WORLD_BOSS.endless} times harder and better paid each time (difficulty ${grown.difficulty}, ${grown.renown} renown), and it stays`);
  }
  // ----- the wounds: after felling it and after a lost phase, against their chances, never below half
  {
    const d = WORLD_RUNS[0];
    let hurtWin = 0, wins = 0, expectWin = 0, hurtLoss = 0, losses = 0, expectLoss = 0;
    for (let n = 0; n < 500; n++) {
      for (const [power, win] of [[60000, true], [1, false]]) {
        const s = armed(24000 + n * 2 + (win ? 0 : 1), power); s.hero.chapters = CHAPTERS.length;
        act(s, startRun(s, d.id));
        const p = s.activity.power;
        const r = catchUp(s, s.clock + 4 * HOUR);
        const end = r.events.find((e) => e.type === 'runEnd');
        const hurt = r.events.some((e) => e.type === 'injury');
        if (end.cleared) { wins += 1; hurtWin += hurt; expectWin += clearWoundChance(s.hero, d, p); } else { losses += 1; hurtLoss += hurt; expectLoss += injuryChanceOf(s.hero, d, p, end.kind); }
      }
    }
    check(wins >= 450 && losses >= 450 && Math.abs(hurtWin / wins - expectWin / wins) <= 0.05 && Math.abs(hurtLoss / losses - expectLoss / losses) <= 0.05 &&
      expectWin / wins >= WORLD_BOSS.onClear * FLOOR - 1e-9,
      `wounds: after felling it ${Math.round((hurtWin / wins) * 100)}% of ${wins} (worked out ${Math.round((expectWin / wins) * 100)}%, a hero far stronger than it, at the half floor); after a lost phase ${Math.round((hurtLoss / losses) * 100)}% of ${losses} (worked out ${Math.round((expectLoss / losses) * 100)}%)`);
  }
  // ----- hard rule: an unfelled World Boss is never named: a career that fights the ladder; every Chronicle line naming a boss
  // comes after that boss fell on the save
  {
    // every line written and every line of "While you were away", as they are told
    const lines = [];
    const c = bossCareer('human', 'squire', 1, { days: 20, onVisit: (save, r) => {
      lines.push(...r.written.map((w) => w.line));
      if (!r.action) lines.push(...awayStory(save, r.events, r.written).moments);
    } });
    const fell = (b) => c.felled.find((f) => WORLD_RUNS[f.rung - 1].bossId === b.id)?.at ?? Infinity;
    const early = lines.filter((l) => BOSSES.some((b) => l.text.includes(b.name.split(',')[0]) && l.at < fell(b)));
    const named = lines.filter((l) => l.k === 'worldboss' && BOSSES.some((b) => l.text.includes(b.name))).length;
    const veiled = lines.filter((l) => l.k === 'worldboss' && l.text.includes('whatever stirs')).length;
    check(!early.length && c.felled.length > 0 && named > 0 && veiled > 0,
      `hard rule: an unfelled World Boss is never named: a career fighting the ladder for 20 days (${c.fights} fights, ${c.felled.length} felled), ${named} lines naming a boss it felled, ${veiled} calling one "whatever stirs"${early.length ? `; named too soon: ${early[0].text}` : ''}`);
  }
  // ----- the map: each boss a swirl by its zone in its region's close-up, clear of every marker, rival and name
  {
    const CH = 5.3, box = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 });
    const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
    const out = [];
    let near = Infinity;
    for (const b of BOSSES) {
      const z = ZONE_BY_ID[b.zone], c = CLOSE_UPS[z.region], s = c.bosses?.[b.id];
      if (!s) { out.push(`${b.name} has no spot`); continue; }
      const w = 10 * CH + 6, h = 24, side = s.label ?? 'below';
      const n = side === 'below' ? box(s.x - w / 2, s.x + w / 2, s.y + 12, s.y + 12 + h) : side === 'right' ? box(s.x + 14, s.x + 14 + w, s.y - h / 2 - 2, s.y + h / 2 - 2) : box(s.x - 14 - w, s.x - 14, s.y - h / 2 - 2, s.y + h / 2 - 2);
      const others = [...Object.values(c.spots), ...Object.values(c.runs), ...Object.values(c.places), ...Object.values(c.rivals).map((r) => ({ x: r.x, y: r.y - 20 }))];
      for (const o of others) near = Math.min(near, Math.hypot(o.x - s.x, o.y - s.y));
      for (const o of [...Object.values(c.spots), ...Object.values(c.runs), ...Object.values(c.places)]) if (hit(n, box(o.x - 12, o.x + 12, o.y - 15, o.y + 12))) out.push(`${b.name}'s words cover a marker`);
      if (!(s.x >= 22 && s.x <= MAP_W - 22 && s.y >= 22 && s.y <= c.h - 16) || n.x0 < 3 || n.x1 > MAP_W - 3 || n.y1 > c.h - 3) out.push(`${b.name} too near the edge`);
    }
    check(!out.length && near >= 44, `every World Boss has a swirl by its zone in its region's close-up, inside the edge and at least 44 units from every marker and the rival (closest ${near.toFixed(0)})${out.length ? `; ${out[0]}` : ''}`);
  }
  // ----- the save
  {
    const v14 = JSON.parse(readFileSync(new URL('./fixtures/save-v14.json', import.meta.url), 'utf8'));
    const up = migrate(v14);
    const later = structuredClone(up);
    const lr = catchUp(later, later.clock + 10 * HOUR); written([], later); told.push(...lr.written.map((x) => x.line));
    check(v14.version === 14 && up.version === SAVE_VERSION && SAVE_VERSION >= 15 && up.hero.ladder === 0 && up.hero.endless === 0 && up.hero.stats.bossFights === 0 &&
      up.activity.run === v14.activity.run && up.activity.room === v14.activity.room && stirring(later.hero) === WORLD_RUNS[0] && unlisted(toStored(later)).length === 0,
      `a version-14 save (a level-${v14.hero.level} ${v14.hero.race} ${v14.hero.cls} in ${RUN_BY_ID[v14.activity.run].name}, the campaign told) loads as version ${SAVE_VERSION}: no rung felled, the run carried on, then rung 1 stirs`);
  }
  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.length >= 10 && !bad.length && told.some((l) => l.k === 'worldboss'), `the Chronicle's lines for the World Bosses are whole (${told.filter((l) => l?.k === 'worldboss').length} told above)${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);

  // Realmwalker's hard rules together (Phase 6's done-when): every one whose system exists is checked above.
  console.log('  note  Realmwalker\'s hard rules: questing never injures on its own (sections 8 and 21), unbeaten bosses are never named (8, and World');
  console.log('        Bosses here), Arena gold never pays for healing (20), reductions stop at half (8, World Bosses included); only rebirth boons');
  console.log('        carry power across rebirths is checked with rebirth, in section 24.');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n24. Phase 7, step 2: rebirth and the Hall of Legends, and the fifth hard rule');
{
  const told = []; // every line written below, checked at the end for words left unfilled
  const written = (ev, save) => told.push(...act(save, ev).map((w) => w.line));
  // ----- the boons: Realmwalker's six, a repeat worth half the last, so never more than twice the first
  check(BOONS.length === 6 && boonSize('xp', 1) === 0.05 && Math.abs(boonSize('xp', 2) - 0.075) < 1e-12 && Math.abs(boonSize('xp', 3) - 0.0875) < 1e-12 &&
    boonSize('power', 1) === 0.03 && BOON_IDS.every((id) => boonSize(id, 0) === 0 && boonSize(id, 60) <= 2 * BOON_BY_ID[id].size + 1e-12) &&
    BOONS.map((b) => `${b.fx}:${b.size}`).join() === 'xp:0.05,gold:0.05,drop:0.03,injury:0.03,rest:0.05,power:0.03',
    'the six boons: +5% XP, +5% gold, +3% finds, 3% fewer injuries, rests 5% shorter, +3% power; taken again each is worth half the last (+5%, +7.5%, +8.75% XP), never more than twice the first');

  // A hero at the end of their story: a level-64 Human Beastmaster, the campaign told, two companions hired (Durra along at
  // bond rank 5), the rival finished with their trophy in the bag, a Mythic weapon still sealed, gold, dust and renown.
  const LEGEND_LOOK = defaultLook('dwarf');
  const ending = (seed) => {
    const s = fresh('human', 'scout', seed);
    const h = s.hero;
    Object.assign(h, { level: 64, cls: 'beastmaster', chapters: CHAPTERS.length, renown: 700, gold: 23456, dust: 900, ladder: 2, endless: 0 });
    h.ascents = { ...h.ascents, ashen_crypt: 3 };
    h.hired = ['osric', 'durra'];
    h.bond = { ...h.bond, osric: 3 * HOUR, durra: 40 * HOUR };
    h.companion = 'durra';
    Object.assign(h.rival, rivalFor(h), { zone: 'millbrook', defeats: RECKONING_AT, fate: 'finished', told: true });
    h.gear.armour = { ...h.gear.armour, rarity: 4, kind: 'leather', power: 400, base: 400 };
    keepLooks(h);
    const mythic = mythicWeapon(s, BEYOND);
    h.gear.weapon = { ...mythic, sealed: 'coffer', veil: { rarity: h.gear.weapon.rarity, kind: h.gear.weapon.kind, set: null } };
    h.bag.push(trophyWeapon(h, bestZone(h), TROPHY.bow.replace('{F}', rivalFirst(h.rival)), s.clock));
    s.beaten = ['ashen_crypt', WORLD_RUNS[0].id];
    return s;
  };
  // ----- when retiring is open: once the story is told, never in a run, on the sand or in a duel
  {
    const s = ending(2400), early = structuredClone(s);
    early.hero.chapters = CHAPTERS.length - 1;
    const inRun = structuredClone(s); act(inRun, startRun(inRun, 'ashen_crypt'));
    const onSand = structuredClone(s); act(onSand, enterArena(onSand));
    check(retireBlocked(early) === 'story' && retireBlocked(inRun) === 'run' && retireBlocked(onSand) === 'arena' && retireBlocked(s) === null &&
      !act(inRun, rebirth(inRun, { boon: 'xp', name: 'Nobody', cls: 'squire', look: LEGEND_LOOK })).length && inRun.hall.length === 0,
      'retiring opens once the story is told (not at 9 of 10 chapters), never in a run or on the Arena\'s sand');
  }
  // ----- the boons offered: three of the six, rolled once with the save's dice, the same three each time the rite is opened
  const s = ending(2401);
  const rng0 = s.rng;
  act(s, openRite(s));
  const offer = [...s.hero.offer], rng1 = s.rng;
  act(s, openRite(s));
  check(offer.length === 3 && new Set(offer).size === 3 && offer.every((id) => BOON_IDS.includes(id)) && rng1 !== rng0 && s.rng === rng1 && s.hero.offer.join() === offer.join(),
    `three boons offered (${offer.map((id) => BOON_BY_ID[id].name).join(', ')}), rolled with the save's dice the first time the rite opens and the same three after`);
  const notOffered = BOON_IDS.find((id) => !offer.includes(id));
  const before = JSON.stringify(toStored(s));
  check(!rebirth(s, { boon: notOffered, name: 'Nobody', cls: 'squire', look: LEGEND_LOOK }).length && JSON.stringify(toStored(s)) === before,
    'a boon not offered is refused, and nothing changes');
  // ----- the rite
  const old = structuredClone(s.hero), keptLook = wornId(old, 'armour');
  const boon = offer[0];
  const ev = rebirth(s, { boon, kept: keptLook, name: 'Wenna Holt', cls: 'apprentice', look: LEGEND_LOOK });
  written(ev, s);
  const h = s.hero, legend = s.hall[0];
  {
    const mythicOld = old.gear.weapon;
    check(s.hall.length === 1 && legend.name === old.name && legend.level === 64 && legend.cls === 'beastmaster' && legend.renown === 700 && legend.title === renownTitle(700) &&
      legend.title === 'the Storied' && legend.boon === boon && legend.chapters === CHAPTERS.length && legend.arc === CAMPAIGN.id &&
      Object.values(legend.gear).every((i) => !i || (i.sealed === null && i.veil === null)) && legend.gear.weapon.id === mythicOld.id &&
      legend.companion === 'durra' && legend.rank === bondRank(old, 'durra') && legend.rival.fate === 'finished' && legend.rival.name === rivalName(old.rival) &&
      legend.case.length === 2 && legend.case.some((i) => i.rarity === MYTHIC) && legend.case.some((i) => i.trophy) && legend.stats.gold === old.stats.gold &&
      legend.deeds.length <= 30 && legend.deeds.every((d) => s.chronicle.some((l) => l.hl && l.text === d.text)),
      `the legend in the Hall: ${legend.name}, ${legend.title}, level 64, their sealed Mythic weapon opened so the Hall shows it; Durra at bond rank ${legend.rank}; the rival finished; the Mythic weapon and the trophy in the glass case; ${legend.deeds.length} deeds`);
    check(h.name === 'Wenna Holt' && h.level === 1 && h.cls === 'apprentice' && h.id !== old.id && h.xp === 0 && h.renown === 0 && h.dust === 0 && h.chapters === 0 &&
      h.ladder === 0 && h.endless === 0 && Object.values(h.ascents).every((n) => n === 0) && h.injuries === 0 && h.bag.length === 0 && h.rival.given === -1 &&
      h.gold === Math.min(500, Math.floor(old.gold / 10)) && h.boons[boon] === 1 && BOON_IDS.filter((id) => id !== boon).every((id) => h.boons[id] === 0) &&
      h.hired.join() === 'osric,durra' && Object.values(h.bond).every((b) => b === 0) && h.companion === null && h.offer.length === 0 &&
      s.beaten.join() === ['ashen_crypt', WORLD_RUNS[0].id].join() && s.activity.kind === 'quest' && s.activity.zone === 'millbrook',
      `the new hero: level 1, an Apprentice in Millbrook Fields, ${h.gold} gold (a tenth of ${fmt(old.gold)}, at most 500), the boon; Osric and Durra still hired, bond from nothing, nobody along; the bosses beaten stay named; everything else of the old hero's starts over`);
    check(h.kept === keptLook && h.wardrobe.includes(keptLook) && h.show.armour === keptLook && drawnGear(h).armour.rarity === 4 && showCost(keptLook, h) === 0 && showCost(keptLook) > 0,
      `the look kept (${keptLook}) is in the new hero's wardrobe and shown from the first day, free`);
    const lines = told.filter((l) => l.k === 'legacy');
    check(lines.length >= 2 && lines.every((l) => l.hl) && lines[0].text === `${old.name} retired to the Hall of Legends at level 64, the Storied, and left ${BOON_BY_ID[boon].name.replace(/^The /, 'the ')} to every hero after them.` &&
      lines[1].text === `Wenna Holt set out from Millbrook with ${h.gold} gold and ${old.name}'s boon.`,
      `the Chronicle, under a laurel: "${lines[0]?.text}" and "${lines[1]?.text}"`);
  }
  // ----- the save after the rite: listed, through the save string, one call equals a second at a time
  {
    const a = structuredClone(s), b = structuredClone(s), c = importSave(exportSave(s));
    advance(a, 10 * 3600);
    for (let i = 0; i < 10 * 3600; i++) advance(b, 1);
    advance(c, 10 * 3600);
    check(unlisted(toStored(s)).length === 0 && same(a, b) && same(a, c) && JSON.stringify(importSave(exportSave(s)).hall) === JSON.stringify(s.hall),
      'after the rite the save holds nothing unlisted, the Hall comes back whole through the save string, and ten hours in one call equal ten hours a second at a time');
  }
  // ----- a boon taken again is worth half the last; a weapon look kept waits for a class that carries it
  {
    const t = structuredClone(s);
    Object.assign(t.hero, { level: 61, chapters: CHAPTERS.length });
    t.hero.wardrobe.push('weapon:3:axe');
    t.hero.offer = [boon, ...BOON_IDS.filter((id) => id !== boon).slice(0, 2)];
    const plain = fresh('human', 'squire', 2402).hero;
    act(t, rebirth(t, { boon, kept: 'weapon:3:axe', name: 'Ansel Day', cls: 'squire', look: defaultLook('human') }));
    const n = t.hero, f = BOON_BY_ID[boon].fx;
    const want = { xp: 1.075, gold: 1.075, drop: 1.045, injury: 1 - 0.045, rest: 1 - 0.075, power: 1.045 }[f];
    const got = bonuses(n)[f] / bonuses(plain)[f];
    const waits = n.show.weapon === null && n.wardrobe.includes('weapon:3:axe');
    n.level = 20;
    act(t, evolve(t, 'berserker'));
    check(t.hall.length === 2 && n.boons[boon] === 2 && Math.abs(got - want) < 1e-9 && waits && n.show.weapon === 'weapon:3:axe' && drawnGear(n).weapon.kind === 'axe',
      `a second hero leaving the same boon: ${boonEffect(boon, boonSize(boon, 2))} in all; an axe look kept by a Squire waits in the wardrobe, and shows once they become a Berserker`);
  }
  // ----- the version-15 save
  {
    const v15 = JSON.parse(readFileSync(new URL('./fixtures/save-v15.json', import.meta.url), 'utf8'));
    const up = migrate(v15);
    const trophy = [...Object.values(up.hero.gear).filter(Boolean), ...up.hero.bag].filter((i) => i.trophy);
    const later = structuredClone(up);
    catchUp(later, later.clock + 10 * HOUR);
    check(v15.version === 15 && up.version === SAVE_VERSION && SAVE_VERSION >= 16 && up.hall.length === 0 && BOON_IDS.every((id) => up.hero.boons[id] === 0) &&
      up.hero.kept === null && up.hero.offer.length === 0 && up.hero.stats.dungeons === 0 && trophy.length === 1 && trophy[0].name.startsWith(rivalFirst(up.hero.rival)) &&
      up.hero.level === v15.hero.level && retireBlocked(up) === null && unlisted(toStored(later)).length === 0,
      `a version-15 save (a level-${v15.hero.level} ${v15.hero.race} ${v15.hero.cls}, the campaign told, the rival finished) loads as version ${SAVE_VERSION}: the Hall empty, no boons, the rival's weapon marked as the trophy it is, and the hero may retire`);
  }
  // ----- the fifth hard rule: only rebirth boons carry power across rebirths. A reborn hero with every boon against the same hero
  // with none: equal odds in every run, Arena fight, duel and World Boss but for the power boon's exact share; the other five
  // boons change no chance at all. And a reborn hero's power is a new hero's but for the boons.
  {
    const base = fresh('elf', 'apprentice', 2410);
    const h0 = base.hero;
    Object.assign(h0, { level: 62, cls: 'archmage', chapters: CHAPTERS.length });
    h0.hired = ['sable']; h0.companion = 'sable'; h0.bond = { ...h0.bond, sable: 20 * HOUR };
    for (const slot of Object.keys(h0.gear)) h0.gear[slot] = { ...(h0.gear[slot] ?? h0.gear.armour), slot, rarity: 4, power: 350, base: 350, kind: slot === 'weapon' ? 'staff' : ['helm', 'armour', 'gloves', 'boots'].includes(slot) ? 'cloth' : null };
    const every = structuredClone(h0), only = structuredClone(h0);
    every.boons = { xp: 3, gold: 2, drop: 4, injury: 2, rest: 3, power: 2 };
    only.boons = { ...Object.fromEntries(BOON_IDS.map((id) => [id, 0])), power: 2 };
    const f = 1 + boonSize('power', 2);
    const odds = [...RUNS, ...WORLD_RUNS];
    let worst = 0, off = [];
    for (const d of odds) {
      const p0 = runPower(h0, d), p1 = runPower(every, d), p2 = runPower(only, d);
      const c1 = clearChance(every, d), c2 = clearChance(only, d), c0 = clearChance(h0, d, p1);
      worst = Math.max(worst, Math.abs(p1 / p0 - f));
      if (p1 !== p2 || c1 !== c2 || c1 !== c0 || Math.abs(p1 - p0 * f) > 1.5) off.push(d.name);
    }
    const a0 = arenaPower(h0), a1 = arenaPower(every), a2 = arenaPower(only);
    const arenaSame = a1 === a2 && Math.abs(a1 - a0 * f) <= 1.5 && [1, 3, 5, 8].every((n) => winChance(h0.level, a1, n) === winChance(h0.level, a2, n));
    const foe = rivalPower(h0.level, 4, false);
    const duelSame = duelPower(every) === a1 && duelChance(duelPower(every), foe) === duelChance(duelPower(only), foe);
    check(!off.length && arenaSame && duelSame && f === 1.045,
      `hard rule: only rebirth boons carry power. A reborn level-62 Archmage with every boon (the power boon twice, +4.5%) against the same hero with none: in all ${odds.length} runs and World Bosses the power is the boon's share (within a point), and the chance to clear is exactly the first hero's at that power, the same as with the power boon alone; Arena power and duel power the same way${off.length ? `; off in ${off[0]}` : ''}`);
    // a reborn hero is a new hero but for the boons: take them away and every run's power and chance, the Arena's and the duel's
    // are a fresh hero's of the same choice (the kept look and the gold change no chance)
    const r = structuredClone(s);
    const reborn = r.hero, plain = fresh('dwarf', 'apprentice', 2411).hero;
    Object.assign(plain, { name: reborn.name });
    const stripped = { ...structuredClone(reborn), boons: Object.fromEntries(BOON_IDS.map((id) => [id, 0])) };
    const sameAsNew = RUNS.every((d) => runPower(stripped, d) === runPower(plain, d) && clearChance(stripped, d) === clearChance(plain, d)) && arenaPower(stripped) === arenaPower(plain);
    check(sameAsNew && Object.keys(reborn.boons).some((id) => reborn.boons[id]),
      'a reborn hero with their boons taken away has a new hero\'s power and odds in every run and the Arena: nothing else of the heroes before them carries power');
  }
  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.length >= 5 && !bad.length, `the rite's Chronicle lines are whole (${told.length} told above)${bad.length ? `; unfilled: ${bad[0]?.text}` : ''}`);

  console.log('  note  Every Realmwalker hard rule is now checked: questing never injures on its own (sections 8 and 21), unbeaten bosses are never');
  console.log('        named (8 and 23), Arena gold never pays for healing (20), reductions stop at half (8 and 23), and only rebirth boons carry');
  console.log('        power across rebirths (here). The Stronghold, titles, achievements and the Bestiary join this check as they are built.');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n25. Phase 7, step 3: the Stronghold');
{
  const told = [];
  const ALL = (n) => Object.fromEntries(KEEP_BUILDINGS.map((b) => [b.id, n]));
  // ----- the plan's numbers
  check(KEEP_BUILDINGS.length === 7 && Array.from({ length: 10 }, (_, L) => buildCost(L)).join() === '2500,3875,6006,9310,14430,22367,34668,53736,83290,129100' &&
    KEEP_BUILDINGS.map((b) => `${b.id}:${b.kind}:${b.per}`).join() === 'yard:xp:0.015,counting:gold:0.02,infirmary:rest:0.02,reliquary:drop:0.02,runeworks:dust:0.03,chapel:temple:0.03,guild:bond:0.03',
    'seven buildings of ten levels: the Training Yard +1.5% XP a level, the Counting House +2% gold, the Infirmary rests 2% shorter, the Reliquary +2% finds, the Runeworks 3% less dust, the Chapel 3% off the temple, the Guild bond 3% faster; 2,500 gold for level 1, each level 1.55 times the last, 129,100 for level 10');
  // ----- building: the price, refused when short or at the top, the line, no discount and no decree
  {
    const s = fresh('tiefling', 'scout', 2501), h = s.hero;
    Object.assign(h, { level: 30, gold: 2499, decree: 'clearance' });
    const short = build(s, 'yard');
    h.gold = 10_000;
    const ev = build(s, 'yard');
    told.push(...act(s, ev).map((w) => w.line));
    h.keep.chapel = 10;
    check(!short.length && ev[0]?.gold === 2500 && h.gold === 7500 && h.keep.yard === 1 && h.stats.keep === 2500 && !build(s, 'chapel').length &&
      buildBlocked(h, 'chapel') === 'Built to the top.' && nextCost(h, 'yard') === 3875 && told[0]?.text === 'Check paid 2,500 gold to raise the Training Yard to level 1.' && told[0]?.k === 'keep',
      `a Tiefling on a day of the decree pays the full 2,500 gold (no discount, no decree); too little gold or a building at the top is refused; "${told[0]?.text}"`);
  }
  // ----- what each building gives, exactly, at level 10
  {
    const s = fresh('human', 'apprentice', 2502), plain = structuredClone(s);
    for (const sv of [s, plain]) Object.assign(sv.hero, { level: 40, injuries: 1 });
    s.hero.keep = ALL(10);
    const b1 = bonuses(s.hero), b0 = bonuses(plain.hero);
    const near = (x, y) => Math.abs(x - y) < 1e-9;
    const temple = templePrice(s.hero, 4 * HOUR / 1000) / templePrice(plain.hero, 4 * HOUR / 1000);
    const respec = respecCost(s.hero) / respecCost(plain.hero);
    const weapon = { ...s.hero.gear.weapon, rarity: 5 };
    check(near(b1.xp / b0.xp, 1.15) && near(b1.gold / b0.gold, 1.2) && near(b1.drop / b0.drop, 1.2) && near(b1.rest / b0.rest, 0.8) &&
      b1.power === b0.power && b1.injury === b0.injury && b1.speed === b0.speed && b1.reward === b0.reward &&
      Math.abs(temple - 0.7) < 0.001 && Math.abs(respec - 0.7) < 0.001 && enchantCost(weapon, 'inscribe', s.hero) === Math.round(900 * 0.7) && enchantCost(weapon, 'inscribe') === 900,
      'every building at level 10: +15% XP, +20% gold, +20% finds, rests 20% shorter, the temple 30% cheaper (healing, halving and unbinding), the enchanter 30% less dust; power, injuries, speed and pay untouched');
  }
  // ----- the Guild hall: bond 30% faster at level 10, and a run with it in one call equals a second at a time
  {
    const make = (n) => {
      const s = fresh('dwarf', 'squire', 2503), h = s.hero;
      Object.assign(h, { level: 20, hired: ['durra'], companion: 'durra', keep: ALL(0) });
      h.keep.guild = n;
      act(s, startRun(s, 'wolfsbane_hollow', 'steady'));
      return s;
    };
    const a = make(10), b = make(10), c = make(0);
    advance(a, 2 * 3600);
    for (let i = 0; i < 2 * 3600; i++) advance(b, 1);
    advance(c, 2 * 3600);
    const ratio = a.hero.bond.durra / c.hero.bond.durra;
    check(same(a, b) && Math.abs(ratio - 1.3) < 0.01 && rankFor(30 * 3600 * 1.3) >= rankFor(30 * 3600),
      `the keep's Guild hall at level 10: Durra's bond grows ${ratio.toFixed(2)} times as fast through Wolfsbane Hollow, and the run in one call equals it a second at a time`);
  }
  // ----- none of it adds power or changes a chance; the floors hold; Arena gold still never pays for healing
  {
    const s = fresh('elf', 'apprentice', 2504), h0 = s.hero;
    Object.assign(h0, { level: 62, cls: 'archmage', chapters: CHAPTERS.length, injuries: 1 });
    const h1 = { ...structuredClone(h0), keep: ALL(10) };
    const sameOdds = [...RUNS, ...WORLD_RUNS].every((d) => runPower(h1, d) === runPower(h0, d) && clearChance(h1, d) === clearChance(h0, d)) &&
      arenaPower(h1) === arenaPower(h0) && duelPower(h1) === duelPower(h0) && arenaInjury(h1) === arenaInjury(h0);
    let floor = Infinity;
    for (const race of Object.keys(RACES)) for (const cls of ['cleric', 'knight', 'beastmaster']) {
      const hh = { ...fresh(race, 'squire', 2505).hero, level: 60, cls, keep: ALL(10), boons: { ...h0.boons, rest: 5 }, decree: 'healers_round', drinks: { ale: 0, tonic: 0, brew: 0, posset: 3600 } };
      hh.gear.relic = { ...hh.gear.relic, rarity: 4, prop: 'rest' };
      floor = Math.min(floor, restSeconds(hh, 1) / REST_ONE, restSeconds(hh, 2) / REST_BOTH);
    }
    let worst = 0;
    for (const race of Object.keys(RACES)) for (let L = ARENA.level; L <= 100; L += 5) {
      const hh = { ...fresh(race, 'scout', 20200).hero, level: L, injuries: 1, keep: ALL(10), boons: { ...h0.boons, rest: 5 }, decree: 'healers_round', drinks: { ale: 0, tonic: 0, brew: 0, posset: 3600 } };
      worst = Math.max(worst, goldCapOf(hh) / healPrice(hh, { kind: 'quest' }));
    }
    check(sameOdds && floor >= FLOOR - 1e-9 && worst < 1,
      `a level-62 Archmage with every building at level 10 has the same power and chance in every run and World Boss, the same Arena and duel power and Arena wounds as with none; rests never below half (the shortest ${(floor * 100).toFixed(0)}%, every reduction stacked); hard rule: Arena gold never pays for healing with the Chapel at 10 (${(worst * 100).toFixed(0)}% at the cheapest)`);
  }
  // ----- the keep stays through rebirth
  {
    const s = fresh('human', 'scout', 2506), h = s.hero;
    Object.assign(h, { level: 61, chapters: CHAPTERS.length, gold: 5000 });
    h.keep = { ...ALL(3), yard: 7 };
    act(s, openRite(s));
    act(s, rebirth(s, { boon: s.hero.offer[0], name: 'Odo Brask', cls: 'squire', look: defaultLook('human') }));
    check(JSON.stringify(s.hero.keep) === JSON.stringify({ ...ALL(3), yard: 7 }) && s.hero.stats.keep === 0 && s.hero.level === 1,
      'the keep stays hero after hero: a new hero starts with every building at the level it was left');
  }
  // ----- the simulated player builds only once there is no power left to buy (choice 15), the cheapest level first
  {
    const s = fresh('orc', 'squire', 2507), h = s.hero;
    Object.assign(h, { level: 60, gold: 1_000_000 });
    const before = h.gold;
    building(s);
    const waited = h.gold === before && keepTotal(h) === 0;
    for (const slot of Object.keys(h.gear)) if (h.gear[slot]) h.gear[slot] = { ...h.gear[slot], rarity: 4, up: 5, reforged: true, sealed: null };
    s.shop = null;
    building(s);
    const spent = before - h.gold, levels = KEEP_BUILDINGS.map((b) => h.keep[b.id]);
    check(waited && spent > 0 && Math.max(...levels) - Math.min(...levels) <= 1 && h.gold < Math.min(...KEEP_BUILDINGS.map((b) => nextCost(h, b.id) ?? Infinity)),
      `the simulated player keeps its gold while a piece can still be upgraded or reforged, then builds the cheapest next level again and again (1,000,000 gold: levels ${levels.join(', ')})`);
  }
  // ----- the version-16 save
  {
    const v16 = JSON.parse(readFileSync(new URL('./fixtures/save-v16.json', import.meta.url), 'utf8'));
    const up = migrate(v16);
    const later = structuredClone(up);
    catchUp(later, later.clock + 10 * HOUR);
    check(v16.version === 16 && up.version === SAVE_VERSION && SAVE_VERSION >= 17 && keepTotal(up.hero) === 0 && up.hero.stats.keep === 0 && up.hall.length === v16.hall.length &&
      JSON.stringify(up.hero.boons) === JSON.stringify(v16.hero.boons) && up.activity.kind === v16.activity.kind && unlisted(toStored(later)).length === 0,
      `a version-16 save (${v16.hero.name}, a reborn level-${v16.hero.level} ${v16.hero.cls} in ${RUN_BY_ID[v16.activity.run]?.name ?? 'a run'}, one legend in the Hall) loads as version ${SAVE_VERSION}: nothing built, the Hall and the boons kept, the run carried on`);
  }
  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.length >= 1 && !bad.length, `the keep's Chronicle lines are whole (${told.length} told above)`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n26. Phase 7, step 4: the Bestiary, achievements and titles');
{
  const told = [];
  const v17 = JSON.parse(readFileSync(new URL('./fixtures/save-v17.json', import.meta.url), 'utf8'));
  // ----- the lists and their words
  {
    const foes = BOOK_FOES.map((id) => { const [run, trait] = id.split(':'); return RUN_BY_ID[run].foes[trait]; });
    check(BOOK_ZONES.length === 15 && BOOK_RUNS.length === 20 && BOOK_FOES.length === 46 && BOOK_BOSSES.length === 40 && BOOK_ENCOUNTERS.length === 57 && BOOK_PIECES === 76 &&
      foes.every((f) => f && (f.lpc ? FOES[f.lpc] : f.shape && f.pal)) && RUNS.filter((d) => d.type === 'dungeon' || d.type === 'raid').every((d) => [...d.traits, ...(d.ascendTrait ? [d.ascendTrait] : [])].every((t) => BOOK_FOES.includes(`${d.id}:${t}`))),
      `the Bestiary lists 15 zones, 20 runs, ${BOOK_FOES.length} foes (every trait a run can hold, each with its drawing), ${BOOK_BOSSES.length} bosses, 57 encounters and the 76 pieces of the 19 sets`);
    const needs = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.of, a.need]));
    check(new Set(ACHIEVEMENTS.map((a) => a.id)).size === ACHIEVEMENTS.length && new Set(ACHIEVEMENTS.map((a) => a.title)).size === ACHIEVEMENTS.length &&
      ACHIEVEMENTS.every((a) => a.name && a.takes && a.unit && a.need > 0 && COUNTS[a.of]) && !ACHIEVEMENTS.some((a) => RENOWN_TITLES.some(([, t]) => t === a.title)) &&
      needs.rungs === BOSSES.length && needs.encounters === ENCOUNTER_IDS.length && needs.classes === Object.values(CLASSES).filter((c) => c.level > 1).length && needs.arcs === ARCS.length + 1 &&
      needs.hired === COMPANION_IDS.length && needs.buildings === KEEP_BUILDINGS.length && needs.longest === BEYOND.rooms.length,
      `${ACHIEVEMENTS.length} achievements, each counted, worded and with a title of its own; "every" means every one there is (11 rungs, 57 encounters, 18 classes, 6 stories, 8 companions, 7 buildings, 24 places)`);
  }
  // ----- a new hero's book, and a life played: one call equals a second at a time
  {
    const s = fresh('human', 'squire', 2601);
    check(s.book.zones.millbrook === s.hero.name && bookCounts(s.book).places[0] === 1 && !s.earned.length && s.hero.title === '' && titleOf(s.hero) === 'the Untried',
      `a new hero's book has one page entry, Millbrook Fields, first walked by ${s.hero.name}, the Untried`);
    Object.assign(s.hero, { level: 12, renown: 9 });
    s.hero.stats.dungeons = 9;
    for (const slot of Object.keys(s.hero.gear)) if (s.hero.gear[slot]) s.hero.gear[slot] = { ...s.hero.gear[slot], power: 400, base: 400 };
    act(s, startRun(s, 'ashen_crypt'));
    const jump = structuredClone(s), ticks = structuredClone(s), half = importSave(exportSave(s));
    const r = catchUp(jump, s.clock + 9 * HOUR);
    for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, s.clock + t * 1000);
    catchUp(half, s.clock + 5 * 60 * 1000);
    const half2 = importSave(exportSave(half));
    catchUp(half2, s.clock + 9 * HOUR);
    const lines = jump.chronicle.filter((l) => l.k === 'legacy').map((l) => l.text);
    const strict = (a, b) => JSON.stringify(toStored(a).book) === JSON.stringify(toStored(b).book) && JSON.stringify(a.earned) === JSON.stringify(b.earned);
    check(r.events.some((e) => e.type === 'runEnd' && e.cleared) && strict(jump, ticks) && strict(jump, half2) && JSON.stringify(toStored(jump).hero) === JSON.stringify(toStored(ticks).hero) && unlisted(toStored(jump)).length === 0,
      'a dungeon cleared and the questing after it: the book, what was earned and when, and the hero come out the same in one call, a second at a time, and through the save string');
    check(jump.book.runs.ashen_crypt.n === 1 && jump.book.bosses.ashen_crypt === s.hero.name && jump.book.foes['ashen_crypt:Undead'].n >= 1 && jump.book.foes['ashen_crypt:Swarm'].by === '' &&
      isEarned(jump, 'first_door') && jump.earned[0].by === s.hero.name && lines.length === 2 && lines.every((t) => awayStory(jump, r.events, r.written).moments.some((m) => m.text === t)),
      `the Ashen Crypt, its boss and its Undead are in the book (its Swarm, of the Ascended tiers, is not); the tenth dungeon and the tenth renown are told, also in "While you were away": "${lines.join('" and "')}"`);
    told.push(...jump.chronicle);
    const again = structuredClone(jump);
    catchUp(again, again.clock + 12 * HOUR);
    check(again.earned.filter((x) => x.id === 'first_door').length === 1, 'an achievement is earned once');
  }
  // ----- titles: only an earned one can be picked; the choice lasts through the save string; a tampered one is put right
  {
    const s = migrate(v17);
    const was = titleOf(s.hero);
    setTitle(s, 'deep_roads');
    const refused = s.hero.title === '';
    setTitle(s, 'magpie');
    const back = importSave(exportSave(s)), picked = titleOf(back.hero);
    const odd = toStored(s);
    odd.hero.title = 'deep_roads';
    odd.earned = [...odd.earned, odd.earned[0]];
    const tidy = migrate(JSON.parse(JSON.stringify(odd)));
    setTitle(s, '');
    check(was === renownTitle(s.hero.renown) && refused && picked === ACHIEVEMENT_BY_ID.magpie.title && tidy.hero.title === '' && tidy.earned.length === s.earned.length && titleOf(s.hero) === was,
      `${s.hero.name}, ${was}, until a title earned is picked (${picked}); one not earned is refused, also in a save string; back to renown's at a tap`);
  }
  // ----- honours only: they change no power, no pay, no chance, and roll no dice
  {
    const plain = migrate(v17), crowned = migrate(v17);
    crowned.hero.title = 'magpie';
    crowned.earned = ACHIEVEMENTS.map((a) => ({ id: a.id, at: 1, by: 'X' }));
    for (const id of BOOK_ZONES) crowned.book.zones[id] = 'X';
    for (const page of ['runs', 'foes']) for (const k of Object.keys(crowned.book[page])) crowned.book[page][k] = { by: 'X', n: 99 };
    for (const id of BOOK_BOSSES) crowned.book.bosses[id] = 'X';
    crowned.book.met = [...BOOK_ENCOUNTERS];
    for (const k of Object.keys(crowned.book.sets)) crowned.book.sets[k] = [...SET_SLOTS];
    const all = [...RUNS, ...WORLD_RUNS];
    const odds = all.every((d) => clearChance(plain.hero, d) === clearChance(crowned.hero, d) && runPower(plain.hero, d) === runPower(crowned.hero, d));
    const flat = JSON.stringify(bonuses(plain.hero)) === JSON.stringify(bonuses(crowned.hero)) && arenaPower(plain.hero) === arenaPower(crowned.hero);
    catchUp(plain, plain.clock + 30 * HOUR); catchUp(crowned, crowned.clock + 30 * HOUR);
    const bare = (s) => { const { title, ...h } = toStored(s).hero; return JSON.stringify([h, s.rng]); };
    check(odds && flat && bookPercent(crowned.book) === 100 && bare(plain) === bare(crowned),
      `honours only: with every achievement, the whole Bestiary and a title, the same hero has the same power and chance in all ${all.length} runs, the same bonuses, and the same day after it, dice and all`);
  }
  // ----- unbeaten bosses stay unnamed in the Bestiary's own words
  {
    const names = [...BOOK_BOSSES].map((id) => RUN_BY_ID[id].boss.name.replace(/^the /i, '').split(',')[0]);
    const words = BOOK_BOSSES.map((id) => { const d = RUN_BY_ID[id]; return d.type === 'chapter' ? `chapter ${d.chapter}` : d.type === 'worldboss' ? ZONE_BY_ID[d.zone].name : d.name; });
    const open = JSON.stringify([words, BOOK_TEXT, ACHIEVEMENTS]);
    check(names.every((n) => !open.includes(n)), 'a boss not beaten is listed by its run, its chapter\'s number or its zone alone: none of the forty is named');
  }
  // ----- encounters and the rite
  {
    const s = fresh('elf', 'scout', 2604);
    Object.assign(s.hero, { level: 30, gold: 5000 });
    for (let i = 0; i < 40 && s.book.met.length < 3; i++) { catchUp(s, s.clock + 8 * HOUR); meetAll(s); act(s, startQuest(s, 'millbrook')); }
    check(s.book.met.length >= 3 && s.book.met.every((id) => ENCOUNTERS[id]), `encounters dealt with are written in the book (${s.book.met.length} so far)`);
  }
  {
    const s = migrate(v17), old = s.hero;
    Object.assign(old, { chapters: 10, title: 'magpie' });
    act(s, startQuest(s, 'millbrook'));
    openRite(s);
    const book = JSON.stringify(s.book), earned = s.earned.length;
    const ev = rebirth(s, { boon: old.offer[0], name: 'Wenna Holt', cls: 'apprentice', look: defaultLook('elf') });
    const ok = ev.length > 0 && s.hero.name === 'Wenna Holt';
    act(s, ev);
    check(ok && JSON.stringify(s.book.bosses) === JSON.stringify(JSON.parse(book).bosses) && s.earned.length >= earned && s.hall.at(-1).title === ACHIEVEMENT_BY_ID.magpie.title && s.hall.at(-1).rival.defeats === old.rival.defeats &&
      s.hero.title === '' && rivalsMet(s, rivalName, rivalKey).length === 2 && unlisted(toStored(s)).length === 0,
      `through the rite the Bestiary and the achievements stay; the legend keeps the title they wore (${old.name}, ${s.hall.at(-1)?.title}); the new hero starts as ${titleOf(s.hero)}; both rivals are still in the book`);
    told.push(...s.chronicle);
  }
  // ----- the version-17 save
  {
    const up = migrate(v17), c = bookCounts(up.book), later = structuredClone(up);
    catchUp(later, later.clock + 10 * HOUR);
    const twice = migrate(JSON.parse(JSON.stringify(toStored(up))));
    check(v17.version === 17 && up.version === SAVE_VERSION && v17.beaten.every((id) => id === BEYOND.id || up.book.bosses[id]) && Object.values(up.book.bosses).filter(Boolean).length === v17.beaten.length &&
      c.sets[0] === 2 && up.earned.length > 0 && up.chronicle.length === v17.chronicle.length && JSON.stringify(toStored(twice)) === JSON.stringify(toStored(up)) && unlisted(toStored(later)).length === 0,
      `a version-17 save (${v17.hero.name}, level ${v17.hero.level}, one legend in the Hall) loads as version ${SAVE_VERSION}: ${bookPercent(up.book)}% of the realm recorded from what it remembers, ${up.earned.length} achievements already reached, no burst of lines in the Chronicle`);
  }
  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.some((l) => l.k === 'legacy') && !bad.length, `the Chronicle's lines are whole (${told.length} read)`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n27. Phase 7, step 5: the five later stories');
{
  const told = [];
  const v18 = JSON.parse(readFileSync(new URL('./fixtures/save-v18.json', import.meta.url), 'utf8'));
  const later = TALES.slice(1);
  const strong = (s, power) => { for (const slot of Object.keys(s.hero.gear)) if (s.hero.gear[slot]) s.hero.gear[slot] = { ...s.hero.gear[slot], power, base: power }; };
  // ----- the words fit the chapters, and the chapters are the campaign's in everything but the words
  {
    const r = spawnSync(process.execPath, [fileURLToPath(new URL('./arc-words.mjs', import.meta.url)), 'check'], { encoding: 'utf8' });
    check(r.status === 0, `the five stories' words fit: a scene for every room, every speaker one of the story's people, no climax named before it is beaten${r.status ? `; ${r.stdout}` : ''}`);
    const numbers = (d) => JSON.stringify([d.type, d.chapter, d.spot, d.zone, d.level, d.minutes, d.drops, d.tier, d.traits, d.difficulty, d.loot, d.look, d.foes, d.rooms.map((x) => x.kind), !!d.escort]);
    const heroes = [['human', 'squire', 1], ['elf', 'thief', 34], ['halfling', 'archmage', 61]].map(([race, cls, level], i) => Object.assign(fresh(race, 'squire', 2700 + i).hero, { cls, level }));
    const same = later.every((s) => s.chapters.every((d, i) => numbers(d) === numbers(CHAPTERS[i]) && RUN_BY_ID[d.id] === d && d.arc === s.id &&
      heroes.every((h) => clearChance(h, d) === clearChance(h, CHAPTERS[i]) && JSON.stringify(runPay(d, h)) === JSON.stringify(runPay(CHAPTERS[i], h)))));
    const ids = TALES.flatMap((s) => s.chapters.map((d) => d.id));
    check(TALES.length === 6 && ids.length === 60 && new Set(ids).size === 60 && same,
      'six stories of ten chapters: every later chapter has the campaign\'s zone, level, length, traits, rooms, finds and difficulty, and the same chance and pay for three heroes');
  }
  // ----- only the hero's own story is theirs to play
  {
    const s = fresh('human', 'squire', 2710);
    s.hero.arc = 'second_bell';
    const before = JSON.stringify(s.activity);
    check(runBlocked(s, RUN_BY_ID.ch1) === 'Another hero\'s story.' && !startRun(s, 'ch1').length && JSON.stringify(s.activity) === before && nextChapter(s.hero).id === 'second_bell_1' &&
      runBlocked(s, RUN_BY_ID.second_bell_1) === null && runBlocked(s, RUN_BY_ID.second_bell_2) === 'Chapter 1 comes first.' && fresh('elf', 'scout', 2711).hero.arc === CAMPAIGN.id,
      'a hero plays only their own story\'s chapters, in order; the first hero tells the Footprints North');
  }
  // ----- a chapter of a later story: one call equals a second at a time, and through the save string
  {
    const into = (seed) => { const s = fresh('dwarf', 'squire', seed); s.hero.arc = 'added_hour'; strong(s, 60); known(s); act(s, startRun(s, 'added_hour_1')); return s; };
    const ends = (seed) => { const s = into(seed); catchUp(s, s.clock + HOUR); return s.hero.chapters; };
    const seeds = [...Array(400).keys()].map((n) => 2720000 + n), won = seeds.find((n) => ends(n) === 1), lost = seeds.find((n) => ends(n) === 0);
    const threeWays = (seed) => {
      const s = into(seed), jump = structuredClone(s), ticks = structuredClone(s), half = structuredClone(s);
      catchUp(jump, s.clock + HOUR);
      for (let t = 1; t <= 3600; t++) catchUp(ticks, s.clock + t * 1000);
      catchUp(half, s.clock + 8 * 60 * 1000);
      const half2 = importSave(exportSave(half));
      catchUp(half2, s.clock + HOUR);
      return { jump, ok: same(jump, ticks) && same(jump, half2) && unlisted(toStored(jump)).length === 0 };
    };
    const a = threeWays(won), b = threeWays(lost);
    check(a.ok && b.ok && a.jump.hero.ending === 1 && a.jump.beaten.join() === 'added_hour_1' && !b.jump.beaten.length && a.jump.chronicle.some((l) => l.text.includes('with Orla')),
      'a later story\'s chapter, told and gone wrong: the same in one call, a second at a time and through the save string, its own people in the Chronicle');
  }
  // ----- each later story told from end to end by a hero playing it, its climaxes veiled until beaten
  {
    const early = [], ends = [];
    for (const [n, story] of later.entries()) {
      const s = fresh(['human', 'elf', 'dwarf', 'orc', 'tiefling'][n], ['squire', 'scout', 'apprentice'][n % 3], 2730 + n);
      s.hero.arc = story.id;
      s.hero.level = 61;
      strong(s, 900);
      const at = [];
      let done = 0;
      for (let i = 0; i < 60 && !campaignDone(s.hero); i++) {
        if (s.hero.injuries) act(s, startRest(s));
        else {
          const d = nextChapter(s.hero), from = s.chronicle.length;
          act(s, startRun(s, d.id, 'cautious'));
          if (s.hero.ending) act(s, seenEnding(s));
          at.push([d.id, from]);
        }
        const r = catchUp(s, s.clock + 9 * HOUR);
        done += r.events.filter((e) => e.type === 'campaignDone').length;
        for (const { line } of r.written) {
          told.push(line);
          for (const d of story.chapters) if (!s.beaten.includes(d.id) && line.text.includes(d.boss.name)) early.push(`${d.name}: ${line.text}`);
        }
      }
      ends.push(campaignDone(s.hero) && done === 1 && s.chronicle.some((l) => l.text === story.told) && story.chapters.every((d) => s.book.tales[d.id] === s.hero.name) &&
        bookCounts(s.book).bosses[0] === 0 && retireBlocked(s) !== 'story' && COUNTS.arcs(s) === 1 && unlisted(toStored(s)).length === 0);
    }
    check(ends.length === 5 && ends.every(Boolean) && !early.length,
      `each of the five told from end to end: its last line in the Chronicle, its ten climaxes listed in the Bestiary and not counted, the Hall open, and no climax named before it is beaten${early.length ? `; ${early[0]}` : ''}`);
  }
  // ----- twelve lives: a story not told yet each time, then all six again, never the same twice running
  {
    const s = fresh('human', 'squire', 2750), order = [], alls = [];
    let steady = true, early = 0;
    for (let n = 1; n <= 12; n++) {
      order.push(s.hero.arc);
      s.hero.level = 61;
      s.hero.chapters = 9;
      strong(s, 5000);
      let ended = false;
      for (let i = 0; i < 20 && !ended; i++) {
        act(s, s.hero.injuries ? startRest(s) : startRun(s, nextChapter(s.hero).id, 'cautious'));
        const r = catchUp(s, s.clock + 9 * HOUR);
        ended = campaignDone(s.hero);
        if (r.events.some((e) => e.type === 'storiesDone')) alls.push(n);
        told.push(...r.written.map((w) => w.line));
      }
      if (n < 6 && isEarned(s, 'every_tale')) early += 1;
      if (n === 6 && !isEarned(s, 'every_tale')) early += 1;
      act(s, openRite(s));
      const drawn = s.hero.nextArc, rng = s.rng;
      act(s, openRite(s));
      steady &&= !!drawn && s.hero.nextArc === drawn && s.rng === rng && importSave(exportSave(s)).hero.nextArc === drawn;
      act(s, rebirth(s, { boon: s.hero.offer[0], name: `Hero ${'ABCDEFGHIJKL'[n - 1]}`, cls: 'squire', look: defaultLook('human') }));
      steady &&= s.hero.arc === drawn && s.hero.nextArc === '' && s.hero.chapters === 0 && s.hall.at(-1).arc === order.at(-1);
    }
    check(order[0] === CAMPAIGN.id && new Set(order.slice(0, 6)).size === 6 && new Set(order.slice(6)).size === 6 && order.every((id, i) => id !== order[i - 1]) && steady && alls.join() === '6,12' && !early,
      'twelve lives: six different stories, then all six again, never the same twice running; the story is drawn once as the rite opens; "Every story of the realm has been told" and Every Tale come with the sixth');
  }
  // ----- the version-18 save
  {
    const up = migrate(v18), twice = migrate(JSON.parse(JSON.stringify(toStored(up)))), on = structuredClone(up);
    catchUp(on, on.clock + 10 * HOUR);
    check(v18.version === 18 && up.version === SAVE_VERSION && SAVE_VERSION >= 19 && up.hero.arc === CAMPAIGN.id && up.hero.chapters === 6 && up.activity.kind === 'run' && up.activity.run === 'ch7' && up.rng === v18.rng &&
      up.beaten.join() === v18.beaten.join() && up.earned.length === v18.earned.length && Object.values(up.book.tales).every((x) => x === '') && on.activity.run !== 'ch7' &&
      JSON.stringify(toStored(twice)) === JSON.stringify(toStored(up)) && unlisted(toStored(on)).length === 0,
      `a version-18 save (${v18.hero.name}, level ${v18.hero.level}, reborn once, in chapter 7) loads as version ${SAVE_VERSION} and goes on with the Footprints North`);
    const unbegun = structuredClone(v18);
    Object.assign(unbegun.hero, { chapters: 0, ending: 0 });
    Object.assign(unbegun.activity, { kind: 'camp', run: null });
    const first = structuredClone(unbegun);
    first.hall = [];
    const took = migrate(unbegun);
    check(took.hero.arc !== CAMPAIGN.id && took.rng === unbegun.rng && migrate(unbegun).hero.arc === took.hero.arc && migrate(first).hero.arc === CAMPAIGN.id,
      'a reborn hero who had not begun the Footprints North again takes up a later story on loading, the dice untouched; a first hero keeps it');
    const wrong = structuredClone(toStored(up));
    wrong.hero.arc = 'second_bell';
    check(migrate(wrong).activity.kind === 'camp', 'a save in a chapter of another story comes back at camp');
  }
  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.length > 500 && !bad.length, `the stories' Chronicle lines are whole (${told.length} read)${bad.length ? `; ${bad[0]?.text}` : ''}`);
}

console.log('\n28. Sound (Phase 8, step 2): one sound a moment');
{
  // the doc's order, then coins and the chime
  check(SOUNDS.map((s) => s.id).join() === 'rebirth,evolve,level,clear,felled,rival,legendary,chapter,injury,failed,gear,coins,away', 'the sounds, most important first, in the design doc\'s order');
  const one = (...events) => (pickSound(events) ?? []).join(' ').trim();
  const find = (rarity, more) => ({ type: 'drop', item: { rarity }, worn: false, sealed: null, salvaged: false, ...more });
  const cleared = { type: 'runEnd', cleared: true }, lost = { type: 'runEnd', cleared: false }, hurt = { type: 'injury' }, level = { type: 'level' };
  check(one(find(1, { worn: true }), cleared, level) === 'level' && one(cleared, hurt) === 'clear' && one(lost, hurt) === 'injury' && one(lost) === 'failed' && one({ type: 'retire' }, level) === 'rebirth' && one({ type: 'buy', gold: 90, item: { rarity: 2 } }) === 'coins' &&
    one({ type: 'hire', gold: 0 }) === '' && one({ type: 'open', item: { rarity: 5 } }) === 'legendary 5' && one({ type: 'open', item: { rarity: 2 } }) === 'gear 2' && one(find(0)) === '' && one() === '',
    'several things at once make one sound, the most important; a free hire and a plain find for the bag make none');
  check(one(cleared, { type: 'chapterDone' }) === 'chapter' && one(cleared, { type: 'felled' }, hurt) === 'felled', 'a chapter told and a World Boss felled have their own sound, not a cleared run\'s');
  check([0, 1, 2, 3, 4, 5].every((r) => ['bundle', 'chest', 'coffer'].every((sealed) => one(find(r, { worn: true, sealed })) === 'gear 0')), 'a find still sealed sounds the same whatever is inside');
  // a live outing, second by second: what is heard, and that questing with nothing happening is silent
  const s = fresh('human', 'scout', 77);
  s.hero.level = 24;
  act(s, startQuest(s, 'emberfall'));
  const heard = {}, odd = [];
  for (let i = 0; i < 8 * 3600; i++) {
    const { events } = catchUp(s, s.clock + 1000), p = pickSound(events);
    if (p) heard[p[0]] = (heard[p[0]] ?? 0) + 1;
    if (p && !events.some((e) => ['drop', 'level'].includes(e.type))) odd.push(p[0]);
  }
  const n = Object.values(heard).reduce((a, b) => a + b, 0);
  check(!odd.length && n > 0 && n < 40, `eight hours of questing make ${n} sounds (${Object.entries(heard).map(([k, v]) => `${k} ${v}`).join(', ')}): a find going on or a level, and nothing else`);
  check(BARS.length === 32 && BARS.every((b) => b.tune.reduce((sum, [, beats]) => sum + beats, 0) === 4), 'the theme is 32 bars of four beats');
  check(!/muted|volume/.test(JSON.stringify(toStored(s))) && DEFAULTS.muted === false && DEFAULTS.effects === true && DEFAULTS.music === false && DEFAULTS.volume === 0.6, 'the sound settings are the device\'s, not the save\'s: mute off, effects on, music off, volume 60%');
}

console.log('\n29. Weather (Phase 8, step 5): looks only');
{
  const { weatherNow, WEATHER_KINDS } = await import('../js/ui/weather.js');
  check(ZONES.every((z) => z.weather?.length && z.weather.every((w) => w === 'clear' || WEATHER_KINDS.includes(w))),
    `every zone has weathers of its own, each a kind that is drawn (${ZONES.map((z) => `${z.id} ${[...new Set(z.weather)].join('/')}`).join('; ')})`);
  const day = (h) => new Date(2026, 11, 10, h, 30);
  const seen = new Set(ZONES.flatMap((z) => Array.from({ length: 8 * 14 }, (_, i) => weatherNow(z.weather, z.id, new Date(2026, 11, 1 + Math.floor(i / 8), (i % 8) * 3 + 1)))));
  check(weatherNow(ZONES[0].weather, ZONES[0].id, day(13)) === weatherNow(ZONES[0].weather, ZONES[0].id, day(14)) && WEATHER_KINDS.every((k) => seen.has(k)) && seen.has('clear'),
    `the weather holds for three hours and every kind turns up somewhere in two weeks (${[...seen].join(', ')})`);
  const s = fresh('human', 'scout', 81), t = fresh('human', 'scout', 81);
  catchUp(s, s.clock + 6 * 3600 * 1000);
  catchUp(t, t.clock + 6 * 3600 * 1000);
  check(!/weather/.test(JSON.stringify(toStored(s))) && JSON.stringify(toStored(s)) === JSON.stringify(toStored(t)), 'the weather is never in the save, and changes nothing the game does');
}

console.log('\n30. A use for late gold (Phase 8, step 6): the Hall\'s plinths');
{
  const { raisePlinth } = await import('../js/actions.js');
  const { plinthBlocked } = await import('../js/legacy.js');
  const { PLINTHS } = await import('../data/legacy.js');
  const v19 = JSON.parse(readFileSync(new URL('./fixtures/save-v19.json', import.meta.url), 'utf8'));
  const s = migrate(v19), h = s.hero, l = s.hall[0];
  check(v19.version === 19 && s.version === SAVE_VERSION && s.hall.length > 0 && s.hall.every((x) => x.plinth === 0) && h.stats.plinths === 0,
    `a version-19 save (a reborn level-${h.level} hero in chapter 7, ${s.hall.length} legend in the Hall) loads as version ${SAVE_VERSION}, every legend on plain stone; plinths are raised in a run too`);
  check(PLINTHS.map((p) => `${p.id}:${p.price}`).join() === 'stone:0,marble:100000,bronze:250000,silver:500000,gold:1000000',
    'five plinths: plain stone, then marble 100,000, bronze 250,000, silver 500,000 and gold 1,000,000 gold a step');
  h.gold = 99_999;
  const short = raisePlinth(s, l.id), why = plinthBlocked(s, l.id);
  h.gold = 2_000_000;
  const before = structuredClone(s), told = [];
  for (let i = 0; i < 4; i++) told.push(...act(s, raisePlinth(s, l.id)).map((w) => w.line));
  const top = raisePlinth(s, l.id);
  check(!short.length && why === 'gold' && l.plinth === 4 && h.gold === 150_000 && h.stats.plinths === 1_850_000 && !top.length && plinthBlocked(s, l.id) === 'top' &&
    /^\S+ paid 100,000 gold to raise .+'s plinth to marble\.$/.test(told[0]?.text ?? '') && told[0]?.k === 'legacy' && told.length === 4,
    `raising ${l.name}'s plinth to gold takes 1,850,000 gold in four steps, refused when short or at the top: "${told[0]?.text}"`);
  check(importSave(exportSave(s)).hall[0].plinth === 4, 'the plinth survives the save string');
  // looks only: the hero's power and every chance as before, and the day after the same, dice and all
  before.hero.gold = h.gold;
  const sameOdds = [...RUNS, ...WORLD_RUNS].every((d) => runPower(h, d) === runPower(before.hero, d) && clearChance(h, d) === clearChance(before.hero, d)) && arenaPower(h) === arenaPower(before.hero);
  catchUp(s, s.clock + 24 * HOUR);
  catchUp(before, before.clock + 24 * HOUR);
  check(sameOdds && s.rng === before.rng && s.hero.level === before.hero.level && s.hero.xp === before.hero.xp && s.hero.gold === before.hero.gold,
    'a gold plinth changes no power or chance in any run, World Boss or the Arena, and the day after it is the same, dice and all');
}

console.log('\n31. The Sigils: set bonuses drawn at the enchanter into the hero\'s Sigil Book');
{
  const { drawSigil, carrySigil, carrySet, openRite: rite, rebirth: reborn } = await import('../js/actions.js');
  const { sigilPrice, drawBlocked, setsCarried: carriedOf, piecesToDraw } = await import('../js/sets.js');
  const { setPiece } = await import('../js/loot.js');
  const { progressOf } = await import('../js/honours.js');
  const told = [];
  const piece = (h, set, slot, rarity = 3, power = 60, more = {}) => {
    const kind = CLASSES[h.cls].style;
    return { id: ++h.nextItem, slot, rarity, power, name: setPieceName(SET_BY_ID[set], slot, kind), kind, zone: null, at: NIGHT, prop: null, base: power, up: 0, reforged: false, sealed: null, veil: null, set, trophy: false, ...more };
  };

  // The price: 10 + 2 x the level of the set's run a sigil, less with the Runeworks.
  {
    const h = fresh('human', 'squire', 31000).hero;
    const plain = [sigilPrice(h, 'ashwarden'), sigilPrice(h, 'thornwall'), sigilPrice(h, 'rimelock'), sigilPrice(h, 'watchfire')];
    h.keep.runeworks = 10;
    check(plain.join() === '12,30,70,130' && sigilPrice(h, 'rimelock') === 49,
      `a sigil costs 10 + 2 x its run's level in dust (Ashwarden ${plain[0]}, Thornwall ${plain[1]}, Rimelock ${plain[2]}, Watchfire ${plain[3]}), the Runeworks at 10 taking 30% off (Rimelock ${sigilPrice(h, 'rimelock')})`);
  }

  // Drawing: the dust paid, the slot recorded, carried at once if its place is empty, the piece untouched; refused when it cannot be.
  {
    const save = fresh('human', 'squire', 31100), h = save.hero;
    Object.assign(h, { level: 30, dust: 200 });
    h.gear.helm = piece(h, 'rimelock', 'helm', 4, 300);
    const bagged = piece(h, 'rimelock', 'boots');
    const sealed = piece(h, 'rimelock', 'gloves', 3, 400, { sealed: 'coffer', veil: null });
    h.gear.gloves = sealed;
    h.bag.push(bagged, piece(h, 'rimelock', 'boots'));
    const wornBefore = JSON.stringify(h.gear.helm);
    const listed = piecesToDraw(h).map((i) => i.slot).join();
    const ev = drawSigil(save, h.gear.helm.id);
    told.push(...act(save, ev).map((w) => w.line ?? w));
    const ev2 = drawSigil(save, bagged.id);
    told.push(...act(save, ev2).map((w) => w.line ?? w));
    const twice = drawSigil(save, h.bag[1].id), shut = drawSigil(save, sealed.id);
    check(ev[0]?.type === 'sigil' && ev[0].dust === 70 && h.dust === 60 && h.stats.sigils === 140 && h.sigils.rimelock.join() === 'helm,boots' &&
      h.carry.helm === 'rimelock' && h.carry.boots === 'rimelock' && JSON.stringify(h.gear.helm) === wornBefore && h.bag.some((i) => i.id === bagged.id) &&
      !twice.length && drawBlocked(h, h.bag[1]) === 'Its sigil is drawn already.' && !shut.length && drawBlocked(h, sealed) === 'Open it first.' && listed === 'helm,gloves,boots' &&
      setAnswers(h).join() === 'Armoured',
      `drawing a sigil: 70 dust each for the Rimelock helm and boots, recorded and carried at once, the pieces left as they were; the second boots and the sealed gloves refused ("${drawBlocked(h, sealed)}"); two carried answer Armoured`);
    const poor = fresh('human', 'squire', 31101), p = poor.hero;
    p.dust = 11;
    p.bag.push(piece(p, 'ashwarden', 'helm'));
    p.bag.push({ ...piece(p, 'ashwarden', 'boots'), set: null, name: 'Plain Boots' });
    const inRun = fresh('human', 'squire', 31102), r = inRun.hero;
    Object.assign(r, { dust: 500, level: 30 });
    r.bag.push(piece(r, 'rimelock', 'helm'));
    act(inRun, startRun(inRun, 'ashen_crypt', 'steady'));
    check(!drawSigil(poor, p.bag[0].id).length && drawBlocked(p, p.bag[0]) === 'Not enough dust.' && !drawSigil(poor, p.bag[1].id).length && drawBlocked(p, p.bag[1]) === 'Not a set piece.' &&
      inRun.activity.kind === 'run' && !drawSigil(inRun, r.bag[0].id).length,
      'refused: short of dust (11 for a 12-dust sigil), a piece of no set, and in a run (the enchanter is in town)');
  }

  // Carrying: one sigil a slot, only one drawn, never in a run; a whole set at once; nothing.
  {
    const save = fresh('human', 'squire', 31200), h = save.hero;
    Object.assign(h, { level: 30 });
    h.sigils.rimelock = ['helm', 'armour', 'gloves', 'boots'];
    h.sigils.tidebell = ['helm', 'gloves'];
    act(save, carrySet(save, 'rimelock'));
    const four = carriedOf(h).rimelock;
    act(save, carrySigil(save, 'helm', 'tidebell'));
    act(save, carrySigil(save, 'armour', 'tidebell')); // not drawn: refused
    const mix = JSON.stringify(carriedOf(h));
    act(save, carrySigil(save, 'gloves', 'tidebell'));
    const pairs = setAnswers(h).sort().join();
    act(save, carrySigil(save, 'boots', ''));
    act(save, startRun(save, 'ashen_crypt', 'steady'));
    act(save, carrySet(save, 'rimelock'));
    act(save, carrySigil(save, 'boots', 'rimelock'));
    check(four === 4 && mix === '{"tidebell":1,"rimelock":3}' && pairs === 'Armoured,Undead' && h.carry.boots === '' && h.carry.armour === 'rimelock' && save.activity.kind === 'run',
      'carrying: all four Rimelock sigils at once; a Tidebell helm in place of the Rimelock one, never an armour sigil not drawn; two sets of two answer both their traits; nothing in a place; no change in a run');
  }

  // No repeated drops: a set's drop is a slot whose sigil is not drawn, any slot once all four are.
  {
    const save = fresh('human', 'squire', 31300), h = save.hero;
    Object.assign(h, { level: 30 });
    const d = RUN_BY_ID.frostbound_vault, set = SET_BY_ID.rimelock;
    h.sigils.rimelock = ['helm', 'armour', 'gloves'];
    const one = new Set(Array.from({ length: 60 }, () => setPiece(save, d, set).slot));
    h.sigils.rimelock = ['helm', 'gloves'];
    const two = new Set(Array.from({ length: 80 }, () => setPiece(save, d, set).slot));
    h.sigils.rimelock = [...SET_SLOTS];
    const all = new Set(Array.from({ length: 80 }, () => setPiece(save, d, set).slot));
    check([...one].join() === 'boots' && [...two].sort().join() === 'armour,boots' && all.size === 4,
      'with three Rimelock sigils drawn every drop is the boots; with two, the other two slots; with all four, any slot again');
  }

  // A run with four sigils carried: one call equals a second at a time and the save string half way.
  {
    const save = fresh('dwarf', 'squire', 31400), h = save.hero;
    Object.assign(h, { level: 30 });
    h.gear.weapon = { ...h.gear.weapon, power: 120, base: 120 };
    known(save);
    h.sigils.rimelock = [...SET_SLOTS];
    act(save, carrySet(save, 'rimelock'));
    act(save, startRun(save, 'frostbound_vault', 'bold'));
    const jump = structuredClone(save), ticks = structuredClone(save), half = importSave(exportSave(structuredClone(save)));
    catchUp(jump, save.clock + 9 * HOUR);
    for (let t = save.clock; t < save.clock + 9 * HOUR;) { t += 1000; catchUp(ticks, t); }
    catchUp(half, save.clock + 4 * HOUR);
    const mid = importSave(exportSave(half));
    catchUp(mid, save.clock + 9 * HOUR);
    check(same(jump, ticks) && same(jump, mid) && carriedOf(mid.hero).rimelock === 4 && jump.hero.stats.runs === 1,
      'a Frostbound Vault run with four Rimelock sigils carried: one call equals a second at a time and the save string half way, the sigils kept');
  }

  // The book is the hero's own: it empties at the rite, and no power crosses to the next hero.
  {
    const save = fresh('human', 'squire', 31500), h = save.hero;
    Object.assign(h, { level: 62, chapters: CHAPTERS.length });
    h.sigils.rimelock = [...SET_SLOTS];
    act(save, carrySet(save, 'rimelock'));
    act(save, rite(save));
    act(save, reborn(save, { boon: h.offer[0], name: 'Wren Ashby', cls: 'squire', look: { race: 'human', build: 'male', skin: 'light', hairStyle: 'plain', hairColor: 'chestnut', beard: null, tail: false } }));
    const n = save.hero;
    check(n !== h && n.level === 1 && Object.values(n.sigils).every((x) => !x.length) && Object.values(n.carry).every((x) => x === '') && !setAnswers(n).length && n.stats.sigils === 0,
      'a reborn hero starts with an empty Sigil Book and nothing carried: no set crosses to the next hero');
  }

  // The achievement Matched: all four sigils of one set carried.
  {
    const save = fresh('human', 'squire', 31600), h = save.hero;
    h.sigils.tidebell = [...SET_SLOTS];
    const before = progressOf(save, ACHIEVEMENT_BY_ID.matched);
    act(save, carrySet(save, 'tidebell'));
    check(before === 0 && progressOf(save, ACHIEVEMENT_BY_ID.matched) === 4 && ACHIEVEMENT_BY_ID.matched.takes === 'Carry all four sigils of one set',
      `Matched counts the sigils carried of one set (${before}, then ${progressOf(save, ACHIEVEMENT_BY_ID.matched)}): "${ACHIEVEMENT_BY_ID.matched.takes}"`);
  }

  // A version-20 save loads as version 21: every set piece worn, in the bag or in the wardrobe drawn free, the worn ones carried.
  {
    const v20 = JSON.parse(readFileSync(new URL('./fixtures/save-v20.json', import.meta.url), 'utf8'));
    const up = migrate(v20), h = up.hero;
    const later = structuredClone(up);
    const r = catchUp(later, later.clock + 7 * 24 * HOUR);
    check(v20.version === 20 && up.version === SAVE_VERSION && h.sigils.rimelock.join() === 'helm,boots' && h.sigils.tidebell.join() === 'gloves' && h.sigils.auroral.join() === 'armour' &&
      h.carry.helm === 'rimelock' && h.carry.boots === 'rimelock' && h.carry.gloves === '' && h.carry.armour === '' && h.stats.sigils === 0 && setAnswers(h).join() === 'Armoured' &&
      up.activity.run === v20.activity.run && r.events.some((e) => e.type === 'runEnd') && unlisted(toStored(later)).length === 0,
      `a version-20 save (a level-${v20.hero.level} ${v20.hero.race} ${v20.hero.cls} in ${RUN_BY_ID[v20.activity.run].name}, two Rimelock pieces worn, one sealed) loads as version ${SAVE_VERSION}: the Rimelock helm and boots, the Tidebell gloves in the bag and the Auroral look in the wardrobe drawn free, the Rimelock pair carried; it plays a week on`);
    // a damaged book loads tidied: a sigil carried that is not drawn, a slot twice
    const bad = structuredClone(toStored(up));
    bad.hero.carry.armour = 'watchfire';
    bad.hero.sigils.rimelock = ['boots', 'helm', 'helm', 'relic'];
    const fixed = migrate(bad);
    check(fixed.hero.carry.armour === '' && fixed.hero.sigils.rimelock.join() === 'helm,boots', 'a damaged Sigil Book loads tidied: nothing carried that was never drawn, each slot once, in order');
  }

  const bad = told.filter((l) => !l || /[{}]|undefined|NaN/.test(l.text));
  check(told.some((l) => /^\S+ had the enchanter draw the sigil from the Legendary Rimelock Coif: the Rimelock helm sigil \(1 of 4 drawn\)\.$/.test(l.text)) && told.every((l) => l.k === 'trade') && !bad.length,
    `the Chronicle's line: "${told[0]?.text}"`);
}

console.log('\n32. Named Mythic weapons: one name for each class');
{
  const names = Object.values(MYTHIC_NAMES);
  check(Object.keys(CLASSES).every((c) => MYTHIC_NAMES[c]) && Object.keys(MYTHIC_NAMES).length === Object.keys(CLASSES).length && new Set(names).size === names.length &&
    names.every((n) => !Object.values(GEAR_NAMES.weapon).flat().includes(n)),
    `all ${names.length} classes have a Mythic name of their own, none an ordinary weapon's`);
  // made with the class's name, and the dice after it as they were (the old name roll is still made)
  const s = fresh('human', 'scout', 32100), h = s.hero;
  Object.assign(h, { level: 62, cls: 'assassin' });
  const twin = structuredClone(s);
  const m = mythicWeapon(s, BEYOND);
  roll1(twin); rollInt(twin, 0, GEAR_NAMES.weapon.dagger.length - 1);
  check(m.name === MYTHIC_NAMES.assassin && nameOf(m) === 'The Quiet Hour' && aPiece(m) === 'the Quiet Hour' && s.rng === twin.rng,
    `an Assassin's Mythic weapon is "${nameOf(m)}" ("carrying ${aPiece(m)}"), and the dice after it are unchanged`);
  // evolving keeps the name within a family and gives the new class's across one
  const sq = { ...m, kind: 'sword', name: MYTHIC_NAMES.squire };
  check(refitPiece(sq, 'knight').name === MYTHIC_NAMES.squire && refitPiece(sq, 'berserker').name === MYTHIC_NAMES.berserker && refitPiece(sq, 'berserker').kind === 'axe',
    `a Squire's ${MYTHIC_NAMES.squire} stays ${MYTHIC_NAMES.squire} on a Knight, and becomes ${refitPiece(sq, 'berserker').name} refitted for a Berserker`);
  // an older save's Mythic weapons take their names: worn, in the bag (another family: the nearest class of the line with it) and in the Hall
  const old = structuredClone(toStored(s));
  old.hero.gear.weapon = { ...m, name: 'Stiletto' };
  old.hero.bag.push({ ...m, id: 99, kind: 'bow', name: 'Longbow' });
  const up = migrate(old);
  const kept = migrate(structuredClone(toStored(up)));
  check(isMythic(up.hero.gear.weapon) && up.hero.gear.weapon.name === MYTHIC_NAMES.assassin && up.hero.bag.at(-1).name === MYTHIC_NAMES.scout &&
    mythicName('necromancer', 'sword') === MYTHIC_NAMES.squire && same(up, kept),
    `an older save's unnamed Mythic weapons are named as it loads (${up.hero.gear.weapon.name}; a bow in an Assassin's bag ${up.hero.bag.at(-1).name}), and stay so`);
}

console.log('\n33. Free skill points: the six of levels 62 to 72 go into any tree of the line (Rob\'s option A)');
{
  // a hero of a level-40 class at `level`, its trees filled in order up to `n` points each (as many as the rules let)
  const hero40 = (cls, level, seed) => {
    let start = cls;
    while (CLASSES[start].from) start = CLASSES[start].from;
    const s = fresh('human', start, seed);
    Object.assign(s.hero, { level, cls });
    return s;
  };
  const fill = (s, tree, n) => {
    const t = TREES[tree], ids = [...t.branches.map((b) => b.id), t.move.id, ...(t.capstone ? [t.capstone.id] : [])];
    for (let moved = true; moved && spentIn(s.hero, tree) < n;) {
      moved = false;
      for (const id of ids) if (spentIn(s.hero, tree) < n && !learnBlocked(s.hero, id, 'a')) { learn(s, id, 'a'); moved = true; }
    }
    return spentIn(s.hero, tree);
  };
  // by 60 every point has its own tree: 9, 10 and 11, nothing free
  const s = hero40('paladin', 60, 3301), h = s.hero;
  fill(s, 'squire', 9); fill(s, 'knight', 10); fill(s, 'paladin', 11);
  const at60 = pointsToSpend(h) === 0 && freeLeft(h) === 0 && learnBlocked(h, TREES.squire.branches[0].id, 'a') !== null;
  // at 62 one free point, which the starting class's tree can take
  h.level = 62;
  const one = freeLeft(h) === 1 && pointsToSpend(h) === 1 && pointsLeft(h, 'squire') === 1 && pointsLeft(h, 'knight') === 1 && pointsLeft(h, 'paladin') === 1 && ownLeft(h, 'squire') === 0;
  const took = fill(s, 'squire', 10) === 10 && pointsToSpend(h) === 0 && pointsLeft(h, 'paladin') === 0;
  check(at60 && one && took, `by level 60 each point is its tree's own (9, 10, 11); at 62 one free point, which the Squire's tree can take, and then nothing is left`);
  // at 72 six free in all: 36 points for 49 places, so no hero fills every tree
  h.level = 72;
  fill(s, 'knight', 16);
  const left = pointsToSpend(h);
  fill(s, 'paladin', 17);
  const total = treesOf(h).reduce((n, t) => n + spentIn(h, t), 0);
  check(left === 0 && spentIn(h, 'knight') === 15 && spentIn(h, 'paladin') === 11 && total === 36 && treesOf(h).some((t) => spentIn(h, t) < treeSize(t)) && pointsToSpend(h) === 0,
    `at 72, 36 points in all (the free six went to the Squire's tree and the Knight's), and the Paladin's tree waits at 11 of 17: no tree takes a point more`);
  // the simulated player's spend leaves no point unspent and fills no hero's every tree
  const p = hero40('warlock', 80, 3302); spend(p);
  check(pointsToSpend(p.hero) === 0 && treesOf(p.hero).reduce((n, t) => n + spentIn(p.hero, t), 0) === 36, `a level-80 Warlock spends all 36 points, the free six where the dice put them`);
  // the free points wait for the level-40 class; a hero who has not chosen spends none in the old trees
  const q = hero40('knight', 70, 3303);
  check(freeLeft(q.hero) === 0 && pointsWaiting(q.hero) === 16 && pointsLeft(q.hero, 'squire') === 9, `a level-70 Knight who has not chosen at 40 has no free point; all 16 of the level-40 tier's points so far wait`);
  // the save: the free points used across the trees load as they are; more than were earned unlearns the trees past their own
  const kept = migrate(structuredClone(toStored(s)));
  const over = structuredClone(toStored(s)); over.hero.level = 64; // 2 free earned, 6 used: 1 in the Squire's tree, 5 in the Knight's
  const up = migrate(over);
  check(same(s, kept) && spentIn(up.hero, 'squire') === 10 && spentIn(up.hero, 'knight') === 0 && spentIn(up.hero, 'paladin') === 11 && pointsToSpend(up.hero) === 10 + 1,
    `a save with the free points in the old trees loads unchanged; at level 64 (2 free) with 6 used, the Knight's tree (5 past its own) is unlearned and the Squire's 1 kept, 11 points waiting again`);
  // the temple unbinds them all, the free ones too
  const r = hero40('paladin', 72, 3304); r.hero.gold = 10 ** 7; spend(r);
  act(r, respec(r));
  check(pointsToSpend(r.hero) === 36 && treesOf(r.hero).every((t) => spentIn(r.hero, t) === 0), `unbinding at the temple gives back all 36, the free six included`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n34. The dragons redrawn: pixel art at the heroes\' scale, in every run and the Bestiary (Rob, 14 December 2026)');
{
  // every foe the game draws: each run's boss and the foe of each trait (dungeons, raids, chapters, the later stories, the
  // Forgotten Beyond, the World Bosses), and the World Bosses' looks
  const specs = [];
  for (const d of Object.values(RUN_BY_ID)) {
    if (d.boss?.foe) specs.push([d.boss.name, d.boss.foe]);
    for (const [trait, f] of Object.entries(d.foes ?? {})) specs.push([`${d.name.replace(/^The /, 'the ')}'s ${trait} foe`, f]);
  }
  for (const b of BOSSES) specs.push([b.name, b.look]);
  const dragons = [...new Map(specs.filter(([, f]) => f.shape === 'dragon').map(([n, f]) => [JSON.stringify(f), [n, f]])).values()];
  check(dragons.length >= 6 && dragons.every(([, f]) => DRAGON_FORMS.includes(f.form)),
    `every dragon the game draws has a body of its own (${dragons.length}: ${dragons.map(([n, f]) => `${n.replace(/,.*/, '')}, a ${f.form}`).join('; ')}), so none is drawn in the first drawing's style`);
  const own = dragons.every(([, f]) => { const cols = new Set(dragonPixels(f).col); return cols.has(f.pal.a) && cols.has(f.pal.b); });
  check(own, 'each keeps its first drawing\'s colours: its own main colour and shade are in its drawing');

  // where they are drawn: a run's scene (280 px tall, the foe standing 36 px up, three times over, centred 37.5 + 60 px from the
  // right on a 375-px phone) and the Bestiary (js/ui/bestiary.js), twice over as its LPC figures are, the canvas 3 px off the foot
  // of its box (css/game.css): a boss in its row's box (`.book-art.px`, as tall as it needs from its least), a foe in its tile
  // (`.book-entry.tile .book-art.px`, as wide as the narrowest tile: a column of `.book-grid` less the tile's padding and border)
  const SCENE = 280, STAND = 36, SCALE = 3, PHONE = 375, CENTRE = PHONE - (0.26 * PHONE - 60) - 60, BOOK = 2;
  const gameCss = readFileSync(new URL('../css/game.css', import.meta.url), 'utf8');
  const rule = (sel) => gameCss.match(new RegExp(`^${sel.replace(/\./g, '\\.')} \\{([^}]*)\\}`, 'm'))?.[1] ?? '';
  const length = (sel, prop) => Number(rule(sel).match(new RegExp(`(?:^|[;\\s])${prop}: (\\d+)px`))?.[1]);
  const ROW = { w: length('.book-art.px', 'width'), h: length('.book-art.px', 'min-height') - 3 };
  const TILE = { w: Number(rule('.book-grid').match(/minmax\((\d+)px/)?.[1]) - 2 * length('.book-entry.tile', 'padding') - 2, h: length('.book-entry.tile .book-art.px', 'height') - 3 };
  const onPage = (list) => [...new Map(list.filter((f) => f?.shape === 'dragon').map((f) => [JSON.stringify(f), dragonPixels(f)])).values()];
  const tiles = onPage(BOOK_FOES.map((id) => { const [run, trait] = id.split(':'); return RUN_BY_ID[run].foes[trait]; }));
  const rows = onPage([...BOOK_BOSSES.map((id) => RUN_BY_ID[id]), ...TALES.slice(1).flatMap((st) => st.chapters)].map((d) => d.boss.foe ?? d.foes[d.traits[0]]));
  const fitsIn = (box, ps) => ps.length > 0 && box.w > 0 && box.h > 0 && ps.every((p) => p.w * BOOK <= box.w && p.h * BOOK <= box.h);
  const most = (ps) => `${Math.max(...ps.map((p) => p.w * BOOK))} by ${Math.max(...ps.map((p) => p.h * BOOK))}`;
  const sized = dragons.map(([n, f]) => [n, f, dragonPixels(f)]);
  const tallest = Math.max(...sized.map(([, , p]) => p.h)), widest = Math.max(...sized.map(([, , p]) => p.w));
  const past = (w) => Math.max(0, CENTRE + w / 2 - PHONE);
  class Paper { // a stand-in canvas, since there is no page here: what was painted where
    constructor() { this.width = 1; this.height = 1; this.style = {}; this.ink = new Map(); }
    getContext() { const paper = this; return { fillStyle: '', imageSmoothingEnabled: true, fillRect(x, y) { paper.ink.set(y * 4096 + x, this.fillStyle); }, drawImage() {} }; }
  }
  globalThis.OffscreenCanvas = Paper;
  globalThis.document = { createElement: () => new Paper() };
  const first = sized.map(([, f]) => parseFloat(firstCanvas(f).style.width));
  check(STAND + tallest * SCALE <= SCENE && past(widest * SCALE) <= Math.max(...first.map(past)) && fitsIn(ROW, rows) && fitsIn(TILE, tiles),
    `each fits: in a run's scene its top inside the scene (the tallest ${tallest * SCALE} of ${SCENE - STAND} px) and its tail at most ${past(widest * SCALE)} px past a phone's right edge (the first drawings ${Math.max(...first.map(past))}); in the Bestiary twice over, ${rows.length} bosses in their rows' box (at most ${most(rows)} of ${ROW.w} by ${ROW.h}) and ${tiles.length} foe in its tile (${most(tiles)} of ${TILE.w} by ${TILE.h})`);

  // the game's two drawings of a foe hand a dragon to the new art: a run's scene with its shadow on the ground, the Bestiary without
  const runs = sized.every(([, f, p]) => {
    const c = foeCanvas(f);
    const shade = [...Array(p.w * p.h).keys()].filter((i) => p.shadow[i] && !p.col[i]);
    return c.className === 'foe-px' && c.width === p.w && c.height === p.h && c.style.width === `${p.w * SCALE}px` && c.style.height === `${p.h * SCALE}px` &&
      p.col.every((col, i) => (col ? c.ink.get(Math.floor(i / p.w) * 4096 + (i % p.w)) === col : true)) &&
      c.ink.size === p.col.filter(Boolean).length + shade.length;
  });
  const book = sized.every(([, f, p]) => {
    const c = foeBitmap(f);
    return c.width === p.w && c.height === p.h && c.ink.size === p.col.filter(Boolean).length &&
      p.col.every((col, i) => (col ? c.ink.get(Math.floor(i / p.w) * 4096 + (i % p.w)) === col : true));
  });
  const people = specs.filter(([, f]) => f.shape === 'humanoid' && !f.lpc).slice(0, 12).every(([, f]) => {
    const c = foeCanvas(f), k = parseFloat(c.style.width) / c.width;
    return c.className === 'foe-px' && Number.isInteger(k) && k >= 4 && k <= 6;
  });
  delete globalThis.OffscreenCanvas;
  delete globalThis.document;
  check(runs && book && people, 'a run\'s scene draws each dragon three times over with its shadow on the ground, the Bestiary\'s bitmap one to one without it; the people as before (their maps at 4 to 6 screen pixels to theirs)');
}

console.log('\n35. Every script of the game and the sprite lab parses (14 December 2026: the lab went live broken by an apostrophe in its words)');
{
  // The checks import the rules and the content, never the screens, so a slip in a screen's script (js/ui/) reached the live site:
  // each script is parsed as a module here, without running it (a separate Node, since parsing a module alone needs its flag).
  const files = ['js', 'js/ui', 'data'].flatMap((dir) => readdirSync(new URL(`../${dir}`, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => `${dir}/${f}`));
  const parse = "const fs = require('node:fs'), vm = require('node:vm'), bad = [];" +
    "for (const f of JSON.parse(process.env.RW2_FILES)) { try { new vm.SourceTextModule(fs.readFileSync(f, 'utf8'), { identifier: f }); } catch (e) { bad.push(`${f}: ${e.message}`); } }" +
    "process.stdout.write(JSON.stringify(bad));";
  const ran = spawnSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', '-e', parse],
    { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', env: { ...process.env, RW2_FILES: JSON.stringify(files) } });
  const bad = ran.status === 0 ? JSON.parse(ran.stdout) : [`the parser did not run (${(ran.stderr || String(ran.error)).trim().slice(0, 200)})`];
  // and every name a script imports is one the file it names exports (a slip there stops the whole game loading)
  const source = Object.fromEntries(files.map((f) => [f, readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')]));
  const exported = (f) => new Set([...source[f].matchAll(/^export (?:async )?(?:const|let|function\*?|class) (\w+)/gm)].map((m) => m[1])
    .concat([...source[f].matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/ as /).at(-1)))));
  const lost = [];
  for (const f of files) {
    for (const m of source[f].matchAll(/^import \{([^}]*)\} from '([^']+)'/gm)) {
      const at = new URL(m[2], `file:///${f}`).pathname.slice(1);
      if (!source[at]) { lost.push(`${f}: no file ${m[2]}`); continue; }
      const has = exported(at);
      for (const n of m[1].split(',').map((x) => x.trim().split(/ as /)[0]).filter(Boolean)) if (!has.has(n)) lost.push(`${f}: ${m[2]} has no ${n}`);
    }
  }
  check(lost.length === 0, `every name imported is there to import${lost.length ? `: ${lost.slice(0, 6).join('; ')}` : ''}`);
  check(files.length > 90 && bad.length === 0, `every script parses as a module (${files.length} in js/, js/ui/ and data/)${bad.length ? `: ${bad.join('; ')}` : ''}`);
}

console.log('\n36. The other monsters redrawn: pixel art at the heroes\' scale, in every run, the Bestiary and the Hero tab (Rob, 14 December 2026)');
{
  // every foe the game draws in code but the dragons and the people: each run's boss and the foe of each trait (dungeons, raids,
  // chapters, the later stories, the Forgotten Beyond, the World Bosses), and the World Bosses' looks
  const specs = [];
  for (const d of Object.values(RUN_BY_ID)) {
    if (d.boss?.foe) specs.push([d.boss.name, d.boss.foe]);
    for (const [trait, f] of Object.entries(d.foes ?? {})) specs.push([`${d.name.replace(/^The /, 'the ')}'s ${trait} foe`, f]);
  }
  for (const b of BOSSES) specs.push([b.name, b.look]);
  const drawnInCode = specs.filter(([, f]) => f.shape && !f.lpc && !f.form && f.shape !== 'dragon');
  const monsters = [...new Map(drawnInCode.filter(([, f]) => f.shape !== 'humanoid').map(([n, f]) => [JSON.stringify(f), [n, f]])).values()];
  const people = new Set(drawnInCode.filter(([, f]) => f.shape === 'humanoid').map(([, f]) => JSON.stringify(f))).size;
  const count = (k) => monsters.filter(([, f]) => formOf(f) === k).length;
  check(monsters.length > 60 && monsters.every(([, f]) => MONSTER_FORMS.includes(formOf(f))) && MONSTER_FORMS.every((k) => count(k) > 0),
    `every other monster drawn in code has a body of its own (${monsters.length} looks: ${MONSTER_FORMS.map((k) => `${count(k)} ${k}`).join(', ')}); the ${people} looks of people are not redrawn`);
  // its colours: a fire keeps its three (d without, c between, w within), every other kind its main colour and its shade
  const keeps = ([, f]) => {
    const cols = new Set(monsterPixels(f).col), p = { ...MONSTER_KINDS[formOf(f)].pal, ...f.pal };
    return formOf(f) === 'flame' ? [p.d, p.c, p.w].every((c) => cols.has(c)) : cols.has(p.a) && cols.has(p.b);
  };
  const lost = monsters.filter((m) => !keeps(m));
  check(lost.length === 0, `each keeps its own colours${lost.length ? `: not ${lost.map(([n]) => n).join(', ')}` : ''}`);
  // its size: a boss drawn larger than its kind's first drawing is as much larger here (Velka 1.5 times a spider), and each fits a
  // run's scene as the dragons do (the scene's numbers as in section 34)
  const SCENE = 280, STAND = 36, SCALE = 3, PHONE = 375, CENTRE = PHONE - (0.26 * PHONE - 60) - 60;
  const past = (w) => Math.max(0, CENTRE + (w * SCALE) / 2 - PHONE);
  const velka = monsters.find(([n]) => n.startsWith('Velka'))?.[1];
  const spider = monsterPixels({ shape: 'spider', pal: velka?.pal ?? {} });
  const grown = velka && sizeOf(velka) === 1.5 && Math.abs(monsterPixels(velka).w - 2 - (spider.w - 2) * 1.5) <= 2;
  const sized = monsters.map(([n, f]) => [n, monsterPixels(f)]);
  const tallest = sized.reduce((a, b) => (b[1].h > a[1].h ? b : a)), widest = sized.reduce((a, b) => (b[1].w > a[1].w ? b : a));
  const dragonPast = Math.max(...specs.filter(([, f]) => f.form).map(([, f]) => past(dragonPixels(f).w)));
  check(grown && STAND + tallest[1].h * SCALE <= SCENE && past(widest[1].w) <= dragonPast,
    `a boss as much larger than its kind as before (Velka ${velka ? sizeOf(velka) : '?'} times a spider); each fits a run's scene: the tallest, ${tallest[0]}, ${tallest[1].h * SCALE} of ${SCENE - STAND} px, the widest, ${widest[0]}, ${past(widest[1].w)} px past a phone's right edge (the dragons up to ${dragonPast})`);
  // in the Bestiary twice over, as the dragons are (the boxes as in section 34): a foe in its tile, a boss in its row's box, as wide
  // as the box and as tall as it needs (a walking tree, Cindrach)
  const gameCss = readFileSync(new URL('../css/game.css', import.meta.url), 'utf8');
  const rule = (sel) => gameCss.match(new RegExp(`^${sel.replace(/\./g, '\\.')} \\{([^}]*)\\}`, 'm'))?.[1] ?? '';
  const length = (sel, prop) => Number(rule(sel).match(new RegExp(`(?:^|[;\\s])${prop}: (\\d+)px`))?.[1]);
  const ROW = { w: length('.book-art.px', 'width'), h: length('.book-art.px', 'min-height') - 3 };
  const TILE = { w: Number(rule('.book-grid').match(/minmax\((\d+)px/)?.[1]) - 2 * length('.book-entry.tile', 'padding') - 2, h: length('.book-entry.tile .book-art.px', 'height') - 3 };
  const isMonster = (f) => f && !f.lpc && !f.form && f.shape !== 'humanoid' && MONSTER_FORMS.includes(formOf(f));
  const onPage = (list) => [...new Map(list.filter(isMonster).map((f) => [JSON.stringify(f), monsterPixels(f)])).values()];
  const tiles = onPage(BOOK_FOES.map((id) => { const [run, trait] = id.split(':'); return RUN_BY_ID[run].foes[trait]; }));
  const rows = onPage([...BOOK_BOSSES.map((id) => RUN_BY_ID[id]), ...TALES.slice(1).flatMap((st) => st.chapters)].map((d) => d.boss.foe ?? d.foes[d.traits[0]]));
  const most = (ps) => `${Math.max(...ps.map((p) => p.w * 2))} by ${Math.max(...ps.map((p) => p.h * 2))}`;
  const grows = rows.filter((p) => p.h * 2 > ROW.h).length;
  check(tiles.length > 15 && rows.length > 30 && ROW.w > 0 && TILE.w > 0 && tiles.every((p) => p.w * 2 <= TILE.w && p.h * 2 <= TILE.h) && rows.every((p) => p.w * 2 <= ROW.w),
    `in the Bestiary twice over: ${tiles.length} foes in their tiles (at most ${most(tiles)} of ${TILE.w} by ${TILE.h}), ${rows.length} bosses in their rows' box (at most ${most(rows)}, ${ROW.w} wide; ${grows} taller than its least, ${ROW.h})`);
  // the rooms' things and the finds' wrappings
  const props = PROP_LOOKS.map((id) => [id, propPixels(id)]);
  check(props.length === 7 && props.every(([, p]) => p.w >= 10 && p.h >= 9 && p.col.filter(Boolean).length >= 60),
    `the rooms' things and the wrappings drawn: ${props.map(([id, p]) => `${id} ${p.w - 2} by ${p.h - 2}`).join(', ')}`);
  // the game's two drawings of a foe hand each to the new art: a run's scene three times over with its shadow on the ground, the
  // Bestiary's bitmap (and the wolf at heel) one to one without it
  class Paper { // a stand-in canvas, since there is no page here: what was painted where
    constructor() { this.width = 1; this.height = 1; this.style = {}; this.ink = new Map(); }
    getContext() { const paper = this; return { fillStyle: '', imageSmoothingEnabled: true, fillRect(x, y) { paper.ink.set(y * 4096 + x, this.fillStyle); }, drawImage() {} }; }
  }
  globalThis.OffscreenCanvas = Paper;
  globalThis.document = { createElement: () => new Paper() };
  const same = (c, p) => c.width === p.w && c.height === p.h && p.col.every((col, i) => (col ? c.ink.get(Math.floor(i / p.w) * 4096 + (i % p.w)) === col : true));
  const runs = sized.every(([, p], i) => {
    const c = foeCanvas(monsters[i][1]), shade = [...Array(p.w * p.h).keys()].filter((j) => p.shadow[j] && !p.col[j]);
    return c.className === 'foe-px' && same(c, p) && c.style.width === `${p.w * SCALE}px` && c.ink.size === p.col.filter(Boolean).length + shade.length;
  });
  const book = sized.every(([, p], i) => { const c = foeBitmap(monsters[i][1]); return same(c, p) && c.ink.size === p.col.filter(Boolean).length; });
  const pet = CLASSES.beastmaster.pet, wolf = foeBitmap(pet), PET_GAP = 10; // js/sprite.js: from the hero's middle to the wolf
  const atHeel = formOf(pet) === 'wolf' && same(wolf, monsterPixels(pet)) && PET_GAP + wolf.width <= PET_REACH;
  delete globalThis.OffscreenCanvas;
  delete globalThis.document;
  check(runs && book, 'a run\'s scene draws each three times over with its shadow on the ground, the Bestiary\'s bitmap one to one without it');
  check(atHeel, `the Beastmaster's wolf at heel is the runs' wolf, ${wolf.width} by ${wolf.height}: from the hero's middle it reaches ${PET_GAP + wolf.width} sprite pixels, within the ${PET_REACH} the stages leave it`);
  // the screens draw the rooms' things, the chests carried in a run, the reveal's wrapping and a sealed slot's in pixel art, not the
  // CSS boxes and line icons they used before (the lab keeps those, for "As first drawn")
  const text = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  const scene = text('js/ui/run-scene.js'), reveal = text('js/ui/reveal.js'), gear = text('js/ui/gear.js'), runsCss = text('css/runs.css');
  const usesArt = [scene, reveal, gear].every((t) => t.includes("from './prop-px.js'") && /propCanvas\(/.test(t));
  const oldGone = !/icon\('chest'/.test(scene) && !/icon\(item\.sealed/.test(reveal + gear) && !/\.rs-prop\[data-prop='\w+'\] i:nth-child/.test(runsCss);
  check(usesArt && oldGone, 'the rooms\' things, the chests carried in a run, the reveal\'s wrapping and a sealed slot\'s are drawn in pixel art (js/ui/prop-px.js), the old CSS boxes and icons gone from the game');
}

console.log('\n37. The highest power each hero ever had, for the Hall of Legends (Rob, 18 December 2026)');
{
  // a night questing: one call notes what a second at a time does, and never less than the power the hero has
  const a = fresh('elf', 'scout', 37100), b = structuredClone(a);
  for (const x of [a, b]) act(x, startQuest(x, 'millbrook'));
  const first = a.hero.peak, begun = runPower(a.hero), until = a.clock + 9 * HOUR;
  let under = 0, fell = 0;
  catchUp(a, until);
  while (b.clock < until) { const was = b.hero.peak; catchUp(b, b.clock + 1000); if (b.hero.peak < runPower(b.hero)) under += 1; if (b.hero.peak < was) fell += 1; }
  check(first === begun && same(a, b) && a.hero.peak === runPower(a.hero) && a.hero.peak > first && !under && !fell,
    `a new hero's highest power starts at their power (${first}) and rises with it, to ${a.hero.peak} after a night; the night in one call equals the same a second at a time`);

  // a version-21 save: two legends in the Hall, the first having left the boon of power
  const v21 = JSON.parse(readFileSync(new URL('./fixtures/save-v21.json', import.meta.url), 'utf8'));
  const s = migrate(v21), h = s.hero, [one, two] = s.hall;
  const bare = (l, boons) => Math.round((10 + 5 * l.level + gearPower(l)) * bonuses({ ...l, boons }).power * 1);
  const later = structuredClone(s);
  catchUp(later, later.clock + 7 * 24 * HOUR);
  check(v21.version === 21 && s.version === SAVE_VERSION && SAVE_VERSION >= 22 && s.hall.length === 2 && one.boon === 'power' && s.hall.every((l) => l.peakLeast) &&
    one.peak === bare(one, {}) && two.peak === bare(two, { power: 1 }) && two.peak > bare(two, {}) && h.peak === runPower(h) && unlisted(toStored(later)).length === 0,
    `a version-21 save (a level-${h.level} ${h.race} ${h.cls}, two legends) loads as version ${SAVE_VERSION}: the legends' worked out from what the Hall kept, "at least" ${fmt(one.peak)} and ${fmt(two.peak)} (the second with the first's boon of power), the living hero's from their power now, ${fmt(h.peak)}`);

  // power that falls leaves the highest as it was; the legend keeps it through the save string; the next hero begins again
  const top = h.peak;
  h.gold += 10_000_000;
  act(s, respec(s));
  const now = runPower(h);
  catchUp(s, s.clock + 1000);
  act(s, openRite(s));
  act(s, rebirth(s, { boon: h.offer[0], name: 'Wenna Holt', cls: 'apprentice', look: defaultLook('human') }));
  const l = s.hall[2], back = importSave(exportSave(s));
  check(now < top && l.peak === top && l.peakLeast === false && back.hall.map((x) => `${x.peak}${x.peakLeast}`).join() === s.hall.map((x) => `${x.peak}${x.peakLeast}`).join() &&
    s.hero.name === 'Wenna Holt' && s.hero.peak === runPower(s.hero) && s.hero.peak < 100,
    `unbinding every skill takes the hero to ${fmt(now)} power and leaves their highest at ${fmt(top)}, which the Hall keeps; the next hero begins again at ${s.hero.peak}`);

  // an honour only: whatever it says, every chance and the day after are the same, dice and all
  const x = migrate(v21), y = structuredClone(x);
  y.hero.peak = 999_999;
  const odds = [...RUNS, ...WORLD_RUNS].every((d) => runPower(x.hero, d) === runPower(y.hero, d) && clearChance(x.hero, d) === clearChance(y.hero, d)) && arenaPower(x.hero) === arenaPower(y.hero);
  catchUp(x, x.clock + 24 * HOUR);
  catchUp(y, y.clock + 24 * HOUR);
  const kept = y.hero.peak === 999_999;
  y.hero.peak = x.hero.peak;
  check(odds && kept && same(x, y), 'it changes no power, chance or pay, and the day after it is the same, dice and all');
}

console.log('\n38. The vows: something a new hero swears at the rite and holds to until their story is told');
{
  const v22 = JSON.parse(readFileSync(new URL('./fixtures/save-v22.json', import.meta.url), 'utf8'));
  const old = migrate(v22);
  check(v22.version === 22 && old.version === SAVE_VERSION && SAVE_VERSION >= 23 && old.hero.vows.length === 0 && old.hall.length === 2 && old.hall.every((l) => l.vows.length === 0) && unlisted(toStored(old)).length === 0,
    `a version-22 save (a level-${old.hero.level} ${old.hero.race} ${old.hero.cls}, two legends) loads as version ${SAVE_VERSION}: nobody has sworn a vow`);
  const mine = ACHIEVEMENTS.filter((a) => a.of.startsWith('vow'));
  check(VOWS.length === 11 && new Set(VOWS.map((v) => v.title)).size === 11 && VOWS.every((v) => v.name && /\.$/.test(v.line) && ['Gentle', 'Hard', 'Punishing'].includes(v.hard)) &&
    mine.length === 12 && VOWS.every((v) => ACHIEVEMENT_BY_ID[`vow_${v.id}`].title === v.title), 'eleven vows, each with its words, an achievement and a title, and a twelfth achievement for them all');

  // the rite: `next(vows)` retires the version-22 hero and begins another who swears them
  act(old, openRite(old));
  const choice = (vows) => ({ boon: old.hero.offer[0], vows, name: 'Wenna Holt', cls: 'squire', look: defaultLook('human') });
  const next = (vows, from = old) => { const s = structuredClone(from); act(s, rebirth(s, choice(vows))); return s; };
  const refused = (vows) => rebirth(structuredClone(old), choice(vows)).length === 0;
  const first = fresh('human', 'squire', 38001);
  const plain = next([]), one = next(['solitude']);
  check(first.hero.vows.length === 0 && plain.hero.vows.length === 0 && one.hero.vows.length === 1 && refused(['solitude', 'untaught']) && refused(['nonsense']) &&
    one.chronicle.some((l) => l.text === 'Wenna Holt swore the Vow of Solitude before setting out.') && one.rng === plain.rng,
    'a first hero swears none; a reborn one may swear one, told in the Chronicle, and it rolls no dice');

  // an honour only: a vow held changes no power or chance, and the days after are the same, dice and all, but for the vow itself
  {
    const all = structuredClone(plain);
    all.hero.vows = sworn(VOW_IDS);
    const odds = RUNS.every((d) => runPower(all.hero, d) === runPower(plain.hero, d) && clearChance(all.hero, d) === clearChance(plain.hero, d)) && arenaPower(all.hero) === arenaPower(plain.hero) &&
      JSON.stringify(bonuses(all.hero)) === JSON.stringify(bonuses(plain.hero));
    const x = structuredClone(plain), y = structuredClone(one);
    for (const s of [x, y]) play(s, Array.from({ length: 15 }, (_, i) => old.clock + (i + 1) * 8 * HOUR));
    const kept = y.hero.vows[0].state === '' && y.hero.level === x.hero.level;
    y.hero.vows = [];
    y.chronicle = y.chronicle.filter((l) => !/Vow of/.test(l.text)); x.chronicle = x.chronicle.slice(-50); y.chronicle = y.chronicle.slice(-50);
    check(odds && kept && same(x, y), `all eleven held at once change no power, bonus or chance; five days questing under one is the same, dice and all (level ${x.hero.level})`);
  }

  // each vow against the actions themselves: what breaks it, and that the screens' question (`breaks`) says so first
  const rich = (vow, more = {}) => {
    const s = next([vow]), h = s.hero;
    h.level = 60; h.gold = 5_000_000; h.injuries = 1; h.chapters = 9;
    Object.assign(h, more);
    return s;
  };
  const lost = (s, id) => s.hero.vows.find((v) => v.id === id).state === 'broken';
  const tryIt = (id, kind, x, doIt, more) => {
    const s = rich(id, more), arg = typeof x === 'function' ? x(s) : x;
    const asked = breaks(s.hero, kind, arg).includes(id), events = doIt(s);
    act(s, events);
    return { asked, done: events.length > 0, broke: lost(s, id), told: s.chronicle.some((l) => l.text === `Wenna broke the Vow of ${VOW_BY_ID[id].name} at level 60.`) };
  };
  const piece = (s, slot, rarity, power) => { const i = { ...structuredClone(s.hero.gear.weapon), id: ++s.hero.nextItem, slot, rarity, power, base: power }; s.hero.bag.push(i); return i; };
  const rung10 = STORY_BY_ID[old.hero.arc] && ((s) => STORY_BY_ID[s.hero.arc].chapters[9].id);
  const wearing = (slot, rarity) => (s) => { const i = piece(s, slot, rarity, 5); return wear(s, i.id); };
  const plus5 = (rarity) => (s) => { const g = s.hero.gear.weapon; Object.assign(g, { up: 5, rarity, reforged: false }); return reforge(s, 'weapon'); };
  const breakers = [
    ['solitude', 'along', null, (s) => takeAlong(s, s.hero.hired[0])],
    ['first_blade', 'wear', { slot: 'weapon', rarity: 1 }, wearing('weapon', 1)],
    ['plain_blade', 'upgrade', null, (s) => upgrade(s, 'weapon')],
    ['settled_score', 'run', rung10, (s) => startRun(s, rung10(s), 'steady')],
    ['straight_road', 'run', 'ashen_crypt', (s) => startRun(s, 'ashen_crypt', 'steady')],
    ['untaught', 'learn', null, (s) => learn(s, BRANCH_IDS.find((id) => SKILLS[id].tree === 'squire'), '')],
    ['old_road', 'evolve', null, (s) => evolve(s, 'knight')],
    ['empty_purse', 'upgrade', null, (s) => upgrade(s, 'weapon')],
    ['empty_purse', 'drink', null, (s) => drink(s, DRINK_IDS[0])],
    ['empty_purse', 'tithe', null, (s) => tithe(s)],
    ['empty_purse', 'halve', null, (s) => halveRest(s)],
    ['empty_purse', 'buy', null, (s) => { act(s, lookInShop(s)); return buy(s, s.shop.items[0].id); }],
    ['threadbare', 'wear', { slot: 'weapon', rarity: 3 }, wearing('weapon', 3)],
    ['threadbare', 'reforge', { slot: 'weapon', rarity: 3 }, plus5(2)],
  ];
  const bad = breakers.filter(([id, kind, x, doIt]) => { const r = tryIt(id, kind, x, doIt); return !(r.asked && r.done && r.broke && r.told); });
  check(bad.length === 0, `each is broken by what it forbids, asked first and told once in the Chronicle${bad.length ? `: not ${bad.map((b) => b.slice(0, 2).join(' '))}` : ''}`);
  const fine = [
    ['solitude', 'x', null, (s) => hire(s, COMPANION_IDS.find((id) => !s.hero.hired.includes(id)))],
    ['first_blade', 'upgrade', null, (s) => upgrade(s, 'weapon')],
    ['first_blade', 'evolve', null, (s) => evolve(s, 'knight')],
    ['settled_score', 'run', rung10, (s) => startRun(s, rung10(s), 'steady'), 'finished'],
    ['straight_road', 'run', rung10, (s) => startRun(s, rung10(s), 'steady')],
    ['empty_purse', 'hire', null, (s) => hire(s, COMPANION_IDS.find((id) => !s.hero.hired.includes(id)))],
    ['empty_purse', 'build', null, (s) => build(s, KEEP_BUILDINGS[0].id)],
    ['threadbare', 'wear', { slot: 'weapon', rarity: 2 }, wearing('weapon', 2)],
    ['threadbare', 'reforge', { slot: 'weapon', rarity: 2 }, plus5(1)],
  ].filter(([id, kind, x, doIt, fate]) => {
    const s = rich(id);
    if (fate) s.hero.rival.fate = fate;
    const asked = breaks(s.hero, kind, typeof x === 'function' ? x(s) : x).length, events = doIt(s);
    act(s, events);
    return asked || !events.length || lost(s, id) || (id === 'solitude' && s.hero.companion);
  });
  check(fine.length === 0, `what each allows leaves it whole: hiring, the smith on the first blade, evolving with it, the last chapter once the score is settled, the Guild and the keep, a Rare piece${fine.length ? `: not ${fine.map((b) => b.slice(0, 2).join(' '))}` : ''}`);
  {
    const s = rich('solitude');
    s.hero.rival.fate = 'choose';
    act(s, spareRival(s));
    check(s.hero.companion == null && !lost(s, 'solitude') && s.hero.rival.fate === 'spared', 'under Solitude a spared rival stays behind until they are asked along');
  }

  // finds a vow forbids go to the bag, not onto the hero
  {
    const s = next(['threadbare']), h = s.hero, epic = { ...structuredClone(h.gear.armour), id: ++h.nextItem, rarity: 3, power: 500, base: 500 }, rare = { ...epic, id: ++h.nextItem, rarity: 2 };
    const a = takeDrop(h, epic, -1, 'quest'), b = takeDrop(h, rare, -1, 'quest');
    const t = next(['first_blade']), blade = t.hero.gear.weapon.id, c = takeDrop(t.hero, { ...epic, slot: 'weapon', id: ++t.hero.nextItem, rarity: 1 }, -1, 'quest');
    const w = next([]), d = takeDrop(w.hero, { ...epic, sealed: null }, -1, 'quest');
    check(!a.worn && h.bag.some((i) => i.id === epic.id) && b.worn && !c.worn && t.hero.gear.weapon.id === blade && d.worn, 'an Epic find goes to the bag under the Threadbare, a better weapon under the First Blade; a Rare one goes on, as any does with no vow');
  }

  // wounds and failed chapters, a second at a time and in one call; then through the save string
  {
    let failed = 0, equal = true;
    const got = { one_try: 0, unscarred: 0 };
    for (let i = 0; i < 12; i++) {
      const s = next(i % 2 ? ['one_try'] : ['unscarred']);
      s.rng = 380_000 + i * 7919; s.tz = null; s.hero.decree = ''; s.chronicle = []; // no decree: its line falls where the player looks
      s.hero.level = 8; s.hero.chapters = 1;
      act(s, startRun(s, STORY_BY_ID[s.hero.arc].chapters[1].id, 'bold'));
      const a = structuredClone(s), b = importSave(exportSave(s)), until = s.clock + 3 * HOUR;
      catchUp(a, until);
      while (b.clock < until) catchUp(b, b.clock + 1000);
      equal &&= same(a, b);
      const v = a.hero.vows[0], id = v.id, should = id === 'unscarred' ? a.hero.stats.hurt > 0 : a.hero.chapters === 1;
      if (a.hero.chapters === 1) failed += 1;
      if ((v.state === 'broken') !== should) equal = false;
      if (v.state === 'broken') got[id] += 1;
    }
    check(equal && got.one_try > 0 && got.unscarred > 0, `a chapter lost breaks the One Try and a wound the Unscarred (${got.one_try} and ${got.unscarred} of 6 weak heroes each, ${failed} of 12 chapters lost), the same a second at a time, in one call and through the save string`);
  }

  // kept: the last chapter told. The seal goes to the Hall, the achievement and title are earned, and the next hero may swear two
  {
    const s = next(['solitude']), h = s.hero;
    Object.assign(h, { level: 100, chapters: 9 });
    for (const i of Object.values(h.gear)) if (i) Object.assign(i, { power: 900, base: 900 });
    act(s, startRun(s, rung10(s), 'steady'));
    for (let i = 0; i < 5 && h.chapters < 10; i++) { catchUp(s, s.clock + 4 * HOUR); if (h.chapters < 10) { h.injuries = 0; act(s, startRun(s, rung10(s), 'steady')); } }
    const told = s.chronicle.some((l) => l.hl && l.text === 'The story is told, and Wenna Holt never broke their word: the Vow of Solitude is kept.');
    act(s, takeAlong(s, h.hired[0]));
    const free = h.vows[0].state === 'kept' && h.companion === h.hired[0];
    if (s.activity.kind !== 'camp') catchUp(s, s.clock + 9 * HOUR);
    act(s, openRite(s));
    const c = { boon: s.hero.offer[0], name: 'Odo Fenn', cls: 'scout', look: defaultLook('elf') };
    act(s, rebirth(s, { ...c, vows: ['old_road', 'untaught'] }));
    const back = importSave(exportSave(s));
    check(told && free && isEarned(s, 'vow_solitude') && !isEarned(s, 'every_word_kept') && s.hall.at(-1).vows[0]?.state === 'kept' && vowsAllowed(s) === 2 && s.hero.vows.length === 2 && same(s, back) && unlisted(toStored(s)).length === 0,
      'the story told, the vow is kept and the hero free of it; the seal goes to the Hall, the title is earned, and the next hero swears two');
    // the rite's card and Every Word Kept tick the same vows, with the first hero who kept each; one sworn, or broken, is not kept
    {
      const t = structuredClone(s), word = ACHIEVEMENT_BY_ID.every_word_kept;
      t.hero.vows = [{ id: 'old_road', state: 'broken', level: 20 }, { id: 'untaught', state: '', level: 0 }, { id: 'solitude', state: 'kept', level: 0 }];
      check(VOW_IDS.every((id) => vowKeeper(old, id) === null) && VOW_IDS.every((id) => vowKeeper(t, id) === (id === 'solitude' ? 'Wenna Holt' : null)) && vowsKept(t).join() === 'solitude' &&
        partsOf(t, word).done.map((x) => `${x.name} ${x.note}`).join() === 'Solitude by Wenna Holt' && partsOf(t, word).left.length === 10,
        'the vow step ticks the vows already kept, and only those, each with the first hero who kept it');
    }
    s.hall.at(-1).vows = sworn(VOW_IDS).map((v) => ({ ...v, state: 'kept' }));
    check(COUNTS.vows(s) === ACHIEVEMENT_BY_ID.every_word_kept.need, 'all eleven kept across heroes earn Every Word Kept');
  }
}

console.log('\n39. Errands and treasure maps, the words and the looks (in the game: sections 40 and 41)');
{
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./errands-maps-words.mjs', import.meta.url)), 'check'], { encoding: 'utf8' });
  check(r.status === 0, `every line fits its place: ${(r.stdout + r.stderr).trim()}`);
  const refs = treasureRefs().map(([ref]) => ref), lost = refs.filter((ref) => !BAKED_LAYERS[keyOfLayer(ref)]);
  const uncredited = refs.filter((ref) => !ART_CREDITS.some((c) => c.def.replace(/^.*\//, '').replace(/\.json$/, '') === ref.def));
  check(lost.length === 0 && uncredited.length === 0, `each of the ${refs.length} layers of the looks and the spade is baked and credited${[...lost, ...uncredited].map((x) => ` ${x.def}`)}`);
  const kept = TREASURES.filter((t) => t.kind === 'keepsake').map((t) => t.id);
  check(kept.length === 7 && kept.every((id) => KEEPSAKES.includes(id)) && kept.every((id) => { const p = keepsakePixels(id); return p.w <= 33 && p.h <= 33; }) && HOLES.every((_, i) => holePixels(i).col.some(Boolean)),
    'the seven keepsakes are drawn, each within 33 pixels, and the hole at its four stages');
  const parts = [1, 2, 3, 4].map((n) => mapPixels(n).col.filter((c) => c && !c.startsWith('rgba')).length);
  check(parts.every((p, i) => !i || p > parts[i - 1]) && !mapPixels(3).col.includes('#b0241c') && mapPixels(4).col.includes('#b0241c'), 'the map grows piece by piece, its cross shown only when it is whole');
}

console.log('\n40. Errands: a companion who stays behind is sent for dust, herbs or a cart\'s gold (save version 24)');
{
  const v23 = JSON.parse(readFileSync(new URL('./fixtures/save-v23.json', import.meta.url), 'utf8'));
  const old = migrate(v23), H = old.hero;
  check(v23.version === 23 && old.version === SAVE_VERSION && SAVE_VERSION >= 24 && H.errands.length === 0 && Object.keys(H.sent).length === 8 && isDeepStrictEqual({ ...before26(old.hero), errands: 0, sent: 0 }, { ...v23.hero, errands: 0, sent: 0 }) && unlisted(toStored(old)).length === 0,
    `a version-23 save (a level-${H.level} ${H.race} ${H.cls}, reborn, with a vow) loads as version ${SAVE_VERSION}: nobody is on an errand, and nothing else has changed`);

  // a hero with all eight hired, `along` in the slot, questing
  const guildful = (along = 'durra', seed = 40001) => {
    const s = fresh('human', 'squire', seed);
    Object.assign(s.hero, { level: 20, hired: [...COMPANION_IDS], companion: along, gold: 100 });
    return s;
  };
  const send = (s, who, id) => { act(s, sendErrand(s, who, id)); return s; };
  const x = (s, who) => errandOf(s.hero, who);

  // who can be sent, and what being away means
  {
    const s = guildful(), before = s.clock, lines = s.chronicle.length;
    send(s, 'durra', 'nest');
    const gone = s.hero.companion === null && x(s, 'durra').until === before + 8 * HOUR && s.chronicle.length === lines;
    act(s, takeAlong(s, 'durra'));
    const stays = s.hero.companion === null;
    send(s, 'nell', 'herbs');
    const one = s.hero.errands.length === 1 && sendBlocked(s, 'nell') === 'full';
    s.hero.keep.guild = 4; send(s, 'nell', 'herbs'); const four = s.hero.errands.length;
    s.hero.keep.guild = 5; send(s, 'nell', 'herbs'); send(s, 'osric', 'herbs'); send(s, 'nell', 'cart');
    const two = s.hero.errands.length === 2;
    act(s, takeAlong(s, 'osric'));
    act(s, startRun(s, 'ashen_crypt', 'steady'));
    const busy = sendBlocked(s, 'osric') === 'run' && sendErrand(s, 'rival', 'nest').length === 0 && s.hero.errands.length === 2;
    check(gone && stays && one && four === 1 && two && busy, 'one away at a time, two from level 5 of the Guild hall; away, they cannot be taken along; the one in the run cannot be sent; setting out writes nothing');
    const r = guildful(); r.hero.level = 11; send(r, 'durra', 'rumour'); const young = fresh('human', 'squire', 40002); send(young, 'durra', 'nest');
    check(r.hero.errands.length === 0 && young.hero.errands.length === 0, 'no rumours before level 12, and nobody not hired is sent');
    const c = guildful('sable'); act(c, startRun(c, STORY_BY_ID[c.hero.arc].chapters[0].id, 'steady'));
    check(sendBlocked(c, 'sable') === null, 'in a chapter the hired companion waits at camp, and can be sent');
  }

  // what each brings, over many errands
  {
    const got = { nest: [], best: [], brew: 0, posset: 0 }, s = guildful('durra');
    let cart, suited, said = new Set();
    for (let i = 0; i < 400; i++) {
      s.hero.id = `h${i}`; s.hero.sent.nell = i;
      got.nest.push(newErrand(s, 'nell', 'nest').n); got.best.push(newErrand(s, 'sable', 'nest').n); got[newErrand(s, 'garrick', 'herbs').drink] += 1;
      if (i < 3) said.add(newErrand(s, 'nell', 'cart').line);
    }
    cart = newErrand(s, 'nell', 'cart').n; suited = newErrand(s, 'rusk', 'cart').n;
    const hour = goldHour(s.hero);
    check(Math.min(...got.nest) === 20 && Math.max(...got.nest) === 40 && Math.min(...got.best) === 30 && Math.max(...got.best) === 60 && got.brew > 150 && got.posset > 150 &&
      cart === Math.round(hour / 2) && suited === Math.round(hour * 0.75) && newErrand(s, 'nell', 'herbs').drink === null && said.size === 3,
      `a nest 20 to 40 dust (a Striker 30 to 60), a cart half an hour's gold (${fmt(cart)}; a Guard ${fmt(suited)}), herbs either drink (${got.brew} and ${got.posset} of 400; a Mender the player's pick), their three lines in turn`);
  }

  // back: met, paid once, told, and back in the slot
  {
    const s = guildful(), h = s.hero; h.level = 20;
    send(s, 'durra', 'nest');
    const n = x(s, 'durra').n, early = collect(s, 'durra').length;
    const out = catchUp(s, s.clock + 9 * HOUR), back = out.events.filter((e) => e.type === 'errandBack');
    const story = awayStory(s, out.events, out.written).moments.some((m) => m.text === 'Durra is back.');
    const again = catchUp(s, s.clock + HOUR).events.some((e) => e.type === 'errandBack');
    const dust = h.dust, found = h.stats.dust, full = sendBlocked(s, 'durra');
    act(s, collect(s, 'durra')); act(s, collect(s, 'durra'));
    check(early === 0 && back.length === 1 && back[0].at === out.events.at(-1).at && story && !again && full === 'back' && h.dust === dust + n && h.stats.dust === found + n && h.companion === 'durra' && h.errands.length === 0 &&
      s.chronicle.filter((l) => l.text === `Durra cleared a nest: +${n} dust. “${ERRAND_LINES.durra.nest[0]}”`).length === 1, 'back after eight hours, told once while away, met once: paid, told with what they say, and along again');
    send(s, 'durra', 'cart'); act(s, takeAlong(s, 'nell')); catchUp(s, s.clock + 9 * HOUR); act(s, collect(s, 'durra'));
    check(h.companion === 'nell', 'somebody else taken along meanwhile stays along');
    send(s, 'nell', 'cart'); const gold = h.gold; act(s, recallErrand(s, 'nell'));
    check(h.errands.length === 0 && h.companion === 'nell' && h.gold === gold, 'called back early, they come home with nothing');
  }

  // herbs: a Mender's pick, topped up to eight hours; and what waits for a run to end
  {
    const s = guildful('nell'), h = s.hero;
    send(s, 'nell', 'herbs'); catchUp(s, s.clock + 9 * HOUR);
    const none = collect(s, 'nell').length + collect(s, 'nell', 'ale').length;
    h.drinks.brew = 60;
    act(s, startRun(s, 'ashen_crypt', 'steady'));
    const waits = collect(s, 'nell', 'brew').length === 0 && h.companion === null;
    catchUp(s, s.clock + 9 * HOUR);
    act(s, collect(s, 'nell', 'brew'));
    check(none === 0 && waits && h.drinks.brew === DRINK_SECONDS && h.drinks.ale === 0 && h.companion === 'nell' && /brewed a Widow's Brew\./.test(s.chronicle.at(-1).text), 'a Mender brews the drink picked, its full eight hours, never the ale or the tonic; it waits until a run is over');
    const r = guildful('nell'); send(r, 'durra', 'nest'); act(r, startRun(r, 'ashen_crypt', 'steady'));
    r.activity.traits = r.activity.traits.map((t) => t); x(r, 'durra').until = r.clock; const d0 = r.hero.dust; act(r, collect(r, 'durra'));
    check(r.hero.dust > d0 && r.hero.companion === 'nell', 'dust from one who was not along can be taken in a run, and the run\'s companion stays');
  }

  // the game's dice and every chance untouched; one call equals a second at a time and through the save string
  {
    const a = guildful('nell', 40010), b = structuredClone(a);
    a.tz = b.tz = null;
    send(b, 'durra', 'nest'); send(b, 'garrick', 'cart');
    const odds = [...RUNS, ...WORLD_RUNS].every((d) => clearChance(a.hero, d) === clearChance(b.hero, d));
    for (const s of [a, b]) act(s, startRun(s, 'wolfsbane_hollow', 'bold'));
    const c = structuredClone(b), e = importSave(exportSave(b)), until = b.clock + 10 * HOUR;
    catchUp(a, until); const whole = catchUp(b, until).events.filter((y) => y.type === 'errandBack');
    const steps = [];
    while (c.clock < until) steps.push(...catchUp(c, c.clock + 1000).events.filter((y) => y.type === 'errandBack'));
    catchUp(e, until);
    const plain = (s) => ({ ...s, hero: { ...s.hero, errands: 0, sent: 0 } });
    check(odds && same(b, c) && same(b, e) && isDeepStrictEqual(whole, steps) && whole.length === 1 && a.rng === b.rng && same(plain(a), plain(b)),
      'sending somebody who stays behind changes no chance, roll or pay; one call equals a second at a time, and the save string keeps it');
    const back = guildful(); send(back, 'durra', 'nest'); catchUp(back, back.clock - 30 * 24 * HOUR);
    check(x(back, 'durra').until === back.clock + 8 * HOUR, 'the phone\'s clock put back a month leaves nobody away longer than eight hours');
    const bad = structuredClone(toStored(b)); bad.hero.companion = 'durra'; bad.hero.errands = [{ ...newErrand(a, 'durra', 'nest'), until: bad.clock + 99 * 24 * HOUR }, { who: 'nobody' }, { who: 'durra', id: 'nest', until: 5 }];
    const tidy = migrate(bad);
    check(tidy.hero.errands.length === 1 && tidy.hero.companion === null && tidy.hero.errands[0].until === tidy.clock + 8 * HOUR, 'a damaged save is tidied');
  }

  // the rite: an errand under way is dropped, and the legend still went with the one sent
  {
    const s = migrate(JSON.parse(readFileSync(new URL('./fixtures/save-v22.json', import.meta.url), 'utf8')));
    s.hero.hired = [...COMPANION_IDS]; s.hero.companion = 'tamsin';
    if (s.activity.kind === 'run') catchUp(s, s.clock + 9 * HOUR);
    send(s, 'tamsin', 'cart'); const sent = s.hero.errands.length;
    act(s, openRite(s)); act(s, rebirth(s, { boon: s.hero.offer[0], vows: ['solitude'], name: 'Wenna Holt', cls: 'squire', look: defaultLook('human') }));
    const dropped = sent === 1 && s.hall.at(-1).companion === 'tamsin' && s.hero.errands.length === 0 && Object.values(s.hero.sent).every((n) => n === 0);
    s.hero.level = 5; send(s, 'tamsin', 'cart'); catchUp(s, s.clock + 9 * HOUR); act(s, collect(s, 'tamsin'));
    check(dropped && s.hero.vows[0].state === '' && s.hero.companion === null, 'at the rite an errand is dropped; under the Vow of Solitude companions still run errands, and stay behind after');
  }
}

console.log('\n41. Treasure maps: the pieces, the dig, the Cabinet (save version 25)');
{
  const v24 = JSON.parse(readFileSync(new URL('./fixtures/save-v24.json', import.meta.url), 'utf8')), old = migrate(v24);
  check(v24.version === 24 && old.version === SAVE_VERSION && SAVE_VERSION >= 25 && old.map === null && old.maps === 0 && old.cabinet.length === 0 && isDeepStrictEqual(before26(old.hero), v24.hero) && unlisted(toStored(old)).length === 0,
    `a version-24 save (a level-${old.hero.level} ${old.hero.race} ${old.hero.cls} with a companion on an errand) loads as version ${SAVE_VERSION}: no map, an empty Cabinet, and the hero unchanged`);

  const hunter = (level = 20, seed = 41001) => { const s = fresh('human', 'squire', seed); Object.assign(s.hero, { level, hired: [...COMPANION_IDS], gold: 100 }); return s; };
  const digFor = (s, zone) => { act(s, startDig(s, zone)); return catchUp(s, s.clock + 1800 * 1000); };

  // the pieces: over many maps, at several levels
  {
    let right = true, kept = true, sizes = true, open = true, riddles = true; const where = new Set();
    for (let i = 0; i < 600; i++) {
      const s = hunter([12, 20, 40, 60][i % 4]), n = ZONES.filter((z) => z.level <= s.hero.level).length;
      s.hero.id = `m${i}`;
      if (i % 3 === 0) s.cabinet = TREASURES.slice(0, 2).map((t) => ({ id: t.id, by: 'A', level: 9, at: 1, told: true }));
      const rng = s.rng; let was = null;
      for (let p = 1; p <= 4; p++) {
        addPiece(s);
        const m = s.map;
        right &&= m.zones.includes(m.zone) && !dugUp(s, TREASURE_IN[m.zone].id);
        kept &&= !was || m.zones.every((z) => was.includes(z));
        open &&= m.zones.every((z) => ZONE_BY_ID[z].level <= s.hero.level && !dugUp(s, TREASURE_IN[z].id));
        sizes &&= m.pieces === p && m.zones.length <= [6, 3, 2, 1][p - 1] && (p > 1 || m.zones.length === Math.min(6, n - s.cabinet.length));
        riddles &&= riddlesOf(m).length === p && new Set(riddlesOf(m)).size === p && riddlesOf(m).every((r) => RIDDLES[m.zone].includes(r));
        was = m.zones;
      }
      where.add(s.map.zone); right &&= s.rng === rng;
    }
    check(right && kept && open && sizes && riddles && where.size === ZONES.length, 'a map always holds the right zone, only open zones with a treasure still buried; six places at most, then three, two and one; a riddle a piece; no game dice rolled; every zone comes up');
  }

  // rumours: when they can be followed, and what they bring
  {
    const s = hunter(11), young = rumourBlocked(s); act(s, sendErrand(s, 'tamsin', 'rumour')); const none = s.hero.errands.length;
    s.hero.level = 12; let got = 0, always = 0;
    for (let i = 0; i < 400; i++) { s.hero.sent.nell = i; s.hero.sent.liesl = i; got += newErrand(s, 'nell', 'rumour').n; always += newErrand(s, 'liesl', 'rumour').n; }
    act(s, sendErrand(s, 'tamsin', 'rumour')); catchUp(s, s.clock + 9 * HOUR); act(s, collect(s, 'tamsin'));
    const one = s.map?.pieces === 1 && s.chronicle.some((l) => l.text.startsWith('Tamsin followed a rumour and came back with a piece of a map.'));
    s.hero.keep.guild = 5; s.map.pieces = 3; s.map.zones = ZONES.slice(0, 2).map((z) => z.id); s.map.zone = s.map.zones[0];
    act(s, sendErrand(s, 'tamsin', 'rumour')); act(s, sendErrand(s, 'liesl', 'rumour'));
    const enough = s.hero.errands.length === 1 && rumourBlocked(s) === 'enough';
    s.hero.errands = []; s.map.pieces = 4;
    check(young === 'young' && none === 0 && got > 150 && got < 250 && always === 400 && one && enough && rumourBlocked(s) === 'whole', `rumours from level 12: a piece ${got} times in 400, always from a Delver; none once the map is whole, or while the last piece is being fetched`);
    const e = hunter(); let quiet = null;
    for (let i = 0; i < 20 && !quiet; i++) { e.hero.sent.nell = i; if (!newErrand(e, 'nell', 'rumour').n) quiet = i; }
    e.hero.sent.nell = quiet; act(e, sendErrand(e, 'nell', 'rumour')); catchUp(e, e.clock + 9 * HOUR); act(e, collect(e, 'nell'));
    check(quiet != null && e.map === null && e.chronicle.some((l) => l.text === `Nell followed a rumour and came back with sore feet. “${ERRAND_NOTHING.nell}”`), 'a rumour that comes to nothing brings nothing, and says so');
  }

  // the dig: a wrong place, the right one, a cache
  {
    const s = hunter(); addPiece(s);
    const zone = s.map.zone, wrong = s.map.zones.find((z) => z !== zone), left = s.map.zones.length, locked = ZONES.find((z) => z.level > 20).id;
    const barred = startDig(s, locked).length === 0 && s.activity.kind === 'quest';
    const home = s.activity.zone;
    act(s, startDig(s, wrong));
    const busy = s.activity.kind === 'dig' && [runBlocked(s, RUN_BY_ID.ashen_crypt), arenaBlocked(s), roadBlocked(s), digBlocked(s, zone)].every(Boolean) && startQuest(s, 'millbrook').length === 0 && startRest(s).length === 0;
    const xp = s.hero.stats.xp ?? 0, half = catchUp(s, s.clock + 1799 * 1000).events, after = catchUp(s, s.clock + 1000).events;
    check(barred && busy && half.length === 0 && after.some((e) => e.type === 'dig' && e.wrong != null && e.left === left - 1) && s.activity.kind === 'quest' && s.activity.zone === home && s.activity.home === null && s.activity.secs === 1800 && !s.map.zones.includes(wrong) &&
      s.hero.injuries === 0 && s.chronicle.some((l) => l.k === 'map' && l.text.includes('That leaves')), 'a dig is half an hour with nothing else to do, never a wound; the wrong place is crossed off and told, then the hero goes back to where they were questing');
    const story = digFor(s, zone);
    const x = s.cabinet[0], t = TREASURE_IN[zone];
    check(s.map === null && s.cabinet.length === 1 && x.id === t.id && x.by === s.hero.name && x.level === 20 && unseen(s).length === 1 && s.earned.some((e) => e.id === 'x_marks_it') && awayStory(s, story.events, story.written).moments.some((m) => m.k === 'map'),
      'the right place: the treasure stands in the Cabinet with who dug it up, the map is done with, and X Marks It is earned');
    act(s, seenTreasures(s)); check(unseen(s).length === 0, 'and it is shown once');
    const c = hunter(12); c.cabinet = TREASURES.filter((y) => ZONE_BY_ID[y.zone].level <= 12).map((y) => ({ id: y.id, by: 'A', level: 9, at: 1, told: true }));
    for (let i = 0; i < 4; i++) addPiece(c);
    const best = bestZone(c.hero), dust = c.hero.dust, gold = c.hero.gold, n = c.cabinet.length;
    act(c, startDig(c, c.map.zone)); const paid = catchUp(c, c.clock + 1800 * 1000).events.find((e) => e.type === 'dig');
    check(paid.gold === Math.round(best.goldPerHour * 2) && paid.dust === 100 && c.hero.gold === gold + paid.gold && c.hero.dust === dust + 100 && c.cabinet.length === n && c.map === null, `every treasure in reach dug up: a cache of two hours' gold (${fmt(paid.gold)}) and 100 dust`);
  }

  // one call equals a second at a time and through the save string; no dice for a dig but the questing after it
  {
    for (const place of [0, 1]) {
      const a = hunter(20, 41010); a.tz = null; // (no decree: it is told once a gap, however many midnights)
      addPiece(a);
      act(a, startDig(a, place ? a.map.zone : a.map.zones.find((z) => z !== a.map.zone))); catchUp(a, a.clock + 600 * 1000);
      const b = structuredClone(a), c = importSave(exportSave(a)), until = a.clock + 3 * HOUR;
      catchUp(a, until); catchUp(c, until); while (b.clock < until) catchUp(b, b.clock + 1000);
      check(same(a, b) && same(a, c) && unlisted(toStored(a)).length === 0, `a dig in the ${place ? 'right' : 'wrong'} place: one call equals a second at a time, and the save string keeps it`);
    }
  }

  // the looks: every hero's, free, and nothing but looks
  {
    const s = migrate(JSON.parse(readFileSync(new URL('./fixtures/save-v22.json', import.meta.url), 'utf8'))), was = structuredClone(s);
    if (s.activity.kind === 'run') { catchUp(s, s.clock + 9 * HOUR); catchUp(was, was.clock + 9 * HOUR); }
    s.cabinet = TREASURES.map((t) => ({ id: t.id, by: 'Brynn', level: 30, at: 1, told: true })); giveLooks(s);
    const looks = TREASURES.filter((t) => t.kind === 'look'), odds = [...RUNS, ...WORLD_RUNS].every((d) => clearChance(s.hero, d) === clearChance(was.hero, d)) && isDeepStrictEqual(bonuses(s.hero), bonuses(was.hero));
    const drawn = looks.every((t) => { const id = treasureLook(t.id); act(s, show(s, t.slot, id)); return s.hero.show[t.slot] === id && showCost(id) === 0 && lookFrom(id).slot === t.slot && isDeepStrictEqual(drawnGear(s.hero)[t.slot].layers, t.layers) && heroLook({ ...s.hero, gear: drawnGear(s.hero) }).refs.length > 0; });
    check(odds && drawn && s.hero.dust === was.hero.dust, `the ${looks.length} looks show for no dust, drawn in their own layers, and a full Cabinet changes no chance and no bonus`);
    addPiece(s); const map = structuredClone(s.map), legend = s.hero.name; s.hero.level = Math.max(s.hero.level, 60);
    act(s, openRite(s)); const no = rebirth(s, { boon: s.hero.offer[0], kept: treasureLook('thinking_hat'), vows: [], name: 'Wenna Holt', cls: 'squire', look: defaultLook('human') }).length === 0;
    act(s, rebirth(s, { boon: s.hero.offer[0], kept: null, vows: [], name: 'Wenna Holt', cls: 'squire', look: defaultLook('human') }));
    act(s, show(s, 'helm', treasureLook('thinking_hat')));
    check(no && s.hero.level === 1 && isDeepStrictEqual(s.map, map) && s.map.by === legend && s.cabinet.length === 15 && looks.every((t) => s.hero.wardrobe.includes(treasureLook(t.id))) && s.hero.show.helm === treasureLook('thinking_hat') && s.hall.at(-1).show.cloak === treasureLook('unsung_cloak'),
      'at the rite the unfinished map and the Cabinet pass to the next hero, who may wear its looks from level 1; the legend keeps theirs');
    const far = map.zones.find((z) => ZONE_BY_ID[z].level > 1); check(!far || (digBlocked(s, far) === 'closed' && startDig(s, far).length === 0), 'and they dig only in zones they have opened');
    const bad = structuredClone(toStored(s)); bad.map = { ...map, zones: map.zones.filter((z) => z !== map.zone) }; bad.activity.kind = 'dig'; bad.cabinet.push(bad.cabinet[0], { id: 'nothing' });
    const tidy = migrate(bad); check(tidy.map === null && tidy.activity.kind === 'camp' && tidy.cabinet.length === 15, 'a damaged save is tidied');
  }
}

console.log('\n42. Crafting at the smith: likelier to beat the best found the more is spent, never sure, never Mythic, one a day (save version 26)');
{
  const slots = Object.keys(fresh('human', 'squire', 42000).hero.gear), rarities = [0, 1, 2, 3, 4], days = 24 * HOUR;
  // a hero of `level` whose best find in every slot is of `rarity`, at `at` (0 to 1) of that rarity's range in their best zone
  const smithy = (level = 30, rarity = 2, at = 0.5, seed = 42001, cls = 'squire') => {
    const s = fresh('human', cls, seed), h = s.hero, tier = bestZone(Object.assign(h, { level })).tier; s.tz = 0;
    Object.assign(h, { gold: 1e7, dust: 1e6 });
    for (const slot of slots) {
      const [lo, hi] = POWER_RANGES[rarity].map((x) => Math.round(x * (1 + TIER_STEP * (tier - 1)))), base = Math.round(lo + (hi - lo) * at);
      h.gear[slot] = { ...h.gear.weapon, id: ++h.nextItem, slot, kind: kindFor(h.cls, slot), name: 'Old Piece', rarity, base, power: base, up: 0, prop: null };
      h.best[slot] = null; noteBest(h, h.gear[slot]);
    }
    return s;
  };

  // an older save
  {
    const v25 = JSON.parse(readFileSync(new URL('./fixtures/save-v25.json', import.meta.url), 'utf8')), old = migrate(v25), h = old.hero;
    const has = [...Object.values(h.gear), ...h.bag].filter(Boolean);
    check(v25.version === 25 && old.version === SAVE_VERSION && SAVE_VERSION >= 26 && isDeepStrictEqual(before26(h), v25.hero) && unlisted(toStored(old)).length === 0 && has.every((i) => !i.crafted && i.base <= h.best[i.slot].base) &&
      slots.every((slot) => has.some((i) => i.slot === slot && i.base === h.best[slot].base && i.name === h.best[slot].name)) && h.stats.crafts === 0,
      `a version-25 save (a level-${h.level} ${h.race} ${h.cls} in the middle of a dig) loads as version ${SAVE_VERSION}: the hero unchanged, the best found for each slot taken from what is worn and carried`);
  }

  // the same hero, with an id whose next craft beats the best found, or falls short
  const luck = (s, slot, work, beat) => { for (let i = 0; i < 500; i++) { s.hero.id = `h${i}luck`; if (craftPiece(s, slot, work).base > toBeat(s.hero, slot).base === beat) return s; } throw new Error('no such luck'); };

  // what may come out, for every slot, rarity, roll, level of hero and level of work
  {
    let better = true, mythic = true, within = true, chances = true, sums = true, plain = true, n = 0, fell = 0, shut = 0;
    for (const level of [10, 20, 30, 45, 60, 100]) for (const rarity of rarities) for (const at of [0, 0.5, 1]) {
      const s = smithy(level, rarity, at, 42010 + level);
      for (const slot of slots) for (const work of [0, 1, 2]) {
        const odds = craftOdds(s.hero, slot, work), mark = toBeat(s.hero, slot);
        if (!odds) { shut += 1; plain &&= craftBlocked(s, slot, work) === 'top' && craft(s, slot, work).length === 0; continue; }
        sums &&= Math.abs(odds.reduce((a, o) => a + o.p, 0) - 1) < 1e-9 && odds.every((o) => o.p > 0 && o.lo <= o.hi);
        chances &&= Math.abs(craftChance(s.hero, slot, work) - CRAFT.work[work].beats) < 1e-9 && odds.filter((o) => o.short).length === 1;
        for (let i = 0; i < 12; i++) {
          s.hero.stats.crafts = i; s.hero.id = `h${n}`; n += 1;
          const p = craftPiece(s, slot, work), short = p.base <= mark.base, o = odds.find((x) => x.rarity === p.rarity && !!x.short === short);
          fell += short; better &&= p.rarity >= mark.rarity && (short ? p.rarity === mark.rarity && p.base >= mark.base * CRAFT.short - 1e-9 : p.base >= mark.base * (1 + CRAFT.least) - 1e-9);
          mythic &&= p.rarity < MYTHIC; within &&= !!o && p.base >= o.lo && p.base <= o.hi;
          plain &&= p.up === 0 && p.power === p.base && p.crafted && !p.sealed && !p.set && !p.reforged && p.kind === kindFor(s.hero.cls, slot) && (slot === 'relic' ? PROP_IDS.includes(p.prop) : p.prop === null);
        }
      }
    }
    check(better && chances && fell > 0 && fell < n, `${fmt(n)} pieces made for every slot, from Common to Legendary finds, levels 10 to 100: the chance to beat the best found is ${CRAFT.work.map((w) => `${Math.round(w.beats * 100)}%`).join(', ')} by the level of work; one that does has at least ${CRAFT.least * 100}% more base power, one that falls short (${fmt(fell)}) the best's own rarity and at least ${CRAFT.short * 100}% of it`);
    check(CRAFT.work.every((w, i) => w.beats < 1 && (!i || w.beats > CRAFT.work[i - 1].beats)), 'the more is spent the likelier it is, and never sure');
    check(mythic && within && sums, 'never Mythic, and always one of the rarities the card shows, inside the base power it shows; the chances add up to 100%');
    check(plain, `each starts at +0 in the hero's own kind, a relic with a property of its own and the rest with none; where nothing could beat the best found, nothing is made (${shut} times here)`);
    const m = smithy(60, 4, 1); m.hero.gear.weapon = { ...m.hero.gear.weapon, rarity: MYTHIC, base: 200, power: 200 }; noteBest(m.hero, m.hero.gear.weapon);
    check([0, 1, 2].every((w) => craftBlocked(m, 'weapon', w) === 'top') && slotShut(m.hero, 'weapon') === 'top', 'a Mythic weapon beats all the smith can make');
  }

  // the odds shown are the odds rolled, and more spent is better
  {
    const s = smithy(45, 2, 0.5, 42050), N = 6000; let close = true, luckier = true, means = [];
    for (const work of [0, 1, 2]) {
      const odds = craftOdds(s.hero, 'helm', work), best = toBeat(s.hero, 'helm').base, got = {}, key = (r, short) => (short ? 'short' : r); let sum = 0, won = 0;
      for (let i = 0; i < N; i++) { s.hero.stats.crafts = i; const p = craftPiece(s, 'helm', work), k = key(p.rarity, p.base <= best); got[k] = (got[k] ?? 0) + 1; if (p.base > best) { sum += p.base; won += 1; } luckier &&= !work || p.base > best || craftPiece(s, 'helm', work - 1).base <= best; }
      close &&= odds.every((o) => Math.abs((got[key(o.rarity, o.short)] ?? 0) / N - o.p) < 0.02) && Math.abs(sum / won / craftMean(s.hero, 'helm', work) - 1) < 0.02;
      means.push(craftMean(s.hero, 'helm', work));
    }
    s.hero.stats.crafts = 0;
    const cost = [0, 1, 2].map((w) => [craftGold(s.hero, 'helm', w), craftDust(s.hero, 'helm', w)]);
    check(close && luckier && means[0] < means[1] && means[1] < means[2], `the chances and the average on the card are what ${fmt(N)} rolls give, at each level of work (${means.map((x) => Math.round(x)).join(', ')} base power on average when it beats a best of ${toBeat(s.hero, 'helm').base}); on the same luck, spending more never falls short where less would not`);
    check(cost[1][0] === cost[0][0] * 2 && cost[2][1] === cost[0][1] * 4 && cost[0][0] === townPrice(s.hero, CRAFT.hours[2]) && cost[0][1] === CRAFT.dust[2], `fine work costs twice plain work, a masterwork four times (${cost.map(([g, d]) => `${fmt(g)} gold and ${d} dust`).join('; ')})`);
    const t = smithy(45, 2, 0.5, 42050); t.hero.race = 'tiefling'; t.hero.keep.runeworks = 10;
    check(Math.abs(craftGold(t.hero, 'helm', 0) / cost[0][0] - DISCOUNT.tiefling) < 0.01 && craftDust(t.hero, 'helm', 0) === cost[0][1], 'a Tiefling pays 10% less gold; the Runeworks takes nothing off the dust, which is the enchanter\'s alone');
  }

  // one a day, from the hero's own days; the game's dice untouched; paid, counted and told
  {
    const s = luck(smithy(30, 2, 0.5, 42060), 'boots', 1, true), h = s.hero, rng = s.rng, gold = h.gold, dust = h.dust, price = [craftGold(h, 'boots', 1), craftDust(h, 'boots', 1)], mark = toBeat(h, 'boots').base;
    const young = smithy(9), first = canCraft(s), ev = craft(s, 'boots', 1), told = act(s, ev), made = ev[0].item;
    check(craftWaits(young) === 'level' && craft(young, 'boots', 0).length === 0 && !canCraft(young) && first && ev.length === 1 && s.rng === rng && h.gold === gold - price[0] && h.dust === dust - price[1] && h.stats.craft === price[0] && h.stats.craftDust === price[1] && h.stats.crafts === 1,
      'from level 10; a craft takes the gold and dust shown, is counted, and rolls none of the game\'s dice');
    check(h.best.boots.base === made.base && made.base > mark && h.gear.boots.id === made.id && h.bag.some((i) => i.name === 'Old Piece') && s.chronicle.some((l) => l.text === `The smith made ${h.name.split(' ')[0]} ${aPiece(made)}, better than any they had found (${fmt(price[0])} gold, ${fmt(price[1])} dust).`) && told.length >= 1,
      'stronger already, it goes on; it is the new piece to beat; the Chronicle tells it');
    const again = craft(s, 'helm', 0).length, until = nextMidnight(s.clock, s.tz);
    catchUp(s, until - 1000); const late = craftWaits(s); catchUp(s, until + 1000);
    check(again === 0 && late === 'today' && craftWaits(s) === null && canCraft(s), 'one a day, whatever the slot, and a new day begins at midnight');
    const fail = [['gold', { gold: 0 }], ['dust', { dust: 0 }]].every(([why, x]) => { const p = smithy(); Object.assign(p.hero, x); return craftBlocked(p, 'helm', 0) === why && craft(p, 'helm', 0).length === 0 && !canCraft(p) && p.hero.stats.crafts === 0; });
    const run = smithy(30); act(run, startRun(run, 'ashen_crypt')); const sealed = smithy(); sealed.hero.gear.helm.sealed = 'chest';
    check(fail && craftBlocked(run, 'helm', 0) === 'run' && craft(run, 'helm', 0).length === 0 && craftBlocked(sealed, 'helm', 0) === 'sealed' && craft(sealed, 'helm', 0).length === 0 && craft(sealed, 'nose', 0).length === 0 && craft(sealed, 'boots', 7).length === 0,
      'nothing without the gold and the dust, in a run, or where a find waits to be opened');
  }

  // a craft that falls short: paid for all the same, no better than the best found, which stays the piece to beat
  {
    const s = luck(smithy(30, 3, 0.5, 42065), 'helm', 0, false), h = s.hero, best = { ...h.best.helm }, gold = h.gold, cost = craftGold(h, 'helm', 0), old = h.gear.helm, ev = craft(s, 'helm', 0), made = ev[0].item; act(s, ev);
    const line = s.chronicle.find((l) => l.text.startsWith('The smith made'));
    check(!ev[0].beat && !ev[0].worn && h.gear.helm === old && h.bag.includes(made) && isDeepStrictEqual(h.best.helm, best) && h.gold === gold - cost && craftWaits(s) === 'today' && line.text.includes('but it fell short of the best they had found') && !line.hl && pickSound(ev)[0] === 'gear' && pickSound(ev)[1] === 0,
      `a craft that falls short (${made.base} base power against ${best.base}) costs the same and is the day's craft; the piece goes to the bag, the piece to beat stays, and the Chronicle says so plainly`);
    const spare = !waitsInBag(h, made) && outclassed(h).includes(made);
    const f = luck(smithy(30, 3, 0.5, 42066), 'helm', 0, false), g = f.hero; g.bag = Array.from({ length: BAG_SIZE }, (_, i) => ({ ...g.gear.helm, id: 9000 + i, base: 5000, power: 5000 }));
    const full = craft(f, 'helm', 0)[0], gone = full.scrapped?.id === full.item.id && full.dust > 0;
    const w = luck(smithy(30, 3, 0.5, 42067), 'helm', 0, false); w.hero.gear.helm = { ...w.hero.gear.helm, base: 1, power: 1 }; const on = craft(w, 'helm', 0)[0];
    check(spare && gone && !on.beat && on.worn && w.hero.gear.helm.id === on.item.id, 'the salvage buttons and a full bag may take it, as any piece no better than worn; stronger than what is worn, it goes on');
    const e = smithy(30); e.hero.best.helm = null; e.hero.gear.helm = null;
    check(craftChance(e.hero, 'helm', 0) > 1 - 1e-9 && craftOdds(e.hero, 'helm', 0).every((o) => !o.short), 'with nothing found for a slot yet there is nothing to beat, so any piece does');
  }

  // nothing carries over from the old piece: it keeps its upgrades and property, and the new one waits in the bag, safe, until it is put on
  {
    const s = smithy(30, 2, 0.9, 42070), h = s.hero, old = h.gear.boots; let i = 0;
    Object.assign(old, { up: 5, power: upPower(old.base, 5) }); h.gear.relic.prop = 'gold';
    for (; i < 200; i++) { h.stats.crafts = i; const p = craftPiece(s, 'boots', 0); if (p.base > old.base && p.power <= old.power) break; }
    act(s, craft(s, 'boots', 0));
    const made = h.bag.find((x) => x.crafted), need = made && toPass(h, made, old);
    check(made && h.gear.boots === old && old.up === 5 && made.up === 0 && made.base > old.base && made.power <= old.power && atTop(made) > atTop(old), `weaker for now than the old +5 pair, the new boots wait in the bag at +0 (base ${made?.base} against ${old.base}; at +5 ${made && atTop(made)} against ${atTop(old)})`);
    const spare = outclassed(h).includes(made); h.bag.push(...Array.from({ length: BAG_SIZE - h.bag.length }, () => ({ ...old, id: ++h.nextItem, slot: 'cloak', kind: null, power: 5000, base: 5000 })));
    const got = takeDrop(h, { ...old, id: ++h.nextItem, slot: 'cloak', kind: null, power: 1, base: 1 }, -1);
    check(waitsInBag(h, made) && !spare && h.bag.includes(made) && got.scrapped && !got.scrapped.crafted, 'neither the salvage buttons nor a full bag takes it');
    h.bag = [made]; act(s, wear(s, made.id));
    const gold = h.gold; for (let k = 0; k < need.ups; k++) act(s, upgrade(s, 'boots'));
    check(h.gear.boots.id === made.id && gold - h.gold === need.gold && h.gear.boots.power > old.power && (need.ups === 1 || upPower(made.base, need.ups - 1) <= old.power) && h.bag.some((x) => x.id === old.id && x.up === 5), `put on and upgraded, it passes the old pair after exactly the upgrades and gold the card says (${need.ups}, ${fmt(need.gold)} gold); the old pair keeps its +5`);
    check(waitsInBag(h, h.bag[0]) === false && outclassed(h).some((x) => x.id === old.id), 'and the old pair may then be salvaged like any other');
    h.gear.boots = null; h.bag = []; const mark = toBeat(h, 'boots').base; h.stats.crafts = 7; catchUp(s, s.clock + 2 * days);
    check(toBeat(h, 'boots').base >= mark && craftOdds(h, 'boots', 0).every((o) => o.short || o.lo > mark), 'the piece to beat is remembered when it is sold or lost');
  }

  // the vows
  {
    const s = smithy(30), h = s.hero; h.vows = ['plain_blade', 'empty_purse'].map((id) => ({ id, state: null, level: 0 }));
    const warned = breaks(h, 'craft'); act(s, craft(s, 'helm', 0));
    const f = smithy(30); f.hero.vows = [{ id: 'first_blade', state: null, level: 0 }]; const quiet = breaks(f.hero, 'craft'), blade = f.hero.gear.weapon; act(f, craft(f, 'weapon', 2));
    check(isDeepStrictEqual([...warned].sort(), ['empty_purse', 'plain_blade']) && h.vows.every((v) => v.state === 'broken') && quiet.length === 0 && f.hero.gear.weapon === blade && f.hero.bag.some((i) => i.crafted) && f.hero.vows[0].state === null,
      'a craft breaks the Plain Blade and the Empty Purse, asked first; under the First Blade a crafted weapon waits in the bag and the vow stands');
  }

  // time, the save string, evolving and the rite
  {
    const a = smithy(30, 2, 0.5, 42080); a.tz = null; act(a, craft(a, 'cloak', 2));
    const b = structuredClone(a), c = importSave(exportSave(a)), until = a.clock + 2 * HOUR;
    catchUp(a, until); catchUp(c, until); while (b.clock < until) catchUp(b, b.clock + 1000);
    check(isDeepStrictEqual(toStored(a), toStored(b)) && isDeepStrictEqual(toStored(a), toStored(c)) && unlisted(toStored(a)).length === 0 && a.hero.best.cloak.base > 0 && a.hero.stats.crafts === 1, 'after a craft, one call equals a second at a time, and the save string keeps the piece, the best found and the day');
    const x = structuredClone(a), y = structuredClone(a); y.hero.best = Object.fromEntries(slots.map((id) => [id, { name: 'A', rarity: 4, base: 999 }])); Object.assign(y.hero.stats, { crafts: 50, craft: 9, craftDust: 9 });
    check([...RUNS, ...WORLD_RUNS].every((d) => clearChance(x.hero, d) === clearChance(y.hero, d)) && arenaPower(x.hero) === arenaPower(y.hero), 'the best found and the crafts made change no chance by themselves: only the piece worn does');
    const words = Object.values(CRAFT_TEXT).every((t) => !/undefined|\s{2}/.test(t)) && CRAFT.work.length === 3 && CRAFT.hours.length === 5 && CRAFT.dust.length === 5;
    const next = fresh('human', 'squire', 42090); check(words && slots.every((id) => next.hero.best[id]?.base === (next.hero.gear[id]?.base ?? undefined)) && next.hero.stats.crafts === 0 && next.hero.craftDay === 0, 'a new hero starts with only their own kit to beat');
  }

  // a player who crafts, and one who does not
  {
    const s = crafter(fresh('dwarf', 'scout', 42100)); s.tz = 0; let kept = true, times = 0, won = 0;
    for (let i = 0; i < 24; i++) {
      const best = structuredClone(s.hero.best), n = s.hero.stats.crafts; visit(s, s.clock + 12 * HOUR, null, (sv, at) => catchUp(sv, at));
      if (s.hero.stats.crafts > n) { times += s.hero.stats.crafts - n; const { beat } = craftsOf(s).at(-1), p = [...Object.values(s.hero.gear), ...s.hero.bag].find((x) => x?.crafted && x.at === s.clock); won += beat; kept &&= s.hero.stats.crafts === n + 1 && (!p || !beat || p.base > (best[p.slot]?.base ?? 0)); }
    }
    check(kept && times >= 3 && times <= 12 && unlisted(toStored(s)).length === 0, `twelve days of a player who crafts: ${times} pieces, never more than one a day, ${won} of them better than the best found before it`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n43. The UI pass');
{
  // "Salvage all": by power now and by base power
  const s = migrate(JSON.parse(readFileSync(new URL('./fixtures/save-v25.json', import.meta.url), 'utf8'))), h = s.hero;
  catchUp(s, s.clock + 9 * HOUR);
  const out = outclassed(h), kept = h.bag.filter((i) => !out.includes(i));
  check(out.length > 0 && out.every((i) => i.base <= h.gear[i.slot].base && i.power <= h.gear[i.slot].power) && kept.some((i) => h.gear[i.slot] && i.base > h.gear[i.slot].base && i.power <= h.gear[i.slot].power),
    `"Salvage all" takes ${out.length} of ${h.bag.length} pieces, and none with better base power than what is worn, though the smith's upgrades make the worn one stronger now`);

  // what waits, and the dots
  const calm = fresh('human', 'squire', 43001);
  check(isDeepStrictEqual(tabDots(calm), { map: '', hero: '' }), 'a new hero questing with nothing waiting: no dot on any tab');
  const busy = fresh('human', 'squire', 43002); catchUp(busy, NIGHT + 9 * HOUR);
  const w = waitingOn(busy), dots = tabDots(busy);
  check(busy.activity.kind === 'camp' && /at camp/.test(dots.map) && w.points > 0 && w.sealed > 0 && /skill points? to spend/.test(dots.hero) && /finds? to open/.test(dots.hero) && w.road === busy.hero.road.length,
    `back after a night: the Map's dot says "${dots.map}", the Hero's "${dots.hero}"`);
  const inRun = structuredClone(busy); inRun.activity.kind = 'run';
  check(!/skill|class/.test(tabDots(inRun).hero) && !/road|camp/.test(tabDots(inRun).map), 'in a run no dot asks for what must wait until it is over');
  const before = structuredClone(busy); waitingOn(busy); tabDots(busy); outclassed(busy.hero);
  check(isDeepStrictEqual(before, busy), 'reading what waits changes nothing in the save, dice included');

  // the cards: Back closes the top one as Escape does, so each must answer Escape
  const ui = new URL('../js/ui/', import.meta.url);
  const deaf = readdirSync(ui).filter((f) => f.endsWith('.js') && f !== 'back.js').map((f) => [f, readFileSync(new URL(f, ui), 'utf8')])
    .flatMap(([f, t]) => { const cards = t.split(/className: [`']overlay\b/).length - 1, ears = t.split("'Escape'").length - 1; return cards > ears ? [`${f} (${cards} cards, ${ears} answer)`] : []; });
  check(!deaf.length, `every card over the game answers Escape, so the phone's Back button closes it${deaf.length ? `: not ${deaf.join(', ')}` : ''}`);
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), sheets = [...page.matchAll(/href="(css\/[^"]+)"/g)].map((m) => m[1]);
  check(sheets.at(-1) === 'css/wide.css' && sheets.every((f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').length > 0), 'the sideways and computer layout is loaded last, over the phone\'s own');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n44. What an achievement is made of: the parts done and still to do');
{
  const made = ACHIEVEMENTS.filter((a) => partsOf(fresh('human', 'squire', 44000), a)), byOf = Object.fromEntries(made.map((a) => [a.of, a]));
  check(isDeepStrictEqual(made.map((a) => a.id).sort(), ['every_page', 'every_road', 'every_tale', 'every_word_kept', 'full_cabinet', 'full_guild', 'matched', 'road_wise', 'the_builder', 'top_of_the_ladder']),
    `${made.length} achievements are made of named parts, and the rest are plain counts: ${made.map((a) => a.name).join(', ')}`);
  // Whether an achievement's parts say what its count says. A place on the road, a page and a region hold several each, told in the note.
  const first = (p) => Number(p.note.match(/^\d+/)[0]), total = (ps, f) => ps.reduce((n, p) => n + f(p), 0);
  const agrees = (s, a) => {
    const { done, left } = partsOf(s, a), all = [...done, ...left], n = COUNTS[a.of](s);
    if (all.some((p) => !p.name || /undefined|null|NaN|\{/.test(p.name + p.note)) || (left.length === 0) !== (n >= a.need)) return false;
    if (a.of === 'encounters') return total(all, first) === n && all.length === ZONES.length + 1;
    if (a.of === 'page') return total(all, first) === total(Object.values(bookCounts(s.book)), ([x]) => x) && all.length === 5;
    if (a.of === 'treasures') return done.length === n && total(left, first) === TREASURES.length - n;
    return done.length === n && all.length === a.need;
  };
  // no secret told: a World Boss not felled, a treasure not dug up
  const quiet = (s) => { const t = JSON.stringify(made.map((a) => partsOf(s, a))).toLowerCase(), told = (name) => t.includes(JSON.stringify(name).slice(1, -1).toLowerCase());
    return BOSSES.every((b) => told(b.name) === s.beaten.includes(`wb_${b.id}`)) && TREASURES.every((x) => told(x.name) === s.cabinet.some((y) => y.id === x.id)); };
  const olds = readdirSync(new URL('./fixtures/', import.meta.url)).filter((f) => f.endsWith('.json')).map((f) => migrate(JSON.parse(readFileSync(new URL(`./fixtures/${f}`, import.meta.url), 'utf8'))));
  check(olds.length >= 25 && olds.every((s) => quiet(s) && made.every((a) => agrees(s, a))), `in every one of the ${olds.length} older saves the parts done are exactly the count, and nothing unmet is named`);

  // one of each, part done
  const s = structuredClone(olds.find((x) => x.hall.length >= 2)), h = s.hero, [l1, l2] = s.hall;
  Object.assign(l1, { cls: 'paladin', arc: 'footprints' }); Object.assign(l2, { cls: 'berserker', arc: 'footprints' }); s.hall = [l1, l2];
  Object.assign(h, { cls: 'ranger', arc: 'second_bell', chapters: 4, hired: ['osric', 'nell'] });
  s.beaten = [...new Set([...s.beaten, WORLD_RUNS[0].id])]; s.cabinet = [{ id: 'good_spoon', by: l1.name, at: s.clock, level: 30 }];
  l1.vows = [{ id: 'solitude', state: 'kept', level: 0 }, { id: 'untaught', state: 'broken', level: 9 }]; l2.vows = []; h.vows = [{ id: 'one_try', state: '', level: 0 }];
  h.keep = { ...h.keep, yard: 10, chapel: 4 }; h.sigils = { rimelock: ['helm', 'boots', 'gloves'], tidebell: ['helm'] }; h.carry = { helm: 'rimelock', armour: '', gloves: '', boots: 'rimelock' };
  const before = structuredClone(s), of = (k) => partsOf(s, byOf[k]), note = (k, name) => [...of(k).done, ...of(k).left].find((p) => p.name === name)?.note;
  check(made.every((a) => agrees(s, a)) && quiet(s), 'the same for a save part of the way along each');
  check(isDeepStrictEqual(of('classes').done.map((p) => p.name), ['Knight', 'Paladin', 'Berserker', 'Ranger']) && of('classes').left.length === 14 && note('classes', 'Knight') === `by ${l1.name}` &&
    note('classes', 'Dragoon') === 'from Knight, at level 40' && note('classes', 'Thief') === 'from Scout, at level 20', `Every Road: ${of('classes').done.map((p) => p.name).join(', ')} done; the other 14 each with the class it comes from ("Dragoon, ${note('classes', 'Dragoon')}")`);
  check(note('arcs', 'The Footprints North') === `by ${l1.name}` && /is telling it: 4 of 10 chapters$/.test(note('arcs', 'The Second Bell')) && of('rungs').left[0].name === 'Rung 2' && of('rungs').left[0].note === 'in the Sunken Marsh' &&
    of('hired').done.length === 2 && note('buildings', 'The Chapel') === 'level 4 of 10' && note('vows', 'Solitude') === `by ${l1.name}` && of('vows').done.length === 1 && note('vows', 'The One Try') === `${h.name} is keeping it` &&
    of('matched').lead === 'Closest: the Rimelock set.' && note('matched', 'Gloves sigil') === 'drawn, not carried' && note('matched', 'Armour sigil') === 'not drawn yet',
    `the story being told, the rungs by their place alone ("${of('rungs').left[0].name}, ${of('rungs').left[0].note}"), a building's level, a vow kept, held or broken, and the set nearest to done`);
  check(isDeepStrictEqual(before, s), 'reading the parts changes nothing in the save, dice included');
}

console.log(failures ? `\n${failures} check(s) failed.` : '\nAll checks passed.');
process.exit(failures ? 1 : 0);
