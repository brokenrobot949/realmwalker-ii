// The credits (Phase 8): the game's own screen, opened from Settings, and the sprite lab's page. Every artist, piece, licence and
// link comes from data/credits.js, which the sprite tool writes from the art generator's own records for exactly the layers
// the game uses; nothing here is typed by hand. The list is loaded only when someone opens it.

import { el, put, btn } from './dom.js';

const REPO = 'https://github.com/LiberatedPixelCup/Universal-LPC-Spritesheet-Character-Generator';
const LICENCES = [['CC-BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'], ['CC-BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['CC-BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'], ['CC-BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'],
  ['OGA-BY 3.0', 'https://static.opengameart.org/OGA-BY-3.0.txt'], ['GPL 2.0', 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html'], ['GPL 3.0', 'https://www.gnu.org/licenses/gpl-3.0.html']];
const link = (href, text = href) => el('a', { href, textContent: text, target: '_blank', rel: 'noopener' });
const para = (...kids) => el('p', { className: 'help' }, ...kids);

export function creditsBody() {
  const body = el('div', { className: 'credits' }, para('Loading the credits…'));
  import('../../data/credits.js').then(({ LPC_COMMIT, CREDITS }) => {
    const files = CREDITS.flatMap((c) => c.credits);
    const artists = [...new Set(files.flatMap((f) => f.authors))].sort((a, b) => a.localeCompare(b));
    const licences = [...new Set(files.flatMap((f) => f.licenses))].sort();
    put(body,
      para('The heroes, companions, gear and most of the people you meet are Liberated Pixel Cup (LPC) art, made by the artists below and shared for anyone to use. Thank you, all of you.'),
      para('It comes from the ', link(`${REPO}/tree/${LPC_COMMIT}`, 'Universal LPC Spritesheet Character Generator'), '. This list is made from its own records, for exactly the pieces the game uses.'),
      para('The map, the places, the keep, the crests and the beasts are drawn by the game itself.'),
      el('h3', { textContent: `Artists (${artists.length})` }),
      para(artists.join(', ')),
      el('h3', { textContent: 'Licences' }),
      para(licences.join(', ')),
      para('Read them: ', LICENCES.flatMap(([name, href], i) => [i ? ', ' : '', link(href, name)]), '.'),
      para('What was changed: many pieces were recoloured, the Halfling\'s were shortened, and some movements a piece lacked were filled from its own walk. Those changed pictures are shared under the same licences as the originals.'),
      el('h3', { textContent: `Every piece (${CREDITS.length})` }),
      para('Tap one for who made it, its licences and where it came from.'),
      CREDITS.map((c) => el('details', {},
        el('summary', { textContent: c.name }),
        el('code', { textContent: c.def }),
        c.credits.map((f) => el('div', { className: 'file' },
          el('code', { textContent: f.file }),
          f.notes ? el('span', { textContent: `Notes: ${f.notes}` }) : null,
          el('span', { textContent: `By ${f.authors.join(', ')}` }),
          el('span', { textContent: `Licences: ${f.licenses.join(', ')}` }),
          f.urls.map((u) => link(u)))))));
  }).catch(() => put(body, para('The credits could not be loaded. They are also in ', el('a', { href: 'CREDITS.md', textContent: 'CREDITS.md' }), '.')));
  return body;
}

export function showCredits(root) {
  root.querySelector('.overlay')?.remove();
  const back = document.activeElement;
  const close = () => { overlay.remove(); back?.focus?.({ preventScroll: true }); };
  const done = btn('Close', close, 'btn wide');
  const overlay = el('div', { className: 'overlay', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'credits-title' } },
    el('div', { className: 'card credits-card' }, el('h2', { id: 'credits-title', textContent: 'Credits' }), el('div', { className: 'credits-scroll', tabIndex: 0 }, creditsBody()), done));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  root.append(overlay);
  done.focus({ preventScroll: true });
}
