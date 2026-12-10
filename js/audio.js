// Sound (Phase 8, step 2; design doc, Sound and music): one short sound for a moment that matters, and a theme for the road. Everything is
// made in code with the browser's own audio, as Tavernborn's is, so there is nothing to download and nothing to credit.
//
// The simulation never makes a sound: `js/main.js` hands the events of a live second, or of a player's action, to `playEvents`, which plays
// the one that matters most (`RANK`, the doc's order) and nothing else. Ordinary questing is silent. A long time away is one chime as
// "While you were away" opens. The settings (mute, effects, music, volume) belong to this device: they are kept in localStorage apart
// from the save, so a save string does not carry them.
//
// Phones keep a page silent until it is touched, so the sound starts with the first tap; it stops while the game is hidden.
//
//   SOUNDS      every sound: its name, when it plays, and play(bus, t, arg), a few notes starting at `t`
//   pickSound   the one sound for a list of events (no page, no audio: the checks read it)
//   theme       the music, a bar at a time (`playBar`), scheduled a little ahead so it keeps time on a busy phone
// An instrument takes the bus it plays into and works on that bus's own context, so a sound can also be drawn off the page to be measured.

// The game stays silent until Rob has heard the sounds (sounds.html), unless that page's "Try them in the game" is on for this device.
const APPROVED = false;

const KEY = 'realmwalker2.sound';
export const DEFAULTS = { muted: false, effects: true, music: false, volume: 0.6, trial: false };

let settings = load();
function load() {
  if (!globalThis.document) return { ...DEFAULTS }; // the checks read this file off the page
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return { ...DEFAULTS }; }
}
export const getSound = () => ({ ...settings });
export function setSound(change) {
  settings = { ...settings, ...change };
  settings.volume = Math.max(0, Math.min(1, Number(settings.volume) || 0));
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private browsing: the choice lasts this visit */ }
  apply();
}
export const inGame = () => APPROVED || settings.trial;

// ---------- the instruments ----------

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const QUIET = 0.0001;

// A gain that rises to `gain` and dies away, the shape of most of what follows.
function fade(bus, at, gain, attack, len) {
  const g = bus.context.createGain();
  g.gain.setValueAtTime(QUIET, at);
  g.gain.exponentialRampToValueAtTime(gain, at + attack);
  g.gain.exponentialRampToValueAtTime(QUIET, at + len);
  g.connect(bus);
  return g;
}
function tone(to, type, freq, at, len) {
  const o = to.context.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  o.connect(to);
  o.start(at);
  o.stop(at + len + 0.05);
  return o;
}
function lowpass(to, at, from, down, len, q = 0.7) {
  const f = to.context.createBiquadFilter();
  f.type = 'lowpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(down, at + len);
  f.connect(to);
  return f;
}
// A plucked string, dark and low: two strings a hair apart, dulling as they fade (one in the theme, which plays for hours on a phone).
function pluck(bus, midi, at, { len = 1.2, gain = 0.2, bright = 2200, single = false } = {}) {
  const f = lowpass(fade(bus, at, gain, 0.008, len), at, bright, 260, len);
  tone(f, 'triangle', hz(midi), at, len);
  if (!single) tone(f, 'triangle', hz(midi) * 1.003, at, len);
}
// A bell. `old` gives it the uneven overtones of a cast church bell, else it is a small clear one.
function bell(bus, midi, at, { len = 1.4, gain = 0.14, old = false } = {}) {
  for (const [mult, share] of old ? [[0.5, 0.5], [1, 1], [1.19, 0.5], [1.5, 0.3], [2, 0.4], [2.74, 0.15]] : [[1, 1], [3, 0.2], [4.2, 0.06]]) {
    tone(fade(bus, at, gain * share, 0.006, len / mult ** 0.4), 'sine', hz(midi) * mult, at, len);
  }
}
// A horn: opens as it is blown, then closes.
function horn(bus, midi, at, len, { gain = 0.12, bright = 1500 } = {}) {
  const g = bus.context.createGain(), f = bus.context.createBiquadFilter();
  g.gain.setValueAtTime(QUIET, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.05);
  g.gain.setValueAtTime(gain, at + len * 0.6);
  g.gain.exponentialRampToValueAtTime(QUIET, at + len);
  f.type = 'lowpass';
  f.frequency.setValueAtTime(350, at);
  f.frequency.exponentialRampToValueAtTime(bright, at + 0.09);
  f.frequency.exponentialRampToValueAtTime(450, at + len);
  f.connect(g).connect(bus);
  tone(f, 'sawtooth', hz(midi), at, len);
  tone(f, 'sawtooth', hz(midi) * 0.996, at, len);
}
// A wooden pipe: a soft start, a slow waver that comes in late, a little breath.
function pipe(bus, midi, at, len, gain = 0.09) {
  const c = bus.context, g = c.createGain(), hold = Math.max(0.1, len - 0.12);
  g.gain.setValueAtTime(QUIET, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.09);
  g.gain.setValueAtTime(gain, at + hold);
  g.gain.exponentialRampToValueAtTime(QUIET, at + len);
  g.connect(bus);
  const o = tone(g, 'sine', hz(midi), at, len), soft = c.createGain();
  soft.gain.value = 0.18;
  soft.connect(g);
  tone(soft, 'triangle', hz(midi) * 2, at, len);
  const depth = c.createGain();
  depth.gain.setValueAtTime(0, at);
  depth.gain.linearRampToValueAtTime(hz(midi) * 0.006, at + Math.min(len, 0.7));
  depth.connect(o.frequency);
  tone(depth, 'sine', 4.6, at, len);
  noise(g, at, { len: Math.min(len, 0.14), freq: hz(midi) * 2, q: 2, gain: 0.35 });
}
// A drum: a falling note.
function drum(bus, at, { from = 150, to = 48, len = 0.4, gain = 0.5 } = {}) {
  const o = tone(fade(bus, at, gain, 0.004, len), 'sine', from, at, len);
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + len * 0.7);
}
// Noise through a narrow door: a coin, a buckle, a page, the skin of a drum. `sweep` slides it to another pitch.
let hiss = null; // a second of it, kept (one for each sample rate)
function noise(bus, at, { len = 0.06, freq = 5000, q = 3, gain = 0.2, sweep = 0, swell = false } = {}) {
  const c = bus.context, n = c.sampleRate;
  if (hiss?.sampleRate !== n) {
    hiss = c.createBuffer(1, n, n);
    const d = hiss.getChannelData(0);
    let s = 1;
    for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; }
  }
  const src = c.createBufferSource(), f = c.createBiquadFilter();
  src.buffer = hiss;
  src.loop = true;
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, at);
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, at + len);
  src.connect(f).connect(fade(bus, at, gain, swell ? len * 0.8 : 0.004, len));
  src.start(at, freq % 0.7);
  src.stop(at + len + 0.05);
}
// Struck metal, for steel and coins: high notes that do not agree.
function steel(bus, at, { freq = 2100, len = 0.3, gain = 0.06 } = {}) {
  for (const m of [1, 1.47, 2.09, 2.56]) tone(fade(bus, at, gain / m, 0.002, len / m ** 0.5), 'sine', freq * m, at, len);
}

// ---------- the sounds ----------
// Pitches are MIDI numbers (60 is middle C). Everything is in E minor or the G major beside it, as the theme is, so a sound sits in the music.
// Most important first: the doc's order, then coins and the chime, which the player's own actions play.

export const SOUNDS = [
  { id: 'rebirth', name: 'Rebirth', when: 'a hero retires to the Hall and the next one sets out', play(b, t) {
    for (const [m, at, len] of [[62, 0, 0.26], [62, 0.28, 0.14], [67, 0.42, 0.5], [66, 0.92, 0.22], [67, 1.14, 0.22], [71, 1.36, 0.6]]) horn(b, m, t + at, len, { gain: 0.1 });
    for (const m of [55, 62, 67, 71, 74]) horn(b, m, t + 1.96, 1.9, { gain: 0.06, bright: 1900 });
    drum(b, t, { gain: 0.35 }); drum(b, t + 1.96, { gain: 0.5, len: 0.7 });
    bell(b, 55, t + 1.96, { len: 3.2, gain: 0.12, old: true });
    [79, 83, 86, 91].forEach((m, i) => bell(b, m, t + 2.2 + i * 0.12, { len: 1.6, gain: 0.05 }));
  } },
  { id: 'evolve', name: 'Evolution', when: 'the hero takes a new class at level 20 or 40', play(b, t) {
    noise(b, t, { len: 1, freq: 500, sweep: 5200, q: 1.5, gain: 0.12, swell: true });
    [52, 59, 64, 67, 71, 76].forEach((m, i) => pluck(b, m, t + i * 0.15, { len: 1.6, gain: 0.15, bright: 1600 + i * 400 }));
    drum(b, t + 0.95, { gain: 0.5, len: 0.6 });
    for (const m of [52, 59, 64, 68]) horn(b, m, t + 0.95, 1.5, { gain: 0.055 }); // the third turns bright: a new class
    [76, 80, 83, 88].forEach((m, i) => bell(b, m, t + 0.98 + i * 0.06, { len: 2, gain: 0.06 }));
  } },
  { id: 'level', name: 'Level up', when: 'the hero gains a level while you watch', play(b, t) {
    [64, 67, 71].forEach((m, i) => pluck(b, m, t + i * 0.1, { len: 1, gain: 0.2 }));
    pluck(b, 55, t + 0.32, { len: 1.6, gain: 0.18 });
    bell(b, 79, t + 0.32, { len: 1.7, gain: 0.14 }); bell(b, 74, t + 0.32, { len: 1.5, gain: 0.07 });
  } },
  { id: 'clear', name: 'A run cleared', when: 'a dungeon, a raid, an expedition or a duel ends well', play(b, t) {
    drum(b, t, { gain: 0.45 });
    horn(b, 59, t, 0.2); horn(b, 62, t + 0.2, 0.2);
    for (const m of [55, 62, 67]) horn(b, m, t + 0.4, 1.1, { gain: 0.075 });
    drum(b, t + 0.4, { gain: 0.45, len: 0.5 });
    [67, 71, 74].forEach((m, i) => pluck(b, m, t + 0.42 + i * 0.07, { len: 1.5, gain: 0.12 }));
  } },
  { id: 'felled', name: 'A World Boss felled', when: 'one of the eleven falls', play(b, t) {
    for (const [at, g] of [[0, 0.5], [0.3, 0.55], [0.7, 0.7]]) drum(b, t + at, { from: 120, to: 36, len: 0.8, gain: g });
    noise(b, t + 0.7, { len: 1.2, freq: 700, sweep: 160, q: 0.8, gain: 0.45 });
    horn(b, 40, t + 0.7, 1.2, { gain: 0.11 }); horn(b, 52, t + 0.7, 1.2, { gain: 0.1 });
    for (const m of [52, 59, 64, 67, 71]) horn(b, m, t + 1.6, 1.8, { gain: 0.07, bright: 2100 });
    bell(b, 52, t + 1.6, { len: 3.4, gain: 0.14, old: true });
  } },
  { id: 'rival', name: 'The rival settled', when: 'you finish your rival, or spare them', play(b, t) {
    steel(b, t, { freq: 1900, len: 0.7, gain: 0.08 }); noise(b, t, { len: 0.06, freq: 4200, gain: 0.25 });
    steel(b, t + 0.28, { freq: 1480, len: 1, gain: 0.09 }); noise(b, t + 0.28, { len: 0.06, freq: 3300, gain: 0.25 });
    [71, 69, 66, 64].forEach((m, i) => pluck(b, m, t + 0.75 + i * 0.22, { len: 1.3, gain: 0.18, bright: 2600 }));
    for (const m of [40, 52, 59, 64]) pluck(b, m, t + 1.41, { len: 2.2, gain: 0.1 });
  } },
  { id: 'legendary', name: 'A Legendary find', when: 'you open one, or the hero bags one', more: [['Mythic', 5]], play(b, t, rarity = 4) {
    noise(b, t, { len: 0.5, freq: 1500, sweep: 7000, q: 1.5, gain: 0.09, swell: true });
    [71, 74, 79, 83, 86].forEach((m, i) => bell(b, m, t + 0.1 + i * 0.09, { len: 1.8, gain: 0.085 }));
    for (const m of [55, 62, 67, 71]) pluck(b, m, t + 0.46, { len: 2, gain: 0.11 });
    if (rarity < 5) return;
    drum(b, t + 0.95, { from: 110, to: 40, gain: 0.55, len: 0.8 });
    for (const m of [52, 59, 64, 67, 71]) horn(b, m, t + 0.95, 1.9, { gain: 0.07, bright: 2100 });
    [88, 91, 95].forEach((m, i) => bell(b, m, t + 1.05 + i * 0.12, { len: 2.2, gain: 0.05 }));
  } },
  { id: 'chapter', name: 'A chapter told', when: 'a chapter of the story is finished', play(b, t) {
    noise(b, t, { len: 0.28, freq: 1800, sweep: 4200, q: 0.8, gain: 0.14, swell: true });
    for (const m of [40, 55, 59]) pluck(b, m, t + 0.3, { len: 2.2, gain: 0.14 });
    for (const [m, at, len] of [[71, 0.3, 0.72], [69, 1.02, 0.24], [67, 1.26, 1.3]]) pipe(b, m, t + at, len, 0.16); // how the theme begins
    for (const m of [43, 59, 62]) pluck(b, m, t + 1.26, { len: 2, gain: 0.12 });
  } },
  { id: 'injury', name: 'Hurt', when: 'the hero is wounded', play(b, t) {
    drum(b, t, { from: 220, to: 50, gain: 0.55, len: 0.35 }); noise(b, t, { len: 0.16, freq: 800, q: 0.8, gain: 1.1 });
    for (const [m, at, len] of [[65, 0.18, 0.7], [64, 0.42, 1.3]]) { pluck(b, m, t + at, { len, gain: 0.24, bright: 1500 }); pluck(b, m - 12, t + at, { len, gain: 0.12, bright: 1200 }); }
  } },
  { id: 'failed', name: 'A room lost', when: 'a run or a duel goes wrong, without a wound', play(b, t) {
    for (const [m, at, len] of [[67, 0, 0.3], [66, 0.3, 0.3], [59, 0.6, 1]]) { horn(b, m, t + at, len, { gain: 0.16, bright: 1500 }); horn(b, m - 12, t + at, len, { gain: 0.05, bright: 900 }); }
    drum(b, t + 0.6, { gain: 0.35, len: 0.5 });
  } },
  { id: 'gear', name: 'Gear going on', when: 'a piece is worn or opened; a find still sealed always makes the plainest one', more: [['Uncommon', 1], ['Rare', 2], ['Epic', 3]], play(b, t, rarity = 0) {
    noise(b, t, { len: 0.09, freq: 900, q: 1, gain: 1.4 }); noise(b, t + 0.1, { len: 0.05, freq: 2600, q: 2, gain: 1 });
    steel(b, t + 0.1, { freq: 1500 + rarity * 120, len: 0.3, gain: 0.13 });
    if (rarity) bell(b, [0, 71, 74, 79][rarity], t + 0.16, { len: 0.9 + rarity * 0.2, gain: 0.15 });
    if (rarity === 3) bell(b, 83, t + 0.24, { len: 1.5, gain: 0.1 });
  } },
  { id: 'coins', name: 'Coins', when: 'gold changes hands: the shop, the smith, the tavern, the temple, the Guild, the keep, a toll', play(b, t) {
    [[0, 3100], [0.07, 3700], [0.12, 2900], [0.21, 4100]].forEach(([at, f]) => { steel(b, t + at, { freq: f, len: 0.2, gain: 0.13 }); noise(b, t + at, { len: 0.03, freq: f * 1.6, gain: 0.3 }); });
  } },
  { id: 'away', name: 'Welcome back', when: '"While you were away" opens', play(b, t) {
    pluck(b, 52, t, { len: 1.8, gain: 0.14 }); pluck(b, 64, t, { len: 1.6, gain: 0.1 });
    bell(b, 71, t, { len: 1.6, gain: 0.16 }); bell(b, 76, t + 0.22, { len: 2, gain: 0.17 });
  } },
];
const SOUND = Object.fromEntries(SOUNDS.map((s) => [s.id, s]));
const RANK = SOUNDS.map((s) => s.id);

// What one event sounds like: [sound, its size], or null. A chapter and a World Boss have a sound of their own in place of a cleared run's.
// A find still sealed says nothing of what is inside.
const CHAPTERED = (events) => events.some((e) => e.type === 'chapterDone' || e.type === 'felled');
function soundOf(e, own) {
  switch (e.type) {
    case 'retire': return ['rebirth'];
    case 'evolve': return ['evolve'];
    case 'level': return ['level'];
    case 'runEnd': return e.cleared ? (own ? null : ['clear']) : ['failed'];
    case 'duel': return [e.won ? 'clear' : 'failed'];
    case 'felled': return ['felled'];
    case 'rivalFate': return ['rival'];
    case 'chapterDone': return ['chapter'];
    case 'injury': return ['injury'];
    case 'dare': return e.hurt ? ['injury'] : null;
    case 'drop': return e.sealed ? ['gear', 0] : e.salvaged ? null : e.item.rarity >= 4 ? ['legendary', e.item.rarity] : e.worn ? ['gear', e.item.rarity] : null;
    case 'open': case 'wear': return e.item.rarity >= 4 ? (e.type === 'open' ? ['legendary', e.item.rarity] : ['gear', 3]) : ['gear', e.item.rarity];
    default: return SPENT.has(e.type) && e.gold > 0 ? ['coins'] : null;
  }
}
const SPENT = new Set(['buy', 'sell', 'upgrade', 'reforge', 'drink', 'tithe', 'halve', 'respec', 'hire', 'build', 'toll']);

// One sound for a moment, however much happens in it.
export function pickSound(events) {
  const own = CHAPTERED(events);
  let best = null;
  for (const e of events) {
    const s = soundOf(e, own);
    if (s && (!best || RANK.indexOf(s[0]) < RANK.indexOf(best[0]) || (s[0] === best[0] && (s[1] ?? 0) > (best[1] ?? 0)))) best = s;
  }
  return best;
}

// ---------- the theme ----------
// The road north: E minor, four slow beats to the bar, 32 bars (just under two minutes) and round again. A plucked bass and broken chords,
// a low drone, a pipe above, and a drum like footsteps once it has got going. The last eight bars leave the pipe out and let bells answer.
const BEAT = 60 / 70;
const CHORDS = { // the bass, then three notes to break
  Em: [40, 52, 55, 59], C: [36, 52, 55, 60], G: [43, 50, 55, 59], Am: [45, 52, 57, 60], D: [38, 50, 54, 57], Bm: [47, 50, 54, 59], Bs: [47, 52, 54, 59], B: [47, 51, 54, 59],
};
const ROAD = ['Em', 'Em', 'C', 'G', 'Am', 'Em', 'D', 'Bm'], HILLS = ['C', 'G', 'D', 'Em', 'Am', 'C', 'Bs', 'B'], HOME = ['Em', 'Em', 'C', 'G', 'Am', 'Em', 'D', 'Em'], NIGHT = ['Em', 'C', 'Am', 'Em', 'C', 'G', 'D', 'Bm'];
// [pitch or null, beats], a bar to a line; bells in the last part
const _ = null;
export const BARS = [
  ...[[[71, 3], [69, 1]], [[67, 2], [66, 1], [64, 1]], [[67, 3], [69, 1]], [[71, 2], [74, 2]], [[72, 3], [71, 1]], [[71, 1], [69, 1], [67, 2]], [[66, 2], [69, 2]], [[66, 3], [_, 1]]].map((tune, i) => ({ chord: ROAD[i], tune })),
  ...[[[76, 3], [74, 1]], [[74, 2], [71, 2]], [[69, 1], [71, 1], [74, 2]], [[71, 4]], [[72, 2], [76, 2]], [[76, 1], [74, 1], [72, 2]], [[71, 3], [69, 1]], [[66, 3], [_, 1]]].map((tune, i) => ({ chord: HILLS[i], tune, drum: true })),
  ...[[[71, 2], [74, 1], [71, 1]], [[67, 2], [66, 1], [64, 1]], [[67, 3], [69, 1]], [[71, 2], [74, 2]], [[76, 2], [72, 1], [71, 1]], [[71, 1], [69, 1], [67, 2]], [[69, 1], [67, 1], [66, 2]], [[64, 3], [_, 1]]].map((tune, i) => ({ chord: HOME[i], tune, drum: true })),
  ...[[[_, 2], [83, 2]], [[79, 4]], [[_, 2], [76, 2]], [[79, 4]], [[_, 2], [76, 2]], [[74, 4]], [[_, 2], [78, 2]], [[74, 4]]].map((tune, i) => ({ chord: NIGHT[i], tune, bells: true })),
];
export const BAR = BEAT * 4;
const BROKEN = [1, 2, 3, 2, 1, 3, 2]; // after the bass note, seven more to the bar
export function playBar(bus, n, at) {
  const bar = BARS[n % BARS.length], [bass, ...notes] = CHORDS[bar.chord];
  pluck(bus, bass, at, { len: 2.6, gain: 0.3, bright: 1500, single: true });
  BROKEN.forEach((k, i) => { if (!bar.bells || i % 2) pluck(bus, notes[k - 1], at + (i + 1) * BEAT / 2 + (i % 2) * 0.012, { len: 1.3, gain: i === 3 ? 0.22 : 0.17, bright: 2400, single: true }); });
  // the drone: the root and its fifth, under everything, overlapping into the next bar
  const g = bus.context.createGain(), f = lowpass(g, at, 420, 300, BAR);
  g.gain.setValueAtTime(QUIET, at);
  g.gain.linearRampToValueAtTime(0.03, at + BAR * 0.4);
  g.gain.linearRampToValueAtTime(QUIET, at + BAR * 1.15);
  g.connect(bus);
  for (const m of [52, 59]) tone(f, 'sawtooth', hz(m), at, BAR * 1.15);
  if (bar.drum) for (const [beat, gain] of [[0, 0.2], [1.5, 0.09], [2, 0.14]]) drum(bus, at + beat * BEAT, { from: 105, to: 52, len: 0.32, gain });
  let t = at;
  for (const [m, beats] of bar.tune) {
    if (m !== _) { if (bar.bells) bell(bus, m, t, { len: 3, gain: 0.09 }); else pipe(bus, m, t, beats * BEAT * 0.97, 0.15); }
    t += beats * BEAT;
  }
}

// ---------- playing them ----------

let ctx = null, buses = null;
let lastFx = -Infinity, lastRank = 99;
let waiting = null; // { id, arg, until }: a sound asked for before the phone would play it

// The way out: effects and music each on a fader, a stone hall's echo behind them, and a limiter so nothing is ever harsh.
export function makeBuses(c) {
  const out = c.createGain(), limit = c.createDynamicsCompressor(), fx = c.createGain(), music = c.createGain();
  limit.threshold.value = -10; limit.ratio.value = 8; limit.attack.value = 0.004; limit.release.value = 0.2;
  const hall = c.createConvolver(), wet = c.createGain(), n = Math.round(c.sampleRate * 1.8), echo = c.createBuffer(2, n, c.sampleRate);
  let s = 7;
  for (let ch = 0; ch < 2; ch++) {
    const d = echo.getChannelData(ch);
    for (let i = 0, dull = 0; i < n; i++) { s = (s * 16807) % 2147483647; dull += ((s / 1073741823 - 1) - dull) * 0.35; d[i] = dull * (1 - i / n) ** 3.5; }
  }
  hall.buffer = echo;
  wet.gain.value = 0.3;
  for (const bus of [fx, music]) { bus.connect(limit); bus.connect(hall); }
  hall.connect(wet).connect(limit);
  limit.connect(out).connect(c.destination);
  return { out, fx, music };
}
const MUSIC_LEVEL = 0.6;

function ensure() {
  if (ctx) return true;
  const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  buses = makeBuses(ctx);
  ctx.onstatechange = flush;
  apply();
  return true;
}
function apply() {
  if (!ctx) return;
  const t = ctx.currentTime;
  buses.out.gain.setTargetAtTime(settings.muted && !auditioning ? 0 : settings.volume, t, 0.05);
  const music = auditioning ? listening : settings.music && !settings.muted;
  buses.music.gain.setTargetAtTime(music ? MUSIC_LEVEL : 0, t, music ? 0.05 : 0.25);
  if (music) theme.start(); else theme.stop();
}
// A phone lets sound start only with a finger on the glass, and may stop it again (a call, a locked screen): any tap wakes it.
export function startSound() {
  const wake = () => { if (!ensure() || document.hidden) return; if (ctx.state === 'running') flush(); else ctx.resume().catch(() => {}); };
  for (const type of ['pointerup', 'click', 'keydown']) addEventListener(type, wake, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
}
function flush() {
  if (ctx?.state !== 'running' || !waiting) return;
  const w = waiting;
  waiting = null;
  if (performance.now() <= w.until) play(w.id, w.arg);
}
const silent = () => !auditioning && (settings.muted || !settings.effects);
// Play one sound now. If the phone has not let the page make a sound yet, it waits `patience` ms for the tap that does. True if it plays now.
export function play(id, arg, patience = 700) {
  if (silent()) return false;
  if (ctx?.state !== 'running') { waiting = { id, arg, until: performance.now() + patience }; return false; }
  SOUND[id].play(buses.fx, ctx.currentTime + 0.02, arg);
  return true;
}
// The events of a live second or an action: the one sound that matters most. One still ringing is cut across only by a more important one.
export function playEvents(events) {
  if (!inGame()) return;
  const pick = pickSound(events);
  if (!pick) return;
  const now = performance.now(), rank = RANK.indexOf(pick[0]);
  if (now - lastFx < 400 && rank >= lastRank) return;
  play(...pick);
  lastFx = now;
  lastRank = rank;
}
// The chime as "While you were away" opens: it waits for the first tap, for as long as the card may be read.
export const playAway = () => { if (inGame()) play('away', undefined, 300000); };

const theme = {
  timer: 0, next: 0, bar: 0,
  start() {
    if (this.timer) return;
    if (this.next < ctx.currentTime) { this.next = ctx.currentTime + 0.15; this.bar = 0; } // turned back on within a bar, it just carries on
    this.timer = setInterval(() => this.ahead(), 200);
    this.ahead();
  },
  stop() { clearInterval(this.timer); this.timer = 0; },
  ahead() { // a bar is written whole, a second before it is due
    if (ctx.state !== 'running') return;
    if (this.next < ctx.currentTime) this.next = ctx.currentTime + 0.1; // the phone was too busy: pick the tune up where it was
    while (this.next < ctx.currentTime + 1) { playBar(buses.music, this.bar, this.next); this.next += BAR; this.bar = (this.bar + 1) % BARS.length; }
  },
};

// The listening page (sounds.html): the sounds play whatever the switches say, at the volume set.
let auditioning = false, listening = false;
export function audition() { auditioning = true; startSound(); }
export function listen(on) { listening = on; if (ensure()) { ctx.resume().catch(() => {}); apply(); } }
