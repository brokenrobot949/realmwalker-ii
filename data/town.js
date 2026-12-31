// The town's shops (Phase 5, step 3): the shop, the blacksmith and the tavern. Every price is in hours of the gold the
// hero's best open zone pays an hour (js/runs.js `bestZone`, never the Gilded Ossuary), as the temple's are, so a price
// hurts the same at every level. A Tiefling pays 10% less at all three (not at the temple, the Guild or the enchanter).

// The shop: four pieces in the hero's own kind, restocked every six hours of game time (once, however long the hero was
// away), rolled at the best open zone's tier with the rarity the better of two rolls, so never better than a find there,
// and never Mythic. Realmwalker's prices, in hours of gold, Common to Legendary.
export const SHOP = { size: 4, restockHours: 6, hours: [0.1, 0.25, 0.58, 1.25, 2.5] };

// The blacksmith: +1 to +5 on a worn piece, each 10% more of the power it was found with (1.5 times at +5). The price of
// each step for a Legendary piece, in hours of gold, and how much of that a piece of each rarity pays (Common to Mythic;
// the Mythic weapon too). Reforging: once a piece, at +5, one rarity up (Legendary at most): the +5 kept, its power moved
// to the same place in the new rarity's range, about 1.4 times buying that rarity and taking it to +5.
export const SMITH = {
  max: 5,
  step: 0.1,
  hours: [0.75, 1.5, 2.7, 4.2, 6],
  rarity: [0.1, 0.2, 0.35, 0.6, 1, 1.25],
  reforge: 1.4,
};

// Crafting (tools/crafting-plan.md; the rules are in js/craft.js): from `level`, one piece a day for the slot picked. Each level of `work`
// has a chance to beat the best found for it (`beats`; Rob: likelier the more is spent, never certain): a piece that does has at least `least` more
// base power, and one that falls short has the best's rarity and `short` to all of its base power. Made at the best open zone's tier and `tierUp` more, as a dungeon there would
// drop; Legendary from `legendTier`. Its price goes by the rarity of the piece to beat (Common to Legendary), in hours of gold and in
// dust, times the level of `work`; each has the chance of one rarity up and of two when it beats the best, and the power rolls it keeps the best of.
export const CRAFT = {
  level: 10,
  least: 0.05,
  short: 0.75,
  tierUp: 1,
  legendTier: 4,
  hours: [0.1, 0.2, 0.5, 1, 2],
  dust: [20, 50, 120, 250, 400],
  work: [
    { id: 'plain', name: 'Plain work', times: 1, beats: 0.4, up: [0.05, 0], rolls: 1 },
    { id: 'fine', name: 'Fine work', times: 2, beats: 0.65, up: [0.2, 0.03], rolls: 2 },
    { id: 'master', name: 'Masterwork', times: 4, beats: 0.9, up: [0.4, 0.1], rolls: 4 },
  ],
};
// Its words. {first} the hero's first name, {n} a number, {vow} a vow, {item} a piece.
export const CRAFT_TEXT = {
  lead: 'Pick a slot. One try a day.',
  intro: 'The smith tries to beat the best {first} has ever found for the slot. The more you spend, the better the odds. The piece starts at +0 and needs upgrades of its own.',
  level: 'The smith crafts for heroes of level {n} and up.',
  today: 'The forge is cooling. The smith makes one piece a day; come back after midnight.',
  sealed: 'There is a find here not opened yet. Open it first.',
  top: 'Nothing the smith can make would beat this.',
  none: 'Nothing found for this slot yet.',
  vow: '{first} swore the Vow of {vow}, so a piece they may not wear would wait in the bag.',
  waits: 'A crafted piece with more base power waits in the bag: {item}. Put it on before upgrading this one.',
  miss: 'A craft that falls short still makes a piece, of {n} base power.',
  // the reveal
  made: 'Off the anvil: {item}.',
  madeBright: 'The sparks are still falling: {item}.',
  fell: 'It falls short: {item}.',
  fellWhy: 'It does not beat the best {first} has found, at {n} base power.',
  fellOn: 'It is stronger than what was worn, so it is on.',
  fellGone: 'The bag was full, so it was salvaged for {n} dust.',
};

// The tavern: each drink lasts one outing (eight hours of the hero's time: questing, a run or a rest, never camp), one of
// each at a time, about an hour of gold each. None touches power or a run's odds. Realmwalker's gold drink is left out.
export const DRINK_HOURS = 8;
export const DRINKS = [
  { id: 'ale', name: 'Emberroot Ale', does: '+10% XP', fx: { xp: 0.1 }, hours: 1,
    line: 'Slow-burning and dark. It keeps a hero sharp long after the fire\'s out.' },
  { id: 'tonic', name: 'Foxglove Tonic', does: '+20% finds', fx: { drop: 0.2 }, hours: 1,
    line: 'Bitter, and faintly poisonous. Drinkers swear it sharpens the eye for anything worth carrying home.' },
  { id: 'brew', name: 'Widow\'s Brew', does: '20% fewer injuries', fx: { injury: 0.2 }, hours: 1,
    line: 'The landlady says it\'s kept her burying fewer regulars than she ought.' },
  { id: 'posset', name: 'Hearthmoss Posset', does: 'rests 20% shorter', fx: { rest: 0.2 }, hours: 1,
    line: 'Warm milk, honey and a moss from the Marsh nobody names. You sleep where you sit, and wake mended.' },
];
export const DRINK_BY_ID = Object.fromEntries(DRINKS.map((d) => [d.id, d]));
export const DRINK_IDS = DRINKS.map((d) => d.id);

// A Tiefling's 10% off, at the shop, the smith and the tavern.
export const DISCOUNT = { tiefling: 0.9 };
