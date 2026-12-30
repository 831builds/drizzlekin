// Everything people and signs say, and what happens when you talk to them. All of it is a sample to change.
import { makeKin, KIN, statsOf } from './data.js';
import { sfx, music } from './audio.js';

export const newState = coat => ({ coat, x: 5.5 * 24, y: 90.6 * 24, dir: 'down', flags: {}, team: [], box: [], stones: 0, seen: {}, caught: {}, gone: {}, camp: 'home', time: 0, fights: 0, battle: null, tips: {} });
export const CAMPS = { home: [21, 95.3, 'the bus stop in Yewgene'], firs: [22.2, 46.2, 'the bus stop by the firs'], ridge: [6.4, 17.1, 'the bus stop in Bellwick'] };

export const INTRO = ['It has rained in Yewgene for forty one days.', 'Up in Bellwick there is an old bell that tells the rain when to stop. It hasn\'t rung since spring.', 'Your neighbor Juniper says she knows why.'];

export function talkTo(id, G) { // G: the walking scene
  const S = G.app.state, F = S.flags, app = G.app, say = (who, l, then) => app.say(who, l, then);
  const P = {
    juniper() {
      if (!F.umbrella) return say('Juniper', ['There you are! Don\'t mind Brellow, it lives on my coat rack. Look what turned up in my repair bin.', 'It\'s the clapper from the Bellwick bell. The dangly bit. No clapper, no ring, no sunshine.', 'I\'d take it up there myself, but I have nine flat tires and a very wet dog.', 'You shouldn\'t walk alone though. Three strays got caught under the bus shelter, just down there.', 'Take my umbrella. It\'s only big enough for you and one friend, so pick who you walk with.'], () => { F.umbrella = 1; sfx('umbrella'); app.tell('You got a wide umbrella'); app.store(); });
      if (!F.starter) return say('Juniper', 'The bus shelter is just south of here, with the green roof. Somebody there needs half an umbrella.');
      if (!F.bridge) return say('Juniper', ['Head north on the bike path, over the creek, through the firs, then across the covered bridge.', 'Remember the loop: Ember dries Moss, Moss cracks Stone, Stone grounds Storm, Storm puts out Ember.']);
      return say('Juniper', F.bell ? 'Is that the sun? I forgot it was that loud.' : 'You got past the bridge? Go ring that bell!');
    },
    marlo() {
      if (!F.starter) return say('Marlo', ['Whoa, whoa. The path is full of grumpy strays today.', 'Nobody goes north without a buddy. Go see Juniper by the bike shop.']);
      return say('Marlo', ['Nice buddy. Up north the wild ones walk around where you can see them, so you can always go around.', 'Step up to one if you want a fight. High ground hits harder, and pushing something off a ledge really hurts.']);
    },
    soupguy: () => say('Bram', S.team.length ? ['Soup for you, soup for your friend.', { t: 'That\'s better, isn\'t it?', run: () => { healAll(S); sfx('heal'); } }] : 'Soup\'s not ready. Soup is never ready before noon.'),
    kid: () => say('Pim', F.starter ? `Is that a ${KIN[S.team[0].kind].name}? Can it do a trick? Can it do two tricks?` : ['I counted. There are three of them in the bus shelter.', 'One is smoky, one is soggy and one is growing leaves.']),
    jogger: () => say('Tess', ['If a wild one is worn out, you can throw a river stone at it. Bonk. Out cold.', 'When it wakes up it thinks you\'re very impressive, and it comes along. I don\'t know why. It just works.']),
    angler: () => say('Old Finn', F.finn ? 'Kettlecraws like to fight from the water. Fight them on dry land.' : ['Thirty years I\'ve fished this creek. Never caught a fish. Caught a kettle, once. It bit me.', { t: 'Here, take some of my good throwing stones.', run: () => { F.finn = 1; S.stones += 3; sfx('catch'); app.tell('3 river stones'); } }]),
    ranger: () => say('Ranger Dot', ['Rest at any bus stop. Your friends get their strength back, and the wild ones come back out too.', 'There\'s a loud one on the path ahead. It thinks the whole forest is its yard.', 'And the Fog Dell is off to the east, if you like getting lost.']),
    odell() {
      if (F.bell) return say('Odell', 'Forty one days of rain, and you fixed it with one good clang. Stay as long as you like.');
      say('Odell', ['Did you come over the bridge? Past Mudgeon? In those boots?', 'Wait. Is that my clapper?'], () => app.say('', [{ t: 'Hang the clapper and ring the bell?', pick: [['Ring it', () => G.ringBell()], ['In a minute', null]] }]));
    },
    jam: () => say('Clover', ['Blackberry jam, huckleberry jam, and one that\'s just called Red.', F.bell ? 'Everything\'s half price while the sun\'s out!' : 'Nobody buys jam in the rain.']),
    fisher: () => say('Wen', F.bell ? 'The lake went flat as a plate the second that bell rang.' : 'The lake\'s full. The boats are full. My boots are full.'),
  };
  P[id]?.();
}
export function readThing(id, G) {
  const S = G.app.state, F = S.flags, app = G.app, say = (l, then) => app.say('', l, then);
  const rest = camp => () => app.say('', [{ t: S.team.length ? 'Sit down and rest a while? Your friends recover, and the wild ones come back.' : 'A nice dry bench.', pick: S.team.length ? [['Rest here', () => G.rest(camp)], ['Keep going', null]] : undefined }]);
  const R = {
    home: () => say('Your house. The boots by the door are still wet from yesterday.'), bikes: () => say('Juniper\'s Bike Repair. "Yes, we fix umbrellas."'), soup: () => say('Bram\'s soup kitchen. It smells like onions and rain.'), cream: () => say('Somebody inside is practicing the accordion. They have been on the same song for a week.'),
    statue: () => say(['The Great Slug of the Market. Nobody remembers who made it king.', 'Somebody left it a tiny scarf.']), stall: () => say('Rain hats, all sizes.'), stall2: () => say('Mushrooms. Some of them are for eating.'),
    shelter: () => !F.umbrella ? say('Three pairs of eyes look out at the rain. You don\'t have an umbrella big enough to share.') : !F.starter ? G.chooseStarter() : rest('home')(),
    stop2: rest('firs'), stop3: rest('ridge'), signNorth: () => say('North: Puddle Mile, The Leaning Firs, Bellwick.'), signFord: () => say('Kettle Ford. Do not tease the kettles.'), signFirs: () => say('The Leaning Firs. Please keep your voice down. Pinecrank won\'t.'),
    signDell: () => say('Fog Dell, this way. Or that way.'), signBridge: () => say(F.bridge ? 'Covered Bridge. Somebody crossed out "Closed".' : ['Covered Bridge. Closed.', 'Under it, in mud: "MY bridge. Go AWAY."']), tower: () => say(F.bell ? 'The bell is still humming.' : 'The bell tower. It looks a little sad without a sound.'),
    ridge1: () => say('A sign in the window says "Gone fishing. Came back wet."'), ridge2: () => say('Rows of umbrellas are drying on the porch.'), jam: () => say('Jars of jam, sorted by mood.'),
  };
  R[id]?.();
}
export const healAll = S => { for (const m of [...S.team, ...S.box]) m.hp = statsOf(m).hp; };
export function gainStarter(G, kind) {
  const S = G.app.state, F = S.flags, app = G.app, name = KIN[kind].name;
  S.team = [makeKin(kind, 4)]; F.starter = kind; S.seen[kind] = S.caught[kind] = 1; S.stones = 5; S.camp = 'home'; sfx('catch');
  app.say('', [`${name} squeezes in under the umbrella. It fits just right.`, { who: 'Juniper', t: `${name}! Good pick. I\'ll ride the other two home in the cargo bike. They\'ll be fine, they like the bell.` }, { who: 'Juniper', t: 'Here\'s the clapper, and five river stones for throwing. Go north, and ring that bell for us!' }], () => { F.clapper = 1; app.tell('You got the clapper and 5 stones'); app.store(); });
}
