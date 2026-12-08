// The eight companions hired at the Adventurers' Guild (design doc, The companion slot). Each answers one trait and
// holds one of four roles, two companions to a role. Phase 4, step 1 drew them for Rob to judge in the sprite lab; step 3
// brings them into the game (the rules are in js/guild.js), with Rob's numbers from the Phase 4 plan (choices 7 to 15):
// the Guild opens in the keep at level 5; the fees below, rising with how many are hired (the first is free); switching
// is free outside a run; each role's effect, stronger from bond rank 3; bond earned by time in runs together; at rank 5
// a move of their own, once a run. No move ever changes a run's odds, so the run card's chance stays exact and no
// companion is a must-have: each turns aside a wound, shortens a rest or adds to what the run brings home.
//
// A companion is drawn as a hero is, layer by layer (js/sprite.js companionLook), but with a look of their own rather
// than a class's: no gear to manage, their outfit improving with bond (Rob's choice, Phase 4 plan): rank 1 wears
// Common pieces in their armour style, each rank one rarity better, rank 5 Legendary. What marks each of them out
// (their weapon, horns, a helm, an amulet, a cape, an apron) is worn at every rank.
//
//   race, who  how the Guild describes them (the doc's words); short, the name a line calls them by
//   answers    the trait they answer in runs; role: guard, striker, mender or delver
//   move       their move from bond rank 5, once a run: its name and what it does (Claude's wording, sent to Rob)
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

// What each role does, [at bond ranks 1 and 2, from rank 3]: a Guard's injury chance and a Mender's rests times this (never
// below half, with everything else), a Striker's power in runs times this; a Delver's Treasure-room finds come a rarity
// better, and from rank 3 the boss's too (never Mythic). The Striker's power was 5% (8%) as first planned; Rob lowered it
// after step 3 so a Striker is worth about what answering a trait is: power counts in every room, an answer only in its
// trait's rooms, and 2% more power cuts a room's failure about as much as answering one of a run's two traits.
export const ROLES = {
  guard: { name: 'Guard', does: 'fewer injuries', injury: [0.85, 0.75] },
  striker: { name: 'Striker', does: 'more power', power: [1.02, 1.035] },
  mender: { name: 'Mender', does: 'shorter rests', rest: [0.85, 0.75] },
  delver: { name: 'Delver', does: 'better loot rooms' },
};
export const BOND_RANKS = 5;
export const STRONGER_AT = 3; // the bond rank from which the role is stronger
export const MOVE_AT = 5; // the bond rank from which a companion has their move
export const GUILD_LEVEL = 5; // the Guild opens in the keep when the hero reaches this level
// The fee for the next hire, by how many are hired already: the first is free, all eight cost 63,000 gold.
export const FEES = [0, 1000, 2000, 4000, 7000, 11000, 16000, 22000];
// Hours in runs together to reach each bond rank (index 1 to 5), set with the simulator so the companion a hero takes
// most reaches rank 3 about level 30 and rank 5 about level 60 (node tools/simulate.mjs).
export const BOND_HOURS = [null, 0, 1, 2.5, 5.5, 8];

export const COMPANIONS = {
  osric: {
    name: 'Osric Hale', short: 'Osric', race: 'Human', answers: 'Undead', role: 'mender', attack: 'slash',
    move: { name: 'Last Rites', text: 'When a run is cleared, Osric says the rites over the fallen and tends the hero: one injury they carried in heals.' },
    who: 'An exorcist of the Church, who spent fifteen years hunting what the Hollow Choir left behind.',
    body: 'male', head: 'heads_human_male', skin: 'taupe', hairStyle: 'parted', hairColor: 'dark_gray', beard: 'full',
    style: 'cloth', cloakFrom: 4,
    own: { weapon: [L('weapon_blunt_mace', 'mace')], relic: [L('neck_amulet_cross', 'silver_red', DRAPE)] },
  },
  sable: {
    name: 'Sable Vey', short: 'Sable', race: 'Tiefling', answers: 'Infernal', role: 'striker', attack: 'spellcast',
    move: { name: 'Ashfire', text: 'When the boss falls, Sable\'s fire finishes the job: the boss pays a quarter more XP and gold.' },
    who: 'A Tiefling ash-walker, raised in the ruins of Emberfall.',
    body: 'female', head: 'heads_human_female', skin: 'blue', hairStyle: 'long_tied', hairColor: 'ash',
    extras: [L('head_horns_curled', 'charcoal'), L('tail_lizard', '$skin')],
    style: 'leather', cloakFrom: 4,
    own: { weapon: [L('weapon_magic_crystal', 'orange')] },
  },
  durra: {
    name: 'Durra Stonejaw', short: 'Durra', race: 'Dwarf', answers: 'Armoured', role: 'striker', attack: 'slash',
    move: { name: 'Breach', text: 'In the first fight won, Durra breaks through: that room banks twice its XP and gold.' },
    who: 'A Dwarf quarry-breaker from Cragside.',
    body: 'muscular', head: 'heads_human_male_plump', skin: 'light', hairStyle: 'bedhead', hairColor: 'black', beard: 'long',
    style: 'mail', cloakFrom: 4,
    own: { weapon: [L('weapon_blunt_waraxe', 'waraxe')] },
  },
  garrick: {
    name: 'Garrick Mott', short: 'Garrick', race: 'Human', answers: 'Swarm', role: 'guard', attack: 'thrust',
    move: { name: 'Shield Wall', text: 'When a blow would give the hero a second injury, Garrick takes it instead: no wound, and no rest forced.' },
    who: 'A pikeman, retired from Mira\'s Wardens.',
    body: 'male', head: 'heads_human_male', skin: 'brown', hairStyle: 'plain', hairColor: 'gray', beard: 'moustache',
    style: 'plate', cloakFrom: 4,
    own: { helm: [L('hat_helmet_kettle', 'steel')], weapon: [L('weapon_polearm_halberd', 'halberd')] },
  },
  liesl: {
    name: 'Liesl Varro', short: 'Liesl', race: 'Elf', answers: 'Warded', role: 'delver', attack: 'spellcast',
    move: { name: 'Unseal', text: 'Liesl breaks the last ward on the boss\'s hoard: one more find.' },
    who: 'An Elf wardbreaker, Aldric Vane\'s last student and keeper of his archive.',
    body: 'female', head: 'heads_human_female', skin: 'olive', hairStyle: 'bob', hairColor: 'dark_brown',
    extras: [L('head_ears_elven', '$skin')],
    style: 'cloth', cloakFrom: 4,
    own: { weapon: [L('weapon_magic_gnarled', 'medium')] },
  },
  tamsin: {
    name: 'Tamsin Bramblefoot', short: 'Tamsin', race: 'Halfling', answers: 'Elusive', role: 'delver', attack: 'shoot',
    move: { name: 'Keen Eye', text: 'In the first Treasure room, Tamsin spots a second cache: two finds instead of one.' },
    who: 'A Halfling tracker from Thornwood.',
    body: 'short_female', head: 'heads_human_female_small', skin: 'light', hairStyle: 'curly_short', hairColor: 'ginger',
    style: 'leather', cloakFrom: 4,
    own: { weapon: [L('weapon_ranged_bow_recurve', 'medium'), L('weapon_ranged_bow_arrow', 'arrow'), L('quiver', 'quiver')] },
  },
  rusk: {
    name: 'Rusk Ondrak', short: 'Rusk', race: 'Orc', answers: 'Beasts', role: 'guard', attack: 'thrust',
    move: { name: 'Drag Clear', text: 'If the boss wins, Rusk drags the hero out before the blow lands: a lost boss fight never wounds.' },
    who: 'An Orc beast-hunter from Wolfsbane Hollow.',
    body: 'muscular', head: 'heads_orc_male', skin: 'dark_green', hairStyle: 'shorthawk', hairColor: 'black',
    style: 'leather',
    own: { cloak: [L('cape_tattered', 'walnut', DRAPE)], weapon: [L('weapon_polearm_spear', 'iron')] },
  },
  nell: {
    name: 'Nell Marrow', short: 'Nell', race: 'Goblin', answers: 'Venomous', role: 'mender', attack: 'slash',
    move: { name: 'Poultice', text: 'If a run leaves the hero needing rest, Nell\'s poultice halves it (never below half its length).' },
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
