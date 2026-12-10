// The five later stories written out (Phase 7, step 5; tools/phase7-words-2.md is this file laid out for reading, made by
// `node tools/arc-words.mjs`, which also checks it). Read and approved by Rob; data/stories.js makes them chapters.
// Each arc's ten chapters in order, on the spine of data/campaign.js (the same rooms, kind for kind) and data/arcs.js (title, escort,
// climax and veil):
//   blurb   what the chapter's card says
//   intro   the scene at its start, and `outro` the one at its end: [who speaks (the arc's cast, or null for the telling), the line]
//   rooms   the scenes in order: [the place, the line told when the hero has come through it ({name} the hero)]
//   lair    where the climax waits
// A climax is never named before it is beaten: only a chapter's own outro, or a later chapter, may name it.

export const ARC_WORDS = {
  second_bell: [
    {
      blurb: 'Dace Withy drowned last spring. This morning he walked into Millbrook, dripping, and asked for his supper. Something followed him out of the marsh.',
      intro: [
        ['agathe', 'Agathe Fenwick. I rang the bell here for forty years, so you\'ll forgive me if I shout.'],
        ['agathe', 'We buried an empty coffin for Dace Withy. This morning he sat down at his sister\'s table and asked why his supper was cold.'],
        ['dace', 'I only went to check the mooring. I\'d swear I was gone ten minutes.'],
        ['agathe', 'There are wet tracks beside his, all the way up the lane. They\'re not a man\'s. I\'d like them looked into before dark.'],
      ],
      rooms: [
        ['the ferry lane', 'Every stray in the parish had come to the ferry lane to howl at the wet tracks. {name} cleared the lane and followed them down.'],
        ['the soft ground', 'The tracks crossed ground that looked firm. {name} went in to the knee, and got the boot back on the third pull.'],
      ],
      lair: 'the old mooring',
      outro: [
        ['dace', 'That thing used to sit on the far bank. I fed it, some evenings. I think it came to fetch me.'],
        ['agathe', 'Listen to him when he stops talking. There. He\'s humming, and he doesn\'t know it.'],
        ['agathe', 'One note, a hair flat. I\'ve heard every bell in this province, and that isn\'t any of them.'],
      ],
    },
    {
      blurb: 'Dace was only the first. More of the drowned have walked home, and at dusk they slip away to stand in Thornwood and hum one long note.',
      intro: [
        ['agathe', 'Nine back now. Two off the ferry, the Pellow boys, a tax collector nobody had reported missing.'],
        ['agathe', 'They\'re good company till sundown. Then they get up, thank you for the meal and walk into the wood.'],
        ['dace', 'It\'s like needing to sneeze. You can hold it off for a while.'],
      ],
      rooms: [
        ['the quiet ride', 'No bird sang along the ride, though plenty were watching, and the wolves beneath them were in no mood to share it.'],
        ['the ringers\' oak', 'Agathe laid her palm on an old oak and felt it trembling. "The whole wood\'s taking the note up," she said, and went on more quietly.'],
        ['the humming hollow', 'In the hollow the note was strong enough to lean on. {name} leaned, and the bank gave way.'],
      ],
      lair: 'the ring of the returned',
      outro: [
        ['dace', 'It\'s stopped. Oh, that\'s better. I could hear my own feet for a minute there.'],
        ['agathe', 'The crows were passing it along from tree to tree. But they learned it from somewhere, and it comes up through the ground on the quarry side.'],
        ['agathe', 'I know a woman in Cragside who could tell us what made it, if she\'s speaking to me.'],
      ],
    },
    {
      blurb: 'Cragside\'s quarrymen have broken into a cave shaped like the inside of a bell. Nobody dug it, and the walls are still warm.',
      intro: [
        ['bruna', 'Bruna Kettleby, bell-founder. Agathe once told a whole market that my tenor was sharp. It was. I\'ve not forgiven her.'],
        ['bruna', 'Now look at this cave. Waist, shoulder, lip, all in proportion. That\'s a mould, and it\'s the size of a church.'],
        ['bruna', 'And it\'s warm, so it\'s not long been poured. Where\'s the bell?'],
      ],
      rooms: [
        ['the lower cut', 'The returned stood guard at the lower cut in borrowed robes. They apologised every time they swung.'],
        ['the founders\' mark', 'Bruna found a founder\'s mark on the wall, older than any foundry. She touched her hammer to it, as founders do, and {name} did the same.'],
        ['the casting floor', 'The casting floor had cooled to a crust. Whatever lived under the crust came out when {name} crossed it.'],
      ],
      lair: 'the crown of the cave',
      outro: [
        ['bruna', 'The old bell in the marsh was broken fifteen years back. Whatever spoke through it has had itself a new one made.'],
        ['bruna', 'There\'s no tongue in it yet, though. A bell with no clapper can only hum.'],
        ['agathe', 'And it hums through them. It\'s borrowing their throats until it can ring for itself.'],
        ['bruna', 'It\'s been dragged off over the pass. Come back when you can stand the snow, and bring a thicker coat than that one.'],
      ],
    },
    {
      blurb: 'The note has carried up the Pale Road, and the frozen dead along it are tapping their feet in time.',
      intro: [
        ['dace', 'I came on ahead. The cold doesn\'t bother me now. I wish it did.'],
        ['dace', 'You\'ll hear tapping. It\'s the old dead under the drifts, keeping the beat. They\'re not very good yet.'],
        ['bruna', 'Something that heavy went up this road, past a Wardens\' post, and nobody saw it?'],
        ['dace', 'They saw it. They woke up next day and thought it had been weather.'],
      ],
      rooms: [
        ['the tapping drifts', 'The drifts got up, shook off the snow and fell in, still keeping time. {name} broke the rhythm, and then the ranks.'],
        ['the ringing ice', 'The ice rang at every step, and louder each time. {name} crossed the last of it at a run, with the road cracking behind.'],
        ['the empty sledge', 'An empty sledge lay in the ditch, big enough for a chapel roof. Dace found his own ferry-rope among the lashings.'],
      ],
      lair: 'the last milestone',
      outro: [
        ['dace', 'Those are my knots. I helped pull the thing, and I don\'t remember one step of it.'],
        ['bruna', 'You weren\'t asked, lad.'],
        ['dace', 'It\'s gone into the pines. They\'ve a longer rope now. I can feel it in my shoulders.'],
      ],
    },
    {
      blurb: 'The returned are hauling a great rope north through Hollowpine, hand over hand, day and night. None of them will say what is on the other end.',
      intro: [
        ['dace', 'There are forty on the rope. I know most of them. Old Pellow waved.'],
        ['dace', 'I went up to ask what they were pulling, and when I looked down I had hold of it as well.'],
        ['agathe', 'Tie him to me. I\'m seventy-one, and nobody has ever yet pulled me anywhere I didn\'t want to go.'],
      ],
      rooms: [
        ['the rope-walk', 'The pines along the rope had been stripped to the height of a wolf\'s jaw. The wolves were still there.'],
        ['the hauliers\' fire', 'Half the hauliers slept while the other half pulled. One woke, told {name} she was called Joan, asked them to remember it, and took up the rope again.'],
        ['the resin run', 'The path had been greased with resin to ease the load. {name} slid most of the way down it and stopped an arm\'s length from the drop.'],
      ],
      lair: 'the far end of the rope',
      outro: [
        ['dace', 'I thought we were pulling it. It was pulling us, the whole way, like a man out walking his dogs.'],
        ['agathe', 'Joan Tarrow, washed off the ford in the wet year. I\'m making a list.'],
        ['dace', 'The bell went on ahead while we were busy with the rope. It wants its tongue now, and it knows which barrow.'],
      ],
    },
    {
      blurb: 'The bell\'s lost clapper lies in one of the Rime Barrows. The dead who were buried with it have been keeping it warm.',
      intro: [
        ['bruna', 'Some king up here was buried with a clapper the length of a cart. Everyone took it for a mace.'],
        ['bruna', 'If the bell gets its tongue it stops humming and starts talking. I\'d like to melt the thing down first.'],
        ['agathe', 'I don\'t care to think what it would say.'],
      ],
      rooms: [
        ['the swept lane', 'Someone had swept the lane between the barrows for a procession. The dead lining it did not care for guests who came early.'],
        ['the sagging roof', 'The mound had been hollowed out from beneath. {name} heard the roof go, and was nearly clear of it.'],
        ['the warm stones', 'The stones at the heart of the mound were as warm as a hearth. Bruna held out her hands to them, thought about why, and put her gloves back on.'],
        ['the king\'s household', 'A dead king\'s household stood round his bier with their hands held out, as if to a fire. They all turned round together.'],
      ],
      lair: 'the king\'s bier',
      outro: [
        ['bruna', 'It\'s gone. He was only minding it, and somebody\'s been to collect. All that\'s left is the hook.'],
        ['agathe', 'I heard it while you were down there. One stroke, a long way north.'],
        ['bruna', 'And?'],
        ['agathe', 'And I answered, Bruna. I said "Coming." I\'d be obliged if somebody walked behind me from now on.'],
      ],
    },
    {
      blurb: 'The bell can ring now. In the Margins, where half the land is blank, each stroke draws something on the empty side, and what it draws can walk.',
      intro: [
        ['bruna', 'Put sand on a plate and strike it, and the sand makes patterns. Every founder\'s child has tried it. This is that, with a country.'],
        ['dace', 'It did a row of houses this morning. They had the right number of windows. It\'s practising Millbrook.'],
        ['bruna', 'Then we\'ll smudge it.'],
      ],
      rooms: [
        ['the edge of the blank', 'A stroke rolled over the hills and the blank filled up with lines. The lines had claws before they had faces.'],
        ['the paper street', 'The drawn street had a drawn smithy with a real anvil in it. Bruna went through the drawers. She said it was hardly stealing.'],
        ['the second stroke', 'The next stroke drew everything again, in the same places and a little better. {name} had it all to do twice.'],
      ],
      lair: 'the drawn belfry',
      outro: [
        ['bruna', 'It had my face for a second. Then it had yours. It\'s trying us on.'],
        ['dace', 'It wants to know everybody. I think it was alone down there for a long time. You can hear it in the note.'],
        ['bruna', 'Don\'t you start feeling sorry for it.'],
        ['dace', 'I\'m not. But Agathe always said it was flat, and I think that\'s what\'s flat about it.'],
      ],
    },
    {
      blurb: 'Stillwater shows Millbrook as the bell would have it: every door open, everyone out in the street, and a great bell hanging over the roofs.',
      intro: [
        ['dace', 'That\'s my street, in the water. There\'s me, look, outside my sister\'s. I look well.'],
        ['agathe', 'They\'ve all stopped with their heads on one side. They\'re listening.'],
        ['dace', 'I\'ve been under once, and I can go under again. You come down after me and hit whatever\'s on the rope.'],
      ],
      rooms: [
        ['the listening shore', 'Things had crawled up out of the lake to hear better, and they resented the interruption.'],
        ['the ferryman\'s steps', 'Dace knew where the steps down ought to be. The lake had moved two of them.'],
        ['the drowned temple', 'There was a pocket of air in the temple under the water. {name} sat in a pew to get their breath back, and Dace sat too, for company.'],
        ['the market in the water', 'The market in the water was busy, and everything on the stalls had too many legs.'],
      ],
      lair: 'the belfry in the lake',
      outro: [
        ['dace', 'He\'d been ringing for it since before Millbrook had a name. He said thank you.'],
        ['dace', 'He told me how it works, too. None of us came back. It\'s still got hold of us, and it lends us out. Break the bell and it has to let go.'],
        ['agathe', 'Let go which way, Dace?'],
        ['dace', 'He didn\'t know. We\'re still doing it.'],
      ],
    },
    {
      blurb: 'At the Threshold Watch the alarm bells ring by themselves, all of them, every night. The garrison has stopped coming out to look.',
      intro: [
        ['agathe', 'Eleven alarm bells, and I could tell you what each one weighs. They\'re being rung from below, by the heat.'],
        ['bruna', 'Half the garrison has stuffed its ears with wax. The other half is up on the wall, humming.'],
        ['agathe', 'So the ones who can hear won\'t help, and the ones who would help can\'t hear. I\'ve run choirs like that.'],
      ],
      rooms: [
        ['the humming wall', 'The guards on the wall hummed as they fought, and kept better time than any drill-sergeant had ever got out of them.'],
        ['the hot stair', 'The belfry stair glowed a dull red where the heat came up. {name} took it three steps at a time and wished for four.'],
        ['the silent bell', 'One small bell in the Watch\'s chapel had not joined in. Agathe asked the chaplain for it and wrapped it in her shawl.'],
        ['the bell-loft', 'The bell-loft was full of sparks that had learned to hold ropes. {name} cleared it one rope at a time.'],
      ],
      lair: 'the great bell-frame',
      outro: [
        ['agathe', 'Quiet. You forget what it\'s like.'],
        ['bruna', 'That was the last of the casting heat. The bell\'s as hard now as it\'ll ever be, and a hard bell cracks.'],
        ['agathe', 'If you strike it on the right note. I know the right note. I rang it every morning for forty years.'],
      ],
    },
    {
      blurb: 'The bell hangs over the Unmade Country, where there is no sky yet to get in its way. Every one of the returned has come to hear it struck.',
      intro: [
        ['dace', 'Three hundred and six of us, standing in rows. There\'s a gap in the front one, about my size.'],
        ['bruna', 'Once it\'s struck properly, everyone who hears it belongs to it. They\'ll hear that one in Millbrook.'],
        ['agathe', 'I\'ve the little bell from the Watch, and a good arm. Get me underneath.'],
      ],
      rooms: [
        ['the rows', 'Unfinished things ran about between the rows of the returned, who stood still and let them. {name} fought round three hundred people without touching one.'],
        ['the loose ground', 'The hum shook the country, and some of it had not been drawn very firmly. {name} jumped when Agathe said jump.'],
        ['the gap in the front row', 'Dace took his place in the front row. "So it won\'t look for me," he said, and asked {name} to be quick.'],
        ['the ringers', 'The bell\'s own ringers stood under its lip, robed and ready, with their hands already on the rope.'],
      ],
      lair: 'under the great bell',
      outro: [
        [null, 'Agathe struck the little bell once. The great one tried to answer, and split from lip to crown.'],
        ['bruna', 'That\'s the cleanest break I ever saw. I could weep.'],
        ['dace', 'I fell asleep. I haven\'t slept since I drowned. And I woke up cold, with my boots wet through. It\'s wonderful.'],
        ['agathe', 'Three hundred and six names on my list. I\'m going to read it out at the ford, and I expect every one of them to answer.'],
        ['dace', 'My sister\'s going to tell me my supper\'s cold.'],
      ],
    },
  ],

  three_shrines: [
    {
      blurb: 'The miller\'s wife went north on pilgrimage with a wasting cough and came home cured. The miller took to his bed the same night.',
      intro: [
        ['maud', 'Sister Maud Inchley. I keep the sick-beds at the temple. Sit down if you\'re bleeding, stand up if you\'re not.'],
        ['maud', 'Ellen Garrod had a month to live. She came home on Tuesday with roses in her cheeks, and that night her husband began to cough. It\'s her cough. I\'d know it anywhere.'],
        ['maud', 'There\'s been a black dog in their lane since. I don\'t hold with black dogs, so I\'d like you to go and get rid of it.'],
      ],
      rooms: [
        ['the mill lane', 'The farm dogs had run wild in the lane, all teeth and no bark. {name} sent them home one at a time.'],
        ['the mill race', 'Something had been at the planks over the race. {name} found the loose one first and the water second.'],
      ],
      lair: 'the miller\'s gate',
      outro: [
        ['maud', 'He\'s sitting up and he\'s had soup. But he\'s gone grey overnight, and I don\'t believe he\'ll get that back.'],
        ['maud', 'It was a shrine in the Frostmarch, Ellen says. You kneel, you ask, you\'re well. Nobody wants a penny for it.'],
        ['maud', 'I\'ve nursed for thirty-six years, and I never saw a cure that cost nothing. Somebody is getting the bill.'],
      ],
    },
    {
      blurb: 'Word of the cures has spread. Pilgrims are walking north on a new path through Thornwood, and they come out of the wood more tired than they should be.',
      intro: [
        ['tamas', 'Tamas Greave, carter. I coughed for two winters, I knelt at a shrine, I stopped. I was very pleased about it until I met Sister Maud.'],
        ['tamas', 'She asked me who paid. I\'ve not had a good night since.'],
        ['tamas', 'This path wasn\'t here last year. There\'s a gap in the hedge where everyone stops to rest. I stopped there, and I couldn\'t tell you how long for.'],
      ],
      rooms: [
        ['the new-cut path', 'The wolves had learned that pilgrims walk slowly and look at the sky. {name} did neither.'],
        ['the pilgrims\' rest', 'The pilgrims shared their bread and compared their ailments with some pride. Tamas told them what he knew, and two turned back.'],
        ['the closing hedge', 'The hedge grew in across the path while {name} was still on it. Getting through cost a good coat and some skin.'],
      ],
      lair: 'the gap in the hedge',
      outro: [
        ['tamas', 'There were tokens hung all through it. Buttons, ribbons, a baby\'s shoe. One for everybody who ever sat down.'],
        ['maud', 'A year each, near enough. I\'ve looked them over, and every one has a grey streak they can\'t account for.'],
        ['tamas', 'My button was in there. So I paid a year to reach the shrine. That still isn\'t who paid for the cure.'],
      ],
    },
    {
      blurb: 'The cured are grateful, and Cragside is cutting thank-offerings by the cartload. Every stone has a name on the front. Maud has looked at the backs.',
      intro: [
        ['maud', 'Front of the stone: "Ellen Garrod, made whole." Back of the stone, where it goes against the wall: "Wm. Garrod, eleven years."'],
        ['tamas', 'The masons say they only cut the fronts.'],
        ['maud', 'Then let\'s go and meet whoever works nights.'],
      ],
      rooms: [
        ['the stone-yard', 'Robed brothers kept the yard after dark. They said the stones were consecrated, and they said it with mallets.'],
        ['the blank stones', 'A row of stones stood ready, with a name cut on each back and nothing yet on the front. Maud copied the names down and said a prayer for them.'],
        ['the tally-house', 'The floor of the tally-house moved. It was rats, mostly, and they had been living on the paperwork.'],
      ],
      lair: 'the night bench',
      outro: [
        ['maud', 'It was honest, you know. Every year written down and none of them fudged. It just never asked anybody.'],
        ['tamas', 'I found mine. "Tamas Greave, made whole." Somebody\'s broken the back off.'],
        ['maud', 'There were three shrines in the Frostmarch that the old Church never found. The man who hid the record is still alive, and I\'ve written to him.'],
        ['maud', 'Build yourself up before you follow me. It\'s no country for convalescents.'],
      ],
    },
    {
      blurb: 'The first shrine stands behind a Wardens\' post on the Pale Road. The post\'s sick are cured overnight, and its dead have begun to stand up.',
      intro: [
        ['yrsa', 'Yrsa Coldwell, reeve of Skell. Nobody in my village has died in a year. People keep congratulating me.'],
        ['yrsa', 'My grandmother was ready to go. She\'d said her goodbyes and given away her spoons. That was last winter, and she\'s tired, and she can\'t.'],
        ['yrsa', 'Skell has a shrine. So does this post, and theirs is smaller. I want to see it done here before you do it to mine.'],
      ],
      rooms: [
        ['the post\'s graveyard', 'The post\'s dead had got up and reported for duty. {name} relieved them.'],
        ['the shrine steps', 'Candle wax lay an inch thick on the shrine steps and had frozen there. {name} came down them faster than they went up.'],
        ['the offering box', 'The offering box was full. Nobody had ever been asked to pay, and they had all left something.'],
      ],
      lair: 'the first shrine',
      outro: [
        ['yrsa', 'The dead are down. The sergeant\'s bad lung is back, and he says he\'d sooner have it than what was on watch with him.'],
        ['maud', 'One cold. Whoever looks after it left an alms-bowl and a note. She signs herself the Almoner.'],
        ['yrsa', 'Mine next. I\'d like to get home before my grandmother loses her temper.'],
      ],
    },
    {
      blurb: 'In Skell, a hunters\' village in Hollowpine, nobody has grown a day older in a year. The children have noticed, and they are not happy about it.',
      intro: [
        ['yrsa', 'This is Skell, and that\'s my nephew. He was going to be seven. He\'s been going to be seven for a year.'],
        ['yrsa', 'Some of them will want the shrine left alone, and I don\'t blame them. Be kind about it, and then put it out.'],
      ],
      rooms: [
        ['the hunters\' path', 'The wolves round Skell had not aged either, and had spent the extra year practising.'],
        ['the grandmother\'s house', 'Yrsa\'s grandmother gave {name} tea, a pair of socks and her full permission.'],
        ['the tapped pines', 'Every pine near the shrine had been tapped, and the ground was slick with what had spilled. {name} crossed it on hands and knees.'],
      ],
      lair: 'the second shrine',
      outro: [
        ['yrsa', 'It was the pines that were paying. Four hundred years old, some of them, and hollow right to the top.'],
        ['yrsa', 'My grandmother went at noon, with her boots on, in the middle of telling me off. It was just what she wanted.'],
        ['maud', 'I\'m sorry, Yrsa.'],
        ['yrsa', 'So am I. Come in. My nephew\'s seven, and there\'s cake.'],
      ],
    },
    {
      blurb: 'The last shrine is inside a barrow, and the years it gives away belong to the dead. Father Absalom Penn has known where it was for sixty years.',
      intro: [
        ['absalom', 'Father Absalom Penn. I hid the record of these shrines when I was a young man. I thought that if nobody knew, nobody would kneel.'],
        ['maud', 'You might have burned it.'],
        ['absalom', 'I was ill that winter, Sister. I kept it in case.'],
        ['absalom', 'You will say the dead have no use for years. But it is taking the ones they lived, and nobody can remember them now, not even their children.'],
      ],
      rooms: [
        ['the nameless mounds', 'The names had gone from the barrow stones, and the dead had come out to look for them. They took {name} for the thief.'],
        ['the ninth step', 'Absalom remembered eight steps down into the barrow. There were nine.'],
        ['the old hiding-place', 'Absalom knelt at the niche where he had once hidden a book. He needed an arm to get up again, and took {name}\'s.'],
        ['the tithe-hall', 'The keepers of the hall had wards sewn into their sleeves and collection plates in their hands. The plates had been sharpened.'],
      ],
      lair: 'the third shrine',
      outro: [
        ['absalom', 'Three. I could have done that at twenty-four, and I would have had the knees for it.'],
        ['maud', 'We\'re not finished. I\'ve had a bird from Millbrook. Six people were cured there this morning, with no shrine for two hundred miles.'],
        ['absalom', 'Then the Almoner has learned to do without them.'],
        ['absalom', 'There was a ledger, in the record. It was said to keep itself, wherever there was blank paper enough.'],
      ],
    },
    {
      blurb: 'Somewhere in the Margins a book is writing itself: who was cured, and who paid. Absalom means to read it. Tamas wants one line.',
      intro: [
        ['absalom', 'The land here is half paper. If I had a very large account to keep, I would keep it here.'],
        ['tamas', 'I\'m in the left-hand column. I want to know who\'s on the right.'],
        ['absalom', 'You may not thank me for it, Master Greave.'],
        ['tamas', 'It isn\'t you I want to thank.'],
      ],
      rooms: [
        ['the ruled field', 'The field was ruled in columns. Things made of figures came up between the lines and tried to enter {name} in one.'],
        ['the clerk\'s desk', 'A desk stood alone in the white with its lamp lit and its drawers full of other people\'s birthdays. {name} took what was useful and left the birthdays.'],
        ['the foot of the page', 'At the foot of the page the sum was carried over. So was the fighting.'],
      ],
      lair: 'the open ledger',
      outro: [
        ['absalom', 'Nine thousand cures. The first forty were all paid for by the same woman, out of her own years.'],
        ['absalom', 'Then she has none left, and the ink changes, and she begins on other people\'s.'],
        ['tamas', 'Is my line there?'],
        ['absalom', 'It has been smudged. I am sorry. But they say still water will show you what ink won\'t.'],
      ],
    },
    {
      blurb: 'Stillwater shows each of the cured beside the one who paid. People have started coming to look, and some of them have not gone home.',
      intro: [
        ['tamas', 'There\'s a crowd of us on the bank. You look in, and there\'s your own face, and there\'s somebody next to it.'],
        ['tamas', 'A man along there saw his daughter. He\'s gone in after her twice. We\'re holding his coat.'],
        ['yrsa', 'I\'ll keep them back from the edge. You two go and look.'],
      ],
      rooms: [
        ['the crowded bank', 'Small quick things came up out of the lake among the mourners. {name} got between them and the bank, and stayed there.'],
        ['the false shallows', 'The water looked a hand deep. It was showing {name} how deep it ought to have been.'],
        ['Tamas\'s reflection', 'Tamas looked for a long time. Beside his face was a stout man with flour in his eyebrows. "I know him," said Tamas. "He sells me bread."'],
        ['the kneeling stones', 'So many people had wept at the kneeling stones that the weed there had gone salt and vicious. It stung.'],
      ],
      lair: 'beneath the still water',
      outro: [
        ['tamas', 'Wat Fuller, the baker in Chandler\'s Row. He told me he\'d been tired since spring. I told him to get more air.'],
        ['dray', 'He would never have missed it. I take a little from a great many, and nobody has to watch a child die.'],
        ['dray', 'I used to give my own. I gave all I had. This is better. It goes so much further.'],
        ['tamas', 'Was that her, in the water? She sounded worn out.'],
        ['yrsa', 'She can have a rest when she\'s given it all back.'],
      ],
    },
    {
      blurb: 'The Almoner\'s faithful hold the Threshold Watch. They are giving the seal\'s fire to anyone who asks, and it cures whatever it does not burn.',
      intro: [
        ['maud', 'They\'ve set up a table. With a cloth on it. They\'re giving away fire in cups.'],
        ['absalom', 'It does cure. For about a day.'],
        ['maud', 'Then I\'ve beds to make up. Get me inside, and bring me anyone who\'s still breathing.'],
      ],
      rooms: [
        ['the alms table', 'The faithful wore old plate and kind expressions, and offered {name} a cup. {name} declined, and then had to decline the rest of them.'],
        ['the spilled gift', 'Fire had been slopped all down the passage, and nobody had liked to put it out. {name} ran.'],
        ['Maud\'s ward', 'Maud had turned the guardroom into a sick ward. She sat {name} on a stool, dressed the burns, and had something to say about each one.'],
        ['the giving hall', 'In the hall the fire had begun giving itself away, and it was not waiting to be asked.'],
      ],
      lair: 'the seal\'s hearth',
      outro: [
        ['maud', 'Thirty-one in the beds, and I\'ll keep twenty-nine. I told them all their chances. They thanked me for it.'],
        ['absalom', 'The Almoner has gone on past the seal. She has left her bowl behind. I don\'t believe she means to pass it round again.'],
        ['maud', 'No. She means to do the lot at once.'],
      ],
    },
    {
      blurb: 'The Almoner means to cure the whole realm at one stroke: every fever, every cough, every bad heart. She has found someone to pay for it who will never know.',
      intro: [
        ['absalom', 'I have done the sum. Every sickness in the realm, for good. There are not years enough in the living or the dead.'],
        ['tamas', 'So who\'s left?'],
        ['absalom', 'The ones who haven\'t been born.'],
        ['maud', 'Right. Somebody hold my bag.'],
      ],
      rooms: [
        ['the unbuilt village', 'There were cradles in the half-drawn houses. Scribbled things came swarming out from under them, and {name} was glad they were only scribbles.'],
        ['the road not yet laid', 'The road ran on into years that had not happened. {name} put a foot wrong, and felt a whole summer go by before they got it back.'],
        ['the last bedside', 'The Almoner had left one bed made up, in case anybody was tired. Maud stripped it, folded the sheets, and let {name} sit on the frame for a minute.'],
        ['the linked hands', 'The last of her faithful stood round the rise with their hands linked. They were quite sure that they were saving everybody.'],
      ],
      lair: 'the last altar',
      outro: [
        ['dray', 'I cured forty children with my own years. The forty-first was mine, and I had none left.'],
        ['maud', 'I know, love. I know. You sit with them, and you stay until the end. I\'ve never found anything better.'],
        ['absalom', 'Corvina Dray. She was a sister of our house. I struck her off the rolls myself, for asking why we had stopped healing.'],
        ['tamas', 'The years are going back where they came from. I can tell, because I\'ve started coughing.'],
        ['tamas', 'Wat Fuller has flour to shift in the morning. I think I\'ll go round and be slow at it with him.'],
      ],
    },
  ],

  eleven_blades: [
    {
      blurb: 'Constable Jory Ashdown has started whistling a tune he never learned, and his own dog will not come to him. The old smithy on the green is supposed to be empty.',
      intro: [
        ['jory', 'Jory Ashdown, constable. That\'s my dog over there by the pump. She\'s called Button. She used to sleep on my feet.'],
        ['jory', 'I\'ve got this tune, and I don\'t know where I had it from. Gaspard Oakes heard me whistling outside the inn, and he dropped his pint.'],
        ['gaspard', 'It\'s my old master\'s. He whistled it at the anvil for thirty years, and he\'s been dead for sixteen.'],
        ['jory', 'His smithy\'s been shut up ever since. Last night the chimney was smoking. I\'d like somebody with me who isn\'t whistling.'],
      ],
      rooms: [
        ['the green', 'Every dog in Millbrook had come to the green to growl at the smithy, and they were past telling friend from foe. {name} got by with both hands.'],
        ['the smithy door', 'The door had been wired to a rack of horseshoes. {name} stopped most of them.'],
      ],
      lair: 'the cold forge',
      outro: [
        ['jory', 'It sat down when I whistled. I knew its name. I\'ve never seen it before in my life.'],
        ['gaspard', 'It was his. So\'s that sword on your hip. He sold eleven in his last year, and he wouldn\'t let me touch one of them.'],
        ['gaspard', 'I won\'t say what he was called. He always did listen out for it.'],
        ['jory', 'Eleven. So there are ten other people whistling.'],
      ],
    },
    {
      blurb: 'Henna Brightwater sold four of the eleven blades, and would like them back. One went to a woodsman in Thornwood, who now sharpens it at midnight and answers to nobody.',
      intro: [
        ['henna', 'Henna Brightwater, fine goods, fair prices. I sold four of those swords. I\'m offering a refund, and I want you to know I\'ve never done that before.'],
        ['henna', 'This one went to Perrin Holt. Lovely man. Left-handed. His wife says he came in on Sunday and picked up his spoon with the right.'],
        ['jory', 'I\'ve been doing that.'],
      ],
      rooms: [
        ['the woodpile', 'Perrin had cut wood for ten winters and stacked it round the house like a wall. Things had moved into it.'],
        ['Perrin\'s kitchen', 'Perrin\'s wife fed them, and showed {name} his handwriting from before and from after. Henna went quiet and insisted on paying for the meal.'],
        ['the sharpened snares', 'The snares behind the cottage had been given an edge. Nobody sharpens a snare. {name} met two of them.'],
      ],
      lair: 'the midnight grindstone',
      outro: [
        ['henna', 'He dropped it, and he called his wife by the wrong name, and then he got it right and cried. I gave him double.'],
        ['jory', 'He says it isn\'t the whole man. There\'s a piece of him in each sword. Perrin\'s had the hands.'],
        ['henna', 'And yours?'],
        ['jory', 'The tune, I suppose. I hope it\'s only the tune.'],
      ],
    },
    {
      blurb: 'One of the eleven owners tried to drown her sword in the quarry pool at Cragside. The pool boiled for three days, and now something grinds down there at night.',
      intro: [
        ['gaspard', 'I swept his floor for nine years and held his tongs for six. I know how he took his tea. I generally know what he\'ll do next, worse luck.'],
        ['henna', 'Perrin Holt\'s gone again. He got up in the night and took the sword with him. It was in a strongbox, and I was asleep on the strongbox.'],
        ['gaspard', 'You can\'t drown one, either. He quenched them in worse than water.'],
      ],
      rooms: [
        ['the boiled pool', 'The men at the pool all held their hammers the same way, with the thumb along the haft, and they came on like one man. Gaspard could hardly look.'],
        ['the cutters\' bench', 'Gaspard showed {name} how to hold a hammer badly. "If you ever catch yourself doing it right," he said, "put it down."'],
        ['the slurry drain', 'Stone-dust had been pouring down the drain for nights, and a great many small things had been living on it.'],
      ],
      lair: 'the grinding-pit',
      outro: [
        ['gaspard', 'It was putting an edge on things. The rails, the crane hooks, the canteen spoons. He never could leave a thing blunt.'],
        ['jory', 'The woman who threw hers in is called Ada Marsh. She went over the pass this morning with it on her back. She told the gate she had work up north.'],
        ['gaspard', 'They\'ll all be going. He\'s called them in, like a shift.'],
        ['gaspard', 'Put some strength in that arm before we follow. It\'s cold enough up there to snap steel, and he\'ll have allowed for that.'],
      ],
    },
    {
      blurb: 'The owners are walking north to work. One of them froze to death on the Pale Road, and it has not slowed him down.',
      intro: [
        ['gaspard', 'Seven have gone past the post. The sergeant wrote them down. Every one of them complained about the gate hinges.'],
        ['jory', 'I\'ve fixed the hinges. I didn\'t mean to. I was only standing there.'],
        ['gaspard', 'Keep your hands in your pockets, lad.'],
      ],
      rooms: [
        ['the post\'s armoury', 'Somebody had been round the Pale Road\'s dead and sharpened everything they carried. He had taken real trouble over it.'],
        ['the brittle bridge', 'The cold had got into the iron of the bridge. It rang once under {name}\'s boot, and went.'],
        ['the dead man\'s pack', 'The frozen man had left his pack by the road, with everything in it oiled and wrapped. There was a letter home, in two different hands.'],
      ],
      lair: 'the snowed-in forge',
      outro: [
        ['gaspard', 'Colm Dyer. He was a weaver. I doubt he\'d lifted anything heavier than a shuttle before he bought that sword.'],
        ['jory', 'I picked it up, and it was like picking up my own hat.'],
        ['henna', 'Put it down, Jory.'],
        ['jory', 'I have put it down.'],
        ['henna', 'No, love. You haven\'t.'],
      ],
    },
    {
      blurb: 'Someone is burning Hollowpine for charcoal, a hillside at a time, for a forge that nobody has seen.',
      intro: [
        ['henna', 'Jory\'s carrying two swords now. I\'ve tied a bell to him so that we know where he is at night.'],
        ['henna', 'I count sixty stacks burning. I know what charcoal fetches, and nobody\'s making horseshoes with that.'],
        ['gaspard', 'You\'d want that much if you meant to keep one fire going and never let it out.'],
      ],
      rooms: [
        ['the burned hillside', 'The wolves had been smoked out of their dens and were taking it up with everyone they met.'],
        ['the burners\' hut', 'The burners had been asleep on their feet for a month. Henna bought their whole stock at a shocking price so that they could go home.'],
        ['the smothered stack', 'The stack looked cold. {name} put a foot through the turf and found that it was only quiet.'],
      ],
      lair: 'the great stack',
      outro: [
        ['henna', 'Forty cartloads had gone already. And do you know how he paid them? In habits. One of those men can play the fiddle now.'],
        ['gaspard', 'He never played the fiddle.'],
        ['henna', 'Then whose was it?'],
        ['gaspard', 'I don\'t know, and I don\'t like it. The carts went to the barrows.'],
      ],
    },
    {
      blurb: 'A sword was buried with a barrow-lord long ago. It has the dead smith\'s mark on it, a hundred years before he was born.',
      intro: [
        ['gaspard', 'That\'s his mark, the hammer and the crooked star. He told me he\'d made it up himself.'],
        ['gaspard', 'This mound was shut a hundred years before he was born.'],
        ['jory', 'So he\'s done this before.'],
        ['gaspard', 'Or somebody did it to him.'],
      ],
      rooms: [
        ['the armed dead', 'Each of the dead had been buried with a good sword, and each of them held it with the thumb along the hilt.'],
        ['the bellows-shaft', 'The draught in the shaft came and went like breathing. {name} went through between breaths, all but one boot-heel.'],
        ['the apprentice\'s stool', 'There was a low stool by the old forge, worn to the shape of a boy. Gaspard sat down on it and told {name} about his first day.'],
        ['the warded anvil', 'The anvil was warded against thieves, weather and apprentices. {name} was taken for all three.'],
      ],
      lair: 'the forge under the mound',
      outro: [
        ['gaspard', 'He had the tune, and he\'d had it from the smith before him. It goes back and back, from master to lad, and every one of them thought he was his own man.'],
        ['jory', 'Did yours know?'],
        ['gaspard', 'He must have, by the end. It should have been me next. He put it in eleven swords and sold them to strangers instead.'],
        ['gaspard', 'He never let me touch them. Sixteen years I\'ve thought he didn\'t rate me.'],
      ],
    },
    {
      blurb: 'In the Margins the maker\'s mark is spreading. It draws itself on stones, on trees and on cattle, and whatever it is drawn on belongs to him.',
      intro: [
        ['henna', 'It was on my purse this morning. I don\'t mind a man signing his work, but I made that purse.'],
        ['henna', 'Look at your boots. Look at your buckles. If you find a crooked star, cut it off, and don\'t be sentimental.'],
        ['gaspard', 'Show us your hands, Jory.'],
        ['jory', 'I\'d rather not.'],
      ],
      rooms: [
        ['the branded hill', 'The hill had been stamped, and so had everything on it, and it all came down the slope at once.'],
        ['the rejects', 'Behind the hill lay everything he had drawn and not been pleased with. Henna said there was nothing wrong with half of it, and filled a sack.'],
        ['the proving ground', 'Things of ink stood waiting their turn to be tested against {name}. They were very well made.'],
      ],
      lair: 'the drawn anvil',
      outro: [
        ['henna', 'It\'s stopped spreading. The ones already there haven\'t gone, though. How many have you got, Jory?'],
        ['jory', 'Nine. One for each of the others still walking.'],
        ['jory', 'I know the way, you know. I could draw you the road.'],
        ['henna', 'Don\'t draw anything, love. Just point.'],
      ],
    },
    {
      blurb: 'The owners have stopped at Stillwater to look in the lake. All of their reflections have the same face.',
      intro: [
        ['jory', 'I haven\'t looked yet. I\'ve been shaving by feel since the pines.'],
        ['henna', 'I looked for you. You\'re still mostly there. It\'s the eyebrows.'],
        ['jory', 'If I look and I\'m not there, take the swords off me, and don\'t be polite about it.'],
      ],
      rooms: [
        ['the shallows', 'Something in the shallows had been collecting faces, and thought that {name}\'s would do nicely.'],
        ['the bright water', 'The water by the jetty was as hard and bright as a blade, until {name} was standing on it.'],
        ['the end of the jetty', 'Perrin Holt sat on the jetty with his sword on his knees. He asked {name} what his wife was called, and said it over to himself until dark.'],
        ['the cutting weed', 'The weed had grown up round something sharp on the bottom, and had taken after it.'],
      ],
      lair: 'the looking-place',
      outro: [
        ['fell', 'You hit well. Who taught you? Never mind. I\'ll find out.'],
        ['fell', 'Eleven pairs of hands, and not one of them can do the work. So I\'m making my own. Constable, you\'re late.'],
        ['jory', 'He\'s right. I am late.'],
        ['henna', 'Jory? Jory! Where\'s he going?'],
        ['gaspard', 'Past the seal, with the others. There\'s only one fire that\'s hot enough. Come on.'],
      ],
    },
    {
      blurb: 'The owners are lighting a forge at the Threshold Watch with the seal\'s own fire. Jory Ashdown is working the bellows.',
      intro: [
        ['gaspard', 'It\'s a well-run shop, I\'ll give him that. Nobody talking, and everybody at their mark.'],
        ['henna', 'I\'ve brought the dog.'],
        ['gaspard', 'What for?'],
        ['henna', 'She\'s followed us all the way from Millbrook. I\'ve been paying for her dinners. I don\'t know what for, Gaspard, I\'ve just brought the dog.'],
      ],
      rooms: [
        ['the day shift', 'Guards in new plate held the stair. Every rivet was perfect, and {name} had to go looking for the gaps.'],
        ['the slag run', 'The slag came down the channel without a shout of warning. Nobody ever had shouted in that shop, Gaspard said, picking {name} up.'],
        ['the water-butt', 'Gaspard made everyone stop and drink at the water-butt. It was the one rule of his master\'s that he had always agreed with.'],
        ['the fire-hole', 'The seal\'s fire had been fed and worked and praised, and it had got above itself.'],
      ],
      lair: 'the great bellows',
      outro: [
        ['henna', 'Button walked straight in past the lot of them and lay down on his feet.'],
        ['jory', 'I was counting strokes. And then my feet were warm, and I lost count.'],
        ['gaspard', 'How do you take your tea?'],
        ['jory', 'I don\'t. I can\'t stand it.'],
        ['gaspard', 'That\'s him. Up you get, lad. The rest have gone through, and he\'s very nearly got what he needs.'],
      ],
    },
    {
      blurb: 'Past the seal the dead smith is forging himself a body, in the best steel there has ever been. The owners are his hands, and he has kept a place at the bench for Jory.',
      intro: [
        ['gaspard', 'It\'s a man. He\'s making a man. Look at the work in that shoulder.'],
        ['gaspard', 'It\'s the best thing he ever did, and there\'s no heart in it yet. That\'s what he wants the last sword for.'],
        ['jory', 'He wants his tune back. He can\'t start work without it.'],
        ['jory', 'Well, I\'ve got another one. I made it up on the way here. It\'s terrible.'],
      ],
      rooms: [
        ['the filings', 'The filings had got up off the floor and were going about in swarms. They got into everything {name} had on.'],
        ['the unlaid floor', 'He had not troubled to draw a floor where he did not need to stand. {name} kept to the scorch marks.'],
        ['the long bench', 'The owners stood at the bench and did not look up. Jory went down the line and told each of them their own name, and what they used to do on a Sunday.'],
        ['the steel men', 'Steel men with no faces held the rise, all in the same good stance. {name} tried a bad one, and it puzzled them.'],
      ],
      lair: 'the last forge',
      outro: [
        ['fell', 'Who taught you that? That\'s not a tune. That\'s a noise.'],
        ['jory', 'It\'s mine, though.'],
        ['gaspard', 'Lorcan Fell. There, I\'ve said it. You were a hard man and a good smith, and the shop\'s shut.'],
        ['henna', 'I\'m dropping all eleven down the deepest hole I can find. At a total loss. I want that remembered.'],
        ['jory', 'Perrin\'s asking for a pen. He wants to write to his wife, left-handed. Come on, Button. Home.'],
      ],
    },
  ],

  wolves_owed: [
    {
      blurb: 'Wolves came down to Millbrook\'s folds in the night. They took nothing. They knocked, and they left a tally scratched on the gate.',
      intro: [
        ['mags', 'Mags Tennant. I\'ve got sheep, I\'ve got a bad hip, and I\'ve got a wolf that knocks.'],
        ['mags', 'My grandmother left a lamb out at the tree line every midwinter. Terms, she called it. Fifteen years ago somebody settled up with the wolves, and we all stopped.'],
        ['mags', 'But terms go both ways. We gave them lambs. So what were they giving us?'],
      ],
      rooms: [
        ['the lower fold', 'Somebody\'s dogs had slipped the rope and got in among the flock. Nothing was biting that night except the dogs, and they bit {name}.'],
        ['the scratched gate', 'The gate had been knocked on so politely, and so many times, that it came off its post and onto {name}.'],
      ],
      lair: 'the top pasture',
      outro: [
        ['mags', 'Four hundred and six strokes on that gate. I\'ve only ninety sheep. It wasn\'t counting sheep.'],
        ['aurelie', 'Aurelie Sand, notary. I\'ve taken a rubbing. It\'s a perfectly good invoice. The hand is excellent, considering.'],
        ['mags', 'What\'s it for?'],
        ['aurelie', 'Services rendered. Further particulars on application, in Thornwood.'],
      ],
    },
    {
      blurb: 'In Thornwood the wolves are walking on their hind legs, stepping aside for ladies, and asking everyone they meet for what is owed.',
      intro: [
        ['brask', 'Brask. I had a wolf for an aunt, near enough. I can tell you what they mean. I can\'t always tell you what they said.'],
        ['brask', 'They only stand up when it\'s business. They hate it. It hurts their backs.'],
        ['aurelie', 'I should like to see their authority to collect.'],
        ['brask', 'It\'ll be the one with the most teeth.'],
      ],
      rooms: [
        ['the waiting line', 'The wolves sat along the ride like people outside a magistrate\'s door. Some of them had run out of patience.'],
        ['Brask\'s den', 'Brask showed {name} the hollow where he was raised. Somebody had kept it swept. He said there was something in his eye.'],
        ['the old pits', 'The old wolf-pits had been dug out again and moved round to face the village. {name} found one.'],
      ],
      lair: 'the collectors\' glade',
      outro: [
        ['brask', 'He said well fought. He said it wasn\'t personal. Then he used a word we haven\'t got. It\'s for the one who stays awake so that the rest can sleep.'],
        ['aurelie', 'A watchman?'],
        ['brask', 'Near enough. Only a watchman goes home in the morning.'],
        ['aurelie', 'The terms are cut into the rock at Cragside. I think this time we had better read all of them.'],
      ],
    },
    {
      blurb: 'The old terms are cut into the oldest face of Cragside Quarry. Aurelie Sand has come to read them, and some of the letters are fresh.',
      intro: [
        ['aurelie', 'My predecessors copied out our half, what we were to pay, and filed it. The other half is round the corner. I believe it was raining.'],
        ['aurelie', 'Also, somebody has been adding to it. Those are this week\'s chippings.'],
        ['mags', 'Can they do that?'],
        ['aurelie', 'Not without a witness.'],
      ],
      rooms: [
        ['the copyists\' ledge', 'Clerks in grey were copying down the new clauses as they came, and they had been told to let nobody read them. {name} read several.'],
        ['the first clause', 'Aurelie read out the oldest line: "The wood shall keep the dark from the door." {name} had heard it sung to children, and had thought it was only a song.'],
        ['the chippings', 'The heap of chippings was full of small hard things that did not like being stood on.'],
      ],
      lair: 'the signing-face',
      outro: [
        ['aurelie', 'A sound witness, but it wouldn\'t let us leave until we agreed with it, and that is duress.'],
        ['aurelie', 'So. The wolves kept the dark from the door, every winter, for every village from here to the snow. We paid in lambs. Then we stopped paying, and they did not stop.'],
        ['mags', 'Fifteen winters.'],
        ['aurelie', 'And interest. The northern accounts are kept on the Pale Road. I should train first. I\'m told they are strict.'],
      ],
    },
    {
      blurb: 'The posts on the Pale Road have always paid a quiet winter rent: a coat, a lantern, a side of beef left out in the snow. This year nobody left anything.',
      intro: [
        ['brask', 'There\'s a new captain at the post. Tidy man. He found "beef, for wolves" in the accounts and crossed it out.'],
        ['aurelie', 'What did the rent buy them?'],
        ['brask', 'See the dead out there, past the markers? They used to stand a lot further off.'],
      ],
      rooms: [
        ['the near markers', 'The dead had come in as far as the near markers, now that nothing was stopping them. {name} stopped them.'],
        ['the unlit stretch', 'No lantern had been left out, so nothing had walked the road ahead of them. {name} found every hole in it.'],
        ['the rent-stone', 'Under the rent-stone lay the receipts, a wolf\'s tooth for each winter, all in a row. Brask left one of his own before they went on.'],
      ],
      lair: 'the toll-cairn',
      outro: [
        ['brask', 'He was a man once. He stood surety for the post in a year it couldn\'t pay. That\'s a long time to keep your word.'],
        ['brask', 'I\'ve put the beef out. The captain helped me carry it. He\'d had a look at what was standing by the markers.'],
        ['aurelie', 'Did they take it?'],
        ['brask', 'They took it and went straight back on watch. They can\'t spare any for the Reach, though. They say the Reach knows why.'],
      ],
    },
    {
      blurb: 'Something is hunting the hunters of Hollowpine, one for every wolf they took. Nobody has found a body yet.',
      intro: [
        ['brask', 'There was a bounty here. Silver for a pelt. So the Reach went out and shot its own watchmen.'],
        ['brask', 'Twenty-three pelts. Twenty-two hunters missing.'],
        ['aurelie', 'Who was the other?'],
        ['brask', 'Me. I was seventeen and I was hungry, and it knew me, so it didn\'t run. I never sold the pelt.'],
      ],
      rooms: [
        ['the bounty-post', 'The white wolves at the bounty-post let Brask go by and stopped {name}, who had to argue the point.'],
        ['the twenty-two', 'The hunters stood in a ring in the snow, alive, facing outward, made to watch the dark. They told {name} they had never known how much of it there was.'],
        ['the hunters\' traps', 'Every trap in the Reach had been gathered up and laid along one path. {name} went slowly, though not slowly enough.'],
      ],
      lair: 'the twenty-third place',
      outro: [
        ['brask', 'I gave the pelt back. It looked at me for a good while, and then it knocked me flat.'],
        ['aurelie', 'Would you call that a settlement?'],
        ['brask', 'I\'d call it a clip round the ear, and I had it coming.'],
        ['brask', 'The hunters can go home now. They\'ve asked to stay till spring. They want to stand the watch.'],
      ],
    },
    {
      blurb: 'The people who signed the old terms are buried in the Rime Barrows. They gave their word, and they have got up to see it kept.',
      intro: [
        ['aurelie', 'There are nine signatures on our side. All nine are buried here, and all nine mounds are open.'],
        ['aurelie', 'They are entirely within their rights. I only wish they would put the axes down.'],
        ['mags', 'One of them\'s a Tennant.'],
        ['aurelie', 'Yes. I was going to mention that.'],
      ],
      rooms: [
        ['the open mounds', 'The households of the nine came out armed to ask why the lambs had stopped. {name} had no good answer.'],
        ['the sworn ground', 'The ground there had been sworn on, and it held people to things. It held {name} by both ankles.'],
        ['the Tennant barrow', 'Mags talked to her own dead through a crack in the door, about sheep mostly. She came away with her chin up.'],
        ['the sealed hall', 'The hall was warded against anyone who had broken their word. It had stopped checking some time ago, and went for {name} anyway.'],
      ],
      lair: 'the signing-table',
      outro: [
        ['aurelie', 'She has granted us a stay. We have until the packs reach the Threshold.'],
        ['aurelie', 'What did your people say, Mags?'],
        ['mags', 'That the wolves never asked for anything. It was us who wanted it written down. We couldn\'t trust it if it was free.'],
        ['aurelie', 'She hadn\'t heard of half the clauses we\'re being charged under, either. Somebody in the Vale is still writing.'],
      ],
    },
    {
      blurb: 'In the Margins the terms are still growing, a clause at a time, and there is a great deal of blank paper left.',
      intro: [
        ['aurelie', 'Clause nine hundred and four: breathing, in the vicinity of a wood. Clause nine hundred and five: having breathed.'],
        ['brask', 'No wolf wrote that.'],
        ['aurelie', 'No. I\'m afraid that is what a contract does if you leave it alone with enough paper.'],
      ],
      rooms: [
        ['the sub-clauses', 'The sub-clauses came off the page in pairs, each depending on the other. {name} struck out the first, and the second fell over.'],
        ['the lost schedule', 'Under a stone lay a list of every sheep the wolves had ever taken that was not theirs, kept by the wolves. Aurelie was quite moved.'],
        ['the footnotes', 'The footnotes were small and warded, and they went for the feet.'],
      ],
      lair: 'the last blank page',
      outro: [
        ['aurelie', 'Everything after clause eleven is void. I have never enjoyed a morning more.'],
        ['brask', 'So what do we owe?'],
        ['aurelie', 'The fifteen winters. That part was always real. And they owe us some sheep.'],
        ['aurelie', 'I should like to see the true figure before we meet them. I\'m told that Stillwater doesn\'t flatter anyone.'],
      ],
    },
    {
      blurb: 'Stillwater shows a debt as it really is. Mags Tennant has come to look at fifteen winters of it.',
      intro: [
        ['mags', 'I thought it\'d be a number.'],
        ['mags', 'It\'s wolves. Every one that went out on a winter\'s night, and stood between us and something, and didn\'t come back. They go right down.'],
        ['brask', 'Four hundred and six.'],
        ['mags', 'That\'s what was on my gate. And I planed it off.'],
      ],
      rooms: [
        ['the dark shore', 'Some of what the wolves had kept from the door was here, the small quick kinds, and nobody was keeping it from {name}.'],
        ['the sinking bank', 'The bank gave way under them. Mags lost a boot, and {name} went in after it.'],
        ['the four hundred and six', 'Mags sat down on the shore and said thank you four hundred and six times. It took until dark. {name} kept the count for her.'],
        ['the bitter reeds', 'The reeds had been drinking from the wrong end of the lake, and everything that lived in them had a sting.'],
      ],
      lair: 'the bad water',
      outro: [
        ['mags', 'That one had gone sour with waiting. I don\'t blame it. I said thank you to it as well.'],
        ['aurelie', 'I have worked it out three ways in silver, and each time it comes to more than the province has.'],
        ['mags', 'Course it does. What would you pay for that?'],
        ['brask', 'The packs are gathering at the Watch. All of them. They\'ve stopped asking.'],
      ],
    },
    {
      blurb: 'Every pack in the north has gathered at the Threshold Watch. They mean to collect all at once: one from every house, to stand the winters that are owed.',
      intro: [
        ['brask', 'One from each house, to go out in the dark and stand there. I hate it, but it\'s fair.'],
        ['mags', 'And who\'s keeping the dark off tonight, with all of them up here?'],
        ['brask', 'Nobody. So we\'d best be quick.'],
      ],
      rooms: [
        ['the barred gate', 'The Watch had barred its gate against the wolves, and shut itself in with what the wolves had been keeping out. It had found some armour.'],
        ['the ember run', 'The seal had leaked fire all down the run, and the packs had crossed it without slowing. {name} slowed, which was a mistake.'],
        ['the packs\' fire', 'An old she-wolf moved over and let {name} sit at the packs\' fire until they could feel their feet. Brask said she did not do that for everyone.'],
        ['the empty wall', 'With the wolves at the parley nobody was holding the wall, and what came over it was burning.'],
      ],
      lair: 'the parley-ground',
      outro: [
        ['brask', 'That was fairly won, so they\'ll wait one more night. Then it goes to the one who holds the terms.'],
        ['mags', 'I\'ll take it. It was a Tennant signed it.'],
        ['aurelie', 'I\'ll carry the papers.'],
        ['brask', 'They\'ve gone back on watch, you know. All along the wall. They did it the moment he went down, before anyone had said a word.'],
      ],
    },
    {
      blurb: 'The one who holds the old terms is waiting in the Unmade Country, where nothing has been decided yet. Mags Tennant has come to settle. She has brought a lamb.',
      intro: [
        ['aurelie', 'I was wrong to reckon it in silver. I should have counted nights.'],
        ['aurelie', 'We stood some too. The Wardens, the shepherds, everyone who ever sat up with a lantern. It very nearly comes out even.'],
        ['mags', 'Nearly?'],
        ['aurelie', 'We are one lamb short. From about sixty years ago.'],
        ['mags', 'Ah. That\'ll be Clover. I was six. I hid her in the loft.'],
      ],
      rooms: [
        ['the loose dark', 'Nobody out here had ever told the dark to keep off. It came in small pieces, and there were a great many of them.'],
        ['the undecided hill', 'The hill had not decided whether to be there. {name} was halfway up when it made up its mind.'],
        ['the last mile', 'The lamb got tired. {name} carried it the last mile under one arm, and it ate most of a strap.'],
        ['the old doorkeepers', 'Old wards stood round the rise, each in the shape of somebody who had once been trusted with a door.'],
      ],
      lair: 'the settling-place',
      outro: [
        [null, 'Ashmane got up, shook the ash out of that great grey coat, and looked at the lamb for a long time.'],
        ['mags', 'One lamb, sixty years late, with my apologies. She\'s called Clover as well.'],
        ['aurelie', 'Sign here, please. And here. A paw is quite acceptable.'],
        ['brask', 'It says we\'re quits. Nobody owes anybody. It wants to know if that means we\'re finished.'],
        ['mags', 'Tell it no. Tell it I\'ll be up at the tree line at midwinter, same as ever, and I\'ll bring a flask.'],
      ],
    },
  ],

  added_hour: [
    {
      blurb: 'For fifteen years the lamplighter\'s round has taken an hour too long. Tonight that hour gave someone back, and something came down the road behind him.',
      intro: [
        ['orla', 'Orla Finch, lamps. Sixty-one posts. It ought to take two hours and ten minutes, and it takes three hours and ten. It took my aunt the same. You stop asking.'],
        ['orla', 'Tonight there was a man sitting under the last post. He asked me what year it was, and then he asked if the kettle was on.'],
        ['tull', 'I only stepped off the road for a moment. This is very kind of you. I\'ll be no trouble.'],
        ['orla', 'And now there\'s something standing just past the light, and it\'s got too much leg. Could you?'],
      ],
      rooms: [
        ['the last ten posts', 'Every stray in the parish had crowded in under the last ten lamps, and none of them would make room. {name} made some.'],
        ['the long gap', 'Between two posts the road went on for longer than it should. {name} stepped where the ground had been yesterday.'],
      ],
      lair: 'past the last lamp',
      outro: [
        ['tull', 'Poor old thing. It walked beside me a good deal of the way. I ought to have shut the gate.'],
        ['orla', 'What gate?'],
        ['tull', 'Is there cake? I remember cake.'],
        ['orla', 'He\'s asleep in my chair. He can\'t think what he\'s called. And tonight the round took three hours and a quarter, so it\'s growing.'],
      ],
    },
    {
      blurb: 'Orla has found where the added stretch goes. It runs through Thornwood, and it is always just after dusk there.',
      intro: [
        ['orla', 'I chalked every post. Sixty, sixty-one, and then there\'s this one, with no chalk on it. I\'ve never lit that lamp in my life, and it\'s lit.'],
        ['tull', 'You\'ll find something walking next to you. Just keep to its pace. It\'s only good manners.'],
        ['orla', 'What if we don\'t?'],
        ['tull', 'Do you know, I never liked to try.'],
      ],
      rooms: [
        ['the unchalked lamp', 'Wolves lay round the lamp with their eyes shut, as if it were a hearth. They woke up badly.'],
        ['the bench', 'There was a bench, and on it a flask of tea, still hot. Orla said it was her aunt\'s flask. They drank it anyway.'],
        ['the same corner', 'They came to the same corner four times. The fifth time {name} went over the wall instead, and it was a longer way down on the other side.'],
      ],
      lair: 'the dark between two lamps',
      outro: [
        ['orla', 'We were in there all evening. I\'ve got blisters. The temple clock says we\'ve been gone four minutes.'],
        ['orla', 'So it doesn\'t take an hour off me. It puts one in. Where\'s it getting them from?'],
        ['tull', 'Oh, here and there. Nobody misses them.'],
        ['orla', 'He says these things, and then he does the washing-up.'],
      ],
    },
    {
      blurb: 'Every clock in Cragside is an hour slow, and the quarry has been dug an hour deeper than anyone remembers digging it.',
      intro: [
        ['wynn', 'Wynn Larkspur. I make clocks. I used to be very confident about it.'],
        ['wynn', 'I\'ve put them right eleven times. I could bear it if they were broken, but they all agree with each other.'],
        ['orla', 'The men come up at six and swear it\'s five, and they\'re paid for five. That\'s somebody\'s hour gone.'],
      ],
      rooms: [
        ['the night shift', 'A night shift in grey was hard at work. Nobody in Cragside had hired it, and it did not care to be told the time.'],
        ['the sundial', 'Wynn sat down by the cutters\' old sundial. He said it was the only thing in the place that he still believed.'],
        ['the extra hour\'s digging', 'At the bottom was an hour\'s digging that nobody had done. Plenty of small things had already moved in.'],
      ],
      lair: 'the winding-room',
      outro: [
        ['wynn', 'He was winding it backwards. He said he\'d been asked to, very nicely, by a man with a lamp-pole.'],
        ['orla', 'I\'m the only one round here with a lamp-pole.'],
        ['wynn', 'There was a message, too. "Tell them it\'s only a loan."'],
        ['orla', 'I went home to have a word with our guest. He\'s washed his cup and made the bed, and he\'s gone, and so has my spare pole.'],
        ['orla', 'He\'s headed north. I can\'t chase him through snow with a box of tapers. Get yourself ready, and then come and find me.'],
      ],
    },
    {
      blurb: 'Lamps are burning in the snow all along the Pale Road. Nobody put them up and nobody lights them, and anyone who follows them arrives late.',
      intro: [
        ['holm', 'Road-Sergeant Gaunt. Post to post is forty minutes in good snow. I\'ve timed it four hundred times. Yesterday it was a hundred, and the snow was good.'],
        ['holm', 'One of my lads followed those lamps on Monday. He came in this morning. He thinks it\'s Monday, and his pie was still hot.'],
        ['orla', 'That\'s neat work, that trim. That\'s how my aunt cut them. That\'s a Millbrook wick.'],
      ],
      rooms: [
        ['the lit drifts', 'The frozen dead had gathered round the lamps like moths. {name} moved them on, post by post.'],
        ['the forty minutes', 'Holm counted the paces aloud. At two hundred and six the road ran out. {name} was in front.'],
        ['the lad\'s sledge', 'They found the lad\'s sledge where he had left it, either an hour ago or on Monday. Everything on it was still dry.'],
      ],
      lair: 'the brightest lamp',
      outro: [
        ['holm', 'It saluted me. I saluted back. Habit.'],
        ['orla', 'The posts are numbered, and they start at sixty-two. My round stops at sixty-one. He\'s carrying it on.'],
        ['holm', 'We stake out a new road like that. First you light it, and then it\'s yours.'],
        ['holm', 'The next ones go off into the pines. I make it two hours\' march, for what that\'s worth.'],
      ],
    },
    {
      blurb: 'It is dusk all day in Hollowpine. The owls are exhausted, the woodsmen have lost count of their suppers, and whatever hunts at dusk has never had it so good.',
      intro: [
        ['holm', 'By my watch it\'s noon. By that sky it\'s half past seven. One of them wants reporting.'],
        ['wynn', 'It\'s the same evening, over and over. He must have carried it up here and pegged it out.'],
        ['orla', 'It\'s a nice one, though. You can see why he\'d want to keep it.'],
      ],
      rooms: [
        ['the dusk ride', 'Everything that hunts at dusk had been up for a fortnight. It was well fed and very short-tempered.'],
        ['the ninth supper', 'A woodsman\'s family gave them supper, the ninth that day. Holm wrote down the time, crossed it out, and had seconds.'],
        ['the low sun', 'The sun sat exactly at eye height and stayed there. {name} walked into the gully with one hand up.'],
      ],
      lair: 'the pegged-out clearing',
      outro: [
        ['wynn', 'There were pegs. Actual pegs, like a tent\'s. I pulled one out and night fell, and I\'ve never been so pleased to see it.'],
        ['orla', 'There was a note under it. "Sorry about the owls."'],
        ['holm', 'He\'s taken time off Cragside, off my road and off the Reach. He could make a good long evening out of that.'],
        ['holm', 'Nobody needs that much evening to himself.'],
      ],
    },
    {
      blurb: 'The dead of the Rime Barrows are walking to a slow beat, exactly one hour behind the living. Wynn thinks that something under the mounds is counting for them.',
      intro: [
        ['wynn', 'I put my ear to a mound. It went tick. Then, after rather a long time, it went the other one.'],
        ['wynn', 'Watch the dead. Up the lane and back, up the lane and back. They aren\'t haunting anything. They\'re a pendulum.'],
        ['holm', 'Can you stop it?'],
        ['wynn', 'You stop a pendulum by standing in the way. I thought our friend here might.'],
      ],
      rooms: [
        ['the slow march', 'The dead swung late, at where {name} had just been standing. It took some getting used to, and then it was almost restful.'],
        ['the rocking arms', 'Two great stone arms rocked across the passage, one and then the other. Wynn called the beat. He was one out.'],
        ['between two ticks', 'Between one tick and the next there was room to sit down. They sat, and nobody got any older.'],
        ['the chimes', 'On the hour the wards woke up. Wynn had said it was ten to.'],
      ],
      lair: 'the clock under the mounds',
      outro: [
        ['wynn', 'It was a lovely movement. I could have looked at it for a week. I suppose I may have done.'],
        ['holm', 'The dead are down. My watch and the sun agree, for the first time since the post.'],
        ['orla', 'He\'s been here. There\'s a ring on that stone from a teacup. I think he walked up and down with them, for company.'],
        ['orla', 'I don\'t believe he\'s wicked, you know. I think he was out there on his own, and nobody came to look.'],
      ],
    },
    {
      blurb: 'After dark a road appears on every map of the Margins. By morning it has gone, and so has anyone who was standing on it.',
      intro: [
        ['wynn', 'I have five maps of this place. At sunset they all grew the same road. I watched it happen, and I had to go and lie down.'],
        ['holm', 'Two surveyors and a mule went up it last night. The mule\'s come back.'],
        ['orla', 'How did it look?'],
        ['holm', 'Rested.'],
      ],
      rooms: [
        ['the ink at nightfall', 'The dark came in from the edges like spilled ink, and parts of it had wings.'],
        ['the surveyors\' camp', 'The surveyors had left a good camp, a better breakfast, and a note to say that they had been invited out for the evening.'],
        ['the verge', 'The road did not care to be walked on by people who meant to come back. It had put guards along the verge.'],
      ],
      lair: 'the road after dark',
      outro: [
        ['wynn', 'It rolled up. The road did. Like a carpet. The surveyors were at the far end of it, playing cards.'],
        ['holm', 'They didn\'t want to come away. I had to make it an order, and they\'re not even Wardens.'],
        ['orla', 'What was it like?'],
        ['wynn', 'Lamps, they said, and a long table, and a man going round asking if everybody had enough. They said he looked so pleased.'],
      ],
    },
    {
      blurb: 'In Stillwater\'s lake it is Millbrook, an hour ago. The lamps are being lit, the street is empty, and someone in it is waving.',
      intro: [
        ['orla', 'That\'s my street. That\'s post number one, and there\'s somebody else lighting it. He\'s making a nice job of it, too.'],
        ['orla', 'He\'s waving. It\'d be rude not to.'],
        ['holm', 'Do not wave.'],
        ['orla', 'I\'ve waved.'],
      ],
      rooms: [
        ['the hour-old shore', 'What came up out of the lake had already been lying there for an hour, waiting for {name} to arrive.'],
        ['the lagging water', 'The water felt each step a little after it was taken, and then answered all of them together.'],
        ['the post in the shallows', 'A lamp-post stood in the shallows. Orla trimmed it out of habit, and while it burned nothing came near them.'],
        ['the drowned gardens', 'The gardens of the other Millbrook had gone an hour past ripe, and everything in them had turned.'],
      ],
      lair: 'the other Millbrook',
      outro: [
        ['tull', 'You waved. Nobody\'s ever waved.'],
        ['tull', 'I\'ve nearly enough now for an evening with no end to it. I thought I\'d ask Millbrook first. Do bring everyone. I\'m afraid I shan\'t be able to take no for an answer.'],
        ['orla', 'He means it kindly. That\'s what frightens me.'],
        ['holm', 'If he\'s still short of time, I know a wall that\'s been losing an hour every night.'],
      ],
    },
    {
      blurb: 'The Threshold Watch loses an hour every night. Nobody on the wall remembers it, and each time the seal burns a little brighter.',
      intro: [
        ['holm', 'The log goes from two o\'clock to three. Every night for a month, in nine different hands, and not one of them thought it odd.'],
        ['wynn', 'So something has that hour all to itself. And it\'s spending it down there, next to the seal.'],
        ['holm', 'I\'m going to stay awake through it. I\'ve had a great deal of tea.'],
      ],
      rooms: [
        ['two o\'clock', 'On the stroke of two the guards stopped where they stood. Their armour kept going.'],
        ['ten past two', 'The stair was on fire, and nobody had ever put it out, because nobody had ever remembered it. {name} would.'],
        ['half past two', 'Holm and {name} sat back to back in the chapel and told each other the time. It was half past two. It was half past two for quite a while.'],
        ['ten to three', 'At this hour the seal\'s fires had the yard to themselves. They had never been interrupted before.'],
      ],
      lair: 'the last minute of the hour',
      outro: [
        ['holm', 'Three o\'clock. I saw the whole of it. I\'ve written it up, and it comes to four pages.'],
        ['wynn', 'He\'s been growing a wick down there, off the seal. A huge one. It would light a lamp you could see from anywhere.'],
        ['orla', 'It\'s been cut already. Clean across, the Millbrook way.'],
        ['holm', 'Then he\'s ahead of us. What\'s the time?'],
        ['wynn', 'Later than I\'d like.'],
      ],
    },
    {
      blurb: 'Past the seal the man from the added hour has made a country of his own, where it is always a little after dusk. He has laid a place for everybody in the realm.',
      intro: [
        ['orla', 'Look at it. He\'s done the whole High Street. He\'s done the pump. There\'s a chair with my name on it.'],
        ['wynn', 'When he lights that last lamp the evening shuts, with everyone inside. It would be very pleasant, and it would never be tomorrow.'],
        ['orla', 'I like tomorrow. I\'ve got things on.'],
      ],
      rooms: [
        ['the small tables', 'Small unfinished guests came pouring out from under the tables. He had run short of people and started making his own.'],
        ['the end of the street', 'The street stopped where he had stopped remembering it. {name} very nearly didn\'t.'],
        ['the long table', 'The food was good and the chairs were soft. Orla allowed {name} exactly five minutes, and counted them.'],
        ['the doormen', 'The doormen on the rise were warded and very courteous. They had been told that nobody was to leave early.'],
      ],
      lair: 'the last lamp',
      outro: [
        ['tull', 'I only wanted it to go on a bit longer. You walk and you walk out there, you see, and nobody\'s lit anything.'],
        ['orla', 'You\'re on the old roll, from before my aunt. "A. Tull, relief man. Did not come in." And nobody went to look. I\'d have gone to look.'],
        ['tull', 'Ambrose. It\'s Ambrose Tull. Goodness. I\'d quite lost that.'],
        ['holm', 'The hours have all gone back where they came from. I make it one short, and I\'m not going to report it.'],
        ['orla', 'Take my arm, Mr Tull. It\'s sixty-one posts, and we\'ll do them together. The kettle\'s on.'],
      ],
    },
  ],
};
