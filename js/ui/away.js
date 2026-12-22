// "While you were away": the story of the gap, told as moments from the Chronicle with the highlights, and the
// totals (design doc, Story: How it is told). Built by awayStory in js/chronicle.js from the events of the gap.

import { ZONE_BY_ID } from '../../data/zones.js';
import { awayStory, awayResults } from '../chronicle.js';
import { backNow } from '../errands.js';
import { backTitle } from './errands.js';
import { sealedSlots } from '../looks.js';
import { el, btn, num, duration, timeOfLine, rarityColor } from './dom.js';
import { icon, KMARK } from './icons.js';

export function showAway(root, { save, seconds, events, written, onQuest, onOpen = null, onRoad = null, onBack = null, onClose = () => {} }) {
  root.querySelector('.overlay')?.remove();
  const hero = save.hero;
  const { moments, tally } = awayStory(save, events, written);
  const results = awayResults(save, events);
  const chip = (text) => el('span', { className: 'chip', textContent: text });
  const camp = save.activity.kind === 'camp';
  const close = () => { overlay.remove(); onClose(); };
  const done = btn('Carry on', close, camp ? 'btn wide' : 'btn primary wide');
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'away-title' } },
    el('div', { className: 'card away' },
      el('h2', { id: 'away-title', textContent: 'While you were away' }),
      el('p', { className: 'sub', textContent: `${hero.name} carried on without you for ${duration(seconds)}.` }),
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
      el('div', { className: 'chips' },
        tally.to ? chip(`Level ${tally.from} to ${tally.to}`) : chip(`Level ${hero.level}`),
        chip(`+${num(tally.xp)} XP`),
        chip(`+${num(tally.gold)} gold`),
        chip(`${num(tally.found)} found, ${num(tally.worn)} worn`),
        tally.dust ? chip(`+${num(tally.dust)} dust`) : null,
        tally.runs ? chip(`${tally.cleared} of ${tally.runs} ${tally.runs === 1 ? 'run' : 'runs'} cleared`) : null,
        tally.renown ? chip(`+${num(tally.renown)} renown`) : null,
        hero.injuries ? chip(hero.injuries >= 2 ? 'Badly hurt' : 'One injury') : null),
      // sealed finds (Phase 5, step 4): open them from here
      sealedSlots(hero).length && onOpen ? btn(`Open ${sealedSlots(hero).length} find${sealedSlots(hero).length === 1 ? '' : 's'}.`, () => { overlay.remove(); onOpen(); }, 'btn wide seal-btn') : null,
      // encounters waiting on the road (Phase 6, step 3): seen from here
      hero.road.length && onRoad ? btn(hero.road.length === 1 ? 'See what happened on the road.' : `See the ${hero.road.length} things that happened on the road.`, () => { overlay.remove(); onRoad(); }, 'btn wide road-btn') : null,
      // companions back from an errand (js/errands.js): met from here
      backNow(save).length && onBack ? btn(`${backTitle(save)}.`, () => { overlay.remove(); onBack(); }, 'btn wide back-btn') : null,
      camp ? btn(`Quest again in ${ZONE_BY_ID[save.activity.zone].name}`, () => { overlay.remove(); onQuest(save.activity.zone); onClose(); }, 'btn primary wide') : null,
      done));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  root.append(overlay);
  (camp ? overlay.querySelector('.btn.primary') : done).focus({ preventScroll: true });
}
