// The phone's Back button closes the card that is open instead of leaving the game (the UI pass, item 3). While any card is open
// (a sheet, js/ui/sheet.js, or a card over the game, `.overlay`) one extra page is held in the browser's history; Back spends it, and
// the top card is closed as Escape closes it. A card closed any other way gives the held page back. With no card open Back leaves
// the game as it always did.

import { openSheet, onSheets } from './sheet.js';

// `root` holds the cards over the game. Returns nothing: it watches from then on.
export function watchBack(root) {
  let held = !!history.state?.card; // (a page reloaded with a card open still holds one)
  let giving = false; // our own history.back() is on its way
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // giving a page back never moves the screen
  const top = () => [...root.querySelectorAll(':scope > .overlay')].at(-1) ?? null;
  const anyOpen = () => !!(top() || openSheet());
  function closeTop() {
    const card = top();
    if (card) card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    else openSheet()?.hide();
  }
  function settle() {
    if (giving) return;
    const open = anyOpen();
    if (open && !held) { history.pushState({ card: true }, ''); held = true; }
    else if (!open && held) { giving = true; history.back(); }
  }
  addEventListener('popstate', () => {
    const ours = giving;
    giving = false;
    held = !!history.state?.card; // (known before anything closes: closing a card settles too)
    if (!ours) closeTop();
    settle(); // another card still open under it, or one that must be answered, holds the page again
  });
  new MutationObserver(settle).observe(root, { childList: true });
  onSheets(settle);
  settle();
}
