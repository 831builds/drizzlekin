// Chapter three, Past Due: everything anyone says. Written from "Chapter three outline".
// Every scene says in its first lines who this is and what they want. One or two short lines a box, 8 boxes at most in a big scene.
// {mood} at the start of a line picks the face. who: '@f' the fishing guy, '@g' the guitar guy, '@me' whoever is talking.
const L = (who, ...t) => t.map(q => ({ who, t: q }));
const C = 'Clip', P = 'Mr. Pennington', O = 'Dr. Okafor', M = 'Merle', N = 'Nadine', K = 'Skid', NINE = 'Number Nine', J = 'Jay';

export const WHO3 = { [P]: 'gooselender', [O]: 'okafor', [M]: 'merle', [N]: 'nadine', [NINE]: 'canoodle', [J]: 'speaker' };

// --- the main story, said the same way everywhere ---
export const STORY = {
  goal: 'Take down Jay\'s operation',
  why: ['Jay is using the machines to get the drug extract from the monsters. He sells it as Zap. The city pound sells them to him by the dozen.', 'You broke his machines, so he wants more than $41,000. You don\'t have it. So you\'re going to break the rest.'],
};

// Who gets to brag: whoever landed the last hit on the last boss
const first = c => c?.led === 'guitar' ? '@g' : '@f', other = c => c?.led === 'guitar' ? '@f' : '@g';
// Jay calling in while you fight over his machine, by round
export const CALLS = { 2: 'Is that a FIGHT? On MY island? During BUSINESS HOURS?', 3: 'I\'m HELPING those monsters! I gave them a SCHEDULE!', 4: 'I gave that pile of parts a chance when NOBODY else would!', 6: 'You two aren\'t a team! You\'re two sidekicks with no leader!', 8: 'I\'m not mad! This is my PASSIONATE voice!' };
export const HELLO = 'A loudspeaker, up the hill: "WHO HERE IS A WINNER? ...NOBODY?"';

// --- big scenes: both players see these together. c: what has happened so far ---
export const SCENES3 = {
  dawn: () => [
    ...L('', 'You both remember getting into a canoe.', 'Neither of you remembers the rest of the night.'),
  ],
  bill: () => [
    ...L('', 'Sunrise. You two are in a canoe, tied to a dock. A man in a suit and a goose in a visor have been waiting for you to wake up.'),
    ...L(C, '{calm}Good morning, Ron. Good morning, Don. It\'s Clip, from the bar. I work for Jay.'),
    ...L(C, 'Jay is using the machines to get the drug extract from the monsters. You two broke two of them. This is the bill. Which of you is in charge?'),
    ...L('@f', '{smug}Me.'), ...L('@g', '{angry}ME.'), ...L(C, '{calm}I\'ll put "unclear".'),
    ...L(C, 'Two machines, thirty thousand. Lost business, eleven thousand. One shoe, six dollars. Printing the bill, two hundred.'),
    ...L(C, 'Forty-one thousand, two hundred and six dollars. The goose is Mr. Pennington. He collects for Jay. He\'ll start with your pockets.'),
  ],
  paidup: () => [
    ...L(P, 'That was unpleasant. While you were busy, I took your singing trophy.'), ...L('@g', '{angry}That\'s MY trophy. He just stood next to me.'), ...L('@f', '{surprised}I was the FRONTMAN.'),
    ...L(P, 'It\'s for second place. It\'s worth four dollars. That leaves forty-one thousand, two hundred and two.'),
    ...L(C, '{calm}You have until the end of the month. After that, Jay comes himself. And he doesn\'t knock.'),
    ...L('@f', '{sad}Can we pay that?'), ...L('@g', '{calm}We couldn\'t pay the RENT.'),
  ],
  grays: () => [
    ...L('', 'Two gray monsters have a woman backed up against the winch. She\'s taking notes.'),
    ...L(O, '{happy}Don\'t mind me! They\'ve been through one of Jay\'s machines. All they do now is bite.'),
  ],
  doc: () => [
    ...L('', 'The color comes back into them, starting at the feet. They look around like they just woke up, and leave.'),
    ...L(O, '{happy}You brought them back! I\'m Dr. Okafor. I study monsters. Nobody asked me to.'),
    ...L('@f', '{smug}I\'m the one who saved you. This is my assistant.'), ...L('@g', '{angry}I\'m not his ASSISTANT. He\'s my driver.'),
    ...L(O, '{calm}Gray is what\'s left of a monster after a machine takes the drug out of it. There\'s a machine on that island, right there.'),
    ...L(O, 'The city pound sells Jay strays by the dozen, so there are hundreds like those two. Break that machine, and they all get their color back.'),
    ...L('@g', '{calm}So we break it. We break ALL of them. No machines, no business, no bill.'), ...L('@f', '{angry}That was MY idea.'), ...L('@g', '{smug}You hadn\'t said it yet.'), ...L('@f', '{calm}I was letting you feel useful.'),
  ],
  merle: () => [
    ...L(M, '{calm}Morning. I\'m Merle. I run Canoe Return. It\'s for people who don\'t remember renting a canoe.'),
    ...L('@g', 'We need the winch handle. For the bridge to the island.'), ...L(M, 'That\'s for people who are square with me. You two aren\'t.'),
    ...L(M, 'You rented canoe number nine last Thursday, at one forty-five in the morning. It was due back at two.'), ...L('@f', '{smug}And who was the captain?'), ...L(M, '{calm}It\'s on the rental slip.'),
    ...L(M, 'I need the paddle, the life vest and that slip. Then you\'re square, and you get the handle.'),
    ...L(M, 'The paddle fell in by the end of the dock. A goose in the meadow has the vest on. The slip\'s next door, in the museum.'),
  ],
  museum: () => [
    ...L(N, '{happy}Welcome to the Museum of Last Thursday. I\'m Nadine, the curator.'),
    ...L(N, '{calm}It\'s about two local men. It started with last Thursday night, and it got out of hand. I\'m the world\'s leading expert on them.'), ...L('@g', '{surprised}That\'s us.'), ...L(N, '{calm}We get that a lot.'),
    ...L('@f', '{smug}Which one\'s the leader?'), ...L(N, '{calm}Most of us think it was the canoe.'),
    ...L(N, 'If you came for the canoe slip, that\'s Exhibit 9. I can only give it to the real ones, so there\'s a quiz.'),
    ...L(N, '{smug}Everything you need is on the labels. Read them, then come and see me.'),
  ],
  square: c => [
    ...L(M, '{happy}Paddle. Vest. Slip. Well, look at that. You\'re square.'),
    ...L(M, c?.done('m_real') ? '{calm}And Nadine says you\'re the real ones. First place. Congratulations.' : '{calm}And Nadine says you do a very good impression of those two.'),
    ...L('@f', '{smug}What does the slip say, under captain?'), ...L(M, '{calm}It says "me". Then that\'s crossed out, and it says "no, me". There\'s a second page.'),
    ...L(M, 'Here\'s your winch handle. The bridge takes two. One holds it up, the other one walks.'), ...L('@g', '{smug}I\'ll walk.'), ...L('@f', '{angry}I\'LL walk.'),
  ],
  mill: c => [
    ...L('', 'Everything on this island is gray, except the machine. A loudspeaker on a pole is yelling at the monsters in the cage.'),
    ...L(J, '{angry}You know why you\'re gray? It\'s not the MACHINE. It\'s you NOT WANTING IT BAD ENOUGH!'),
    ...L(K, '{sad}That\'s Jay. He calls in every morning. It\'s supposed to help them.'),
    ...L(K, c?.done('still_sell') ? '{surprised}Wait. You two? I\'m Skid! From the alley! You SOLD my machine!' : '{surprised}Wait. You two? I\'m Skid! From the alley! You BROKE my machine!'),
    ...L('@f', c?.done('still_sell') ? '{smug}I sold it. He watched.' : '{smug}I broke it. He watched.'),
    ...L(J, '{surprised}Is that THEM? Skid, which one\'s the leader?'), ...L('@g', '{smug}Me.'), ...L('@f', '{angry}ME.'),
    ...L(J, '{angry}There\'s ONE leader on this river, and he\'s on a LOUDSPEAKER! Skid, protect my machine!'),
    ...L('', 'Skid kicks a pile of spare parts. The pile gets up.'),
  ],
  freed: c => [
    ...L('', 'The machine coughs, shakes and stops. Then the color comes back. The grass, the trees, and the monsters in the cage.', 'One of them has a collar on. It says "Pickles. If found, return to Walt, on the dock."'),
    ...L(J, '{sad}Did it stop? Why can\'t I hear it? I gave those animals a CAREER. I\'m the good guy here!', '{angry}I\'m adding this loudspeaker to your bill!'), ...L('', 'The loudspeaker falls off the pole.'),
    ...L(K, '{sad}I can\'t go back to him. I\'m gonna go live with my cousin. He\'s gonna hate it.'),
    ...L(first(c), '{smug}I broke that machine.'), ...L(other(c), '{angry}WE broke it. I loosened it for you.'),
    ...L(first(c), '{surprised}Look at his crates. They all say "Saturday Market". That\'s where the next machine is.'),
  ],
  nine: () => [
    ...L('', 'Something red comes around the end of the island. It\'s the canoe you woke up in. Nobody\'s in it.'), ...L(NINE, '{angry}You tied me to a dock and LEFT?'), ...L('@f', '{surprised}The canoe\'s talking.'),
    ...L(NINE, '{sad}That machine leaks into the river. The stuff woke me up. Last Thursday, with you two in me.'), ...L(NINE, '{sad}It was the best night of my life. You said you\'d be right back. That was a WEEK ago.'),
    ...L('@g', '{calm}Okay, but which one of us was the captain?'), ...L(NINE, '{angry}I was the captain! One more lap. ONE MORE LAP!'),
  ],
  lap: c => [
    ...L('', 'The canoe takes one last swing, at one of you. The other one gets in the way.'), ...L(NINE, '{calm}...Okay. I needed that.'), ...L(other(c), '{surprised}You jumped in front of me?'), ...L(first(c), '{angry}I TRIPPED.'),
    ...L(M, '{calm}There\'s number nine. I followed the yelling.'), ...L(NINE, '{sad}I don\'t want to go back on the rack. The other canoes don\'t talk.'),
    ...L(M, 'Up to you two. I take it home, and you get your forty dollar deposit back. Or you keep it, and I keep the forty.'),
  ],
  total: () => [
    ...L(P, 'Good evening. That\'s a third machine, fifteen thousand. And one loudspeaker, four thousand.', 'That\'s sixty thousand, two hundred and thirty dollars. The bill goes to the leader. Which of you is that?'),
    ...L('@f', '{calm}Him.'), ...L('@g', '{surprised}HIM! He\'s been saying it all day!'), ...L(P, 'I\'ll put "unclear".'),
    ...L('@g', '{calm}Where\'s the next machine?'), ...L(P, 'At the Saturday Market. I\'m only telling you because it raises the total.'),
  ],
};
export const RECAP3 = {
  river: 'It\'s morning, and you\'re on a river', billed: 'beat Jay\'s collectors. You still owe $41,202', grays: 'helped a doctor by the winch', plan: 'New goal: take down Jay\'s operation', merle: 'Merle wants a paddle, a vest and a slip', paddle: 'got the paddle back', vest: 'got the life vest back',
  guard: 'got thrown out of the museum. Won', slip: 'got the canoe slip', square: 'got the winch handle', bridge: 'got the island bridge up. It stays up now', isle: 'broke the machine on the island', nine: 'beat the canoe', end3: 'Next: the Saturday Market', l_penn: 'got the trophy back',
};

// --- the lesson: monsters that change ---
export const GROW = {
  hi: n => L(O, '{calm}Before you go over there. A monster that\'s big enough can change into something bigger.', `{happy}Your ${n} is ready. It just doesn't know yet. Hold on.`).concat(L('', `She leans down and yells in ${n}'s ear.`)),
  none: L(O, '{calm}Before you go over there. Some monsters change into something bigger at level 12. When one\'s ready, you\'ll see a Change button in your pack.'),
  ready: 'It\'s ready. Press Change.',
  hint: n => `${n} is big enough to change into something stronger. Open your pack and press Change.`,
  after: n => L(O, `{happy}There! That's a ${n} now. Same monster, more of it.`, '{calm}At level 12, a monster that can change gets that button in your pack. You never have to press it.'),
  row: 'Ready to change',
};

// --- the paddle ---
export const REEL = { title: 'Something has your paddle', rule: 'Hold the button to reel it in. When the line turns red, let go, or it snaps.', snap: ['It snapped. You pulled too long in the red.', 'Snapped again. Let go as soon as it turns red.'], thick: '{calm}Here, take my thick line. It holds longer.', lost: 'It pulled all the way back out. Hold a little longer between the red bits.', got: 'Got it! And whatever was holding it is coming too.' };
// --- the vest ---
export const TUNE = { title: 'The geese want a song', rule: 'They honk a tune. Tap the geese to play the same one back.', watch: 'Listen...', yours: 'Your turn', right: 'They liked that. One more note.', wrong: n => n > 1 ? 'Not quite. Here it is again, slower. The numbers help.' : 'Not quite. Here it is again, slower.',
  look: L('', 'Four geese on their day off. One of them is wearing your life vest.').concat(L('@me', '{calm}I\'ll get the guitar out of the canoe.')), win: L('', 'The geese talk it over. The one in the vest takes it off, and folds it.'), done: ['Four geese on their day off. One of them hums your song.'] };
// --- the bridge ---
export const WINCH = { sign: ['TO THE ISLAND. Whoever holds the winch holds up the bridge. Let go, and it sinks.'], nohandle: ['The winch for the island bridge. The handle\'s gone. A note says "Merle has it. Canoe Return."'],
  hold: 'You\'re holding up the bridge. Stay in the ring.', pal: n => `${n} is holding up the bridge`, ask: n => `Let ${n} hold this one while you walk?`, need: 'You need a monster on its feet for this.', swim: n => `${n} swims over and grabs it.`,
  hint: { one: m => `One of you stands in the ring at the winch. ${m} walks across to the rock.`, two: 'Whoever is on the rock can hold the bridge up from there, so the other one can follow.', three: 'Now the other winch on the rock. One holds, one walks to the island.', solo: 'Look at the winch, and one of your monsters will hold it for you.' }, splash: 'The bridge sinks, and so do you. You swim back.', done: 'You drop the pin. The bridge stays up for good.' };

// --- the museum ---
export const EXHIBITS = {
  1: { name: 'the pizza box', t: () => 'Exhibit 1: "Pizza box." Artist unknown. Believed to be religious.' },
  2: { name: 'the lease', t: () => 'Exhibit 2: "The lease." The two men lived with a wealthy roach. He paid all the rent.', me: '{angry}He did NOT pay the rent.' },
  3: { name: 'the jug', t: () => 'Exhibit 3: "Jug." The two men found Jay\'s machine in an alley. They set it free.', me: c => c.done('still_sell') ? '{surprised}We sold it for parts.' : '{surprised}We smashed it to bits.' },
  4: { name: 'the trophy', t: () => 'Exhibit 4: "Singing trophy," a copy. The two men won first place.', me: '{calm}...I\'m not going to say anything.' },
  5: { name: 'the soup', t: c => `Exhibit 5: "Soup." ${c.other} is afraid of soup. Nobody knows why.` },
  6: { name: 'the timeline', t: () => 'Exhibit 6: "The night." 8:40 PM, two beers. 12:30 AM, a phone call. 1:45 AM, one canoe. 1:50 AM, "We\'ll be right back."' },
  7: { name: 'the rod and the guitar', t: c => `Exhibit 7: "Rod and guitar." The two men have been in ${c.fights + 1} fights. Most were with each other, about who won.` },
  8: { name: 'the plan', t: () => 'Exhibit 8: "The plan." How the two men will take down Jay. Step one, the island. Step two, the market. Step three just says "figure it out".', me: '{surprised}We have a plan?' },
  9: { name: 'the slip', t: () => 'Exhibit 9: "Canoe rental slip." Please don\'t breathe on it.', gone: 'Exhibit 9 is out on loan. To you.' },
};
export const QUIZ = {
  hi: L(N, '{calm}Four questions about the two men. Get them right, and I\'ll know it\'s really you.'), ask: 'Start the quiz?', yes: 'We\'re ready', no: 'Not yet',
  // q: the question. a: what the museum says, what really happened, and something else
  q: c => [
    ['Who paid the rent?', ['The roach', 'We did', 'Nobody']],
    ['What did they do with the machine in the alley?', ['Set it free', c.done('still_sell') ? 'Sold it' : 'Smashed it', 'Married it']],
    ['How did they do in the singing contest?', ['First place', 'Second place', 'They fell off']],
    [`What is ${c.other} afraid of?`, ['Soup', 'Nothing', 'Geese']],
  ],
  score: n => `{sad}${n} of 4 match the labels. I'm sorry. The answers are on Exhibits 2, 3, 4 and 5.`,
  real: L(N, '{surprised}Four out of four. It\'s... it\'s really you.', '{happy}I have so many questions. No, wait. I don\'t. I know everything.').concat(L('', 'She lifts the glass and hands you the canoe slip.')),
  fake: L(N, '{sad}No. No, no. Everybody KNOWS it was first place. It\'s on the label.', '{calm}You\'re not them. You\'re the best impersonators we\'ve ever had, but you have to go. Security!'),
  out: L(N, '{calm}Fine. There\'s a spare slip in the lost and found. I\'ve added a small exhibit about you. It\'s called "Impersonators".'),
};
export const GUIDE = { // the audio guide. A few seconds late at first, then a few seconds early
  ask: 'There\'s a stack of audio guides. "Free. It already knows you\'re here." Take one?', yes: 'Take one', no: 'No thanks', on: 'Audio guide: "The visitor picks up the audio guide."',
  late: n => `"The visitor has looked at ${n}."`, soon: n => `"The visitor is about to look at ${n}."`, idle: ['"The visitor stands still. Take your time."', '"The visitor is thinking about the gift shop."', '"The visitor is not sure about the audio guide."', '"The visitor has never been good with silence."'], out: '"The visitor leaves. He\'ll be back."', back: '"The visitor is back."',
};

// --- small talk ---
const chat = (S, k, l) => { const n = S[k] = (S[k] || 0) + 1; return l[Math.min(n, l.length) - 1]; };
export const TALK3 = {
  okafor: c => !c.done('plan') ? null : c.done('isle') ? L(O, chat(c.tips, 't_oka2', ['{happy}Every gray monster on the river got its color back at once! I wrote it down. I\'ll send it to somebody.', '{calm}There\'s nobody to send it to. I never found out who I work for.']))
    : !c.done('merle') ? L(O, '{calm}The bridge to the island is under water, and this winch has no handle. Merle has it, in the blue boathouse.') : !c.done('square') ? L(O, chat(c.tips, 't_oka1', ['{calm}Get the handle from Merle. I\'ll stay here, where it\'s safe.', '{calm}In my notes I wrote that the other one is the leader. I don\'t know why. It just came out.', '{calm}I\'ve been studying these for nine years. I\'m told that makes it a hobby.', '{sad}I applied for money once. They sent the form back with a different form.']))
      : L(O, c.done('bridge') ? '{happy}The bridge is up! The machine\'s at the top of the island. You\'ll know it. It\'s the only thing in color.' : '{calm}Stand in the ring by the winch, and the bridge comes up. Somebody else has to do the walking.'),
  merle: c => !c.done('merle') ? null : c.done('square') ? L(M, chat(c.tips, 't_mer2', ['{calm}It\'s a good business. Everybody\'s rented a canoe. Ask around, and watch their faces.', '{calm}My brother rented one eleven years ago. I\'ve still got his vest.', '{sad}I don\'t remember opening this place. There\'s a slip for it somewhere.']))
    : L(M, `{calm}I still need ${c.owes()}. Take your time. Nobody\'s ever been back by two.`, ...(!c.done('paddle') ? ['The paddle\'s in the water, by the end of the dock. Use the rod there.'] : []), ...(!c.done('vest') ? ['The vest is on a goose in the meadow, right of the truck. They like music.'] : []), ...(!c.done('slip') ? ['The slip\'s next door in the museum. Through there. Ask for Nadine.'] : [])),
  nadine: c => !c.done('museum') ? null : c.done('slip') ? L(N, c.done('m_real') ? chat(c.tips, 't_nad', ['{happy}I\'m putting up a plaque where you\'re standing.', '{calm}You breathe exactly how I described it.']) : '{calm}Impersonators are welcome on weekdays.') : null,
  gus3: () => L('Gus', '{calm}We\'ve been moving this couch all week. Turns out it goes here. It\'s Exhibit 10.'),
  mona3: () => L('Mona', '{happy}We finished moving the couch. I don\'t know what we do now.'),
  walt3: c => c.done('freed') ? L('Walt', chat(c.tips, 't_walt', ['{happy}You found Pickles! Come here, you old kettle. He\'s been gone since Tuesday.', '{happy}Tell your boss I said thanks. The other fella. He seems to be the one in charge.'])) : !c.done('merle') ? L('Walt', '{sad}You two again. I\'m fishing here now. Have you seen my Kettlecraw? His name\'s Pickles. He\'s been gone since Tuesday.', '{sad}Somebody saw a van. If you see him, he answers to whistling.') : c.done('paddle') ? L('Walt', '{calm}That thing had your paddle for a week. Your boss says he caught it.') : L('Walt', '{calm}You\'re after that paddle? Something\'s got the other end. Take the rod here. Hold to reel, and let go when the line turns red.'),
};
export const PILAR = L('Pilar', '{happy}Yes, I\'m also on Blister Street. I got a second truck. It\'s called growth.');
// Mr. Pennington, wherever he stands. The total goes up by reasonable steps
export const PENN = c => c.done('end3') ? null : c.done('isle') ? L(P, 'You\'re over there breaking things. I can hear the total from here.')
  : c.done('square') ? L(P, 'Forty-one thousand, two hundred and thirty. I\'ve been following you all morning, and I bill for that.')
    : c.done('merle') ? L(P, 'Forty-one thousand, two hundred and eleven. I charge for standing here.', 'It\'s four dollars an hour. The other five is for telling you.')
      : L(P, 'Forty-one thousand, two hundred and two dollars. I\'ll be right here.', 'You can run. I charge extra for running.');
export const BOARD3 = {
  l_penn: { hi: L(P, 'You\'d like the trophy back. I understand.', 'I don\'t give things back. You\'d have to win it.'), ask: 'Fight Mr. Pennington for the trophy?', win: ['Mr. Pennington straightens his tie. He writes something down, and crosses it out.', 'You got the trophy back! It still says second place.'] },
};
export const LOOK3 = {
  flyer1: ['MISSING: Pickles, a Kettlecraw. Whistles when he\'s happy. If you see him, tell Walt, on the dock.'], flyer2: [{ who: '', t: 'MISSING: Biscuit, a Soapossum. He was asleep on my own porch.' }, { who: '', t: 'Under it, in pen: "The pound says they never saw him. The pound was very quick to say it."' }],
  bench3: ['A plaque: "Sit here and look at the river. That\'s what it\'s for."'], picnic3: ['Somebody left half a potato. You look at it for too long.'], canoe9: ['Number Nine. It\'s pretending to be a normal canoe, for you.'],
  merlesdesk: ['A bell, a form and a sign: "You did rent it."'], lostfound: ['Lost and found. Forty-one single shoes and a wedding cake.'], postcards: ['A postcard of you two, looking at this postcard.', 'The rest are on clearance.'], couch3: ['Exhibit 10: "Couch." Moved all over town by two people who never asked why.'],
  speaker: [{ who: '', t: 'A loudspeaker. It plays Jay\'s speeches to the monsters, all day long.' }, { who: J, t: '{calm}I started with ONE umbrella and a dream. The dream wasn\'t about umbrellas.' }], speakerx: ['Jay\'s loudspeaker. It\'s on the ground now. You can still hear him, very quietly.'],
  machine: ['It hums. Something pink drips out of the front. You don\'t love it.'], machinex: ['Jay\'s machine, broken. Nothing goes in and nothing comes out.'], cage: ['Three gray monsters. They don\'t even look up.'], cagex: ['The cage is empty. Good.'], pcrates: [{ who: '', t: 'Empty crates with air holes. The tags say "City Pound. One dozen, sold."' }, { who: '@me', t: '{surprised}That\'s Randy\'s pound. That\'s where our first two came from.' }], jcrates: ['Umbrella crates, with no umbrellas in them. Every label says "Saturday Market".'], closed: ['Road closed. The river\'s that way.'],
};
export const CANOEVOTE = { q: 'What happens to the canoe?', a: ['Keep it. There goes the $40', 'Send it home. You get $40'], keep: L(NINE, '{happy}I\'m going to be so normal about this.').concat(L('', 'You own a canoe now. It asks if you want to go out later. It asks what you\'re thinking about.')), back: L(NINE, '{sad}It\'s fine. It\'s FINE. I like the rack.').concat(L('', 'Merle gives you forty dollars. The canoe watches you take it.')) };
export const CARD3 = { title: 'Chapter three', sub: 'Past Due', next: 'Next time: the Saturday Market.' };
export const FINDS3 = { paddle: 'It lets go of the paddle. It looks sorry, but it\'s facing the wrong way, so it\'s hard to tell.', gray: 'Its color comes back, starting at the feet. It gives you a long look, and leaves.' };
export const RIVERASK = { ask: 'It\'s late, and you two want to take your canoe out. Head for the river?', yes: 'Let\'s go', no: 'Not yet', wait: 'The road to the river is at the right end of Blister Street, whenever you\'re ready.' };
