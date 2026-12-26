// The journal: what there is to do, a hint that gets clearer each time you ask, what you've learned, and what's behind you.
// Everything here is read off the story flags, so it works with any save and is the same for both of you. Only how many hints you asked for is your own.
import { text, textW, wrap, slab, box, sfx, GOLD, icon } from './app.js';
import { CLUES, RECEIPTS } from './words2.js';
import { STORY } from './words3.js';
const dark = '#3a2a20', mid = '#8a6c4c';
// t: the line. on: when it shows up. off: when it's done. h: hints, from a nudge to the plain answer. opt: not needed for the story
export const LEADS = [
  { id: 'cereal', t: 'Get some cereal', on: 'wake', off: 'pound', h: ['Cereal lives in the kitchen. So does something else.', 'Walk to the kitchen, on the right side of the apartment.'] },
  { id: 'pick', t: 'Pick a stray', on: 'pound', off: 'c1_pick', h: ['There\'s no wrong one. They\'re both a lot.'] },
  { id: 'roaches', t: 'Take back the kitchen', on: 'c1_pick', off: 'roaches', h: ['The small ones first.', 'Walk into the kitchen. Fight from the counter, and shove things off it.'] },
  { id: 'land', t: 'Deal with the big roach', on: 'roaches', off: 'landroach', h: ['He\'s slow. When squares turn red, don\'t be on them.', 'Hit him, then step off the red squares before his Inspection lands. A burrito heals a lot.'] },
  { id: 'keys', t: 'Get your keys back', on: 'landroach', off: 'keys', h: ['Go talk to the loser. In the kitchen.'] },
  { id: 'lon', t: 'Find Lon and talk about the rent', on: 'keys', off: 'lon', h: ['He\'s outside, in a robe.', 'Leave by the front door. Lon\'s right by the building\'s door.'] },
  { id: 'alley', t: 'Clear out Lon\'s alley', on: 'lon', off: 'wired', h: ['Something\'s humming on the right side of the building.', 'Go up past the dumpster with the face. Bring three monsters and a burrito.', 'Rocks from Bev and monsters from the vacant lot make it a lot easier. Rest at the bus stop first.'] },
  { id: 'still', t: 'Decide about the machine', on: 'wired', off: 'still', h: ['Smash it, or sell it. If you two disagree, it\'s a coin flip.'] },
  { id: 'square', t: 'Tell Lon it\'s done', on: 'still', off: 'rent', h: ['Same robe, same spot. By the building\'s door.'] },
  { id: 'bev', t: 'Meet the woman with the slingshot', on: 'keys', off: 'bev', opt: 1, h: ['She gives good rocks away. She\'s next to Lon.'] },
  // chapter two
  { id: 'bar', t: 'Get a drink at The Last Call', on: 'rent', off: 'tab', h: ['The bar\'s down the road. The road\'s open now.', 'From the block, take the street all the way right. The bar has the red door and the broken sign.'] },
  { id: 'fuse', t: 'The jukebox needs power', on: 'tab', off: 'breaker', h: [
    d => d('cellar') ? 'The breaker box is in the cellar, on the back wall.' : 'The breaker\'s in the cellar. The cellar door is next to the stage.',
    d => d('lights') ? 'You\'ve got Pilar\'s fuse. Open the breaker box and get all five lights on.' : 'The box needs a fuse. Pilar at the potato truck has some, once her string of lights is back up.',
    d => !d('lights') ? 'Stand at one pole by the truck while the other one of you stands at the other. Alone, send a monster up it.' : 'One of you stays up in the bar and calls out the lights, the other one flips. Flip switches 1, 2 and 4.'] },
  { id: 'pole', t: 'Put Pilar\'s lights back up', on: 'tab', off: 'lights', h: ['Two poles, and it takes somebody at each one.', d => d('booned') ? 'Stand still next to a pole by the potato truck. Your friend takes the other one.' : 'Somebody loud is standing at the right pole. Talk to him first.'] },
  { id: 'song', t: 'The jukebox needs the right song', on: 'tab', off: 'song', h: ['Four pictures in the right order. The people in the bar each know a piece of it.', 'Odette plays pool, Imani reads in the booth, and Wren\'s at the counter. Each one wants something first.', 'Umbrella, moon, fish, boot. Pick them on the jukebox once it has power.'] },
  { id: 'glove', t: 'Find Odette\'s welding glove', on: 'tab', off: 'c_odette', h: [d => d('glove') ? 'You\'ve got it. Take it to Odette at the pool table.' : 'Whoever took it lives in the gravel lot, right of the bar.', d => d('glove') ? 'She\'s inside the bar, at the pool table.' : 'It\'s the Gutterpup closest to the gate. Win the fight and it drops the glove.'] },
  { id: 'book', t: 'Find Imani\'s bookmark', on: 'tab', off: 'c_imani', h: [d => d('bookmark') ? 'You\'ve got it. Imani\'s in the first booth.' : 'Laundry. Look for the dryer that isn\'t spinning.', 'Late Rinse is left of the bar. Look at its front window, then go back to Imani in the booth.'] },
  { id: 'wren', t: 'Get Wren to talk about the song', on: 'tab', off: 'c_wren', h: ['Wren\'s at the end of the counter. Say anything you like, but remember what you said.', 'Wren asks the same three things twice. Give the same three answers.'] },
  { id: 'quarter', t: 'The jukebox needs a red quarter', on: 'tab', off: 'quarter', h: ['Marge\'s jukebox only takes the red ones. Somebody in here is playing for one.', 'Beat ninety with three darts. Ron and Don are at the board, top left in the bar.', 'Throw when the cross is near the middle. It slows down at the ends of its swing.'] },
  { id: 'board', t: d => `Win two fights at the bar${d('l_deb') ? ' (1 of 2)' : ''}`, on: 'tab', off: 'c2_two', h: ['Marge won\'t let you touch the jukebox till you\'ve got two wins. House rule.', d => d('l_deb') ? 'Sable\'s next. By the wall outside the bar.' : 'Deb\'s first. She\'s knitting outside the bar.', 'Soak, burn, tangle or shove something with one monster, then hit it with your other one.'] },
  { id: 'juke', t: 'Wake up the jukebox', on: 'c2_ready', off: 'juke', h: ['It has power, a song and a quarter. It\'s in a mood. Heal up first.', 'Set it up with one monster and hit it with the other. It\'s a Noise monster. Grime hits it hardest, so bring a Gutterpup or a Tabby Tab.', 'When squares turn red, step off them. Three of anything from the potato truck won\'t hurt.'] },
  { id: 'sing', t: 'Enter the singing contest', on: 'clip', off: 'sing', h: ['Hollis is on the stage, and he\'s signed you up.', 'Go to the stage and press Sing. Tap each note as it crosses the line.'] },
  { id: 'last', t: 'Have one drink. One.', on: 'sing', off: 'last', h: ['Marge is pouring. Talk to her at the counter.'] },
  { id: 'thurs', t: d => 'Find out what happened last Thursday', on: 'tab', off: 'c2_thurs', opt: 1, h: ['You left receipts all over the place that night. Five of them. They sparkle.', 'Try the phone booth, the free couch, a booth in the bar, the umbrella stand and the jars in the cellar.'] },
  { id: 'ron', t: 'Give Ron and Don something to do', on: 'quarter', off: 'l_ron', opt: 1, h: ['They\'re still at the dartboard, and they\'re lost without that quarter.'] },
  { id: 'top', t: 'Take the top of the board from Marge', on: 'last', off: 'l_marge', opt: 1, h: ['She\'s behind the counter. She\'s been fighting since before you could drink.', 'Come rested, and set things up before you swing.'] },
  // chapter three
  { id: 'river', t: 'Take the canoe out', on: 'last', off: 'river', h: ['It\'s down by the river.', 'Take Blister Street all the way to the right. The road is open now.'] },
  { id: 'bill', t: 'Get past Jay\'s collectors', on: 'river', off: 'billed', h: ['Two geese on the dock. They fly, so walls and water won\'t stop them.', 'Storm and Moss hit them hard. The bus stop by the river heals your crew.'] },
  { id: 'doc', t: 'See who\'s yelling, up the bank', on: 'billed', off: 'plan', h: ['Up the bank, past the blue boathouse.', 'Go right along the river to the winch, by the sign that says ISLAND.'] },
  { id: 'pickles', t: 'Walt\'s Kettlecraw, Pickles, is missing', on: 'paidup', off: 'freed', opt: 1, h: ['Gone since Tuesday. Somebody saw a van.', 'If the pound sold him to Jay, he\'s wherever the machine is.'] },
  { id: 'handle', t: 'Get the winch handle from Merle', on: 'plan', off: 'merle', h: ['The bridge to the island is under water. Its winch has no handle.', 'Merle has it. He\'s in the blue boathouse, behind the counter.'] },
  { id: 'paddle', t: 'Merle needs the paddle', on: 'merle', off: 'paddle', h: ['It fell in the river, off the end of the dock. The long one, on the left.', 'Use the rod next to Walt. Hold to reel, and let go when the line turns red.'] },
  { id: 'vest', t: 'Merle needs the life vest', on: 'merle', off: 'vest', h: ['A goose is wearing it. In the meadow, right of the potato truck.', 'Look at the geese. They honk a tune, and you tap the same geese in the same order.'] },
  { id: 'slip', t: 'Merle needs the rental slip', on: 'merle', off: 'slip', h: ['It\'s in the museum, in the other half of the boathouse. Talk to Nadine at the purple desk.', 'She wants the answers from the labels, even the wrong ones. Read Exhibits 2, 3, 4 and 5.', 'The roach. Set it free. First place. Soup.'] },
  { id: 'square', t: 'Take all three to Merle', on: 'c3_three', off: 'square', h: ['Paddle, vest and slip. He\'s at his counter.'] },
  { id: 'bridge', t: 'Raise the bridge to the island', on: 'square', off: 'bridge', h: ['Whoever stands in a ring by a winch holds up part of the bridge. Let go and it sinks.', 'One holds the winch on the bank, the other one walks to the rock. From the rock, hold it up so your friend can follow.', 'Then one of you holds the last winch, and the other one walks to the island. Alone, look at a winch and a monster will hold it.'] },
  { id: 'isle', t: 'Break the machine on the island', on: 'bridge', off: 'isle', h: ['It\'s at the top of the island. Rest at the bus stop first.', 'It\'s Rust. Ember, Stone and Noise do well. When squares turn red, step off them.'] },
  { id: 'nine', t: 'Something red is in the water', on: 'freed', off: 'nine', h: ['At the bottom right end of the island, by the beach.', 'It\'s Tide. Storm and Moss hit it hard. Go rest first if you\'re worn out.'] },
  { id: 'home', t: 'Go back over the bridge', on: 'cansplit', off: 'end3', h: ['Somebody\'s waiting on the other side.'] },
  { id: 'trophy', t: 'Get your trophy back from Mr. Pennington', on: 'end3', off: 'l_penn', opt: 1, h: ['He\'s by the bus stop at the river. He\'s stronger than he looks.'] },
  { id: 'next', t: 'The next machine is at the Saturday Market', on: 'end3', off: 'never', h: ['That\'s the end of the game for now. Look around and catch things.'] },
];
const FACT = { // things the leads look at that aren't story steps by themselves
  c1_pick: T => T.S.team.length + T.S.box.length > 0, bev: T => !!T.S.found.bev, c2_ready: T => T.done('breaker') && T.done('song') && T.done('quarter') && T.wins() > 1, c2_two: T => T.wins() > 1, c2_thurs: T => !!T.S.found.thurs, c3_three: T => T.done('merle') && T.river.owes() === 'nothing', never: () => false,
};
export const has = (T, k) => FACT[k] ? FACT[k](T) : T.done(k);
export const openLeads = T => LEADS.filter(l => has(T, l.on) && !has(T, l.off));
export const lead1 = T => openLeads(T).find(l => !l.opt);
const say = (q, T) => typeof q === 'function' ? q(k => has(T, k)) : q;

export function openJournal(a) {
  const T = a.tale, S = a.state, ask = S.hints ||= {}; let page = 0, t = 0; const close = () => { a.over = null; }; S.jseen = openLeads(T).map(l => l.id); sfx('page');
  a.over = { close, draw(g, dt) {
    t += dt; g.fillStyle = 'rgba(8,16,24,.55)'; g.fillRect(0, 0, a.W, a.H); const x = 5, y = a.safeT + 5, w = a.W - 10, h = a.H - a.safeB - y - 6, X = x + 10, W0 = w - 20; box(g, x, y, w, h);
    text(g, 'Journal', X, y + 9, dark, { size: 2 }); a.button('close', x + w - 32, y + 6, 26, 24, { icon: 'x', color: 'red' }, () => { sfx('back'); close(); });
    const top = y + 38, foot = y + h - 34, B = []; const add = (hh, draw, keep) => B.push({ h: hh, draw, keep }), head = s => add(17, Y => { text(g, s, X, Y + 3, '#8a3a4c'); g.fillStyle = '#cfae7c'; g.fillRect(X + textW(s) + 5, Y + 7, W0 - textW(s) - 5, 1); }, 1);
    const open = openLeads(T), main = open.filter(l => !l.opt), side = open.filter(l => l.opt);
    const put = l => {
      const L = wrap(say(l.t, T), W0 - 62), n = Math.min(ask[l.id] || 0, l.h.length), H = l.h.slice(0, n).map(q => wrap(say(q, T), W0 - 16)), hh = Math.max(28, 10 + L.length * 11) + H.reduce((s, q) => s + q.length * 11 + 4, 0) + 5;
      add(hh, Y => { slab(g, X, Y, W0, hh - 4, '#dcc498', 2); slab(g, X + 1, Y + 1, W0 - 2, hh - 6, '#efdcb4', 2); L.forEach((q, i) => text(g, q, X + 7, Y + 7 + i * 11, dark));
        if (n < l.h.length) a.button('h_' + l.id, X + W0 - 50, Y + 4, 45, 19, { label: n ? 'More' : 'Hint', color: n ? 'cream' : 'teal' }, () => { ask[l.id] = n + 1; sfx('page'); }); else icon(g, 'book', X + W0 - 17, Y + 8, mid);
        let yy = Y + Math.max(28, 10 + L.length * 11) - 2; H.forEach(q => { g.fillStyle = '#c8894a'; g.fillRect(X + 6, yy, 2, q.length * 11 - 1); q.forEach((s, i) => text(g, s, X + 12, yy + i * 11, '#6a4a2c')); yy += q.length * 11 + 4; }); });
    };
    if (has(T, 'plan')) { // the story so far, at the top for good
      head(STORY.goal);
      add(16, Y => { text(g, 'Machines down', X + 2, Y + 2, dark); const n = T.river.machines; for (let i = 0; i < n; i++) { slab(g, X + 92 + i * 13, Y, 10, 11, '#3a2a20', 2); slab(g, X + 93 + i * 13, Y + 1, 8, 9, '#c8402c', 2); } text(g, String(n), X + 96 + n * 13, Y + 2, '#8a3a4c'); });
      STORY.why.forEach(q => { const L = wrap(q, W0 - 6); add(L.length * 11 + 4, Y => L.forEach((s, i) => text(g, s, X + 2, Y + i * 11, mid))); });
    }
    if (main.length) { head(main.length > 1 ? 'To do, in any order' : 'To do'); main.forEach(put); } if (side.length) { head('If you feel like it'); side.forEach(put); }
    const notes = CLUES.filter(q => T.done(q.k)).map(q => q.t), got = RECEIPTS.filter(r => S.found[r.id]); if (notes.length && !T.done('juke')) { head('What you know about the song'); notes.forEach(q => { const L = wrap(q, W0 - 14); add(L.length * 11 + 3, Y => { g.fillStyle = '#c8894a'; g.fillRect(X + 2, Y + 4, 3, 3); L.forEach((s, i) => text(g, s, X + 11, Y + 1 + i * 11, dark)); }); }); }
    if (got.length) { head(`Last Thursday, ${got.length} of ${RECEIPTS.length}`); got.forEach(r => { const L = wrap(`${r.at}: ${r.t}`, W0 - 14); add(L.length * 11 + 3, Y => { g.fillStyle = '#a8a044'; g.fillRect(X + 2, Y + 4, 3, 3); L.forEach((s, i) => text(g, s, X + 11, Y + 1 + i * 11, dark)); }); }); }
    const old = LEADS.filter(l => has(T, l.off) && l.off !== 'never').reverse(); if (old.length) { head('Done'); old.forEach(l => { const L = wrap(say(l.t, T), W0 - 16); add(L.length * 11 + 2, Y => { g.fillStyle = '#5c9a5c'; g.fillRect(X + 2, Y + 5, 2, 2); g.fillRect(X + 4, Y + 7, 2, 2); g.fillRect(X + 6, Y + 2, 2, 5); L.forEach((s, i) => text(g, s, X + 13, Y + 1 + i * 11, mid)); }); }); }
    if (!B.length) add(30, Y => text(g, 'Nothing yet. You just woke up.', X, Y + 4, dark));
    const P = [[]]; let yy = top; for (const [i, b] of B.entries()) { if (yy + b.h + (b.keep && B[i + 1] ? B[i + 1].h : 0) > foot) { P.push([]); yy = top; } P[P.length - 1].push(b); yy += b.h; } page = Math.min(page, P.length - 1); yy = top; for (const b of P[page]) { b.draw(yy); yy += b.h; }
    if (P.length > 1) { a.button('jprev', X, y + h - 30, 60, 24, { label: 'Back', color: 'slate', off: !page }, () => { page--; }); text(g, `${page + 1} of ${P.length}`, a.W / 2, y + h - 22, mid, { align: 0.5 }); a.button('jnext', X + W0 - 60, y + h - 30, 60, 24, { label: 'Next', color: 'slate', off: page >= P.length - 1 }, () => { page++; }); }
    else if (open.some(l => (ask[l.id] || 0) < l.h.length)) text(g, 'Ask again for a clearer hint', a.W / 2, y + h - 22, mid, { align: 0.5 });
  } };
}
