// The vows (after Phase 8; tools/vows-errands-maps-plan.md, approved by Rob 21 December 2026): something a new hero may swear at the
// rite and hold to until their story is told. Never by a save's first hero. A kept vow earns a seal in the Hall, an achievement
// and its title, and nothing else: no power, pay, find or chance (the fifth hard rule). The rules are in js/vows.js, the seals in
// js/ui/seal.js.
//
//   name    as it reads after "the Vow of"
//   line    what the hero swears, in one line on the rite's card
//   hard    how demanding it is: Gentle, Hard or Punishing (measured: how much later the story is told)
//   title   the title keeping it earns

export const VOWS = [
  { id: 'solitude', name: 'Solitude', line: 'Never takes a hired companion along.', hard: 'Gentle', title: 'the Solitary' },
  { id: 'first_blade', name: 'the First Blade', line: 'Never sets down the weapon they begin with. The smith may work on it.', hard: 'Gentle', title: 'the Faithful' },
  { id: 'plain_blade', name: 'the Plain Blade', line: 'Never has the smith upgrade, reforge or craft anything.', hard: 'Gentle', title: 'the Plain' },
  { id: 'settled_score', name: 'the Settled Score', line: 'Never sets out on the last chapter before settling with their rival.', hard: 'Gentle', title: 'the Unforgetting' },
  { id: 'straight_road', name: 'the Straight Road', line: "Never enters a dungeon, a raid or the Forgotten Beyond: only the story's chapters.", hard: 'Hard', title: 'the Straight-Walker' },
  { id: 'untaught', name: 'the Untaught', line: 'Never learns a skill.', hard: 'Hard', title: 'the Untaught' },
  { id: 'old_road', name: 'the Old Road', line: 'Never evolves: the class they begin with, to the end.', hard: 'Hard', title: 'the Unchanged' },
  { id: 'empty_purse', name: 'the Empty Purse', line: 'Never spends gold in Millbrook: not at the shop, the smith, the tavern or the temple.', hard: 'Hard', title: 'the Penniless' },
  { id: 'one_try', name: 'the One Try', line: 'Never fails a chapter.', hard: 'Punishing', title: 'the Sure' },
  { id: 'unscarred', name: 'the Unscarred', line: 'Is never wounded, by anything.', hard: 'Punishing', title: 'the Unscarred' },
  { id: 'threadbare', name: 'the Threadbare', line: 'Never wears anything better than Rare.', hard: 'Punishing', title: 'the Threadbare' },
];
export const VOW_IDS = VOWS.map((v) => v.id);
export const VOW_BY_ID = Object.fromEntries(VOWS.map((v) => [v.id, v]));
export const VOWS_MOST = 2; // at once, and only when a hero of the save has kept one

// The lines. {name} the hero, {first} their first name, {vow} the vow's name, {n} a level.
export const VOW_TEXT = {
  head: 'A vow',
  intro: 'The new hero may swear one thing before they set out, and hold to it until their story is told. It earns a seal in the Hall and a title. It never makes a hero stronger.',
  two: 'A hero of yours has kept their word, so this one may swear two.',
  none: 'No vow',
  noneLine: 'They set out as any hero does.',
  keptBy: 'Kept by {name}', // the first hero of the save who kept it
  tally: 'Kept so far: {n} of {all}.',
  tallyNone: 'No hero of yours has kept one yet.',
  from: 'They swear {vows}.', // the creation screen
  ask: 'This breaks the Vow of {vow}. {first} has kept it since level 1.',
  may: 'This could break the Vow of {vow}. {first} has kept it since level 1.',
  keep: 'Keep the vow',
  break: 'Break it',
  risk: 'Risk it',
  soFar: 'kept so far',
  kept: 'kept',
  broken: 'broken at level {n}',
  forkQuiet: '{first} swore to keep to the Old Road. The choice is there all the same.',
  alone: '{first} swore to go alone.',
  legendKept: 'Kept the Vow of {vow}.',
  legendBroken: 'Broke the Vow of {vow} at level {n}.',
  // the Chronicle, under a laurel
  swore: '{name} swore the Vow of {vow} before setting out.',
  broke: '{first} broke the Vow of {vow} at level {n}.',
  held: 'The story is told, and {name} never broke their word: the Vow of {vow} is kept.',
};
