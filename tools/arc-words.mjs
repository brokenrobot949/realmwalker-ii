// The five later stories (data/arc-words.js), checked against the campaign they run on and laid out for Rob to read:
//   node tools/arc-words.mjs         writes tools/phase7-words-2.md, and exits with an error if a chapter does not fit
//   node tools/arc-words.mjs check   only checks (node tools/check.mjs does this)
// Checked: ten chapters an arc; a scene for each room of the campaign's chapter, kind for kind; every speaker one of the arc's people;
// no line longer than the card holds; {name} only in the scenes; no climax named before it is beaten.

import { writeFileSync } from 'node:fs';
import { ARCS } from '../data/arcs.js';
import { ARC_WORDS } from '../data/arc-words.js';
import { CHAPTERS } from '../data/campaign.js';
import { ZONE_BY_ID } from '../data/zones.js';

const LINE_MAX = 165, SCENE_MAX = 160, BLURB_MAX = 170;
const KIND = { fight: 'Fight', trap: 'Trap', treasure: 'Treasure', shrine: 'Shrine' };
const bad = [];
const out = [];
let words = 0;
const count = (t) => { words += t.split(/\s+/).length; return t; };

for (const arc of ARCS) {
  const told = ARC_WORDS[arc.id];
  if (told?.length !== CHAPTERS.length) { bad.push(`${arc.name}: ${told?.length} chapters`); continue; }
  out.push(`## ${arc.name}\n`, `${arc.follows}\n`, 'The people:\n', ...Object.values(arc.cast).map((c) => `- **${c.name}**, ${c.title}`), '');
  const places = new Set();
  told.forEach((w, i) => {
    const d = CHAPTERS[i], c = arc.chapters[i], at = `${arc.name} ${i + 1}`;
    if (w.rooms.length !== d.rooms.length) bad.push(`${at}: ${w.rooms.length} scenes for ${d.rooms.length} rooms`);
    if (w.blurb.length > BLURB_MAX) bad.push(`${at}: blurb ${w.blurb.length}`);
    for (const [who, line] of [...w.intro, ...w.outro]) {
      if (who !== null && !arc.cast[who]) bad.push(`${at}: ${who} is not in the story`);
      if (line.length > LINE_MAX) bad.push(`${at}: line ${line.length}: ${line}`);
      if (line.includes('{')) bad.push(`${at}: a name in a spoken line`);
    }
    for (const [place, text] of w.rooms) {
      if (text.length > SCENE_MAX) bad.push(`${at}: scene ${text.length}: ${text}`);
      if (text.replace(/\{name\}/g, '').includes('{')) bad.push(`${at}: ${text}`);
      if (places.has(place)) bad.push(`${at}: ${place} twice`);
      places.add(place);
    }
    // every climax from this chapter on is still unbeaten while it is played: none of its names may be said
    const before = [w.blurb, w.lair, ...w.intro.map((x) => x[1]), ...w.rooms.flat(), ...told.slice(0, i).flatMap((x) => [x.blurb, ...x.intro.map((y) => y[1]), ...x.rooms.flat(), ...x.outro.map((y) => y[1])])].join('\n').toLowerCase();
    const bits = c.boss.name.split(', ').filter((b) => !b.startsWith('Who ') && !Object.values(arc.cast).some((p) => p.name.toLowerCase() === b.toLowerCase()) && !b.toLowerCase().includes(arc.name.replace(/^The /, '').toLowerCase()));
    for (const b of [...bits, ...(i === 9 ? bits.flatMap((x) => x.split(' ').filter((y) => /^[A-Z][a-z]{3,}$/.test(y) && !['Holds', 'Terms', 'Walked', 'Added', 'Hour', 'Voice', 'Under', 'Marsh', 'Steel', 'Smith'].includes(y))) : [])]) if (before.includes(b.toLowerCase())) bad.push(`${at}: "${b}" said before it is beaten`);
    const says = (list) => list.map(([who, line]) => (who ? `> **${arc.cast[who].short[0].toUpperCase()}${arc.cast[who].short.slice(1)}:** ${count(line)}` : `> *${count(line)}*`)).join('\n>\n');
    out.push(`### ${i + 1}. ${c.title}\n`, `*${ZONE_BY_ID[d.zone].name}, level ${d.level}. With ${arc.cast[c.escort].name}.*\n`, `${count(w.blurb)}\n`, 'Opening:\n', `${says(w.intro)}\n`, 'On the way:\n',
      ...w.rooms.map(([place, text], r) => `- **${place[0].toUpperCase()}${place.slice(1)}** (${KIND[d.rooms[r].kind]}). ${count(text)}`),
      `- **${w.lair[0].toUpperCase()}${w.lair.slice(1)}** (the climax). Until beaten, "${c.boss.veil}"; then, ${c.boss.name}.`, '', 'Ending:\n', `${says(w.outro)}\n`);
  });
  out.push(`**Told:** "${arc.told}"\n`);
}

const head = `# Phase 7 words, for Rob to read (part two): the five stories

The five stories your later heroes will tell, written out in full. All of it was written by Claude for Realmwalker II. Each picks up a
loose end from the first Realmwalker, fifteen years on. Read and approved by Rob (10 December 2026), and in the game since
Phase 7, step 5.

How to read it: each story has ten chapters. A chapter has the words on its card, an **opening** (the people facing the hero, a line
at a time), a line for each place **on the way** (told in the Chronicle as the hero comes through it), its climax, and an **ending**.
\`{name}\` is the hero. The places, levels, rooms, odds and pay are the Footprints North's, so nothing about the balance changes.

In short:

- **The Second Bell.** The drowned walk home, humming. The thing that rang under the marsh wants to be heard, and is borrowing them to do it.
- **The Three Shrines.** Free cures that somebody else is paying for. Tamas wants to find out who paid for his.
- **Eleven Blades.** A dead smith left a piece of himself in eleven swords, and the constable is carrying one. Keep an eye on the dog.
- **What the Wolves Are Owed.** The wolves send a bill, and it turns out to be a fair one. The funniest of the five, and I think the kindest.
- **The Added Hour.** A polite, lonely man has been borrowing everybody's time so that one evening need never end.

## The lines around the stories

- The creation screen after the rite: "The new hero will tell {story}." The Hero tab, until the first chapter: "{new} will tell {story}."
- A story told: its last line, given at the end of each story below.
- All six told, in the Chronicle: "Every story of the realm has been told. They will be told again."

## The Bestiary

The five stories bring fifty new climaxes. Each appears on the Bosses page once beaten, under its story's name ("{story}: {n} of 10
beaten."), and none counts toward the share of the realm recorded, as rivals do not (Rob's choice).

`;
const only = process.argv[2] === 'check';
if (!only) writeFileSync(new URL('./phase7-words-2.md', import.meta.url), head + out.join('\n'));
console.log(`${ARCS.length} stories, ${words.toLocaleString('en-GB')} words${only ? '' : ', tools/phase7-words-2.md written'}.`);
for (const b of bad) console.log(`  FAIL  ${b}`);
process.exit(bad.length ? 1 : 0);
