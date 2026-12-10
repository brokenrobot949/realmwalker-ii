// Lives after the first (Phase 7, step 5), for the report of tools/simulate.mjs: whole lines of heroes played through the real game, each
// retiring and leaving a boon, a little gold and the keep to the next; and the World Boss ladder at other steps than the one built.
//
//   lineCareer   the morning-and-evening player who follows the story and, once it is told, fights the rung that stirs whenever the
//                chance is at least `nerve`, else runs the newest dungeon or raid. They retire at the first look after the story is told
//                and `stay` days of this life have passed, take one of the three boons offered at random (the tools' dice), and make the
//                next hero of the same race and class, so each life can be set against the first. They never duel or fight in the Arena.
//   withStep     runs `fn` with the ladder's rungs `step` apart instead of WORLD_BOSS.step, and puts them back

import { RUNS, RUN_BY_ID } from '../data/dungeons.js';
import { WORLD_RUNS, WORLD_BOSS } from '../data/bosses.js';
import { CLASSES } from '../data/classes.js';
import { startRun, runBlocked, openRite, rebirth } from '../js/actions.js';
import { catchUp, act } from '../js/game.js';
import { nextChapter, campaignDone, stirring, bossNow, clearChance, bestZone, ascend } from '../js/runs.js';
import { retireBlocked } from '../js/legacy.js';
import { keepTotal } from '../js/stronghold.js';
import { defaultLook } from '../js/hero.js';
import { bonuses } from '../js/rules.js';
import { fresh, visit, readyFor, reserveOf, schedule, dice, DAY } from './play.mjs';

const START = Date.UTC(2026, 0, 5, 0, 0);
const chooser = (s) => (options) => options[(CLASSES[options[0]].level >= 40 ? Math.floor(s / 2) : s) % 2];

export function lineCareer(race, cls, s, { seed, lives = 4, stay = 0, days = 400, nerve = 0.4 } = {}) {
  const visits = schedule('twice', START, days + 7, seed), rand = dice(seed * 7 + 1);
  const save = fresh(race, cls, seed, visits[0]);
  save.tz = 0; // the Daily Decree read
  const out = [];
  const begin = () => ({ arc: save.hero.arc, start: save.clock, day60: null, told: null, levelAt: {}, chapters: {}, held: 0, late: 0, boons: { ...save.hero.boons }, keepFrom: keepTotal(save.hero), yard: save.hero.keep.yard ?? 0, xp: bonuses(save.hero).xp });
  let life = begin();
  for (const t of visits.slice(1)) {
    const r = visit(save, t, null, (sv, at) => catchUp(sv, at), chooser(s));
    for (const e of r.events) {
      if (e.type === 'level' && e.level === 60) life.day60 = (e.at - life.start) / DAY;
      if (e.type === 'campaignDone') life.told = { day: (e.at - life.start) / DAY, level: save.hero.level };
      if (e.type === 'runEnd' && RUN_BY_ID[e.run].type === 'chapter') life.chapters[e.run] ??= e.cleared; // the first try
    }
    const h = save.hero;
    const idle = Math.max(0, h.gold - reserveOf(h)) / bestZone(h).goldPerHour;
    if (h.level <= 60) life.held = Math.max(life.held, idle); else life.late = Math.max(life.late, idle);
    const age = (save.clock - life.start) / DAY;
    for (const n of [7, 14, 30]) if (age >= n) life.levelAt[n] ??= h.level;
    if (campaignDone(h) && age >= stay && !retireBlocked(save)) {
      Object.assign(life, { days: age, level: h.level, keep: keepTotal(h), rungs: h.ladder, plinths: h.stats.plinths, hall: save.hall.map((l) => l.plinth) });
      out.push(life);
      if (out.length >= lives) break;
      act(save, openRite(save));
      act(save, rebirth(save, { boon: h.offer[Math.floor(rand() * h.offer.length)], name: `Life ${out.length + 1}`, cls, look: defaultLook(race) }));
      life = begin();
    }
    if (save.activity.kind === 'run') continue;
    const now = save.hero, boss = stirring(now), next = nextChapter(now);
    const go = next && !runBlocked(save, next) ? next
      : boss && !runBlocked(save, boss) && clearChance(now, bossNow(now, boss)) >= nerve ? boss
        : RUNS.filter((d) => (d.type === 'dungeon' || d.type === 'raid') && !runBlocked(save, d)).sort((a, b) => a.level - b.level).at(-1);
    if (!go) continue;
    act(save, readyFor(save, go));
    act(save, startRun(save, go.id));
  }
  return { race, cls, lives: out, save };
}

export function withStep(step, fn) {
  const set = (by) => {
    WORLD_RUNS.forEach((d, i) => { d.difficulty = Math.round(WORLD_BOSS.first * Math.pow(by, i) * 100) / 100; });
    // the endless rung's grown copies are kept by js/runs.js once made, so they are set too
    const last = WORLD_RUNS.at(-1);
    for (let k = 1; k <= 200; k++) ascend(last, k).difficulty = Math.round(last.difficulty * Math.pow(WORLD_BOSS.endless, k) * 100) / 100;
  };
  set(step);
  try { return fn(); } finally { set(WORLD_BOSS.step); }
}
