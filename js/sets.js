// The sets in the game (Phase 5, step 5; Rob's choice 13), shared by the simulation, the screens, the checks and the
// simulator. Nothing here touches the page, the clock or the dice.
//
// Each dungeon and raid drops its own four-piece set (data/sets.js): the helm, armour, gloves and boots, in the hero's own
// armour style in the set's colours. A piece worn counts toward its set whether it is opened or still sealed (its power
// counts at once, and so does this, so a run's odds never wait for the player). Two pieces of a set answer its trait,
// everywhere, as a companion's answer does (the same trait never counts twice); four add its role, at a rank-1
// companion's strength, the stronger counting when the companion along has the same role (js/guild.js roleOf), and power in the
// set's own run and its Ascended tiers (Rob's option C after Phase 5: SET_HOME_POWER, about 4 points there).

import { SET_BY_ID, SET_SLOTS, SET_ANSWER_AT, SET_ROLE_AT, SET_HOME_POWER, setPieceName } from '../data/sets.js';
import { RUN_BY_ID } from '../data/dungeons.js';
import { ROLES } from '../data/companions.js';

// How many pieces of each set the hero wears: { setId: count }.
export function setsWorn(hero) {
  const out = {};
  for (const slot of SET_SLOTS) {
    const id = hero.gear?.[slot]?.set;
    if (id && SET_BY_ID[id]) out[id] = (out[id] ?? 0) + 1;
  }
  return out;
}
export const setCount = (hero, id) => setsWorn(hero)[id] ?? 0;
// The traits the hero's sets answer (two pieces or more).
export const setAnswers = (hero) => Object.entries(setsWorn(hero)).filter(([, n]) => n >= SET_ANSWER_AT).map(([id]) => SET_BY_ID[id].trait);
// The set whose role works (four pieces), or null.
export function fullSet(hero) {
  const id = Object.entries(setsWorn(hero)).find(([, n]) => n >= SET_ROLE_AT)?.[0];
  return id ? SET_BY_ID[id] : null;
}
// The full set's role at a rank-1 companion's strength: { power, injury, rest, treasure, boss }, or the neutral one.
export function setRole(hero) {
  const s = fullSet(hero);
  const role = s && ROLES[s.role];
  if (!role) return { set: null, role: null, power: 1, injury: 1, rest: 1, treasure: 0, boss: 0 };
  return { set: s.id, role: s.role, power: role.power?.[0] ?? 1, injury: role.injury?.[0] ?? 1, rest: role.rest?.[0] ?? 1,
    treasure: s.role === 'delver' ? 1 : 0, boss: 0 };
}
// A full set's power in its own run (any tier of it): 1 + SET_HOME_POWER there, else 1.
export const setHome = (hero, d) => (d && fullSet(hero)?.run === d.id ? 1 + SET_HOME_POWER : 1);
// A set piece's name in another armour style (evolving refits it: a Rimelock Hood becomes a Rimelock Helm).
export const setName = (item, style) => setPieceName(SET_BY_ID[item.set], item.slot, style);
// What four pieces do, the role's words at rank 1 and the power at home: "15% fewer injuries, and +2% power in the Frostbound
// Vault"; a Striker set's "+2% power, and +2% more in ...".
export function setRoleWords(set) {
  const home = `+${Math.round(SET_HOME_POWER * 100)}%`, where = RUN_BY_ID[set.run].name.replace(/^The /, 'the ');
  return `${roleWords(set)}, and ${home}${set.role === 'striker' ? ' more' : ' power'} in ${where}`;
}
function roleWords(set) {
  const r = ROLES[set.role];
  if (set.role === 'guard') return `${Math.round((1 - r.injury[0]) * 100)}% fewer injuries`;
  if (set.role === 'striker') return `+${+((r.power[0] - 1) * 100).toFixed(1)}% power`;
  if (set.role === 'mender') return `rests ${Math.round((1 - r.rest[0]) * 100)}% shorter`;
  return 'Treasure-room finds a rarity better';
}
// The run card's and the Hero tab's line for a set: "Your Rimelock set: 2 of 4, answers Armoured." and, at four,
// "Your Rimelock set: 4 of 4, answers Armoured; Guard, 15% fewer injuries."
export function setLine(hero, set) {
  const n = setCount(hero, set.id);
  if (n >= SET_ROLE_AT) return `Your ${set.word} set: ${n} of 4, answers ${set.trait}; ${ROLES[set.role].name}, ${setRoleWords(set)}.`;
  if (n >= SET_ANSWER_AT) return `Your ${set.word} set: ${n} of 4, answers ${set.trait}.`;
  return `Your ${set.word} set: ${n} of 4. Two answer ${set.trait}; four add ${ROLES[set.role].name}, ${setRoleWords(set)}.`;
}
// The set that answers `trait` for this hero (two pieces worn), or null.
export const setAnswering = (hero, trait) => {
  const id = Object.entries(setsWorn(hero)).find(([s, n]) => n >= SET_ANSWER_AT && SET_BY_ID[s].trait === trait)?.[0];
  return id ? SET_BY_ID[id] : null;
};
