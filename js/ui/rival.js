// The Nemesis on screen (Phase 6, step 4; tools/phase6-words.md): the meeting, a scene card with the rival facing the hero in
// the zone's backdrop, shown once the next time the player looks after it (`showRivalMet`); the rival's card, opened from their
// figure on the map (`rivalCard`): their name, story and defeats as pips, the duel's chance, length and pay, "Duel", or how long
// until they are back; the choice after the Reckoning is won (`showRivalChoice`), finish it or spare them, both doors described;
// and the duel drawn as a run for js/ui/run-scene.js (`duelRun`): the rival as its one foe, in their zone's backdrop.

import { NEMESIS, RIVAL_TEXT, TROPHY } from '../../data/nemesis.js';
import { ZONE_BY_ID } from '../../data/zones.js';
import { CLASSES } from '../../data/classes.js';
import { SpriteView, drawStill } from '../sprite.js';
import { stillScene } from './scene.js';
import { el, btn, put, num, pct, duration, lookOf, noPet } from './dom.js';
import { icon } from './icons.js';
import { rivalName, rivalFirst, rivalWords, rivalStory, rivalLook, rivalClass, rivalAnswers, atReckoning, RECKONING_AT } from '../nemesis.js';
import { duelTerms, duelBlocked, rivalAway } from '../duel.js';
import { kindFor } from '../loot.js';

const STAGE_H = 60; // sprite pixels, drawn 3 times over, as a chapter's scene card
const STAGE_W = 34;
const FIGURE = 3;
const zoneIn = (id) => ZONE_BY_ID[id].name.replace(/^The /, 'the ');
const an = (w) => (/^[AEIOU]/.test(w) ? `an ${w}` : `a ${w}`);
const attackFor = (hero) => CLASSES[rivalClass(hero)].attack;

// The rival standing, facing the viewer: a still drawn once (the card, the companion card).
export function rivalPortrait(hero, scale = 2) {
  const canvas = el('canvas', { className: 'comp-portrait rival-portrait', attrs: { 'aria-hidden': 'true' } });
  drawStill(canvas, rivalLook(hero), { anim: 'walk', facing: 'down', scale });
  return canvas;
}
// Their defeats as ten pips, those counted filled.
export const rivalPips = (defeats) => el('span', { className: 'rival-pips', attrs: { 'aria-label': `${defeats} of ${RECKONING_AT} defeats` } },
  Array.from({ length: RECKONING_AT }, (_, i) => el('i', { className: i < defeats ? 'on' : '' })));

// A scene card with the rival facing the hero in a zone's backdrop: lines one after another ({ who: 'rival' | null, text }),
// then the buttons `end` gives (or "Close").
function rivalScene(root, { save, zone, kicker, title, lines, end = null, onDone = () => {}, kneel = false }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero;
  const rivalCanvas = el('canvas', { className: 'tale-who', attrs: { 'aria-hidden': 'true' } });
  const heroCanvas = el('canvas', { className: 'tale-hero', attrs: { 'aria-hidden': 'true' } });
  const stage = el('div', { className: 'tale-stage' }, stillScene(ZONE_BY_ID[zone].backdrop), rivalCanvas, heroCanvas);
  stage.style.height = `${STAGE_H * FIGURE}px`;
  const rivalView = new SpriteView(rivalCanvas, { stageW: STAGE_W, stageH: STAGE_H, ground: 5, shadow: true, scale: FIGURE });
  const heroView = new SpriteView(heroCanvas, { stageW: STAGE_W, stageH: STAGE_H, ground: 5, shadow: true, scale: FIGURE });
  heroView.set({ look: noPet(lookOf(hero)), anim: 'walk', facing: 'left', still: true });
  rivalView.set({ look: rivalLook(hero), anim: kneel ? 'sit' : 'walk', facing: 'right', still: true });
  const who = el('p', { className: 'tale-name' });
  const said = el('p', { className: 'tale-line', attrs: { 'aria-live': 'polite' } });
  const count = el('span', { className: 'tale-count' });
  const foot = el('div', { className: 'tale-foot' });
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rival-title' } },
    el('div', { className: 'card tale rival-card' },
      el('p', { className: 'tale-kicker rival-kicker' }, icon('mask', 'icon'), el('span', { textContent: kicker })),
      el('h2', { id: 'rival-title', textContent: title }), stage, who, said, foot));
  let at = 0;
  const close = () => { rivalView.destroy(); heroView.destroy(); overlay.remove(); onDone(); };
  function show() {
    overlay.querySelector('.rival-doors')?.remove();
    const line = lines[at];
    put(who, line.who ? el('b', { textContent: rivalName(hero.rival) }) : null);
    who.hidden = !line.who;
    said.className = 'tale-line' + (line.who ? '' : ' told');
    said.textContent = line.text;
    count.textContent = lines.length > 1 ? `${at + 1} of ${lines.length}` : '';
    count.className = 'tale-count' + (lines.length > 1 ? '' : ' rival-gap');
    const last = at === lines.length - 1;
    put(foot, lines.length > 1 ? btn('Back', () => { at = Math.max(0, at - 1); show(); }, 'btn', { disabled: at === 0 }) : null, count,
      last ? (end ? null : btn('Close', close, 'btn primary')) : btn('Next', () => { at += 1; show(); }, 'btn primary'));
    if (last && end) foot.after(end(close, say));
    (foot.querySelector('.btn.primary') ?? foot.nextElementSibling?.querySelector('.btn'))?.focus({ preventScroll: true });
  }
  // what came of a choice, in the lines it wrote, then "Done"
  function say(written) {
    overlay.querySelector('.rival-doors')?.remove();
    put(foot, el('span', { className: 'rival-gap' }), btn('Done', close, 'btn primary'));
    said.className = 'tale-line told rival-said';
    put(said, written.map((w) => el('span', { className: 'rival-done', textContent: w.line.text })));
    who.hidden = true;
    foot.querySelector('.btn')?.focus({ preventScroll: true });
  }
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); }); // (a choice not made waits on the map, as "Later" does)
  root.append(overlay);
  show();
}

// The meeting, the first time the player looks after it.
export function showRivalMet(root, { save, onDone }) {
  const hero = save.hero, r = hero.rival;
  rivalScene(root, { save, zone: r.zone, kicker: 'A rival', title: rivalName(r), onDone, lines: [
    { who: null, text: rivalWords(RIVAL_TEXT.waiting, hero, { zone: zoneIn(r.zone) }) },
    { who: null, text: rivalStory(hero) },
    { who: 'rival', text: rivalWords(RIVAL_TEXT.soon, hero) },
  ] });
}

// The choice after the Reckoning is won: both doors described, then what came of the one chosen.
export function showRivalChoice(root, { save, app, onDone = () => {} }) {
  const hero = save.hero, r = hero.rival;
  if (r.fate !== 'choose') return;
  const [t1, t2] = rivalAnswers(hero);
  const trophy = TROPHY[kindFor(hero.cls, 'weapon')].replace('{F}', rivalFirst(r));
  const door = (title, said, what, go) => el('button', { type: 'button', className: 'btn road-door rival-door', onclick: go },
    el('b', { textContent: title }), el('span', { textContent: said }), el('small', { textContent: what }));
  const inRun = save.activity.kind === 'run';
  rivalScene(root, { save, zone: r.zone, kicker: 'The Reckoning', title: rivalName(r), onDone, kneel: true,
    lines: [{ who: null, text: rivalWords(RIVAL_TEXT.reckoningWon, hero, { zone: zoneIn(r.zone) }) }],
    end: (close, say) => el('div', { className: 'rival-doors' },
      inRun ? el('p', { className: 'sub', textContent: RIVAL_TEXT.waits }) : null,
      door('Finish it', rivalWords(RIVAL_TEXT.finish, hero),
        `+${num(r.haul.xp)} XP, +${num(r.haul.gold)} gold, ${NEMESIS.finishFinds} finds, and ${trophy}, a Legendary ${kindFor(hero.cls, 'weapon')}.`,
        () => { if (!inRun) say(app.settle('finish')); }),
      door('Spare them', rivalWords(RIVAL_TEXT.spare, hero),
        `${rivalFirst(r)} goes along as a companion for the rest of ${hero.name}'s life, answering ${t1} and ${t2}, with no role, bond or move.`,
        () => { if (!inRun) say(app.settle('spare')); }),
      btn('Later', close, 'btn wide')),
  });
  if (inRun) root.querySelectorAll('.rival-door').forEach((b) => { b.disabled = true; });
}

// The rival's card on the map.
export function rivalCard(save, app) {
  const hero = save.hero, r = hero.rival, a = save.activity;
  const cls = CLASSES[rivalClass(hero)];
  const head = el('div', { className: 'rival-head' }, rivalPortrait(hero),
    el('div', {},
      el('h2', { textContent: rivalName(r) }),
      el('p', { className: 'levels', textContent: `${an(cls.name)}, last seen at ${zoneIn(r.zone)}` }),
      el('p', { className: 'rival-count' }, rivalPips(r.defeats), el('span', { textContent: ` ${r.defeats} of ${RECKONING_AT}` }))));
  const story = el('p', { className: 'thread', textContent: rivalStory(hero) });
  if (r.fate === 'finished') return [head, story, el('p', { className: 'sub', textContent: rivalWords(RIVAL_TEXT.finished, hero) })];
  if (r.fate === 'spared') return [head, story, el('p', { className: 'sub', textContent: rivalWords(RIVAL_TEXT.spared, hero) })];
  if (r.fate === 'choose') return [head, story, el('p', { className: 'sub', textContent: RIVAL_TEXT.choose }), btn('Finish it, or spare them', () => app.reckoning(), 'btn primary wide')];
  if (a.kind === 'duel') {
    return [head, story, el('p', { className: 'arena-now' }, icon('mask', 'icon rmark'), el('b', { textContent: ' The duel is on: ' }),
      `${pct(Math.min(NEMESIS.max, Math.max(NEMESIS.min, NEMESIS.even * Math.pow(a.power / a.rival, NEMESIS.steep))))} to win, ${duration(a.duelFor - a.elapsed)} to go.`)];
  }
  const t = duelTerms(hero), why = duelBlocked(save), away = rivalAway(save);
  const rows = [
    ['The duel', `${pct(t.chance)} to win${t.reckoning ? ': the Reckoning' : ''}`],
    ['Power', `${num(t.power)} against ${num(t.foe)} (level, gear and race: one on one)`],
    ['Length', duration(t.secs)],
    ['A win pays', `${num(t.xp)} XP, ${num(t.gold)} gold and ${t.finds} find${t.finds === 1 ? '' : 's'}`],
  ];
  return [head, story,
    t.reckoning ? el('p', { className: 'sub rival-reckoning', textContent: rivalWords(RIVAL_TEXT.reckoning, hero) }) : null,
    el('dl', { className: 'arena-odds' }, rows.flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })])),
    el('p', { className: 'hint', textContent: rivalWords(RIVAL_TEXT.costs, hero) }),
    away ? el('p', { className: 'hint warn', textContent: rivalWords(RIVAL_TEXT.away, hero, { time: duration(away) }) })
      : why ? el('p', { className: 'hint warn', textContent: why }) : null,
    btn('Duel', () => app.duel(), 'btn primary wide', { disabled: !!why })];
}
// What redraws the rival's card: their state, the hero's power, what they are doing, and the minute while they are away.
export const rivalKey = (save) => { const r = save.hero.rival; return `${r.defeats}|${r.fate}|${r.zone}|${save.activity.kind}|${save.hero.level}|${save.hero.injuries}|${Math.ceil(rivalAway(save) / 60)}`; };

// The duel as a run for js/ui/run-scene.js: outdoors, in the rival's zone's backdrop, the rival its one foe (as a boss).
export function duelRun(hero) {
  const r = hero.rival;
  return { id: `duel:${r.defeats}:${atReckoning(hero) ? 1 : 0}:${r.zone}`, type: 'duel', name: `A duel with ${rivalFirst(r)}`,
    look: { backdrop: ZONE_BY_ID[r.zone].backdrop }, boss: { foe: { look: rivalLook(hero), attack: attackFor(hero) } }, foes: {} };
}
export const duelRoom = (hero) => ({ room: { kind: 'boss', name: zoneIn(hero.rival.zone) }, trait: '' });
