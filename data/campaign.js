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
  // the carter whose cart starts the story (Phase 8, step 3): he speaks once, at the very end, with his boots back on
  nat: { name: 'Nat Purslow', short: 'Nat', title: 'a carter of Millbrook',
    look: { race: 'human', build: 'male', skin: 'amber', hairStyle: 'plain', hairColor: 'chestnut', beard: 'trimmed', cls: 'scout', gear: { armour: 0, boots: 0 } } },
  // the last chapter's boss: called the Draughtsman until he is beaten (an unbeaten boss is never named), so his
  // name is told only in the last chapter's ending
  marl: { name: 'The Draughtsman', short: 'the Draughtsman', title: 'the Vault\'s last prisoner',
    look: { race: 'human', build: 'male', skin: 'light', hairStyle: 'balding', hairColor: 'white', beard: 'trimmed', cls: 'mage', gear: kit(3) } },
};

export const CAMPAIGN = {
  id: 'footprints',
  name: 'The Footprints North',
  told: 'The tale of the Footprints North is told. The missing are home, Nat Purslow\'s cart is green down one side, and the Unmade Country stays half drawn.',
};

const CHAPTER_LIST = [
  {
    id: 'ch1', chapter: 1, title: 'The Cart on the North Road', zone: 'millbrook', level: 1, minutes: 20, drops: 2, tier: 2,
    traits: ['Beasts'], difficulty: 10.99, loot: { cautious: 0.95, bold: 1.02 }, escort: 'mira',
    blurb: 'Nat Purslow\'s cart stands on the north road with the horse still in harness. Nat has left his boots by the wheel and walked off north in his bare feet.',
    intro: [
      ['mira', 'You\'re the one who\'s been clearing the fields. Good. Mira Ashcombe, I run the Wardens, and I need someone the road doesn\'t know yet.'],
      ['mira', 'Nat Purslow set out for Cragside at dusk with a load of barley. At dawn we found the cart, the barley and the horse. No Nat.'],
      ['mira', 'He\'d taken off his boots, stood them by the wheel and gone north on foot. Walking, mind. Nobody dragged him.'],
      ['mira', 'That\'s three this month. Fifteen years ago it was whole caravans, and I was late to that one. I\'d like to be early.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the cart by the ditch', text: 'Crows and a starving dog were at the barley. {name} saw them off. The cart was fresh green paint down one side, and bare wood down the other.' },
      { kind: 'trap', name: 'the sunken lane', text: 'The lane had been dug out and covered over by somebody who knew where a cart would stop. {name} found the edge of it, and then the bottom.' },
    ],
    boss: { name: 'Tobin Scarrow, the wrecker', room: 'the wrecker\'s hide', veil: 'whatever has been picking over the carts',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#6a5a44', b: '#4a3e2e', c: '#8a7a5e', d: '#3a2e22', f: '#c99a7a', e: '#ffcf4a' } } },
    foes: { Beasts: { shape: 'beast', pal: { a: '#7a6a52', b: '#5a4c3a', c: '#9a8a6e' } } },
    outro: [
      ['tobin', 'All right, I strip the carts. Tobin Scarrow, and I\'m not proud of it. But I only come along after. I never laid a hand on a driver.'],
      ['tobin', 'They stop. They look north, like you\'d look up if someone said your name. Then off come the boots, neat as you like, and away they go.'],
      ['mira', 'I\'ve heard a lot of lies on this road and that wasn\'t one. I\'d sooner it had been.'],
      ['mira', 'You can work it off, Tobin. There\'s a horse called Biscuit who needs feeding until Nat\'s back. I\'ll carry the boots. He\'ll want them.'],
    ],
  },
  {
    id: 'ch2', chapter: 2, title: 'In Step', zone: 'thornwood', level: 8, minutes: 25, drops: 2, tier: 3,
    traits: ['Elusive', 'Beasts'], difficulty: 67.35, loot: { cautious: 0.8, bold: 1.13 }, escort: 'mira',
    blurb: 'More bare feet have joined Nat\'s in Thornwood: a woodcutter\'s family, a shepherd, a girl from the mill. They are all walking north, in step.',
    intro: [
      ['liesl', 'Liesl Varro. I keep Aldric Vane\'s archive now. Mostly I keep the damp out of it, so this is a treat.'],
      ['liesl', 'Look at these prints. A shepherd, a child, a man the size of a door, and every stride is the same length. Legs don\'t do that.'],
      ['mira', 'So something\'s keeping time for them. Let\'s go and interrupt.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the woodcutters\' clearing', text: 'The cottage door stood open, the table laid, a jersey on the needles with one sleeve to go. Wolves had moved in. {name} moved them out.' },
      { kind: 'shrine', name: 'the Wardens\' waystone', text: 'At the Wardens\' waystone Liesl lay down and read the mud. "Seven walkers," she said. "And something behind them with roots."' },
      { kind: 'trap', name: 'the briar track', text: 'The prints went straight through the briars and never once stepped round. {name} followed, and left a fair amount of sleeve behind.' },
    ],
    boss: { name: 'the Hindmost', room: 'the line of walkers', veil: 'whatever walks at the back of the line',
      foe: { shape: 'tree', px: 5, pal: { a: '#8a9aa6', b: '#5e6e7a', c: '#c8d8e2', d: '#4a3e34', e: '#ffcf4a' } } },
    foes: {
      Elusive: { shape: 'bird', pal: { a: '#3a3a44', b: '#24242c', c: '#5a5a66' } },
      Beasts: { shape: 'beast', pal: { a: '#6a6a72', b: '#4a4a52', c: '#8a8a92' } },
    },
    outro: [
      ['mira', 'They woke when it fell, and not one remembers leaving home. The shepherd wants to know who\'s been minding his sheep. I said I\'d look into it.'],
      ['liesl', 'Nat wasn\'t with them. He\'s days ahead, up the quarry road. And he isn\'t walking with his own stride either.'],
      ['liesl', 'They all have the same one, and it\'s somebody else\'s. I\'ve seen it written down. Give me a few days and a great many candles.'],
    ],
  },
  {
    id: 'ch3', chapter: 3, title: 'The Stride in the Archive', zone: 'cragside', level: 16, minutes: 30, drops: 3, tier: 4,
    traits: ['Warded', 'Swarm'], difficulty: 116.07, loot: { cautious: 0.85, bold: 1.19 }, escort: 'mira',
    blurb: 'Liesl has found the stride in Aldric\'s papers: the same feet walked out of the Frostbound Vault fifteen years ago. The trail climbs the quarry road to the pass.',
    intro: [
      ['liesl', 'Aldric wrote everything down. Mostly his dinners. But after the winter that stayed he measured one set of prints, leading out of the Frostbound Vault.'],
      ['liesl', 'It\'s the same stride, to the half inch. Whoever left that Vault is walking still, and everyone who goes missing walks like them.'],
      ['mira', 'There\'s singing up at the quarry after dark. I know the tune. I had hoped not to hear it again.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the quarry gate', text: 'Quarrymen in grey robes barred the gate, humming a hymn that stopped one word short. "The Hollow Choir," said Mira, and drew her sword.' },
      { kind: 'shrine', name: 'the cutters\' shrine', text: 'At the cutters\' shrine the Choir had left a pebble for every walker they had seen safely past. {name} stopped counting at a hundred.' },
      { kind: 'fight', name: 'the high workings', text: 'The Choir\'s faithful were bakers and ditchers, mostly, and there were a great many of them. They gave ground slowly, and some of them apologised.' },
    ],
    boss: { name: 'Brother Ansel of the Hollow Choir', room: 'the pass', veil: 'whatever holds the pass to the north',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#6a6a66', b: '#4a4a46', c: '#8a8a84', d: '#7a1e1a', f: '#a87a5a', e: '#ffcf4a' } } },
    foes: {
      Warded: { shape: 'humanoid', pal: { a: '#7a7a74', b: '#545450', c: '#9a9a92', d: '#5a1a16', f: '#c8a890' } },
      Swarm: { shape: 'critter', pal: { a: '#5a5046', b: '#3a342c', c: '#7a6e62' } },
    },
    outro: [
      ['ansel', 'Brother Ansel. Please don\'t shout, it frightens them. We give the walkers bread and see them over the pass. Nobody is pushed.'],
      ['ansel', 'You\'ve heard our hymn. It has no last word. We served a king who was going to bring us one, and he never woke.'],
      ['ansel', 'Now someone in the north is making a country with nothing missing from it. The last word will be there. So will everyone we ever buried.'],
      ['mira', 'He means it, every bit. It\'d be easier if he were wicked.'],
      ['liesl', 'The trail goes on into the Frostmarch, which would kill us by suppertime. Get stronger first. There\'s a Warden post on the Pale Road. I\'ll write ahead.'],
    ],
  },
  {
    id: 'ch4', chapter: 4, title: 'The Open Vault', zone: 'pale_road', level: 30, minutes: 35, drops: 3, tier: 6.5,
    traits: ['Undead', 'Armoured'], difficulty: 281.64, loot: { cautious: 0.85, bold: 1.1 }, escort: 'ilse',
    blurb: 'The Frostbound Vault stands open on the Pale Road. The new prints go past its door. The old ones, frozen into the floor, come out of it.',
    intro: [
      ['ilse', 'Sergeant Ilse Haldane, Pale Road post. This is the post. That\'s the rest of it, under the drift.'],
      ['ilse', 'They come by at night in a line, barefoot in the snow, and the cold doesn\'t touch them. We stop who we can. There are nine of us.'],
      ['liesl', 'Was one of them a carter? Green paint on his hands?'],
      ['ilse', 'Him I had by the sleeve. He wished me good evening and kept walking. I\'ve still got the sleeve.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the waymarkers', text: 'Someone had stood the Pale Road\'s dead up at the waymarkers to point the way north. They had views about anyone who stopped to read them.' },
      { kind: 'trap', name: 'the white-out', text: 'The snow came sideways and took the road with it. {name} felt a way from post to post, and shook hands with one that was not a post.' },
      { kind: 'treasure', name: 'the Vault\'s porch', text: 'In the Vault\'s porch was a keeper\'s strongbox, and above it a rule painted on the wall: ONE PRISONER. FEED DAILY. DO NOT LEND HIM A PEN.' },
    ],
    boss: { name: 'the Rimebound Sentinel', room: 'the Vault door', veil: 'whatever stands in the Vault\'s doorway',
      foe: { shape: 'big', px: 5, pal: { a: '#8aa6bc', b: '#5e7a92', c: '#c8dcea', d: '#3e566a', e: '#ffcf4a', w: '#e8f2f8' } } },
    foes: {
      Undead: { lpc: 'skeleton' },
      Armoured: { shape: 'humanoid', pal: { a: '#7a8a96', b: '#55626c', c: '#a6b4be', d: '#3e4a54', f: '#b8c4cc' } },
    },
    outro: [
      ['liesl', 'The old prints start in the deepest cell. He\'s drawn all over the walls. Doors, mostly, and very good ones. The last one is open.'],
      ['liesl', 'There\'s no name anywhere. The keepers were told never to write it down, and for once in history somebody did as they were told.'],
      ['ilse', 'Well, he\'s out, and the new prints turn off into Hollowpine. I\'ve had no letters from Hollowpine in a fortnight, and they\'re great complainers.'],
    ],
  },
  {
    id: 'ch5', chapter: 5, title: 'Names in the Pines', zone: 'hollowpine', level: 34, minutes: 45, drops: 3, tier: 6.5,
    traits: ['Beasts', 'Elusive'], difficulty: 359.25, loot: { cautious: 0.89, bold: 1.07 }, escort: 'ilse',
    blurb: 'Hollowpine\'s villages are emptying. The doors stand open, the jobs stand half done, and every pine on the north path has a name cut into it.',
    intro: [
      ['ilse', 'Six villages in the Reach. Two are empty, and the other four are folding their blankets. I asked them why. They said it was about time.'],
      ['liesl', 'Look at what they\'ve left. Half a fence. Half a roof. A letter that says "Dear Margit, I have been meaning to" and stops.'],
      ['ilse', 'My mother has a quilt like that. Thirty years she\'s been at it. I don\'t care for this at all.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the empty village', text: 'In the square stood half a boat, eighty miles from any water, with snow-wolves asleep in it. {name} launched them.' },
      { kind: 'shrine', name: 'the name-trees', text: 'The walkers had signed the pines as they left, hundreds of them. NAT PURSLOW was cut neat and deep, with a small drawing of a horse.' },
      { kind: 'trap', name: 'the deadfall path', text: 'The north path was strung with deadfalls to put off followers. {name} set off the first two on purpose, and the third.' },
    ],
    boss: { name: 'the Antlered Guide', room: 'the end of the pines', veil: 'whatever leads the walkers through the pines',
      foe: { shape: 'big', px: 5, pal: { a: '#d8dce2', b: '#a8b0ba', c: '#f2f4f6', d: '#6a5a4a', e: '#ffcf4a', w: '#8a7a66' } } },
    foes: {
      Beasts: { shape: 'beast', pal: { a: '#c8ccd4', b: '#9aa0aa', c: '#e8eaee' } },
      Elusive: { shape: 'bird', pal: { a: '#e2e6ea', b: '#aab2bc', c: '#ffffff' } },
    },
    outro: [
      ['ilse', 'It never drove them. It went on ahead and kept looking back, the way you do with a child learning to walk. I took four steps myself.'],
      ['liesl', 'I think I see it. Everyone who\'s gone had something they never got finished. Something is telling them there\'s a place where it will be.'],
      ['ilse', 'Then it could have anybody. The names stop at the Rime Barrows. I\'ll send a bird to Mira, and one to my mother.'],
    ],
  },
  {
    id: 'ch6', chapter: 6, title: 'The Gathering at the Barrows', zone: 'rime_barrows', level: 38, minutes: 50, drops: 3, tier: 6.5,
    traits: ['Undead', 'Warded'], difficulty: 389.02, loot: { cautious: 0.91, bold: 1.07 }, escort: 'mira',
    blurb: 'Hundreds of the missing stand among the Rime Barrows, facing north, waiting to be called. Mira has come to take them home, and somebody has lent her carts.',
    intro: [
      ['mira', 'I came myself. Half of Millbrook has a name on one of those trees, and I\'ve had to look the other half in the eye.'],
      ['tobin', 'I\'ve brought carts. Eleven. And before anyone asks: yes, I know whose they were. They can have them back.'],
      ['mira', 'Get to whatever is holding these people. Everyone who wakes goes in a cart, with a blanket and something hot.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the outer barrows', text: 'The barrow dead got up to keep the living in their places. {name} put them back in theirs.' },
      { kind: 'trap', name: 'the frozen mere', text: 'The mere gave way. Mira hauled {name} out by the collar and said nothing about it, and went on saying nothing about it all afternoon.' },
      { kind: 'shrine', name: 'the camp of the missing', text: 'The missing stood in rows in the snow. Mira walked along them saying names. Here and there somebody blinked, and asked her the time.' },
      { kind: 'fight', name: 'the high mound', text: 'The high mound was cut all over with wards, and every one of them faced inward. {name} had to break in to let anybody out.' },
    ],
    boss: { name: 'the Gatherer', room: 'the barrow-king\'s seat', veil: 'whatever has been gathering the missing',
      foe: { shape: 'eye', px: 5, pal: { a: '#9aaab8', b: '#6a7a88', c: '#d8e4ee', d: '#3a4652', e: '#ffcf4a' } } },
    foes: {
      Undead: { lpc: 'skeleton' },
      Warded: { shape: 'humanoid', pal: { a: '#5e6e7e', b: '#3e4a56', c: '#8a9aaa', d: '#9ad8ff', f: '#c8d4dc' } },
    },
    outro: [
      ['mira', 'Two hundred and twelve awake. Two hundred and twelve going home. I am going to sit down for one minute, and nobody is to speak to me.'],
      ['tobin', 'Nat\'s not here. I looked at every face twice. I\'d told the horse he would be.'],
      ['liesl', 'The front of the line went on in the night, down into the Vale. It isn\'t on any map. I\'ve brought a lot of paper.'],
      ['mira', 'Then take his boots and go after him. I\'ll see these folk home and meet you at the seal.'],
    ],
  },
  {
    id: 'ch7', chapter: 7, title: 'The Land That Moves', zone: 'margins', level: 42, minutes: 60, drops: 3, tier: 7.5,
    traits: ['Elusive', 'Warded'], difficulty: 500.79, loot: { cautious: 0.95, bold: 1.08 }, escort: 'corwen',
    blurb: 'Past the Barrows the trail goes down into the Unmapped Vale. Liesl draws it as she walks, and whenever she looks up it has changed its mind.',
    intro: [
      ['corwen', 'Corwen Tallis, survey office. I came in to map the Vale. They allowed me a fortnight. What year is it?'],
      ['liesl', 'You\'ve been gone for six of them.'],
      ['corwen', 'Ah. First rule, then: never trust a straight path in here. Somebody drew it, and they can rub it out.'],
      ['liesl', 'That hill was on our left.'],
      ['corwen', 'It does that. Don\'t stare, it only encourages it.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the inked edge', text: 'Where the colour stopped, things came at them that were only outline: a wolf with three legs done, a man with no face yet. They were quick, though.' },
      { kind: 'treasure', name: 'the surveyor\'s camp', text: 'Corwen\'s camp held six years of maps, no two alike, filed by how much each had annoyed him. In the newest, a line of walkers went north.' },
      { kind: 'fight', name: 'the redrawn hill', text: 'The hill moved while {name} was climbing it, and took its wards along. It is hard to fight uphill when nobody can agree which way that is.' },
    ],
    boss: { name: 'the Eraser', room: 'the road behind', veil: 'whatever rubs out the road behind them',
      foe: { shape: 'blob', px: 5, pal: { a: '#e8e4da', b: '#bcb6a8', c: '#ffffff', d: '#8a8478', e: '#ffcf4a' } } },
    foes: {
      Elusive: { shape: 'bird', pal: { a: '#2a2a32', b: '#141418', c: '#5a5a66' } },
      Warded: { shape: 'humanoid', pal: { a: '#3a4a4a', b: '#263232', c: '#5e7272', d: '#4f9a8a', f: '#c8c0b0' } },
    },
    outro: [
      ['corwen', 'That thing goes behind somebody, tidying. It rubs out the mistakes, and I\'m afraid it had us down as one.'],
      ['corwen', 'He asks me too, you know. Every night for six years: come north and finish your map. But I\'m a surveyor. I don\'t take dictation.'],
      ['liesl', 'So there is a he. Can we get a look at him?'],
      ['corwen', 'At Stillwater, in the lake. I\'ll take you. I\'d like a word with him about the hill.'],
    ],
  },
  {
    id: 'ch8', chapter: 8, title: 'What the Water Shows', zone: 'stillwater', level: 47, minutes: 70, drops: 4, tier: 7.5,
    traits: ['Elusive', 'Venomous'], difficulty: 555.11, loot: { cautious: 0.95, bold: 1.03 }, escort: 'corwen',
    blurb: 'Stillwater shows the land as somebody means it to be. In the reflection the missing walk a road that isn\'t there yet, behind someone who is drawing it.',
    intro: [
      ['corwen', 'The lake shows things the way they\'re supposed to be. I\'m taller in it. Don\'t look too long, or you start to agree.'],
      ['liesl', 'There they are, on a road that isn\'t on our side. And there\'s Nat, near the front! He\'s carrying a paint pot.'],
      ['liesl', 'There\'s someone walking ahead of them all. I can\'t see a face. I can see a pen.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the mirror shore', text: 'Things climbed out of the reflection, much better made than the real ones, and were furious to find themselves wet.' },
      { kind: 'trap', name: 'the drowned road', text: 'There were two roads, a dry one and a real one. {name} took the dry one, briefly.' },
      { kind: 'shrine', name: 'the still pool', text: 'The pool spoke, in a tired and civil voice. It asked if there was anything {name} had always meant to finish. There was. There always is.' },
      { kind: 'fight', name: 'the far bank', text: 'What lived on the far bank had sat in still water for years with nothing to do but grow venomous. It had not wasted the time.' },
    ],
    boss: { name: 'the Draughtsman\'s reflection', room: 'the deep water', veil: 'whatever answers from beneath the still water',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#3a5a7a', b: '#243e56', c: '#6a8aa8', d: '#c8d8e8', f: '#9ab8d0', e: '#ffcf4a' } } },
    foes: {
      Elusive: { shape: 'small', pal: { a: '#5a7a9a', b: '#3a5a7a', c: '#8aaac8' } },
      Venomous: { shape: 'spider', pal: { a: '#3a6a5a', b: '#24483c', c: '#5e9a86' } },
    },
    outro: [
      ['marl', 'I walked out of that cell to the end of the world, and it wasn\'t done. Hills with no backs to them. A river with one bank. I can\'t leave it like that.'],
      ['marl', 'It wants a great many hands. I only ask people who have something of their own undone. They are so glad to be asked.'],
      ['liesl', 'The Draughtsman. Aldric had one story about him. He drew a road through a town, and in the morning there was the road, and there wasn\'t the town.'],
      ['corwen', 'He\'ll be past the seal, in the Unmade Country. I\'m coming with you. I have six years of corrections to give him.'],
    ],
  },
  {
    id: 'ch9', chapter: 9, title: 'Past the Seal', zone: 'threshold_watch', level: 56, minutes: 80, drops: 4, tier: 8.5,
    traits: ['Armoured', 'Infernal'], difficulty: 759.22, loot: { cautious: 0.96, bold: 1.02 }, escort: 'mira',
    blurb: 'The seal beneath the Shattered Peaks still holds. But there is a way past it now, and what is left of the Hollow Choir has come to hold it open.',
    intro: [
      ['mira', 'I said I\'d meet you at the seal. You\'re late, you look dreadful, and who is this?'],
      ['corwen', 'Corwen Tallis, survey office. This mountain is exactly where the map says it is, madam. I could kiss it.'],
      ['mira', 'The Choir has the old gate, every one of them that\'s left. They sing the walkers through at night. Then they stand there and wait for their last word.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the broken stair', text: 'The Choir held the stair in old Wardens\' plate, buckled on over their robes. None of it fitted. They stood their ground in it all the same.' },
      { kind: 'trap', name: 'the seal\'s glow', text: 'The seal lay beneath the Watch like a banked fire. {name} went by on the far side of the passage, and still came out short of an eyebrow.' },
      { kind: 'shrine', name: 'the Watch\'s chapel', text: 'In the chapel Mira read out the Wardens who had held the Watch. It took a while. At the end she added {name}, and dared anyone to object.' },
      { kind: 'fight', name: 'the gate-yard', text: 'Fifteen years of small fires had slipped past the seal and settled in the gate-yard like cats. They did not care to be moved.' },
    ],
    boss: { name: 'Mother Wrenna, the Choir\'s last elder', room: 'the gate past the seal', veil: 'whatever keeps the gate past the seal',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#3a1a1a', b: '#200c0c', c: '#6a2a22', d: '#ff8a3a', f: '#c8a890', e: '#ffcf4a' } } },
    foes: {
      Armoured: { shape: 'humanoid', pal: { a: '#6a6a72', b: '#4a4a52', c: '#9a9aa4', d: '#7a1e1a', f: '#b8a898' } },
      Infernal: { shape: 'flame', pal: {} },
    },
    outro: [
      ['mira', 'That was Mother Wrenna. She buried four sons, and a man with a pen told her he\'d draw them back. I don\'t know what I would have said to him.'],
      ['liesl', 'I showed her what I copied in his cell. All those doors, and nobody in any of them. He can\'t draw people. That\'s why he has to send for them.'],
      ['mira', 'She looked at it for a long time. Then she told the Choir to go home, and they went. All these years, and they just went home.'],
      ['corwen', 'The road goes on through the gate, and the ink\'s still wet. He knows we\'re coming. He\'s hurrying.'],
    ],
  },
  {
    id: 'ch10', chapter: 10, title: 'The Unmade Country', zone: 'unmade_country', level: 60, minutes: 90, drops: 4, tier: 8.5,
    traits: ['Swarm', 'Warded'], difficulty: 806.64, loot: { cautious: 0.97, bold: 1.01 }, escort: 'mira',
    blurb: 'Beyond the seal the land is half drawn. The missing are painting in what the Draughtsman draws, and he is nearly at the edge of the page.',
    intro: [
      ['liesl', 'Look at it. Hills in outline. A river that\'s one long line. And all those people, filling it in by hand.'],
      ['corwen', 'It\'s beautiful work. I\'d like that understood before we stop him.'],
      ['mira', 'Understood. Who has the boots? Good. Let\'s go and get Nat.'],
    ],
    rooms: [
      { kind: 'fight', name: 'the half-drawn road', text: 'Rough sketches came off the page in swarms, wolves and men in three lines each. They fell apart when struck, and one or two looked relieved.' },
      { kind: 'trap', name: 'the blank', text: 'Between the drawn places there was nothing at all. Corwen said it would hold. {name} was halfway over when he said he thought it would.' },
      { kind: 'shrine', name: 'the makers\' camp', text: 'Nat Purslow was painting a hillside green. Mira stood his boots in front of him. He looked at them for a long time, and then he asked after Biscuit.' },
      { kind: 'fight', name: 'the warded rise', text: 'The wards around the rise were drawn in a hand that had never once shaken. It shook a little as {name} came up the hill.' },
    ],
    boss: { name: 'Edric Marl, the Draughtsman', room: 'the drawing-table', veil: 'whoever sits at the drawing-table',
      foe: { shape: 'humanoid', px: 5, pal: { a: '#1a1a22', b: '#0c0c12', c: '#3a3a48', d: '#e8e4da', f: '#d8c8b0', e: '#ffcf4a' } } },
    foes: {
      Swarm: { shape: 'critter', pal: { a: '#e8e4da', b: '#bcb6a8', c: '#ffffff' } },
      Warded: { shape: 'humanoid', pal: { a: '#2a2a32', b: '#16161c', c: '#4a4a56', d: '#e8e4da', f: '#d8c8b0' } },
    },
    outro: [
      ['marl', 'Eleven more hills. That was all it wanted. Do you know what it is, to come within eleven hills of finished?'],
      ['corwen', 'I do, as it happens. Give me the pen, sir. There. I put mine down this morning, and the sky stayed up.'],
      ['liesl', 'Edric Marl. It was on the back of his very first drawing, signed the way a child signs one. I don\'t think anyone had called him by it in years.'],
      ['nat', 'I thought about that cart the whole way here. One green side. And do you know, I\'m going to leave it. It\'s how Biscuit knows which is ours.'],
      ['mira', 'They\'re putting down their brushes. Boots on, everybody. It\'s a long way home, and it\'s all south.'],
    ],
  },
];

export const CHAPTERS = CHAPTER_LIST.map((d) => ({ ...d, type: 'chapter', arc: CAMPAIGN.id, spot: d.id, name: `Chapter ${d.chapter}, ${d.title}`,
  look: { backdrop: ZONE_BY_ID[d.zone].backdrop } }));
export const CHAPTER_COUNT = CHAPTERS.length;
