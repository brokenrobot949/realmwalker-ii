// The vows on the screens (data/vows.js, js/vows.js): each vow's wax seal, drawn in SVG (`sealSvg`: a ragged disc of wax with the vow's
// mark pressed in it; a broken one cracked and grey); the vows under the hero's name (`vowLines`); the small dab of wax on a button that
// would break one (`waxed`, css/game.css `.vowed`); and the card that asks before one is broken (`askVow`).

import { VOW_BY_ID, VOW_TEXT } from '../../data/vows.js';
import { breaks } from '../vows.js';
import { firstName } from '../chronicle.js';
import { el, btn } from './dom.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const NS = 'http://www.w3.org/2000/svg';

// Each mark, drawn in lines in a 24-unit box.
const MARKS = {
  solitude: 'M12 5.5a2.3 2.3 0 1 0 .01 0M8 18.5v-3c0-3 1.5-4.5 4-4.5s4 1.5 4 4.5v3',
  first_blade: 'M12 4.5v11M10.7 6.2L12 4.5l1.3 1.7M8.5 15.5h7M12 15.5v4',
  plain_blade: 'M6.5 9.5h9c0 1.8 1 2.5 2.5 2.5M6.5 9.5c0 2 1.500 3 4 3v3.500h-2v2h7v-2h-2v-3.500M6 5.500l12 0',
  settled_score: 'M12 5v13M8.500 18.500h7M6 7.500h12M6 7.500l-2 5h4zM18 7.500l-2 5h4z',
  straight_road: 'M7 19l3.500-14M17 19l-3.500-14M12 18v-2.500M12 13v-2M12 9v-1.500',
  untaught: 'M12 8c-1.500-1.300-3.500-1.700-6-1.300v10c2.500-.4 4.500 0 6 1.300c1.500-1.300 3.500-1.700 6-1.300v-10c-2.500-.4-4.500 0-6 1.300zM12 8v10',
  old_road: 'M8 18.500v-9c0-2.500 1.600-4 4-4s4 1.500 4 4v9zM6 18.500h12M12 9v5.500',
  empty_purse: 'M9 8.500h6M9.500 8.500l-1.500-3h8l-1.500 3M9.300 8.500c-2.800 2.200-4 4.500-4 6.500c0 2.500 2 3.500 6.700 3.500s6.700-1 6.700-3.500c0-2-1.200-4.300-4-6.500',
  one_try: 'M10 7.500l2.300-2v13M9.500 18.500h5.500',
  unscarred: 'M12 18.500c-4.500-3.200-6.500-5.700-6.500-8.300c0-2 1.400-3.500 3.200-3.500c1.500 0 2.600.9 3.300 2.200c.7-1.300 1.800-2.200 3.300-2.200c1.800 0 3.200 1.500 3.200 3.500c0 2.600-2 5.100-6.500 8.300z',
  threadbare: 'M9 5.500l-4 2.500v4h2.500v7h9v-7h2.500v-4l-4-2.500c-.7 1.500-1.700 2.200-3 2.200s-2.300-.7-3-2.200zM10.500 12h3v3h-3zM9.700 13h1.600M12.700 14h1.600',
};
// the wax: a disc whose edge wanders, a little differently for each vow
function wax(id) {
  const seed = [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7), pts = [];
  for (let i = 0; i < 40; i++) {
    const a = (i * Math.PI) / 20, r = 14 + 0.7 * Math.sin(3 * a + seed) + 0.5 * Math.sin(7 * a + 2 * seed);
    pts.push(`${(16 + r * Math.cos(a)).toFixed(1)} ${(16 + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}z`;
}
export function sealSvg(id, size = 26, state = '') {
  const gone = state === 'broken';
  const [dark, mid, light, ink] = gone ? ['#3c3833', '#5b554d', '#77706a', '#2c2925'] : ['#5e1414', '#a02a2a', '#cf5a4e', '#f3d9a4'];
  const svg = document.createElementNS(NS, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 32 32', width: size, height: size, class: 'vow-seal', role: 'img', 'aria-label': `The seal of the Vow of ${VOW_BY_ID[id].name}${gone ? ', broken' : ''}` })) svg.setAttribute(k, v);
  svg.innerHTML = `<path d="${wax(id)}" fill="${mid}" stroke="${dark}" stroke-width="1.4"/><circle cx="16" cy="16" r="10.700" fill="none" stroke="${dark}" stroke-width="1"/>` +
    `<path d="M7.500 10.500A10.700 10.700 0 0 1 16 5.300" fill="none" stroke="${light}" stroke-width="1.200" stroke-linecap="round"/>` +
    `<path d="${MARKS[id]}" transform="translate(5.200 5) scale(.9)" fill="none" stroke="${ink}" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"/>` +
    (gone ? '<path d="M18 1.500l-3 8l3.500 5l-4 6l2.500 10" fill="none" stroke="#14100c" stroke-width="1.800"/>' : '');
  return svg;
}

// The vows under the hero's name, each with how it stands.
export const vowLines = (hero) => hero.vows.map((v) => el('div', { className: `vow-line${v.state === 'broken' ? ' broken' : ''}` }, sealSvg(v.id, 34, v.state),
  el('p', {}, el('b', { textContent: `The Vow of ${VOW_BY_ID[v.id].name}` }), `: ${v.state === 'broken' ? fill(VOW_TEXT.broken, { n: v.level }) : v.state === 'kept' ? VOW_TEXT.kept : VOW_TEXT.soFar}.`,
    v.state ? null : el('small', { textContent: VOW_BY_ID[v.id].line }))));

// Mark a button that would break a vow. `x` as js/vows.js `breaks` takes it.
export function waxed(node, hero, kind, x = null) {
  const ids = breaks(hero, kind, x);
  if (node && ids.length) { node.classList.add('vowed'); node.title = `Breaks the Vow of ${ids.map((id) => VOW_BY_ID[id].name).join(' and the Vow of ')}`; }
  return node;
}

// Ask before breaking `ids`; `may`: the action only risks it. Laid over whatever is open, which stays as it was.
export function askVow(root, { hero, ids, may = false, onBreak }) {
  const from = document.activeElement;
  const close = () => { overlay.remove(); from?.focus?.({ preventScroll: true }); };
  const keep = btn(VOW_TEXT.keep, close, 'btn primary wide');
  const overlay = el('div', { className: 'overlay vow-ask', attrs: { role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'vow-ask' } },
    el('div', { className: 'card' }, el('div', { className: 'vow-ask-seals' }, ids.map((id) => sealSvg(id, 56))),
      el('div', { id: 'vow-ask' }, ids.map((id) => el('p', { textContent: fill(may ? VOW_TEXT.may : VOW_TEXT.ask, { vow: VOW_BY_ID[id].name, first: firstName(hero) }) }))),
      keep, btn(may ? VOW_TEXT.risk : VOW_TEXT.break, () => { close(); onBreak(); }, 'btn wide danger')));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  root.append(overlay);
  keep.focus({ preventScroll: true });
}
