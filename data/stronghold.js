// The Stronghold (design doc, Legacy; Phase 7): seven buildings on the keep above Millbrook, ten levels each, paid in gold
// and kept through rebirth. None adds power (the doc). Rob's choices with the Phase 7 plan: Realmwalker's six buildings with
// the Chapel in place of the Forge Annex, and the Guild the doc adds; flat prices, Realmwalker's (2,500 gold for level 1,
// each level 1.55 times the last), with no discount or decree. Step 1 draws them (js/ui/keep-px.js, pixel art); step 3 builds them.
//
//   per     what each level gives: `kind` the bonus it adds to (xp, gold, drop: more; rest, dust, temple: less; bond:
//           faster), `per` its size a level
//   stages  what is drawn at levels 1, 4, 7 and 10 (tools/phase7-words.md)

export const MAX_LEVEL = 10;
export const BASE_COST = 2500;
export const COST_GROWTH = 1.55;
export const STAGES = [1, 4, 7, 10];

// the price of raising a building from `level` to the next (level 0 to 1 costs 2,500)
export const buildCost = (level) => Math.round(BASE_COST * COST_GROWTH ** level);

export const BUILDINGS = [
  { id: 'yard', name: 'The Training Yard', kind: 'xp', per: 0.015, does: 'XP',
    stages: ['the frame of a barracks and a straw dummy', 'stone walls and a fenced yard', 'a barracks with a weapon rack and an archery butt', 'a timbered barracks and a watchtower flying the keep\'s banner'] },
  { id: 'counting', name: 'The Counting House', kind: 'gold', per: 0.02, does: 'gold',
    stages: ['a frame, and a strongbox waiting', 'stone walls and a hanging sign', 'a stone house with a scale on its gable', 'a gilded roof over lit, barred windows'] },
  { id: 'infirmary', name: 'The Infirmary', kind: 'rest', per: 0.02, does: 'shorter rests',
    stages: ['a cot under a canvas awning', 'whitewashed walls and herb beds', 'a long ward with two chimneys', 'a lit white hall in its physic garden'] },
  { id: 'reliquary', name: 'The Reliquary', kind: 'drop', per: 0.02, does: 'finds',
    stages: ['a locked chest under a lean-to', 'dark stone round a shrine niche', 'a vaulted room with a round window', 'a domed treasury in green copper'] },
  { id: 'runeworks', name: 'The Runeworks', kind: 'dust', per: 0.03, does: 'less dust at the enchanter',
    stages: ['a scribe\'s bench', 'a workshop with a glowing rune', 'a tower with a lens', 'a spire with stones turning round it'] },
  { id: 'chapel', name: 'The Chapel', kind: 'temple', per: 0.03, does: 'off the temple',
    stages: ['a wayside altar and a timber frame', 'pale walls with arched windows', 'a chapel with a bell', 'a chapel with a spire and coloured windows'] },
  { id: 'guild', name: 'The Guild', kind: 'bond', per: 0.03, does: 'faster bond',
    stages: ['a notice board and a timber frame', 'a common room', 'a hall with a banner', 'a great hall with the eight companions\' banners'] },
];
export const BUILDING_BY_ID = Object.fromEntries(BUILDINGS.map((b) => [b.id, b]));

// the stage drawn for a level: 0 none, then 1 to 4 for levels 1, 4, 7 and 10
export const stageOf = (level) => STAGES.filter((s) => level >= s).length;

// The words (tools/phase7-words.md, the Stronghold).
export const KEEP_TEXT = {
  title: 'Your keep',
  intro: 'Your keep stands on the rise above Millbrook. What is built here stays, hero after hero. None of it makes a hero stronger; it makes the road kinder.',
  buildings: 'The buildings',
  line: '{building}, level {n}: {gives}.',
  none: '{building}: not built yet.',
  raise: 'Raise it to level {n}: {gives}, for {price} gold.',
  top: 'Built to the top.',
  build: 'Build',
  chronicle: '{name} paid {gold} gold to raise the {building} to level {n}.',
  guildLine: 'Bond grows {n}% faster, thanks to the keep\'s Guild hall.',
  record: 'The keep: ',
};
