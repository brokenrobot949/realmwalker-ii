// The Sigil Book on the Hero tab's Gear (the Sigils, tools/sigils-plan.md): the four places a sigil is carried (helm, armour,
// gloves, boots), each tapped open to pick another drawn sigil of its slot or none; a row for each set with a sigil drawn, with
// "Carry the {Set} sigils"; and what the sets carried do. Not changed in a run. `bookKey` says when it needs drawing again.

import { SET_BY_ID, SET_SLOTS, SET_ANSWER_AT, SET_ROLE_AT } from '../../data/sets.js';
import { ROLES } from '../../data/companions.js';
import { setsDrawn, sigilsDrawn, allCarried, setsCarried, setRoleWords, hasSigil } from '../sets.js';
import { firstName } from '../chronicle.js';
import { el, btn, put } from './dom.js';
import { icon } from './icons.js';

const PLACE = { helm: 'Helm', armour: 'Armour', gloves: 'Gloves', boots: 'Boots' };

export const bookKey = (save) => `${JSON.stringify(save.hero.sigils)}|${Object.values(save.hero.carry).join()}|${save.activity.kind === 'run'}`;

// What a set's carried sigils do: "Rimelock set, 2 of 4 carried: answers Armoured" (the Record's bonuses use it too).
export function carriedWords(hero, id) {
  const set = SET_BY_ID[id], n = setsCarried(hero)[id] ?? 0;
  const does = n >= SET_ROLE_AT ? `: answers ${set.trait}; ${ROLES[set.role].name}, ${setRoleWords(set)}` : n >= SET_ANSWER_AT ? `: answers ${set.trait}` : '';
  return `${set.word} set, ${n} of 4 carried${does}`;
}

export function sigilBook(app) {
  const box = el('div', { className: 'sigil-book' });
  let open = null; // the place tapped open
  let save = null;
  const draw = (next = save) => {
    save = next;
    if (!save?.hero) return;
    const hero = save.hero, running = save.activity.kind === 'run';
    const place = (slot) => {
      const id = hero.carry[slot], any = setsDrawn(hero).some((s) => hasSigil(hero, s.id, slot));
      const now = id ? `${SET_BY_ID[id].word} sigil` : any ? 'Nothing carried.' : `No ${slot} sigil drawn yet.`;
      const live = id && (setsCarried(hero)[id] ?? 0) >= SET_ANSWER_AT; // its set's bonus is working
      const row = el('button', { type: 'button', className: `sigil-place${id ? ' on' : ''}${live ? ' active' : ''}${open === slot ? ' open' : ''}`, disabled: running || !any,
        attrs: { 'aria-expanded': String(open === slot) }, onclick: () => { open = open === slot ? null : slot; draw(); } },
      el('b', { textContent: PLACE[slot] }), el('span', { textContent: now }));
      if (open !== slot || running) return row;
      const choices = setsDrawn(hero).filter((s) => hasSigil(hero, s.id, slot)).map((s) =>
        btn(s.word, () => { open = null; app.carry(slot, s.id); }, `btn small${id === s.id ? ' on' : ''}`, { disabled: id === s.id }));
      choices.push(btn('Carry nothing', () => { open = null; app.carry(slot, ''); }, 'btn small', { disabled: !id }));
      return el('div', { className: 'sigil-slot' }, row, el('div', { className: 'sigil-pick' }, choices));
    };
    const setRow = (s) => {
      const n = sigilsDrawn(hero, s.id);
      const act = allCarried(hero, s.id) ? el('span', { className: 'sub', textContent: `All ${n} carried.` })
        : btn(`Carry the ${s.word} sigils (${n})`, () => app.carrySet(s.id), 'btn small', { disabled: running });
      return el('div', { className: 'sigil-set' }, el('span', { className: 'sigil-name', textContent: `${s.word} · ${n} of 4 drawn` }), act);
    };
    const carried = Object.keys(setsCarried(hero));
    put(box,
      el('h3', {}, icon('sigil', 'icon'), el('span', { textContent: 'Sigil Book' })),
      el('p', { className: 'sub', textContent: `${firstName(hero)} carries up to four sigils, one each for helm, armour, gloves and boots. Two of one set answer its trait in every run; four add its role, and +2% power in its own run.` }),
      running ? el('p', { className: 'hint', textContent: 'Sigils are changed once the run is over.' }) : null,
      el('div', { className: 'sigil-places' }, SET_SLOTS.map(place)),
      ...carried.map((id) => el('p', { className: `gear-set${setsCarried(hero)[id] >= SET_ANSWER_AT ? ' active' : ''}`, textContent: carriedWords(hero, id) })),
      ...setsDrawn(hero).map(setRow));
  };
  return { node: box, draw };
}
