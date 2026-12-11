// The sets in the game (Phase 5, step 5; Rob's choice 13), shared by the simulation, the screens, the checks and the
// simulator. Nothing here touches the page, the clock or the dice.
//
// Each dungeon and raid drops its own four-piece set (data/sets.js): the helm, armour, gloves and boots, in the hero's own
// armour style in the set's colours. Since the Sigils (Rob's plan of 11 December 2026, tools/sigils-plan.md) what is worn no
// longer counts toward a set: the enchanter draws a set piece's sigil, for dust, into the hero's Sigil Book (`hero.sigils`,
// the slots drawn of each set), the piece left as it was, and the hero carries up to four sigils, one for each set slot
// (`hero.carry`). Carried sigils do what worn pieces did: two of a set answer its trait, everywhere, as a companion's answer
// does (the same trait never counts twice); four add its role, at a rank-1 companion's strength, the stronger counting when
// the companion along has the same role (js/guild.js roleOf), and power in the set's own run and its Ascended tiers (Rob's
// option C after Phase 5: SET_HOME_POWER, about 4 points there). The book is the hero's own: it starts empty and empties at
// the rite, so no power crosses to the next hero.

import { SETS, SET_BY_ID, SET_SLOTS, SET_ANSWER_AT, SET_ROLE_AT, SET_HOME_POWER, setPieceName } from '../data/sets.js';
import { RUN_BY_ID } from '../data/dungeons.js';
import { ROLES } from '../data/companions.js';
import { keepFx } from './stronghold.js';

// ----- the Sigil Book -----
export const hasSigil = (hero, id, slot) => !!hero.sigils?.[id]?.includes(slot);
export const sigilsDrawn = (hero, id) => hero.sigils?.[id]?.length ?? 0;
// A set piece whose sigil this hero has not drawn: kept safe from salvage until it is.
export const undrawn = (hero, item) => !!item?.set && SET_SLOTS.includes(item.slot) && !hasSigil(hero, item.set, item.slot);
// A sigil's price in dust: 10 + 2 x the level of the set's run, less with the keep's Runeworks.
export const sigilPrice = (hero, id) => Math.round((10 + 2 * RUN_BY_ID[SET_BY_ID[id].run].level) * keepFx(hero).dust);
// Why `item` cannot have its sigil drawn now, or null.
export function drawBlocked(hero, item) {
  if (!item?.set || !SET_BY_ID[item.set] || !SET_SLOTS.includes(item.slot)) return 'Not a set piece.';
  if (item.sealed) return 'Open it first.';
  if (hasSigil(hero, item.set, item.slot)) return 'Its sigil is drawn already.';
  if (hero.dust < sigilPrice(hero, item.set)) return 'Not enough dust.';
  return null;
}
// The pieces worn or in the bag whose sigils could be drawn (one for each set and slot, the worn piece first).
export function piecesToDraw(hero) {
  const seen = new Set(), out = [];
  for (const i of [...SET_SLOTS.map((s) => hero.gear[s]).filter(Boolean), ...hero.bag]) {
    const key = `${i.set}:${i.slot}`;
    if (!undrawn(hero, i) || seen.has(key)) continue;
    seen.add(key);
    out.push(i);
  }
  return out;
}
// The sets with a sigil drawn, in the order of data/sets.js.
export const setsDrawn = (hero) => SETS.filter((s) => sigilsDrawn(hero, s.id) > 0);
// Carried sigils of a set; and whether every drawn sigil of it is carried.
export const carriedOf = (hero, id) => SET_SLOTS.filter((slot) => hero.carry?.[slot] === id).length;
export const allCarried = (hero, id) => (hero.sigils?.[id] ?? []).every((slot) => hero.carry?.[slot] === id);

// How many sigils of each set the hero carries: { setId: count }. (Only a sigil drawn counts, whatever `carry` says.)
export function setsCarried(hero) {
  const out = {};
  for (const slot of SET_SLOTS) {
    const id = hero.carry?.[slot];
    if (id && SET_BY_ID[id] && hasSigil(hero, id, slot)) out[id] = (out[id] ?? 0) + 1;
  }
  return out;
}
export const setCount = (hero, id) => setsCarried(hero)[id] ?? 0;
// The traits the hero's sets answer (two sigils carried or more).
export const setAnswers = (hero) => Object.entries(setsCarried(hero)).filter(([, n]) => n >= SET_ANSWER_AT).map(([id]) => SET_BY_ID[id].trait);
// The set whose role works (four sigils carried), or null.
export function fullSet(hero) {
  const id = Object.entries(setsCarried(hero)).find(([, n]) => n >= SET_ROLE_AT)?.[0];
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
// The run card's line for a set's sigils: "No Rimelock sigils drawn yet. Two carried answer Armoured; four add Guard, ...",
// "Rimelock sigils: 3 drawn, 2 carried. Two carried answer Armoured." and, at four carried, "Rimelock sigils: 4 drawn, 4 carried.
// Answers Armoured; Guard, 15% fewer injuries, and +2% power in the Frostbound Vault."
export function setLine(hero, set) {
  const d = sigilsDrawn(hero, set.id), c = setCount(hero, set.id);
  const role = `${ROLES[set.role].name}, ${setRoleWords(set)}`;
  if (!d) return `No ${set.word} sigils drawn yet. Two carried answer ${set.trait}; four add ${role}.`;
  const head = `${set.word} sigils: ${d} drawn, ${c} carried.`;
  if (c >= SET_ROLE_AT) return `${head} Answers ${set.trait}; ${role}.`;
  return `${head} Two carried answer ${set.trait}.`;
}
// The set that answers `trait` for this hero (two sigils carried), or null.
export const setAnswering = (hero, trait) => {
  const id = Object.entries(setsCarried(hero)).find(([s, n]) => n >= SET_ANSWER_AT && SET_BY_ID[s].trait === trait)?.[0];
  return id ? SET_BY_ID[id] : null;
};
