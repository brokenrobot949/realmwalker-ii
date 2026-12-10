// The Daily Decree (design doc, Activities: "12 date-based modifiers with tradeoffs ... a herald in town reads the day's
// decree"), Phase 6, step 2. Realmwalker's twelve, with their numbers, reworded for II (tools/phase6-words.md). One a day,
// the same for every player, worked out from the date on the phone's own clock (js/decree.js); it changes at local midnight.
// Every decree trades something good for something bad, and none touches power or a run's odds.
//
//   fx   what the decree multiplies, by key:
//        xp, gold, drop       questing's and every run's XP, gold and finds (as a race's or a relic's would)
//        injury, rest         the chance of a wound, a rest's length (never below half, with everything else)
//        price                the shop's, the smith's and the tavern's prices (not the temple, the Guild or the enchanter)
//        pay                  the XP and gold of dungeons, raids, chapters, the Forgotten Beyond and the Arena
//        length               the length of dungeons, raids and chapters (never the Forgotten Beyond, which nothing shortens)
//   good, bad   its two effects in words, as the herald's strip shows them
//   line        the herald's line

export const HERALD = { name: 'Pim Corwell', who: 'Millbrook\'s crier', foe: 'herald' };
export const HERALD_OPENS = 'Hear this, by order of the Wardenry, for today:';
export const DECREE_AWAY = 'A new decree was read: {decree} ({good}; {bad}).';
export const DECREE_STRIP = 'Today: {decree}';

export const DECREES = [
  { id: 'market_day', name: 'Market Day', fx: { gold: 1.3, price: 1.2 }, good: '+30% gold', bad: 'prices +20%',
    line: 'Every stall in Millbrook is open today, and every merchant knows your purse is too.' },
  { id: 'wardens_bounty', name: 'The Wardens\' Bounty', fx: { pay: 1.25, rest: 1.3 }, good: 'runs pay +25% XP and gold', bad: 'rests 30% longer',
    line: 'The Wardenry pays a quarter more for proof of work today, and the temple is short of hands.' },
  { id: 'red_sky', name: 'The Red Sky', fx: { xp: 1.25, injury: 1.3 }, good: '+25% XP', bad: 'injuries +30%',
    line: 'A red sky at morning. Old soldiers say it makes you quick and careless both.' },
  { id: 'clearance', name: 'The Clearance', fx: { price: 0.8, drop: 0.85 }, good: 'prices −20%', bad: 'finds −15%',
    line: 'The stores are emptied before the season turns. What is left on the roads is picked over.' },
  { id: 'short_road', name: 'The Short Road', fx: { length: 0.8, injury: 1.25 }, good: 'runs 20% shorter', bad: 'injuries +25%',
    line: 'The old ways run short today. Shortcuts were named that for a reason.' },
  { id: 'alms_day', name: 'Alms Day', fx: { rest: 0.75, gold: 0.8 }, good: 'rests 25% shorter', bad: '−20% gold',
    line: 'The temple tends every wound today, and asks every purse to give.' },
  { id: 'pedlars_fair', name: 'The Pedlars\' Fair', fx: { drop: 1.35, xp: 0.8 }, good: '+35% finds', bad: '−20% XP',
    line: 'Pedlars from every road are buying and selling anything with an edge, and nobody has time to learn.' },
  { id: 'muster', name: 'The Muster', fx: { pay: 1.3, length: 1.2 }, good: 'runs pay +30% XP and gold', bad: 'runs 20% longer',
    line: 'The Wardens are mustering, and they pay well. A muster this size moves slowly.' },
  { id: 'bounties', name: 'Bounties Posted', fx: { gold: 1.25, injury: 1.2 }, good: '+25% gold', bad: 'injuries +20%',
    line: 'New bounties on the board, and every sellsword in the Realm read them first.' },
  { id: 'scholars_week', name: 'The Scholars\' Week', fx: { xp: 1.2, price: 1.25 }, good: '+20% XP', bad: 'prices +25%',
    line: 'Scholars from the Vale have taken every room in town, and the shopkeepers have noticed.' },
  { id: 'healers_round', name: 'The Healers\' Round', fx: { rest: 0.7, drop: 0.85 }, good: 'rests 30% shorter', bad: 'finds −15%',
    line: 'The healers walk the roads today, and leave little behind for the scavengers.' },
  { id: 'forced_march', name: 'The Forced March', fx: { length: 0.75, gold: 0.85 }, good: 'runs 25% shorter', bad: '−15% gold',
    line: 'Orders to move fast and move now. Nobody has time to haggle over wages.' },
];
export const DECREE_IDS = DECREES.map((d) => d.id);
export const DECREE_BY_ID = Object.fromEntries(DECREES.map((d) => [d.id, d]));
export const DECREE_KEYS = ['xp', 'gold', 'drop', 'injury', 'rest', 'price', 'pay', 'length'];
