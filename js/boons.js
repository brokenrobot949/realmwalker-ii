// The boons a hero carries (Phase 7, step 2): what each adds, and the words for it. Apart from js/legacy.js so the bonuses
// (js/rules.js) and the Arena (js/arena.js) can read them without the rest of rebirth's rules.

import { BOON_IDS, BOON_BY_ID } from '../data/legacy.js';

// ----- boons -----
// What a boon taken `times` times adds, as a fraction: its size, then half of that, then half again (+5%, +7.5%, +8.75% XP).
export const boonSize = (id, times) => (times > 0 ? BOON_BY_ID[id].size * (2 - Math.pow(2, 1 - times)) : 0);
export const boonsOf = (hero) => hero?.boons ?? {};
// The multipliers a hero's boons give, by the bonus they add to.
export function boonFx(hero) {
  const b = boonsOf(hero), size = (id) => boonSize(id, b[id] ?? 0);
  return {
    xp: 1 + size('xp'), gold: 1 + size('gold'), drop: 1 + size('drop'),
    injury: 1 - size('injury'), rest: 1 - size('rest'), power: 1 + size('power'),
  };
}
const pctText = (x) => `${+(x * 100).toFixed(2)}%`;
// A boon's effect in words at a size: "+7.5% XP", "3% fewer injuries".
export function boonEffect(id, size) {
  const n = pctText(size);
  return { xp: `+${n} XP`, gold: `+${n} gold`, drop: `+${n} finds`, injury: `${n} fewer injuries`, rest: `rests ${n} shorter`, power: `+${n} power` }[BOON_BY_ID[id].fx];
}
// What taking the boon now would give, for its button: "+5% XP", or "+2.5% XP, taken before".
export function boonOfferText(hero, id) {
  const times = boonsOf(hero)[id] ?? 0;
  const now = boonSize(id, times + 1) - boonSize(id, times);
  return boonEffect(id, now) + (times ? ', taken before' : '');
}
// The boons a hero carries, for the Record: "The Teacher's Patience (+7.5% XP), The Old Scars (3% fewer injuries)".
export const boonList = (hero) => BOON_IDS.filter((id) => boonsOf(hero)[id] > 0).map((id) => `${BOON_BY_ID[id].name} (${boonEffect(id, boonSize(id, boonsOf(hero)[id]))})`);

