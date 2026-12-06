// The Chronicle: the hero's running story, written from the events the simulation and the player's actions return
// (design doc, Story: How it is told). It is kept in the save as lines of text. Highlights (level-ups, new zones,
// Epic and better finds, the hero's first lines) are kept longest. "While you were away" is told from the lines
// written while the player was gone. Nothing here touches the page or the random numbers.

import { ZONE_BY_ID } from '../data/zones.js';
import { LINES, AWAY } from '../data/story.js';
import { itemName } from './loot.js';
import { CHRONICLE_MAX, HIGHLIGHTS_KEPT } from './rules.js';

const fill = (text, vals) => text.replace(/\{(\w+)\}/g, (m, k) => (vals[k] ?? m));
const a = (noun) => (/^[aeiou]/i.test(noun) ? 'an ' : 'a ') + noun;

// One event's line, or null for events the Chronicle does not tell (pay).
function lineFor(save, e) {
  const hero = save.hero;
  const zone = (id) => ZONE_BY_ID[id]?.name ?? 'the road';
  const v = { name: hero.name, zone: zone(e.zone), from: zone(e.from), level: e.level };
  const line = (k, text, more = {}) => ({ at: e.at, k, text: fill(text, v), ...more });
  switch (e.type) {
    case 'begin': return LINES.begin.map((t) => line('story', fill(t, { kit: a(hero.gear.weapon.name.toLowerCase()) }), { hl: true }));
    case 'questStart': return line('road', e.again ? LINES.questAgain : LINES.questStart);
    case 'arrive': return line('story', ZONE_BY_ID[e.zone].arrive, { hl: true });
    case 'moment': return line('story', ZONE_BY_ID[e.zone].moments[e.index]);
    case 'level': return line('level', LINES.levelUp[e.level % LINES.levelUp.length], { hl: true });
    case 'moveOn': return line('road', LINES.moveOn, { hl: true });
    case 'zoneOpens': return line('road', LINES.zoneOpens, { hl: true });
    case 'sessionEnd': return line('road', LINES.sessionEnd);
    case 'drop': {
      v.item = itemName(e.item);
      v.it = /[^s]s$/.test(e.item.name) ? 'them' : 'it'; // Gauntlets, Robes; not a Cuirass
      const hl = e.item.rarity >= 3 ? { hl: true } : {};
      const out = [line('find', e.worn ? (e.replaced ? LINES.wornOver : LINES.worn) : LINES.bagged, { r: e.item.rarity, ...hl })];
      if (e.replaced) out[0].text = fill(out[0].text, { old: itemName(e.replaced) });
      if (e.sold) out.push(line('trade', fill(LINES.soldFull, { item: itemName(e.sold), gold: e.gold })));
      return out;
    }
    case 'wear': return line('trade', fill(LINES.wear, { item: itemName(e.item) }), { r: e.item.rarity });
    case 'sell': return line('trade', e.sold.length === 1
      ? fill(LINES.sell, { item: itemName(e.sold[0]), gold: e.gold })
      : fill(LINES.sellMany, { count: e.sold.length, gold: e.gold }));
    default: return null;
  }
}

// Write the lines for a list of events and return them, each with the event it tells.
export function record(save, events) {
  if (!save.hero) return [];
  const written = [];
  for (const e of events) {
    const out = lineFor(save, e);
    for (const line of [out].flat()) if (line) { save.chronicle.push(line); written.push({ line, event: e }); }
  }
  trim(save);
  return written;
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

// "While you were away", from the events of the gap and the lines they wrote: the story moments worth telling
// (levels gained, new zones, the best finds, a few of the zone's own moments, the session ending), in order, and
// the totals.
export function awayStory(save, events, written) {
  const hero = save.hero;
  const tally = { xp: 0, gold: 0, found: 0, worn: 0, soldGold: 0, from: null, to: null };
  for (const e of events) {
    if (e.type === 'pay') { tally.xp += e.xp; tally.gold += e.gold; }
    if (e.type === 'level') { tally.from ??= e.level - 1; tally.to = e.level; }
    if (e.type === 'drop') { tally.found += 1; if (e.worn) tally.worn += 1; tally.soldGold += e.gold; }
  }
  tally.gold += tally.soldGold;
  const picked = [];
  const levels = written.filter((w) => w.event.type === 'level');
  if (levels.length) {
    const last = levels[levels.length - 1].line;
    const text = levels.length === 1 ? fill(AWAY.levelsOne, { level: tally.to }) : fill(AWAY.levelsMany, { from: tally.from, level: tally.to });
    picked.push({ ...last, text });
  }
  for (const w of written) if (['arrive', 'moveOn', 'zoneOpens', 'sessionEnd'].includes(w.event.type)) picked.push(w.line);
  // finds: the best piece put on, and every Epic or better
  const finds = written.filter((w) => w.event.type === 'drop' && w.line.k === 'find');
  const rank = (w) => w.event.item.rarity * 1000 + w.event.item.power;
  const best = finds.filter((w) => w.event.worn).sort((x, y) => rank(y) - rank(x))[0];
  for (const w of finds) if (w === best || w.event.item.rarity >= 3) picked.push(w.line);
  // up to three of the zone's story moments, spread across the gap
  const moments = written.filter((w) => w.event.type === 'moment');
  const spread = moments.length <= 3 ? moments : [moments[0], moments[Math.floor(moments.length / 2)], moments[moments.length - 1]];
  picked.push(...spread.map((w) => w.line));
  picked.sort((x, y) => x.at - y.at);
  if (!picked.length) picked.push({ at: save.clock, k: 'story', text: fill(save.activity.kind === 'camp' ? AWAY.camped : AWAY.quiet, { name: hero.name, zone: ZONE_BY_ID[save.activity.zone].name }) });
  return { moments: picked, tally };
}
