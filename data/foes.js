// Humanoid foes, built from the same LPC layers as the hero (design doc, Sprites: "Who is drawn how").
// A foe is a body, a head, and layers; `anims` lists the animations it is drawn in (a foe never sits).
// `weapon: true` marks what it fights with, so it walks or stands still rather than lose it (animFor in js/sprite.js).
// The Nemesis is not here: it is built like a hero, from its name (js/nemesis.js).
// Phase 6, step 1 adds the Arena's eight kinds of fighter (`arena: true`; `champion` the layers a named champion wears on
// top, every fifth fight), the World Bosses drawn with LPC (`boss: true`; the others are drawn in code, data/bosses.js), and
// the town's herald (`npc: true`). Words in tools/phase6-words.md.
// After editing, rerun: node tools/sprites.mjs check, fetch, bake

const L = (def, color, more) => ({ def, color, ...more });
const ARMED = { weapon: true };
const DRAPE = { standIn: { run: 'walk', combat_idle: 'stand' } };
const CHAMPION = [L('cape_solid', 'red', DRAPE), L('neck_capeclip', 'yellow', DRAPE)];
const FIGHT = ['walk', 'slash', 'thrust', 'hurt', 'combat_idle'];

export const FOES = {
  skeleton: {
    name: 'Skeleton warrior',
    body: 'male',
    layers: [
      L('body_skeleton', null),
      L('heads_skeleton', null),
      L('torso_chainmail', 'iron'),
      L('hat_helmet_norman', 'bronze'),
      L('cape_tattered', 'charcoal'),
      L('weapon_sword_arming', 'bronze', ARMED),
      L('shield_heater_revised_wood', 'walnut', ARMED),
      L('shield_heater_revised_paint', 'maroon', ARMED),
      L('shield_heater_revised_trim', 'iron', ARMED),
    ],
    anims: ['walk', 'slash', 'hurt'],
  },
  lizardfolk: {
    name: 'Lizardfolk spearman',
    body: 'male',
    layers: [
      L('body', 'green'),
      L('heads_lizard_male', 'green'),
      L('tail_lizard', 'green'),
      L('legs_pants', 'walnut'),
      L('torso_armour_leather', 'walnut'),
      L('bauldron', 'leather'),
      L('arms_bracers', 'bronze'),
      L('weapon_polearm_spear', 'bronze', ARMED),
    ],
    anims: ['walk', 'thrust', 'hurt', 'combat_idle', 'run'],
  },

  // ----- the Arena's fighters (Phase 6)
  orc_pit: {
    name: 'Orc pit fighter', arena: true, body: 'male', champion: CHAMPION, anims: FIGHT,
    layers: [L('body', 'green'), L('heads_orc_male', 'green'), L('legs_pants', 'walnut'), L('feet_boots_basic', 'brown'),
      L('torso_armour_leather', 'leather'), L('bauldron', 'leather'), L('arms_bracers', 'leather'), L('weapon_blunt_waraxe', 'waraxe', ARMED)],
  },
  minotaur: {
    name: 'Minotaur', arena: true, body: 'male', champion: CHAMPION, anims: FIGHT,
    layers: [L('body', 'fur_brown'), L('heads_minotaur', 'fur_brown'), L('legs_pants', 'charcoal'), L('bauldron', 'black'),
      L('arms_bracers', 'iron'), L('weapon_polearm_halberd', 'halberd', ARMED)],
  },
  lizard_duellist: {
    name: 'Lizardfolk duellist', arena: true, body: 'male', champion: CHAMPION, anims: FIGHT,
    layers: [L('body', 'dark_green'), L('heads_lizard_male', 'dark_green'), L('tail_lizard', 'dark_green'), L('legs_pants', 'brown'),
      L('torso_armour_leather', 'black'), L('weapon_sword_arming', 'steel', ARMED), L('shield_round', 'brown', ARMED)],
  },
  boar_brawler: {
    name: 'Boar-folk brawler', arena: true, body: 'male', champion: CHAMPION, anims: FIGHT,
    layers: [L('body', 'fur_black'), L('heads_boarman', 'fur_black'), L('legs_pants', 'brown'), L('feet_boots_basic', 'black'),
      L('torso_chainmail', 'iron'), L('weapon_blunt_mace', 'mace', ARMED)],
  },
  wolf_reaver: {
    name: 'Wolf-folk reaver', arena: true, body: 'male', champion: CHAMPION, anims: FIGHT,
    layers: [L('body', 'fur_grey'), L('heads_wolf_male', 'fur_grey'), L('tail_wolf', 'fur_grey'), L('legs_pants', 'charcoal'),
      L('torso_armour_leather', 'black'), L('arms_bracers', 'leather'), L('weapon_sword_dagger', 'dagger', ARMED)],
  },
  troll_bruiser: {
    name: 'Troll bruiser', arena: true, body: 'male', champion: CHAMPION, anims: FIGHT,
    layers: [L('body', 'pale_green'), L('heads_troll', 'pale_green'), L('legs_pants', 'brown'), L('bauldron', 'walnut'),
      L('weapon_blunt_club', 'club', ARMED)],
  },
  goblin_dancer: {
    name: 'Goblin knife-dancer', arena: true, body: 'male', champion: CHAMPION, anims: FIGHT,
    layers: [L('body', 'bright_green'), L('heads_goblin', 'bright_green'), L('legs_pants', 'charcoal'), L('feet_boots_fold', 'walnut'),
      L('torso_armour_leather', 'walnut'), L('weapon_sword_dagger', 'dagger', ARMED)],
  },
  wartotaur: {
    name: 'Wartotaur champion', arena: true, body: 'male', champion: CHAMPION, anims: FIGHT,
    layers: [L('body', 'fur_black'), L('heads_wartotaur', 'fur_black'), L('legs_armour', 'steel'), L('feet_plate_toe', 'steel'),
      L('torso_armour_plate', 'steel'), L('arms_armour', 'steel'), L('weapon_blunt_waraxe', 'waraxe', ARMED)],
  },

  // ----- the World Bosses drawn with LPC (Phase 6; data/bosses.js has the ladder)
  hob: {
    name: 'Old Hob, the Harvest King', boss: true, body: 'male', anims: ['walk', 'slash', 'thrust', 'hurt'],
    layers: [L('body', 'fur_gold'), L('heads_jack', 'jack'), L('legs_pants', 'tan'), L('torso_clothes_longsleeve', 'tan'),
      L('cape_tattered', 'brown', DRAPE), L('hat_accessory_plumage', 'black'), L('weapon_polearm_scythe', 'scythe', ARMED)],
  },
  nauris: {
    name: 'Nauris, Whom the Marsh Kept', boss: true, body: 'female', anims: ['walk', 'slash', 'thrust', 'hurt'],
    layers: [L('body', 'zombie_green'), L('heads_human_female', 'zombie_green'), L('hair_long', 'black'),
      L('torso_clothes_robe', 'forest green'), L('hat_formal_crown', 'brass'), L('weapon_polearm_trident', 'bronze', ARMED)],
  },
  hesketh: {
    name: 'Hesketh, Who Was Frozen Standing', boss: true, body: 'male', anims: ['walk', 'slash', 'hurt'],
    layers: [L('body', 'blue'), L('heads_troll', 'blue'), L('legs_pants', 'navy'), L('torso_chainmail', 'iron'), L('bauldron', 'black'),
      L('arms_bracers', 'iron'), L('weapon_blunt_club', 'club', ARMED)],
  },
  threnn: {
    name: 'Threnn, First Voice of the Hollow Choir', boss: true, body: 'male', anims: ['walk', 'spellcast', 'hurt'],
    layers: [L('body', 'zombie'), L('heads_human_male_gaunt', 'zombie'), L('legs_pants', 'black'), L('torso_clothes_longsleeve', 'black'),
      L('wings_feathered', 'black'), L('hat_hood_cloth', 'black'), L('weapon_magic_gnarled', 'medium', ARMED)],
  },
  quill: {
    name: 'Quill, the Unfinished', boss: true, body: 'male', anims: ['walk', 'slash', 'hurt'],
    layers: [L('body', 'zombie'), L('heads_human_male', 'zombie'), L('hair_long', 'white'), L('legs_pants', 'charcoal'),
      L('torso_clothes_longsleeve', 'white'), L('torso_jacket_trench', 'gray'), L('weapon_sword_dagger', 'dagger', ARMED)],
  },
  vespera: {
    name: 'Vespera, Queen of the Eternal Night', boss: true, body: 'female', anims: ['walk', 'spellcast', 'hurt'],
    layers: [L('body', 'light'), L('heads_vampire', 'light'), L('hair_long', 'black'), L('torso_clothes_robe', 'red'),
      L('cape_solid', 'black', DRAPE), L('wings_bat', 'black'), L('hat_formal_crown', 'silver')],
  },
  ballaster: {
    name: 'Ballaster, the Watchman Who Answered', boss: true, body: 'male', anims: ['walk', 'slash', 'thrust', 'hurt'],
    layers: [L('body', 'black'), L('heads_skeleton', null), L('legs_armour', 'bronze'), L('feet_plate_toe', 'iron'),
      L('torso_armour_plate', 'bronze'), L('arms_armour', 'iron'), L('cape_tattered', 'charcoal', DRAPE), L('hat_helmet_greathelm', 'bronze'),
      L('weapon_polearm_halberd', 'halberd', ARMED)],
  },
  aeverin: {
    name: 'Aeverin, Who Is Never Finished', boss: true, body: 'female', anims: ['walk', 'spellcast', 'hurt'],
    layers: [L('body', 'fur_white'), L('heads_human_female', 'fur_white'), L('hair_long', 'platinum'), L('torso_clothes_robe', 'white'),
      L('wings_lunar', 'white'), L('weapon_magic_diamond', 'silver', ARMED)],
  },

  // ----- the town's herald (Phase 6): reads the Daily Decree
  herald: {
    name: 'Pim Corwell, the herald', npc: true, body: 'male', anims: ['walk'],
    layers: [L('body', 'light'), L('heads_human_male', 'light'), L('hair_parted', 'chestnut'), L('legs_pants', 'brown'),
      L('feet_boots_basic', 'brown'), L('torso_clothes_longsleeve', 'white'), L('torso_jacket_tabard', 'green'),
      L('hat_cap_bonnie_feather', 'yellow')],
  },
};

// Every foe layer, for tools/sprites.mjs.
export function foeRefs() {
  return Object.entries(FOES).flatMap(([id, f]) => [...f.layers, ...(f.champion ?? [])].map((ref) => [ref, `foe ${id}`]));
}
