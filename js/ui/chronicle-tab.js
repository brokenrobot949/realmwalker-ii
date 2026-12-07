// The Chronicle tab: the hero's story, newest first, by day. "Highlights" shows only the lines kept longest.
// A run's lines start with a dungeon's door, the mark it has on the map and in its card.

import { el, put, pressBtn, timeOfLine, dayOf, rarityColor } from './dom.js';
import { icon } from './icons.js';

export function mountChronicle(section) {
  let only = false;
  const pills = el('div', { className: 'pills' });
  const list = el('div', { className: 'lines' });
  section.append(el('div', { className: 'pad' }, pills, list));
  let key = '';
  const draw = (save) => {
    put(pills,
      pressBtn('Everything', !only, () => { only = false; key = ''; draw(save); }),
      pressBtn('Highlights', only, () => { only = true; key = ''; draw(save); }));
    const lines = save.chronicle.filter((l) => !only || l.hl).slice().reverse();
    const out = [];
    let day = '';
    for (const l of lines) {
      const d = dayOf(l.at);
      if (d !== day) { day = d; out.push(el('div', { className: 'day', textContent: d })); }
      const row = el('div', { className: `line k-${l.k}${l.hl ? ' hl' : ''}` }, el('time', { textContent: timeOfLine(l.at) }),
        el('p', {}, l.k === 'run' ? icon('door', 'icon kmark') : null, l.text));
      if (l.r != null) row.style.setProperty('--r', rarityColor(l.r));
      out.push(row);
    }
    put(list, out.length ? out : el('p', { className: 'hint', textContent: 'Nothing yet.' }));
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
