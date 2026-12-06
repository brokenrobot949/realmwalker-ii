// A sheet that slides up from the bottom of the screen over a dimmed page (the map's region cards). Tapping the dim
// part, the close button or Escape closes it. `open(fill)` shows it and calls fill(body) to put its content in;
// `refresh(fill)` redraws the content while it is open; `toTop()` scrolls back to its top.

import { el } from './dom.js';
import { icon } from './icons.js';

export function makeSheet({ label = 'Details', onClose = () => {} } = {}) {
  const body = el('div', { className: 'sheet-body' });
  const close = el('button', { type: 'button', className: 'sheet-close', attrs: { 'aria-label': 'Close' } }, icon('close', ''));
  const panel = el('div', { className: 'sheet', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': label } }, close, body);
  const dim = el('div', { className: 'sheet-dim' });
  const node = el('div', { className: 'sheet-wrap', hidden: true }, dim, panel);
  document.body.append(node);

  let shown = false;
  const onKey = (e) => { if (e.key === 'Escape') hide(); };
  function hide() {
    if (!shown) return;
    shown = false;
    node.classList.remove('up');
    removeEventListener('keydown', onKey);
    setTimeout(() => { if (!shown) node.hidden = true; }, 220);
    onClose();
  }
  dim.onclick = hide;
  close.onclick = hide;

  return {
    get open() { return shown; },
    show(fill) {
      fill(body);
      if (shown) return;
      shown = true;
      node.hidden = false;
      body.scrollTop = 0;
      addEventListener('keydown', onKey);
      requestAnimationFrame(() => requestAnimationFrame(() => node.classList.add('up')));
      close.focus({ preventScroll: true });
    },
    refresh(fill) { if (shown) fill(body); },
    toTop() { body.scrollTop = 0; }, // after a refresh that shows a different card
    hide,
  };
}
