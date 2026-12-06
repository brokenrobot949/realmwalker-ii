// Small line icons, drawn as inline SVG (nothing to download). Each is the inside of a 24 x 24 box.

const PATHS = {
  map: '<path d="M3 6.5 L9 4 L15 6.5 L21 4 V17.5 L15 20 L9 17.5 L3 20 Z"/><path d="M9 4 V17.5 M15 6.5 V20"/>', // a folded map
  hero: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21 C5 15 8 12.5 12 12.5 C16 12.5 19 15 19 21"/>',
  bag: '<path d="M6 8 H18 L19.5 21 H4.5 Z"/><path d="M9 8 V6 C9 4 10.3 3 12 3 C13.7 3 15 4 15 6 V8"/>',
  book: '<path d="M4 5 C7 4 10 4.5 12 6 C14 4.5 17 4 20 5 V19 C17 18 14 18.5 12 20 C10 18.5 7 18 4 19 Z"/><path d="M12 6 V20"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M4.9 4.9 L7 7 M17 17 L19.1 19.1 M4.9 19.1 L7 17 M17 7 L19.1 4.9"/>',
  close: '<path d="M6 6 L18 18 M18 6 L6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11 V8 C8 5.5 9.8 4 12 4 C14.2 4 16 5.5 16 8 V11"/>',
};

export function icon(name, cls = 'icon') {
  const span = document.createElement('span');
  span.className = cls;
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<svg viewBox="0 0 24 24">${PATHS[name]}</svg>`;
  return span;
}
