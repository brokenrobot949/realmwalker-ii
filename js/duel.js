// The duel with the Nemesis (Phase 6, step 4), shared by the simulation, the actions, the screens, the checks and the
// simulator. Nothing here touches the page, the clock or the dice. The numbers are in data/nemesis.js; who the rival is, in
// js/nemesis.js.
//
// The rival's power keeps pace with the hero's level (Rob, after step 4): it is whatever gives a typical hero of that level 85%
// to win the first duel, sliding evenly to 75% for the tenth, and 55% at the Reckoning (`NEMESIS.chances`). A
// duel is one on one, so the hero fights on their Arena power (level, gear and race: no class, skills, companion or set). Its
// terms are fixed as it starts (Realmwalker's rule: "a duel's difficulty is fixed when it starts"): the challenge, the rival's
// power over the hero's (a quarter to three), sets its length (20 minutes x the challenge, at least 5) and its pay (three hours
// of the best open zone's XP and gold x the challenge, with the hero's XP and gold bonuses and the day's decree for runs; 2 + the
// challenge's whole part in finds). It is won with Realmwalker's curve, as the Arena's. A lost duel costs nothing (no wound, no
// gold, no defeat counted); a win sends the rival away for four hours, to an open zone of the hero's they fall back to.

import { NEMESIS } from '../data/nemesis.js';
import { ZONES } from '../data/zones.js';
import { arenaPower, typicalArena } from './arena.js';
import { bestZone, MAX_INJURIES } from './runs.js';
import { bonuses } from './rules.js';
import { decreeFx } from './decree.js';
import { metRival, atReckoning } from './nemesis.js';

// The hero's power in a duel: their Arena power.
export const duelPower = (hero) => arenaPower(hero);
// The chance to win with this power against theirs.
export const duelChance = (power, foe) => Math.min(NEMESIS.max, Math.max(NEMESIS.min, NEMESIS.even * Math.pow(power / foe, NEMESIS.steep)));
// The chance a typical hero of the level is given against them after `defeats` defeats, or at the Reckoning.
export function rivalAim(defeats, reckoning = false) {
  const { first, last } = NEMESIS.chances;
  if (reckoning) return NEMESIS.chances.reckoning;
  return first + (last - first) * Math.min(1, Math.max(0, defeats) / (NEMESIS.reckoning - 1));
}
// Their power against a hero of `level` after `defeats` defeats, or at the Reckoning: the typical hero's Arena power over the
// power ratio that wins with the chance aimed at.
export const rivalShare = (defeats, reckoning = false) => 1 / Math.pow(rivalAim(defeats, reckoning) / NEMESIS.even, 1 / NEMESIS.steep);
export const rivalPower = (level, defeats, reckoning = false) => Math.round(typicalArena(level) * rivalShare(defeats, reckoning));

// The terms of a duel started now: the rival's power (`foe`), the challenge, its length in seconds, what a win pays and the
// chance to win it.
export function duelTerms(hero, power = duelPower(hero)) {
  const reckoning = atReckoning(hero);
  const foe = rivalPower(hero.level, hero.rival.defeats, reckoning);
  const challenge = Math.min(NEMESIS.high, Math.max(NEMESIS.low, foe / power));
  const secs = Math.max(NEMESIS.least, Math.round(NEMESIS.minutes * challenge)) * 60;
  const zone = bestZone(hero), b = bonuses(hero), day = decreeFx(hero).pay, m = Math.pow(challenge, NEMESIS.steepPay);
  return {
    power, foe, challenge, secs, reckoning,
    xp: Math.round(zone.xpPerHour * NEMESIS.hours * m * b.xp * day),
    gold: Math.round(zone.goldPerHour * NEMESIS.hours * m * b.gold * day),
    finds: NEMESIS.finds + Math.floor(challenge),
    chance: duelChance(power, foe),
  };
}

// Seconds until the rival is back from licking their wounds (0: here now).
export const rivalAway = (save) => Math.max(0, Math.ceil((save.hero.rival.back - save.clock) / 1000));

// Why the hero cannot duel now, or null.
export function duelBlocked(save) {
  const hero = save.hero;
  if (!hero) return 'No hero.';
  if (!metRival(hero)) return `No rival yet: one waits from level ${NEMESIS.level}.`;
  if (hero.rival.fate === 'choose') return 'The Reckoning is won: finish it, or spare them.';
  if (hero.rival.fate) return 'The rivalry is over.';
  if (rivalAway(save) > 0) return 'Not back yet.';
  const k = save.activity.kind;
  if (k === 'run') return 'Not while in a run.';
  if (k === 'arena') return 'Not while on the Arena\'s sand.';
  if (k === 'duel') return 'Already in a duel.';
  if (k === 'dig') return 'Not while digging.';
  if (hero.injuries >= MAX_INJURIES) return 'Too badly hurt to fight: rest first.';
  return null;
}

// Where a beaten rival may fall back to: any zone the hero has open that they walk to, but the one they were beaten at.
export const fallBackTo = (hero, from) => ZONES.filter((z) => z.moveOn !== false && z.level <= hero.level && z.id !== from);
