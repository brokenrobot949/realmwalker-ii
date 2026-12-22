// Errands (tools/vows-errands-maps-plan.md, part two): what a hired companion who stays behind may be sent to do, and every word of it.
// Step 2 holds the words, for Rob to read (tools/errands-maps-words.md, written from here by node tools/errands-maps-words.mjs);
// js/errands.js has the rules (a rumour's piece of a map: js/treasure.js). Three lines for each companion on each errand, said in their own voice as they come back
// (`LINES`); a rumour may come to nothing for anyone but a Delver, so the other six have a line for that too (`NOTHING`).
// {first} is the companion's first name, {hero} the hero's, {n} a number, {time} a time of day.

export const ERRANDS = [
  { id: 'rumour', name: 'Follow a rumour', role: 'delver', brings: 'a piece of a map, one time in two', best: 'a piece every time' },
  { id: 'nest', name: 'Clear a nest', role: 'striker', brings: '20 to 40 dust', best: 'half as much again' },
  { id: 'herbs', name: 'Gather herbs', role: 'mender', brings: 'a Widow\'s Brew or a Hearthmoss Posset', best: 'your pick of the two' },
  { id: 'cart', name: 'Guard a cart', role: 'guard', brings: 'half an hour\'s gold', best: 'half as much again' },
];

// Eight hours by the clock; the dust from a nest, the hours of the best open zone's gold from a cart, the two drinks herbs make, and what a
// companion whose role suits the errand multiplies it by; the level of the keep's Guild hall that lets two be away at once.
export const ERRAND_HOURS = 8;
export const ERRAND_PAY = { dust: [20, 40], hours: 0.5, drinks: ['brew', 'posset'], suited: 1.5 };
export const SECOND_AT = 5;

export const LINES = {
  osric: {
    rumour: [
      'A dying man told me where to look. He then got better, and asked for it back.',
      'It was in a hymnal, tucked in at a hymn nobody sings. I can see why nobody sings it.',
      'I heard it in confession, so I can\'t say where. I can say it cost me an afternoon.',
    ],
    nest: [
      'They\'ve moved on. I said a few words over the place. Mostly "out".',
      'I blessed it, and then I swept it. The sweeping did more.',
      'Fifteen years I hunted the Hollow Choir. Nobody ever asked. Everybody asks about the wasps.',
    ],
    herbs: [
      'The monks grow it by the gate. I left a coin and an apology.',
      'It\'s very bitter, which the Church has always taken as a good sign.',
      'I know eleven prayers for healing. This is better than nine of them.',
    ],
    cart: [
      'The driver asked me to say something for the horse. I said something for the horse.',
      'Nothing came near us. I\'d like to think that was faith. I was also carrying a mace.',
      'We sang all the way there. He won\'t be hiring me again.',
    ],
  },
  sable: {
    rumour: [
      'The woman who had this was going to burn it. I said I\'d do it for her.',
      'Found it in the ash. People will leave things in ash.',
      'He wanted gold for it. I lit the lamp from across the room, and he wanted rather less.',
    ],
    nest: [
      'There was a nest. There\'s a warm patch now.',
      'I only meant to smoke them out.',
      'Next time, somewhere without a thatched roof.',
    ],
    herbs: [
      'I picked it with gloves on. With my hands, you\'d have had it roasted.',
      'It grows where the ash has settled. Nothing else does, so be kind about the taste.',
      'I couldn\'t tell you its proper name. In Emberfall we called it supper.',
    ],
    cart: [
      'The cart\'s fine. The canopy was like that when I got there.',
      'A man jumped out at us with a knife. I said good evening, and smiled. I think it was the teeth.',
      'He drove with the reins in one hand and a bucket of water in the other. The whole way.',
    ],
  },
  durra: {
    rumour: [
      'It was behind a wall. It was a good wall.',
      'Somebody was using it to level a table. The table\'s crooked now.',
      'Haggled for it, paid for it, then had to carry the fellow home. Here.',
    ],
    nest: [
      'Cleared it. Then cleared the one behind it. Nobody\'d mentioned the one behind it.',
      'You said a nest. It was four walls, a roof and a nest.',
      'Done. I\'d have been quicker, but I put the stones back.',
    ],
    herbs: [
      'Is it a herb? It was green, and it was in my way.',
      'I asked Nell what to look for. Then I brought one of everything.',
      'It grows in cracks. If you can\'t find a crack, you make one.',
    ],
    cart: [
      'The wheel came off. I carried that corner.',
      'Good road, bad surface. I told them so at both ends.',
      'Nobody robbed us. I\'d been quite looking forward to it.',
    ],
  },
  garrick: {
    rumour: [
      'An old Warden had it in his boot, to keep the wet out. Nine years he\'d been walking on it.',
      'Won it at cards. I\'d be glad if that didn\'t reach the Commander.',
      'I stood quietly in a tavern until they forgot I was there. That\'s most of soldiering.',
    ],
    nest: [
      'I held the door and let them tire themselves out. It works on recruits, too.',
      'Long end of the pike, short end of the tunnel. There\'s no more to it than that.',
      'All clear. I\'ve written a report. Nobody asked for one, but I\'ve written it.',
    ],
    herbs: [
      'The surgeon used to send us out for this. We used to come back with mushrooms.',
      'The knees went down for it well enough. It was the coming up.',
      'It\'s the right one. I checked it against the drawing, and then I checked the drawing.',
    ],
    cart: [
      'Forty years I\'ve walked beside carts. The cart\'s never once said thank you.',
      'Rain, mud, and a driver with opinions. It was like being young again.',
      'We got there at the hour we said we would. People don\'t know what to do with that.',
    ],
  },
  liesl: {
    rumour: [
      'It was filed under "Gardening". Aldric did that with anything that frightened him.',
      'The ink\'s forty years old and the paper\'s older. Somebody was saving it for something.',
      'Two other people wanted it. I told them about the archive until they went away.',
    ],
    nest: [
      'They\'d nested in an old ward, and it was still working. I\'ve turned it off and kept it.',
      'I read them the notice. Then I read them the other notice.',
      'It\'s done. There\'s ink on my sleeve, and I\'d rather not say whose.',
    ],
    herbs: [
      'The book says to gather it by moonlight. The man who wrote it got up at noon.',
      'I\'ve pressed one for the archive. The rest is yours.',
      'Four plants look exactly like this one. I\'ve labelled them all. Please read the labels.',
    ],
    cart: [
      'I walked alongside and read. I\'m told there was an ambush.',
      'The cargo was listed as "sundries". I\'ve left them a better list.',
      'The driver asked what I do. We were there before I\'d finished telling him.',
    ],
  },
  tamsin: {
    rumour: [
      'The man who sold me this swore it was his grandfather\'s. Ink was wet.',
      'I followed the fellow who had it for three hours. He never once looked down.',
      'It was up a tree. It\'s always up a tree. Nobody thinks about who has to climb it.',
    ],
    nest: [
      'I found where they sleep, and I moved the door.',
      'They never heard me coming. They did hear me leaving.',
      'Lovely little tunnel. I didn\'t even have to duck.',
    ],
    herbs: [
      'There\'s a patch in Thornwood nobody knows about. You don\'t know about it either.',
      'The rabbits had got to most of it. We came to terms.',
      'I ate a bit, to be sure. Ask me again in the morning.',
    ],
    cart: [
      'I rode on top. If you see them first it isn\'t an ambush, it\'s a surprise party.',
      'The driver thought he was alone until the last mile. I let him enjoy it.',
      'They\'d strung a rope across the road at head height. Not my head.',
    ],
  },
  rusk: {
    rumour: [
      'A bear had it. Now a bear doesn\'t.',
      'He didn\'t want to say. So I sat down and waited. I\'m good at waiting.',
      'It smelled of old leather and lies. The leather was real.',
    ],
    nest: [
      'They left when they smelled me. I\'m trying not to take it to heart.',
      'The mother was only frightened, so I carried her up the hill. The others, no.',
      'It was a good nest. Well made. Shame.',
    ],
    herbs: [
      'Wolves eat this when they\'re ill. Wolves know.',
      'It grows where the deer lie down. I waited until they\'d finished.',
      'I picked it gently. It took all day.',
    ],
    cart: [
      'Nobody came near the cart. The driver didn\'t come near it much either.',
      'I pulled it for a while. The horse looked tired.',
      'There was a little girl on the cart. She\'s named me Button. We won\'t discuss it.',
    ],
  },
  nell: {
    rumour: [
      'Swapped it for a wart cure. He\'ll want his map back once he\'s read the label.',
      'It was wrapped round a fish. The fish was older than the map.',
      'People say anything in front of a goblin. They think I\'m not listening.',
    ],
    nest: [
      'I put something in their supper. They\'ll wake up in the next valley, feeling marvellous.',
      'All gone. Don\'t breathe in when you open the bag.',
      'Cleared, and I\'ve kept the eggs. Don\'t look like that, they\'re for ointment.',
    ],
    herbs: [
      'Half of this will mend you. I\'ve tied a string round that half.',
      'It\'s the one that bites back. That\'s how you know it\'s fresh.',
      'My gran swore by this. She swore at most things.',
    ],
    cart: [
      'The horse had a cough. It hasn\'t now. The driver had to run to keep up.',
      'A man tried to rob us. He had a shocking rash. I saw to it, and he helped us push.',
      'They sat me at the back with the turnips. I\'ve sold them the turnips.',
    ],
  },
};

// A rumour that came to nothing (one time in two, for anyone but a Delver).
export const NOTHING = {
  osric: 'Three people swore to it, and no two of them to the same thing. I\'ve brought their regards.',
  sable: 'Somebody got there first and set fire to it. It wasn\'t me, this time.',
  durra: 'Dug where they said. Dug where they didn\'t say. Grand hole. Nothing in it.',
  garrick: 'Eight hours in the rain, outside the wrong house. I\'ve had worse postings.',
  rusk: 'The trail was cold. Somebody had walked it before me, backwards.',
  nell: 'I heard plenty of rumours. Mostly about me.',
};

// The buttons, notices and Chronicle lines.
export const ERRAND_TEXT = {
  send: 'Send on an errand',
  pick: 'Where should {first} go? It takes eight hours, and {first} can\'t go along with {hero} until it\'s done.',
  suits: 'Suits {first}',
  away: '{first} is away until {time}.',
  back: '{first} is back.',
  recall: 'Call {first} back',
  recallAsk: 'Call {first} back now? They\'ll come home with nothing.',
  busy: '{first} is in the run with {hero}. They can go once it\'s over.',
  one: 'One companion can be away at a time, or two once the keep\'s Guild hall reaches level 5.',
  second: 'Two companions can be away at once, thanks to the keep\'s Guild hall.',
  again: '{first} will go along with {hero} again.',
  gift: { rumour: 'A piece of a map', nest: '+{n} dust', cart: '+{n} gold', herbs: '{drink}: {does}, for eight hours' },
  drink: 'Which should {first} brew?',
  whole: 'The map is whole. There are no more pieces to find until {hero} digs.',
  young: 'Nobody has heard any rumours worth following yet. They start at level 12.',
  told: {
    rumour: '{first} followed a rumour and came back with a piece of a map.',
    nothing: '{first} followed a rumour and came back with sore feet.',
    nest: '{first} cleared a nest: +{n} dust.',
    herbs: '{first} came back with herbs, and brewed a {drink}.',
    cart: '{first} saw a cart safely home: +{n} gold.',
  },
};
