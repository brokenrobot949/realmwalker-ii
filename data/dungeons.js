// The runs in stages (design doc, Runs in stages): the dungeons (Phase 3 step 2, the Old Realm's six, Realmwalker's
// dungeons placed within levels 1 to 29) and the raids (step 3, the Old Realm's three, Realmwalker's raids placed
// within the same levels; Rob's Phase 3 decisions). The campaign's chapters (step 4) are runs too, played by the same
// rules: they are written in data/campaign.js and joined to the others here. The rules are in js/runs.js.
//
//   type        'dungeon' (three or four rooms and a boss) or 'raid' (five or six)
//   zone        the zone it lies in, on the map and in the region's card
//   level       the level it opens at. It pays for its length at its rate (a dungeon twice, a raid two and a half times)
//               the questing XP an hour of the best zone open at that level, gold one twentieth of the XP
//   minutes     how long it takes, rooms and boss together (Realmwalker's lengths: dungeons 15 to 45 minutes here,
//               raids 2 to 3 hours and 20 minutes)
//   drops       pieces found on a clear (Realmwalker's: 2 to 4 from a dungeon, 4 or 5 from a raid here): each
//               Treasure room banks one, the boss gives the rest
//   tier        the drops' tier: a tier better than questing's at its level
//   traits      the traits it lists, the first the main one: rooms carry one of them each run, the boss the first
//   difficulty  set by the simulator (node tools/simulate.mjs tune) so a typical hero at its level, with one trait
//               answered, clears it at the target: a dungeon 75% (the Ashen Crypt about 95%), a raid 66%
//               (tools/check.mjs holds each within 3 points)
//   loot        its XP and gold under the Cautious and Bold approaches, times Steady's: set by the simulator (tune) so
//               all three pay the same an hour for that typical hero once the rest injuries force is counted (doc, The
//               approach setting); Cautious is a tenth slower and half as likely to wound, Bold a tenth faster and 1.6
//               times as likely (js/runs.js)
//   look        the interior: one of the shared templates (css/runs.css), its own colours and one feature
//   rooms       in a fixed order, so players learn it: fight and trap rooms roll; treasure and shrine rooms do not
//   boss        its name, its room, and the veil used until it is beaten once on this save ("fell to whatever waits
//               in the bell tower"): an unbeaten boss is never named (Realmwalker's hard rule, checked)
//   foes        who is met in a room of each trait: an LPC foe (`lpc`, data/foes.js) or a pixel-art shape
//               (`shape`, js/ui/foes.js) in its own colours (`pal`)

import { CHAPTERS } from './campaign.js';

export const TRAITS = ['Undead', 'Infernal', 'Armoured', 'Swarm', 'Warded', 'Elusive', 'Beasts', 'Venomous'];

const DUNGEON_LIST = [
  {
    id: 'ashen_crypt', name: 'The Ashen Crypt', zone: 'millbrook', level: 1, minutes: 15, drops: 2, tier: 2,
    traits: ['Undead'], difficulty: 11.37, loot: { cautious: 0.92, bold: 1.05 },
    blurb: 'A collapsed mausoleum on the Millbrook road, its dead restless since the roof came down.',
    look: { template: 'crypt', feature: 'fallen', wall: '#5e5650', wall2: '#433c37', floor: '#3a332e', glow: '#c9b89a' },
    rooms: [
      { kind: 'fight', name: 'the fallen door' },
      { kind: 'trap', name: 'the sagging stair' },
      { kind: 'treasure', name: 'the founder\'s niche' },
    ],
    boss: { name: 'the Ashen Sexton', room: 'the burial vault', veil: 'whatever digs beneath the fallen roof',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#6a625a', b: '#4a443e', c: '#8a8278', d: '#3a3430', f: '#b8b0a0', e: '#ffcf4a' } } },
    foes: { Undead: { lpc: 'skeleton' } },
  },
  {
    id: 'wolfsbane_hollow', name: 'Wolfsbane Hollow', zone: 'thornwood', level: 6, minutes: 20, drops: 2, tier: 3,
    traits: ['Beasts', 'Venomous'], difficulty: 42.86, loot: { cautious: 0.72, bold: 1.22 },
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
    traits: ['Undead', 'Elusive'], difficulty: 78.67, loot: { cautious: 0.75, bold: 1.19 },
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
    traits: ['Undead', 'Venomous'], difficulty: 108.51, loot: { cautious: 0.78, bold: 1.18 },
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
    traits: ['Armoured', 'Warded'], difficulty: 148.12, loot: { cautious: 0.82, bold: 1.13 },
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
    traits: ['Infernal', 'Swarm'], difficulty: 185.56, loot: { cautious: 0.84, bold: 1.12 },
    blurb: 'A fissure of permanent fire at Emberfall\'s heart, said to breathe like something alive.',
    look: { template: 'fire', feature: 'fissure', wall: '#4a2a22', wall2: '#2e1a16', floor: '#2a1a14', glow: '#ff6a2a' },
    rooms: [
      { kind: 'fight', name: 'the scorched lip' },
      { kind: 'trap', name: 'the breathing vent' },
      { kind: 'treasure', name: 'the glass cave' },
      { kind: 'fight', name: 'the cinder bridge' },
    ],
    boss: { name: 'the Breath Below', room: 'the bottom of the fissure', veil: 'whatever breathes at the bottom of the fissure',
      foe: { shape: 'dragon', px: 5, pal: { a: '#8a2a1a', b: '#5a1a10', c: '#c0502a', d: '#ffb040', e: '#ffcf4a' } } },
    foes: {
      Infernal: { shape: 'flame', px: 5, pal: {} },
      Swarm: { shape: 'small', pal: { a: '#b03a2a', b: '#7a2418', c: '#d0603a' } },
    },
  },
];

const RAID_LIST = [
  {
    id: 'siege_of_thornwood', name: 'The Siege of Thornwood Keep', zone: 'thornwood', level: 10, minutes: 120, drops: 4, tier: 3,
    traits: ['Armoured', 'Swarm'], difficulty: 69.34, loot: { cautious: 0.93, bold: 1.05 },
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
    traits: ['Undead', 'Warded'], difficulty: 125.15, loot: { cautious: 0.95, bold: 1.03 },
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
    traits: ['Infernal', 'Warded'], difficulty: 174.2, loot: { cautious: 0.98, bold: 1.01 },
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
];

export const DUNGEONS = DUNGEON_LIST.map((d) => ({ ...d, type: 'dungeon' }));
export const RAIDS = RAID_LIST.map((d) => ({ ...d, type: 'raid' }));
export { CHAPTERS };
export const RUNS = [...DUNGEONS, ...RAIDS, ...CHAPTERS]; // everything played by the run rules
export const RUN_BY_ID = Object.fromEntries(RUNS.map((d) => [d.id, d]));
