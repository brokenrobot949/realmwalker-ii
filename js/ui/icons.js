// Small line icons, drawn as inline SVG (nothing to download). Each is the inside of a 24 x 24 box.

const PATHS = {
  map: '<path d="M3 6.5 L9 4 L15 6.5 L21 4 V17.5 L15 20 L9 17.5 L3 20 Z"/><path d="M9 4 V17.5 M15 6.5 V20"/>', // a folded map
  hero: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21 C5 15 8 12.5 12 12.5 C16 12.5 19 15 19 21"/>',
  bag: '<path d="M6 8 H18 L19.5 21 H4.5 Z"/><path d="M9 8 V6 C9 4 10.3 3 12 3 C13.7 3 15 4 15 6 V8"/>',
  book: '<path d="M4 5 C7 4 10 4.5 12 6 C14 4.5 17 4 20 5 V19 C17 18 14 18.5 12 20 C10 18.5 7 18 4 19 Z"/><path d="M12 6 V20"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M4.9 4.9 L7 7 M17 17 L19.1 19.1 M4.9 19.1 L7 17 M17 7 L19.1 4.9"/>',
  close: '<path d="M6 6 L18 18 M18 6 L6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11 V8 C8 5.5 9.8 4 12 4 C14.2 4 16 5.5 16 8 V11"/>',
  // runs (Phase 3)
  door: '<path d="M6 21 V10 C6 6.1 8.7 3 12 3 C15.3 3 18 6.1 18 10 V21 Z"/><path d="M3.5 21 H20.5"/><path d="M14.5 13.5 V14.5"/>', // a dungeon
  banner: '<path d="M6 21.5 V3"/><path d="M6 4 H18.5 L15.5 8.5 L18.5 13 H6"/>', // a raid
  swirl: '<path d="M12 12.2 C12.9 12.2 13.3 11.4 12.9 10.8 C12.3 9.9 10.6 10.2 10.2 11.4 C9.6 13.1 11.2 14.8 13.1 14.5 C15.5 14.1 16.5 11.3 15.3 9.2 C13.8 6.7 9.9 6.6 8 9 C5.8 11.8 7.1 16.4 10.6 17.4 C14.6 18.6 19 15.9 19.3 11.5 C19.6 6.8 15.6 3.4 11.2 3.8 C6.8 4.2 3.8 8.3 4.5 12.8"/>', // a World Boss: something stirs
  rift: '<path d="M12 2.5 L15.2 9 L12.6 12.2 L16.6 17 L12 21.5 L8.4 15.6 L11 11.6 L7.4 6.2 Z"/>', // the Forgotten Beyond: a tear in the drawing
  scroll: '<path d="M7 4 H18 C19.7 4 20.5 5 20.5 6.5 C20.5 8 19.7 9 18 9 H16.5 V18 C16.5 19.7 15.5 21 13.5 21 H6 C4.3 21 3.5 20 3.5 18.5 C3.5 17 4.3 16 6 16 H7 Z"/><path d="M7 16 V5.5 C7 4.6 7.6 4 8.5 4"/><path d="M10 9 H13.5 M10 12.5 H13.5"/>', // a campaign chapter
  skull: '<path d="M5 11 C5 6.5 8 4 12 4 C16 4 19 6.5 19 11 C19 13.5 18 15 16.5 15.7 V19.5 H7.5 V15.7 C6 15 5 13.5 5 11 Z"/><circle cx="9.3" cy="11" r="1.5"/><circle cx="14.7" cy="11" r="1.5"/><path d="M10.5 19.5 V17.5 M13.5 19.5 V17.5"/>', // a boss
  fight: '<path d="M4 4 L15 15 M20 4 L9 15 M6.5 17.5 L4 20 M17.5 17.5 L20 20 M5 14.5 L9.5 19 M19 14.5 L14.5 19"/>',
  trap: '<path d="M3 20 L6 10 L9 20 L12 7 L15 20 L18 10 L21 20 Z"/>',
  chest: '<rect x="4" y="11" width="16" height="9" rx="1"/><path d="M4 11 C4 7 7 5 12 5 C17 5 20 7 20 11"/><path d="M12 11 V14"/>',
  shrine: '<path d="M8.5 21 V12 H15.5 V21 Z"/><circle cx="12" cy="7.5" r="2.8"/><path d="M6.5 21 H17.5"/>',
  check: '<path d="M5 12.5 L10 17 L19 7"/>',
  ring: '<circle cx="12" cy="12" r="6.5"/>', // still to do, beside what is ticked (an achievement's parts)
  guild: '<circle cx="8.5" cy="7.5" r="3"/><circle cx="16.5" cy="8.5" r="2.5"/><path d="M2.5 20 C2.5 14.8 5 12.3 8.5 12.3 C12 12.3 14.5 14.8 14.5 20"/><path d="M14.2 13.1 C14.9 12.9 15.7 12.8 16.5 12.8 C19.4 12.8 21.5 15 21.5 19"/>', // the Adventurers' Guild and companions
  spark: '<path d="M12 2.5 L14 10 L21.5 12 L14 14 L12 21.5 L10 14 L2.5 12 L10 10 Z"/><path d="M19 3.5 L19.8 5.2 L21.5 6 L19.8 6.8 L19 8.5 L18.2 6.8 L16.5 6 L18.2 5.2 Z"/>', // dust and the enchanter
  // the town's shops (Phase 5, step 3)
  coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9.5 V14.5"/>', // the shop
  anvil: '<path d="M3 7.5 H17 C17 10 19 11 21.5 11 V12.5 H16 C15 12.5 14.5 13.5 14.5 14.5 H9.5 C9.5 12 7 10.5 3 10.5 Z"/><path d="M10 14.5 L8.5 19 H15.5 L14 14.5"/><path d="M7 19 H17"/>', // the blacksmith
  mug: '<path d="M5 7 H15 V19 C15 20 14.3 20.5 13.5 20.5 H6.5 C5.7 20.5 5 20 5 19 Z"/><path d="M15 9.5 H17.5 C18.9 9.5 19.5 10.5 19.5 11.5 V14 C19.5 15 18.9 16 17.5 16 H15"/><path d="M5 7 C5 4.5 7 3.5 8.5 4.5 C9.5 3 12 3 13 4.5 C14.5 4 15.5 5.5 15 7"/>', // the tavern
  heart: '<path d="M12 20 C5 15 3 11.5 3 8.5 C3 6 5 4 7.5 4 C9.5 4 11 5.2 12 6.8 C13 5.2 14.5 4 16.5 4 C19 4 21 6 21 8.5 C21 11.5 19 15 12 20 Z"/>', // injuries and rest
  // sealed finds and the wardrobe (Phase 5, step 4): a bundle tied with twine, a coffer banded and sealed (the chest above), a hanger
  bundle: '<path d="M12 8.5 C6 8.5 3.5 12.5 3.5 16 C3.5 19 6 21 12 21 C18 21 20.5 19 20.5 16 C20.5 12.5 18 8.5 12 8.5 Z"/><path d="M9.5 8.8 L8 4.5 M14.5 8.8 L16 4.5 M8 4.5 C10 5.5 14 5.5 16 4.5"/><path d="M8.5 9.5 C10 11 14 11 15.5 9.5"/>',
  coffer: '<rect x="3.5" y="9" width="17" height="11" rx="1"/><path d="M3.5 9 L5.5 5 H18.5 L20.5 9"/><path d="M8 5 V20 M16 5 V20"/><circle cx="12" cy="14.5" r="2"/>',
  hanger: '<path d="M12 9 V7.8 C12 7 12.7 6.6 13.3 6.2 C14.2 5.6 14.4 4.4 13.7 3.7 C13 3 11.7 3.1 11.1 3.9"/><path d="M12 9 L3 16.5 C2.5 17 2.8 18 3.6 18 H20.4 C21.2 18 21.5 17 21 16.5 Z"/>',
  // the Sigils (after Phase 8): a seal cut in the shape of a lozenge with a rune drawn in it, for the Sigil Book and set pieces
  sigil: '<path d="M12 2.5 L20.5 12 L12 21.5 L3.5 12 Z"/><path d="M12 17.5 V7.5 M8.8 8.8 L12 12 L15.2 8.8 M10.2 15.6 H13.8"/>',
  // the Daily Decree (Phase 6, step 2): a rolled proclamation with a wax seal
  mask: '<path d="M3 6.5 C7.5 4.5 16.5 4.5 21 6.5 C21 13 18 18.5 12 19.5 C6 18.5 3 13 3 6.5 Z"/><path d="M6.5 10.5 L10 11.5 L9.5 13 L6.5 12 Z M17.5 10.5 L14 11.5 L14.5 13 L17.5 12 Z"/><path d="M10 16.5 H14"/>', // the Nemesis (Phase 6, step 4)
  signpost: '<path d="M12 21.5 V3"/><path d="M5 5.5 H16.5 L19 7.75 L16.5 10 H5 Z"/><path d="M19 12.5 H7.5 L5 14.75 L7.5 17 H19 Z"/><path d="M9 21.5 H15"/>', // an encounter on the road
  signfork: '<path d="M12 21.5 V13 M12 13 C12 8.5 5.5 9 5.5 4 M12 13 C12 8.5 18.5 9 18.5 4"/><path d="M3 6.5 L5.5 3.5 L8 6.5 M16 6.5 L18.5 3.5 L21 6.5"/>', // a fork in the road: a class to choose
  tornmap: '<path d="M4 5 L9 3.5 L15 5.5 L20 4 V18.5 L16.5 19.5 L15.5 18 L13 20 L9 18.5 L4 20 Z"/><path d="M7 14 C9 12 10 13 11 11.5"/><path d="M13 8.5 L17 12.5 M17 8.5 L13 12.5"/>', // a treasure map
  decree: '<path d="M6 4 H18 V17 C18 19 16.5 20.5 14.5 20.5 H6 Z"/><path d="M9 8 H15 M9 11 H15 M9 14 H12"/><circle cx="16" cy="17.5" r="2.6"/>',
  laurel: '<path d="M12 21 C8 19 5 15.5 4.5 10.5 M12 21 C16 19 19 15.5 19.5 10.5"/><path d="M5 14 C3.3 13.4 2.6 11.8 3 10.3 C4.6 10.6 5.6 12 5.4 13.8 M7.3 17.3 C5.6 17.4 4.4 16.3 4.2 14.8 C5.8 14.6 7.2 15.7 7.3 17.3 M5.3 10.8 C4 9.6 4 7.9 4.8 6.6 C6.1 7.6 6.4 9.4 5.3 10.8 M19 14 C20.7 13.4 21.4 11.8 21 10.3 C19.4 10.6 18.4 12 18.6 13.8 M16.7 17.3 C18.4 17.4 19.6 16.3 19.8 14.8 C18.2 14.6 16.8 15.7 16.7 17.3 M18.7 10.8 C20 9.6 20 7.9 19.2 6.6 C17.9 7.6 17.6 9.4 18.7 10.8"/>', // rebirth and the Hall (Phase 7, step 2)
  hall: '<path d="M3 9 L12 4 L21 9 Z"/><path d="M4 21 H20 M5 18.5 H19 M6.5 10.5 V18 M10 10.5 V18 M14 10.5 V18 M17.5 10.5 V18"/>', // the Legacy tab: the Hall's portico
  // the seven slots, outlined where nothing is worn (the Hero tab's gear)
  slot_weapon: '<path d="M18.5 3.5 L20.5 5.5 L9 17 L7 15 Z"/><path d="M5 13 L11 19 M6.5 17.5 L4 20"/>',
  slot_helm: '<path d="M4.5 16 C4.5 9 7.8 5 12 5 C16.2 5 19.5 9 19.5 16 Z"/><path d="M12 5 V3 M9 11 H15 M12 11 V16"/>',
  slot_armour: '<path d="M8 3.5 L4 6 V12 H7 V20.5 H17 V12 H20 V6 L16 3.5 C15 5.5 13.6 6.5 12 6.5 C10.4 6.5 9 5.5 8 3.5 Z"/>',
  slot_gloves: '<path d="M7 21 V11 L6 6.5 C5.8 5.5 7.2 5 7.6 6 L9 10 V4.5 C9 3.5 10.5 3.5 10.5 4.5 V9.5 V3.8 C10.5 2.8 12 2.8 12 3.8 V9.5 V4.5 C12 3.5 13.5 3.5 13.5 4.5 V10 V6.5 C13.5 5.5 15 5.5 15 6.5 V14 L17 11.5 C17.6 10.7 18.8 11.4 18.3 12.3 L15 18 V21 Z"/>',
  slot_boots: '<path d="M7 3.5 H13 V13 L19 15.5 C20.2 16 20.5 17 20.5 18 V20.5 H4.5 V16 L7 13 Z"/>',
  slot_relic: '<path d="M7 3 C8 7 10 9 12 9.5 C14 9 16 7 17 3"/><path d="M12 10 L16.5 14.5 L12 21 L7.5 14.5 Z"/>',
  slot_cloak: '<path d="M8 3.5 H16 L20 20.5 C17.5 19.5 15 21 12 20 C9 21 6.5 19.5 4 20.5 Z"/><path d="M10 3.5 C10 6 11 7 12 7 C13 7 14 6 14 3.5"/>',
  // the map bar's quick buttons: Millbrook (two houses) and the keep (a tower)
  town: '<path d="M2.5 20.5 V12 L7.5 7 L12.5 12 V20.5 Z"/><path d="M12.5 20.5 H21.5 V10 L17 5.5 L13.5 9"/><path d="M6 20.5 V16 H9 V20.5 M16 13.5 H18.5"/>',
  keep: '<path d="M6 21 V7 H8.5 V4.5 H10.8 V7 H13.2 V4.5 H15.5 V7 H18 V21 Z"/><path d="M10 21 V16.5 C10 15.2 10.9 14.5 12 14.5 C13.1 14.5 14 15.2 14 16.5 V21 M11 10.5 H13"/>',
};

// The mark of each kind of run, at the start of its lines and wherever it shows: a dungeon's door, a raid's banner, a
// campaign chapter's scroll, the Forgotten Beyond's rift.
export const KMARK = { run: 'door', raid: 'banner', chapter: 'scroll', beyond: 'rift', guild: 'guild', arena: 'fight', decree: 'decree', encounter: 'signpost', nemesis: 'mask', worldboss: 'swirl', legacy: 'laurel', map: 'tornmap', keep: 'keep' };
const MARKS = { dungeon: ['door', 'dmark'], raid: ['banner', 'rmark'], chapter: ['scroll', 'cmark'], beyond: ['rift', 'bmark'], worldboss: ['swirl', 'wmark'] };
export const markOf = (d) => (MARKS[d.type] ?? MARKS.dungeon)[0];
// the class of a run's mark where it shows as an icon: its colour
export const markClass = (d) => `icon ${(MARKS[d.type] ?? MARKS.dungeon)[1]}`;

export function icon(name, cls = 'icon') {
  const span = document.createElement('span');
  span.className = cls;
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<svg viewBox="0 0 24 24">${PATHS[name]}</svg>`;
  return span;
}
