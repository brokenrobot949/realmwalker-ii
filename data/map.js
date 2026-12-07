// The world map (js/ui/map.js), drawn in code on a parchment 340 wide and 530 tall, north at the top. The road runs
// from Millbrook in the south up to the Unmade Country, zone by zone in the order of ZONES (data/zones.js); a zone
// that is not on the road (the Gilded Ossuary) has a short spur from the zone named in `spur`.
// A spot's name goes below its dot (`label` can say above, left or right instead): the hero stands on the dot of
// the zone they are in, so a name above it would be hidden.

export const MAP_W = 340;
export const MAP_H = 530; // 500 until the dungeons were marked: the Old Realm was drawn 30 units taller to fit them

export const SPOTS = {
  millbrook: { x: 104, y: 473 },
  thornwood: { x: 184, y: 489 },
  wardens_ford: { x: 258, y: 465 },
  cragside: { x: 294, y: 377 },
  marsh: { x: 218, y: 401 },
  emberfall: { x: 146, y: 382 },
  gilded_ossuary: { x: 66, y: 365, spur: 'emberfall' },
  pale_road: { x: 82, y: 296 },
  hollowpine: { x: 162, y: 282 },
  rime_barrows: { x: 246, y: 300 },
  margins: { x: 298, y: 232 },
  stillwater: { x: 214, y: 210 },
  shattered_peaks: { x: 120, y: 168 },
  threshold_watch: { x: 186, y: 112 },
  unmade_country: { x: 272, y: 70 },
};

// Each run's small mark on the world map, near its zone and tied to its dot by a dotted track: a door for a dungeon,
// a banner for a raid. On the world map they only show where the runs are; the region's close-up is where they are
// tapped.
export const RUN_SPOTS = {
  ashen_crypt: { x: 70, y: 444 },
  wolfsbane_hollow: { x: 150, y: 460 },
  gallows_hill: { x: 306, y: 420 },
  drowned_chapel: { x: 174, y: 420 },
  emberfall_catacombs: { x: 110, y: 356 },
  cinder_maw: { x: 182, y: 356 },
  siege_of_thornwood: { x: 120, y: 513 },
  sunken_court: { x: 248, y: 432 },
  ember_conclave: { x: 126, y: 424 },
  // the campaign's chapters (step 4): only the next chapter's scroll shows, near its zone
  ch1: { x: 74, y: 474 }, ch2: { x: 154, y: 490 }, ch3: { x: 264, y: 376 }, ch4: { x: 52, y: 296 }, ch5: { x: 132, y: 282 },
  ch6: { x: 216, y: 300 }, ch7: { x: 268, y: 232 }, ch8: { x: 184, y: 210 }, ch9: { x: 156, y: 112 }, ch10: { x: 242, y: 70 },
};

// Places that are not zones. They open in later phases; tapping one says what it will hold.
export const PLACES = [
  { id: 'town', name: 'Millbrook', x: 32, y: 473,
    text: 'Millbrook is a market town now, under your keep, and its temple has opened its doors.' },
  { id: 'keep', name: 'Your keep', x: 34, y: 415,
    text: 'Your keep stands on the rise above Millbrook. It grows as it is built, and the Adventurers\' Guild will open in it, where companions are hired.' },
];

// Each region's ground on the map: its outline (to tint it, or cover it in fog while it is locked), its colour, where
// its name is written (`title`; `wrap` puts the last word on a second line), and where the padlock sits while it
// is locked.
export const REGION_MAP = {
  threshold: {
    color: '#8a6f9a',
    area: 'M0 0 H340 V140 C300 150 262 160 232 174 C196 190 150 196 104 200 C64 204 24 205 0 205 Z',
    title: { x: 66, y: 82 }, lock: { x: 186, y: 112 },
  },
  vale: {
    color: '#4f9a8a',
    area: 'M340 140 V268 C310 262 280 262 250 258 C220 254 190 245 174 232 C162 222 160 206 170 194 C192 188 212 182 232 174 C262 160 300 150 340 140 Z',
    title: { x: 292, y: 176, wrap: true }, lock: { x: 256, y: 222 },
  },
  frostmarch: {
    color: '#7fa3c0',
    area: 'M0 205 C24 205 64 204 104 200 C134 198 156 197 170 194 C160 206 162 222 174 232 C190 245 220 254 250 258 C280 262 310 262 340 268 V330 C280 336 200 330 150 338 C100 346 40 340 0 346 Z',
    title: { x: 54, y: 226 }, lock: { x: 162, y: 282 },
  },
  old_realm: {
    color: '#6f9a4a',
    area: 'M0 346 C40 340 100 346 150 338 C200 330 280 336 340 330 V530 H0 Z',
    title: { x: 62, y: 522 }, lock: { x: 170, y: 434 },
  },
};

// The close-ups (Phase 3, step 3, Rob's option C): tapping a region on the world map fills the map with it, so every
// zone, dungeon, raid and place has a marker a fingertip can hit (44 units across, each at least 46 from the next),
// with its name, and a run's chance after it. The map opens on the close-up of the hero's region; "World" goes back.
// Each close-up is 340 wide and `h` tall. `spots` are the zones, `runs` the dungeons and raids, `places` the town and
// the keep, each with its name below unless `label` says otherwise; the road comes in at `entry` (from the region
// before) and leaves at `exit` (towards the next), and `art` is the land drawn under it all (js/ui/map.js draws each
// kind). The runs were placed by a search for the nearest spots to their zones that keep every name clear of every
// marker, every other name and the hero standing on any zone or run (tools/check.mjs checks the spacing).
// `chapters` are the campaign's chapters told in the region (step 4), each a scroll with "Chapter 3" and the chance
// beside it. Only the next chapter is ever shown, so each keeps clear of every other marker, name and the hero, but
// not of the other chapters (placed by the same search).
export const CLOSE_UPS = {
  old_realm: {
    h: 480,
    spots: {
      millbrook: { x: 100, y: 360 }, thornwood: { x: 196, y: 414 }, wardens_ford: { x: 290, y: 352 }, cragside: { x: 290, y: 110 },
      marsh: { x: 232, y: 236 }, emberfall: { x: 150, y: 120 }, gilded_ossuary: { x: 50, y: 70 },
    },
    runs: {
      ashen_crypt: { x: 140, y: 336, label: 'right' }, wolfsbane_hollow: { x: 136, y: 448, label: 'left' },
      siege_of_thornwood: { x: 256, y: 440 }, gallows_hill: { x: 296, y: 40, label: 'left' },
      drowned_chapel: { x: 184, y: 236, label: 'left' }, sunken_court: { x: 284, y: 252 },
      emberfall_catacombs: { x: 88, y: 156 }, cinder_maw: { x: 144, y: 208, label: 'left' }, ember_conclave: { x: 212, y: 136 },
    },
    places: { town: { x: 36, y: 420 }, keep: { x: 40, y: 240 } },
    chapters: { ch1: { x: 50, y: 348 }, ch2: { x: 180, y: 312, label: 'right' }, ch3: { x: 174, y: 50, label: 'left' } },
    exit: { x: 112, y: 0 },
    art: [
      ['fields', 52, 386], ['fields', 130, 392], ['trees', 236, 392], ['trees', 158, 410], ['river', 0, 0], ['quarry', 268, 150],
      ['bog', 262, 210], ['reeds', 214, 270], ['ash', 120, 104], ['ruins', 118, 92], ['gilt', 50, 70], ['hills', 60, 300],
    ],
  },
  frostmarch: {
    h: 300,
    spots: { pale_road: { x: 70, y: 196 }, hollowpine: { x: 168, y: 140 }, rime_barrows: { x: 270, y: 196 } },
    runs: {},
    places: {},
    chapters: { ch4: { x: 114, y: 226 }, ch5: { x: 130, y: 114, label: 'left' }, ch6: { x: 218, y: 226 } },
    entry: { x: 112, y: 300 }, exit: { x: 300, y: 0 },
    art: [['snow', 0, 0], ['vault', 34, 252], ['pines', 136, 94], ['pines', 206, 104], ['mounds', 262, 254], ['peaks', 40, 70]],
  },
  vale: {
    h: 270,
    spots: { margins: { x: 254, y: 170 }, stillwater: { x: 106, y: 112 } },
    runs: {},
    places: {},
    chapters: { ch7: { x: 210, y: 184 }, ch8: { x: 56, y: 100 } },
    entry: { x: 290, y: 270 }, exit: { x: 60, y: 0 },
    art: [['grid', 0, 0], ['lake', 150, 150], ['lake', 70, 172], ['stake', 300, 120], ['contour', 160, 230]],
  },
  threshold: {
    h: 330,
    spots: { shattered_peaks: { x: 84, y: 236 }, threshold_watch: { x: 172, y: 152 }, unmade_country: { x: 268, y: 74 } },
    runs: {},
    places: {},
    chapters: { ch9: { x: 122, y: 140 }, ch10: { x: 222, y: 74, label: 'left' } },
    entry: { x: 220, y: 330 },
    art: [['peaks', 30, 180], ['peaks', 120, 290], ['seal', 172, 176], ['unmade', 0, 0], ['unfinished', 250, 40]],
  },
};
