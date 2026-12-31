# Dev tools

Nothing in this folder runs in the game. These are for building and checking it. They need
Node 18+, git and Python, and nothing else (no npm install).

## sprites.mjs: the LPC layer pipeline

Copied from Tavernborn and extended for Realmwalker II: nine animations, the Halfling's shortened body, a
seventh slot (the cloak), six rarities, stand-in frames, and foes. The asset list is `data/races.js`,
`data/items.js`, `data/classes.js` and `data/foes.js`. The tool turns it into finished PNGs.

One-time setup, from the repo root. This makes a small partial clone; the tool then pulls only
the layer images the game uses.

```bash
git clone --filter=blob:none --sparse https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator.git .lpc-source
```

```bash
git -C .lpc-source sparse-checkout set sheet_definitions palette_definitions
```

Then, every time the asset list changes:

```bash
node tools/sprites.mjs check
```

```bash
node tools/sprites.mjs fetch
```

```bash
node tools/sprites.mjs bake
```

- `check` checks every layer: that it has art for the body types that wear it, that the colour asked for is
  one it offers, and which animations it has no art for. It writes `looks-report.md`.
- `fetch` downloads the needed layer images into `.lpc-source`.
- `bake` recolours with the generator's palettes and writes `assets/lpc/`, `data/sprite-layers.js`,
  `data/credits.js`, `CREDITS.md` and `art-size.md` (the size of the art, by folder and by animation).
  It refuses to run while any check fails. It takes about three minutes.

What the tool does beyond Tavernborn's:

- **Animations.** `ANIMS` at the top of `sprites.mjs`: walk, slash, thrust, shoot, hurt, spellcast, sit,
  combat stance (`combat_idle`) and run. Only these are baked.
- **The Halfling's shortened body.** `SHORT_BODIES` in `data/races.js` names the short bodies and the sheets
  they come from. For every layer a Halfling can wear, `bake` copies the male or female sheet and removes the
  same rows from each frame (`SHORT` in `sprites.mjs`: rows through the chest and the shins, and through the
  chest for sitting), then sets the frame back on the ground. The copies end in `.short.png`.
- **Stand-ins.** A layer with `standIn: { run: 'walk', combat_idle: 'stand' }` is given the animations it has no
  art for from its own walk sheet: `walk` plays its walk cycle, `stand` repeats its standing frame. Capes, neck
  pieces and the class emblem use this. The copies end in `.standin.png`.
- **Fixed looks.** A layer that ships in one look can be recoloured with `force: '<material>'`; add `ramp: true`
  when its art is not drawn in that material's palette, and every pixel but the outline is mapped onto the
  target colours by brightness. The dagger's six rarities are made this way.
- **Foes.** `data/foes.js` layers are baked only for the foe's own body and animations.

Draw order, body-type paths, recolour palettes and credits are all read from the generator's
`sheet_definitions/` and `palette_definitions/`. Nothing is hard-coded here except the animations the
game uses, the oversize weapon animations that map onto them, and the Halfling's rows.

## check.mjs: the core loop's checks

```bash
node tools/check.mjs
```

Runs heroes through `catchUp` in `js/game.js`, the same function the phone calls, and prints what it found:
every race and starting class left overnight (levels, gold, finds, where they camped), how long catch-up takes
after a night, a day and a month away, that one big catch-up equals the same time a second at a time (also across
level 60, where two zones open at once), that a save string brings back the same hero (and that junk, damaged and
newer saves are handled), that a month of play saves nothing the field list in `js/save.js` does not list,
questing hours to levels 12, 25, 40 and 60 against the agreed pacing target, the pace past 60 (a month reaches
about level 100), the road (zones, regions, scenes, the map and its close-ups),
Realmwalker's hard rules (those whose systems exist; the rest are listed with the phase that brings them), the runs
(Phase 3: odds, approaches, injuries, rest, the temple), the campaign (its words, its order, chapters caught up in
one call, careers that tell it all, old saves loading) and step 5 (the far regions' dungeons and raids, the Ascended
tiers, the Forgotten Beyond and its Mythic weapons, each caught up in one call against a second at a time) and the
evolutions (Phase 4, step 2: the classes' answers and bonuses, the fork at 20 and 40 waiting for the player, the new
answers and finds, the Chronicle and the away story, an evolved hero's run caught up in one call, careers evolving), the
Guild, the skill trees, the class forks, dust, salvage and the enchanter (Phase 5, step 2), and the town (step 3: the shop,
the smith and reforging, the tavern's drinks caught up in one call, careers spending their gold, the gold rule), and step 4
(sealed finds and their wrappings, the sprite keeping its old look until a find is opened, the Chronicle never naming a
sealed find, the wardrobe's prices and refusals, evolving with looks shown, and that every rarity changes the sprite: each
step up in every slot, for all 21 classes, every armour style and each class's weapon family, draws a different layer or
colour).
The last section holds the UI pass: what "Salvage all" may take, what waits and the dots on the tabs, and every card closing with the
phone's Back button.
It takes about a minute and a half and exits with an error if any check fails. Run it after any change to the simulation,
the save or the content, and before every commit.

## simulate.mjs: the simulator (Phase 2)

```bash
node tools/simulate.mjs
```

Plays 360 careers (six races, three starting classes, four play patterns, five seeds each) to level 60 through
`catchUp`, plus 90 heroes questing back to back for the gear survey, and writes `sim-report.md`: pacing against
the agreed target, days to each level by play pattern, gold earned and held, gear worn, the dungeons and raids (Phase
3: each one's odds worked out and played, its pay, the approaches' pay an hour with rest counted, and careers that run
them; all real game code; from step 5 every region's, with the Forgotten Beyond's lengths and Mythic chances and each
run's Ascended tiers reported), the campaign (Phase 3's done-when: each chapter's odds worked out and played, and 90
careers that follow the story), the sets (from Phase 5, step 5: what two and four pieces lift each set's own run, worked out, the clears it takes to gather them, and the set pieces careers find), crafting (careers that craft every day against the same ones that never do, to 60 and for a month, and the class forks in crafters' gear), and the class forks (from Phase 4, step 5: each fork worked out with the run rules, every span, play and gold worth, within 3%, and checked against runs played). From Phase 4, step 2 every career's player evolves the hero at each fork as soon as it
opens (the seed picks which side, so a starting class's five careers cover all four of its lines), and runs are set
against the average class power of the classes a hero is at that level. It prints one line per target (`ok`, `FAIL`, or `Ph N` for a target that waits for a later phase) and
exits with an error only if a Phase 2 target is missed. About seven minutes since Phase 7, step 5
(lines of heroes, the forks worked out three times and the World Boss ladder at four steps).

To watch one career in full (every visit, level and find), give its pattern, race, class and seed:

```bash
node tools/simulate.mjs replay twice halfling scout 3
```

Every career is seeded, so the same command gives the same career every time.

To set each run's difficulty so a typical hero at its level clears it at its target (dungeons 75%, the Ashen Crypt
95%, the Shattered Throne 60%, raids 66%, the Shattered Vigil 52%, campaign chapters 82%, chapter 1 95%, the Forgotten
Beyond 75% over every length), and each run's loot going in Cautious or Bold so the three
approaches pay the same an hour once rest is counted, and the level each Ascended tier pays as (`paysLike`: where the
typical hero clears the tier as often as the run's target, 60 at most), then copy the numbers it prints into
`data/dungeons.js` or `data/campaign.js` (difficulty first, then run it again for the loot and the levels):

```bash
node tools/simulate.mjs tune
```

- `play.mjs` is the player both tools use: makes a hero the way the creation screen does, opens the game at set
  times and does what a player does (quests again, evolves at 20 and 40, wears better pieces, sells; from Phase 5, step 3
  spends gold on every visit, `shopping`; from step 4 it opens every sealed find first, `openAll`: heals if hurt, keeps the next Guild hire's fee, then the smith or the shop by the
  most power a coin, then the Emberroot Ale and the Foxglove Tonic, the Widow's Brew once the hero runs and the Hearthmoss
  Posset when hurt). The gear survey spends the same way, so runs are set against heroes who spend. The play patterns (morning and
  evening, once a day, weekends only, keen) and their unevenness (an hour early or late, one look in ten missed)
  are here. The typical player never crafts, runs errands or draws sigils; `crafter`, `errander` and `collector` mark a save's player as one who does.
- `forks.mjs` (Phase 4, step 5) works out what each class is worth an hour from the game's own run rules, exactly
  (every room's chance with the hero's skills and moves, the companion's role and move, the shrine's blessing, the
  wounds and the rest they force), so each class fork's two sides can be held within 3% without the dice hiding a small
  gap. `playValue` sends the same hero into the run thousands of times through `catchUp` to check the working out; the
  report shows both. It replaced `model.mjs`, which modelled the forks from Realmwalker's numbers before they were built.
- `lives.mjs` (Phase 7, step 5) plays whole lines of heroes, each retiring and leaving a boon and the keep to the next
  (`lineCareer`), and runs any measure with the World Boss ladder's rungs another step apart (`withStep`).
- `errands-maps-words.mjs` checks the words of errands and treasure maps and writes `errands-maps-words.md` for Rob to read.
- `arc-words.mjs` checks the five later stories' words against the campaign's chapters and lays them out to read in
  `phase7-words-2.md`; with `check` it only checks (`check.mjs` runs it so).
- `fixtures/save-v1.json` is a save made by version 1 of the game (a level-40 Halfling Scout),
  `fixtures/save-v2.json` one made by version 2 (a level-29 Elf Apprentice halfway through the Drowned Chapel), and
  `fixtures/save-v3.json` one made by version 3 (a level-29 Dwarf Squire in the Sunken Court, going Cautious, who has
  paid the temple), `fixtures/save-v4.json` one made by version 4 (a level-36 Elf Scout in Chapter 4, going Bold),
  `fixtures/save-v5.json` one made by version 5 (a level-40 Dwarf Knight in Kingsbarrow, going Cautious) and
  `fixtures/save-v6.json` one made by version 6 (a level-68 Human Paladin in the Shattered Throne, going Bold) and
  `fixtures/save-v7.json` one made by version 7 (a level-41 Tiefling Ranger in the Drowned Chapel, going Bold, with relics),
  `fixtures/save-v8.json` one made by version 8 (a level-36 Dwarf Knight in the Frostbound Vault, with dust),
  `fixtures/save-v9.json` one made by version 9 (a level-68 Elf Beastmaster in the Mirror Grotto, its gear at +4 and +5) and
  `fixtures/save-v10.json` one made by version 10 (a level-44 Orc Paladin in the Frozen Host, six finds sealed), and so on to
  `fixtures/save-v18.json` (a level-44 Dwarf Berserker, reborn once, in chapter 7), `fixtures/save-v19.json` (the same Berserker
  with one legend in the Hall), `fixtures/save-v20.json` (a level-42 Elf Ranger in the Frostbound Vault, two Rimelock pieces worn,
  one sealed, a Tidebell piece in the bag and an Auroral look in the wardrobe: made by the version-20 code for the Sigils)
  and `fixtures/save-v21.json` (a level-66 Orc Raider, two legends in the Hall, the first having left the boon of power), and so on to
  `fixtures/save-v25.json` (a level-49 Tiefling Necromancer in the middle of a dig);
  `check.mjs` loads each to prove every upgrade step still brings an old hero across.

## phase8-words.md and make-icons.html (Phase 8)

- `phase8-words.md` is the Footprints North as Rob read and approved it before step 3 moved it into `data/campaign.js` (its script,
  `footprints-words.mjs`, was retired then; `check.mjs` section 10 holds the story's lines to the same fit).
- `make-icons.html` draws the home screen icons in `assets/icons/` with the game's own sprites. Open it through `serve.py`.

## serve.py: local test server

```bash
python tools/serve.py
```

Serves the repo at `http://localhost:8801` with caching off, so a rebake shows up on reload. It listens on
the whole local network, so a phone on the same Wi-Fi can open `http://<this PC's address>:8801`. Another port:
`python tools/serve.py 8802`, or set `PORT` (the desktop app's preview does when 8801 is taken).
ES modules do not load from `file://`.

## png.mjs

A small PNG reader and writer for the sprite tool (Node's own zlib, no packages). From Tavernborn.
