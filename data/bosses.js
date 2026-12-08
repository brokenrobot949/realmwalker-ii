// The World Bosses (design doc, Activities: World Bosses), Phase 6. Eleven, one rung of the ladder at a time once the
// campaign is told, walking the road north from Millbrook to the Unmade Country; the last, Aeverin, is the endless rung.
// Five come back from the first Realmwalker (Nauris, Cindrach, Threnn, Vespera, Ballaster), six are new to II (Rob asked
// for new ones, and left the choice to Claude). Step 1 draws them for Rob in the sprite lab; step 5 brings in the fight
// (the numbers go here then). Words: tools/phase6-words.md. A boss is never named until felled (Realmwalker's hard rule).
//
//   zone      where it stirs (data/zones.js)
//   traits    the two traits its phases carry
//   phases    each phase's name, in order (3 to 5; each is rolled like a run's boss room)
//   veil      the line its card gives until it is felled
//   felled    its story, told once it is felled (`again` for the endless rung's later kills)
//   look      { lpc: id in data/foes.js } or { shape, px, pal }, drawn in code (js/ui/foes.js)
//   endless   the last rung: felled again and again, stronger each time

export const BOSSES = [
  {
    id: 'hob', name: 'Old Hob, the Harvest King', zone: 'millbrook', traits: ['Undead', 'Swarm'],
    phases: ['The scarecrow walks', 'The crows come down', 'The harvest fire'],
    veil: 'Something stirs in the fields at Millbrook. The crows will not land on one scarecrow, and it is never where it stood the night before.',
    felled: 'Every harvest since the Hollow Choir fell, Millbrook\'s farmers have left a sheaf at the fence for the neighbour. Fifteen years of offerings built something. Old Hob wore the shape of a scarecrow because that was the shape they gave him, and he came to collect the rest of the harvest.',
    look: { lpc: 'hob' },
  },
  {
    id: 'nauris', name: 'Nauris, Whom the Marsh Kept', zone: 'marsh', traits: ['Undead', 'Venomous'],
    phases: ['The rising water', 'The drowned court', 'The crown in the silt'],
    veil: 'Something stirs in the Sunken Marsh. The water stands higher every night, and in the morning there are fewer stepping stones than there were.',
    felled: 'The marsh drowned Nauris an age ago and never finished the job. The first Realmwalker drove her back into the silt; fifteen years was long enough for her to climb out again, wearing the water like a coat. She is in the silt again now. The marsh keeps what it keeps.',
    look: { lpc: 'nauris' },
  },
  {
    id: 'grathmaw', name: 'Grathmaw, the Stone That Eats', zone: 'cragside', traits: ['Armoured', 'Beasts'],
    phases: ['The rockfall', 'The hide of stone', 'The open maw'],
    veil: 'Something stirs under Cragside Quarry. The new cuts close overnight, as if the hill were healing, and the quarrymen hear chewing in the rock.',
    felled: 'The quarry went too deep fifteen years ago and woke something angry about the noise. Grathmaw was what it woke: a drake that eats stone the way a fire eats wood, grown fat on the very seams the quarrymen were cutting. Cragside is quiet now. The quarrymen are not sure they prefer it.',
    look: { shape: 'dragon', px: 6, pal: { a: '#7a7468', b: '#4e4a42', c: '#5e7a4a', d: '#a49c8c', e: '#ffcf4a', k: '#2e2a26', w: '#d8d0c0' } },
  },
  {
    id: 'cindrach', name: 'Cindrach, the Ash-Crowned', zone: 'emberfall', traits: ['Infernal', 'Armoured'],
    phases: ['The grey rain', 'The burning hall', 'The crown of ash', 'The last ember'],
    veil: 'Something stirs in Emberfall. The ash has started falling upward, and the ruins are warm again at night.',
    felled: 'Emberfall did not only burn; something in it learned to keep burning. Cindrach is ash held together by nothing but intent, and every year the Choir sang to the ruins it grew a little more certain of itself. Whatever it touched went grey first and cold much later. The ruins are only ruins again.',
    look: { shape: 'flame', px: 7, pal: { d: '#6a6460', c: '#9a928a', w: '#ff8a3a', e: '#2a1a10' } },
  },
  {
    id: 'hesketh', name: 'Hesketh, Who Was Frozen Standing', zone: 'pale_road', traits: ['Warded', 'Beasts'],
    phases: ['The thaw', 'The broken chains', 'The Vault\'s old warden', 'The last of the ice'],
    veil: 'Something stirs on the Pale Road. A shape stands in the snow beside the road, taller than the waymarkers, and each morning it stands a little closer to it.',
    felled: 'When Aldric Vane\'s Vault was opened, every cell was counted and one was found empty. Hesketh was a troll the Vault\'s wardens bound in runes and froze where he stood, to keep the north road clear. The Vault forgot him. The thaw did not. He was still trying to keep the road clear, of everyone.',
    look: { lpc: 'hesketh' },
  },
  {
    id: 'velka', name: 'Velka, Who Spins the Pines', zone: 'hollowpine', traits: ['Venomous', 'Swarm'],
    phases: ['The threads', 'The young ones', 'The resin trap', 'The spinner'],
    veil: 'Something stirs in Hollowpine Reach. There are threads between the trunks at head height now, too strong to break and too fine to see until you walk into one.',
    felled: 'Velka is older than the pines, and the pines are very old. She slept under the needle floor while the forest grew up round her, and the people walking north through Hollowpine woke her with their footsteps. She has been spinning ever since, to keep the next walkers in.',
    look: { shape: 'spider', px: 6, pal: { a: '#5a4030', b: '#3a2a1e', c: '#c8892a', e: '#ffb040', k: '#3a2a1e' } },
  },
  {
    id: 'threnn', name: 'Threnn, First Voice of the Hollow Choir', zone: 'rime_barrows', traits: ['Undead', 'Warded'],
    phases: ['The first verse', 'The answering dead', 'The black wings', 'The last note'],
    veil: 'Something stirs under the Rime Barrows. A single voice sings in the mounds at night, and the cold comes up out of the ground in time with it.',
    felled: 'Before the Hollow Choir sang to congregations that had stopped answering, it sang with one voice. The first Realmwalker silenced the Choir; nobody silenced Threnn, who went north to the barrows of a people nobody remembers, and sang to them instead, until they began to answer.',
    look: { lpc: 'threnn' },
  },
  {
    id: 'quill', name: 'Quill, the Unfinished', zone: 'margins', traits: ['Elusive', 'Warded'],
    phases: ['The blank page', 'The ink runs', 'The redrawn road', 'The surveyor\'s error', 'The last line'],
    veil: 'Something stirs in the Margins. The survey office has received a new map of the Vale. Every road on it ends at the same place, and the place is not finished.',
    felled: 'The Draughtsman drew in the Margins for fifteen years, and not everything he drew was finished. Quill is one of his sketches who learned to hold the pen: a man made of ink, who has spent every day since the Draughtsman fell trying to finish himself out of other people\'s maps.',
    look: { lpc: 'quill' },
  },
  {
    id: 'vespera', name: 'Vespera, Queen of the Eternal Night', zone: 'stillwater', traits: ['Elusive', 'Swarm'],
    phases: ['The dark at noon', 'The bats', 'The court on the water', 'The mirrored queen', 'Dawn that does not come'],
    veil: 'Something stirs at Stillwater Hollow. The lakes show the night sky at midday, and the stars in them are not the ones overhead.',
    felled: 'Vespera rules no land; she rules an hour, the one just after dusk, which never quite ends anywhere she has been. Fifteen years ago she was driven out of the Old Realm. She found Stillwater, where the lakes hold the sky better than the sky does, and she has been keeping her hour in the reflections.',
    look: { lpc: 'vespera' },
  },
  {
    id: 'ballaster', name: 'Ballaster, the Watchman Who Answered', zone: 'threshold_watch', traits: ['Armoured', 'Infernal'],
    phases: ['The bell', 'The old watch', 'The far side answers', 'The open door', 'The watchman\'s ember'],
    veil: 'Something stirs at the Threshold Watch. The Wardens hear a bell ring from the old watchtower at night. Nobody has rung it in fifteen years.',
    felled: 'Ballaster kept the long watch at the seam for forty years and rang his bell each night to say the world was whole. One night something on the far side rang back, and he opened the door to be polite. The first Realmwalker closed it. Ballaster has been ringing for it to be opened again ever since.',
    look: { lpc: 'ballaster' },
  },
  {
    id: 'aeverin', name: 'Aeverin, Who Is Never Finished', zone: 'unmade_country', traits: ['Elusive', 'Infernal'], endless: true,
    phases: ['The outline', 'The half-drawn host', 'The unfinished land', 'The redrawing', 'The next time'],
    veil: 'Something stirs in the Unmade Country. A figure stands where the hills stop being drawn, and the land behind it is a little more finished every day.',
    felled: 'Every name above this one was killed once and stayed that way. Aeverin is the land\'s own idea of a guardian, drawn and redrawn by the Unmade Country every time one falls, a little better each time. There is no last blow here. Only the next time.',
    again: '{name} fells Aeverin for the {n}th time. The Unmade Country is already drawing the next one.',
    look: { lpc: 'aeverin' },
  },
];

export const BOSS_BY_ID = Object.fromEntries(BOSSES.map((b) => [b.id, b]));
