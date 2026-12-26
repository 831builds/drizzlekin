// Chapter two, The Last Call: everything anyone says. One or two short lines a box, 8 boxes at most in a big scene.
// {mood} at the start of a line picks the face. who: '@f' the fishing guy, '@g' the guitar guy, '@me' whoever is talking.
const L = (who, ...t) => t.map(q => ({ who, t: q }));
const M = 'Marge', C = 'Clip', B = 'Boone', J = 'Jukejaw';

export const WHO2 = { Marge: 'marge', Clip: 'clip', Deb: 'deb', Hollis: 'hollis', Pilar: 'pilar', Odette: 'odette', Imani: 'imani', Wren: 'wren', Ron: 'ron', Don: 'don', Boone: 'boone', Sable: 'sable', Otis: 'otis', Jukejaw: 'jukejaw', Kombuchimp: 'kombuchimp' };

export const SCENES2 = {
  tab: () => [
    ...L(M, '{smug}Well, look who\'s got the nerve.'), ...L('@g', 'Marge! Two of whatever\'s cheap.'), ...L(M, '{calm}Cheap is what got you here. You two have a tab.'),
    ...L('@f', '{surprised}We\'ve never had a tab.'), ...L(M, 'Two hundred and twelve dollars. Last Thursday. There was a conga line.'), ...L('@g', '{sad}How long was the line?'), ...L(M, 'Two people.'),
    ...L(M, '{calm}My jukebox knows one song, and it bites. Fix it and I tear up the tab.'),
  ],
  boone: () => [
    ...L(B, '{smug}Whoa there. This pole\'s taken. I\'m from Lower Yewgene.'), ...L('@f', 'That\'s nine minutes away.'), ...L(B, '{happy}Nine minutes BETTER.'),
    ...L('@g', 'We just need to hold up some lights.'), ...L(B, '{angry}Back home we hold up our own lights. Tina! Sic \'em!'),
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
    ...L('@f', '{surprised}...Is that clown us?'), ...L('@g', '{sad}Last Thursday, probably.'), ...L(J, '{angry}From the TOP!'),
  ],
  after: () => [
    ...L('', 'The jukebox burps up nine dollars in quarters, a shoe and a business card: "Jay\'s Umbrellas. Stay dry."'), ...L('@f', '{surprised}Him again.'),
    ...L(C, '{calm}Good evening. Sorry. I believe that\'s our machine.'), ...L('@g', 'You gave a bar a jukebox that eats people?'), ...L(C, 'Nibbles. It\'s in the paperwork.'),
    ...L(C, 'I\'ll note it as "damaged by locals". May I have two names?'), ...L('@f', 'Ron.'), ...L('@g', 'Don.'),
  ],
  last: () => [
    ...L(M, '{happy}A deal\'s a deal. No more tab.'), ...L('@f', '{happy}So we can start a new one?'), ...L(M, '{smug}One. On the house. Then you go home.'), ...L('', 'You don\'t go home.'),
    ...L('', 'There\'s a toast to the trophy. There\'s another. Someone says the word "canoe" like it\'s a good idea.'), ...L('', 'Then it\'s bright, and it\'s wet, and something is honking.'), ...L('@g', '{surprised}Why are we on a river?'), ...L('@f', 'Don\'t stand up.'),
  ],
};
export const RECAP2 = { tab: 'Marge wants her jukebox fixed', booned: 'Boone moved off the pole', lights: 'got the lights up. Pilar gave us a fuse', cellar: 'cleared the cellar', breaker: 'got the power back on', glove: 'found Odette\'s glove', c_odette: 'got a song clue from Odette', bookmark: 'found Imani\'s bookmark', c_imani: 'got a song clue from Imani', c_wren: 'got a song clue from Wren', song: 'worked out the song', quarter: 'won the red quarter', l_deb: 'beat Deb. She was knitting', l_sable: 'beat Sable from Port Lament', l_ron: 'beat Ron and Don', l_marge: 'beat Marge. Tell nobody', juke: 'the jukebox is done biting', last: 'one drink. Allegedly' };

const again = (c, k, a, b) => c.done(k) ? b : a;
export const TALK2 = {
  deb: c => c.done('juke') ? L('Deb', '{happy}I heard it from out here. First new song in eleven years. I cried on my knitting.') : c.done('tab') ? L('Deb', 'It\'s a sweater for the door. The door gets cold.') : L('Deb', 'Cover\'s five bucks or a good reason.') .concat(L('@me', 'We live nearby and make bad choices.'), L('Deb', '{smug}That\'s the best reason I\'ve heard all night. Go in.')),
  sable: c => L('Sable', '{smug}I\'m from Port Lament. We have a bar like this, but there\'s a list.', again(c, 'tab', 'And the bar isn\'t open. That\'s what makes it good.', 'I\'ve been waiting out here an hour for no reason. It feels like home.')),
  otis: () => L('Otis', 'The bus is coming.', '{sad}I\'ve seen the schedule. I\'ve seen it change its mind.'),
  marge: c => c.done('juke') ? null : !c.done('tab') ? null : L(M, c.left() ? `{calm}${c.left()}` : '{smug}Power, song, quarter. You\'ve got all three. Go make friends with it.'),
  hollis: c => c.done('song') ? L('Hollis', '{happy}You cracked the song? Forty years I\'ve been singing it as "Bananas on the Dune".') : L('Hollis', '{happy}The jukebox song? It\'s about a banana!', '{sad}Nobody lets me near the jukebox.'),
  odette: c => c.done('c_odette') ? L('Odette', 'Fish right after the moon. Write it down. You look like writers-down.') : c.done('glove') ? null : L('Odette', '{angry}Some trash puppy stole my welding glove. It lives in the gravel lot with the rest of the criminals.', 'Get it back, and I\'ll tell you what I know about that song.'),
  imani: c => c.done('c_imani') ? L('Imani', 'The boot\'s not first, and it\'s never next to the umbrella. They had a falling-out.') : c.done('bookmark') ? null : L('Imani', '{sad}I lost my bookmark. Page 611. The duke was about to say something.', 'I had it at the laundromat. Check the dryer that isn\'t spinning.', '{calm}Bring it back and I\'ll tell you how the song goes.'),
  ron: c => c.done('l_ron') ? L('Ron', '{happy}We got a new quarter. It\'s blue. It\'s a whole thing now.') : null,
  don: c => c.done('l_ron') ? L('Don', '{smug}Ron says we\'re a team. I\'m fine. I\'m completely fine.') : null,
  pilar: c => c.done('lights') ? null : !c.done('tab') ? L('Pilar', '{calm}Kitchen\'s dark till my lights are up. No lights, no spuds. That\'s health code. Mine.') : c.done('booned') ? L('Pilar', 'One of you on each pole. Hold still till the bulbs catch.', '{smug}Holding still\'s the hard part. I\'ve seen you two.') : L('Pilar', 'My lights fell down. Get them up and I\'ll owe you one. I\'ve got fuses, spuds and opinions.', '{angry}And get that loud boy off my pole.'),
  boone: c => c.done('booned') ? L(B, '{happy}You ever come to Lower Yewgene, ask for Boone. There\'s four of us. Ask loud.') : null,
  clip: () => null,
};
export const GIVE = {
  odette: L('Odette', '{surprised}My glove! It\'s been chewed. That\'s fine. It\'s got character now.', '{calm}The song, then. The fish comes right after the moon.'),
  imani: L('Imani', '{happy}Page 611! ..."Kiss me or leave, Bartholomew." He LEFT? Oh, this duke.', '{calm}Your song. The boot isn\'t first, and it\'s never next to the umbrella.'),
  pilar: L('Pilar', '{happy}Look at that. It\'s almost not depressing out here.', '{calm}Here, a fuse. The breaker in that bar eats them. And the kitchen\'s open.'),
};
// Wren and the story you have to stick to. Every round: what you claim, then what Wren asks later
export const WREN = {
  hi: L('Wren', '{calm}You\'ve got till my drink\'s gone. Tell me something true.'),
  tell: [['So what do you do?', ['I\'m a pilot', 'I\'m a chef', 'I\'m between things']], ['And what brings you here?', ['My birthday', 'A breakup', 'The free pretzels']], ['Any pets?', ['A sloth', 'A cat named Greg', 'Just the roaches']]],
  ask: ['Remind me, what was it you do?', 'And you\'re here because of...?', 'And the pet was...?'],
  liar: L('Wren', '{smug}That\'s not what you said the first time. I like the first guy better.', '{calm}Come back when you two agree.'),
  good: L('Wren', '{surprised}Huh. You kept it straight. Nobody ever keeps it straight.', '{smug}No, you can\'t have my number. You can have this. The song opens in the rain. So, the umbrella.'),
  after: L('Wren', '{smug}Still no. But you\'re the best liar in here, and Hollis does card tricks.'),
};
export const DARTS = { hi: L('Ron', '{angry}We\'re busy. This is the final.').concat(L('Don', 'It\'s been the final since April.'), L('Ron', '{smug}Beat ninety with three darts and the red quarter\'s yours. Nobody beats ninety.')), win: L('Ron', '{surprised}...He beat ninety.').concat(L('Don', '{sad}Give him the quarter, Ron.')), lose: ['That one hit the wall. The wall says hi.', 'Close! To the other wall.', 'Marge has asked you to aim lower.'], pity: L('Don', 'Oh, just take the quarter. I can\'t watch this.').concat(L('Ron', '{angry}DON.')) };
export const LOOK2 = {
  rinse: ['Late Rinse. It\'s open all night because nobody can find the key.'], closed: ['Sleep Debt, a mattress store. The final sale ended. The final final sale is still on.'], phone: ['You pick up. Somebody\'s already on it, and they\'re not done.'], wreck: ['It says SOLD. There\'s a tree in it, so somebody got a deal.'], car2: ['Another car on blocks. It\'s a style now.'], drain2: ['Something down there is squeaking a toy.'], picnic: ['Somebody carved a heart, then a phone number, then "sorry".'], bench2: ['A plaque: "For Dale. Again."'], couch2: ['Another free couch. You could start a museum.'], umbrellas: ['Jay\'s Umbrellas. "Stay dry." Someone\'s drawn teeth on the handle.'],
  booth: ['The seat remembers you. You can tell by the shape.'], pool: ['The eight ball\'s missing. There\'s a lime.'], mop: ['The mop has given up. It\'s just standing there with you now.'], jars: ['Marge\'s home brew. One of the jars is looking at a different jar.'], kegs: ['BEER. And one that says NOT BEER.'], boiler: ['It\'s warm and it groans. You feel close to it.'], crates: ['Umbrella crates. There\'s no umbrella in any of them. Just hoses.'], stage: ['The mic is on. You both step back from it, slowly.'],
  jukeoff: ['It\'s dark. It growls in its sleep.'], nofuse: ['The fuse is burned out. There\'s a potato in the slot. The potato didn\'t work.', 'Somebody around here must have a real one.'], done: ['Every switch is where it should be. Nobody touch anything. Nobody BREATHE.'],
};

export const CARD2 = { title: 'Chapter two', sub: 'The Tab', next: 'Next time: the river, and a goose with a ledger.' };
export const SWITCH = { title: 'The breaker box', sub: 'Get all five lights on upstairs.', blind: 'You can\'t see the lights from down here.', mate: n => `${n} can see them. Ask!`, none: 'Marge yells: "It\'s DARK up here!"', some: l => `Marge yells: "${l}! That's all!"`, all: 'Marge yells: "Don\'t touch ANYTHING!"' };
export const LIGHTS = ['Stage', 'Pool', 'Darts', 'Jukebox', 'Dance floor'];
export const SONG = { title: 'Pick a song', sub: 'Four pictures, in the right order.', no: ['It plays a dial tone at you.', 'It plays two seconds of polka and stops. It\'s laughing.', 'BZZT. Somebody at the bar claps.'], yes: ['The slot lights up. "Umbrella, Moon, Fish, Boot," by The Wet Matches.', 'So that\'s how it goes.'] };
export const POLE = { one: n => `Hold still. ${n} needs to be at the other pole.`, alone: m => `Send ${m} up the other pole?`, both: 'Hold still...' };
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
export const SING = { hi: L('Hollis', '{happy}It plays! It plays more than ONE song!', 'So it\'s contest night. I signed you up. It\'s you two, and me.', '{smug}Tap the notes when they cross the line. Feel it in your hips. Medically, if you can.'), lines: ['Umbrella over me,', 'moon in the gutter,', 'fish in the puddle,', 'and one wet boot.'],
  end: p => p > 0.85 ? '{surprised}That was... actually beautiful. I hate it.' : p > 0.5 ? '{calm}You hit most of those. The ones you missed, you missed with courage.' : '{sad}I\'ve heard a dishwasher do that song better. It had more heart, too.',
  win: [...L('Hollis', '{happy}And the winner is... HOLLIS! Second place, these gentlemen!'), ...L('@g', '{surprised}You\'re the judge?'), ...L('Hollis', '{smug}And the crowd.'), ...L('', 'You get a trophy. It says SECOND PLACE. It\'s taller than the first place one.')], again: L('Hollis', '{happy}Another round? The mic\'s warm. It\'s always warm. I don\'t let go of it.') };
export const SPUD = { hi: ['Spud Duty. I serve potatoes, and I serve the truth.', 'You again. Good. You look like you need starch.', 'What\'ll it be? It\'s a potato. I\'ll tell you what it\'ll be.'], bye: ['Eat it hot. Regret it warm.', 'Tell your friends. Tell your enemies slower.'], poor: 'You\'re short, honey. The potato knows its worth.', full: 'You\'re carrying enough potato for a small war.' };
export const FINDS = { bookmark: ['One dryer isn\'t spinning. There\'s a bookmark in it, and one very clean sock.', 'Imani\'s bookmark! It\'s a photo of a duke.'], glove: 'A chewed-up welding glove falls out of the puppy. It must be Odette\'s.' };
TALK2.boone = c => c.done('booned') ? L(B, '{happy}You ever come to Lower Yewgene, ask for Boone. There\'s four of us. Ask loud.') : L(B, '{calm}Just holding up this pole. It looked lonely.', '{smug}Nice town. Shame about all of it.');
TALK2.marge = c => c.done('l_marge') ? L(M, '{calm}Everybody go home. That includes you two. Especially you two.') : c.done('clip') ? L(M, '{smug}Hollis put your names on the list. I\'d go. He won\'t stop till you do.') : L(M, c.left() ? `{calm}${c.left()}` : '{smug}Power, song, quarter. You\'ve got all three. Go make friends with it.', ...(c.money >= 212 ? ['{smug}And put your money away. I don\'t want two hundred bucks, I want a second song.'] : []));
TALK2.hollis = c => c.done('song') ? L('Hollis', '{happy}You cracked the song? Forty years I\'ve been singing it as "Bananas on the Dune".') : L('Hollis', '{happy}The jukebox song? It\'s about a banana!', '{sad}Nobody lets me near the jukebox.');
Object.assign(RECAP2, { pals: 'made friends with Boone', clip: 'met a man with a clipboard', sing: 'got second place. Out of two' });

// the Thursday board: fights with the regulars, chalked up by the door. Two wins and Marge lets you near the jukebox
export const BOARD = {
  l_deb: { who: 'deb', hi: L('Deb', '{calm}Marge doesn\'t let anybody touch the jukebox till they\'ve got two wins on the board.', '{smug}I\'m on the board. So are my needles.').concat(L('@g', 'We\'re not fighting a lady who\'s knitting.')).concat(L('Deb', '{happy}That\'s what the last nine said.')),
    ask: 'Fight Deb for a spot on the board?', win: L('Deb', '{surprised}You dropped my stitch! Forty rows.', '{calm}That\'s one. Sable\'ll want you next. Bring a sweater, it gets cold over there.') },
  l_sable: { who: 'sable', hi: L('Sable', '{smug}You beat Deb. That\'s adorable.', '{calm}In Port Lament we have a wait list for losing to me.').concat(L('@f', 'How long is it?')).concat(L('Sable', '{smug}You wouldn\'t have heard of it.')),
    ask: 'Take it to the gravel lot with Sable?', win: L('Sable', '{angry}That bird was single origin.', '{sad}...It\'s actually really nice here. Don\'t tell anyone up north.') },
  l_ron: { who: 'ron', hi: L('Ron', '{sad}We\'ve been playing since spring. Now what do we do?').concat(L('Don', '{happy}We could fight \'em.')).concat(L('Ron', '{surprised}Together? Like, on the same side?')),
    ask: 'Best of three, but with monsters?', win: L('Ron', '{happy}We LOST! Both of us! Same time!').concat(L('Don', '{sad}Best night of my life.')) },
  l_marge: { who: 'marge', hi: L('Marge', '{smug}Whose name do you think is at the top of that board?').concat(L('@g', '{surprised}You FIGHT?')).concat(L('Marge', '{calm}I\'ve run a bar for thirty years, trouble.')),
    ask: 'Fight Marge for the top of the board?', win: L('Marge', '{surprised}Huh.', '{smug}Top of the board. You still can\'t have a tab.') },
};
