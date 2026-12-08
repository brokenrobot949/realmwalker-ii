// The sets (design doc, Gear and loot, New in II): each dungeon and raid has a named four-piece set in its own look. Two
// pieces worn answer one of the run's traits, everywhere, like a companion's answer (the same trait never counts twice);
// four add a role, at a rank-1 companion's strength (data/companions.js ROLES), the stronger counting when the companion
// along has the same role. Rob approved the Phase 5 plan (8 December 2026): 19 sets, from dungeons and raids only; the
// pieces are the helm, armour, gloves and boots (weapon, relic and cloak stay free for power and properties); each piece is
// drawn in the hero's own armour style in the set's colours, with an Epic look and a Legendary one (a set piece is never
// below Epic, and reforging takes it to Legendary). Phase 5, step 1 shows them in the sprite lab only; step 5 brings them
// into the game.
//
// A set's look is built by one rule (`setLayers`) from a few fields, so every set works in all four styles:
//   word     what the set and its pieces are called ("the Ashwarden set", "Ashwarden Helm")
//   run      the dungeon or raid it drops from (data/dungeons.js); trait, the one of its traits it answers; role, its role
//   metal    the tint of its plate, mail, helms, greaves and bracers (an LPC metal or all-palette colour)
//   trim     its second metal: plate toes, pauldrons from Legendary, the leather armour's buckles
//   cloth    a cloth colour every dyed piece offers (tabard, obi, wizard hat, caps); cloth2, a second one (feathers, sashes,
//            the wizard hat's band)
//   robe     the robe's colour (LPC's robe comes in ten)
//   dye      a soft colour for hoods, leather, boots and gloves; plume, for plumes, mantles and cuffs (any palette colour)
//   buckle   the wizard hat's buckle and the celestial hat's trim (a plain metal)
//   helms    the helm's shape in each style: plate and mail a helmet, leather a hood or a cap, cloth a hood or a hat
// After editing, rerun: node tools/sprites.mjs check, fetch, bake

const L = (def, color, more) => ({ def, color, ...more });
const HIDE_HAIR = { hideHair: true };
const FEMALE_ONLY = { bodies: { male: 'female', muscular: 'female' } };

// Helmets and hoods that cover the hair.
const COVERS = new Set([
  'hat_helmet_mail', 'hat_helmet_spangenhelm', 'hat_helmet_spangenhelm_viking', 'hat_helmet_barbuta', 'hat_helmet_barbuta_simple',
  'hat_helmet_armet', 'hat_helmet_armet_simple', 'hat_helmet_greathelm', 'hat_helmet_close', 'hat_helmet_sugarloaf',
  'hat_helmet_sugarloaf_simple', 'hat_helmet_bascinet', 'hat_helmet_bascinet_round', 'hat_helmet_xeon', 'hat_hood_cloth',
]);
// Helmets with a second colour (the kettle's lining, the barbarian's strands), taken from the set's dye.
const TWO_TONE = new Set(['hat_helmet_kettle', 'hat_helmet_barbarian', 'hat_helmet_barbarian_nasal', 'hat_helmet_barbarian_viking']);
// The feather each cap takes from Legendary.
const FEATHER = { hat_cap_leather: 'hat_cap_leather_feather', hat_cap_bonnie: 'hat_cap_bonnie_feather', hat_cap_cavalier: 'hat_cap_cavalier_feather' };

export const SETS = [
  // the Old Realm
  { id: 'ashwarden', word: 'Ashwarden', run: 'ashen_crypt', trait: 'Undead', role: 'guard',
    metal: 'smoke', trim: 'copper', cloth: 'gray', cloth2: 'orange', robe: 'dark gray', dye: 'charcoal', plume: 'red_orange', buckle: 'copper',
    helms: { plate: 'hat_helmet_bascinet', mail: 'hat_helmet_mail', leather: 'hat_hood_cloth', cloth: 'hat_hood_cloth' } },
  { id: 'nightshade', word: 'Nightshade', run: 'wolfsbane_hollow', trait: 'Venomous', role: 'delver',
    metal: 'olivine', trim: 'bronze', cloth: 'green', cloth2: 'purple', robe: 'forest green', dye: 'swamp', plume: 'amethyst', buckle: 'bronze',
    helms: { plate: 'hat_helmet_sugarloaf_simple', mail: 'hat_helmet_barbarian', leather: 'hat_cap_leather', cloth: 'hat_magic_wizard' } },
  { id: 'hangman', word: "Hangman's", run: 'gallows_hill', trait: 'Elusive', role: 'striker',
    metal: 'iron', trim: 'brass', cloth: 'black', cloth2: 'tan', robe: 'black', dye: 'umber', plume: 'linen', buckle: 'brass',
    helms: { plate: 'hat_helmet_close', mail: 'hat_helmet_kettle', leather: 'hat_hood_cloth', cloth: 'hat_hood_cloth' } },
  { id: 'tidebell', word: 'Tidebell', run: 'drowned_chapel', trait: 'Undead', role: 'mender',
    metal: 'aegean', trim: 'bronze', cloth: 'teal', cloth2: 'white', robe: 'blue', dye: 'neptune', plume: 'mint', buckle: 'bronze',
    helms: { plate: 'hat_helmet_bascinet_round', mail: 'hat_helmet_norman', leather: 'hat_cap_bonnie', cloth: 'hat_magic_celestial' } },
  { id: 'cinderseal', word: 'Cinderseal', run: 'emberfall_catacombs', trait: 'Warded', role: 'guard',
    metal: 'umber', trim: 'gold', cloth: 'tan', cloth2: 'orange', robe: 'brown', dye: 'chocolate', plume: 'apricot', buckle: 'gold',
    helms: { plate: 'hat_helmet_flattop', mail: 'hat_helmet_spangenhelm', leather: 'hat_hood_cloth', cloth: 'hat_magic_wizard' } },
  { id: 'mawfire', word: 'Mawfire', run: 'cinder_maw', trait: 'Infernal', role: 'striker',
    metal: 'red_orange', trim: 'copper', cloth: 'orange', cloth2: 'black', robe: 'red', dye: 'garnet', plume: 'lemon', buckle: 'copper',
    helms: { plate: 'hat_helmet_horned', mail: 'hat_helmet_barbarian_viking', leather: 'hat_cap_cavalier', cloth: 'hat_hood_cloth' } },
  { id: 'thornwall', word: 'Thornwall', run: 'siege_of_thornwood', trait: 'Swarm', role: 'guard',
    metal: 'bronze', trim: 'iron', cloth: 'maroon', cloth2: 'white', robe: 'dark brown', dye: 'oak', plume: 'cerise', buckle: 'iron',
    helms: { plate: 'hat_helmet_barbuta_simple', mail: 'hat_helmet_kettle', leather: 'hat_cap_leather', cloth: 'hat_magic_wizard' } },
  { id: 'siltcourt', word: 'Silt Court', run: 'sunken_court', trait: 'Warded', role: 'delver',
    metal: 'pearl', trim: 'gold', cloth: 'lavender', cloth2: 'white', robe: 'white', dye: 'mauve', plume: 'periwinkle', buckle: 'gold',
    helms: { plate: 'hat_helmet_armet_simple', mail: 'hat_helmet_norman', leather: 'hat_hood_cloth', cloth: 'hat_magic_celestial' } },
  { id: 'cantor', word: "Cantor's", run: 'ember_conclave', trait: 'Infernal', role: 'striker',
    metal: 'brass', trim: 'gold', cloth: 'red', cloth2: 'yellow', robe: 'red', dye: 'ochre', plume: 'mustard', buckle: 'gold',
    helms: { plate: 'hat_helmet_pointed', mail: 'hat_helmet_spangenhelm', leather: 'hat_cap_bonnie', cloth: 'hat_magic_celestial' } },
  // the Frostmarch
  { id: 'rimelock', word: 'Rimelock', run: 'frostbound_vault', trait: 'Armoured', role: 'guard',
    metal: 'ice', trim: 'silver', cloth: 'sky', cloth2: 'white', robe: 'white', dye: 'powder', plume: 'azure', buckle: 'silver',
    helms: { plate: 'hat_helmet_greathelm', mail: 'hat_helmet_spangenhelm', leather: 'hat_hood_cloth', cloth: 'hat_hood_cloth' } },
  { id: 'amberheart', word: 'Amberheart', run: 'resin_halls', trait: 'Venomous', role: 'mender',
    metal: 'amber', trim: 'gold', cloth: 'yellow', cloth2: 'forest', robe: 'brown', dye: 'honey', plume: 'fern', buckle: 'gold',
    helms: { plate: 'hat_helmet_morion', mail: 'hat_helmet_morion', leather: 'hat_cap_cavalier', cloth: 'hat_magic_wizard' } },
  { id: 'barrowgold', word: 'Barrowgold', run: 'kingsbarrow', trait: 'Undead', role: 'delver',
    metal: 'dove', trim: 'gold', cloth: 'navy', cloth2: 'yellow', robe: 'blue', dye: 'slate', plume: 'mustard', buckle: 'gold',
    helms: { plate: 'hat_helmet_legion', mail: 'hat_helmet_nasal', leather: 'hat_hood_cloth', cloth: 'hat_magic_celestial' } },
  { id: 'auroral', word: 'Auroral', run: 'frozen_host', trait: 'Swarm', role: 'striker',
    metal: 'cerulean', trim: 'silver', cloth: 'green', cloth2: 'teal', robe: 'forest green', dye: 'midnight', plume: 'spring', buckle: 'silver',
    helms: { plate: 'hat_helmet_sugarloaf', mail: 'hat_helmet_spangenhelm_viking', leather: 'hat_cap_leather', cloth: 'hat_magic_wizard' } },
  // the Unmapped Vale
  { id: 'inkbound', word: 'Inkbound', run: 'inkwell', trait: 'Warded', role: 'delver',
    metal: 'midnight', trim: 'silver', cloth: 'navy', cloth2: 'white', robe: 'black', dye: 'indigo', plume: 'ivory', buckle: 'silver',
    helms: { plate: 'hat_helmet_close', mail: 'hat_helmet_mail', leather: 'hat_hood_cloth', cloth: 'hat_hood_cloth' } },
  { id: 'mirrorscale', word: 'Mirrorscale', run: 'mirror_grotto', trait: 'Beasts', role: 'mender',
    metal: 'periwinkle', trim: 'silver', cloth: 'white', cloth2: 'sky', robe: 'light gray', dye: 'denim', plume: 'pearl', buckle: 'silver',
    helms: { plate: 'hat_helmet_xeon', mail: 'hat_helmet_norman', leather: 'hat_cap_bonnie', cloth: 'hat_magic_celestial' } },
  { id: 'starless', word: 'Starless', run: 'sunless_observatory', trait: 'Elusive', role: 'mender',
    metal: 'shadow', trim: 'brass', cloth: 'purple', cloth2: 'yellow', robe: 'purple', dye: 'plum', plume: 'lemon', buckle: 'brass',
    helms: { plate: 'hat_helmet_barbuta', mail: 'hat_helmet_kettle', leather: 'hat_hood_cloth', cloth: 'hat_magic_celestial' } },
  // the Threshold
  { id: 'wyvernstep', word: 'Wyvernstep', run: 'split_stair', trait: 'Beasts', role: 'striker',
    metal: 'emerald', trim: 'bronze', cloth: 'forest', cloth2: 'tan', robe: 'forest green', dye: 'fern', plume: 'apricot', buckle: 'bronze',
    helms: { plate: 'hat_helmet_maximus', mail: 'hat_helmet_barbarian_nasal', leather: 'hat_cap_cavalier', cloth: 'hat_hood_cloth' } },
  { id: 'brokencrown', word: 'Brokencrown', run: 'shattered_throne', trait: 'Infernal', role: 'guard',
    metal: 'wine', trim: 'gold', cloth: 'red', cloth2: 'black', robe: 'red', dye: 'garnet', plume: 'tumeric', buckle: 'gold',
    helms: { plate: 'hat_helmet_armet', mail: 'hat_helmet_spangenhelm', leather: 'hat_cap_cavalier', cloth: 'hat_magic_wizard' } },
  { id: 'watchfire', word: 'Watchfire', run: 'shattered_vigil', trait: 'Armoured', role: 'mender',
    metal: 'copper', trim: 'gold', cloth: 'orange', cloth2: 'maroon', robe: 'red', dye: 'sepia', plume: 'red_orange', buckle: 'gold',
    helms: { plate: 'hat_helmet_bascinet', mail: 'hat_helmet_kettle', leather: 'hat_hood_cloth', cloth: 'hat_hood_cloth' } },
];
export const SET_BY_ID = Object.fromEntries(SETS.map((s) => [s.id, s]));
export const SET_SLOTS = ['helm', 'armour', 'gloves', 'boots'];
// The two rarities a set piece is drawn at: Epic (index 3) and Legendary (4). A piece is never below Epic.
export const SET_RARITIES = [3, 4];
// The set each dungeon and raid drops.
export const SET_BY_RUN = Object.fromEntries(SETS.map((s) => [s.run, s]));
// In the game (Phase 5, step 5, Rob's choice 13): one find of a cleared run is one of its set's pieces, 1 in 4 from a
// dungeon, 1 in 2 from a raid; none from a failed run. At least Epic, at least Legendary at an Ascended tier.
export const SET_CHANCE = { dungeon: 0.25, raid: 0.5 };
// Pieces worn for the set's answer (its trait, everywhere) and for its role (at a rank-1 companion's strength).
export const SET_ANSWER_AT = 2;
export const SET_ROLE_AT = 4;
// Four pieces also add power in the set's own run and its Ascended tiers (Rob's option C after Phase 5): set by the simulator
// so a full set lifts its own run about 4 points for the typical hero at its level.
export const SET_HOME_POWER = 0.02;

// A piece's name: the set's word and the style's word for the slot ("Rimelock Greaves", "Tidebell Robes").
export const SET_NOUNS = {
  plate: { helm: 'Helm', armour: 'Plate', gloves: 'Gauntlets', boots: 'Greaves' },
  mail: { helm: 'Coif', armour: 'Hauberk', gloves: 'Grips', boots: 'Boots' },
  leather: { helm: 'Hood', armour: 'Jerkin', gloves: 'Gloves', boots: 'Treads' },
  cloth: { helm: 'Cowl', armour: 'Robes', gloves: 'Wraps', boots: 'Slippers' },
};
export const setPieceName = (set, slot, style) => `${set.word} ${SET_NOUNS[style][slot]}`;

// The helm: its shape in the set's metal (a helmet), dye (a hood) or cloth (a cap or hat); from Legendary a plume, a
// feather, a mask, a buckle or a trim.
function helm(s, style, leg) {
  const def = s.helms[style];
  const cover = COVERS.has(def) ? HIDE_HAIR : {};
  if (def === 'hat_hood_cloth') return [L(def, s.dye, cover), ...(leg ? [L('facial_mask_plain', s.cloth)] : [])];
  if (def === 'hat_magic_wizard') return [L(def, s.cloth), ...(leg ? [L('hat_magic_wizard_belt', s.cloth2), L('hat_magic_wizard_buckle', s.buckle)] : [])];
  if (def === 'hat_magic_celestial') return [L(def, s.cloth), ...(leg ? [L('hat_magic_celestial_trim', s.buckle)] : [])];
  if (FEATHER[def]) return [L(def, s.cloth), ...(leg ? [L(FEATHER[def], s.cloth2)] : [])];
  const two = TWO_TONE.has(def) ? { color2: s.dye } : {};
  return [L(def, s.metal, { ...cover, ...two }), ...(leg ? [L('hat_accessory_plumage', s.plume)] : [])];
}

// Each style's four pieces, Epic, and what Legendary adds or changes.
const BUILD = {
  plate: {
    helm: (s, leg) => helm(s, 'plate', leg),
    armour: (s, leg) => [L('torso_clothes_longsleeve', 'charcoal'), L('legs_pants', 'charcoal'), L('torso_armour_plate', s.metal), L('legs_armour', s.metal),
      L('belt_obi', s.cloth), ...(leg ? [L('shoulders_pauldrons', s.trim)] : [])],
    gloves: (s, leg) => (leg ? [L('arms_gloves', s.metal), L('arms_armour', s.metal)] : [L('arms_gloves', s.dye), L('arms_bracers', s.metal)]),
    boots: (s, leg) => [L('feet_boots_basic', 'charcoal'), L('feet_armour', s.metal), ...(leg ? [L('feet_plate_toe_thick', s.trim)] : [])],
  },
  mail: {
    helm: (s, leg) => helm(s, 'mail', leg),
    armour: (s, leg) => [L('torso_clothes_longsleeve', 'charcoal'), L('legs_pants', 'charcoal'), L('torso_chainmail', s.metal), L('torso_jacket_tabard', s.cloth),
      L('legs_armour', s.metal), ...(leg ? [L('shoulders_pauldrons', s.trim)] : [])],
    gloves: (s, leg) => (leg ? [L('arms_gloves', s.dye), L('arms_armour', s.metal)] : [L('arms_gloves', s.dye), L('arms_bracers', s.metal)]),
    boots: (s, leg) => [L('feet_boots_rim', s.dye), L(leg ? 'feet_plate_toe_thick' : 'feet_plate_toe', leg ? s.trim : s.metal)],
  },
  leather: {
    helm: (s, leg) => helm(s, 'leather', leg),
    armour: (s, leg) => [L('torso_clothes_longsleeve', s.cloth2), L('legs_leggings', s.dye), L('torso_armour_leather', s.dye, { color2: s.trim }),
      L('bauldron', s.dye), ...(leg ? [L('shoulders_mantal', s.plume)] : [])],
    gloves: (s, leg) => [L('arms_gloves', s.dye), L('arms_bracers', leg ? s.trim : s.metal), ...(leg ? [L('arms_hands_ring_stud', s.trim)] : [])],
    boots: (s, leg) => (leg ? [L('feet_boots_rim', s.dye), L('feet_plate_toe', s.trim)] : [L('feet_boots_fold', s.dye)]),
  },
  cloth: {
    helm: (s, leg) => helm(s, 'cloth', leg),
    armour: (s, leg) => [L('torso_clothes_longsleeve', s.dye), L('legs_pants', s.dye), L('torso_clothes_robe', s.robe, FEMALE_ONLY), L('belt_sash', s.cloth2),
      ...(leg ? [L('shoulders_mantal', s.plume)] : [])],
    gloves: (s, leg) => [L('arms_gloves', s.dye), ...(leg ? [L('arms_bracers', s.trim), L('arms_hands_ring_stud', s.trim)] : [L('wrists_cuffs', s.plume)])],
    boots: (s, leg) => [L(leg ? 'feet_boots_revised' : 'feet_boots_fold', s.dye)],
  },
};

// The layers of one set piece: the set, the slot, the rarity (Epic or Legendary; anything above Legendary is drawn as
// Legendary, anything below as Epic) and the armour style.
export function setLayers(set, slot, rarity, style) {
  const s = typeof set === 'string' ? SET_BY_ID[set] : set;
  return BUILD[style][slot](s, rarity >= SET_RARITIES[1]);
}

// Every set layer, for tools/sprites.mjs.
export function setRefs() {
  const out = [];
  for (const s of SETS) for (const style of Object.keys(BUILD)) for (const slot of SET_SLOTS) for (const r of SET_RARITIES) {
    for (const ref of setLayers(s, slot, r, style)) out.push([ref, `${s.word} set, ${style} ${slot} ${r === 4 ? 'Legendary' : 'Epic'}`]);
  }
  return out;
}
