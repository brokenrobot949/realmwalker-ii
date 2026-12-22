// Rebirth and the Hall of Legends (Phase 7, step 2): the six boons, the renown titles, and every line the rite and the Hall
// say (tools/phase7-words.md). The rules are in js/legacy.js.

// The boons (Rob's choice 2, Realmwalker's six): what each gives the first time it is taken. Taken again a boon is worth half
// of the last time, so the most one can give is twice its first size. `fx` is the bonus it adds to (js/rules.js `bonuses`):
// XP, gold and finds multiply up, injuries and rests come down, power multiplies a hero's power in runs, the Arena and duels.
export const BOONS = [
  { id: 'xp', fx: 'xp', size: 0.05, name: "The Teacher's Patience", line: 'Every hero after {name} learns a little faster.' },
  { id: 'gold', fx: 'gold', size: 0.05, name: "The Merchant's Nose", line: 'Every hero after {name} knows a fair price.' },
  { id: 'drop', fx: 'drop', size: 0.03, name: "The Finder's Luck", line: 'Every hero after {name} looks twice in the corners.' },
  { id: 'injury', fx: 'injury', size: 0.03, name: 'The Old Scars', line: 'Every hero after {name} knows where the blows come from.' },
  { id: 'rest', fx: 'rest', size: 0.05, name: "The Soldier's Sleep", line: 'Every hero after {name} sleeps where they drop and wakes ready.' },
  { id: 'power', fx: 'power', size: 0.03, name: 'The Blood Remembers', line: 'Every hero after {name} strikes a little harder.' },
];
export const BOON_IDS = BOONS.map((b) => b.id);
export const BOON_BY_ID = Object.fromEntries(BOONS.map((b) => [b.id, b]));
export const BOON_OFFER = 3; // three of the six offered at each rite

// Inheritance (the doc): a tenth of the old hero's gold, at most 500.
export const INHERIT = { share: 0.1, most: 500 };
// The deeds kept on a legend's page: up to 30 of the Chronicle's highlights of their life.
export const DEEDS = 30;
export const HALL_MAX = 200; // legends kept (the oldest after that are let go)

// Renown titles, each hero's own (Realmwalker's thresholds; step 4 shows them beside the name). The plaque gives the one the
// hero had reached when they retired.
export const RENOWN_TITLES = [
  [0, 'the Untried'], [10, 'the Noticed'], [30, 'the Tested'], [75, 'the Talked-Of'], [150, 'the Toasted'],
  [300, 'the Sung-Of'], [600, 'the Storied'], [1200, 'the Far-Famed'], [2500, 'the Unforgotten'],
];

// The lines. {name} the hero retiring, {new} the new hero, {F} a rival's given name, {N} their whole name.
// The stories after the first (step 5): on the creation screen and the Hero tab, and the Chronicle once all six are told.
export const STORY_TEXT = {
  will: '{new} will tell {arc}.',
  next: 'The new hero will tell {arc}.', // before they have a name
  all: 'Every story of the realm has been told. They will be told again.',
};

export const RITE = {
  notice: "{name}'s story is told. They may retire to the Hall of Legends.",
  wait: { run: 'Retiring waits until the run is over.', arena: 'Retiring waits until the Arena is done.', duel: 'Retiring waits until the duel is over.', dig: 'Retiring waits until the digging is done.' },
  notYet: 'When {name}\'s story is told ({n} of 10 chapters), they may retire to the Hall of Legends.',
  title: 'Retire {name}',
  intro: '{name} hangs up their {weapon} and takes a place in the Hall of Legends. A new hero sets out from Millbrook at level 1, and {name} leaves them a boon, a little gold and one look.',
  stays: 'What stays: the Hall, every boon, the keep and all it holds, the Bestiary, achievements, the stories told, the bosses beaten (their names stay known), and the companions hired.',
  over: 'What starts over: level, class, skills, gear, the bag, gold, dust, the Sigil Book, renown, the story, the Ascended tiers, the World Boss ladder and the rival.',
  final: 'This cannot be undone.',
  boonTitle: "Choose {name}'s boon",
  boonIntro: '{name} leaves one of these to every hero after them. Taken again, a boon is worth half the last.',
  lookTitle: 'Keep one look',
  lookIntro: "Pick one look from {name}'s wardrobe. The next hero wears it from the first day. It is only a look.",
  lookNone: 'Keep none',
  lookWeapon: 'Shown while the class carries {family}.',
  newTitle: 'A new hero',
  from: 'From {name}: {gold} gold, {boon}{look}.',
  companions: '{companions} stay at the Guild, ready to go along again. Bond starts over.',
  spared: '{F} leaves the road with {name}.',
  never: '{F} was never settled with. They drift off north, and the road forgets them.',
  sealed: '{name} opens what they were still carrying, so the Hall shows them as they were.',
  gold: '{name} leaves {gold} gold to the next hero.',
  // the Chronicle: a highlight, under a laurel
  retired: '{name} retired to the Hall of Legends at level {level}, {title}, and left {boon} to every hero after them.',
  setOut: '{new} set out from Millbrook with {gold} gold and {name}\'s boon.',
  record: 'Boons: {boons}.',
};

export const HALL = {
  tabs: ['Hall', 'Bestiary', 'Achievements', 'Chronicle'],
  empty: 'The Hall is empty. When a hero\'s story is told they may retire here, and every hero after them walks past them on the way out.',
  // the highest power a legend ever had; `peakLeast` for one who retired before it was recorded
  peak: 'Highest power {power}',
  peakLeast: 'Highest power {power}+',
  told: 'Told {arc}.',
  retired: 'Retired {date}, after {days} on the road.',
  along: 'Went along with {companion}, bond rank {rank}.',
  alone: 'Went alone.',
  boon: 'Their boon: {boon}.',
  finished: 'Finished {N}.',
  sparedRival: 'Spared {N}, who went with them.',
  neverRival: '{N} was never settled with.',
  caseTitle: 'The glass case',
  caseIntro: 'The glass case. Every Mythic weapon and every trophy a legend carried at the end is kept here.',
  caseEmpty: 'Nothing in the case yet.',
  carried: '{weapon}, carried by {name}',
  taken: 'taken from {N}',
  // the plinths (Phase 8, step 6)
  plinthHead: 'The plinth',
  plinthNow: '{name} stands on {plinth}.',
  plinthRaise: 'Raise it to {plinth}: {gold} gold',
  plinthTop: 'Raised as high as it goes.',
  plinthLine: '{name} paid {gold} gold to raise {legend}\'s plinth to {plinth}.',
};

// The Hall's plinths (Phase 8, step 6, a use for late gold): every legend starts on plain stone, and any hero's gold raises a
// legend's plinth a step at a time. Looks only: no power, no chance, no pay. `price` is the gold to raise a plinth to this one
// from the one before. Drawn by js/ui/plinth-px.js.
export const PLINTHS = [
  { id: 'stone', name: 'Plain stone', lower: 'plain stone', price: 0, words: 'Plain stone, coursed and a little chipped.' },
  { id: 'marble', name: 'Marble', lower: 'marble', price: 100000, words: 'White marble, veined in grey.' },
  { id: 'bronze', name: 'Bronze', lower: 'bronze', price: 250000, words: 'Dark stone bound in bronze, with a riveted bronze plaque.' },
  { id: 'silver', name: 'Silver', lower: 'silver', price: 500000, words: 'Pale marble trimmed in silver, with a silver star.' },
  { id: 'gold', name: 'Gold', lower: 'gold', price: 1000000, words: 'Black marble veined and trimmed in gold, a gold laurel on its face.' },
];
