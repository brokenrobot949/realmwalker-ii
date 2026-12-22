// Treasure maps (tools/vows-errands-maps-plan.md, part three): the fifteen treasures, one buried in each questing zone, and every
// riddle and line. Step 2 holds the words, for Rob to read (tools/errands-maps-words.md), and the looks, for the sprite lab's
// Treasures page; step 4 put maps in the game (js/treasure.js has the rules).
//
//   TREASURES  `zone`; `kind`: 'look' (a piece any hero may wear free once it is in the Cabinet: its `slot` and LPC `layers`, drawn as
//              data/items.js's are) or 'keepsake' (looked at and read, drawn by js/ui/treasure-px.js); its `story`
//   RIDDLES    six for each zone, vague to plain. A map has four pieces and uses four of them, in this order: one of the first two,
//              the third, the fourth, one of the last two. None says its zone's name.

const L = (def, color, more) => ({ def, color, ...more });
const DRAPE = { standIn: { run: 'walk', combat_idle: 'stand' } };

// The spade a hero digs with (LPC draws it walking and thrusting only).
export const SPADE = L('tool_shovel', 'steel');

export const TREASURES = [
  { id: 'first_contract', zone: 'millbrook', kind: 'keepsake', name: 'The First Contract',
    story: 'A scrap of paper, folded very small. "Rats in the granary. Five coppers. Bring your own stick." The miller signed it, and under that, in a hand nobody had any reason to know yet, so did the first Realmwalker. On the back somebody has worked out how many rats it takes to buy a sword. It\'s a lot of rats.' },
  { id: 'thinking_hat', zone: 'thornwood', kind: 'look', slot: 'helm', name: 'Aldric\'s Thinking Hat',
    layers: [L('hat_magic_large', 'brown')],
    story: 'Aldric Vane buried it himself, in a biscuit tin, behind his own cottage. The note inside says he had worn it for thirty years and all his best thoughts had come to him in it. Lately, he adds, they had started coming when he wasn\'t wearing it, and from the direction of the hat.' },
  { id: 'ferrymans_hat', zone: 'wardens_ford', kind: 'look', slot: 'helm', name: 'The Ferryman\'s Best Hat',
    layers: [L('hat_tricorne_captain', 'navy'), L('hat_tricorne_captain_trim', 'silver')],
    story: 'The old ferryman kept it for crossings he didn\'t expect to come back from. He wore it once, to row the first Realmwalker over on the morning the north road was closed. They both came back. He was tipped a gold piece and never wore the hat again, in case that used it up. The gold piece is still in the lining.' },
  { id: 'noon_whistle', zone: 'cragside', kind: 'keepsake', name: 'The Noon Whistle',
    story: 'A brass whistle, blown every noon to stop work in the lower cut. In the first week something further down learned to whistle back. In the second week it whistled first. The foreman thought it over, buried the whistle under a good deal of rock, and moved dinner to one o\'clock.' },
  { id: 'good_spoon', zone: 'marsh', kind: 'keepsake', name: 'The Hag\'s Good Spoon',
    story: 'Silver, with a heron on the handle. Everyone sensible pays the bog hag\'s toll and hurries on. The first Realmwalker sat down at her table, ate what was put in front of them, and asked for more. She gave them the spoon to keep. There\'s a bite out of it, and it wasn\'t a person who bit it.' },
  { id: 'unsung_cloak', zone: 'emberfall', kind: 'look', slot: 'cloak', name: 'The Unsung Cloak',
    layers: [L('cape_tattered', 'maroon', DRAPE), L('neck_capetie', 'maroon')],
    story: 'A singer of the Hollow Choir wore it on the night the great hymn was to be finished. They came to the last word, thought about it, and shut their mouth. Then they walked out into the ash and buried the cloak. The hymn has stopped at that word ever since. Nobody knows who to thank.' },
  { id: 'borrowed_crown', zone: 'gilded_ossuary', kind: 'look', slot: 'helm', name: 'The Borrowed Crown',
    layers: [L('hat_formal_tiara', 'tiara_gold')],
    story: 'It has been taken by divers, by thieves and by one bishop. All of them were found wearing it a day later, and none could remember putting it on. Everybody gave it back, and everybody felt better. There\'s a label tied inside, in a very old hand: "Please return to any king."' },
  { id: 'carters_cap', zone: 'pale_road', kind: 'look', slot: 'helm', name: 'The Salt Carter\'s Cap',
    layers: [L('hat_holiday_christmas', 'bluegray'), L('hat_holiday_santa', 'white')],
    story: 'A salt carter\'s mother knitted it large, so that he would grow into it. He was forty-one. He lent it to the first Realmwalker at the last shelter before the snow, and walked home with a bucket on his head. He lived to a great age, and never wrote a letter that didn\'t ask after the cap.' },
  { id: 'patient_kettle', zone: 'hollowpine', kind: 'keepsake', name: 'The Patient Kettle',
    story: 'It was hanging in a hollow pine, over a fire that had been out for years. Under the lid is a note: "Whoever finds this, put it on. I\'m nearly home." Trappers have carried it off twice. Both times it was back in its tree by morning, with fresh water in it.' },
  { id: 'gatekeepers_helm', zone: 'rime_barrows', kind: 'look', slot: 'helm', name: 'The Gatekeeper\'s Helm',
    layers: [L('hat_helmet_legion', 'bronze', { hideHair: true }), L('hat_accessory_plumage_centurion', 'red', { color2: 'maroon' })],
    story: 'Every barrow was sealed from outside, bar one. That door had to be shut from within, or it wouldn\'t hold, so the captain of the burial guard went in last and pulled it to. This is her helm. It lay outside on the step, where she had left it for whoever had the next watch. The crest has been brushed.' },
  { id: 'last_chalk', zone: 'margins', kind: 'keepsake', name: 'The Last of the Chalk',
    story: 'A stub of white chalk in a tin. The first surveyors drew a line with it at the edge of everything they knew, wrote "Here we stop", and went to bed. By morning the line had moved four paces on, and the chalk was shorter. They left it where it was, in case the land wanted to finish.' },
  { id: 'stargazers_hat', zone: 'stillwater', kind: 'look', slot: 'helm', name: 'The Stargazer\'s Hat',
    layers: [L('hat_magic_celestial_moon', 'navy'), L('hat_magic_celestial_moon_trim', 'yellow')],
    story: 'Its owner mapped the stars by looking down, since the lake holds them so much stiller than the sky does. Every night she counted one more in the water than there was overhead. In the end she waded out to ask it what it wanted. The hat floated back at dawn, quite dry, with a new star on it.' },
  { id: 'seventh_candle', zone: 'shattered_peaks', kind: 'keepsake', name: 'The Seventh Candle',
    story: 'The first Realmwalker carried seven candles up to the seal and burned six on the climb. The seventh was for the way down. But by then the thing was done, and the sun was coming up, and nobody needed it. The wick is as white as the day it was dipped.' },
  { id: 'first_harness', zone: 'threshold_watch', kind: 'look', slot: 'armour', name: 'The First Watch\'s Harness',
    layers: [L('torso_clothes_longsleeve', 'navy'), L('legs_pants', 'navy'), L('torso_armour_legion', 'brass'), L('shoulders_legion', 'brass')],
    story: 'When the seal was new, one Warden stood in front of it for forty days, because nobody had thought of shifts yet. This is what they wore. There are forty scratches on the inside of the breastplate, and under them, in smaller letters: "Relieved. Slept. It held."' },
  { id: 'pencil_stub', zone: 'unmade_country', kind: 'keepsake', name: 'An Inch of Pencil',
    story: 'Sharpened with a knife, and chewed at one end. Everything you can see from here was drawn with the rest of it. Whoever was holding it stopped halfway along a hill, put it down, and went to see about something to eat. The hill is still waiting. It has been very good about it.' },
];
export const TREASURE_BY_ID = Object.fromEntries(TREASURES.map((t) => [t.id, t]));
export const TREASURE_IN = Object.fromEntries(TREASURES.map((t) => [t.zone, t]));

export const RIDDLES = {
  millbrook: [
    'Start where everyone starts.',
    'After all that walking, it\'s closer to home than you\'d like.',
    'Somebody here is paid by the rat.',
    'They leave a share out for a neighbour nobody has met.',
    'Count the bell. When it gets the hour wrong, you\'re near enough.',
    'Find the old stone in the barley with a chalk arrow on it. Dig where it isn\'t pointing.',
  ],
  thornwood: [
    'Go in. Getting out is a separate matter.',
    'It\'s green, and it\'s nearer than it was a minute ago.',
    'Don\'t look back twice. The path minds.',
    'You\'ll lose a button here to something very small.',
    'A scholar lived here with his books. He\'s gone, and the step\'s still swept.',
    'Behind the hermit\'s cottage, in what he called a vegetable patch.',
  ],
  wardens_ford: [
    'Listen for water, and for somebody counting.',
    'You\'ll get your boots wet, or you\'ll pay.',
    'Everyone who goes north is written down. Nobody asks about south.',
    'The cart tracks stop halfway. So did the carts.',
    'There\'s a stone with flowers on it, and the flowers are fresh.',
    'By the ferryman\'s post, on the bank where he never waits.',
  ],
  cragside: [
    'Down, for once, instead of north.',
    'Keep your voice low. It isn\'t about manners.',
    'They took out too much stone, and something noticed.',
    'Something here will do you a favour for hard cheese. A small favour.',
    'Shout, and you\'ll be answered half a tone flat.',
    'Below the switchback, where the ore cart rolled uphill.',
  ],
  marsh: [
    'Go where the ground has changed its mind.',
    'Bring spare stockings.',
    'Your footprints are there already. Follow the ones you haven\'t made yet.',
    'If a light offers to show you the way, thank it and go the other way.',
    'A lady will ask you to supper. Dig behind her chair.',
    'They silenced the bell under the water. Dig where you can still hear it.',
  ],
  emberfall: [
    'It\'s warm there, and it shouldn\'t be.',
    'Nobody has lived here for years, and it isn\'t quiet.',
    'Brush your boots when you leave, or you\'ll take somebody with you.',
    'There\'s a song here with a word missing.',
    'The candles in that room burned down long ago. Nobody has told the wax.',
    'In the archive that fell in, under the coat that saved the book.',
  ],
  gilded_ossuary: [
    'Down, and then one step further than you counted.',
    'Bring a towel, and a clear conscience.',
    'They were buried with all of it, and they\'ve kept count.',
    'Take a ring today, and tomorrow it\'s back on its finger.',
    'The coins look close enough to touch. Dig beside the ones that don\'t.',
    'One king pushed his own lid aside. Dig where he was looking.',
  ],
  pale_road: [
    'It\'s cold, and somebody was here before you.',
    'Walk north until your nose stops complaining.',
    'It\'s further going than it is coming back. Ask anyone who carts salt.',
    'Sign the book in the shelter. Don\'t read the last three names.',
    'A mitten is waiting on a milestone, and it isn\'t your size.',
    'A door stands open in the ice. Forty paces back from it, and don\'t look in.',
  ],
  hollowpine: [
    'Quiet, please. It\'s listening.',
    'The snow stops at the edge, as if somebody had asked it to.',
    'You\'ll hear your own feet, and then you\'ll hear them again.',
    'People sleep inside the trees here. Knock first.',
    'There\'s a chandelier hung across the path. Go round, and mind who made it.',
    'Somebody set stones in a ring and swept it clean. Dig in the middle, and be quick.',
  ],
  rime_barrows: [
    'They\'re asleep. Most of them.',
    'Everywhere else the cold comes down. Here it comes up.',
    'Count the hills. Count them again. Pick one.',
    'Every door was shut from the outside, bar one.',
    'The frost grows in feathers, and they all point the same way.',
    'The robbers came out of the oldest one in a hurry. Dig where they dropped the spade.',
  ],
  margins: [
    'You won\'t find it on a map. That\'s rather the point of it.',
    'Go to where somebody gave up.',
    'If the hill has gone, wait. It does that.',
    'Set a stake at noon, and measure again at dusk.',
    'The dogs here won\'t cross a chalk line. Stand on the far side of one.',
    'Look for the sign that says "Hill (moved)". Dig where it was moved from.',
  ],
  stillwater: [
    'Mind your step. The sky\'s on the floor.',
    'Somebody there looks just like you, and is running late.',
    'The birds keep landing on trees that aren\'t there.',
    'Lanterns come down the water with strangers\' names on them.',
    'It was forty fathoms deep on Tuesday. Don\'t dig there. Dig beside it.',
    'The village on the far shore keeps moving. Dig where it stood yesterday.',
  ],
  shattered_peaks: [
    'Up. When you run out of up, there\'s more.',
    'Hold on to your hat, and then to everything else.',
    'The wind has voices in it. One of them hums.',
    'The stones are stacked a mile apart, and they all lean one way.',
    'Somebody keeps leaving candles, and nobody lights them.',
    'At the old shrine on the summit, on the side out of the wind.',
  ],
  threshold_watch: [
    'They\'re expecting you. They\'re expecting everyone.',
    'Go where people are paid to hear nothing.',
    'It\'s written in the book every hour, and it\'s always the same word.',
    'Whoever mended that wall did lovely work. Nobody has owned up to it.',
    'A fifth hand is dealt at the card table. Dig under that chair, and leave the cards alone.',
    'When the torches lean, see where they\'re pointing. Take three steps back from it.',
  ],
  unmade_country: [
    'Go on until there isn\'t any more.',
    'It\'ll be there by the time you arrive.',
    'The fire here hasn\'t decided what colour to be.',
    'There\'s a river that goes whichever way you didn\'t.',
    'They built an inn and forgot the door. Dig where the door should be.',
    'Find the hill that\'s only an outline. Dig on the side nobody has shaded in.',
  ],
};

export const MAP_TEXT = {
  title: 'A torn map',
  pieces: '{n} of 4 pieces. {left} places it could be.',
  whole: 'All four pieces. It\'s {zone}.',
  only: '{n} of 4 pieces, and only one place left. It\'s {zone}.',
  closed: 'opens at level {n}',
  waits: 'The digging waits until {first} is back.',
  enough: 'Somebody is already after the last piece.',
  dig: 'Dig here',
  chance: '1 in {n}',
  digAsk: '{first} goes to {zone} and digs for half an hour, then goes back to questing. If it\'s the wrong place, it\'s crossed off the map.',
  digging: 'Digging in {zone}',
  passed: '{hero} left half a map behind. {first} can finish it.',
  // a new piece
  piece: 'Another piece of the map: "{riddle}"',
  first: 'A corner torn off a map. Three more like it are out there somewhere: "{riddle}"',
  // the wrong place: one of these, then the place crossed off
  wrong: [
    '{first} dug a very good hole in {zone}. There was nothing in it but the bottom.',
    '{first} dug in {zone} and found a boot. It wasn\'t treasure. It wasn\'t even a pair.',
    '{first} dug in {zone} for half an hour, then turned the map the other way up.',
    '{first} dug in {zone}, struck something hard, and got very excited about a rock.',
  ],
  crossed: 'It isn\'t {zone}. That leaves {left}.',
  found: '{first} dug in {zone} and struck wood. In the box: {treasure}.',
  cache: '{first} dug in {zone} and found somebody\'s savings: +{gold} gold and +{dust} dust. The somebody had plainly given up on them.',
  lookNote: 'Any hero of yours may wear it, free, from now on.',
  keepNote: 'It has gone into the Cabinet.',
  free: 'From the Cabinet: free to show.',
  cabinet: 'The Cabinet',
  cabinetIntro: 'Things your heroes have dug up. They belong to all of them, and to the ones who come after.',
  empty: 'Still buried somewhere in {region}.',
  by: 'Dug up by {hero}, level {n}.',
  achievements: [['X Marks It', 'the Digger', 'Dig up a treasure.'], ['The Full Cabinet', 'the Keeper of Lost Things', 'Dig up all fifteen treasures.']],
};

// Every layer the sprite tool must prepare: [ref, where it is used, its animations when not all of them].
export const treasureRefs = () => [
  ...TREASURES.filter((t) => t.layers).flatMap((t) => t.layers.map((ref) => [ref, `treasure ${t.name}`])),
  [SPADE, 'the spade a hero digs with', ['walk', 'thrust']],
];
