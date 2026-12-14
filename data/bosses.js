// The World Bosses (design doc, Activities: World Bosses), Phase 6. Eleven, one rung of the ladder at a time once the
// campaign is told, walking the road north from Millbrook to the Unmade Country; the last, Aeverin, is the endless rung.
// Five come back from the first Realmwalker (Nauris, Cindrach, Threnn, Vespera, Ballaster), six are new to II (Rob asked
// for new ones, and left the choice to Claude). Step 1 draws them for Rob in the sprite lab; step 5 brings in the fight
// (the numbers go here then). Words: tools/phase6-words.md. A boss is never named until felled (Realmwalker's hard rule).
// Step 5 (Rob's plan, choice 5): each rung is fought as a run of its phases (js/runs.js, type 'worldboss'), every phase rolled like
// a boss room, with the companion along; Realmwalker's lengths, renown and XP (times 0.953, as II's zones pay), no gold, no finds;
// wounds 35% of the time after felling it and 85% after a lost phase, with the half floor. Rung 1 is set by the simulator so a
// typical level-60 hero fells it about 26% of the time (`WORLD_BOSS.first`), each rung 5% harder (Rob, after
// Phase 7; 20% before), the endless rung 5% harder (and paying 5% more) for every time it has been felled.
//
//   zone      where it stirs (data/zones.js)
//   traits    the two traits its phases carry
//   phases    each phase's name, in order (3 to 5; each is rolled like a run's boss room)
//   veil      the line its card gives until it is felled
//   felled    its story, told once it is felled (`again` for the endless rung's later kills)
//   look      { lpc: id in data/foes.js } or { shape, px, pal }, drawn in code (js/ui/foes.js; a dragon's `form` in
//             js/ui/dragon-px.js)
//   endless   the last rung: felled again and again, stronger each time
//   minutes, xp, renown   Realmwalker's rung of the same height (its XP before II's 0.953)

import { ZONE_BY_ID } from './zones.js';

export const BOSSES = [
  {
    id: 'hob', name: 'Old Hob, the Harvest King', zone: 'millbrook', traits: ['Undead', 'Swarm'],
    phases: ['The scarecrow walks', 'The crows come down', 'The harvest fire'],
    veil: 'Something stirs in the fields at Millbrook. The crows will not land on one scarecrow, and it is never where it stood the night before.',
    felled: 'Every harvest since the Hollow Choir fell, Millbrook\'s farmers have left a sheaf at the fence for the neighbour. Fifteen years of offerings built something. Old Hob wore the shape of a scarecrow because that was the shape they gave him, and he came to collect the rest of the harvest.',
    minutes: 150, xp: 400000, renown: 40,
    look: { lpc: 'hob' },
  },
  {
    id: 'nauris', name: 'Nauris, Whom the Marsh Kept', zone: 'marsh', traits: ['Undead', 'Venomous'],
    phases: ['The rising water', 'The drowned court', 'The crown in the silt'],
    veil: 'Something stirs in the Sunken Marsh. The water stands higher every night, and in the morning there are fewer stepping stones than there were.',
    felled: 'The marsh drowned Nauris an age ago and never finished the job. The first Realmwalker drove her back into the silt; fifteen years was long enough for her to climb out again, wearing the water like a coat. She is in the silt again now. The marsh keeps what it keeps.',
    minutes: 167, xp: 520000, renown: 52,
    look: { lpc: 'nauris' },
  },
  {
    id: 'grathmaw', name: 'Grathmaw, the Stone That Eats', zone: 'cragside', traits: ['Armoured', 'Beasts'],
    phases: ['The rockfall', 'The hide of stone', 'The open maw'],
    veil: 'Something stirs under Cragside Quarry. The new cuts close overnight, as if the hill were healing, and the quarrymen hear chewing in the rock.',
    felled: 'The quarry went too deep fifteen years ago and woke something angry about the noise. Grathmaw was what it woke: a drake that eats stone the way a fire eats wood, grown fat on the very seams the quarrymen were cutting. Cragside is quiet now. The quarrymen are not sure they prefer it.',
    minutes: 185, xp: 676000, renown: 68,
    look: { shape: 'dragon', form: 'drake', px: 6, pal: { a: '#7a7468', b: '#4e4a42', c: '#5e7a4a', d: '#a49c8c', e: '#ffcf4a', k: '#2e2a26', w: '#d8d0c0' } },
  },
  {
    id: 'cindrach', name: 'Cindrach, the Ash-Crowned', zone: 'emberfall', traits: ['Infernal', 'Armoured'],
    phases: ['The grey rain', 'The burning hall', 'The crown of ash', 'The last ember'],
    veil: 'Something stirs in Emberfall. The ash has started falling upward, and the ruins are warm again at night.',
    felled: 'Emberfall did not only burn; something in it learned to keep burning. Cindrach is ash held together by nothing but intent, and every year the Choir sang to the ruins it grew a little more certain of itself. Whatever it touched went grey first and cold much later. The ruins are only ruins again.',
    minutes: 205, xp: 879000, renown: 88,
    look: { shape: 'flame', px: 7, pal: { d: '#6a6460', c: '#9a928a', w: '#ff8a3a', e: '#2a1a10' } },
  },
  {
    id: 'hesketh', name: 'Hesketh, Who Was Frozen Standing', zone: 'pale_road', traits: ['Warded', 'Beasts'],
    phases: ['The thaw', 'The broken chains', 'The Vault\'s old warden', 'The last of the ice'],
    veil: 'Something stirs on the Pale Road. A shape stands in the snow beside the road, taller than the waymarkers, and each morning it stands a little closer to it.',
    felled: 'When Aldric Vane\'s Vault was opened, every cell was counted and one was found empty. Hesketh was a troll the Vault\'s wardens bound in runes and froze where he stood, to keep the north road clear. The Vault forgot him. The thaw did not. He was still trying to keep the road clear, of everyone.',
    minutes: 228, xp: 1143000, renown: 114,
    look: { lpc: 'hesketh' },
  },
  {
    id: 'velka', name: 'Velka, Who Spins the Pines', zone: 'hollowpine', traits: ['Venomous', 'Swarm'],
    phases: ['The threads', 'The young ones', 'The resin trap', 'The spinner'],
    veil: 'Something stirs in Hollowpine Reach. There are threads between the trunks at head height now, too strong to break and too fine to see until you walk into one.',
    felled: 'Velka is older than the pines, and the pines are very old. She slept under the needle floor while the forest grew up round her, and the people walking north through Hollowpine woke her with their footsteps. She has been spinning ever since, to keep the next walkers in.',
    minutes: 253, xp: 1486000, renown: 149,
    look: { shape: 'spider', px: 6, pal: { a: '#5a4030', b: '#3a2a1e', c: '#c8892a', e: '#ffb040', k: '#3a2a1e' } },
  },
  {
    id: 'threnn', name: 'Threnn, First Voice of the Hollow Choir', zone: 'rime_barrows', traits: ['Undead', 'Warded'],
    phases: ['The first verse', 'The answering dead', 'The black wings', 'The last note'],
    veil: 'Something stirs under the Rime Barrows. A single voice sings in the mounds at night, and the cold comes up out of the ground in time with it.',
    felled: 'Before the Hollow Choir sang to congregations that had stopped answering, it sang with one voice. The first Realmwalker silenced the Choir; nobody silenced Threnn, who went north to the barrows of a people nobody remembers, and sang to them instead, until they began to answer.',
    minutes: 281, xp: 1931000, renown: 193,
    look: { lpc: 'threnn' },
  },
  {
    id: 'quill', name: 'Quill, the Unfinished', zone: 'margins', traits: ['Elusive', 'Warded'],
    phases: ['The blank page', 'The ink runs', 'The redrawn road', 'The surveyor\'s error', 'The last line'],
    veil: 'Something stirs in the Margins. The survey office has received a new map of the Vale. Every road on it ends at the same place, and the place is not finished.',
    felled: 'The Draughtsman drew in the Margins for fifteen years, and not everything he drew was finished. Quill is one of his sketches who learned to hold the pen: a man made of ink, who has spent every day since the Draughtsman fell trying to finish himself out of other people\'s maps.',
    minutes: 312, xp: 2511000, renown: 251,
    look: { lpc: 'quill' },
  },
  {
    id: 'vespera', name: 'Vespera, Queen of the Eternal Night', zone: 'stillwater', traits: ['Elusive', 'Swarm'],
    phases: ['The dark at noon', 'The bats', 'The court on the water', 'The mirrored queen', 'Dawn that does not come'],
    veil: 'Something stirs at Stillwater Hollow. The lakes show the night sky at midday, and the stars in them are not the ones overhead.',
    felled: 'Vespera rules no land; she rules an hour, the one just after dusk, which never quite ends anywhere she has been. Fifteen years ago she was driven out of the Old Realm. She found Stillwater, where the lakes hold the sky better than the sky does, and she has been keeping her hour in the reflections.',
    minutes: 346, xp: 3264000, renown: 327,
    look: { lpc: 'vespera' },
  },
  {
    id: 'ballaster', name: 'Ballaster, the Watchman Who Answered', zone: 'threshold_watch', traits: ['Armoured', 'Infernal'],
    phases: ['The bell', 'The old watch', 'The far side answers', 'The open door', 'The watchman\'s ember'],
    veil: 'Something stirs at the Threshold Watch. The Wardens hear a bell ring from the old watchtower at night. Nobody has rung it in fifteen years.',
    felled: 'Ballaster kept the long watch at the seam for forty years and rang his bell each night to say the world was whole. One night something on the far side rang back, and he opened the door to be polite. The first Realmwalker closed it. Ballaster has been ringing for it to be opened again ever since.',
    minutes: 384, xp: 4243000, renown: 425,
    look: { lpc: 'ballaster' },
  },
  {
    id: 'aeverin', name: 'Aeverin, Who Is Never Finished', zone: 'unmade_country', traits: ['Elusive', 'Infernal'], endless: true,
    phases: ['The outline', 'The half-drawn host', 'The unfinished land', 'The redrawing', 'The next time'],
    veil: 'Something stirs in the Unmade Country. A figure stands where the hills stop being drawn, and the land behind it is a little more finished every day.',
    felled: 'Every name above this one was killed once and stayed that way. Aeverin is the land\'s own idea of a guardian, drawn and redrawn by the Unmade Country every time one falls, a little better each time. There is no last blow here. Only the next time.',
    again: '{name} fells Aeverin for the {nth} time: {xp} XP and {renown} renown. The Unmade Country is already drawing the next one.',
    minutes: 420, xp: 5091600, renown: 510,
    look: { lpc: 'aeverin' },
  },
];

export const BOSS_BY_ID = Object.fromEntries(BOSSES.map((b) => [b.id, b]));

// The ladder's numbers (Rob's plan, Phase 6 choice 5; Realmwalker's WORLD_BOSS_* where it had them).
export const WORLD_BOSS = {
  level: 60, // the ladder opens once the campaign is told, which ends at level 60
  first: 1108.99, // rung 1's difficulty: a typical level-60 hero fells it `target` of the time (set by `node tools/simulate.mjs tune`)
  target: 0.26,
  step: 1.05, // each rung this much harder (Rob, after Phase 7's report; 1.2 before, which no hero could climb past the fourth rung)
  endless: 1.05, // the endless rung's difficulty, XP and renown grow this much each time it is felled
  xp: 0.953, // Realmwalker's XP times this (II's zones pay 0.953 of Realmwalker's at the same height)
  onClear: 0.35, // the chance of a wound after felling it (Realmwalker's), and after a lost phase
  onFail: 0.85,
  loot: { cautious: 0.75, bold: 1.09 }, // the XP under Cautious and Bold (set by `tune` so the three pay alike an hour)
};

// Each rung as the run rules play it (js/runs.js): its phases are rooms, the last its climax, each rolled like a boss room and
// carrying one of its two traits; it is fought out in its zone, the boss drawn in every phase. Until felled it is called by
// where it stirs (`name`, and `boss.veil` in a sentence); its name is told only once it falls.
export const WORLD_RUNS = BOSSES.map((b, i) => {
  const zone = ZONE_BY_ID[b.zone], where = zone.name.replace(/^The /, 'the ');
  return {
    id: `wb_${b.id}`, type: 'worldboss', bossId: b.id, rung: i + 1, endless: !!b.endless,
    name: `Something stirs at ${where}`, zone: b.zone, level: WORLD_BOSS.level, minutes: b.minutes, traits: b.traits,
    rooms: b.phases.slice(0, -1).map((name) => ({ kind: 'fight', name: name.replace(/^The /, 'the ') })),
    boss: { name: b.name, room: b.phases.at(-1).replace(/^The /, 'the '), veil: `whatever stirs at ${where}`, foe: b.look, again: b.again },
    foes: Object.fromEntries(b.traits.map((t) => [t, b.look])),
    difficulty: Math.round(WORLD_BOSS.first * Math.pow(WORLD_BOSS.step, i) * 100) / 100,
    xp: Math.round(b.xp * WORLD_BOSS.xp), renown: b.renown, drops: 0, tier: 0,
    onClear: WORLD_BOSS.onClear, onFail: WORLD_BOSS.onFail, loot: WORLD_BOSS.loot,
    look: { backdrop: zone.backdrop }, blurb: b.veil,
  };
});

// The Chronicle's lines (tools/phase6-words.md, "World Boss lines"; the start, the endless rung's and the fight under way written
// in step 5). {who}: "whatever stirs at the Sunken Marsh" until it is felled on this save, then "Nauris, Whom the Marsh Kept at the
// Sunken Marsh".
export const WORLD_LINES = {
  stirs: 'Something stirs at {zone}.',
  start: '{name} went to meet {who}{how}.',
  phase: '{name} holds through {phase}.',
  felled: '{name} fells {boss} at {zone}: {xp} XP and {renown} renown.',
  again: ' It will rise again, stronger.',
  failed: '{name} falls back from {who}, at {phase}. {xp} XP banked.',
  wound: '{name} is wounded by {who}.',
  awayFelled: '{name} felled {boss} at {zone}.',
  awayFailed: '{name} fought {who} and fell back at {phase}.',
  awayOn: '{name} is fighting {who}: through {phases} so far, and now at {phase}.',
  awayOnFirst: '{name} is fighting {who}, at {phase}.',
};
