// Gear looks. A piece's look comes from its armour style, its slot, and its rarity (design doc, Gear and
// loot). Worn armour is looked up as ARMOUR[style][slot][rarity]; the weapon as WEAPONS[family][rarity];
// the relic and the cloak as RELICS[rarity] and CLOAKS[rarity], the same in every style.
//
// A layer ref is { def, color, ... }:
//   def       LPC sheet definition file name, without .json
//   color     a recolour name from the definition's palettes, or one of its variants
//   color2    second recolour slot, for the few items that have one
//   hideHair  skip the hair layer while this is worn (closed helmets, hoods)
//   standIn   animations the art lacks, drawn from its walk sheet instead: 'stand' repeats the standing frame,
//             'walk' plays the walk cycle (for run). See tools/sprites.mjs.
//   bodies    draw another body type's sheet where the item has none, e.g. { male: 'female' }
//   force     recolour an item that ships in one fixed look, by material (`ramp: true` maps by brightness)
//   shimmer   a mythic weapon: sprite.js draws a moving shine over these pixels
// After editing, rerun: node tools/sprites.mjs check, fetch, bake
//
// Art gaps the looks work around (the full list is in CLAUDE.md, "Known art gaps"):
//  - Almost no LPC torso or leg armour has a muscular sheet, so the muscular body wears the male one.
//  - The robe is female-only art and has no thrust, shoot, sit, combat stance, or run. A shirt and trousers in the
//    robe's colour sit under it, so the hero is still dressed in those animations.
//  - Leather, chainmail, plate legs, and arm and foot armour lack the combat stance (and some the run): each
//    has full-coverage clothes under it for the same reason.
//  - Capes and neck pieces lack sit, combat stance, and run.

export const SLOTS = [
  { id: 'weapon', name: 'Weapon' },
  { id: 'helm', name: 'Helm' },
  { id: 'armour', name: 'Armour' },
  { id: 'gloves', name: 'Gloves' },
  { id: 'boots', name: 'Boots' },
  { id: 'relic', name: 'Relic' },
  { id: 'cloak', name: 'Cloak' },
];

// Realmwalker's six rarities and their colours. Mythic drops only as a weapon in the game, but every slot has a
// Mythic look, as the doc asks ("each of the six rarities has its own look in every style and slot").
export const RARITIES = [
  { id: 'common', name: 'Common', color: '#b8b8b8' },
  { id: 'uncommon', name: 'Uncommon', color: '#4fbf5e' },
  { id: 'rare', name: 'Rare', color: '#4a90d9' },
  { id: 'epic', name: 'Epic', color: '#a34fd9' },
  { id: 'legendary', name: 'Legendary', color: '#e0a52c' },
  { id: 'mythic', name: 'Mythic', color: '#ff5c3a' },
];

export const STYLES = [
  { id: 'cloth', name: 'Cloth' },
  { id: 'leather', name: 'Leather' },
  { id: 'mail', name: 'Mail' },
  { id: 'plate', name: 'Plate' },
];

import { setLayers, SET_SLOTS } from './sets.js';

const L = (def, color, more) => ({ def, color, ...more });

// Almost no LPC torso or leg armour has a muscular sheet, so the muscular body wears the male one.
export const BODY_FALLBACK = { muscular: 'male' };
const HIDE_HAIR = { hideHair: true };
const FEMALE_ONLY = { bodies: { male: 'female', muscular: 'female' } };
const ROBE = { ...FEMALE_ONLY };
// Capes and neck pieces have no sit, combat stance, or run art.
const DRAPE = { standIn: { run: 'walk', combat_idle: 'stand' } };

// Under everything: a plain shirt and trousers, so no one is bare where a piece has no art. Gear that brings
// its own shirt or trousers replaces these.
export const UNDERCLOTHES = [L('torso_clothes_longsleeve', 'white'), L('legs_pants', 'brown')];

const shirt = (c) => L('torso_clothes_longsleeve', c);
const pants = (c) => L('legs_pants', c);
const leggings = (c) => L('legs_leggings', c);

export const ARMOUR = {
  cloth: {
    helm: [
      [L('hat_hood_cloth', 'brown', HIDE_HAIR)],
      [L('hat_magic_wizard', 'forest')],
      [L('hat_magic_wizard', 'blue'), L('hat_magic_wizard_belt', 'navy')],
      [L('hat_magic_wizard', 'purple'), L('hat_magic_wizard_belt', 'black'), L('hat_magic_wizard_buckle', 'silver')],
      [L('hat_magic_wizard', 'white'), L('hat_magic_wizard_belt', 'orange'), L('hat_magic_wizard_buckle', 'gold')],
      [L('hat_magic_wizard', 'black'), L('hat_magic_wizard_belt', 'red'), L('hat_magic_wizard_buckle', 'gold')],
    ],
    armour: [
      [shirt('brown'), pants('brown'), L('torso_clothes_robe', 'brown', ROBE), L('belt_robe', 'white')],
      [shirt('forest'), pants('forest'), L('torso_clothes_robe', 'forest green', ROBE), L('belt_sash', 'tan')],
      [shirt('blue'), pants('navy'), L('torso_clothes_robe', 'blue', ROBE), L('belt_sash', 'white')],
      [shirt('purple'), pants('charcoal'), L('torso_clothes_robe', 'purple', ROBE), L('belt_sash', 'black'), L('shoulders_mantal', 'silver')],
      [shirt('white'), pants('gray'), L('torso_clothes_robe', 'white', ROBE), L('belt_sash', 'orange'), L('shoulders_mantal', 'amber')],
      [shirt('red'), pants('black'), L('torso_clothes_robe', 'red', ROBE), L('belt_sash', 'black'), L('shoulders_mantal', 'black')],
    ],
    gloves: [
      [L('wrists_cuffs', 'tan')],
      [L('wrists_cuffs', 'forest')],
      [L('arms_gloves', 'navy')],
      [L('arms_gloves', 'purple'), L('wrists_cuffs', 'white')],
      [L('arms_gloves', 'white'), L('arms_hands_ring_stud', 'gold')],
      [L('arms_gloves', 'black'), L('arms_hands_ring_stud', 'gold'), L('wrists_cuffs', 'red')],
    ],
    boots: [
      [L('feet_slippers', 'brown')],
      [L('feet_shoes_basic', 'forest')],
      [L('feet_shoes_revised', 'navy')],
      [L('feet_boots_fold', 'purple')],
      [L('feet_boots_revised', 'white')],
      [L('feet_boots_revised', 'black')],
    ],
  },

  leather: {
    helm: [
      [L('hat_cap_leather', 'leather')],
      [L('hat_cap_leather', 'forest'), L('hat_cap_leather_feather', 'green')],
      [L('hat_cap_bonnie', 'navy'), L('hat_cap_bonnie_feather', 'blue')],
      [L('hat_hood_cloth', 'purple', HIDE_HAIR)],
      [L('hat_cap_cavalier', 'black'), L('hat_cap_bonnie_feather', 'yellow')],
      [L('hat_hood_cloth', 'black', HIDE_HAIR), L('facial_mask_plain', 'red')],
    ],
    armour: [
      [shirt('tan'), pants('brown'), L('torso_armour_leather', 'leather')],
      [shirt('green'), leggings('walnut'), L('torso_armour_leather', 'leather')],
      [shirt('blue'), leggings('charcoal'), L('torso_armour_leather', 'walnut'), L('bauldron', 'walnut')],
      [shirt('purple'), leggings('black'), L('torso_armour_leather', 'black'), L('bauldron', 'leather'), L('shoulders_mantal', 'purple')],
      [shirt('white'), leggings('walnut'), L('torso_armour_leather', 'walnut', { color2: 'gold' }), L('bauldron', 'leather'), L('shoulders_mantal', 'orange')],
      [shirt('red'), leggings('black'), L('torso_armour_leather', 'black', { color2: 'gold' }), L('bauldron', 'black'), L('shoulders_mantal', 'red')],
    ],
    gloves: [
      [L('wrists_cuffs', 'leather')],
      [L('arms_bracers', 'leather')],
      [L('arms_gloves', 'brown'), L('arms_bracers', 'leather')],
      [L('arms_gloves', 'black'), L('arms_bracers', 'silver')],
      [L('arms_gloves', 'black'), L('arms_bracers', 'gold')],
      [L('arms_gloves', 'red'), L('arms_bracers', 'gold'), L('arms_hands_ring_stud', 'gold')],
    ],
    boots: [
      [L('feet_shoes_basic', 'brown')],
      [L('feet_boots_basic', 'brown')],
      [L('feet_boots_fold', 'walnut')],
      [L('feet_boots_fold', 'black')],
      [L('feet_boots_rim', 'walnut')],
      [L('feet_boots_rim', 'black'), L('feet_plate_toe', 'gold')],
    ],
  },

  mail: {
    helm: [
      [L('hat_helmet_mail', 'steel', HIDE_HAIR)],
      [L('hat_helmet_nasal', 'steel')],
      [L('hat_helmet_spangenhelm', 'steel', HIDE_HAIR)],
      [L('hat_helmet_norman', 'silver')],
      [L('hat_helmet_spangenhelm', 'gold', HIDE_HAIR)],
      [L('hat_helmet_spangenhelm_viking', 'soot', HIDE_HAIR)],
    ],
    armour: [
      [shirt('brown'), pants('walnut'), L('torso_chainmail', 'steel')],
      [shirt('charcoal'), pants('charcoal'), L('torso_chainmail', 'steel'), L('torso_jacket_tabard', 'green')],
      [shirt('charcoal'), pants('charcoal'), L('torso_chainmail', 'steel'), L('torso_jacket_tabard', 'blue'), L('legs_armour', 'steel')],
      [shirt('charcoal'), pants('charcoal'), L('torso_chainmail', 'silver'), L('torso_jacket_tabard', 'purple'), L('legs_armour', 'silver'), L('shoulders_pauldrons', 'silver')],
      [shirt('charcoal'), pants('charcoal'), L('torso_chainmail', 'gold'), L('torso_jacket_tabard', 'white'), L('legs_armour', 'gold'), L('shoulders_pauldrons', 'gold')],
      [shirt('black'), pants('black'), L('torso_chainmail', 'soot'), L('torso_jacket_tabard', 'red'), L('legs_armour', 'soot'), L('shoulders_pauldrons', 'gold')],
    ],
    gloves: [
      [L('wrists_cuffs', 'brown')],
      [L('arms_gloves', 'brown')],
      [L('arms_gloves', 'charcoal'), L('arms_bracers', 'steel')],
      [L('arms_gloves', 'charcoal'), L('arms_bracers', 'silver')],
      [L('arms_gloves', 'charcoal'), L('arms_bracers', 'gold')],
      [L('arms_gloves', 'black'), L('arms_bracers', 'soot')],
    ],
    boots: [
      [L('feet_boots_basic', 'brown')],
      [L('feet_boots_rim', 'walnut')],
      [L('feet_boots_fold', 'charcoal'), L('feet_plate_toe', 'steel')],
      [L('feet_boots_rim', 'black'), L('feet_plate_toe', 'silver')],
      [L('feet_boots_rim', 'black'), L('feet_plate_toe_thick', 'gold')],
      [L('feet_boots_rim', 'black'), L('feet_plate_toe_thick', 'soot')],
    ],
  },

  plate: {
    helm: [
      [L('hat_helmet_nasal', 'steel')],
      [L('hat_helmet_kettle', 'steel')],
      [L('hat_helmet_barbuta', 'steel', HIDE_HAIR)],
      [L('hat_helmet_armet', 'silver', HIDE_HAIR), L('hat_accessory_plumage', 'purple')],
      [L('hat_helmet_armet', 'gold', HIDE_HAIR), L('hat_accessory_plumage', 'orange')],
      [L('hat_helmet_greathelm', 'soot', HIDE_HAIR), L('hat_accessory_plumage', 'red')],
    ],
    armour: [
      [shirt('brown'), pants('walnut'), L('torso_armour_plate', 'steel'), L('legs_armour', 'steel')],
      [shirt('charcoal'), pants('charcoal'), L('torso_armour_plate', 'steel'), L('legs_armour', 'steel'), L('belt_obi', 'green')],
      [shirt('charcoal'), pants('charcoal'), L('torso_armour_plate', 'steel'), L('legs_armour', 'steel'), L('belt_obi', 'blue')],
      [shirt('charcoal'), pants('charcoal'), L('torso_armour_plate', 'silver'), L('legs_armour', 'silver'), L('shoulders_pauldrons', 'silver'), L('belt_obi', 'purple')],
      [shirt('charcoal'), pants('charcoal'), L('torso_armour_plate', 'gold'), L('legs_armour', 'gold'), L('shoulders_pauldrons', 'gold'), L('belt_obi', 'white')],
      [shirt('black'), pants('black'), L('torso_armour_plate', 'soot'), L('legs_armour', 'soot'), L('shoulders_pauldrons', 'gold'), L('belt_obi', 'red')],
    ],
    gloves: [
      [L('arms_gloves', 'brown')],
      [L('arms_gloves', 'charcoal'), L('arms_bracers', 'iron')],
      [L('arms_gloves', 'steel'), L('arms_armour', 'steel')],
      [L('arms_gloves', 'silver'), L('arms_armour', 'silver')],
      [L('arms_gloves', 'gold'), L('arms_armour', 'gold')],
      [L('arms_gloves', 'soot'), L('arms_armour', 'soot')],
    ],
    boots: [
      [L('feet_boots_basic', 'brown')],
      [L('feet_boots_rim', 'charcoal'), L('feet_plate_toe', 'iron')],
      [L('feet_boots_basic', 'charcoal'), L('feet_armour', 'steel')],
      [L('feet_boots_basic', 'charcoal'), L('feet_armour', 'silver')],
      [L('feet_boots_basic', 'charcoal'), L('feet_armour', 'gold')],
      [L('feet_boots_basic', 'black'), L('feet_armour', 'soot'), L('feet_plate_toe_thick', 'gold')],
    ],
  },
};

export const RELICS = [
  [L('neck_charm_oval', 'iron', DRAPE)],
  [L('neck_amulet_star', 'bronze_green', DRAPE)],
  [L('neck_amulet_dangle', 'silver_blue', DRAPE)],
  [L('neck_gem_trilliant', 'purple', DRAPE)],
  [L('neck_amulet_star', 'gold_orange', DRAPE)],
  [L('neck_amulet_dangle', 'gold_red', DRAPE)],
];

export const CLOAKS = [
  [L('cape_tattered', 'brown', DRAPE)],
  [L('cape_solid', 'forest', DRAPE)],
  [L('cape_solid', 'blue', DRAPE)],
  [L('cape_solid', 'purple', DRAPE), L('cape_trim', 'silver', DRAPE)],
  [L('cape_solid', 'white', DRAPE), L('cape_trim', 'gold', DRAPE)],
  [L('cape_solid', 'black', DRAPE), L('cape_trim', 'red', DRAPE)],
];

// The revised heater shield: wood, painted face, metal trim. All three have art for every animation.
const heater = (wood, paint, trim) => [
  L('shield_heater_revised_wood', wood),
  L('shield_heater_revised_paint', paint),
  L('shield_heater_revised_trim', trim),
];
const SHIMMER = { shimmer: true };
const arrow = L('weapon_ranged_bow_arrow', 'arrow');
const quiver = L('quiver', 'quiver');

// Weapon families, from Realmwalker's class gear styles. The sword family carries the shield; the bow family
// the quiver.
export const WEAPONS = {
  sword: [
    [L('weapon_sword_arming', 'iron'), ...heater('oak', 'brown', 'iron')],
    [L('weapon_sword_arming', 'steel'), ...heater('oak', 'green', 'iron')],
    [L('weapon_sword_arming', 'silver'), ...heater('walnut', 'blue', 'steel')],
    [L('weapon_sword_longsword', 'longsword'), ...heater('walnut', 'purple', 'silver')],
    [L('weapon_sword_arming', 'gold'), ...heater('mahogany', 'white', 'gold')],
    [L('weapon_sword_glowsword', 'red', SHIMMER), ...heater('mahogany', 'black', 'gold')],
  ],
  bow: [
    [L('weapon_ranged_bow_normal', 'light'), arrow, quiver],
    [L('weapon_ranged_bow_normal', 'dark'), arrow, quiver],
    [L('weapon_ranged_bow_recurve', 'medium'), arrow, quiver],
    [L('weapon_ranged_bow_recurve', 'silver'), arrow, quiver],
    [L('weapon_ranged_bow_great', 'gold'), arrow, quiver],
    [L('weapon_ranged_bow_great', 'red', SHIMMER), arrow, quiver],
  ],
  staff: [
    [L('weapon_magic_simple', 'simple')],
    [L('weapon_magic_gnarled', 'medium')],
    [L('weapon_magic_loop', 'dark')],
    [L('weapon_magic_diamond', 'silver')],
    [L('weapon_magic_s', 'gold')],
    [L('weapon_magic_crystal', 'red', SHIMMER)],
  ],
  // LPC has one dagger, in one fixed look, so its rarities are that dagger recoloured by brightness.
  dagger: [
    [L('weapon_sword_dagger', 'dagger')],
    [L('weapon_sword_dagger', 'bronze', { force: 'metal', variant: 'dagger', ramp: true })],
    [L('weapon_sword_dagger', 'silver', { force: 'metal', variant: 'dagger', ramp: true })],
    [L('weapon_sword_dagger', 'ceramic', { force: 'metal', variant: 'dagger', ramp: true })],
    [L('weapon_sword_dagger', 'gold', { force: 'metal', variant: 'dagger', ramp: true })],
    [L('weapon_sword_dagger', 'copper', { force: 'metal', variant: 'dagger', ramp: true, shimmer: true })],
  ],
  // The Berserker's line (Phase 4). LPC has one war axe, in one fixed look, so its rarities are recoloured by
  // brightness, as the dagger's are. Walk, slash and hurt art only: the hero walks or stands rather than lose it.
  axe: [
    [L('weapon_blunt_waraxe', 'waraxe')],
    [L('weapon_blunt_waraxe', 'bronze', { force: 'metal', variant: 'waraxe', ramp: true })],
    [L('weapon_blunt_waraxe', 'silver', { force: 'metal', variant: 'waraxe', ramp: true })],
    [L('weapon_blunt_waraxe', 'ceramic', { force: 'metal', variant: 'waraxe', ramp: true })],
    [L('weapon_blunt_waraxe', 'gold', { force: 'metal', variant: 'waraxe', ramp: true })],
    [L('weapon_blunt_waraxe', 'copper', { force: 'metal', variant: 'waraxe', ramp: true, shimmer: true })],
  ],
};

// The layers for one slot of a hero's gear. `style` is the armour style, `family` the weapon family; `set`, a set piece's
// set (data/sets.js), drawn in the set's own look in that style.
export function slotLayers(slot, rarity, { style, family, set = null }) {
  if (rarity == null) return [];
  if (set && SET_SLOTS.includes(slot)) return setLayers(set, slot, rarity, style);
  if (slot === 'weapon') return WEAPONS[family][rarity];
  if (slot === 'relic') return RELICS[rarity];
  if (slot === 'cloak') return CLOAKS[rarity];
  return ARMOUR[style][slot][rarity];
}

// Every gear layer, for tools/sprites.mjs.
export function gearRefs() {
  const out = [];
  for (const [style, slots] of Object.entries(ARMOUR)) {
    for (const [slot, looks] of Object.entries(slots)) looks.forEach((look, r) => look.forEach((ref) => out.push([ref, `${style} ${slot} ${RARITIES[r].name}`])));
  }
  for (const [fam, looks] of Object.entries(WEAPONS)) looks.forEach((look, r) => look.forEach((ref) => out.push([ref, `${fam} weapon ${RARITIES[r].name}`])));
  RELICS.forEach((look, r) => look.forEach((ref) => out.push([ref, `relic ${RARITIES[r].name}`])));
  CLOAKS.forEach((look, r) => look.forEach((ref) => out.push([ref, `cloak ${RARITIES[r].name}`])));
  UNDERCLOTHES.forEach((ref) => out.push([ref, 'underclothes']));
  return out;
}
