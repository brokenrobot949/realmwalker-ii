// The Adventurers' Guild and the companion slot (design doc, The companion slot; Phase 4, step 3): the rules shared by the
// simulation, the screens, the checks and the simulator. Nothing here touches the page, the clock or the dice.
//
// From level 5 the Guild in the keep hires the eight companions (data/companions.js), for a fee that rises with how many
// are hired (the first is free). One of those hired goes with the hero, switched for free outside a run. In a dungeon, a
// raid or the Forgotten Beyond the companion answers their trait (never one the class answers already: the same trait
// never counts twice) and their role works: a Guard's fewer injuries, a Striker's power, a Delver's better finds. A
// Mender's shorter rests work whenever the hero rests. A campaign chapter has its own story companion instead, who
// answers a trait as the Warden escort did, with no role and no bond; the hired companion waits. In questing a
// companion walks beside the hero and changes nothing.
//
// Bond grows with the time a companion spends in runs with the hero, each companion their own: stronger at rank 3, a
// move of their own at rank 5, once a run.
//
// A Nemesis spared at the Reckoning (Phase 6, step 4) is a companion too, for the rest of the hero's life (the id 'rival'): they
// answer the two traits of their level-40 class, and have no role, bond or move.

import { COMPANIONS, ROLES, FEES, GUILD_LEVEL, BOND_HOURS, BOND_RANKS, STRONGER_AT, MOVE_AT } from '../data/companions.js';
import { classAnswers } from './rules.js';
import { setAnswers, setRole } from './sets.js';
import { isSpared, rivalAnswers, rivalFirst, rivalName } from './nemesis.js';

export const RIVAL = 'rival';

export const COMPANION_IDS = Object.keys(COMPANIONS);
export const guildOpen = (hero) => hero.level >= GUILD_LEVEL;
export const isHired = (hero, id) => !!hero.hired?.includes(id);
// The fee for the next hire, or null once all eight are hired.
export const hireFee = (hero) => FEES[hero.hired?.length ?? 0] ?? null;

// Bond: seconds in runs together, and the rank they make (1 to 5).
export const bondOf = (hero, id) => hero.bond?.[id] ?? 0;
export function rankFor(secs) {
  let r = 1;
  while (r < BOND_RANKS && secs >= BOND_HOURS[r + 1] * 3600) r += 1;
  return r;
}
export const rankOf = (hero, id) => rankFor(bondOf(hero, id));
// Seconds still to go to the next rank, or null at rank 5.
export const toNextRank = (hero, id) => { const r = rankOf(hero, id); return r >= BOND_RANKS ? null : BOND_HOURS[r + 1] * 3600 - bondOf(hero, id); };

// The hired companion in the slot for a run (or for anything else when `d` is null), or null: none hired, the Guild not
// open yet, or a campaign chapter, where the chapter's story companion travels instead.
export function companionIn(hero, d = null) {
  if (d?.type === 'chapter') return null;
  const id = hero.companion;
  if (id === RIVAL) return isSpared(hero) ? id : null;
  return id && guildOpen(hero) && isHired(hero, id) ? id : null;
}
// The traits a companion answers: their own one, or a spared rival's two.
export const answersOf = (hero, id) => (id === RIVAL ? rivalAnswers(hero) : [COMPANIONS[id].answers]);
// A companion's names: `short` ("Durra", "Corin") and `name` (the whole name).
export const companionNames = (hero, id) => (id === RIVAL ? { short: rivalFirst(hero.rival), name: rivalName(hero.rival) } : { short: COMPANIONS[id].short, name: COMPANIONS[id].name });

// A role's number at a bond rank: the first value at ranks 1 and 2, the second from rank 3.
const roleValue = (pair, rank) => (pair ? pair[rank >= STRONGER_AT ? 1 : 0] : 1);
// What the companion in the slot does to power, injuries and rests (each times this), and to finds (a rarity better:
// `treasure` for Treasure rooms, `boss` for the boss's).
// A full set's role (Phase 5, step 5) works with it, everywhere, at a rank-1 companion's strength: where the companion along
// has the same role the stronger counts (never both), and different roles each do their own thing.
export function roleOf(hero, d = null) {
  const id = companionIn(hero, d);
  const set = setRole(hero);
  if (!id) return { id: null, rank: 0, ...set };
  if (id === RIVAL) return { id, rank: 0, ...set }; // a spared rival has no role
  const role = ROLES[COMPANIONS[id].role], rank = rankOf(hero, id);
  const delver = COMPANIONS[id].role === 'delver';
  return { id, rank, set: set.set, role: set.role,
    power: Math.max(set.power, roleValue(role.power, rank)), injury: Math.min(set.injury, roleValue(role.injury, rank)),
    rest: Math.min(set.rest, roleValue(role.rest, rank)), treasure: Math.max(set.treasure, delver ? 1 : 0), boss: Math.max(set.boss, delver && rank >= STRONGER_AT ? 1 : 0) };
}
// The companion whose move is ready in this run: in the slot at bond rank 5. (The simulation also checks the move is
// not used yet this run.)
export const moverIn = (hero, d) => { const id = companionIn(hero, d); return id && id !== RIVAL && rankOf(hero, id) >= MOVE_AT ? id : null; };

// A role's effect in words, at a bond rank: "25% fewer injuries", "+3.5% power in runs".
const pct = (x) => `${+(x * 100).toFixed(1)}%`;
export function roleText(id, rank) {
  const c = COMPANIONS[id], role = ROLES[c.role], v = (pair) => roleValue(pair, rank);
  const off = (x) => pct(1 - x);
  if (c.role === 'guard') return `${off(v(role.injury))} fewer injuries in runs`;
  if (c.role === 'striker') return `+${pct(v(role.power) - 1)} power in runs`;
  if (c.role === 'mender') return `rests ${off(v(role.rest))} shorter`;
  return rank >= STRONGER_AT ? 'Treasure-room and boss finds a rarity better' : 'Treasure-room finds a rarity better';
}

// The companion the run card suggests: the one who answers the first of the run's traits the hero's class and sets do not (the
// boss carries a run's first trait). Null for a chapter; for the Forgotten Beyond, where each place takes one of the eight
// traits at random, so that no one companion is the answer (the card gives the chance with each); or when the class
// answers them all.
export function suggestFor(hero, d) {
  if (d.type === 'chapter' || d.type === 'beyond') return null;
  const own = [...classAnswers(hero.cls), ...setAnswers(hero)]; // a set of two pieces answers its trait already
  const t = d.traits.find((x) => !own.includes(x));
  if (t && isSpared(hero) && rivalAnswers(hero).includes(t)) return RIVAL; // a spared rival, when they answer it
  return t ? COMPANION_IDS.find((id) => COMPANIONS[id].answers === t) ?? null : null;
}
