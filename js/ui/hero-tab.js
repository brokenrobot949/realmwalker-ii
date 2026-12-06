// The Hero tab: the hero in their gear, who they are, their numbers, their bonuses, and the seven slots.

import { RACES } from '../../data/races.js';
import { CLASSES } from '../../data/classes.js';
import { SLOTS, RARITIES } from '../../data/items.js';
import { RACE_BONUS, START_CLASSES } from '../../data/heroes.js';
import { SpriteView } from '../sprite.js';
import { heroPower, xpToNext, startClassOf } from '../rules.js';
import { itemName } from '../loot.js';
import { gearKey } from './quest.js';
import { el, put, btn, num, duration, lookOf } from './dom.js';

const TURN = ['down', 'left', 'up', 'right'];

export function mountHero(section) {
  const canvas = el('canvas', { attrs: { 'aria-label': 'The hero in their gear' } });
  let facing = 0;
  const view = new SpriteView(canvas, { stageW: 70, stageH: 60, ground: 3, shadow: true });
  const turn = btn('Turn', () => { facing = (facing + 1) % 4; view.set({ facing: TURN[facing] }); }, 'btn small turn');
  section.append(el('div', { className: 'portrait' }, canvas, turn));
  const head = el('div', { className: 'card' });
  const facts = el('div', { className: 'facts' });
  const bonusCard = el('div', { className: 'card' });
  const slots = el('div', { className: 'slots' });
  section.append(el('div', { className: 'pad' }, head, facts, el('h2', { className: 'section-title', textContent: 'Worn' }), slots, bonusCard));

  let lookKey = '';
  let shownKey = '';
  return {
    update(save) {
      const hero = save.hero;
      const key = gearKey(hero);
      if (key !== lookKey) { lookKey = key; view.set({ look: lookOf(hero), anim: 'walk', facing: TURN[facing], still: true }); }
      // the rest changes slowly: redraw it only when something shown has changed
      const shown = `${key}|${hero.name}|${hero.level}|${hero.xp}|${hero.gold}|${Math.floor(hero.stats.questSeconds / 60)}|${hero.stats.found}`;
      if (shown === shownKey) return;
      shownKey = shown;
      put(head, el('h2', { textContent: hero.name }),
        el('p', { className: 'sub', textContent: `${RACES[hero.race].name} ${CLASSES[hero.cls].name}, level ${hero.level}` }));
      const fact = (value, label) => el('div', { className: 'fact' }, el('b', { textContent: value }), el('span', { textContent: label }));
      put(facts,
        fact(num(heroPower(hero)), 'Power (what worn gear adds up to)'),
        fact(num(hero.gold), 'Gold'),
        fact(num(xpToNext(hero.level) - hero.xp), `XP to level ${hero.level + 1}`),
        fact(duration(hero.stats.questSeconds), 'Time questing'),
        fact(num(hero.stats.found), 'Pieces found'),
        fact(num(hero.stats.gold), 'Gold earned in all'));
      put(slots, SLOTS.map((s) => {
        const item = hero.gear[s.id];
        const row = el('div', { className: 'slot' + (item ? '' : ' empty') },
          el('span', { className: 'k', textContent: s.name }),
          el('span', { className: 'n' + (item ? ' rarity' : ''), textContent: item ? itemName(item) : 'Nothing yet' }),
          el('span', { className: 'p', textContent: item ? `${RARITIES[item.rarity].name}, ${item.power}` : '' }));
        if (item) row.style.setProperty('--r', RARITIES[item.rarity].color);
        return row;
      }));
      const race = RACE_BONUS[hero.race], cls = START_CLASSES[startClassOf(hero.cls)];
      put(bonusCard, el('h2', { textContent: 'Bonuses' }),
        el('p', { className: 'bonus' }, el('b', { textContent: `${RACES[hero.race].name}: ` }), race.text,
          race.later ? el('span', { className: 'later', textContent: ' (once runs are built)' }) : race.laterText ? el('span', { className: 'later', textContent: ` (${race.laterText} once it is built)` }) : null),
        el('p', { className: 'bonus' }, el('b', { textContent: `${CLASSES[hero.cls].name}: ` }), cls.perk.text,
          cls.perk.later ? el('span', { className: 'later', textContent: ' (once runs are built)' }) : null),
        el('p', { className: 'hint', textContent: `A ${CLASSES[hero.cls].name} answers ${cls.answers} in runs, and becomes ${cls.paths.replace(' at level 20', '')} at level 20. Runs and evolutions come in later builds.` }));
    },
  };
}
