// The Adventurers' Guild in the keep (Phase 4, step 3; design doc, The companion slot): the eight companions, each drawn
// at their bond rank, with who they are, the trait they answer, what their role does (and does more of from bond rank 3),
// how their bond stands and their move at rank 5; "Hire" for the fee the next hire costs (the first is free) and "Take
// along" for one already hired. Shown in the keep's card on the map. Also the run card's "Who goes along" part, and the
// companion's lines for the Hero tab. Nothing here changes the save: the buttons call the app.

import { guildHallLine } from './stronghold.js';
import { COMPANIONS, ROLES, GUILD_LEVEL, STRONGER_AT, MOVE_AT, BOND_RANKS } from '../../data/companions.js';
import { COMPANION_IDS, guildOpen, isHired, hireFee, rankOf, toNextRank, bondOf, roleText, suggestFor, companionIn, companionNames, answersOf, RIVAL } from '../guild.js';
import { isSpared, rivalName, rivalWords, rivalAnswers } from '../nemesis.js';
import { RIVAL_TEXT } from '../../data/nemesis.js';
import { rivalPortrait } from './rival.js';
import { classAnswers } from '../rules.js';
import { clearChance } from '../runs.js';
import { CLASSES } from '../../data/classes.js';
import { companionLook, drawStill } from '../sprite.js';
import { el, btn, num } from './dom.js';
import { waxed } from './seal.js';
import { holds } from '../vows.js';
import { VOW_TEXT } from '../../data/vows.js';
import { firstName } from '../chronicle.js';
import { isAway, errandSlots } from '../errands.js';
import { ERRAND_TEXT } from '../../data/errands.js';
import { errandPart, awayLine } from './errands.js';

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
  const intro = `${along ? `${companionNames(hero, along).short} goes with ${hero.name}.` : `Nobody goes with ${hero.name} yet.`} ` +
    (fee == null ? 'All eight are hired. ' : fee === 0 ? 'The first hire is free. ' : `The next hire costs ${num(fee)} gold. `) +
    `Changing who goes along is free${inRun ? ', once the run is over' : ''}. A companion answers their trait in dungeons, raids and the Forgotten Beyond, and their role works there; bond grows with every hour in runs together.`;
  return el('div', { className: 'guild' }, el('p', { className: 'sub', textContent: intro }), hero.hired.length ? el('p', { className: 'sub', textContent: errandSlots(hero) > 1 ? ERRAND_TEXT.second : ERRAND_TEXT.one }) : null, guildHallLine(hero),
    el('div', { className: 'comp-list' }, isSpared(hero) ? rivalRow(save, app) : null, COMPANION_IDS.map((id) => companionRow(save, app, id, true))));
}

// A Nemesis spared at the Reckoning (Phase 6, step 4): with the Guild's eight, never hired, never leaving.
export function rivalText(hero) {
  const [t1, t2] = rivalAnswers(hero);
  return rivalWords(RIVAL_TEXT.companion, hero, { t1, t2 });
}
function rivalRow(save, app) {
  const hero = save.hero, here = hero.companion === RIVAL, inRun = save.activity.kind === 'run', first = companionNames(hero, RIVAL).short;
  return el('div', { className: 'comp-row hired rival-row' + (here ? ' here' : '') },
    el('div', { className: 'comp-top' }, el('div', { className: 'comp-figure' }, rivalPortrait(hero)),
      el('div', { className: 'comp-text' },
        el('p', { className: 'comp-name' }, el('b', { textContent: rivalName(hero.rival) })),
        el('p', { className: 'comp-answers' }, 'Answers ', el('strong', { textContent: rivalAnswers(hero).join(' and ') })))),
    el('p', { className: 'comp-who', textContent: rivalText(hero) }),
    here ? el('p', { className: 'comp-along', textContent: `Goes with ${hero.name}` })
      : waxed(btn(inRun ? `Take ${first} along after the run` : `Take ${first} along`, () => app.along(RIVAL), 'btn wide', { disabled: inRun }), hero, 'along'));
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
  else if (open && isAway(save, id)) action = null;
  else if (open) action = waxed(btn(inRun ? `Take ${c.short} along after the run` : `Take ${c.short} along`, () => app.along(id), 'btn wide', { disabled: inRun }), hero, 'along');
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
    action, open && hired ? errandPart(save, app, id) : null);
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
  if (holds(hero, 'solitude')) return [el('p', { className: 'sub', textContent: VOW_TEXT.alone.replace('{first}', firstName(hero)) })];
  const along = companionIn(hero, d), suggest = suggestFor(hero, d);
  const pickable = [...(isSpared(hero) ? [RIVAL] : []), ...hero.hired]; // a spared rival first (Phase 6, step 4)
  if (pickable.length && !(inRun && along)) {
    out.push(el('div', { className: 'approach comp-pick', attrs: { role: 'radiogroup', 'aria-label': 'Who goes along' } },
      pickable.map((id) => {
        const out = id !== RIVAL && isAway(save, id); // on an errand (js/errands.js)
        const odds = out ? ' away' : hero.level >= d.level ? ` ${Math.round(clearChance({ ...hero, companion: id }, d) * 100)}%` : '';
        const short = companionNames(hero, id).short, ans = answersOf(hero, id).join(' and ');
        return el('button', { type: 'button', className: 'appr' + (id === hero.companion ? ' on' : out ? ' shut' : ''), disabled: inRun || out,
          attrs: { role: 'radio', 'aria-checked': String(id === hero.companion), 'aria-label': `${short}, answers ${ans}${out ? ', away' : odds ? `,${odds} with them` : ''}` },
          onclick: () => { if (id !== hero.companion) app.along(id); } },
        el('span', { className: 'appr-name', textContent: short }), el('small', { textContent: out ? 'away' : `${id === RIVAL ? answersOf(hero, id).join(', ') : ans}${odds}` }));
      })));
  }
  out.push(...hero.hired.filter((id) => isAway(save, id)).map((id) => el('p', { className: 'sub', textContent: awayLine(save, id) })));
  if (along) {
    const short = companionNames(hero, along).short, theirs = answersOf(hero, along), own = classAnswers(hero.cls);
    const answering = theirs.filter((t) => d.traits.includes(t) && !own.includes(t)), doubled = theirs.filter((t) => d.traits.includes(t) && own.includes(t));
    const what = answering.length ? `${short} answers ${answering.join(' and ')} here` : doubled.length ? `${short} answers ${doubled.join(' and ')}, which ${an(CLASSES[hero.cls].name)} answers already` : `${short} answers none of this run's traits`;
    const role = along === RIVAL ? 'no role, bond or move' : `${roleLine(along, rankOf(hero, along))}.${rankOf(hero, along) >= MOVE_AT ? ` ${COMPANIONS[along].move.name} once a run.` : ''}`;
    out.push(el('p', { className: 'sub', textContent: `${inRun ? `${short} is with ${hero.name} in this run. ` : ''}${what}; ${role}${along === RIVAL ? '.' : ''}` }));
  } else out.push(el('p', { className: 'sub', textContent: `Nobody goes with ${hero.name}.` }));
  if (suggest && suggest !== along && !inRun) {
    const short = companionNames(hero, suggest).short, fee = hireFee(hero);
    const t = d.traits.find((x) => answersOf(hero, suggest).includes(x) && !classAnswers(hero.cls).includes(x));
    out.push(el('p', { className: 'sub suggest' }, el('b', { textContent: `${short} answers ${t} here. ` }),
      suggest === RIVAL || isHired(hero, suggest) ? isAway(save, suggest) ? '' : `Tap ${short} above to take them along.` : `Hire ${short} at the Guild in your keep${fee === 0 ? ' (the first hire is free)' : fee != null ? ` for ${num(fee)} gold` : ''}.`));
  }
  if (!inRun && (!pickable.length || (suggest && suggest !== RIVAL && !isHired(hero, suggest)))) out.push(btn('To the Guild', toGuild, 'btn wide'));
  return out;
}
