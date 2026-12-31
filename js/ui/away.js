// "While you were away": the totals first, then how each run came out, then the story of the gap, told as moments from the Chronicle with
// the highlights (design doc, Story: How it is told). Built by awayStory in js/chronicle.js from the events of the gap. Under them one
// button walks through everything that waits, one card after another (the UI pass, item 8; js/main.js, `walk`): the finds to open,
// what happened on the road, the companions back.

import { ZONE_BY_ID } from '../../data/zones.js';
import { awayStory, awayResults } from '../chronicle.js';
import { backTitle } from './errands.js';
import { waitingOn } from './waiting.js';
import { roadBlocked } from '../encounters.js';
import { el, btn, num, duration, timeOfLine, rarityColor } from './dom.js';
import { icon, KMARK } from './icons.js';

export function showAway(root, { save, seconds, events, written, onQuest, onWalk, onClose = () => {} }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero;
  const { moments, tally } = awayStory(save, events, written);
  const results = awayResults(save, events);
  const chip = (text) => el('span', { className: 'chip', textContent: text });
  const camp = save.activity.kind === 'camp';
  // what waits: "6 finds to open, 2 things on the road, Durra is back"
  const w = waitingOn(save), waits = [w.sealed && `${w.sealed} find${w.sealed === 1 ? '' : 's'} to open`, w.road && !roadBlocked(save) && `${w.road} thing${w.road === 1 ? '' : 's'} on the road`, w.back && backTitle(save)].filter(Boolean);
  const close = () => { overlay.remove(); onClose(); };
  const go = (then) => () => { overlay.remove(); then(); };
  const walk = waits.length ? el('button', { type: 'button', className: 'btn primary wide walk-btn', onclick: go(onWalk) }, el('span', { textContent: 'See what\'s waiting' }), el('small', { textContent: waits.join(', ') })) : null;
  const again = camp ? btn(`Quest again in ${ZONE_BY_ID[save.activity.zone].name.replace(/^The /, 'the ')}`, go(() => { onQuest(save.activity.zone); onClose(); }), `btn${walk ? '' : ' primary'} wide`) : null;
  const done = btn('Carry on', close, `btn${walk || again ? '' : ' primary'} wide`);
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'away-title' } },
    el('div', { className: 'card away' },
      el('h2', { id: 'away-title', textContent: 'While you were away' }),
      el('p', { className: 'sub', textContent: `${hero.name} carried on without you for ${duration(seconds)}.` }),
      el('div', { className: 'chips' },
        tally.to ? chip(`Level ${tally.from} to ${tally.to}`) : chip(`Level ${hero.level}`),
        chip(`+${num(tally.xp)} XP`),
        chip(`+${num(tally.gold)} gold`),
        chip(`${num(tally.found)} found, ${num(tally.worn)} worn`),
        tally.dust ? chip(`+${num(tally.dust)} dust`) : null,
        tally.runs ? chip(`${tally.cleared} of ${tally.runs} ${tally.runs === 1 ? 'run' : 'runs'} cleared`) : null,
        tally.renown ? chip(`+${num(tally.renown)} renown`) : null,
        hero.injuries ? chip(hero.injuries >= 2 ? 'Badly hurt' : 'One injury') : null),
      // how each run, Arena run and duel came out, plain at a glance: a green banner for a success, a red one for a failure
      results.length ? el('div', { className: 'results' }, results.map((r) => el('div', { className: `result ${r.ok ? 'ok' : 'bad'}` },
        el('span', { className: 'result-mark' }, icon(KMARK[r.k] ?? 'door', 'icon')),
        el('div', { className: 'result-text' }, el('b', { textContent: r.title }), el('span', { textContent: r.detail })),
        el('span', { className: 'result-verdict', textContent: r.verdict })))) : null,
      el('div', { className: 'moments' }, moments.map((m) => {
        // a run's line starts with its mark, as on the map and in its card: a dungeon's door, a raid's banner
        const row = el('div', { className: `moment k-${m.k}` + (m.hl ? ' hl' : '') }, el('time', { textContent: timeOfLine(m.at) }),
          el('p', {}, KMARK[m.k] ? icon(KMARK[m.k], 'icon kmark') : null, m.text));
        if (m.r != null) row.querySelector('p').style.color = rarityColor(m.r);
        return row;
      })),
      el('div', { className: 'away-acts' }, walk, again, done)));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  root.append(overlay);
  overlay.querySelector('.btn.primary').focus({ preventScroll: true });
}
