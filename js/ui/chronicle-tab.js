// The Chronicle tab: the hero's story, newest first, a day at a time (the UI pass, item 14): the latest day, and a button for the one
// before it. "Highlights" shows only the lines kept longest.
// A run's lines start with its mark, as on the map and in its card: a dungeon's door, a raid's banner.

import { el, put, btn, pressBtn, timeOfLine, dayOf, rarityColor } from './dom.js';
import { icon, KMARK } from './icons.js';

const FEW = 12; // so few lines and the day before shows as well

export function mountChronicle(section) {
  let only = false, days = 1; // the days asked for: the latest, and one more with each tap
  const pills = el('div', { className: 'pills' });
  const list = el('div', { className: 'lines' });
  section.append(el('div', { className: 'pad' }, pills, list));
  let key = '';
  const row = (l) => {
    const node = el('div', { className: `line k-${l.k}${l.hl ? ' hl' : ''}` }, el('time', { textContent: timeOfLine(l.at) }),
      el('p', {}, KMARK[l.k] ? icon(KMARK[l.k], 'icon kmark') : null, l.text));
    if (l.r != null) node.style.setProperty('--r', rarityColor(l.r));
    return node;
  };
  const draw = (save) => {
    const pick = (yes) => { only = yes; days = 1; draw(save); };
    put(pills, pressBtn('Everything', !only, () => pick(false)), pressBtn('Highlights', only, () => pick(true)));
    const byDay = []; // newest first: [the day, its lines]
    for (const l of save.chronicle.filter((x) => !only || x.hl).reverse()) {
      const d = dayOf(l.at);
      if (byDay.at(-1)?.[0] !== d) byDay.push([d, []]);
      byDay.at(-1)[1].push(l);
    }
    // the days asked for, and more while the page would hold next to nothing
    let n = 0, lines = 0;
    while (n < byDay.length && (n < days || lines < FEW)) { lines += byDay[n][1].length; n += 1; }
    const next = byDay[n];
    put(list, byDay.length ? byDay.slice(0, n).map(([d, ls]) => [el('div', { className: 'day', textContent: d }), ls.map(row)]) : el('p', { className: 'hint', textContent: 'Nothing yet.' }),
      next ? btn(`Show ${next[0] === 'Yesterday' ? 'yesterday' : next[0]} (${next[1].length} line${next[1].length === 1 ? '' : 's'})`, () => { days = n + 1; draw(save); }, 'btn wide show-more') : null);
  };
  return {
    update(save) {
      const last = save.chronicle[save.chronicle.length - 1];
      const k = `${save.chronicle.length}|${last?.at}|${dayOf(Date.now())}`;
      if (k === key) return;
      key = k;
      draw(save);
    },
  };
}
