// The Quest tab, the game's home screen for now (the world map comes in Phase 3): the hero walking the zone's
// backdrop, the session under way, and the zones to send them to, region by region. A region the hero has not
// reached shows as one locked card (the map will show it under fog).

import { ZONES, ZONE_BY_ID, REGIONS } from '../../data/zones.js';
import { BEAT, SESSION, xpToNext, xpRate, goldRate, dropChance } from '../rules.js';
import { zoneOpen } from '../actions.js';
import { makeScene } from './scene.js';
import { icon } from './icons.js';
import { el, put, btn, bar, num, pct, setText, shortTime, clockTime, lookOf } from './dom.js';

export function mountQuest(section, app) {
  const scene = makeScene({ label: 'The hero at work' });
  const where = el('div', { className: 'scene-label' });
  const task = el('span');
  const beatBar = bar('thin');
  section.append(el('div', { className: 'scene-wrap' }, scene.node, where, el('div', { className: 'scene-task' }, task, beatBar)));

  const levelLine = el('div', { className: 'split' });
  const xpBar = bar('xp');
  const rates = el('p', { className: 'sub' });
  const status = el('h2');
  const sessionLine = el('div', { className: 'split' });
  const sessionBar = bar();
  const again = el('div');
  const card = el('div', { className: 'card' }, status, sessionBar, sessionLine, rates, levelLine, xpBar, again);
  const zones = el('div', { className: 'zones' });
  section.append(el('div', { className: 'pad' }, card, zones));

  let zonesKey = '';
  let againKey = '';
  return {
    update(save) {
      const hero = save.hero, a = save.activity, zone = ZONE_BY_ID[a.zone];
      const questing = a.kind === 'quest';
      scene.update({ backdrop: zone.backdrop, walking: questing, camp: !questing, look: lookOf(hero), key: gearKey(hero) });
      setText(where, zone.name);
      setText(task, questing ? zone.tasks[a.task] ?? zone.tasks[0] : `${hero.name} is at camp, waiting for word.`);
      beatBar.hidden = !questing;
      beatBar.set(a.beat / BEAT);

      setText(status, questing ? `Questing in ${zone.name}` : `At camp in ${zone.name}`);
      sessionBar.set(questing ? a.secs / SESSION : 1);
      setText(sessionLine, questing
        ? `${shortTime(SESSION - a.secs)} left of 8 hours · next find roll in ${clockTime(BEAT - a.beat)}`
        : `The eight-hour session is over.`);
      setText(rates, `${num(xpRate(hero, zone))} XP and ${num(goldRate(hero, zone))} gold an hour, a ${pct(dropChance(hero, zone))} chance of a find every two minutes.`);
      const need = xpToNext(hero.level);
      put(levelLine, el('span', { textContent: `Level ${hero.level}` }), el('span', { textContent: `${num(hero.xp)} / ${num(need)} XP` }));
      xpBar.set(hero.xp / need);
      const ak = questing ? 'q' : `c${a.zone}`;
      if (ak !== againKey) {
        againKey = ak;
        put(again, questing ? null : btn(`Quest again in ${zone.name}`, () => app.quest(zone.id), 'btn primary wide'));
      }

      // the zone list changes only with the level and the zone
      const key = `${hero.level}|${a.zone}|${a.kind}`;
      if (key === zonesKey) return;
      zonesKey = key;
      const zoneCard = (z) => {
        const open = zoneOpen(hero, z);
        const here = z.id === a.zone;
        const b = el('button', { type: 'button', className: 'zone' + (here ? ' here' : '') + (open ? '' : ' locked') },
          el('span', { className: 'name' }, el('span', { textContent: z.name }), here ? el('em', { textContent: questing ? 'Questing' : 'Camp' }) : !open ? icon('lock') : null),
          el('span', { className: 'what', textContent: open
            ? `From level ${z.level}. ${num(xpRate(hero, z))} XP and ${num(goldRate(hero, z))} gold an hour; about ${Math.round(dropChance(hero, z) * 30 * 10) / 10} finds an hour.`
            : `Opens at level ${z.level}. ${z.blurb}` }));
        if (!open) b.disabled = true;
        else if (!(here && questing)) b.onclick = () => app.quest(z.id);
        else b.setAttribute('aria-current', 'true');
        return b;
      };
      put(zones, REGIONS.map((r) => {
        const its = ZONES.filter((z) => z.region === r.id);
        const opens = Math.min(...its.map((z) => z.level));
        const title = el('h2', { className: 'section-title', textContent: r.name });
        if (hero.level >= opens) return [title, ...its.map(zoneCard)];
        const locked = el('div', { className: 'zone locked' },
          el('span', { className: 'name' }, el('span', { textContent: `${its.length} zones` }), icon('lock')),
          el('span', { className: 'what', textContent: `Opens at level ${opens}. ${r.thread}` }));
        return [title, locked];
      }).flat());
    },
  };
}

// What the hero wears, as a short key: the scene redraws the sprite only when it changes.
export const gearKey = (hero) => [hero.race, hero.build, hero.skin, hero.hairStyle, hero.hairColor, hero.beard, hero.tail, hero.cls,
  ...Object.values(hero.gear).map((i) => (i ? `${i.rarity}${i.kind}` : '-'))].join('|');
