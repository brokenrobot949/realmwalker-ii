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
