// Dev check for the core loop (Phase 1): node tools/check.mjs
// Proves offline progress without waiting overnight. Every check runs time through catchUp in js/game.js, the
// one function the phone calls: once a second while the game is open, and once for the whole gap on opening.
//   1. Overnight: each race and starting class, created at 10 pm and left 8, 9 and 10 hours with the game closed.
//   2. Catch-up time: how long opening the game takes after a night, a day and a month away.
//   3. The same either way: the same seed gives the same hero, and a gap run in one call equals the same gap run a
//      second at a time, over a night and over three days of a player coming and going.
//   4. The save string: a hero after a month of play comes back identical, and carries on identically; junk, a
//      newer version and damaged values are handled.
//   5. A month of play: nothing saved that the save's field list (FIELDS in js/save.js) does not list; the bag and
//      the Chronicle stay in bounds; drops come in every slot and in the rarities questing gives.
//   6. Pacing against the design doc: questing hours to levels 12, 25, 40 and 60 with no bonuses, within 10% (the
//      target Rob agreed for Phase 2).
//   7. The road: every zone's numbers and scene, regions in order, the hero walking on to each new zone, the world
//      map (every zone a spot of its own, far enough apart to tap) and each region's close-up (every zone, run and
//      place a marker far enough apart to tap, every name clear of the others and of the hero; the campaign's chapters too).
//   8. Realmwalker's hard rules (design doc, The simulator and checks): those whose systems exist are checked; the
//      rest are listed with the phase that builds them, so none is forgotten.
//   9. Runs (Phase 3): each dungeon and raid at its target for the typical hero; the approaches paying the same an
//      hour; a run, a raid, a failure, an injury, a rest, a halved rest and Halfling luck caught up in one call equal
//      the same a second at a time; the temple's prices and what it heals; saves from versions 1 and 2 load.
//  10. The campaign (step 4): each chapter's words and people, the chapters open one after another and never again once
//      told, a chapter caught up in one call equals the same a second at a time, careers that follow the story tell all
//      ten chapters and never tell a chapter before it is reached, every kind of Chronicle line survives the save
//      string, and a save from version 3 loads.
// Prints what it found and exits with an error if any check fails. The careers, gold, gear, dungeons and the model of
// class forks are in tools/simulate.mjs; both use the same player (tools/play.mjs).

import { readFileSync } from 'node:fs';
import { exportSave, importSave, migrate, unlisted, toStored, SAVE_VERSION } from '../js/save.js';
import { startQuest, startRun, startRest, tithe, halveRest, runBlocked, seenEnding } from '../js/actions.js';
import { catchUp, act } from '../js/game.js';
import { xpToNext, CHRONICLE_MAX, BAG_SIZE, SESSION } from '../js/rules.js';
import { awayStory } from '../js/chronicle.js';
import { RACES } from '../data/races.js';
import { START_CLASSES } from '../data/heroes.js';
import { ZONES, ZONE_BY_ID, REGIONS } from '../data/zones.js';
import { MAP_W, MAP_H, SPOTS, PLACES, REGION_MAP, RUN_SPOTS, CLOSE_UPS } from '../data/map.js';
import { SLOTS, RARITIES } from '../data/items.js';
import { RARITY_WEIGHTS } from '../data/loot.js';
import { RUNS, RUN_BY_ID, CHAPTERS } from '../data/dungeons.js';
import { CAST, CAMPAIGN } from '../data/campaign.js';
import { RACE_BONUS } from '../data/heroes.js';
import { BLESSINGS, FLOOR, REST_ONE, REST_BOTH, APPROACH_IDS, APPROACHES, TITHE, injuryMult, restSeconds, bossLabel, runPower, clearChance, healPrice, halving,
  bestZone, runSeconds, chapterState, campaignDone, nextChapter } from '../js/runs.js';
import { HOUR, NIGHT, fresh, play, visitsEvery } from './play.mjs';
import { PACING_MARKS, pacing, gearSurvey, typicalOdds, runTarget, RUN_SLACK, runnerCareer, typicalHourly } from './simulate.mjs';

let failures = 0;
function check(ok, what) {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${what}`);
  if (!ok) failures += 1;
}
const same = (a, b) => JSON.stringify(toStored(a)) === JSON.stringify(toStored(b));
const fmt = (n) => n.toLocaleString('en-GB');
const pad = (s, n) => String(s).padEnd(n);
const lpad = (s, n) => String(s).padStart(n);
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

const timed = (fn) => { const t = performance.now(); const out = fn(); return [out, performance.now() - t]; };

// ---------------------------------------------------------------------------------------------------------------
console.log('\n1. Overnight: a fresh hero, the game closed straight after creating them at 10 pm');
const races = Object.keys(RACES), classes = Object.keys(START_CLASSES);
const night = [];
for (const race of races) for (const cls of classes) {
  const out = {};
  for (const hours of [8, 9, 10]) {
    const save = fresh(race, cls, races.indexOf(race) * 10 + classes.indexOf(cls) + 1);
    const [r, ms] = timed(() => catchUp(save, NIGHT + hours * HOUR));
    out[hours] = { save, r, ms };
  }
  night.push({ race, cls, ...out });
}
console.log(`  ${pad('Hero', 22)}${lpad('Level', 6)}${lpad('Gold', 7)}${lpad('Finds', 7)}${lpad('Worn', 6)}  Where they camped`);
for (const n of night) {
  const s = n[9].save, h = s.hero;
  const worn = n[9].r.events.filter((e) => e.type === 'drop' && e.worn).length;
  console.log(`  ${pad(`${RACES[n.race].name} ${n.cls}`, 22)}${lpad(h.level, 6)}${lpad(fmt(h.gold), 7)}${lpad(h.stats.found, 7)}${lpad(worn, 6)}  ${ZONE_BY_ID[s.activity.zone].name}`);
}
check(night.every((n) => n[8].save.hero.level >= 5), 'every hero levels overnight: level 5 or more after 8 hours (the hero starts at 1)');
check(night.every((n) => n[8].save.activity.kind === 'camp' && n[8].save.hero.stats.questSeconds === SESSION),
  'the session ends after 8 hours, and the hero makes camp');
check(night.every((n) => n[9].save.hero.level === n[8].save.hero.level && n[10].save.hero.gold === n[8].save.hero.gold),
  '9 and 10 hours away give the same as 8 (the 8-hour session cap)');
check(night.every((n) => n[9].save.activity.zone === 'thornwood'), 'every hero moved on to Thornwood Edge by themselves at level 5');
const plain = night.find((n) => n.race === 'dwarf' && n.cls === 'squire');
const human = night.find((n) => n.race === 'human' && n.cls === 'squire');
console.log(`  A hero with no bonuses (Dwarf Squire) after 8, 9, 10 hours: level ${[8, 9, 10].map((h) => plain[h].save.hero.level).join(', ')}; gold ${[8, 9, 10].map((h) => fmt(plain[h].save.hero.gold)).join(', ')}`);
console.log(`  A Human (+10% XP) after 9 hours: level ${human[9].save.hero.level}, ${fmt(human[9].save.hero.gold)} gold`);
const story = awayStory(plain[9].save, plain[9].r.events, plain[9].r.written);
check(story.moments.length >= 3 && story.tally.to === plain[9].save.hero.level, `"While you were away" tells the night in ${story.moments.length} moments, with the levels gained`);

// ---------------------------------------------------------------------------------------------------------------
console.log('\n2. Catch-up time when the game opens (the whole gap in one call, as on the phone)');
const nightMs = night.map((n) => n[9].ms);
console.log(`  After 9 hours away: median ${median(nightMs).toFixed(1)} ms, slowest ${Math.max(...nightMs).toFixed(1)} ms (18 heroes)`);
{
  const day = fresh('human', 'squire');
  const [, dayMs] = timed(() => catchUp(day, NIGHT + 24 * HOUR));
  const month = fresh('elf', 'apprentice');
  const [, monthMs] = timed(() => catchUp(month, NIGHT + 30 * 24 * HOUR));
  console.log(`  After a day away: ${dayMs.toFixed(1)} ms. After a month away: ${monthMs.toFixed(1)} ms.`);
  check(Math.max(...nightMs, dayMs, monthMs) < 250, 'every catch-up takes under a quarter of a second');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n3. The same either way');
{
  const a = fresh('tiefling', 'scout', 99), b = fresh('tiefling', 'scout', 99);
  catchUp(a, NIGHT + 9 * HOUR); catchUp(b, NIGHT + 9 * HOUR);
  check(same(a, b), 'the same seed and the same choices give the same hero');

  for (const [race, cls] of [['dwarf', 'squire'], ['halfling', 'apprentice']]) {
    const jump = fresh(race, cls, 4242), ticks = fresh(race, cls, 4242);
    catchUp(jump, NIGHT + 9 * HOUR);
    for (let s = 1; s <= 9 * 3600; s++) catchUp(ticks, NIGHT + s * 1000);
    check(same(jump, ticks), `a night in one call equals the same night a second at a time (${RACES[race].name} ${cls}, 32,400 calls)`);
  }

  // Three days of a player coming and going at uneven times; each gap run in one call, or a second at a time.
  let x = 12345;
  const rand = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  const visits = [];
  for (let t = NIGHT; t < NIGHT + 72 * HOUR;) { t += Math.floor(1000 + rand() * 6 * HOUR); visits.push(t); }
  const one = fresh('orc', 'squire', 555), many = fresh('orc', 'squire', 555);
  play(one, visits);
  play(many, visits, { step: (s, t) => { while (s.clock + 1000 <= t) catchUp(s, s.clock + 1000); return catchUp(s, t); } });
  check(same(one, many), `three days of ${visits.length} visits at uneven times: one call per gap equals a second at a time`);

  // Level 60, where two zones open at once: the hero walks on to the Unmade Country and the Ossuary is told as opening.
  const road = fresh('elf', 'scout', 6060);
  while (road.hero.level < 59) {
    catchUp(road, road.clock + HOUR);
    if (road.activity.kind === 'camp') act(road, startQuest(road, road.activity.zone));
  }
  act(road, startQuest(road, road.activity.zone));
  const jump = structuredClone(road), ticks = structuredClone(road);
  catchUp(jump, jump.clock + SESSION * 1000);
  for (let t = 1; t <= SESSION; t++) catchUp(ticks, road.clock + t * 1000);
  check(jump.hero.level >= 60 && same(jump, ticks), `crossing level 60 in one call equals the same 8 hours a second at a time (level ${road.hero.level} to ${jump.hero.level})`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n4. The save string');
const career = fresh('human', 'apprentice', 2026);
const questingEvents = new Set(); // every kind of event the month's catching up returned (for the hard rules, 8)
play(career, visitsEvery(NIGHT, 12, 60), { onVisit: (r) => r.events.forEach((e) => questingEvents.add(e.type)) }); // a month, checked morning and evening
{
  const text = exportSave(career);
  const back = importSave(text);
  check(same(career, back), `a hero after a month (level ${career.hero.level}, ${fmt(career.hero.gold)} gold, ${career.chronicle.length} Chronicle lines) comes back identical from a ${fmt(text.length)}-character save string`);
  check(same(career, importSave(`  ${text.slice(0, 50)}\n${text.slice(50)}  `)), 'spaces and line breaks picked up while copying do no harm');
  const later = NIGHT + 31 * 24 * HOUR;
  const c2 = structuredClone(career);
  catchUp(c2, later); catchUp(back, later);
  check(same(c2, back), 'the loaded hero carries on exactly as the original would (the dice carry over)');
  check(same(career, migrate(JSON.parse(JSON.stringify(toStored(career))))), 'a stored save loads back identical');
  const throws = (fn) => { try { fn(); return ''; } catch (e) { return e.message; } };
  const junk = throws(() => importSave('hello'));
  check(junk.startsWith('That does not look like'), `junk is refused in plain words: "${junk}"`);
  const damaged = throws(() => importSave(text.slice(0, 200)));
  check(damaged.length > 0, `a cut-off string is refused: "${damaged}"`);
  const newer = throws(() => importSave(exportSave({ ...career, version: SAVE_VERSION + 1 })));
  check(newer.includes('newer version'), `a save from a newer version is refused: "${newer}"`);
  const bad = JSON.parse(JSON.stringify(toStored(career)));
  bad.hero.level = -5; bad.hero.gold = 'lots'; bad.hero.gear.helm = { ...bad.hero.gear.weapon }; delete bad.hero.stats; bad.extra = 1;
  const fixed = migrate(bad);
  check(fixed.hero.level === 1 && fixed.hero.gold === 0 && fixed.hero.gear.helm === null && fixed.hero.stats.found === 0 && !('extra' in fixed),
    'damaged values are put back to safe ones, missing fields filled in, unknown ones dropped');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n5. A month of play, checked morning and evening');
{
  const h = career.hero;
  const stray = unlisted(toStored(career));
  check(stray.length === 0, `every saved field is listed in FIELDS${stray.length ? `: unlisted ${stray.slice(0, 5).join(', ')}` : ''}`);
  check(h.bag.length <= BAG_SIZE, `the bag stays within ${BAG_SIZE} (${h.bag.length})`);
  check(career.chronicle.length <= CHRONICLE_MAX, `the Chronicle stays within ${CHRONICLE_MAX} lines (${career.chronicle.length}, ${career.chronicle.filter((l) => l.hl).length} highlights)`);
  check(h.xp < xpToNext(h.level), 'XP into the level is below what the level needs');
  // drops across many heroes and a month each
  const slots = new Set(), rarities = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const s = fresh(races[seed % races.length], classes[seed % classes.length], seed * 31);
    play(s, visitsEvery(NIGHT, 12, 60));
    for (const l of s.chronicle) if (l.r != null) rarities.add(l.r);
    for (const i of [...Object.values(s.hero.gear), ...s.hero.bag]) if (i) { slots.add(i.slot); rarities.add(i.rarity); }
  }
  check(SLOTS.every((sl) => slots.has(sl.id)), `pieces drop in all seven slots (${[...slots].join(', ')})`);
  const canDrop = RARITIES.map((_, r) => [1, 2, 3, 4, 5].some((t) => RARITY_WEIGHTS(t)[r] > 0));
  check(canDrop.every((can, r) => !can || rarities.has(r)), `every rarity questing can give has dropped: ${[...rarities].sort().map((r) => RARITIES[r].name).join(', ')} (Mythic comes only from the Forgotten Beyond)`);
  console.log(`  The month's hero: level ${h.level} in ${ZONE_BY_ID[career.activity.zone].name}, ${fmt(h.stats.gold)} gold earned, ${h.stats.found} finds, ${h.stats.sessions} sessions`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n6. Pacing (the agreed target, from the design doc: questing alone, no bonuses, levels 12, 25, 40 and 60 after about 16, 35, 74 and 143 hours, within 10%)');
{
  const { reached, save } = pacing(); // sessions back to back (tools/simulate.mjs), so the clock counts questing hours
  for (const [level, target] of PACING_MARKS) {
    const got = reached[level];
    check(got != null && Math.abs(got - target) / target <= 0.1, `level ${level} after ${got?.toFixed(1)} questing hours (doc: about ${target})`);
  }
  console.log(`  Other marks: level 5 at ${reached[5].toFixed(1)} h, 18 at ${reached[18].toFixed(1)} h, 30 at ${reached[30].toFixed(1)} h, 50 at ${reached[50].toFixed(1)} h.`);
  // the same hero, with a player who checks in morning and evening (two 8-hour sessions a day)
  const p = fresh('dwarf', 'squire', 77);
  const day = {};
  for (let v = 1; v <= 40 && !day[60]; v++) {
    play(p, [NIGHT + v * 12 * HOUR]);
    for (const L of [12, 25, 40, 60]) if (!day[L] && p.hero.level >= L) day[L] = Math.ceil(v / 2);
  }
  console.log(`  Checked morning and evening (16 hours of questing a day): level 12 by day ${day[12]}, 25 by day ${day[25]}, 40 by day ${day[40]}, 60 by day ${day[60]}.`);
  // Past 60 (doc, Pacing): each level costs more, ramping up as Realmwalker's did, so a month of morning and evening
  // play reaches about level 100.
  const plain = (L) => Math.round(100 * Math.pow(L, 1.9));
  const ramp = [[70, 1.075], [80, 1.15], [90, 1.439], [100, 1.755]];
  check(Array.from({ length: 60 }, (_, i) => i + 1).every((L) => xpToNext(L) === plain(L)) &&
    ramp.every(([L, m]) => Math.abs(xpToNext(L) / plain(L) - m) < 0.001),
    'levels 1 to 60 cost what they always did; past 60 each level costs more, as in Realmwalker (1.075 times at 70, 1.15 at 80, 1.44 at 90, 1.76 at 100)');
  const month = fresh('dwarf', 'squire', 77);
  play(month, visitsEvery(NIGHT, 12, 60));
  check(Math.abs(month.hero.level - 100) <= 5, `a month of morning and evening play reaches level ${month.hero.level} (doc: about 100)`);
  check(save.hero.seen.join() === ZONES.filter((z) => z.moveOn !== false).map((z) => z.id).join(),
    'the hero walked on to every zone by themselves, in order, and never to the Gilded Ossuary');
  check(save.activity.zone === 'unmade_country' && save.chronicle.some((l) => l.text.includes('the Gilded Ossuary opened')),
    'at level 60 the hero went on to the Unmade Country, and the Chronicle told that the Ossuary had opened');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n7. The road: zones and regions');
{
  const walk = ZONES.filter((z) => z.moveOn !== false);
  check(ZONES.every((z) => z.moveOn === false || z.goldPerHour * 20 === z.xpPerHour),
    'gold is one twentieth of XP in every zone (doc, Economy), except the Gilded Ossuary, the best gold and worst XP');
  check(walk.every((z, i) => i === 0 || (z.level > walk[i - 1].level && z.xpPerHour > walk[i - 1].xpPerHour && z.tier >= walk[i - 1].tier && z.dropChance >= walk[i - 1].dropChance)),
    'each zone the hero walks on to opens later and pays more XP, with drops at least as good, than the one before');
  const firsts = REGIONS.map((r) => Math.min(...ZONES.filter((z) => z.region === r.id).map((z) => z.level)));
  check(ZONES.every((z) => REGIONS.some((r) => r.id === z.region)) && firsts.every((l, i) => i === 0 || l > firsts[i - 1]),
    `every zone is in a region, and the regions open in order (levels ${firsts.join(', ')}; doc: 1, 30, 42, 52)`);
  const css = readFileSync(new URL('../css/backdrops.css', import.meta.url), 'utf8');
  const undrawn = ZONES.filter((z) => !css.includes(`.scene[data-bg='${z.backdrop}'] .bd::before {`)).map((z) => z.name);
  check(!undrawn.length && new Set(ZONES.map((z) => z.backdrop)).size === ZONES.length,
    `every zone has a scene of its own, drawn in css/backdrops.css${undrawn.length ? `: missing ${undrawn.join(', ')}` : ''}`);
  // The world map (data/map.js, Phase 3): every zone and place has a spot on the parchment, far enough from the others
  // for a fingertip (44 map units is 45 pixels or more on a 375-pixel phone), every run its small mark, and every region
  // its outline.
  const spots = [...ZONES.map((z) => ({ name: z.name, ...SPOTS[z.id] })), ...PLACES];
  const missing = [...ZONES.filter((z) => !SPOTS[z.id]), ...RUNS.filter((d) => !RUN_SPOTS[d.id])].map((z) => z.name);
  const outside = spots.filter((s) => !(s.x >= 22 && s.x <= MAP_W - 22 && s.y >= 22 && s.y <= MAP_H - 22)).map((s) => s.name);
  let closest = Infinity, pair = '';
  spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d < closest) { closest = d; pair = `${a.name} and ${b.name}`; }
  }));
  check(!missing.length && !outside.length && closest >= 44,
    `every zone, the town and the keep have a spot on the world map, inside its edge, at least 44 units apart (closest: ${pair}, ${closest.toFixed(0)}), and every run its mark${missing.length ? `; no spot: ${missing.join(', ')}` : ''}${outside.length ? `; too near the edge: ${outside.join(', ')}` : ''}`);
  // Each region's close-up (step 3, Rob's option C): every zone, run and place of the region a marker, inside the edge,
  // at least 44 units from every other (a fingertip), every name (a run's with its chance) clear of every other name
  // and marker and of the hero standing on any zone or run. Names are measured roughly: 5.3 units a letter.
  const CH = 5.3, box = (x0, x1, y0, y1, who) => ({ x0, x1, y0, y1, who });
  const hit = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  const plain = (n) => n.replace(/^The /, '');
  const split = (n) => (n.length <= 14 ? [n] : (() => { const w = n.split(' '); let best = null; for (let i = 1; i < w.length; i++) { const l = [w.slice(0, i).join(' '), w.slice(i).join(' ')]; const m = Math.max(...l.map((x) => x.length)); if (!best || m < best.m) best = { m, l }; } return best.l; })());
  const closeOut = [];
  let closeNear = Infinity, closePair = '';
  for (const r of REGIONS) {
    const c = CLOSE_UPS[r.id];
    if (!c) { closeOut.push(`${r.name} has no close-up`); continue; }
    const marks = [], names = [], heroes = [];
    for (const z of ZONES.filter((x) => x.region === r.id)) {
      const s = c.spots[z.id];
      if (!s) { closeOut.push(`${z.name} not in its close-up`); continue; }
      const w = plain(z.name).length * CH + 6, side = s.label ?? 'below';
      marks.push({ name: z.name, x: s.x, y: s.y, b: box(s.x - 12, s.x + 12, s.y - 12, s.y + 12, z.name) });
      names.push(side === 'below' ? box(s.x - w / 2, s.x + w / 2, s.y + 13, s.y + 25, z.name) : side === 'right' ? box(s.x + 13, s.x + 13 + w, s.y - 6, s.y + 6, z.name) : box(s.x - 13 - w, s.x - 13, s.y - 6, s.y + 6, z.name));
      heroes.push(box(s.x - 15, s.x + 15, s.y - 58, s.y, `the hero on ${z.name}`));
    }
    for (const d of RUNS.filter((x) => x.type !== 'chapter' && ZONE_BY_ID[x.zone].region === r.id && c.spots[x.zone] && Object.keys(c.runs).length)) {
      const s = c.runs[d.id];
      if (!s) { closeOut.push(`${d.name} not in its close-up`); continue; }
      const lines = split(plain(d.name)); lines[lines.length - 1] += ' 00%';
      const w = Math.max(...lines.map((l) => l.length)) * CH + 6, h = lines.length * 11 + 2, side = s.label ?? 'below';
      marks.push({ name: d.name, x: s.x, y: s.y, b: box(s.x - 12, s.x + 12, s.y - 15, s.y + 10, d.name) });
      names.push(side === 'below' ? box(s.x - w / 2, s.x + w / 2, s.y + 12, s.y + 12 + h, d.name) : side === 'right' ? box(s.x + 14, s.x + 14 + w, s.y - h / 2 - 2, s.y + h / 2 - 2, d.name) : box(s.x - 14 - w, s.x - 14, s.y - h / 2 - 2, s.y + h / 2 - 2, d.name));
      heroes.push(box(s.x - 15, s.x + 15, s.y - 58, s.y, `the hero at ${d.name}`));
    }
    for (const pl of PLACES.filter((p) => c.places[p.id])) {
      const s = c.places[pl.id], w = pl.name.length * CH + 6;
      marks.push({ name: pl.name, x: s.x, y: s.y, b: box(s.x - 15, s.x + 15, s.y - 15, s.y + 10, pl.name) });
      names.push(box(s.x - w / 2, s.x + w / 2, s.y + 12, s.y + 24, pl.name));
    }
    for (const m of marks) if (!(m.x >= 22 && m.x <= MAP_W - 22 && m.y >= 22 && m.y <= c.h - 16)) closeOut.push(`${m.name} too near the edge`);
    marks.forEach((a, i) => marks.slice(i + 1).forEach((b) => { const dd = Math.hypot(a.x - b.x, a.y - b.y); if (dd < closeNear) { closeNear = dd; closePair = `${a.name} and ${b.name}`; } }));
    names.forEach((n, i) => {
      for (const o of names.slice(i + 1)) if (hit(n, o)) closeOut.push(`the names of ${n.who} and ${o.who} overlap`);
      for (const m of marks) if (m.name !== n.who && hit(n, m.b)) closeOut.push(`the name of ${n.who} covers ${m.name}`);
      for (const hh of heroes) if (!hh.who.endsWith(n.who) && hit(n, hh)) closeOut.push(`the name of ${n.who} is under ${hh.who}`);
      if (n.x0 < 3 || n.x1 > MAP_W - 3 || n.y1 > c.h - 3) closeOut.push(`the name of ${n.who} runs off the edge`);
    });
    // The campaign's chapters (step 4): a scroll with "Chapter 3" and the chance beside it. Only the next chapter is
    // ever shown, so each is held to everything above, never to the other chapters.
    for (const d of CHAPTERS.filter((x) => ZONE_BY_ID[x.zone].region === r.id)) {
      const s = c.chapters?.[d.id];
      if (!s) { closeOut.push(`${d.name} not in its close-up`); continue; }
      const w = `Chapter ${d.chapter} 00%`.length * CH + 6, h = 13, side = s.label ?? 'below';
      const mb = box(s.x - 12, s.x + 12, s.y - 15, s.y + 12, d.name);
      const n = side === 'below' ? box(s.x - w / 2, s.x + w / 2, s.y + 12, s.y + 12 + h, d.name) : side === 'right' ? box(s.x + 14, s.x + 14 + w, s.y - h / 2 - 2, s.y + h / 2 - 2, d.name) : box(s.x - 14 - w, s.x - 14, s.y - h / 2 - 2, s.y + h / 2 - 2, d.name);
      const me = box(s.x - 15, s.x + 15, s.y - 58, s.y, `the hero at ${d.name}`);
      if (!(s.x >= 22 && s.x <= MAP_W - 22 && s.y >= 22 && s.y <= c.h - 16)) closeOut.push(`${d.name} too near the edge`);
      for (const m of marks) {
        const dd = Math.hypot(m.x - s.x, m.y - s.y);
        if (dd < closeNear) { closeNear = dd; closePair = `${m.name} and ${d.name}`; }
        if (hit(n, m.b)) closeOut.push(`the name of ${d.name} covers ${m.name}`);
      }
      for (const o of names) {
        if (hit(n, o)) closeOut.push(`the names of ${d.name} and ${o.who} overlap`);
        if (hit(o, mb)) closeOut.push(`the name of ${o.who} covers ${d.name}`);
        if (hit(o, me)) closeOut.push(`the name of ${o.who} is under the hero at ${d.name}`);
      }
      for (const hh of heroes) if (hit(n, hh)) closeOut.push(`the name of ${d.name} is under ${hh.who}`);
      if (n.x0 < 3 || n.x1 > MAP_W - 3 || n.y1 > c.h - 3) closeOut.push(`the name of ${d.name} runs off the edge`);
    }
  }
  check(!closeOut.length && closeNear >= 44,
    `every region has a close-up with every zone, dungeon, raid, chapter and place a marker inside its edge, at least 44 units apart (closest: ${closePair}, ${closeNear.toFixed(0)}), every name clear of the rest and of the hero${closeOut.length ? `; ${closeOut.slice(0, 3).join('; ')}` : ''}`);
  check(REGIONS.every((r) => REGION_MAP[r.id]?.area && REGION_MAP[r.id].title && REGION_MAP[r.id].lock) &&
    ZONES.every((z) => !SPOTS[z.id]?.spur || (SPOTS[SPOTS[z.id].spur] && !SPOTS[SPOTS[z.id].spur].spur)),
    'every region has its outline, name and padlock on the map, and every spur leaves from a zone on the road');
  check(ZONES.every((z) => z.tasks.length >= 5 && z.moments.length >= 2 && z.arrive.includes('{name}')),
    'every zone has its tasks, its story moments and its arrival line');
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n8. Realmwalker\'s hard rules (design doc, The simulator and checks)');
{
  // Questing never injures on its own: everything catching up returned over a month of play is one of these.
  const SAFE = ['pay', 'level', 'drop', 'moment', 'arrive', 'moveOn', 'zoneOpens', 'sessionEnd'];
  const odd = [...questingEvents].filter((t) => !SAFE.includes(t));
  check(!odd.length && career.hero.injuries === 0 && career.hero.stats.hurt === 0,
    `questing never injures on its own: a month of questing returned only ${[...questingEvents].join(', ')}${odd.length ? `; unexpected: ${odd.join(', ')}` : ''}`);

  // Unbeaten bosses are never named: heroes who run dungeons twice a day for a month; every line the game writes
  // (the Chronicle and "While you were away") names a boss only once that boss has been beaten on the save, and
  // until then the game calls it by its veil.
  let lines = 0, named = 0, veiled = 0;
  const early = [];
  for (const [race, cls, sd, campaign] of [['halfling', 'scout', 1, false], ['human', 'apprentice', 2, true], ['dwarf', 'squire', 3, false], ['orc', 'scout', 4, true]]) {
    runnerCareer(race, cls, sd, {
      days: 30,
      campaign,
      onVisit(save, r) {
        const texts = [...r.written.map((w) => w.line.text), ...(r.action ? [] : awayStory(save, r.events, r.written).moments.map((m) => m.text))];
        const beatenNow = new Set(save.beaten);
        // a boss beaten in this very gap may be named in the lines from its fall on
        const fellAt = Object.fromEntries(r.events.filter((e) => e.type === 'runEnd' && e.first).map((e) => [e.run, e.at]));
        for (const d of RUNS) {
          const ok = (t, at) => !t.includes(d.boss.name) || (beatenNow.has(d.id) && (fellAt[d.id] == null || at >= fellAt[d.id]));
          for (const w of r.written) if (!ok(w.line.text, w.line.at)) early.push(w.line.text);
          if (!r.action) for (const m of awayStory(save, r.events, r.written).moments) if (!ok(m.text, m.at)) early.push(m.text);
          if (!beatenNow.has(d.id) && bossLabel(save, d) !== d.boss.veil) early.push(`label: ${bossLabel(save, d)}`);
        }
        lines += texts.length;
        named += texts.filter((t) => RUNS.some((d) => t.includes(d.boss.name))).length;
        veiled += texts.filter((t) => RUNS.some((d) => t.includes(d.boss.veil))).length;
      },
    });
  }
  check(!early.length && named > 0 && veiled > 0 && RUNS.every((d) => !d.boss.veil.includes(d.boss.name)),
    `unbeaten bosses are never named: four heroes, a month of dungeons, raids and (two of them) the campaign, ${fmt(lines)} lines told, ${named} naming a beaten boss and ${veiled} a veiled one${early.length ? `; named too soon: ${early[0]}` : ''}`);

  // Reductions stop at half: every race and starting class, every blessing and approach, power from none to a hundred
  // times what a run needs; every rest, as it is and halved by the temple (begun now or part done).
  let lowInjury = Infinity, lowRest = Infinity;
  for (const race of Object.keys(RACE_BONUS)) for (const cls of Object.keys(START_CLASSES)) for (const d of RUNS) {
    const hero = { race, cls, level: 1, gear: {} };
    for (const power of [1, d.difficulty, d.difficulty * 3, d.difficulty * 100]) for (const b of [null, ...BLESSINGS]) for (const ap of APPROACH_IDS) lowInjury = Math.min(lowInjury, injuryMult(hero, d, power, b, ap));
    for (const injuries of [1, 2]) {
      const base = injuries === 2 ? REST_BOTH : REST_ONE, h = { ...hero, injuries };
      lowRest = Math.min(lowRest, restSeconds(h, injuries) / base);
      for (const done of [0, 0.25, 0.5, 0.75]) {
        const whole = restSeconds(h, injuries), half = halving(h, { kind: 'rest', restFor: whole, elapsed: Math.round(whole * done) });
        if (half) lowRest = Math.min(lowRest, half.restFor / base);
      }
      const fresh = halving(h, { kind: 'quest' });
      if (fresh) lowRest = Math.min(lowRest, fresh.restFor / base);
    }
  }
  check(lowInjury >= FLOOR && lowRest >= FLOOR,
    `reductions stop at half: the lowest injury chance is ${lowInjury.toFixed(2)} of its base (a Dwarf Squire going in Cautious, far stronger than the run, blessed with mending), the shortest rest ${lowRest.toFixed(2)} of its length (halved at the temple)`);

  // The rest wait for the systems they guard. Each becomes a check when its phase builds that system.
  for (const [rule, phase] of [
    ['Arena gold can never pay for temple healing', 'Phase 6 (the Arena; the temple comes in Phase 3)'],
    ['only rebirth boons carry power across rebirths', 'Phase 7 (rebirth)'],
  ]) console.log(`  wait  ${rule}: checked from ${phase}`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n9. Runs (Phase 3): the dungeons and raids, the approaches, injuries, rest and the temple');
{
  // Each dungeon and raid at its target for the typical hero at its level (Rob's Phase 3 decisions; tools/simulate.mjs).
  const gear = gearSurvey();
  for (const d of RUNS) {
    const got = typicalOdds(gear, d), want = runTarget(d);
    check(Math.abs(got - want) <= RUN_SLACK, `${d.name} (${d.type}, level ${d.level}): ${(got * 100).toFixed(1)}% to clear for a typical hero at its level (target ${Math.round(want * 100)}%, within ${RUN_SLACK * 100} points)`);
  }
  // The approaches pay the same an hour, rest included (doc, The approach setting), with less loot going in Cautious
  // and more going in Bold, as the doc's table has it.
  {
    let widest = 0, at = '';
    const wrong = [];
    for (const d of RUNS) {
      const steady = typicalHourly(gear, d, 'steady').perHour;
      for (const id of ['cautious', 'bold']) {
        const off = typicalHourly(gear, d, id).perHour / steady - 1;
        if (Math.abs(off) > Math.abs(widest)) { widest = off; at = `${APPROACHES[id].name} in ${d.name}`; }
      }
      if (!(d.loot.cautious < 1 && d.loot.bold > 1)) wrong.push(d.name);
    }
    check(Math.abs(widest) <= 0.03 && !wrong.length,
      `every run pays the same an hour going in Cautious, Steady or Bold once rest is counted, within 3% (widest: ${at}, ${(widest * 100).toFixed(1)}%); Cautious always brings less loot, Bold more${wrong.length ? `; not so in ${wrong.join(', ')}` : ''}`);
  }

  // A hero of `level` in plain starting gear, sent into a run. `injuries` already carried.
  const runner = (race, cls, seed, id, level, injuries = 0) => {
    const save = fresh(race, cls, seed);
    save.hero.level = level;
    save.hero.injuries = injuries;
    act(save, startRun(save, id));
    return save;
  };
  // One go against a second at a time, over nine hours: the run, then a rest if badly hurt, then questing, then camp.
  const both = (save) => {
    const jump = structuredClone(save), ticks = structuredClone(save);
    const r = catchUp(jump, save.clock + 9 * HOUR);
    for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, save.clock + t * 1000);
    return { same: same(jump, ticks), events: r.events, jump };
  };
  // A clear: a strong hero in the Drowned Chapel.
  {
    const save = runner('elf', 'apprentice', 11, 'drowned_chapel', 30);
    const { same: ok, events } = both(save);
    const end = events.find((e) => e.type === 'runEnd');
    check(ok && end?.cleared && events.some((e) => e.type === 'questOn') && events.at(-1).type === 'sessionEnd',
      `a cleared run, then questing for the rest of the eight hours, then camp: one call equals a second at a time (${events.filter((e) => e.type === 'room').length} rooms, the boss, ${events.filter((e) => e.type === 'drop').length} finds)`);
  }
  // A failure, a second injury and the rest it forces: a weak hero already hurt, in the Cinder Maw.
  {
    let found = null;
    for (let seed = 1; seed < 200 && !found; seed++) {
      const save = runner('human', 'squire', seed, 'cinder_maw', 28, 1);
      const probe = structuredClone(save);
      const r = catchUp(probe, probe.clock + 9 * HOUR);
      if (r.events.some((e) => e.type === 'restStart' && e.forced)) found = save;
    }
    const { same: ok, events, jump } = found ? both(found) : { same: false, events: [] };
    const healed = events.find((e) => e.type === 'healed');
    check(ok && healed && jump.hero.injuries === 0,
      `a failed run, a second injury, six hours of rest, then questing: one call equals a second at a time, and the hero is whole again`);
  }
  // Halfling luck: a failed room rolled again.
  {
    let found = null;
    for (let seed = 1; seed < 400 && !found; seed++) {
      const save = runner('halfling', 'scout', seed, 'gallows_hill', 12);
      const probe = structuredClone(save);
      if (catchUp(probe, probe.clock + 2 * HOUR).events.some((e) => e.type === 'luck' && e.saved)) found = save;
    }
    const { same: ok, events } = found ? both(found) : { same: false, events: [] };
    check(ok && events.filter((e) => e.type === 'luck').length === 1, 'Halfling luck saves a failed room once a run: one call equals a second at a time');
  }
  // A raid, gone into Bold: the Sunken Court for a hero at its level, over ten hours.
  {
    const save = runner('orc', 'apprentice', 9, 'sunken_court', 20);
    const bold = fresh('orc', 'apprentice', 9);
    bold.hero.level = 20;
    act(bold, startRun(bold, 'sunken_court', 'bold'));
    const jump = structuredClone(bold), ticks = structuredClone(bold);
    const r = catchUp(jump, bold.clock + 10 * HOUR);
    for (let t = 1; t <= 10 * 3600; t++) catchUp(ticks, bold.clock + t * 1000);
    const end = r.events.find((e) => e.type === 'runEnd');
    check(same(jump, ticks) && end && bold.activity.approach === 'bold' && bold.approach === 'bold' &&
      Math.abs(bold.activity.share * (RUN_BY_ID.sunken_court.rooms.length + 2) - runSeconds(RUN_BY_ID.sunken_court, bold.activity.power, 'bold')) < 1 &&
      runSeconds(RUN_BY_ID.sunken_court, save.activity.power, 'bold') < runSeconds(RUN_BY_ID.sunken_court, save.activity.power),
      `a raid gone into Bold (the Sunken Court, ${end?.cleared ? 'cleared' : 'failed'}): one call equals a second at a time, it runs shorter, and the next run card starts on Bold`);
  }
  // The temple: healing at once costs twice the best open zone's gold over the rest it saves; halving costs the same for
  // the time it saves; neither is sold during a run or to a hero who cannot pay; a rest halved in the middle comes out
  // the same in one call as a second at a time.
  {
    const save = fresh('human', 'squire', 21);
    save.hero.level = 20;
    save.hero.injuries = 1;
    save.hero.gold = 0;
    const want = Math.ceil((TITHE * bestZone(save.hero).goldPerHour * REST_ONE) / 3600);
    const broke = tithe(save);
    save.hero.gold = 100000;
    const price = healPrice(save.hero, save.activity);
    const ev = tithe(save);
    check(!broke.length && price === want && ev[0]?.type === 'tithe' && ev[0].gold === want && save.hero.injuries === 0 && save.hero.gold === 100000 - want && save.hero.stats.temple === want,
      `the temple heals at once for twice a four-hour rest's gold in the best zone open (${fmt(want)} gold at level 20), and not for a hero who cannot pay`);
    const two = fresh('elf', 'apprentice', 22);
    two.hero.level = 20; two.hero.injuries = 2; two.hero.gold = 100000;
    act(two, startRest(two));
    catchUp(two, two.clock + HOUR);
    const plan = halving(two.hero, two.activity);
    const left = two.activity.restFor - two.activity.elapsed;
    const ev2 = halveRest(two);
    const jump = structuredClone(two), ticks = structuredClone(two);
    const r = catchUp(jump, two.clock + 6 * HOUR);
    for (let t = 1; t <= 6 * 3600; t++) catchUp(ticks, two.clock + t * 1000);
    const healed = r.events.find((e) => e.type === 'healed');
    check(ev2[0]?.type === 'halve' && plan.saved === Math.round(left / 2) && two.activity.restFor === plan.restFor && same(jump, ticks) && healed?.healed === 2 && jump.hero.injuries === 0 &&
      (healed.at - two.clock) / 1000 === plan.restFor - two.activity.elapsed,
      `halving a six-hour rest an hour in saves half of what is left (${(plan.saved / 3600).toFixed(1)} hours, ${fmt(plan.price)} gold), heals both injuries at its end, and one call equals a second at a time`);
    const inRun = fresh('dwarf', 'squire', 23);
    inRun.hero.level = 20; inRun.hero.injuries = 1; inRun.hero.gold = 100000;
    act(inRun, startRun(inRun, 'drowned_chapel'));
    check(!tithe(inRun).length && !halveRest(inRun).length && inRun.hero.gold === 100000, 'the temple sells nothing while the hero is in a run');
  }
  // A run under way survives the save string and carries on the same.
  {
    const save = runner('tiefling', 'scout', 5, 'gallows_hill', 22);
    catchUp(save, save.clock + 4 * 60 * 1000);
    const back = importSave(exportSave(save));
    const a = structuredClone(save);
    catchUp(a, save.clock + 9 * HOUR); catchUp(back, save.clock + 9 * HOUR);
    check(save.activity.kind === 'run' && same(a, back), 'a run under way comes back identical from the save string and carries on the same');
  }
  // What a run costs and pays as the player sees it.
  {
    const save = fresh('dwarf', 'squire', 3);
    save.hero.level = 18;
    const d = RUN_BY_ID.drowned_chapel;
    check(save.hero.injuries === 0 && !startRest(save).length, 'an unhurt hero has nothing to rest for');
    save.hero.injuries = 2;
    check(!startRun(save, d.id).length && save.activity.kind !== 'run', 'a hero with two injuries cannot go into a run until rested');
    const ev = startRest(save);
    check(ev[0]?.type === 'restStart' && ev[0].secs === REST_BOTH, 'resting with two injuries takes six hours; with one, four');
    check(runPower(save.hero) === 10 + 5 * 18 + Object.values(save.hero.gear).filter(Boolean).reduce((a, i) => a + i.power, 0),
      'power is 10 + 5 x level + everything worn');
    save.hero.injuries = 0;
    check(clearChance({ ...save.hero, race: 'halfling' }, d) > clearChance(save.hero, d), 'a Halfling\'s luck shows in the chance the run card gives');
  }

  // A save from version 1 (before runs) loads: the hero comes across unhurt and carries on.
  {
    const v1 = JSON.parse(readFileSync(new URL('./fixtures/save-v1.json', import.meta.url), 'utf8'));
    const save = migrate(v1);
    const kept = ['name', 'race', 'cls', 'level', 'xp', 'gold'].every((k) => save.hero[k] === v1.hero[k]) &&
      JSON.stringify(save.hero.gear) === JSON.stringify(v1.hero.gear) && save.activity.zone === v1.activity.zone && save.activity.kind === v1.activity.kind &&
      save.chronicle.length === v1.chronicle.length;
    const later = structuredClone(save);
    catchUp(later, later.clock + 24 * HOUR);
    check(v1.version === 1 && save.version === SAVE_VERSION && kept && save.hero.injuries === 0 && save.hero.renown === 0 && save.beaten.length === 0 &&
      unlisted(toStored(later)).length === 0,
      `a version-1 save (a level-${v1.hero.level} ${v1.hero.race} ${v1.hero.cls} questing in ${ZONE_BY_ID[v1.activity.zone].name}) loads as version ${SAVE_VERSION}: the same hero, unhurt, carrying on`);
  }
  // A save from version 2 (Phase 3, step 2), made in the middle of a dungeon, loads: the run goes on as Steady.
  {
    const v2 = JSON.parse(readFileSync(new URL('./fixtures/save-v2.json', import.meta.url), 'utf8'));
    const save = migrate(v2);
    const kept = ['name', 'race', 'cls', 'level', 'xp', 'gold', 'injuries', 'renown'].every((k) => save.hero[k] === v2.hero[k]) &&
      JSON.stringify(save.hero.gear) === JSON.stringify(v2.hero.gear) && JSON.stringify(save.beaten) === JSON.stringify(v2.beaten) &&
      ['kind', 'zone', 'run', 'room', 'elapsed', 'share', 'power'].every((k) => JSON.stringify(save.activity[k]) === JSON.stringify(v2.activity[k]));
    const later = structuredClone(save);
    const r = catchUp(later, later.clock + 10 * HOUR);
    check(v2.version === 2 && save.version === SAVE_VERSION && kept && save.activity.approach === 'steady' && save.approach === 'steady' && save.hero.stats.temple === 0 &&
      r.events.some((e) => e.type === 'runEnd') && unlisted(toStored(later)).length === 0,
      `a version-2 save (a level-${v2.hero.level} ${v2.hero.race} ${v2.hero.cls} in ${RUN_BY_ID[v2.activity.run].name}) loads as version ${SAVE_VERSION}: the run goes on as Steady and ends`);
  }
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n10. The campaign (Phase 3, step 4): the Footprints North');
{
  // Each chapter's words: only the hero's name to fill in, every speaker one of the people of the story, the rooms of
  // the kinds a run has, a foe for each of its traits, its zone's level or later.
  const bad = [];
  for (const d of CHAPTERS) {
    const texts = [d.blurb, ...d.intro.map((x) => x[1]), ...d.outro.map((x) => x[1]), ...d.rooms.map((r) => r.text)];
    for (const t of texts) if ((t.match(/\{(\w+)\}/g) ?? []).some((m) => m !== '{name}')) bad.push(`${d.name}: ${t}`);
    for (const [who] of [...d.intro, ...d.outro]) if (who && !CAST[who]) bad.push(`${d.name}: nobody called ${who}`);
    if (d.escort && !CAST[d.escort]) bad.push(`${d.name}: no escort ${d.escort}`);
    if (!d.rooms.every((r) => ['fight', 'trap', 'treasure', 'shrine'].includes(r.kind))) bad.push(`${d.name}: a room of no kind`);
    if (!d.traits.every((t) => d.foes[t])) bad.push(`${d.name}: a trait with no foe`);
    if (d.level < ZONE_BY_ID[d.zone].level) bad.push(`${d.name}: before its zone opens`);
    if (d.boss.veil.includes(d.boss.name) || texts.some((t) => t.includes(d.boss.name))) bad.push(`${d.name}: its boss named before beaten`);
  }
  const levels = CHAPTERS.map((d) => d.level).join(', ');
  check(!bad.length && CHAPTERS.length === 10 && CHAPTERS.every((d, i) => d.chapter === i + 1 && d.minutes >= 20 && d.minutes <= 90 && d.drops >= 2 && d.drops <= 4) &&
    levels === '1, 8, 16, 30, 34, 38, 42, 47, 56, 60',
    `ten chapters at levels ${levels}, 20 to 90 minutes, 2 to 4 finds; every line names only the hero, every speaker is one of the ${Object.keys(CAST).length} people of the story${bad.length ? `; ${bad[0]}` : ''}`);

  // The chapters open one after another, each at its level, and a told chapter is never played again.
  {
    const save = fresh('human', 'squire', 31);
    const h = save.hero;
    h.level = 60;
    const why = (id) => runBlocked(save, RUN_BY_ID[id]);
    const first = [why('ch1'), why('ch2'), why('ch10'), chapterState(h, RUN_BY_ID.ch1), nextChapter(h)?.id];
    h.chapters = 1;
    const second = [why('ch1'), why('ch2'), chapterState(h, RUN_BY_ID.ch1), chapterState(h, RUN_BY_ID.ch2), chapterState(h, RUN_BY_ID.ch3)];
    h.level = 7;
    const low = why('ch2');
    h.level = 60; h.chapters = 10;
    check(first[0] === null && first[1] === 'Chapter 1 comes first.' && first[2] === 'Chapter 9 comes first.' && first[3] === 'next' && first[4] === 'ch1' &&
      second[0] === 'This chapter is told.' && second[1] === null && second.slice(2).join() === 'done,next,later' && low === 'Opens at level 8.' &&
      campaignDone(h) && nextChapter(h) === null && !startRun(save, 'ch10').length && CHAPTERS.every((d) => why(d.id) === 'This chapter is told.'),
      'the chapters open one after another, each at its level; a told chapter is never played again, and the campaign ends after the tenth');
  }

  // A chapter told, and one that goes wrong: caught up in one call, each equals the same a second at a time. Telling it
  // moves the campaign on and keeps its ending to show; going wrong keeps what was banked and the chapter open.
  {
    const into = (seed, level) => {
      const save = fresh('elf', 'scout', seed);
      save.hero.level = level;
      save.hero.chapters = 3;
      act(save, startRun(save, 'ch4'));
      return save;
    };
    const clearSeed = [...Array(40).keys()].find((n) => { const sv = into(500 + n, 44); catchUp(sv, sv.clock + 2 * HOUR); return sv.hero.chapters === 4; });
    const failSeed = [...Array(40).keys()].find((n) => { const sv = into(600 + n, 30); catchUp(sv, sv.clock + 2 * HOUR); return sv.hero.chapters === 3; });
    const told = into(500 + clearSeed, 44);
    const a = (() => { const jump = structuredClone(told), ticks = structuredClone(told); const r = catchUp(jump, told.clock + 9 * HOUR);
      for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, told.clock + t * 1000); return { ok: same(jump, ticks), r, jump }; })();
    const lines = a.r.written.map((w) => w.line);
    const end = a.r.events.find((e) => e.type === 'chapterDone');
    check(a.ok && a.jump.hero.chapters === 4 && a.jump.hero.ending === 4 && end?.chapter === 4 && a.jump.beaten.includes('ch4') &&
      lines.filter((l) => l.k === 'chapter').length >= RUN_BY_ID.ch4.rooms.length + 1 && lines.some((l) => l.text.includes(RUN_BY_ID.ch4.rooms[0].text.replace('{name}', told.hero.name))) &&
      a.r.events.at(-1).type === 'sessionEnd',
      `chapter 4 told: one call equals a second at a time, the campaign moves on to chapter 5, its scenes are in the Chronicle (${lines.filter((l) => l.k === 'chapter').length} lines), and its ending waits to be shown`);
    const after = structuredClone(a.jump);
    seenEnding(after);
    check(after.hero.ending === 0 && after.hero.chapters === 4 && migrate({ ...structuredClone(a.jump), hero: { ...structuredClone(a.jump.hero), ending: 7 } }).hero.ending === 0,
      'once its ending is shown it is not shown again, and a save can never hold the ending of a chapter not yet told');
    const lost = into(600 + failSeed, 30);
    const jump = structuredClone(lost), ticks = structuredClone(lost);
    const r = catchUp(jump, lost.clock + 9 * HOUR);
    for (let t = 1; t <= 9 * 3600; t++) catchUp(ticks, lost.clock + t * 1000);
    const fell = r.events.find((e) => e.type === 'runEnd');
    check(same(jump, ticks) && fell && !fell.cleared && jump.hero.chapters === 3 && jump.hero.ending === 0 && !r.events.some((e) => e.type === 'chapterDone') &&
      chapterState(jump.hero, RUN_BY_ID.ch4) === 'next',
      `chapter 4 gone wrong (a hero at level 30 in starting gear): one call equals a second at a time, chapter 4 can be tried again`);
  }

  // Careers that follow the story (the morning-and-evening player: the next chapter whenever it is open, else the
  // newest dungeon or raid). Each tells all ten chapters, the Chronicle closes the tale, and no chapter's scenes or
  // ending are told before the hero reaches them.
  {
    const heroes = [['human', 'squire', 1], ['halfling', 'scout', 2], ['elf', 'apprentice', 3], ['tiefling', 'squire', 4], ['orc', 'apprentice', 5], ['dwarf', 'scout', 6]];
    const early = [];
    const results = heroes.map(([race, cls, sd]) => {
      const started = {}, toldAt = {};
      let closed = false;
      const c = runnerCareer(race, cls, sd, {
        campaign: true,
        onVisit(save, r) {
          for (const e of r.events) {
            if (e.type === 'runStart' && RUN_BY_ID[e.run].type === 'chapter') started[e.run] ??= e.at;
            if (e.type === 'chapterDone') toldAt[e.run] ??= e.at;
            if (e.type === 'campaignDone') closed = true;
          }
          for (const { line } of r.written) for (const d of CHAPTERS) {
            const fillName = (t) => t.replace(/\{name\}/g, save.hero.name);
            if (d.rooms.some((x) => line.text === fillName(x.text)) && !(started[d.id] <= line.at)) early.push(`${d.name}: ${line.text}`);
            if (d.outro.some(([, t]) => line.text.includes(fillName(t))) && !(toldAt[d.id] <= line.at)) early.push(`${d.name}: ${line.text}`);
          }
        },
      });
      return { ...c, closed };
    });
    const days = results.map((c) => c.told.ch10);
    const tries = results.map((c) => Object.values(c.tries).reduce((x, y) => x + y, 0));
    check(results.every((c) => c.chapters === 10 && c.closed && c.save.chronicle.some((l) => l.text === CAMPAIGN.told)) && !early.length,
      `six heroes who follow the story tell all ten chapters (in ${Math.min(...tries)} to ${Math.max(...tries)} tries, by day ${Math.min(...days).toFixed(1)} to ${Math.max(...days).toFixed(1)}), and no chapter is told before it is reached${early.length ? `; too soon: ${early[0]}` : ''}`);
  }

  // Every kind of Chronicle line keeps its kind through the save string (a raid's banner was lost on loading before
  // version 4), and a save from version 3, made in the middle of a raid, loads.
  {
    const save = fresh('human', 'squire', 41);
    const kinds = ['story', 'road', 'level', 'find', 'trade', 'run', 'raid', 'chapter', 'hurt'];
    save.chronicle = kinds.map((k, i) => ({ at: save.clock + i, k, text: `A ${k} line.` }));
    const back = importSave(exportSave(save));
    check(back.chronicle.map((l) => l.k).join() === kinds.join(), `every kind of Chronicle line keeps its kind through the save string (${kinds.join(', ')})`);
    const v3 = JSON.parse(readFileSync(new URL('./fixtures/save-v3.json', import.meta.url), 'utf8'));
    const up = migrate(v3);
    const kept = ['name', 'race', 'cls', 'level', 'xp', 'gold', 'injuries', 'renown'].every((k) => up.hero[k] === v3.hero[k]) && up.hero.stats.temple === v3.hero.stats.temple &&
      ['kind', 'run', 'room', 'approach'].every((k) => up.activity[k] === v3.activity[k]) && up.chronicle.filter((l) => l.k === 'raid').length === v3.chronicle.filter((l) => l.k === 'raid').length;
    const later = structuredClone(up);
    const r = catchUp(later, later.clock + 10 * HOUR);
    check(v3.version === 3 && up.version === SAVE_VERSION && kept && up.hero.chapters === 0 && up.hero.ending === 0 && nextChapter(up.hero)?.id === 'ch1' &&
      r.events.some((e) => e.type === 'runEnd') && unlisted(toStored(later)).length === 0,
      `a version-3 save (a level-${v3.hero.level} ${v3.hero.race} ${v3.hero.cls} in ${RUN_BY_ID[v3.activity.run].name}, going ${APPROACHES[v3.activity.approach].name}) loads as version ${SAVE_VERSION}: its raid lines keep their banner, the campaign starts at chapter 1, the raid goes on`);
  }
}

console.log(failures ? `\n${failures} check(s) failed.` : '\nAll checks passed.');
process.exit(failures ? 1 : 0);
