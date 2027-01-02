# Realmwalker II: project rules for Claude Code

## What this is
An idle fantasy RPG for phones, set in the world of the first Realmwalker about fifteen years on. One hero
(plus one companion slot) quests while the player is away; the player comes back to see what happened, weighs
clear success chances ("72%, do I go?"), evolves the hero's class at levels 20 and 40, and builds goals that
outlive a hero (rebirth, the Hall of Legends, the Stronghold, the Bestiary). New in II: every bit of progress
shows on the sprite. A world map is the hub; dungeons, raids and the campaign are runs in stages.
Spec: the "Realmwalker II — Game Design Document" Claude Doc
(https://claude.ai/artifact/6qSX6W9QHuxkvmuenn3C9s). The spec wins over guesses.
The first Realmwalker (`C:\Users\Rob\OneDrive\Documents\Realmwalker\index.html`) is reference only: one
10,758-line file. Never copy its structure.

## Who you're working with
Rob is the game designer and does not write code.
- Explain what you built in plain language.
- End every phase with a short phone test checklist.
- Do not ask Rob to edit code. Terminal commands only when a phase's handoff needs them.
- Commit and push live to GitHub Pages whenever a piece of work is done and checked, without asking (Rob's
  standing permission, given 6 December 2026). Run `node tools/check.mjs` first.

## Hard constraints
- Multi-file static site for GitHub Pages, built the way Tavernborn
  (`C:\Users\Rob\OneDrive\Documents\GitHub\tavernborn`) is built.
- No build step, no CDN, no frameworks, no outside libraries. Plain HTML, CSS, and JavaScript ES modules.
- Mobile first. Touch targets at least 44 px. Test at 375 x 812 before saying a phase is done.
- ES modules do not load from `file://`. Test with `python tools/serve.py` (port 8801, no caching) or on Pages.
- Node is for dev-only tools in `tools/`. No npm packages.
- From the doc's "How it is built", for Phase 1 on: one pure simulation function that never touches the page,
  called once a second live and with the time away on opening (long gaps run activity by activity); seeded
  randomness stored in the save; the simulation returns events and the screens read them; all content in data
  files; every saved field listed in one place; saves versioned with a chain of upgrades; save string export
  and import; the simulator and the automatic checks of Realmwalker's hard rules from Phase 2.

## Architecture
The game (Phase 1), `index.html` + `js/main.js`. Game time takes one path, on the phone and in the checks:
`catchUp(save, now)` in `js/game.js` runs the simulation up to `now`, then writes the Chronicle from the events it
returned. `main.js` calls it once a second and once with the whole gap on opening; a player's action catches up
first, then acts. Nothing below `js/ui/` changes the save except through `js/actions.js`.
- `js/sim.js` `advance(save, seconds)`, the pure simulation: never touches the page, returns events. Questing pays
  whole XP and gold with the remainders kept (`xpAcc`, `goldAcc`), dates level-ups to the second, and does all its
  dice at the end of each two-minute step (`BEAT`): the drop roll, a story moment, moving on to a newly opened zone,
  a new task. At level 60 two zones open at once: the hero walks on to the Unmade Country, and the Gilded Ossuary
  (`moveOn: false`) is only told as opening. So a gap run in one call equals the same gap a second at a time (`tools/check.mjs` proves it).
  At eight hours the session ends and the hero makes camp; at camp the clock just moves. An outing is eight hours: a
  run or a rest comes first, then questing for whatever is left of them (`activity.secs` counts the whole outing).
  A run walks its rooms in order, each a set length, with its dice at the room's end (`endRoom`: the roll, Halfling
  luck, an injury, a drop, a blessing); the boss pays at the end (`clearRun`, `failRun`); two injuries start a rest
  on their own (`beginRest`); a rest heals every injury at its end (`endRest`). The run's approach (Cautious, Steady,
  Bold, kept in `activity.approach`) sets its rooms' length and its injuries. A run at an Ascended tier (`activity.tier`)
  is played as its harder copy. The Forgotten Beyond walks its places until a roll fails or its hidden length runs out
  (`activity.until`, 2 to 24 places, never shown), then comes back (`comeBack`: renown, and if whole the roll for a
  Mythic weapon). So a run in one call equals it a second at a time.
- `js/actions.js` the player's actions (begin a hero, quest in a zone, go into a run with an approach and a tier, rest, wear,
  sell, the temple: `tithe` heals at once, `halveRest` halves a rest, and from Phase 4 `evolve`: one of the two classes
  of the fork the hero has reached, never in a run; from step 3 `hire` at the Guild and `takeAlong`, free, never in a run; from
  step 4 `learn`, a skill point, and `respec`, the temple unbinding every skill, neither in a run; from Phase 5, step 2
  `salvage` from the bag for dust, `setSalvage` (auto-salvage) and `enchant`, the worn weapon or relic, never in a run; from
  step 3 the town, none in a run: `lookInShop` (rolls the shop's stock the first time it is looked at in a six-hour window),
  `buy`, `upgrade` and `reforge` at the smith, `drink` at the tavern; from the Sigils `drawSigil` at the enchanter, `carrySigil` and `carrySet`, none in a run),
  returning events like `advance`; `runBlocked` says why a run cannot start.
- `js/guild.js` the Adventurers' Guild and the companion slot (Phase 4, step 3), shared by the simulation, the screens, the
  checks and the simulator: the Guild open from level 5 (`guildOpen`), the next fee (`hireFee`), bond and its rank
  (`bondOf`, `rankFor`, `rankOf`, `toNextRank`), the companion in the slot for a run (`companionIn`: none in a chapter,
  where its story companion travels), what their role does there (`roleOf`: power, injuries, rests, a Delver's better
  finds), whose move is ready (`moverIn`), the role in words (`roleText`) and the companion a run card suggests
  (`suggestFor`: the one answering the first trait the class does not; none in a chapter or the Forgotten Beyond).
  In `js/sim.js` each room's time adds to the bond of the companion along (`together`, a `bond` event at a new rank),
  and the eight moves of bond rank 5 each fire at most once a run (`ready`, `moved`, a `move` event), none changing a roll.
- `js/skills.js` the skill trees (Phase 4, step 4), shared by the simulation, the screens, the checks and the simulator: the
  points (`pointsEarned`: a point every two levels for the tree of the class tier it was earned at, 9, 10, then 11 by 60 and
  on to 17 at 72; `ownPoints`, a tree's own, and `freeEarned`, the six of levels 62 to 72 that go into any tree of the line
  (`FREE_FROM`, Rob's option A); `ownLeft`, `freeLeft`, `pointsLeft`, `pointsToSpend`, `pointsWaiting` for a class not chosen yet), `learnBlocked` (the fork at rank
  3, the move at 5 points in its tree, the capstone at 10), `fxOf` (what a hero's skills add up to, over every tree of their
  line: passives, flags, the moves that roll again, `rerolls`, each with its tree's tier) and the words (`fxWords`,
  `branchNow`). Passives fold into `bonuses` (js/rules.js) and `skillRoom` (js/runs.js, power in a kind of room, a trait, the
  first room, the room after the first Fight; Kill Shot; Shadowmeld); the run card's chance counts every skill exactly
  (`clearFrom` tracks the moves still unused, then Halfling luck). In `js/sim.js` a failed roll tries the hero's moves in
  order, once a run each (`activity.cast`, a bit for each tree's tier), and the other moves and capstones act at their moment
  (a `cast` event): Vanish, Grab and Run, Infernal Contract, Raise the Fallen, Healing Prayer, Hidden Cache's find before the
  boss, Lockpick, Lucky Find, Sack's finds, Benediction and Divine Favour's blessings.
- `js/runs.js` the rules of runs, shared by the simulation, the run card, the checks and the simulator (no page, no
  clock, no dice): power, who answers which trait, each room's chance and the run's (`clearChance`, exact, with
  Halfling luck), surplus (speed, safety), injury chance and its floor, rest length, the run's length and pay,
  renown, and the boss as the game may tell it (`bossLabel`: veiled until beaten on this save); the approaches
  (`APPROACHES`: length and injury; a run's loot under each, `lootOf`); the temple's prices (`TITHE`, `bestZone`,
  `healPrice`, `halving`); the campaign's order (`canRun`, `nextChapter`, `chapterState`: done, next or later,
  `campaignDone`); the Ascended tiers (`ASCENDED`, Realmwalker's numbers; `ascend` makes a run's harder copy, with its
  deeper rooms and the level it pays as, `payLevel`; `runFor` and `playing` the run an event or the activity names, at its tier; `ascentsOf`, `tierOpen`,
  `canAscend`); the Forgotten Beyond (`isEndless`; `clearChance` averages its odds over every length; `mythicChance`).
- `js/chronicle.js` events to Chronicle lines (`record`, trimmed to 250, highlights kept longest) and the
  "While you were away" story (`awayStory`: moments and totals; each run in one line, a run still under way, and a fork
  reached and not yet chosen). Reaching a fork (`forkAt`) and evolving are highlights.
  A chapter's lines (`chapterLine`) tell its scenes as written and end with its last word. `data/story.js` holds the
  lines' wording.
- `js/save.js` the save: `FIELDS` lists every saved field (nothing else survives a load); `SAVE_VERSION` and the
  `UPGRADES` chain (version 5: `UPGRADES[1]` brings a version-1 save across, Phase 3 step 2: injuries, renown, bosses
  beaten; `UPGRADES[2]` a version-2 save, step 3: the approach, the temple's takings; `UPGRADES[3]` a version-3 save,
  step 4: the chapters told, `hero.chapters`, and a finished chapter's ending still to show, `hero.ending`;
  `UPGRADES[4]` a version-4 save, step 5: how far the hero has taken each dungeon and raid, `hero.ascents` (a boss
  already beaten opens that run's Ascended I), the run's tier, `activity.tier`, and an expedition's hidden length,
  `activity.until`; `UPGRADES[5]` a version-5 save, Phase 4 step 3: those hired, `hero.hired`, each one's bond in
  seconds, `hero.bond`, the one along, `hero.companion`, the Guild's takings, and a move used this run, `activity.moved`,
  all starting empty so the first hire is free; `UPGRADES[6]` a version-6 save, step 4: the skills learned, `hero.skills`,
  each branch's version, `hero.forks`, the moves used this run, `activity.cast`, and the temple's takings for unbinding, all
  empty, so every point earned waits to be spent (a skill outside the hero's line, a fork never picked or a tree with more
  spent than earned is tidied away on load); `UPGRADES[7]` a version-7 save, Phase 5 step 2: the dust, `hero.dust`, auto-salvage,
  `save.salvage`, up to Uncommon, each piece's property, `prop` (a relic already found takes one from its id, so the dice are
  untouched; weapons none), and the dust gained, pieces salvaged and dust spent; `UPGRADES[8]` a version-8 save, step 3: every
  piece as found (`base` its power, `up` 0, `reforged` false), no drinks (`hero.drinks`, seconds left of each), the shop not
  stocked (`save.shop`: its window and pieces), nothing spent in town (`stats.shop`, `smith`, `tavern`); `UPGRADES[9]` a
  version-9 save, step 4: every piece opened (`sealed` and `veil` null), the wardrobe holding the looks worn now
  (`hero.wardrobe`, the level-40 signature pieces among them), each slot showing what is worn (`hero.show`), no dust spent on
  looks (`stats.wardrobe`); `UPGRADES[10]` a version-10 save, step 5: no piece of a set (`set` null on every piece and veil;
  a set piece is a helm, armour, gloves or boots, Epic or Legendary, in a style, else tidied on load); `UPGRADES[11]` a version-11
  save, Phase 6 step 2: no time zone (`save.tz` null until the phone gives it), no decree (`hero.decree` ''), the Arena's counts
  (`stats.arenaRuns`, `arenaWins`, `arenaGold`, `arenaBest`) and the fight under way (`activity.fight`, `foe`, `word`) empty, and the
  Chronicle's kinds `arena` and `decree`; `UPGRADES[12]` a version-12 save, step 3: nothing waiting on the road (`hero.road` empty, an
  encounter the game does not know tidied away on load), no encounters dealt with (`stats.road`, `tolls`, `dares`), and the Chronicle's
  kind `encounter`; `UPGRADES[13]` a version-13 save, step 4: no rival met (`hero.rival`, `given` -1; a hero past level 5 meets
  theirs at the end of their next questing step), no duels (`stats.duels`, `duelWins`, `duelGold`), no duel under way
  (`activity.rival`, `duelFor`), the companion slot may hold `'rival'` (only when spared), and the Chronicle's kind `nemesis`;
  `UPGRADES[14]` a version-14 save, step 5: no rung felled (`hero.ladder` 0, `endless` 0), no World Boss fights (`stats.bossFights`,
  `felled`), and the Chronicle's kind `worldboss`; `UPGRADES[15]` a version-15 save, Phase 7 step 2: the Hall empty (`save.hall`, the
  legends, at most 200), no boons (`hero.boons`, each the times it was left), no look kept (`hero.kept`), no boons offered yet
  (`hero.offer`), no dungeons, raids or expeditions counted (`stats.dungeons`, `raids`, `beyond`, `longest`), a finished rival's weapon
  marked as the trophy it is (`trophy` on a piece), and the Chronicle's kind `legacy`; `UPGRADES[16]` a version-16 save, step 3: nothing
  built in the keep (`hero.keep`, each building's level, carried to each new hero as the boons are), no gold paid to it (`stats.keep`),
  and the Chronicle's kind `keep`; `UPGRADES[17]` a version-17 save, step 4: the Bestiary (`save.book`) and what was earned
  (`save.earned`) empty, then filled by `recall` from what the save remembers, the title renown brings (`hero.title` ''), the rests slept
  (`stats.rests`, about one for every five hours rested) and a legend's rival's defeats; `UPGRADES[18]` a version-18 save, step 5: the
  story each hero tells (`hero.arc`: the Footprints North, but a reborn hero who had not begun it again takes a later story picked from
  their id, no dice), the story drawn for the next hero (`hero.nextArc` ''), the later stories' climaxes beaten (`book.tales`); `UPGRADES[19]` a version-19 save, Phase 8 step 6: every legend on plain stone (`plinth` 0 on each in `save.hall`), no
  gold paid for plinths (`stats.plinths`); `UPGRADES[20]` a version-20 save, the Sigils: every set piece worn, in the bag or in the
  wardrobe has its sigil drawn free (`hero.sigils`), the worn ones carried (`hero.carry`), no dust spent on sigils (`stats.sigils`);
  `UPGRADES[21]` a version-21 save, the highest power: the living hero's (`hero.peak`) starts from their power now, a legend's (`peak`)
  is worked out from what the Hall kept and marked `peakLeast` (`recallPeaks` in `js/legacy.js`);
  `UPGRADES[22]` a version-23 save, the vows: none sworn (`vows` empty on the hero and on every legend); `UPGRADES[24]` a version-25 save, treasure
  maps: no map (`save.map` null), none finished (`save.maps`), an empty Cabinet (`save.cabinet`), nowhere to go back to after a dig (`activity.home`); `UPGRADES[25]` a version-26 save, crafting: the best found for each slot (`hero.best`,
  taken from what is worn and carried), no craft made (`hero.craftDay` 0, `stats.crafts`, `craft`, `craftDust`), no piece marked `crafted`;
  `tools/fixtures/save-v1.json` to `save-v25.json` are real saves of each that the checks load);
  `migrate` cleans any loaded save;
  `exportSave`/`importSave` the save string (`RW2.` + base64 JSON). Stored in localStorage under `realmwalker2.save`.
- `js/rng.js` the seeded dice (mulberry32), state in `save.rng`. `js/rules.js` the numbers (XP curve
  `100 x level^1.9`, each level past 60 costing more as in Realmwalker, step, session, bag, Chronicle sizes), the bonuses
  (`bonuses`: the race's, a starting class's perk until the hero evolves, an evolved class's run bonuses: power, speed,
  injury, rest, reward; from Phase 5, step 2, the properties of the worn weapon and relic, `propsOf`: XP, gold, finds, injury,
  rest, everywhere; from step 3 the tavern's drinks while they last, `drinkFx`: XP, finds, injury, rest) and the classes (`classAnswers`, `nextClasses`, `evolveOptions`: the fork open to this hero now,
  `lineOf`, `classBonusText`). `js/hero.js` creation, names, levels.
  `js/loot.js` drops (Realmwalker's rarity weights and power ranges, Mythic never; a relic found with a property), wearing,
  selling, the bag, salvage (`takeDrop` salvages a find no better than worn up to the auto-salvage rarity, a full bag its
  weakest; `salvageFromBag`), the enchanter (`enchantCost`, `enchantBlocked`, `enchantPiece`), `propWords`,
  `refit`/`refitGear` (evolving refits what is worn to the new class's family and style), and `mythicWeapon`, the only way
  a Mythic piece is made (the Forgotten Beyond). From step 3 every piece carries the power it was found with (`base`), the
  smith's upgrades (`up`, `upMark` " +3") and whether it was reforged; salvage pays a quarter more dust for each upgrade.
- `js/looks.js` sealed finds and the wardrobe (Phase 5, step 4), shared by the simulation, the actions, the screens, the checks
  and the simulator: how a find is wrapped (`wrapFor`: a bundle from questing, a chest from a run's rooms, a coffer from a boss
  or anything Legendary or better), look ids ("helm:3:plate", "cloak:sig:beastmaster"; `lookId`, `lookFrom`), what each slot
  draws (`drawnGear`: the wardrobe's look, else what is worn, a sealed piece showing its `veil`, the look the slot had before it
  came), `wornId`, `sealedSlots`, and the wardrobe (`keepLooks` after any action that shows a new look, `showCost`, `canShow`, a
  weapon only of the class's family, `showBlocked`, `showLook`, `tidyShow` on load and evolving). In `js/loot.js` `takeDrop`
  seals a find that goes on (`from` 'quest', 'room' or 'boss'; a piece bought is never sealed) and opens a sealed piece it
  replaces into the bag; `js/sim.js` says where each find came from; the actions `openFind` and `show` (allowed in a run: they
  change nothing but the look); the smith and the enchanter refuse a sealed piece ("Open it first."). No dice are rolled for
  any of it, so the simulation's results are unchanged.
- `js/sets.js` the sets in play (Phase 5, step 5), shared by the simulation, the screens, the checks and the simulator. Since the
  Sigils (after Phase 8) what is worn no longer counts: the Sigil Book (`hasSigil`, `sigilsDrawn`, `undrawn`, `sigilPrice`, `drawBlocked`,
  `piecesToDraw`, `setsDrawn`, `carriedOf`, `allCarried`) and the sigils carried of each set (`setsCarried`, `setCount`), the traits answered by two (`setAnswers`,
  `setAnswering`), the role of four at a rank-1 companion's strength (`setRole`; `roleOf` in `js/guild.js` takes the stronger of it
  and the companion's), the words (`setName`, `setRoleWords`, `setLine`). `answers` in `js/runs.js` counts a set's answer after the
  companion's ('set'; in a chapter before the escort's), never twice; `suggestFor` counts it as answered. Four pieces also add
  `SET_HOME_POWER` (+2%) power in the set's own run and its Ascended tiers (`setHome`, counted in `runPower`; Rob's option C after
  Phase 5). In `js/sim.js` a cleared
  run's boss's first find is a set piece with `SET_CHANCE` (`setPiece` in `js/loot.js`: Epic at least, Legendary at an Ascended
  tier); `takeDrop` never auto-salvages one, a full bag salvages its weakest piece of no set first. Look ids of set pieces add the
  set ("helm:3:plate:rimelock").
- `js/town.js` the town's rules (Phase 5, step 3), shared by the actions, the screens, the checks and the simulator: every price
  in hours of the best open zone's gold (`goldHour`, `townPrice`, a Tiefling's 10% off, `discountOf`), the shop (`shopWindow`,
  `restockIn`, `shopFresh`, `stockShop`: four pieces from `rollDrop` with the rarity the better of two rolls, `shopPrice`), the
  smith (`upPower`, `upgradePrice`, `upgradeGain`, `upgradeBlocked`; `reforgeBase`, `reforgeGain`, `reforgePrice`,
  `reforgeBlocked`) and the tavern (`drinkPrice`, `drinkBlocked`, `drinksOn`). In `js/sim.js` the drinks wear off with the
  hero's time (questing, a run, a rest; never camp), and a questing step ends where one runs out (`drinkLeft`, `sip`), so a
  drink running out mid-step pays the same whether time runs a second at a time or all at once.
- `js/craft.js` crafting at the smith (after Phase 8; save version 26), shared by the action, the screens, the checks and the simulator; no page and
  never the game's dice (a craft's own, seeded by hero and crafts so far): the piece to beat (`toBeat`, from `hero.best`), the odds the card shows and the roll
  follows (`craftOdds`, a piece that falls short, `short`, first; `craftChance`, the chance to beat the best; `craftMean`, what it then comes to), the price (`craftGold`, `craftDust`), why not now (`craftWaits`: 'level', 'run', 'today'; `slotShut`: 'sealed',
  'top'; `craftBlocked`; `canCraft`, the dot), the piece (`craftPiece`), what the comparison says (`atTop`, a piece at +5; `toPass`, the upgrades and gold to
  pass what is worn). `CRAFT` and `CRAFT_TEXT` in `data/town.js` hold the numbers and words. In `js/loot.js` `noteBest` keeps the best found: **any new way
  a hero gets a piece must call it** (through `takeDrop` it does); `waitsInBag` keeps a crafted piece with more base than what is worn out of the
  salvage buttons and a full bag. `craft` in `js/actions.js`.
- Content: `data/zones.js` the four regions (`REGIONS`: the Old Realm, the Frostmarch, the Unmapped Vale, the
  Threshold, each with its story thread) and their fifteen zones (region, rates, backdrop, tasks, story moments),
  `data/loot.js` gear numbers and names (from Phase 5, step 2, the dust: `SALVAGE_DUST`, `AUTO_SALVAGE`, `TREASURE_DUST`; the
  properties: `PROP_IDS`, `PROP_SIZES`, `propSize`, `propText`; the enchanter's `ENCHANT_COST` and `ENCHANT_WAYS`), `data/town.js`
  (Phase 5, step 3: the shop's `SHOP`, the smith's `SMITH`, the tavern's `DRINKS` with their lines, `DISCOUNT`), `data/skills.js` the 21 skill trees (`TREES`: three branches each, a skill of five
  ranks whose ranks 1 and 2 give `base` and ranks 3 to 5 the version picked, `a` or `b`; the class's signature move; a
  level-40 tree's capstone; 96 skills; the effects' keys listed at its top; tools/skill-list.md is the list Rob read),
  `data/sets.js` the nineteen sets (Phase 5: each dungeon's and raid's, its word, trait, role and colours; `setLayers` draws a
  piece in any style, Epic or Legendary; `setPieceName`; from step 5 `SET_BY_RUN`, `SET_CHANCE`, `SET_ANSWER_AT`, `SET_ROLE_AT`), `data/heroes.js` race bonuses, starting classes, the evolved classes in play (`CLASS_PLAY`: each one's answers, run
  bonuses and blurb), name parts, `data/map.js`
  the world map's layout (a spot for each zone, the town and the keep; each region's outline, colour, name and
  padlock; the Ossuary's spur off the road; each run's small mark near its zone, `RUN_SPOTS`; 530 tall since the
  Old Realm was drawn taller to fit the dungeons) and each region's close-up (`CLOSE_UPS`: its height, a spot for each
  zone, run and place with the side its name goes, where the road comes in and goes out, and what is drawn on its land;
  `chapters`, where each campaign chapter's scroll goes, held clear of everything but the other chapters, since only
  the next one shows; the three far close-ups were drawn taller in step 5 to fit their runs: the Frostmarch 380, the
  Vale 340, the Threshold 420), `data/dungeons.js` the dungeons and raids of every region (`DUNGEONS`, `RAIDS`, `RUNS`
  with the chapters and the Beyond; the eight traits; each run's zone, level, length, drops, traits, difficulty and
  loot under Cautious and Bold set by the simulator, interior, rooms in order, the deeper rooms its Ascended tiers add
  (`deeper`, and `ascendTrait` for a one-trait run), the level each tier pays as (`paysLike`, set by the simulator), boss with its veil, and the foe met in a room of each trait; the
  Forgotten Beyond, `BEYOND`: its 24 places, a quarter of an hour each, its foes of every trait), `data/campaign.js`
  the campaign, the Footprints North (`CAST`: the seven people of the story, each drawn as a hero is; `CAMPAIGN`;
  `CHAPTERS`: ten runs of type `chapter`, each with its zone, level, length, drops, traits, difficulty and loot, who
  travels with the hero (`escort`), a blurb, its opening and ending as lines said by one of the cast or told, its
  scenes (rooms) with the line each tells, its climax (the boss, veiled until beaten) and its foes).
- Screens, `js/ui/`: `create.js` (look, class, name, live sprite; also loads a save string on a new device),
  `evolve.js` (Phase 4: the evolution card, the fork's two classes side by side, the hero drawn as each in refitted gear, what each answers,
  its bonuses and what it finds from then on; pick one, then confirm; "Not yet" leaves it waiting; a notice under the
  Map's top line and on the Hero tab opens it, "Choose", or says it waits until the run is over),
  `map.js` (the Map tab, the home screen, Phase 3: the line on what the hero is doing with "Quest again" at camp;
  the map drawn in SVG, Tavernborn's way, in two views, then the scene and the session's numbers. The world: the four
  regions along the road, fog and a padlock over regions not reached, each zone's dot and each run's small mark; an
  open region is one tap target that zooms into its close-up (Rob's option C), a fogged one opens its locked card. A
  close-up fills the map with one region (`CLOSE_UPS`): every zone, dungeon (a door), raid (a purple banner), the
  campaign's next chapter (a gold scroll, the only chapter on the map), the town and the keep a marker a fingertip can
  hit, with its name and a run's chance, each run and the chapter tied to its zone by a dotted track; a bar above the
  map says the region and has "World". The map opens on the hero's region and follows them
  from region to region until the player picks another. The hero's 64-pixel sprite stands on their zone's dot (or at a
  run's door) and walks the road when the zone changes. Tapping a zone slides up the region's card, in sections
  (Questing: the zones with their round dots; Campaign: the region's chapters, told ones to read again, the next one,
  later ones by number and level only; Dungeons and Raids: each with its chance); a run's marker or row opens the run
  card (`runCard`: the interior's strip, level, rooms and length, the chance, who answers which trait, the approach to
  pick, the rooms with the boss veiled, the pay, the risk, the Ascended tier to pick (Normal, I, II, III, each locked
  until the one before is cleared; the deeper rooms in gold), "Go in", and "Rest" when hurt; a chapter's is
  `chapterCard`, told as scenes and a climax, with "Set out"; the Forgotten Beyond's is `beyondCard`: its odds from the
  shortest to the longest expedition, the Mythic chance, the pay a place, "Set out"). The Beyond's marker is a rift
  (red, glowing) by the Unmade Country, and its section in the Threshold's card; while out there the line at the top
  counts places crossed and never says how many are left, and its box adds a "?" for the places still to come. The
  town's card holds the enchanter (from Phase 5, step 2) and the temple; after Phase 5 (Rob's ask) it is tabs, one place at
  a time: Shop, Blacksmith, Tavern, Enchanter, Temple (`TOWN_TABS`, each its mark over its name, no "The"), held at the top
  of the card as it scrolls under a line of the hero's gold and dust, kept up to date each second without redrawing; the
  card opens on the Shop and keeps the place picked while the game runs; it stays its full height so the tabs never jump.
  The line at the top has a big ticking clock of the time left (questing, the run, the
  rest; in the Forgotten Beyond the time out there), and the scene shows the same clock in its corner. Every row of a
  region card says what it pays at a glance (`payLine`): a zone its XP and gold an hour, a run or chapter its length for
  this hero and its XP and gold for one go with the approach last chosen, the Beyond each place's. The line at the top
  starts with the mark of what the hero is doing (a round dot in the region's colour, a door, a banner, a scroll or a
  rift). In a run the line at the top gives the room, the scene is the run's, and a box shows
  the rooms done and the chance to clear from here), `sheet.js` (that card: a strip of the zone's backdrop, the
  region's thread, its zones with "Quest here"), `temple.js` (the temple's offers, in the town's card and the hurt
  card: heal now, or rest half as long, each with its price; in the town's card also "Unbind all skills", two taps), `hero-tab.js` (also the hurt card with its rest, the
  temple, power and renown, the companion's card: who goes along, their role, bond and move, and the story card: chapters
  told, the next one, each told chapter to read again), `guild.js` (Phase 4, step 3: the Guild's card in the keep, the
  eight drawn at their bond rank with their trait, role, bond, move and "Hire" or "Take along"; `alongPart`, the run
  card's "Who goes along": the hired companions with this hero's chance with each, what the one along does there, the
  suggestion and "To the Guild"),
  `hero-tab.js` again (after Phase 4, Rob's asks): the stage as a paper doll, the hero in the middle with the seven slots
  framed around them, head to foot on the left, weapon, relic and cloak on the right, each tile the piece's own art and
  power in its rarity's colour, tapping one lights its row in Gear; a hero with the wolf drawn 3 times over to fit; the
  hero's name, power and renown; the fork and hurt cards; then four sub-tabs held at the top while they scroll: Gear,
  Skills (a dot while points wait), Companion and Record (the campaign, the numbers, the bonuses); `show(pane)`, which the
  Map's "Skills" uses. `gear.js`: each worn piece drawn on its own (the hero's look minus the look with that slot empty,
  cut to its pixels, `pieceArt`), `dollTile`, `gearRow`.
  `skills.js` (Phase 4, step 4: the Hero tab's skill card, a tree for each class of the hero's line, newest first, each
  branch with its rank pips, what it gives now and its next rank's "+1", at the fork its two versions as buttons, the move and
  capstone with "Learn" once open; the points to spend; a notice under the Map's top line, "Skills", when points wait and no
  fork does; the run cards name the hero's moves), `tale.js` (a chapter's scenes over the game, the wolf left out: the speaker's sprite facing the hero's in the zone's backdrop, the line
  beneath; its opening when the hero sets out, its ending the next time the player looks after it is told, the whole
  chapter when read again), `bag.js` (Phase 5, step 2: the dust, each piece's Wear, Salvage and Sell, salvaging or selling
  all no better than worn, the auto-salvage picker; from step 4 the wardrobe), `reveal.js` (Phase 5, step 4: opening sealed finds
  one at a time; `gear.js`'s `lookArt` draws any look on its own, `WRAP_NAME` names the wrappings), `enchanter.js` (the town's card: the worn weapon and relic, Inscribe,
  Reroll, Choose with the five as buttons, each priced in dust), `town.js` (Phase 5, step 3: the town's card's Shop, its
  pieces against what is worn with "Buy"; the Blacksmith, each worn piece's "Upgrade" and at +5 "Reforge"; the Tavern, the four
  drinks with "Drink" or the time left; "A Tiefling pays 10% less here."; `townKey`, what redraws the card; the Smith tab's Upgrade | Craft switch,
  `smithCard`), `craft.js` (`craftPane`: the seven slots as tiles, the piece to beat, the three levels of work; `showCraft`: the piece off the anvil beside the old
  one, base power, power now and at +5, with "Wear it" when it waits in the bag),
  `arena.js` (Phase 6, step 2: the town's sixth tab, Arena, with Arena power, the first fight's chance, a run worked out and "Step
  onto the sand"; the herald Pim Corwell at the top of the town's card reading the decree, `heraldPart`; the decree's strip under the
  Map's top line, `decreeStrip`, which opens the town's card; `ARENA_RUN`, the Arena drawn as a run on its sand for
  `run-scene.js`, a champion in the red cape; the Blacksmith's tab says "Smith" so six tabs fit),
  `road.js` (Phase 6, step 3: the encounter card, one waiting at a time: the zone's backdrop with the hero at a fork in the road by
  a signpost, the title and words, "Go on", "Take it" with what it is, or the two doors with the toll, the risk and the pay, and the
  warning; after a choice the Chronicle's lines for it, then "Next" or "Done"; in a run or on the sand it says it waits; opened from
  the notice under the Map's top line, "{n} things happened on the road." with "See", and from the away card),
  `rival.js` (Phase 6, step 4: the meeting, a scene card of the rival facing the hero in the zone's backdrop, shown once over the game
  the next time the player looks, `showRivalMet`; the rival's card on the map, `rivalCard`: their portrait, name, class, defeats as
  ten red pips, story, the duel's chance, power, length and pay, "Duel", or the time until they are back, or the choice;
  the choice after the Reckoning, `showRivalChoice`: the rival on their knees, the two doors with what each brings, "Later", then the
  Chronicle's lines and "Done"; `duelRun`, the duel drawn as a run of one foe in the rival's zone for `run-scene.js`, the rival drawn as
  a hero is; `rivalPortrait`, `rivalPips`. The rival stands on the map where last seen, in that region's close-up (`CLOSE_UPS`
  `rivals`, a spot by each zone), their given name under them in red, dimmed while away, gone once the rivalry is settled; a spared
  rival is a companion in the Guild's card, the run cards' "Who goes along" and the Hero tab, walking beside the hero),
  `chronicle-tab.js` (from Phase 7, step 2, the Legacy tab's fourth sub-tab), `rite.js` (Phase 7, step 2: the notice that the hero may
  retire, `riteNote`, under the Map's top line and on the Hero tab, or why it waits; the rite's card, `showRite`: what stays and what
  starts over, "This cannot be undone.", the three boons offered, one look from the wardrobe or none, the gold left; then the creation
  screen as "A new hero" with the line of what was left, `fromLine`, whose "Not yet" goes back to the old hero), `legacy-tab.js` (Phase 7,
  step 2: the Legacy tab in the Chronicle tab's place, sub-tabs Hall, Bestiary, Achievements and Chronicle; the Hall, each legend alone on
  a plinth with the plaque (crest, name and title, race and class, level and renown); the glass case; a legend's page, `showLegend`: the
  figure, crest, class line, the story told, the dates, who went along, the boon, the rival's end, the record and up to 30 deeds;
  Bestiary and Achievements from step 4), `settings.js` (save now, save string out and in, the last catch-up's time, start over),
  `away.js` (While you were away), `scene.js` (the backdrop, day and night from the device's clock, the hero walking
  or at camp, or sitting by the fire to rest; `stillScene` for the card's strip; from Phase 8, step 5 the zone's weather over it), `weather.js` (Phase 8, step 5: the
  weather's kinds drawn as tiles of drops in SVG, `KINDS`, `WEATHER_KINDS`; `weatherNow` picks a zone's from its list, `weather` in
  `data/zones.js`, by the phone's clock in three-hour windows, no dice; `setWeather`), `run-scene.js` (a run's interior
  with the hero facing the room's foe, both drawn 3 times over, each figure's canvas 192 sprite pixels wide and the
  scene's height so no swing is cut off at its edge; a trap, a chest or a shrine in rooms without one, and the chests and coffers
  carried, in `prop-px.js`'s pixel art; a
  chapter and the Forgotten Beyond are played outdoors, in their zone's own backdrop; `stillRun` for the run card's
  strip), `foes.js` (every foe the game draws in code: a dragon, `form`, by `dragon-px.js`, every other but the people by
  `monster-px.js`, `drawnAs` says which; `foeCanvas` three times over with its shadow on the ground, `foeBitmap` one to one
  without it, for the Bestiary and an animal beside an LPC figure, the Beastmaster's wolf; the people still in Tavernborn's
  pixel-art maps, in any colours and size, and `firstCanvas` any foe in its map, the lab's "As first drawn"),
  `dragon-px.js` (after the Sigils, in the game since Rob passed them: the dragons redrawn in the keep's pixel-art manner at the
  heroes' scale, `dragonPixels(spec)`, `paintDragon(canvas, spec, ground)`, `dragonCanvas(spec, scale)`, each by its body, `form`:
  dragon, wyvern, drake or wyrm, its `detail`: fire, scars, rope or embers, and its `size`; the dragon foes in `data/` carry these),
  `px-kit.js` (the pixel-art kit the dragons and the other monsters share, moved out of `dragon-px.js` with every dragon the same
  pixel for pixel: curves, tubes, ellipses and lumps lit from the upper left; `Drawing`, parts laid one over another with a line
  and a cast shadow where they overlap; `pixelsOf`, the dark outline and the ground shadow; `paintPixels`, `pixelCanvas`),
  `monster-px.js` (after the dragons, in the game since Rob passed them: every other non-human foe the game draws in
  code, redrawn the same way, `monsterPixels(spec)`, `paintMonster`, `monsterCanvas(spec, scale)`; each first drawing's `shape` a
  body of its own, `formOf`: beast a wolf, critter rats, bird a crow, spider, flame, eye, small goblins, big a giant, tree a
  walking tree, blob an ooze; in the foe's own colours, a boss as much larger as its first drawing was, `sizeOf`),
  `prop-px.js` (with them: a Treasure room's chest, a Trap room's spikes and stone, a Shrine room's pedestal, and the finds'
  wrappings, the bundle, the small chest and the coffer, drawn by `run-scene.js`, `reveal.js` and a sealed slot in `gear.js`;
  `propPixels(id)`, `propCanvas(id, scale)`, `PROP_LOOKS`),
  `dom.js` (also `gearKey`; `attackOf`, the attack the weapon held plays, the class's own with its signature weapon;
  `noPet`, a look without the wolf, for the map's walker; `PET_REACH`, the stage the wolf needs: the Hero tab and a run widen theirs;
  `partnerOf`, who walks beside the hero: a chapter's story companion, else the companion along at their bond rank; `castLook`), `icons.js` (also each kind's mark: `markOf`, `KMARK`, the chapter's scroll, the Beyond's rift).
- `css/runs.css` the run interiors (six templates: crypt, cave, fortress, chapel, fire and, from step 5, the ice vault;
  each run in its own colours with one feature of its own: the raids' banners, chandelier and altar, and from step 5
  the Vault's cells, the resin, the frost, the ink, the mirror, the crag, the throne, the aurora, the orrery and the
  watchfires), the trap, chest and shrine, the run card's pieces, the approach and tier pickers, the temple, the
  chapters' rows and the Beyond's.
- `css/game.css` the game's layout, `css/map.css` the map, its two views, the zoom between them and its cards,
  `css/backdrops.css` the zone backdrops drawn
  in CSS gradients (Tavernborn's way: three tiles sliding, nothing to download) and the campfire. Every zone has its
  own drawing (the eight past the Old Realm were drawn in Phase 3: the Pale Road's Vault door and waymarkers,
  Hollowpine's close pines and needle floor, the Rime Barrows' frosted mounds, the Margins coloured on one side and
  only inked on the other, Stillwater's mirror lake, the Shattered Peaks' split summits, the Threshold Watch's tower
  and the seal's glow, the Unmade Country half drawn). Against black flashes (Rob saw
  them on his phone): each tile slides as its own layer, one screen wide and only as tall as its sky or ground
  (Tavernborn slides one track three screens wide), tiles and the horizon overlap by a pixel, and the scene behind
  them is painted in the zone's own sky and ground colours (`--sky1` to `--soil2`), never the dark base colour.

The sprite lab (Phase 0, and Phase 4 step 1), still working: `sprite-lab.html` + `js/ui/sprite-lab.js`. Its state is
kept in localStorage under `realmwalker2.spriteLab.v1`. Settings links to it. Pages: Hero (race, looks and the class,
by tree), Gear, Rarities, Races, Halfling, Evolution (a tree at a time: the starting class and its two level-20 classes,
each level-20 class's two level-40 classes side by side), Companions (the
eight at bond ranks 1, 3 and 5), Sets (Phase 5: one set in all four styles, Epic beside Legendary, or every set in one
style), Foes, Dragons (after the Sigils: the six dragons the game draws in code, redrawn in pixel art at the heroes' scale, each in
its run's scene facing the hero, with "As first drawn" for the drawing the game used before), Monsters (after the dragons:
every other monster the game draws in code redrawn the same way, a kind at a time, the first in its run facing the hero and every
look of the kind as a tile to pick; Rooms and finds: the things in a Treasure, Trap and Shrine room, the finds' wrappings and the
Beastmaster's wolf at heel; "As first drawn" the drawings the game used before), Legacy (Phase 7, step 1: the crests of the 21 classes in any race and every race in one class; the keep in
pixel art, with each building's level picked and every building at once, the map's keep at its four stages, and each building
at its four stages; the Hall of Legends, four example legends alone on plinths with a plaque with the crest; the glass case),
Stories (Phase 7, step 1: an arc at a time, its people drawn as heroes and each chapter's climax with its place, escort, outline
and veil), Credits.
- Rebirth and the Hall (Phase 7, step 2): `data/legacy.js` (the six `BOONS`, `BOON_OFFER`, `INHERIT`, `DEEDS`, `HALL_MAX`, the renown
  titles `RENOWN_TITLES`, the rite's words `RITE` and the Hall's `HALL`); `js/boons.js` (what the boons left add up to, a repeat worth half
  the last, `boonSize`, `boonFx`, folded into `bonuses` in `js/rules.js` and into `arenaPower` and `arenaInjury` in `js/arena.js`; its own
  file so the rules can read it without a loop of imports; `boonEffect`, `boonOfferText`, `boonList`); `js/legacy.js` (`renownTitle`,
  `retireBlocked`: the story not told, a run, the sand or a duel; `offerBoons`, three with the save's dice the first time the rite opens,
  kept in `hero.offer`; `inheritance`; `deedsOf`, the Chronicle's highlights of this hero's life, a level only every tenth, spread to 30;
  `rivalEnd`; `caseOf`, the Mythic and trophy weapons carried; `legendOf`, the record kept in the Hall; from Phase 8, step 6 the plinths:
  `legendById`, `nextPlinth`, `plinthBlocked`; the highest power, `peakOf`, `notePeak`, `recallPeaks`). In `js/actions.js` `openRite` and
  `rebirth` (sealed finds opened, the legend written, the new hero made with the boons left before and the new one, the Guild's hires at
  bond nothing, a tenth of the gold up to 500, the look kept in the wardrobe and shown free (`hero.kept`, `showCost` in `js/looks.js`; a
  weapon look waits for a class of its family, shown on evolving), the shop restocked, questing in Millbrook Fields; `save.beaten`,
  `save.hall` and settings stay). `js/sim.js` counts dungeons and raids cleared and expeditions back (for the legend's record; no dice).
- The Stronghold (Phase 7, step 3): `js/stronghold.js` (`levelOf`, `keepTotal`, `keepFx`: the keep's multipliers, more XP, gold and finds,
  shorter rests, less dust at the enchanter, less at the temple, faster bond; `nextCost`, `buildBlocked`, the words `buildingWords`,
  `keepWords`), read by `bonuses` (js/rules.js), `templePrice` and `respecPrice` (js/runs.js), `enchantCost` (js/loot.js, given the hero)
  and the bond in `together` (js/sim.js); `build` in js/actions.js (at any time, a run included: it changes no chance); `data/stronghold.js`
  `KEEP_TEXT`, the words. `js/ui/stronghold.js`: the keep's picture at the top of the keep's card (`keepScene`, swiped sideways, opened on
  the tower), the seven buildings under the Guild (`buildingsPart`: each drawn at its stage, greyed before level 1, its level, what it
  gives, the next level and its price, "Build"), the Guild card's line `guildHallLine`, `keepKey`. On the map the keep is `keepMarkURL` at
  the stage the levels built in all reach (`keepMark` in js/ui/map.js). `tools/play.mjs` `building`: the simulated player builds only
  once nothing is left to buy for power (`powerLeft`), after the drinks, the cheapest next level first; `noKeep(save)` a player who
  never builds.
- The Bestiary, achievements and titles (Phase 7, step 4): `js/honours.js` (no page, clock or dice; read by no rule of power, pay or
  chance): `honour(save, events, from, all)` reads the events the game already returns, at the end of each fixed moment in `js/sim.js`
  and after each action in `act` (`js/game.js`), writes what they met into `save.book` and adds its own events (`achievement`,
  `titled`); `COUNTS`, what each achievement counts, across the legends in the Hall and the living hero; `progressOf`, `isEarned`,
  `bookCounts`, `bookPercent`, `rivalsMet`, `seePieces`, `recall` (a save from before version 18). `data/bestiary.js` the pages, their
  entries and words; `data/achievements.js` the 51 achievements (twelve for the vows, two for the treasures) and `TITLE_TEXT`. `titleOf(hero)` in `js/legacy.js` is the title shown
  (an achievement's, picked with `setTitle` in `js/actions.js`, else renown's). `js/ui/bestiary.js` (`mountBestiary`: six pages with
  their counts), `js/ui/achievements.js` (`mountAchievements`; `showTitles`, the picker the Hero tab's "Change" opens).
  `partsOf(save, a)` in `js/honours.js` names what an achievement is made of, done and still to do (see "What an achievement is made of"). The crest
  (`js/ui/crest.js`) and the title stand by the name in the header, on the Hero tab and on the Hall's plaques.
- The six stories (Phase 7, step 5): `data/stories.js` (`STORIES`, the Footprints North first; `STORY_BY_ID`; `STORY_RUNS`, the fifty later
  chapters, each a run in `RUN_BY_ID` but not `RUNS`, with `arc`, its story, and `spot`, the campaign chapter whose place on the map and
  numbers it takes; `castOf`), from `data/campaign.js`, `data/arcs.js` (people, outlines, climaxes) and `data/arc-words.js` (every
  line; `node tools/arc-words.mjs` checks them and writes `tools/phase7-words-2.md`). `storyOf(hero)`, `nextChapter`, `chapterState` and
  `campaignDone` in `js/runs.js` follow the hero's own story (`hero.arc`). `js/legacy.js`: `storiesOpen`, `everyStoryTold`, `drawStory`
  (with the save's dice the first time the rite opens, kept in `hero.nextArc`).
- Phase 7, step 1, first drawn for the lab: `js/ui/crest.js` (`crestSvg`: the shield, the race's colour,
  `RACE_COLORS`, the border by the class's level, `BORDERS`, each class's mark, `MARKS`), `js/ui/keep-px.js` (the Stronghold in pixel
  art, Rob's option A after the first keep looked like a picture book: `buildingCanvas(id, stage)` each building in the keep's
  courtyard at dusk, a frame, walls, roofed, then lived in; `keepSceneCanvas(levels)` the keep's tower in its courtyard with the
  seven round it, wider than a phone and swiped sideways, its own walls by the levels built in all, `keepStageOf`: a timber
  palisade round a lone tower, a stone wall and turrets from 14, towers at the wall's ends from 35, gold pennants and every window
  lit at 70; `keepMarkCanvas`, `keepMarkURL`, the map's small keep growing the same way),
  `data/stronghold.js` (`BUILDINGS`: each building's bonus `kind` and size a level `per`, its stages' words; `buildCost`, 2,500 x
  1.55 to the level; `stageOf`, `STAGES` 1, 4, 7, 10), `data/arcs.js` (`ARCS`: the five arcs, each its people, `cast`, drawn as
  CAST is, and ten chapters with title, escort, outline and climax, `boss`, its veil and its foe look; their words are in `data/arc-words.js`).
  `tools/phase7-words.md` part one holds every name and line of the phase.
- The Sigils (after Phase 8; `tools/sigils-plan.md`): `js/ui/sigils.js` the Sigil Book on the Hero tab's Gear (`sigilBook`: the four
  places, each tapped open to pick a drawn sigil or none, a row a set with "Carry the {Set} sigils", what the sets carried do;
  `carriedWords`, the Record's "Set:" line; `bookKey`); the enchanter's Sigils section (`js/ui/enchanter.js`); the Map's tile "{n} set
  pieces to draw" opening the town's card on the Enchanter (`toEnchanter` in `js/ui/map.js`, `app.enchanter`); the run card's set part
  with "Carry them". `tools/play.mjs` `collector(save)`, `drawAll`, `carryBest`: a player who draws every sigil found and carries the sets
  best for each run (the report's collectors; the typical player draws none).
- The vows (after Phase 8; `tools/vows-errands-maps-plan.md`): `data/vows.js` (the eleven `VOWS`, `VOWS_MOST`, every line, `VOW_TEXT`); `js/vows.js`
  (`breaks(hero, kind, x)`, the one list of what breaks which; `settleVows`, called first in `honour` in `js/honours.js`, reads the events the
  game returns, breaks what they break and, at `campaignDone`, keeps the rest; `refuses`, a find `takeDrop` leaves in the bag; `holds`,
  `vowsKept`, `vowsAllowed`, `canSwear`, `sworn`, `vowKey`, which redraws the cards); no page, clock or dice. `js/ui/seal.js`: each vow's wax seal
  (`sealSvg`), `vowLines` on the Hero tab, `waxed`, the dab of wax on a button that would break one, `askVow`, the card that asks. Every
  action a vow may forbid goes through `app.guard(kind, x, go, may)` in `js/main.js`: a new way to spend gold in Millbrook, wear, learn or go into a
  run needs its guard, its `waxed` button and its event in `kindOf`.
- Errands (step 3; save version 24): `js/errands.js` the rules (`sendBlocked`, `collectBlocked`, `newErrand`, `errandSlots`, `isAway`, `awayNow`, `backNow`, `errandsBack`, `OPEN_ERRANDS`, `errandShut`: why a
  rumour cannot be followed now); no page and never the game's dice (an errand's own, seeded by hero, companion and `hero.sent`). `hero.errands` holds who is away or back and not met yet, with what they bring fixed as they
  set out. The simulation knows nothing of them: `catchUp` adds an `errandBack` event for each that ended in the gap. `sendErrand`, `recallErrand`, `collect` in `js/actions.js`; nobody away is ever in the companion slot.
  `js/ui/errands.js`: `errandPart` (the Guild's rows), `showErrands` (pick one), `showBack` (meet those back), opened from the Map's tile, the away card and the Guild. `tools/play.mjs` `errander(save, way)`, `sendOut`, `bringHome`: a
  player who sends them; the typical player sends nobody.
- The words and looks of errands and treasure maps (step 2): `data/errands.js` (the four `ERRANDS`, `LINES`, three for
  each companion on each, `NOTHING`, a rumour that failed, `ERRAND_TEXT`, the numbers `ERRAND_PAY`), `data/treasures.js` (the fifteen `TREASURES`, one a questing zone, eight looks with
  their `layers` and seven keepsakes; `RIDDLES`, six a zone; `MAP_TEXT`; `SPADE`; `treasureRefs` for the sprite tool), `js/ui/treasure-px.js` (`keepsakeCanvas`,
  `holeCanvas`, a hole at four stages, `mapCanvas`, the map in one to four pieces). A gear slot with `layers` of its own is drawn as they are (`heroLook`).
  `node tools/errands-maps-words.mjs` checks the words and writes `tools/errands-maps-words.md`; never edit that file by hand.
- Treasure maps (step 4; save version 25): `js/treasure.js` the rules (`addPiece`, the piece a rumour brings; `KEEP`, how many places are left after each piece; `riddlesOf`; `rumourBlocked`, `digBlocked`; `unearth`,
  what the spade finds; `CACHE`; `treasureLook`, a look's id, "helm:tr:thinking_hat"; `giveLooks`; `unseen`; `mapSig`); no page and never the game's dice (a map's own, seeded by the save's maps so far). `save.map` and `save.cabinet` belong to the
  save, not the hero. The dig is the activity kind `dig` in `js/sim.js` (`endDig`: half an hour, then questing where the hero was, `activity.home`); it blocks what a duel blocks. `startDig`, `seenTreasures` in `js/actions.js`. `js/ui/treasure.js`:
  `showMap` (the pieces, riddles and places), `showTreasure`, `cabinetBox` (the Legacy tab), `digLook`, `digStage`; the scene's hole in `js/ui/scene.js`; a red cross under each place left in `js/ui/map.js`. `tools/play.mjs` `digNow`.
- `js/sprite.js` LPC compositing and animation (from Tavernborn): `heroLook`, `companionLook` (a companion at a bond rank), `foeLook`, `animFor` (the
  animation really played, so a weapon never vanishes), `SpriteView` (one animated figure on a stage),
  `SpriteGroup` (several figures in columns on one ground line; `lineupColumns` its column widths), `drawStill`, and
  the effects drawn in code: the level-40 glow, the mythic shimmer, and the Beastmaster's wolf at heel (`drawPet`: the
  runs' wolf at 0.55 of its size, one sprite pixel to a pixel, on the hero's ground line beside them, behind them, trotting while they walk;
  a figure with one gets a wider line-up column). A hero's gear slot is a rarity number (the lab) or `{ rarity, kind }`
  (the game: the piece's own weapon family or armour style, else the class's).
- `js/arena.js` the Arena's rules (Phase 6, step 2), shared by the simulation, the town's card, the checks and the simulator: Arena
  power (`arenaPower`: level, gear and race only), the fighters matched to the typical hero of the level (`typicalArena`, from
  `TYPICAL_GEAR` in `data/arena.js`, set by `tune`; `foePower`), Realmwalker's win curve (`winChance`), the wound after a win
  (`woundChance`, `arenaInjury`: race, perk, props, the brew and the decree, never below half; `safeFights`, the Orc's first), the pay
  (`winPay`, `purseOf`, `endPay`, the gold capped at half an hour of the best zone's, `goldCapOf`), `arenaBlocked`, the fighter's name
  (`foeName`, `isChampion`), and a run worked out exactly (`arenaOdds`). In `js/sim.js` kind `arena`: a fight every ten seconds, its
  dice at its end (`endFight`, `rollFighter`), then `leaveArena` (the purse paid, always a wound, a rest at two); `enterArena` in
  `js/actions.js` (questing, resting, the temple and runs wait while on the sand). `data/arena.js` its numbers, fighters, champions
  and words.
- `js/decree.js` the Daily Decree (Phase 6, step 2): a pure function of the day on the phone's calendar (`dayOf`, `decreeOn`, Realmwalker's
  day mixer), the phone's time zone kept in the save (`save.tz`, set by `js/main.js` on every tick; none in the dev tools' heroes,
  so no decree there unless a tool sets one), the decree in force on the hero (`hero.decree`, brought up to date after every step,
  `today`; questing steps end at midnight, `toMidnight`), told by `catchUp` once when it has changed (`decreeEvent`), and what it
  multiplies (`decreeFx`: XP, gold, finds, injuries, rests in `bonuses`; a run's pay as `reward` and length as `speed`; prices in
  `townPrice`). `data/decrees.js` the twelve, the herald and the lines.
- `js/encounters.js` encounters on the road (Phase 6, step 3), shared by the simulation, the actions, the screens, the checks and the
  simulator: what happens (`rollEncounter`, at the end of a two-minute questing step one roll in twenty, in `endBeat` in `js/sim.js`;
  a third each lore, boon and dilemma, one of the four of its kind anywhere or the zone's own), what it is worth, fixed as it happens
  (the safe door's toll `tollFor`, 15% of the outing's gold so far in the zone, at most an hour, paid `tollNow`, never more than held;
  half an hour of the zone's XP and gold for the risky door and a boon; 20 to 40 dust), the wound's chance (`riskOf`: 12% times the
  hero's injury bonuses outside a run, as the Arena's, never below half), `roadBlocked` (in a run or on the sand) and `giftWords`.
  Up to three wait on the hero (`hero.road`); the player deals with them through `meet` in `js/actions.js` ('on', 'take', 'safe',
  'risky': the find of a boon rolled then, a second wound starting a rest). `earn` in `js/sim.js` pays XP and gold with the levels
  they bring (a run's `pay` banks and calls it). `data/encounters.js` the 57 and their lines.
- `js/nemesis.js` the Nemesis, built like a hero from its name (`nemesisOf`, `nemesisLook` by defeats; from Phase 6 a level-40
  class whose line it walks, `nemesisClass`, `nemesisRarity`, `RECKONING_AT`); from step 4 the hero's own rival (`hero.rival`): who
  they are, worked out from the hero's id and name with no dice (`rivalFor`, so meeting them leaves every roll after it unchanged),
  their names (`rivalName` "Tobias Kell, Who Heard It First", `rivalFirst`, `rivalWords` fills a line), story, class now and at the
  end (`rivalClass`, `rivalFinal`), the two traits a spared rival answers (`rivalAnswers`), `metRival`, `atReckoning`, `isSpared`,
  `rivalLook`. `data/nemesis.js` the numbers (`NEMESIS`), the name lists, stories, `TROPHY` (the trophy's name for each weapon
  family) and `RIVAL_TEXT`. `data/bosses.js` the eleven World Bosses (Phase 6): each one's look, phases, veil and story, and from step 5
  its length, XP and renown (Realmwalker's), `WORLD_BOSS` (the numbers: rung 1's difficulty set by `tune`, 20% a rung, 5% a kill of the
  endless rung, XP x0.953, wounds 35% after felling and 85% after a lost phase, the approaches' loot), `WORLD_RUNS` (each a run of type
  `worldboss`, its phases fight rooms and its last the boss, in `RUN_BY_ID` but not `RUNS`) and `WORLD_LINES`.
- World Bosses in play (Phase 6, step 5): `js/runs.js` `isWorldBoss`, `stirring` (the rung that stirs once the campaign is told,
  `hero.ladder` the rungs felled), `bossNow` (the endless rung grown by `ascend`/`regrown`, 1.05 times a kill, `hero.endless`),
  `clearWoundChance` (the wound after felling, with every reduction and the half floor); every phase fails as a boss does and carries
  either trait; no gold, no finds. In `js/sim.js` `clearRun` counts the kill (`felled`) and the next rung stirs (`bossStirs`), and
  `afterRun` rolls the wound after felling (Garrick's Shield Wall turns aside a second). On the map a swirl by the zone in its region's
  close-up (`CLOSE_UPS` `bosses`), "Something stirs" and the chance until felled; its card (`bossCard` in `js/ui/map.js`) and the region
  card's World Boss section (`worldPart`); the fight is played outdoors in the zone. The Chronicle's kind `worldboss`, a swirl.
- `js/duel.js` the duel with the Nemesis (Phase 6, step 4), shared by the simulation, the actions, the screens, the checks and the
  simulator: the rival's power (`rivalPower`: from Rob's reshaping after step 4 it keeps pace with the hero's level, whatever gives a
  typical hero of that level, `typicalArena`, the chance `rivalAim` sets: 85% for the first duel sliding to 75% for the tenth, 55% at
  the Reckoning, `rivalShare` the power that takes), the hero's (`duelPower`, the
  Arena power: level, gear and race), the chance (`duelChance`, the Arena's curve), the terms fixed as a duel starts (`duelTerms`:
  challenge, length, pay, finds), `rivalAway`, `duelBlocked` and `fallBackTo` (the zones a beaten rival may go to). In `js/sim.js`
  `meetRival` at the end of a questing step at level 5 or more, the activity kind `duel` and `endDuel` (a win: pay, finds, a defeat,
  four hours away in another zone, the class step at 3 and 7, at 10 they stop running; the Reckoning won: the choice waits; a loss:
  nothing); `together` gives a spared rival no bond. In `js/actions.js` `duel`, `seenRival`, `finishRival` (three times the
  Reckoning's pay, three finds and `trophyWeapon` from `js/loot.js`, a named Legendary of the hero's family at the best zone's tier,
  no dice), `spareRival`. In `js/guild.js` the id `RIVAL`: `answersOf` (two traits), `companionNames`, no role (`roleOf`), no move
  (`moverIn`), suggested when spared and answering. A duel blocks runs, the Arena, the temple and encounters, as the Arena does.
- `js/layer-key.js` the key that joins a layer ref to its baked files (shared with the sprite tool).
- `data/races.js` races, builds, skins, hair, beards, body types. `data/items.js` slots, rarities, armour styles
  and every gear look (five weapon families from Phase 4: the axe). `data/classes.js` all 21 classes (`TREE`, `START_IDS`,
  `treeOf`): each one's armour style, weapon family and attack, emblem, signature pieces, glow, the Beastmaster's `pet`.
  `data/companions.js` the eight companions of the Guild (`COMPANIONS`, `ROLES`): each one's
  figure, trait, role, armour style, the pieces they always wear (`own`) and the outfit at each bond rank
  (`companionPieces`, Common at rank 1 to Legendary at 5); `companionRefs` gives the sprite tool their layers, each only
  for the body sheet they are drawn on. `data/foes.js` humanoid foes.
- Generated (never edit by hand): `assets/lpc/`, `data/sprite-layers.js`, `data/credits.js`, `CREDITS.md`,
  `tools/art-size.md`, `tools/looks-report.md`.
- `css/base.css` colours and type: the dark interface in the first Realmwalker's style (its near-black warm
  backgrounds, bronze edges, gold, parchment text, steel labels, Georgia titles), `css/lab.css` the lab's layout.
  Scenes stay bright (the questing backdrop, the hero's stage, the lab's stage; later the world map).
- `tools/` dev only (see `tools/README.md`): `check.mjs` (the checks: run `node tools/check.mjs` after any change
  to the simulation, saves or content), `simulate.mjs` (the simulator, Phase 2: 360 careers through `catchUp`,
  writes `sim-report.md`; `replay` plays one career again; from Phase 3 it plays real runs: each dungeon's and raid's
  odds worked out and played, its pay, the approaches' pay an hour with rest counted, careers that run them; from step 5 the
  Forgotten Beyond's lengths and Mythic odds, and every dungeon's and raid's Ascended tiers, reported; `tune`
  sets each run's difficulty to its target, its loot under Cautious and Bold, and the level each Ascended tier pays as;
  from Phase 4 runs are set against the average class power of a hero's level, `rosterPower`, and careers evolve, the
  seed picking each side, `chooser`; from step 4 the typical hero has skills: `skillHeroes`, six builds of every class at a
  level spent as the player spends, `skilledOdds`, their average chance, which every run is tuned and held to, and
  `typicalSkill`, what skills are worth as power, for lengths, pay an hour and the heroes played without skills),
  `play.mjs` (the player both use: a hero made as the creation screen makes one, visits at set times, evolving as soon as
  a fork opens, taking along the companion a run card suggests and hiring them when the fee can be paid, `readyFor`,
  dealing with every encounter on each visit, `meetAll` (lore read, boons taken, the safe door; Phase 6, step 3),
  spending every skill point on each visit, `nextSkill` and `spend`: a move or capstone as soon as it opens, else a rank in
  a branch picked at random, either way at a fork, from the tools' own dice; from Phase 5, step 3 spending gold on each visit,
  `shopping`: heal if hurt, keep the next hire's fee (`reserveOf`), the smith or the shop by the most power a coin, then the
  drinks; the play patterns), `forks.mjs` (Phase 4, step 5:
  what each class is worth an hour, worked out exactly from the run rules, `runValue`, for every fork in every span, play and
  gold worth, `forkTable`; `playValue` plays the same hero through `catchUp` to check it; it replaced `model.mjs`, which
  modelled the forks before they were built), `fixtures/` (saves made by older versions, for the checks),
  `sprites.mjs`, `png.mjs`, `serve.py`.

## Sprites
- Tavernborn's system, unchanged in kind: LPC layers prepared once by `node tools/sprites.mjs check | fetch | bake`
  (see `tools/README.md`), stacked in `zPos` order on a small buffer, and scaled up 4x with smoothing off.
  The game does no recolouring.
- A layer is `{ def, color }`, where `def` is an LPC sheet definition file name and `color` a recolour or
  variant it offers. Extras: `hideHair`, `shimmer`, `standIn`, `force`/`ramp`/`variant` (fixed-look recolours),
  `bodies` (which sheet a body type wears), `color2`, `weapon` (what a hero or foe fights with; `heroLook` marks
  the weapon slot's pieces, foes mark theirs in `data/foes.js`).
- Frames are 64 x 64; rows are up, left, down, right. Nine animations: walk (frames 1 to 8), run, slash,
  thrust, shoot (13 frames), spellcast, combat stance (2 frames), sit (LPC's three sitting poses), hurt (one
  row). Oversize weapons (128 and 192 px) are in `CUSTOM_ANIMS`.
- Bodies: male, female, muscular, and the Halfling's two short bodies (`short_male`, `short_female`), made at
  bake time by cutting the same rows out of every layer. Rob chose this shortened Halfling over the ordinary
  body drawn at three times size (Phase 0); `look.scale` is still there for any look drawn at another size.
- Keeping the weapon (Rob's rule, Phase 0): where the weapon, shield or quiver has no art for an animation, the
  figure plays one that keeps it. Run becomes walk; combat stance becomes the walk's standing frame (`animFor`).
  Pieces never drawn walking (the arrow) do not count. Sit is left as it is (the weapon is put down).
- Shield in the off hand (Rob's rule, after Phase 1): a shield bearer holds the shield in the left hand and the
  weapon in the right, facing any way. LPC's art swaps hands in places (facing down, walk and slash put the shield
  in the right hand; walking left puts it behind the body with the sword in front; the crusader shield sits in
  front facing right). `offHand` in `js/sprite.js` fixes it for any figure with a shield, heroes and foes alike:
  facing up or down it mirrors the whole figure when the shield's pixels are on the hero's right (measured from
  the art, so each shield and animation is judged by its own pixels); facing right the shield goes behind the body,
  facing left in front of it; walking or running left the weapon goes behind the body, half a stride out of step
  so it swings with the far arm. Sitting and casting are left as drawn (LPC slings the shield on the back).
- Gear look = slot + rarity + the class's armour style (cloth, leather, mail, plate) or weapon family (sword
  and shield, bow, staff, dagger, axe). Relics and cloaks go by rarity alone. Level 20 adds the class emblem (LPC's
  cape clip in the class's colours); level 40 adds the class's signature pieces (they replace a slot's look) and
  the glow.
- Rerun `bake` whenever layers are added, so the credits stay exact. LPC licences require credit.
- The full art is large (see Status). It loads lazily: a hero downloads only the layers they wear, and only
  in the animations shown.

## Known art gaps found in Phase 0
- From Tavernborn, still true: no muscular torso or leg armour (muscular wears the male sheet); robe and robe
  belt are female-only (male bodies wear them, with a shirt and trousers in the robe's colour beneath);
  staffs have no slash art (casters spellcast).
- Spellcast: only the simple staff has spellcast art. The other five staves and the crystal staff vanish while
  casting; the hand is empty. Rob accepted this. Thrust keeps the staff but the doc chose spellcast over it, and
  casting with the simple staff in rarity colours would swap the staff's head mid-cast.
- Sit has no weapon, crusader shield, cape, neck, quiver, tabard, sash or robe art, so those are not drawn
  while sitting (the robe's matching shirt and trousers show instead).
- Run: no weapon in LPC has run art (the heater shield does). Combat stance: only the arming sword (and the
  heater shield) has it. Stand-ins from the walk sheet were tried for weapons and rejected: the sword floats away
  from the hand and the staff hovers behind the head. Rob's answer: a hero whose weapon lacks the art walks
  instead of running and stands still instead of taking a combat stance (see Sprites, Keeping the weapon).
- Run and combat stance, clothing: capes, neck pieces and the emblem have none and use stand-ins from their walk
  sheet (these look right). Robes, leather, chainmail, plate legs, arm and foot armour lack combat stance (some
  lack run too); full clothes beneath keep the hero dressed.
- The muscular body (the Dwarf man, the muscular Orc) has no shoot or combat stance art: its arms and hands vanished
  drawing a bow (Rob saw it on a Dwarf Scout). `sublayers` in `js/sprite.js` draws the male sheet's animation wherever a
  muscular sheet lacks one, as muscular figures already wear male armour.
- LPC's gloves have a stray pixel in one sitting frame; `SPECKS` in `tools/sprites.mjs` erases it at bake time.
  A general clean-up of lone pixels would erase real detail (the celestial hat's stars, amulet chains).
- Hurt: shields and some weapons vanish during a fall, as in Tavernborn.
- The skeleton body has no sit, combat stance or run art, so a skeleton walks, slashes and falls only.
- One dagger in LPC: its six rarities are the same dagger recoloured by brightness. The same for the axe (LPC's one war
  axe, Phase 4).
- No book art (the Warlock carries a wand). No red skin (Tieflings are lavender or blue).
- Found in Phase 4, step 1 (the twelve new classes and the companions): the wand is drawn only slashing (walking,
  standing, resting and casting the hand is empty; Rob chose it over a pact staff carried everywhere); the crystal
  staff (Archmage, Sable) and the gnarled staff (Liesl) have no spellcast art, so they cast
  empty-handed like the other staves; the war axe, mace, scythe, katana and halberd come in one fixed look each (the
  axe's rarities are recoloured); the dragon spear and katana have no hurt art and vanish in a fall; the round
  shield has no hurt or shoot art; the apron has no sit art. LPC has no animal companion, so the Beastmaster's wolf is
  drawn in code (Tavernborn's beast shape at first, the runs' pixel-art wolf from 14 December 2026).

## Working rules
- Build phase by phase. Finish a phase's "done when" before starting the next. A phase starts once
  Rob has passed the one before (his phone test, or his look at the report).
- Run `node tools/check.mjs` after any change to the simulation, the save or the content, and before every commit.
- The site must work at the end of every phase.
- Update the Status section at the end of each phase.

## Build phases
| Phase | Delivers | Done when |
| --- | --- | --- |
| 0. Sprite proof | Sprite lab: every race, four armour styles, seven slots, six rarities, evolutions at 20 and 40 with the glow, nine animations, both Halfling bodies (shortened chosen), a Nemesis and a humanoid foe, exact LPC credits | Rob approves the look on his phone |
| 1. Core loop | Creation, questing in the Old Realm, drops, the Chronicle, saves, offline progress | A hero levels overnight with the tab closed |
| 2. Simulator | Hundreds of careers: levels, gold, clear chances, fork values; the rule checks | Pacing hits the agreed target |
| 3. Map and runs | World map, runs in stages, traits, dungeons, raids, the campaign, injuries, the temple | A simulated hero clears the campaign at the intended odds |
| 4. Growth | Evolutions with their looks, skill trees, the Adventurers' Guild and its eight companions | Every class fork is balanced in the simulator |
| 5. Gear and town | Gear on the sprite, sets, the reveal, smith, enchanter, shop, wardrobe, every gold sink | The sprite changes at every rarity; gold never piles up |
| 6. Challenges | Arena, Nemesis, World Bosses, encounters, the Daily Decree | Every Realmwalker hard rule passes its check |
| 7. Legacy | Rebirth, the Hall gallery, the Stronghold, the Bestiary, achievements, titles | A reborn hero starts with their boon, and the Hall shows them |
| 8. Polish | Story writing pass, sound, credits screen, settings | Rob's phone test passes |

## Phase 1 decisions and stand-ins
Decided by Rob (Phase 1):
- When a new zone opens, the hero moves on by themselves at the end of that two-minute step (never to the
  Gilded Ossuary). The player can send them back to any open zone; they stay there until the next zone opens.
- A better drop is put on at once (higher power in its slot); the old piece goes to the bag.
- The sprite draws what is worn from Phase 1: each slot's rarity and the piece's own family or style.
- The interface is dark, in the style of the first Realmwalker (after the Phase 1 push). Scenes such as the
  questing backdrop and the world map may be brighter; the menus, cards, buttons and tabs are dark.

Stand-ins until later phases (told to Rob):
- The Chronicle tab sits where Legacy will. (The Quest tab's zone list stood in for the world map until Phase 3.)
- When the bag is full (30), the weakest piece is sold to make room; salvage and dust come with the enchanter. (Ended in
  Phase 5, step 2: it is salvaged for dust.)
- Gear power is shown and decides what is better (from Phase 3, step 2, runs set their odds by it).
  Relics and weapons have no effects of their own. (Ended in Phase 5, step 2: properties.)
- Nothing to spend gold on but the temple (from Phase 3, step 3) until Phase 5: gold piles up. (Ended in Phase 5, step 3: the
  shop, the smith and the tavern.)
- Race and class bonuses for systems not built yet (Dwarf injuries, Elf rest, Orc Arena, Halfling luck, the
  Tiefling's discount, the Squire's fewer injuries) show their text and do nothing yet. The Human's XP, the
  Tiefling's gold, the Apprentice's XP and the Scout's drops work; Elf and Orc power counts in the power shown.
  (From Phase 3, step 2, Dwarf injuries, Elf rest, Halfling luck and the Squire's fewer injuries work too; from Phase 5,
  step 3, the Tiefling's discount.)
- The backdrops are simple CSS drawings. Day, dusk, dawn and night follow the device's clock; no weather. (Ended in Phase 8, step 5:
  weather.)
- No crest badge yet (the doc keeps Realmwalker's crest as the hero's badge in the interface).
- The Gilded Ossuary is listed, locked until level 60, with Realmwalker's numbers.
- Zone numbers are Realmwalker's except the Sunken Marsh and Emberfall Ruins XP (19,000 and 24,000 an hour),
  retuned so levels 12 and 25 land on the doc's pacing marks.
- Mythic never drops from questing (doc: Mythic weapons come from the Forgotten Beyond alone).

## Phase 2 decisions
Decided by Rob (Phase 2):
- The agreed pacing target: questing alone, no bonuses, levels 12, 25, 40 and 60 after about 16, 35, 74 and 143
  hours (doc, Pacing), each within 10%. `check.mjs` and `simulate.mjs` both hold the game to it.
- The eight zones past the Old Realm were added in Phase 2 so the marks at 40 and 60 are real: the Frostmarch
  (the Pale Road 30, Hollowpine Reach 34, the Rime Barrows 38), the Unmapped Vale (the Margins 42, Stillwater
  Hollow 47) and the Threshold (the Shattered Peaks 52, the Threshold Watch 56, the Unmade Country 60). Their XP
  rises about 15% a zone, 26,000 to 71,500 an hour, fitted to the marks; gold is one twentieth of XP (doc); gear
  tiers 5.5, 6.5 and 7.5; a find every two minutes 9.5% to 11%. Their scenes were stand-ins until Phase 3 drew each.
- What is not built yet (runs, traits, injuries, class forks) is modelled in `tools/model.mjs` from the doc's
  rules and Realmwalker's numbers, and kept apart from real results in the report (marked Model).
- Proposed with the targets and reported, judged from the phase that builds them: a class fork's two sides within
  3% of each other per hour in mixed and run play, at any value of gold (Phase 4); no more than 3 hours of
  best-zone income held with nothing to buy, reading the doc's "a few hours" (Phase 5).

Decided by Rob after the Phase 2 report (accepted into the design doc, 6 December 2026):
- Past level 60 each level costs more, ramping as Realmwalker's did (1.15 times at level 80, 1.76 at 100; its
  `xpNeeded`), so a month of morning-and-evening play reaches about level 100. Built in `xpToNext` (`js/rules.js`):
  a month reaches 102 with no bonuses (106 for a Human Apprentice; it was 117 on the plain curve), and
  `check.mjs` holds it within five levels of 100.
- Runs (Phase 3): each roll can reach 99%, not 95%. An answered trait makes a run about 5 points easier overall (a
  small bonus for each room), not 8% for each room. Halfling luck rolls one failed room again at half its chance
  (a 75% dungeon to about 85%). Difficulty is set against the gear heroes really wear, as the simulator measures it.
- Class forks (Phase 4): each class's bonuses are set again with the simulator; a fork's two sides within 3% per
  hour, in mixed play and in runs, at every value of gold.
- Gold (Phase 5): at most three hours of best-zone income held with nothing to buy.
- Gold is one twentieth of XP everywhere but the Gilded Ossuary (the doc said "everywhere").

## Phase 3 decisions
Approved by Rob before building (6 December 2026), with the target odds and the answers to the doc's loose numbers:
- Five steps, each playable on the phone and pushed live: 1, the world map replaces the Quest tab and the eight
  newer zones get scenes of their own (no save change); 2, the run engine with the Old Realm's dungeons, injuries,
  rest, renown, save version 2, the hard-rule checks, and the run parts of `tools/model.mjs` retired; 3, raids, the
  approaches (Cautious, Steady, Bold), the temple and the region zoom (see "Telling questing and runs apart"); 4,
  the campaign (ten chapters, the Footprints North) and the
  done-when measurement; 5, the far regions' dungeons and raids, the Forgotten Beyond, Ascended tiers, final tuning.
- Until Phase 4 (companions, evolutions): a Warden escort from level 5 answers a run's first trait; heroes keep
  their starting classes (the Squire answers Swarm, the Scout Beasts, the Apprentice Warded); tuning is rerun in
  Phase 4. The class fork model stays in `tools/model.mjs` until then.
- Target clear chances, for a typical hero at the run's level with one trait answered: dungeons 75% (the Ashen Crypt
  about 95%, the Shattered Throne 60%); raids 66% (the Shattered Vigil 52%); campaign chapter 1 about 95%, chapters
  2 to 10 82% each; the Forgotten Beyond about 75% for an average expedition; Ascended tiers reported, not
  targeted. `check.mjs` holds each run within 3 points. The spread at level 40 (dungeon, raid, chapter): no trait
  answered 70, 60, 78; Halfling 85, 79, 90; Elf or Orc 83, 77, 88; gear luck 60 to 84, 47 to 78, 70 to 89; five
  levels over 86, 81, 90; ten levels over 92, 89, 94.
- Rolls: a room fails with chance c x (D / P)^4.5 (failure halves for about 17% more power), success held between
  5% and 99%; a boss fails twice as often as a room; an answered trait multiplies a room's failure by about 0.81.
  Power = 10 + 5 x level + worn gear (Elf and Orc x 1.1).
- Pay: the rooms bank 40% of a run's XP and gold, the boss 60% plus its drops and renown; a failed run keeps what was
  banked. Realmwalker's pay while running (dungeon 2x, raid 2.5x, chapter 3x questing XP an hour; gold one twentieth
  of XP), lengths (dungeons 15 to 60 minutes, raids 2 to 4 hours, chapters 20 to 90 minutes) and drops (2 to 4 from
  a dungeon, 4 to 6 from a raid, a tier better). A run is part of an eight-hour outing: the run first, then questing
  for the rest of the eight hours. Renown per hour of a cleared run rises with the run's level. The approaches are
  set with the simulator to pay within 3% an hour of each other, rest included.
- Injuries: 60% after a failed fight or boss; a failed Trap always wounds; none on a clear; at most two. Resting
  4 hours heals one, 6 hours both. The temple's tithe is twice the gold of a 4-hour rest in the best zone open;
  halving rest is priced on the time it saves. Speed and safety surpluses; safety counts toward the half floor.
- The doc's loose numbers, settled: campaign chapters at levels 1, 8, 16 | 30, 34, 38 | 42, 47 | 56, 60. An unbeaten
  boss is veiled ("fell to whatever waits in the bell tower") until beaten once on this save. Every Ascended tier adds
  a room, the first also a second trait to a one-trait run; Realmwalker's Ascended multipliers (difficulty 1.4, 2,
  2.8; reward 2, 4, 8, replaced after step 5 by the pay of the level a tier matches, see step 5 below; renown 1.5, 2, 3; drop tier +1, +2, +3; injury 1.25, 1.5, 1.8). The Old Realm keeps
  Realmwalker's dungeons (the Ashen Crypt, Wolfsbane Hollow, the Drowned Chapel, Gallows Hill, the Emberfall
  Catacombs, the Cinder Maw) and raids (the Siege of Thornwood Keep, the Sunken Court, the Ember Conclave) within
  levels 1 to 29; the Frostbound Vault opens the Frostmarch; the Shattered Throne and the Shattered Vigil are the
  Threshold's level-60 finale; new runs fill each region to two or three dungeons and one raid. The Forgotten Beyond
  (30 minutes to 6 hours, Mythic chance 5% to 75%): nothing shortens it (not Bold, not surplus speed), and nothing
  Mythic unless the expedition comes back whole.
- Run interiors: six shared templates (crypt, cave, chapel, ice vault, fire, fortress), each run with its own colours
  and one feature. The main story only; the five later arcs come with rebirth (Phase 7). Renown shows on the Hero
  tab; titles are Phase 7. In town only the temple opens in Phase 3.

Step 2, the Old Realm's dungeons, as built (6 December 2026, within the rules above):
- The six dungeons (`data/dungeons.js`): the Ashen Crypt (Millbrook Fields, level 1, 15 minutes, Undead), Wolfsbane
  Hollow (Thornwood Edge, 6, 20, Beasts and Venomous), Gallows Hill (Cragside Quarry, 12, 25, Undead and Elusive), the
  Drowned Chapel (the Sunken Marsh, 18, 30, Undead and Venomous), Emberfall Catacombs (Emberfall Ruins, 24, 40,
  Armoured and Warded), the Cinder Maw (Emberfall Ruins, 28, 45, Infernal and Swarm). Each has three or four rooms in
  a fixed order (fight, trap, treasure, shrine) and a boss; 2 to 4 drops a tier above the zone's.
- Traits: at the start each rolled room takes one of the dungeon's traits, each as likely; the boss carries the first.
  The run card's chance is worked out exactly (the average over the rooms' traits, with Halfling luck). The class
  answers its trait, then the Warden escort (from level 5) the first trait the class does not.
- Treasure rooms bank one of the drops each; the boss gives the rest. A Shrine offers two of three blessings for the
  rest of the run: mending (half the injury chance, still never below half its base), fortune (one more piece from
  the boss), wisdom (a quarter more XP; XP and gold from Phase 4, step 5). The hero takes mending when hurt, else fortune, else wisdom. Blessings never
  change the odds, so the card's chance stays exact.
- Halfling luck: once a run, any failed roll, the boss's included, is rolled again at half its chance.
- Injuries: one, and the hero keeps questing and may still go into runs (and may rest four hours from the map or the
  Hero tab). Two, and the hero rests six hours on their own straight after the run and cannot start one until
  rested. Questing during a rest gives it up. A run cannot be broken off. "Go in" while questing starts a fresh
  eight-hour outing.
- A failed Trap always wounds (the doc says it "always rolls for injury"; Rob's decision above says always wounds):
  built as always wounding before reductions, with the reductions and the half floor still applying.
- Surplus s = power / (difficulty x 3.25), the power where even an unanswered boss is 99%: runs are faster by
  20% for each doubling (never below half the length) and wound 25% less for each doubling (counted in the floor).
- Renown for a clear: minutes / 60 x (6 + level / 4), 8 to 13.3 an hour in the Old Realm (Realmwalker paid about
  12 an hour flat).
- Difficulties, set by `node tools/simulate.mjs tune` against the middle of the real gear: 11.37, 42.86, 78.67, 108.51,
  148.12, 185.56.
- The run scene draws the hero and foes 3 times over (the questing scene's 4 left the foes half the hero's height).
  An unbeaten boss is veiled everywhere, the scene's label included (it names the boss's room).

Telling questing and runs apart, decided by Rob after step 2 (6 December 2026). He found zones and dungeons hard
to tell apart in the region card, and dungeons hard to find on the map. The doc already asks for "dungeon and raid
sites" as places of their own on the map, and a region card listing questing, dungeons and raids.
- Built before step 3 (options A and B): the region card in sections (Questing, Dungeons, Raids), every dungeon of
  the region listed in its own look with this hero's chance (or its level while locked), not hidden inside its
  zone's row; each dungeon its own marker on the map, a door with the chance beside it, a tap target of its own that
  opens the run card; one mark for each kind of adventure wherever it shows (a round dot for questing, a door for a
  dungeon; a banner for a raid from step 3) on the map, in the card, in the line at the top and in the Chronicle.
- Step 3 must also build option C, the region zoom: tapping a region fills the map with it, so every zone, dungeon
  and raid has a marker a fingertip can hit; a "World" button goes back. Once its three raids come, the Old Realm
  holds eighteen places (seven zones, six dungeons, three raids, the town, the keep) in the bottom third of the map.

Step 3, raids, the approaches, the temple and the region zoom, as built (6 December 2026, within the rules above; the
numbers not in the doc were chosen by Claude and told to Rob):
- The Old Realm's three raids (`data/dungeons.js`), Realmwalker's names, each with a banner of its own on the map:
  the Siege of Thornwood Keep (Thornwood Edge, level 10, 2 hours, 5 rooms, Armoured and Swarm, 4 drops, a fortress
  with red banners, the Warlord of Thornwood), the Sunken Court (the Sunken Marsh, 20, 2.5 hours, 6 rooms, Undead and
  Warded, 5 drops, a drowned chapel with a chandelier, the Drowned Duchess), the Ember Conclave (Emberfall Ruins, 26,
  3 hours 20 minutes, 6 rooms, Infernal and Warded, 5 drops, a fire hall with an altar, the Hollow Cantor). Rooms
  work as a dungeon's; difficulties 69.34, 125.15, 174.2 set by `tune` for 66%. A raid pays 2.5 times questing's XP
  while clearing (about 2.2 times an hour with failures counted) and more renown than a dungeon.
- The approaches change a run's length and its injuries, never its odds: Cautious 10% slower and half the injury
  chance on a failed roll, Bold 10% faster and 1.6 times it (Cautious counts with the other reductions toward the
  half floor, so nothing together brings it below half; a failed Trap wounds a Cautious hero half the time). Cautious brings less loot, Bold more (XP and gold only; the finds are
  the same): each run's own numbers (`loot` in `data/dungeons.js`, Cautious 0.72 to 0.98, Bold 1.01 to 1.22) set by
  `tune` so the three pay the same an hour within 3%, for the typical hero going into that run again and again, the
  six-hour rests a second injury forces counted. Rest weighs more on a short dungeon than a long raid, so a short run's
  numbers spread further. The run card remembers the last approach chosen (`save.approach`).
- The temple (in Millbrook's card on the map and in the Hero tab's hurt card, never during a run): "Heal now" heals
  every injury at once; "Rest half as long" halves the rest (or what is left of one under way), never below half the
  base rest. Each is priced at twice the gold the hero's best open zone pays (no bonuses) for the hours it saves, so
  healing one injury at level 20 costs 7,600 gold. The Tiefling's discount is the shop's and does not apply here. The
  gold spent is kept (`hero.stats.temple`) for the gold sink measures of Phase 5. Any rest now heals every injury at
  its end (a halved rest included).
- The region zoom (option C): see Architecture, `js/ui/map.js` and `CLOSE_UPS`. The world view shows the runs as small
  marks that are not tapped; each close-up's markers are at least 44 units apart, inside the edge, their names not
  overlapping one another, and clear of the hero's sprite on any dot (`check.mjs` holds all four). The far regions'
  close-ups show their zones until step 5 brings their dungeons and raids. The zoom is a quick slide (CSS), shown,
  never waited on.

Step 4, the campaign, as built (6 December 2026, within the rules above; the story and the numbers not in the doc were
written and chosen by Claude and told to Rob; the story is a first draft for Phase 8's writing pass):
- The Footprints North (`data/campaign.js`), the doc's main story in ten chapters, fifteen years after Realmwalker:
  people walk out of their lives and north, and Warden-Commander Mira Ashcombe asks the hero to follow the prints.
  1 The Cart on the North Road (Millbrook Fields, level 1, 20 minutes), 2 In Step (Thornwood Edge, 8, 25), 3 The Stride
  in the Archive (Cragside Quarry, 16, 30), 4 The Open Vault (the Pale Road, 30, 35), 5 Names in the Pines (Hollowpine
  Reach, 34, 45), 6 The Gathering at the Barrows (the Rime Barrows, 38, 50), 7 The Land That Moves (the Margins, 42,
  60), 8 What the Water Shows (Stillwater Hollow, 47, 70), 9 Past the Seal (the Threshold Watch, 56, 80), 10 The
  Unmade Country (60, 90). Two or three scenes and a climax each (fight, trap, treasure, shrine, as a dungeon's rooms),
  two traits (one for chapter 1), 2 to 4 finds a tier above their region's questing, the Hollow Choir and a prisoner
  of Aldric Vane's Vault, the Draughtsman, behind it all. The people of the story (Mira, Liesl Varro who keeps Aldric's
  archive, Ilse Haldane of the Pale Road post, Corwen Tallis the surveyor, Tobin the wrecker, Brother Ansel, the
  Draughtsman) are drawn as heroes are. Who travels with the hero is named in each chapter (Mira, Ilse or Corwen); the
  escort's rule is unchanged (from level 5 it answers the first trait the class does not).
- Chapters are runs (type `chapter`) under every run rule: odds, injuries, the approaches, pay three times questing's
  XP an hour while running (Realmwalker's), renown by level and length, the fights banking 40% and the climax the rest.
  They open one after another, each at its level; a told chapter is never played again but can be read again (the
  region card, the Hero tab). A chapter that goes wrong keeps what was banked and can be tried again.
- Difficulties set by `tune` for the targets: 11.37, 54.77, 95.32, 197.49, 243.83, 268.5, 311.24, 343.64, 428.3, 462.37;
  loot under Cautious 0.8 to 0.97 and Bold 1.01 to 1.19.
- Told outdoors: a chapter's scene is its zone's own backdrop, not an interior. Only the next chapter is on the map (a
  gold scroll, tied to its zone), so the Old Realm's crowded close-up has room for it. Each chapter has a scene card
  (`js/ui/tale.js`, the doc's "the speaker's sprite faces the hero's, with the line beneath") at its start and at its
  end; the ending shows the next time the player looks after it is told (over the game, after "While you were away").
  A chapter not reached never shows its story; later chapters show only their number and level.
- An unbeaten boss is never named, in the story too: the last chapter's villain is called the Draughtsman until he is
  beaten, and his name (Edric Marl) is told only in its ending.
- Finds in a chapter are found "at" its places (at the pass), not "in" them; run pay in the Chronicle has thousands
  commas (45,500 XP).
- Fixed on the way: a raid's Chronicle lines lost their banner when the game was reloaded (the save did not list the
  raid kind, so they came back as story lines). Version 4 keeps every kind; lines already turned are not recovered.

Step 5, the far regions' dungeons and raids, the Forgotten Beyond, the Ascended tiers and final tuning, as built (7 December
2026, within the rules above; the names, the places and the numbers not in the doc were chosen by Claude and told to Rob):
- Ten new runs (`data/dungeons.js`), each with an interior of its own (template and feature) and a marker on the map:
  the Frostmarch: the Frostbound Vault (the Pale Road, level 30, 50 minutes, Armoured and Warded, the ice vault with its
  cells, the Rime Gaoler), the Resin Halls (Hollowpine Reach, 35, 50, Venomous and Swarm, a cave of amber resin, the
  Heartwood Queen), Kingsbarrow (the Rime Barrows, 39, 55, Undead and Armoured, a frosted crypt, the First King of the
  Rime) and the raid the Frozen Host (the Rime Barrows, 40, 3.5 hours, Undead and Swarm, a fortress under the aurora, the
  Marshal of the Host); the Unmapped Vale: the Inkwell (the Margins, 43, 55, Elusive and Warded, a cave of ink, the
  Misdrawn Beast), the Mirror Grotto (Stillwater Hollow, 48, 60, Beasts and Warded, the vault with a mirror, the Drowned
  Reflection) and the raid the Sunless Observatory (Stillwater Hollow, 50, 3 hours 45 minutes, Undead and Elusive, a
  chapel with an orrery, the Last Astronomer); the Threshold: the Split Stair (the Shattered Peaks, 53, 60, Beasts and
  Elusive, a cave of crag steps, the Old Wyvern of the Split), the Shattered Throne (the Shattered Peaks, 60, 60, Armoured
  and Infernal, a fortress with the broken throne, the Broken King) and the Shattered Vigil (the Threshold Watch, 60, 4
  hours, Undead and Armoured, a fortress of watchfires, the General Who Forgot). Dungeons four rooms and a boss, 3 or 4
  drops; raids six and a boss, 5 or 6 drops; finds a tier above their region's questing. Difficulties set by `tune`:
  203.46, 259.89, 301.13, 330.43, 379.26, 427.55, 565.17; raids 315.7, 413.23, 572.26.
- The approaches' loot is never quite even: Cautious at most 0.99 and Bold at least 1.01 (the long raids came out at 1
  and 1, which would make the choice mean nothing).
- The Ascended tiers: a dungeon or raid cleared opens Ascended I; clearing a tier opens the next (`hero.ascents`). The
  run card picks the tier (Normal, I, II, III; locked tiers say what opens them). Each tier adds one of the run's own
  deeper rooms before the boss (a fight, then a trap, then a fight) and its share of the length; the Ashen Crypt, the
  one run with one trait, takes Swarm as its second. The approaches, Halfling luck, blessings and the half floor work at
  every tier. Chapters and the Beyond have no tiers.
- The Forgotten Beyond (the Unmade Country, from level 60, a rift on the map): places of a quarter of an hour each, 2
  to 24 (30 minutes to 6 hours), each length as likely, rolled as the hero sets out and never shown; every place rolls
  (Fight or Trap, any of the eight traits) and banks its pay, 1.2 times the Unmade Country's questing XP an hour (21,450 XP
  and 1,073 gold a place); no ordinary finds; no approach (it is always Steady; the approach remembered for other runs
  is kept); renown for the time out there, paid only when whole; back whole, a Mythic weapon at 5% after the shortest to
  75% after the longest, rising with each place. A Mythic weapon is Mythic's power range at the Beyond's tier 8.5 (150
  to 207 power), in the hero's own weapon family. Difficulty 400.36, set by `tune` for 75% back whole over every length.
- Results (`node tools/simulate.mjs`): every far dungeon and raid at its target, 2,000 played each within 3 points;
  far dungeons pay about 1.8 times questing's XP an hour, raids about 2.1. The Beyond: 75% back whole worked out (74%
  played), a Mythic weapon from 28% of expeditions (27% played), 2.7 hours out on average, 1.18 times questing's XP an
  hour. A morning-and-evening player running the newest dungeon or raid reaches 60 in 8.6 days (9.6 questing only).
  The campaign: told on day 8.7, 89% of chapters at the first try, 11 tries (10 to 16), 252 renown.
- The Ascended tiers, reported as Rob decided: as first built (Realmwalker's 2, 4 and 8 times the run's own pay, while
  difficulty grows only 1.4, 2 and 2.8 times) the old runs' upper tiers paid far more than going on (the Sunken Court
  Ascended III at level 47, 3.3 times the newest raid an hour), and the late runs' upper tiers cannot be cleared before
  level 100 on level-60 gear (they wait for the power Phases 4 and 5 bring).
- Decided by Rob after step 5 (7 December 2026): an Ascended tier pays XP and gold as a run of its kind would at the
  level its difficulty matches, for its own length; renown, finds, odds and injuries stay Realmwalker's. That level
  (`paysLike` in `data/dungeons.js`, three for each run, set by `tune` and held by `check.mjs`) is where the typical hero
  clears the tier as often as the run itself was set to be cleared, 60 at most (no zone pays more past it); a tier the
  99% cap on each roll keeps under its target (the Ashen Crypt's deepest) is matched a point under the best it can
  reach. The Drowned Chapel's tiers pay as levels 26, 33 and 44; the Sunken Court's 27, 35 and 47. At that level a tier
  now pays about 0.5 to 1.1 times what the newest run of its kind pays an hour (rest counted), so it is played for its
  better finds and renown; more only early on, where the newest run of its kind is the run itself, paid at its own lower
  level (the Ashen Crypt's Ascended II at level 5, 2.4 times; the Siege's Ascended I at 16, 1.7). The run card says "the XP and gold of a level-33 dungeon".
- The world map's small run marks were placed so the hero standing at one (while in its run) covers no zone's name.

## Phase 4 decisions
Approved by Rob before building (7 December 2026; Phase 3 passed his phone test). Five steps, each playable on the phone
and pushed live: 1, the looks in the sprite lab only (the twelve classes not drawn yet, the axe, the Beastmaster's animal,
the eight companions at bond ranks 1, 3 and 5), approved by Rob before any goes in the game; 2, evolutions at 20 and 40
(the class's look and answers in runs); 3, the Adventurers' Guild and its eight companions (the Warden escort retires);
4, skill trees (Rob reads the skill list before it is built); 5, balance: every fork within 3%, `tools/model.mjs` retired.
Every step retunes run difficulty and the approaches' loot so every dungeon, raid and chapter target still holds.
Found while planning: Realmwalker's pure XP and gold class bonuses cannot meet the 3% rule at every gold value, and a
bonus that works everywhere cannot match one that works only in runs in both mixed and run play; the traits are not
equally common (Undead and Warded in 11 runs each, Venomous and Infernal in 5), so the bonuses make up the difference;
Phase 4 alone will not bring the late runs' upper Ascended tiers within a typical hero's reach (difficulty is set against
the typical hero, who now has class power, skills and a companion); how far a well-matched hero reaches is reported.
1. Weapons: the Berserker, Warlord and Raider find axes (LPC's one war axe, its six rarities recoloured by brightness, as
   the dagger's). The other new classes keep their line's weapon for found gear; their signature piece (dragon spear, mace,
   scythe, katana) replaces it from 40.
2. The Warlock's wand: LPC draws it only attacking, so the lab showed it beside a dark staff in the pact's colours for Rob
   to choose. Rob chose the wand (7 December 2026): the Warlock is empty-handed walking, standing and resting.
3. A companion's outfit follows bond: rank 1 Common, one rarity a rank, rank 5 Legendary, in their own style.
4. The evolution waits for the player: the hero keeps their class until it is chosen; skill points wait too.
5. Class bonuses work only in runs and pay XP and gold alike (power, speed, fewer injuries, shorter rests, more from each
   run); each class keeps its Realmwalker character. No class XP, gold or drop bonuses: questing pays the same for every
   class (races keep theirs; starting classes keep their perks until 20). Numbers from the simulator in step 5.
6. A fork is judged: level-20 classes over levels 20 to 39; level-40 classes over 40 to 59 and, separately, 60 on (half
   the Forgotten Beyond, half the hardest Ascended tier the hero clears two times in three); mixed (half questing, half the
   newest dungeon and raid) and runs only; gold worth 0, 0.5, 1 and 2; Steady; the right hired companion at the bond
   expected; the class's suggested build. Within 3% in every one.
7. The Guild opens in the keep at level 5. Old saves start with no one hired; the first hire is free.
8. Hiring fees, flat and rising with the number hired: free, 1,000, 2,000, 4,000, 7,000, 11,000, 16,000, 22,000.
9. Switching is free outside a run; the run card suggests the companion who answers a trait the class does not.
10. Roles (rank 3 in brackets): Guard 15% fewer injuries (25%); Striker 5% more power (8%; lowered by Rob after step 3 to 2% and 3.5%, see below); Mender rests 15% shorter
    (25%); Delver Treasure finds a rarity better (and the boss's). The half floor holds.
11. Bond: time in runs finished together, each companion their own; the companion used most reaches rank 3 about level
    30 and rank 5 about level 60 (set by the simulator).
12. Rank-5 moves: one per companion, once a run, in the spirit of their role; wording sent to Rob.
13. In a chapter its story companion (Mira, Ilse, Corwen) takes the slot as the escort does today; no role or bond.
14. In questing companions walk beside the hero and change nothing.
15. Guild upgrades (bond faster) wait for the Stronghold, Phase 7.
16. Trees: three branches, each one skill of 5 ranks forking at rank 3; one signature move a tree (5 points in it); a
    capstone in level-40 trees (10 points). 16 points a tree, 17 at 40; points 9, 10 and 11 by 60, then on past 60 until
    the level-40 tree is full (72). 96 skills.
17. Earlier trees keep working after evolving. 18. Points wait; a Suggested button spends them along the class's
    suggested build, which difficulty is set against. 19. Passives use effects runs already have; moves and capstones are
    each class's own; the run card's chance counts them exactly. 20. No active skills in Phase 4. 21. Respec at the
    temple, all trees, two hours of the best open zone's gold.

Step 2, evolutions at 20 and 40, as built (7 December 2026, within the choices above; the numbers and words not in the doc
were chosen by Claude and told to Rob):
- The classes in play (`CLASS_PLAY` in `data/heroes.js`): the doc's answers (each level-20 class one trait, each level-40
  class two, every trait answered by three level-40 classes); bonuses that work only in runs, for now Realmwalker's numbers
  with the questing bonuses (XP, gold, drops) taken out (the Ranger's XP became 8% more from each run; step 5 sets them
  all again). Knight power 1.08, injuries 0.92; Berserker power 1.11; Ranger reward 1.08; Thief reward 1.12; Mage power
  1.06; Acolyte power 1.02, rests 0.9; Paladin 1.18, injuries 0.85, rests 0.95; Dragoon 1.08, runs 0.8 as long; Warlord
  1.15, reward 1.1; Raider 1.1, injuries 1.3, reward 1.25; Beastmaster 1.13, reward 1.1; Sharpshooter 1.22, injuries 0.95;
  Assassin 1.13, reward 1.14; Shadowdancer 1.12, injuries 0.78, reward 1.06; Archmage 1.22; Warlock 1.11, injuries 1.1,
  reward 1.15; Cleric 1.05, injuries 0.8, rests 0.75; Necromancer 1.15. Reward is the XP and gold a run pays (not renown);
  speed shortens a run with Bold and surplus, never below half, and never the Forgotten Beyond. Every floor still holds.
- The fork opens at 20 and at 40 (the two classes of the hero's line) and waits: a notice under the Map's top line, on the
  Hero tab, in the Chronicle (a highlight when it is reached) and in "While you were away" until it is chosen. The card
  shows both sides; the player picks one, then confirms. Not in a run (the run plays out with the odds its card showed;
  the notice says the choice waits until it is over). A hero who reaches 40 without choosing at 20 chooses twice.
- Choosing changes the class at once: the sprite (the emblem at 20; the signature pieces, glow and the Beastmaster's wolf
  at 40), the answers (only the current class's count), the bonuses (a starting class's perk ends: the Apprentice's XP, the
  Scout's drops, the Squire's fewer injuries), and finds come in the new class's family and style from then on.
- What the hero wears is refitted at once to the new class's family and style (Rob, after step 2, 7 December 2026; it was
  first built keeping each piece's own, Rob's Phase 1 rule): a new Knight's mail becomes plate, a new Berserker's sword an
  axe, a new Thief's bow a dagger. Each piece keeps its rarity and power; its name takes the same place in the new kind's
  list (Riveted Mail, third of the mail, becomes Kingsguard Plate), and the starting kit stays threadbare (Threadbare
  Mail to Threadbare Plate). Pieces in the bag keep their own kind (put one on and it shows as found). Relics and cloaks
  have no kind. The card draws each side refitted and says what would be; the Chronicle tells it under the highlight
  ("What Brynn wore was refitted for a Knight: plate."). A hero plays the attack of the weapon they hold, the class's own
  with its signature weapon from 40.
- The wolf: left out of the map's small walker and the chapter scenes; the Hero tab and the run scene widen their stage
  for it (the run scene also moves the hero a little right so it trails behind them); the Hero tab's Turn button moved to
  the portrait's top corner, clear of it. The run cards say a class's injuries ("A Raider is hurt 30% more often") and the
  rest button the hero's own rest length.
- Retuned with the simulator (`node tools/simulate.mjs tune`): the typical hero now has the average class power of the
  classes at their level (1 below 20, 1.045 from 20, 1.137 from 40), so every run from level 20 on is harder by that
  much: dungeons 154.09 (Emberfall Catacombs) to 641.09 (the Shattered Throne), raids 130.23 (the Sunken Court) to 649.15
  (the Shattered Vigil), chapters 4 to 10 206.97 to 524.48, the Forgotten Beyond 454.15; the runs below 20 are unchanged.
  The approaches' loot and the Ascended pay levels were set again (the Drowned Chapel's tiers now pay as levels 25, 32 and
  40). Every run is at its target worked out and played (2,000 each); the campaign is told on day 8.7, 88% of chapters at
  the first try.

Step 3, the Adventurers' Guild and its eight companions, as built (7 December 2026, within the choices above; the moves'
wording and the numbers not in the doc were chosen by Claude and told to Rob):
- The Guild is the keep's card on the map: before level 5 it lists the eight and says when it opens; from 5 each has "Hire"
  (the first free, then the fees above) or "Take along". A hire made in a run waits to go along until it is over. The Warden
  escort is retired; old saves start with nobody hired. In a chapter its story companion (Mira, Ilse or Corwen, as
  `escort` in `data/campaign.js`) answers the first trait the class does not and the hired companion waits at camp: no
  answer, power, bond or move there. Liesl in the story is drawn as the Guild's Elf at rank 1.
- The companion along walks beside the hero on the map (on whichever side keeps the zones' names clear, else behind), in
  the questing scene (behind while walking, by the fire at camp, sitting while the hero rests) and in run scenes (their
  own attack in fights). Every run card has "Who goes along": the hired companions as a picker, each with this hero's
  chance with them, the one along's answer and role, and the suggestion ("Durra answers Armoured here", with "To the
  Guild" if not hired). The Forgotten Beyond suggests nobody (each place has a trait at random); the chances say who
  helps most there. The Hero tab has the companion's card (role, bond with its pips, move).
- Bond is the time in runs together, each companion their own: 1, 2.5, 5.5 and 8 hours to ranks 2 to 5 (`BOND_HOURS`,
  set by `node tools/simulate.mjs tune` so the companion a morning-and-evening runner takes most reaches rank 3 about level
  30 and rank 5 about level 60; one kept along every run gets there sooner). Ranks 3 and 5 are highlights in the Chronicle.
- The moves of bond rank 5 (Claude's wording, sent to Rob): Osric's Last Rites (after a cleared run, an injury the hero
  carried in heals; first built after any run, which left a hero with Osric never hurt at all), Sable's Ashfire (the boss
  pays a quarter more), Durra's Breach (the first fight won pays twice), Garrick's Shield Wall (no second wound, so no rest
  forced), Liesl's Unseal (one more find from the boss), Tamsin's Keen Eye (two finds in the first Treasure room), Rusk's
  Drag Clear (a lost boss fight never wounds), Nell's Poultice (a forced rest halved, never below half its length).
- Retuned with the simulator: the typical hero has, from level 5, a companion answering one trait, and a quarter of heroes'
  Striker power at the rank expected at their level (`typicalCompanion` in `tools/simulate.mjs`); every run's difficulty,
  the approaches' loot and the Ascended pay levels set again; every run at its target worked out and played.
- Decided by Rob after step 3 (7 December 2026): the Striker lowered from 5% (8% at rank 3) to 2% (3.5%) more power, so a
  Striker is worth about what a companion answering a trait is. Power counts in every room, an answer only in its trait's
  rooms: at 5% a Striker answering nothing beat the companion answering the run's trait (a test Knight in the Drowned Chapel
  34% to 30%). Now, over the fourteen dungeons and raids from level 5 without Swarm, a typical hero clears 70.2% with the
  companion answering the first trait and 68.1% with a Striker answering nothing (70.7% and 69.4% at rank 3). Runs retuned
  again: dungeons 42.86 (Wolfsbane Hollow) to 646.6 (the Shattered Throne), raids 69.91 to 654.73, chapters 4 to 10 206.97 to
  524.48, the Forgotten Beyond 458.05; the bond hours unchanged.

Step 4, the skill trees, as built (7 December 2026, within the choices above; Rob read the list, `tools/skill-list.md`, and
asked for no suggested build; the numbers on the passives are placeholders for step 5):
- No suggested build and no Suggested button (Rob): the player spends every point. Difficulty is set against the typical
  hero having spent theirs as a player does (`nextSkill` in `tools/play.mjs`: a move or capstone as soon as it opens, else a
  rank in a branch at random, either way at a fork), six builds of every class at the level, their average chance exact.
- The fork at rank 3, as the list proposed (no answer came on it): ranks 1 and 2 give the branch's own effect, ranks 3 to 5
  the version picked, kept from then on. Points are spent one at a time on the Hero tab's skill card, never in a run; the map
  says when points wait. Points earned for a class not chosen yet wait for the evolution.
- Changed while building and told to Rob: Vanish (the Thief) is "a failed Trap never wounds" (the list's "the first failed
  roll never wounds" left a Thief never hurt, since a run ends at its first failed roll); Sack (the Raider) pays 10% more on
  every run, not only a cleared one (as every XP and gold bonus does); Hidden Cache (the Assassin) is one more find made as
  the hero reaches the boss, not a room of its own.
- Moves that roll a failed room again (most of them) are tried in order, the widest and surest first, each once a run, then
  Halfling luck; the run card's chance counts them exactly (2,000 played runs each of a Halfling Warlock, a Shadowdancer and
  a Halfling Sharpshooter within 2 points of their card). The Warlock's Pact, failing again, always wounds. Every floor holds
  (section 14 of `check.mjs`: every level-40 class with every skill the safer way, a Guard or a Mender, Cautious, mending).
- Unbinding at the temple (in Millbrook's card, two taps, not in a run): every skill in every tree, for two hours of the
  best open zone's gold (7,150 at level 60); the gold is counted with the temple's (`stats.temple`) and on its own (`stats.respec`).
- Skills are worth about 1% of power to a typical hero in the early dungeons, 7 to 8% about level 20, 13 to 14% at 40 and 22%
  at 60 (26% in the Forgotten Beyond, where its places sit near the 99% cap and a move rolling a failed place again does what
  power cannot). Every run is tuned against the skilled heroes' own average chance (in the Beyond each level-40 class with its
  own two answers out there), not a power stand-in.
  Retuned: dungeons 43.53 (Wolfsbane Hollow) to 789.3 (the Shattered Throne), raids 70.76 to 808.03, chapters 2 to 10 55.37 to
  643.16, the Forgotten Beyond 576.74; the approaches' loot and the Ascended pay levels set again; save version 7.

Step 5, balance, as built (7 December 2026, within the choices above; the readings and numbers not in the doc were chosen by
Claude and told to Rob):
- The forks are measured by `tools/forks.mjs` (it replaced `tools/model.mjs`): what a class is worth an hour, worked out exactly
  from the run rules (each room's chance with every skill and move, the companion's role and move, the shrine's blessing as
  the hero picks it, the wounds and the rest they force, as a chain over the injury carried into a run), not rolled. Played
  runs could not show a 3% gap: rest is over a quarter of a dungeon hour and the dice swing it about 2%. The working out is
  held to runs played through `catchUp` (five heroes, 6,000 runs each: XP, gold, time within 1%, wounds and clears within a
  point; the report and `check.mjs` section 15).
- Choice 6 as read: no suggested build (Rob), so each class is 12 builds spent as the player spends, a human, the middle of
  the real gear, the companion the run card suggests at the bond expected, Steady, every level of the span. From 60 (to 72,
  the last skill point): half the Forgotten Beyond, and the Ascended half split a quarter each between a dungeon tier and a
  raid tier, each the tier the hero clears two times in three that pays best an hour (raids pay more an hour, so one tier
  alone swung a class by 30% on whether its answers suited a raid; the hardest tier often pays no more, its pay level held at
  60, and clears less often, so more power sometimes measured as less). Mixed play is half questing by time. Finds count at
  what they sell for.
- Found: the Forgotten Beyond pays for every place crossed, so its worth an hour hardly depends on the odds, only on a class's
  pay; power counts most at 40 to 59, where runs sit near their targets. Classes leaning on power led at 40 to 59 and those
  leaning on pay led from 60, and skills that fill after 60 (a level-40 tree reaches 10 points about level 58) widened it.
- The blessing of wisdom now adds a quarter more XP and gold (XP alone before): with the Cleric's Divine Favour it made the
  Cleric 7 points better off when gold counts for nothing than when it counts double, the thing choice 5 rules out for class
  bonuses. Since then every fork's gap is the same at every gold worth.
- The level-20 forks were within 2% with step 2's numbers and are unchanged. The level-40 classes set again (in runs): Paladin
  power 1.18 to 1.22; Dragoon 1.08 to 1.02 (runs still 0.8 as long); Warlord reward 1.1 to 1.13; Raider reward 1.25 to 1.22;
  Beastmaster power 1.13 to 1.2, its reward 1.1 gone; Assassin power 1.13 to 1.1, reward 1.14 to 1.16; Shadowdancer power 1.12
  to 1.19, reward 1.06 to 1.04; Archmage reward 1.1 added (power 1.22 kept, still the most of any caster); Warlock reward 1.15
  to 1.05; Cleric power 1.05 to 1.12. Sharpshooter and Necromancer unchanged.
- Skills set again (`tools/skill-list.md` notes each): The Pack 15% to 5% power in Fight rooms; Den now rests 3% shorter a rank
  (it was +2% XP and gold) and Pelts +1% (was 2%), since a pay branch filling after 60 left the Beastmaster far ahead of the
  Sharpshooter there; Sack 10% to 8%; Infernal Contract half to a third of the boss's pay; Blessed Path 20% to 10% a rank.
  The other passives keep step 4's numbers (doubling a tree's passives moves a class about 2%).
- Results (runs only, gold worth 1; mixed play is about two thirds of each): Knight / Berserker -1.3%; Ranger / Thief -1.6%;
  Mage / Acolyte +0.7%; Paladin / Dragoon +1.5% and -2.1% from 60; Warlord / Raider +0.1% and -0.3%; Beastmaster / Sharpshooter
  -1.4% and +2.3%; Assassin / Shadowdancer +0.1% and -0.1%; Archmage / Warlock +1.9% and -2.4%; Cleric / Necromancer -1.0% and
  +2.5%. Every fork within 3% in every span, play and gold worth.
- Retuned: dungeons 43.53 (Wolfsbane Hollow) to 796.99 (the Shattered Throne), raids 70.76 to 815.14, chapters 2 to 10 55.37 to
  649.12, the Forgotten Beyond 580.08; the approaches' loot and the Ascended pay levels set again; bond hours unchanged.

## Phase 5 decisions
Approved by Rob before building (8 December 2026; Phase 4 passed his phone test), with every answer Claude proposed. Five
steps, each playable on the phone and pushed live: 1, the nineteen sets' looks in the sprite lab only, and
`tools/phase5-words.md` (every name and line Phase 5 will use) for Rob to read; 2, dust, salvage and the enchanter (save
version 8); 3, the town: the shop, the blacksmith and the tavern, the simulated player spending gold, every run retuned, the
gold rule measured (save version 9); 4, the reveal (sealed finds) and the wardrobe, and the check that every rarity changes
the sprite (save version 10); 5, sets in the game and the final balance report (save version 11). Steps 2 to 4 do not wait
for the set looks; step 5 does. Not in Phase 5: the Stronghold and Guild upgrades (Phase 7), the Arena and the Decree's
herald (Phase 6), a look kept through rebirth (Phase 7), the coin sound (Phase 8).
Prices in gold are hours of the best open zone's gold an hour (`bestZone`, as the temple's; never the Gilded Ossuary), so
they hurt the same at every level (Realmwalker's flat prices ran from unaffordable at 1 to pocket change at 60).
1. Sealed finds: a find better than what is worn goes on at once (Rob's Phase 1 rule), so a run's odds never wait for the
   player; it arrives sealed (a bundle from questing, a chest from a run's rooms, a coffer from a boss or Legendary and
   better), and until opened the slot shows a parcel on the Hero tab and the sprite keeps the old look. One sealed find a
   slot; a better one replaces it and the older goes to the bag opened.
2. Salvage pays Realmwalker's dust: 2, 5, 14, 40, 100, 250 by rarity, a quarter more for each smith upgrade. Auto-salvage
   (finds that do not beat what is worn) starts at "up to Uncommon"; Off, or up to Epic. A full bag salvages its weakest.
   One Treasure room in three also holds 20 to 40 dust.
3. Properties, Realmwalker's five: XP, gold, finds, fewer injuries, shorter rests. Relics drop with one (+2, 4, 6, 9, 12, 15%
   by rarity; reductions 2, 4, 7, 10, 12, 15%); weapons only from the enchanter, about half (+1, 2, 4, 5, 7, 9%; 1, 2, 4, 6,
   7, 9%). Never power (only the smith raises power), so no run's odds move; the half floors hold.
4. The enchanter, weapons and relics only, Realmwalker's dust by the piece's rarity: Inscribe 25, 50, 110, 240, 500, 900;
   Reroll 0.6 times; Choose 1.5 times.
5. Finds count everywhere: in a run, +10% finds is a 10% chance of one more piece from the boss.
6. The shop: four pieces in the hero's own kind, restocked every 6 hours of game time (once however long away), rolled at the
   best open zone's tier, the rarity the better of two rolls, so never better than a find there; never Mythic. Realmwalker's
   prices in hours of gold: Common 0.1, Uncommon 0.25, Rare 0.58, Epic 1.25, Legendary 2.5. Selling pays as now.
7. The smith: +1 to +5, each 10% of the piece's found power (1.5 times at +5); first prices for a Legendary 0.25 hours for +1
   rising to 2 hours for +5, less for lower rarities, set by the simulator; the Mythic weapon too. Reforging: once a piece, at
   +5, one rarity up, Legendary at most; the +5 kept, power moved to the same place in the new rarity's range, the look
   changes; about 1.4 times buying that rarity and taking it to +5.
8. The tavern: drinks lasting one outing (8 hours), one of each at a time, about an hour of gold each at first: +10% XP, +20%
   finds, 20% fewer injuries, and rests 20% shorter (new). Realmwalker's gold drink is left out (free money or never worth
   it). No drink touches power or odds.
9. The Tiefling's 10% off: the shop, the smith (upgrades and reforging) and the tavern; not the temple, the Guild or the
   enchanter (dust).
10. The gold rule, measured: the simulated player spends at every visit: heal if hurt; the next Guild hire (saving for it
    counts as having something to buy); the smith or the shop, the most power a coin; then a drink. The middle career's gold
    held after spending at most 3 hours of best-zone gold at every level to 60, the unlucky tenth reported; past 60 reported
    to a month (if it piles up there, the Stronghold of Phase 7 answers it).
11. Difficulty is set against the hero who spends gold as the simulated player does: a hoarder is a little under the target,
    as a player who ignores the companion is. Sets sit above that baseline: a full set of the right trait lifts its runs
    about 3 to 5 points (about what answering both traits does), reported.
12. Careers will be faster (XP relics, the ale): the pacing target (questing alone, no bonuses) is unchanged; if a
    morning-and-evening career comes out more than 10% faster, Rob hears before step 5.
13. Sets: 19, from dungeons and raids (`data/sets.js`); the helm, armour, gloves and boots, in the hero's own style in the
    set's colours, an Epic look and a Legendary one. One find of a clear has a 1 in 4 chance (a raid 1 in 2) of being one of
    its set's pieces; none from a failed run; at least Epic, a rarity better at Ascended tiers; the smith works on them and
    reforging keeps the set's look. Two pieces answer the set's trait everywhere (never counting twice); four add its role at
    a rank-1 companion's strength, the stronger counting when the companion along has the same role.
14. The wardrobe: every look worn is kept (set looks and the level-40 signature pieces too); showing one costs twice its
    rarity's salvage in dust (4 for Common to 200 for Legendary), showing what is worn again is free. A weapon shows only
    the class's own family (a bow on a Knight would make him shoot); armour any style. The glow, emblem and wolf always show.

Step 1, the sets' looks (in the sprite lab), as built (8 December 2026; the names, traits, roles and colours chosen by Claude
for Rob to judge, `tools/phase5-words.md`):
- `data/sets.js`: each set is a few fields (its word, run, trait, role, a metal, a trim, two cloth colours, the robe's colour,
  a dye, a plume colour, a buckle, and a helm shape for each style) and `setLayers` builds every piece from them by one rule
  per style, Epic, and what Legendary adds (a plume, a feather, a mask, a buckle or trim; pauldrons or a mantle; armoured
  gloves; thick toes). The metals are LPC's all-palette colours (ice, garnet, pearl, emerald...), so each set has its own
  tint in plate and mail. Traits: Undead, Warded and Infernal three sets each, the other five two; roles Guard, Striker and
  Mender five each, Delver four. A gear slot `{ rarity, kind, set }` is drawn in its set's look (`slotLayers`, `heroLook`).
- The lab's Sets page: one set in all four styles, Epic beside Legendary (the weapon at the same rarity, no relic or cloak, on
  the starting class of the hero's tree), or every set in one style and rarity, by their run's level.
- Every piece's Legendary look differs from its Epic one inside a full outfit, measured in the browser (at least 83 pixels
  over three facings; the mail coif hides the pauldrons, its plume shows). The cloth gloves (a ring alone) and the wizard
  hat (a buckle alone) were made plainer at Legendary after that measure: bracers, and the hat's band with the buckle.
- Art: 490 new layers (1,344 in all), 32,024 images, 60.7 MB (was 32.7 MB); a hero still downloads only what they wear.

Step 2, dust, salvage and the enchanter, as built (8 December 2026, within the choices above; the numbers and words not in the
doc were chosen by Claude and told to Rob):
- Dust (`hero.dust`) comes from salvage (2, 5, 14, 40, 100, 250 by rarity) and from a pouch of 20 to 40 in one Treasure room in
  three. A find no better than what is worn, at or under the auto-salvage rarity (`save.salvage`: Off, Common, Up to Uncommon
  as it starts, Up to Rare, Up to Epic), is salvaged as it is found; a full bag salvages its weakest piece (it sold it before).
  The Bag tab shows the dust, each piece's Wear, Salvage and Sell, a button to salvage (or sell) every piece no better than
  worn, and the auto-salvage picker.
- Properties (`prop` on a piece: xp, gold, drop, injury, rest; its size set by its slot and rarity, so a reforged piece holds a
  stronger one): every relic is found with one at random; weapons only from the enchanter; armour, the cloak and a Mythic
  weapon come without. The worn weapon's and relic's add up (`propsOf`) and fold into `bonuses`, so they count in questing and
  in runs alike; the reductions stop at half with everything else. Finds in a run: the boss gives one more piece with the
  chance the finds bonus gives (rolled only when there is one; the Scout's perk counts there too now).
- The enchanter, in Millbrook's card above the temple, works on the worn weapon and relic, never in a run: Inscribe (a piece
  with none, at random), Reroll (at random, it may come up the same, 0.6 times), Choose (the five as buttons, any but the one
  held, 1.5 times), priced in dust by rarity (25 to 900). The dust gained, pieces salvaged and dust spent are counted (`stats.dust`, `salvaged`,
  `enchant`). The Chronicle tells each salvage, each pouch and each enchantment; "While you were away" counts the dust.
- The simulated player salvages what it will not wear once the bag passes 20 and inscribes a weapon with none as soon as it
  can. The pacing measure takes a relic's property off as it is found, so it stays "questing alone, no bonuses" (16.0, 34.6,
  74.1, 143.5 hours, unchanged). Careers are a little faster: morning and evening to 60 in 9.3 days (9.8 before), once a day
  18.3 (19.1); within the 10% of choice 12. A typical career finds 405 pieces by 60 and salvages 391 (2,730 dust). Every run, chapter and fork
  is still at its target with no retuning but seven runs' Ascended pay levels, which moved a level as the careers' gear
  survey shifted (every run is retuned in step 3).
- Save version 8 (`UPGRADES[7]`, `tools/fixtures/save-v7.json`: a Tiefling Ranger in the Drowned Chapel going Bold); `check.mjs`
  section 16.

Step 3, the town: the shop, the blacksmith and the tavern, as built (8 December 2026, within the choices above; the numbers not
in the doc were chosen by Claude with the simulator and told to Rob):
- Millbrook's card on the map, in sections: the Shop, the Blacksmith, the Tavern, the Enchanter, the Temple, each with "A
  Tiefling pays 10% less here." where it applies. None of the three opens in a run.
- The shop (`js/town.js`, `data/town.js`): four pieces in the hero's own kind, rolled with the game's dice the first time the
  card is looked at in a six-hour window of the hero's life (`save.shop`), so a week away brings one fresh stock; the best open
  zone's tier, the rarity the better of two rolls, never Mythic; prices 0.1, 0.25, 0.58, 1.25, 2.5 hours of the best zone's
  gold. A piece bought goes on if it beats what is worn, else in the bag. In play the shop fills gaps early; later the
  upgraded gear outclasses it (5% of the gold a career spends).
- The smith: each upgrade a tenth of the power the piece was found with (`base`), +1 to +5, the Mythic weapon too. Set by the
  simulator at three times the plan's first prices: a Legendary piece 0.75, 1.5, 2.7, 4.2 and 6 hours for +1 to +5 (15 hours in
  all); other rarities 0.1, 0.2, 0.35, 0.6 of that, Mythic 1.25. At the plan's first prices every piece reached +5 by about
  level 48 and gold piled up to 11 to 28 hours held by 60; at three times, about 1.4. Reforging, once a piece at +5, a rarity up
  (Legendary at most, never the Mythic weapon): the found power moved by the middles of the two rarities' ranges, the +5 kept,
  the look changing with the rarity; priced 1.4 times buying that rarity and taking it to +5. Salvage pays a quarter more dust
  for each upgrade.
- The tavern: the four drinks of `tools/phase5-words.md`, an hour of gold each, for eight hours of the hero's time (questing, a
  run, a rest; not camp), one of each at a time (`hero.drinks`, seconds left); the ale's XP and the tonic's finds count
  everywhere, the brew's injuries and the posset's rest where those happen; none changes power, gold or a run's odds. A
  questing step ends where a drink runs out, so one call equals a second at a time.
- The Tiefling's discount works at the shop, the smith (upgrades and reforging) and the tavern; its "once it is built" note is
  gone.
- The simulated player (`shopping` in `tools/play.mjs`) spends on every visit as choice 10 says; the drinks it buys: the ale and
  the tonic, the brew once the hero runs, the posset when hurt. Where the gold to 60 goes in the middle career: the smith 85%,
  the shop 5%, the tavern 9%. The gold rule, measured after spending (less the fee kept for the next hire): the middle career
  holds at most 1.4 hours of best-zone gold at any visit to 60, the unlucky tenth 3.2; keen players 2.5 (4.0). Past 60
  (reported): a month of morning and evening reaches level 101 and gold piles up, 165 hours held by the month's end, once
  every piece is at +5 and reforged; the Stronghold (Phase 7) is the plan's answer.
- Careers: morning and evening to 60 in 9.2 days (9.8 before Phase 5), once a day 18.1 (19.1): within the 10% of choice 12.
  Pacing (questing alone, no bonuses) unchanged: 16.0, 34.6, 74.1, 143.5 hours.
- Every run retuned against heroes who spend (the gear survey spends the same way): from level 12 on runs are about a fifth
  harder. Dungeons 43.53 (Wolfsbane Hollow) to 990.39 (the Shattered Throne), raids 81.7 to 1,012.95, chapters 2 to 10 67.35 to
  806.64, the Forgotten Beyond 720.85; the approaches' loot and the Ascended pay levels set again; bond hours 1, 2, 5 and 8 to
  ranks 2 to 5 (were 1, 2.5, 5.5, 8). Every run at its target; every class fork still within 3% (widest 2.9%, the
  Assassin–Shadowdancer and Archmage–Warlock from 60).
- Save version 9 (`UPGRADES[8]`, `tools/fixtures/save-v8.json`: a Dwarf Knight in the Frostbound Vault); `check.mjs` section 17.

Step 4, the reveal (sealed finds) and the wardrobe, as built (8 December 2026, within the choices above and Rob's word list; the
lines not in the list were written by Claude and told to Rob):
- Sealed finds: a find better than what is worn goes on at once, sealed (`sealed` on the piece): a bundle from questing, a chest
  from a run's rooms (Hidden Cache's find too), a coffer from a boss, a Legendary find and the Mythic weapon. Its power counts at
  once, so no run's odds wait; the sprite, the map's walker and every scene keep the slot's old look (`veil`) until it is opened.
  One sealed find a slot: a better one takes its place, keeps the look from before both, and the older goes to the bag opened.
  The shop's pieces come unsealed (they were seen before buying). The smith and the enchanter wait for a piece to be opened.
- The reveal (`js/ui/reveal.js`, the doc's "opening one is a moment"): "Open {n} finds." under the Map's top line, on the Hero tab
  and as a button on the welcome-back card; a sealed slot on the Hero tab is a parcel with "?" and its Gear row has "Open". The
  card shows the wrapping beside the hero in the old look; "Open" sends the piece flying to the hero, who takes its look, with
  "{name} unwraps it: {piece}." or, Epic and better, "Light spills out of it: {piece}." in a beam of light on a dimmed stage;
  then "Open the next (n left)" or "Done", or "Later". Opening is allowed in a run.
- In a run's scene (the doc's "a chest appears by the fallen foe"): each chest or coffer carried appears where the foe stood and
  joins a pile at the scene's left edge, up to four drawn.
- The Chronicle tells a sealed find by its wrapping alone, Rob's lines; it never names it, nor colours it by rarity. Written by
  Claude: Hidden Cache's sealed find "found a small chest hidden ...", the Beyond's Mythic weapon "came back from the Forgotten
  Beyond carrying a coffer, sealed and stamped: inside is a weapon that exists nowhere else in the realm.", its away line ",
  carrying a coffer with a Mythic weapon inside, still sealed", the Gear rows' "A small chest, unopened" and "worn, not opened
  yet". "While you were away" names no sealed find.
- The wardrobe (in the Bag, under auto-salvage): every look shown is kept (`hero.wardrobe`): the starting kit, each find opened,
  pieces worn from the bag, bought or reforged, the refitted kit on evolving, and at 40 the signature pieces. Slots with a choice
  are listed as tiles in their rarity's frame; tapping one shows it on a small figure of the hero, then "{n} dust to show it."
  and "Show"; "Show what's worn (free)" goes back. Twice the rarity's salvage: 4, 10, 28, 80, 200 dust, a Mythic weapon 500, a
  signature piece 200. A weapon offers only the class's own family; armour any style. A look shown over a slot the level-40
  signature covers draws the piece instead of the signature; evolving drops a weapon look of the old family and any look over
  a slot the new signature covers (the card shows each side so). The glow, emblem and wolf always show. A sealed weapon keeps
  the old one's attack too.
- Every rarity changes the sprite (Phase 5's done-when, the sprite half): `check.mjs` section 18 draws 1,617 steps up (21
  classes, every slot, every armour style, each class's weapon family, Common to Legendary, Mythic for weapons), each a
  different layer or colour. The 20 signature pieces of the level-40 classes replace their slot's look at any rarity (Phase 0's
  decision); the wardrobe can show the piece over them.
- The simulated player opens every find on each visit, so the simulator's results are unchanged (the report differs only in
  its running time); no retuning.
- Save version 10 (`UPGRADES[9]`, `tools/fixtures/save-v9.json`: a level-68 Elf Beastmaster in the Mirror Grotto); `check.mjs`
  section 18.

Step 5, sets in the game and the final balance report, as built (8 December 2026, within the choices above; the lines not in the
word list were written by Claude and told to Rob):
- Each of the nineteen dungeons and raids drops its own set (`data/sets.js`, `js/sets.js`): when a run is cleared, its boss's first
  find is one of the set's four pieces (a helm, armour, gloves or boots at random) 1 time in 4 from a dungeon and 1 in 2 from a raid;
  Epic at least, Legendary at an Ascended tier; none from a failed run, a chapter or the Forgotten Beyond. Its power is a find's at
  the run's tier, in the hero's own style, named for the set ("Rimelock Coif"). It goes on if it has more power, as any find
  (sealed, in a coffer), else to the bag; it is never auto-salvaged, nor salvaged by the bag's buttons for everything no better than
  worn, and a full bag salvages a piece of no set first. The smith upgrades and reforges it (reforging keeps the set); evolving
  refits it to the new style, still in its set ("Tidebell Hauberk" to "Tidebell Plate").
- Two pieces of a set worn (a sealed one counts) answer its trait in every run, after the companion's answer, never counting twice
  (in a chapter before the story companion's). Four add its role at a rank-1 companion's strength (Guard 15% fewer injuries, Striker
  +2% power, Mender rests 15% shorter, Delver Treasure finds a rarity better); with a companion of the same role along, the stronger
  counts. The run card suggests a companion for a trait the set does not answer.
- Where it shows: the run card's set part (the set, how many are worn and what they do, what it drops), the Gear and Bag rows ("Rimelock
  set, 4 of 4 worn: answers Armoured; Guard, 15% fewer injuries"), the Record's bonuses, the reveal ("A set piece: ..."), the wardrobe
  (each set look kept). Chronicle (Claude's lines): "From {boss}'s hoard: a {piece} ({rarity}, set piece). {name} kept it in the
  bag." and, opened, "Light spills out of it: {piece}, a piece of the {set} set ({n} of 4 worn)."
- Sets sit above the baseline (choice 11): nothing retuned. The simulated player judges a set piece by power, as any piece. The
  report's sets section, worked out for the typical hero at the run's level in the set's own run: two pieces lift it about 1.5 points
  (a raid 2), all four +1.3 to +3.9 (+2.0 in the middle, Striker sets the most); the plan guessed 3 to 5. The skills' rerolls since
  Phase 4 carry much of what an answered trait carried, so one more answer is worth less near a run's target. Two pieces take about
  9 clears of a dungeon (5 of a raid), all four about 33 (17). Careers wearing what has the most power find 3 set pieces by 60 (1 to
  5) and none wears two of one set without choosing to.
- The final balance report (`node tools/simulate.mjs`): pacing 16.0, 34.6, 74.1, 143.5 hours; careers morning and evening to 60 in 9.2
  days; every run at its target; every class fork within 3% (widest 2.9%, the Archmage and Warlock from 60); the gold rule met (at
  most 1.4 hours of best-zone gold held at any visit to 60 in the middle career, 3.2 the unlucky tenth; past 60 it piles up, for the
  Stronghold); with step 4's check that every rarity changes the sprite, Phase 5's done-when.
- Save version 11 (`UPGRADES[10]`, `tools/fixtures/save-v10.json`: a level-44 Orc Paladin in the Frozen Host with six sealed finds);
  `check.mjs` section 19.
- Decided by Rob before Phase 6 (8 December 2026), option C of three: four pieces of a set also add +2% power in the set's own run
  and its Ascended tiers (`SET_HOME_POWER`, set by the simulator), so a full set lifts its own run by +4.4 points in the middle (+3.2
  to +6.2), the plan's 3 to 5; it was +2.0 (answering both traits is worth less since the skills' moves). Nowhere else. Sets still
  sit above the baseline: nothing retuned. The words: "Guard, 15% fewer injuries, and +2% power in the Frostbound Vault".

## Phase 6 decisions
Approved by Rob before building (8 December 2026), with every answer Claude proposed and sets option C (see the Phase 5
decisions). Rob also asked for new World Bosses: Claude chose the eleven (five of Realmwalker's kept, six new). Five steps,
each playable on the phone and pushed live: 1, the looks in the sprite lab only (the Arena's fighters, the World Bosses, the
herald, the Nemesis walking its class line) and `tools/phase6-words.md` (every name and line Phase 6 will use) for Rob to read;
2, the Arena and the Daily Decree with its herald; 3, encounters; 4, the Nemesis; 5, World Bosses and the hard-rule checks (the
done-when). Each step bumps the save version with an upgrade and a fixture. Every run, chapter and fork stays at its target and
the gold rule holds; if careers come out more than 10% faster than 9.2 days to 60, Rob hears.
1. The Arena (the town's card, a sixth tab), from level 10, solo (no class, skills, companion or sets: Arena power is level, gear
   and race), a fight every 10 seconds against one of eight kinds at typical power for the level x (0.6 + 0.12 n), Realmwalker's
   success curve capped at 95%. After each win a wound roll of (0.04 + 0.03 n) x the injury multiplier; every Arena run ends in a
   wound. The Orc's first win never rolls for one (the Orc's Arena bonus). Renown 6 a win, a survival bonus up to +50% at five wins.
   XP set by the simulator for about 1.2 times questing an hour with rest counted, growing to fight 5 then flat. Gold 0.015 zone-hours
   x the fight number, at most half an hour of best-zone gold a run, so Arena gold never pays for healing (a wound costs at least 4
   hours of gold to heal, the rest floor of 2 hours priced at twice).
2. The Daily Decree: Realmwalker's twelve, reworded (`tools/phase6-words.md`), changing at local midnight (the time zone kept in the
   save; a questing step ends at midnight); prices are the shop's, the smith's and the tavern's; run length never applies to the
   Forgotten Beyond; no decree touches power or odds. The herald (Pim Corwell) at the top of the town's card, a strip under the
   Map's top line.
3. Encounters: 5% each two-minute questing step, at most three waiting, a third each lore, boon and dilemma. A toll 15% of the
   session's gold, at most an hour of zone gold and the gold held; the risky door half an hour of zone XP and gold with a 35% wound
   chance; boons half an hour of gold or XP, a sealed find, or 20 to 40 dust. 57 written: 12 anywhere and 3 for each zone.
4. The Nemesis: met at level 5 (a scene card); a level-40 class, walking its line (starting class to 5 defeats, level-20 to 10,
   level-40 after); gear a rarity up every three defeats (ten defeats, a rarity every two, after step 4). Power: typical at level 5 at first, the fifteenth defeat 1.7 times a typical
   level-60 hero, the Reckoning 1.5 times that. A duel is 20 minutes x the challenge (at least 5), pays an hour of zone XP and gold x
   challenge^1.5 and finds; four hours away after a win; a loss costs nothing, no wound. After the Reckoning: finish it (three times
   the Reckoning's pay, three finds, a named Legendary trophy weapon, never Mythic) or spare it (a companion answering two traits, no
   role, bond or move). Its marker on the map moves after each defeat.
5. World Bosses: open after the campaign, one rung at a time, "Something stirs" on the map, never named until felled. Three, four or
   five phases, each rolled like a boss room, with the companion along. Rung 1 about 26% for a typical level-60 hero, each rung 20%
   harder, the endless rung 5% harder a kill. Realmwalker's lengths, XP (x0.953 for II's zones) and renown; no gold, no finds. Wounds
   35% after felling, 85% after a lost phase, with the half floor.

Step 1, the looks (in the sprite lab), as built (8 December 2026; names, lines and looks chosen by Claude for Rob to judge,
`tools/phase6-words.md`):
- The World Bosses (`data/bosses.js`): 1 Old Hob, the Harvest King (Millbrook Fields, Undead and Swarm, new), 2 Nauris, Whom the Marsh
  Kept (the Sunken Marsh, Undead and Venomous), 3 Grathmaw, the Stone That Eats (Cragside Quarry, Armoured and Beasts, new; a stone
  drake drawn in code), 4 Cindrach, the Ash-Crowned (Emberfall Ruins, Infernal and Armoured; a fire of ash drawn in code), 5 Hesketh,
  Who Was Frozen Standing (the Pale Road, Warded and Beasts, new), 6 Velka, Who Spins the Pines (Hollowpine Reach, Venomous and Swarm,
  new; a spider drawn in code), 7 Threnn, First Voice of the Hollow Choir (the Rime Barrows, Undead and Warded), 8 Quill, the
  Unfinished (the Margins, Elusive and Warded, new), 9 Vespera, Queen of the Eternal Night (Stillwater Hollow, Elusive and Swarm),
  10 Ballaster, the Watchman Who Answered (the Threshold Watch, Armoured and Infernal), 11 Aeverin, Who Is Never Finished (the Unmade
  Country, Elusive and Infernal, the endless rung). Realmwalker's Sangrell, Golgoras, Umbris, Kaeloth and Vaurn are not back. Each
  has its phases' names, its veil and the story told once felled.
- `data/foes.js`: the Arena's eight fighters (`arena`: an Orc pit fighter, a Minotaur, a Lizardfolk duellist, a Boar-folk brawler, a
  Wolf-folk reaver, a Troll bruiser, a Goblin knife-dancer, a Wartotaur champion; `champion`, a red cape with a gold clasp, worn by
  every fifth fight's named champion), the eight LPC World Bosses (`boss`) and the herald (`npc`).
- `js/nemesis.js`: the Nemesis's class is one of the twelve level-40 classes (`nemesisClass` the one of its line after so many
  defeats, `CLASS_STEPS` 5 and 10, 3 and 7 after step 4), gear a rarity every three defeats (`nemesisRarity`, every two after step 4), the Reckoning after 15 (`RECKONING_AT`, 10 after step 4) with
  a Mythic weapon.
- The lab's Foes page: the Nemesis by defeats (0 to 15 and the Reckoning) and the line it walks; the Arena's fighters, plain or as
  champions; the eleven World Bosses in ladder order; the herald; the runs' skeleton and lizardfolk.

Step 2, the Arena and the Daily Decree, as built (8 December 2026, within the choices above; the numbers not in the doc were set
with the simulator and the lines not in the word list written by Claude, told to Rob):
- The Daily Decree: the twelve of the word list, picked from the date on the phone's own calendar (Realmwalker's day mixer, so
  the same date gives the same decree), changing at its midnight. The phone's time zone is saved, so the simulation never reads
  the device; questing steps end at midnight. XP, gold, finds, injuries and rests count everywhere (as a race's would), a run's pay
  in dungeons, raids, chapters, the Forgotten Beyond and the Arena, run length in dungeons, raids and chapters (never the Beyond;
  the half floor holds), prices at the shop, the smith and the tavern (not the temple, the Guild or the enchanter). None touches
  power or odds. A new decree is told once in the Chronicle (the herald's line, marked with a sealed scroll) and in "While you were
  away", however many midnights a gap crossed. The herald stands at the top of Millbrook's card; a strip under the Map's top line
  says the day's decree and opens the card.
- The Arena, Millbrook's sixth tab, from level 10: solo, Arena power level, gear and race (an Orc or Elf a tenth more, as in runs),
  a fight every ten seconds against a fighter of the typical level-L hero's power x (0.6 + 0.12 n), won 0.7 x ratio^1.675 (5% to
  95%), a wound after a win at (0.04 + 0.03 n) x the hero's injury bonuses (no class or skills), the Orc's first fight never rolling.
  A loss or a wound ends it, and the hero always leaves wounded (two injuries, and they rest). The wins bank XP (0.405 hours of the
  best zone's XP x the fight's number, to fight 5, set by the simulator) and gold (0.015 hours x the fight's number), paid at the end
  with the crowd's purse (+10% a win, to +50%); the gold never past half an hour of the best zone's; renown 6 a win. Every fifth
  fight is a named champion in a red cape. Started like a run, it is an outing's first part, then questing; questing, resting,
  the temple and runs wait while on the sand (under a minute in the middle). The "Wartotaur champion" kind is now "Wartotaur".
- Worth (`node tools/simulate.mjs`, "The Arena"): for the middle hero a run is worth 1.20 times questing an hour with the wound's
  rest counted (half the six-hour rest two wounds force), about 2.8 wins, 23 renown; the unlucky tenth's gear 0.75 to 0.92 times,
  the lucky tenth's 1.51 to 1.78 (the win curve is steep). Hard rule met: a run's gold is at most 6% of healing its wound (12% at the
  cheapest healing, every rest reduction stacked).
- The simulated careers now read the decree (`tz` 0); pacing, the forks and the run targets are measured without it, and all still
  hold. Morning and evening to 60 in 8.8 days (9.2 before; within the 10% Rob asked to hear about). The simulated player never
  goes into the Arena. Save version
  12 (`UPGRADES[11]`, `tools/fixtures/save-v11.json`: a level-24 Orc Knight in the Drowned Chapel); `check.mjs` section 20, and the
  hard rule "Arena gold never pays for healing" moved from waiting to checked.

Step 3, encounters on the road, as built (8 December 2026, within the choices above and Rob's word list; the readings and the lines
not in the list were Claude's, told to Rob):
- The 57 of the word list (`data/encounters.js`): twelve anywhere, a lore, a boon and a dilemma for each of the fifteen zones. At
  the end of each two-minute questing step one roll in twenty (about one every 40 minutes); a third each kind, each one of the four
  of its kind anywhere or the zone's own (never one already waiting); at most three wait, and while three wait nothing more happens.
  Only questing (not camp, a run, a rest or the Arena), so questing still never injures on its own: a wound comes only from the
  risky door the player chooses.
- What each is worth is fixed as it happens: the toll 15% of the gold the outing's time so far is worth in the zone (read for "the
  session's gold"), at most an hour of it, at least 1, never more than the gold held when paid (0.58 hours on average); the risky
  door, a boon of gold and a boon of XP half an hour of the zone's own XP or gold (no bonuses); a boon of dust 20 to 40; a boon's
  find rolled at the zone's tier as it is taken, sealed in a bundle if it goes on. The risky door wounds 35% of the time times the
  hero's injury bonuses outside a run (race, a starting class's perk, the worn properties, the brew, the decree; no class or skills,
  as the Arena), never below half; the card says the hero's own chance. One wound changes nothing while questing; a second starts a
  six-hour rest at once.
- Dealt with on the encounter card (Map notice, away card), not in a run or on the sand (the card says it waits). Lore leaves no
  Chronicle line. Lines written by Claude: a boon, "{name} took {title}: {+n gold / +n XP / +n dust / a find}."; "It waits until the
  run is over." and "... until the Arena is done."; the away card's "See the {n} things that happened on the road.". The Chronicle's
  mark is a signpost, in green.
- The simulated player reads lore, takes boons and takes the safe door on every visit (`meetAll`), so difficulty and the gold rule
  are set against a player who never gambles. A morning-and-evening career deals with 48 encounters on the way to 60; tolls are 2.5%
  of its gold. Careers to 60: 8.7 days morning and evening (9.2 before Phase 6). Every run, chapter and fork at its target, the gold
  rule met; four runs' Ascended pay levels moved a level as the dice shifted (Gallows Hill, the Cinder Maw, the Resin Halls, the
  Siege).
- The check that a month reaches about level 100 now takes the middle of six heroes, one of each race (one hero swings a level or two
  with its finds and encounters): 104.5 (101 to 107); it was 104 with the one hero before this step.
- Save version 13 (`UPGRADES[12]`, `tools/fixtures/save-v12.json`: a level-37 Halfling Mage questing in Hollowpine Reach); `check.mjs`
  section 21.

Step 4, the Nemesis, as built (8 December 2026, within the choices above and Rob's word list; the readings and the lines not in the
list were Claude's, told to Rob):
- Every hero meets one rival at the end of their first two-minute questing step at level 5 or more, where they are questing. Who
  they are (a given name, a family, an epithet, one of sixteen stories, and the level-40 class whose line they walk, from their
  name as the lab's Nemesis) is worked out from the hero's id and name, not rolled: meeting them changes no dice, so every
  simulated career, run, fork and the gold rule came out exactly as before (only the report's new section differs). The meeting
  is a scene card the next time the player looks (the rival facing the hero in the zone's backdrop: waiting, their story, "Not
  today, then. But soon."), a highlight in the Chronicle (a red mask) and a line in "While you were away".
- Their power: the typical hero's Arena power at level 5 (117) at first, growing 20.6% with each defeat to 1,947 at the fifteenth
  (1.7 times the typical level-60 hero's 1,145), and 2,920 at the Reckoning; tied to the Arena's typical hero (`typicalArena`, set
  by `tune`), so it needs no tuning of its own. Their class: the starting class to 5 defeats, the level-20 class to 10, then the
  level-40 class; gear a rarity every three; a Mythic weapon at the Reckoning.
- The duel: one on one (no companion, class, skills or sets), on Arena power, won on the Arena's curve (70% at even power, 5% to
  95%). Its terms are fixed as it starts: the challenge (their power over the hero's, a quarter to three), 20 minutes x the
  challenge (at least 5), a win paying an hour of the best open zone's XP and gold x challenge^1.5 (with the hero's XP and gold
  bonuses and the decree's run pay) and 1 + the challenge's whole part in finds (sealed in a coffer if they go on). It is an
  outing's first part, then questing; runs, the Arena, the temple and encounters wait. A win counts a defeat and they fall back to
  another zone the hero has open, away four hours ("licking their wounds"); a loss costs nothing (no wound, no gold, no defeat,
  they stay). Not with two wounds.
- The fifteenth defeat: they stop running, and the Reckoning waits at once, half as strong again. Won, the choice waits for the
  player (put in front of them once a visit, then on the map), never in a run: finish it (three times the Reckoning's XP and
  gold, three finds at the best zone's tier, and their weapon, "{F}'s Last Word" for a staff and so on, Legendary at the top of
  the range at that tier, never Mythic) or spare them (they go along as a companion for the rest of the hero's life, answering
  the two traits of their level-40 class, with no role, bond or move; with the Guild's eight, never hired, and taken along like
  them). Either way they leave the map.
- On the map the rival stands where they were last seen, in that region's close-up, by the zone (a spot for each zone, placed by
  a search so they cover no marker, name, chapter, or the hero on that zone; `check.mjs` section 7), their given name in red,
  dimmed while away; tapping them opens their card. While dueling the top line says "A duel with {F}", the chance and the clock,
  and the scene is the duel in the rival's zone.
- The simulator's "The Nemesis" section: 18 morning-and-evening careers that duel whenever the rival is there and otherwise run the
  newest dungeon or raid, 40 days. The middle career: the fifth defeat on day 3.6 (level 34), the tenth on day 6.1 (49), the
  fifteenth on day 10.6 (68), the Reckoning won on day 12 (level 76) by all 18; duels won 95% of the time before ten defeats and
  62% from ten to fifteen; 22 duels, 6 lost; duels pay about 1% of the XP earned. Dueling every look takes that look's run, so
  those careers reach 60 on day 8.7, the runners who never duel 7.2. The simulated player of every other measure never duels.
- Save version 14 (`UPGRADES[13]`, `tools/fixtures/save-v13.json`: a level-41 Dwarf Beastmaster in Kingsbarrow with Durra along);
  `check.mjs` section 22.
- Decided by Rob after step 4 (8 December 2026): ten defeats before the Reckoning, not fifteen; the rival grows faster to match and
  pays more. Built (no save change: a save with more than ten defeats loads at the Reckoning):
  - Their power grows 32.5% with each defeat (it was 20.6%), so the tenth leaves them at the same 1,947 (1.7 times the typical level-60
    hero's) and the Reckoning at 2,920. Their class steps at 3 and 7 defeats (`CLASS_STEPS`), their gear a rarity every two (Legendary
    from 8); the Chronicle's highlights at 3, 7 and 10; ten pips on their card.
  - A win pays four hours of the best open zone's XP and gold x the challenge (`NEMESIS.hours` 4, `steepPay` 1; it was one hour x
    challenge^1.5) and 2 + the challenge's whole part in finds (`NEMESIS.finds`; it was 1 +). Four hours chosen by Claude with the
    simulator so that dueling whenever the rival is there pays a little more than the run it replaces: three hours left those careers
    level with the runners (60 on day 7.3 against 7.2), four a little ahead.
  - The simulator, the same 18 careers: the third defeat on day 2.0 (level 29), the seventh on day 4.7 (46), the tenth on day 7.6
    (64), the Reckoning won on day 11 (level 76) by all 18. The middle chance is 95% (the cap) for defeats 2 to 7, then 75%, 60% and
    43%, and 19% at the Reckoning: the hero outgrows them early and they overtake the hero late, as before, in fewer duels. A won duel
    pays 2.9 hours of the best zone's XP in the middle (1.5 to 6.7); 18 duels a career, 7 lost; dueling careers reach 60 on day 7.1,
    the runners who never duel 7.2 (8.7 before). The gold rule holds (1.1 hours held at most). Nothing else moved.
- Then reshaped at Rob's word ("Reshape the rivals growth", 8 December 2026), since the hero outgrew the rival early and the rival
  outgrew the hero late: the rival's power now keeps pace with the hero's level (`rivalPower(level, defeats, reckoning)`), set so a
  typical hero of that level (`typicalArena`) wins the first duel 85% of the time, sliding evenly to 75% for the duel that brings the
  tenth defeat, and 55% at the Reckoning (`NEMESIS.chances`; the rival at 89%, 96% and 115% of the typical hero's Arena power). The
  terms are still fixed as a duel starts. A hero with better gear than typical wins more often. The pay is unchanged (four hours x
  the challenge), so with the challenge near 0.9 a win pays more: 3.7 hours of the best zone's XP in the middle (2.3 to 4.9).
  - The simulator, the same 18 careers: the middle chance at each duel 72% to 88% (95% for the second, a hero at level 17 to 24
    whose gear runs ahead of the typical), 62% at the Reckoning; the tenth defeat on day 7.1 (level 63), the Reckoning won on day 8
    (level 66) by all 18; 14 duels a career, 3 lost; dueling careers reach 60 on day 6.9, the runners 7.2. The gold rule holds (1.0
    hours). Nothing else moved.

Step 5, the World Bosses and the hard-rule checks, as built (9 December 2026, within the choices above and Rob's word list; the
readings and the lines not in the list were Claude's, told to Rob):
- The eleven of step 1 are a ladder that opens when the campaign is told ("Something stirs at Millbrook Fields.", a highlight): one
  rung stirs at a time, in order, and felling it wakes the next. The eleventh, Aeverin, is the endless rung: felled again and again,
  each time 5% harder and paying 5% more XP and renown. A swirl marks the stirring rung in its region's close-up (a small one on the
  world view), "Something stirs" with the chance; its card and the region card's World Boss section say "Something stirs at {zone}",
  the phases with the last veiled, the pay, the wound warning, the approach and "Who goes along". Never named until felled: the map,
  the card, the top line, the scene's label, the Chronicle and the away card all call it "whatever stirs at {zone}" until then.
- A World Boss is a run (type `worldboss`): its phases are fight rooms and its last the boss, each rolled like a boss room (failing
  twice as often), any phase carrying either of its two traits; the companion along, class, skills, sets and every move count as in a
  run. Fought outdoors in its zone, the boss drawn as in step 1's lab. Realmwalker's lengths (2.5 to 7 hours), XP x0.953 and renown;
  the phases held bank 40% of the XP, felling pays the rest and the renown; no gold, no finds, no shrine, no Hidden Cache. The
  approaches change its length, wounds and XP as in any run. A lost phase wounds 85% of the time, a felled boss 35%, each with
  every reduction and the half floor.
- Rung 1's difficulty (1,108.99) set by `tune` for 26% for the typical level-60 hero, each rung 20% harder. Worked out: rung 1 26% at
  60, 42% at 70, 62% at 100; rung 2 1% at 60, 24% at 100; rung 3 3% at 100; rungs 4 to 11 0% before 100. 2,000 played: 25%. 18
  morning-and-evening careers that fight the stirring rung whenever their chance is 40% or more: the campaign told on day 8.0 (level
  66), rung 1 felled on day 8.7 (71) by all 18, 3 rungs felled by day 40 (level 132); World Bosses 3% of the XP earned. The higher
  rungs wait for Phase 7's power, as planned. Nothing else in the report moved (the simulated player of every other measure never
  fights one).
- Realmwalker's hard rules together (`check.mjs` section 23): questing never injures on its own, unbeaten bosses (World Bosses too)
  never named, reductions stopping at half (World Bosses included), Arena gold never paying for healing: all checked. The fifth, only
  rebirth boons carrying power across rebirths, waits for Phase 7, which builds rebirth. That is Phase 6's done-when as far as it can
  be met before rebirth exists.
- Save version 15 (`UPGRADES[14]`, `tools/fixtures/save-v14.json`: a level-63 Tiefling Necromancer in the Shattered Throne, the
  campaign told); `check.mjs` section 23.
- Decided by Rob after step 5 (9 December 2026): the ladder stays as built, each rung 20% harder (rung 2 1% at 60 and 24% at 100,
  rungs 4 to 11 out of reach before 100), for now; to be looked at again once Phase 7's power is in.

Asked by Rob after Phase 6 passed, before Phase 7 (9 December 2026), built and pushed (no save change):
- The Arena is where renown is won, not another source of XP: XP a win 0.134 hours of the best zone's (was 0.405), so a run is worth
  about 0.4 times questing's XP an hour with the wound's rest counted (was 1.2, choice 1); renown a win `ARENA.renown` (1.56) times
  what a cleared run pays an hour at the hero's level (`renownRate` in `js/runs.js`, 6 + level / 4; was a flat 6), so the middle hero's
  Arena pays about twice a cleared run's renown an hour (fame 1.5 to 2.6 from the unlucky tenth to the lucky). Both set by `tune` and
  held by the report (`ARENA_TARGET` 0.4, `ARENA_RENOWN_TARGET` 2); gold and the hard rule unchanged. Renown's uses come in Phase 7.
- "While you were away" opens with a banner for each run, Arena run and duel of the gap (`awayResults` in `js/chronicle.js`): green
  for a success, red for a failure, its mark, the run's name, the pay and finds, or where it fell and what was kept, and a verdict
  (Cleared or Failed; a chapter Told or Went wrong; the Beyond Back whole or Came to grief; a World Boss Felled or Driven back, veiled
  until felled; the Arena its wins; a duel Won or Lost).
- The Map's bar has Millbrook and Keep buttons (`map-quick`) on both views; a close-up's road signs ("↑ Threshold", "↓ Frostmarch")
  are boards a fingertip can hit (`roadSign`) that go on to that region's close-up, or open its locked card while it is fogged.
- The scene shows the time left in the room (a run's room, a duel, an Arena fight) beside its bar (`beat-clock`).
- The Bag's wardrobe starts folded; tapping its heading opens or folds it.

## Phase 7 decisions
Approved by Rob before building (9 December 2026; Phase 6 passed his phone test), with every answer Claude proposed. Five steps,
each playable on the phone and pushed live: 1, the looks in the sprite lab only (the Stronghold on the keep drawn in code growing
at levels 1, 4, 7 and 10, the crests, the Hall's gallery and glass case, the five arcs' people and climaxes) and
`tools/phase7-words.md` part one, no save change; 2, rebirth and the Hall of Legends (the done-when), save version 16; 3, the
Stronghold, save 17; 4, the Bestiary, achievements, renown titles and the crest, save 18; 5, the five story arcs (part two of the
words read by Rob first) and the final balance report, save 19. Until step 5 a reborn hero tells the Footprints North again.
1. Rebirth: any time after the hero's campaign is told, never in a run, on the sand or in a duel; a card confirms it; questing or a
   rest is left.
2. Boons, Realmwalker's six: +5% XP, +5% gold, +3% finds, 3% fewer injuries, 5% shorter rests, +3% power; three of the six offered at
   random with the save's own dice; a repeat is worth half the last.
3. Inheritance: 10% of the old hero's gold, at most 500 (the doc).
4. Starts over: level, class, skills, gear, bag, gold, dust, renown, the story's progress, Ascended tiers, the World Boss ladder (from
   rung 1; bosses felled stay named), the rival. Stays with the save: the Hall, boons, achievements, the Bestiary, the Stronghold,
   stories told, bosses beaten, companions hired, settings.
5. The look kept: one look from any slot of the old hero's wardrobe, picked on the rite's card after the boon, shown free from level
   1; a weapon look shows only while the class uses its family, else it waits in the wardrobe. Cosmetic only.
6. Companions stay hired (no fee again), bond back to rank 1. A spared rival retires with their hero (named on the legend's page,
   not drawn); a rival never settled leaves ("never settled").
7. Sealed finds are opened at the rite, so the Hall shows the real gear.
8. The Hall: each legend drawn alone in their final look (Rob, after step 1: no companion or rival beside them); crest, name and
   title, race, class line, level, renown, story told and record; a legend's page with up to 30 Chronicle highlights.
9. The glass case: every Mythic weapon and rival trophy weapon a legend carried at the end.
10. The Legacy tab takes the Chronicle tab's place: Hall, Bestiary, Achievements, Chronicle. The Stronghold is the map's keep.
11. The Stronghold, seven buildings of ten levels, none adding power: the Training Yard +1.5% XP a level, the Counting House +2% gold,
    the Infirmary 2% shorter rests, the Reliquary +2% finds, the Runeworks 3% less dust at the enchanter, the Chapel 3% off the temple,
    the Guild 3% faster bond (30% at 10, never higher ranks).
12. The Chapel replaces Realmwalker's Forge Annex (the smith is where gold turns into power, and its prices were tripled in Phase 5).
13. Costs flat (the doc), Realmwalker's: 2,500 gold for level 1, each level 1.55 times the last (about 128,000 for level 10, 359,000
    a building, 2.5 million for all seven); no Tiefling discount or decree.
14. The keep on the map is drawn growing, each building at levels 1, 4, 7 and 10.
15. The simulated player buys power first, then drinks, then the Stronghold: the typical hero's power is unchanged.
16. The Bestiary, account-wide: Places (15 zones, 19 dungeons and raids, the Forgotten Beyond), Foes (each drawn once met), Bosses
    (hidden until beaten), the 57 Encounters, Rivals met, the 19 Sets; a locked entry says which zone to search.
17. No Bestiary milestone bonuses; a title at 100%.
18. About 30 achievements: Realmwalker's list in II's terms and II's own (a full set worn, an Ascended III cleared, the Beyond's longest
    expedition, a companion at bond 5, every encounter met, the Stronghold built, rebirths); each earns a title.
19. Renown titles at Realmwalker's thresholds (10, 30, 75, 150, 300, 600, 1,200, 2,500), from each hero's own renown.
20. Titles, achievements and the Bestiary are honours only (no bonuses); lasting bonuses come only from the Stronghold and the boons.
21. One title shown beside the name, picked on the Hero tab, with the crest.
22. The crest, Realmwalker's idea: a shield on a dark field, the class's icon in the race's colour, the border bronze, silver at 20,
    gold at 40; new icons for all 21 classes.
23. The five arcs of the doc run on the same ten chapters (zones, levels, lengths, traits, finds, difficulty, pay); only the people,
    words and climaxes change.
24. The first hero tells the Footprints North; each later hero draws a story this save has not told, never the same twice in a row;
    once all six are told all six open again, and a title marks it.
25. Each arc's escort comes from its own people, under the same rule.
26. A reborn hero with the power boon twice is at most +6% stronger: the ladder and the upper Ascended tiers move little.
27. The ladder is decided after step 5's report, which works it out at 20% a rung (as built), 12% and 10%, with the late runs' upper
    Ascended tiers.
Targets: the typical hero stays a first-life hero with no boon and no Stronghold; reborn heroes sit above it as a Halfling or a set
does, reported. The forks are rerun with a reborn hero. The gold rule to 60 is unchanged; past 60 the Stronghold takes the gold,
reported for reborn lives too. Later lives are expected to come out more than 10% faster once the Training Yard passes about level
6 (Rob told; the Training Yard's size is the dial). The fifth hard rule's check: reborn heroes with every boon against first heroes
built the same have equal odds in every run, Arena fight, duel and World Boss but for the power boon's exact share; the Stronghold,
titles, achievements, the Bestiary and the look kept change no chance.

Step 2, rebirth and the Hall of Legends, as built (9 December 2026, within the choices above and Rob's word list; the readings and the
lines not in the list were Claude's, told to Rob):
- Once the hero's story is told, a notice under the Map's top line and on the Hero tab says they may retire, with "Retire" (or why it
  waits: in a run, on the sand, in a duel); before that the Hero tab's story card says it opens when the story is told. The rite's card
  goes in steps: what happens, what stays and what starts over, "This cannot be undone."; the three boons offered (rolled with the
  save's dice the first time it opens and the same three after, each saying what it gives this line of heroes, "taken before" on a
  repeat); one look from the wardrobe or none, and the gold left; then the creation screen as "A new hero", headed with what was left
  ("From Brynn Ashford: 500 gold, the Blood Remembers, the Common staff weapon."). "Not yet" or "Back" at any step goes back; the hero is unchanged
  until "Begin".
- At "Begin": sealed finds are opened (so the Hall shows the real gear), the legend goes into the Hall, the Chronicle tells it under a
  laurel in gold ("{name} retired to the Hall of Legends at level {n}, {title}, and left {the boon} to every hero after them." and "{new}
  set out from Millbrook with {gold} gold and {name}'s boon."), and the new hero begins at level 1 in Millbrook Fields. Kept: the Hall,
  every boon left, the companions hired (bond from nothing, none along), the bosses beaten (named still), the Chronicle, settings.
  Started over: everything else of the hero, the story's progress, the Ascended tiers, the World Boss ladder and the rival. A rival never
  settled is "never settled" on the legend's page; a spared one retired with the hero.
- The legend's title is their renown's (Realmwalker's thresholds; the Untried below 10). The legend's page: their figure in their last
  look, crest, race and the classes they walked, level and renown, the story told, when they retired and how long they were on the road,
  who went along and the bond, the boon, the rival's end, their record (dungeons, raids, chapters, the Beyond, the Arena, duels, World
  Bosses, runs, gold, finds, injuries, renown) and up to 30 deeds from their Chronicle (a level only every tenth).
- The glass case holds every Mythic weapon and every rival's trophy a legend carried at the end, with whose it was ("taken from
  {rival}" for a trophy).
- The Legacy tab replaces the Chronicle tab (the Chronicle is its fourth sub-tab); Bestiary and Achievements say they come later.
- The fifth hard rule checked (`check.mjs` section 24): a reborn level-62 Archmage with every boon (the power boon twice) against the
  same hero with none has its power raised by exactly the boon's share in every run and World Boss, and the chance to clear equal to the
  first hero's at that power, the same as with the power boon alone; the Arena's and the duel's power the same way; and a reborn hero with
  the boons taken away has a fresh hero's power and odds. With it, every Realmwalker hard rule is checked.
- No simulated hero is reborn yet, so every run, chapter, fork, the gold rule and the careers are as before (step 5 reports reborn
  lives). Save version 16 (`UPGRADES[15]`, `tools/fixtures/save-v15.json`: a level-63 Tiefling Necromancer with the campaign told and
  the rival finished, the trophy in hand); `check.mjs` section 24.

Step 3, the Stronghold, as built (10 December 2026, within the choices above and Rob's word list; the readings and the lines not in the
list were Claude's, told to Rob):
- The keep's card on the map: the words list's line, the keep in pixel art (swiped sideways, opened on the tower, its walls by the levels
  built in all), the Adventurers' Guild as before (with "Bond grows {n}% faster, thanks to the keep's Guild hall." once the Guild hall
  is built), then the seven buildings: each drawn at its stage (greyed before level 1), "{building}, level {n}: {gives}.", "Raise it to
  level {n}: {gives}, for {price} gold." and "Build: {price} gold" (with how much is short), or "Built to the top.". The map's keep is the
  pixel-art keep, growing at 14, 35 and 70 levels in all. The Chronicle (a tower, in bronze): "{name} paid {n} gold to raise the
  {building} to level {n}." The Hero tab's Record: "The keep: +12% XP, +8% gold, ...".
- Building is allowed at any time, in a run or on the sand too (Claude's reading: it changes no chance, and an outing is eight hours).
  The keep is the hero's (`hero.keep`) and goes to each new hero at the rite, as the boons do.
- What each building does, exactly: XP, gold and finds everywhere they count; rests (the half floor holds with every reduction
  stacked); the Chapel takes its share off healing, halving a rest and unbinding skills; the Runeworks off every enchantment; the
  Guild hall adds to every second of bond in runs. None touches power, injuries, speed, pay or any chance (`check.mjs` section 25, the
  fifth hard rule's companion: the Stronghold changes no chance). Arena gold still never pays for healing with the Chapel at 10 (18% at
  the cheapest).
- The simulated player (choice 15) builds only once there is no power left to buy at any price (every piece at +5 and reforged as far
  as it goes, nothing better in the shop), after the drinks: the cheapest next level, again and again. So nothing before level 60 moved:
  every run, chapter and fork is at its target as before, and the gold rule to 60 is unchanged. Past 60 (18 morning-and-evening careers
  for a month): the first level is built about day 16, the keep takes 42% of the month's gold (about 635,000), each building reaches
  level 6 to 8 (48 levels in all), and the gold held past 60 falls from 159 hours of income to at most 13 (the unlucky tenth 21), all of
  it saved toward the next level. The keep's XP and gold carry a first life one level further in the month (104.5 against 103.5).
- The check that a month reaches about level 100 measures the level curve with heroes who never build (`noKeep`): six heroes who build
  reach 102 to 108 (106 in the middle), past its five-level slack.
- Save version 17 (`UPGRADES[16]`, `tools/fixtures/save-v16.json`: a reborn level-7 Dwarf Squire in the Ashen Crypt, one legend in the
  Hall); `check.mjs` section 25.
- Asked by Rob after step 3 (10 December 2026), built and pushed (no save change): the Guild's section of the keep's card folds
  (`guildPart` in `js/ui/map.js`), shut at first, its heading saying who goes along; it stays as left while the game runs, and every "To
  the Guild" opens it. A building's "Build" is gold when the hero can pay for it, grey when not. Tested at 375 x 812 in the browser.

Step 4, the Bestiary, achievements, titles and the crest, as built (10 December 2026, within the choices above and Rob's word list; the
readings and the lines not in the list were Claude's, told to Rob):
- The Legacy tab's Bestiary: the share of the realm recorded, then six pages. Places (15 zones, 19 dungeons and raids, the Forgotten
  Beyond: who was first, times cleared; fog before). Foes (46: each run's foe of each trait, the Ashen Crypt's Swarm only at its
  Ascended tiers, the Beyond's eight; a dark shape that says where to search until met; a foe that beat the hero counts as met).
  Bosses (40: dungeons, raids, the ten chapters, the eleven World Bosses; behind a veil, neither drawn nor named, until beaten; a
  chapter by its number, a World Boss by its zone). Encounters (57, once dealt with; those left are one row a place with their
  number). Rivals (met, with how it ended; not counted in the share). Sets (19, counted by the piece, 76; a sealed piece once opened).
  The chapters' and World Bosses' own lesser foes are not on the Foes page; the later arcs' climaxes wait for step 5.
- Achievements: 37, earned across every hero and kept for ever, each with a title; those not earned say how far they have come. The
  Chronicle tells each as a highlight under the laurel, as it does each new renown title; "While you were away" tells both.
- The title: renown's, changing by itself, until another earned is picked on the Hero tab; a new hero starts with renown's. A legend
  keeps the title they wore when they retired.
- Honours only (choice 20), checked: with every achievement, the whole Bestiary and a title the same hero has the same power and chance
  in all 41 runs, and the same day after it, dice and all. No dice are rolled, so nothing in the simulator moved.
- An older save fills what it remembers: zones walked, bosses beaten with their runs and foes (once each, put down to the save's first
  hero), set pieces carried or in the wardrobe, encounters its Chronicle still tells of; achievements already reached are earned
  without a line each in the Chronicle.
- 100% (Every Page) and the Top of the Ladder are out of reach while the World Bosses' upper rungs are (decided after step 5's report);
  Every Tale needs step 5's arcs.
- Save version 18 (`UPGRADES[17]`, `tools/fixtures/save-v17.json`: a level-35 Dwarf Berserker, reborn once, one legend in the Hall);
  `check.mjs` section 26.

Step 5, the five later stories and the final balance report, as built (10 December 2026; Rob read the words and said "I'm happy. Proceed
with your choices."; the readings not in the plan were Claude's, told to Rob):
- A save's first hero tells the Footprints North; each later hero a story this save has not told, never the same twice running; after the
  sixth all open again (told in the Chronicle, the achievement Every Tale). The story is drawn when the rite is first opened and said on
  the creation screen ("The new hero will tell ...") and on the Hero tab until chapter 1 is told. Every later story has the campaign's
  numbers exactly (zones, levels, lengths, traits, rooms, finds, difficulty, pay), its own people, escorts, words and climaxes.
- The Bestiary lists a later story's climaxes under its name once beaten; they do not count toward the share (Claude's suggestion, taken).
- Two stale lines corrected: the last chapter's card and its ending no longer say rebirth comes in a later update.
- The final balance report (`node tools/simulate.mjs`, about seven minutes; `tools/lives.mjs` plays lines of heroes and the ladder at other
  steps). Every pacing, run, chapter and gold target as before. Found: what was reported past level 60 (the World Bosses, the Ascended
  tiers, the forks from 60) used level-60 gear, while real gear grows from 836 power at 60 to 1,002 at 72 and 1,101 at 100. The World Boss
  and Ascended tables now use the gear really worn (rung 2 is 61% at level 100, not 24%; rung 3 28%, not 3%).
- Lives after the first (54 lines, four lives): retiring as soon as the story is told, later lives reach 60 in about the same time (6.8 to
  7.1 days against 7.1), since nothing is built in the keep by then; staying a month in each, 10 to 15% sooner (the Training Yard is at
  10 by the second life), as expected. Gold to 60 within the rule in every life. Past 60, once the keep is full (early in the second
  month-long life), gold piles up again: 395 hours held in the second life, 621 by the fourth.
- The forks from 60 in the gear really worn: the Dragoon earns 6.1% more than the Paladin and the Warlock 4.4% more than the Archmage, outside
  Rob's 3% (the report lists both as not met); the others are within it. For a reborn hero with every boon twice and the keep at 7 the
  Dragoon leads by 7.5% from 40 and 9.9% from 60, and the Raider (4.8%) and the Assassin (4.7%) are out from 60 too. More power is worth
  little to a hero who already clears nearly always, so classes whose bonus is power fall behind those that are fast or better paid. The
  Paladin's and Dragoon's gaps at 40 to 59 and from 60 differ by 7.8 points, so no one number on either class can mend both spans. Mended
  after step 5 (below).
- The ladder (choice 27; Rob then chose 5%, below): rungs felled by the middle career after 30 and 90 days, at 20% a rung 3 and 4; 12%, 4 and 5; 10%, 5
  and 5; 5%, 7 and 11 (9 of 18 careers fell the top rung by day 90). Claude suggests 5%. At 20%, 12% and 10% no career fells the top rung, so
  the achievements Top of the Ladder and Every Page stay out of reach. The power boon twice (+4.5%) moves the odds by 3 to 9 points. The Shattered
  Throne and Vigil at Ascended I are 59% and 52% at level 100, at II 1%.
- Save version 19 (`UPGRADES[18]`, `tools/fixtures/save-v18.json`: a level-44 Dwarf Berserker, reborn once, in chapter 7); `check.mjs`
  section 27.

Decided by Rob after step 5 (10 December 2026: "Set world boss to 5% and rebalance as you see fit."), built and pushed, no save change:
- Each World Boss rung is 5% harder than the last (`WORLD_BOSS.step` 1.05; it was 20%); rung 1, the endless rung's 5% a kill, XP and renown
  unchanged. The middle career fells 4 rungs by day 14, 7 by day 30, 9 by day 60 and all 11 by day 90 (9 of 18 careers); World Bosses pay 16%
  of the XP of a career that fights them. At level 100 the typical hero has 78% at rung 2, 52% at rung 5, 1% at rung 11.
- The level-40 classes set again for the gear really worn past 60 and for reborn heroes (numbers by Claude): Paladin power 1.22 to 1.15,
  reward 1.09 added; Dragoon power 1.02 to 1.09, runs 0.8 to 0.88 as long; Warlord reward 1.13 to 1.14; Raider 1.22 to 1.2; Assassin 1.16 to
  1.15; Shadowdancer 1.04 to 1.05; Archmage power 1.22 to 1.2, reward 1.1 to 1.12; Warlock power 1.11 to 1.13. Skills: the Dragoon's Charge
  and Dragonflight 2% to 1% shorter a rank, the Warlock's Pact and Greater Pact +2% to +1% a rank (both fill after 60 and never lose
  worth, as power does). The twelve classes' average power is still 1.15 and neither skill touches odds, so no run was retuned. Keep that
  average when setting class power again, or every run from level 40 needs `tune`.
- Every fork is within 3% in every span, play and gold worth, for a first hero (widest 2.9%, the Warlord and Raider at 40 to 59) and for a
  reborn one with every boon twice and the keep at 7 (widest 2.8%). `check.mjs` section 15 and the report judge both in the gear really worn.

## Phase 8 decisions
Approved by Rob before building (10 December 2026; Phase 7 passed his phone test), with every recommendation Claude made and one ask of his
own (the campfire, in step 1). Seven steps, each pushed live and ending with a short phone checklist; each waits for Rob's look at the one
before: 1, tidying up; 2, sound and music; 3, the Footprints North rewritten; 4, all the other words; 5, weather and run moments; 6, a use
for late gold; 7, the last check (every screen, the checks, the balance report, old saves, the final phone test).
Rob's rules for the phase: rewritten words are read by him before they go in the game; the LPC credits stay complete and exact; no change to
the balance or to existing saves but what the plan names.
1. The Footprints North keeps its plot, people, places and chapter titles; its lines are rewritten: the carter named and paid off, the
   Hollow Choir given clear reasons, Corwen not vanishing after chapter 8, more humour.
2. Weather in the questing scenes (step 5): looks only, by zone, off with reduced motion.
3. Run moments (step 5): a move's name over the hero as it fires; the hero's fall on a lost room.
4. A home screen icon, as Tavernborn's; no offline play. On an iPhone the icon may keep a save of its own, so Rob is told to copy a save
   string first.
5. Late gold (step 6): plinths in the Hall (plain stone, marble, bronze, silver, gold), no power, save version 20; Rob looks at them first.
6. Run cards: the chance, who goes along, the approach and the button in easy reach, the rest folded under "More".
7. A calmer Chronicle (step 4): routine salvage joined into one line; lines already written stay.
Sound (step 2): one sound a moment, coins when spending, a chime on welcome back, silent questing, a darker map theme; mute, effects, music,
volume and a test sound in Settings (mute off, effects on, music off, 60%), kept on the device and not in the save; a listening page first.
Left out: balance changes and new content, offline play, recorded sound and voices, rewriting the five later stories, the rivals' names.
Noted for step 4: "kept them" for names such as Warcoat of Rings (`js/chronicle.js`), finds without an article, the hero's whole name
repeated, the decree that "pays double" for +25%, raw hair names at creation, Footprints-era moments and encounters told to later heroes, the
Gilded Ossuary's two moments, "Nobody answers Elusive; nobody answers Warded" on run cards, `again` unused in `data/bosses.js`.

Step 1, tidying up, as built (10 December 2026; no save change, no balance change):
- The campfire (Rob's ask; `js/ui/campfire.js`, its motion in `css/backdrops.css`): bigger, drawn in pixel art at the sprites' own scale, with
  embers and sparks rising off it; still under reduced motion. At camp and while resting. A resting hero or companion sits on the ground: LPC's
  third sitting frame, the chair pose, is left out of `sit` in `js/sprite.js`.
- Run cards (`runCard`, `beyondCard`, `bossCard`, `chapterCard` in `js/ui/map.js`): the chance, the traits, who goes along, the approach and one
  line of pay (`paySum`), then "More about this" (`moreBox`, folded, left as the player last had it) with the set, the moves, the rooms and the
  small print; the button to go in held at the card's foot (`goBar`). The Ascended picker is in reach once a tier is open, else under More; the
  injury warning is in reach when the hero is hurt.
- The Map's stacked notices are tiles, two to a row (`waiting`): choose a class, skill points, finds, the road, retire. The Hero tab keeps
  its full notices.
- Touch targets: `.btn.small` is 44 px. The smallest text was raised to about 0.7rem, the map's close-up names to 10 units.
- Settings: a new About, the credits inside the game (`js/ui/credits.js`, every record of `data/credits.js`, shared with the lab), "Time away"
  gone, Start over last and saying that it deletes everything.
- The home screen icon: `manifest.webmanifest`, `assets/icons/`, drawn by `tools/make-icons.html`. `index.html` shows a title while the files
  load, and "Try again" if one does not arrive (a black page before).
- `tools/footprints-words.mjs` held the Footprints North rewritten for Rob to read (`tools/phase8-words.md`); step 3 moved it into the game.

Step 2, sound and music, as built (10 December 2026; no save change, no balance change; the sounds and the theme are Claude's, for Rob to judge):
- `js/audio.js`: thirteen sounds and the theme, made in code with Web Audio (nothing downloaded, nothing to credit). `SOUNDS` in the doc's order,
  then coins and the welcome-back chime; `pickSound(events)` the one that matters most (pure, read by the checks); `playEvents` plays it. A chapter
  told and a World Boss felled have their own sound instead of a cleared run's; a won duel sounds as a cleared run, a lost one as a lost room;
  a find still sealed always makes the plainest sound, and its rarity is heard as it is opened. Salvage, the enchanter (dust) and achievements
  are silent: the doc does not list them.
- `js/main.js` hands over the events: a live second's in `tick`, an action's in `perform` (with the seconds caught up before it, so one sound for
  both); time away plays only the chime, which waits for the first tap, as phones demand. Nothing in the simulation knows of sound.
- The theme (`BARS`, `playBar`): E minor, 32 bars at 70 beats a minute, 110 seconds, then round again, on every tab; every sound is in its key.
- Settings' Sound card (`soundCard` in `js/ui/settings.js`): mute, effects, music, volume, a test sound; kept in localStorage under
  `realmwalker2.sound`.
- The listening page (`sounds.html`, `js/ui/sounds.js`): the theme and every sound, numbered, for judging any sound changed later. Rob approved the
  sounds and the theme (10 December 2026); until then the game was silent unless the page's trial switch was on, and that gate is gone.
- Levels were measured, not heard, by rendering each sound off the page: peaks under 1, and loudness compared above 350 Hz, about what a phone's
  speaker carries. `check.mjs` section 28.

Step 3, the Footprints North rewritten, as built (10 December 2026; Rob approved the words, the sounds and the theme together): every line of
`tools/phase8-words.md` moved into `data/campaign.js` word for word (each blurb, opening, scene and ending, and the Chronicle's last line,
`CAMPAIGN.told`), compared line by line after the move; Nat Purslow, the carter, joined `CAST` (a Human in plain leather with his boots back,
drawn when he speaks at the end of chapter 10). Plot, people, places, titles, climaxes and every number unchanged; no save change. Lines already in
a save's Chronicle stay as they were written. `tools/footprints-words.mjs` was retired; its fit rules (line lengths, no climax named before it is
beaten) moved into `check.mjs` section 10. `phase8-words.md` stays as the record of what Rob read.

Step 4, all the other words, as built (10 December 2026; Rob approved `tools/phase8-words-2.md` as written; no save change, no balance change):
- A calmer Chronicle (`join` in `js/chronicle.js`): finds salvaged, and Common to Rare finds of no set kept in the bag, join one line for the outing
  or the run ("In the Unmade Country, Odo salvaged 12 finds for 230 dust, and kept 3 in the bag."; "During chapter 3, ..." in a chapter),
  moved to the end as it grows, with a piece a full bag salvages; drinks bought one after another share one line ("Before setting out, ...");
  "runs into something" is no longer written (the Map's tile and the away card say it waits). A joined line is known by its words alone
  (`TALLY`, `DRANK`), since a saved line keeps only its time, kind, words and marks, and never joins across a 'road' line. A month of three
  heroes wrote 3,815 lines where it wrote 6,706. `check.mjs` section 2 counts the rarities found from the events.
- Wording: the hero's first name in everyday lines (`firstName`; the whole name in the first lines, the rite and the Hall); finds with "a",
  "an", "the" or none (`aPiece`, `thePiece`), "it" or "them" by the head noun; the smith, enchanter and reforge lines without "the The";
  the road's lines say where ("On the road in {zone}, ..."); the Wardens' Bounty "a quarter more"; Aeverin's own line from the second kill
  (`again` in `data/bosses.js`, carried on the run's boss); run cards' "Nobody answers Elusive or Warded" (`answerSentence`); hair styles
  named at creation (`label` in `HAIR_STYLES`); the Orc's out-of-date Arena note gone.
- After the Footprints North (`walkersNorth` in `js/runs.js`: only while that story is being told), nine road moments (`later` in
  `data/zones.js`, by index) and four encounters (`LATER` in `data/encounters.js`, `encounterText`) read their second version; no dice
  change. Six new moments each for the Unmade Country and the Gilded Ossuary (only which line is told changes).
- A welcome on the Map for a player's first hero (`welcome-note`, while the Hall is empty), until "Got it", kept on the phone under
  `realmwalker2.welcomed`.
- The five later stories checked lightly: nothing to fix.

Step 5, weather and run moments, as built (10 December 2026; no save change, no balance change, no new words; the looks are Claude's, for
Rob to judge):
- Weather (`js/ui/weather.js`, `weather` on each zone in `data/zones.js`, the layer in `css/backdrops.css`): in the questing scene only,
  each zone from its own list (Millbrook mostly clear, with rain and mist; Thornwood leaves; the Marsh mist; Cragside dust; Emberfall
  embers and ash; the Ossuary gold motes; the Frostmarch snow, flurries and at the Barrows a blizzard; the Margins ink; Stillwater mist;
  the Peaks and the Watch wind and snow; the Unmade Country pencil strokes), picked from the day, the three-hour window and the zone with
  no dice (`weatherNow`), so it changes a few times a day and is the same on any phone at the same hour. Drawn as two layers of drops
  sliding (the nearer bigger and faster), dimmed at night; hidden under the phone's reduced motion. Never in the save, never in the
  simulation (`check.mjs` section 29).
- Run moments (`moments` in `js/ui/map.js`, called by `js/main.js` with each second's and each action's events): a class's move or
  capstone (`cast`) shows its name rising in gold over the hero, a companion's rank-5 move (`move`) in blue over them (`say` in
  `js/ui/run-scene.js`, `.rs-say` in `css/runs.css`; still and fading under reduced motion). A run, duel or Arena fight lost: the scene
  stays on the room where it was lost for 4.5 seconds (`FALL_MS`) with the hero falling (LPC's hurt, played once and held,
  `once` in `SpriteView.set`), the words above and below as they were, then goes on to questing. Only live play shows them; time away
  is told in "While you were away" as before.

Step 6, a use for late gold, part one (10 December 2026): the plinths' looks in the sprite lab only, for Rob to judge before they go in
the game; no save change, nothing in the game changed. `js/ui/plinth-px.js` (`plinthCanvas(id, scale)`, drawn as the keep is: a 66 x 20
grid in the sprites' outline): plain stone (coursed, chipped, a crack), marble (veined, an inset panel), bronze (dark stone, bronze cap,
band and base edge, a riveted plaque), silver (pale marble, silver trim, a star), gold (black marble veined and trimmed in gold, a laurel
with a red tie, a glint). `PLINTHS` in `data/legacy.js`, the prices Claude proposed: each step's gold from the one before, 100,000,
250,000, 500,000 and 1,000,000 (1,850,000 from stone to gold, about what a month-long later life holds spare past 60). The lab's Legacy
page stands its four example legends on gold, silver, bronze and marble and shows the five side by side.

Step 6, part two, as built (10 December 2026; Rob passed the looks and prices: "Looks good to me."): save version 20 (`UPGRADES[19]`,
`tools/fixtures/save-v19.json`: the reborn level-44 Dwarf Berserker in chapter 7, one legend in the Hall). Each legend keeps its plinth
(`plinth`, 0 plain stone to 4 gold); a new legend starts on plain stone. A legend's page (`showLegend`, `plinthPart` in
`js/ui/legacy-tab.js`) shows the plinth, says what they stand on, and has "Raise it to {plinth}: {gold} gold" (primary when the hero can
pay, greyed with what is short when not, "Raised as high as it goes." at gold); `raisePlinth` in `js/actions.js`, any time, a run included,
with the living hero's gold (`stats.plinths`); the Hall draws each legend on theirs. The Chronicle (a laurel, Claude's line): "{name} paid
{gold} gold to raise {legend}'s plinth to {plinth}." Looks only (`check.mjs` section 30: power, every chance and the day after, dice and
all, unchanged). The simulated player (`building` in `tools/play.mjs`) raises plinths once every building of the keep stands at 10, the
cheapest next step first. The report's 54 lines of month-long lives (`tools/lives.mjs`, the middle line): the most gold held past 60 falls
from 155 hours of income to 69 in the second life, 491 to 139 in the third and 481 to 219 in the fourth, most of it saved toward the next
step; by the fourth life's end every legend stands on silver, some on gold. The first life and every other number in the report are
unchanged.

Step 7, the last check, as done (10 December 2026, after Rob passed step 6's phone test; nothing in the game changed, no fix was
needed): every saved version, 1 to 19 (`tools/fixtures/`), loads as version 20, comes back exact through the save string, and plays a
week on with the same result either way. Every screen at 375 x 812 in the browser, measured for taps under 44 px and anything wider
than the phone: creation's three steps, a new hero's map and welcome, a level-63 hero's map with its tiles and decree, the world view,
all four close-ups and every marker's card (28: zones, dungeons, raids, the Beyond, the town, the keep, the World Boss), the town's six
places, the keep's card with the Guild open, the Hero tab's four sub-tabs, the Bag, the Legacy tab's four, Settings, opening finds, the
road, the rite, a legend's page, the title picker, a run under way; the sprite lab's twelve pages and the listening page. All passed but
the licence links inside the credits' text (links in running text, left as they are). No file missing on the local server or the live
site (111 files, no console errors). `node tools/check.mjs` and `node tools/sprites.mjs check` pass (0 failing); the 163 art sheets the
game draws each have their credits record; the balance report meets every target.

## After Phase 8: the Sigils
Asked by Rob (11 December 2026): set pieces were replaced by better finds before a set could be finished, and old pieces were a burden
to carry. Rob read and approved `tools/sigils-plan.md` (Rob's own idea: the enchanter captures a piece's essence for dust), with its
recommendation to leave every run's target alone. Built (save version 21, within the plan; the lines not in the plan were Claude's):
- The enchanter draws a set piece's sigil (worn or in the bag, opened, not in a run) into the hero's Sigil Book for 10 + 2 x the set's
  run level in dust (12 for Ashwarden to 130 for Watchfire; the Runeworks takes its share). The piece is left as it was. The hero carries up
  to four sigils, one a set slot; carried sigils do what worn pieces did (two answer the trait, four the role and +2% at home), worn pieces
  count for nothing. Free to change outside a run; a new sigil is carried at once if its place is empty.
- A set drop is always a slot whose sigil the hero has not drawn (any slot once all four are). A piece whose sigil is not drawn is kept
  from salvage as set pieces were; once drawn it is ordinary gear.
- The book is the hero's own and empties at the rite (the fifth hard rule holds); the Bestiary is unchanged. Matched is "Carry all four
  sigils of one set". Old saves draw every set piece worn, in the bag or in the wardrobe free and carry the worn ones.
- Written by Claude, not in the plan: the opened set piece's Chronicle line is now "Light spills out of it: {piece}, a piece of the {set}
  set. The enchanter can draw its sigil." (without the last sentence once drawn), the reveal's line is the Gear row's, and the picker's
  "Carry nothing".
- Nothing retuned: the typical player draws no sigil and set drops pick from all four slots for them, so every simulated career,
  run, fork and the gold rule are as before. `check.mjs` section 31; section 19 rewritten for carried sigils.

## After the Sigils
Asked by Rob (12 December 2026), no save version change, no balance change:
- The shop and the Bag hold a piece up against what is worn by base power (`base`, the power it was found with, before the
  smith's upgrades), so the player sees what each piece can become; the shop adds the worn piece's power now when it is upgraded,
  and a Bag row its base when upgraded. What goes on by itself (finds, a piece bought) and the salvage buttons still go by power.
- Every Mythic weapon is named for its class (`MYTHIC_NAMES` in `data/loot.js`, one for each of the 21, Claude's names; `mythicName`,
  `isMythic` in `js/loot.js`), its name standing alone as a relic's ("Dawnbreaker", "the Quiet Hour" in a line). It keeps its name
  when its hero evolves within a family; refitted to another family it takes the new class's. The roll that once picked an ordinary
  name is still made, so no dice moved. An older save's Mythic weapons (worn, in the bag, in the Hall's glass case) are named as it
  loads (`nameMythics` in `js/save.js`): a weapon of another family than the class's takes the nearest class of the line back that
  fights with it, else the first that does. The smith's Chronicle line takes the piece with its article ("The smith took
  Dawnbreaker to +3"). `check.mjs` section 32.
- The Hero tab's Record has a Renown card (`renownCard` in `js/ui/hero-tab.js`): the renown, the title it brings, a bar to the
  next title with how much more it takes, the nine titles of `RENOWN_TITLES` (earned ticked, the one held lit, the next dashed,
  the later dimmed) and where renown is won. In the Sigil Book a set whose sigils carried are working (two or more) shows green
  with a soft glow (its places and its line, `active`); a set carried alone stays gold.
- Free skill points (Rob's option A, 12 December 2026; no save version change): he found that every hero of a level-40 class
  filled its whole tree by level 72, so builds came out the same. The points of levels 62 to 72 (six) now go into any tree of
  the hero's line, not only the level-40 one: 36 points for 49 places, so no hero fills every tree. Points to 60 are as before
  (9, 10, 11, each its own tree's); the free ones wait for the level-40 class. The skill card says them once above the trees
  ("4 free points, earned past level 60, can go into any of {name}'s trees."; before 62 a level-40 hero reads when they come),
  and each tree's line says "free points" where only they can go. A save that has used more free points than it has earned
  unlearns the trees past their own points (`tidySkills` in `js/save.js`); no save made before this can have. The simulated
  player spends them where its dice fall, as any point. Every class fork still within 3% (first hero widest 2.9%, the
  Warlord and Raider at 40 to 59, as before; reborn widest 2.6%, was 2.8%). Nothing below level 62 changes, so no run was
  retuned. `check.mjs` section 33.

## The dragons redrawn
Asked by Rob (14 December 2026): the dragon foes in the keep's pixel-art style. First built in the sprite lab only, as the keep was,
for Rob to judge; then put in the game at his word the same day ("Yeah update all the drawings."). No save or balance change:
- `js/ui/dragon-px.js` draws them in code at the heroes' scale (one pixel of the drawing is one of the hero's, three times over in
  a run; the first drawings were four to six), lit from the upper left, with scales, belly plates, spines, horns, claws and teeth,
  in the heroes' dark outline: the Breath Below (the Cinder Maw) a winged dragon on four legs, its mouth glowing and smoking; the
  Old Wyvern of the Split, its wing torn and its hide scarred, and the Split Stair's young wyverns at four fifths its size;
  Grathmaw a wingless drake with boulders and moss on its back; the Rope-Wyrm bound in the hauliers' rope, the end of it in its
  jaws; the Charcoal Wyrm smouldering. Each keeps its first drawing's colours (`pal`).
- The foes in `data/dungeons.js`, `data/bosses.js` and `data/arcs.js` carry `form`, `detail` and `size`. `js/ui/foes.js` hands a foe
  with a `form` to `js/ui/dragon-px.js`, so everything that draws a foe draws the new dragons: a run's scene (`foeCanvas`, three
  times over with its shadow on the ground: the Cinder Maw, the Split Stair, the Grathmaw fight at Cragside Quarry, and the
  climaxes of the Second Bell's and Eleven Blades' chapter 5), the Bestiary (`foeBitmap`, one to one without the shadow, which
  `js/ui/bestiary.js` draws twice over as it does its LPC figures: a boss in a box of its own, `.book-art.dragon`, 148 by 122 in
  `css/game.css` (`.book-art.px` since the other monsters, as tall as it needs), a foe in its tile) and the lab's Foes and Stories
  pages. Every other foe is drawn as before.
- The lab's Dragons page shows each in its run's scene facing the hero, edge to edge as the game's scene runs on a phone (the lab
  loads `css/backdrops.css` and `css/runs.css` for it), and "As first drawn" the drawing the game used before. At 375 wide
  Grathmaw's tail tip goes 10.5 px past the right edge (the first drawing's 16.5).
- `check.mjs` section 34: every dragon has a body of its own, keeps its colours, fits a run's scene and the Bestiary's boxes (their
  sizes read from `css/game.css`), and is drawn by the new art in both. Section 35 parses every script of the game and the lab:
  the first push sent the lab out broken by an apostrophe in a line of its words, since the checks never load the screens' scripts.

## The other monsters redrawn
Asked by Rob (14 December 2026): "Yes, please work on the other code drawn monsters or other code drawn assets that could be
improved." Built in the sprite lab first, as the keep and the dragons were, for Rob to judge; then put in the game at his word the
same day ("Yeah put the new art in place."). No save or balance change:
- `js/ui/px-kit.js`: the dragons' kit moved into a file of its own for every monster to share; the dragons came out the same pixel for
  pixel.
- `js/ui/monster-px.js`: every other foe the game draws in code but the people, 76 looks over the runs, the chapters, the later
  stories, the Forgotten Beyond and the World Bosses, each kind a body of its own at the heroes' scale (one pixel of the drawing one of
  the hero's, three times over in a run; the first drawings were four to seven): wolves stalking with an open jaw (17), rats in a
  swarm of three (3), crows with wings of feathers (10), spiders on eight jointed legs with a marked abdomen (7), fire spirits burning
  from their edge to a white heart, with a scowl and embers (6), floating eyes with smaller eyes and tendrils (9), goblins in pairs
  with clubs (5), hunched giants with a club, a sash and tusks (13), walking trees with a leafy crown, a face in the bark and roots (2)
  and oozes inked over with hatching (4). Each keeps its first drawing's colours and is as much larger as it was (a boss drawn at five
  screen pixels to the first drawing's pixel instead of four is a quarter larger; Velka a half, Cindrach three quarters). Each fits a
  run's scene: the tallest, Cindrach, 228 of 244 px; the widest, Velka, 4.5 px past a phone's right edge (the dragons up to 10.5).
- `js/ui/prop-px.js`: a Treasure room's chest, a Trap room's spikes and the stone that falls on them, a Shrine room's pedestal (its
  light still the run's own, in CSS), and the wrappings a sealed find comes in: a bundle tied with twine, a small chest, a coffer with a
  red seal. The Beastmaster's wolf at heel is the new wolf, small, drawn without the fur's strokes and tufts, which muddy so small a
  beast: 0.55 of a wolf's size in the game (`pet.size` in `data/classes.js`; the lab first showed 0.6), so it reaches 39 sprite
  pixels from the hero's middle, within the 40 every stage leaves it (`PET_REACH`).
- The lab's Monsters page: a kind at a time, the first of it in its run facing the hero, every look of the kind a tile to tap into the
  scene; Rooms and finds; "As first drawn" the drawings the game used before (`firstCanvas`, and the rooms' CSS boxes kept in
  `css/lab.css` as `.rs-prop.first`).
- In the game: `js/ui/foes.js` hands every such foe to `js/ui/monster-px.js` as it does a dragon to `js/ui/dragon-px.js`, so a run's
  scene, the World Bosses' fights and the Bestiary draw the new monsters. The Bestiary draws them twice over in the dragons' box,
  `.book-art.px`, 148 wide and as tall as it needs (the walking trees and Cindrach make their rows taller), a foe's tile 124 tall as
  an LPC figure's is. A run's Treasure, Trap and Shrine rooms draw the chest, the spikes and the falling stone, and the pedestal under
  the run's own light (`js/ui/run-scene.js`, `css/runs.css`); the finds carried in a run are a pile of chests and coffers, each as it
  is wrapped (`carried` from `js/ui/map.js`; a coffer was drawn as a chest before); the reveal (`js/ui/reveal.js`) and a sealed slot on
  the Hero tab (`js/ui/gear.js`) draw the bundle, the chest or the coffer.
- Fixed on the way: the reveal wrote the word "null" under every find opened that was not a set piece, since Phase 5, step 5.
- The 49 looks of people the game draws in code (soldiers, cultists, the undead, named bosses; 79 uses) are not redrawn: drawn from
  LPC's layers, as the heroes and the Arena's fighters are, they would match the heroes best (Rob's call).
- `check.mjs` section 36: every other monster has a body of its own and keeps its colours, a boss as much larger as before, each fits a
  run's scene and the Bestiary's boxes; the rooms' things and the wrappings draw; a run's scene and the Bestiary draw each in the new
  art; the wolf at heel is the runs' wolf and fits its stages; the screens draw the rooms' things and the wrappings in pixel art.

## The highest power in the Hall
Asked by Rob (18 December 2026), save version 22, no balance change:
- Each hero keeps the highest power they have had (`hero.peak`): the number on their Hero tab (`runPower` with no run named), noted by
  `catchUp` and `act` in `js/game.js` after every step and every action (`notePeak` in `js/legacy.js`), so unbinding skills or a
  weaker piece never lowers it. `legendOf` keeps it on the legend. Read by no rule.
- The Hall shows it on each plaque ("Highest power 1,618") and first in the record on the legend's page. A legend who retired before
  this kept no skills in the Hall, so theirs is worked out from level, class, race, gear, companion and the boons before them: the
  least it can have been (4 to 12% under the real figure in ten simulated legends), shown as "1,549+" and, on their page, "At least 1,549,
  Highest power (retired before it was recorded)".
- `check.mjs` section 37; section 14's comparison of a hero with skills to one without leaves the highest power out, as skills
  raise the power shown.

## The vows
Approved by Rob (21 December 2026: "I'm happy with your recommendations."), step 1 of `tools/vows-errands-maps-plan.md`; steps 2 (the words and
looks of the errands and maps), 3 (errands) and 4 (treasure maps) each wait for his phone test of the one before. Built 22 December 2026, save
version 23, no balance change (nothing retuned: the simulated player swears none):
- At the rite, a fourth step after the look: "No vow" or one of eleven, two once a hero of the save has kept one. Never a save's first hero, nor one
  already on the road. Held until the story is told, then kept for good and the hero free of it. Each kept vow is a seal on the plaque, an
  achievement and a title; all eleven earn Every Word Kept (49 achievements now). Never power, pay or a chance.
- Whatever would break one asks first; broken, it is told in the Chronicle and on the legend's page only. What cannot be asked (a chapter lost, a wound
  in a run) breaks it as it happens. A risky door on the road "could break" the Unscarred, and does only if it wounds.
- Readings by Claude, told to Rob: Solitude is broken by taking a companion along, not only by the run after it, since nobody can be sent home; a hire or a
  spared rival stays behind. The Straight Road also shuts the Forgotten Beyond. The Settled Score is broken by setting out on chapter 10 unsettled.
- `check.mjs` section 38. Passed Rob's phone test (22 December 2026).
- Asked by Rob (1 January 2027): "On the vow selection screen when starting a new game, show which of the vows a player has already accomplished." The rite's vow step counts them ("Kept so far: 4 of 11.") and each vow already
  kept is a green card, ticked, with the first hero who kept it ("Kept by Brynn Ashford"; `vowKeeper` in `js/vows.js`, read by Every Word Kept's list too). It may be sworn again. Before, only a grey "Kept before" after the difficulty. No save change.

## Errands and treasure maps, step 2: the words and the looks
Built 22 December 2026 at Rob's word, for him to read and judge; no save, balance or game change. `tools/errands-maps-words.md` holds the 96 errand lines (and six for a
rumour that came to nothing), 90 riddles, 15 treasures with their stories, the notices and two achievements. The sprite lab's Treasures page shows the map in its pieces, the dig in
any zone, and the treasures. The looks use LPC pieces the game had not used; the wide Thinking Hat is LPC's own size. The spade has art for walking and thrusting only. Steps 3 (errands,
save version 24) and 4 (maps) wait for his answer.
- `tools/sprites.mjs bake` now leaves an image that has not changed alone, so a bake no longer makes OneDrive sync every file.
- `check.mjs` section 39.

## Errands, step 3: in the game
Built 22 December 2026 at Rob's word (he took the words and looks of step 2 as they were), save version 24 (`UPGRADES[23]`, `tools/fixtures/save-v23.json`: a reborn level-43 Halfling Beastmaster in the Inkwell); nothing retuned:
- From the Guild's card a hired companion goes for eight hours by the clock: a nest (20 to 40 dust; a Striker 30 to 60), herbs (a Widow's Brew or Hearthmoss Posset at random; a Mender the player's pick) or a cart (half an hour of
  the best zone's gold as they set out; a Guard three quarters). One away at a time, two from level 5 of the keep's Guild hall. Called back early they bring nothing. Rumours wait for step 4.
- Readings by Claude, told to Rob: the one who went along leaves the slot empty and steps back in when met, unless somebody else has taken it; those back must be met before going again; dust and gold can be taken during a run, a drink
  or the one who went along waits until it is over; in a chapter the hired companion is at camp, so can be sent; setting out writes nothing in the Chronicle.
- Measured (90 runners, morning and evening): 13 errands sent by level 60, which comes on day 7.17 to 7.19 however they are sent against 7.19 without; dust gathered 2,707, or 3,165 with nests only; gold earned up 6% at most (carts only); at most 1.0 hour of gold held; clears 75% to 76% against 76%. No pay needed trimming.
- `check.mjs` section 40. The checks can be run in parts at the same time (the sections stand alone after the file's head).

## Treasure maps, step 4: in the game
Built 22 December 2026 at Rob's word (step 3 passed his phone test), save version 25 (`UPGRADES[24]`, `tools/fixtures/save-v24.json`: a level-58 Halfling Beastmaster with Durra on a cart errand), the plan's last step; nothing retuned:
- Rumours are open from level 12: a companion brings a piece about half the time, a Delver always. One map at a time, four pieces; the places it could be go 6, 3, 2, 1, only zones the hero has opened with a treasure still buried. Dig in any of them at any
  time: half an hour, no wound; a wrong place is crossed off. The right one puts its treasure in the Cabinet (Legacy tab, under the glass case), its look free to every hero. With nothing left in reach, a cache: two hours of the best zone's gold and 100 dust.
- Readings by Claude, told to Rob: after a dig the hero goes back to questing where they were (staying put cost a night in an old zone each time: 22% slower to 60); runs, the Arena, duels, rests, the temple and the road wait for the half hour; a badly hurt hero may
  dig; nobody follows a rumour while the last piece is being fetched or only one place is left; a passed-on map can be dug at any level in zones the new hero has opened; a Cabinet look cannot be the look kept at the rite, being free already.
- Measured: 90 runners who send each errand in turn and dig reach 60 on day 7.23 against 7.19 without; sending rumours first, 7.64 (each dig takes that look's run); gold held at most 1.0 hour. 18 treasure hunters (morning and evening, digging once a map is certain): the first treasure on day 4.4, the fifth 18.5, the tenth 29.1, all fifteen on day 38 (17 of 18 within 60 days); the plan guessed about a month.
- `node tools/simulate.mjs` works its slow sections out in threads at the same time (`PARTS`). `check.mjs` section 41; section 35 also checks that every name a script imports is there.

## Crafting at the smith
Asked for by Rob, planned in `tools/crafting-plan.md` and approved with one change (24 December 2026: "don't carry over the old pieces upgrades"). Built 24 December 2026, save
version 26 (`UPGRADES[25]`, `tools/fixtures/save-v25.json`: a level-49 Tiefling Necromancer in the middle of a dig); the runs' difficulty left alone (Rob).
The same day Rob ended the guarantee: "Let's make it so crafting an object that's always better than the previous best isn't a guarantee, you just have higher odds of it happening if you elect a more expensive
crafting session." No save change:
- From level 10, once a day (new at midnight), the Smith tab's Craft makes a piece for the slot picked, which may beat the best this hero ever found for it: plain work 40%, fine work 65%, a masterwork 90%
  (`beats` in `CRAFT`; numbers by Claude), at one, two and four times the price. One that does has at least 5% more base power and never a lower rarity; one that falls short has the best's rarity and 75% to
  100% of its base power, and may be salvaged on the spot. With nothing found for the slot any piece beats it. Never Mythic. The top is the strongest Legendary a dungeon in the best zone could drop; a slot at the
  top takes no payment. The Decree and a Tiefling's 10% touch the gold; the Runeworks takes nothing off the dust.
- Nothing carries over: it starts at +0, a relic with a property of its own. Stronger already, it goes on; else it waits in the bag, and the card, the Bag and the Upgrade row
  hold both pieces up at base and at +5.
- Readings by Claude, told to Rob: every craft breaks the Plain Blade and the Empty Purse, asked first; the First Blade and the Threadbare are not broken by crafting, only by wearing. A slot with a
  sealed find waits until it is opened. The dot on the Smith tab shows only when a craft can be paid for. A crafted piece is never sealed.
- Measured (the report's Crafting sections; the typical player never crafts): 90 runners reach 60 on day 7.18 against 7.19 without, with 0.8% more power there (7 pieces made, 1 worn; saving for
  masterworks 2.3%), clears 75% against 76%, at most 1.0 hours of gold held. Past 60 it counts: 6% more power at 80, 14% at 100; after a month World Boss rung 5 84% against 65%, rung 11
  26% against 1%, the Shattered Throne at Ascended II 33% against 1%. The three levels of work end a month within about 3% of each other. The Arena and duels hardly move.
- Class forks in crafters' gear: every pair within 3%, for a first hero (widest 2.7%) and a reborn one (2.6%). The first version's three pairs just outside came partly from the gear survey giving every
  hero one id, so one crafting luck (a craft's dice come from the hero's id): any new measure of crafts, errands or maps needs heroes with ids of their own (`gearSurvey`, `craftShares` in `tools/simulate.mjs`).
- `check.mjs` section 42.

## The UI pass
Asked by Rob (31 December 2026): Claude listed eighteen ways to improve the screens and Rob asked for all of them but the text size setting ("I don't want that one": do not
add or offer it). Built the same day; no save or balance change. Where it differs from what is written above, this section is what is in the game.
1. "Salvage all" (`outclassed` in `js/loot.js`) never takes a piece with better base power than what is worn. Auto-salvage and a full bag still go by power now.
2. Salvaging or selling a piece Epic or better asks twice (`confirmBtn`); so does salvaging a craft that fell short.
3. The phone's Back button closes the open card (`js/ui/back.js`, `watchBack`): one page held in the browser's history while any `.overlay` or sheet is open. It closes a
   card by sending it Escape, so **every card over the game must close on Escape** (`check.mjs` section 43 looks).
4. Story cards (`showEnding` in `js/main.js`) wait until the open card or sheet is closed.
5. Millbrook's card: its name and the six tabs first, then the place; the herald and the town's picture at the foot (`town-foot`). The decree's tile opens the card there.
6. The Map tab, top to bottom: what the hero is doing, the scene, in a run its rooms, one row of tiles sliding sideways (`wait-row`: what waits, the decree last), the map, the level.
7. The Bag: a filter by slot and a row a piece (picture, name, base power against what is worn), tapped open for Wear, Salvage and Sell.
8. "While you were away": the totals first and at most three buttons. "See what's waiting" walks through the finds, the road and the companions back (`walk` in `js/main.js`; `onNext`
   on `showReveal`, `showRoad`, `showBack`).
9. `js/ui/waiting.js`: `waitingOn(save)`, the one reading of what waits, for the Map's tiles; `tabDots(save)`, the dots on the Map and Hero tabs (only what can be done now).
10. Buttons: `primary` is solid gold, one a screen, the main action; `gold` (or `town-btn`) gold words where something can be bought or done now but is one of several; plain for the rest.
11. A button that cannot be tapped is dashed and stays easy to read, never faded.
12. The header stays at the top with gold and dust, lit over an open sheet (`--hud`, its height).
13. `explain(id, lead, ...text)` in `js/ui/dom.js`: a short line and a "?" that opens the rest; open the first time for a save's first hero below level 12 (`setNewcomer`), remembered
    on the phone under `realmwalker2.help`. Use it for any new words that explain.
14. The Chronicle shows the latest day, and a button for the one before; achievements closest to done first (eight, then a button), those earned folded.
15. The Cabinet: what is found, then a line a region for what is still buried.
17. `css/wide.css`, loaded last: from 640 px wide the map stands beside the hero; on a low screen (a phone held sideways) the tabs go down the left edge. The home screen
    icon still opens upright only (`manifest.webmanifest`).
18. Creation's class step has a stage wide enough for the Squire's swing (`widen` in `js/ui/create.js`).
- `check.mjs` section 43.

## What an achievement is made of
Asked by Rob (1 January 2027): "For achievements like Every Road, add a drop down that shows what parts of the achievement have already been accomplished and what parts still need to be done." No save or
balance change; the words (`PART_TEXT` in `data/achievements.js`) are Claude's:
- Ten achievements made of named parts have a drop-down, "What's done and what's left", on the Achievements page until they are earned: Every Road (the eighteen classes, who first chose each, or the class and level it comes from), Every Tale (the
  stories, and how far the one being told has come), the Top of the Ladder, the Full Guild, Road-Wise (a place at a time), the Builder (each building's level), Every Page, Every Word Kept (what each vow asks), the Full Cabinet, and Matched (the set
  nearest to done). Plain counts (50 dungeons) have none.
- It tells no secret: a rung not felled is only its number and zone, a treasure not dug up only its region.
- `PARTS` in `js/honours.js` stands beside `COUNTS`: **an achievement whose count changes, or a new one made of named things, needs its parts changed too**.
- `js/ui/achievements.js` keeps each row and redraws one only when what it says has changed. The page was rebuilt every time gold or XP moved, and a tap that met a rebuild was lost (4 of 20 in a test; none since).
- `check.mjs` section 44.

## The risky door on the road
Asked by Rob (2 January 2027): "I think the 30+% chance for an encounter to have a negative result is too high and I'm almost always choosing the safe option. Can we rebalance that?" No save change; replaces
the 35% of Phase 6's choice 3 and step 3:
- A dilemma's risky door wounds 12% of the time (`ENCOUNTER.risk`; it was 35%) before the hero's injury bonuses, never below half. Its pay, the toll and the words are as before; encounters already waiting take the new chance.
- Why 12% (Claude's number): healing a wound costs eight hours of gold, or four hours of both XP and gold resting; the door gains half an hour of both and the toll saved, so the doors are even at 15% for an unhurt hero. The
  report had called 35% fair by taking the toll as 0.58 hours of gold; encounters stop at three waiting, so a morning-and-evening player meets them early in an outing, when the toll averages 0.20 (`roadTolls`, `evenRisk` in `tools/simulate.mjs`).
- Measured (90 runners each): taking it whenever unhurt reaches level 60 on day 7.23 against 7.33 for always the safe door, with the same power; always taking it, hurt or not, 7.30 and a little less power. The typical player
  still takes the safe door (`darer` in `tools/play.mjs` is the one who does not), so no run, fork or gold measure moved.
- `check.mjs` section 21 holds the chance under the even point and over half of it.

## Status
- The risky door on the road at 12% (2 January 2027) built and pushed, waiting for Rob's phone test. Tested at 375 x 812 in the browser: a dilemma's card with the new chance (10% for a hero with an injury relic) and taking the door; no page errors.
- The vows already kept, shown on the rite's vow step (1 January 2027), built and pushed, waiting for Rob's phone test. Tested in the browser at 375 x 812, 320 x 568 and 812 x 375 with none kept, four kept by three heroes and all eleven:
  the count, the ticks, picking a kept vow and a new one, on to the creation screen; nothing wider than the card, no page errors.
- What an achievement is made of (1 January 2027) built and pushed, waiting for Rob's phone test. Tested in the browser at 375 x 812, 320 x 568 and 812 x 375 with a level-66 Raider two heroes into the Hall: every drop-down opened,
  staying open as the game runs, 20 of 20 slow taps working while the hero quests; no button under 44 px, nothing wider than its card, no page errors.
- The UI pass (31 December 2026) built and pushed, waiting for Rob's phone test. Tested in the browser at 375 x 812, 320 x 568, 812 x 375, 667 x 375, 820 x 1180 and 1366 x 768 with saves of
  versions 9, 21, 22, 24 and 25 and a new hero: every tab and sub-tab, Millbrook's six places, the keep, eight map cards each, the walk from the away card, Back, a story card
  waiting for a sheet, creation; no button under 44 px, nothing wider than the screen, never two solid gold buttons at once, no page errors; saves of versions 1 to 25 load.
- Crafting at the smith (24 December 2026, save version 26) built and pushed, waiting for Rob's phone test. Tested at 375 x 812 in the browser: the switch, tiles and dot, each level of work, too little gold, a slot sealed
  and one at the top, a craft that goes on and one that waits in the bag, "Wear it", the Bag's and the Upgrade row's lines, salvaging around it, the Plain Blade asking, in a run, below level 10, the Chronicle; no console errors. Then, at Rob's word, a chance to beat the best found instead of a guarantee,
  pushed: a craft that lands and one that falls short (salvaged on the spot, put on over something weaker, salvaged by a full bag) tested the same way.
- Treasure maps, step 4 (22 December 2026, save version 25) built and pushed, waiting for Rob's phone test; with it every step of `tools/vows-errands-maps-plan.md` is built. Tested at 375 x 812 in the browser: meeting a companion back with a piece, the
  map's card, the crosses, a wrong dig and a right one, the treasure's card and wearing it, a keepsake, the wardrobe, the Cabinet, a rumour refused, the road waiting for a dig.
- Errands, step 3 (22 December 2026, save version 24) built and pushed; passed Rob's phone test. Tested at 375 x 812 in the browser: the away card, the Map's tile,
  meeting three companions back, a Mender's choice, sending again, calling back, the Guild's rows, the run card with somebody away, the Hero tab, the Chronicle; no console errors.
- Errands and treasure maps, step 2 (22 December 2026): the words and the lab's Treasures page built and pushed; accepted by Rob. Tested at 375 x 812 in the browser:
  the map, the dig, every treasure; no console errors.
- The vows (22 December 2026, save version 23) built and pushed; passed Rob's phone test. Tested at 375 x 812 in the browser with the version-22 save: the
  rite's vow step, a new hero with a vow, the Hero tab, the warning (kept and broken) at the temple, the Guild, the evolution, the Arena, a risky door, a dungeon and
  the Bag, the quiet notices for the Old Road and the Untaught, the plaque, the legend's page and the Chronicle; no console errors.
- The highest power in the Hall (18 December 2026, save version 22) built and pushed, waiting for Rob's phone test. Tested at 375 x 812
  in the browser with the version-21 save (`tools/fixtures/save-v21.json`, a level-66 Orc Raider with two legends in the Hall): both
  plaques and a legend's page, then retiring the hero through the rite, whose plaque shows the power their Hero tab had; no console errors.
- The other monsters, the rooms' things, the finds' wrappings and the Beastmaster's wolf redrawn in pixel art (14 December 2026),
  passed by Rob from the lab and put in the game; pushed, waiting for his phone test. Tested at 375 x 812 in the browser with a
  level-45 Elf Beastmaster: Emberfall Catacombs' Trap, Fight (the floating eye) and Shrine rooms, the Cinder Maw's Treasure room and
  fire spirit, Wolfsbane Hollow's great wolf, the coffer carried, the wolf at heel in the run and on the Hero tab, the bundle and coffer
  in Gear and the reveal, the Bestiary's Foes and Bosses pages with everything met and beaten; the lab's Monsters page "New" and "As
  first drawn" and the Dragons page's first drawings; no console errors.
- The dragons redrawn in pixel art (14 December 2026), passed by Rob from the lab and put in the game: every run, the Grathmaw
  fight and the Bestiary; pushed, waiting for his phone test. Tested at 375 x 812 in the browser: the Cinder Maw's boss room, the
  Grathmaw fight at Cragside Quarry, the Bestiary's Foes and Bosses pages with the dragons met and beaten (the two wyrms under their
  stories), the lab's Dragons ("New" and "As first drawn"), Foes and Stories pages; no console errors.
- The Sigils (save version 21) built and pushed (11 December 2026), waiting for Rob's phone test. Tested at 375 x 812 in the browser: the
  version-20 save upgraded (its set pieces drawn free, the worn pair carried), the Map's "3 set pieces to draw" tile opening the
  Enchanter, drawing a sigil, the Sigil Book (carrying a whole set, the Gloves place picking Tidebell), the Frostbound Vault's card with
  "Carry them", the Bag's rows, the Chronicle's line; no console errors.
- Phase 8 (Polish) passed Rob's final phone test (10 December 2026), its done-when: every phase of the build is done and passed. Any
  later work is new, outside the phases; it keeps the working rules (the checks before every push, Rob reads new words first, the
  credits exact, no balance or save change he has not approved).
- Phase 8, step 6 (the Hall's plinths, save version 20) built and pushed; passed Rob's phone test (10 December 2026). Tested at 375 x 812 in the
  browser: the version-19 save upgraded (its legend on plain stone), raising her to marble and bronze from her page, silver greyed with
  what is short, the Hall and the Chronicle's lines; the lab's Legacy page.
- Phase 8, step 5 (weather and run moments) built and pushed, waiting for Rob's phone test. Tested at 375 x 812 in the browser: snow,
  rain, embers, mist, pencil and wind over the questing scene; a Necromancer losing a trap in the Shattered Throne with Deathgrip (the
  name rising over the hero as they fall, the fall held, then questing); no console errors but the local server's.
- Phase 8, step 4 (all the other words) built and pushed, waiting for Rob's phone test. Tested at 375 x 812 in the browser: the creation
  screen's hair names and the Orc's line, the welcome and "Got it" staying closed after a reload, a version-18 save's away card (finds with
  their articles), a road toll's new line, the Inkwell's card ("Nobody answers Elusive or Warded"); no console errors but the local server's.
- Phase 8, step 3 (the Footprints North rewritten into the game, Nat in the cast) built and pushed, waiting for Rob's phone test; the sounds and
  theme of step 2 approved by Rob and on in every game. Tested at 375 x 812 in the browser: chapters 1 and 10 read again from the Hero tab (Nat
  drawn and speaking), the Sound card in Settings, the listening page.
- Phase 8, step 2 (sound and music): tested at 375 x 812 in the browser: the listening page; in the game, the chime at the first tap, opening
  finds, a drink's coins, the test sound, mute.
- Phase 8 (Polish), as it went: Rob approved the plan (10 December 2026; see the Phase 8 decisions). Step 1 (tidying up) passed Rob's phone test (10
  December 2026); he approved `tools/phase8-words.md` with the sounds. Tested at 375 x 812 in the browser: the four kinds of run card, the tiles, every
  tab and the town's six places (no button under 44 px, nothing cut off), map names clear of each other in all four close-ups, the campfire at
  camp and resting, the credits in the game and in the lab, the message when a file does not arrive.
- Phase 7 (Legacy) passed Rob's phone test (10 December 2026), every step, the World Boss ladder and the class rebalance included.
- Phase 7, step 5 (the five later stories and the final balance report, save version 19) built and pushed; with it every step of Phase 7 is
  built. Then, at Rob's word, the World Boss ladder at 5% a rung and the level-40 classes rebalanced (see the end
  of the Phase 7 decisions), pushed; the class choice and a rung-4 card looked at in the browser at 375 x 812.
  Tested at 375 x 812 in the browser: a level-63 hero through the rite into What the Wolves Are Owed (the creation screen's line, the Hero
  tab, the map's scroll, chapter 1's card, its opening with Old Mags Tennant, the chapter played with her, the away card, its ending, the
  Chronicle, the Bestiary's heading, the Hall); a version-18 save upgraded in the middle of chapter 7; chapter 10 of the Three Shrines;
  the sprite lab; no console errors.
- Phase 7 before step 5: step 4 (the Bestiary, achievements, titles and the crest, save version 18) built and pushed after Rob's "Start
  step 4", waiting for his phone test. Tested at 375 x 812 in the browser with the version-17 save: the crest and title in the header and
  on the Hero tab, picking a title, all six pages of the Bestiary, Achievements, the Hall; a long name and title; no console errors.
  Step 3 (the Stronghold, save version 17) built and pushed after Rob's "Start step 3"; Rob then asked for step 4 ("Start step 4"). Tested at 375 x 812 in the browser: a level-63 Necromancer with buildings at 0 to 10 (the map's keep with its stone wall, the keep's
  card with the picture, the Guild's hall line, the seven rows, "Build" raising the Training Yard to 8, the Chronicle's line, the Record's
  keep line); no console errors. Step 2 (rebirth and the Hall of Legends, save version 16) built and pushed after Rob's "Start step 2",
  passed by Rob ("Start step 3"); it is the phase's done-when (a reborn hero starts with their boon, and the Hall shows them). Tested at 375
  x 812 in the browser: a level-63 Necromancer with the story told (the Map's notice, the rite's card, the three boons, keeping the staff
  look, the creation screen as "A new hero", Begin), the new Apprentice with 500 gold, the boon on the Record and the staff look shown;
  the Legacy tab's Hall with the legend on the plinth, the glass case with the rival's trophy, the legend's page with the record and
  deeds; no console errors. Rob approved the plan (9 December 2026; see the Phase 7 decisions). Step 1 (the looks in the sprite lab
  and `tools/phase7-words.md` part one) built and pushed, waiting for Rob to judge the looks and read the words; no save change and
  nothing in the game changed. Tested at 375 x 812 in the browser: the Legacy page (the crests in every race, the keep with nothing
  built and every building at 1, 4, 7 and 10, the map's four keep drawings, the four legends on their plinths, the glass case) and
  the Stories page (all five arcs, their people and ten climaxes each); no console errors. Then, at Rob's word: new Acolyte (a chalice) and
  Ranger (crossed arrows) crests, legends alone in the Hall, and the keep's seven buildings redrawn as pixel art (option A; the
  Training Yard made more soldierly), then the keep itself and the map's keep in that style, replacing the first drawing.
- Asked by Rob after Phase 6 (9 December 2026), built and pushed, waiting for his phone test: the Map bar's
  Millbrook and Keep buttons; road signs that go to the next region; the folding wardrobe; the Arena paying renown over XP; the
  away card's result banners; the room's clock (see the end of the Phase 6 decisions). Tested at 375 x 812 in the browser: a
  level-51 Beastmaster back from a cleared Mirror Grotto (the green banner), every kind of banner drawn (failures in red, a World
  Boss veiled), a raid under way (the room's clock counting down), both road signs (the Frostmarch zoomed in, the fogged Threshold's
  locked card), Millbrook and the keep from the bar, the wardrobe folding; no console errors.
- Phase 6 (Challenges) passed Rob's phone test (9 December 2026), every step included. Rob approved the plan (8 December 2026; see the Phase 6 decisions). Step 1 (the looks in the
  sprite lab and `tools/phase6-words.md`) approved by Rob ("Go ahead", 8 December 2026). Step 5 (the World Bosses and the hard-rule
  checks, save version 15) built and pushed after Rob's "Start step 5"; with it every step of Phase 6 is built, waiting for his phone
  test. Tested at 375 x 812 in the browser: a level-64 Elf Beastmaster with the campaign told (the swirl by Millbrook Fields, the
  card, "Go in", the top line's phases, Old Hob in the fields at night with three pips); back after a fight (the away card: felled,
  the level, the wound, the next rung stirring); Grathmaw drawn in code in Cragside's scene; the endless rung felled twice (named,
  "Felled 2 times"); the Chronicle's swirl line; no console errors. Rob's own hero was put back as it was. Step 4 (the Nemesis, save version 14) built
  and pushed after Rob's "Start on step 4", waiting for his phone test; then, at Rob's ask, ten defeats before the Reckoning, faster
  growth and bigger pay, then the growth reshaped to keep pace with the hero's level (see the step 4 decisions), pushed. Tested at 375 x 812 in the browser: a level-4 Scout back
  after a long gap (the away card's meeting line, the meeting card, the rival by Millbrook Fields on the map, their card, "Duel",
  the top line, the duel scene and the Chronicle's line); a level-62 Dwarf Archmage at the Reckoning (the choice card; sparing
  Tobias: the Hero tab's companion card, walking beside the hero, the run card's "Who goes along"; finishing: the pay, the finds
  and "Tobias's Last Word"); Rob's own hero upgraded to version 14; no console errors. Step 3 (encounters on the road, save
  version 13) built and pushed after Rob's "Start on step 3", waiting for his phone test. Tested at 375 x 812 in the browser: a
  level-26 Ranger back after nine hours (the away card's line and its "See the 3 things that happened on the road."; the notice
  under the Map's top line; a gold boon, an XP boon bringing a level, a lore; a dilemma's safe door and its risky door; the
  Chronicle's signpost lines); Rob's own hero upgraded to version 13; no console errors. Step 2 (the Arena and the Daily Decree
  with its herald, save version 12) built and pushed, waiting for Rob's phone test. Tested at 375 x 812 in the browser: a
  level-25 Orc Ranger back after four weeks (the decree in the away card and its strip on the Map; the strip opening Millbrook's
  card with the herald; the six tabs; the Arena tab's odds; "Step onto the sand": the top line, the walker going to Millbrook, the
  sand scene with each fighter and a champion in the red cape, the Chronicle's fight lines with the Orc's safe first fight, the end
  line and the wound); a version-11 save upgraded; no console errors.
- Phase 5 (Gear and town): Rob approved the plan (8 December 2026; see the Phase 5 decisions). Step 1 (the sets'
  looks, in the sprite lab only, and `tools/phase5-words.md`) approved by Rob with no changes to the sets or the words (8
  December 2026). Step 5 (sets in the game and the final balance report, save version 11) built and pushed, waiting for Rob's
  phone test; with it every step of Phase 5 is built. Tested at 375 x 812 in the browser: a hero with set pieces (the run card's set
  part, the reveal's set line, the Gear and Bag rows, wearing the fourth piece and the Record's line), a real Frostbound Vault clear
  that dropped a Rimelock piece told on the away card; Rob's own hero upgraded to version 11; no console errors. Step 4 (sealed
  finds, the reveal and the wardrobe, save version 10) built and pushed, waiting for Rob's phone test. Tested at 375 x 812 in the browser: a level-20 Tiefling Scout back from Gallows Hill with six bundles (the welcome-back
  card's "Open 6 finds.", the reveal one at a time, the Map's and the Hero tab's notices counting down, the parcels on the doll
  and in Gear, opening from a row, the new looks on the sprite; the wardrobe's tiles, showing the Common bow for 4 dust and going
  back free); a level-40 Elf Beastmaster in the Drowned Chapel carrying two chests and a coffer (the chests in the run scene, the
  Legendary coffer's beam of light, the Epic cloak shown over the signature cape for 80 dust with the wolf in the preview); the
  Chronicle's lines; the sprite lab; Rob's own hero upgraded to version 10; no console errors. Step 3 (the shop, the blacksmith
  and the tavern, save version 9) built and pushed, waiting for Rob's phone test. Tested at 375 x 812 in the browser: a level-40 Tiefling Ranger (the town's card in its five sections, the discount
  line, buying from the shop, upgrading, reforging a Rare hood to Epic and its look changing on the Hero tab, an ale with its
  time left and in the map's rates and the Record's bonuses, the Chronicle's lines, every section waiting while the hero is in
  a run); Rob's own hero upgraded to version 9; no console errors. Step 2 (dust, salvage and the enchanter, save version 8)
  built and pushed, waiting for his
  phone test. Tested at 375 x 812 in the browser: a level-31 Elf Ranger (the Bag's dust, Salvage, Sell and auto-salvage; the
  enchanter in Millbrook's card, Inscribe and Choose; the property on the Hero tab's gear row and in the Record's bonuses; the
  Chronicle's lines); Rob's own hero upgraded to version 8 (his relic took +XP); no console errors. Phase 4 passed Rob's phone test (8 December 2026), step 5 (balance) included.
- Asked by Rob after Phase 4, step 5, before Phase 5 (8 December 2026), built and pushed: run scenes no longer cut a swing
  off in the middle of the scene (hero, companion and foe); a big clock of the time left on the Map and on the scene; the
  Dwarf Scout's hands drawing a bow; the Hero tab in four sub-tabs with the gear as a paper doll ("Worn" is now Gear); each
  region card row's XP and gold at a glance. Tested at 375 x 812 in the browser (a Dwarf Scout, a level-32 Knight with
  Liesl in the Frostbound Vault, a level-62 Elf Beastmaster with the wolf; at camp, hurt, every sub-tab, the sprite lab; no
  console errors). Waiting for Rob's phone test.
- Phase 4 (Growth), passed. Step 5 (balance) built and pushed (7 December 2026): every class fork within 3% in every span, play
  and gold worth, worked out by `tools/forks.mjs` (the model
  retired) and held by `check.mjs` section 15; the level-40 classes' bonuses and five skills set again, the blessing of wisdom
  paying XP and gold, every run retuned. See the step 5 decisions. That is Phase 4's done-when ("every class fork is balanced
  in the simulator"). Steps 2, 3 and 4 passed Rob's phone test (7 December 2026). Step 4 (the skill trees): 21
  trees and 96 skills (`data/skills.js`, `js/skills.js`), the skill card on the Hero tab (`js/ui/skills.js`), points waiting
  noted on the Map, moves named on the run cards and told in the Chronicle as they happen, unbinding at the temple, save
  version 7 (`UPGRADES[6]`, `tools/fixtures/save-v6.json`), every run retuned for heroes with skills; `check.mjs` section 14.
  See the step 4 decisions. Step 3 (the Adventurers' Guild and its eight companions): the Guild in the keep from level 5 (fees free, 1,000 ... 22,000), the companion along on the
  map, in every scene and on the run card ("Who goes along", each with this hero's chance), roles stronger from bond rank 3,
  bond hours 1, 2.5, 5.5 and 8 to ranks 2 to 5 (set by the simulator), a move at rank 5 (`data/companions.js`; Osric's Last
  Rites works only after a cleared run, so no companion wipes out injuries), the chapter's story companion in its slot,
  save version 6 (`UPGRADES[5]`, `tools/fixtures/save-v5.json`), `js/guild.js` and `js/ui/guild.js`; `check.mjs` section 13.
  The Striker lowered to +2% (+3.5%) after Rob's decision (see the step 3 decisions). Step 1 (the looks, in the sprite lab
  only) approved by Rob on his phone (7 December 2026), with the wand for the Warlock. Phase 3 passed Rob's phone test (7 December 2026); its five steps
  and the Ascended pay Rob chose after step 5 are recorded below.
  Phase 2 passed (Rob answered the report's questions). Phase 1 passed Rob's phone test (a hero levelled overnight
  with the tab closed). Phase 0 approved by Rob on his phone.
- GitHub: https://github.com/brokenrobot949/realmwalker-ii (public), branch `main`. GitHub Pages serves `main`
  at the repository root: https://brokenrobot949.github.io/realmwalker-ii/ (the game; the lab:
  `sprite-lab.html`). Finished, checked work is committed and pushed live without asking (see Who you're working
  with).

Phase 4, step 4, the skill trees:
- A skill point every two levels from level 2, for the tree of the class the hero was at that level. The Hero tab's skill card
  shows each tree of the hero's line (newest first): three branches with their rank pips, what each gives now and its next
  rank ("+1"); at rank 3 the two ways as buttons; the move at 5 points in the tree and the capstone at 10 ("Learn"). Skills
  work only in runs; the run card's chance counts them, and names the hero's moves.
- `check.mjs` section 14 checks the trees, the points (9, 10, 11 by 60, 17 at 72, waiting for the evolution), the learning
  rules, what skills add up to (the starting class's tree still working after evolving), three heroes' chances against 2,000
  runs played each (each move once a run), questing unchanged by skills, the half floor with every skill, a Warlock's failed
  run (the Pact and the Contract) and a Dragoon's (Dragon's Charge) in one call against a second at a time and through the
  save string, unbinding, the version-6 save loading, careers spending their points, and the skills' Chronicle lines.
- Tested at 375 x 812 in the browser: Rob's level-18 hero upgraded from version 6 (9 points waiting, the Map's notice); a
  level-62 Halfling Warlock with 21 points (the notice, "Skills" to the card, a rank, a fork picked, the move learned, the run
  card naming it, going into the Sunken Court with the box's chance from here); a level-45 Cleric unbinding 22 points at the
  temple (two taps, 4,000 gold, the Chronicle's line, the notice back); no console errors. Rob's own hero was put back as it
  was (now saved as version 7).

Phase 4, step 2, evolutions:
- At level 20, and again at 40, a notice on the Map and the Hero tab opens the evolution card: the two classes side by side,
  the hero drawn as each, what each answers, its bonuses, what it finds from then on. Choosing changes the sprite, the
  answers on every run card and the bonuses at once, and writes a highlight in the Chronicle. See the step 2 decisions.
- `check.mjs` section 12 checks the classes against the doc, the fork (never early, never in a run, only its own two
  classes, never again), the perk ending and the new bonuses, only the current class's answers counting, the run bonuses
  (a Dragoon's shorter run, a Raider's pay and injuries, a Cleric's rest), the refit (a new Berserker's worn Falchion a
  Battleaxe at once while a sword in the bag stays a sword, then finding axes; a new Knight's Riveted Mail Kingsguard Plate,
  the starting kit staying threadbare; the Chronicle's line), the fork told in the Chronicle and the away story, a Dragoon's run in one call against a second at a time
  and the save string, and a career evolving at both forks; section 8's floors now cover all 21 classes.
- Tested at 375 x 812 in the browser: a level-20 Scout (the notice, the card, picking the Thief, the confirm, the class
  in the header, the notice gone, Gallows Hill's card: "Thief answers Elusive", the Hero tab's bonuses and line, the
  Chronicle's highlight); level 20 reached while away (the away card's line); a level-40 Ranger (the card with the
  Beastmaster's wolf and both glows; the Beastmaster questing with the wolf behind, the map's walker without it, the Hero
  tab, the Frostbound Vault's run scene); a fork ready during a run (the notice says it waits); the sprite lab; no console
  errors. After the refit: a level-20 Squire in mail with a Falchion (the card's Knight in plate, its Berserker with an
  axe; becoming a Knight: the map's walker and the Hero tab in plate, the worn list Sable Visor, Kingsguard Plate and
  Kingsroad Boots at their old rarity and power, the Falchion kept, the bag's Chainmail still mail, the Chronicle's refit
  line). Rob's own hero was put back as it was.

Phase 4, step 1, the looks (in the sprite lab):
- The twelve classes not drawn before, each with its emblem at 20 and its signature pieces and glow at 40 (`data/classes.js`):
  the Berserker (mail, the axe, a red clasp), the Warlord (plate, a horned helm and bronze pauldrons, red glow), the Raider
  (mail, a viking helm, the war axe and a round shield, orange glow), the Dragoon (plate, the dragon spear thrusting, an
  armet with wings, sky-blue glow), the Ranger (a forest clasp), the Beastmaster (a tattered forest cape, a grey wolf at
  heel, green glow), the Sharpshooter (the great bow, pale glow), the Shadowdancer (the katana, a charcoal cape and maroon
  scarf, pink glow), the Warlock (a maroon hood with short horns, the wand, acid-green
  glow), the Acolyte (a white and gold clasp), the Cleric (the mace and a gold cross, warm white glow), the Necromancer (a
  black hood, the scythe and a spider amulet, green glow). The axe is a fifth weapon family (`WEAPONS.axe`, names from
  Realmwalker).
- The eight companions (`data/companions.js`), each at bond ranks 1, 3 and 5: Osric Hale (Human exorcist, mace and a
  silver cross, cloth), Sable Vey (Tiefling, curled horns and a tail, an ember crystal staff, leather),
  Durra Stonejaw (Dwarf, long beard, the war axe, mail), Garrick Mott (Human pikeman, kettle helm and halberd, plate),
  Liesl Varro (Elf, as the doc says; the campaign's `CAST` draws her as a human, to be matched in step 3; a gnarled
  staff, cloth), Tamsin Bramblefoot (Halfling on the shortened body, short ginger curls, recurve bow, leather), Rusk Ondrak (Orc, spear and
  a walnut tattered cape, leather), Nell Marrow (a Goblin's head on the Halfling's shortened body, her shirt in the rank's
  colour under a leather apron, a dagger). A cape in the rank's rarity from rank 4 (not Rusk, who has his own).
- Art: 854 layers checked, 0 failing; 17,245 images, 32.7 MB in all (one hero still downloads only what they wear). See
  the known art gaps found in Phase 4, step 1.
- Tested at 375 x 812 in the browser: the Evolution page for all three trees (walking, each class's attack, facing every
  way; the wolf on the hero's right facing left, or trailing on the left facing right, the row narrowing to fit it), the
  Warlock's wand (seen only slashing) beside a pact staff (since taken out: Rob chose the wand), the Companions page at ranks 1, 3 and
  5, the Beastmaster on the main stage, the Gear and Rarities pages with the axe, the other pages and the game's
  creation screen unchanged; no console errors. After a first look Sable lost her hood (it hid her horns) and took ash
  hair (black hid them too), and Tamsin's long curls became short ginger ones (they swamped her).

Phase 3, step 5, the far regions, the Ascended tiers and the Forgotten Beyond:
- Every region now has its dungeons (a door) and raid (a banner) on its close-up and in its card; the Threshold has the
  rift of the Forgotten Beyond. A cleared run's card offers its Ascended tiers. The Beyond's card gives the odds from the
  shortest expedition to the longest and the Mythic chance; out there the line at the top counts the places crossed and
  never says how many are left.
- Results: see the step 5 decisions above. `check.mjs` section 7 checks the far close-ups with all their runs; section 8
  checks Mythic only from the Beyond and only when whole, and the half floor at every Ascended tier; section 11 checks
  the far runs (counts, levels, templates, features, foes, deeper rooms), the Ascended numbers and their order, an
  Ascended II run gone into Bold and an expedition each in one call against a second at a time (also through the save
  string), the Beyond's lengths, approach and Mythic chances, and that the version-4 save (`tools/fixtures/save-v4.json`,
  a hero in chapter 4 going Bold) loads as version 5.
- Tested at 375 x 812 in the browser with a level-62 hero: the three far close-ups and their run cards; the Threshold
  with the rift; the Beyond's card, setting out, the line at the top and the box with its "?"; the away card in the
  middle of an expedition and after it ("back whole, with nothing Mythic this time"), a Mythic find in the Chronicle;
  the Shattered Throne's tier picker (Ascended I open, II and III locked) and going in at Ascended I; all ten new
  interiors (the crag steps and the throne lightened after a first look); the world view with the hero inside the
  Throne clear of every name; no console errors. Rob's own hero was put back as it was (now saved as version 5).

Phase 3, step 4, the campaign:
- The next chapter is a gold scroll on the map, by its zone, with this hero's chance to finish it. Its card tells it
  as a chapter (who travels with the hero, the scenes, the climax veiled) with the approach picker and "Set out". The
  opening plays as a scene card (the speaker facing the hero, line by line); the chapter is played outdoors in its
  zone; its ending plays the next time the player looks. The region card's Campaign section and the Hero tab's story
  card list the chapters told, each to read again.
- Results, the done-when (`node tools/simulate.mjs`, "The campaign"): every chapter worked out at its target for a
  typical hero at its level (chapter 1 95%, the rest 82%), 2,000 played each 81% to 95%; no trait answered 79%, both
  83%, a Halfling 90%, an Elf or Orc 88%, unlucky to lucky gear about 66% to 91%. 90 careers that follow the story
  (morning and evening, the next chapter whenever open, else the newest dungeon or raid) all tell the ten chapters,
  in 11 tries (10 to 15), 88% at the first try (chapter by chapter 77% to 98%: heroes come a level or two past a
  chapter with their own gear and class), the tenth told on day 9.1 (8.1 to 10.2).
- `check.mjs` section 7 checks the chapters' scrolls in the close-ups; section 8 checks that unbeaten bosses are never
  named with two of its four heroes following the story; section 10 checks the chapters' words and people, their
  order, a chapter told and one gone wrong in one call against a second at a time, the ending shown once, six careers
  telling all ten chapters with no chapter told before it is reached, every Chronicle kind through the save string,
  and that the version-3 save (`tools/fixtures/save-v3.json`, a hero in the Sunken Court going Cautious) loads as
  version 4.
- Tested at 375 x 812 in the browser: Rob's level-18 hero upgraded from version 3 (chapter 1's scroll by Millbrook
  Fields); chapter 1's card, "Set out", the opening scene card (Mira facing the hero), the chapter played in
  Millbrook's fields, the away card's chapter line, the ending scene card (Tobin), chapter 2's scroll taking its place;
  the Campaign section (told, next, later) and reading chapter 1 again (scenes told, the hero alone on the stage); the
  Hero tab's story card; the Chronicle's chapter lines; a level-60 hero: the world view's small scroll, the Threshold's
  close-up, chapter 10 gone wrong (the climax still veiled), then told (Edric Marl named only then), its ending to the
  story's last line, the story card with all ten; no console errors. Rob's own hero was put back as it was (now saved
  as version 4).

Phase 3, step 3, raids, the approaches, the temple and the region zoom:
- The map opens on the close-up of the hero's region: every zone, dungeon (a door), raid (a purple banner), the town
  and the keep big enough to tap, with names and this hero's chances; "World" goes back to the four regions, and
  tapping one zooms in. The map follows the hero into a new region. The run card has the approach picker (Cautious,
  Steady, Bold, each saying what it changes) and "Go in, Bold". Millbrook's card is the temple; so is the hurt card.
- Results (`node tools/simulate.mjs`): each raid worked out at 66% for a typical hero at its level, 2,000 played runs
  each 65% to 66%; no trait answered 62%, both 68%, a Halfling 79%, an Elf or Orc 76% to 77%, unlucky to lucky gear
  50% to 81%, 5 levels on 89% to 91%. A raid hurts 17% to 19% of the time going Steady. The approaches pay 99% to 100%
  of Steady an hour in every run. A morning-and-evening player running the newest dungeon or raid each visit reaches 60
  in 9.2 days (9.6 questing only), clears 88%, 145 renown.
- `check.mjs` section 7 checks the close-ups (spacing, edges, names, the hero's sprite); section 8 checks the half
  floor with every approach and a halved rest; section 9 checks the raids' odds, the approaches' pay and loot, a raid
  gone into Bold in one call against a second at a time, the temple's price, its refusals, a halved six-hour rest,
  and that the version-2 save (`tools/fixtures/save-v2.json`, a hero halfway through the Drowned Chapel) loads as
  version 3.
- Tested at 375 x 812 in the browser: the Old Realm's close-up and the World view, zooming in and out; the Sunken
  Court's card and the approach picker; going into the Siege (the banner in the top line, the hero at the banner,
  "Inside", the keep with red banners), the Sunken Court's and the Ember Conclave's interiors; the temple in the town's
  card (heal now, halve a rest) and in the Hero tab; the Chronicle's temple lines; "Quest here" and the hero walking
  the close-up's road from Emberfall to Millbrook; the map following a hero from the Old Realm into the Frostmarch;
  the other three close-ups; no console errors. Rob's own hero was put back as it was (now saved as version 3).

Phase 3, telling questing and dungeons apart (after step 2, Rob's options A and B):
- The map: each dungeon a door of its own (dark, edged in ember), tied to its zone's dot by a dotted track, with this
  hero's chance under it, or "Lv 24" while locked, or "Inside" during the run; tapping it opens the run card. The Old
  Realm was drawn 30 units taller (the map is 340 by 530) so the six doors fit at least 44 units from every other tap
  target, off the names and clear of the hero's sprite on any dot (placed by a search; `check.mjs` now includes the
  doors in its spacing check, closest pair Emberfall Ruins and Emberfall Catacombs, 44).
- The region card in sections: Questing (each zone with its round dot, the level or a padlock, as on the map),
  Dungeons (every dungeon in the region, dark stone edged in ember, its zone and rooms, the chance or its level) and
  Raids (open in a later update). The far regions' Dungeons say they open in a later update.
- One mark for each kind: a round dot for questing and a door for a dungeon, on the map, in the card, in the line at
  the top, in the Chronicle (a run's lines start with the door; moving on starts with a dot) and in "While you were
  away". Raids will take a purple banner (`--raid`).
- Tested at 375 x 812 in the browser: Rob's level-18 hero (doors open and locked, the Drowned Chapel's door opening
  its run card, back to the region card, a dungeon row opening its card), "Go in" (the door in the top line, the hero
  at the door, "Inside"), an hour away (the away card's run line with the door, the Chronicle's marks), a level-60
  hero (every region open, the Frostmarch's card); no console errors. Rob's own hero was put back as it was.

Phase 3, step 2, the dungeons:
- Each Old Realm zone lists its dungeons with this hero's chance; the run card says the level, rooms, length, the
  chance, who answers which trait, the rooms in order with the boss veiled until beaten, the pay and the risk. "Go
  in" sends the hero in; the map shows them at the dungeon's door; the scene is the dungeon's interior with the hero
  facing each room's foe (or a trap, a chest, a shrine); a box shows the rooms done and the chance from here.
- Results (`node tools/simulate.mjs`): every dungeon at its target for a typical hero at its level (the Ashen Crypt
  95%, the rest 75%; 2,000 played runs each 74% to 76%). No trait answered 72%, both 76%, a Halfling 85%, an Elf or
  Orc 83%, unlucky to lucky gear about 60% to 88%, 5 levels on 92%, 10 levels on 96%. About 13% of runs leave an
  injury (the Ashen Crypt 3%). Inside, a run pays about 1.8 times questing's XP an hour. A morning-and-evening player
  who runs the newest dungeon each visit reaches 60 in 9.2 days (9.6 questing only), clears 89%, 137 renown.
- `check.mjs` section 8 now checks both new hard rules (unbeaten bosses are never named, over four heroes' month of
  dungeons; injury chance and rest never below half, over every race, class, dungeon, power and blessing); section 9
  checks each dungeon's odds, a cleared run, a failure into a second injury and a forced rest, and Halfling luck each
  in one call against a second at a time, a run under way through the save string, the rest and block rules, the
  power formula, and that the version-1 save loads as version 2.
- Tested at 375 x 812 in the browser: Rob's level-18 hero upgraded from version 1; the Drowned Chapel's card; "Go in";
  the scene room by room (fight, trap, the boss veiled); a failed boss with an injury; the away card (the run in one
  line, the injury after it, a run still under way); the Chronicle's run and injury lines; the Hero tab's hurt card;
  the rest by the fire and healing; every dungeon's interior with each trait's foe, its trap, chest or shrine, and its
  boss; no console errors. Rob's own hero was put back as it was.

Phase 3, step 1, the world map:
- The Map tab replaces the Quest tab as the home screen: a line on what the hero is doing (and "Quest again" at
  camp), then the world map, then the scene and the session's numbers. On the map the four regions lie along one
  road from Millbrook north to the Unmade Country; regions not reached are under fog with a padlock and their opening
  level; each zone's dot shows its opening level; the town and the keep are drawn and say what will open there.
  The hero stands on their zone's dot in their own gear and walks the road when they change zone (shown, never
  waited on). Tapping a zone, a fogged region, the town or the keep slides up its card; a zone's row has "Quest here".
- The eight zones past the Old Realm have scenes of their own (see Architecture, `css/backdrops.css`).
- `check.mjs` now also checks that every zone has a scene of its own and a spot on the map, inside its edge and at
  least 44 map units from any other (45 pixels or more on a phone; the closest pair is Millbrook and the keep, 48).
- Tested at 375 x 812 in the browser: the map at levels 18, 31, 60 and 62, at camp and questing; region cards
  (open, locked, the town); "Quest here" and the hero walking the road from Stillwater to Hollowpine; all eight new
  scenes by day and at night; the Hero tab, the While you were away card over the map; no console errors.

Phase 2, the simulator (`node tools/simulate.mjs`, report in `tools/sim-report.md`, about three seconds):
- Pacing (real game code): level 12 after 16.0 questing hours, 25 after 34.6, 40 after 74.1, 60 after 143.5 (the
  target: 16, 35, 74, 143). With bonuses, every race and starting class reaches 60 in 124 to 144 hours.
- 360 careers (real game code), days to level 60, middle value: morning and evening 9.6, once a day 19.0, weekends
  only 29.8, keen (every three hours) 6.3. Every career reached 60 within 120 days.
- Gold (real): a typical hero's gold peaks at 73 hours of income just before levels 56 and 60 (nothing to buy until
  Phase 5). Gear (real): 613 power worn at level 60 (Realmwalker's table: 263), mostly Legendary; Phase 3 should set
  run difficulty against real gear.
- Model: runs, forks (see Phase 2 decisions: Rob's answers are in the design doc).
- `check.mjs` now also checks pacing at 40 and 60, crossing level 60 in one call against a second at a time, the
  road (zones, regions, scenes) and Realmwalker's hard rules: questing never injures on its own is checked; unbeaten
  bosses never named, reductions stopping at half, Arena gold never paying for healing and only rebirth boons
  carrying power wait for Phases 3, 6 and 7.
- Tested at 375 x 812 in the browser: the zone list with regions locked and open, all eight new scenes by day and
  at night, the While you were away card in the Unmade Country, no console errors.
- Rob answered the report's questions in the design doc (see Phase 2 decisions).

Phase 1, the core loop:
- Results (`node tools/check.mjs`): a fresh hero created at 10 pm and left with the game closed is level
  7 the next morning with 487 to 551 gold (8 hours, then camp, so 9 or 10 hours away give the same), in
  Thornwood Edge, with 7 to 19 finds. Catch-up after a night away: under 1 ms in Node, 3 ms in the browser. A month
  away is as quick (the hero camps after eight hours). The save string brings back an identical hero after a month.
- Tested at 375 x 812 in the browser: creation, all five tabs, the away card, the camp, all seven
  backdrops, the save string out and in (also from the creation screen), and the sprite lab.
- Passed Rob's phone test: a hero levelled overnight with the tab closed.
- Asked by Rob after the Phase 1 push, before his phone test: the shield always in the off hand (see Sprites), and
  no black flashes behind the questing scene (see Architecture, `css/backdrops.css`). Both tested in the browser
  at 375 x 812 (every facing and animation a shield bearer plays; all seven backdrops, day and night). The flashes
  could not be seen on a desktop browser, so Rob's phone is the test of that fix.
- Then the dark interface (see Phase 1 decisions): every game screen, the away card, creation's three steps and
  the sprite lab tested at 375 x 812.

Phase 0, the sprite proof:
- The sprite lab (`sprite-lab.html`) has eight pages under a stage that stays on screen with the animation
  buttons (Turn, Night, and the nine animations):
  - Hero: race, build, skin, hair style and colour, beard, the Tiefling's tail, and the nine classes of the
    three Phase 0 lines (Squire, Knight 20, Paladin 40; Scout, Thief 20, Assassin 40; Apprentice, Mage 20,
    Archmage 40).
  - Gear: armour style and weapon family (the class's own, or any), a rarity for each of the seven slots, and
    the layers drawn with what each lacks. A note on the stage names the layers the chosen animation cannot draw,
    and says when the hero walks or stands still to keep their weapon.
  - Rarities (all six at once, in any style and weapon), Races (all six, men or women), Halfling (beside a human
    for scale), Evolution (each line at levels 1, 20 and 40, in the chosen animation or
    each class's attack), Foes (a Nemesis from any name at each gear stage up to the Reckoning, a skeleton
    warrior, a lizardfolk spearman), Credits (from `data/credits.js`).
- Rarity looks: Common is plain steel or undyed cloth and leather; from Uncommon each rarity adds its colour
  (green, blue, purple, white and gold, black and red) on the tabard, sash, robe, hat or cape, with better metal
  (steel, silver, gold, then dark "soot" metal with red for Mythic) and pauldrons or a mantle from Epic. Mythic
  weapons shimmer (drawn in code).
- Art size (Phase 0 bake): 31.3 MB in 16,587 images (Tavernborn: 10.6 MB in 4,908). Hair is 16.5 MB of it
  (15 styles x 26 colours x 9 animations, plus Halfling copies); the Halfling's shortened copies are 14.0 MB.
  One hero in all nine animations downloads 0.25 to 0.4 MB (116 to 207 images), plus the 1 MB layer list
  `data/sprite-layers.js` (80 KB once GitHub Pages compresses it). A Halfling downloads the same amount as any
  hero. Ways to shrink the total if needed: cut the Halfling's rows at draw time instead of bake time (the same
  picture, minus 14 MB), or fewer hair colours.
- The folder is in OneDrive, which syncs every baked file: a rebake takes about ten minutes instead of three.
- Decided by Rob: the shortened Halfling; heroes walk or stand still rather than lose their weapon; casters
  cast empty-handed where the staff has no spellcast art.
- Approved by Rob on his phone.
