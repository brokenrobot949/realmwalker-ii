// The Footprints North rewritten (Phase 8): every line of the main story, for Rob to read before it goes into data/campaign.js (step 3).
//   node tools/footprints-words.mjs         writes tools/phase8-words.md, and exits with an error if a chapter does not fit
// Only the words change: the plot, the people, the places, the chapter titles, the climaxes and every number stay as data/campaign.js
// has them. Checked as the later stories are (tools/arc-words.mjs): a scene for each room, no line longer than the card holds, every
// speaker one of the story's people, {name} only in the scenes, no climax named before it is beaten.

import { writeFileSync } from 'node:fs';
import { CHAPTERS, CAST } from '../data/campaign.js';
import { ZONE_BY_ID } from '../data/zones.js';

// the carter speaks once, at the very end, so he joins the story's people in step 3
export const NAT = { name: 'Nat Purslow', short: 'Nat', title: 'a carter of Millbrook' };

export const TOLD = 'The tale of the Footprints North is told. The missing are home, Nat Purslow\'s cart is green down one side, and the Unmade Country stays half drawn.';

export const WORDS = [
  { blurb: 'Nat Purslow\'s cart stands on the north road with the horse still in harness. Nat has left his boots by the wheel and walked off north in his bare feet.',
    intro: [
      ['mira', 'You\'re the one who\'s been clearing the fields. Good. Mira Ashcombe, I run the Wardens, and I need someone the road doesn\'t know yet.'],
      ['mira', 'Nat Purslow set out for Cragside at dusk with a load of barley. At dawn we found the cart, the barley and the horse. No Nat.'],
      ['mira', 'He\'d taken off his boots, stood them by the wheel and gone north on foot. Walking, mind. Nobody dragged him.'],
      ['mira', 'That\'s three this month. Fifteen years ago it was whole caravans, and I was late to that one. I\'d like to be early.'],
    ],
    rooms: [
      'Crows and a starving dog were at the barley. {name} saw them off. The cart was fresh green paint down one side, and bare wood down the other.',
      'The lane had been dug out and covered over by somebody who knew where a cart would stop. {name} found the edge of it, and then the bottom.',
    ],
    outro: [
      ['tobin', 'All right, I strip the carts. Tobin Scarrow, and I\'m not proud of it. But I only come along after. I never laid a hand on a driver.'],
      ['tobin', 'They stop. They look north, like you\'d look up if someone said your name. Then off come the boots, neat as you like, and away they go.'],
      ['mira', 'I\'ve heard a lot of lies on this road and that wasn\'t one. I\'d sooner it had been.'],
      ['mira', 'You can work it off, Tobin. There\'s a horse called Biscuit who needs feeding until Nat\'s back. I\'ll carry the boots. He\'ll want them.'],
    ] },
  { blurb: 'More bare feet have joined Nat\'s in Thornwood: a woodcutter\'s family, a shepherd, a girl from the mill. They are all walking north, in step.',
    intro: [
      ['liesl', 'Liesl Varro. I keep Aldric Vane\'s archive now. Mostly I keep the damp out of it, so this is a treat.'],
      ['liesl', 'Look at these prints. A shepherd, a child, a man the size of a door, and every stride is the same length. Legs don\'t do that.'],
      ['mira', 'So something\'s keeping time for them. Let\'s go and interrupt.'],
    ],
    rooms: [
      'The cottage door stood open, the table laid, a jersey on the needles with one sleeve to go. Wolves had moved in. {name} moved them out.',
      'At the Wardens\' waystone Liesl lay down and read the mud. "Seven walkers," she said. "And something behind them with roots."',
      'The prints went straight through the briars and never once stepped round. {name} followed, and left a fair amount of sleeve behind.',
    ],
    outro: [
      ['mira', 'They woke when it fell, and not one remembers leaving home. The shepherd wants to know who\'s been minding his sheep. I said I\'d look into it.'],
      ['liesl', 'Nat wasn\'t with them. He\'s days ahead, up the quarry road. And he isn\'t walking with his own stride either.'],
      ['liesl', 'They all have the same one, and it\'s somebody else\'s. I\'ve seen it written down. Give me a few days and a great many candles.'],
    ] },
  { blurb: 'Liesl has found the stride in Aldric\'s papers: the same feet walked out of the Frostbound Vault fifteen years ago. The trail climbs the quarry road to the pass.',
    intro: [
      ['liesl', 'Aldric wrote everything down. Mostly his dinners. But after the winter that stayed he measured one set of prints, leading out of the Frostbound Vault.'],
      ['liesl', 'It\'s the same stride, to the half inch. Whoever left that Vault is walking still, and everyone who goes missing walks like them.'],
      ['mira', 'There\'s singing up at the quarry after dark. I know the tune. I had hoped not to hear it again.'],
    ],
    rooms: [
      'Quarrymen in grey robes barred the gate, humming a hymn that stopped one word short. "The Hollow Choir," said Mira, and drew her sword.',
      'At the cutters\' shrine the Choir had left a pebble for every walker they had seen safely past. {name} stopped counting at a hundred.',
      'The Choir\'s faithful were bakers and ditchers, mostly, and there were a great many of them. They gave ground slowly, and some of them apologised.',
    ],
    outro: [
      ['ansel', 'Brother Ansel. Please don\'t shout, it frightens them. We give the walkers bread and see them over the pass. Nobody is pushed.'],
      ['ansel', 'You\'ve heard our hymn. It has no last word. We served a king who was going to bring us one, and he never woke.'],
      ['ansel', 'Now someone in the north is making a country with nothing missing from it. The last word will be there. So will everyone we ever buried.'],
      ['mira', 'He means it, every bit. It\'d be easier if he were wicked.'],
      ['liesl', 'The trail goes on into the Frostmarch, which would kill us by suppertime. Get stronger first. There\'s a Warden post on the Pale Road. I\'ll write ahead.'],
    ] },
  { blurb: 'The Frostbound Vault stands open on the Pale Road. The new prints go past its door. The old ones, frozen into the floor, come out of it.',
    intro: [
      ['ilse', 'Sergeant Ilse Haldane, Pale Road post. This is the post. That\'s the rest of it, under the drift.'],
      ['ilse', 'They come by at night in a line, barefoot in the snow, and the cold doesn\'t touch them. We stop who we can. There are nine of us.'],
      ['liesl', 'Was one of them a carter? Green paint on his hands?'],
      ['ilse', 'Him I had by the sleeve. He wished me good evening and kept walking. I\'ve still got the sleeve.'],
    ],
    rooms: [
      'Someone had stood the Pale Road\'s dead up at the waymarkers to point the way north. They had views about anyone who stopped to read them.',
      'The snow came sideways and took the road with it. {name} felt a way from post to post, and shook hands with one that was not a post.',
      'In the Vault\'s porch was a keeper\'s strongbox, and above it a rule painted on the wall: ONE PRISONER. FEED DAILY. DO NOT LEND HIM A PEN.',
    ],
    outro: [
      ['liesl', 'The old prints start in the deepest cell. He\'s drawn all over the walls. Doors, mostly, and very good ones. The last one is open.'],
      ['liesl', 'There\'s no name anywhere. The keepers were told never to write it down, and for once in history somebody did as they were told.'],
      ['ilse', 'Well, he\'s out, and the new prints turn off into Hollowpine. I\'ve had no letters from Hollowpine in a fortnight, and they\'re great complainers.'],
    ] },
  { blurb: 'Hollowpine\'s villages are emptying. The doors stand open, the jobs stand half done, and every pine on the north path has a name cut into it.',
    intro: [
      ['ilse', 'Six villages in the Reach. Two are empty, and the other four are folding their blankets. I asked them why. They said it was about time.'],
      ['liesl', 'Look at what they\'ve left. Half a fence. Half a roof. A letter that says "Dear Margit, I have been meaning to" and stops.'],
      ['ilse', 'My mother has a quilt like that. Thirty years she\'s been at it. I don\'t care for this at all.'],
    ],
    rooms: [
      'In the square stood half a boat, eighty miles from any water, with snow-wolves asleep in it. {name} launched them.',
      'The walkers had signed the pines as they left, hundreds of them. NAT PURSLOW was cut neat and deep, with a small drawing of a horse.',
      'The north path was strung with deadfalls to put off followers. {name} set off the first two on purpose, and the third.',
    ],
    outro: [
      ['ilse', 'It never drove them. It went on ahead and kept looking back, the way you do with a child learning to walk. I took four steps myself.'],
      ['liesl', 'I think I see it. Everyone who\'s gone had something they never got finished. Something is telling them there\'s a place where it will be.'],
      ['ilse', 'Then it could have anybody. The names stop at the Rime Barrows. I\'ll send a bird to Mira, and one to my mother.'],
    ] },
  { blurb: 'Hundreds of the missing stand among the Rime Barrows, facing north, waiting to be called. Mira has come to take them home, and somebody has lent her carts.',
    intro: [
      ['mira', 'I came myself. Half of Millbrook has a name on one of those trees, and I\'ve had to look the other half in the eye.'],
      ['tobin', 'I\'ve brought carts. Eleven. And before anyone asks: yes, I know whose they were. They can have them back.'],
      ['mira', 'Get to whatever is holding these people. Everyone who wakes goes in a cart, with a blanket and something hot.'],
    ],
    rooms: [
      'The barrow dead got up to keep the living in their places. {name} put them back in theirs.',
      'The mere gave way. Mira hauled {name} out by the collar and said nothing about it, and went on saying nothing about it all afternoon.',
      'The missing stood in rows in the snow. Mira walked along them saying names. Here and there somebody blinked, and asked her the time.',
      'The high mound was cut all over with wards, and every one of them faced inward. {name} had to break in to let anybody out.',
    ],
    outro: [
      ['mira', 'Two hundred and twelve awake. Two hundred and twelve going home. I am going to sit down for one minute, and nobody is to speak to me.'],
      ['tobin', 'Nat\'s not here. I looked at every face twice. I\'d told the horse he would be.'],
      ['liesl', 'The front of the line went on in the night, down into the Vale. It isn\'t on any map. I\'ve brought a lot of paper.'],
      ['mira', 'Then take his boots and go after him. I\'ll see these folk home and meet you at the seal.'],
    ] },
  { blurb: 'Past the Barrows the trail goes down into the Unmapped Vale. Liesl draws it as she walks, and whenever she looks up it has changed its mind.',
    intro: [
      ['corwen', 'Corwen Tallis, survey office. I came in to map the Vale. They allowed me a fortnight. What year is it?'],
      ['liesl', 'You\'ve been gone for six of them.'],
      ['corwen', 'Ah. First rule, then: never trust a straight path in here. Somebody drew it, and they can rub it out.'],
      ['liesl', 'That hill was on our left.'],
      ['corwen', 'It does that. Don\'t stare, it only encourages it.'],
    ],
    rooms: [
      'Where the colour stopped, things came at them that were only outline: a wolf with three legs done, a man with no face yet. They were quick, though.',
      'Corwen\'s camp held six years of maps, no two alike, filed by how much each had annoyed him. In the newest, a line of walkers went north.',
      'The hill moved while {name} was climbing it, and took its wards along. It is hard to fight uphill when nobody can agree which way that is.',
    ],
    outro: [
      ['corwen', 'That thing goes behind somebody, tidying. It rubs out the mistakes, and I\'m afraid it had us down as one.'],
      ['corwen', 'He asks me too, you know. Every night for six years: come north and finish your map. But I\'m a surveyor. I don\'t take dictation.'],
      ['liesl', 'So there is a he. Can we get a look at him?'],
      ['corwen', 'At Stillwater, in the lake. I\'ll take you. I\'d like a word with him about the hill.'],
    ] },
  { blurb: 'Stillwater shows the land as somebody means it to be. In the reflection the missing walk a road that isn\'t there yet, behind someone who is drawing it.',
    intro: [
      ['corwen', 'The lake shows things the way they\'re supposed to be. I\'m taller in it. Don\'t look too long, or you start to agree.'],
      ['liesl', 'There they are, on a road that isn\'t on our side. And there\'s Nat, near the front! He\'s carrying a paint pot.'],
      ['liesl', 'There\'s someone walking ahead of them all. I can\'t see a face. I can see a pen.'],
    ],
    rooms: [
      'Things climbed out of the reflection, much better made than the real ones, and were furious to find themselves wet.',
      'There were two roads, a dry one and a real one. {name} took the dry one, briefly.',
      'The pool spoke, in a tired and civil voice. It asked if there was anything {name} had always meant to finish. There was. There always is.',
      'What lived on the far bank had sat in still water for years with nothing to do but grow venomous. It had not wasted the time.',
    ],
    outro: [
      ['marl', 'I walked out of that cell to the end of the world, and it wasn\'t done. Hills with no backs to them. A river with one bank. I can\'t leave it like that.'],
      ['marl', 'It wants a great many hands. I only ask people who have something of their own undone. They are so glad to be asked.'],
      ['liesl', 'The Draughtsman. Aldric had one story about him. He drew a road through a town, and in the morning there was the road, and there wasn\'t the town.'],
      ['corwen', 'He\'ll be past the seal, in the Unmade Country. I\'m coming with you. I have six years of corrections to give him.'],
    ] },
  { blurb: 'The seal beneath the Shattered Peaks still holds. But there is a way past it now, and what is left of the Hollow Choir has come to hold it open.',
    intro: [
      ['mira', 'I said I\'d meet you at the seal. You\'re late, you look dreadful, and who is this?'],
      ['corwen', 'Corwen Tallis, survey office. This mountain is exactly where the map says it is, madam. I could kiss it.'],
      ['mira', 'The Choir has the old gate, every one of them that\'s left. They sing the walkers through at night. Then they stand there and wait for their last word.'],
    ],
    rooms: [
      'The Choir held the stair in old Wardens\' plate, buckled on over their robes. None of it fitted. They stood their ground in it all the same.',
      'The seal lay beneath the Watch like a banked fire. {name} went by on the far side of the passage, and still came out short of an eyebrow.',
      'In the chapel Mira read out the Wardens who had held the Watch. It took a while. At the end she added {name}, and dared anyone to object.',
      'Fifteen years of small fires had slipped past the seal and settled in the gate-yard like cats. They did not care to be moved.',
    ],
    outro: [
      ['mira', 'That was Mother Wrenna. She buried four sons, and a man with a pen told her he\'d draw them back. I don\'t know what I would have said to him.'],
      ['liesl', 'I showed her what I copied in his cell. All those doors, and nobody in any of them. He can\'t draw people. That\'s why he has to send for them.'],
      ['mira', 'She looked at it for a long time. Then she told the Choir to go home, and they went. All these years, and they just went home.'],
      ['corwen', 'The road goes on through the gate, and the ink\'s still wet. He knows we\'re coming. He\'s hurrying.'],
    ] },
  { blurb: 'Beyond the seal the land is half drawn. The missing are painting in what the Draughtsman draws, and he is nearly at the edge of the page.',
    intro: [
      ['liesl', 'Look at it. Hills in outline. A river that\'s one long line. And all those people, filling it in by hand.'],
      ['corwen', 'It\'s beautiful work. I\'d like that understood before we stop him.'],
      ['mira', 'Understood. Who has the boots? Good. Let\'s go and get Nat.'],
    ],
    rooms: [
      'Rough sketches came off the page in swarms, wolves and men in three lines each. They fell apart when struck, and one or two looked relieved.',
      'Between the drawn places there was nothing at all. Corwen said it would hold. {name} was halfway over when he said he thought it would.',
      'Nat Purslow was painting a hillside green. Mira stood his boots in front of him. He looked at them for a long time, and then he asked after Biscuit.',
      'The wards around the rise were drawn in a hand that had never once shaken. It shook a little as {name} came up the hill.',
    ],
    outro: [
      ['marl', 'Eleven more hills. That was all it wanted. Do you know what it is, to come within eleven hills of finished?'],
      ['corwen', 'I do, as it happens. Give me the pen, sir. There. I put mine down this morning, and the sky stayed up.'],
      ['liesl', 'Edric Marl. It was on the back of his very first drawing, signed the way a child signs one. I don\'t think anyone had called him by it in years.'],
      ['nat', 'I thought about that cart the whole way here. One green side. And do you know, I\'m going to leave it. It\'s how Biscuit knows which is ours.'],
      ['mira', 'They\'re putting down their brushes. Boots on, everybody. It\'s a long way home, and it\'s all south.'],
    ] },
];

const people = { ...CAST, nat: NAT };
const LINE_MAX = 165, SCENE_MAX = 160, BLURB_MAX = 170;
const KIND = { fight: 'Fight', trap: 'Trap', treasure: 'Treasure', shrine: 'Shrine' };
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const bad = [], out = [];
WORDS.forEach((w, i) => {
  const d = CHAPTERS[i], at = `Chapter ${i + 1}`;
  if (w.rooms.length !== d.rooms.length) bad.push(`${at}: ${w.rooms.length} scenes for ${d.rooms.length} rooms`);
  if (w.blurb.length > BLURB_MAX) bad.push(`${at}: blurb ${w.blurb.length}`);
  for (const [who, line] of [...w.intro, ...w.outro]) {
    if (!people[who]) bad.push(`${at}: ${who} is not in the story`);
    if (line.length > LINE_MAX) bad.push(`${at}: line ${line.length}: ${line}`);
    if (line.includes('{')) bad.push(`${at}: a name in a spoken line`);
  }
  for (const text of w.rooms) if (text.length > SCENE_MAX) bad.push(`${at}: scene ${text.length}: ${text}`);
  // no climax of this chapter or a later one is named before it is beaten (the Draughtsman is his trade; his name waits for the end)
  const before = [w.blurb, ...w.intro.map((l) => l[1]), ...w.rooms].join('\n'), after = w.outro.map((l) => l[1]).join('\n');
  CHAPTERS.forEach((c, j) => {
    const names = [c.boss.name, ...['Tobin', 'Hindmost', 'Ansel', 'Sentinel', 'Antlered', 'Gatherer', 'Eraser', 'reflection of', 'Wrenna', 'Edric'].slice(j, j + 1)];
    for (const n of names) if ((j >= i && before.includes(n)) || (j > i && after.includes(n))) bad.push(`${at}: names ${n} too soon`);
  });
  const say = (lines) => lines.map(([who, t]) => `> **${cap(people[who].short)}:** ${t}`).join('\n>\n');
  out.push(`## ${d.chapter}. ${d.title}`, `*${ZONE_BY_ID[d.zone].name}, level ${d.level}. With ${CAST[d.escort].name}.*`, w.blurb, 'Opening:', say(w.intro), 'On the way:',
    [...d.rooms.map((r, k) => `- **${cap(r.name)}** (${KIND[r.kind]}). ${w.rooms[k]}`), `- **${cap(d.boss.room)}** (the climax). Until beaten, "${d.boss.veil}"; then, ${d.boss.name}.`].join('\n'), 'Ending:', say(w.outro));
});
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }

writeFileSync(new URL('./phase8-words.md', import.meta.url), `# The Footprints North, rewritten, for Rob to read

The main story, every line of it, as I'd like it to read. **None of this is in the game yet.** It goes in at step 3, once you say so.

Kept: the plot, the places, the chapter titles, the people, every boss and every number. Only the words change.
\`{name}\` is the hero.

What is different:

- **The carter has a name and an ending.** He is Nat Purslow, his horse is Biscuit, and his cart is painted down one side only. His
  boots are carried north from chapter 1, and he gets them back in chapter 10.
- **There is a reason people walk.** Everyone who goes had something they never got finished. The man in the north promises a place
  where it will be.
- **The Hollow Choir has a reason too.** In the first Realmwalker their hymn always cuts off before its last word. They think the last
  word is in the north, along with everyone they have buried. They are wrong, and they are not wicked.
- **The Draughtsman's weakness is planted early.** He draws doors, hills and roads, but he can't draw people. That is why he has to take them.
- **Corwen stays to the end**, and gets to answer the Draughtsman himself. **Tobin** comes back too, with the carts he stole.
- **It is funnier**, mostly in the places between the sad ones.

One small addition: Nat speaks one line at the very end, so he would be drawn like the rest of the cast.

${out.join('\n\n')}

## The last line in the Chronicle

${TOLD}
`);
console.log('tools/phase8-words.md written');
