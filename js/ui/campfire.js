// The campfire at camp and while the hero rests (Phase 8, Rob's ask): pixel art drawn once in code as a strip of frames, which
// CSS plays (css/backdrops.css), with embers drifting up off it and sparks jumping out. Only looks: no dice, nothing saved.

import { el } from './dom.js';
import { SCALE } from '../sprite.js';

const W = 24, H = 30, FRAMES = 8; // sprite pixels, drawn at the hero's scale
const BASE = H - 6; // the row the flames stand on
// each tongue of flame: where it stands, how wide, how tall, and how it sways (whole turns in a cycle, so the strip loops)
const TONGUES = [{ x: 7.5, w: 3.2, h: 12, k: 2, p: 1.1 }, { x: 16.5, w: 3.2, h: 13, k: 1, p: 3.6 }, { x: 12, w: 5.4, h: 22, k: 1, p: 0 }];
const HEAT = [['#c8401a', 1, 1], ['#f07a22', 0.78, 0.8], ['#ffb83c', 0.55, 0.58], ['#fff0a8', 0.3, 0.34]]; // colour, share of the width, of the height

let strip = '';
function fireStrip() {
  if (strip) return strip;
  const c = document.createElement('canvas');
  c.width = W * FRAMES;
  c.height = H;
  const g = c.getContext('2d');
  const px = (f, x, y, w, color) => { g.fillStyle = color; g.fillRect(f * W + x, y, w, 1); };
  for (let f = 0; f < FRAMES; f++) {
    const turn = (f / FRAMES) * Math.PI * 2;
    // stones behind, then the flames, then the logs and the stones in front
    for (const x of [4, 9, 14]) { px(f, x + 1, H - 8, 4, '#6d675f'); px(f, x, H - 7, 6, '#544f49'); }
    for (const [color, ws, hs] of HEAT) {
      g.fillStyle = color;
      for (const t of TONGUES) {
        const tall = t.h * hs * (1 + 0.13 * Math.sin(turn * t.k + t.p) + 0.07 * Math.sin(turn * 3 + t.p * 2));
        for (let r = 0; r < tall; r++) {
          const up = r / tall;
          const half = t.w * ws * Math.sqrt(1 - up) * (0.72 + 0.6 * Math.sin(Math.PI * Math.min(1, up * 1.5 + 0.15)) * 0.5);
          const x = t.x + Math.sin(turn * t.k + t.p - up * 3.4) * up * 2.3;
          const a = Math.round(x - half), b = Math.round(x + half);
          if (b > a) g.fillRect(f * W + Math.max(0, a), BASE - r, Math.min(W, b) - Math.max(0, a), 1);
        }
      }
    }
    for (let i = 0; i < 14; i++) { // two crossed logs
      const y = H - 7 + Math.round(i / 4);
      g.fillStyle = '#6b4527'; g.fillRect(f * W + 4 + i, y, 1, 2);
      g.fillStyle = '#4a2e1a'; g.fillRect(f * W + 19 - i, y, 1, 2);
    }
    px(f, 10, H - 5, 3, '#ff9a3a'); // where they meet, glowing
    for (const [x, w] of [[1, 5], [6, 5], [12, 5], [17, 5]]) { px(f, x + 1, H - 3, w - 2, '#a39b8f'); px(f, x, H - 2, w, '#7d766c'); px(f, x, H - 1, w, '#4f4a44'); }
  }
  return (strip = c.toDataURL());
}

// Embers drift up slowly and fade; sparks jump out quickly and fall away. [start x, drift x, rise, seconds, delay] in pixels.
const EMBERS = [[-16, 34, 150, 4.6, 0], [10, -28, 176, 5.4, 1.3], [20, 48, 128, 3.9, 2.4], [-6, -40, 158, 5, 3.1], [4, 24, 182, 6.1, 4.2], [-22, -20, 112, 4.2, 1.9], [14, 66, 166, 5.7, 0.7], [0, -54, 134, 4.8, 3.7], [8, 78, 120, 5.2, 2.9], [-12, 12, 170, 6.4, 5.1]];
const SPARKS = [[-6, -44, 74, 1.7, 0.4], [8, 52, 86, 2.1, 1.5], [0, 28, 100, 2.6, 0.9], [4, -30, 92, 2.3, 2], [10, 74, 62, 3.1, 2.6]];

export function makeCampfire() {
  const bits = (list, cls) => list.map(([x, dx, up, s, d]) => {
    const b = el('b', { className: cls });
    for (const [k, v] of [['--x', `${x}px`], ['--dx', `${dx}px`], ['--up', `${-up}px`]]) b.style.setProperty(k, v);
    b.style.animationDuration = `${s}s`;
    b.style.animationDelay = `${-d}s`;
    return b;
  });
  const flame = el('i');
  flame.style.backgroundImage = `url(${fireStrip()})`;
  const node = el('div', { className: 'campfire', attrs: { 'aria-hidden': 'true' } }, flame, bits(EMBERS, 'ember'), bits(SPARKS, 'ember spark'));
  node.style.setProperty('--fw', `${W * SCALE}px`);
  node.style.setProperty('--fh', `${H * SCALE}px`);
  node.style.setProperty('--strip', `${W * SCALE * FRAMES}px`);
  return node;
}
