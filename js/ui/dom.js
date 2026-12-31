// Small page helpers shared by the screens.

import { heroLook, companionLook } from '../sprite.js';
import { drawnGear } from '../looks.js';
import { RARITIES } from '../../data/items.js';
import { CLASSES } from '../../data/classes.js';
import { COMPANIONS } from '../../data/companions.js';
import { castOf } from '../../data/stories.js';
import { RUN_BY_ID } from '../../data/dungeons.js';
import { companionIn, rankOf } from '../guild.js';
import { rivalLook, rivalClass } from '../nemesis.js';

// el('div', { className: 'x', attrs: { role: 'tab' } }, child, 'text', ...)
export function el(tag, props = {}, ...kids) {
  const { attrs, ...rest } = props;
  const node = Object.assign(document.createElement(tag), rest);
  for (const [k, v] of Object.entries(attrs ?? {})) node.setAttribute(k, v);
  node.append(...kids.flat(Infinity).filter((k) => k != null && k !== false && k !== ''));
  return node;
}

// Replace a node's children, skipping empty entries.
export const put = (node, ...kids) => node.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== false && k !== ''));

export function btn(label, onClick, cls = 'btn', more = {}) {
  return el('button', { type: 'button', className: cls, textContent: label, onclick: onClick, ...more });
}

export function pressBtn(label, pressed, onClick, cls = 'btn') {
  const b = btn(label, onClick, cls);
  b.setAttribute('aria-pressed', String(!!pressed));
  return b;
}

// A button that asks for a second tap before doing something that cannot be undone.
export function confirmBtn(label, confirmLabel, onConfirm, cls = 'btn') {
  let armed = false;
  let timer = 0;
  const b = btn(label, null, cls);
  const reset = () => { armed = false; b.textContent = label; b.classList.remove('danger'); };
  b.onclick = () => {
    clearTimeout(timer);
    if (armed) { reset(); onConfirm(); return; }
    armed = true;
    b.textContent = confirmLabel;
    b.classList.add('danger');
    timer = setTimeout(reset, 5000);
  };
  return b;
}

// Sub-tabs held under the header (css/game.css .subtabs): once the page has scrolled past them, a newly picked pane starts at its top.
export function toPaneTop(tabBar, pane) {
  const hud = document.querySelector('.hud')?.offsetHeight ?? 0;
  const over = pane.getBoundingClientRect().top - tabBar.offsetHeight - 12 - hud; // where the tabs would stand if they were not held
  if (over < 0) window.scrollBy(0, over);
}

// Words that explain, folded behind a small "?" (the UI pass, item 13): `lead`, if any, is a short line that always shows (text or a node),
// `text` the rest. For somebody new to the game the words stand open the first time each is met on this phone; from the next visit,
// and for everybody else, they wait behind the "?". What is tapped open stays open while the game runs. `id` tells one from another.
const HELP_KEY = 'realmwalker2.help';
const helpOpen = {};
let newcomer = false;
export const setNewcomer = (yes) => { newcomer = yes; };
function firstTime(id) {
  if (!newcomer) return false;
  try {
    const met = JSON.parse(localStorage.getItem(HELP_KEY) ?? '[]');
    if (met.includes(id)) return false;
    localStorage.setItem(HELP_KEY, JSON.stringify([...met, id]));
  } catch { /* no storage: the words simply stand open this once */ }
  return true;
}
export function explain(id, lead, ...text) {
  helpOpen[id] ??= firstTime(id);
  const more = el('p', { className: 'sub explain-more' }, text);
  const b = btn('?', () => { helpOpen[id] = !helpOpen[id]; show(); }, 'help');
  const node = el('div', { className: 'explain' }, el('div', { className: 'explain-lead' }, lead), b, more);
  function show() {
    more.hidden = !helpOpen[id];
    b.setAttribute('aria-expanded', String(helpOpen[id]));
    b.setAttribute('aria-label', helpOpen[id] ? 'Hide what this is' : 'What is this?');
  }
  show();
  return node;
}

// Write text or an attribute only when it changes: screens are redrawn every second.
export function setText(node, text) { if (node.textContent !== text) node.textContent = text; }

export const num = (n) => Math.round(n).toLocaleString('en-GB');
// A number short enough for a glance: 950, 9,500, 12.4k, 124k, 1.25M.
export function compact(n) {
  const v = Math.round(n);
  if (v < 10000) return num(v);
  if (v < 1e6) return `${Math.round(v / (v < 1e5 ? 100 : 1000)) / (v < 1e5 ? 10 : 1)}k`;
  return `${Math.round(v / 1e4) / 100}M`;
}
export const pct = (p) => `${Math.round(p * 1000) / 10}%`;

// "9 hours 12 minutes", "3 days 4 hours", "45 seconds"
export function duration(seconds, parts = 2) {
  let left = Math.max(0, Math.round(seconds));
  const out = [];
  for (const [name, size] of [['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]]) {
    const n = Math.floor(left / size);
    left -= n * size;
    if (n) out.push(`${n} ${name}${n === 1 ? '' : 's'}`);
    if (out.length === parts) break;
  }
  return out.join(' ') || '0 seconds';
}

// "5 h 12 m", "1:12" (minutes and seconds)
export const shortTime = (seconds) => {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${m} m` : `${m} m`;
};
// A countdown that ticks: "2:14:07", "14:07".
export const countdown = (seconds) => {
  const s = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};
export const clockTime = (seconds) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// The time of day on this device, "6:04 am"; and the day, "Today", "Yesterday" or "Sat 5 Dec".
export const timeOfLine = (ms) => new Date(ms).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', ' ');
export function dayOf(ms, now = Date.now()) {
  const d = new Date(ms), n = new Date(now);
  const start = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(n) - start(d)) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

// A bar: el with a fill whose width follows `fraction`.
export function bar(cls = '') {
  const fill = el('span', { className: 'fill' });
  const node = el('div', { className: 'bar ' + cls, attrs: { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100' } }, fill);
  node.set = (fraction) => {
    const p = Math.max(0, Math.min(1, fraction));
    const w = `${(p * 100).toFixed(2)}%`;
    if (fill.style.width !== w) { fill.style.width = w; node.setAttribute('aria-valuenow', String(Math.round(p * 100))); }
  };
  return node;
}

export const rarityColor = (r) => RARITIES[r]?.color ?? '#b8b8b8';

// The sprite look of a hero in the game: their own look, class, and what they wear (each piece in the family or
// style it was found in).
// Each slot as it is drawn (js/looks.js): a sealed find keeps the slot's old look until it is opened, and a look picked from
// the wardrobe shows over what is worn. `show` null draws only what is worn (a piece's own art, the evolution card).
export function lookOf(hero, gear = hero.gear, show = hero.show) {
  return heroLook({ race: hero.race, build: hero.build, skin: hero.skin, hairStyle: hero.hairStyle, hairColor: hero.hairColor, beard: hero.beard, tail: hero.tail, cls: hero.cls, gear: drawnGear(hero, gear, show) });
}

// A look without the animal at heel (the Beastmaster's wolf), for stages too small for it: the map's walker and the
// chapter scenes, where two people face each other.
export const noPet = (look) => (look.fx?.pet ? { ...look, fx: look.fx.glow ? { ...look.fx, pet: null } : null } : look);
// Sprite pixels from the hero's middle to the far edge of the animal at heel, for a stage wide enough to hold it.
export const PET_REACH = 40;

// The attack the hero plays: the class's own with its signature weapon (from 40), else the one the weapon worn is made
// for, so a new Thief still holding a bow shoots it and a new Berserker swings the sword they have until an axe turns up.
const ATTACK = { sword: 'slash', axe: 'slash', dagger: 'slash', bow: 'shoot', staff: 'spellcast' };
// The weapon as drawn decides it (a sealed find shows the old one; the wardrobe shows only the class's own family).
export function attackOf(hero, cls = hero.cls) {
  const c = CLASSES[cls];
  const w = drawnGear({ ...hero, cls }).weapon;
  if (w && 'sig' in w) return w.sig ? CLASSES[w.sig].attack : ATTACK[w.kind] ?? c.attack;
  if (c.level >= 40 && c.signature?.weapon) return c.attack;
  return ATTACK[w?.kind] ?? c.attack;
}

// One of the campaign's people as drawn: as a hero is, or (Liesl) as the Guild draws the companion they also are.
export const castLook = (person) => (person.companion ? companionLook(COMPANIONS[person.companion], 1) : heroLook(person.look));

// Who walks beside the hero (Phase 4, step 3; doc, The companion slot: "the companion stands beside the hero on the map and
// in every scene"): in a campaign chapter its story companion; otherwise the hired companion along, drawn at their bond
// rank. { look, attack, key }, or null when nobody goes along.
export function partnerOf(save) {
  const hero = save.hero, a = save.activity;
  const d = a.kind === 'run' ? RUN_BY_ID[a.run] : null;
  if (d?.type === 'chapter') {
    const p = d.escort ? castOf(d, d.escort) : null;
    return p ? { look: castLook(p), attack: p.companion ? COMPANIONS[p.companion].attack : CLASSES[p.look.cls].attack, key: `cast:${d.arc}:${d.escort}` } : null;
  }
  const id = companionIn(hero);
  if (!id) return null;
  if (id === 'rival') return { look: rivalLook(hero), attack: CLASSES[rivalClass(hero)].attack, key: 'rival' }; // spared at the Reckoning (Phase 6, step 4)
  const rank = rankOf(hero, id);
  return { look: companionLook(COMPANIONS[id], rank), attack: COMPANIONS[id].attack, key: `${id}:${rank}` };
}

// What the hero wears, as a short key: a sprite is redrawn only when it changes.
export const gearKey = (hero) => [hero.race, hero.build, hero.skin, hero.hairStyle, hero.hairColor, hero.beard, hero.tail, hero.cls,
  ...Object.values(drawnGear(hero)).map((g) => (g ? `${g.rarity}${g.kind}${'sig' in g ? `/${g.sig}` : ''}${g.set ? `:${g.set}` : ''}${g.treasure ?? ''}` : '-'))].join('|');
