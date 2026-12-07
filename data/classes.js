// Classes and their looks. The class tree is in the design doc (The hero, Classes and evolutions): three starting
// classes, six at level 20, twelve at level 40. Armour styles and weapon families follow Realmwalker's class gear
// styles; the signature looks at 40 are the doc's. Phase 0 drew one line from each starting class; Phase 4, step 1
// drew the other twelve classes, for Rob to judge in the sprite lab before any goes in the game.
//
//   style     the armour style its gear is drawn in (cloth, leather, mail, plate)
//   weapon    its weapon family (WEAPONS in data/items.js)
//   attack    the animation its attacks play
//   emblem    from level 20: the class emblem, a cape clip at the neck in the class's colours
//   signature from level 40: slots whose look is replaced by the class's signature piece, whatever its rarity
//   glow      from level 40: the colour of the glow drawn in code behind the hero (js/sprite.js)
//   pet       from level 40: an animal drawn in code at the hero's heel (js/sprite.js), as a foe shape and colours
//   alt       another signature for Rob to choose between in the lab (`sigName` and `altName` say what each is)
// After editing, rerun: node tools/sprites.mjs check, fetch, bake

const L = (def, color, more) => ({ def, color, ...more });
const HIDE_HAIR = { hideHair: true };
const DRAPE = { standIn: { run: 'walk', combat_idle: 'stand' } };
const clip = (cloth, metal) => [L('neck_capeclip', cloth, { color2: metal, standIn: { combat_idle: 'stand' } })];

export const CLASSES = {
  // ----- the Squire's tree -----
  squire: { name: 'Squire', level: 1, style: 'mail', weapon: 'sword', attack: 'slash' },
  knight: { name: 'Knight', level: 20, from: 'squire', style: 'plate', weapon: 'sword', attack: 'slash', emblem: clip('navy', 'silver') },
  paladin: {
    name: 'Paladin', level: 40, from: 'knight', style: 'plate', weapon: 'sword', attack: 'slash', emblem: clip('navy', 'silver'),
    signature: { weapon: [L('weapon_sword_longsword', 'longsword'), L('shield_crusader', 'crusader')] },
    glow: [255, 214, 110],
  },
  dragoon: {
    name: 'Dragoon', level: 40, from: 'knight', style: 'plate', weapon: 'sword', attack: 'thrust', emblem: clip('navy', 'silver'),
    signature: {
      weapon: [L('weapon_polearm_dragonspear', 'steel')],
      helm: [L('hat_helmet_armet', 'steel', HIDE_HAIR), L('hat_accessory_wings', 'silver')],
    },
    glow: [110, 225, 245],
  },
  berserker: { name: 'Berserker', level: 20, from: 'squire', style: 'mail', weapon: 'axe', attack: 'slash', emblem: clip('red', 'iron') },
  warlord: {
    name: 'Warlord', level: 40, from: 'berserker', style: 'plate', weapon: 'axe', attack: 'slash', emblem: clip('red', 'iron'),
    signature: { helm: [L('hat_helmet_horned', 'iron'), L('shoulders_pauldrons', 'bronze')] },
    glow: [220, 60, 55],
  },
  raider: {
    name: 'Raider', level: 40, from: 'berserker', style: 'mail', weapon: 'axe', attack: 'slash', emblem: clip('red', 'iron'),
    signature: {
      helm: [L('hat_helmet_barbarian_viking', 'bronze')],
      weapon: [L('weapon_blunt_waraxe', 'waraxe'), L('shield_round', 'brown')],
    },
    glow: [240, 140, 50],
  },

  // ----- the Scout's tree -----
  scout: { name: 'Scout', level: 1, style: 'leather', weapon: 'bow', attack: 'shoot' },
  ranger: { name: 'Ranger', level: 20, from: 'scout', style: 'leather', weapon: 'bow', attack: 'shoot', emblem: clip('forest', 'bronze') },
  beastmaster: {
    name: 'Beastmaster', level: 40, from: 'ranger', style: 'leather', weapon: 'bow', attack: 'shoot', emblem: clip('forest', 'bronze'),
    signature: { cloak: [L('cape_tattered', 'forest', DRAPE)] },
    // a grey wolf at heel: Tavernborn's beast shape (js/ui/foes.js)
    pet: { shape: 'beast', pal: { a: '#7c7c84', b: '#55555e', c: '#a6a6ae', e: '#ffcc40', k: '#26262c', w: '#f0ead0' } },
    glow: [90, 200, 100],
  },
  sharpshooter: {
    name: 'Sharpshooter', level: 40, from: 'ranger', style: 'leather', weapon: 'bow', attack: 'shoot', emblem: clip('forest', 'bronze'),
    signature: { weapon: [L('weapon_ranged_bow_great', 'steel'), L('weapon_ranged_bow_arrow', 'arrow'), L('quiver', 'quiver')] },
    glow: [200, 220, 240],
  },
  thief: { name: 'Thief', level: 20, from: 'scout', style: 'leather', weapon: 'dagger', attack: 'slash', emblem: clip('charcoal', 'brass') },
  assassin: {
    name: 'Assassin', level: 40, from: 'thief', style: 'leather', weapon: 'dagger', attack: 'slash', emblem: clip('charcoal', 'brass'),
    signature: { helm: [L('hat_hood_cloth', 'black', HIDE_HAIR), L('facial_mask_plain', 'black')] },
    glow: [160, 110, 235],
  },
  shadowdancer: {
    name: 'Shadowdancer', level: 40, from: 'thief', style: 'leather', weapon: 'dagger', attack: 'slash', emblem: clip('charcoal', 'brass'),
    signature: {
      weapon: [L('weapon_sword_katana', 'katana')],
      cloak: [L('cape_solid', 'charcoal', DRAPE), L('neck_scarf', 'maroon')],
    },
    glow: [230, 80, 180],
  },

  // ----- the Apprentice's tree -----
  apprentice: { name: 'Apprentice', level: 1, style: 'cloth', weapon: 'staff', attack: 'spellcast' },
  mage: { name: 'Mage', level: 20, from: 'apprentice', style: 'cloth', weapon: 'staff', attack: 'spellcast', emblem: clip('blue', 'gold') },
  archmage: {
    name: 'Archmage', level: 40, from: 'mage', style: 'cloth', weapon: 'staff', attack: 'spellcast', emblem: clip('blue', 'gold'),
    signature: {
      helm: [L('hat_magic_celestial', 'blue'), L('hat_magic_celestial_trim', 'gold')],
      weapon: [L('weapon_magic_crystal', 'blue')],
    },
    glow: [120, 185, 255],
  },
  warlock: {
    name: 'Warlock', level: 40, from: 'mage', style: 'cloth', weapon: 'staff', attack: 'slash', emblem: clip('blue', 'gold'),
    // LPC draws the wand only in its attack: the hero is empty-handed walking, standing and resting. The lab shows
    // it beside a dark staff in the pact's colours for Rob to choose (Phase 4 plan, choice 2).
    signature: {
      helm: [L('hat_hood_cloth', 'maroon', HIDE_HAIR), L('hat_accessory_horns_short', 'charcoal')],
      weapon: [L('weapon_magic_wand', 'wand')],
    },
    sigName: 'wand',
    alt: { weapon: [L('weapon_magic_loop', 'red')] },
    altName: 'pact staff',
    altAttack: 'spellcast',
    glow: [175, 240, 60],
  },
  acolyte: { name: 'Acolyte', level: 20, from: 'apprentice', style: 'cloth', weapon: 'staff', attack: 'spellcast', emblem: clip('white', 'gold') },
  cleric: {
    name: 'Cleric', level: 40, from: 'acolyte', style: 'cloth', weapon: 'staff', attack: 'slash', emblem: clip('white', 'gold'),
    signature: {
      weapon: [L('weapon_blunt_mace', 'mace')],
      relic: [L('neck_amulet_cross', 'gold_yellow', DRAPE)],
    },
    glow: [255, 240, 190],
  },
  necromancer: {
    name: 'Necromancer', level: 40, from: 'acolyte', style: 'cloth', weapon: 'staff', attack: 'slash', emblem: clip('white', 'gold'),
    signature: {
      helm: [L('hat_hood_cloth', 'black', HIDE_HAIR)],
      weapon: [L('weapon_polearm_scythe', 'scythe')],
      relic: [L('neck_amulet_spider', 'iron_green', DRAPE)],
    },
    glow: [80, 230, 170],
  },
};

// The tree: each starting class, the two it can become at 20, and the two each of those can become at 40.
export const TREE = [
  ['squire', [['knight', ['paladin', 'dragoon']], ['berserker', ['warlord', 'raider']]]],
  ['scout', [['ranger', ['beastmaster', 'sharpshooter']], ['thief', ['assassin', 'shadowdancer']]]],
  ['apprentice', [['mage', ['archmage', 'warlock']], ['acolyte', ['cleric', 'necromancer']]]],
];
export const START_IDS = TREE.map(([start]) => start);
// A starting class's whole tree, in the order the lab lists it: the class, its level-20 classes, their level-40 ones.
export const treeOf = (start) => {
  const [, twenty] = TREE.find(([s]) => s === start) ?? TREE[0];
  return [start, ...twenty.map(([t]) => t), ...twenty.flatMap(([, forty]) => forty)];
};

// Every class layer, for tools/sprites.mjs.
export function classRefs() {
  const out = [];
  for (const [id, c] of Object.entries(CLASSES)) {
    for (const ref of c.emblem ?? []) out.push([ref, `${id} emblem`]);
    for (const [slot, refs] of Object.entries(c.signature ?? {})) for (const ref of refs) out.push([ref, `${id} signature ${slot}`]);
    for (const [slot, refs] of Object.entries(c.alt ?? {})) for (const ref of refs) out.push([ref, `${id} ${c.altName} ${slot}`]);
  }
  return out;
}
