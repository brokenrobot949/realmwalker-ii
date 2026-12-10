// The campaign (design doc, Story; Phase 3 step 4): ten chapters in a line, each a run of two to four scenes and a
// climax, played by the same rules as dungeons and raids (js/runs.js). Finishing chapter 10 opens rebirth (Phase 7).
// The first hero's story is the main one, The Footprints North; later heroes' arcs (Phase 7) run on the same ten
// chapters with the same levels, lengths, traits and pay, and only the story changes (data/stories.js). This file is both:
// the spine (the numbers) and the main story (the words) on each chapter.
//
//   chapter     its place in the story, 1 to 10. A chapter opens once the one before it is finished and the hero has
//               reached its level; a finished chapter is never played again (its story can be read again)
//   level       Rob's Phase 3 decisions: 1, 8, 16 in the Old Realm; 30, 34, 38 in the Frostmarch; 42, 47 in the
//               Unmapped Vale; 56, 60 in the Threshold
//   zone        where it is told: its scene is the zone's own backdrop, out on the road (dungeons and raids are inside)
//   minutes     Realmwalker's chapter lengths, 20 to 90 minutes. A chapter pays three times the questing XP an hour of
//               the best zone open at its level (Realmwalker's), gold one twentieth of the XP
//   drops, tier pieces found on a clear and their tier: as a dungeon's, a tier better than questing's at its level
//   traits      as a dungeon's; `escort` is who travels with the hero in this chapter, the one who answers a trait the
//               hero's class does not (from level 5; companions come in Phase 4)
//   difficulty  set by the simulator (node tools/simulate.mjs tune) so a typical hero at its level, with one trait
//               answered, finishes it 82% of the time (chapter 1 about 95%, with none answered at level 1)
//   loot        its XP and gold going in Cautious or Bold, set by the simulator as a dungeon's are
//   intro       the scene at its start, and `outro` the scene at its end: [who speaks (one of CAST, or null for the
//               telling), the line]. The speaker's sprite faces the hero's, with the line beneath (doc, How it is told)
//   rooms       the scenes in order: a Fight or a Trap rolls, a Treasure or a Shrine does not, as in a dungeon; `text`
//               is the short scene told when the hero comes through it ({name} the hero)
//   boss        the climax: its name, where it waits, and its veil until it is beaten once on this save (never named
//               before: Realmwalker's hard rule)
//   foes        who is met in a scene of each trait, as in data/dungeons.js

import { ZONE_BY_ID } from './zones.js';

// The people of the story, drawn as heroes are (js/sprite.js heroLook): a race, a look, a class for their kit and the
// rarity of what they wear.
const kit = (rarity, weapon = rarity) => ({ helm: rarity, armour: rarity, gloves: rarity, boots: rarity, cloak: rarity, weapon });
export const CAST = {
  mira: { name: 'Mira Ashcombe', short: 'Mira', title: 'Warden-Commander',
    look: { race: 'human', build: 'female', skin: 'light', hairStyle: 'long_tied', hairColor: 'gray', cls: 'knight', gear: kit(2, 3) } },
  // Liesl is also one of the Guild's eight (data/companions.js): drawn as the Guild draws her, an Elf, at bond rank 1
  liesl: { name: 'Liesl Varro', short: 'Liesl', title: 'keeper of Aldric Vane\'s archive', companion: 'liesl' },
  tobin: { name: 'Tobin Scarrow', short: 'Tobin', title: 'a wrecker of the north road',
    look: { race: 'human', build: 'male', skin: 'taupe', hairStyle: 'messy1', hairColor: 'dark_brown', beard: 'full', cls: 'squire', gear: { armour: 0, boots: 0, weapon: 0 } } },
  ansel: { name: 'Brother Ansel', short: 'Ansel', title: 'of the Hollow Choir',
    look: { race: 'human', build: 'male', skin: 'bronze', hairStyle: 'buzzcut', hairColor: 'black', cls: 'apprentice', gear: { armour: 2, boots: 1, weapon: 1 } } },
  ilse: { name: 'Ilse Haldane', short: 'Ilse', title: 'sergeant of the Pale Road post',
    look: { race: 'dwarf', build: 'female', skin: 'amber', hairStyle: 'braid', hairColor: 'ginger', cls: 'scout', gear: kit(2) } },
  corwen: { name: 'Corwen Tallis', short: 'Corwen', title: 'a surveyor the Vale kept six years',
    look: { race: 'elf', build: 'male', skin: 'taupe', hairStyle: 'long', hairColor: 'ash', cls: 'thief', gear: kit(1) } },
  // the last chapter's boss: called the Draughtsman until he is beaten (an unbeaten boss is never named), so his
  // name is told only in the last chapter's ending
  marl: { name: 'The Draughtsman', short: 'the Draughtsman', title: 'the Vault\'s last prisoner',
    look: { race: 'human', build: 'male', skin: 'light', hairStyle: 'balding', hairColor: 'white', beard: 'trimmed', cls: 'mage', gear: kit(3) } },
};

export const CAMPAIGN = {
  id: 'footprints',
  name: 'The Footprints North',
  told: 'The tale of the Footprints North is told. The missing are coming home, and the Unmade Country stays half drawn.',
};

const CHAPTER_LIST = [
  {
    id: 'ch1', chapter: 1, title: 'The Cart on the North Road', zone: 'millbrook', level: 1, minutes: 20, drops: 2, tier: 2,
    traits: ['Beasts'], difficulty: 10.99, loot: { cautious: 0.95, bold: 1.02 }, escort: 'mira',
    blurb: 'A carter\'s cart stands on the north road with the horse still in harness. The carter is gone, and his footprints walk off the road.',
    intro: [
      ['mira', 'You\'re the one who has been clearing the fields. Good. I need someone the road doesn\'t know yet.'],
      ['mira', 'A carter left Millbrook at dusk. We found his cart at dawn, horse still in harness, and his prints walking off north. Walking, not dragged.'],
      ['mira', 'Third this month. Fifteen years since the caravans stopped vanishing, and here we are again. Find out who is picking the road clean.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the cart by the ditch', text: 'Crows and a starving dog were at the spilled grain. {name} drove them off and found the carter\'s boots by the wheel, set side by side.' },
      { kind: 'trap', name: 'the sunken lane', text: 'The lane north had been dug out and covered with brush. Someone wanted the carts to stop just here.' },
    ],
    boss: { name: 'Tobin Scarrow, the wrecker', room: 'the wrecker\'s hide', veil: 'whatever has been picking over the carts',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#6a5a44', b: '#4a3e2e', c: '#8a7a5e', d: '#3a2e22', f: '#c99a7a', e: '#ffcf4a' } } },
    foes: { Beasts: { shape: 'beast', pal: { a: '#7a6a52', b: '#5a4c3a', c: '#9a8a6e' } } },
    outro: [
      ['tobin', 'I strip the carts, I\'ll own that. But I never touched a soul. They stop in the road, they look north, and they walk.'],
      ['mira', 'He\'s telling the truth, and I hate it. People don\'t walk out of their own lives.'],
      ['mira', 'The prints go north, toward Thornwood. Rest up. Next we follow them.'],
    ],
  },
  {
    id: 'ch2', chapter: 2, title: 'In Step', zone: 'thornwood', level: 8, minutes: 25, drops: 2, tier: 3,
    traits: ['Elusive', 'Beasts'], difficulty: 67.35, loot: { cautious: 0.8, bold: 1.13 }, escort: 'mira',
    blurb: 'More prints have joined the carter\'s in Thornwood: a woodcutter\'s family, a shepherd, a girl from the mill. They are all walking north, in step.',
    intro: [
      ['liesl', 'Liesl Varro. I keep Aldric Vane\'s archive now, which mostly means I keep the damp out of it.'],
      ['liesl', 'Look at the prints. Five people, five sizes, and every stride the same length. They\'re walking in step.'],
      ['mira', 'Something is keeping time for them. Let\'s go and meet it.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the woodcutters\' clearing', text: 'The cottage door stood open and supper was still on the table. Wolves had moved in. {name} moved them out.' },
      { kind: 'shrine', name: 'the Wardens\' waystone', text: 'At an old Wardens\' waystone Liesl read the ground. The walkers had passed in the night, and something tall had walked behind them.' },
      { kind: 'trap', name: 'the briar track', text: 'The prints went straight through the briars and never stepped round. Following them cost blood.' },
    ],
    boss: { name: 'the Hindmost', room: 'the line of walkers', veil: 'whatever walks at the back of the line',
      foe: { shape: 'tree', px: 5, pal: { a: '#8a9aa6', b: '#5e6e7a', c: '#c8d8e2', d: '#4a3e34', e: '#ffcf4a' } } },
    foes: {
      Elusive: { shape: 'bird', pal: { a: '#3a3a44', b: '#24242c', c: '#5a5a66' } },
      Beasts: { shape: 'beast', pal: { a: '#6a6a72', b: '#4a4a52', c: '#8a8a92' } },
    },
    outro: [
      ['mira', 'The walkers woke when it fell. Most of them. Not one remembers leaving home.'],
      ['liesl', 'But the carter wasn\'t in the line, and his prints go on. Up the quarry road, toward the pass.'],
      ['liesl', 'I\'ve seen a stride like his before, in the archive. Give me a few days with the old papers.'],
    ],
  },
  {
    id: 'ch3', chapter: 3, title: 'The Stride in the Archive', zone: 'cragside', level: 16, minutes: 30, drops: 3, tier: 4,
    traits: ['Warded', 'Swarm'], difficulty: 116.07, loot: { cautious: 0.85, bold: 1.19 }, escort: 'mira',
    blurb: 'Liesl has matched the stride: the same prints walked north out of the Frostbound Vault fifteen years ago. The trail climbs the quarry road to the pass.',
    intro: [
      ['liesl', 'Aldric logged everything. After the winter that stayed, a set of prints walked out of the Frostbound Vault and north. The same stride, to the inch.'],
      ['mira', 'So whoever walked out of that Vault is still walking, and now they\'re taking company.'],
      ['liesl', 'The quarry road climbs to the pass. If the missing went north, they went that way.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the quarry gate', text: 'Quarrymen in grey robes barred the gate, humming the same three notes. The Hollow Choir\'s old hymn, Liesl said, white in the face.' },
      { kind: 'shrine', name: 'the cutters\' shrine', text: 'At the cutters\' shrine someone had left a stone for every walker, a hundred or more. {name} added one for the carter.' },
      { kind: 'fight', name: 'the high workings', text: 'The high workings were full of the Choir\'s faithful, more than anyone thought were left. They gave ground slowly.' },
    ],
    boss: { name: 'Brother Ansel of the Hollow Choir', room: 'the pass', veil: 'whatever holds the pass to the north',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#6a6a66', b: '#4a4a46', c: '#8a8a84', d: '#7a1e1a', f: '#a87a5a', e: '#ffcf4a' } } },
    foes: {
      Warded: { shape: 'humanoid', pal: { a: '#7a7a74', b: '#545450', c: '#9a9a92', d: '#5a1a16', f: '#c8a890' } },
      Swarm: { shape: 'critter', pal: { a: '#5a5046', b: '#3a342c', c: '#7a6e62' } },
    },
    outro: [
      ['ansel', 'We only walk them to the snow. It is a pilgrimage. What takes them on from there, we do not ask.'],
      ['mira', 'So the Choir never ended. It went quiet and waited.'],
      ['liesl', 'The trail goes on into the Frostmarch, straight past the Vault. That\'s no road for us yet.'],
      ['mira', 'Get stronger. When you can stand the cold, the Wardens\' post on the Pale Road will be waiting for you.'],
    ],
  },
  {
    id: 'ch4', chapter: 4, title: 'The Open Vault', zone: 'pale_road', level: 30, minutes: 35, drops: 3, tier: 6.5,
    traits: ['Undead', 'Armoured'], difficulty: 281.64, loot: { cautious: 0.85, bold: 1.1 }, escort: 'ilse',
    blurb: 'The Frostbound Vault stands open on the Pale Road. Fresh prints pass its door; old ones, frozen into its floor, lead out of it.',
    intro: [
      ['ilse', 'Sergeant Ilse Haldane, Pale Road post. What\'s left of it. Mira\'s bird said you\'d come.'],
      ['ilse', 'They walk past us at night, in a line, eyes open. We stop some. We can\'t stop them all. They pass the Vault door and keep going.'],
      ['liesl', 'Then we start at the Vault. I want to see where the first prints came from.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the waymarkers', text: 'The Pale Road\'s dead had been stood up at the waymarkers like sentries, and they were not keen to stand down.' },
      { kind: 'trap', name: 'the white-out', text: 'The snow came sideways and the road went with it. {name} kept to the waymarkers and came through.' },
      { kind: 'treasure', name: 'the Vault\'s porch', text: 'In the Vault\'s porch Liesl found the old prints, frozen fifteen years deep, walking out from somewhere far inside.' },
    ],
    boss: { name: 'the Rimebound Sentinel', room: 'the Vault door', veil: 'whatever stands in the Vault\'s doorway',
      foe: { shape: 'big', px: 5, pal: { a: '#8aa6bc', b: '#5e7a92', c: '#c8dcea', d: '#3e566a', e: '#ffcf4a', w: '#e8f2f8' } } },
    foes: {
      Undead: { lpc: 'skeleton' },
      Armoured: { shape: 'humanoid', pal: { a: '#7a8a96', b: '#55626c', c: '#a6b4be', d: '#3e4a54', f: '#b8c4cc' } },
    },
    outro: [
      ['liesl', 'The first prints come from the Vault\'s deepest cell. Someone was kept in there, and fifteen years ago they walked out.'],
      ['ilse', 'And now the new prints turn east, into Hollowpine. The villages there have gone very quiet.'],
    ],
  },
  {
    id: 'ch5', chapter: 5, title: 'Names in the Pines', zone: 'hollowpine', level: 34, minutes: 45, drops: 3, tier: 6.5,
    traits: ['Beasts', 'Elusive'], difficulty: 359.25, loot: { cautious: 0.89, bold: 1.07 }, escort: 'ilse',
    blurb: 'Hollowpine\'s villages are emptying. Doors stand open, food is on the tables, and every pine on the north path has a name cut into it.',
    intro: [
      ['ilse', 'Six villages in the Reach. Two are empty. The rest are packing, and none of them can tell you why.'],
      ['liesl', 'Every walker cuts their name into a pine on the way out. Like signing a register.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the empty village', text: 'The village was empty but for the snow-wolves that had moved into its houses. {name} turned them out.' },
      { kind: 'shrine', name: 'the name-trees', text: 'Liesl copied the names off the pines, hundreds of them. The carter from the north road was there, cut neat and deep.' },
      { kind: 'trap', name: 'the deadfall path', text: 'The north path was a run of deadfalls, set to keep followers back. Not all of them stayed set.' },
    ],
    boss: { name: 'the Antlered Guide', room: 'the end of the pines', veil: 'whatever leads the walkers through the pines',
      foe: { shape: 'big', px: 5, pal: { a: '#d8dce2', b: '#a8b0ba', c: '#f2f4f6', d: '#6a5a4a', e: '#ffcf4a', w: '#8a7a66' } } },
    foes: {
      Beasts: { shape: 'beast', pal: { a: '#c8ccd4', b: '#9aa0aa', c: '#e8eaee' } },
      Elusive: { shape: 'bird', pal: { a: '#e2e6ea', b: '#aab2bc', c: '#ffffff' } },
    },
    outro: [
      ['ilse', 'It wasn\'t driving them. It was leading them, and they followed it like it knew the way home.'],
      ['liesl', 'The names stop at the Rime Barrows. That\'s where they\'re gathering.'],
    ],
  },
  {
    id: 'ch6', chapter: 6, title: 'The Gathering at the Barrows', zone: 'rime_barrows', level: 38, minutes: 50, drops: 3, tier: 6.5,
    traits: ['Undead', 'Warded'], difficulty: 389.02, loot: { cautious: 0.91, bold: 1.07 }, escort: 'mira',
    blurb: 'Hundreds of the missing stand among the Rime Barrows, facing north, waiting. Something has been gathering them, and Mira has come north to take them home.',
    intro: [
      ['mira', 'I came myself. Half of Millbrook has a name on one of those trees.'],
      ['mira', 'Get to whatever is holding them. My Wardens will take home everyone who wakes.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the outer barrows', text: 'The barrow dead rose to keep the living in their places. {name} put them back in theirs.' },
      { kind: 'trap', name: 'the frozen mere', text: 'The mere cracked underfoot. Mira hauled {name} out by the collar and did not mention it again.' },
      { kind: 'shrine', name: 'the camp of the missing', text: 'The missing stood silent in the snow, faces north. Some knew Mira\'s voice and wept. Most did not hear it.' },
      { kind: 'fight', name: 'the high mound', text: 'Wards cut into the high mound flared as {name} climbed. Someone had built this place to hold people.' },
    ],
    boss: { name: 'the Gatherer', room: 'the barrow-king\'s seat', veil: 'whatever has been gathering the missing',
      foe: { shape: 'eye', px: 5, pal: { a: '#9aaab8', b: '#6a7a88', c: '#d8e4ee', d: '#3a4652', e: '#ffcf4a' } } },
    foes: {
      Undead: { lpc: 'skeleton' },
      Warded: { shape: 'humanoid', pal: { a: '#5e6e7e', b: '#3e4a56', c: '#8a9aaa', d: '#9ad8ff', f: '#c8d4dc' } },
    },
    outro: [
      ['mira', 'Two hundred and twelve woke. Two hundred and twelve going home. That\'s a good day.'],
      ['liesl', 'But the rest of the line went on north in the night, into the Vale. Into land that\'s on no map.'],
      ['mira', 'Then follow it. I\'ll get these people home and meet you at the seal.'],
    ],
  },
  {
    id: 'ch7', chapter: 7, title: 'The Land That Moves', zone: 'margins', level: 42, minutes: 60, drops: 3, tier: 7.5,
    traits: ['Elusive', 'Warded'], difficulty: 500.79, loot: { cautious: 0.95, bold: 1.08 }, escort: 'corwen',
    blurb: 'Past the Barrows the trail walks into the Unmapped Vale. Liesl maps as they go; when she looks back, the land has changed.',
    intro: [
      ['corwen', 'Corwen Tallis. I came in here to survey it six years ago, and the Vale kept me.'],
      ['corwen', 'First rule: never trust a straight path. Somebody draws them, and somebody can rub them out.'],
      ['liesl', 'My map is wrong already. That hill was on our left a minute ago.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the inked edge', text: 'Where the colour ended, things made of ink and outline came at them, half finished and fast.' },
      { kind: 'treasure', name: 'the surveyor\'s camp', text: 'Corwen\'s old camp held six years of maps, each one different. In the newest, the line of walkers ran north to the Peaks.' },
      { kind: 'fight', name: 'the redrawn hill', text: 'The hill moved as {name} climbed it, and the wards on it moved too.' },
    ],
    boss: { name: 'the Eraser', room: 'the road behind', veil: 'whatever rubs out the road behind them',
      foe: { shape: 'blob', px: 5, pal: { a: '#e8e4da', b: '#bcb6a8', c: '#ffffff', d: '#8a8478', e: '#ffcf4a' } } },
    foes: {
      Elusive: { shape: 'bird', pal: { a: '#2a2a32', b: '#141418', c: '#5a5a66' } },
      Warded: { shape: 'humanoid', pal: { a: '#3a4a4a', b: '#263232', c: '#5e7272', d: '#4f9a8a', f: '#c8c0b0' } },
    },
    outro: [
      ['corwen', 'That thing was tidying up after someone. Rubbing out what they didn\'t want kept.'],
      ['liesl', 'Then someone is drawing this place as we walk it. And they\'re good at it.'],
      ['corwen', 'Stillwater. If you want to see who\'s drawing, look in the water.'],
    ],
  },
  {
    id: 'ch8', chapter: 8, title: 'What the Water Shows', zone: 'stillwater', level: 47, minutes: 70, drops: 4, tier: 7.5,
    traits: ['Elusive', 'Venomous'], difficulty: 555.11, loot: { cautious: 0.95, bold: 1.03 }, escort: 'corwen',
    blurb: 'Stillwater shows the land as it is meant to be. In its reflection the missing walk a road that isn\'t there yet, and someone walks ahead of them.',
    intro: [
      ['corwen', 'The lake shows things as they\'re meant to be. Don\'t stare too long. You start agreeing with it.'],
      ['liesl', 'There, in the water. The walkers, on a road that isn\'t on this side. And someone ahead of them, drawing.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the mirror shore', text: 'Things stepped out of the reflection that had no business on dry land.' },
      { kind: 'trap', name: 'the drowned road', text: 'The road in the reflection was dry; the road above it was not. {name} found out which was real the cold way.' },
      { kind: 'shrine', name: 'the still pool', text: 'At the still pool the reflection spoke, in a tired, careful voice, about making things whole.' },
      { kind: 'fight', name: 'the far bank', text: 'The far bank was thick with what grows in still water, and all of it bit.' },
    ],
    boss: { name: 'the Draughtsman\'s reflection', room: 'the deep water', veil: 'whatever answers from beneath the still water',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#3a5a7a', b: '#243e56', c: '#6a8aa8', d: '#c8d8e8', f: '#9ab8d0', e: '#ffcf4a' } } },
    foes: {
      Elusive: { shape: 'small', pal: { a: '#5a7a9a', b: '#3a5a7a', c: '#8aaac8' } },
      Venomous: { shape: 'spider', pal: { a: '#3a6a5a', b: '#24483c', c: '#5e9a86' } },
    },
    outro: [
      ['marl', 'You walked out into a finished world. I walked out of the Vault into the dark, and found the land past the seal unfinished.'],
      ['marl', 'So I am drawing it whole. Drawing takes hands. They come willingly, in the end.'],
      ['liesl', 'The Draughtsman. Aldric\'s papers speak of him: the Vault\'s last prisoner, the one nobody would name. He\'s past the seal, in the Unmade Country.'],
    ],
  },
  {
    id: 'ch9', chapter: 9, title: 'Past the Seal', zone: 'threshold_watch', level: 56, minutes: 80, drops: 4, tier: 8.5,
    traits: ['Armoured', 'Infernal'], difficulty: 759.22, loot: { cautious: 0.96, bold: 1.02 }, escort: 'mira',
    blurb: 'The seal beneath the Shattered Peaks still holds, but the walkers have found a way past it, and the Hollow Choir means to keep that way open.',
    intro: [
      ['mira', 'I said I\'d meet you at the seal. The Watch says the walkers go through the old gate at night, singing.'],
      ['mira', 'And the Choir is here in force. They think whatever lies past the seal belongs to them.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the broken stair', text: 'The stair to the Watch was held by the Choir\'s faithful in old Wardens\' plate. It fitted them badly.' },
      { kind: 'trap', name: 'the seal\'s glow', text: 'Beneath the Watch the seal glowed like a banked fire. Walking close to it burned.' },
      { kind: 'shrine', name: 'the Watch\'s chapel', text: 'In the Watch\'s chapel Mira named the Wardens who had held this place, living and dead, and then {name}.' },
      { kind: 'fight', name: 'the gate-yard', text: 'The gate-yard was crowded with things of fire that the seal had leaked over fifteen years, and they were angry.' },
    ],
    boss: { name: 'Mother Wrenna, the Choir\'s last elder', room: 'the gate past the seal', veil: 'whatever keeps the gate past the seal',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#3a1a1a', b: '#200c0c', c: '#6a2a22', d: '#ff8a3a', f: '#c8a890', e: '#ffcf4a' } } },
    foes: {
      Armoured: { shape: 'humanoid', pal: { a: '#6a6a72', b: '#4a4a52', c: '#9a9aa4', d: '#7a1e1a', f: '#b8a898' } },
      Infernal: { shape: 'flame', pal: {} },
    },
    outro: [
      ['mira', 'The gate is ours. The Choir is finished, for good this time.'],
      ['liesl', 'The walkers\' road goes on into the Unmade Country, and it\'s being drawn faster now.'],
      ['mira', 'Then we bring them home. All of them.'],
    ],
  },
  {
    id: 'ch10', chapter: 10, title: 'The Unmade Country', zone: 'unmade_country', level: 60, minutes: 90, drops: 4, tier: 8.5,
    traits: ['Swarm', 'Warded'], difficulty: 806.64, loot: { cautious: 0.97, bold: 1.01 }, escort: 'mira',
    blurb: 'Beyond the seal the land is half drawn. The missing are building what the Draughtsman draws, and he has nearly finished.',
    intro: [
      ['liesl', 'Look at it. Hills in outline. A river that\'s only a line. And the walkers, filling it in by hand.'],
      ['mira', 'The end of the footprints. Let\'s finish this.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the half-drawn road', text: 'Drafts swarmed off the page: rough sketches of wolves and men that came apart when struck.' },
      { kind: 'trap', name: 'the blank', text: 'Between the drawn places there was only blank. {name} stepped out onto nothing, and nothing held, mostly.' },
      { kind: 'shrine', name: 'the makers\' camp', text: 'The missing were camped by their work, tired and proud of it. Mira said their names to them, one by one, until some remembered.' },
      { kind: 'fight', name: 'the warded rise', text: 'Wards were drawn all round the rise, in a hand that never shook.' },
    ],
    boss: { name: 'Edric Marl, the Draughtsman', room: 'the drawing-table', veil: 'whoever sits at the drawing-table',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#1a1a22', b: '#0c0c12', c: '#3a3a48', d: '#e8e4da', f: '#d8c8b0', e: '#ffcf4a' } } },
    foes: {
      Swarm: { shape: 'critter', pal: { a: '#e8e4da', b: '#bcb6a8', c: '#ffffff' } },
      Warded: { shape: 'humanoid', pal: { a: '#2a2a32', b: '#16161c', c: '#4a4a56', d: '#e8e4da', f: '#d8c8b0' } },
    },
    outro: [
      ['marl', 'It was nearly whole. Do you know how rare that is? Nearly whole.'],
      ['liesl', 'Edric Marl. That was his name, before the Vault. I don\'t think he remembered it himself.'],
      ['mira', 'The walkers are putting down their tools. They\'re turning south.'],
      ['liesl', 'The country stays as he left it, half drawn. Maybe that\'s how it was meant to be.'],
      ['mira', 'Bring them home. The footprints end here.'],
    ],
  },
];

export const CHAPTERS = CHAPTER_LIST.map((d) => ({ ...d, type: 'chapter', arc: CAMPAIGN.id, spot: d.id, name: `Chapter ${d.chapter}, ${d.title}`,
  look: { backdrop: ZONE_BY_ID[d.zone].backdrop } }));
export const CHAPTER_COUNT = CHAPTERS.length;
