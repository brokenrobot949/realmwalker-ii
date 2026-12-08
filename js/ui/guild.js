// The Adventurers' Guild in the keep (Phase 4, step 3; design doc, The companion slot): the eight companions, each drawn
// at their bond rank, with who they are, the trait they answer, what their role does (and does more of from bond rank 3),
// how their bond stands and their move at rank 5; "Hire" for the fee the next hire costs (the first is free) and "Take
// along" for one already hired. Shown in the keep's card on the map. Also the run card's "Who goes along" part, and the
// companion's lines for the Hero tab. Nothing here changes the save: the buttons call the app.

import { COMPANIONS, ROLES, GUILD_LEVEL, STRONGER_AT, MOVE_AT, BOND_RANKS } from '../../data/companions.js';
import { COMPANION_IDS, guildOpen, isHired, hireFee, rankOf, toNextRank, bondOf, roleText, suggestFor, companionIn } from '../guild.js';
import { classAnswers } from '../rules.js';
import { clearChance } from '../runs.js';
import { CLASSES } from '../../data/classes.js';
import { companionLook, drawStill } from '../sprite.js';
import { el, btn, num } from './dom.js';

const an = (name) => (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name;
const hoursText = (secs) => { const h = Math.round((secs / 3600) * 10) / 10; return `${h} ${h === 1 ? 'hour' : 'hours'}`; };

// What a companion's role does at a bond rank, and below rank 3 what it does from then: "rests 15% shorter (25% from bond
// rank 3)".
export function roleLine(id, rank) {
  const now = roleText(id, rank);
  if (rank >= STRONGER_AT) return now;
  const later = roleText(id, STRONGER_AT);
  const c = COMPANIONS[id];
  const more = c.role === 'delver' ? 'the boss\'s finds too' : later.match(/\+?[\d.]+%/)[0];
  return `${now} (${more} from bond rank ${STRONGER_AT})`;
}

// The companion's figure at their bond rank, standing, facing the viewer: a still drawn once.
export function portrait(id, rank, scale = 2) {
  const canvas = el('canvas', { className: 'comp-portrait', attrs: { 'aria-hidden': 'true' } });
  drawStill(canvas, companionLook(COMPANIONS[id], rank), { anim: 'walk', facing: 'down', scale });
  return canvas;
}

// Bond as five pips, the rank reached filled.
export const bondPips = (rank) => el('span', { className: 'bond-pips', attrs: { 'aria-label': `Bond rank ${rank} of ${BOND_RANKS}` } },
  Array.from({ length: BOND_RANKS }, (_, i) => el('i', { className: i < rank ? 'on' : '' })));

// "Bond rank 2: 1.4 hours in runs together; 1.1 more to rank 3."
export function bondLine(hero, id) {
  const rank = rankOf(hero, id), left = toNextRank(hero, id);
  return `Bond rank ${rank}: ${hoursText(bondOf(hero, id))} in runs together${left == null ? ', the most there is' : `; ${hoursText(left)} more to rank ${rank + 1}`}.`;
}
// The move, reached or not.
export const moveLine = (hero, id) => {
  const c = COMPANIONS[id], has = isHired(hero, id) && rankOf(hero, id) >= MOVE_AT;
  return el('p', { className: 'comp-move' + (has ? ' has' : '') }, el('b', { textContent: `${c.move.name}` }), has ? ': ' : ` (bond rank ${MOVE_AT}, once a run): `, c.move.text);
};

// The Guild's card: the eight, in the order the doc lists them.
export function guildCard(save, app) {
  const hero = save.hero, a = save.activity, inRun = a.kind === 'run';
  if (!guildOpen(hero)) {
    return el('div', { className: 'guild' },
      el('p', { className: 'sub', textContent: `The Adventurers' Guild opens here at level ${GUILD_LEVEL}. ${hero.name} is level ${hero.level}. Eight companions will be for hire, each answering one trait in runs.` }),
      el('div', { className: 'comp-list' }, COMPANION_IDS.map((id) => companionRow(save, app, id, false))));
  }
  const fee = hireFee(hero);
  const along = companionIn(hero);
  const intro = `${along ? `${COMPANIONS[along].short} goes with ${hero.name}.` : `Nobody goes with ${hero.name} yet.`} ` +
    (fee == null ? 'All eight are hired. ' : fee === 0 ? 'The first hire is free. ' : `The next hire costs ${num(fee)} gold. `) +
    `Changing who goes along is free${inRun ? ', once the run is over' : ''}. A companion answers their trait in dungeons, raids and the Forgotten Beyond, and their role works there; bond grows with every hour in runs together.`;
  return el('div', { className: 'guild' }, el('p', { className: 'sub', textContent: intro }),
    el('div', { className: 'comp-list' }, COMPANION_IDS.map((id) => companionRow(save, app, id, true))));
}

function companionRow(save, app, id, open) {
  const hero = save.hero, c = COMPANIONS[id], hired = isHired(hero, id), rank = hired ? rankOf(hero, id) : 1;
  const here = hero.companion === id && hired;
  const fee = hireFee(hero), inRun = save.activity.kind === 'run';
  let action = null;
  if (open && !hired) {
    const short = fee != null && hero.gold < fee;
    action = btn(fee === 0 ? `Hire ${c.short}: free` : `Hire ${c.short}: ${num(fee)} gold${short ? ` (${num(fee - hero.gold)} short)` : ''}`, () => app.hire(id), 'btn primary wide', { disabled: short });
  } else if (open && here) action = el('p', { className: 'comp-along', textContent: `Goes with ${hero.name}` });
  else if (open) action = btn(inRun ? `Take ${c.short} along after the run` : `Take ${c.short} along`, () => app.along(id), 'btn wide', { disabled: inRun });
  const own = classAnswers(hero.cls).includes(c.answers);
  return el('div', { className: 'comp-row' + (here ? ' here' : '') + (hired ? ' hired' : '') },
    el('div', { className: 'comp-top' }, el('div', { className: 'comp-figure' }, portrait(id, rank)),
      el('div', { className: 'comp-text' },
        el('p', { className: 'comp-name' }, el('b', { textContent: c.name }), el('span', { textContent: ` · ${c.race} ${ROLES[c.role].name}` })),
        el('p', { className: 'comp-answers' }, 'Answers ', el('strong', { textContent: c.answers }), own ? el('span', { className: 'muted', textContent: ` (${an(CLASSES[hero.cls].name)} answers it already)` }) : null),
        el('p', { className: 'comp-role', textContent: `${roleLine(id, rank)}.`.replace(/^./, (x) => x.toUpperCase()) }),
        hired ? el('p', { className: 'comp-bond' }, bondPips(rank), el('span', { textContent: ` ${bondLine(hero, id)}` })) : null)),
    el('p', { className: 'comp-who', textContent: c.who }),
    moveLine(hero, id),
    action);
}

// The run card's "Who goes along": the companions hired to pick from (free, not in a run), each with this hero's chance
// with them along (a Striker's power can count for more than an answered trait), what the one along does here, and the one
// the card suggests when another would answer a trait the class does not.
export function alongPart(save, app, d, { toGuild }) {
  const hero = save.hero, a = save.activity, inRun = a.kind === 'run';
  const out = [];
  if (!guildOpen(hero)) {
    out.push(el('p', { className: 'sub', textContent: `From level ${GUILD_LEVEL} the Adventurers' Guild in your keep hires companions: each answers a trait in runs and helps in their own way.` }));
    return out;
  }
  const along = companionIn(hero, d), suggest = suggestFor(hero, d);
  if (hero.hired.length && !(inRun && along)) {
    out.push(el('div', { className: 'approach comp-pick', attrs: { role: 'radiogroup', 'aria-label': 'Who goes along' } },
      hero.hired.map((id) => {
        const odds = hero.level >= d.level ? ` ${Math.round(clearChance({ ...hero, companion: id }, d) * 100)}%` : '';
        return el('button', { type: 'button', className: 'appr' + (id === hero.companion ? ' on' : ''), disabled: inRun,
          attrs: { role: 'radio', 'aria-checked': String(id === hero.companion), 'aria-label': `${COMPANIONS[id].short}, answers ${COMPANIONS[id].answers}${odds ? `,${odds} with them` : ''}` },
          onclick: () => { if (id !== hero.companion) app.along(id); } },
        el('span', { className: 'appr-name', textContent: COMPANIONS[id].short }), el('small', { textContent: `${COMPANIONS[id].answers}${odds}` }));
      })));
  }
  if (along) {
    const c = COMPANIONS[along], mine = classAnswers(hero.cls).includes(c.answers), answering = d.traits.includes(c.answers) && !mine;
    const what = answering ? `${c.short} answers ${c.answers} here` : mine && d.traits.includes(c.answers) ? `${c.short} answers ${c.answers}, which ${an(CLASSES[hero.cls].name)} answers already` : `${c.short} answers none of this run's traits`;
    out.push(el('p', { className: 'sub', textContent: `${inRun ? `${c.short} is with ${hero.name} in this run. ` : ''}${what}; ${roleLine(along, rankOf(hero, along))}.${rankOf(hero, along) >= MOVE_AT ? ` ${c.move.name} once a run.` : ''}` }));
  } else out.push(el('p', { className: 'sub', textContent: `Nobody goes with ${hero.name}.` }));
  if (suggest && suggest !== along && !inRun) {
    const c = COMPANIONS[suggest], fee = hireFee(hero);
    out.push(el('p', { className: 'sub suggest' }, el('b', { textContent: `${c.short} answers ${c.answers} here. ` }),
      isHired(hero, suggest) ? `Tap ${c.short} above to take them along.` : `Hire ${c.short} at the Guild in your keep${fee === 0 ? ' (the first hire is free)' : fee != null ? ` for ${num(fee)} gold` : ''}.`));
  }
  if (!inRun && (!hero.hired.length || (suggest && !isHired(hero, suggest)))) out.push(btn('To the Guild', toGuild, 'btn wide'));
  return out;
}
