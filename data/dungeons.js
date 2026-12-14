// The runs in stages (design doc, Runs in stages): the dungeons (Phase 3 step 2, the Old Realm's six, Realmwalker's
// dungeons placed within levels 1 to 29) and the raids (step 3, the Old Realm's three, Realmwalker's raids placed
// within the same levels; Rob's Phase 3 decisions), then the far regions' (step 5): the Frostmarch's three dungeons
// (the Frostbound Vault opening it) and a raid, the Unmapped Vale's two and a raid, the Threshold's two (the Shattered
// Throne its level-60 finale) and the Shattered Vigil. The campaign's chapters (step 4) are runs too, played by the
// same rules: they are written in data/campaign.js and joined to the others here. So is the Forgotten Beyond (step 5),
// at the end of this file. The rules are in js/runs.js.
//
//   type        'dungeon' (three or four rooms and a boss) or 'raid' (five or six)
//   zone        the zone it lies in, on the map and in the region's card
//   level       the level it opens at. It pays for its length at its rate (a dungeon twice, a raid two and a half times)
//               the questing XP an hour of the best zone open at that level, gold one twentieth of the XP
//   minutes     how long it takes, rooms and boss together (Realmwalker's lengths: dungeons 15 to 60 minutes here,
//               raids 2 to 4 hours)
//   drops       pieces found on a clear (Realmwalker's: 2 to 4 from a dungeon, 4 to 6 from a raid here): each
//               Treasure room banks one, the boss gives the rest
//   tier        the drops' tier: a tier better than questing's at its level
//   traits      the traits it lists, the first the main one: rooms carry one of them each run, the boss the first
//   ascendTrait a one-trait run's second trait, added at its Ascended tiers (the doc: the first tier adds one)
//   difficulty  set by the simulator (node tools/simulate.mjs tune) so a typical hero at its level, with one trait
//               answered, clears it at the target: a dungeon 75% (the Ashen Crypt about 95%), a raid 66%
//               (the Shattered Throne 60%, the Shattered Vigil 52%; tools/check.mjs holds each within 3 points)
//   loot        its XP and gold under the Cautious and Bold approaches, times Steady's: set by the simulator (tune) so
//               all three pay the same an hour for that typical hero once the rest injuries force is counted (doc, The
//               approach setting); Cautious is a tenth slower and half as likely to wound, Bold a tenth faster and 1.6
//               times as likely (js/runs.js). Never quite even: Cautious at most 0.99, Bold at least 1.01, so the choice
//               always means something (the long raids would otherwise come out at 1 and 1)
//   look        the interior: one of the shared templates (css/runs.css), its own colours and one feature
//   rooms       in a fixed order, so players learn it: fight and trap rooms roll; treasure and shrine rooms do not
//   deeper      the rooms each Ascended tier adds, one a tier, before the boss (a fight, a trap, a fight); the tiers'
//               numbers are Realmwalker's (ASCENDED in js/runs.js), but for the pay
//   paysLike    the level each Ascended tier pays as: the level at which the typical hero clears that tier as often as
//               the run itself was set to be cleared, 60 at most (no zone pays more past it). Set by the simulator
//               (tune); a tier pays XP and gold as a run of its kind at that level would, for its own length (Rob,
//               after step 5)
//   boss        its name, its room, and the veil used until it is beaten once on this save ("fell to whatever waits
//               in the bell tower"): an unbeaten boss is never named (Realmwalker's hard rule, checked)
//   foes        who is met in a room of each trait: an LPC foe (`lpc`, data/foes.js) or a pixel-art shape
//               (`shape`, js/ui/foes.js) in its own colours (`pal`). A dragon also has its body (`form`: dragon, wyvern,
//               drake or wyrm), its `detail` and its `size`, for its drawing at the heroes' scale (js/ui/dragon-px.js)

import { CHAPTERS } from './campaign.js';
import { STORY_RUNS } from './stories.js';
import { WORLD_RUNS } from './bosses.js';

export const TRAITS = ['Undead', 'Infernal', 'Armoured', 'Swarm', 'Warded', 'Elusive', 'Beasts', 'Venomous'];

const DUNGEON_LIST = [
  {
    id: 'ashen_crypt', name: 'The Ashen Crypt', zone: 'millbrook', level: 1, minutes: 15, drops: 2, tier: 2,
    traits: ['Undead'], ascendTrait: 'Swarm', difficulty: 10.99, loot: { cautious: 0.92, bold: 1.05 },
    deeper: ['the lower ossuary', 'the collapsing tunnel', 'the sexton\'s pit'],
    paysLike: [4, 5, 7],
    blurb: 'A collapsed mausoleum on the Millbrook road, its dead restless since the roof came down.',
    look: { template: 'crypt', feature: 'fallen', wall: '#5e5650', wall2: '#433c37', floor: '#3a332e', glow: '#c9b89a' },
    rooms: [
      { kind: 'fight', name: 'the fallen door' },
      { kind: 'trap', name: 'the sagging stair' },
      { kind: 'treasure', name: 'the founder\'s niche' },
    ],
    boss: { name: 'the Ashen Sexton', room: 'the burial vault', veil: 'whatever digs beneath the fallen roof',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#6a625a', b: '#4a443e', c: '#8a8278', d: '#3a3430', f: '#b8b0a0', e: '#ffcf4a' } } },
    foes: { Undead: { lpc: 'skeleton' }, Swarm: { shape: 'critter', pal: { a: '#5a504a', b: '#3a342e', c: '#7a706a' } } },
  },
  {
    id: 'wolfsbane_hollow', name: 'Wolfsbane Hollow', zone: 'thornwood', level: 6, minutes: 20, drops: 2, tier: 3,
    traits: ['Beasts', 'Venomous'], difficulty: 43.53, loot: { cautious: 0.72, bold: 1.22 },
    deeper: ['the far den', 'the bane-thickets', 'the pack\'s run'],
    paysLike: [8, 12, 18],
    blurb: 'A poisoned dell where the wolves stopped dying and started waiting.',
    look: { template: 'cave', feature: 'bane', wall: '#4a5240', wall2: '#333a2c', floor: '#3c3a2a', glow: '#9a7ac8' },
    rooms: [
      { kind: 'fight', name: 'the briar mouth' },
      { kind: 'trap', name: 'the bane-pools' },
      { kind: 'fight', name: 'the bone ledge' },
    ],
    boss: { name: 'Greymaw', room: 'the den', veil: 'whatever waits at the back of the den',
      foe: { shape: 'beast', px: 5, pal: { a: '#4a4a52', b: '#2e2e36', c: '#6a6a72', e: '#ffcf4a' } } },
    foes: {
      Beasts: { shape: 'beast', pal: { a: '#6a6a72', b: '#4a4a52', c: '#8a8a92' } },
      Venomous: { shape: 'spider', pal: { a: '#4a6a3a', b: '#2f4a26', c: '#6a8a4a' } },
    },
  },
  {
    id: 'gallows_hill', name: 'Gallows Hill', zone: 'cragside', level: 12, minutes: 25, drops: 3, tier: 4,
    traits: ['Undead', 'Elusive'], difficulty: 102.06, loot: { cautious: 0.75, bold: 1.19 },
    deeper: ['the hangman\'s yard', 'the trapdoor', 'the condemned cells'],
    paysLike: [19, 25, 32],
    blurb: 'Executions stopped here a century ago; the gallows never got the message.',
    look: { template: 'fortress', feature: 'gallows', wall: '#57524c', wall2: '#3c3834', floor: '#4a4436', glow: '#d8c890' },
    rooms: [
      { kind: 'fight', name: 'the hanging road' },
      { kind: 'shrine', name: 'the wayside saint' },
      { kind: 'trap', name: 'the gibbet cages' },
      { kind: 'fight', name: 'the courthouse steps' },
    ],
    boss: { name: 'the Hanging Judge', room: 'the courtroom', veil: 'whatever still sits in the judge\'s chair',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#2a2630', b: '#1a161e', c: '#4a4450', d: '#8a1a1a', f: '#b8b0a8', e: '#ffcf4a' } } },
    foes: {
      Undead: { lpc: 'skeleton' },
      Elusive: { shape: 'bird', pal: { a: '#2a2a32', b: '#1a1a22', c: '#4a4a52' } },
    },
  },
  {
    id: 'drowned_chapel', name: 'The Drowned Chapel', zone: 'marsh', level: 18, minutes: 30, drops: 3, tier: 5,
    traits: ['Undead', 'Venomous'], difficulty: 134.03, loot: { cautious: 0.78, bold: 1.18 },
    deeper: ['the flooded cloister', 'the sunken crypt', 'the drowned choir'],
    paysLike: [24, 30, 38],
    blurb: 'A chapel the marsh swallowed whole, its bell still ringing when the water goes still.',
    look: { template: 'chapel', feature: 'flooded', wall: '#56605c', wall2: '#3a4440', floor: '#2e3a36', glow: '#a8c8b8' },
    rooms: [
      { kind: 'fight', name: 'the flooded porch' },
      { kind: 'fight', name: 'the nave' },
      { kind: 'trap', name: 'the crypt' },
      { kind: 'treasure', name: 'the vestry' },
    ],
    boss: { name: 'the Drowned Bishop', room: 'the bell tower', veil: 'whatever waits in the bell tower',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#c8d0c8', b: '#8a9a92', c: '#e8ece4', d: '#4a7a5a', f: '#8aa098', e: '#ffcf4a' } } },
    foes: {
      Undead: { shape: 'humanoid', pal: { a: '#7a8a9a', b: '#5a6a7a', c: '#9aaab8', f: '#b8c8c0' } },
      Venomous: { lpc: 'lizardfolk' },
    },
  },
  {
    id: 'emberfall_catacombs', name: 'Emberfall Catacombs', zone: 'emberfall', level: 24, minutes: 40, drops: 3, tier: 6,
    traits: ['Armoured', 'Warded'], difficulty: 209.81, loot: { cautious: 0.82, bold: 1.13 },
    deeper: ['the legion\'s ossuary', 'the sliding stones', 'the deepest archive'],
    paysLike: [31, 40, 48],
    blurb: 'Beneath the ruins, tunnels the old empire dug for reasons no one wrote down.',
    look: { template: 'crypt', feature: 'sconces', wall: '#6a4e3a', wall2: '#4a3628', floor: '#3a2a20', glow: '#ff9a4a' },
    rooms: [
      { kind: 'trap', name: 'the broken stair' },
      { kind: 'fight', name: 'the legion gallery' },
      { kind: 'shrine', name: 'the scribes\' chapel' },
      { kind: 'fight', name: 'the sealed archive' },
    ],
    boss: { name: 'the Gatekeeper', room: 'the lowest gate', veil: 'whatever keeps the lowest gate',
      foe: { shape: 'big', px: 5, pal: { a: '#9a8a3a', b: '#6a5a2a', c: '#c8b85a', d: '#4a3a20', e: '#ffcf4a' } } },
    foes: {
      Armoured: { lpc: 'skeleton' },
      Warded: { shape: 'eye', pal: { a: '#6a4a8a', b: '#4a2e6a', c: '#8a6aaa' } },
    },
  },
  {
    id: 'cinder_maw', name: 'The Cinder Maw', zone: 'emberfall', level: 28, minutes: 45, drops: 4, tier: 6,
    traits: ['Infernal', 'Swarm'], difficulty: 267.71, loot: { cautious: 0.84, bold: 1.12 },
    deeper: ['the magma shelf', 'the venting floor', 'the burning throat'],
    paysLike: [37, 46, 58],
    blurb: 'A fissure of permanent fire at Emberfall\'s heart, said to breathe like something alive.',
    look: { template: 'fire', feature: 'fissure', wall: '#4a2a22', wall2: '#2e1a16', floor: '#2a1a14', glow: '#ff6a2a' },
    rooms: [
      { kind: 'fight', name: 'the scorched lip' },
      { kind: 'trap', name: 'the breathing vent' },
      { kind: 'treasure', name: 'the glass cave' },
      { kind: 'fight', name: 'the cinder bridge' },
    ],
    boss: { name: 'the Breath Below', room: 'the bottom of the fissure', veil: 'whatever breathes at the bottom of the fissure',
      foe: { shape: 'dragon', form: 'dragon', detail: 'fire', px: 5, pal: { a: '#8a2a1a', b: '#5a1a10', c: '#c0502a', d: '#ffb040', e: '#ffcf4a' } } },
    foes: {
      Infernal: { shape: 'flame', px: 5, pal: {} },
      Swarm: { shape: 'small', pal: { a: '#b03a2a', b: '#7a2418', c: '#d0603a' } },
    },
  },

  // ----- the Frostmarch (step 5): the Frostbound Vault opens it (Rob's Phase 3 decisions); finds a tier above its questing
  {
    id: 'frostbound_vault', name: 'The Frostbound Vault', zone: 'pale_road', level: 30, minutes: 50, drops: 3, tier: 6.5,
    traits: ['Armoured', 'Warded'], difficulty: 297.97, loot: { cautious: 0.86, bold: 1.11 },
    deeper: ['the lower rings', 'the shifting vault floor', 'the forgotten wing'],
    paysLike: [39, 48, 60],
    blurb: 'Past the open door, Aldric Vane\'s Vault goes down in rings of ice, still guarding what it was told to guard.',
    look: { template: 'vault', feature: 'cells', wall: '#7f9db4', wall2: '#55728a', floor: '#b8cede', glow: '#bfe6ff' },
    rooms: [
      { kind: 'fight', name: 'the counting-house' },
      { kind: 'trap', name: 'the ice stair' },
      { kind: 'treasure', name: 'the sealed strongboxes' },
      { kind: 'fight', name: 'the ring of cells' },
    ],
    boss: { name: 'the Rime Gaoler', room: 'the deepest cell', veil: 'whatever still keeps watch over the empty cell',
      foe: { shape: 'big', px: 5, pal: { a: '#9ab4c8', b: '#6a8498', c: '#d8eaf6', d: '#3e5468', e: '#ffcf4a', w: '#f0f8ff' } } },
    foes: {
      Armoured: { shape: 'humanoid', pal: { a: '#8a9aa8', b: '#5e6c78', c: '#b4c4d0', d: '#3e4a54', f: '#c0ccd4' } },
      Warded: { shape: 'eye', pal: { a: '#6a9ac8', b: '#3e6a9a', c: '#a8d0f0' } },
    },
  },
  {
    id: 'resin_halls', name: 'The Resin Halls', zone: 'hollowpine', level: 35, minutes: 50, drops: 3, tier: 6.5,
    traits: ['Venomous', 'Swarm'], difficulty: 372.68, loot: { cautious: 0.85, bold: 1.11 },
    deeper: ['the amber deeps', 'the sap-pits', 'the brood chambers'],
    paysLike: [44, 56, 60],
    blurb: 'Under Hollowpine\'s oldest trees, halls of amber where the sap has caught things that are not quite dead.',
    look: { template: 'cave', feature: 'resin', wall: '#5a4a2e', wall2: '#3a2e1c', floor: '#4a3a22', glow: '#e8a83a' },
    rooms: [
      { kind: 'fight', name: 'the root gate' },
      { kind: 'trap', name: 'the sap-falls' },
      { kind: 'fight', name: 'the amber gallery' },
      { kind: 'shrine', name: 'the woodcutters\' shrine' },
    ],
    boss: { name: 'the Heartwood Queen', room: 'the heartwood', veil: 'whatever nests in the heartwood',
      foe: { shape: 'spider', px: 5, pal: { a: '#6a3a10', b: '#3a200a', c: '#a8682a', e: '#ffcf4a' } } },
    foes: {
      Venomous: { shape: 'spider', pal: { a: '#8a5a1a', b: '#5a3a10', c: '#c08a3a' } },
      Swarm: { shape: 'small', pal: { a: '#c8902a', b: '#8a5a14', c: '#e8b84a' } },
    },
  },
  {
    id: 'kingsbarrow', name: 'Kingsbarrow', zone: 'rime_barrows', level: 39, minutes: 55, drops: 4, tier: 6.5,
    traits: ['Undead', 'Armoured'], difficulty: 434.61, loot: { cautious: 0.87, bold: 1.1 },
    deeper: ['the second mound', 'the frozen trapdoors', 'the kings\' guard'],
    paysLike: [48, 60, 60],
    blurb: 'The greatest of the Rime Barrows, where the old kings of the north were buried standing, in their armour, facing the door.',
    look: { template: 'crypt', feature: 'frost', wall: '#5a6470', wall2: '#3e4650', floor: '#4a525c', glow: '#d0ecff' },
    rooms: [
      { kind: 'fight', name: 'the barrow road' },
      { kind: 'trap', name: 'the frost-locked door' },
      { kind: 'fight', name: 'the hall of standing kings' },
      { kind: 'treasure', name: 'the grave-goods' },
    ],
    boss: { name: 'the First King of the Rime', room: 'the throne-mound', veil: 'whatever sits on the throne beneath the mound',
      foe: { shape: 'big', px: 5, pal: { a: '#a89a5a', b: '#6e6236', c: '#d8c888', d: '#4a5a6a', e: '#ffcf4a' } } },
    foes: {
      Undead: { lpc: 'skeleton' },
      Armoured: { shape: 'humanoid', pal: { a: '#8a7a4a', b: '#5e5230', c: '#b0a070', d: '#3a4a5a', f: '#a8b8c0' } },
    },
  },
  // ----- the Unmapped Vale (step 5)
  {
    id: 'inkwell', name: 'The Inkwell', zone: 'margins', level: 43, minutes: 55, drops: 3, tier: 7.5,
    traits: ['Elusive', 'Warded'], difficulty: 549.97, loot: { cautious: 0.87, bold: 1.1 },
    deeper: ['the unfinished tunnels', 'the spreading blot', 'the margin\'s edge'],
    paysLike: [55, 60, 60],
    blurb: 'A cave on the Margins where the land is only inked in, and the ink still runs. Things drawn there do not stay where they were drawn.',
    look: { template: 'cave', feature: 'ink', wall: '#d2c9b2', wall2: '#ada288', floor: '#bfb49a', glow: '#1a1a2a' },
    rooms: [
      { kind: 'fight', name: 'the sketched passage' },
      { kind: 'trap', name: 'the running ink' },
      { kind: 'fight', name: 'the crossed-out chamber' },
      { kind: 'treasure', name: 'the blotted cache' },
    ],
    boss: { name: 'the Misdrawn Beast', room: 'the bottom of the well', veil: 'whatever was drawn at the bottom of the well',
      foe: { shape: 'beast', px: 5, pal: { a: '#1e1e2a', b: '#0e0e16', c: '#3e3e52', e: '#ffcf4a' } } },
    foes: {
      Elusive: { shape: 'bird', pal: { a: '#2a2a3a', b: '#14141e', c: '#4a4a5e' } },
      Warded: { shape: 'eye', pal: { a: '#2a2a3a', b: '#14141e', c: '#5a5a7a' } },
    },
  },
  {
    id: 'mirror_grotto', name: 'The Mirror Grotto', zone: 'stillwater', level: 48, minutes: 60, drops: 4, tier: 7.5,
    traits: ['Beasts', 'Warded'], difficulty: 650.27, loot: { cautious: 0.88, bold: 1.09 },
    deeper: ['the upside-down cave', 'the cracked mirror-floor', 'the hall of second selves'],
    paysLike: [60, 60, 60],
    blurb: 'A cave behind Stillwater\'s falls where every pool shows a different sky, and what lives in the reflections can climb out.',
    look: { template: 'vault', feature: 'mirror', wall: '#4a7a8a', wall2: '#2e5664', floor: '#8ac4cc', glow: '#d8f6ff' },
    rooms: [
      { kind: 'fight', name: 'the falls passage' },
      { kind: 'trap', name: 'the glass floor' },
      { kind: 'shrine', name: 'the still pool' },
      { kind: 'fight', name: 'the hall of reflections' },
    ],
    boss: { name: 'the Drowned Reflection', room: 'the deepest pool', veil: 'whatever looks up from the deepest pool',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#3a6a7a', b: '#1e4a5a', c: '#7ab8c8', d: '#d8f6ff', f: '#a8d8e0', e: '#ffcf4a' } } },
    foes: {
      Beasts: { shape: 'beast', pal: { a: '#6aa8b8', b: '#3e7a8a', c: '#a8e0ec' } },
      Warded: { shape: 'eye', pal: { a: '#4a8aa8', b: '#2a5a78', c: '#8ac8e8' } },
    },
  },
  // ----- the Threshold (step 5): the Shattered Throne is its level-60 finale
  {
    id: 'split_stair', name: 'The Split Stair', zone: 'shattered_peaks', level: 53, minutes: 60, drops: 4, tier: 8.5,
    traits: ['Beasts', 'Elusive'], difficulty: 764.3, loot: { cautious: 0.88, bold: 1.09 },
    deeper: ['the high ledges', 'the ice-chute', 'the wyvern roost'],
    paysLike: [60, 60, 60],
    blurb: 'A stair cut up the inside of a split summit, where wyverns nest in the crack and the wind tries for you on every step.',
    look: { template: 'cave', feature: 'crag', wall: '#6a6a72', wall2: '#4a4a52', floor: '#5a5a62', glow: '#bcd8f0' },
    rooms: [
      { kind: 'fight', name: 'the lower stair' },
      { kind: 'trap', name: 'the wind-gap' },
      { kind: 'fight', name: 'the wyvern ledges' },
      { kind: 'treasure', name: 'the climbers\' cache' },
    ],
    boss: { name: 'the Old Wyvern of the Split', room: 'the summit nest', veil: 'whatever nests at the top of the split',
      foe: { shape: 'dragon', form: 'wyvern', detail: 'scars', px: 5, pal: { a: '#4a5a3a', b: '#2e3a22', c: '#6a7a5a', d: '#d8b850', e: '#ffcf4a' } } },
    foes: {
      Beasts: { shape: 'dragon', form: 'wyvern', size: 0.8, pal: { a: '#5a6a4a', b: '#3a4a2e', c: '#7a8a6a', d: '#c8b060' } },
      Elusive: { shape: 'bird', pal: { a: '#8a8a92', b: '#5a5a62', c: '#b8b8c0' } },
    },
  },
  {
    id: 'shattered_throne', name: 'The Shattered Throne', zone: 'shattered_peaks', level: 60, minutes: 60, drops: 4, tier: 8.5,
    traits: ['Armoured', 'Infernal'], difficulty: 990.39, loot: { cautious: 0.8, bold: 1.15 },
    deeper: ['the hall of oaths', 'the shattered floor', 'the king\'s champions'],
    paysLike: [60, 60, 60],
    blurb: 'The Peaks\' broken summit hides a throne room that was never meant to be found again.',
    look: { template: 'fortress', feature: 'throne', wall: '#4a4250', wall2: '#2e2834', floor: '#3a3440', glow: '#ff7a4a' },
    rooms: [
      { kind: 'fight', name: 'the broken causeway' },
      { kind: 'trap', name: 'the falling hall' },
      { kind: 'fight', name: 'the honour guard' },
      { kind: 'treasure', name: 'the regalia' },
    ],
    boss: { name: 'the Broken King', room: 'the throne room', veil: 'whatever still sits the broken throne',
      foe: { shape: 'big', px: 5, pal: { a: '#3a3040', b: '#221a28', c: '#5a4a62', d: '#d8a030', e: '#ffcf4a' } } },
    foes: {
      Armoured: { shape: 'humanoid', pal: { a: '#5a5a66', b: '#3a3a44', c: '#8a8a96', d: '#7a1a1a', f: '#b8a898' } },
      Infernal: { shape: 'flame', px: 5, pal: {} },
    },
  },
];

const RAID_LIST = [
  {
    id: 'siege_of_thornwood', name: 'The Siege of Thornwood Keep', zone: 'thornwood', level: 10, minutes: 120, drops: 4, tier: 3,
    traits: ['Armoured', 'Swarm'], difficulty: 81.7, loot: { cautious: 0.93, bold: 1.05 },
    deeper: ['the sally port', 'the murder holes', 'the inner keep'],
    paysLike: [15, 20, 28],
    blurb: 'A ruined keep in the Thornwood, retaken by something organised enough to post sentries.',
    look: { template: 'fortress', feature: 'banners', wall: '#5a5448', wall2: '#3e3a32', floor: '#4a4a32', glow: '#c0392b' },
    rooms: [
      { kind: 'fight', name: 'the palisade' },
      { kind: 'trap', name: 'the killing ground' },
      { kind: 'fight', name: 'the barracks' },
      { kind: 'treasure', name: 'the quartermaster\'s store' },
      { kind: 'fight', name: 'the curtain wall' },
    ],
    boss: { name: 'the Warlord of Thornwood', room: 'the great hall', veil: 'whatever holds the high seat of the keep',
      foe: { shape: 'big', px: 5, pal: { a: '#6a5a4a', b: '#4a3e32', c: '#8a7a62', d: '#8a2a1a', e: '#ffcf4a' } } },
    foes: {
      Armoured: { shape: 'humanoid', pal: { a: '#8a8e96', b: '#5e626a', c: '#b0b4bc', d: '#7a2a1e', f: '#c8a888' } },
      Swarm: { shape: 'small', pal: { a: '#6a7a3a', b: '#4a5a26', c: '#8a9a4a' } },
    },
  },
  {
    id: 'sunken_court', name: 'The Sunken Court', zone: 'marsh', level: 20, minutes: 150, drops: 5, tier: 5,
    traits: ['Undead', 'Warded'], difficulty: 172.27, loot: { cautious: 0.95, bold: 1.03 },
    deeper: ['the drowned kitchens', 'the flooded stair', 'the duchess\'s guard'],
    paysLike: [28, 34, 41],
    blurb: 'A drowned noble house beneath the Marsh, holding court for guests who never leave.',
    look: { template: 'chapel', feature: 'chandelier', wall: '#4a5a62', wall2: '#2e3a42', floor: '#26343a', glow: '#9ad8d0' },
    rooms: [
      { kind: 'fight', name: 'the drowned gate' },
      { kind: 'fight', name: 'the receiving hall' },
      { kind: 'trap', name: 'the mirror stair' },
      { kind: 'shrine', name: 'the family chapel' },
      { kind: 'fight', name: 'the ballroom' },
      { kind: 'treasure', name: 'the strongroom' },
    ],
    boss: { name: 'the Drowned Duchess', room: 'the high table', veil: 'whatever presides at the high table',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#3a6a6a', b: '#1e4a4a', c: '#6aa0a0', d: '#c8b060', f: '#b0c8c0', e: '#ffcf4a' } } },
    foes: {
      Undead: { lpc: 'skeleton' },
      Warded: { shape: 'eye', pal: { a: '#3a8a8a', b: '#1e5a5a', c: '#6ac0b8' } },
    },
  },
  {
    id: 'ember_conclave', name: 'The Ember Conclave', zone: 'emberfall', level: 26, minutes: 200, drops: 5, tier: 6,
    traits: ['Infernal', 'Warded'], difficulty: 240.33, loot: { cautious: 0.98, bold: 1.01 },
    deeper: ['the penitents\' cells', 'the burning nave', 'the cantor\'s choir'],
    paysLike: [33, 40, 52],
    blurb: 'A gathering of the Hollow Choir\'s faithful, deep in Emberfall\'s burning heart.',
    look: { template: 'fire', feature: 'altar', wall: '#4a2622', wall2: '#2a1414', floor: '#2a1612', glow: '#ff8a3a' },
    rooms: [
      { kind: 'fight', name: 'the pilgrims\' stair' },
      { kind: 'trap', name: 'the ash gate' },
      { kind: 'fight', name: 'the choir stalls' },
      { kind: 'shrine', name: 'the cinder font' },
      { kind: 'treasure', name: 'the reliquary' },
      { kind: 'fight', name: 'the inner sanctum' },
    ],
    boss: { name: 'the Hollow Cantor', room: 'the burning altar', veil: 'whatever leads the hymn at the burning altar',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#2a1a1a', b: '#140a0a', c: '#5a2a22', d: '#ff8a3a', f: '#c8b0a0', e: '#ffcf4a' } } },
    foes: {
      Infernal: { shape: 'flame', px: 5, pal: {} },
      Warded: { shape: 'humanoid', pal: { a: '#7a1e1a', b: '#4a1210', c: '#a83a2a', d: '#2a1a1a', f: '#c8a890' } },
    },
  },

  // ----- the far regions' raids (step 5): one a region, the Shattered Vigil the Threshold's level-60 finale
  {
    id: 'frozen_host', name: 'The Frozen Host', zone: 'rime_barrows', level: 40, minutes: 210, drops: 5, tier: 6.5,
    traits: ['Undead', 'Swarm'], difficulty: 514.96, loot: { cautious: 0.99, bold: 1.01 },
    deeper: ['the rearguard', 'the breaking floe', 'the marshal\'s guard'],
    paysLike: [52, 60, 60],
    blurb: 'On the longest nights the barrows empty, and the old army of the north musters on the frozen lake as if the war never ended.',
    look: { template: 'fortress', feature: 'aurora', wall: '#6a7a88', wall2: '#4a5866', floor: '#c8d6e0', glow: '#7affc8' },
    rooms: [
      { kind: 'fight', name: 'the frozen shore' },
      { kind: 'fight', name: 'the outer ranks' },
      { kind: 'trap', name: 'the cracking ice' },
      { kind: 'shrine', name: 'the cairn of the fallen' },
      { kind: 'fight', name: 'the standard-bearers' },
      { kind: 'treasure', name: 'the war-chest' },
    ],
    boss: { name: 'the Marshal of the Host', room: 'the marshal\'s banner', veil: 'whatever still gives the Host its orders',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#4a5a6a', b: '#2e3a46', c: '#6a7a8a', d: '#9a2a2a', f: '#c8d8e0', e: '#ffcf4a' } } },
    foes: {
      Undead: { lpc: 'skeleton' },
      Swarm: { shape: 'small', pal: { a: '#b8c8d8', b: '#8a9aaa', c: '#e0ecf4' } },
    },
  },
  {
    id: 'sunless_observatory', name: 'The Sunless Observatory', zone: 'stillwater', level: 50, minutes: 225, drops: 5, tier: 7.5,
    traits: ['Undead', 'Elusive'], difficulty: 720.44, loot: { cautious: 0.99, bold: 1.01 },
    deeper: ['the dark-room', 'the pendulum hall', 'the astronomers\' cells'],
    paysLike: [60, 60, 60],
    blurb: 'An observatory on Stillwater\'s far shore, built to map the stars. Its keepers never came down, and it maps something else now.',
    look: { template: 'chapel', feature: 'orrery', wall: '#2e2a4a', wall2: '#1a1830', floor: '#2a2638', glow: '#c8b8ff' },
    rooms: [
      { kind: 'fight', name: 'the causeway' },
      { kind: 'trap', name: 'the turning stair' },
      { kind: 'fight', name: 'the lens room' },
      { kind: 'shrine', name: 'the chart-room' },
      { kind: 'treasure', name: 'the instrument store' },
      { kind: 'fight', name: 'the dome gallery' },
    ],
    boss: { name: 'the Last Astronomer', room: 'the great telescope', veil: 'whatever watches through the great telescope',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#2a2450', b: '#16122e', c: '#4a4280', d: '#d8c060', f: '#b8b0c8', e: '#ffcf4a' } } },
    foes: {
      Undead: { lpc: 'skeleton' },
      Elusive: { shape: 'bird', pal: { a: '#3a3a6a', b: '#22224a', c: '#6a6aa8' } },
    },
  },
  {
    id: 'shattered_vigil', name: 'The Shattered Vigil', zone: 'threshold_watch', level: 60, minutes: 240, drops: 6, tier: 8.5,
    traits: ['Undead', 'Armoured'], difficulty: 1012.95, loot: { cautious: 0.95, bold: 1.03 },
    deeper: ['the forgotten trench', 'the breaking rampart', 'the general\'s guard'],
    paysLike: [60, 60, 60],
    blurb: 'What is left of an army that marched into the Peaks to hold the seal, and forgot to march back out.',
    look: { template: 'fortress', feature: 'watchfires', wall: '#5a5248', wall2: '#3a342e', floor: '#4a443a', glow: '#ffb04a' },
    rooms: [
      { kind: 'fight', name: 'the march road' },
      { kind: 'trap', name: 'the rockfall' },
      { kind: 'fight', name: 'the camp of the lost' },
      { kind: 'shrine', name: 'the army\'s chaplain' },
      { kind: 'fight', name: 'the last rampart' },
      { kind: 'treasure', name: 'the paymaster\'s chest' },
    ],
    boss: { name: 'the General Who Forgot', room: 'the seal-gate', veil: 'whatever still holds the line at the seal-gate',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#4a4438', b: '#2e2a22', c: '#6a6456', d: '#c8a040', f: '#b8b0a0', e: '#ffcf4a' } } },
    foes: {
      Undead: { lpc: 'skeleton' },
      Armoured: { shape: 'humanoid', pal: { a: '#6a6458', b: '#48443a', c: '#8a8476', d: '#5a2a1a', f: '#b0a898' } },
    },
  },
];

// The Forgotten Beyond (step 5; doc, The Forgotten Beyond): Realmwalker's Mythic gamble as an endless run in the Unmade
// Country, from level 60. Places keep coming, each a quarter of an hour, until a roll fails or the expedition's hidden
// length runs out: 30 minutes to 6 hours (2 to 24 places), rolled as the hero sets out and never shown. Nothing shortens
// it (not Bold, not surplus power: its rewards grow with its length, so the approach is not offered). Every place
// rolls, any of the eight traits, and banks its share of the XP and gold (1.2 times the Unmade Country's questing XP an
// hour, Realmwalker's 86,000). No ordinary finds; coming back whole pays renown for the time out there and rolls for a
// Mythic weapon, the only way one is ever made: 5% after half an hour to 75% after six (Realmwalker's), growing with
// each place crossed. An expedition that does not come back whole brings back nothing Mythic (Rob's Phase 3 decisions).
//   difficulty  set by the simulator (tune) so the typical level-60 hero comes back whole from about 75% of
//               expeditions, averaged over every length
//   rooms       the places, in order: the first `n` of them make an expedition of n places. Fight or Trap, as in a run
//   foes        who is met in a place of each trait, drawn in the Unmade Country's ink and paper
export const BEYOND = {
  id: 'forgotten_beyond', type: 'beyond', name: 'The Forgotten Beyond', zone: 'unmade_country', level: 60,
  roomMinutes: 15, shortest: 2, longest: 24, drops: 0, tier: 8.5,
  traits: TRAITS, difficulty: 720.85,
  blurb: 'Past the last cairn the land goes on unfinished, and the hours do not keep step. An expedition may be gone half an hour or six, and nobody can say which until it comes back.',
  look: { backdrop: 'unmade_country' },
  rooms: [
    'a hill still being drawn', 'a road that ends in the air', 'a river waiting for its course', 'a village with no doors yet',
    'the edge of the drawing', 'a field drawn twice', 'a forest in outline', 'a lake with no bottom drawn', 'a valley that keeps moving',
    'a ruin nobody built', 'a sky not yet coloured', 'a cliff drawn too steep', 'a city of guidelines', 'a sea of blank paper',
    'a stair drawn upside down', 'a battlefield half rubbed out', 'a mountain sketched in charcoal', 'a bridge drawn from one side',
    'a wood of crossed-out trees', 'a plain of compass roses', 'a fog of unfinished lines', 'a hall of abandoned drafts',
    'a shore where the drawing frays', 'the last line on the page',
  ].map((name, i) => ({ kind: i % 3 === 2 ? 'trap' : 'fight', name })),
  foes: {
    Undead: { shape: 'humanoid', pal: { a: '#d8d2c4', b: '#a8a296', c: '#f4f0e6', d: '#2a2a36', f: '#e8e4da' } },
    Infernal: { shape: 'flame', px: 5, pal: {} },
    Armoured: { shape: 'humanoid', pal: { a: '#6a6a78', b: '#44444e', c: '#9a9aa8', d: '#2a2a36', f: '#d8d2c4' } },
    Swarm: { shape: 'critter', pal: { a: '#e8e4da', b: '#bcb6a8', c: '#ffffff' } },
    Warded: { shape: 'eye', pal: { a: '#2a2a36', b: '#16161e', c: '#4a4a5a' } },
    Elusive: { shape: 'bird', pal: { a: '#2a2a36', b: '#14141e', c: '#4a4a5e' } },
    Beasts: { shape: 'beast', pal: { a: '#8a6a4a', b: '#5e4630', c: '#b08a64' } },
    Venomous: { shape: 'spider', pal: { a: '#3a3a48', b: '#22222c', c: '#5a5a6a' } },
  },
};

export const DUNGEONS = DUNGEON_LIST.map((d) => ({ ...d, type: 'dungeon' }));
export const RAIDS = RAID_LIST.map((d) => ({ ...d, type: 'raid' }));
export { CHAPTERS };
export const RUNS = [...DUNGEONS, ...RAIDS, ...CHAPTERS, BEYOND]; // everything played by the run rules
// The World Bosses (Phase 6, step 5) are played by the run rules too, but stand apart from RUNS (they are not tuned to a clear
// target, nor listed with the dungeons and raids): found by id like any run. So do the later stories' chapters (Phase 7, step 5),
// which have the campaign's own numbers.
export const RUN_BY_ID = Object.fromEntries([...RUNS, ...WORLD_RUNS, ...STORY_RUNS].map((d) => [d.id, d]));
