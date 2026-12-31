// Hero creation: the look (race, build, skin, hair, beard, tail), the starting class, and a name from Realmwalker's
// race-styled generator, with a live sprite preview (design doc, The hero: Creation). The preview wears the
// starting kit; on the class step it plays the class's attack.

import { RACES, HAIR_STYLES, HAIR_COLORS, BEARDS } from '../../data/races.js';
import { CLASSES } from '../../data/classes.js';
import { RACE_BONUS, START_CLASSES } from '../../data/heroes.js';
import { SWATCHES } from '../../data/sprite-layers.js';
import { SpriteView, heroLook } from '../sprite.js';
import { defaultLook, randomLook, randomName, cleanName } from '../hero.js';
import { el, put, btn, pressBtn } from './dom.js';

const STEPS = ['Look', 'Class', 'Name'];
const pretty = (id) => id.replaceAll('_', ' ');
const KIT = { weapon: { rarity: 0 }, armour: { rarity: 0 } };

// `save` supplies the seeded dice for names and random looks; `onDone({ name, cls, look })` begins the hero.
// `onLoad(text)` loads a save string instead (a new device has no hero yet); it throws with a plain message.
// After a rite of retiring (Phase 7, step 2) `rebirth` heads it "A new hero" with what the old hero leaves (`from`), with no save
// string to load, and its first Back goes back to the game (`onBack`), leaving the old hero as they were.
export function mountCreate(root, save, onDone, onLoad, rebirth = null) {
  const draft = { ...defaultLook('human'), cls: 'squire', name: '' };
  let suggested = (draft.name = randomName(save, draft.race, draft.cls));
  let step = 0;

  const canvas = el('canvas', { attrs: { 'aria-label': 'Your hero' } });
  const view = new SpriteView(canvas, { stageW: 64, stageH: 60, ground: 3, shadow: true });
  const stage = el('div', { className: 'stage' }, canvas);
  // Room for the attack on the class step: the Squire's sword reaches 48 pixels past the middle, so the stage is as wide as the phone
  // allows and, on a narrow one, the hero stands a little left of its middle.
  const REACH = 50, WIDE = 2 * REACH;
  function widen(on) {
    const seen = on ? Math.min(WIDE, Math.max(REACH + 20, Math.floor(((stage.parentElement?.clientWidth || window.innerWidth) - 26) / view.viewScale))) : 64;
    if (view.stageW !== (on ? WIDE : 64)) view.resize(on ? WIDE : 64);
    stage.style.width = `${seen * view.viewScale}px`;
    canvas.style.marginLeft = on ? `${(seen - WIDE) * view.viewScale}px` : '';
  }
  const stepRow = el('div', { className: 'steps' });
  const body = el('section', { className: 'create-body' });
  const nav = el('div', { className: 'create-nav' });
  const wrap = el('div', { className: 'create' },
    rebirth
      ? el('header', { className: 'create-head' }, el('h1', { textContent: rebirth.title }), el('p', { className: 'hint from-line', textContent: rebirth.from }))
      : el('header', { className: 'create-head' }, el('h1', { textContent: 'Realmwalker II' }), el('p', { className: 'hint', textContent: 'Fifteen years on, the Old Realm needs a hero.' })),
    el('div', { className: 'create-stage' }, stage),
    stepRow, body, nav, rebirth ? null : loadBox());
  root.append(wrap);

  const field = (label, ...kids) => el('div', { className: 'field' }, el('span', { className: 'label', textContent: label }), el('div', { className: 'choices' }, ...kids));
  const swatches = (names, palette, value, onPick) => names.map((n) => {
    const b = pressBtn('', value === n, () => { onPick(n); render(); }, 'btn swatch');
    b.style.background = palette[n] ?? '#888';
    b.setAttribute('aria-label', pretty(n));
    b.title = pretty(n);
    return b;
  });

  function setRace(id) {
    const keepColor = draft.hairColor;
    Object.assign(draft, defaultLook(id), { hairColor: keepColor });
    if (draft.name === suggested) draft.name = suggested = randomName(save, id, draft.cls); // an untouched name follows the race
  }

  const bonusLine = (b) => el('p', { className: 'hint' }, el('b', { textContent: `${RACES[draft.race].name}: ` }), b.text,
    b.later ? ' (this matters once runs are built)' : b.laterText ? ` (${b.laterText} matters once it is built)` : '');

  function stepLook() {
    const race = RACES[draft.race];
    const build = race.builds.find((b) => b.id === draft.build);
    const hair = el('select', { className: 'pick', attrs: { 'aria-label': 'Hair style' } });
    for (const [v, text] of [['none', 'None'], ...HAIR_STYLES.map((h) => [h.id, h.label])]) hair.append(el('option', { value: v, textContent: text, selected: v === draft.hairStyle }));
    hair.onchange = () => { draft.hairStyle = hair.value; render(); };
    return [
      el('div', { className: 'field' }, el('span', { className: 'label', textContent: 'Race' }),
        el('div', { className: 'choices three' }, Object.entries(RACES).map(([id, r]) => pressBtn(r.name, draft.race === id, () => { setRace(id); render(); })))),
      bonusLine(RACE_BONUS[draft.race]),
      field('Build', race.builds.map((b) => pressBtn(b.label, draft.build === b.id, () => { draft.build = b.id; draft.beard = b.beardOn ? 'long' : b.beard ? draft.beard : null; render(); }))),
      field('Skin', swatches(race.skins, SWATCHES.skin, draft.skin, (n) => { draft.skin = n; })),
      el('div', { className: 'field' }, el('span', { className: 'label', textContent: 'Hair' }), hair),
      field('Hair colour', swatches(HAIR_COLORS, SWATCHES.hair, draft.hairColor, (n) => { draft.hairColor = n; })),
      build.beard ? field('Beard', pressBtn('None', !draft.beard, () => { draft.beard = null; render(); }), BEARDS.map((b) => pressBtn(b.label, draft.beard === b.id, () => { draft.beard = b.id; render(); }))) : null,
      race.tail ? field('Tail', pressBtn('Tail', draft.tail, () => { draft.tail = true; render(); }), pressBtn('No tail', !draft.tail, () => { draft.tail = false; render(); })) : null,
      el('div', { className: 'row' }, btn('Random look', () => { Object.assign(draft, randomLook(save, draft.race)); render(); })),
    ];
  }

  function stepClass() {
    return [
      el('div', { className: 'field' }, el('span', { className: 'label', textContent: 'Starting class' }),
        ...Object.entries(START_CLASSES).map(([id, c]) => {
          const b = el('button', { type: 'button', className: 'class-card', onclick: () => { draft.cls = id; if (draft.name === suggested) draft.name = suggested = randomName(save, draft.race, id); render(); } },
            el('b', { textContent: CLASSES[id].name }),
            el('span', { textContent: c.blurb }),
            el('span', { textContent: `${c.gear}. ${c.perk.text}${c.perk.later ? ' (once runs are built)' : ''}.` }),
            el('span', { textContent: `Answers ${c.answers} in runs. ${c.paths}.` }));
          b.setAttribute('aria-pressed', String(draft.cls === id));
          return b;
        })),
    ];
  }

  function stepName() {
    const input = el('input', { className: 'text-input', type: 'text', value: draft.name, maxLength: 20, autocomplete: 'off', attrs: { 'aria-label': 'Hero name' } });
    input.oninput = () => { draft.name = input.value; nextBtn.disabled = !cleanName(draft.name); };
    return [
      el('div', { className: 'field' }, el('span', { className: 'label', textContent: 'Name' }), input),
      el('div', { className: 'row' }, btn('Suggest another', () => { draft.name = suggested = randomName(save, draft.race, draft.cls); render(); })),
      el('p', { className: 'hint', textContent: `Type a name, or tap for another ${RACES[draft.race].name} name. ${draft.name.trim() ? cleanName(draft.name) : 'The hero'} will set out for Millbrook Fields at once, and keep questing while the game is closed.` }),
    ];
  }

  // A hero from another device: paste their save string instead of making a new one.
  function loadBox() {
    const input = el('textarea', { className: 'save-text', placeholder: 'Paste a save string here (it starts with RW2.)', attrs: { 'aria-label': 'Save string to load' } });
    const msg = el('p', { className: 'msg' });
    return el('details', { className: 'card create-load' },
      el('summary', { textContent: 'Have a save string? Load your hero' }),
      el('p', { className: 'sub', textContent: 'Make one in Settings on the device your hero is on, then paste it here.' }),
      input,
      el('div', { className: 'row' }, btn('Load it', () => {
        try { onLoad(input.value); } catch (err) { msg.className = 'msg bad'; msg.textContent = err.message; }
      }, 'btn'), msg));
  }

  let nextBtn;
  function render() {
    const look = heroLook({ ...draft, gear: KIT });
    widen(step === 1);
    view.set({ look, anim: step === 1 ? CLASSES[draft.cls].attack : 'walk', facing: step === 1 ? 'right' : 'down' });
    put(stepRow, STEPS.map((s, i) => el('span', { className: i === step ? 'on' : '', textContent: `${i + 1}. ${s}` })));
    const last = step === STEPS.length - 1;
    nextBtn = btn(last ? 'Begin' : 'Next', () => {
      if (!last) { step += 1; render(); window.scrollTo(0, 0); return; }
      window.removeEventListener('resize', turned);
      view.destroy();
      const { name, cls, race, build, skin, hairStyle, hairColor, beard, tail } = draft;
      onDone({ name: cleanName(name), cls, look: { race, build, skin, hairStyle, hairColor, beard, tail } });
    }, 'btn primary');
    nextBtn.disabled = last && !cleanName(draft.name);
    const back = step === 0 && rebirth ? btn('Not yet', () => { window.removeEventListener('resize', turned); view.destroy(); rebirth.onBack(); }, 'btn')
      : btn('Back', () => { step -= 1; render(); window.scrollTo(0, 0); }, 'btn', { disabled: step === 0 });
    put(nav, back, nextBtn);
    put(body, [stepLook, stepClass, stepName][step]());
  }
  render();
  const turned = () => widen(step === 1); // the phone turned on its side
  window.addEventListener('resize', turned);
  return { destroy: () => { window.removeEventListener('resize', turned); view.destroy(); } };
}
