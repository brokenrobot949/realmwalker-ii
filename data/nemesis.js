// The Nemesis (design doc, Activities: The Nemesis), Phase 6, step 4: every hero's one rival, met at level 5. Realmwalker's
// rules and numbers (its NEMESIS_* constants), with Rob's Phase 6 choices (CLAUDE.md): built like a hero from their name
// (js/nemesis.js), walking a level-40 class's line as their defeats climb; ten defeats, then the Reckoning (Rob, after step 4:
// ten, not fifteen). Their power keeps pace with the hero's level (Rob, after step 4: reshaped so every duel is a real choice;
// it was typical for level 5 at first, growing the same share with each defeat to 1.7 times a typical level-60 hero's at the
// last, which the hero outgrew early and which outgrew the hero late). A duel is one on one (no companion), fought on the hero's Arena power (level, gear and race). The words are Rob's
// list, tools/phase6-words.md. The rules are in js/nemesis.js.

export const NEMESIS = {
  level: 5, // met at level 5
  // their power: whatever gives a typical hero of the hero's level (js/arena.js `typicalArena`, from the gear survey `tune`
  // sets) `first` to win the first duel, sliding evenly to `last` for the duel that brings the last defeat, and `reckoning` at
  // the Reckoning; a hero with better gear than typical wins more often, one with worse less
  chances: { first: 0.85, last: 0.75, reckoning: 0.55 },
  reckoning: 10, // defeats before the Reckoning
  away: 4 * 3600, // seconds they are away licking their wounds after a defeat (not after the tenth: they stop running)
  // the duel: its challenge is their power over the hero's, between `low` and `high`; it lasts `minutes` x the challenge (at
  // least `least`) and a win pays `hours` of the best open zone's XP and gold x challenge^`steepPay`, and `finds` + the
  // challenge's whole part in finds (raised by Rob after step 4: it was an hour x challenge^1.5 and one find)
  low: 0.25,
  high: 3,
  minutes: 20,
  least: 5,
  hours: 4,
  steepPay: 1,
  finds: 2,
  // Realmwalker's success curve, as the Arena's: 70% at even power, 95% at about 1.2 times (the cap), never below 5%
  even: 0.7,
  steep: 1.675,
  min: 0.05,
  max: 0.95,
  // finishing it: three times the Reckoning's XP and gold, three finds, and their weapon
  finishTimes: 3,
  finishFinds: 3,
};

export const GIVEN = ['Corin', 'Maelis', 'Tobias', 'Wren', 'Isaura', 'Dagny', 'Felix', 'Rhoswen', 'Cato', 'Ilse', 'Jory', 'Neve', 'Oswin', 'Petra',
  'Quentin', 'Saoirse', 'Talbot', 'Una', 'Vaughn', 'Willa', 'Ambrose', 'Brielle', 'Edda', 'Leander'];
export const FAMILY = ['Vael', 'Hartley', 'Crane', 'Morrow', 'Ashby', 'Thorne', 'Kell', 'Rourke', 'Bellamy', 'Starling', 'Drew', 'Fenwick'];
export const EPITHETS = ['the Second Name', 'Who Was Nearly You', 'the Runner-Up', 'the Other Recruit', 'the Unthanked', 'Who Took the Long Way',
  'the Patient Grudge', 'Who Kept Count', 'the Better Shot', 'the Unsigned', 'Who Was Told No', 'the Last Applicant', 'the Spare', 'Who Heard It First',
  'the Uncredited', 'Who Stayed Behind', 'the Sworn Witness', 'the Footnote', 'Who Read Your Letters', 'the Echo'];

// {N} the rival's whole name, {F} their given name, {name} the hero's.
export const STORIES = [
  "{N} applied to the Wardenry the same week {name} did. There was one place. {F} has been sitting the examination again ever since, without anyone's permission.",
  "{N} was in Millbrook the day the hero's keep was granted, and was quite sure, right up until the name was read, that it would be theirs.",
  '{N} walked north with the others, then stopped, turned round, and walked home, and has never forgiven whoever made that possible.',
  "{N} sold maps of the Unmapped Vale to the survey office for ten years. Then {name}'s name went on a map, and {F}'s came off.",
  "{N} was the first Realmwalker's squire for a single summer, and has spent fifteen years deciding that {name} is the one who should have been dismissed.",
  '{N} found the Vault door open first, and went home to fetch help. By the time {F} came back, {name} was already the hero of it.',
  '{N} owes {name} a debt, and would much rather fight than pay it.',
  '{N} has read every line the Chronicle ever wrote about {name}, and has a correction for most of them.',
  '{N} was hired to follow {name} north and report back. Nobody ever asked for the report. {F} has kept following anyway.',
  "{N} took the blame for something on the Pale Road that was not {F}'s fault, and has decided, on very little evidence, whose fault it was.",
  '{N} trained at the same yard, with the same sword-master, and was the better student for nine years. Then the tenth came.',
  '{N} believes the Realm only needs one hero, and has been politely, persistently, trying to settle which.',
  '{N} was told by a fortune-teller in Millbrook that {F} would be famous. {F} is still waiting, and has noticed who is famous instead.',
  '{N} lost a bet on {name} fifteen years ago, a large one, and has been trying to win it back the hard way ever since.',
  '{N} is not sure the rivalry started with {name} at all, and has stopped thinking that matters.',
  "{N} walked into the Margins and came out a little different, and saw {name}'s face on the first finished thing there.",
];

// The trophy, finishing it: their weapon, a named Legendary in the hero's own weapon family.
export const TROPHY = { sword: "{F}'s Grudge", bow: "{F}'s Long Memory", staff: "{F}'s Last Word", dagger: "{F}'s Receipt", axe: "{F}'s Reckoning" };

// The lines (tools/phase6-words.md). {zone} where it happens, {zone2} where they fall back to, {class} a class, {time} how long.
export const RIVAL_TEXT = {
  waiting: '{N} is waiting at {zone}.',
  soon: "{F}: 'Not today, then. But soon.'",
  away: '{F} is licking their wounds: back in {time}.',
  costs: 'A lost duel costs nothing. Every win makes {F} stronger, until the Reckoning.',
  won: '{name} beats {N} at {zone}: +{xp} XP, +{gold} gold. {F} falls back to {zone2}, swearing.',
  wonLast: '{name} beats {N} at {zone}: +{xp} XP, +{gold} gold.',
  lost: '{N} beats {name} at {zone}. It costs nothing but pride.',
  becomes: '{F} has become {aclass}.',
  reckoning: '{N} has stopped running. The next duel is the Reckoning.',
  finish: "{name} ends the rivalry. {F}'s weapon is the trophy.",
  spare: '{F} kneels, and asks to ride with {name} instead.',
  finished: "{name} finishes {N}. {F}'s weapon hangs on {name}'s belt now.",
  spared: '{name} spares {N}. {F} rides with {name} from now on.',
  companion: '{N}, spared at the Reckoning. Answers {t1} and {t2}. Goes everywhere a companion goes; a rival never leaves.',
  awayWon: 'beat {F} in a duel at {zone}',
  awayLost: 'lost a duel to {F}',
  // written by Claude for what the word list did not cover (told to Rob)
  met: '{name} met a rival at {zone}: {N}.',
  start: '{name} squares up to {N} at {zone}.',
  reckoningWon: '{N} is beaten at last, on their knees at {zone}. What happens to {F} now is up to {name}.',
  choose: 'The Reckoning is won. Finish it, or spare them?',
  waits: 'It waits until the run is over.',
  waitsArena: 'It waits until the Arena is done.',
};
