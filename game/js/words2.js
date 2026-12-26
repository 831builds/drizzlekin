// Chapter two, The Last Call: everything anyone says. One or two short lines a box, 8 boxes at most in a big scene.
// {mood} at the start of a line picks the face. who: '@f' the fishing guy, '@g' the guitar guy, '@me' whoever is talking.
const L = (who, ...t) => t.map(q => ({ who, t: q }));
const M = 'Marge', C = 'Clip', B = 'Boone', J = 'Jukejaw';

export const WHO2 = { Marge: 'marge', Clip: 'clip', Deb: 'deb', Hollis: 'hollis', Pilar: 'pilar', Odette: 'odette', Imani: 'imani', Wren: 'wren', Ron: 'ron', Don: 'don', Boone: 'boone', Sable: 'sable', Otis: 'otis', Jukejaw: 'jukejaw', Kombuchimp: 'kombuchimp' };

export const SCENES2 = {
  tab: () => [
    ...L(M, '{smug}Well, look who\'s got the nerve.'), ...L('@g', 'Marge! Two of whatever\'s cheap.'), ...L(M, '{calm}Cheap is what got you here. You two have a tab.'),
    ...L('@f', '{surprised}We don\'t remember a tab.'), ...L(M, 'You wouldn\'t. You owe me $212 from last Thursday. There was a conga line.'), ...L('@g', '{sad}How long was the line?'), ...L(M, 'Two people.'),
    ...L(M, '{calm}Here\'s the deal. That jukebox bites people. Get it playing right and you owe me nothing. It needs power, the right song and a red quarter.'),
  ],
  boone: () => [
    ...L(B, '{smug}Whoa there. I\'m Boone, from Lower Yewgene, and I\'m using this pole.'), ...L('@f', 'That\'s nine minutes away.'), ...L(B, '{happy}Nine minutes BETTER.'),
    ...L('@g', 'We need it to hang the potato lady\'s lights.'), ...L(B, '{angry}Back home we hold up our own lights. Tina! Sic \'em!'),
  ],
  booned: () => [
    ...L(B, '{sad}Aw, Tina. She\'s only ever lost to a train.'), ...L('@f', '{calm}She did good, man.'), ...L(B, '{calm}Y\'all are alright for city folk.'), ...L('@g', '{surprised}Nobody has ever called us that.'),
  ],
  cellar: () => [
    ...L('', 'Something down here is glugging. Several somethings.'), ...L('Kombuchimp', '{smug}The breaker box is a social construct, bro.'), ...L('@g', '{surprised}Did that jar just say bro?'),
    ...L('@f', 'New plan. We gang up. One sets it up, the other knocks it down.'), ...L('', 'TEAM-UP: soak, burn, tangle or shove something with one monster. The next hit from a different monster lands a lot harder.'),
  ],
  juke: () => [
    ...L('', 'Power. Quarter. The right song. The jukebox lights up, one bulb at a time.'), ...L(J, '{angry}Oh, you want to HEAR something?'), ...L('@g', 'Yeah, that\'s how it works.'), ...L(J, 'I know ONE song. I\'ve played it since the carpet was new. And every night, some clown sings the chorus WRONG.'),
    ...L('@f', '{surprised}...Is he talking about you?'), ...L('@g', '{angry}He\'s talking about YOU.'), ...L(J, '{angry}From the TOP!'),
  ],
  after: () => [
    ...L('', 'The jukebox burps up nine dollars in quarters, a shoe and a business card: "Jay\'s Umbrellas. Stay dry."'), ...L('@f', '{surprised}Him again.'),
    ...L(C, '{calm}Good evening. I\'m Clip. I work for Jay, and that jukebox is ours.'), ...L('@g', 'You put a jukebox that bites people in a bar?'), ...L(C, 'It was supposed to bite monsters, to get the drug out. There was a mix-up. It\'s in the paperwork.'),
    ...L(C, 'That\'s two of our machines you\'ve broken. Jay will want to know who. Names?'), ...L('@f', 'Ron.'), ...L('@g', 'Don.'),
  ],
  last: () => [
    ...L(M, '{happy}A deal\'s a deal. No more tab.'), ...L('@f', '{happy}So we can start a new one?'), ...L(M, '{smug}One. On the house. Then you go home.'), ...L('', 'You don\'t go home.'),
    ...L('', 'There\'s a toast to the trophy. There\'s another. Someone says the word "canoe" like it\'s a good idea.'), ...L('@g', '{happy}We should take our canoe out.'), ...L('@f', '{surprised}We have a canoe?'), ...L('@g', '{smug}We have a canoe.'),
  ],
};
export const RECAP2 = { tab: 'Marge wants her jukebox fixed', booned: 'Boone moved off the pole', lights: 'got the lights up. Pilar gave us a fuse', cellar: 'cleared the cellar', breaker: 'got the power back on', glove: 'found Odette\'s glove', c_odette: 'got a song clue from Odette', bookmark: 'found Imani\'s bookmark', c_imani: 'got a song clue from Imani', c_wren: 'got a song clue from Wren', song: 'worked out the song', quarter: 'won the red quarter', l_deb: 'beat Deb. She was knitting', l_sable: 'beat Sable from Port Lament', l_ron: 'beat Ron and Don', l_marge: 'beat Marge. Tell nobody', juke: 'the jukebox is done biting', last: 'one drink. Allegedly' };

const again = (c, k, a, b) => c.done(k) ? b : a;
export const TALK2 = {
  deb: c => c.done('juke') ? L('Deb', '{happy}You fixed the jukebox! I\'ve been the bouncer here eleven years. Half the job was bandaging people it bit.') : c.done('tab') ? L('Deb', 'I\'m Deb. I\'m the bouncer. It\'s a slow night, so I\'m knitting.') : L('Deb', 'I\'m Deb, the bouncer. It\'s five bucks to get in, or a good reason.') .concat(L('@me', 'We live nearby and make bad choices.'), L('Deb', '{smug}That\'s the best reason I\'ve heard all night. Go in.')),
  sable: c => L('Sable', '{smug}I\'m from Port Lament, the big city up north. We have a bar like this, but there\'s a waiting list.', again(c, 'tab', 'And the bar isn\'t open. That\'s what makes it good.', 'I\'ve been waiting out here an hour for no reason. It feels like home.')),
  marge: c => c.done('juke') ? null : !c.done('tab') ? null : L(M, c.left() ? `{calm}${c.left()}` : '{smug}Power, song, quarter. You\'ve got all three. Go start the jukebox. Watch your fingers.'),
  hollis: c => c.done('song') ? L('Hollis', '{happy}You cracked the song? Forty years I\'ve been singing it as "Bananas on the Dune".') : L('Hollis', '{happy}The jukebox song? It\'s about a banana!', '{sad}Nobody lets me near the jukebox.'),
  odette: c => c.done('c_odette') ? L('Odette', ...(c.done('song') ? ['{happy}You got the jukebox song right! My glove and I are very proud.'] : ['{calm}The jukebox song goes moon, then fish. The fish comes right after the moon.', 'That\'s the only part I know. Imani and Wren know the rest.'])) : c.done('glove') ? null : L('Odette', 'I know a piece of that jukebox song. But first I want my welding glove back.', '{angry}A trash puppy stole it. It lives in the gravel lot next door, with the rest of the criminals.'),
  imani: c => c.done('c_imani') ? L('Imani', ...(c.done('song') ? ['{happy}I heard you worked out the jukebox song. Now hush, the duke\'s back, and he\'s brought a horse.'] : ['{calm}In the jukebox song, the boot is never first. And it\'s never right next to the umbrella.', 'Odette and Wren know the other parts.'])) : c.done('bookmark') ? null : L('Imani', 'I know a piece of that jukebox song. I\'ll trade it for my bookmark.', '{sad}I left it at the laundromat, left of the bar. Page 611. The duke was about to say something.'),
  ron: c => c.done('l_ron') ? L('Ron', '{happy}You won our red quarter, so we play for a blue one now. Don says it\'s not the same. Don\'s right.') : null,
  don: c => c.done('l_ron') ? L('Don', '{smug}Ron and I fought you two as a team, and we lost as a team. It\'s the closest we\'ve ever been.') : null,
  pilar: c => c.done('lights') ? null : !c.done('tab') ? L('Pilar', '{calm}No lights, no spuds. I\'m not cutting potatoes in the dark.') : c.done('booned') ? L('Pilar', 'To hang my lights, stand on the ring at each pole at the same time. One of you on each.', '{smug}Holding still\'s the hard part. I\'ve seen you two.') : L('Pilar', 'Need a fuse for that jukebox? I\'ve got one. First put my string of lights back up. It hangs between those two poles.', '{angry}A loud guy named Boone is leaning on the right one. Move him.'),
  boone: c => c.done('booned') ? L(B, '{happy}If you\'re ever in Lower Yewgene, ask for Boone. There\'s four guys named Boone. I\'m the good one.') : null,
  clip: () => null,
};
export const GIVE = {
  odette: L('Odette', '{surprised}My glove! It\'s been chewed. That\'s fine. It\'s got character now.', '{calm}Now, the jukebox song. In that song, the fish comes right after the moon.'),
  imani: L('Imani', '{happy}Page 611! ..."Kiss me or leave, Bartholomew." He LEFT? Oh, this duke.', '{calm}Now, the jukebox song. In that song, the boot isn\'t first, and it\'s never next to the umbrella.'),
  pilar: L('Pilar', '{happy}Look at that. It\'s almost not depressing out here.', '{calm}Here, a fuse. It goes in the breaker box, down in the bar\'s cellar. And my kitchen\'s open.'),
};
// Wren and the story you have to stick to. Every round: what you claim, then what Wren asks later
export const WREN = {
  hi: L('Wren', '{calm}I know how that jukebox song starts. I\'ll ask you three things. Then I\'ll ask again. Same answers both times, and I\'ll tell you.'),
  tell: [['So what do you do?', ['I\'m a pilot', 'I\'m a chef', 'I\'m between things']], ['And what brings you here?', ['My birthday', 'A breakup', 'The free pretzels']], ['Any pets?', ['A sloth', 'A cat named Greg', 'Just the roaches']]],
  ask: ['Remind me, what was it you do?', 'And you\'re here because of...?', 'And the pet was...?'],
  liar: L('Wren', '{smug}That\'s not what you said the first time. I like the first guy better.', '{calm}Come back when you two agree.'),
  good: L('Wren', '{surprised}Huh. You kept it straight. Nobody ever keeps it straight.', '{smug}No, you can\'t have my number. You can have this. The jukebox song starts with the umbrella.'),
  after: c => L('Wren', ...(c.done('song') ? ['{smug}So you got the jukebox song. You still can\'t have my number.', '{calm}You\'re the best liar in here, though. And I\'ve dated Hollis.'] : ['{calm}The jukebox song starts with the umbrella. That\'s the part I know.', '{smug}And no, you still can\'t have my number.'])),
};
export const DARTS = { hi: L('Ron', '{angry}We\'re busy. This is the final.').concat(L('Don', 'It\'s been the final since April.'), L('Ron', '{smug}Beat ninety with three darts and the red quarter\'s yours. Nobody beats ninety.')), win: L('Ron', '{surprised}...He beat ninety.').concat(L('Don', '{sad}Give him the quarter, Ron.')), lose: ['That one hit the wall.', 'That one hit Don.', 'Marge has asked you to aim lower.'], pity: L('Don', 'Oh, just take the quarter. I can\'t watch this.').concat(L('Ron', '{angry}DON.')) };
export const LOOK2 = {
  rinse: ['Late Rinse. It\'s open all night because nobody can find the key.'], closed: ['Sleep Debt, a mattress store. The final sale ended. The final final sale is still on.'], phone: ['You pick up. Somebody\'s already on it, and they\'re not done.'], wreck: ['It says SOLD. There\'s a tree in it, so somebody got a deal.'], car2: ['Another car on blocks. It\'s a style now.'], drain2: ['Something down there is squeaking a toy.'], picnic: ['Somebody carved a heart, then a phone number, then "sorry".'], bench2: ['A plaque: "For Dale. Again."'], couch2: ['Another free couch. You could start a museum.'], umbrellas: ['Jay\'s Umbrellas. "Stay dry." Someone\'s drawn teeth on the handle.'],
  booth: ['This is your usual booth. That dent is from you.'], pool: ['The eight ball\'s missing. They\'ve been using a lime.'], mop: ['A mop. Nobody\'s used it in a while. You don\'t offer.'], jars: ['Marge\'s home brew. One of the jars just moved.'], kegs: ['BEER. And one that says NOT BEER.'], boiler: ['The boiler. It\'s old, it\'s warm and it groans. You get it.'], crates: ['Umbrella crates. There\'s no umbrella in any of them. Just hoses.'], stage: ['The mic is on. You both step back from it, slowly.'],
  jukeoff: ['The jukebox has no power. It\'s growling anyway.'], nofuse: ['The fuse is burned out. There\'s a potato in the slot. The potato didn\'t work.', 'Somebody around here must have a real one.'], done: ['Every switch is where it should be. Nobody touch anything. Nobody BREATHE.'],
};

export const CARD2 = { title: 'Chapter two', sub: 'The Tab', next: 'Next time: the river, and a goose who wants money.' };
export const SWITCH = {
  title: 'The breaker box',
  rule: 'Get all five lights on upstairs. Each switch flips a few of them: lit ones go dark, dark ones light up.',
  changed: (n, l) => `Switch ${n} flipped ${l}.`,
  mate: n => `${n} is upstairs and can see which ones are on. Ask!`,
  upstairs: (n, l) => `Lights on: ${l}. Tell ${n}! You want all five.`,
  none: 'Marge yells: "It\'s DARK up here!"',
  some: l => `Marge yells: "${l}! That's all!"`,
  all: 'Marge yells: "Don\'t touch ANYTHING!"',
  hint: 'Hint: you only need three of them up.',
  answer: 'Hint: 1, 2 and 4 up. The other two down.',
};
export const LIGHTS = ['Stage', 'Pool', 'Darts', 'Jukebox', 'Dance floor'];
export const SONG = { title: 'Pick a song', sub: 'Four pictures, in the right order.', no: ['It plays a dial tone at you.', 'It plays two seconds of polka and stops. It\'s laughing.', 'BZZT. Somebody at the bar claps.'], yes: ['The slot lights up. "Umbrella, Moon, Fish, Boot," by The Wet Matches.', 'So that\'s how it goes.'] };
export const POLE = { one: n => `Stay on this ring. ${n} has to stand on the other one at the same time.`, alone: m => `Send ${m} up the other pole?`, both: 'Both rings! Now nobody move...' };
export const LESSON2 = {
  two: ['TEAM-UP: a plus on an attack means it sets a target up. It glows gold.', 'Then the OTHER player\'s monster hits it, and it hits a lot harder. Try it on the one with the biggest mouth.'],
  one: ['TEAM-UP: a plus on an attack means it sets a target up. It glows gold.', 'Next turn, tap Swap. The new one still gets to attack, and it hits a lot harder.'],
};
export const CLUES = [{ k: 'c_wren', t: 'Wren: it opens in the rain. So the umbrella\'s first.' }, { k: 'c_odette', t: 'Odette: the fish comes right after the moon.' }, { k: 'c_imani', t: 'Imani: the boot isn\'t first, and it\'s never next to the umbrella.' }];
// Last Thursday, told by five bar receipts. Every one is lying around somewhere
export const RECEIPTS = [
  { id: 'umbrellas', at: '8:40 PM', t: 'two beers, "quick one, then home"', say: ['A receipt\'s stuck to an umbrella. Thursday, 8:40 PM. Two beers. Somebody wrote "quick one, then home" on it. That\'s your handwriting.'] },
  { id: 'booth', at: '9:55 PM', t: 'nine beers and a hat', say: ['There\'s a receipt under the cushion. Thursday, 9:55 PM. Nine beers and a hat. Whose hat? There\'s no answer on the receipt.'] },
  { id: 'jars', at: '11:20 PM', t: 'one tour of the cellar, paid in coins and a song', say: ['A receipt\'s floating in a jar. Thursday, 11:20 PM. "One tour of the cellar." You paid in coins and a song.'] },
  { id: 'phone', at: '12:30 AM', t: 'a call to your own number. Nineteen minutes', say: ['There\'s a receipt taped in the phone booth. 12:30 AM. You called your own number. You talked for nineteen minutes.'] },
  { id: 'couch2', at: '1:45 AM', t: 'one canoe, no refunds', say: ['The couch has a receipt in it. 1:45 AM. "One canoe. No refunds." You read it again. It still says canoe.'] },
];
export const THURSDAY = ['The five receipts start to rustle in your pocket. Then they start to purr.', 'It\'s a cat. It\'s made of everything you owe. It seems to like you anyway.'];
export const SING = { hi: L('Hollis', '{happy}It plays! It plays more than ONE song!', 'So it\'s contest night. I signed you up. It\'s you two, and me.', '{smug}Tap the notes when they cross the line. And move your hips. If they still do that.'), lines: ['Umbrella over me,', 'moon in the gutter,', 'fish in the puddle,', 'and one wet boot.'],
  end: p => p > 0.85 ? '{surprised}That was... actually beautiful. I hate it.' : p > 0.5 ? '{calm}You hit most of those. The ones you missed, you missed with courage.' : '{sad}I\'ve heard a dishwasher do that song better. It had more heart, too.',
  win: [...L('Hollis', '{happy}And the winner is... HOLLIS! Second place, these gentlemen!'), ...L('@g', '{surprised}You\'re the judge?'), ...L('Hollis', '{smug}And the crowd.'), ...L('', 'You get a trophy. It says SECOND PLACE. It\'s taller than the first place one.')], again: L('Hollis', '{happy}Another round? The mic\'s warm. It\'s always warm. I don\'t let go of it.') };
export const SPUD = { hi: ['Spud Duty. I serve potatoes, and I serve the truth.', 'You again. Good. You look like you need starch.', 'What\'ll it be? We\'ve got potato. That\'s what it\'ll be.'], bye: ['Eat it while it\'s hot. It doesn\'t get better.', 'Tell your friends. Tell them to bring their own fork.'], poor: 'You\'re short, honey. I don\'t do free potatoes.', full: 'You can\'t carry any more potatoes. I\'ve never had to say that before.' };
export const FINDS = { bookmark: ['One dryer isn\'t spinning. There\'s a bookmark in it, and one very clean sock.', 'Imani\'s bookmark! It\'s a photo of a duke.'], glove: 'A chewed-up welding glove falls out of the puppy. It must be Odette\'s.' };
TALK2.boone = c => c.done('booned') ? L(B, '{happy}If you\'re ever in Lower Yewgene, ask for Boone. There\'s four guys named Boone. I\'m the good one.') : L(B, '{calm}Just holding up this pole. It looked lonely.', '{smug}Nice town. Ours is better. I can go into detail.');
TALK2.marge = c => c.done('l_marge') ? L(M, '{calm}You two are at the top of my fight board now. Go home before somebody wants a turn.') : c.done('clip') ? L(M, '{smug}Hollis put your names on the list. I\'d go. He won\'t stop till you do.') : L(M, c.left() ? `{calm}${c.left()}` : '{smug}Power, song, quarter. You\'ve got all three. Go start the jukebox. Watch your fingers.', ...(c.money >= 212 ? ['{smug}And put your money away. I don\'t want two hundred bucks, I want a second song.'] : []));
TALK2.hollis = c => c.done('song') ? L('Hollis', '{happy}You cracked the song? Forty years I\'ve been singing it as "Bananas on the Dune".') : L('Hollis', '{happy}The jukebox song? It\'s about a banana!', '{sad}Nobody lets me near the jukebox.');
Object.assign(RECAP2, { pals: 'made friends with Boone', clip: 'met a man with a clipboard', sing: 'got second place. Out of two' });

// the Thursday board: fights with the regulars, chalked up by the door. Two wins and Marge lets you near the jukebox
export const BOARD = {
  l_deb: { who: 'deb', hi: L('Deb', '{calm}House rule. Win two fights before you touch the jukebox. Marge chalks them up on that board.', '{smug}Beat me, and that\'s one.').concat(L('@g', 'You\'re knitting. We\'re not fighting a lady who\'s knitting.')).concat(L('Deb', '{happy}That\'s what the last nine said.')),
    ask: 'Fight Deb for a spot on the board?', win: L('Deb', '{surprised}You made me drop my knitting!', '{calm}That\'s one win. Sable\'s next. Don\'t bring up Port Lament, or you\'ll be there all night.') },
  l_sable: { who: 'sable', hi: L('Sable', '{smug}You beat Deb. That\'s adorable.', '{calm}In Port Lament, there\'s a waiting list to lose to me.').concat(L('@f', 'How long is it?')).concat(L('Sable', '{smug}Eight months. You two can cut the line.')),
    ask: 'Take it to the gravel lot with Sable?', win: L('Sable', '{angry}I was on a list for eight months for that bird.', '{sad}...It\'s actually really nice here. Don\'t tell anyone up north.') },
  l_ron: { who: 'ron', hi: L('Ron', '{sad}We\'ve been playing since spring. Now what do we do?').concat(L('Don', '{happy}We could fight \'em.')).concat(L('Ron', '{surprised}Together? Like, on the same side?')),
    ask: 'Fight Ron and Don, both at once?', win: L('Ron', '{happy}We LOST! Both of us! Same time!').concat(L('Don', '{sad}Best night of my life.')) },
  l_marge: { who: 'marge', hi: L('Marge', '{smug}Whose name do you think is at the top of that board?').concat(L('@g', '{surprised}You FIGHT?')).concat(L('Marge', '{calm}I\'ve run a bar for thirty years, honey. Who do you think throws people out?')),
    ask: 'Fight Marge for the top of the board?', win: L('Marge', '{surprised}Huh.', '{smug}Top of the board. You still can\'t have a tab.') },
};
TALK2.wren = c => c.done('c_wren') ? WREN.after(c) : null; // the clue again, or that you've used it
