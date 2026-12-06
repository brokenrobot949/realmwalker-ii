// What races and starting classes do in play (design doc, The hero: Races, Classes and evolutions). Their looks
// are in data/races.js and data/classes.js. A bonus marked `later` belongs to something not built yet (the Arena, the
// shop) and does nothing until then; creation says so. `injury` and `rest` multiply a hero's injury chance and rest
// time in runs (js/runs.js), never below half however they stack.

export const RACE_BONUS = {
  human: { text: '+10% XP from all sources', xp: 1.1 },
  dwarf: { text: '-20% injury chance', injury: 0.8 },
  elf: { text: '+10% power for magical classes, -10% rest time', power: { magical: 1.1 }, rest: 0.9 },
  orc: { text: '+10% power for martial classes, +1 safe Arena fight', power: { martial: 1.1 }, laterText: 'the Arena fight' },
  halfling: { text: 'Lucky: once per run, a failed room is rolled again at half its chance' },
  tiefling: { text: '+10% gold, 10% shop discount', gold: 1.1, laterText: 'the shop discount' },
};

// The three starting classes. `type` is martial or magical (the Elf's and Orc's power bonus, the name generator's
// surnames). `perk` is Realmwalker's starting-class bonus; `answers` the enemy trait the class answers in runs.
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
