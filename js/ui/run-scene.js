// The scene of a run, room by room (Phase 3): the hero on the left facing the room's foe on the right, inside the
// run's interior. Interiors are six shared templates (crypt, cave, fortress, chapel, fire, and the ice vault that came
// with the Frostmarch's runs in step 5), each run in its own colours with one feature of its own, all drawn in CSS
// (css/runs.css), as the questing backdrops are. An Ascended run is played in its own interior. A Fight or the boss: the hero attacks the foe met in a room of that trait. A Trap: the
// hero walks into it. A Treasure room: a chest. A Shrine: the hero prays before it.
// A campaign chapter (step 4) is told out on the road: its scenes stand in its zone's own backdrop (css/backdrops.css),
// still, at the time of day, with the same figures in front. So is the Forgotten Beyond (step 5), in the Unmade
// Country's half-drawn land.
// The companion along (Phase 4, step 3) fights a step behind the hero, in a chapter its story companion.
// Sealed finds (Phase 5, step 4; doc: "a chest appears by the fallen foe"): each one made in the run appears where the
// foe stood and joins the pile the hero carries out unopened.
// The Arena (Phase 6, step 2) is played here too, as a run of fights on its sand (js/ui/arena.js, ARENA_RUN), and a duel with the
// Nemesis (step 4) as a run of one foe out in their zone (js/ui/rival.js, duelRun): the rival is drawn as a hero is (`look`).
// Moments (Phase 8, step 5): a move's name rises over the hero (or the companion) as it fires (`say`), and a room lost ends with the
// hero's fall, held on its last frame (`fall`).
// `stillRun` is the interior (or the chapter's backdrop) on its own, for the run card.

import { SpriteView, foeLook } from '../sprite.js';
import { FOES } from '../../data/foes.js';
import { foeCanvas } from './foes.js';
import { stillScene } from './scene.js';
import { el, put, attackOf } from './dom.js';
import { icon } from './icons.js';

const STAGE_H = 70; // the interior is as tall as the questing scene (js/ui/scene.js): 70 x 4 pixels
const GROUND = 11;
const FIGURE = 3; // but its figures are drawn 3 times over, not 4, so the hero and a foe stand side by side
// Each figure's canvas is as wide as the biggest frame LPC draws (an oversize weapon's 192) and as tall as the scene, so a
// swing is never cut off at the canvas's edge, only at the scene's; the canvases overlap, and the scene clips them.
const REACH = 192;
const TALL = 93; // 93 x 3 = 279 pixels, the scene's height
const centreAt = (canvas, percent) => { canvas.style.left = `calc(${percent}% - ${(REACH * FIGURE) / 2}px)`; };
const ATTACKS = ['slash', 'thrust', 'shoot', 'spellcast'];

function interior(d) {
  if (d.type === 'chapter' || d.type === 'beyond' || d.type === 'duel' || d.type === 'worldboss') {
    return el('div', { className: 'run-scene', attrs: { 'data-tpl': 'road', 'aria-hidden': 'true' } }, stillScene(d.look.backdrop));
  }
  const node = el('div', { className: 'run-scene', attrs: { 'data-tpl': d.look.template, 'data-feature': d.look.feature, 'aria-hidden': 'true' } },
    el('div', { className: 'rs-wall' }), el('div', { className: 'rs-feature' }, el('i'), el('i'), el('i')), el('div', { className: 'rs-floor' }));
  for (const [k, v] of Object.entries({ wall: d.look.wall, wall2: d.look.wall2, 'rs-floor': d.look.floor, glow: d.look.glow })) node.style.setProperty(`--${k}`, v);
  return node;
}

// The interior standing empty (the run card's strip).
export const stillRun = (d) => interior(d);

export function makeRunScene() {
  const holder = el('div', { className: 'run-holder' });
  const heroCanvas = el('canvas', { className: 'rs-hero', attrs: { 'aria-label': 'The hero in the run' } });
  const partnerCanvas = el('canvas', { className: 'rs-partner', attrs: { 'aria-hidden': 'true' } });
  const foeCanvasLpc = el('canvas', { className: 'rs-foe-lpc' });
  const foeSlot = el('div', { className: 'rs-foe' });
  const prop = el('div', { className: 'rs-prop' }, el('i'), el('i'));
  const pile = el('div', { className: 'rs-pile' });
  const heroView = new SpriteView(heroCanvas, { stageW: REACH, stageH: TALL, ground: GROUND, shadow: true, scale: FIGURE });
  const foeView = new SpriteView(foeCanvasLpc, { stageW: REACH, stageH: TALL, ground: GROUND, shadow: true, scale: FIGURE });
  const partnerView = new SpriteView(partnerCanvas, { stageW: REACH, stageH: TALL, ground: GROUND, shadow: true, scale: FIGURE });
  centreAt(heroCanvas, 30);
  centreAt(partnerCanvas, 11);
  let heroAt = 30;
  let runId = '', node = null, heroKey = '', foeKey = '', partnerKey = '', petKey = null, carriedKey = -1;

  return {
    node: holder,
    // a move's name over the hero ('hero') or the companion ('partner'), rising and fading
    say(text, who = 'hero') {
      if (!node || holder.hidden) return;
      const word = el('div', { className: 'rs-say' + (who === 'partner' ? ' partner' : ''), textContent: text });
      word.style.left = `${who === 'partner' ? 11 : heroAt}%`;
      node.append(word);
      setTimeout(() => word.remove(), 2800);
    },
    // d: the run; room: the room under way ({ kind, name }); trait: its trait; look and key: the hero's look; partner: who
    // goes along ({ look, attack, key }, js/ui/dom.js partnerOf) or null
    // carried: the sealed finds the hero wears that came from a run (chests and coffers), drawn as the pile
    // fall: the room was lost, and the hero falls (Phase 8, step 5)
    update({ d, room, trait, hero, look, key, partner = null, carried = 0, fall = false }) {
      if (d.id !== runId) {
        runId = d.id;
        node = interior(d);
        node.style.height = `${STAGE_H * 4}px`;
        node.append(prop, foeSlot, pile, partnerCanvas, heroCanvas);
        put(holder, node);
        heroKey = foeKey = partnerKey = '';
        carriedKey = -1;
      }
      // the pile of chests the hero carries; a new one appears by the foe and slides over to it
      if (carried !== carriedKey) {
        const more = carriedKey >= 0 && carried > carriedKey;
        carriedKey = carried;
        put(pile, Array.from({ length: Math.min(carried, 4) }, () => icon('chest', 'icon rs-chest')));
        if (more) {
          const fly = icon('chest', 'icon rs-chest rs-chest-new');
          node.append(fly);
          setTimeout(() => fly.remove(), 1600);
        }
      }
      node.dataset.room = room.kind;
      prop.dataset.prop = ['trap', 'treasure', 'shrine'].includes(room.kind) ? room.kind : '';
      // the hero, a little further in when an animal walks at their heel (it trails behind them, on the left)
      const pet = !!look.fx?.pet;
      if (pet !== petKey) { petKey = pet; heroAt = pet ? 35 : 30; centreAt(heroCanvas, heroAt); }
      const attack = attackOf(hero);
      const pose = fall ? { anim: 'hurt', still: false, once: true } : room.kind === 'fight' || room.kind === 'boss' ? { anim: attack, still: false }
        : room.kind === 'shrine' ? { anim: 'spellcast', still: false }
          : room.kind === 'trap' ? { anim: 'walk', still: false } : { anim: 'walk', still: true };
      const hk = `${key}|${pose.anim}|${pose.still}`;
      if (hk !== heroKey) { heroKey = hk; heroView.set({ look, anim: pose.anim, facing: 'right', still: pose.still, once: !!pose.once }); }
      // the companion: their own attack in a fight, praying at a shrine, as the hero otherwise
      partnerCanvas.hidden = !partner;
      const pp = partner && (fall || room.kind === 'fight' || room.kind === 'boss') ? { anim: partner.attack, still: false } : pose;
      const pk = partner ? `${partner.key}|${pp.anim}|${pp.still}` : '';
      if (partner && pk !== partnerKey) partnerView.set({ look: partner.look, anim: pp.anim, facing: 'right', still: pp.still });
      partnerKey = pk;
      // the foe: the boss, or the one met in a room of this trait; none in a Trap, Treasure or Shrine room
      // (the Arena, Phase 6, step 2: every fighter is a "room's" foe, a champion as its boss, in the red cape)
      const spec = room.kind === 'boss' ? d.boss.foe ?? d.foes[trait] : room.kind === 'fight' ? d.foes[trait] ?? Object.values(d.foes)[0] : null;
      const fk = `${room.kind}|${trait}|${d.id}`;
      if (fk !== foeKey) {
        foeKey = fk;
        foeSlot.className = 'rs-foe' + (room.kind === 'boss' ? ' boss' : '');
        if (!spec) put(foeSlot);
        else if (spec.lpc) {
          const base = FOES[spec.lpc];
          const foe = spec.champion && base.champion ? { ...base, layers: [...base.layers, ...base.champion] } : base;
          foeView.set({ look: foeLook(foe), anim: foe.anims.find((a) => ATTACKS.includes(a)) ?? 'walk', facing: 'left' });
          put(foeSlot, foeCanvasLpc);
        } else if (spec.look) {
          foeView.set({ look: spec.look, anim: spec.attack, facing: 'left' });
          put(foeSlot, foeCanvasLpc);
        } else put(foeSlot, foeCanvas(spec));
      }
    },
  };
}
