// The foes met in runs that LPC cannot draw (design doc, Sprites: "Beasts: wolves, slimes, drakes, and the like,
// using Tavernborn's hand-drawn foe approach (twelve shapes, recoloured per monster)"). The twelve shapes below are
// Tavernborn's (js/ui/foes.js there): each is a small hand-drawn map facing left toward the hero, outlined in code
// round every filled pixel as LPC outlines its own, and drawn on a canvas with smoothing off at the size of the hero's
// pixels. A run's data gives each foe its shape and colours (data/dungeons.js); a boss has gold eyes and may be
// drawn larger (`px`). A dragon with a body of its own (`form`: dragon, wyvern, drake or wyrm) is drawn instead by
// js/ui/dragon-px.js, in pixel art at the heroes' own scale (after the Sigils; every dragon in the game has one), and since
// Rob passed them (14 December 2026) every other foe but the people by js/ui/monster-px.js, the same way: its `shape` gives
// it a body of its own (a beast a wolf, a blob an ooze ...). The maps below still draw the people, and the lab's first
// drawings (`firstCanvas`).
//
// Map letters: a main, b shade, c light, d second colour, e eyes, f skin, k dark, w bone, teeth, or metal. '.' empty.

import { dragonCanvas, paintDragon, DRAGON_FORMS } from './dragon-px.js';
import { monsterCanvas, paintMonster, formOf, MONSTER_FORMS } from './monster-px.js';

const OUTLINE = '#1c1418';

const MAPS = {
  humanoid: { px: 4, map: [
    '.......aaaa.......',
    '......acaaaa......',
    '.....acaaaaaa.....',
    '.....aakkkkaa.....',
    '....aakfffkkaa....',
    '....aakefefkaa....',
    '....aakfffkkaa....',
    '.....aakffkaa.....',
    '......aaaaaa......',
    '....aaaaaaaaaa....',
    '...acaaaaaaaaba...',
    '..acaabaaaabaaba..',
    '..ac.abaaaab.aba..',
    '..ff.abaaaab..ff..',
    '.ww..abaaaab......',
    '.ww..ddddddd......',
    '.ww..abaaaab......',
    '.ww..abbaabb......',
    '.....abb.abb......',
    '.....abb.abb......',
    '.....abb.abb......',
    '.....abb.abb......',
    '.....kkk.kkk......',
    '....kkkk.kkkk.....',
  ], pal: { a: '#5a4a6a', b: '#3e3250', c: '#7a6a8a', d: '#7a5a2a', e: '#ff5a3a', f: '#c99a7a', k: '#2a2026', w: '#b8b8c4' } },
  small: { px: 4, map: [
    '..aa........aa..',
    '..aaa.aaaa.aaa..',
    '...aaaaaaaaaa...',
    '....acaaaaaa....',
    '....aeaaaeaa....',
    '....aaaaaaab....',
    '....awwwwaab....',
    '.....aaaaab.....',
    '......dddd......',
    '....dddddddd....',
    '...aadddddddaa..',
    '..aa.dddddd..aa.',
    '.kk..dddddd.....',
    '.kk..kkkkkk.....',
    '.kk..aa..aa.....',
    '.....aa..aa.....',
    '.....ab..ab.....',
    '....kkk..kkk....',
  ], pal: { a: '#6f9a3a', b: '#4f7a2a', c: '#8fb85a', d: '#7a5a3a', e: '#ffd040', k: '#3a2a20', w: '#f0ead0' } },
  big: { px: 5, map: [
    '.........aaaaaa...........',
    '........acaaaaaa..........',
    '........aeaaaeaa..........',
    '........aaaaaaab..........',
    '........awwwwaab..........',
    '.......dddaaaaddd.........',
    '.....aaaddddddddaaaa......',
    '....acaaaddddddddaaaaa....',
    '...acaaaaaddddddaaaaaab...',
    '..aaa.aaaaaaaaaaaaa.aaab..',
    '..aaa.aaaaaaaaaaaaa..aab..',
    '.aaa..aacaaaaaaaaab...aab.',
    '.ff...aacaaaaaaaaab...aff.',
    'kkk...aaaaaaaaaaaab....ff.',
    'kkkk..aaaaaaaaaaaab.......',
    'kkkk..dddddddddddddd......',
    '.kkk..dddddddddddddd......',
    '..kk..aaaaaa..aaaaab......',
    '..kk..aaaaab..aaaaab......',
    '..kk..aaaaab..aaaaab......',
    '......aaaab....aaaab......',
    '......aaaab....aaaab......',
    '......aaaab....aaaab......',
    '.....kkkkkk...kkkkkk......',
  ], pal: { a: '#a08c5c', b: '#76643e', c: '#c0ac7c', d: '#6a4a2a', e: '#ff5a3a', f: '#a08c5c', k: '#4a3020', w: '#f0ead0' } },
  beast: { px: 4, map: [
    '...aa.....................',
    '..aaaa....................',
    '.aacaaa...................',
    'aaeaaaaa......cccccc......',
    'kaaaaaaaaaacccaaaaaaaac...',
    'waaaaaaaaaaaaaaaaaaaaaaaa.',
    '.wwaaaaaaaaaaaaaaaaaaaaaaa',
    '...aaaaaaaaaaaaaaaaaaaab.a',
    '....bbaaaabbbbbbbbaaaab..a',
    '.....baab........baab.....',
    '.....baab........baab.....',
    '.....bab..........bab.....',
    '.....kk...........kk......',
  ], pal: { a: '#6a5444', b: '#4a3a2e', c: '#8a7460', e: '#ffcc40', k: '#2a2020', w: '#f0ead0' } },
  critter: { px: 4, map: [
    '....aa............',
    '...acaa...........',
    '..aaaaacccccaa....',
    '.aeaaaaaaaaaaaa...',
    'kaaaaaaaaaaaaaab..',
    '.waaaaaaaaaaaab.ddd',
    '...bb.bb...bb.b...d',
    '...k..k....k..k....',
  ], pal: { a: '#7a6a5a', b: '#5a4a3e', c: '#9a8a78', d: '#c08080', e: '#ff4040', k: '#2a2020', w: '#f0ead0' } },
  bird: { px: 4, map: [
    '..........aa.....aa...',
    '.........acaa...caa...',
    '..aaa....aaaaa.aaaa...',
    '.aeaa.....aaaaaaaa....',
    'ddaaa......aaaaaa.....',
    'ddaaa.....aaaaaaaa....',
    '...aa....aaaaaaaaab...',
    '...aaa..aaaaaaaaaab...',
    '....aaaaaaaaaaaaab....',
    '.....aaaaaaaaaaab.....',
    '.......bbbbbbbb.......',
    '........d....d........',
    '........d....d........',
    '.......dd...dd........',
  ], pal: { a: '#e8e2d8', b: '#b8b0a4', c: '#ffffff', d: '#e08a2a', e: '#202020' } },
  tree: { px: 4, map: [
    '......cccccc..........',
    '....cccaaaaacc........',
    '...caaaaaaaaaac.......',
    '..caaaaaaaaaaaab......',
    '.caaaaaaaaaaaaaab.....',
    '.aaaaaaaaaaaaaaab.....',
    '.aaaaaaaaaaaaaabb.....',
    '..aaabbaaaaaabbb......',
    '....bbbkkkkkbb........',
    '.......kkkkk..........',
    '......kekkekk.........',
    '......kkkkkkk.........',
    '..kk..kkwwwkk..kk.....',
    '...kk.kkkkkkk.kk......',
    '....kkkkkkkkkkk.......',
    '......kkkkkkk.........',
    '......kkkkkkk.........',
    '......kkk.kkk.........',
    '.....kkk...kkk........',
    '....kkk.....kkk.......',
  ], pal: { a: '#4f7a3a', b: '#3a5a2a', c: '#6f9a4a', e: '#ffcc40', k: '#5a3e26', w: '#2a1a10' } },
  blob: { px: 4, map: [
    '........cccc..........',
    '......caaaaaac........',
    '.....caaaaaaaac.......',
    '....caaaaaaaaaab......',
    '....aaeaaaaeaaab......',
    '...aaaaaaaaaaaaab.....',
    '...aaaawwwwwaaaab.....',
    '..aaaaaaaaaaaaaaab....',
    '.aaaaaaaaaaaaaaaaab...',
    'aaaaaaaaaaaaaaaaaabb..',
    '.bbbbbbbbbbbbbbbbbb...',
  ], pal: { a: '#9ab83a', b: '#6a8a2a', c: '#c8e070', e: '#2a2a10', w: '#2a2a10' } },
  spider: { px: 4, map: [
    '..........aaaaaa..........',
    '....k....acaaaaaa....k....',
    '...k.k..acaaaaaaaa..k.k...',
    '..k...kaaaaaaaaaaaak...k..',
    '.k.....aaaaaaaaaaaa.....k.',
    'k..eeaaaaaaaaaaaaaab.....k',
    '...eeaaaaaaaaaaaaab.......',
    '..kkaaaaabbbbbbbbb.kk.....',
    '.k..k.k..k....k..k..k.....',
    'k...k..k..k..k..k...k.....',
    '....k...k..k.k..k....k....',
  ], pal: { a: '#3a3040', b: '#2a2030', c: '#5a4a62', e: '#ff3a3a', k: '#2a2030' } },
  flame: { px: 4, map: [
    '.......d........',
    '......dd........',
    '......ddd....d..',
    '.....dcdd...dd..',
    '.....dccd..ddd..',
    '....dcccdd.dcd..',
    '...ddcccccddcd..',
    '..ddccwwccccdd..',
    '..dccwwwwcccdd..',
    '.ddccwwwwwccdd..',
    '.dcccweewecccd..',
    '.dccccwwwwcccd..',
    '.ddcccccccccdd..',
    '..ddccccccccd...',
    '...dddcccddd....',
    '.....ddddd......',
  ], pal: { d: '#e0602a', c: '#ffb040', w: '#fff0b0', e: '#5a2010' } },
  eye: { px: 4, map: [
    '.....aaaaaaaaa......',
    '...aacaaaaaaaaaa....',
    '..aaaweaaaaaweaaa...',
    '.aaaaaaaawwwaaaaaa..',
    '.aawe.aaawwwwaaaaaa.',
    'aaaaaaaawwkkwwaaaaa.',
    'aaaaaaaawwkkwwaaweaa',
    'aaaaaaaaawwwwaaaaaa.',
    '.aaaaaaaaawwaaaaaab.',
    '.aawe.aaaaaaaaaaab..',
    '..aaaaaaaaaaaaaab...',
    '...abbbbbbbbbbbb....',
    '....b..b..b..b......',
    '...b..b...b...b.....',
    '..b...b...b....b....',
  ], pal: { a: '#7a4a8a', b: '#5a3a6a', c: '#9a6aaa', e: '#ff4040', k: '#1a1020', w: '#f0e8f0' } },
  dragon: { px: 4, map: [
    '...aa....................cc.........',
    '..aaaa..................cccc........',
    '.aaeaaa................ccccccc......',
    'aaaaaaaa..............cccccccccc....',
    'waaaaaaab............ccccbbbbcccc...',
    '.wwaaaaaab..........cccbb....bbccc..',
    '...aaaaaaab........ccbb........bcc..',
    '.....aaaaaab......aaab..............',
    '......aaaaaab...aaaaaaaa............',
    '.......aaaaaaaaaaaaaaaaaaa..........',
    '........aaaaaaaaaaaaaaaaaaaa........',
    '........aaaddddddddaaaaaaaaaaa......',
    '.........addddddddddaaaaaaaaaaab....',
    '.........adddddddddaaaaaaaaaaaaab...',
    '..........aaaaaaaaaaaabbaaaaaaaaab..',
    '..........aab..aab.......bbaaaaaaab.',
    '..........aab..aab..........bbaaaaab',
    '.........kkk..kkk.............bbaaab',
    '................................bab.',
  ], pal: { a: '#8a2a2a', b: '#5a1a1a', c: '#b05040', d: '#d8a050', e: '#ffcf4a', k: '#2a1a1a', w: '#f0ead0' } },
};
export const FOE_SHAPES = Object.keys(MAPS);

// Which drawing a foe takes: a dragon's, a monster's, or (the people) the map of its shape.
const isDragon = (spec) => DRAGON_FORMS.includes(spec.form);
const isMonster = (spec) => !isDragon(spec) && MONSTER_FORMS.includes(formOf(spec));
export const drawnAs = (spec) => (isDragon(spec) ? 'dragon' : isMonster(spec) ? 'monster' : 'map');

// A canvas with one foe drawn on it: `spec` is { shape, pal, px } from data/dungeons.js. A dragon or another monster is
// shown three times over, as a run's scene draws the heroes, with its shadow on the ground; one of the people by its map.
export function foeCanvas(spec) {
  if (isDragon(spec)) return dragonCanvas(spec, 3);
  if (isMonster(spec)) return monsterCanvas(spec, 3);
  return firstCanvas(spec);
}

// The map of the foe's shape: one canvas pixel per map pixel, plus a pixel of outline all round; shown at `px` screen pixels
// to a map pixel (the shape's own, 4 or 5). The people are drawn so; the lab shows every foe so as "As first drawn".
export function firstCanvas(spec) {
  const m = MAPS[spec.shape] ?? MAPS.humanoid;
  const c = document.createElement('canvas');
  const { w, h } = paint(c, spec);
  c.className = 'foe-px';
  const px = spec.px ?? m.px;
  c.style.width = `${(w + 2) * px}px`;
  c.style.height = `${(h + 2) * px}px`;
  return c;
}

// The same drawing on a canvas of its own, made once for each shape and colours: an animal drawn beside an LPC figure
// (the Beastmaster's wolf at heel, js/sprite.js), one canvas pixel to one sprite pixel; the Bestiary's figures (a dragon or
// another monster without its shadow on the ground).
const bitmaps = new Map();
export function foeBitmap(spec) {
  const key = JSON.stringify([spec.shape, spec.form, spec.detail, spec.size, spec.px, spec.count, spec.pal]);
  if (!bitmaps.has(key)) {
    const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
    if (isDragon(spec)) paintDragon(c, spec, false);
    else if (isMonster(spec)) paintMonster(c, spec, false);
    else paint(c, spec);
    bitmaps.set(key, c);
  }
  return bitmaps.get(key);
}

// Draws the shape on `c`, sized to it, outlined round every filled pixel.
function paint(c, spec) {
  const m = MAPS[spec.shape] ?? MAPS.humanoid;
  const pal = { ...m.pal, ...(spec.pal ?? {}) };
  const w = Math.max(...m.map.map((r) => r.length));
  const h = m.map.length;
  const at = (x, y) => (y >= 0 && y < h && x >= 0 && x < w ? m.map[y][x] ?? '.' : '.');
  c.width = w + 2;
  c.height = h + 2;
  const g = c.getContext('2d');
  for (let y = -1; y <= h; y++) {
    for (let x = -1; x <= w; x++) {
      const ch = at(x, y);
      let color = ch !== '.' ? pal[ch] : null;
      if (!color && (at(x - 1, y) !== '.' || at(x + 1, y) !== '.' || at(x, y - 1) !== '.' || at(x, y + 1) !== '.')) color = OUTLINE;
      if (!color) continue;
      g.fillStyle = color;
      g.fillRect(x + 1, y + 1, 1, 1);
    }
  }
  return { w, h };
}
