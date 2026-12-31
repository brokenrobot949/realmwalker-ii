// Encounters on the road (Phase 6, step 3; tools/phase6-words.md): the encounters waiting for the player, one at a time, each a
// scene card: the zone's backdrop with the hero at a fork in the road by a signpost, the encounter's title and words, and its
// buttons. Lore: "Go on". A boon: what it is, and "Take it". A dilemma: the safe door with its price, the risky door with its
// risk, and the warning under them. After a choice the card says what came of it, then the next or "Done". Nothing can be
// done in a run or on the Arena's sand: the card says it waits. Opened from the notice under the Map's top line and from
// "While you were away".

import { waxed } from './seal.js';
import { ROAD_TEXT } from '../../data/encounters.js';
import { SpriteView } from '../sprite.js';
import { stillScene } from './scene.js';
import { encounterOf, encounterText, tollNow, riskOf, roadBlocked, giftWords, zoneOfMet } from '../encounters.js';
import { el, btn, put, num, lookOf, noPet } from './dom.js';
import { icon, KMARK } from './icons.js';

const STAGE_H = 60; // sprite pixels, drawn 3 times over, as a chapter's scene card
const STAGE_W = 34;
const FIGURE = 3;
const pct = (p) => `${Math.round(p * 100)}%`;
// the road at the hero's feet, splitting in two towards the horizon
const FORK = '<svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M38 30 L44 17 L6 3 L14 2 L50 13 L86 2 L94 3 L56 17 L62 30 Z" fill="rgba(222, 198, 146, 0.62)"/><path d="M38 30 L44 17 L6 3 M62 30 L56 17 L94 3" fill="none" stroke="rgba(90, 64, 30, 0.45)" stroke-width="0.6"/></svg>';
function fork() {
  const node = el('div', { className: 'road-fork' });
  node.innerHTML = FORK;
  return node;
}

// `onNext`, when given, is what comes after "Done" or "Later" (js/main.js, `walk`).
export function showRoad(root, { save, app, onNext = null }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero;
  if (!hero.road.length) return;
  const heroCanvas = el('canvas', { className: 'road-hero', attrs: { 'aria-hidden': 'true' } });
  const heroView = new SpriteView(heroCanvas, { stageW: STAGE_W, stageH: STAGE_H, ground: 5, shadow: true, scale: FIGURE });
  heroView.set({ look: noPet(lookOf(hero)), anim: 'walk', facing: 'down', still: true });
  const kicker = el('p', { className: 'road-kicker' });
  const title = el('h2', { id: 'road-title' });
  const stage = el('div', { className: 'road-stage' });
  stage.style.height = `${STAGE_H * FIGURE}px`;
  const body = el('div', { className: 'road-body' });
  const acts = el('div', { className: 'road-acts' });
  const close = () => { heroView.destroy(); overlay.remove(); };
  const done = () => { close(); onNext?.(); };
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'road-title' } },
    el('div', { className: 'card road' }, kicker, title, stage, body, acts));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  root.append(overlay);

  // the scene: the zone's backdrop, the signpost at the fork, the hero beside it
  const setStage = (met) => put(stage, stillScene(zoneOfMet(met).backdrop), fork(),
    el('div', { className: 'road-sign', attrs: { 'aria-hidden': 'true' } }, icon('signpost', 'icon')), heroCanvas);

  function show() {
    const met = hero.road[0];
    if (!met) return done();
    const e = encounterOf(met.id), zone = zoneOfMet(met);
    const more = hero.road.length - 1;
    put(kicker, icon(KMARK.encounter, 'icon'), el('span', { textContent: `On the road, in ${zone.name.replace(/^The /, 'the ')}${more ? ` (${more} more waiting)` : ''}` }));
    title.textContent = e.title;
    setStage(met);
    const words = el('p', { className: 'road-text', textContent: encounterText(e, hero) });
    const blocked = roadBlocked(save);
    const later = btn('Later', done, 'btn small wide');
    if (blocked) {
      put(body, words, el('p', { className: 'sub', textContent: blocked === 'run' ? ROAD_TEXT.waits : blocked === 'duel' ? ROAD_TEXT.waitsDuel : blocked === 'dig' ? ROAD_TEXT.waitsDig : ROAD_TEXT.waitsArena }));
      put(acts, later);
      return;
    }
    const choose = (door) => outcome(app.meet(met.id, door) ?? [], e);
    if (e.kind === 'lore') {
      put(body, words);
      put(acts, btn('Go on', () => choose('on'), 'btn primary wide'));
    } else if (e.kind === 'boon') {
      put(body, words, el('p', { className: 'road-gift', textContent: giftWords(met) }));
      put(acts, btn('Take it', () => choose('take'), 'btn primary wide'), later);
    } else {
      const toll = tollNow(hero, met);
      put(body, words);
      // each door a button of its own: the safe one its price, the risky one its risk with what it pays under it
      const door = (main, small, which, cls) => el('button', { type: 'button', className: `btn wide road-door ${cls}`, onclick: () => (which === 'risky' ? app.guard('risky', null, () => choose(which), true) : choose(which)) },
        el('span', { textContent: main }), small ? el('small', { textContent: small }) : null);
      put(acts,
        door(`${e.safe} (${num(toll)} gold)`, '', 'safe', 'safe'),
        waxed(door(`${e.risky}: a ${pct(riskOf(hero))} chance of a wound, half an hour's XP and gold either way`, `+${num(met.xp)} XP, +${num(met.gold)} gold`, 'risky', 'risky'), hero, 'risky'),
        el('p', { className: 'road-warn', textContent: e.warn }),
        later);
    }
    acts.querySelector('.btn')?.focus({ preventScroll: true });
  }

  // what came of it, in the Chronicle's own lines; lore goes straight on to the next
  function outcome(written, e) {
    const lines = [...new Set(written.map((w) => w.line ?? w))].filter((l) => l?.text);
    if (e.kind === 'lore' || !lines.length) return show();
    put(body, ...lines.map((l) => el('p', { className: `road-done k-${l.k}`, textContent: l.text })));
    const left = hero.road.length;
    put(acts, left ? btn(`Next (${left} left)`, show, 'btn primary wide') : btn('Done', done, 'btn primary wide'), left ? btn('Later', done, 'btn small wide') : null);
    acts.querySelector('.btn')?.focus({ preventScroll: true });
  }

  show();
}
