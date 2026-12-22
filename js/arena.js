// The Arena's rules (Phase 6, step 2), shared by the simulation, the town's card, the checks and the simulator. Nothing here
// touches the page, the clock or the dice. The numbers are in data/arena.js.
//
// A run is fights one after another, ten seconds each. Fight n is against a fighter of power typical(level) x (0.6 + 0.12 n),
// won with Realmwalker's chance, 0.7 x (power / theirs)^1.675, between 5% and 95%. After a win the hero is wounded with
// chance (0.04 + 0.03 n) x their injury bonuses (the Orc's first win never rolls); a loss or a wound ends the run, and the
// hero always leaves it wounded. What the wins banked is paid at the end, with the crowd's purse (+10% a win, up to +50%).
// The Arena is where renown is won (Rob, after Phase 6): each win pays renown in step with the hero's level, and little XP.

import { ARENA, TYPICAL_GEAR, FIGHTERS, WORDS, CHAMPIONS } from '../data/arena.js';
import { RACE_BONUS, START_CLASSES } from '../data/heroes.js';
import { classType, bonuses, propsOf, drinkFx } from './rules.js';
import { gearPower, bestZone, renownRate, FLOOR, MAX_INJURIES } from './runs.js';
import { decreeFx } from './decree.js';
import { boonFx } from './boons.js';

export const arenaOpen = (hero) => !!hero && hero.level >= ARENA.level;

// The hero's power in the Arena: level, gear and race (no class, skills, companion or set: it is a test of the hero alone), and
// the boon of power a retired hero may have left (Phase 7, step 2).
export const arenaPower = (hero) => Math.round((10 + 5 * hero.level + gearPower(hero)) * (RACE_BONUS[hero.race]?.power?.[classType(hero.cls)] ?? 1) * boonFx(hero).power);
// The typical hero's Arena power at a level, which the fighters are matched to.
export const typicalGear = (level) => TYPICAL_GEAR[Math.min(TYPICAL_GEAR.length - 1, Math.max(0, level - ARENA.level))];
export const typicalArena = (level) => 10 + 5 * level + typicalGear(level);
export const foePower = (level, n) => Math.max(1, Math.round(typicalArena(level) * (ARENA.powerBase + ARENA.powerStep * n)));
// The chance to win fight n with this power.
export const winChance = (level, power, n) => Math.min(ARENA.max, Math.max(ARENA.min, ARENA.even * Math.pow(power / foePower(level, n), ARENA.steep)));

// The hero's injury bonuses that count in the Arena: the race's, a starting class's perk, the relic's and weapon's, the brew
// the day's decree and the boons (a class's and the skills' work only in runs), never below half.
export function arenaInjury(hero) {
  const perk = START_CLASSES[hero.cls]?.perk?.injury ?? 1;
  return Math.max(FLOOR, (RACE_BONUS[hero.race]?.injury ?? 1) * perk * (1 - propsOf(hero).injury) * (1 - drinkFx(hero).injury) * decreeFx(hero).injury * boonFx(hero).injury);
}
export const safeFights = (hero) => ARENA.safe[hero.race] ?? 0;
// The chance a win in fight n ends in a wound.
export const woundChance = (hero, n) => (n <= safeFights(hero) ? 0 : Math.min(1, (ARENA.woundBase + ARENA.woundStep * n) * arenaInjury(hero)));

// What a win in fight n banks: XP growing to fight 5 then flat, gold growing with each fight; the hero's XP and gold bonuses
// and the day's decree for runs count.
export function winPay(hero, n) {
  const zone = bestZone(hero), b = bonuses(hero), day = decreeFx(hero).pay;
  return {
    xp: Math.round(zone.xpPerHour * ARENA.xp * Math.min(n, ARENA.xpGrowsTo) * b.xp * day),
    gold: Math.round(zone.goldPerHour * ARENA.gold * n * b.gold * day),
  };
}
// The crowd's purse after `wins` wins.
export const purseOf = (wins) => 1 + Math.min(ARENA.survivalMax, ARENA.survival * wins);
// The most gold one Arena run pays: half an hour of the best open zone's gold.
export const goldCapOf = (hero) => Math.floor(bestZone(hero).goldPerHour * ARENA.goldCap);
// What a run that banked `bank` with `wins` wins pays at its end.
export function endPay(hero, bank, wins) {
  const m = purseOf(wins);
  return { xp: Math.round(bank.xp * m), gold: Math.min(goldCapOf(hero), Math.round(bank.gold * m)), renown: Math.round(ARENA.renown * renownRate(hero.level) * wins * m), mult: m };
}

// Why the hero cannot step onto the sand now, or null.
export function arenaBlocked(save) {
  const hero = save.hero;
  if (!hero) return 'No hero.';
  if (hero.level < ARENA.level) return `The Arena opens at level ${ARENA.level}.`;
  if (save.activity.kind === 'run') return 'Not while in a run.';
  if (save.activity.kind === 'arena') return 'Already on the sand.';
  if (save.activity.kind === 'duel') return 'Not while in a duel.';
  if (save.activity.kind === 'dig') return 'Not while digging.';
  if (hero.injuries >= MAX_INJURIES) return 'Too badly hurt to fight: rest first.';
  return null;
}

// The fighter of fight n: its kind (FIGHTERS), and the word in front of it, or a champion's name every fifth fight.
export const isChampion = (n) => n % ARENA.champions === 0;
export function foeName(a) {
  if (isChampion(a.fight)) return CHAMPIONS[a.word % CHAMPIONS.length];
  return `${WORDS[a.word % WORDS.length]} ${FIGHTERS[a.foe % FIGHTERS.length].name.toLowerCase()}`;
}
export const fighterOf = (a) => FIGHTERS[a.foe % FIGHTERS.length];

// A run worked out exactly, for the card and the simulator: the chance to reach each fight, the wins and fights to expect,
// and the XP, gold and renown to expect at the end (the purse and the gold cap counted). `power` is the hero's Arena power.
export function arenaOdds(hero, power = arenaPower(hero)) {
  let alive = 1; // the chance to be fighting fight n with the bank so far
  // keep the chance of each (wins, bank) path short: a path is a number of wins, its bank is fixed by the wins
  const out = { fights: 0, wins: 0, xp: 0, gold: 0, renown: 0, first: winChance(hero.level, power, 1), ends: [] };
  let bank = { xp: 0, gold: 0 };
  for (let n = 1; alive > 1e-9 && n < 200; n++) {
    const p = winChance(hero.level, power, n), w = woundChance(hero, n);
    out.fights += alive;
    // beaten in fight n: n - 1 wins
    const beaten = alive * (1 - p);
    const pay = winPay(hero, n);
    const after = { xp: bank.xp + pay.xp, gold: bank.gold + pay.gold };
    const wounded = alive * p * w;
    for (const [q, wins, b] of [[beaten, n - 1, bank], [wounded, n, after]]) {
      if (q <= 0) continue;
      const e = endPay(hero, b, wins);
      out.wins += q * wins;
      out.xp += q * e.xp;
      out.gold += q * e.gold;
      out.renown += q * e.renown;
      out.ends.push([q, wins]);
    }
    alive *= p * (1 - w);
    bank = after;
  }
  out.seconds = out.fights * ARENA.fightSeconds;
  return out;
}
