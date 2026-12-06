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
//   6. Pacing against the design doc: questing hours to levels 12 and 25 with no bonuses, within 10%.
// Prints what it found and exits with an error if any check fails.

import { newSave, exportSave, importSave, migrate, unlisted, toStored, SAVE_VERSION } from '../js/save.js';
import { beginHero, startQuest, wear, sell } from '../js/actions.js';
import { catchUp, act } from '../js/game.js';
import { defaultLook } from '../js/hero.js';
import { xpToNext, CHRONICLE_MAX, BAG_SIZE, SESSION } from '../js/rules.js';
import { outclassed } from '../js/loot.js';
import { awayStory } from '../js/chronicle.js';
import { RACES } from '../data/races.js';
import { START_CLASSES } from '../data/heroes.js';
import { ZONE_BY_ID } from '../data/zones.js';
import { SLOTS, RARITIES } from '../data/items.js';
import { RARITY_WEIGHTS } from '../data/loot.js';

const HOUR = 3600e3;
const NIGHT = Date.UTC(2026, 0, 5, 22, 0); // 10 pm (the simulation does not use the time of day)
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

// A fresh hero, begun at `at` the way the creation screen begins one, with the game then closed.
function fresh(race, cls, seed = 7, at = NIGHT) {
  const save = newSave(at, seed);
  act(save, beginHero(save, { name: 'Check Hero', cls, look: defaultLook(race) }));
  return save;
}
const timed = (fn) => { const t = performance.now(); const out = fn(); return [out, performance.now() - t]; };

// A player who opens the game at each time in `visits` (ms), sends the hero questing again whenever they are at
// camp, and now and then tidies the bag. `step` runs each gap: one call (as on opening) or many (as while open).
function play(save, visits, step = (s, t) => catchUp(s, t)) {
  for (const t of visits) {
    step(save, t);
    if (save.activity.kind === 'camp') act(save, startQuest(save, save.activity.zone));
    const h = save.hero;
    if (h.bag.length > 20) act(save, sell(save, outclassed(h).map((i) => i.id)));
    const better = h.bag.find((i) => (h.gear[i.slot]?.power ?? 0) < i.power);
    if (better) act(save, wear(save, better.id));
  }
}
const visitsEvery = (from, hours, count) => Array.from({ length: count }, (_, i) => from + (i + 1) * hours * HOUR);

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
  play(many, visits, (s, t) => { while (s.clock + 1000 <= t) catchUp(s, s.clock + 1000); catchUp(s, t); });
  check(same(one, many), `three days of ${visits.length} visits at uneven times: one call per gap equals a second at a time`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n4. The save string');
const career = fresh('human', 'apprentice', 2026);
play(career, visitsEvery(NIGHT, 12, 60)); // a month, checked morning and evening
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
console.log('\n6. Pacing (design doc: questing alone, no bonuses, level 12 after about 16 hours, 25 after about 35, within 10%)');
{
  const s = fresh('dwarf', 'squire', 77);
  const reached = {};
  const start = s.clock;
  for (let i = 0; i < 12 && s.hero.level < 25; i++) { // sessions back to back, so the clock counts questing hours
    const { events } = catchUp(s, s.clock + SESSION * 1000);
    for (const e of events) if (e.type === 'level') reached[e.level] = (e.at - start) / HOUR;
    act(s, startQuest(s, s.activity.zone));
  }
  for (const [level, target] of [[12, 16], [25, 35]]) {
    const got = reached[level];
    check(got != null && Math.abs(got - target) / target <= 0.1, `level ${level} after ${got?.toFixed(1)} questing hours (doc: about ${target})`);
  }
  console.log(`  Other marks: level 5 at ${reached[5].toFixed(1)} h, 9 at ${reached[9].toFixed(1)} h, 18 at ${reached[18].toFixed(1)} h, 24 at ${reached[24].toFixed(1)} h. Levels 40 and 60 need the regions past the Old Realm (Phase 3).`);
  // the same hero, with a player who checks in morning and evening (two 8-hour sessions a day)
  const p = fresh('dwarf', 'squire', 77);
  let day12 = null, day25 = null;
  for (let v = 1; v <= 20 && !day25; v++) {
    play(p, [NIGHT + v * 12 * HOUR]);
    if (!day12 && p.hero.level >= 12) day12 = v / 2;
    if (!day25 && p.hero.level >= 25) day25 = v / 2;
  }
  console.log(`  Checked morning and evening (16 hours of questing a day): level 12 by day ${Math.ceil(day12)}, level 25 by day ${Math.ceil(day25)}.`);
}

console.log(failures ? `\n${failures} check(s) failed.` : '\nAll checks passed.');
process.exit(failures ? 1 : 0);
