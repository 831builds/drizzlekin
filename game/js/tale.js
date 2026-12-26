// The story of chapter one: what has happened, what sets it off, and what comes of it. The words are in words.js.
// Every step is a flag that is set once. In a room the flags live online, so either player can move things along for both.
import * as W from './words.js';
import { makeKin, statsOf, KIN, nameOf, ITEMS } from './data.js';
import { rewards } from './battle.js';
import { SoloFight } from './fight.js';
import { SharedFight } from './colog.js';
import { newId } from './net.js';
import { near } from './together.js';
import { settleTrades } from './trade.js';
import { CAST } from './people.js';
import { CAST3 } from './faces.js';
import { lookOf } from './walk.js';
import { sfx, music, hash } from './app.js';
import { AREAS } from './areas.js';
import { LIVE } from './areas4.js';
import { openPick, openVote, openCard, openShop } from './pack.js';
import * as W2 from './words2.js';
import { openBreaker, openSong, openDarts, openSing } from './puzzles.js';
import { openLeads } from './journal.js';
import { openTalkLesson } from './talklesson.js';
import { afterBye, playOnAlone, WORDS as STRANGER } from './strangers.js';
import * as W3 from './words3.js';
import { canGrow } from './grow.js';
import { River, FIGHTS3, ASKS3 } from './river.js';
for (const k of ['WHO', 'SCENES', 'RECAP', 'TALK', 'LOOK']) Object.assign(W[k], W2[k + '2'], W3[k + '3']); // the later chapters' words join chapter one's
const BOARD = { ...W2.BOARD, ...W3.BOARD3 };
// the votes: the question, and the step each answer sets off
const BALLOTS = { still: { ...W.STILLVOTE, steps: ['still_smash', 'still_sell'] }, canoe: { ...W3.CANOEVOTE, steps: ['can_keep', 'can_back'] } };

export const newState = (me = {}, slot = 'solo') => ({ v: 2, slot, name: me.name || '', bg: me.bg || 'fish', look: me.look || {}, coat: me.coat || 'yellow', area: 'flat', x: 0, y: 0, dir: 'down', flags: {}, team: [], box: [], stones: 0, money: 4, items: { burrito: 0, coffee: 0, tape: 0, spud: 0 }, found: {}, seen: {}, caught: {}, gone: {}, camp: '', time: 0, fights: 0, battle: null, tips: {}, trades: [], voted: {} });
const FIGHTS = {
  roaches: { field: 'kitchen', foes: () => [makeKin('sublet', 2), makeKin('sublet', 2)], song: 'scrap', log: 'Two small roaches, one big attitude', first: true },
  landroach: { field: 'kitchen', foes: () => [makeKin('landroach', 3)], boss: true, song: 'landlord', log: 'Landroach straightens his tie' },
  // chapter two. open: one of you can do it alone, and it doesn't pull the other one in. combo: team-ups are on
  booned: { field: 'street', foes: () => [makeKin('bassackward', 8, { nick: 'Tina', more: 4 }), makeKin('cartwheeze', 6, { nick: 'Tina Junior' })], song: 'scrap', log: 'Tina is out of the bucket' },
  cellar: { field: 'cellar', foes: () => [makeKin('kombuchimp', 6), makeKin('kombuchimp', 6)], song: 'scrap', log: 'They have so many opinions', combo: true },
  glove: { field: 'lotb', foes: () => [makeKin('gutterpup', 7)], song: 'scrap', log: 'It has a glove. It has a shoe. It wants yours', wild: true, open: true },
  juke: { field: 'bar', foes: () => [makeKin('jukejaw', 12), makeKin('tabbytab', 8, { nick: 'Your Tab' })], boss: true, song: 'juke', log: 'Jukejaw clears its throat. Your tab gets up too' },
  // the Thursday board. One of you can take these on, and the other can join in
  l_deb: { field: 'street', foes: () => [makeKin('pinecrank', 7, { nick: 'Purl' }), makeKin('spokehog', 6, { nick: 'Needles' })], song: 'scrap', log: 'Deb doesn\'t look up', open: true, combo: true, cash: 10 },
  l_sable: { field: 'lotb', foes: () => [makeKin('fogget', 8, { nick: 'The List', more: 6 }), makeKin('kettlecraw', 8, { nick: 'Pour-Over' })], song: 'scrap', log: 'Sable checks a watch that isn\'t there', open: true, combo: true, cash: 15 },
  l_ron: { field: 'bar', foes: () => [makeKin('sluggage', 9, { nick: 'Triple Twenty' }), makeKin('honkadove', 9, { nick: 'Bullseye' })], song: 'scrap', log: 'Ron and Don high-five and miss', open: true, combo: true, cash: 20 },
  l_marge: { field: 'bar', foes: () => [makeKin('soapossum', 10, { nick: 'Night Shift' }), makeKin('tabbytab', 12, { nick: 'Everybody\'s Tab', more: 6 })], song: 'juke', log: 'Marge takes off her apron. Uh oh', open: true, combo: true, cash: 50 },
  wired: { field: 'alley', foes: () => { const c = makeKin('cartwheeze', 5, { wired: 1, more: 14, nick: 'Wired Cartwheeze' }), p = makeKin('honkadove', 2, { drained: 1, nick: 'Gray Honkadove' }); c.hp = statsOf(c).hp; return [c, p]; }, boss: true, song: 'wired', log: 'The cart is awake, and it is NOT okay' },
};
Object.assign(FIGHTS, FIGHTS3);
const pickOf = (l, n = Math.random()) => l[Math.floor(n * l.length)];
const PEOPLE = { ...CAST, ...CAST3 };
export const moodOf = t => /\?!|!\?|^(Wait|What)[.?]/.test(t) ? 'surprised' : /\b[A-Z]{3,}\b/.test(t.replace(/\b(TV|OK|BAM)\b/g, '')) ? 'angry' : /^\.\.\./.test(t) ? 'sad' : /!$/.test(t) ? 'happy' : 'calm';
export const healAll = S => { for (const m of [...S.team, ...S.box]) m.hp = statsOf(m).hp; };

export class Tale {
  constructor(app) { this.app = app; app.tale = this; this.busy = false; this.river = new River(this); }
  get S() { return this.app.state; }
  get T() { return this.app.together; }
  get room() { return this.T?.phase === 'in' && !!this.S && this.S.slot === this.T.net.code; }
  get full() { return this.room && this.T.net.full; }
  get alone() { return this.full && !this.T.here; } // the other one has a seat but isn't playing right now
  done(k) { return k in LIVE ? LIVE[k] : !!this.S.flags[k]; }
  isOpen(k) { return !!FIGHTS[k]?.open; }
  missing() { return [['breaker', 'power'], ['song', 'a song'], ['quarter', 'a red quarter']].filter(([k]) => !this.done(k)).map(q => q[1]); }
  wins() { return ['l_deb', 'l_sable'].filter(k => this.done(k)).length; } // the two that Marge asks for
  left() { const m = this.missing(); return m.length ? `My jukebox still needs ${m.length > 1 ? m.slice(0, -1).join(', ') + ' and ' + m.at(-1) : m[0]}.` : this.wins() < 2 ? 'It\'s ready. You\'re not. Win two fights first. Ask Deb, out front.' : ''; }
  c() { return { bg: this.S.bg, name: this.S.name, mate: this.T?.net?.mate?.name, done: k => this.done(k), left: () => this.left(), owes: () => this.river.owes(), tips: this.S.tips, led: this.S.led, two: this.full, money: this.S.money, rocks: this.S.found.bev }; }
  get part() { const S = this.S, m = this.full && this.T.net.mate; return m && m.bg === S.bg && this.T.net.slot === 'b' ? (S.bg === 'fish' ? 'guitar' : 'fish') : S.bg; } // two of the same: the second one reads the other part
  hero(bg) { const S = this.S, m = this.T?.net?.mate; return this.part === bg ? S.name || 'You' : this.full && m ? m.name || 'Your friend' : 'Roommate'; }
  who(w) { return w === '@f' ? this.hero('fish') : w === '@g' ? this.hero('guitar') : w === '@me' ? this.S.name || 'You' : w; }
  lines(l) { return l.map(q => { if (typeof q === 'string') return { who: '', t: q }; const m = /^\{(\w+)\} ?/.exec(q.t), t = m ? q.t.slice(m[0].length) : q.t; return { ...q, t, who: this.who(q.who || ''), face: this.faceOf(q.who || ''), mood: m?.[1] || (/^(Lon|Landroach|Skid)$/.test(q.who) && /!$/.test(t) ? 'angry' : moodOf(t)) }; }); }
  faceOf(w) { // whose portrait goes with a line: one of the two of you in what you're wearing, somebody from town, or a monster
    if (w[0] === '@') { const bg = w === '@f' ? 'fish' : w === '@g' ? 'guitar' : this.S.bg, me = w === '@me' || this.part === bg, m = me ? this.S : this.full && this.T.net.mate || {}; return { look: { ...lookOf(m), face: bg } }; }
    const k = W.WHO[w]; return !k ? null : k === 'speaker' ? { speaker: 1 } : KIN[k] ? { kin: k } : { look: PEOPLE[k] };
  }
  scene(id) { const f = W.SCENES[id]; return f ? this.lines(f(this.c())) : null; }
  say(l, then) { this.app.say('', this.lines(Array.isArray(l) ? l : [l]), then); }
  board(k) { const q = BOARD[k], t = this.S.tips; this.say([...(t[k] ? [] : q.hi), { t: q.ask, pick: [['Let\'s go', () => { t[k] = 1; this.fight(k); }], ['Not yet', () => { t[k] = 1; }]] }]); }
  goal() { const d = k => this.done(k); if (!d('rent')) return W.goal(d); if (!d('tab')) return 'Get a drink at The Last Call'; if (d('last')) return this.river.goal(); const m = this.missing(); return !d('juke') ? m.length ? 'Jukebox needs ' + m.join(', ').replace('a song', 'song').replace('a red', 'red') : this.wins() < 2 ? `Win fights at the bar, ${this.wins()} of 2` : 'Wake up the jukebox' : !d('clip') ? 'Go see the jukebox' : !d('sing') ? 'Sing one with Hollis' : !d('last') ? 'Have a drink. One.' : d('l_marge') ? 'More to come. Look around' : 'Top of the board: Marge'; }
  news() { const s = this.S.jseen; return !this.done('wake') ? false : !s || openLeads(this).some(l => !s.includes(l.id)); } // something in the journal you haven't seen
  wants(id) { // who has something for you
    const d = k => this.done(k), t = this.S.tips; if (!d('tab')) return false; if (this.river.wants(id)) return true; const q = { deb: () => !d('l_deb'), sable: () => d('l_deb') && !d('l_sable'), boone: () => !d('booned'), pilar: () => !d('lights') && !t.pilar, odette: () => !d('c_odette') && (d('glove') || !t.odette), imani: () => !d('c_imani') && (d('bookmark') || !t.imani), wren: () => !d('c_wren'), ron: () => !d('quarter') || !d('l_ron'), hollis: () => d('clip') && !d('sing'), marge: () => d('sing') && !d('last') || d('last') && !d('l_marge'), jukebox: () => d('breaker') && !d('juke') && (!d('song') || d('quarter') && this.wins() > 1), breaker: () => d('cellar') && d('lights') && !d('breaker') }[id]; return !!q?.(); }

  recap(k) { return W.RECAP[k]; }

  // --- steps ---
  async step(k, note = W.RECAP[k]) {
    if (this.done(k)) return false; if (!this.room) { this.apply(k, { mine: true }); return true; }
    this.stepping = this.app.time; const slow = setTimeout(() => this.app.tell('No signal. That\'ll count once you\'re back.', 3), 5000);
    try { const ok = await this.T.net.mark(k, note); if (ok) this.apply(k, { mine: true }); return ok; } catch { return false; } finally { clearTimeout(slow); this.stepping = 0; }
  }
  fromRoom(k, v) { if (!this.S || !this.room) return; this.apply(k, { mine: v.by === this.T.net.slot, late: this.T.net.serverNow() - v.at > 45000 }); }
  apply(k, o) {
    const S = this.S, a = this.app; if (S.flags[k]) return; S.flags[k] = 1; a.restore?.step(k); if (k.startsWith('still_')) S.flags.still = 1; if (k.startsWith('can_')) S.flags.cansplit = 1;
    const E = {
      keys: () => { S.money += 11; if (!o.late) { sfx('cash'); a.tell('Keys, and $11', 3); } },
      still_smash: () => { this.join(makeKin('honkadove', 4)); if (!o.late) { sfx('smash'); this.say(W.STILLVOTE.smash, () => a.tell('Honkadove is with you now')); } },
      still_sell: () => { S.money += 40; if (!o.late) { sfx('cash'); this.say(W.STILLVOTE.sell, () => a.tell('$40')); } },
      rent: () => { if (!o.late) this.card = 1; }, last: () => { if (!o.late) this.card = 2; },
      lights: () => { S.items.spud++; if (!o.late) { sfx('neon'); a.tell('A fuse, and a potato', 3); } }, breaker: () => { if (!o.late) { sfx('breaker'); setTimeout(() => sfx('neon'), 500); a.tell('The whole bar lights up', 3); } }, song: () => { if (!o.late && !o.mine) sfx('neon'); }, quarter: () => { if (!o.late) { sfx('coindrop'); a.tell('The red quarter', 3); } }, bookmark: () => { if (!o.late) sfx('item'); }, sing: () => { S.money += 12; if (!o.late) { sfx('win'); a.tell('Second place, and $12', 3); } }, juke: () => { S.money += 9; },
    }; E[k]?.(); this.river.apply(k, o); a.scenes.field.refresh?.(); if (!o.late) a.store();
  }
  // a room that was already going when this phone sat down: take over what has happened so far
  catchUp() { const N = this.T?.net; if (!this.room) return; for (const k in N.story) this.fromRoom(k, N.story[k]); for (const k in this.S.flags) if (this.S.flags[k] && !N.story[k] && FIGHTS[k]) N.mark(k, 'won').catch(() => {}); if (!this.S.team.length && !this.S.box.length) for (const q of ['kindlaze', 'penillon']) if (N.story['pick_' + q]?.by === N.slot) this.join(makeKin(q, 4));
    N.fb.get(N.room('trade')).then(s => { if (settleTrades(this.S, s.val() || {}, N.slot)) this.app.store(); }).catch(() => {}); }
  join(m) { const S = this.S; S.seen[m.kind] = 1; S.caught[m.kind] = (S.caught[m.kind] || 0) + 1; if (S.team.length < 3) S.team.push(m); else S.box.push(m); }

  seen(id) { if (this.S) this.S.tips[id === 'alley' ? 'wired' : id] = 1; } // watched it on the other one's phone
  // --- what happens where, looked at while walking ---
  // How to talk to each other: once per phone, the first quiet moment with both of you here
  lessonDue(G) { const a = this.app; return this.full && this.T.here && !a.set.talk && this.done('wake') && G.t > 4 && !a.toast && !G.fishing && this.T.mode !== '!' && !!a.voice?.ready && this.T.voiceOK; }
  events(G) {
    if (this.busy || this.T?.lead || this.T?.watch || (this.stepping && this.app.time - this.stepping < 20)) return; const S = this.S, a = this.app, d = k => this.done(k), Z = AREAS[S.area].zones, inZ = z => z && S.x > z[0] && S.x < z[0] + z[2] && S.y > z[1] && S.y < z[1] + z[3];
    if (this.T?.pub) { if (this.T.net.mate?.bye) return afterBye(a); if (this.T.waiting) return; if (this.T.here && !S.tips.stranger) { S.tips.stranger = 1; a.tell(STRANGER.hint, 6); } }
    if (this.card) { const n = this.card; this.card = false; return openCard(a, n); }
    if (d('keys') && S.area !== 'flat' && !S.tips.save) { S.tips.save = 1; return a.say('Saving', W.SAVING(!!this.room)); }
    if (d('keys') && !S.tips.book && G.t > 3 && !a.toast) { S.tips.book = 1; a.tell('Stuck? The book up top is your journal. It has hints.', 5); }
    if (this.lessonDue(G)) return openTalkLesson(a);
    if (this.river.events(G)) return;
    if (d('pound') && !S.team.length && !S.box.length) return this.pick();
    if (d('qstill') && !d('still')) this.ballot('still');
    if (!d('wake')) { if (S.area !== 'flat' || G.t < 1.2) return; if (this.alone) return this.nag(`Waiting for ${this.T.name} to get up`); return this.big('wake'); }
    if (S.area === 'flat' && inZ(Z.kitchen)) {
      if (!d('pound')) return this.big('kitchen', () => this.step('pound')); if (!S.team.length) return;
      if (!d('roaches')) return this.picked() ? this.fight('roaches') : this.nag(`${this.T.name} is still picking`);
      if (!d('landroach')) { if (!S.tips.landroach) return this.big('landroach', () => { S.tips.landroach = 1; this.fight('landroach'); }); if (!this.backed) return this.ready('landroach', 'Landroach taps his clipboard. Ready for round two?'); return; }
      if (!d('keys')) return this.big('truce', () => this.step('keys'));
    } else if (S.area === 'flat') this.backed = 0;
    if (S.area === 'bar') { if (!d('tab')) return G.t > 0.5 && this.big('tab', () => this.step('tab')); if (d('juke') && !d('clip')) return this.big('after', () => this.step('clip')); return; }
    if (S.area === 'strip') { if (d('booned') && !d('pals')) return this.big('booned', () => this.step('pals')); return; }
    if (S.area === 'cellar') { if (d('cellar')) return; if (!inZ(Z.den)) { this.backed = 0; return; } return this.backed ? null : this.ready('cellar', S.tips.cellar ? 'They\'re still down there, debating. Go again?' : 'Something down here is glugging. Go look?'); }
    if (S.area === 'block' && inZ(Z.alley)) {
      if (!d('lon')) { G.nudge(0, 26); return this.nag('Something\'s humming in there. Maybe ask Lon first.'); }
      if (!d('wired')) return this.backed ? null : this.ready('wired', S.tips.wired ? 'The cart\'s still in there, twitching. Go again?' : 'Something\'s humming back there. Go see what it is?', true);
      if (!d('qstill')) return this.big('still', () => this.step('qstill'));
    } else if (S.area === 'block') this.backed = 0;
  }
  nag(t) { const a = this.app; if (a.time - (this.nagT || -9) < 5) return; this.nagT = a.time; a.tell(t, 3); }
  needBoth() { if (!this.alone) return false; const a = this.app; if (a.time - (this.bothT || -99) > 25) { this.bothT = a.time; if (this.T.pub) this.say([{ t: STRANGER.absent(this.T.name), pick: [['Wait for them', null], ['Play on alone', () => playOnAlone(a, STRANGER.left(this.T.name))]] }]); else this.say(W.NOSOLO(this.T.name)); } return true; }
  big(id, then) { if (this.app.name !== 'field' || this.needBoth() || (this.full && this.T.fighting())) return; this.app.scene.stick = null; if (this.full) this.T.tell(id, async () => { if (id === 'wake') await this.step('wake'); if (id === 'rent') await this.step('rent'); then?.(); }); else this.app.say('', this.scene(id), () => { if (id === 'wake' || id === 'rent') this.step(id); then?.(); }); }
  ready(id, text, boss) { // asks before a big fight, and asks the other one too
    if (this.needBoth() || (this.full && this.T.fighting())) return; const a = this.app; a.scene.stick = null; this.backed = 1;
    const [sc, tip, what] = { wired: ['alley', 'wired', 'wants to go into the alley'], landroach: ['', '', 'wants to fight Landroach'], booned: ['boone', 'boone', 'wants to fight Boone'], cellar: ['cellar', 'cellar', 'wants to clear out the cellar'], juke: ['juke', 'juke', 'wants to wake up the jukebox'], ...ASKS3 }[id], go = () => { if (sc && !this.S.tips[tip]) this.big(sc, () => { this.S.tips[tip] = 1; this.fight(id); }); else this.fight(id); };
    a.say('', [{ t: text, pick: [['Let\'s go', () => { if (!this.full) return go(); this.busy = true; this.T.invite('boss', what, y => { if (!y) { this.busy = false; if (y !== null) a.tell(`${this.T.name} said not now`); return; } setTimeout(() => { this.busy = false; go(); }, 900); }); const b = this.asking = {}; setTimeout(() => { if (this.asking === b && this.T.asked) { this.busy = false; this.T.asked = null; a.tell(`No answer from ${this.T.name}`); } }, 20000); }], ['Not yet', null]] }]);
  }
  // --- the two strays ---
  picked() { return !this.full || (this.done('pick_kindlaze') && this.done('pick_penillon')); }
  pick() {
    const taken = this.full || this.room ? ['kindlaze', 'penillon'].filter(k => this.T.net.story['pick_' + k]) : []; if (taken.length === 1) { const k = taken[0] === 'kindlaze' ? 'penillon' : 'kindlaze'; return this.choose(k, W.PICKTEXT.taken(this.T.name)); }
    openPick(this.app, k => this.choose(k));
  }
  async choose(k, note) {
    if (this.choosing || this.S.team.length || this.S.box.length) return; this.choosing = true; const o = k === 'kindlaze' ? 'penillon' : 'kindlaze', a = this.app; this.busy = true; let got = k; // a second tap while the first is on its way does nothing
    if (this.room) { try { if (!await this.T.net.mark('pick_' + k)) { got = o; note = W.PICKTEXT.taken(this.T.name); await this.T.net.mark('pick_' + o); } } catch { this.busy = this.choosing = false; return a.tell('No signal. Try again.'); } this.S.flags['pick_' + got] = 1; } else { this.S.flags.pick_kindlaze = this.S.flags.pick_penillon = 1; }
    if (!this.S.team.length) this.join(makeKin(got, 4)); if (!this.room) this.join(makeKin(o, 4)); this.S.stones = Math.max(this.S.stones, 1); sfx('catch'); a.over = null; a.store(); this.busy = this.choosing = false;
    this.say([note || `${KIN[got].name} is with you now.`, ...(this.room ? [] : [W.PICKTEXT.both])]);
  }
  // --- the vote ---
  ballot(k) { if (!this.S.voted[k]) { if (!(this.full && this.T.mode === '!')) this.vote(k); } else if (this.full && !this.tallying) this.tally(k); }
  vote(k) { const B = BALLOTS[k]; openVote(this.app, B.q, B.a, async i => { this.S.voted[k] = i + 1; this.app.over = null; sfx('vote'); if (!this.full) return this.step(B.steps[i]); try { await this.T.net.vote(k, i); } catch { this.S.voted[k] = 0; return this.app.tell('No signal. Try again.'); } this.app.tell(`Voted. Waiting for ${this.T.name}`, 3); this.tally(k); }); }
  tally(k) { const B = BALLOTS[k], v = this.T.net.votes?.[k], r = this.T.settle(k, v); if (!r) { if (v?.[this.T.net.slot] === undefined) this.S.voted[k] = 0; return; } this.tallying = true; const go = () => { this.tallying = false; this.step(B.steps[r.pick]); }; if (!r.tie) return go(); sfx('coinflip'); this.app.tell('A tie! Flipping a coin...', 2); setTimeout(() => { this.app.tell(`${B.a[r.pick]} wins`, 3); setTimeout(go, 1200); }, 1700); }

  // --- fights ---
  setup(def) { const S = this.S; return { field: def.field, team: S.team, foes: def.foes, seed: (Math.random() * 1e9) | 0, wild: !!def.wild, stones: S.stones, boss: !!def.boss, bag: S.items, perk: S.bg, ...(def.combo || this.done('cellar') ? { combo: 1 } : {}) }; }
  async start(def, info, claim) { // claim: the name this fight goes by in the room, so only one of us can start it
    const a = this.app, S = this.S; if (a.name !== 'field' || a.fade) return; // already on the way into one
    if (this.busy || !S.team.some(m => m.hp > 0)) return; this.T?.drop(); this.busy = true; a.scene.stick = null; info.foes = def.foes.map(f => f.kind); for (const f of def.foes) S.seen[f.kind] ||= 1;
    try {
      let F, by = 'a'; if (!this.room) F = new SoloFight(this.setup(def)); else {
        const N = this.T.net, id = newId(), had = N.wild[claim]; if (info.story && had && had.by !== N.slot && this.T.mode === '!' && N.serverNow() - had.t < 900000) { this.busy = false; return this.enter({ id: had.f, key: claim }); } // they've already started this one, so join it instead of starting a second
        by = N.slot; if (!await N.claimWild(claim, id)) { this.busy = false; const w = N.wild[claim]; if (info.story && w && w.by !== N.slot) this.T.pending = { id: w.f, key: claim, t: a.time }; else a.tell(`${this.T.name} got there first`); return; }
        if (S.lastFight && S.lastFight !== id) N.fb.remove(N.room('fight/' + S.lastFight)).catch(() => {}); S.lastFight = id; F = await SharedFight.begin(N, id, this.setup(def));
      }
      sfx('alert'); this.T?.toFight(); a.go('fight', { F, by, info: { ...info, lead: true, both: info.story && !this.isOpen(info.story) && this.full } }); setTimeout(() => { this.busy = false; }, 600);
    } catch { this.busy = false; a.tell('The line dropped. Try that again.'); }
  }
  fight(id) { const d = FIGHTS[id]; if (!d.open && this.needBoth()) return; return this.start({ ...d, foes: d.foes(this.full) }, { story: id, boss: d.boss, song: d.song, log: d.log, calls: d.calls, first: d.first && !this.S.tips.fight }, 's_' + id); }
  wild(w) { if (w.story) return this.fight(w.story); return this.start({ field: w.field, foes: [makeKin(w.kind, w.lv, w.gray ? { drained: 1 } : {})], wild: true }, { wildId: w.id, first: !this.S.tips.fight }, w.id); }
  async enter(p, tap) { // the other one is in a fight: get in there. p: { id, key }. tap: they pressed Join fight, which beats whatever else was going on
    const a = this.app, N = this.T.net, S = this.S; if (this.joining) return; if (a.name !== 'field' || a.fade) { this.T.pending ||= { ...p, t: p.t ?? a.time }; return; } if (!S.team.some(m => m.hp > 0)) return a.tell('Your monsters are worn out. Rest first.');
    if (tap) { this.T.drop(); if (this.T.lead) { this.T.lead = null; N.endTalk(); } if (a.talk) { a.talk = null; this.backed = 0; } a.over = null; if (this.T.asked) { this.T.asked = null; this.asking = null; this.busy = false; } a.scene.fishing = null; a.scene.stick = null; }
    if (this.busy) { if (tap) a.tell('One second...'); this.T.pending ||= { ...p, t: a.time }; return; } this.busy = this.joining = true; a.tell('Joining...', 12);
    try {
      let F; for (let i = 0; ; i++) { F = new SharedFight(N, p.id); try { await F.listen(); break; } catch (e) { F.close(); if (e.message !== 'no-fight' || i > 7 || !this.T.here) throw e; await new Promise(r => setTimeout(r, 500)); } } // theirs may still be on its way up
      const story = p.key.startsWith('s_') ? p.key.slice(2) : null, d = FIGHTS[story];
      if (F.s.over || (F.s.who.length > 1 && !F.s.who.includes(N.slot)) || (F.s.who.length > 1 && !story)) { F.close(); this.busy = this.joining = false; a.toast = null; if (!story || tap) a.tell('That fight just ended'); return; }
      if (!F.s.who.includes(N.slot) && !await F.send({ join: { team: S.team, stones: S.stones, bag: S.items, perk: S.bg } })) { const over = F.s.over; F.close(); this.busy = this.joining = false; return a.tell(over ? 'That fight just ended' : 'Couldn\'t get in. Try again.'); }
      sfx('alert'); a.over = null; a.toast = null; this.T?.toFight(); a.go('fight', { F, by: N.slot, info: { story, boss: !!d?.boss, song: d?.song, wildId: story ? null : p.key, first: d?.first && !S.tips.fight } });
    } catch (e) { a.tell(e.message === 'no-fight' ? 'That fight just ended' : 'The line dropped. Try that again.'); } this.busy = this.joining = false;
  }
  async resume(b) { // a fight that was going when the page closed
    const a = this.app, S = this.S; if (b.s) return a.go('fight', { F: new SoloFight(null, b.s), by: 'a', info: b.info }, 'dark');
    try { const F = new SharedFight(this.T.net, b.fid); await F.listen(); if (!F.s.over && F.s.who.includes(this.T.net.slot)) return a.go('fight', { F, by: this.T.net.slot, info: b.info }, 'dark'); F.close(); } catch { /* gone */ } S.battle = null; a.go('field', {}, 'dark');
  }
  after(s, by, info) { // the fight is over: what you won, or where you wake up
    const a = this.app, S = this.S, won = s.over === 'win', back = then => { a.store(); a.go('field', { after: then }); };
    if (s.over === 'left') return back();
    if (!won) {
      music(null); if (info.story) S.tips['lost_' + info.story] = 1;
      const ripe = S.tips.grow && [...S.team, ...S.box].find(canGrow); return this.say([...W.LOST, ...(ripe ? [W3.GROW.hint(nameOf(ripe))] : info.boss ? [W.LOSTBOSS] : [])], () => { a.go('field', { after: () => a.tell(S.camp ? 'You woke up at the bus stop' : 'You woke up on the couch', 3) }, 'dark'); const sw = a.fade.swap; a.fade.swap = () => { const A = AREAS[S.camp === 'stop' ? 'block' : S.camp] || AREAS.flat, p = A.spots[S.camp ? 'stop' : 'start_a']; S.area = A.id; [S.x, S.y] = p; S.dir = 'down'; healAll(S); sw(); sfx('heal'); a.store(); }; });
    }
    if (info.boss && s.beaten.length) S.led = this.braggart(s.beaten.at(-1).by);
    music(null); sfx('win'); const L = [], ups = rewards(s, S.team, by), mine = s.caught.filter(q => q.by === by).map(q => q.mon);
    for (const m of mine) { if (m.drained) { delete m.drained; L.push(`${KIN[m.kind].name}\'s color comes back, starting at the feet.`); } const mm = { ...m, hp: Math.max(1, Math.round(statsOf(m).hp * 0.6)) }, n = nameOf(m), full = S.team.length >= 3; this.join(mm); L.push(pickOf(W.JOIN(n)), full ? 'Your crew\'s full, so it\'ll wait on the couch at home.' : `${n} joined your crew!`); }
    for (const q of s.caught) if (q.by !== by) L.push(`${this.T.name} caught ${nameOf(q.mon)}.`);
    if (!s.caught.length && !info.story) L.push(pickOf(W.WINS));
    let cash = s.beaten.reduce((n, b) => n + 3 + b.level * 2 + (b.wired ? 25 : KIN[b.kind].tall ? 12 : 0), 0); S.money += cash; L.push({ t: `You found $${cash}.`, run: () => sfx('cash') });
    for (const u of ups) if (u.ups) L.push({ t: `${nameOf(S.team[u.i])} is level ${u.level} now!`, run: () => sfx('level') });
    const r = hash(S.fights, 3, S.time | 0); if (info.wildId || info.boss) { if (r < 0.42 || info.boss) { const k = pickOf(['burrito', 'coffee', 'tape'], hash(S.fights, 8)); S.items[k]++; L.push({ t: `It dropped a ${ITEMS[k].short.toLowerCase() === 'tape' ? 'roll of duct tape' : ITEMS[k].name.toLowerCase()}.`, run: () => sfx('item') }); } if (r > 0.3 && S.stones < 9) { const n = 1 + (r > 0.7); S.stones += n; L.push(`You picked up ${n > 1 ? n + ' rocks' : 'a rock'}.`); } }
    for (const m of S.team) if (m.hp > 0) m.hp = Math.min(statsOf(m).hp, Math.round(m.hp + statsOf(m).hp * 0.3)); else m.hp = 1;
    if (info.story === 'roaches') { healAll(S); L.push('You all split a cold slice. Everybody feels better.'); } if (['landroach', 'wired', 'booned', 'juke', 'billed', 'grays', 'isle', 'nine'].includes(info.story)) healAll(S); if (info.story === 'glove') L.push({ t: W2.FINDS.glove, run: () => sfx('item') }); if (info.story === 'paddle') L.push({ t: W3.FINDS3.paddle, run: () => sfx('item') }); if (info.story === 'guard') L.push(...W3.QUIZ.out); if (info.wildId && s.beaten.length && s.units.some(u => u.side === 'foe' && u.mon.drained)) L.push(W3.FINDS3.gray); if (BOARD[info.story]) { const pot = FIGHTS[info.story].cash; S.money += pot; L.push(...BOARD[info.story].win, { t: info.story === 'l_penn' ? `He pays you $${pot}. In coins, from under a wing.` : `Your names go up on the board. $${pot} from the pot.`, run: () => sfx('cash') }); healAll(S); } if (info.story === 'juke') L.push('Your tab lies down and stays down.');
    if (info.wildId && !this.room) S.gone[info.wildId] = S.time;
    if (info.story && !this.done(info.story)) { this.apply(info.story, { mine: true }); if (this.room) this.T.net.mark(info.story, W.RECAP[info.story] || 'won').catch(() => {}); if (info.story === 'guard') this.step('slip'); } a.store();
    const T = this.T, F0 = info.lead || !this.room || !T.here ? null : this.farFrom(); this.say(L, () => { if (!F0 || !T.here) return back(); a.say('', [{ t: `Stay with ${T.name}, or go back to where you were?`, pick: [[`Stay with ${T.name}`, () => { S.area = T.area || S.area; [S.x, S.y] = near(T.p || S, a.scenes.field.free, S.area); back(); }], ['Go back', () => back()]] }]); });
  }

  // Who landed the last hit on a boss, as 'fish' or 'guitar'. Both phones come to the same answer
  braggart(seat) {
    const mine = !this.room || !this.T.net || !seat || seat === this.T.net.slot;
    return mine ? this.part : this.part === 'fish' ? 'guitar' : 'fish';
  }
  farFrom() { const T = this.T, S = this.S, p = T.p; return !!p && !!AREAS[T.area] && (T.area !== S.area || Math.hypot(p.x - S.x, p.y - S.y) > 110); } // is my friend somewhere else

  // --- people and things ---
  talk(id) {
    const a = this.app, S = this.S; if (id === 'noor') return openShop(a);
    if (id === 'lon' && this.done('still') && !this.done('rent')) return this.big('rent');
    if (this.river.talk(id)) return; if (this.talk2(id)) return; const l = W.TALK[id]?.(this.c()); if (!l) return; const first = (id === 'lon' && !this.done('lon')) || (id === 'bev' && !S.found.bev);
    this.say(l, () => { if (!first) return; if (id === 'lon') this.step('lon'); if (id === 'bev') { S.found.bev = 1; S.stones += 3; sfx('item'); a.tell('3 rocks'); this.step('bev'); a.store(); } });
  }
  talk2(id) { // chapter two's people who do more than talk. True when it was one of those
    const a = this.app, S = this.S, d = k => this.done(k), give = (k, l) => { this.say(l, () => this.step(k)); return true; }; if (!d('tab') && id !== 'pilar') return false; if (['pilar', 'odette', 'imani'].includes(id)) S.tips[id] = 1;
    const bk = { deb: 'l_deb', sable: d('l_deb') ? 'l_sable' : '', ron: d('quarter') ? 'l_ron' : '', don: d('quarter') ? 'l_ron' : '', marge: d('last') ? 'l_marge' : '' }[id]; if (bk && !d(bk)) return this.board(bk), true;
    if (id === 'pilar' && d('lights')) return openShop(a, 'pilar'), true;
    if (id === 'odette' && d('glove') && !d('c_odette')) return give('c_odette', W2.GIVE.odette); if (id === 'imani' && d('bookmark') && !d('c_imani')) return give('c_imani', W2.GIVE.imani);
    if (id === 'boone' && !d('booned')) return this.ready('booned', S.tips.boone ? 'Boone\'s still on that pole. Go again?' : 'Boone\'s standing right where the light goes. Go have a word?'), true;
    if (id === 'marge' && d('sing') && !d('last')) return this.big('last', () => this.step('last')), true;
    if ((id === 'ron' || id === 'don') && !d('quarter')) return this.darts(), true; if (id === 'wren' && !d('c_wren')) return this.wren(), true; if (id === 'hollis' && d('clip')) return this.sing(), true; return false;
  }
  darts() {
    const a = this.app, S = this.S, play = () => openDarts(a, n => { if (n === null) return; if (n >= 90) return this.say(W2.DARTS.win, () => this.step('quarter')); S.tips.darts = (S.tips.darts || 0) + 1; sfx('no'); if (S.tips.darts >= 5) return this.say(W2.DARTS.pity, () => this.step('quarter')); this.say([{ who: 'Ron', t: `${n}. ${W2.DARTS.lose[S.tips.darts % 3]}` }, { t: 'Throw again?', pick: [['Give me the darts', play], ['Later', null]] }]); });
    if (S.tips.darts) return play(); this.say(W2.DARTS.hi, play);
  }
  wren() { // three claims, and then the same three questions again in another order
    const a = this.app, Q = W2.WREN, said = [], mix = l => l.map(q => [Math.random(), q]).sort((x, y) => x[0] - y[0]).map(q => q[1]), face = this.faceOf('Wren'), ask = (t, opts, then) => a.say('Wren', [{ who: 'Wren', t, face, mood: 'calm', pick: mix(opts).map(o => [o, () => then(o)]) }]);
    const again = (l, ok) => { if (!l.length) return ok ? this.say(Q.good, () => this.step('c_wren')) : this.say(Q.liar); const i = l[0]; ask(Q.ask[i], Q.tell[i][1], o => again(l.slice(1), ok && o === said[i])); }, tell = i => i > 2 ? again(mix([0, 1, 2]), true) : ask(Q.tell[i][0], Q.tell[i][1], o => { said[i] = o; tell(i + 1); }); this.say(Q.hi, () => tell(0));
  }
  sing() { const a = this.app, go = () => openSing(a, p => { if (p === null) return; const m = /^\{(\w+)\} ?(.*)/.exec(W2.SING.end(p)); this.say([{ who: 'Hollis', t: `{${m[1]}}${Math.round(p * 100)} percent! ${m[2]}` }, ...(this.done('sing') ? [] : W2.SING.win)], () => { if (!this.done('sing')) this.step('sing'); }); }); if (this.done('sing')) return this.say([...W2.SING.again, { t: 'Sing it again?', pick: [['Hand me the mic', go], ['Not tonight', null]] }]); this.say(W2.SING.hi, go); }
  jukebox() {
    const a = this.app, d = k => this.done(k); if (!d('breaker')) return this.say(W2.LOOK2.jukeoff); if (!d('song')) return openSong(a); if (!d('quarter')) return this.say('It wants a quarter. A red one. It spits your regular one back at you.'); if (this.wins() < 2) return this.say([{ who: 'Marge', t: '{angry}Hands off till you\'ve won two fights in here. House rule. It bit a guy.' }, { who: 'Marge', t: '{calm}Start with Deb, out front.' }]);
    this.ready('juke', this.S.tips.juke ? 'It\'s humming the song at you. Go again?' : 'Power, song, quarter. Drop it in?');
  }
  look(id, G) {
    const a = this.app, S = this.S; if (this.river.look(id, G)) return; if (id === 'counter') return this.talk('marge'); if (id === 'jukebox') return this.jukebox(); if (id === 'stage' && this.done('clip')) return this.sing(); if (id === 'truck') return this.talk('pilar');
    if (id === 'breaker') return this.done('breaker') ? this.say(W2.LOOK2.done) : this.done('lights') ? openBreaker(a) : this.say(W2.LOOK2.nofuse);
    if (id === 'rinse' && this.done('tab') && !this.done('bookmark')) return this.say(W2.FINDS.bookmark, () => this.step('bookmark'));
    const R = this.done('tab') && W2.RECEIPTS.find(r => r.id === id); if (R && !S.found[id]) return this.say([{ t: R.say[0], run: () => { S.found[id] = 1; sfx('item'); } }], () => { if (W2.RECEIPTS.some(r => !S.found[r.id]) || S.found.thurs) { const n = W2.RECEIPTS.filter(r => S.found[r.id]).length; a.tell(`Receipts from Thursday: ${n} of 5`, 3); return a.store(); } S.found.thurs = 1; this.join(makeKin('tabbytab', 8, {})); sfx('catch'); this.say(W2.THURSDAY, () => { a.tell('Tabby Tab is with you now', 3); a.store(); }); }); if (id === 'stop') return a.say('', [...this.lines(S.camp ? [] : W.REST.first), { t: W.REST.ask, pick: [['Sit down', () => G.rest()], ['Keep going', null]] }]);
    if (id === 'fishing') return G.fish(); if (id === 'store') return openShop(a);
    if (id === 'couch' && S.team.length && S.found.couch) return a.say('', [{ t: 'Flop on the couch for a minute? Everybody patches up.', pick: [['Flop', () => G.rest(true)], ['No time', null]] }]);
    const q = W.LOOK[id]; let l = typeof q === 'function' ? q(this.c()) : q; if (!l) return a.tell('Nothing there'); l = this.lines(l);
    const f = W.FOUND[id]; if (f && !S.found[id]) { S.found[id] = 1; const give = { couch: () => S.items.burrito++, plant: () => S.items.coffee++, boxes: () => S.items.tape++, curbcouch: () => { S.money += 3; S.stones++; }, dumpster: () => S.items.burrito++, bench: () => S.items.tape++, laundry: () => { S.money += 2; }, drain: () => S.items.coffee++ }[id]; l.push({ who: '', t: f, run: () => { give(); sfx('item'); } }); return a.say('', l, () => a.store()); }
    a.say('', l);
  }
  shop(who, first) { const go = () => openShop(this.app, who); if (first) this.say(first, go); else go(); }
  exit(e, G) { if (e.id === 'frontdoor' && !this.done('keys')) { G.nudge(0, -18); return this.say(W.NOPANTS); } G.travel(e); }
}
