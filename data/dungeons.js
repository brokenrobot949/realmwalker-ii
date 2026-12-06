// The dungeons: runs in stages (design doc, Runs in stages). Phase 3 step 2 builds the Old Realm's six, Realmwalker's
// dungeons placed within levels 1 to 29 (Rob's Phase 3 decisions). The rules they are played by are in js/runs.js.
//
//   zone        the zone it lies in: its pay is twice that zone's questing XP an hour, gold one twentieth of the XP
//   level       the level it opens at
//   minutes     how long it takes, rooms and boss together (Realmwalker's lengths: 15 to 45 minutes here)
//   drops       pieces found on a clear (Realmwalker's 2 to 4): each Treasure room banks one, the boss gives the rest
//   tier        the drops' tier: a tier better than the zone's questing drops
//   traits      the traits it lists, the first the main one: rooms carry one of them each run, the boss the first
//   difficulty  set by the simulator (node tools/simulate.mjs tune) so a typical hero at the dungeon's level, with one
//               trait answered, clears it at the target: 75%, the Ashen Crypt about 95% (tools/check.mjs holds each
//               within 3 points)
//   look        the interior: one of the shared templates (css/runs.css), its own colours and one feature
//   rooms       in a fixed order, so players learn it: fight and trap rooms roll; treasure and shrine rooms do not
//   boss        its name, its room, and the veil used until it is beaten once on this save ("fell to whatever waits
//               in the bell tower"): an unbeaten boss is never named (Realmwalker's hard rule, checked)
//   foes        who is met in a room of each trait: an LPC foe (`lpc`, data/foes.js) or a pixel-art shape
//               (`shape`, js/ui/foes.js) in its own colours (`pal`)

export const TRAITS = ['Undead', 'Infernal', 'Armoured', 'Swarm', 'Warded', 'Elusive', 'Beasts', 'Venomous'];

export const DUNGEONS = [
  {
    id: 'ashen_crypt', name: 'The Ashen Crypt', zone: 'millbrook', level: 1, minutes: 15, drops: 2, tier: 2,
    traits: ['Undead'], difficulty: 11.37,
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
    traits: ['Beasts', 'Venomous'], difficulty: 42.86,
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
    traits: ['Undead', 'Elusive'], difficulty: 78.67,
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
    traits: ['Undead', 'Venomous'], difficulty: 108.51,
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
    traits: ['Armoured', 'Warded'], difficulty: 148.12,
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
    traits: ['Infernal', 'Swarm'], difficulty: 185.56,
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

export const DUNGEON_BY_ID = Object.fromEntries(DUNGEONS.map((d) => [d.id, d]));
