// Achievements and titles (Phase 7, step 4; tools/phase7-words.md, read by Rob): 37 achievements, and twelve for the vows (data/vows.js), earned across every hero of the
// save and kept for ever, each with a title. Titles, achievements and the Bestiary are honours only: none makes a hero stronger
// (Rob's choice 20). How far each has come is counted in js/honours.js (`COUNTS`), by its `of`.
//
//   name, takes   the achievement, and what it takes in words
//   title         the title it earns, worn after the name ("Brynn, the Magpie")
//   of, need      what is counted and how much of it is needed
//   unit          how the count reads while it is not earned yet: "41 of 50 dungeons"

import { VOWS } from './vows.js';
import { TREASURES, MAP_TEXT } from './treasures.js';

const a = (id, name, takes, title, of, need, unit) => ({ id, name, takes, title, of, need, unit });

export const ACHIEVEMENTS = [
  a('first_door', 'First Door', 'Clear 10 dungeons', 'the Door-Opener', 'dungeons', 10, 'dungeons'),
  a('deep_roads', 'Deep Roads', 'Clear 50 dungeons', 'the Deep-Goer', 'dungeons', 50, 'dungeons'),
  a('no_dark_left', 'No Dark Left', 'Clear 200 dungeons', 'the Lamp in the Dark', 'dungeons', 200, 'dungeons'),
  a('under_the_banner', 'Under the Banner', 'Clear 5 raids', 'the Banner-Bearer', 'raids', 5, 'raids'),
  a('siege_breaker', 'Siege-Breaker', 'Clear 25 raids', 'the Siege-Breaker', 'raids', 25, 'raids'),
  a('host_of_one', 'A Host of One', 'Clear 100 raids', 'the Host of One', 'raids', 100, 'raids'),
  a('crowds_favourite', "The Crowd's Favourite", 'Win 50 Arena fights', "the Crowd's Darling", 'arenaWins', 50, 'wins'),
  a('sand_in_the_boots', 'Sand in the Boots', 'Win 250 Arena fights', 'the Sand-Sworn', 'arenaWins', 250, 'wins'),
  a('thousand_bouts', 'A Thousand Bouts', 'Win 1,000 Arena fights', 'the Unbowed', 'arenaWins', 1000, 'wins'),
  a('well_paid', 'Well Paid', 'Earn 250,000 gold', 'the Well-Paid', 'gold', 250_000, 'gold'),
  a('gold_to_spare', 'Gold to Spare', 'Earn 5,000,000 gold', 'the Gold-Handed', 'gold', 5_000_000, 'gold'),
  a('magpie', 'Magpie', 'Find 250 pieces', 'the Magpie', 'found', 250, 'pieces'),
  a('the_hoard', 'The Hoard', 'Find 2,000 pieces', 'the Hoard-Keeper', 'found', 2000, 'pieces'),
  a('patched', 'Patched', 'Be injured 50 times', 'the Patched', 'hurt', 50, 'injuries'),
  a('held_together', 'Held Together', 'Be injured 200 times', 'the Held-Together', 'hurt', 200, 'injuries'),
  a('long_sleeper', 'Long Sleeper', 'Rest 100 times', 'the Well-Rested', 'rests', 100, 'rests'),
  a('first_telling', 'The First Telling', 'Tell 10 chapters', 'the Storyteller', 'chapters', 10, 'chapters'),
  a('old_tale', 'An Old Tale', 'Tell 50 chapters', 'the Teller of Old Tales', 'chapters', 50, 'chapters'),
  a('long_learning', 'Long Learning', 'Earn 10,000,000 XP', 'the Long-Learned', 'xp', 10_000_000, 'XP'),
  a('out_of_the_beyond', 'Out of the Beyond', 'Come back from the Forgotten Beyond with a Mythic weapon', 'the One Who Came Back', 'mythic', 1, 'Mythic weapons'),
  a('far_walk', 'The Far Walk', 'Come back whole from 24 places in the Forgotten Beyond', 'the Far-Walker', 'longest', 24, 'places'),
  a('something_stilled', 'Something Stilled', 'Fell a World Boss', 'the Stiller', 'felled', 1, 'World Bosses'),
  a('top_of_the_ladder', 'The Top of the Ladder', 'Fell every rung of the ladder', "the Ladder's End", 'rungs', 11, 'rungs'),
  a('every_road', 'Every Road', 'Choose all eighteen classes past the first, across heroes', 'the Many-Pathed', 'classes', 18, 'classes'),
  a('every_tale', 'Every Tale', 'Tell every story arc', 'the Keeper of Tales', 'arcs', 6, 'stories'),
  a('last_word', 'The Last Word', 'Finish a rival', 'the Last Word', 'finished', 1, 'rivals'),
  a('open_hand', 'The Open Hand', 'Spare a rival', 'the Open Hand', 'spared', 1, 'rivals'),
  a('matched', 'Matched', 'Carry all four sigils of one set', 'the Matched', 'matched', 4, 'sigils carried'),
  a('thrice_ascended', 'Thrice Ascended', 'Clear an Ascended III', 'the Thrice-Ascended', 'ascended', 3, 'tiers'),
  a('true_friend', 'True Friend', 'Bring a companion to bond rank 5', 'the True Friend', 'friend', 5, 'bond ranks'),
  a('full_guild', 'The Full Guild', 'Hire all eight companions', 'the Guildmaster', 'hired', 8, 'companions'),
  a('road_wise', 'Road-Wise', 'Meet every encounter', 'the Road-Wise', 'encounters', 57, 'encounters'),
  a('the_builder', 'The Builder', 'Raise every building of the keep to level 10', 'the Builder', 'buildings', 7, 'buildings'),
  a('second_life', 'A Second Life', 'Retire a hero', 'the Returned', 'retired', 1, 'heroes'),
  a('many_lives', 'Many Lives', 'Retire five heroes', 'the Many-Lived', 'retired', 5, 'heroes'),
  a('long_line', 'A Long Line', 'Retire ten heroes', 'the Long Line', 'retired', 10, 'heroes'),
  a('every_page', 'Every Page', 'Fill the Bestiary', 'the Realm-Read', 'page', 100, '% recorded'),
  ...VOWS.map((v) => a(`vow_${v.id}`, `The Vow of ${v.name}`, `Keep the Vow of ${v.name}`, v.title, `vow_${v.id}`, 1, 'vows kept')),
  a('every_word_kept', 'Every Word Kept', 'Keep all eleven vows, across heroes', 'the Oathkeeper', 'vows', VOWS.length, 'vows kept'),
  // treasure maps (data/treasures.js)
  a('x_marks_it', MAP_TEXT.achievements[0][0], 'Dig up a treasure', MAP_TEXT.achievements[0][1], 'treasures', 1, 'treasures'),
  a('full_cabinet', MAP_TEXT.achievements[1][0], 'Dig up all fifteen treasures', MAP_TEXT.achievements[1][1], 'treasures', TREASURES.length, 'treasures'),
];
export const ACHIEVEMENT_IDS = ACHIEVEMENTS.map((x) => x.id);
export const ACHIEVEMENT_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((x) => [x.id, x]));

// The drop-down under an achievement made of named parts (`partsOf` in js/honours.js): what is done, and what is still to do. A rung of
// the ladder not felled is only its place, and a treasure not dug up only its region, as in the Bestiary and the Cabinet.
export const PART_TEXT = {
  open: "What's done and what's left",
  done: 'Done',
  left: 'Still to do',
  by: 'by {name}',
  evolve: 'from {from}, at level {n}',
  telling: '{name} is telling it: {n} of {all} chapters',
  rung: 'Rung {n}',
  rungDone: 'rung {n}',
  rungLeft: 'in {zone}',
  anywhere: 'Anywhere on the road',
  met: '{n} of {all} met',
  level: 'level {n} of {all}',
  filled: '{n} of {all}',
  holding: '{name} is keeping it',
  buried: '{n} still buried',
  closest: 'Closest: the {set} set.',
  sigil: '{slot} sigil',
  sigilDrawn: 'drawn, not carried',
  sigilNot: 'not drawn yet',
};

export const TITLE_TEXT = {
  earned: 'Achievement: {achievement}. {name} may now be called {title}.', // the Chronicle, a highlight under a laurel
  renown: 'People have started calling {name} {title}.',
  intro: "Titles never make a hero stronger. Show one beside {name}'s name.",
  kept: 'Earned across every hero, and kept for ever. Each earns a title.',
  own: 'From renown: {n}',
};
