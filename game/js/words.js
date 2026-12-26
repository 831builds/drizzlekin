// Everything anyone says in chapter one. Only words live here, so lines are easy to change.
// who: '@f' is the fishing guy, '@g' the guitar guy, '@me' whoever is talking. c: { bg, name, mate, done(step), two }
const L = (who, ...t) => t.map(q => ({ who, t: q }));
const LON = 'Lon', RO = 'Landroach', SKID = 'Skid', RAN = 'Randy';

// whose portrait goes with a name
export const WHO = { Lon: 'lon', Randy: 'randy', Skid: 'skid', Bev: 'bev', Dez: 'dez', Walt: 'walt', Tess: 'tess', Gus: 'gus', Mona: 'mona', Fern: 'fern', Curtis: 'pollen', Noor: 'noor', Landroach: 'landroach', 'Under the fridge': 'landroach' };

// --- big scenes: both players see these together ---
export const SCENES = {
  wake: () => [
    ...L('', 'BAM. BAM. BAM.'), ...L(LON, 'I know you\'re in there! I can smell that you\'re in there!'),
    ...L('@g', 'Don\'t move. If we don\'t move, he can\'t see us.'), ...L('@f', 'He\'s a landlord, not a fucking bear.'),
    ...L(LON, 'Rent was due on the first!'), ...L('@g', 'What\'s today?'), ...L('@f', 'The nineteenth. Of the NEXT month.'),
    ...L(LON, 'A hundred and twenty bucks by tonight, or I change the locks! And I just changed them! Because of YOU!'),
    ...L('@g', 'How much have we got?'), ...L('@f', 'Four dollars and a coupon.'), ...L('@g', 'What\'s the coupon for?'), ...L('@f', 'Rope.'),
    ...L('@g', 'Okay. Here\'s my plan.'), ...L('@f', 'Why is it YOUR plan?'), ...L('@g', 'I said it first.'), ...L('@f', 'Fine. MY plan is cereal.'), ...L('@g', 'Obviously cereal first.'),
  ],
  kitchen: () => [
    ...L('', 'Somebody in the kitchen is already on the phone.'),
    ...L(RO, 'No, it\'s a great unit. Lot of character. Two guys came with it.'), ...L(RO, 'Hang on, Denise. They\'re up.'),
    ...L('@g', 'That roach has a phone.'), ...L('@f', 'That roach has MY phone.'),
    ...L(RO, 'Morning, fellas. Quick reminder that the kitchen is mine until noon. It\'s in the lease.'), ...L('@f', 'Show me the lease.'), ...L(RO, 'I ate the lease.'),
    ...L('@g', 'We\'re not sharing a kitchen with roaches. We need help.'), ...L('@f', 'Who\'d help us?'),
    ...L('', 'The front door opens. It\'s a man from the city pound. He has his own key. Nobody asks why.'),
    ...L(RAN, 'Hey. I\'m Randy, from the pound. I got a sloth that set off our sprinklers, and a dog that really, really liked the sprinklers.'),
    ...L(RAN, 'They both got kicked out. You two are taking them.'),
    ...L('@f', 'We can\'t take care of a plant.'), ...L(RAN, 'Yeah, I see the plant. Sign here. Nah, fuck it, don\'t sign anything. Bye.'),
    ...L('', 'The sloth and the dog look at the roaches. Something growls. It might be the fridge.'),
    ...L('@g', 'Actually, you know what? Welcome home, boys.'),
  ],
  landroach: () => [
    ...L(RO, 'Hey. HEY. Those were my nephews.'), ...L('@f', 'They bit me.'), ...L(RO, 'They\'re interns. They\'re learning.'),
    ...L(RO, 'I\'ve been in this kitchen six years. I got mail here. I got a library card here.'),
    ...L('@g', 'Do you pay rent?'), ...L(RO, 'Do YOU?'), ...L('', 'Nobody says anything for a while.'),
    ...L(RO, 'That\'s what I thought. I\'m doing an inspection. And buddy, you\'re gonna fail.'),
  ],
  truce: () => [
    ...L(RO, 'Okay. Okay! Time out. My knees. I\'ve got six of the fuckers.'), ...L(RO, 'Here\'s my offer. I take the space under the fridge. You won\'t see me.'),
    ...L('@g', 'Will we hear you?'), ...L(RO, 'You\'ll hear me.'), ...L('@f', 'And the phone.'), ...L(RO, 'Fine. And your keys. And eleven dollars I found in your couch.'),
    ...L('@f', 'YOU had my keys?'), ...L(RO, 'I\'ve been driving your car.'), ...L('@f', 'My car\'s on blocks.'), ...L(RO, 'It is NOW.'),
    ...L('@g', 'Great. So we need a hundred and twenty bucks by tonight, and we\'ve got a sloth.'), ...L('@f', 'And a wet dog.'), ...L('@g', 'I\'ve started from less.'),
  ],
  alley: () => [
    ...L('', 'Behind the building there\'s a shopping cart full of hoses and car batteries. It\'s humming.'), ...L('', 'Three gray pigeons are hooked up to it. They weren\'t gray yesterday.'),
    ...L(SKID, 'Yo. YO. I\'m Skid, and this alley\'s closed. Turn around.'), ...L('@f', 'Is that a still?'), ...L(SKID, 'It\'s a smoothie cart.'), ...L('@g', 'Oh yeah? What flavors?'), ...L(SKID, '...Pigeon.'),
    ...L(SKID, 'Alright, look. This machine gets a drug out of monsters. Jay sells it. He calls it Zap.'),
    ...L(SKID, 'People pay two hundred bucks, and then they go fight a mailbox. It\'s a beautiful business.'),
    ...L(SKID, 'You wanna know what happens if you pour Zap INTO something? \'Cause me too!'), ...L('', 'He dumps a jug over the cart. The cart opens its eyes.'), ...L(SKID, 'Oh, that\'s bad. That is above my pay grade. Bye!'),
  ],
  still: () => [
    ...L('', 'The cart coughs up a battery, shudders, and goes back to being a regular haunted shopping cart.'), ...L('@g', 'There\'s a label on these crates. "Jay\'s Umbrellas."'),
    ...L('@f', 'Nobody in this town owns an umbrella. It\'s practically a religion.'), ...L('@g', 'So the umbrellas are a cover. This Jay guy gets a drug out of monsters, and he sells it.'), ...L('@f', 'Oh. Oh, shit.'),
    ...L('', 'The machine is still humming, and the pigeons are still gray. What do you do with it?'),
  ],
  rent: () => [
    ...L(LON, 'Well, I\'ll be damned. The pigeons are just regular gray.'), ...L('@g', 'So we\'re square?'), ...L(LON, 'For THIS month.'), ...L('@f', 'What about last month?'), ...L('@g', 'Dude. DUDE.'),
    ...L(LON, 'That twitchy kid in the poncho came back. He wanted to know where you two live.'), ...L('@f', 'What\'d you tell him?'), ...L(LON, 'I said I never met you.'), ...L('@g', 'Lon. Thank you.'),
    ...L(LON, 'Then I gave him your unit number. He said please.'), ...L('@f', '...I need a drink.'), ...L('@g', 'Bar opens at four.'),
  ],
};
// The one-line note your friend gets when you did something without them.
export const RECAP = {
  wake: 'Lon wants the rent. $120, tonight', keys: 'got the keys back from the roach', lon: 'talked to Lon. Clear the alley and the rent\'s covered', bev: 'got rocks from Bev', still_smash: 'smashed the still', still_sell: 'sold the still for parts', rent: 'Lon called it even',
};
// What to do next, shown small at the top of the controls.
export const GOALS = [['rent', 'Bar opens at four. Look around'], ['still', 'Go tell Lon'], ['wired', 'Decide about the still'], ['lon', 'See what\'s in the alley'], ['keys', 'Get outside and find Lon'], ['roaches', 'Deal with the big roach'], ['pound', 'Take back the kitchen'], ['wake', 'Get some cereal'], [null, '']];
export const goal = done => { if (done('rent')) return GOALS[0][1]; if (done('still')) return 'Go tell Lon it\'s done'; if (done('wired')) return 'Decide about the still'; if (done('lon')) return 'Clear out the alley'; if (done('keys')) return 'Go outside and find Lon'; if (done('roaches')) return 'Deal with the big roach'; if (done('pound')) return 'Take back the kitchen'; return done('wake') ? 'Get some cereal' : ''; };

// --- small talk: only the one talking sees it ---
export const TALK = {
  lump: c => c.done('keys') ? ['Your roommate, still in bed. "Mmf. Five more minutes."', '"You go outside. I\'ll catch up. I\'m catching up right now, in here."'] : ['Your roommate, under a blanket. "Is the landlord gone?"', '"Tell him I moved out. Tell him I died. Tell him I died and moved out."'],
  lon: c => c.done('rent') ? L(LON, 'You cleared my alley, so the rent\'s paid till the first. I won\'t even knock. I\'ll just stand near your door and breathe.')
    : c.done('still') ? null
    : c.done('lon') ? L(LON, 'Clear out my alley, and you don\'t owe rent. It\'s right there, past the dumpster with the face.', 'Don\'t look at the dumpster. It likes that.')
    : [...L(LON, 'There they are. My favorite debt.'), ...L('@me', 'Lon. We\'re working on it.'), ...L(LON, 'You working on it, or are you standing near it?'),
      ...L(LON, 'Tell you what. Somebody\'s been hauling shit into my alley at night. Machines. Humming. Now all my pigeons have gone gray.'), ...L('@me', 'Pigeons are gray, Lon.'), ...L(LON, 'GRAYER.'),
      ...L(LON, 'You clear out whatever\'s back there and I\'ll call it square on the rent.'), ...L('@me', 'All of it?'), ...L(LON, 'Don\'t push me. I\'m in a robe. I\'ve got nothing to lose.')],
  bev: c => !c.rocks ? [...L('Bev', 'You\'re the two from seven! I hear everything through that floor. You need to call your mothers.'),
      ...L('Bev', 'See that lot? The city quit mowing it, and now it\'s full of wild monsters.'), ...L('Bev', 'You want one, you wear it down, then bonk it with a rock. It wakes up and thinks you\'re God.'),
      ...L('Bev', 'I\'ve been married three times. Same principle.'), ...L('Bev', 'Here, take some of my good rocks. I get new ones on Thursdays.')]
    : c.done('still') ? L('Bev', 'I saw you fight that machine in the alley, from my window. You two were terrible, and then you were wonderful.', 'I filmed it. I had my thumb on the lens, but the sound\'s good.')
    : L('Bev', 'When your monsters fight, get up high first. And shove the other one off a ledge. Gravity\'s free, honey.', 'I was in the slingshot league for nine years. We had jackets. We had enemies.'),
  randy: c => c.done('still') ? L(RAN, 'A machine in the alley, with gray pigeons? Huh. That\'s so weird. It\'s so weird that you\'d tell ME that.', 'I gotta go. I gotta go sit in the truck.')
    : L(RAN, 'Sloth good? Dog good? Great, great. No returns.', 'They told me to say the pound\'s full. It\'s not. It\'s weirdly empty.', 'Some guy buys our strays by the dozen. Pays cash. Real into umbrellas. Anyway, forget I said any of that.'),
  dez: c => c.bg === 'guitar' ? L('Dez', 'Well, well. My old guitarist.', 'You still owe me an amp. And you owe my cousin an apology for that wedding.', 'We were the wedding band, and you played the breakup song. During the CAKE, man.') : L('Dez', 'You live with my old guitarist? Tell him he still owes me an amp.', 'The band didn\'t break up over money. It broke up because he plays solos while other people are talking.'),
  walt: c => c.bg === 'fish' ? L('Walt', 'I\'ve seen you cast. That\'s an ocean cast. You\'re throwing it a mile out.', 'This is a ditch, son. Aim for the shopping cart.', 'Bite\'s good today. Wait for the bobber to go all the way under, then tap.') : L('Walt', 'You fish? No? Good. Fewer of us, more for me.', 'If you want to try, use the spot by the gap in the rail. Wait for the bobber to go under, then tap.', 'Forty years on this water. Twice I caught a fish.'),
  tess: c => c.done('rent') ? L('Tess', 'I ran nine miles! What have YOU done today?', '...You broke a machine that eats pigeons?') : L('Tess', 'On your left! ON YOUR LEFT!', 'Everybody in this town runs. I moved here to relax. I\'ve done six marathons.'),
  gus: () => L('Gus', 'Nah, we don\'t live here. We\'re moving this couch.', 'We\'ve been moving it all week. Mona won\'t tell me where to.'),
  mona: () => L('Mona', 'I don\'t know whose couch it is. I thought Gus knew.', 'At this point I\'m scared to ask him.'),
  fern: c => c.done('still') ? L('Fern', 'When you broke that machine, I felt it in my drum! The whole alley just exhaled!', 'Also it was very loud and I spilled my tea.') : L('Fern', 'Sit, sit. The drum circle\'s every Saturday.', 'What day is it? ...Then I\'ve been here a while.', 'You can feel it, right? Something\'s pulling the color out of things. Or I need lunch.'),
  pollen: () => L('Curtis', 'Don\'t stand near the grass. I\'m allergic to it. All of it.', 'I moved here for the fresh air. Hah... HAAAH... nope. Lost the sneeze.', 'It\'s seed season. By June I can\'t see past my own nose.'),
  noor: c => null,
};
export const NOOR = { hi: ['Welcome to Snacks. We don\'t have gas. We\'ve never had gas.', 'You again. The burritos haven\'t changed. That\'s a warning.', 'Buy something or lean somewhere else.'], bye: ['Thanks for shopping at Snacks. They make me say that.', 'Don\'t eat the duct tape. I have to say that now.'], poor: 'You\'re short. I\'m not judging. I\'m counting, and THEN I\'m judging.', full: 'You can\'t carry any more of those. I\'m not getting you a bag.' };

// --- looking at things ---
export const LOOK = {
  couch: ['The good couch. It came with a stain. You named the stain Greg.'], tv: ['It gets one channel. It\'s a live video of a fish tank.'], table: ['Four pizza boxes. Three are empty. Nobody wants to check the fourth.'],
  fridge: c => c.done('keys') ? [{ who: 'Under the fridge', t: 'Occupied.' }] : ['Mustard, a lightbulb, and something wearing foil.'], sink: ['You both agreed to do the dishes. That was two summers ago.'], stove: ['One burner works. It only works at night.'],
  bath: ['The bathroom. Somebody taped a sign to the door that says NOPE. It wasn\'t you.'], bed1: c => [c.bg === 'fish' ? 'Your room. There\'s a mattress and a tide chart. The ocean\'s an hour away.' : 'His room. It smells like bait. He says it doesn\'t.'], bed2: c => [c.bg === 'guitar' ? 'Your room. The mattress is on top of the amp. You tell people it\'s a bed frame.' : 'His room. There are three guitar stands in there and no pillow.'],
  amp: c => [c.bg === 'guitar' ? 'Your guitar. She\'s missing a string and she sounds better for it.' : 'His guitar. He calls it "she". You\'ve asked him to stop.'], rods: c => [c.bg === 'fish' ? 'Your rods. Three of them. You\'ve never caught anything with the third one, but you\'re not giving up on it.' : 'His rods. You\'re not allowed to touch them since the ceiling fan thing.'],
  laundry: ['The clean pile. It\'s also the dirty pile. You go by smell.'], poster: ['A poster for Soggy Mayor, your favorite band. You both went. You both cried. You both said it was the smoke.'], plant: ['You named it Survivor. That was a lot of pressure to put on a plant.'], boxes: ['You moved in four years ago. These will be unpacked any day now.'], window: ['The sun\'s out. Everybody outside is looking at it like it owes them money.'],
  car: c => [c.bg === 'fish' ? 'Your car. It\'s on blocks, and there\'s a tiny seat cushion on the driver\'s side.' : 'His car. It\'s on blocks. It has been on blocks the whole time you\'ve known him.'], board: ['"LOST: my edge." "Drum circle, Saturday. Neighbors, sorry in advance." "JAY\'S UMBRELLAS. Stay dry. Or else."'],
  curbcouch: ['A couch with a sign that says FREE. The smell says why.'], dumpster: ['Someone painted a face on it. Someone else feeds it.'], wash: ['The Sock Orphanage. You put in two and get back one. They\'re very open about it.'], poundtruck: ['It says POUND. Something inside is scratching to get out.'], drain: ['It\'s dark. Something down there says "psst". You\'re not going to fall for that twice.'], bench: ['A plaque: "In memory of Dale, who hated this bench."'],
  roadblock: c => c.done('rent') ? ['The road to the bar opens at four. There\'s already a line. It\'s one guy, but he\'s committed.'] : ['The road\'s closed. The bar\'s that way. It doesn\'t open till four, and they already know you there.'], still: ['It hums at you. You don\'t love it.'], stillx: ['What\'s left of the still. The umbrella\'s still spinning.'],
};
// Once, the first time you're out of the apartment
export const SAVING = two => ['The game saves by itself. Every door, every fight, and every minute or two in between.', 'Want to be sure? Open your Pack, go to More, and press Save now.', two ? 'This game is kept online too. If you lose your phone, your friend can free your seat from the front page.' : 'Your save lives in this browser, on this device. Clear your browser data and it\'s gone. A private window forgets it too.', 'To pick up where you left off, open the game and pick the same slot. You can go back to an earlier save from there too.'];
export const NOPANTS = ['It\'s locked. The keys were on the hook. The hook\'s gone too.', 'Something in the kitchen jingles.'];
export const NOSOLO = who => `This one needs both of you, and ${who} isn't on right now. Fish, shop or pick fights until then.`;
export const REST = { first: ['The bus shelter. The next bus is LATE, according to the sign. It\'s printed on there.'], ask: 'Sit down and rest? Your crew patches up, and if you get your ass kicked, you\'ll wake up here.', done: 'Everybody feels better. Saved.' };
export const LOST = ['Your crew\'s wiped out. You carry them to the nearest bus stop, which is what bus stops are for.', 'Somebody\'s put a blanket on you. Somebody\'s also taken a photo.'];
export const LOSTBOSS = 'It looked pretty beat up too. Stock up, bring more friends, and go again.';
export const WINS = ['It wanders off to rethink some things.', 'It leaves, but it makes it look like its own idea.', 'It gives you a nod. A small one.'];
export const JOIN = n => [`${n} wakes up, looks at you, and decides you're in charge. Poor thing.`, `${n} wakes up and follows you like you know where you're going.`];
export const FOUND = { couch: 'Under the cushion: a gas station burrito. Still warm. You don\'t ask.', plant: 'Behind the plant: a cold coffee. It\'s got a skin on it.', boxes: 'In the box marked MISC: a roll of duct tape. The only thing you own that works.', curbcouch: 'Down the back of the couch: three dollars and a rock.', dumpster: 'The dumpster gives you a burrito. You both pretend it didn\'t.', bench: 'Taped under the bench: duct tape. Taped with duct tape.', laundry: 'In a pocket: two dollars. Thank you, past you.', drain: '"Psst." A cold coffee comes up on a string. Fine. You fell for it twice.' };
export const FISH = { cast: 'Wait for it...', miss: ['Too soon. It\'s laughing at you.', 'Gone. It had places to be.', 'You caught the bottom of the canal.'], junk: ['You caught a boot. It\'s a left. You already have the left.', 'You caught a phone. It has one missed call. It\'s from the canal.', 'You caught a license plate. It says SORRY.'], bite: 'Something\'s on the line, and it\'s backing up!' };
export const STILLVOTE = { q: 'What do you do with the still?', a: ['Smash it to bits', 'Sell it for parts'], smash: ['You smash it until it stops being anything. It\'s the best you\'ve felt in years.', 'The color comes back into the pigeons, starting at the feet.', 'One of them lands on your head. You have a pigeon now.'], sell: ['A man with a truck gives you forty bucks each and doesn\'t ask one question.', 'The pigeons get their color back and leave without a word. Fair.'] };
export const CARD = { title: 'Chapter one', sub: 'Rent', next: 'Next time: the bar opens at four.' };
export const PICKTEXT = { ask: 'Who\'s with you?', kindlaze: ['Got kicked out for setting off the sprinklers. Nine times.', 'Slow, strong and always a little bit on fire.'], penillon: ['Got kicked out for enjoying the sprinklers. Nine times.', 'Quick, soggy and thinks every puddle is his.'], taken: n => `${n} got there first. You get the other one, and it looks thrilled.`, both: 'The other one comes too. Nobody asked it.', wait: n => `Waiting for ${n} to pick...` };
export const LESSON = ['Blue squares are where you can go. Tap one to see what it does, then press Move here.', 'Then pick an attack. A green arrow means you can hit that one, a red X means you can\'t. Tap an X to see why.', 'High ground hits harder. Shoving things off a counter hurts them and it\'s funny.', 'Lost? The question mark up top explains all of it again.'];
