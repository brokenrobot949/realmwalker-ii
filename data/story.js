// The Chronicle's words (design doc, Story: How it is told). The simulation only says what happened; these
// lines tell it. Each zone's own lines (arriving, story moments) are in data/zones.js.
// Placeholders: {name} the hero, {zone} and {from} zones, {level}, {item} and {old} pieces ({it}: it or them),
// {gold}, {count}; {cls}, {a} (the class with "a" or "an"), {options} and {answers} for classes; in runs, {run} the run, {room} a room ({inRoom}: in it, or at it for a chapter's outdoor places),
// {boss} the boss as it may be told (veiled until beaten), {xp}, {renown}, {hours}.
// The story's first chapter (Mira calling the hero in) belongs to the campaign; this only sets the scene.

export const LINES = {
  // the first lines of every hero's Chronicle
  begin: [
    'Fifteen years after the Hollow Choir was broken, {name} came to the Old Realm with {kit} and not much else.',
    'The Wardens watch every road now, and Warden-Commander Mira Ashcombe pays for anyone willing to help them. The work starts in the fields.',
  ],
  questStart: '{name} set out to quest in {zone}.',
  questAgain: '{name} took up the work in {zone} again.',
  sessionEnd: 'After eight hours in {zone}, {name} made camp and waited for word.',
  moveOn: 'At level {level}, {zone} opened to {name}, who broke camp in {from} and took the road there.',
  levelUp: [
    '{name} reached level {level}.',
    '{name} reached level {level}, and walked a little taller for it.',
    '{name} reached level {level}. The Wardens on the road nodded as they passed.',
    '{name} reached level {level}, and slept well that night.',
  ],
  // a level that opens a zone the hero is not moved to (they were sent to an older zone by hand, or it was the
  // Ossuary)
  zoneOpens: 'At level {level}, {zone} opened to {name}.',
  worn: '{name} found {item} in {zone} and put {it} on.',
  wornOver: '{name} found {item} in {zone} and put {it} on in place of {old}.',
  bagged: '{name} found {item} in {zone}, and kept {it} in the bag.',
  // dust and the enchanter (Phase 5, step 2)
  salvaged: '{name} found {item} in {zone}, and salvaged {it} for {dust} dust.',
  salvagedFull: 'The bag was full: {item} was salvaged for {dust} dust.',
  salvage: '{name} salvaged {item} for {dust} dust.',
  salvageMany: '{name} salvaged {count} pieces from the bag for {dust} dust.',
  treasureDust: "Among the coins, a pouch of enchanter's dust ({dust}).",
  enchant: "The enchanter bound {prop} into {name}'s {item} ({dust} dust).",
  // the town (Phase 5, step 3)
  buy: 'Bought: {item} ({gold} gold).',
  upgrade: 'The smith took {item} to +{up} ({gold} gold).',
  reforge: 'Reforged: the {piece} is {rarity} now ({gold} gold).',
  craft: 'The smith made {name} {item}, better than any they had found ({gold} gold, {dust} dust).', // js/craft.js
  craftShort: 'The smith made {name} {item}, but it fell short of the best they had found ({gold} gold, {dust} dust).',
  drink: 'Before setting out, {name} drank {drink} ({does}).',
  // sealed finds (Phase 5, step 4): a find better than what is worn goes on sealed, and opening it is how you see it
  sealed: {
    bundle: 'Found: a bundle, tied with twine. {name} keeps it for you to open.',
    chest: 'A small chest by the fallen foe. {name} carries it out unopened.',
    coffer: "A coffer, sealed and stamped. Whatever is inside, it's heavy.",
  },
  unwrap: '{name} unwraps it: {item}.',
  unwrapBright: 'Light spills out of it: {item}.',
  // a set piece (Phase 5, step 5): opened, and kept in the bag when it does not beat what is worn
  unwrapSet: 'Light spills out of it: {item}, a piece of the {set} set. The enchanter can draw its sigil.',
  unwrapSetDrawn: 'Light spills out of it: {item}, a piece of the {set} set.', // its sigil already in the Sigil Book (the Sigils)
  // the Sigils (tools/sigils-plan.md): the enchanter draws a set piece's sigil into the Sigil Book
  sigil: '{name} had the enchanter draw the sigil from {piece}: the {set} {slot} sigil ({count} of 4 drawn).',
  setBagged: "From {boss}'s hoard: {a}{piece} ({rarity}, set piece). {name} kept {it} in the bag.",
  // the classes (Phase 4, step 2): the fork reached, and the choice made (both highlights)
  paths: 'The road forks at level {level}: {name} may become {options}. The choice waits until you make it.',
  evolve: '{name} became {a}, and answers {answers} in runs from now on.',
  refit: 'What {name} wore was refitted for {a}: {what}.',
  // what the player does by hand
  wear: '{name} put on {item}.',
  sell: '{name} sold {item} for {gold} gold.',
  sellMany: '{name} sold {count} pieces from the bag for {gold} gold.',
};

// Runs in stages (Phase 3). An unbeaten boss is only ever told by its veil ("whatever waits in the bell tower").
export const RUN = {
  start: '{name} went into {run}{how}.',
  raidStart: '{name} set out on a raid: {run}{how}.',
  fight: '{name} fought through {room}.',
  trap: '{name} got past {room}.',
  foundIn: '{name} found {item} {inRoom} and put {it} on.',
  foundInOver: '{name} found {item} {inRoom} and put {it} on in place of {old}.',
  baggedIn: '{name} found {item} {inRoom}, and kept {it} in the bag.',
  salvagedIn: '{name} found {item} {inRoom}, and salvaged {it} for {dust} dust.',
  shrine: 'At {room}, {name} was offered {a} or {b}, and took {blessing}.',
  luckSaved: 'In {room} it went wrong, and Halfling luck put it right.',
  luckFailed: 'In {room} it went wrong, and not even Halfling luck could save it.',
  cleared: '{name} beat {boss} and cleared {run}: {xp} XP, {gold} gold and {renown} renown.',
  clearedFirst: '{name} beat {boss} and cleared {run} for the first time: {xp} XP, {gold} gold and {renown} renown.',
  fellBoss: '{name} fell to {boss}, and came out of {run} with what was banked.',
  fellRoom: '{name} came to grief in {room}, and came out of {run} with what was banked.',
  hurtOne: '{name} came out hurt: one injury.',
  hurtTwo: '{name} came out badly hurt: two injuries, and must rest.',
  restForced: 'Badly hurt, {name} rested for {hours} to heal.',
  rest: '{name} rested for {hours} to heal.',
  healedAll: '{name} rested and is whole again.',
  healedOne: '{name} rested, and one injury healed.',
  questOn: '{name} went back to the work in {zone}.',
  // the temple in Millbrook
  tithe: '{name} paid the temple {gold} gold, and the priests healed every wound at once.',
  halve: "{name} paid the temple {gold} gold, and the priests' care cut {hours} from the rest.",
};
// The campaign (step 4). A chapter's own scenes are its rooms' lines (data/campaign.js); these tell the rest.
// {chapter} is "Chapter 3, The Stride in the Archive", {n} its number, {with} who travels with the hero.
export const CHAPTER = {
  start: '{chapter}: {name} set out{with}{how}.',
  cleared: '{name} beat {boss}, and chapter {n} is told: {xp} XP, {gold} gold and {renown} renown.',
  fellBoss: '{name} fell to {boss}, and came back from chapter {n} with what was banked. It can be tried again.',
  fellRoom: '{name} came to grief {inRoom}, and came back from chapter {n} with what was banked. It can be tried again.',
  // the chapter's last word, kept in the Chronicle: "Mira said: '...'"
  lastWord: '{who} said: "{line}"',
};

// The Forgotten Beyond (step 5). {room} is the place, {places} how many were crossed ("9 places"), {span} how long the
// expedition was ("2 hours 15 minutes"), {odds} the Mythic chance it had reached.
export const BEYOND_LINES = {
  start: '{name} set out into the Forgotten Beyond. Nobody can say for how long.',
  fight: '{name} fought across {room}.',
  trap: '{name} found a way over {room}.',
  back: '{name} came back whole from the Forgotten Beyond after {span} and {places}: {xp} XP, {gold} gold and {renown} renown.',
  mythic: '{name} came back from the Forgotten Beyond carrying {item}, a weapon that exists nowhere else in the realm.',
  // from Phase 5, step 4 the Mythic weapon comes sealed, like every find that goes on
  mythicSealed: '{name} came back from the Forgotten Beyond carrying a coffer, sealed and stamped: inside is a weapon that exists nowhere else in the realm.',
  noMythic: 'Nothing Mythic came back with {name} this time; the chance had reached {odds}.',
  fell: '{name} came to grief at {room}, and came back from the Forgotten Beyond with what was banked and nothing Mythic.',
};

// How the hero went in, after the run's name: Steady says nothing.
export const APPROACH_HOW = { cautious: ', taking it carefully', steady: '', bold: ', pressing hard' };
// What the blessings are called in a line.
export const BLESSING_NAMES = { mending: 'the blessing of mending', fortune: 'the blessing of fortune', wisdom: 'the blessing of wisdom' };
// What each blessing does, for the run card and the scene.
export const BLESSING_TEXT = { mending: 'half the injury chance', fortune: 'one more piece from the boss', wisdom: 'a quarter more XP and gold' };

// The Adventurers' Guild (Phase 4, step 3): hiring, who goes along, bond ranks reached (rank 3 and 5 are highlights), and
// the moves of rank 5 as they happen. {c} is the companion's short name, {full} their whole name.
export const GUILD_LINES = {
  hireFree: "{name} signed {full} at the Adventurers' Guild. The first hire costs nothing.",
  hire: "{name} hired {full} at the Adventurers' Guild for {gold} gold.",
  along: '{c} goes with {name} now.',
  bond: "{c}'s bond with {name} reached rank {rank}{what}.",
  stronger: ': {effect} from now on',
  moveNow: ': {c} has a move of their own now, {move}',
  // the moves, as they happen
  osric: "Last Rites: Osric said the rites over the fallen and tended {name}'s old wound, and it healed.",
  sable: "Ashfire: Sable's fire finished {boss}, and the hoard paid a quarter more.",
  durra: 'Breach: Durra broke through {room}, and it paid twice over.',
  garrick: 'Shield Wall: Garrick took the blow meant for {name}. No second wound.',
  liesl: 'Unseal: Liesl broke the last ward on the hoard, and found one more piece.',
  tamsin: 'Keen Eye: Tamsin spotted a second cache in {room}.',
  rusk: 'Drag Clear: Rusk dragged {name} out before the blow landed.',
  nell: "Poultice: Nell's poultice will have {name} on their feet in half the time.",
};

// The skill trees (Phase 4, step 4): a version picked at a branch's fork, a move or capstone learned (highlights), the
// temple unbinding them all, and the class moves as they happen in a run. {skill} is the skill's name, {move} the move's.
export const SKILL_LINES = {
  fork: '{name} trained {skill} past its fork and took {version}.',
  move: '{name} learned {skill}, a move of their own: {text}',
  capstone: '{name} mastered {skill}: {text}',
  respec: "The temple's priests unbound {name}'s training for {gold} gold. {points} points wait to be spent again.",
  // the moves, as they happen
  rerollSaved: '{move}: {name} tried {room} again and came through.',
  rerollFailed: '{move}: {name} tried {room} again, and fell short.',
  pactFailed: '{move}: the pact was called in at {room}, and it took its price.',
  vanish: 'Vanish: {name} was gone before the trap {inRoom} could bite.',
  grab_and_run: 'Grab and Run: {name} came away with {xp} XP and {gold} gold all the same.',
  infernal_contract: 'Infernal Contract: the pact paid {xp} XP and {gold} gold for the run that failed.',
  raise_the_fallen: 'Raise the Fallen: the dead of the last fight rose to follow {name} into {room}.',
  healing_prayer: "Healing Prayer: {name}'s rest will take {hours} less.",
  cache: 'Hidden Cache: {name} found {item} hidden {inRoom}, where nobody else would look.',
};

// "While you were away": what the card says when little happened.
export const AWAY = {
  // a run told in one line: "The Drowned Chapel: cleared the flooded porch, the nave and the crypt, then fell to
  // whatever waits in the bell tower."
  runCleared: '{run}: cleared {rooms}, then beat {boss}.',
  runFell: '{run}: cleared {rooms}, then fell to {boss}.',
  runFellIn: '{run}: cleared {rooms}, then came to grief in {room}.',
  runFellFirst: '{run}: came to grief in {room}.',
  runFellFirstBoss: '{run}: fell to {boss}.',
  // a run still under way when the player comes back
  runOn: '{run}: through {rooms} so far, and now in {room}.',
  runOnFirst: '{run}: now in {room}.',
  // the Forgotten Beyond, told by how far the hero got, never by how far the expedition would have gone
  beyondBack: '{run}: {places} crossed in {span}, and back whole{mythic}.',
  beyondMythic: ', carrying {item}',
  beyondSealed: ', carrying a coffer with a Mythic weapon inside, still sealed',
  beyondNone: ', with nothing Mythic this time',
  beyondFell: '{run}: {places} crossed, then came to grief at {room}.',
  beyondFellFirst: '{run}: came to grief at {room}, the first place out.',
  beyondOn: '{run}: {places} crossed so far, and now at {room}.',
  beyondOnFirst: '{run}: now at {room}, the first place out.',
  levelsOne: 'Reached level {level}.',
  levelsMany: 'Rose from level {from} to level {level}.',
  // a fork reached while away and not yet chosen: the choice waits for the player
  choice: 'At level {level} the road forks: {name} may become {options}. Choose on the Hero tab or the Map.',
  quiet: '{name} kept to the work in {zone}. Nothing much happened, which on the Wardens\' roads counts as a good day.',
  camped: '{name} has been at camp in {zone} since the session ended, waiting for word.',
};
