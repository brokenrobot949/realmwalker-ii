// The Legacy tab's Bestiary (Phase 7, step 4; data/bestiary.js, js/honours.js): how much of the realm is recorded, six pages to pick
// between with each one's count, and the page picked. What has been met is drawn; what has not says where to look: a place under
// fog, a foe as a dark shape, a boss behind a veil (never drawn, never named, until it is beaten on this save).

import { ZONES, REGIONS, ZONE_BY_ID } from '../../data/zones.js';
import { RUN_BY_ID, BEYOND } from '../../data/dungeons.js';
import { STORIES } from '../../data/stories.js';
import { BOSS_BY_ID } from '../../data/bosses.js';
import { ENCOUNTERS } from '../../data/encounters.js';
import { SETS, SET_SLOTS } from '../../data/sets.js';
import { CLASSES } from '../../data/classes.js';
import { FOES } from '../../data/foes.js';
import { BOOK_PAGES, BOOK_TEXT, BOOK_RUNS, BOOK_FOES, BOOK_BOSSES, BOOK_ENCOUNTERS } from '../../data/bestiary.js';
import { bookCounts, bookPercent, rivalsMet } from '../honours.js';
import { rivalName, rivalKey, nemesisLook } from '../nemesis.js';
import { drawStill, foeLook } from '../sprite.js';
import { foeBitmap, drawnAs } from './foes.js';
import { stillScene } from './scene.js';
import { stillRun } from './run-scene.js';
import { lookArt } from './gear.js';
import { el, put, num } from './dom.js';
import { icon, markOf, markClass } from './icons.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const lc = (name) => name.replace(/^The /, 'the ');
const times = (n) => (n === 1 ? 'once' : `${num(n)} times`);
const regionOf = (zone) => lc(REGIONS.find((r) => r.id === ZONE_BY_ID[zone].region).name);
const ART = 96; // the side of a figure's box, in pixels

// A foe on its own: an LPC figure standing, or one drawn in code. A dragon or another monster is drawn at the heroes' scale
// (js/ui/dragon-px.js, js/ui/monster-px.js), so twice over as the LPC figures are here, in a box as wide as the widest and as
// tall as it needs (css/game.css); one of the people, drawn by its map, fitted to the box in whole pixels.
function foeArt(spec, hidden = false) {
  const px = !spec.lpc && drawnAs(spec) !== 'map';
  const box = el('div', { className: 'book-art' + (spec.lpc ? ' lpc' : px ? ' px' : '') + (hidden ? ' dark' : '') });
  const c = el('canvas', { attrs: { 'aria-hidden': 'true' } });
  box.append(c);
  if (spec.lpc) drawStill(c, foeLook(FOES[spec.lpc]), { anim: 'walk', facing: 'down', scale: 2 }).catch(() => {});
  else {
    const art = foeBitmap(spec), k = px ? 2 : Math.max(1, Math.floor(Math.min((ART - 8) / art.width, (ART - 8) / art.height)));
    c.width = art.width * k;
    c.height = art.height * k;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(art, 0, 0, c.width, c.height);
  }
  return box;
}
const entry = (cls, art, title, ...lines) => el('div', { className: `book-entry ${cls}` }, art,
  el('div', { className: 'book-text' }, title ? el('b', { textContent: title }) : null, lines.filter(Boolean).map((t) => el('p', { textContent: t }))));

const PAGES = {
  places(save) {
    const { zones, runs } = save.book;
    const strip = (scene) => el('div', { className: 'book-strip' }, scene);
    const fog = () => el('div', { className: 'book-strip fog' }, icon('lock', 'icon'));
    return el('div', { className: 'book-list' },
      ZONES.map((z) => (zones[z.id] ? entry('place', strip(stillScene(z.backdrop)), z.name, fill(BOOK_TEXT.zone, { name: zones[z.id] }))
        : entry('place not', fog(), null, fill(BOOK_TEXT.zoneNot, { region: regionOf(z.id) })))),
      BOOK_RUNS.map((id) => {
        const d = RUN_BY_ID[id], r = runs[id];
        if (!r.by) return entry('place not', fog(), null, fill(BOOK_TEXT.runNot, { region: regionOf(d.zone) }));
        const row = entry('place', strip(stillRun(d)), d.name, fill(BOOK_TEXT.run, { name: r.by, times: times(r.n) }));
        row.querySelector('b').prepend(icon(markOf(d), markClass(d)), ' ');
        return row;
      }));
  },
  foes(save) {
    return el('div', { className: 'book-grid' }, BOOK_FOES.map((id) => {
      const [run, trait] = id.split(':'), d = RUN_BY_ID[run], f = save.book.foes[id];
      if (f.by) return entry('tile', foeArt(d.foes[trait]), fill(BOOK_TEXT.foe, { trait, run: lc(d.name) }), fill(BOOK_TEXT.foeMet, { name: f.by, times: f.n ? times(f.n) : 'never' }));
      const deeper = d.id !== BEYOND.id && !d.traits.includes(trait);
      return entry('tile not', foeArt(d.foes[trait], true), null, fill(deeper ? BOOK_TEXT.foeDeeper : BOOK_TEXT.foeNot, { run: lc(d.name), zone: lc(ZONE_BY_ID[d.zone].name) }));
    }));
  },
  bosses(save) {
    const veiled = () => el('div', { className: 'book-art veiled' }, icon('skull', 'icon'));
    const beaten = (d, by) => entry('boss', foeArt(d.boss.foe ?? d.foes[d.traits[0]]), d.boss.name.replace(/^./, (c) => c.toUpperCase()),
      d.type === 'worldboss' ? BOSS_BY_ID[d.bossId].felled : d.blurb, fill(BOOK_TEXT.boss, { name: by }));
    // the later stories' climaxes (step 5): each story once one of its own is beaten, only those beaten, and none counted
    const tales = STORIES.slice(1).map((s) => [s, s.chapters.filter((d) => save.book.tales[d.id])]).filter(([, list]) => list.length);
    return el('div', { className: 'book-list' }, BOOK_BOSSES.map((id) => {
      const d = RUN_BY_ID[id], by = save.book.bosses[id];
      // a chapter not told is only its number, and a rung of the ladder only its zone
      const where = d.type === 'chapter' ? `chapter ${d.chapter} of ${lc(STORIES[0].name)}` : lc(d.type === 'worldboss' ? ZONE_BY_ID[d.zone].name : d.name);
      if (!by) return entry('boss not', veiled(), null, fill(BOOK_TEXT.bossNot, { run: where }));
      return beaten(d, by);
    }), tales.flatMap(([s, list]) => [
      el('h3', { className: 'book-story' }, icon('scroll', 'icon cmark'), ` ${fill(BOOK_TEXT.tales, { story: s.name, n: list.length, all: s.chapters.length })}`),
      ...list.map((d) => beaten(d, save.book.tales[d.id]))]));
  },
  encounters(save) {
    const art = () => el('div', { className: 'book-sign' }, icon('signpost', 'icon'));
    const zoneOf = (id) => ZONE_BY_ID[id.split(':')[0]] ?? null;
    const left = BOOK_ENCOUNTERS.filter((id) => !save.book.met.includes(id));
    // those met, then one row for each place that still has some
    return el('div', { className: 'book-list' },
      save.book.met.map((id) => entry('sign', art(), ENCOUNTERS[id].title, ENCOUNTERS[id].text.match(/^.*?[.!?]["']?(?=\s|$)/)?.[0] ?? ENCOUNTERS[id].text)),
      [null, ...ZONES].map((zone) => {
        const n = left.filter((id) => zoneOf(id) === zone).length;
        return n ? entry('sign not', art(), null, zone ? fill(BOOK_TEXT.metZone, { n, zone: lc(zone.name) }) : fill(BOOK_TEXT.metAny, { n })) : null;
      }));
  },
  rivals(save) {
    const list = rivalsMet(save, rivalName, rivalKey);
    if (!list.length) return el('p', { className: 'hint', textContent: BOOK_TEXT.rivalNone });
    return el('div', { className: 'book-list' }, list.map((r) => {
      const c = el('canvas', { attrs: { 'aria-hidden': 'true' } });
      drawStill(c, nemesisLook(r.key, r.defeats), { anim: 'walk', facing: 'down', scale: 2 }).catch(() => {});
      return entry('boss', el('div', { className: 'book-art lpc' }, c), fill(BOOK_TEXT.rival, { N: r.name, name: r.of }), fill(BOOK_TEXT.ends[r.fate], { name: r.of }));
    }));
  },
  sets(save) {
    const hero = save.hero, kind = CLASSES[hero.cls].style;
    return el('div', { className: 'book-list' }, SETS.map((s) => {
      const found = save.book.sets[s.id], run = lc(RUN_BY_ID[s.run].name);
      const art = el('div', { className: 'book-pieces' }, SET_SLOTS.map((slot) => {
        const c = el('canvas', { attrs: { width: 64, height: 64, 'aria-hidden': 'true' } });
        lookArt(hero, slot, { rarity: 4, kind, sig: null, set: s.id }).then((pic) => {
          if (!pic) return;
          const g = c.getContext('2d'), k = Math.max(1, Math.floor(Math.min(64 / pic.width, 64 / pic.height)));
          g.imageSmoothingEnabled = false;
          g.drawImage(pic, Math.round((64 - pic.width * k) / 2), Math.round((64 - pic.height * k) / 2), pic.width * k, pic.height * k);
          if (found.includes(slot)) return;
          g.globalCompositeOperation = 'source-in'; // not found: its shape alone
          g.fillStyle = '#0d0b08';
          g.fillRect(0, 0, 64, 64);
        });
        return c;
      }));
      return found.length ? entry('set', art, null, fill(BOOK_TEXT.set, { set: s.word, n: found.length })) : entry('set not', art, null, fill(BOOK_TEXT.setNot, { run }));
    }));
  },
};

// The pane: redrawn only when the book, the page or the hero's class (the sets are drawn in their style) has changed.
export function mountBestiary(node) {
  const head = el('div', { className: 'card book-head' });
  const picker = el('div', { className: 'book-pages', attrs: { role: 'group', 'aria-label': 'Pages of the Bestiary' } });
  const body = el('div', {});
  node.append(head, picker, body);
  let page = 'places', key = '', last = null;
  const go = (id) => { page = id; update(last); };
  function update(save) {
    last = save;
    const h = save.hero, k = `${page}|${h.cls}|${h.id}|${h.rival.given}|${h.rival.defeats}|${h.rival.fate}|${save.hall.length}|${JSON.stringify(save.book)}`;
    if (k === key) return;
    key = k;
    const counts = bookCounts(save.book), n = bookPercent(save.book), rivals = rivalsMet(save, rivalName, rivalKey).length;
    const bar = el('div', { className: 'book-bar', attrs: { 'aria-hidden': 'true' } }, el('i'));
    bar.firstChild.style.width = `${n}%`;
    put(head, el('p', { className: 'sub', textContent: BOOK_TEXT.intro }), el('b', { textContent: n === 100 ? BOOK_TEXT.full : fill(BOOK_TEXT.whole, { n }) }), bar);
    put(picker, BOOK_PAGES.map(([id, name]) => el('button', { type: 'button', className: 'book-page', attrs: { 'aria-pressed': String(id === page) }, onclick: () => go(id) },
      el('span', { textContent: name }), el('small', { textContent: counts[id] ? `${counts[id][0]} of ${counts[id][1]}` : `${rivals} met` }))));
    put(body, PAGES[page](save));
  }
  return { update };
}
