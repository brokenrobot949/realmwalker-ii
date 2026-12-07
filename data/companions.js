// The eight companions hired at the Adventurers' Guild (design doc, The companion slot). Each answers one trait and
// holds one of four roles, two companions to a role. Phase 4, step 1 draws them for Rob to judge in the sprite lab;
// their part in runs comes in step 3.
//
// A companion is drawn as a hero is, layer by layer (js/sprite.js companionLook), but with a look of their own rather
// than a class's: no gear to manage, their outfit improving with bond (Rob's choice, Phase 4 plan): rank 1 wears
// Common pieces in their armour style, each rank one rarity better, rank 5 Legendary. What marks each of them out
// (their weapon, horns, a helm, an amulet, a cape, an apron) is worn at every rank.
//
//   race, who  how the Guild describes them (the doc's words)
//   answers    the trait they answer in runs; role: guard, striker, mender or delver
//   body, head, skin, hairStyle, hairColor, beard, extras   the figure, as data/races.js builds a hero's
//   style      the armour style their armour, gloves and boots are drawn in, by bond
//   own        slot -> layers worn at every rank in place of that slot's look (the weapon's are marked as a hero's)
//   cloakFrom  the bond rank from which a cape in the rank's rarity is worn, when `own` has no cloak
//   attack     the animation their attacks play
// After editing, rerun: node tools/sprites.mjs check, fetch, bake

import { ARMOUR, CLOAKS, UNDERCLOTHES } from './items.js';
import { SHORT_BODIES } from './races.js';

const L = (def, color, more) => ({ def, color, ...more });
const DRAPE = { standIn: { run: 'walk', combat_idle: 'stand' } };
const BEARD_LAYERS = {
  long: ['beards_winter', 'beards_walrus'], full: ['beards_beard'], trimmed: ['beards_trimmed'], moustache: ['beards_mustache'],
};

export const ROLES = {
  guard: { name: 'Guard', does: 'fewer injuries' },
  striker: { name: 'Striker', does: 'more power' },
  mender: { name: 'Mender', does: 'shorter rests' },
  delver: { name: 'Delver', does: 'better loot rooms' },
};
export const BOND_RANKS = 5;

export const COMPANIONS = {
  osric: {
    name: 'Osric Hale', race: 'Human', answers: 'Undead', role: 'mender', attack: 'slash',
    who: 'An exorcist of the Church, who spent fifteen years hunting what the Hollow Choir left behind.',
    body: 'male', head: 'heads_human_male', skin: 'taupe', hairStyle: 'parted', hairColor: 'dark_gray', beard: 'full',
    style: 'cloth', cloakFrom: 4,
    own: { weapon: [L('weapon_blunt_mace', 'mace')], relic: [L('neck_amulet_cross', 'silver_red', DRAPE)] },
  },
  sable: {
    name: 'Sable Vey', race: 'Tiefling', answers: 'Infernal', role: 'striker', attack: 'spellcast',
    who: 'A Tiefling ash-walker, raised in the ruins of Emberfall.',
    body: 'female', head: 'heads_human_female', skin: 'blue', hairStyle: 'long_tied', hairColor: 'ash',
    extras: [L('head_horns_curled', 'charcoal'), L('tail_lizard', '$skin')],
    style: 'leather', cloakFrom: 4,
    own: { weapon: [L('weapon_magic_crystal', 'orange')] },
  },
  durra: {
    name: 'Durra Stonejaw', race: 'Dwarf', answers: 'Armoured', role: 'striker', attack: 'slash',
    who: 'A Dwarf quarry-breaker from Cragside.',
    body: 'muscular', head: 'heads_human_male_plump', skin: 'light', hairStyle: 'bedhead', hairColor: 'black', beard: 'long',
    style: 'mail', cloakFrom: 4,
    own: { weapon: [L('weapon_blunt_waraxe', 'waraxe')] },
  },
  garrick: {
    name: 'Garrick Mott', race: 'Human', answers: 'Swarm', role: 'guard', attack: 'thrust',
    who: 'A pikeman, retired from Mira\'s Wardens.',
    body: 'male', head: 'heads_human_male', skin: 'brown', hairStyle: 'plain', hairColor: 'gray', beard: 'moustache',
    style: 'plate', cloakFrom: 4,
    own: { helm: [L('hat_helmet_kettle', 'steel')], weapon: [L('weapon_polearm_halberd', 'halberd')] },
  },
  liesl: {
    name: 'Liesl Varro', race: 'Elf', answers: 'Warded', role: 'delver', attack: 'spellcast',
    who: 'An Elf wardbreaker, Aldric Vane\'s last student and keeper of his archive.',
    body: 'female', head: 'heads_human_female', skin: 'olive', hairStyle: 'bob', hairColor: 'dark_brown',
    extras: [L('head_ears_elven', '$skin')],
    style: 'cloth', cloakFrom: 4,
    own: { weapon: [L('weapon_magic_gnarled', 'medium')] },
  },
  tamsin: {
    name: 'Tamsin Bramblefoot', race: 'Halfling', answers: 'Elusive', role: 'delver', attack: 'shoot',
    who: 'A Halfling tracker from Thornwood.',
    body: 'short_female', head: 'heads_human_female_small', skin: 'light', hairStyle: 'curly_short', hairColor: 'ginger',
    style: 'leather', cloakFrom: 4,
    own: { weapon: [L('weapon_ranged_bow_recurve', 'medium'), L('weapon_ranged_bow_arrow', 'arrow'), L('quiver', 'quiver')] },
  },
  rusk: {
    name: 'Rusk Ondrak', race: 'Orc', answers: 'Beasts', role: 'guard', attack: 'thrust',
    who: 'An Orc beast-hunter from Wolfsbane Hollow.',
    body: 'muscular', head: 'heads_orc_male', skin: 'dark_green', hairStyle: 'shorthawk', hairColor: 'black',
    style: 'leather',
    own: { cloak: [L('cape_tattered', 'walnut', DRAPE)], weapon: [L('weapon_polearm_spear', 'iron')] },
  },
  nell: {
    name: 'Nell Marrow', race: 'Goblin', answers: 'Venomous', role: 'mender', attack: 'slash',
    who: 'A Goblin apothecary from the Sunken Marsh.',
    // a goblin's head on the Halfling's shortened body
    body: 'short_female', head: 'heads_goblin', skin: 'green', hairStyle: 'ponytail', hairColor: 'dark_gray',
    style: 'leather', cloakFrom: 4,
    // her own shirt in the rank's colour, under a leather apron
    armour: ['tan', 'green', 'blue', 'purple', 'white'].map((c) => [L('torso_clothes_longsleeve', c), L('legs_pants', 'walnut'), L('torso_aprons_apron', 'leather')]),
    own: { weapon: [L('weapon_sword_dagger', 'dagger')] },
  },
};

const fill = (c, ref) => ({ ...ref, color: ref.color === '$skin' ? c.skin : ref.color === '$hair' ? c.hairColor : ref.color });

// What a companion wears at a bond rank (1 to 5), slot by slot, in the order a hero's gear is drawn.
export function companionPieces(c, rank) {
  const r = Math.max(1, Math.min(BOND_RANKS, rank)) - 1;
  const out = [];
  const slot = (id, looks) => { if (c.own?.[id]) out.push(...(id === 'weapon' ? c.own[id].map((p) => ({ ...p, weapon: true })) : c.own[id])); else if (looks) out.push(...looks); };
  slot('weapon', null);
  slot('helm', null);
  slot('armour', c.armour?.[r] ?? ARMOUR[c.style].armour[r]);
  slot('gloves', ARMOUR[c.style].gloves[r]);
  slot('boots', ARMOUR[c.style].boots[r]);
  slot('relic', null);
  slot('cloak', c.cloakFrom && rank >= c.cloakFrom ? CLOAKS[r] : null);
  return out;
}

// The layers that make the figure itself: skin, head, ears or horns, hair and beard.
export function companionBase(c) {
  const out = [{ def: 'body', color: c.skin }, { def: c.head, color: c.skin }, ...(c.extras ?? []).map((e) => fill(c, e))];
  if (c.hairStyle) out.push({ def: `hair_${c.hairStyle}`, color: c.hairColor });
  for (const def of BEARD_LAYERS[c.beard] ?? []) out.push({ def, color: c.hairColor });
  return out;
}

// Every companion layer, for tools/sprites.mjs: each only for the body sheet that companion is drawn on.
export function companionRefs() {
  const out = [];
  for (const [id, c] of Object.entries(COMPANIONS)) {
    // the Halfling's short bodies are cut from the male and female sheets
    const where = { sheet: SHORT_BODIES[c.body] ?? c.body, short: !!SHORT_BODIES[c.body] };
    const refs = [...UNDERCLOTHES, ...companionBase(c)];
    for (let rank = 1; rank <= BOND_RANKS; rank++) refs.push(...companionPieces(c, rank));
    for (const ref of refs) { const { weapon, ...plain } = ref; out.push([plain, `companion ${id}`, where]); }
  }
  return out;
}
