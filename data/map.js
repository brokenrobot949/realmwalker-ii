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

// Each dungeon's marker: a door of its own near its zone, tied to the zone's dot by a dotted track, with this hero's
// chance under it (or the level it opens at; `label: 'left'` puts it to the left). Tapping it opens the run card. Like a zone's dot it is a tap target 44
// units across, so each door stands at least 44 units from every zone, place and other door (tools/check.mjs), off
// the names and clear of the hero standing on any dot. Placed by a search over the Old Realm for the nearest spots
// that fit; the Old Realm was drawn taller to make room for them.
export const RUN_SPOTS = {
  ashen_crypt: { x: 70, y: 444 },
  wolfsbane_hollow: { x: 150, y: 460 },
  gallows_hill: { x: 306, y: 420 },
  drowned_chapel: { x: 174, y: 420, label: 'left' },
  emberfall_catacombs: { x: 110, y: 356 },
  cinder_maw: { x: 182, y: 356 },
};

// Places that are not zones. They open in later phases; tapping one says what it will hold.
export const PLACES = [
  { id: 'town', name: 'Millbrook', x: 32, y: 473,
    text: 'Millbrook is a market town now, under your keep. Its temple will heal the hurts of dungeons and raids; the shop, the blacksmith and the enchanter come after.' },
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
