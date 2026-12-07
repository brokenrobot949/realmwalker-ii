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
//   7. The road: every zone's numbers and scene, regions in order, the hero walking on to each new zone, and the
//      world map (every zone a spot of its own, far enough apart to tap).
//   8. Realmwalker's hard rules (design doc, The simulator and checks): those whose systems exist are checked; the
//      rest are listed with the phase that builds them, so none is forgotten.
//   9. Runs (Phase 3): each dungeon at its target for the typical hero; a run, a failure, an injury, a rest and
//      Halfling luck caught up in one call equal the same a second at a time; a save from version 1 loads.
// Prints what it found and exits with an error if any check fails. The careers, gold, gear, dungeons and the model of
// class forks are in tools/simulate.mjs; both use the same player (tools/play.mjs).

import { readFileSync } from 'node:fs';
import { exportSave, importSave, migrate, unlisted, toStored, SAVE_VERSION } from '../js/save.js';
import { startQuest, startRun, startRest } from '../js/actions.js';
import { catchUp, act } from '../js/game.js';
import { xpToNext, CHRONICLE_MAX, BAG_SIZE, SESSION } from '../js/rules.js';
import { awayStory } from '../js/chronicle.js';
import { RACES } from '../data/races.js';
import { START_CLASSES } from '../data/heroes.js';
import { ZONES, ZONE_BY_ID, REGIONS } from '../data/zones.js';
import { MAP_W, MAP_H, SPOTS, PLACES, REGION_MAP, RUN_SPOTS } from '../data/map.js';
import { SLOTS, RARITIES } from '../data/items.js';
import { RARITY_WEIGHTS } from '../data/loot.js';
import { DUNGEONS, DUNGEON_BY_ID } from '../data/dungeons.js';
import { RACE_BONUS } from '../data/heroes.js';
import { BLESSINGS, FLOOR, REST_ONE, REST_BOTH, injuryMult, restSeconds, bossLabel, runPower, clearChance } from '../js/runs.js';
import { HOUR, NIGHT, fresh, play, visitsEvery } from './play.mjs';
import { PACING_MARKS, pacing, gearSurvey, typicalOdds, runTarget, RUN_SLACK, runnerCareer } from './simulate.mjs';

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
  // The world map (data/map.js, Phase 3): every zone, place and dungeon has a spot on the parchment, far enough from
  // the others for a fingertip (44 map units is 45 pixels or more on a 375-pixel phone), and every region its outline.
  const spots = [...ZONES.map((z) => ({ name: z.name, ...SPOTS[z.id] })), ...PLACES, ...DUNGEONS.map((d) => ({ name: d.name, ...RUN_SPOTS[d.id] }))];
  const missing = [...ZONES.filter((z) => !SPOTS[z.id]), ...DUNGEONS.filter((d) => !RUN_SPOTS[d.id])].map((z) => z.name);
  const outside = spots.filter((s) => !(s.x >= 22 && s.x <= MAP_W - 22 && s.y >= 22 && s.y <= MAP_H - 22)).map((s) => s.name);
  let closest = Infinity, pair = '';
  spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d < closest) { closest = d; pair = `${a.name} and ${b.name}`; }
  }));
  check(!missing.length && !outside.length && closest >= 44,
    `every zone, dungeon, the town and the keep have a spot on the map, inside its edge, at least 44 units apart (closest: ${pair}, ${closest.toFixed(0)})${missing.length ? `; no spot: ${missing.join(', ')}` : ''}${outside.length ? `; too near the edge: ${outside.join(', ')}` : ''}`);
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
  for (const [race, cls, sd] of [['halfling', 'scout', 1], ['human', 'apprentice', 2], ['dwarf', 'squire', 3], ['orc', 'scout', 4]]) {
    runnerCareer(race, cls, sd, {
      days: 30,
      onVisit(save, r) {
        const texts = [...r.written.map((w) => w.line.text), ...(r.action ? [] : awayStory(save, r.events, r.written).moments.map((m) => m.text))];
        const beatenNow = new Set(save.beaten);
        // a boss beaten in this very gap may be named in the lines from its fall on
        const fellAt = Object.fromEntries(r.events.filter((e) => e.type === 'runEnd' && e.first).map((e) => [e.run, e.at]));
        for (const d of DUNGEONS) {
          const ok = (t, at) => !t.includes(d.boss.name) || (beatenNow.has(d.id) && (fellAt[d.id] == null || at >= fellAt[d.id]));
          for (const w of r.written) if (!ok(w.line.text, w.line.at)) early.push(w.line.text);
          if (!r.action) for (const m of awayStory(save, r.events, r.written).moments) if (!ok(m.text, m.at)) early.push(m.text);
          if (!beatenNow.has(d.id) && bossLabel(save, d) !== d.boss.veil) early.push(`label: ${bossLabel(save, d)}`);
        }
        lines += texts.length;
        named += texts.filter((t) => DUNGEONS.some((d) => t.includes(d.boss.name))).length;
        veiled += texts.filter((t) => DUNGEONS.some((d) => t.includes(d.boss.veil))).length;
      },
    });
  }
  check(!early.length && named > 0 && veiled > 0 && DUNGEONS.every((d) => !d.boss.veil.includes(d.boss.name)),
    `unbeaten bosses are never named: four heroes, a month of dungeons, ${fmt(lines)} lines told, ${named} naming a beaten boss and ${veiled} a veiled one${early.length ? `; named too soon: ${early[0]}` : ''}`);

  // Reductions stop at half: every race and starting class, every blessing, power from none to a hundred times
  // what a run needs.
  let lowInjury = Infinity, lowRest = Infinity;
  for (const race of Object.keys(RACE_BONUS)) for (const cls of Object.keys(START_CLASSES)) for (const d of DUNGEONS) {
    const hero = { race, cls, level: 1, gear: {} };
    for (const power of [1, d.difficulty, d.difficulty * 3, d.difficulty * 100]) for (const b of [null, ...BLESSINGS]) lowInjury = Math.min(lowInjury, injuryMult(hero, d, power, b));
    lowRest = Math.min(lowRest, restSeconds(hero, 1) / REST_ONE, restSeconds(hero, 2) / REST_BOTH);
  }
  check(lowInjury >= FLOOR && lowRest >= FLOOR,
    `reductions stop at half: the lowest injury chance is ${lowInjury.toFixed(2)} of its base (a Dwarf Squire, far stronger than the run, blessed with mending), the shortest rest ${lowRest.toFixed(2)} of its length (an Elf)`);

  // The rest wait for the systems they guard. Each becomes a check when its phase builds that system.
  for (const [rule, phase] of [
    ['Arena gold can never pay for temple healing', 'Phase 6 (the Arena; the temple comes in Phase 3)'],
    ['only rebirth boons carry power across rebirths', 'Phase 7 (rebirth)'],
  ]) console.log(`  wait  ${rule}: checked from ${phase}`);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('\n9. Runs (Phase 3): the dungeons, injuries and rest');
{
  // Each dungeon at its target for the typical hero at its level (Rob's Phase 3 decisions; tools/simulate.mjs).
  const gear = gearSurvey();
  for (const d of DUNGEONS) {
    const got = typicalOdds(gear, d), want = runTarget(d);
    check(Math.abs(got - want) <= RUN_SLACK, `${d.name} (level ${d.level}): ${(got * 100).toFixed(1)}% to clear for a typical hero at its level (target ${want * 100}%, within ${RUN_SLACK * 100} points)`);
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
    const d = DUNGEON_BY_ID.drowned_chapel;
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
}

console.log(failures ? `\n${failures} check(s) failed.` : '\nAll checks passed.');
process.exit(failures ? 1 : 0);
