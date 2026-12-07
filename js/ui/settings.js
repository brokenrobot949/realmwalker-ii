// The Settings tab: saving, the save string (export and import), the last catch-up, starting over, and links.

import { SAVE_VERSION, exportSave } from '../save.js';
import { el, put, btn, confirmBtn, duration } from './dom.js';

export function mountSettings(section, app) {
  const saved = el('p', { className: 'msg' });
  const out = el('textarea', { className: 'save-text', readOnly: true, attrs: { 'aria-label': 'Your save string' } });
  const outMsg = el('p', { className: 'msg' });
  const outBox = el('div', { className: 'field' }, out, el('div', { className: 'row' }, btn('Copy', () => copy(), 'btn'), outMsg));
  outBox.hidden = true;
  const input = el('textarea', { className: 'save-text', placeholder: 'Paste a save string here (it starts with RW2.)', attrs: { 'aria-label': 'Save string to load' } });
  const inMsg = el('p', { className: 'msg' });
  const away = el('p', { className: 'sub' });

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
      el('p', { className: 'sub', textContent: 'This replaces the hero on this device with the one in the string.' }),
      input,
      el('div', { className: 'row' }, confirmBtn('Load it', 'Tap again to replace this hero', () => {
        try { app.load(input.value); input.value = ''; inMsg.className = 'msg good'; inMsg.textContent = 'Loaded.'; }
        catch (err) { inMsg.className = 'msg bad'; inMsg.textContent = err.message; }
      }), inMsg)),
    el('div', { className: 'card' }, el('h2', { textContent: 'Time away' }), away),
    el('div', { className: 'card' },
      el('h2', { textContent: 'Start over' }),
      el('p', { className: 'sub', textContent: 'Delete this hero and make a new one. Make a save string first if you might want them back.' }),
      confirmBtn('Delete this hero', 'Tap again: this cannot be undone', () => app.startOver())),
    el('div', { className: 'card' },
      el('h2', { textContent: 'About' }),
      el('p', { className: 'sub', textContent: `Realmwalker II, Phase 3 (all five steps): the world map with each region's close-up, questing from the Old Realm to the Unmade Country, every region's dungeons and raids with the approaches and their Ascended tiers, the Forgotten Beyond, the campaign (the Footprints North), injuries, rest, the temple and renown, drops, the Chronicle and saves (save version ${SAVE_VERSION}). Evolutions, companions and the rest of the town come in later builds.` }),
      el('div', { className: 'row' }, el('a', { className: 'btn', href: 'sprite-lab.html', textContent: 'Sprite lab' }), el('a', { className: 'btn', href: 'CREDITS.md', textContent: 'Art credits' })))));

  return {
    update() {
      const c = app.lastCatchUp();
      const text = c ? `The last time the game was opened after a while away, it caught up ${duration(c.seconds)} in ${c.ms < 10 ? c.ms.toFixed(1) : Math.round(c.ms)} ms.` : 'Nothing to catch up yet this time.';
      if (away.textContent !== text) away.textContent = text;
    },
  };
}
