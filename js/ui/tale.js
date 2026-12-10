// A campaign chapter's scenes (design doc, Story: How it is told): "the speaker's sprite faces the hero's, with the line
// beneath, at the start and end of each chapter". Shown over the game: the chapter's opening when the hero sets out,
// its ending when the player next looks after it is finished, and the whole chapter (opening, each scene, the climax,
// the ending) when a finished chapter is read again. Lines come from data/stories.js; the speaker is one of the story's people,
// or nobody for the telling. A chapter not reached is never shown (the map and the cards only offer finished ones).

import { STORY_BY_ID, castOf } from '../../data/stories.js';
import { SpriteView } from '../sprite.js';
import { stillScene } from './scene.js';
import { el, btn, put, lookOf, noPet, castLook } from './dom.js';
import { icon } from './icons.js';

const STAGE_H = 60; // sprite pixels, drawn 3 times over: two figures side by side on a phone
const STAGE_W = 34;
const GROUND = 5;
const FIGURE = 3;

const fill = (text, hero) => text.replace(/\{name\}/g, hero.name);

// The lines of a part of a chapter: 'intro', 'outro', or 'all' (read again: the scenes and the climax told between).
export function taleLines(d, part, hero) {
  const said = (list) => list.map(([who, text]) => ({ who, text: fill(text, hero) }));
  if (part === 'intro') return said(d.intro);
  const ending = said(d.outro);
  if (d.chapter === STORY_BY_ID[d.arc].chapters.length) ending.push({ who: null, text: STORY_BY_ID[d.arc].told });
  if (part === 'outro') return ending;
  return [...said(d.intro), ...d.rooms.map((r) => ({ who: null, text: fill(r.text, hero) })),
    { who: null, text: `${hero.name} beat ${d.boss.name} at ${d.boss.room}.` }, ...ending];
}

export function showTale(root, { save, d, part = 'intro', onDone = () => {} }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero;
  const lines = taleLines(d, part, hero);
  let at = 0;

  const speakerCanvas = el('canvas', { className: 'tale-who', attrs: { 'aria-hidden': 'true' } });
  const heroCanvas = el('canvas', { className: 'tale-hero', attrs: { 'aria-hidden': 'true' } });
  const stage = el('div', { className: 'tale-stage' }, stillScene(d.look.backdrop), speakerCanvas, heroCanvas);
  stage.style.height = `${STAGE_H * FIGURE}px`;
  const speakerView = new SpriteView(speakerCanvas, { stageW: STAGE_W, stageH: STAGE_H, ground: GROUND, shadow: true, scale: FIGURE });
  const heroView = new SpriteView(heroCanvas, { stageW: STAGE_W, stageH: STAGE_H, ground: GROUND, shadow: true, scale: FIGURE });
  heroView.set({ look: noPet(lookOf(hero)), anim: 'walk', facing: 'left', still: true }); // two people talking: no wolf

  const who = el('p', { className: 'tale-name' });
  const said = el('p', { className: 'tale-line', attrs: { 'aria-live': 'polite' } });
  const count = el('span', { className: 'tale-count' });
  const next = btn('Next', () => step(1), 'btn primary');
  const back = btn('Back', () => step(-1), 'btn');
  const kicker = part === 'all' ? `Chapter ${d.chapter} of ${STORY_BY_ID[d.arc].chapters.length}, read again` : part === 'intro' ? `Chapter ${d.chapter} of ${STORY_BY_ID[d.arc].chapters.length}` : `The end of chapter ${d.chapter}`;
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'tale-title' } },
    el('div', { className: 'card tale' },
      el('p', { className: 'tale-kicker' }, icon('scroll', 'icon cmark'), el('span', { textContent: kicker })),
      el('h2', { id: 'tale-title', textContent: d.title }),
      stage, who, said,
      el('div', { className: 'tale-foot' }, back, count, next)));

  let shownWho;
  function show() {
    const line = lines[at];
    const person = line.who ? castOf(d, line.who) : null;
    if (line.who !== shownWho) {
      shownWho = line.who;
      speakerCanvas.hidden = !person;
      if (person) speakerView.set({ look: castLook(person), anim: 'walk', facing: 'right', still: true });
    }
    put(who, person ? el('b', { textContent: person.name }) : null, person ? el('span', { textContent: `, ${person.title}` }) : null);
    who.hidden = !person;
    said.className = 'tale-line' + (person ? '' : ' told');
    said.textContent = line.text;
    count.textContent = `${at + 1} of ${lines.length}`;
    back.disabled = at === 0;
    next.textContent = at < lines.length - 1 ? 'Next' : part === 'intro' ? 'Set out' : 'Close';
  }
  function step(by) {
    if (at + by >= lines.length) return close();
    at = Math.max(0, at + by);
    show();
  }
  function close() {
    speakerView.destroy();
    heroView.destroy();
    overlay.remove();
    onDone();
  }
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  root.append(overlay);
  show();
  next.focus({ preventScroll: true });
}
