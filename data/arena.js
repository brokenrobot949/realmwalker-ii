// The Arena (design doc, Activities: The Arena), Phase 6, step 2: a solo test behind Millbrook's market. A fight every ten
// seconds against one of eight kinds of fighter (data/foes.js `arena`), each a little stronger than the last, until the
// hero is beaten or carried off wounded: every Arena run ends in a wound. Realmwalker's rules and numbers (its
// ARENA_* constants), with Rob's Phase 6 choices (CLAUDE.md): the fighters are matched to the hero's level, not their
// power, so better gear wins more; Arena power is level, gear and race (no class, skills, companion or set); the XP is set
// by the simulator; the gold is small and capped so it never pays for the wound. The rules are in js/arena.js.

export const ARENA = {
  level: 10, // the Arena opens at level 10
  fightSeconds: 10, // a fight every ten seconds
  // a fighter's power: the typical hero's at this level times (base + step x the fight's number)
  powerBase: 0.6,
  powerStep: 0.12,
  // Realmwalker's success curve: 70% at even power, 95% at 1.2 times (the cap), never below 5%
  even: 0.7,
  steep: 1.675,
  min: 0.05,
  max: 0.95,
  // after a win, a wound with chance (base + step x the fight's number) x the hero's injury bonuses (never below half)
  woundBase: 0.04,
  woundStep: 0.03,
  safe: { orc: 1 }, // the Orc's first fight never rolls for a wound (doc, Races: "+1 safe Arena fight")
  // XP a win: the best open zone's questing XP an hour x xp x the fight's number, growing to fight `xpGrowsTo` and then
  // flat (set by the simulator for about 0.4 times questing an hour, the rest the wound forces counted; it was 1.2 until Rob
  // asked, after Phase 6, for the Arena to be about renown rather than XP)
  xp: 0.134,
  xpGrowsTo: 5,
  // gold a win: the best open zone's gold an hour x gold x the fight's number; a run never pays more than `goldCap` hours
  // of it, so the gold never pays for healing the wound it ends in (a wound costs at least four hours of it at the temple)
  gold: 0.015,
  goldCap: 0.5,
  // renown a win: this many times the renown a cleared run pays an hour at the hero's level (6 + level / 4: 8.5 at level 10, 21
  // at 60), set by the simulator so the middle hero's Arena pays about twice a cleared run's renown an hour, the rest counted
  // (Rob, after Phase 6: the Arena is where renown is won; it was a flat 6 a win)
  renown: 1.56,
  // the crowd's purse: what a run banked grows by `survival` for each win, up to `survivalMax` (+50% at five wins)
  survival: 0.1,
  survivalMax: 0.5,
  champions: 5, // every fifth fight is a named champion
};

// The typical hero's gear power at levels 10 to 60 (the middle of the gear survey, `node tools/simulate.mjs tune`), which
// the fighters are matched to; past 60 it stays at level 60's.
export const TYPICAL_GEAR = [82, 87, 106, 111, 113, 115, 117, 121, 129, 157, 160, 169, 172, 177, 210, 218, 233, 240, 280, 288, 296, 326, 353,
  358, 390, 402, 407, 443, 457, 469, 482, 497, 508, 535, 544, 571, 590, 601, 623, 635, 655, 678, 695, 723, 734, 766, 779, 800, 810, 830, 835];

// The eight kinds of fighter (data/foes.js), the word in front of one, and the champions of every fifth fight.
export const FIGHTERS = [
  { id: 'orc_pit', name: 'Orc pit fighter' },
  { id: 'minotaur', name: 'Minotaur' },
  { id: 'lizard_duellist', name: 'Lizardfolk duellist' },
  { id: 'boar_brawler', name: 'Boar-folk brawler' },
  { id: 'wolf_reaver', name: 'Wolf-folk reaver' },
  { id: 'troll_bruiser', name: 'Troll bruiser' },
  { id: 'goblin_dancer', name: 'Goblin knife-dancer' },
  { id: 'wartotaur', name: 'Wartotaur' }, // not "champion": the named champions of every fifth fight are told apart
];
export const WORDS = ['Scar-backed', 'One-eyed', 'Iron-jawed', 'Bloodied', 'Grinning', 'Hungry', 'Old', 'Shaven', 'Stitched', 'Quick', 'Patient', 'Loud'];
export const CHAMPIONS = ['Grall Ironhide', 'Mother Tusk', 'Seven-Fingers Pell', 'the Brothers Horn', 'Ysolde of the Long Reach', 'Kettle', 'Old Grudge',
  'Bram the Unbroken', 'Saffi Quickstep', 'the Masked Fourth', 'Dun Corran', 'Hollis Bell'];

// The Arena's words (tools/phase6-words.md). {name} the hero, {n} a number, {foe} the fighter, {champion} a champion.
export const ARENA_TEXT = {
  title: 'The Arena',
  lead: 'One on one, no companions. The crowd pays in renown more than anything.',
  about: 'Behind the market the old cattle ring is sand now, and Millbrook comes out to watch. The fighters are matched to {name}\'s level, so better gear wins more. No surer way to make a name. Every Arena run ends in a wound, win or lose.',
  closed: 'The Arena opens at level {level}.',
  go: 'Step onto the sand',
  hurt: 'Too badly hurt to fight: rest first.',
};
export const ARENA_LINES = {
  start: '{name} steps onto the sand of the Arena.',
  won: 'Fight {n}: {name} beats the {foe}.',
  wonChampion: 'Fight {n}: {name} beats {champion}, the crowd\'s favourite.',
  wounded: 'Fight {n}: {name} wins, and is carried off the sand wounded.',
  beaten: 'Fight {n}: the {foe} beats {name} down.',
  beatenChampion: 'Fight {n}: {champion}, the crowd\'s favourite, beats {name} down.',
  orcSafe: 'Fight {n}: {name} shrugs off the blow; an Orc\'s first fight never wounds.',
  end: '{name} leaves the Arena after {wins}: {xp} XP, {gold} gold and {renown} renown{purse}.',
  purse: ' (the crowd\'s purse ×{mult})',
  away: '{name} fought {fights} in the Arena and won {wins}, then was {how}.',
  carried: 'carried off wounded',
  beatenDown: 'beaten down',
};
