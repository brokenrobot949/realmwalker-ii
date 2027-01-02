// Encounters on the road (Phase 6, step 3; design doc, Encounters): something happens now and then while questing, and it
// waits for the player. A third are lore (told, then "Go on"), a third boons (taken), a third dilemmas (two doors: the safe
// one costs gold, the risky one pays half an hour's XP and gold and may wound). The words are tools/phase6-words.md's, read
// by Rob: twelve that happen anywhere, and three for each zone (one of each kind).
//
// An encounter: `id`, `kind` ('lore', 'boon' or 'dilemma'), `title`, `text`; a boon's `gift` ('gold', 'xp', 'dust' or 'find');
// a dilemma's doors, each with its button and its past for the Chronicle (`safe`, `safePast`, `risky`, `riskyPast`) and the
// warning under them (`warn`). The rules are in js/encounters.js.

// How often and how much (the plan Rob approved, 8 December 2026).
export const ENCOUNTER = {
  chance: 0.05, // a roll at the end of each two-minute questing step: about one every 40 minutes
  waiting: 3, // at most this many wait for the player; while three wait, nothing more happens
  toll: 0.15, // the safe door: this share of the gold the outing's time so far is worth in the zone...
  tollCap: 1, // ...at most this many hours of the zone's gold (and never more than the gold held)
  risk: 0.12, // the risky door's chance of a wound, before the hero's injury bonuses (never below half of it); 0.35 until Rob found it
  // never worth taking (2 January 2027): healing a wound costs eight hours of gold, so the two doors are even at about 0.15
  hours: 0.5, // the risky door, and a boon of gold or XP: half an hour of the zone's XP and gold
  dust: [20, 40], // a boon of dust
};

export const KINDS = ['lore', 'boon', 'dilemma'];

const lore = (id, title, text) => ({ id, kind: 'lore', title, text });
const boon = (id, gift, title, text) => ({ id, kind: 'boon', gift, title, text });
const dilemma = (id, title, text, [safe, safePast], [risky, riskyPast], warn) => ({ id, kind: 'dilemma', title, text, safe, safePast, risky, riskyPast, warn });

// Anywhere (twelve).
export const ANYWHERE = [
  lore('signpost', 'The Old Signpost', 'A signpost at a crossroads still points to places from before the war: Thornwood Keep, the Warden\'s Hall, a village called Ashby that no map has shown for fifteen years. Someone has kept it painted.'),
  lore('south', 'Footprints, Going South', 'A line of bare footprints crosses the road, heading south. It is the first set going that way you have seen. Whoever made them was walking home.'),
  lore('ballad', 'The Ballad', 'A tinker on a cart is singing about the first Realmwalker. Half the verses are wrong and the chorus is about a dragon that never existed. The tinker sings it with complete conviction.'),
  lore('grave', 'A Warden\'s Grave', 'A cairn by the road with a Warden\'s badge set in the top stone. The badge is polished. Fresh flowers, every time anyone passes.'),
  boon('purse', 'gold', 'A Purse in the Ditch', 'A purse lies in the ditch, its owner long gone. Inside, coins of the old mint, still good.'),
  boon('correction', 'xp', 'A Map Correction', 'A surveyor\'s note, pinned to a tree: "Road bends left here, not right. Signed, the Office." It saves an hour, and teaches you something about reading the land.'),
  boon('grit', 'dust', 'Glittering Grit', 'A cart overturned here; it was carrying broken enchantments to be salvaged. The grit still glows.'),
  boon('pack', 'find', 'A Pack Left Behind', 'One of the walkers north left a pack under a tree and never came back. There is something worth keeping inside.'),
  dilemma('toll', 'A Toll on the Road', 'A sellsword has dragged a log across the road. "Toll," she says. "Or don\'t pay, and see if you can move the log with me sitting on it."',
    ['Pay the toll', 'paid the toll'], ['Move the log', 'moved the log'], 'She looks bored. Bored is not the same as weak.'),
  dilemma('wager', 'The Wager', 'A man at a camp fire offers dice. "Double or nothing on the next throw. Or walk on, and wonder."',
    ['Buy him a drink and walk on', 'bought him a drink and walked on'], ['Throw the dice', 'threw the dice'], 'The dice look honest. So did his last three sets.'),
  dilemma('hedge', 'Something in the Hedge', 'Something large is in the hedge beside the road, breathing slowly. It has smelled the food in your pack.',
    ['Leave it your rations', 'left it the rations'], ['Walk past it', 'walked past it'], 'It is slow for something that size. That is not the same as harmless.'),
  dilemma('bridge', 'The Fallen Bridge', 'The bridge is down. A ferryman will take you across for a price, or there is the half of the bridge still standing, and a jump.',
    ['Pay the ferryman', 'paid the ferryman'], ['Jump', 'jumped'], 'It is not as far as it looks. It might be further.'),
];

// Three for each zone: its lore, its boon and its dilemma.
export const BY_ZONE = {
  millbrook: [
    lore('sheaf', 'The Neighbour\'s Sheaf', 'Every farm leaves one sheaf at the fence for "the neighbour". Nobody will say who the neighbour is. The sheaves are always gone by morning.'),
    boon('lamb', 'gold', 'A Lost Lamb\'s Reward', 'A farmer\'s lamb has strayed into the wheat. You bring it back, and the farmer insists on paying.'),
    dilemma('crows', 'The Crows', 'The crows have stripped a field and turned on the scarecrow. The farmer wants them gone and will pay you or the rat-catcher.',
      ['Pay the rat-catcher\'s fee', 'paid the rat-catcher'], ['Chase them off yourself', 'chased off the crows'], 'There are a great many crows.'),
  ],
  thornwood: [
    lore('path', 'The Path That Moves', 'Look back along the Thornwood path and it has changed: not lost, not blocked, only different. The woodcutters\' rule: never look back twice.'),
    boon('pixies', 'dust', 'What the Pixies Left', 'Pixies have robbed a traveller\'s purse and left what does not shine for them: a pale, glowing grit.'),
    dilemma('thorns', 'The Thorn Door', 'The thorns have grown into a doorway, and they seem to know your boots.',
      ['Pay a woodcutter to clear it', 'paid a woodcutter'], ['Push through', 'pushed through the thorns'], 'Thorns do not usually flinch first. These might.'),
  ],
  wardens_ford: [
    lore('count', 'The Count', 'The Wardens at the ford count everyone who crosses north, and write each name in a ledger. They do not count anyone crossing south. Asked why, they say there is nobody to count.'),
    boon('thanks', 'xp', 'The Wardens\' Thanks', 'A Warden asks for a hand hauling a cart through the ford, and tells you about the crossing while you work.'),
    dilemma('water', 'The High Water', 'The ford is running high. The Wardens will carry you over on the ferry rope for a fee, or you can wade.',
      ['Take the ferry rope', 'took the ferry rope'], ['Wade it', 'waded the ford'], 'The Wardens are watching to see if you make it.'),
  ],
  cragside: [
    lore('chewing', 'The Chewing', 'In the night the quarrymen hear chewing in the rock. In the morning there is a new tunnel, round as a barrel, going down.'),
    boon('seam', 'gold', 'A Loose Seam', 'A rockfall has opened a seam of silver ore, and the foreman pays a finder\'s fee.'),
    dilemma('stone', 'The Hanging Stone', 'A block of stone hangs on a fraying rope over the only path down. The crane crew will lower it for a fee.',
      ['Pay the crane crew', 'paid the crane crew'], ['Run under it', 'ran under the stone'], 'The rope has held this long.'),
  ],
  marsh: [
    lore('mud', 'The Footsteps in the Mud', 'Your own footsteps from an hour ago are still in the mud behind you, filling slowly with water. So are footsteps you have not made yet, ahead.'),
    boon('strongbox', 'find', 'A Drowned Strongbox', 'A strongbox sits half out of the water, the lock rusted through.'),
    dilemma('stones', 'The Stepping Stones', 'The stepping stones are fewer than they were. A punter will pole you across, or you can jump the gaps.',
      ['Pay the punter', 'paid the punter'], ['Jump the gaps', 'jumped the gaps'], 'Some of the stones are not stones.'),
  ],
  emberfall: [
    lore('hymn', 'The Hymn', 'Somewhere in the ruins a hymn is being sung, slowly, by voices out of time with each other. It stops whenever you turn a corner towards it.'),
    boon('silver', 'gold', 'Choir Silver', 'A collection plate of the Hollow Choir lies in the ash, still holding its last offering.'),
    dilemma('floor', 'The Warm Floor', 'The floor of the old nave is warm under your boots, and soft in places. A scavenger knows the safe way, for a price.',
      ['Pay the scavenger', 'paid the scavenger'], ['Cross the nave', 'crossed the nave'], 'The ash is deep, and something under it is still burning.'),
  ],
  gilded_ossuary: [
    lore('ledger', 'The Ledger of Bones', 'Each skull in the ossuary\'s wall has a coin in its mouth and a number painted on its brow. The numbers are not in order. Somebody is still adding to them.'),
    boon('coin', 'gold', 'A King\'s Coin', 'A coin has rolled out of a burial niche into the water. It is very old and very heavy.'),
    dilemma('tax', 'The Grave Tax', 'A gilded skeleton stands across the passage with its hand held out. It wants a coin.',
      ['Pay the tax', 'paid the grave tax'], ['Push past it', 'pushed past the skeleton'], 'The old kings were buried with their guards.'),
  ],
  pale_road: [
    lore('waymarkers', 'The Waymarkers', 'Every waymarker on the Pale Road has a name scratched into its side, a different name on each. They are the names of the people who walked north.'),
    boon('satchel', 'find', 'A Frozen Satchel', 'A satchel frozen into the verge. Someone dropped it walking north and did not stop for it.'),
    dilemma('whiteout', 'The White Out', 'Snow closes in. A post-rider knows the road blind and will lead you, for a fee.',
      ['Follow the post-rider', 'followed the post-rider'], ['Walk on blind', 'walked on blind'], 'The snow keeps footprints longer than it should. It also hides the edge.'),
  ],
  hollowpine: [
    lore('quiet', 'The Quiet', 'The quiet under the pines has a weight. When you stop walking, you can hear the forest stop listening.'),
    boon('resin', 'dust', 'Amber Resin', 'A pine has bled resin around something that glows. It comes away in a lump.'),
    dilemma('thread', 'The Thread', 'A thread hangs across the path at head height, too fine to see until the light catches it. A charcoal-burner knows the way round, for a price.',
      ['Pay the charcoal-burner', 'paid the charcoal-burner'], ['Cut the thread', 'cut the thread'], 'Something at the other end will feel it.'),
  ],
  rime_barrows: [
    lore('unnamed', 'The Unnamed', 'The barrows have no names on them. The rime on each mound grows in the shape of letters, though, if you look long enough, and it is never the same word twice.'),
    boon('gift', 'xp', 'A Barrow Gift', 'An old woman tends the barrows and tells you who she thinks is buried in them. You learn more than you expected.'),
    dilemma('mound', 'The Open Mound', 'One barrow has been opened from the inside. A gravedigger will close it for a fee, or you can look in.',
      ['Pay to close it', 'paid the gravedigger'], ['Look inside', 'looked inside the barrow'], 'Whatever opened it is not inside any more.'),
  ],
  margins: [
    lore('edge', 'The Edge of the Page', 'The road runs on in colour on your left, and only in ink on your right, as if the land there were waiting to be coloured in.'),
    boon('surveyor', 'gold', 'A Surveyor\'s Purse', 'A surveyor\'s purse, dropped by the instruments. The Office pays a reward for its return.'),
    dilemma('wrong', 'The Wrong Road', 'Your map says the road goes left. The road goes right. A guide will take you the way the land really goes, for a price.',
      ['Pay the guide', 'paid the guide'], ['Trust the map', 'trusted the map'], 'The map was right yesterday.'),
  ],
  stillwater: [
    lore('sky', 'The Other Sky', 'The lake shows a sky with two moons. Overhead there is one.'),
    boon('lake', 'find', 'What the Lake Gave Back', 'Something lies at the lake\'s edge, as if the water had set it down for you.'),
    dilemma('reflection', 'The Reflection', 'Your reflection in the lake did not move when you did. A fisherman says to throw a coin and walk away.',
      ['Throw the coin', 'threw the coin'], ['Reach for it', 'reached into the lake'], 'It is smiling. You are not.'),
  ],
  shattered_peaks: [
    lore('voices', 'The Voices', 'The wind in the Peaks carries voices, as it did fifteen years ago. There are fewer of them now, and they sound less afraid.'),
    boon('nest', 'dust', 'An Eagle\'s Nest', 'An eagle\'s nest on a ledge, lined with bright things the eagle stole. Some of them are enchanted.'),
    dilemma('ledge', 'The Ledge', 'The path has fallen away, leaving a ledge a hand\'s width wide. A climber will rope you across for a fee.',
      ['Take the rope', 'took the climber\'s rope'], ['Walk the ledge', 'walked the ledge'], 'Do not look down. You will look down.'),
  ],
  threshold_watch: [
    lore('post', 'The Listening Post', 'The Wardens at the Watch take turns listening at the seal with a horn pressed to the stone. Asked what they hear, they say "Nothing", every one of them, a little too quickly.'),
    boon('lesson', 'xp', 'A Warden\'s Lesson', 'An old Warden shows you how to stand a watch without falling asleep on your feet.'),
    dilemma('knock', 'The Knock', 'Something knocks on the seal from the far side, three times, politely. The Wardens can make it stop, for a fee.',
      ['Pay the Wardens', 'paid the Wardens'], ['Knock back', 'knocked back'], 'It has been waiting a long time for an answer.'),
  ],
  unmade_country: [
    lore('hill', 'The Half-Drawn Hill', 'A hill ahead is drawn only in outline, and while you watch, someone you cannot see shades in one side of it.'),
    boon('finished', 'find', 'A Finished Thing', 'In all the unfinished land there is one thing complete: lying on the grass, waiting for you.'),
    dilemma('river', 'The Unfinished River', 'The river has no course yet; it runs a different way each minute. A boatman who knows its moods will take you over, for a price.',
      ['Pay the boatman', 'paid the boatman'], ['Wade it', 'waded the river'], 'It is deciding which way to run. It may decide through you.'),
  ],
};

// Every encounter by its id: 'any:toll', or a zone's 'marsh:stones'.
export const ENCOUNTERS = Object.fromEntries([
  ...ANYWHERE.map((e) => [`any:${e.id}`, { ...e, id: `any:${e.id}`, zone: null }]),
  ...Object.entries(BY_ZONE).flatMap(([zone, list]) => list.map((e) => [`${zone}:${e.id}`, { ...e, id: `${zone}:${e.id}`, zone }])),
]);
export const ENCOUNTER_IDS = Object.keys(ENCOUNTERS);

// The lines (tools/phase6-words.md; those marked Claude's were written while building and told to Rob).
// Told by any hero not telling the Footprints North, or once it is told (Phase 8, step 4): the encounter's words after the walkers came home.
export const LATER = {
  'any:pack': 'Someone left a pack under a tree on the way north, and came home without it. There is something worth keeping inside.',
  'wardens_ford:count': 'The Wardens at the ford still count everyone who crosses north, out of habit. These days they count everyone crossing south as well, and seem to enjoy it more.',
  'pale_road:waymarkers': 'Every waymarker on the Pale Road has a name scratched into its side, a different name on each. They are the names of people who walked north and came home. Someone has added a tick beside each one.',
  'pale_road:satchel': 'A satchel frozen into the verge, dropped by someone in a hurry. Whoever it was never came back for it.',
};

export const ROAD_TEXT = {
  notice: (n) => (n === 1 ? 'Something happened on the road.' : `${n} things happened on the road.`),
  away: (n) => (n === 1 ? 'Something happened on the road; it waits for you.' : `${n} things happened on the road; they wait for you.`),
  safe: 'On the road in {zone}, {name} {past}: {gold} gold.',
  risky: 'On the road in {zone}, {name} {past}: +{xp} XP, +{gold} gold',
  hurt: ' and was wounded.',
  // Claude's
  boon: 'On the road in {zone}, {name} found {title}, and came away with {what}.',
  waits: 'It waits until the run is over.',
  waitsArena: 'It waits until the Arena is done.',
  waitsDuel: 'It waits until the duel is over.',
  waitsDig: 'It waits until the digging is done.',
};
