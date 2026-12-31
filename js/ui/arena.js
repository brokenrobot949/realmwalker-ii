// The Arena and the herald in Millbrook's card (Phase 6, step 2). The Arena is the town's sixth tab: what it is, this hero's
// chance in the first fight and what a run is worth to them (worked out exactly, js/arena.js), and "Step onto the sand". The
// herald, Pim Corwell, stands at the top of the town's card reading the day's decree; the Map shows the decree in a strip
// under its top line (`decreeStrip`). `ARENA_RUN` is the Arena drawn as a run for the run scene: its sand, its stands, and
// each fighter (a champion in a red cape) as the foe of a "room".

import { waxed } from './seal.js';
import { ARENA, ARENA_TEXT, FIGHTERS } from '../../data/arena.js';
import { HERALD, HERALD_OPENS } from '../../data/decrees.js';
import { FOES } from '../../data/foes.js';
import { arenaOpen, arenaPower, arenaOdds, arenaBlocked, goldCapOf, winChance, woundChance, purseOf, foeName, isChampion, fighterOf } from '../arena.js';
import { decreeOf } from '../decree.js';
import { foeLook, drawStill } from '../sprite.js';
import { el, btn, num, compact, pct, explain } from './dom.js';
import { icon } from './icons.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));

// The Arena as a run, for js/ui/run-scene.js: every fighter a foe, met in a "room" whose trait is its kind (with "*" for a
// champion, who wears the red cape).
export const ARENA_RUN = {
  id: 'arena', type: 'arena', name: 'The Arena',
  look: { template: 'arena', feature: 'stands', wall: '#7a5a3a', wall2: '#a9845a', floor: '#d8b47a', glow: '#ffcf6a' },
  boss: { foe: null },
  foes: Object.fromEntries(FIGHTERS.flatMap((f) => [[f.id, { lpc: f.id }], [`${f.id}*`, { lpc: f.id, champion: true }]])),
};
// The fight under way as a room of ARENA_RUN.
export const arenaRoom = (a) => ({ room: { kind: isChampion(a.fight) ? 'boss' : 'fight', name: 'the sand' }, trait: `${fighterOf(a).id}${isChampion(a.fight) ? '*' : ''}` });

// The herald at the top of Millbrook's card, reading the day's decree (nothing when there is none).
export function heraldPart(hero) {
  const d = decreeOf(hero);
  if (!d) return null;
  const canvas = el('canvas', { className: 'herald-fig', attrs: { 'aria-hidden': 'true' } });
  drawStill(canvas, foeLook(FOES[HERALD.foe]), { anim: 'walk', facing: 'down', scale: 1 });
  return el('div', { className: 'herald' }, canvas,
    el('div', { className: 'herald-text' },
      el('p', { className: 'herald-who' }, icon('decree', 'icon decmark'), el('b', { textContent: ` ${HERALD.name}` }), `, ${HERALD.who}:`),
      el('p', { className: 'herald-line' }, `"${HERALD_OPENS} `, el('b', { textContent: d.name }), `. ${d.line}"`),
      el('p', { className: 'decree-fx' }, el('span', { className: 'good', textContent: d.good }), el('span', { className: 'bad', textContent: d.bad }))));
}

// The Map's tile of the day's decree, last in the row of what waits: its name and its two effects. Tapping it opens the town's card at the herald.
export function decreeStrip(hero, onTap) {
  const d = decreeOf(hero);
  if (!d) return null;
  return el('button', { type: 'button', className: 'wait-tile decree-tile', onclick: onTap, attrs: { 'aria-label': `Today's decree: ${d.name}, ${d.good}, ${d.bad}. Open Millbrook.` } },
    icon('decree', 'icon decmark'), el('span', {}, el('b', { textContent: `Today: ${d.name}` }),
      el('small', {}, el('span', { className: 'good', textContent: d.good }), ' · ', el('span', { className: 'bad', textContent: d.bad }))));
}

// The Arena's tab.
export function arenaCard(save, app) {
  const hero = save.hero, a = save.activity;
  const about = explain('arena', ARENA_TEXT.lead, fill(ARENA_TEXT.about, { name: hero.name }));
  if (!arenaOpen(hero)) return el('div', { className: 'town-part' }, about, el('p', { className: 'hint', textContent: fill(ARENA_TEXT.closed, { level: ARENA.level }) }));
  if (a.kind === 'arena') {
    return el('div', { className: 'town-part' }, about,
      el('p', { className: 'arena-now' }, icon('fight', 'icon amark'), el('b', { textContent: ` Fight ${a.fight}: ` }),
        `${hero.name} against ${isChampion(a.fight) ? foeName(a) : `the ${foeName(a).replace(/^./, (c) => c.toLowerCase())}`}, ${pct(winChance(hero.level, a.power, a.fight))} to win.`),
      el('p', { className: 'hint', textContent: `Won so far: ${num(a.bank.xp)} XP and ${num(a.bank.gold)} gold, the crowd's purse ×${purseOf(a.fight - 1).toFixed(1)}.` }));
  }
  if (a.kind === 'run') return el('div', { className: 'town-part' }, about, el('p', { className: 'sub', textContent: `${hero.name} is in a run; the Arena waits until they are back.` }));
  const power = arenaPower(hero), o = arenaOdds(hero, power), why = arenaBlocked(save);
  const rows = [
    ['Arena power', `${num(power)} (level, gear and race)`],
    ['The first fight', `${pct(o.first)} to win; each fighter after is stronger`],
    ['A run, on average', `${o.wins.toFixed(1)} wins, about ${compact(o.xp)} XP, ${num(Math.round(o.gold))} gold and ${Math.round(o.renown)} renown`],
    ['Gold', `never more than ${num(goldCapOf(hero))} a run`],
    ['The wound', hero.race === 'orc' ? `every run ends in one; an Orc's first fight never wounds` : `every run ends in one (${pct(woundChance(hero, 1))} after the first win, more after each)`],
  ];
  return el('div', { className: 'town-part' }, about,
    el('dl', { className: 'arena-odds' }, rows.flatMap(([k, v]) => [el('dt', { textContent: k }), el('dd', { textContent: v })])),
    hero.stats.arenaRuns ? el('p', { className: 'hint', textContent: `${hero.name} has fought ${hero.stats.arenaRuns} Arena run${hero.stats.arenaRuns === 1 ? '' : 's'} and won ${hero.stats.arenaWins} fight${hero.stats.arenaWins === 1 ? '' : 's'}, ${hero.stats.arenaBest} at most in one.` }) : null,
    why && why !== 'Already on the sand.' ? el('p', { className: 'hint warn', textContent: why === 'Too badly hurt to fight: rest first.' ? ARENA_TEXT.hurt : why }) : null,
    waxed(btn(ARENA_TEXT.go, () => app.arena(), 'btn primary wide', { disabled: !!why }), hero, 'arena'));
}

// What redraws the Arena's tab and the herald.
export const arenaKey = (save) => `${save.hero.decree}|${save.activity.kind}|${save.activity.fight}|${save.hero.injuries}|${save.hero.level}`;
