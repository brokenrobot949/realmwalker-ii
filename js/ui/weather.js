// Weather in the questing scene (Phase 8, step 5): looks only. Each zone lists the weathers it may have (`weather` in
// data/zones.js, 'clear' among them), and which one shows is picked from this phone's clock, a new pick every three hours,
// so it changes over the day and is the same for everyone in that zone at that hour. Nothing is saved and no dice are rolled.
// Each kind is a tile of drops, flakes or specks drawn once as an SVG and slid by CSS (css/backdrops.css) in two layers, the
// nearer bigger and faster; prefers-reduced-motion hides it.

// n: how many in a tile of t pixels; shape; colours; size; dur: seconds to slide one tile; dx, dy: tiles slid in that time
// (whole tiles, so the slide loops without a seam); op: how strong
const KINDS = {
  rain: { n: 13, t: 110, shape: 'streak', colors: ['rgba(225,235,255,0.9)'], size: [1, 12], dur: 0.55, dx: 0, dy: 1, op: 0.9 },
  mist: { n: 3, t: 220, shape: 'cloud', colors: ['#ffffff'], size: [60, 14], dur: 34, dx: 1, dy: 0, op: 0.45 },
  leaves: { n: 5, t: 150, shape: 'leaf', colors: ['#c8742c', '#d9a441', '#9a5a26'], size: [3, 2], dur: 9, dx: 1, dy: 1, op: 0.95 },
  dust: { n: 8, t: 120, shape: 'dot', colors: ['rgba(222,206,170,0.8)'], size: [1, 1], dur: 4, dx: -2, dy: 0, op: 0.8 },
  embers: { n: 6, t: 120, shape: 'dot', colors: ['#ffb04a', '#ff7a2c'], size: [1.3, 1.3], dur: 6, dx: 1, dy: -2, op: 0.9 },
  ash: { n: 8, t: 120, shape: 'dot', colors: ['rgba(150,144,136,0.85)', 'rgba(110,104,98,0.85)'], size: [1.4, 1.4], dur: 10, dx: 1, dy: 2, op: 0.9 },
  motes: { n: 6, t: 130, shape: 'dot', colors: ['#f0d97a', '#d4af37'], size: [1, 1], dur: 14, dx: 0, dy: -1, op: 0.85 },
  snow: { n: 10, t: 120, shape: 'dot', colors: ['#ffffff'], size: [2, 2], dur: 7, dx: 1, dy: 2, op: 0.95 },
  flurry: { n: 4, t: 120, shape: 'dot', colors: ['#ffffff'], size: [1.8, 1.8], dur: 8, dx: 1, dy: 2, op: 0.9 },
  blizzard: { n: 18, t: 100, shape: 'dot', colors: ['#ffffff', '#e8f0ff'], size: [1.8, 1.8], dur: 2.2, dx: -2, dy: 1, op: 0.95 },
  wind: { n: 9, t: 130, shape: 'dash', colors: ['rgba(255,255,255,0.9)'], size: [14, 1.2], dur: 1.4, dx: -2, dy: 0, op: 0.9 },
  ink: { n: 6, t: 130, shape: 'dot', colors: ['rgba(34,34,52,0.75)'], size: [1.3, 1.3], dur: 11, dx: 1, dy: 1, op: 0.85 },
  pencil: { n: 8, t: 120, shape: 'streak', colors: ['rgba(80,76,70,0.7)'], size: [1, 7], dur: 1.8, dx: 0, dy: 1, op: 0.8 },
};

// The same scatter every time for a kind (a small fixed sequence, not the game's dice).
function scatter(seed) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}
const tiles = {};
function tileOf(kind) {
  if (tiles[kind]) return tiles[kind];
  const k = KINDS[kind], r = scatter([...kind].reduce((n, c) => n * 31 + c.charCodeAt(0), 7) % 2147483647);
  const [w, h] = k.size;
  const parts = [];
  for (let i = 0; i < k.n; i++) {
    const x = (r() * k.t).toFixed(1), y = (r() * k.t).toFixed(1), c = k.colors[i % k.colors.length];
    if (k.shape === 'streak' || k.shape === 'dash') parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
    else if (k.shape === 'leaf') parts.push(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" transform="rotate(${Math.round(r() * 180)} ${x} ${y})"/>`);
    else if (k.shape === 'cloud') parts.push(`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#m)"/>`);
    else parts.push(`<circle cx="${x}" cy="${y}" r="${(w * (0.7 + r() * 0.6)).toFixed(2)}" fill="${c}"/>`);
  }
  // a cloud of mist wraps round the tile's edges, so it slides on without a seam
  if (k.shape === 'cloud') for (const p of [...parts]) parts.push(p.replace(/cx="([\d.]+)"/, (m, x) => `cx="${(Number(x) - k.t).toFixed(1)}"`));
  const defs = k.shape === 'cloud' ? '<defs><radialGradient id="m"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${k.t}" height="${k.t}" viewBox="0 0 ${k.t} ${k.t}">${defs}${parts.join('')}</svg>`;
  return (tiles[kind] = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
}

// Which of a zone's weathers shows at this moment: a pick for each three hours of the day, from the date, the hour and the zone.
export function weatherNow(list, zoneId, date = new Date()) {
  if (!list?.length) return 'clear';
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const key = `${day}|${Math.floor(date.getHours() / 3)}|${zoneId}`;
  let h = 2166136261;
  for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return list[h % list.length];
}

// Dress the scene's weather layer for a kind ('clear' empties it).
export function setWeather(node, kind) {
  const k = KINDS[kind];
  node.dataset.weather = k ? kind : 'clear';
  if (!k) return;
  node.style.setProperty('--wx', tileOf(kind));
  for (const [name, v] of Object.entries({ '--t': `${k.t}px`, '--dur': `${k.dur}s`, '--dx': k.dx, '--dy': k.dy, '--op': k.op })) node.style.setProperty(name, v);
}

export const WEATHER_KINDS = Object.keys(KINDS);
