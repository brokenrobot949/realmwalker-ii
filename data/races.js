// Races and appearance options, from the Races table of the design doc.
// Each layer ref names an LPC sheet definition (file name without .json) and a colour.
// '$skin' and '$hair' are filled in from the hero's appearance.
// After editing, rerun: node tools/sprites.mjs check, fetch, bake

// The LPC body sheets the art is drawn for.
export const BODY_TYPES = ['male', 'female', 'muscular'];

// The Halfling's shortened bodies. LPC has no short adult body, so `bake` makes one: it takes the male or
// female sheet of every layer a Halfling can wear and removes the same rows from each (SHORT in
// tools/sprites.mjs), so the body and every piece of gear stay lined up.
export const SHORT_BODIES = { short_male: 'male', short_female: 'female' };

const HUMAN_SKINS = ['light', 'amber', 'olive', 'taupe', 'bronze', 'brown', 'black'];

// A build: `body` is the sheet (or a short body), `head` the head layer, `beard` whether a beard is offered.
export const RACES = {
  human: {
    name: 'Human',
    builds: [
      { id: 'male', label: 'Male', body: 'male', head: 'heads_human_male', beard: true },
      { id: 'female', label: 'Female', body: 'female', head: 'heads_human_female' },
    ],
    extras: [],
    skins: HUMAN_SKINS,
    hair: 'parted',
  },
  dwarf: {
    name: 'Dwarf',
    builds: [
      { id: 'male', label: 'Male', body: 'muscular', head: 'heads_human_male_plump', beard: true, beardOn: true },
      { id: 'female', label: 'Female', body: 'female', head: 'heads_human_female' },
    ],
    extras: [],
    skins: HUMAN_SKINS,
    hair: 'bedhead',
  },
  elf: {
    name: 'Elf',
    builds: [
      { id: 'male', label: 'Male', body: 'male', head: 'heads_human_male' },
      { id: 'female', label: 'Female', body: 'female', head: 'heads_human_female' },
    ],
    extras: [{ def: 'head_ears_elven', color: '$skin' }],
    skins: HUMAN_SKINS,
    hair: 'long',
  },
  orc: {
    name: 'Orc',
    builds: [
      { id: 'male', label: 'Male', body: 'male', head: 'heads_orc_male' },
      { id: 'muscular', label: 'Muscular', body: 'muscular', head: 'heads_orc_male' },
      { id: 'female', label: 'Female', body: 'female', head: 'heads_orc_female' },
    ],
    extras: [],
    skins: ['green', 'dark_green', 'taupe'],
    hair: 'shorthawk',
  },
  // The adult body with LPC's small head, made shorter: `short` has the sprite tool cut rows out of every layer
  // the Halfling wears (Rob chose this over the ordinary body drawn at three times size, in Phase 0).
  halfling: {
    name: 'Halfling',
    builds: [
      { id: 'male', label: 'Male', body: 'short_male', head: 'heads_human_male_small' },
      { id: 'female', label: 'Female', body: 'short_female', head: 'heads_human_female_small' },
    ],
    extras: [],
    skins: HUMAN_SKINS,
    hair: 'curly_short',
    short: true,
  },
  tiefling: {
    name: 'Tiefling',
    builds: [
      { id: 'male', label: 'Male', body: 'male', head: 'heads_human_male' },
      { id: 'female', label: 'Female', body: 'female', head: 'heads_human_female' },
    ],
    extras: [{ def: 'head_horns_curled', color: 'charcoal' }],
    tail: [{ def: 'tail_lizard', color: '$skin' }],
    skins: ['lavender', 'blue'],
    hair: 'long_tied',
  },
};

export const HAIR_STYLES = [
  ['plain', 'Plain'], ['bedhead', 'Bedhead'], ['messy1', 'Messy'], ['buzzcut', 'Buzz cut'], ['parted', 'Parted'], ['long', 'Long'],
  ['long_tied', 'Long and tied'], ['ponytail', 'Ponytail'], ['braid', 'Braid'], ['curly_short', 'Short curls'], ['curly_long', 'Long curls'],
  ['bob', 'Bob'], ['bangs_bun', 'Bun with a fringe'], ['shorthawk', 'Short mohawk'], ['balding', 'Balding'],
].map(([id, label]) => ({ id, label, def: 'hair_' + id }));

// Every colour in the LPC hair palette (palette_definitions/hair/hair_ulpc.json), natural shades
// first and the fantasy ones after, as in Tavernborn.
export const HAIR_COLORS = [
  'black', 'raven', 'dark_brown', 'chestnut', 'light_brown', 'sandy', 'blonde', 'gold', 'strawberry', 'ginger', 'carrot',
  'orange', 'redhead', 'red', 'ash', 'platinum', 'gray', 'dark_gray', 'white', 'rose', 'pink', 'purple', 'violet', 'navy', 'blue', 'green',
];

// Beards, for builds that offer one. Each is drawn in the hair colour.
export const BEARDS = [
  { id: 'long', label: 'Long', layers: [{ def: 'beards_winter', color: '$hair' }, { def: 'beards_walrus', color: '$hair' }] },
  { id: 'full', label: 'Full', layers: [{ def: 'beards_beard', color: '$hair' }] },
  { id: 'trimmed', label: 'Trimmed', layers: [{ def: 'beards_trimmed', color: '$hair' }] },
  { id: 'moustache', label: 'Moustache', layers: [{ def: 'beards_mustache', color: '$hair' }] },
];
