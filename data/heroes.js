// What races and classes do in play (design doc, The hero: Races, Classes and evolutions). Their looks
// are in data/races.js and data/classes.js. A bonus marked `later` belongs to something not built yet (the Arena, the
// shop) and does nothing until then; creation says so. `injury` and `rest` multiply a hero's injury chance and rest
// time in runs (js/runs.js), never below half however they stack.

export const RACE_BONUS = {
  human: { text: '+10% XP from all sources', xp: 1.1 },
  dwarf: { text: '-20% injury chance', injury: 0.8 },
  elf: { text: '+10% power for magical classes, -10% rest time', power: { magical: 1.1 }, rest: 0.9 },
  orc: { text: '+10% power for martial classes, +1 safe Arena fight', power: { martial: 1.1 }, laterText: 'the Arena fight' },
  halfling: { text: 'Lucky: once per run, a failed room is rolled again at half its chance' },
  tiefling: { text: '+10% gold, 10% off at the shop, the smith and the tavern', gold: 1.1 },
};

// The three starting classes. `type` is martial or magical (the Elf's and Orc's power bonus, the name generator's
// surnames). `perk` is Realmwalker's starting-class bonus, kept until the hero evolves; `answers` the enemy trait the
// class answers in runs.
export const START_CLASSES = {
  squire: {
    type: 'martial', answers: 'Swarm', gear: 'Mail, a sword and a shield',
    blurb: 'Sworn to steel and discipline, the squire meets the world head-on.',
    perk: { text: '5% fewer injuries', injury: 0.95 },
    paths: 'Knight or Berserker at level 20',
  },
  scout: {
    type: 'martial', answers: 'Beasts', gear: 'Leathers and a bow',
    blurb: 'Quick, quiet, and always three steps ahead of trouble.',
    perk: { text: '+5% drop chance', drop: 1.05 },
    paths: 'Ranger or Thief at level 20',
  },
  apprentice: {
    type: 'magical', answers: 'Warded', gear: 'Robes and a staff',
    blurb: 'Barely in control of the forces they have started to wield.',
    perk: { text: '+5% XP', xp: 1.05 },
    paths: 'Mage or Acolyte at level 20',
  },
};

// The classes a hero evolves into, six at level 20 and twelve at 40 (Phase 4, step 2; the tree and the looks are in
// data/classes.js). `answers` is the doc's table: every trait answered by three level-40 classes, the two sides of a fork
// never the same. `bonus` works only in runs and pays XP and gold alike (Rob's Phase 4 choice 5): power, `speed` (the
// run's length, times this), `injury` (the injury chance, times this), `rest` (rest time, times this) and `reward`
// (the XP and gold a run pays, times this). These are Realmwalker's numbers with the questing bonuses (XP, gold, drops)
// taken out; the Ranger's XP became more from each run. Step 5 sets them again with the simulator, each fork within 3%.
// A starting class keeps its perk until the hero evolves; after that only the current class's bonuses count.
export const CLASS_PLAY = {
  knight: { answers: ['Armoured'], bonus: { power: 1.08, injury: 0.92 }, blurb: 'A sworn sword in plate, who holds the line and comes home whole.' },
  berserker: { answers: ['Swarm'], bonus: { power: 1.11 }, blurb: 'Mail, an axe and no patience: the hardest hitter of the Squire\'s line.' },
  ranger: { answers: ['Beasts'], bonus: { reward: 1.08 }, blurb: 'At home in the wild places, and paid well for what they bring back.' },
  thief: { answers: ['Elusive'], bonus: { reward: 1.12 }, blurb: 'Quick fingers in dark places: more out of every run.' },
  mage: { answers: ['Warded'], bonus: { power: 1.06 }, blurb: 'A trained mind behind the staff: steadier power than any apprentice.' },
  acolyte: { answers: ['Undead'], bonus: { power: 1.02, rest: 0.9 }, blurb: 'Sworn to the temple: a little stronger, and quicker to mend.' },
  paladin: { answers: ['Undead', 'Infernal'], bonus: { power: 1.15, injury: 0.85, rest: 0.95, reward: 1.09 }, blurb: 'Plate, a crusader\'s shield and a longsword: strong, and hard to bring down.' },
  dragoon: { answers: ['Armoured', 'Beasts'], bonus: { power: 1.09, speed: 0.88 }, blurb: 'A dragon spear and a winged helm: through a run faster than anyone.' },
  warlord: { answers: ['Armoured', 'Swarm'], bonus: { power: 1.15, reward: 1.14 }, blurb: 'A horned helm at the head of the fight, and more from every victory.' },
  raider: { answers: ['Swarm', 'Beasts'], bonus: { power: 1.1, injury: 1.3, reward: 1.2 }, blurb: 'Rich from every run, and often hurt for it.' },
  beastmaster: { answers: ['Beasts', 'Elusive'], bonus: { power: 1.2 }, blurb: 'A wolf at heel and the wild on their side.' },
  sharpshooter: { answers: ['Elusive', 'Armoured'], bonus: { power: 1.22, injury: 0.95 }, blurb: 'A great bow and a sure eye: the strongest of the Scout\'s line.' },
  assassin: { answers: ['Elusive', 'Warded'], bonus: { power: 1.1, reward: 1.15 }, blurb: 'Hood and mask: in, done, and out again with more.' },
  shadowdancer: { answers: ['Venomous', 'Warded'], bonus: { power: 1.19, injury: 0.78, reward: 1.05 }, blurb: 'A katana in the dark, and almost never touched.' },
  archmage: { answers: ['Swarm', 'Warded'], bonus: { power: 1.2, reward: 1.12 }, blurb: 'The celestial hat and the crystal staff: the most power of any caster.' },
  warlock: { answers: ['Infernal', 'Venomous'], bonus: { power: 1.13, injury: 1.1, reward: 1.05 }, blurb: 'A pact for power and riches, paid for in wounds.' },
  cleric: { answers: ['Undead', 'Venomous'], bonus: { power: 1.12, injury: 0.8, rest: 0.75 }, blurb: 'A mace and a gold cross: hardy, and quick to mend.' },
  necromancer: { answers: ['Undead', 'Infernal'], bonus: { power: 1.15 }, blurb: 'A scythe and a spider amulet: power over the dead.' },
};

// Realmwalker's race-styled name generator: a given name and, where the race takes one, a surname (human surnames
// follow the class: martial or magical). Elves only sometimes take a surname. Names stay within 20 characters.
export const NAME_PARTS = {
  human: {
    given: ['Rowan', 'Ashen', 'Brynn', 'Corwin', 'Eda', 'Finnian', 'Halric', 'Isolde', 'Joss', 'Kestrel', 'Landon', 'Nyle', 'Perrin', 'Quenna', 'Roswen', 'Selwyn', 'Wren', 'Aldous', 'Bryony', 'Cedric'],
    surname: {
      martial: ['Stormwatch', 'Ironhale', 'Ashborne', 'Farrow', 'Thorne', 'Winters', 'Blackmoor'],
      magical: ['Ashveil', 'Moonwright', 'Duskbane', 'Farsight', 'Grayrune', 'Nightshade'],
      general: ['Ashford', 'Marrow', 'Hale', 'Duskwood', 'Thorn', 'Reyes', 'Winters'],
    },
  },
  dwarf: {
    given: ['Brunhild', 'Thrain', 'Dagna', 'Borin', 'Grynna', 'Kordek', 'Ulfrida', 'Baldrek', 'Hrolf', 'Sigga', 'Dworin', 'Fenna', 'Gromli', 'Astra', 'Karrek'],
    surname: { general: ['Ironvein', 'Stonehammer', 'Deepdelve', 'Ashenforge', 'Coalbeard', 'Granitehew', 'Oreheart', 'Anvilborn'] },
  },
  elf: {
    given: ['Aelithra', 'Sylvaen', 'Ithariel', 'Miralune', 'Faelien', 'Ysendra', 'Caelith', 'Thessaly', 'Nimeth', 'Vaelith', 'Oriseth', 'Lyraen', 'Ashariel', 'Quilyn', 'Serathiel'],
    surname: { general: ['Windwhisper', 'Duskmere', 'Starfall', 'Silverleaf'] },
    surnameChance: 0.35,
  },
  orc: {
    given: ['Grashka', 'Uzgor', 'Mogrukk', 'Krashna', 'Vorgath', 'Zulgra', 'Drakka', 'Nokthar', 'Yezga', 'Throkka', 'Mazgul', 'Ruknar', 'Skarga', 'Ognath'],
    surname: { general: ['Skullcleaver', 'Bonecrusher', 'Ironjaw', 'Bloodfang', 'Doomhide', 'Gorehowl'] },
  },
  halfling: {
    given: ['Poppy', 'Milo', 'Rosie', 'Tobin', 'Daisy', 'Wendell', 'Marigold', 'Barnaby', 'Nettle', 'Ferdinand', 'Briar', 'Pip', 'Clover', 'Ottoline', 'Bramwell'],
    surname: { general: ['Underhill', 'Goodbarrel', 'Thistlewood', 'Applegate', 'Tealeaf', 'Hollyfoot', 'Greenbottle'] },
  },
  tiefling: {
    given: ['Mephisia', 'Zarielle', 'Corvaine', 'Ashra', 'Vheldrin', 'Nyxandra', 'Talros', 'Seraphine', 'Kael', 'Morwyn', 'Dravena', 'Ixchel', 'Belphine'],
    surname: { general: ['Duskthorn', 'Emberveil', 'Blackflame', 'Hollowgrace', 'Nightbargain'] },
  },
};
export const NAME_MAX = 20;
