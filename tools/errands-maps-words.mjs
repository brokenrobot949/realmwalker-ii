// The words of errands and treasure maps (data/errands.js, data/treasures.js), checked and laid out for Rob to read:
//   node tools/errands-maps-words.mjs         writes tools/errands-maps-words.md, and exits with an error if something does not fit
//   node tools/errands-maps-words.mjs check   only checks (node tools/check.mjs does this)
// Checked: three lines for each companion on each errand and one for a rumour that came to nothing (not a Delver's); six riddles for
// each questing zone, none naming its zone; one treasure a zone; nothing said twice, too long, or naming a boss before it is beaten.

import { writeFileSync } from 'node:fs';
import { COMPANIONS } from '../data/companions.js';
import { ZONES, ZONE_BY_ID, REGIONS } from '../data/zones.js';
import { RUN_BY_ID } from '../data/dungeons.js';
import { STORY_RUNS } from '../data/stories.js';
import { ERRANDS, LINES, NOTHING, ERRAND_TEXT } from '../data/errands.js';
import { TREASURES, TREASURE_IN, RIDDLES, MAP_TEXT } from '../data/treasures.js';

const LINE_MAX = 110, RIDDLE_MAX = 95, STORY_MAX = 330;
const bad = [];
const people = Object.entries(COMPANIONS);
const said = [];
for (const [id, c] of people) {
  for (const e of ERRANDS) {
    if (LINES[id]?.[e.id]?.length !== 3) bad.push(`${c.name}, ${e.name}: ${LINES[id]?.[e.id]?.length} lines`);
    said.push(...(LINES[id]?.[e.id] ?? []).map((t) => [`${c.name}, ${e.name}`, t, LINE_MAX]));
  }
  if (!!NOTHING[id] !== (c.role !== 'delver')) bad.push(`${c.name}: a line for nothing found`);
  if (NOTHING[id]) said.push([`${c.name}, nothing`, NOTHING[id], LINE_MAX]);
}
for (const z of ZONES) {
  if (RIDDLES[z.id]?.length !== 6) bad.push(`${z.name}: ${RIDDLES[z.id]?.length} riddles`);
  if (TREASURES.filter((t) => t.zone === z.id).length !== 1) bad.push(`${z.name}: not one treasure`);
  for (const r of RIDDLES[z.id] ?? []) {
    said.push([`${z.name}, riddle`, r, RIDDLE_MAX]);
    if (r.toLowerCase().includes(z.name.toLowerCase().replace(/^the /, ''))) bad.push(`${z.name}: named in "${r}"`);
  }
}
for (const t of TREASURES) said.push([t.name, t.story, STORY_MAX]);
const seen = new Set();
const bosses = [...Object.values(RUN_BY_ID), ...STORY_RUNS].map((d) => d.boss?.name?.replace(/^the /i, '').split(',')[0].toLowerCase()).filter(Boolean);
for (const [at, text, max] of said) {
  if (text.length > max) bad.push(`${at}: ${text.length} letters: ${text}`);
  if (seen.has(text)) bad.push(`${at}: said twice: ${text}`);
  seen.add(text);
  if (/[—{]/.test(text)) bad.push(`${at}: ${text}`);
  for (const b of bosses) if (text.toLowerCase().includes(b)) bad.push(`${at} names ${b}`);
}

if (process.argv[2] !== 'check') {
  const text = (o) => Object.values(o);
  const q = (s) => `> ${s}`;
  const role = Object.fromEntries(ERRANDS.map((e) => [e.role, e]));
  const md = ['# Errands and treasure maps: the words, for Rob to read', '',
    'Every line that step 3 (errands) and step 4 (treasure maps) will use. **Nothing here is in the game yet.** Tell me any line to change, cut or',
    'write again; anything you don\'t mention goes in as it is. The looks are in the sprite lab, on the Treasures page.', '',
    '`{first}` is a companion\'s or hero\'s first name, `{hero}` your hero, `{n}` a number.', '',
    '## 1. What the companions say when they come back', '',
    'Three lines for each companion on each errand; the game picks one. Each companion suits one errand, marked with a star.', ''];
  for (const [id, c] of people) {
    md.push(`### ${c.name}`, '', `*${c.who}*`, '');
    for (const e of ERRANDS) md.push(`**${e.name}**${role[c.role] === e ? ' ★' : ''}`, '', ...LINES[id][e.id].map((l) => `- ${l}`), '');
    if (NOTHING[id]) md.push('**A rumour that came to nothing**', '', `- ${NOTHING[id]}`, '');
  }
  md.push('## 2. The errands\' buttons and notices', '', '| Errand | Brings back | From the companion it suits |', '| --- | --- | --- |', ...ERRANDS.map((e) => `| ${e.name} | ${e.brings} | ${e.best} |`), '',
    ...text(ERRAND_TEXT).filter((x) => typeof x === 'string').map((x) => `- ${x}`), '', 'In the Chronicle, followed by what the companion said:', '', ...text(ERRAND_TEXT.told).map((x) => `- ${x}`), '',
    '## 3. The fifteen treasures and their riddles', '',
    'A map uses four of its zone\'s six riddles, one for each piece, vague ones first: one of 1 and 2, then 3, then 4, then one of 5 and 6.', '');
  for (const r of REGIONS) {
    md.push(`### ${r.name}`, '');
    for (const z of ZONES.filter((x) => x.region === r.id)) {
      const t = TREASURE_IN[z.id];
      md.push(`#### ${z.name}`, '', ...RIDDLES[z.id].map((x, i) => `${i + 1}. ${x}`), '', `**${t.name}** (${t.kind === 'look' ? 'a look any hero can wear' : 'a keepsake'})`, '', q(t.story), '');
    }
  }
  const { wrong, achievements, ...rest } = MAP_TEXT;
  md.push('## 4. The maps\' buttons and notices', '', ...text(rest).map((x) => `- ${x}`), '', 'Digging in the wrong place, one of:', '', ...wrong.map((x) => `- ${x}`), '',
    '## 5. Two achievements', '', '| Achievement | Title | How |', '| --- | --- | --- |', ...achievements.map((a) => `| ${a.join(' | ')} |`), '');
  writeFileSync(new URL('./errands-maps-words.md', import.meta.url), md.join('\n'));
  console.log(`tools/errands-maps-words.md: ${said.length} lines, ${said.reduce((n, [, x]) => n + x.split(/\s+/).length, 0)} words`);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`errands and maps: ${said.length} lines fit`);
