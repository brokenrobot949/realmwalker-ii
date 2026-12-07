// The Hero tab: the hero in their gear, who they are (with the fork ahead once it is reached), how far the campaign has come (with its finished chapters to read
// again), their numbers (power, injuries and renown from runs), their bonuses, and the seven slots.

import { RACES } from '../../data/races.js';
import { CLASSES } from '../../data/classes.js';
import { SLOTS, RARITIES } from '../../data/items.js';
import { RACE_BONUS } from '../../data/heroes.js';
import { SpriteView } from '../sprite.js';
import { xpToNext, evolveOptions, nextClasses, classAnswers, classBonusText, lineOf } from '../rules.js';
import { runPower, restSeconds, nextChapter } from '../runs.js';
import { CHAPTERS, CAMPAIGN } from '../../data/campaign.js';
import { templeCard } from './temple.js';
import { itemName } from '../loot.js';
import { el, put, btn, num, duration, lookOf, gearKey, PET_REACH } from './dom.js';
import { icon } from './icons.js';

const TURN = ['down', 'left', 'up', 'right'];
const an = (name) => (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name;

export function mountHero(section, app) {
  const canvas = el('canvas', { attrs: { 'aria-label': 'The hero in their gear' } });
  let facing = 0;
  const view = new SpriteView(canvas, { stageW: 70, stageH: 60, ground: 3, shadow: true });
  const turn = btn('Turn', () => { facing = (facing + 1) % 4; view.set({ facing: TURN[facing] }); }, 'btn small turn');
  section.append(el('div', { className: 'portrait' }, canvas, turn));
  const head = el('div', { className: 'card' });
  const forkNote = el('div', { className: 'fork-note', hidden: true });
  const facts = el('div', { className: 'facts' });
  const hurtCard = el('div', { className: 'card hurt-card' });
  const storyCard = el('div', { className: 'card story-card' });
  const bonusCard = el('div', { className: 'card' });
  const slots = el('div', { className: 'slots' });
  section.append(el('div', { className: 'pad' }, head, forkNote, hurtCard, storyCard, facts, el('h2', { className: 'section-title', textContent: 'Worn' }), slots, bonusCard));

  let lookKey = '';
  let shownKey = '';
  let hurtKey = ''; // the hurt card is redrawn only when it changes, so its button stays put under a finger
  return {
    update(save) {
      const hero = save.hero;
      const key = gearKey(hero);
      if (key !== lookKey) {
        lookKey = key;
        const look = lookOf(hero);
        const wide = look.fx?.pet ? 2 * PET_REACH + 4 : 70; // room for the wolf at heel, whichever way the hero faces
        if (view.stageW !== wide) view.resize(wide);
        view.set({ look, anim: 'walk', facing: TURN[facing], still: true });
      }
      // the rest changes slowly: redraw it only when something shown has changed
      const a = save.activity;
      const shown = `${key}|${hero.name}|${hero.level}|${hero.xp}|${hero.gold}|${Math.floor(hero.stats.questSeconds / 60)}|${hero.stats.found}|${hero.injuries}|${hero.renown}|${a.kind}|${hero.stats.runs}|${hero.chapters}`;
      if (shown === shownKey) return;
      shownKey = shown;
      put(head, el('h2', { textContent: hero.name }),
        el('p', { className: 'sub', textContent: `${RACES[hero.race].name} ${CLASSES[hero.cls].name}, level ${hero.level}` }));
      // the fork ahead, once reached: the choice waits for the player (not in a run)
      const options = evolveOptions(hero);
      forkNote.hidden = !options.length;
      if (options.length) {
        put(forkNote, el('p', {}, el('b', { textContent: `Level ${CLASSES[options[0]].level}: ` }),
          `the road forks. ${hero.name} can become ${options.map((id) => an(CLASSES[id].name)).join(' or ')}.${a.kind === 'run' ? ' The choice waits until the run is over.' : ''}`),
          a.kind === 'run' ? null : btn('Choose', () => app.choose(), 'btn primary'));
      }
      const fact = (value, label) => el('div', { className: 'fact' }, el('b', { textContent: value }), el('span', { textContent: label }));
      // injuries, and a rest to heal them
      hurtCard.hidden = !hero.injuries;
      const hurt = `${hero.name}|${hero.injuries}|${a.kind}|${hero.race}|${Math.floor(save.clock / 60000)}`;
      if (hero.injuries && hurt !== hurtKey) {
        hurtKey = hurt;
        const busy = a.kind === 'run' || a.kind === 'rest';
        put(hurtCard, el('p', { className: 'hurt' }, icon('heart'), el('b', { textContent: hero.injuries >= 2 ? ' Badly hurt: two injuries' : ' Hurt: one injury' })),
          el('p', { className: 'sub', textContent: hero.injuries >= 2
            ? `${hero.name} cannot go into a run until rested. Six hours heal both.`
            : `${hero.name} can still go into runs; a second injury, and they must rest. Four hours heal it.` }),
          a.kind === 'rest' ? el('p', { className: 'sub', textContent: 'Resting now (see the Map).' })
            : busy ? null : btn(`Rest ${Math.round(restSeconds(hero, hero.injuries) / 360) / 10} hours`, () => app.rest(), 'btn primary wide'),
          a.kind === 'run' ? null : el('p', { className: 'temple-head' }, icon('heart', 'icon tmark'), el('b', { textContent: ' The temple in Millbrook' })),
          a.kind === 'run' ? null : templeCard(save, app));
      }
      // the campaign: how far it has come, the next chapter, and the finished ones to read again
      const next = nextChapter(hero);
      put(storyCard, el('p', { className: 'story-head' }, icon('scroll', 'icon cmark'), el('b', { textContent: ` ${CAMPAIGN.name}` }), el('span', { textContent: `: ${hero.chapters} of ${CHAPTERS.length} chapters told` })),
        el('p', { className: 'sub', textContent: !next ? CAMPAIGN.told : hero.level >= next.level ? `Next: chapter ${next.chapter}, ${next.title}. Its scroll is on the Map.` : `Chapter ${next.chapter} opens at level ${next.level}.` }),
        hero.chapters ? el('div', { className: 'reread' }, CHAPTERS.slice(0, hero.chapters).map((d) => btn(`${d.chapter}`, () => app.read(d.id), 'btn small', { attrs: { 'aria-label': `Read chapter ${d.chapter}, ${d.title}, again` } }))) : null);
      put(facts,
        fact(num(runPower(hero)), 'Power (10 + 5 a level + gear worn)'),
        fact(num(hero.renown), 'Renown (from cleared runs)'),
        fact(num(hero.gold), 'Gold'),
        fact(num(xpToNext(hero.level) - hero.xp), `XP to level ${hero.level + 1}`),
        fact(duration(hero.stats.questSeconds), 'Time questing'),
        fact(num(hero.stats.found), 'Pieces found'),
        fact(`${num(hero.stats.clears)} of ${num(hero.stats.runs)}`, 'Runs cleared'),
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
      const race = RACE_BONUS[hero.race], c = CLASSES[hero.cls];
      const fork = nextClasses(hero.cls);
      const line = lineOf(hero.cls);
      const ahead = fork.length ? ` ${an(c.name).replace(/^a/, 'A')} becomes ${fork.map((id) => an(CLASSES[id].name)).join(' or ')} at level ${CLASSES[fork[0]].level}.` : '';
      put(bonusCard, el('h2', { textContent: 'Bonuses' }),
        el('p', { className: 'bonus' }, el('b', { textContent: `${RACES[hero.race].name}: ` }), race.text,
          race.later ? el('span', { className: 'later', textContent: ' (once runs are built)' }) : race.laterText ? el('span', { className: 'later', textContent: ` (${race.laterText} once it is built)` }) : null),
        el('p', { className: 'bonus' }, el('b', { textContent: `${c.name}: ` }), classBonusText(hero.cls)),
        el('p', { className: 'hint', textContent: `${line.length > 1 ? `${line.map((id) => CLASSES[id].name).join(', then ')}. ` : ''}${an(c.name).replace(/^a/, 'A')} answers ${classAnswers(hero.cls).join(' and ')} in runs.${ahead} From level 5 a Warden escort answers another of a run's traits, until companions join.` }));
    },
  };
}
