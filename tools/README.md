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
after a night, a day and a month away, that one big catch-up equals the same time a second at a time, that a
save string brings back the same hero (and that junk, damaged and newer saves are handled), that a month of
play saves nothing the field list in `js/save.js` does not list, and questing hours to levels 12 and 25 against
the design doc's pacing. It takes about a second and exits with an error if any check fails.

## serve.py: local test server

```bash
python tools/serve.py
```

Serves the repo at `http://localhost:8801` with caching off, so a rebake shows up on reload. It listens on
the whole local network, so a phone on the same Wi-Fi can open `http://<this PC's address>:8801`.
ES modules do not load from `file://`.

## png.mjs

A small PNG reader and writer for the sprite tool (Node's own zlib, no packages). From Tavernborn.
