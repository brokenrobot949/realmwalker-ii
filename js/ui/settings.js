// The Settings tab: saving, the save string (export and import), about the game with its credits (Phase 8), and starting over.

import { SAVE_VERSION, exportSave } from '../save.js';
import { el, btn, confirmBtn } from './dom.js';
import { showCredits } from './credits.js';

export function mountSettings(section, app) {
  const saved = el('p', { className: 'msg' });
  const out = el('textarea', { className: 'save-text', readOnly: true, attrs: { 'aria-label': 'Your save string' } });
  const outMsg = el('p', { className: 'msg' });
  const outBox = el('div', { className: 'field' }, out, el('div', { className: 'row' }, btn('Copy', () => copy(), 'btn'), outMsg));
  outBox.hidden = true;
  const input = el('textarea', { className: 'save-text', placeholder: 'Paste a save string here (it starts with RW2.)', attrs: { 'aria-label': 'Save string to load' } });
  const inMsg = el('p', { className: 'msg' });

  async function copy() {
    out.select();
    try { await navigator.clipboard.writeText(out.value); outMsg.className = 'msg good'; outMsg.textContent = 'Copied.'; }
    catch { outMsg.className = 'msg'; outMsg.textContent = 'Selected: copy it with your phone\'s own menu.'; }
  }

  section.append(el('div', { className: 'pad' },
    el('div', { className: 'card' },
      el('h2', { textContent: 'Saving' }),
      el('p', { className: 'sub', textContent: 'The game saves on this device every ten seconds and whenever you leave it. The hero keeps questing while it is closed.' }),
      el('div', { className: 'row' }, btn('Save now', () => { const ok = app.store(); saved.className = ok ? 'msg good' : 'msg bad'; saved.textContent = ok ? 'Saved.' : 'Could not save on this device.'; }), saved)),
    el('div', { className: 'card' },
      el('h2', { textContent: 'Save string' }),
      el('p', { className: 'sub', textContent: 'Copy your save as a line of text, to keep somewhere safe or move to another device.' }),
      btn('Make a save string', () => { out.value = exportSave(app.currentSave()); outBox.hidden = false; outMsg.textContent = ''; }, 'btn'),
      outBox),
    el('div', { className: 'card' },
      el('h2', { textContent: 'Load a save string' }),
      el('p', { className: 'sub', textContent: 'This replaces everything on this device (the hero, the Hall, the keep) with what is in the string.' }),
      input,
      el('div', { className: 'row' }, confirmBtn('Load it', 'Tap again to replace everything', () => {
        try { app.load(input.value); input.value = ''; inMsg.className = 'msg good'; inMsg.textContent = 'Loaded.'; }
        catch (err) { inMsg.className = 'msg bad'; inMsg.textContent = err.message; }
      }), inMsg)),
    el('div', { className: 'card' },
      el('h2', { textContent: 'About' }),
      el('p', { className: 'sub', textContent: 'Realmwalker II is an idle fantasy RPG. Fifteen years after the first Realmwalker, one hero walks the realm whether you are watching or not. Send them questing, weigh the odds of a run, follow their story to its end, and retire them to the Hall of Legends to make room for the next.' }),
      el('p', { className: 'sub', textContent: 'Your save stays on this device and is sent to nobody.' }),
      el('div', { className: 'row' }, btn('Credits', () => showCredits(document.getElementById('game'))), el('a', { className: 'btn', href: 'sprite-lab.html', textContent: 'Sprite lab' })),
      el('p', { className: 'tiny', textContent: `Save version ${SAVE_VERSION}.` })),
    el('div', { className: 'card' },
      el('h2', { textContent: 'Start over' }),
      el('p', { className: 'sub', textContent: 'This deletes everything on this device: the hero, the Hall of Legends, the keep, the Bestiary and every achievement. Make a save string first if you might want them back. To begin a new hero and keep all of that, retire this one once their story is told.' }),
      confirmBtn('Delete everything', 'Tap again: this cannot be undone', () => app.startOver()))));

  return { update() {} };
}
