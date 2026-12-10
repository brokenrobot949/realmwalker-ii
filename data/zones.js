// The questing zones, region by region (design doc: The world and the map, Regions and Pacing).
//
//   region       the map region the zone belongs to (REGIONS below)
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
// hours of questing, level 25 after about 35 (doc, Pacing). The zones past the Old Realm (Phase 2) rise about 15% a
// zone, from 26,000 XP an hour at the Pale Road to 71,500 in the Unmade Country, so that level 40 comes after about
// 74 hours and level 60 after about 143, Realmwalker's marks (tools/simulate.mjs measures them). Their drops are a
// half-tier better each region (Frostmarch 5.5, the Vale 6.5, the Threshold 7.5; Realmwalker reached tier 7 at 55).
// Their scenes are stand-ins, each region's drawing in each zone's own colours, until the world map (Phase 3).
// The Ossuary keeps Realmwalker's numbers until the level-60 content around it is built.

// The four regions of the map, in the order the hero reaches them (doc, Regions). A region opens with its first zone.
export const REGIONS = [
  { id: 'old_realm', name: 'The Old Realm', thread: 'Home. Millbrook is a market town now, under the hero\'s keep.' },
  { id: 'frostmarch', name: 'The Frostmarch', thread: 'A set of footprints led north out of the Frostbound Vault.' },
  { id: 'vale', name: 'The Unmapped Vale', thread: 'The survey office receives map corrections in a hand nobody recognises.' },
  { id: 'threshold', name: 'The Threshold', thread: 'On the far side of the seal beneath the Peaks, something is still at work.' },
];

export const ZONES = [
  {
    id: 'millbrook', region: 'old_realm', name: 'Millbrook Fields', level: 1, tier: 1, xpPerHour: 600, goldPerHour: 30, dropChance: 0.05,
    weather: ['clear', 'clear', 'clear', 'rain', 'mist'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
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
    id: 'thornwood', region: 'old_realm', name: 'Thornwood Edge', level: 5, tier: 2, xpPerHour: 2000, goldPerHour: 100, dropChance: 0.06,
    weather: ['clear', 'leaves', 'leaves', 'rain'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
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
    // told by any hero not telling the Footprints North, or once it is told (Phase 8, step 4): the moment of that index, after
    later: {
      1: 'A woodcutter\'s camp shared its fire and its news: the carts run the north road with drivers again, and the drivers keep their boots laced tight.',
    },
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
    id: 'wardens_ford', region: 'old_realm', name: 'The Warden\'s Ford', level: 9, tier: 2, xpPerHour: 5500, goldPerHour: 275, dropChance: 0.065,
    weather: ['clear', 'mist', 'rain', 'clear'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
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
    // told by any hero not telling the Footprints North, or once it is told (Phase 8, step 4): the moment of that index, after
    later: {
      0: 'Warden-Commander Mira Ashcombe\'s outriders crossed the ford at a walk for once. One called back that the north road was open all the way, and sounded almost disappointed.',
    },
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
    id: 'cragside', region: 'old_realm', name: 'Cragside Quarry', level: 12, tier: 3, xpPerHour: 14000, goldPerHour: 700, dropChance: 0.07,
    weather: ['clear', 'dust', 'dust', 'clear'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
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
    // told by any hero not telling the Footprints North, or once it is told (Phase 8, step 4): the moment of that index, after
    later: {
      7: 'In the dust of a fresh cut, {name} found an old footprint pressed into the rock itself. The quarrymen have started cutting round it.',
    },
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
    id: 'marsh', region: 'old_realm', name: 'The Sunken Marsh', level: 18, tier: 4, xpPerHour: 19000, goldPerHour: 950, dropChance: 0.08,
    weather: ['mist', 'mist', 'rain', 'clear'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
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
    id: 'emberfall', region: 'old_realm', name: 'Emberfall Ruins', level: 24, tier: 5, xpPerHour: 24000, goldPerHour: 1200, dropChance: 0.09,
    weather: ['embers', 'embers', 'ash', 'clear'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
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
    // told by any hero not telling the Footprints North, or once it is told (Phase 8, step 4): the moment of that index, after
    later: {
      4: 'The heat of the inner ruins makes the air shake. Through it, for a moment, {name} saw the city as it was, full of people going about their business, none of them in any hurry.',
    },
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
    id: 'gilded_ossuary', region: 'old_realm', name: 'The Gilded Ossuary', level: 60, tier: 7, xpPerHour: 20000, goldPerHour: 11250, dropChance: 0.04,
    weather: ['motes', 'motes', 'clear'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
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
      'A salvage crew\'s diver came up with a crown on her head and no memory of putting it there. The crew made her give it back, and she seemed relieved.',
      'The water in the Ossuary is warm and perfectly clear. The coins on the bottom look close enough to touch. They are a full fathom deeper than they look.',
      '{name} found a king\'s tomb with the lid shoved aside from within. The king was still in it, so nobody could say who had done the shoving.',
      'The crews keep a tally of what the Ossuary has taken back from them: three ropes, a ladder, two boots, and a cook who only went down for a look.',
      'In the lowest hall the gilding has slid off the walls and settled on the floor like gold sand. It hums when stepped on.',
      'An old crewman told {name} the Ossuary pays out exactly what it is owed. He would not say what that was, or who was keeping count.',
    ],
  },
  // The Frostmarch (levels 30 to 41): stand-in scenes until the world map (Phase 3).
  {
    id: 'pale_road', region: 'frostmarch', name: 'The Pale Road', level: 30, tier: 5.5, xpPerHour: 26000, goldPerHour: 1300, dropChance: 0.095,
    weather: ['snow', 'snow', 'clear', 'flurry'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
    backdrop: 'pale_road',
    blurb: 'The old north road past the Frostbound Vault, white from verge to verge, where the snow keeps footprints longer than it should.',
    arrive: '{name} took the Pale Road north past the Frostbound Vault, where the snow keeps footprints longer than it should.',
    tasks: [
      'Clearing drifts from the Wardens\' waymarkers',
      'Escorting a salt cart between the snow-shelters',
      'Driving frost-wolves off the road',
      'Digging out a buried waystation',
      'Following a line of footprints until the wind takes them',
      'Relighting the beacon at a frozen milestone',
    ],
    // told by any hero not telling the Footprints North, or once it is told (Phase 8, step 4): the moment of that index, after
    later: {
      0: 'The snow on the Pale Road keeps old footprints longer than it should. These days the newest ones all point south, toward home.',
      8: 'Snow fell all night, and in the morning the road was clean. {name} was the first to mark it, and felt oddly pleased about that.',
    },
    moments: [
      'A line of footprints crossed the Pale Road from nowhere and went on north. {name} followed them for an hour. They never once stopped, or turned, or rested.',
      'The Wardens\' snow-shelters keep a book for travellers to sign. The last three names on the page were signed in the same hand.',
      'A salt carter told {name} the road is longer going north than coming south. He has driven it for twenty years and will not say how he knows.',
      'Frost-wolves shadowed {name} along the ridge all afternoon, keeping their distance, as if they were walking someone else home.',
      'The Frostbound Vault stands open now, its doors propped with timber by the Wardens. Nobody goes in. The snow inside is unmarked but for one set of prints, leading out.',
      'At a frozen milestone, {name} found a mitten left on the post, the way you leave a thing for its owner to find. It was child-sized, and still warm.',
      'The beacon at the third milestone was lit when {name} reached it. There was no one there, and no tracks in the snow but {name}\'s own.',
      'A Warden riding south asked {name} to count the snow-shelters on the way. {name} counted nine. She said there are eight, and rode on without looking back.',
      'Snow fell all night, and in the morning the road was clean except for the footprints. They had been made after the snow stopped.',
    ],
  },
  {
    id: 'hollowpine', region: 'frostmarch', name: 'Hollowpine Reach', level: 34, tier: 5.5, xpPerHour: 30000, goldPerHour: 1500, dropChance: 0.095,
    weather: ['flurry', 'clear', 'snow', 'clear'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
    backdrop: 'hollowpine',
    blurb: 'A pine forest so old and close that the snow never reaches the floor, and the quiet has a weight to it.',
    arrive: '{name} came into Hollowpine Reach, where the snow never reaches the forest floor and the quiet has a weight to it.',
    tasks: [
      'Tracking a frost-troll through the deep pines',
      'Cutting firewood for the trappers\' lodge',
      'Clearing ice-spiders from a hollow trunk',
      'Walking the trappers\' lines before the light goes',
      'Searching the hollow pines for a missing trapper',
    ],
    // told by any hero not telling the Footprints North, or once it is told (Phase 8, step 4): the moment of that index, after
    later: {
      2: 'A trapper showed {name} the tally carved inside her lodge door: a notch for every neighbour who went north, each crossed through when they came home. Every one is crossed through.',
    },
    moments: [
      'The pines here are hollow at the heart, and trappers sleep inside them in bad weather. One hollow had a bedroll laid out, a cold kettle and a note: back by dark. It did not say which dark.',
      'Every sound in Hollowpine Reach arrives a little late. {name} heard a footstep twice, stopped walking, and heard it once more.',
      'A trapper showed {name} the tally carved inside her lodge door: one notch for every neighbour gone north this winter. She has nearly run out of door.',
      'Ice-spiders had spun a web across the path, hung with frost like a chandelier. {name} went round it. Some things are too well made to break.',
      'Deep in the Reach, someone had swept a clearing free of needles and set stones in a ring. Inside the ring the snow had melted. Outside, it had not.',
      'A white stag watched {name} from between the trunks for a long moment, then walked north, unhurried, as if it had somewhere to be.',
      'The trappers\' lodge keeps a bell by the door to ring the lost home. Tonight it rang on its own, three times, and everyone inside counted heads.',
      '{name} found a trapper\'s snares all sprung and empty, every one of them pointing north.',
      'Somewhere in the pines a woodcutter sang the same four lines over and over. {name} never found the woodcutter, but learned the song.',
    ],
  },
  {
    id: 'rime_barrows', region: 'frostmarch', name: 'The Rime Barrows', level: 38, tier: 5.5, xpPerHour: 34500, goldPerHour: 1725, dropChance: 0.095,
    weather: ['snow', 'blizzard', 'snow', 'clear'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
    backdrop: 'rime_barrows',
    blurb: 'Burial mounds of a people nobody remembers, furred white with rime, where the cold comes up out of the ground.',
    arrive: '{name} reached the Rime Barrows, burial mounds furred with frost, where the cold comes up out of the ground.',
    tasks: [
      'Driving barrow-wights back into the mounds',
      'Resealing a barrow door the frost has cracked',
      'Counting the mounds for the Warden-Commander',
      'Standing watch over a frozen burial lane',
      'Fending off grave-robbers in the long night',
    ],
    moments: [
      'Every barrow here has a stone door, and every door was sealed from outside. One had been sealed again, recently, from inside.',
      'The Wardens keep a count of the barrows. Their count and {name}\'s do not agree, and neither side will say which is wrong.',
      'Rime grows on the barrows in feathers as long as a hand. On the mound nearest the lane, every feather points the same way: north.',
      'A barrow-wight stood in its doorway and watched {name} pass without coming out, the way a neighbour watches from a window.',
      '{name} heard voices under one of the mounds, talking low, the way people talk when they think everyone else is asleep. The words were strange, but the tone was plain: they were waiting for someone.',
      'Grave-robbers had dug into the oldest barrow and come out again with nothing but their own lantern. They would not say what they had seen. They went south at first light.',
      'Footprints led up to a barrow door, and none led away. The door was sealed, and the seal was frozen solid.',
      'Under a lip of frozen earth, {name} found a Warden\'s badge, polished bright, with no Warden attached to it.',
      'At dusk the rime on every mound turned faintly blue, and for a moment the whole field looked like a congregation, kneeling.',
    ],
  },
  // The Unmapped Vale (levels 42 to 51): stand-in scenes.
  {
    id: 'margins', region: 'vale', name: 'The Margins', level: 42, tier: 6.5, xpPerHour: 40000, goldPerHour: 2000, dropChance: 0.1,
    weather: ['ink', 'clear', 'ink'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
    backdrop: 'margins',
    blurb: 'The edge of every map, where the surveyors stopped drawing and the land carried on regardless.',
    arrive: '{name} walked off the edge of the map into the Margins, where the surveyors stopped drawing and the land carried on regardless.',
    tasks: [
      'Pacing out a boundary for the survey office',
      'Driving off the margin-hounds that follow surveyors',
      'Resetting survey stakes that moved in the night',
      'Copying a hill onto the map before it changes',
      'Escorting a surveyor who has lost her bearings',
      'Clearing ink-moths from the surveyors\' camp',
    ],
    moments: [
      'The survey stakes {name} set at noon were three paces further apart by dusk. The surveyor wrote the new distance down without comment. She says it saves arguments.',
      'A hill {name} had walked round in the morning was gone by afternoon. In its place was a neat little valley, and in the valley a sign: Hill (moved).',
      'The survey office\'s map of the Margins came back from the capital with corrections pencilled in. Several of them were improvements.',
      'Ink-moths gathered round the surveyors\' lamp, and wherever they settled on the map, the lines grew a little longer.',
      'A road ran through the Margins that led nowhere and came back from somewhere else. {name} walked it twice to be sure.',
      'Margin-hounds will not cross a line drawn in the dirt. The surveyors here carry chalk the way other people carry knives.',
      '{name} met a cartographer coming the other way with a map of the Margins finished in more detail than any survey could manage. She would not say who drew it. She said she had only been asked to deliver it.',
      'At the edge of camp the grass grew in neat square tufts, as if someone had sketched it in a hurry and meant to come back and finish.',
      'A brass compass {name} found in the grass pointed steadily at {name}, whichever way it was held.',
    ],
  },
  {
    id: 'stillwater', region: 'vale', name: 'Stillwater Hollow', level: 47, tier: 6.5, xpPerHour: 46500, goldPerHour: 2325, dropChance: 0.1,
    weather: ['mist', 'clear', 'mist', 'rain'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
    backdrop: 'stillwater',
    blurb: 'A valley of lakes so still they hold the sky better than the sky does, on no map anyone has signed.',
    arrive: '{name} came down into Stillwater Hollow, a valley of lakes so still they hold the sky better than the sky does.',
    tasks: [
      'Wading the shallows after a drowned surveyor\'s satchel',
      'Fighting off reflections that climb out of the water',
      'Sounding a lake that keeps getting deeper',
      'Guarding the ferryman\'s raft across the long lake',
      'Fishing out drift-lanterns before they reach the weir',
    ],
    moments: [
      'In Stillwater Hollow, {name}\'s reflection kept half a step behind. When {name} stopped, it took a moment longer to stop.',
      'The lakes are so still that birds land on the reflections of trees, and are surprised when they get wet.',
      'A ferryman rowed {name} across the long lake and charged nothing. He said the crossing had been paid for years ago, by someone who knew {name} would need it.',
      'On the far shore stood a village, complete and tidy, smoke rising from its chimneys. By morning it was a little further along the shore, and the smoke smelled of new paint.',
      'Someone had sounded the long lake and written the depth on a stake: forty fathoms. Below it, in a different hand: as of Tuesday.',
      'Drift-lanterns floated down from somewhere upstream, each with a name painted on its side. {name} fished out a dozen. None of the names belonged to the Vale.',
      'At dawn the lakes held a sky with different stars in it. {name} looked up to compare, but the real sky was already light.',
      'A surveyor\'s satchel lay in the shallows, dry inside. The map in it showed the Hollow, the lakes, the village, and a small figure at the water\'s edge, exactly where {name} was standing.',
      'Nothing in Stillwater Hollow makes an echo. {name} called across the water, and the silence answered.',
    ],
  },
  // The Threshold (levels 52 to 60 and on): stand-in scenes.
  {
    id: 'shattered_peaks', region: 'threshold', name: 'The Shattered Peaks', level: 52, tier: 7.5, xpPerHour: 53500, goldPerHour: 2675, dropChance: 0.11,
    weather: ['wind', 'snow', 'clear', 'wind'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
    backdrop: 'shattered_peaks',
    blurb: 'The broken summits above the seal, where the wind still carries voices, fewer of them than fifteen years ago.',
    arrive: '{name} climbed into the Shattered Peaks, where the wind still carries voices, fewer of them than fifteen years ago.',
    tasks: [
      'Fighting a hollow revenant off the pass',
      'Scaling a wind-scoured ridge',
      'Holding footing against the mountain\'s own gales',
      'Escorting a Church mason up to the seal',
      'Clearing a rockfall from the Wardens\' high road',
    ],
    moments: [
      'The wind in the Peaks still carries voices. Fifteen years ago there were hundreds. Now {name} could count them, and one was humming.',
      'The Church sends a mason up every spring to look at the seal. This year\'s mason came down to report that it holds, then asked to be sent somewhere flat.',
      'A revenant on the pass stopped fighting mid-swing, looked down at the valley, and walked away, as if it had remembered an errand.',
      'Someone has been stacking stones into cairns along the ridge, one every mile. Each cairn leans toward the seal.',
      'At the summit the old Choir shrine still stands, scoured clean by fifteen winters. Someone has left fresh candles in it, unlit.',
      'The gale dropped all at once, and in the silence {name} heard the mountain settle, the way a house settles at night, somewhere far below.',
      'A Warden on the high road told {name} the Peaks are a finger\'s width taller than last year. She measures every year. Lately she measures twice.',
      '{name} found a hymn sheet pinned under a stone at the top of the pass, the ink still wet. The tune was one {name} almost knew.',
    ],
  },
  {
    id: 'threshold_watch', region: 'threshold', name: 'The Threshold Watch', level: 56, tier: 7.5, xpPerHour: 61500, goldPerHour: 3075, dropChance: 0.11,
    weather: ['snow', 'wind', 'clear'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
    backdrop: 'threshold_watch',
    blurb: 'The Wardens\' last post before the seal beneath the Peaks. The seal holds. The Wardens still listen.',
    arrive: '{name} reported to the Threshold Watch, the Wardens\' last post before the seal. The seal holds. The Wardens still listen.',
    tasks: [
      'Standing the long watch over the seal beneath the Peaks',
      'Turning back pilgrims still chasing the Hollow Choir\'s promises',
      'Binding a crack in the stone before something notices it is open',
      'Putting down whatever crawls up out of the dark',
      'Listening to the Threshold breathe, and reporting that it still does',
    ],
    moments: [
      'The Watch has logged the seal every hour for fifteen years: Holds. Last night\'s watch wrote Holds and then, in smaller letters, but it is busy.',
      'Pilgrims still climb the road to the Watch looking for the Choir, fewer each year. {name} turned three back today. A fourth had already turned back on his own, and would not say why.',
      'Put an ear to the stone at the Threshold and you can hear it: not breathing now, but something like work. A tapping, patient, from the far side.',
      'A crack in the wall of the Watch had been mended overnight with mortar no Warden mixed. It was very good mortar.',
      'The old Wardens at the Watch play cards through the long hours. They keep a fifth hand dealt at the table, face down, and nobody touches it.',
      'At the turn of the night watch, every torch in the Watch leaned toward the seal at once, as if a door had opened somewhere in a draught.',
      'A Warden showed {name} a stone from the deep stair, worn smooth on one side by the press of a hand. The hand had pressed from the other side of the seal.',
      '{name} stood the long watch until dawn and reported that the Threshold still breathes. The Warden-Captain wrote it down, then asked quietly whether it had breathed in or out.',
    ],
  },
  {
    id: 'unmade_country', region: 'threshold', name: 'The Unmade Country', level: 60, tier: 7.5, xpPerHour: 71500, goldPerHour: 3575, dropChance: 0.11,
    weather: ['pencil', 'clear', 'pencil'], // looks only, picked from the phone's clock (js/ui/weather.js, Phase 8, step 5)
    backdrop: 'unmade_country',
    blurb: 'Past the seal the land is not finished: hills half drawn, rivers waiting for a course. The Forgotten Beyond begins here.',
    arrive: '{name} crossed into the Unmade Country, where the land is not finished and the Forgotten Beyond begins.',
    tasks: [
      'Walking a road that is still being laid ahead of you',
      'Driving back the half-made things at the edge of camp',
      'Marking a safe path before the ground decides otherwise',
      'Holding a hill in place long enough to cross it',
      'Gathering firewood from trees that have no names yet',
    ],
    // told by any hero not telling the Footprints North, or once it is told (Phase 8, step 4): the moment of that index, after
    later: {
      2: 'At the edge of the Unmade Country stands a village somebody once drew: walls, a well, a half-built inn, and no doors. The Wardens have started cutting doors into it, one a week.',
      5: 'The far horizon stopped growing when the brushes went down. It still looks unfinished, and the Wardens have decided they like it that way.',
    },
    moments: [
      'In the Unmade Country the hills are outlines, filled in only as {name} comes near. Looking back, {name} saw the ones behind fading to pencil again.',
      'A river here had no course yet. It lay in a long silver sheet, waiting, and when {name} stepped across it, it chose to run the way {name} had come.',
      'Something had been working on a village at the edge of the Unmade Country: walls, a well, a half-built inn. All of it was the right size, and none of it had doors.',
      'The campfire burned in colours that had not been decided yet. By midnight it had settled on orange, mostly.',
      'Half-made things gather at the edge of the firelight. They are not hostile, only unfinished, and they want to see what a finished thing looks like.',
      'Every evening the far horizon is a little further off than the evening before. Someone is still adding to it.',
      '{name} found a stake driven into the bare ground with a label tied to it: Here. Nothing else had been decided about the place yet.',
      'Beyond the last cairn the light stops keeping time. {name} watched the shadows go round twice in one afternoon, and decided not to go further today.',
      '{name} sat down on a hill that was only an outline. It held, mostly. Sitting very still seemed to help.',
      'There is a bird here with one wing finished and the other only sketched. It flies in circles, perfectly happily, and lands where it took off.',
      'The rain in the Unmade Country falls in short pencil strokes. It makes nothing wet, but it is still not pleasant to stand in.',
      '{name} found a door standing on its own in an empty field, frame and all. Through it was the same field, a little more finished.',
      'Somebody had written a word on a bare stretch of ground: Orchard. By morning there were three trees, all leaning toward the word as if to check it.',
      'The night sky here has gaps in it. {name} counted the stars, then counted the gaps, and the gaps won.',
    ],
  },
];

export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z]));
export const START_ZONE = 'millbrook';
