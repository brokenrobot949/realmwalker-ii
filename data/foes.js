// Humanoid foes, built from the same LPC layers as the hero (design doc, Sprites: "Who is drawn how").
// A foe is a body, a head, and layers; `anims` lists the animations it is drawn in (a foe never sits).
// `weapon: true` marks what it fights with, so it walks or stands still rather than lose it (animFor in js/sprite.js).
// The Nemesis is not here: it is built like a hero, from its name (js/nemesis.js).
// After editing, rerun: node tools/sprites.mjs check, fetch, bake

const L = (def, color, more) => ({ def, color, ...more });
const ARMED = { weapon: true };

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
};

// Every foe layer, for tools/sprites.mjs.
export function foeRefs() {
  return Object.entries(FOES).flatMap(([id, f]) => f.layers.map((ref) => [ref, `foe ${id}`]));
}
