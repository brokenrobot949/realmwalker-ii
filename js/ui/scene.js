// The questing scene: the zone's backdrop (css/backdrops.css), scrolling while the hero walks, the time of day from
// the device's clock, and the hero on top. At camp the backdrop stands still and a fire burns. The companion along (Phase
// 4, step 3) walks a little behind the hero, and at camp stands (or sits, while the hero rests) on the far side of them
// from the fire. Exported for the map's region cards: `stillScene`, a backdrop on its own.

import { SpriteView, SCALE } from '../sprite.js';
import { el } from './dom.js';
import { makeCampfire } from './campfire.js';
import { holeCanvas } from './treasure-px.js';
import { weatherNow, setWeather } from './weather.js';

const STAGE_H = 70; // sprite pixels: the scene is this tall times 4 (as in Tavernborn's hero scene)
const GROUND = 11; // sprite pixels from the bottom to the hero's feet, above the task line
const WALK_PX_PER_S = 110; // how fast the ground passes a walking hero, in screen pixels

// dawn 5 to 7, day 7 to 18, dusk 18 to 21, night after, on this device's clock (as in Tavernborn)
export function timeOfDay(date = new Date()) {
  const h = date.getHours() + date.getMinutes() / 60;
  return h < 5 || h >= 21 ? 'night' : h < 7 ? 'dawn' : h < 18 ? 'day' : 'dusk';
}

// Backdrops with no open sky (no stars at night).
const COVERED = new Set(['ossuary']);

// Each backdrop is two tracks (sky, ground) of three tiles (plain, mirrored, plain) that slide two tiles and loop.
function tracks() {
  const tiles = (ground) => [0, 1, 2].map((i) => el('div', { className: 'bd' + (i === 1 ? ' flip' : '') }, ground ? el('i') : null));
  return [el('div', { className: 'bd-track sky' }, tiles(false)), el('div', { className: 'bd-track ground' }, tiles(true))];
}

// A backdrop standing still with nobody in it, at this time of day (the map's region cards show a strip of one).
export function stillScene(backdrop) {
  return el('div', { className: 'scene' + (COVERED.has(backdrop) ? '' : ' open-sky'), attrs: { 'data-bg': backdrop, 'data-time': timeOfDay(), 'aria-hidden': 'true' } },
    tracks(), el('div', { className: 'sky-tint' }), el('div', { className: 'stars' }));
}

export function makeScene({ label = 'The hero' } = {}) {
  const canvas = el('canvas', { attrs: { 'aria-label': label } });
  const partnerCanvas = el('canvas', { className: 'partner', attrs: { 'aria-hidden': 'true' } });
  const fire = makeCampfire();
  const hole = el('div', { className: 'scene-hole', hidden: true, attrs: { 'aria-hidden': 'true' } }); // a treasure map's dig
  const wx = el('div', { className: 'weather', attrs: { 'aria-hidden': 'true' } }); // the zone's weather (Phase 8, step 5)
  const node = el('div', { className: 'scene outdoor' }, tracks(), el('div', { className: 'sky-tint' }), el('div', { className: 'stars' }), wx, fire, hole, partnerCanvas, canvas);
  node.style.height = `${STAGE_H * SCALE}px`;
  const view = new SpriteView(canvas, { stageW: 80, stageH: STAGE_H, ground: GROUND, shadow: true });
  const partnerView = new SpriteView(partnerCanvas, { stageW: 48, stageH: STAGE_H, ground: GROUND, shadow: true });
  new ResizeObserver(() => {
    const w = Math.max(64, Math.min(110, Math.floor(node.clientWidth / SCALE)));
    if (w !== view.stageW) view.resize(w);
    node.style.setProperty('--ground-time', ((2 * node.clientWidth) / WALK_PX_PER_S).toFixed(2) + 's');
  }).observe(node);

  let lookKey = '', partnerKey = '', weatherKey = '', holeAt = null;
  return {
    node,
    view,
    // zone: the zone, whose weather shows (Phase 8, step 5); backdrop: a zone's backdrop id; walking: the hero walks and the ground scrolls; camp: the fire is lit; sit: the
    // hero sits by it (resting, Phase 3); dig: how far the hole has got (0 to 2), the hero digging beside it (js/ui/treasure.js), or null; partner: the companion along ({ look, key }, js/ui/dom.js partnerOf) or null
    update({ zone = null, backdrop, walking, camp, sit = false, dig = null, look, key, partner = null }) {
      if (node.dataset.bg !== backdrop) node.dataset.bg = backdrop;
      const weather = zone ? weatherNow(zone.weather, zone.id) : 'clear';
      if (weather !== weatherKey) { weatherKey = weather; setWeather(wx, weather); }
      const t = timeOfDay();
      if (node.dataset.time !== t) node.dataset.time = t;
      node.classList.toggle('open-sky', !COVERED.has(backdrop));
      node.classList.toggle('moving', walking);
      node.classList.toggle('camp', camp);
      const want = `${key}|${walking}|${sit}|${dig != null}`;
      if (want !== lookKey) {
        lookKey = want;
        view.set({ look, anim: sit ? 'sit' : dig != null ? 'thrust' : 'walk', facing: walking || dig != null ? 'right' : sit ? 'left' : 'down', still: !walking && !sit && dig == null });
      }
      if (dig !== holeAt) { holeAt = dig; hole.hidden = dig == null; hole.replaceChildren(...(dig == null ? [] : [holeCanvas(dig, SCALE)])); }
      partnerCanvas.hidden = !partner;
      partnerCanvas.classList.toggle('behind', walking || dig != null);
      const pk = partner ? `${partner.key}|${walking}|${sit}|${dig != null}` : '';
      if (partner && pk !== partnerKey) partnerView.set({ look: partner.look, anim: sit ? 'sit' : 'walk', facing: walking || dig != null ? 'right' : 'left', still: !walking && !sit });
      partnerKey = pk;
    },
  };
}
