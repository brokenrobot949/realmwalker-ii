// The Chronicle: the hero's running story, written from the events the simulation and the player's actions return
// (design doc, Story: How it is told). It is kept in the save as lines of text. Highlights (level-ups, new zones,
// Epic and better finds, the hero's first lines) are kept longest. "While you were away" is told from the lines
// written while the player was gone. Nothing here touches the page or the random numbers.

import { ACHIEVEMENT_BY_ID, TITLE_TEXT } from '../data/achievements.js';
import { SET_BY_ID } from '../data/sets.js';
import { ZONE_BY_ID } from '../data/zones.js';
import { STORY_BY_ID, castOf } from '../data/stories.js';
import { STORY_TEXT } from '../data/legacy.js';
import { LINES, AWAY, RUN, CHAPTER, BEYOND_LINES, BLESSING_NAMES, APPROACH_HOW, GUILD_LINES, SKILL_LINES } from '../data/story.js';
import { SKILLS } from './skills.js';
import { COMPANIONS, STRONGER_AT, MOVE_AT } from '../data/companions.js';
import { roleText } from './guild.js';
import { roomsOf, runFor, playing, isEndless, isWorldBoss, ASCENDED, walkersNorth } from './runs.js';
import { itemName, propWords, isMythic } from './loot.js';
import { CHRONICLE_MAX, HIGHLIGHTS_KEPT, nextClasses, classAnswers } from './rules.js';
import { CLASSES } from '../data/classes.js';
import { RARITIES } from '../data/items.js';
import { DRINK_BY_ID } from '../data/town.js';
import { ARENA_LINES } from '../data/arena.js';
import { DECREE_BY_ID, HERALD_OPENS, DECREE_AWAY } from '../data/decrees.js';
import { ROAD_TEXT } from '../data/encounters.js';
import { encounterOf, giftWords } from './encounters.js';
import { RIVAL_TEXT } from '../data/nemesis.js';
import { WORLD_LINES } from '../data/bosses.js';
import { RITE, BOON_BY_ID, HALL as HALL_TEXT, PLINTHS } from '../data/legacy.js';
import { VOW_TEXT, VOW_BY_ID } from '../data/vows.js';
import { holds } from './vows.js';
import { ERRAND_TEXT, LINES as ERRAND_LINES, NOTHING as ERRAND_NOTHING } from '../data/errands.js';
import { MAP_TEXT, TREASURE_BY_ID } from '../data/treasures.js';
import { KEEP_TEXT, BUILDING_BY_ID } from '../data/stronghold.js';
import { rivalWords, rivalFor, rivalFirst, RECKONING_AT, CLASS_STEPS } from './nemesis.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const a = (noun) => (/^[aeiou]/i.test(noun) ? 'an ' : 'a ') + noun;
// A place's name inside a sentence: "went into the Drowned Chapel", not "The Drowned Chapel".
export const inLine = (name) => name.replace(/^The /, 'the ');
// The hero's first name, for everyday lines (Phase 8, step 4); the whole name stays in the first lines, the rite and the Hall.
export const firstName = (hero) => hero.name.split(' ')[0];
// A find inside a sentence (Phase 8, step 4): "a Common Warden's Cloak", "an Epic Bow", "Iron Gauntlets", "the Widow's Coin";
// "it" or "them" by the name's head noun (a Splinter of the Shattered Peaks is "it"; Gauntlets and Robes are "them").
const BARE = new Set(['Ash from an Unlit Pyre']);
const plural = (name) => { const head = name.split(/ of | from /)[0]; return /[^s]s$/.test(head) && !/is$/.test(head); };
export const aPiece = (item) => {
  const name = itemName(item);
  if (/^The /.test(name)) return inLine(name);
  return plural(name) || BARE.has(item.name) || isMythic(item) ? name : a(name);
};
// A Mythic weapon is named: "Dawnbreaker", "the Quiet Hour".
export const thePiece = (item) => (isMythic(item) ? inLine(itemName(item)) : `the ${itemName(item).replace(/^The /, '')}`);
const itOf = (item) => (plural(itemName(item)) ? 'them' : 'it');
const ordinal = (n) => `${n}${[11, 12, 13].includes(n % 100) ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const hours = (secs) => { const h = Math.round((secs / 3600) * 10) / 10; return `${h} hour${h === 1 ? '' : 's'}`; };
// "2 hours 15 minutes", "45 minutes"
const span = (minutes) => { const h = Math.floor(minutes / 60), m = minutes % 60; return h ? `${h} hour${h > 1 ? 's' : ''}${m ? ` ${m} minutes` : ''}` : `${m} minutes`; };
const winsText = (n) => (n === 1 ? 'one win' : `${n} wins`);
const fightsText = (n) => (n === 1 ? 'one fight' : `${n} fights`);
const placesText = (n) => (n === 1 ? 'one place' : `${n} places`);
// "a Knight or a Berserker"; "Undead and Infernal"
const aClass = (id) => a(CLASSES[id].name);
const either = (ids) => ids.map(aClass).join(' or ');
const both = (list) => list.join(' and ');
// What evolving refitted, in words: "plate", "an axe", "plate and an axe".
const REFIT_STYLE = { plate: 'plate', mail: 'mail', leather: 'leathers', cloth: 'robes' };
const REFIT_WEAPON = { sword: 'a sword', axe: 'an axe', bow: 'a bow', staff: 'a staff', dagger: 'a dagger' };
const refitWords = (cls, slots) => both([
  slots.some((s) => s !== 'weapon') ? REFIT_STYLE[CLASSES[cls].style] : null,
  slots.includes('weapon') ? REFIT_WEAPON[CLASSES[cls].weapon] : null,
].filter(Boolean));
// The two classes a hero of class `cls` may become when they reach `level`: the fork at that level, if it is theirs.
export function forkAt(cls, level) {
  const next = nextClasses(cls);
  return next.length && CLASSES[next[0]].level === level ? next : null;
}
// A run inside a sentence: "the Drowned Chapel", or at an Ascended tier "the Drowned Chapel at Ascended II".
const runInLine = (d) => (d.ascended ? `${inLine(d.base.name)} at ${ASCENDED[d.ascended].name}` : inLine(d.name));
// The boss as a line may tell it: named once beaten on this save (`named`), veiled until then.
const bossOf = (d, named) => (named ? d.boss.name : d.boss.veil);
// A companion's names for a line: {c} the short name, {full} the whole name, {gold} a fee.
const guildWords = (e) => ({ c: COMPANIONS[e.companion].short, full: COMPANIONS[e.companion].name, gold: e.gold?.toLocaleString('en-GB') });
// One event's line, or null for events the Chronicle does not tell (pay).
function lineFor(save, e) {
  const hero = save.hero;
  const zone = (id) => inLine(ZONE_BY_ID[id]?.name ?? 'the road');
  const v = { name: firstName(hero), zone: zone(e.zone), from: zone(e.from), level: e.level };
  const line = (k, text, more = {}) => ({ at: e.at, k, text: fill(text, v), ...more });
  const d = runFor(e.run, e.tier);
  const num = (n) => n?.toLocaleString('en-GB'); // 45,500 XP
  // the outing's (or the run's) line of finds salvaged and kept, joined in record (Phase 8, step 4)
  const tally = (salvaged, dust, kept) => {
    const where = !d || isWorldBoss(d) ? `In ${v.zone}` : d.type === 'chapter' ? `During chapter ${d.chapter}` : `In ${runInLine(d)}`;
    return { at: e.at, k: 'trade', tally: { where: where.replace(/^./, (c) => c.toUpperCase()), name: v.name, salvaged, dust, kept } };
  };
  if (d) Object.assign(v, { run: runInLine(d), room: roomsOf(d)[e.room]?.name, xp: num(e.xp), gold: num(e.gold), renown: e.renown });
  if (d) v.inRoom = `${d.type === 'chapter' || isEndless(d) ? 'at' : 'in'} ${v.room}`; // a chapter is told outdoors: found at the pass, in the bell tower
  const rk = d?.type ?? 'run'; // a dungeon's lines are marked with its door ('run'), a raid's with its banner ('raid')
  if (d?.type === 'chapter') { const told = chapterLine(save, e, d, v, line); if (told !== undefined) return told; }
  if (d && isEndless(d)) { const told = beyondLine(e, d, v, line); if (told !== undefined) return told; }
  if (d && isWorldBoss(d)) { const told = worldLine(save, e, d, v, line, num); if (told !== undefined) return told; }
  switch (e.type) {
    case 'runStart': return line(rk === 'raid' ? 'raid' : 'run', fill(rk === 'raid' ? RUN.raidStart : RUN.start, { how: APPROACH_HOW[e.approach] ?? '' }));
    case 'room': {
      const k = rk === 'raid' ? 'raid' : 'run';
      if (e.kind === 'fight') return line(k, RUN.fight);
      if (e.kind === 'trap') return line(k, RUN.trap);
      if (e.kind === 'shrine') return line(k, fill(RUN.shrine, { a: BLESSING_NAMES[e.offered[0]], b: BLESSING_NAMES[e.offered[1]], blessing: BLESSING_NAMES[e.blessing] }));
      return null; // a Treasure room is told by its find
    }
    case 'luck': return line(rk === 'raid' ? 'raid' : 'run', e.saved ? RUN.luckSaved : RUN.luckFailed);
    case 'runEnd': {
      const k = rk === 'raid' ? 'raid' : 'run';
      if (e.cleared) return line(k, fill(e.first ? RUN.clearedFirst : RUN.cleared, { boss: d.boss.name }), { hl: true });
      return line(k, e.kind === 'boss' ? fill(RUN.fellBoss, { boss: bossOf(d, e.named) }) : RUN.fellRoom, { hl: true });
    }
    // the Arena (Phase 6, step 2), marked with its crossed swords
    case 'arenaStart': return line('arena', ARENA_LINES.start);
    case 'fight': {
      const w = { n: e.n, foe: e.foe.replace(/^[A-Z]/, (c) => c.toLowerCase()), champion: e.foe };
      if (!e.won) return line('arena', fill(e.champion ? ARENA_LINES.beatenChampion : ARENA_LINES.beaten, w));
      if (e.hurt) return line('arena', fill(ARENA_LINES.wounded, w));
      if (e.safe) return line('arena', fill(ARENA_LINES.orcSafe, w));
      return line('arena', fill(e.champion ? ARENA_LINES.wonChampion : ARENA_LINES.won, w));
    }
    case 'arenaEnd': return line('arena', fill(ARENA_LINES.end, { wins: winsText(e.wins), xp: num(e.xp), gold: num(e.gold), renown: e.renown,
      purse: e.mult > 1 ? fill(ARENA_LINES.purse, { mult: e.mult.toFixed(1) }) : '' }), { hl: true });
    // the Daily Decree (Phase 6, step 2), marked with its sealed scroll
    case 'decree': {
      const d = DECREE_BY_ID[e.decree];
      return line('decree', `${HERALD_OPENS} ${d.name}. ${d.line} (${d.good}; ${d.bad}.)`);
    }
    // encounters on the road (Phase 6, step 3), marked with a signpost: one happening waits for the player; lore is only read
    case 'encounter': return null; // the Map's notice and "While you were away" say it waits; its line is written once it is dealt with
    case 'boon': return line('encounter', fill(ROAD_TEXT.boon, { title: encounterOf(e.id).title, what: giftWords(e).replace(/^\+/, '') }));
    case 'toll': return line('encounter', fill(ROAD_TEXT.safe, { past: encounterOf(e.id).safePast, gold: num(e.gold) }));
    case 'dare': return line('encounter', fill(ROAD_TEXT.risky, { past: encounterOf(e.id).riskyPast, xp: num(e.xp), gold: num(e.gold) }) + (e.hurt ? ROAD_TEXT.hurt : '.'));
    // the Nemesis (Phase 6, step 4): a highlight when met, at the defeats where they take the next class (3 and 7) and the tenth, at the Reckoning and when it is settled
    // (who they are follows from the hero alone, so the line reads the same whenever it is written)
    case 'rivalMet': return line('nemesis', rivalWords(RIVAL_TEXT.met, { ...hero, rival: { ...hero.rival, ...rivalFor(hero) } }, { zone: v.zone, name: v.name }), { hl: true });
    case 'duelStart': return line('nemesis', rivalWords(RIVAL_TEXT.start, hero, { zone: v.zone, name: v.name }) + ` ${Math.round(e.chance * 100)}% to win.`);
    case 'duel': {
      const more = { zone: v.zone, zone2: zone(e.to), xp: num(e.xp), gold: num(e.gold), name: v.name };
      if (!e.won) return line('nemesis', rivalWords(RIVAL_TEXT.lost, hero, more));
      if (e.reckoning) return line('nemesis', rivalWords(`${RIVAL_TEXT.wonLast} ${RIVAL_TEXT.reckoningWon}`, hero, more), { hl: true });
      return line('nemesis', rivalWords(e.to === e.zone || e.defeats >= RECKONING_AT ? RIVAL_TEXT.wonLast : RIVAL_TEXT.won, hero, more), CLASS_STEPS.includes(e.defeats) || e.defeats >= RECKONING_AT ? { hl: true } : {});
    }
    case 'rivalClass': return line('nemesis', rivalWords(RIVAL_TEXT.becomes, hero, { aclass: a(CLASSES[e.cls].name), name: v.name }));
    case 'rivalStops': return line('nemesis', rivalWords(RIVAL_TEXT.reckoning, hero, { name: v.name }), { hl: true });
    case 'rivalFate': return line('nemesis', rivalWords(e.fate === 'spared' ? RIVAL_TEXT.spared : RIVAL_TEXT.finished, hero, { name: v.name }), { hl: true });
    case 'campaignDone': return line('chapter', STORY_BY_ID[e.arc].told, { hl: true });
    case 'storiesDone': return line('chapter', STORY_TEXT.all, { hl: true });
    case 'bossStirs': return line('worldboss', fill(WORLD_LINES.stirs, { zone: inLine(ZONE_BY_ID[runFor(e.run).zone].name) }), { hl: true });
    case 'tithe': return line('hurt', fill(RUN.tithe, { gold: e.gold }));
    case 'halve': return line('hurt', fill(RUN.halve, { gold: e.gold, hours: hours(e.saved) }));
    case 'injury': return line('hurt', e.injuries >= 2 ? RUN.hurtTwo : RUN.hurtOne, { hl: true });
    case 'restStart': return line('hurt', fill(e.forced ? RUN.restForced : RUN.rest, { hours: hours(e.secs) }));
    case 'healed': return line('hurt', e.injuries ? RUN.healedOne : RUN.healedAll);
    case 'questOn': return line('road', RUN.questOn);
    // achievements and renown titles (Phase 7, step 4), highlights under a laurel
    case 'achievement': { const x = ACHIEVEMENT_BY_ID[e.id]; return line('legacy', fill(TITLE_TEXT.earned, { achievement: x.name, name: v.name, title: x.title }), { hl: true }); }
    case 'titled': return line('legacy', fill(TITLE_TEXT.renown, { name: v.name, title: e.title }), { hl: true });
    // rebirth (Phase 7, step 2): the old hero's last line, under a laurel, then the new hero's first lines
    case 'retire': return line('legacy', fill(RITE.retired, { name: e.name, level: e.level, title: e.title, boon: BOON_BY_ID[e.boon].name.replace(/^The /, 'the ') }), { hl: true });
    case 'reborn': return line('legacy', fill(RITE.setOut, { new: hero.name, gold: num(e.gold), name: e.from }), { hl: true });
    // the vows (after Phase 8): sworn, broken, kept
    case 'vowSworn': return line('legacy', fill(VOW_TEXT.swore, { name: hero.name, vow: VOW_BY_ID[e.vow].name }));
    case 'vowBroken': return line('legacy', fill(VOW_TEXT.broke, { first: firstName(hero), vow: VOW_BY_ID[e.vow].name, n: e.level }));
    case 'vowKept': return line('legacy', fill(VOW_TEXT.held, { name: hero.name, vow: VOW_BY_ID[e.vow].name }), { hl: true });
    case 'begin': return LINES.begin.map((t) => line('story', fill(t, { kit: a(hero.gear.weapon.name.toLowerCase()), name: hero.name }), { hl: true }));
    case 'questStart': return line('road', e.again ? LINES.questAgain : LINES.questStart);
    case 'arrive': return line('story', ZONE_BY_ID[e.zone].arrive, { hl: true });
    case 'moment': { // after the Footprints North (or for a hero telling another story) a moment about the walkers north reads otherwise
      const z = ZONE_BY_ID[e.zone];
      return line('story', (!walkersNorth(hero) && z.later?.[e.index]) || z.moments[e.index]);
    }
    case 'level': {
      const up = line('level', LINES.levelUp[e.level % LINES.levelUp.length], { hl: true });
      const fork = forkAt(hero.cls, e.level);
      return fork ? [up, line('level', fill(LINES.paths, { options: either(fork) }), { hl: true })] : up;
    }
    case 'evolve': {
      const became = line('level', fill(LINES.evolve, { a: aClass(e.to), answers: both(classAnswers(e.to)) }), { hl: true });
      return e.refit?.length ? [became, line('trade', fill(LINES.refit, { a: aClass(e.to), what: refitWords(e.to, e.refit) }))] : became;
    }
    // the Adventurers' Guild (Phase 4, step 3)
    case 'hire': return line('guild', fill(e.gold ? GUILD_LINES.hire : GUILD_LINES.hireFree, guildWords(e)), e.gold ? {} : { hl: true });
    case 'errand': return line('guild', e.errand === 'rumour' && !e.n ? `${fill(ERRAND_TEXT.told.nothing, { first: COMPANIONS[e.companion].short })} “${ERRAND_NOTHING[e.companion]}”` : `${fill(ERRAND_TEXT.told[e.errand], { first: COMPANIONS[e.companion].short, n: num(e.n), drink: DRINK_BY_ID[e.drink]?.name })} “${ERRAND_LINES[e.companion][e.errand][e.line]}”`);
    // a treasure map's dig (js/treasure.js)
    case 'dig': return line('map', digWords(e, firstName(hero)), { hl: !!e.found });
    case 'errandBack': return null; // told on the Map and in "While you were away"; its line is written once they are met
    case 'along': return line('guild', fill(GUILD_LINES.along, guildWords(e)));
    case 'bond': {
      const c = COMPANIONS[e.companion];
      const what = e.rank === MOVE_AT ? fill(GUILD_LINES.moveNow, { c: c.short, move: c.move.name }) : e.rank === STRONGER_AT ? fill(GUILD_LINES.stronger, { effect: roleText(e.companion, e.rank) }) : '';
      return line('guild', fill(GUILD_LINES.bond, { ...guildWords(e), rank: e.rank, what }), e.rank >= STRONGER_AT ? { hl: true } : {});
    }
    case 'move': return line('guild', fill(GUILD_LINES[e.companion], { boss: d?.boss?.name ?? 'the boss' }));
    // the skill trees (Phase 4, step 4)
    case 'learn': {
      const s = SKILLS[e.skill];
      if (s.kind === 'branch') return e.rank === 3 ? line('level', fill(SKILL_LINES.fork, { skill: s.name, version: s[e.pick].name })) : null;
      return line('level', fill(SKILL_LINES[s.kind], { skill: s.name, text: s.text }), { hl: true });
    }
    case 'respec': return line('trade', fill(SKILL_LINES.respec, { gold: num(e.gold), points: e.points }));
    case 'cast': return castLine(e, d, v, line, num);
    case 'moveOn': return line('road', LINES.moveOn, { hl: true });
    case 'zoneOpens': return line('road', LINES.zoneOpens, { hl: true });
    case 'sessionEnd': return line('road', LINES.sessionEnd);
    case 'drop': {
      v.item = aPiece(e.item);
      if (e.cache && e.sealed) return line('find', fill(SKILL_LINES.cache, { item: 'a small chest' })); // opened later
      if (e.cache) return line('find', SKILL_LINES.cache, { r: e.item.rarity, ...(e.item.rarity >= 3 ? { hl: true } : {}) });
      // a find that went on sealed (Phase 5, step 4) is told by its wrapping alone: opening it is how the player sees it
      if (e.sealed) return line('find', LINES.sealed[e.sealed]);
      v.it = itOf(e.item);
      // a set piece that does not beat what is worn (Phase 5, step 5): from the boss's hoard, to the bag
      if (e.item.set && d && !e.worn && !e.salvaged) {
        const out = [line('find', fill(LINES.setBagged, { boss: d.boss.name, a: v.it === 'them' ? '' : /^[AEIOU]/.test(e.item.name) ? 'an ' : 'a ', piece: e.item.name, rarity: RARITIES[e.item.rarity].name }), { r: e.item.rarity, hl: true })];
        if (e.scrapped) out.push(tally(1, e.dust, 0));
        return out;
      }
      // a find salvaged, or an ordinary one (Rare or worse, no set) kept in the bag, joins the outing's or the run's one line
      // (Phase 8, step 4); as does a piece salvaged to make room in a full bag
      if (!e.worn && (e.salvaged || e.item.rarity <= 2)) return tally(e.salvaged ? 1 : 0, e.dust ?? 0, e.salvaged ? 0 : 1);
      const hl = e.item.rarity >= 3 ? { hl: true } : {};
      const words = d ? [RUN.foundIn, RUN.foundInOver, RUN.baggedIn, RUN.salvagedIn] : [LINES.worn, LINES.wornOver, LINES.bagged, LINES.salvaged];
      const out = [line('find', e.worn ? (e.replaced ? words[1] : words[0]) : e.salvaged ? words[3] : words[2], { r: e.item.rarity, ...hl })];
      out[0].text = fill(out[0].text, { old: e.replaced ? thePiece(e.replaced) : '', dust: e.dust });
      if (e.scrapped) out.push(tally(1, e.dust, 0));
      return out;
    }
    case 'dust': return line(rk === 'raid' ? 'raid' : d?.type === 'chapter' ? 'chapter' : 'run', fill(LINES.treasureDust, { dust: e.dust }));
    case 'salvage': return line('trade', e.salvaged.length === 1
      ? fill(LINES.salvage, { item: aPiece(e.salvaged[0]), dust: num(e.dust) })
      : fill(LINES.salvageMany, { count: e.salvaged.length, dust: num(e.dust) }));
    case 'enchant': return line('trade', fill(LINES.enchant, { prop: propWords(e.item), item: itemName(e.item).replace(/^The /, ''), dust: num(e.dust) }));
    case 'sigil': return line('trade', fill(LINES.sigil, { piece: thePiece(e.item), set: SET_BY_ID[e.set].word, slot: e.slot, count: e.count }), { r: e.item.rarity });
    case 'buy': return line('trade', fill(LINES.buy, { item: itemName(e.item), gold: num(e.gold) }), { r: e.item.rarity });
    case 'upgrade': return line('trade', fill(LINES.upgrade, { item: thePiece(e.item), up: e.item.up, gold: num(e.gold) }), { r: e.item.rarity });
    case 'reforge': return line('trade', fill(LINES.reforge, { piece: e.item.name.replace(/^The /, ''), rarity: RARITIES[e.item.rarity].name, gold: num(e.gold) }), { r: e.item.rarity, hl: true });
    case 'craft': {
      const made = line('trade', fill(e.beat ? LINES.craft : LINES.craftShort, { item: aPiece(e.item), gold: num(e.gold), dust: num(e.paid) }), { r: e.item.rarity, ...(e.beat && e.item.rarity >= 4 ? { hl: true } : {}) });
      return e.scrapped ? [made, line('trade', fill(LINES.salvagedFull, { item: aPiece(e.scrapped).replace(/^./, (c) => c.toUpperCase()), dust: e.dust }))] : made;
    }
    case 'plinth': return line('legacy', fill(HALL_TEXT.plinthLine, { gold: num(e.gold), legend: e.legend, plinth: PLINTHS[e.plinth].lower }));
    case 'build': return line('keep', fill(KEEP_TEXT.chronicle, { gold: num(e.gold), building: BUILDING_BY_ID[e.building].name.replace(/^The /, ''), n: e.level }));
    case 'drink': {
      const k = DRINK_BY_ID[e.drink];
      return { ...line('trade', fill(LINES.drink, { drink: a(k.name), does: k.does })), drink: true }; // joined with the drinks before it in record
    }
    case 'open': {
      const words = e.item.set ? fill(e.drawn ? LINES.unwrapSetDrawn : LINES.unwrapSet, { set: SET_BY_ID[e.item.set].word }) : e.item.rarity >= 3 ? LINES.unwrapBright : LINES.unwrap;
      return line('find', fill(words, { item: itemName(e.item) }), { r: e.item.rarity, ...(e.item.rarity >= 3 ? { hl: true } : {}) });
    }
    case 'wear': return line('trade', fill(LINES.wear, { item: aPiece(e.item) }), { r: e.item.rarity });
    case 'sell': return line('trade', e.sold.length === 1
      ? fill(LINES.sell, { item: aPiece(e.sold[0]), gold: e.gold })
      : fill(LINES.sellMany, { count: e.sold.length, gold: e.gold }));
    default: return null;
  }
}

// A class move's line as it happens in a run (or at its end: Healing Prayer), marked as the run's other lines are.
function castLine(e, d, v, line, num) {
  const k = d ? kindOf(d) : 'hurt';
  const move = SKILLS[e.move]?.name ?? '';
  if (e.move === 'healing_prayer') return line('hurt', fill(SKILL_LINES.healing_prayer, { hours: hours(e.saved) }));
  if (SKILLS[e.move]?.fx?.reroll) return line(k, fill(e.saved ? SKILL_LINES.rerollSaved : SKILLS[e.move].fx.reroll.wound ? SKILL_LINES.pactFailed : SKILL_LINES.rerollFailed, { move }));
  return line(k, fill(SKILL_LINES[e.move] ?? '', { xp: num(e.xp), gold: num(e.gold) }));
}

// A campaign chapter's lines, marked with the campaign's scroll ('chapter'): its start, each scene as the hero comes
// through it (the room's own line), its end, and the last word of its ending. Undefined for what it tells as any run
// does (luck, finds).
function chapterLine(save, e, d, v, line) {
  const k = 'chapter';
  Object.assign(v, { chapter: d.name, n: d.chapter });
  switch (e.type) {
    case 'runStart': return line(k, fill(CHAPTER.start, { with: d.escort ? ` with ${castOf(d, d.escort).short}` : '', how: APPROACH_HOW[e.approach] ?? '' }));
    case 'room': {
      const scene = line(k, d.rooms[e.room].text);
      if (e.kind !== 'shrine') return scene;
      return [scene, line(k, fill(RUN.shrine, { a: BLESSING_NAMES[e.offered[0]], b: BLESSING_NAMES[e.offered[1]], blessing: BLESSING_NAMES[e.blessing] }))];
    }
    case 'luck': return line(k, e.saved ? RUN.luckSaved : RUN.luckFailed);
    case 'runEnd':
      if (e.cleared) return line(k, fill(CHAPTER.cleared, { boss: d.boss.name }), { hl: true });
      return line(k, e.kind === 'boss' ? fill(CHAPTER.fellBoss, { boss: bossOf(d, e.named) }) : CHAPTER.fellRoom, { hl: true });
    case 'chapterDone': {
      const [who, said] = d.outro.at(-1);
      return line('story', who ? fill(CHAPTER.lastWord, { who: castOf(d, who).short, line: said }) : said, { hl: true });
    }
    default: return undefined;
  }
}

// The Forgotten Beyond's lines, marked with its rift ('beyond'): setting out, each place crossed, coming back whole (and
// the Mythic weapon, or none) or coming to grief. Undefined for what it tells as any run does (luck).
function beyondLine(e, d, v, line) {
  const k = 'beyond';
  switch (e.type) {
    case 'runStart': return line(k, BEYOND_LINES.start);
    case 'room': return line(k, e.kind === 'trap' ? BEYOND_LINES.trap : BEYOND_LINES.fight);
    case 'runEnd':
      if (!e.cleared) return line(k, BEYOND_LINES.fell, { hl: true });
      return [line(k, fill(BEYOND_LINES.back, { span: span(e.places * d.roomMinutes), places: placesText(e.places) }), { hl: true }),
        e.mythic ? null : line(k, fill(BEYOND_LINES.noMythic, { odds: `${Math.round(e.odds * 100)}%` }))];
    case 'drop': {
      if (!e.mythic) return undefined;
      return e.sealed ? line('find', BEYOND_LINES.mythicSealed, { hl: true }) : line('find', fill(BEYOND_LINES.mythic, { item: aPiece(e.item) }), { r: e.item.rarity, hl: true });
    }
    case 'luck': return line(k, e.saved ? RUN.luckSaved : RUN.luckFailed);
    default: return undefined;
  }
}

// A World Boss's lines (Phase 6, step 5), marked with its dark swirl ('worldboss'): going to meet it, each phase held, felling it
// (and the next rung stirring), falling back, and the wound. It is "whatever stirs at {zone}" until felled on this save.
// Undefined for what it tells as any run does (luck, moves).
// "Old Hob, the Harvest King, at Millbrook Fields": a name with a title takes a comma after it too
const titled = (name) => (name.includes(',') ? `${name},` : name);
const whoStirs = (d, named) => (named ? `${titled(d.boss.name)} at ${inLine(ZONE_BY_ID[d.zone].name)}` : d.boss.veil);
function worldLine(save, e, d, v, line, num) {
  const k = 'worldboss', named = save.beaten.includes(d.id);
  const w = { zone: inLine(ZONE_BY_ID[d.zone].name), boss: titled(d.boss.name), phase: v.room, xp: num(e.xp), renown: e.renown };
  switch (e.type) {
    case 'runStart': return line(k, fill(WORLD_LINES.start, { who: whoStirs(d, named && (e.tier ?? 0) > 0), how: APPROACH_HOW[e.approach] ?? '' }));
    case 'room': return line(k, fill(WORLD_LINES.phase, w));
    case 'runEnd':
      if (e.cleared) return d.endless ? null : line(k, fill(WORLD_LINES.felled, w), { hl: true }); // the endless rung is told by its kill
      return line(k, fill(WORLD_LINES.failed, { ...w, who: whoStirs(d, e.named) }), { hl: true });
    case 'injury': return line('hurt', fill(WORLD_LINES.wound, { who: whoStirs(d, e.felled || e.named) }) + ' ' + fill(e.injuries >= 2 ? RUN.hurtTwo : RUN.hurtOne, v).replace(/^.*?: /, '').replace(/^./, (c) => c.toUpperCase()), { hl: true });
    // the endless rung: felled the first time as any rung, then its own line, the times counted (Phase 8, step 4)
    case 'felled': return !d.endless ? null : e.kills > 1 ? line(k, fill(d.boss.again, { ...w, nth: ordinal(e.kills) }), { hl: true })
      : line(k, fill(WORLD_LINES.felled, w) + WORLD_LINES.again, { hl: true });
    default: return undefined;
  }
}

// A run in one line, from where it ended: "The Drowned Chapel: cleared the flooded porch, the nave and the crypt, then
// fell to whatever waits in the bell tower." Every room before the one it ended in is named, even those passed before
// the player went away.
function runStory(end) {
  const d = runFor(end.run, end.tier), rooms = roomsOf(d);
  if (isWorldBoss(d)) {
    const w = { name: '{name}', zone: inLine(ZONE_BY_ID[d.zone].name), boss: titled(d.boss.name), phase: rooms[end.room].name, who: whoStirs(d, end.named) };
    return fill(end.cleared ? WORLD_LINES.awayFelled : WORLD_LINES.awayFailed, w);
  }
  if (isEndless(d)) {
    const v = { run: d.name, places: placesText(end.cleared ? end.places : end.room), room: rooms[end.room].name };
    if (end.cleared) return fill(AWAY.beyondBack, { ...v, span: span(end.places * d.roomMinutes), mythic: end.mythic?.sealed ? AWAY.beyondSealed : end.mythic ? fill(AWAY.beyondMythic, { item: aPiece(end.mythic) }) : AWAY.beyondNone });
    return fill(end.room ? AWAY.beyondFell : AWAY.beyondFellFirst, v);
  }
  const passed = rooms.slice(0, end.cleared ? rooms.length - 1 : end.room).map((r) => r.name);
  const list = passed.length <= 1 ? passed.join('') : `${passed.slice(0, -1).join(', ')} and ${passed.at(-1)}`;
  const v = { run: d.name, rooms: list, room: rooms[end.room].name, boss: end.cleared ? d.boss.name : bossOf(d, end.named) };
  if (end.cleared) return fill(AWAY.runCleared, v);
  if (end.kind === 'boss') return fill(passed.length ? AWAY.runFell : AWAY.runFellFirstBoss, v);
  return fill(passed.length ? AWAY.runFellIn : AWAY.runFellFirst, v);
}
// The run under way, told so far: the rooms passed (this gap's or earlier) and the room it is in now.
function runSoFar(save) {
  const a = save.activity, d = playing(a), rooms = roomsOf(d);
  if (isWorldBoss(d)) {
    const passed = rooms.slice(0, a.room).map((r) => r.name);
    const phases = passed.length <= 1 ? passed.join('') : `${passed.slice(0, -1).join(', ')} and ${passed.at(-1)}`;
    return fill(passed.length ? WORLD_LINES.awayOn : WORLD_LINES.awayOnFirst, { name: firstName(save.hero), who: whoStirs(d, save.beaten.includes(d.id)), phases, phase: rooms[a.room].name });
  }
  if (isEndless(d)) return fill(a.room ? AWAY.beyondOn : AWAY.beyondOnFirst, { run: d.name, places: placesText(a.room), room: rooms[a.room].name });
  const passed = rooms.slice(0, a.room).map((r) => r.name);
  const list = passed.length <= 1 ? passed.join('') : `${passed.slice(0, -1).join(', ')} and ${passed.at(-1)}`;
  return fill(passed.length ? AWAY.runOn : AWAY.runOnFirst, { run: d.name, rooms: list, room: rooms[a.room].name });
}

// The kind of line a run's story is told in: a dungeon's ('run', its door), a raid's (its banner), a chapter's (the
// campaign's scroll), the Forgotten Beyond's (its rift).
export const kindOf = (d) => (d.type === 'raid' ? 'raid' : d.type === 'chapter' ? 'chapter' : d.type === 'beyond' ? 'beyond' : d.type === 'worldboss' ? 'worldboss' : 'run');

// Write the lines for a list of events and return them, each with the event it tells.
export function record(save, events) {
  if (!save.hero) return [];
  const written = [];
  for (const e of events) {
    const out = lineFor(save, e);
    for (const line of [out].flat()) if (line) written.push({ line: join(save, line), event: e });
  }
  trim(save);
  return written;
}

// A calmer Chronicle (Phase 8, step 4): a line goes on the end, but finds salvaged or kept in the bag join the outing's (or the
// run's) one line of them, moved to the end as it grows, and drinks bought together share one line. The joined lines are known
// by their words alone (a save keeps only a line's time, kind, words and marks), and never join across a 'road' line: the
// outing begun, ended, or questing taken up again after a run.
const TALLY = /^(.+?), (\S+) (?:salvaged (a|\d+) finds? for ([\d,]+) dust)?(?:, and kept (\d+) in the bag|kept (a|\d+) finds? in the bag)?\.$/;
const count = (x) => (x === 'a' ? 1 : Number(x ?? 0));
const DRANK = /^Before setting out, (\S+) drank (.+)\.$/;
const listed = (items) => (items.length === 1 ? items[0] : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
function join(save, line) {
  const list = save.chronicle;
  if (line.tally) {
    const t = { ...line.tally };
    for (let i = list.length - 1; i >= 0 && list[i].k !== 'road'; i--) {
      const m = list[i].k === 'trade' && TALLY.exec(list[i].text);
      if (!m || m[1] !== t.where || m[2] !== t.name) continue;
      t.salvaged += count(m[3]); t.dust += Number((m[4] ?? '0').replaceAll(',', '')); t.kept += count(m[5] ?? m[6]);
      list.splice(i, 1);
      break;
    }
    const finds = (n) => (n === 1 ? 'a find' : `${n} finds`);
    const salvaged = t.salvaged ? `salvaged ${finds(t.salvaged)} for ${t.dust.toLocaleString('en-GB')} dust` : '';
    const kept = t.kept ? (salvaged ? `, and kept ${t.kept} in the bag` : `kept ${finds(t.kept)} in the bag`) : '';
    const joined = { at: line.at, k: 'trade', text: `${t.where}, ${t.name} ${salvaged}${kept}.` };
    list.push(joined);
    return joined;
  }
  if (line.drink) {
    const { drink, ...plain } = line;
    const last = list.at(-1), m = last?.k === 'trade' && DRANK.exec(last.text), mine = DRANK.exec(plain.text);
    if (m && mine && m[1] === mine[1]) {
      last.text = `Before setting out, ${m[1]} drank ${listed([...m[2].split(/, | and (?=an? )/), mine[2]])}.`;
      last.at = plain.at;
      return last;
    }
    list.push(plain);
    return plain;
  }
  list.push(line);
  return line;
}

// Keep the Chronicle to CHRONICLE_MAX lines: the oldest ordinary lines go first, and the oldest highlights only
// once there are more than HIGHLIGHTS_KEPT of them.
function trim(save) {
  const list = save.chronicle;
  let over = list.length - CHRONICLE_MAX;
  if (over <= 0) return;
  let spare = Math.max(0, list.filter((l) => l.hl).length - HIGHLIGHTS_KEPT);
  save.chronicle = list.filter((l) => {
    if (over <= 0) return true;
    if (l.hl) { if (spare <= 0) return true; spare -= 1; }
    over -= 1;
    return false;
  });
}

// How each run, Arena run and duel of the gap came out, for the banners at the top of "While you were away" (Rob's ask after
// Phase 6: success and failure plain at a glance). Each: { k, ok, verdict, title, detail }. An unbeaten boss is never named.
export function awayResults(save, events) {
  const hero = save.hero, out = [];
  const n = (x) => Math.round(x ?? 0).toLocaleString('en-GB');
  const pays = (e, finds) => [e.xp ? `+${n(e.xp)} XP` : null, e.gold ? `+${n(e.gold)} gold` : null, e.renown ? `+${n(e.renown)} renown` : null,
    finds ? `${finds} find${finds === 1 ? '' : 's'}` : null].filter(Boolean).join(' · ');
  const cap = (s) => s.replace(/^./, (c) => c.toUpperCase());
  let since = -Infinity; // finds are counted from the end of the run before
  for (const e of events) {
    if (e.type === 'runEnd') {
      const d = runFor(e.run, e.tier), k = kindOf(d), rooms = roomsOf(d), room = rooms[e.room]?.name ?? '';
      const finds = events.filter((x) => x.type === 'drop' && x.run === e.run && x.at <= e.at && x.at > since).length;
      since = e.at;
      const word = { run: ['Cleared', 'Failed'], raid: ['Cleared', 'Failed'], chapter: ['Told', 'Went wrong'], beyond: ['Back whole', 'Came to grief'], worldboss: ['Felled', 'Driven back'] }[k];
      const title = k === 'worldboss' ? (e.cleared || e.named ? d.boss.name : cap(d.boss.veil)) : d.name;
      const where = k === 'beyond' ? `Fell at place ${e.room + 1}, ${room}` : k === 'worldboss' ? `Fell back at ${room}` : e.kind === 'boss' ? `Fell to ${bossOf(d, e.named)}`
        : `Fell ${k === 'chapter' ? 'at' : 'in'} ${room}`;
      const detail = e.cleared ? pays(e, finds) + (e.mythic ? ' · a Mythic weapon' : '') : [where, pays(e, finds) ? `Kept ${pays(e, finds)}` : null].filter(Boolean).join('. ');
      out.push({ k, ok: e.cleared, verdict: word[e.cleared ? 0 : 1], title, detail });
    }
    if (e.type === 'arenaEnd') out.push({ k: 'arena', ok: e.wins > 0, verdict: e.wins === 1 ? '1 win' : `${e.wins} wins`, title: 'The Arena',
      detail: `${e.beaten ? 'Beaten down' : 'Carried off wounded'} after ${fightsText(e.fights)}. ${pays(e)}`.trim() });
    if (e.type === 'duel') out.push({ k: 'nemesis', ok: e.won, verdict: e.won ? 'Won' : 'Lost', title: `A duel with ${rivalFirst(hero.rival)}`,
      detail: e.won ? pays(e, events.filter((x) => x.type === 'drop' && x.duel && x.at === e.at).length) : 'It cost nothing; they wait for the next one.' });
  }
  return out;
}

// "While you were away", from the events of the gap and the lines they wrote: the story moments worth telling
// (levels gained, new zones, the best finds, a few of the zone's own moments, the session ending), in order, and
// the totals.
const num = (n) => n.toLocaleString('en-GB');
// What a dig turned up, in words (a new wrong-place line each time, then the places left).
export function digWords(e, first) {
  const zone = inLine(ZONE_BY_ID[e.zone].name);
  if (e.found) return fill(MAP_TEXT.found, { first, zone, treasure: TREASURE_BY_ID[e.found].name.replace(/^(The|An|A) /, (m) => m.toLowerCase()) });
  if (e.gold) return fill(MAP_TEXT.cache, { first, zone, gold: num(e.gold), dust: num(e.dust) });
  return `${fill(MAP_TEXT.wrong[e.wrong], { first, hero: first, zone })} ${fill(MAP_TEXT.crossed, { zone, left: e.left === 1 ? 'one place' : `${e.left} places` })}`;
}

export function awayStory(save, events, written) {
  const hero = save.hero;
  const tally = { xp: 0, gold: 0, found: 0, worn: 0, dust: 0, from: null, to: null, renown: 0, runs: 0, cleared: 0 };
  for (const e of events) {
    if (e.type === 'pay') { tally.xp += e.xp; tally.gold += e.gold; }
    if (e.type === 'runEnd') { tally.runs += 1; tally.renown += e.renown; if (e.cleared) tally.cleared += 1; }
    if (e.type === 'arenaEnd') tally.renown += e.renown;
    if (e.type === 'level') { tally.from ??= e.level - 1; tally.to = e.level; }
    if (e.type === 'drop') { tally.found += 1; if (e.worn) tally.worn += 1; tally.dust += e.dust ?? 0; }
    if (e.type === 'dust') tally.dust += e.dust;
  }
  const picked = [];
  // each run told in one line, at the moment it ended (before the level or the injury it brought)
  for (const e of events) if (e.type === 'runEnd') picked.push({ at: e.at, k: kindOf(runFor(e.run)), hl: true, text: fill(runStory(e), { name: firstName(hero) }) });
  // each Arena run in one line (Phase 6, step 2), and the decree read, if a new one was
  for (const e of events) {
    if (e.type === 'arenaEnd') picked.push({ at: e.at, k: 'arena', hl: true, text: fill(ARENA_LINES.away, { name: firstName(hero), fights: fightsText(e.fights), wins: e.wins, how: e.beaten ? ARENA_LINES.beatenDown : ARENA_LINES.carried }) });
    if (e.type === 'decree') picked.push({ at: e.at, k: 'decree', text: fill(DECREE_AWAY, { decree: DECREE_BY_ID[e.decree].name, good: DECREE_BY_ID[e.decree].good, bad: DECREE_BY_ID[e.decree].bad }) });
  }
  // duels with the Nemesis (Phase 6, step 4), each in one line
  for (const e of events) if (e.type === 'duel') picked.push({ at: e.at, k: 'nemesis', hl: e.won, text: `${firstName(hero)} ${rivalWords(e.won ? RIVAL_TEXT.awayWon : RIVAL_TEXT.awayLost, hero, { zone: inLine(ZONE_BY_ID[e.zone].name) })}.` });
  // companions back from an errand (js/errands.js), waiting to be met
  for (const e of events) if (e.type === 'dig') { picked.push({ at: e.at, k: 'map', hl: !!e.found, text: digWords(e, firstName(hero)) }); tally.dust += e.dust ?? 0; }
  for (const e of events) if (e.type === 'errandBack') picked.push({ at: e.at, k: 'guild', text: fill(ERRAND_TEXT.back, { first: COMPANIONS[e.companion].short }) });
  // encounters on the road that happened while away and still wait (Phase 6, step 3), in one line
  const met = events.filter((e) => e.type === 'encounter');
  if (met.length && hero.road.length) picked.push({ at: met.at(-1).at, k: 'encounter', text: ROAD_TEXT.away(hero.road.length) });
  const levels = written.filter((w) => w.event.type === 'level');
  if (levels.length) {
    const last = levels[levels.length - 1].line;
    const text = levels.length === 1 ? fill(AWAY.levelsOne, { level: tally.to }) : fill(AWAY.levelsMany, { from: tally.from, level: tally.to });
    picked.push({ ...last, text });
  }
  for (const w of written) if ((['arrive', 'moveOn', 'zoneOpens', 'sessionEnd', 'injury', 'healed', 'campaignDone', 'storiesDone', 'bossStirs', 'rivalMet', 'rivalStops', 'rivalClass', 'vowBroken', 'vowKept', 'achievement', 'titled'].includes(w.event.type) || (w.event.type === 'bond' && w.line.hl))) picked.push(w.line);
  // a fork reached while away: the choice waits for the player
  const fork = events.findLast((e) => e.type === 'level' && forkAt(hero.cls, e.level));
  if (fork && !holds(hero, 'old_road')) picked.push({ at: fork.at, k: 'level', hl: true, text: fill(AWAY.choice, { name: firstName(hero), level: fork.level, options: either(forkAt(hero.cls, fork.level)) }) });
  // and the run still under way, if it began or moved on while the player was away
  const a = save.activity;
  if (a.kind === 'run' && events.some((e) => (e.type === 'runStart' || e.type === 'room') && e.run === a.run)) picked.push({ at: save.clock, k: kindOf(runFor(a.run)), text: runSoFar(save) });
  // finds: the best piece put on, and every Epic or better
  const finds = written.filter((w) => w.event.type === 'drop' && w.line.k === 'find');
  const rank = (w) => w.event.item.rarity * 1000 + w.event.item.power;
  const best = finds.filter((w) => w.event.worn).sort((x, y) => rank(y) - rank(x))[0];
  for (const w of finds) if (!w.event.sealed && (w === best || w.event.item.rarity >= 3)) picked.push(w.line);
  // up to three of the zone's story moments, spread across the gap
  const moments = written.filter((w) => w.event.type === 'moment');
  const spread = moments.length <= 3 ? moments : [moments[0], moments[Math.floor(moments.length / 2)], moments[moments.length - 1]];
  picked.push(...spread.map((w) => w.line));
  picked.sort((x, y) => x.at - y.at);
  if (!picked.length) picked.push({ at: save.clock, k: 'story', text: fill(save.activity.kind === 'camp' ? AWAY.camped : AWAY.quiet, { name: firstName(hero), zone: inLine(ZONE_BY_ID[save.activity.zone].name) }) });
  return { moments: picked, tally };
}
