// The Old Realm's questing zones (design doc: The world and the map, Regions and Pacing).
//
//   level        the level the zone opens at (the doc's "entry level")
//   tier         the zone's place in the world's progression: it sets the rarity odds and how strong drops are
//   xpPerHour    questing XP an hour before any bonus; gold is one twentieth of XP (Economy), except the Ossuary
//   dropChance   the chance of a drop on each two-minute roll
//   moveOn       false for a zone the hero never walks to on their own (the Ossuary is for gold, not levels)
//   backdrop     the scene behind the hero (css/backdrops.css)
//   arrive       the Chronicle's line the first time a hero quests here
//   tasks        what the hero is doing, one picked every two minutes (from Realmwalker's zone tasks, fifteen years on)
//   moments      story moments for the Chronicle and "While you were away" ({name} is the hero)
//
// Numbers: Millbrook, Thornwood, the Ford and Cragside keep Realmwalker's. II opens the Sunken Marsh at 18 (was 20)
// and Emberfall at 24 (was 28), so their rates are lowered to keep Realmwalker's pace: level 12 after about 16
// hours of questing, level 25 after about 35 (doc, Pacing). The Ossuary keeps Realmwalker's numbers until the
// level-60 content around it is built.

export const ZONES = [
  {
    id: 'millbrook', name: 'Millbrook Fields', level: 1, tier: 1, xpPerHour: 600, goldPerHour: 30, dropChance: 0.05,
    backdrop: 'fields',
    blurb: 'Fifteen years on, Millbrook is a market town, and its fields still run right up to the tree line.',
    arrive: '{name} came to Millbrook Fields. The crossroads hamlet of fifteen years ago is a market town now, and its fields still run right up to the tree line.',
    tasks: [
      'Culling rats in the granary behind the market',
      'Chasing a fox from the henyard',
      'Mending a fence the goats keep breaking',
      'Hauling grain sacks up from the cellar',
      'Standing watch over the Millbrook road',
      'Walking the boundary stones with a Warden runner',
    ],
    moments: [
      'A Warden runner watered her horse at the Millbrook crossroads and asked {name} whether anyone had come down the north road that week. Nobody had.',
      'The market bell rang the hour, and then once more for no reason anyone could give. {name} counted. Thirteen.',
      'The old farmers still leave a share of the harvest at the fence post by the tree line. This year\'s share was gone by morning, sack and all.',
      'A child at the grain market asked {name} whether heroes are paid by the rat. {name} said yes, and the child went home to set traps.',
      '{name} found an old boundary stone in the barley, its carving worn almost smooth. Someone had chalked a fresh arrow on it, pointing north.',
      'The miller\'s dog followed {name} for hours and would not be sent home. It sat at the field\'s edge and watched the trees.',
      'Fifteen years ago Millbrook was three farms and a crossroads. Now a stall sells pies named after heroes. {name} tried one. It was mostly pastry.',
      'A fox sat at the fence line watching {name} with more patience than a fox should have. When {name} looked again, the post was bare and the hens were all accounted for.',
      'Something at the tree line seemed to count the furrows as {name} crossed them. The farmers call it the neighbour, and wave.',
      'A pedlar on the Millbrook road was selling maps of the north. Every one of them stopped a little short of the top edge.',
    ],
  },
  {
    id: 'thornwood', name: 'Thornwood Edge', level: 5, tier: 2, xpPerHour: 2000, goldPerHour: 100, dropChance: 0.06,
    backdrop: 'forest',
    blurb: 'Where the tree line closes behind you like a door, and the thorns remember every trespasser.',
    arrive: '{name} reached Thornwood Edge, where the tree line closes behind you like a door.',
    tasks: [
      'Clearing bramble-wolves from the tree line',
      'Tracking a poacher through the deep wood',
      'Cutting a path through choking thornvine',
      'Standing guard over a woodcutter\'s camp',
      'Chasing off a pack of coin-thieving pixies',
    ],
    moments: [
      'The path back out of Thornwood was not the path {name} had walked in on. The woodcutters\' rule is never to look back twice. {name} kept to it.',
      'A woodcutter\'s camp shared its fire and its news: carts on the north road are being found with the team still in harness and nobody holding the reins.',
      'Pixies stole a button from {name}\'s coat and left a bright pebble in its place. By local reckoning, that is a fair trade.',
      '{name} passed the hermit\'s cottage at the wood\'s edge. It has stood empty since Aldric Vane died, but someone keeps the step swept.',
      'The bramble-wolves howled, and then stopped all at once, as if something further in had told them to.',
      'A poacher {name} chased off left his snares behind. Every one of them was set facing out of the wood, not in.',
      'Halfway down a deer track, the thornvine had grown into the shape of a doorway. {name} went round.',
      '{name} found a ring of mushrooms around a lost Warden\'s helmet. The helmet was clean. The mushrooms were old.',
      'Somewhere in the thorns a woodpecker knocked three times, waited, and knocked three times again, like someone at a door.',
      'A woodcutter swore the wood had moved a stone wall a yard to the north overnight. {name} checked. The moss on it was the wrong way round.',
    ],
  },
  {
    id: 'wardens_ford', name: 'The Warden\'s Ford', level: 9, tier: 2, xpPerHour: 5500, goldPerHour: 275, dropChance: 0.065,
    backdrop: 'ford',
    blurb: 'A river crossing the Wardens still guard, for reasons they have stopped explaining to travellers.',
    arrive: '{name} came down to the Warden\'s Ford. Mira Ashcombe\'s Wardens still hold the crossing, and still do not say why.',
    tasks: [
      'Riding patrol with the Warden-Commander\'s outriders',
      'Escorting a nervous caravan past the old vanishing-point',
      'Dredging the shallows for cargo the road gave up',
      'Standing night watch where the wheel tracks end',
      'Turning back travellers who will not heed the Warden\'s signs',
    ],
    moments: [
      'Warden-Commander Mira Ashcombe\'s outriders crossed the ford at a canter and did not stop. One called back that the north road was closed past the second milestone.',
      'The ferryman keeps a crossing log. He showed {name} a page where the same tinker crossed south twice and never once crossed north.',
      'The cart tracks on the Ford road run straight for half a mile and then stop. The Wardens set a stone there years ago. Someone has started leaving flowers on it.',
      '{name} stood the night watch at the water\'s edge. The current carried two wakes past the bank, and only one of them was the moon\'s.',
      'Dredging the shallows turned up a caravan lantern, dry inside and freshly trimmed, its wick never lit.',
      'A Warden too young to remember the old vanishings asked {name} whether the stories were true. {name} said they were the reason the Wardens exist.',
      'The bell at the old tollhouse rang once with no hand on the rope. The Wardens wrote down the time and went back to their dice.',
      'Mira\'s sign at the ford reads "Turn back after dark". Under it, in a careful hand, someone has scratched "and before".',
      'A heron stood in the shallows for hours facing upstream. Then it turned and faced north, and stayed that way.',
      'The ferryman\'s boy fished a boot out of the river. It was dry inside, and laced.',
    ],
  },
  {
    id: 'cragside', name: 'Cragside Quarry', level: 12, tier: 3, xpPerHour: 14000, goldPerHour: 700, dropChance: 0.07,
    backdrop: 'quarry',
    blurb: 'A quarry gouged too deep, where something old woke up angry about the noise.',
    arrive: '{name} climbed the switchback to Cragside Quarry, gouged too deep, where something old still minds the noise.',
    tasks: [
      'Clearing rockslide debris from the quarry road',
      'Fighting off crag-lurkers in the lower pits',
      'Hauling ore carts up the switchback trail',
      'Shoring up a tunnel before it collapses',
      'Driving off a cave troll gone territorial',
    ],
    moments: [
      'Shout down into the lower cut and the echo comes back half a tone low. The quarrymen have stopped shouting for fun. {name} only shouted once.',
      'A crag-lurker wedged itself into the switchback and would not budge until {name} offered it a ration of hard cheese. It took the cheese and stayed put.',
      '{name} shored up a tunnel and found the old timbers gnawed. Not by rats. By something with flat teeth.',
      'The quarry foreman pays in coin and complaints, in about equal measure. Today it was mostly complaints.',
      'A cave troll came up out of the lower pits, looked at the sky for a long time, and went back down.',
      'An ore cart rolled back down the switchback on its own, uphill for the last few yards, and stopped at {name}\'s feet.',
      'The stone cut at Cragside built half of new Millbrook. The quarrymen say the stone is glad to be somewhere else.',
      'In the dust of a fresh cut, {name} found a footprint pressed into the rock itself, pointing north.',
      'A quarryman fell asleep standing up and woke with dirt under his nails he could not explain. He asked {name} not to tell the foreman.',
      'The lower pits flooded and drained again within the hour. The water left a tide line on the rock, higher than the quarry\'s rim.',
    ],
  },
  {
    id: 'marsh', name: 'The Sunken Marsh', level: 18, tier: 4, xpPerHour: 19000, goldPerHour: 950, dropChance: 0.08,
    backdrop: 'marsh',
    blurb: 'A drowned country where the mud remembers your footsteps long after you have left them.',
    arrive: '{name} waded into the Sunken Marsh, a drowned country where the mud remembers footsteps.',
    tasks: [
      'Wading through the mire after a drowned relic',
      'Fending off marsh leeches the size of dogs',
      'Tracking a will-o\'-wisp toward solid ground',
      'Freeing a wagon sunk to its axles',
      'Standing off a bog hag\'s territorial curse',
    ],
    moments: [
      'A line of footprints crossed the mudflat pointing back at {name}, as if someone had walked this way going the other way. The mud does not usually get that wrong.',
      'The marsh leeches are the size of dogs and almost as friendly. {name} preferred the dogs.',
      'A will-o\'-wisp led {name} toward solid ground for once. Nobody in the marsh villages believed it.',
      '{name} freed a wagon sunk to its axles. The driver said it had been stuck since spring, and that he had waited with it.',
      'A bog hag rose waist-deep from the reeds and offered {name} a seat at a table that had not been there a moment before. {name} paid the toll instead, like everyone sensible.',
      'Somewhere under the water, a bell rang. The marsh folk say the Drowned Bell was silenced fifteen years ago. They say it a little too quickly.',
      'The drowned relic {name} pulled from the mire was a child\'s wooden horse, dry, and warm as if someone had just put it down.',
      'The mist came in thick. When it lifted, every reed in the marsh was bent toward the north.',
      'A marsh villager came home after three years missing and sat down to supper as if she had stepped out for an hour. Her family set her a place. Nobody asked.',
      'The peat gave up a Warden\'s badge from before the Wardens had badges.',
    ],
  },
  {
    id: 'emberfall', name: 'Emberfall Ruins', level: 24, tier: 5, xpPerHour: 24000, goldPerHour: 1200, dropChance: 0.09,
    backdrop: 'ruins',
    blurb: 'Ash-choked ruins where the Hollow Choir still sings to congregations that stopped answering.',
    arrive: '{name} came to Emberfall Ruins, where the Hollow Choir\'s hymn still drifts through the ash at dusk.',
    tasks: [
      'Sifting cinders for anything unmelted',
      'Driving cinder-jackals from the collapsed archive',
      'Holding a line against the Hollow Choir\'s last scouts',
      'Prying open a sealed vault door',
      'Outlasting the heat of the inner ruins',
    ],
    moments: [
      'The Hollow Choir\'s old hymn drifted through the ash, the same few bars as ever, cut off at the same word.',
      'Cinder-jackals followed {name} at a distance for hours, never closer and never further, like an escort.',
      '{name} prised open a sealed vault and found a room of melted candles, every one of them still warm.',
      'In the collapsed archive, a ledger had survived the fire because someone wrapped it in their own coat. The coat was still there. The someone was not.',
      'The heat of the inner ruins makes the air shake. Through it, for a moment, {name} saw the city as it was, full of people walking north.',
      'A drift of ash by the archway held the shape of a person, upright and waiting. {name} left an offering and went round.',
      'Fifteen years after the Choir was broken, its scouts still walk the old processional routes, as if nobody told them.',
      'Some of the coins {name} sifted from the cinders were minted after the fire. Nobody can say who keeps dropping them.',
      'A Warden survey party was measuring the ruins. They had measured the same street three times and got three different lengths.',
      'Snow fell on Emberfall for an hour, and none of it settled. It melted a hand\'s breadth above the ash.',
    ],
  },
  {
    // Realmwalker's best gold and worst XP; it reopens at 60 (doc, Regions). The hero never moves here on their own.
    id: 'gilded_ossuary', name: 'The Gilded Ossuary', level: 60, tier: 7, xpPerHour: 20000, goldPerHour: 11250, dropChance: 0.04,
    moveOn: false, backdrop: 'ossuary',
    blurb: 'A drowned treasury where the old kings were buried with everything they could not take with them.',
    arrive: '{name} went down into the Gilded Ossuary, where the water never quite finished taking the old kings\' gold.',
    tasks: [
      'Prying rings from fingers the water did not finish',
      'Breaking a sealed vault meant to stay sealed',
      'Sifting silt for coin spilled from a rotted purse',
      'Levering a sarcophagus lid off its moorings',
      'Hauling grave-goods up through the flooded stair',
    ],
    moments: [
      'The rings {name} took on one visit were back on their fingers by the next, notch and all. The crews\' rule is never to take the same thing twice.',
      'The flooded stair has one more step going down than coming up. {name} counted twice.',
    ],
  },
];

export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z]));
export const START_ZONE = 'millbrook';
