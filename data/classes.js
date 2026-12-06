// Classes and their looks. The class tree is in the design doc (The hero, Classes and evolutions); armour
// styles and weapon families follow Realmwalker's class gear styles. Phase 0 draws one line from each
// starting class, to show how a sprite changes at levels 20 and 40; the other nine classes come in Phase 4.
//
//   style     the armour style its gear is drawn in (cloth, leather, mail, plate)
//   weapon    its weapon family (WEAPONS in data/items.js)
//   attack    the animation its attacks play
//   emblem    from level 20: the class emblem, a cape clip at the neck in the class's colours
//   signature from level 40: slots whose look is replaced by the class's signature piece, whatever its rarity
//   glow      from level 40: the colour of the glow drawn in code behind the hero (js/sprite.js)
// After editing, rerun: node tools/sprites.mjs check, fetch, bake

const L = (def, color, more) => ({ def, color, ...more });
const HIDE_HAIR = { hideHair: true };
const clip = (cloth, metal) => [L('neck_capeclip', cloth, { color2: metal, standIn: { combat_idle: 'stand' } })];

export const CLASSES = {
  squire: { name: 'Squire', level: 1, style: 'mail', weapon: 'sword', attack: 'slash' },
  knight: { name: 'Knight', level: 20, from: 'squire', style: 'plate', weapon: 'sword', attack: 'slash', emblem: clip('navy', 'silver') },
  paladin: {
    name: 'Paladin', level: 40, from: 'knight', style: 'plate', weapon: 'sword', attack: 'slash', emblem: clip('navy', 'silver'),
    signature: { weapon: [L('weapon_sword_longsword', 'longsword'), L('shield_crusader', 'crusader')] },
    glow: [255, 214, 110],
  },

  scout: { name: 'Scout', level: 1, style: 'leather', weapon: 'bow', attack: 'shoot' },
  thief: { name: 'Thief', level: 20, from: 'scout', style: 'leather', weapon: 'dagger', attack: 'slash', emblem: clip('charcoal', 'brass') },
  assassin: {
    name: 'Assassin', level: 40, from: 'thief', style: 'leather', weapon: 'dagger', attack: 'slash', emblem: clip('charcoal', 'brass'),
    signature: { helm: [L('hat_hood_cloth', 'black', HIDE_HAIR), L('facial_mask_plain', 'black')] },
    glow: [160, 110, 235],
  },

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
};

// The three lines Phase 0 shows, starting class first.
export const LINES = [
  ['squire', 'knight', 'paladin'],
  ['scout', 'thief', 'assassin'],
  ['apprentice', 'mage', 'archmage'],
];

// Every class layer, for tools/sprites.mjs.
export function classRefs() {
  const out = [];
  for (const [id, c] of Object.entries(CLASSES)) {
    for (const ref of c.emblem ?? []) out.push([ref, `${id} emblem`]);
    for (const [slot, refs] of Object.entries(c.signature ?? {})) for (const ref of refs) out.push([ref, `${id} signature ${slot}`]);
  }
  return out;
}
