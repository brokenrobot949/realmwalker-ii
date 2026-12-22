// The Hero tab: the hero on a bright stage with the seven slots framed around them (each worn piece drawn on its own in
// its rarity's colour, js/ui/gear.js), who they are with their power and renown, the fork ahead once it is reached and
// their injuries with a rest, then four sub-tabs so the tab never runs long: Gear (the seven pieces by name), Skills (the
// trees, Phase 4, step 4), Companion (who goes along: bond, role and move, and the way to the Guild) and Record (how far
// the campaign has come with its finished chapters to read again, the hero's numbers and their bonuses).

import { vowLines, waxed } from './seal.js';
import { awayNow, errandKey } from '../errands.js';
import { awayLine } from './errands.js';
import { holds, vowKey } from '../vows.js';
import { VOW_TEXT } from '../../data/vows.js';
import { keepWords } from '../stronghold.js';
import { KEEP_TEXT } from '../../data/stronghold.js';
import { setsCarried } from '../sets.js';
import { sigilBook, bookKey, carriedWords } from './sigils.js';
import { RACES } from '../../data/races.js';
import { CLASSES } from '../../data/classes.js';
import { SLOTS } from '../../data/items.js';
import { RACE_BONUS } from '../../data/heroes.js';
import { SpriteView } from '../sprite.js';
import { xpToNext, evolveOptions, nextClasses, classAnswers, classBonusText, lineOf } from '../rules.js';
import { propWords } from '../loot.js';
import { runPower, restSeconds, nextChapter, storyOf } from '../runs.js';
import { templeCard } from './temple.js';
import { pointsToSpend } from '../skills.js';
import { dollTile, gearRow } from './gear.js';
import { el, put, btn, num, duration, lookOf, gearKey, PET_REACH } from './dom.js';
import { drinksOn } from '../town.js';
import { sealedSlots } from '../looks.js';
import { icon } from './icons.js';
import { COMPANIONS, ROLES, GUILD_LEVEL } from '../../data/companions.js';
import { companionIn, guildOpen, rankOf, bondOf } from '../guild.js';
import { portrait, bondPips, bondLine, roleLine, moveLine, rivalText } from './guild.js';
import { rivalPortrait } from './rival.js';
import { rivalName, rivalAnswers } from '../nemesis.js';
import { skillsCard } from './skills.js';
import { riteNote, riteLater, willTell } from './rite.js';
import { boonList } from '../boons.js';
import { titleOf } from '../legacy.js';
import { RENOWN_TITLES } from '../../data/legacy.js';
import { firstName } from '../chronicle.js';
import { crestSvg } from './crest.js';
import { campaignDone } from '../runs.js';

const TURN = ['down', 'left', 'up', 'right'];
// The slots beside the hero: head to foot on the left, what is held and carried on the right.
const LEFT = ['helm', 'armour', 'gloves', 'boots'];
const RIGHT = ['weapon', 'relic', 'cloak'];
const PANES = [['gear', 'Gear'], ['skills', 'Skills'], ['companion', 'Companion'], ['record', 'Record']];
const an = (name) => (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name;

export function mountHero(section, app) {
  // the stage: the hero in the middle (tap them, or Turn, to turn them), the slots in two columns either side
  const canvas = el('canvas', { attrs: { 'aria-label': 'The hero in their gear' } });
  let facing = 0;
  const view = new SpriteView(canvas, { stageW: 58, stageH: 62, ground: 3, shadow: true });
  const turnHero = () => { facing = (facing + 1) % 4; view.set({ facing: TURN[facing] }); };
  canvas.addEventListener('click', turnHero);
  const leftCol = el('div', { className: 'doll-col left' });
  const rightCol = el('div', { className: 'doll-col right' });
  section.append(el('div', { className: 'portrait doll' }, el('div', { className: 'doll-hero' }, canvas), leftCol, rightCol,
    btn('Turn', turnHero, 'btn small turn')));
  const head = el('div', { className: 'card hero-id' });
  const forkNote = el('div', { className: 'fork-note', hidden: true });
  const riteBox = el('div', { className: 'fork-note rite-note', hidden: true }); // the story told: retire (Phase 7, step 2)
  const sealNote = el('div', { className: 'fork-note seal-note', hidden: true }); // sealed finds to open (Phase 5, step 4)
  const hurtCard = el('div', { className: 'card hurt-card' });
  const storyCard = el('div', { className: 'card story-card' });
  const compCard = el('div', { className: 'card comp-card' });
  const skillCard = el('div', { className: 'card skill-card', id: 'skills' });
  const facts = el('div', { className: 'facts' });
  const bonusCard = el('div', { className: 'card' });
  const renownCard = el('div', { className: 'card renown-card' });
  const gearHead = el('div', { className: 'split gear-head' });
  const slots = el('div', { className: 'gear-list' });
  const book = sigilBook(app); // the Sigil Book (the Sigils)
  // the sub-tabs, held at the top of the screen while their page scrolls
  const panes = {
    gear: el('div', { className: 'pane' }, gearHead, slots, el('p', { className: 'sub gear-note', textContent: 'A better find is put on at once; the piece it replaces goes to the Bag.' }), book.node),
    skills: el('div', { className: 'pane' }, skillCard),
    companion: el('div', { className: 'pane' }, compCard),
    record: el('div', { className: 'pane' }, storyCard, facts, renownCard, bonusCard),
  };
  const tabs = Object.fromEntries(PANES.map(([id, label]) => [id, el('button', { type: 'button', attrs: { role: 'tab', 'aria-selected': 'false' }, onclick: () => show(id) }, el('span', { textContent: label }))]));
  const tabBar = el('div', { className: 'subtabs', attrs: { role: 'tablist', 'aria-label': 'About the hero' } }, Object.values(tabs));
  section.append(el('div', { className: 'pad' }, head, riteBox, forkNote, sealNote, hurtCard, tabBar, Object.values(panes)));

  let pane = 'gear';
  function show(id, { scroll = true } = {}) {
    pane = id;
    for (const [k, node] of Object.entries(panes)) node.hidden = k !== id;
    for (const [k, b] of Object.entries(tabs)) b.setAttribute('aria-selected', String(k === id));
    // once the page has scrolled past the sub-tabs, a new one starts at its top
    if (scroll && tabBar.getBoundingClientRect().top <= 1) tabBar.scrollIntoView({ block: 'start' });
  }
  show('gear', { scroll: false });
  // a slot tapped on the stage: its piece in the Gear list, lit for a moment
  function pickSlot(slot) {
    show('gear');
    const row = slots.querySelector(`[data-slot="${slot}"]`);
    if (!row) return;
    row.classList.remove('picked');
    void row.offsetWidth; // restart the light
    row.classList.add('picked');
    row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  let lookKey = '';
  let shownKey = '';
  let hurtKey = ''; // the hurt card is redrawn only when it changes, so its button stays put under a finger
  let compKey = '';
  let skillKey = ''; // the skill card is redrawn only when it changes, so a tree left open stays open
  let sigilKey = ''; // the Sigil Book too, so a place left open stays open
  return {
    update(save) {
      const hero = save.hero;
      // (the pieces' ids and properties too: a find of the same rarity, or the enchanter's work, redraws the rows)
      const key = `${gearKey(hero)}|${Object.values(hero.gear).map((i) => (i ? `${i.id}.${i.rarity}.${i.up}${i.prop ?? ''}${i.sealed ?? ''}` : '-')).join()}|${JSON.stringify(hero.sigils)}`;
      if (key !== lookKey) {
        lookKey = key;
        const look = lookOf(hero);
        // room for the wolf at heel, whichever way the hero faces: a hero with one is drawn 3 times over, not 4, so it fits
        // between the slots
        const wide = look.fx?.pet ? 2 * PET_REACH + 4 : 58;
        view.viewScale = look.fx?.pet ? 3 : 4;
        if (view.stageW !== wide || canvas.width !== wide * view.viewScale) view.resize(wide);
        view.set({ look, anim: 'walk', facing: TURN[facing], still: true });
        put(leftCol, LEFT.map((slot) => dollTile(hero, slot, pickSlot)));
        put(rightCol, RIGHT.map((slot) => dollTile(hero, slot, pickSlot)));
        put(slots, SLOTS.map((slot) => gearRow(hero, slot.id, (s) => app.reveal(s))));
        const sealed = sealedSlots(hero).length;
        sealNote.hidden = !sealed;
        if (sealed) put(sealNote, el('p', {}, icon('coffer', 'icon'), el('b', { textContent: ` Open ${sealed} find${sealed === 1 ? '' : 's'}.` }), ' Worn already; opening is how you see them.'),
          btn('Open', () => app.reveal(), 'btn primary'));
        const total = SLOTS.reduce((n, slot) => n + (hero.gear[slot.id]?.power ?? 0), 0);
        put(gearHead, el('span', { textContent: `${SLOTS.filter((slot) => hero.gear[slot.id]).length} of ${SLOTS.length} slots filled` }), el('span', {}, 'Gear power ', el('b', { textContent: num(total) })));
      }
      const bk = bookKey(save);
      if (bk !== sigilKey) { sigilKey = bk; book.draw(save); }
      // a dot on Skills while points wait to be spent
      tabs.skills.classList.toggle('dot', !!pointsToSpend(hero) && !holds(hero, 'untaught') && (!evolveOptions(hero).length || holds(hero, 'old_road')));
      // the rest changes slowly: redraw it only when something shown has changed
      const a = save.activity;
      const shown = `${key}|${hero.name}|${hero.title}|${save.earned.length}|${hero.level}|${hero.xp}|${hero.gold}|${Math.floor(hero.stats.questSeconds / 60)}|${hero.stats.found}|${hero.injuries}|${hero.renown}|${a.kind}|${hero.stats.runs}|${hero.chapters}|${hero.cls}|${JSON.stringify(hero.skills)}|${JSON.stringify(hero.forks)}|${hero.gear.weapon?.prop}|${hero.gear.relic?.prop}|${Object.values(hero.drinks).map((n) => n > 0).join()}|${Object.values(hero.gear).map((i) => i?.set ?? '').join()}|${Object.values(hero.carry).join()}|${JSON.stringify(hero.sigils)}|${vowKey(hero)}`;
      if (shown === shownKey) return;
      shownKey = shown;
      const chip = (value, label) => el('span', { className: 'chip' }, el('b', { textContent: value }), el('small', { textContent: label }));
      put(head, crestSvg(hero, 44), el('div', { className: 'hero-name' }, el('h2', { textContent: hero.name }),
        el('p', { className: 'sub', textContent: `${RACES[hero.race].name} ${CLASSES[hero.cls].name}, level ${hero.level}` })),
      el('div', { className: 'chips' }, chip(num(runPower(hero)), 'power'), chip(num(hero.renown), 'renown')),
      // the title shown beside the name, and the card that changes it (Phase 7, step 4)
      el('div', { className: 'title-line' }, el('span', {}, 'Title: ', el('b', { textContent: titleOf(hero) })), btn('Change', () => app.titles(), 'btn small')),
      vowLines(hero)); // the vows sworn at the rite
      // the story told: retire to the Hall of Legends (Phase 7, step 2)
      const rite = riteNote(save, app);
      riteBox.hidden = !rite;
      put(riteBox, rite);
      // the fork ahead, once reached: the choice waits for the player (not in a run)
      const options = evolveOptions(hero);
      forkNote.hidden = !options.length;
      if (options.length) {
        put(forkNote, el('p', {}, el('b', { textContent: `Level ${CLASSES[options[0]].level}: ` }),
          `the road forks. ${hero.name} can become ${options.map((id) => an(CLASSES[id].name)).join(' or ')}.${a.kind === 'run' ? ' The choice waits until the run is over.' : ''}`),
          a.kind === 'run' ? null : waxed(btn('Choose', () => app.choose(), 'btn primary'), hero, 'evolve'));
        if (holds(hero, 'old_road')) put(forkNote, el('p', { textContent: VOW_TEXT.forkQuiet.replace('{first}', firstName(hero)) }), a.kind === 'run' ? null : waxed(btn('Choose', () => app.choose(), 'btn'), hero, 'evolve'));
      }
      const fact = (value, label) => el('div', { className: 'fact' }, el('b', { textContent: value }), el('span', { textContent: label }));
      // injuries, and a rest to heal them
      hurtCard.hidden = !hero.injuries;
      const hurt = `${hero.name}|${hero.injuries}|${a.kind}|${hero.race}|${Math.floor(save.clock / 60000)}|${vowKey(hero)}`;
      if (hero.injuries && hurt !== hurtKey) {
        hurtKey = hurt;
        const busy = a.kind === 'run' || a.kind === 'rest' || a.kind === 'arena' || a.kind === 'duel' || a.kind === 'dig';
        put(hurtCard, el('p', { className: 'hurt' }, icon('heart'), el('b', { textContent: hero.injuries >= 2 ? ' Badly hurt: two injuries' : ' Hurt: one injury' })),
          el('p', { className: 'sub', textContent: hero.injuries >= 2
            ? `${hero.name} cannot go into a run until rested. Six hours heal both.`
            : `${hero.name} can still go into runs; a second injury, and they must rest. Four hours heal it.` }),
          a.kind === 'rest' ? el('p', { className: 'sub', textContent: 'Resting now (see the Map).' })
            : busy ? null : btn(`Rest ${Math.round(restSeconds(hero, hero.injuries) / 360) / 10} hours`, () => app.rest(), 'btn primary wide'),
          a.kind === 'run' ? null : el('p', { className: 'temple-head' }, icon('heart', 'icon tmark'), el('b', { textContent: ' The temple in Millbrook' })),
          a.kind === 'run' ? null : templeCard(save, app));
      }
      // the companion who goes along: bond, role, move; the way to the Guild
      const along = companionIn(hero);
      const ck = `${guildOpen(hero)}|${along}|${along ? Math.floor(bondOf(hero, along) / 360) : ''}|${hero.hired.length}|${errandKey(save)}`;
      if (ck !== compKey) {
        compKey = ck;
        const title = el('p', { className: 'comp-head' }, icon('guild', 'icon gmark'), el('b', { textContent: ' Companion' }));
        if (!guildOpen(hero)) put(compCard, title, el('p', { className: 'sub', textContent: `The Adventurers' Guild opens in your keep at level ${GUILD_LEVEL}: a companion goes with ${hero.name}, answers a trait in runs and helps in their own way.` }));
        else if (!along) put(compCard, title, el('p', { className: 'sub', textContent: `Nobody goes with ${hero.name} yet. ${hero.hired.length ? 'Choose who goes along' : 'Hire a companion'} at the Adventurers' Guild in your keep${hero.hired.length ? '' : ' (the first hire is free)'}.` }),
          awayNow(save).map((x) => el('p', { className: 'sub', textContent: awayLine(save, x.who) })),
          btn('To the Guild', () => app.guild(), 'btn primary wide'));
        else if (along === 'rival') {
          // a Nemesis spared at the Reckoning (Phase 6, step 4)
          put(compCard, title,
            el('div', { className: 'comp-top' }, el('div', { className: 'comp-figure' }, rivalPortrait(hero)),
              el('div', { className: 'comp-text' },
                el('p', { className: 'comp-name' }, el('b', { textContent: rivalName(hero.rival) })),
                el('p', { className: 'comp-answers' }, 'Answers ', el('strong', { textContent: rivalAnswers(hero).join(' and ') }), ' in runs'))),
            el('p', { className: 'comp-who', textContent: rivalText(hero) }),
            btn('Change at the Guild', () => app.guild(), 'btn wide'));
        } else {
          const c = COMPANIONS[along], rank = rankOf(hero, along);
          put(compCard, title,
            el('div', { className: 'comp-top' }, el('div', { className: 'comp-figure' }, portrait(along, rank)),
              el('div', { className: 'comp-text' },
                el('p', { className: 'comp-name' }, el('b', { textContent: c.name }), el('span', { textContent: ` · ${c.race} ${ROLES[c.role].name}` })),
                el('p', { className: 'comp-answers' }, 'Answers ', el('strong', { textContent: c.answers }), ' in runs'),
                el('p', { className: 'comp-role', textContent: `${roleLine(along, rank)}.`.replace(/^./, (x) => x.toUpperCase()) }),
                el('p', { className: 'comp-bond' }, bondPips(rank), el('span', { textContent: ` ${bondLine(hero, along)}` })))),
            moveLine(hero, along),
            btn(hero.hired.length > 1 ? 'Change at the Guild' : 'To the Guild', () => app.guild(), 'btn wide'));
        }
      }
      // the skill trees (Phase 4, step 4)
      const sk = `${hero.cls}|${hero.level}|${a.kind === 'run'}|${JSON.stringify(hero.skills)}|${JSON.stringify(hero.forks)}|${vowKey(hero)}`;
      if (sk !== skillKey) {
        const open = [...skillCard.querySelectorAll('details')].map((d) => d.open);
        skillKey = sk;
        put(skillCard, skillsCard(save, app));
        if (open.length) skillCard.querySelectorAll('details').forEach((d, i) => { if (i < open.length) d.open = open[i] || d.open; });
      }
      // the campaign: how far it has come, the next chapter, and the finished ones to read again
      const next = nextChapter(hero), story = storyOf(hero);
      put(storyCard, el('p', { className: 'story-head' }, icon('scroll', 'icon cmark'), el('b', { textContent: ` ${story.name}` }), el('span', { textContent: `: ${hero.chapters} of ${story.chapters.length} chapters told` })),
        el('p', { className: 'sub', textContent: !next ? story.told : hero.level >= next.level ? `Next: chapter ${next.chapter}, ${next.title}. Its scroll is on the Map.` : `Chapter ${next.chapter} opens at level ${next.level}.` }),
        hero.chapters ? null : el('p', { className: 'sub', textContent: willTell(hero) }),
        campaignDone(hero) ? null : el('p', { className: 'hint', textContent: riteLater(hero) }),
        hero.chapters ? el('div', { className: 'reread' }, story.chapters.slice(0, hero.chapters).map((d) => btn(`${d.chapter}`, () => app.read(d.id), 'btn small', { attrs: { 'aria-label': `Read chapter ${d.chapter}, ${d.title}, again` } }))) : null);
      put(facts,
        fact(num(runPower(hero)), 'Power in runs (10 + 5 a level + gear worn, with bonuses)'),
        fact(num(xpToNext(hero.level) - hero.xp), `XP to level ${hero.level + 1}`),
        fact(duration(hero.stats.questSeconds), 'Time questing'),
        fact(num(hero.stats.found), 'Pieces found'),
        fact(`${num(hero.stats.clears)} of ${num(hero.stats.runs)}`, 'Runs cleared'),
        fact(num(hero.stats.gold), 'Gold earned in all'));
      // renown's titles (Realmwalker's thresholds): the one held, the next and how far off, and the whole ladder
      const ladder = RENOWN_TITLES, held = ladder.filter(([at]) => hero.renown >= at).length - 1, upNext = ladder[held + 1];
      const from = ladder[held][0], share = upNext ? Math.min(1, (hero.renown - from) / (upNext[0] - from)) : 1;
      put(renownCard, el('h2', { textContent: 'Renown' }),
        el('p', { className: 'renown-now' }, el('b', { textContent: num(hero.renown) }), el('span', { textContent: ` renown: ${firstName(hero)} ${ladder[held][1]}` })),
        el('div', { className: 'bar xp', attrs: { role: 'progressbar', 'aria-valuemin': String(from), 'aria-valuemax': String(upNext?.[0] ?? from), 'aria-valuenow': String(hero.renown) } },
          el('span', { className: 'fill', attrs: { style: `width: ${Math.round(share * 100)}%` } })),
        el('p', { className: 'sub', textContent: upNext ? `${num(upNext[0] - hero.renown)} more to be ${upNext[1]} (at ${num(upNext[0])}).` : 'The last title renown brings. Nothing is told of anyone more.' }),
        el('ol', { className: 'renown-ladder' }, ladder.map(([at, title], i) => el('li', { className: i < held ? 'won' : i === held ? 'held' : i === held + 1 ? 'next' : 'later' },
          el('span', { className: 'rmark', textContent: i <= held ? '✓' : '' }), el('span', { className: 'rtitle', textContent: title }), el('span', { className: 'rat', textContent: num(at) })))),
        el('p', { className: 'hint', textContent: 'Renown is won by clearing dungeons, raids and chapters, felling World Bosses, coming back whole from the Forgotten Beyond, and winning in the Arena. Each hero earns their own.' }));
      const race = RACE_BONUS[hero.race], c = CLASSES[hero.cls];
      // the properties on the worn weapon and relic (Phase 5, step 2)
      const gearProps = ['weapon', 'relic'].filter((slot) => hero.gear[slot]?.prop).map((slot) => `${propWords(hero.gear[slot])} (${slot})`);
      const fork = nextClasses(hero.cls);
      const line = lineOf(hero.cls);
      const ahead = fork.length ? ` ${an(c.name).replace(/^a/, 'A')} becomes ${fork.map((id) => an(CLASSES[id].name)).join(' or ')} at level ${CLASSES[fork[0]].level}.` : '';
      put(bonusCard, el('h2', { textContent: 'Bonuses' }),
        el('p', { className: 'bonus' }, el('b', { textContent: `${RACES[hero.race].name}: ` }), race.text,
          race.later ? el('span', { className: 'later', textContent: ' (once runs are built)' }) : race.laterText ? el('span', { className: 'later', textContent: ` (${race.laterText} once it is built)` }) : null),
        el('p', { className: 'bonus' }, el('b', { textContent: `${c.name}: ` }), classBonusText(hero.cls)),
        gearProps.length ? el('p', { className: 'bonus' }, el('b', { textContent: 'Gear: ' }), gearProps.join(', ')) : null,
        // the boons left by the heroes before (Phase 7, step 2)
        boonList(hero).length ? el('p', { className: 'bonus' }, el('b', { textContent: 'Boons: ' }), boonList(hero).join(', ')) : null,
        keepWords(hero).length ? el('p', { className: 'bonus' }, el('b', { textContent: KEEP_TEXT.record }), keepWords(hero).join(', ')) : null,
        // the sets carried (the Sigils): two sigils answer the set's trait, four add its role
        ...Object.keys(setsCarried(hero)).map((id) => el('p', { className: 'bonus' }, el('b', { textContent: 'Set: ' }), carriedWords(hero, id))),
        // the tavern's drinks still working (Phase 5, step 3)
        drinksOn(hero).length ? el('p', { className: 'bonus' }, el('b', { textContent: 'Drinks: ' }),
          drinksOn(hero).map((d) => `${d.name}, ${d.does} (${duration(hero.drinks[d.id], 1)} left)`).join('; ')) : null,
        el('p', { className: 'hint', textContent: `${line.length > 1 ? `${line.map((id) => CLASSES[id].name).join(', then ')}. ` : ''}${an(c.name).replace(/^a/, 'A')} answers ${classAnswers(hero.cls).join(' and ')} in runs.${ahead}` }));
    },
    show,
  };
}
