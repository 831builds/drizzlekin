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
import { openPick, openVote, openCard, openShop } from './pack.js';

export const newState = (me = {}, slot = 'solo') => ({ v: 2, slot, name: me.name || '', bg: me.bg || 'fish', look: me.look || {}, coat: me.coat || 'yellow', area: 'flat', x: 0, y: 0, dir: 'down', flags: {}, team: [], box: [], stones: 0, money: 4, items: { burrito: 0, coffee: 0, tape: 0 }, found: {}, seen: {}, caught: {}, gone: {}, camp: '', time: 0, fights: 0, battle: null, tips: {}, trades: [], voted: {} });
const FIGHTS = {
  roaches: { field: 'kitchen', foes: () => [makeKin('sublet', 2), makeKin('sublet', 2)], song: 'scrap', log: 'Two small roaches, one big attitude', first: true },
  landroach: { field: 'kitchen', foes: () => [makeKin('landroach', 3)], boss: true, song: 'landlord', log: 'Landroach straightens his tie' },
  wired: { field: 'alley', foes: () => { const c = makeKin('cartwheeze', 5, { wired: 1, more: 14, nick: 'Wired Cartwheeze' }), p = makeKin('honkadove', 2, { drained: 1, nick: 'Gray Honkadove' }); c.hp = statsOf(c).hp; return [c, p]; }, boss: true, song: 'wired', log: 'The cart is awake, and it is NOT okay' },
};
const pickOf = (l, n = Math.random()) => l[Math.floor(n * l.length)];
const PEOPLE = { ...CAST, ...CAST3 };
export const moodOf = t => /\?!|!\?|^(Wait|What)[.?]/.test(t) ? 'surprised' : /\b[A-Z]{3,}\b/.test(t.replace(/\b(TV|OK|BAM)\b/g, '')) ? 'angry' : /^\.\.\./.test(t) ? 'sad' : /!$/.test(t) ? 'happy' : 'calm';
export const healAll = S => { for (const m of [...S.team, ...S.box]) m.hp = statsOf(m).hp; };

export class Tale {
  constructor(app) { this.app = app; app.tale = this; this.busy = false; }
  get S() { return this.app.state; }
  get T() { return this.app.together; }
  get room() { return this.T?.phase === 'in' && !!this.S && this.S.slot === this.T.net.code; }
  get full() { return this.room && this.T.net.full; }
  get alone() { return this.full && !this.T.here; } // the other one has a seat but isn't playing right now
  done(k) { return !!this.S.flags[k]; }
  c() { return { bg: this.S.bg, name: this.S.name, mate: this.T?.net?.mate?.name, done: k => this.done(k), two: this.full, rocks: this.S.found.bev }; }
  get part() { const S = this.S, m = this.full && this.T.net.mate; return m && m.bg === S.bg && this.T.net.slot === 'b' ? (S.bg === 'fish' ? 'guitar' : 'fish') : S.bg; } // two of the same: the second one reads the other part
  hero(bg) { const S = this.S, m = this.T?.net?.mate; return this.part === bg ? S.name || 'You' : this.full && m ? m.name || 'Your friend' : 'Roommate'; }
  who(w) { return w === '@f' ? this.hero('fish') : w === '@g' ? this.hero('guitar') : w === '@me' ? this.S.name || 'You' : w; }
  lines(l) { return l.map(q => { if (typeof q === 'string') return { who: '', t: q }; const m = /^\{(\w+)\} ?/.exec(q.t), t = m ? q.t.slice(m[0].length) : q.t; return { ...q, t, who: this.who(q.who || ''), face: this.faceOf(q.who || ''), mood: m?.[1] || (/^(Lon|Landroach|Skid)$/.test(q.who) && /!$/.test(t) ? 'angry' : moodOf(t)) }; }); }
  faceOf(w) { // whose portrait goes with a line: one of the two of you in what you're wearing, somebody from town, or a monster
    if (w[0] === '@') { const bg = w === '@f' ? 'fish' : w === '@g' ? 'guitar' : this.S.bg, me = w === '@me' || this.part === bg, m = me ? this.S : this.full && this.T.net.mate || {}; return { look: { ...lookOf(m), face: bg } }; }
    const k = W.WHO[w]; return !k ? null : KIN[k] ? { kin: k } : { look: PEOPLE[k] };
  }
  scene(id) { const f = W.SCENES[id]; return f ? this.lines(f()) : null; }
  say(l, then) { this.app.say('', this.lines(Array.isArray(l) ? l : [l]), then); }
  goal() { return W.goal(k => this.done(k)); }

  // --- steps ---
  async step(k, note = W.RECAP[k]) {
    if (this.done(k)) return false; if (!this.room) { this.apply(k, { mine: true }); return true; }
    this.stepping = this.app.time; const slow = setTimeout(() => this.app.tell('No signal. That\'ll count once you\'re back.', 3), 5000);
    try { const ok = await this.T.net.mark(k, note); if (ok) this.apply(k, { mine: true }); return ok; } catch { return false; } finally { clearTimeout(slow); this.stepping = 0; }
  }
  fromRoom(k, v) { if (!this.S || !this.room) return; this.apply(k, { mine: v.by === this.T.net.slot, late: this.T.net.serverNow() - v.at > 45000 }); }
  apply(k, o) {
    const S = this.S, a = this.app; if (S.flags[k]) return; S.flags[k] = 1; if (k.startsWith('still_')) S.flags.still = 1;
    const E = {
      keys: () => { S.money += 11; if (!o.late) { sfx('cash'); a.tell('Keys, and $11', 3); } },
      still_smash: () => { this.join(makeKin('honkadove', 4)); if (!o.late) { sfx('smash'); this.say(W.STILLVOTE.smash, () => a.tell('Honkadove is with you now')); } },
      still_sell: () => { S.money += 40; if (!o.late) { sfx('cash'); this.say(W.STILLVOTE.sell, () => a.tell('$40')); } },
      rent: () => { if (!o.late) this.card = true; },
    }; E[k]?.(); a.scenes.field.refresh?.(); if (!o.late) a.store();
  }
  // a room that was already going when this phone sat down: take over what has happened so far
  catchUp() { const N = this.T?.net; if (!this.room) return; for (const k in N.story) this.fromRoom(k, N.story[k]); for (const k in this.S.flags) if (this.S.flags[k] && !N.story[k] && FIGHTS[k]) N.mark(k, 'won').catch(() => {}); if (!this.S.team.length && !this.S.box.length) for (const q of ['kindlaze', 'penillon']) if (N.story['pick_' + q]?.by === N.slot) this.join(makeKin(q, 4));
    N.fb.get(N.room('trade')).then(s => { if (settleTrades(this.S, s.val() || {}, N.slot)) this.app.store(); }).catch(() => {}); }
  join(m) { const S = this.S; S.seen[m.kind] = 1; S.caught[m.kind] = (S.caught[m.kind] || 0) + 1; if (S.team.length < 3) S.team.push(m); else S.box.push(m); }

  seen(id) { if (this.S) this.S.tips[id === 'alley' ? 'wired' : id] = 1; } // watched it on the other one's phone
  // --- what happens where, looked at while walking ---
  events(G) {
    if (this.busy || this.T?.lead || this.T?.watch || (this.stepping && this.app.time - this.stepping < 20)) return; const S = this.S, a = this.app, d = k => this.done(k), Z = AREAS[S.area].zones, inZ = z => z && S.x > z[0] && S.x < z[0] + z[2] && S.y > z[1] && S.y < z[1] + z[3];
    if (this.card) { this.card = false; return openCard(a); }
    if (d('pound') && !S.team.length && !S.box.length) return this.pick();
    if (d('qstill') && !d('still')) { if (!S.voted.still) return this.full && this.T.mode === '!' ? undefined : this.vote(); if (this.full && !this.tallying) this.tally(); }
    if (!d('wake')) { if (S.area !== 'flat' || G.t < 1.2) return; if (this.alone) return this.nag(`Waiting for ${this.T.name} to get up`); return this.big('wake'); }
    if (S.area === 'flat' && inZ(Z.kitchen)) {
      if (!d('pound')) return this.big('kitchen', () => this.step('pound')); if (!S.team.length) return;
      if (!d('roaches')) return this.picked() ? this.fight('roaches') : this.nag(`${this.T.name} is still picking`);
      if (!d('landroach')) { if (!S.tips.landroach) return this.big('landroach', () => { S.tips.landroach = 1; this.fight('landroach'); }); if (!this.backed) return this.ready('landroach', 'Landroach taps his clipboard. Ready for round two?'); return; }
      if (!d('keys')) return this.big('truce', () => this.step('keys'));
    } else if (S.area === 'flat') this.backed = 0;
    if (S.area === 'block' && inZ(Z.alley)) {
      if (!d('lon')) { G.nudge(0, 26); return this.nag('Something\'s humming in there. Maybe ask Lon first.'); }
      if (!d('wired')) return this.backed ? null : this.ready('wired', S.tips.wired ? 'The cart\'s still in there, twitching. Go again?' : 'Something\'s humming back there. Go see what it is?', true);
      if (!d('qstill')) return this.big('still', () => this.step('qstill'));
    } else if (S.area === 'block') this.backed = 0;
  }
  nag(t) { const a = this.app; if (a.time - (this.nagT || -9) < 5) return; this.nagT = a.time; a.tell(t, 3); }
  needBoth() { if (!this.alone) return false; const a = this.app; if (a.time - (this.bothT || -99) > 25) { this.bothT = a.time; this.say(W.NOSOLO(this.T.name)); } return true; }
  big(id, then) { if (this.app.name !== 'field' || this.needBoth() || (this.full && this.T.fighting())) return; this.app.scene.stick = null; if (this.full) this.T.tell(id, async () => { if (id === 'wake') await this.step('wake'); if (id === 'rent') await this.step('rent'); then?.(); }); else this.app.say('', this.scene(id), () => { if (id === 'wake' || id === 'rent') this.step(id); then?.(); }); }
  ready(id, text, boss) { // asks before a big fight, and asks the other one too
    if (this.needBoth() || (this.full && this.T.fighting())) return; const a = this.app; a.scene.stick = null; this.backed = 1;
    const go = () => { if (id === 'wired' && !this.S.tips.wired) this.big('alley', () => { this.S.tips.wired = 1; this.fight(id); }); else this.fight(id); };
    a.say('', [{ t: text, pick: [['Let\'s go', () => { if (!this.full) return go(); this.busy = true; this.T.invite('boss', id === 'wired' ? 'wants to go into the alley' : 'wants to fight Landroach', y => { if (!y) { this.busy = false; if (y !== null) a.tell(`${this.T.name} said not now`); return; } setTimeout(() => { this.busy = false; go(); }, 900); }); const b = this.asking = {}; setTimeout(() => { if (this.asking === b && this.T.asked) { this.busy = false; this.T.asked = null; a.tell(`No answer from ${this.T.name}`); } }, 20000); }], ['Not yet', null]] }]);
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
  vote() { openVote(this.app, W.STILLVOTE.q, W.STILLVOTE.a, async i => { this.S.voted.still = i + 1; this.app.over = null; sfx('vote'); if (!this.full) return this.step(i ? 'still_sell' : 'still_smash'); try { await this.T.net.vote('still', i); } catch { this.S.voted.still = 0; return this.app.tell('No signal. Try again.'); } this.app.tell(`Voted. Waiting for ${this.T.name}`, 3); this.tally(); }); }
  tally() { const v = this.T.net.votes?.still, r = this.T.settle('still', v); if (!r) { if (v?.[this.T.net.slot] === undefined) this.S.voted.still = 0; return; } this.tallying = true; const go = () => { this.tallying = false; this.step(r.pick ? 'still_sell' : 'still_smash'); }; if (!r.tie) return go(); sfx('coinflip'); this.app.tell('A tie! Flipping a coin...', 2); setTimeout(() => { this.app.tell(`${W.STILLVOTE.a[r.pick]} wins`, 3); setTimeout(go, 1200); }, 1700); }

  // --- fights ---
  setup(def) { const S = this.S; return { field: def.field, team: S.team, foes: def.foes, seed: (Math.random() * 1e9) | 0, wild: !!def.wild, stones: S.stones, boss: !!def.boss, bag: S.items, perk: S.bg }; }
  async start(def, info, claim) { // claim: the name this fight goes by in the room, so only one of us can start it
    const a = this.app, S = this.S; if (a.name !== 'field' || a.fade) return; // already on the way into one
    if (this.busy || !S.team.some(m => m.hp > 0)) return; this.T?.drop(); this.busy = true; a.scene.stick = null; info.foes = def.foes.map(f => f.kind); for (const f of def.foes) S.seen[f.kind] ||= 1;
    try {
      let F, by = 'a'; if (!this.room) F = new SoloFight(this.setup(def)); else {
        const N = this.T.net, id = newId(), had = N.wild[claim]; if (info.story && had && had.by !== N.slot && this.T.mode === '!' && N.serverNow() - had.t < 900000) { this.busy = false; return this.enter({ id: had.f, key: claim }); } // they've already started this one, so join it instead of starting a second
        by = N.slot; if (!await N.claimWild(claim, id)) { this.busy = false; const w = N.wild[claim]; if (info.story && w && w.by !== N.slot) this.T.pending = { id: w.f, key: claim, t: a.time }; else a.tell(`${this.T.name} got there first`); return; }
        if (S.lastFight && S.lastFight !== id) N.fb.remove(N.room('fight/' + S.lastFight)).catch(() => {}); S.lastFight = id; F = await SharedFight.begin(N, id, this.setup(def));
      }
      sfx('alert'); this.T?.toFight(); a.go('fight', { F, by, info: { ...info, lead: true, both: info.story && this.full } }); setTimeout(() => { this.busy = false; }, 600);
    } catch { this.busy = false; a.tell('The line dropped. Try that again.'); }
  }
  fight(id) { if (this.needBoth()) return; const d = FIGHTS[id]; return this.start({ ...d, foes: d.foes() }, { story: id, boss: d.boss, song: d.song, log: d.log, first: d.first && !this.S.tips.fight }, 's_' + id); }
  wild(w) { return this.start({ field: w.field, foes: [makeKin(w.kind, w.lv)], wild: true }, { wildId: w.id, first: !this.S.tips.fight }, w.id); }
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
      return this.say([...W.LOST, ...(info.boss ? [W.LOSTBOSS] : [])], () => { a.go('field', { after: () => a.tell(S.camp ? 'You woke up at the bus stop' : 'You woke up on the couch', 3) }, 'dark'); const sw = a.fade.swap; a.fade.swap = () => { const A = S.camp ? AREAS.block : AREAS.flat, p = A.spots[S.camp ? 'stop' : 'start_a']; S.area = A.id; [S.x, S.y] = p; S.dir = 'down'; healAll(S); sw(); sfx('heal'); a.store(); }; });
    }
    music(null); sfx('win'); const L = [], ups = rewards(s, S.team, by), mine = s.caught.filter(q => q.by === by).map(q => q.mon);
    for (const m of mine) { const mm = { ...m, hp: Math.max(1, Math.round(statsOf(m).hp * 0.6)) }, n = nameOf(m), full = S.team.length >= 3; this.join(mm); L.push(pickOf(W.JOIN(n)), full ? 'Your crew\'s full, so it\'ll wait on the couch at home.' : `${n} joined your crew!`); }
    for (const q of s.caught) if (q.by !== by) L.push(`${this.T.name} caught ${nameOf(q.mon)}.`);
    if (!s.caught.length && !info.story) L.push(pickOf(W.WINS));
    let cash = s.beaten.reduce((n, b) => n + 3 + b.level * 2 + (b.wired ? 25 : KIN[b.kind].tall ? 12 : 0), 0); S.money += cash; L.push({ t: `You found $${cash}.`, run: () => sfx('cash') });
    for (const u of ups) if (u.ups) L.push({ t: `${nameOf(S.team[u.i])} is level ${u.level} now!`, run: () => sfx('level') });
    const r = hash(S.fights, 3, S.time | 0); if (info.wildId || info.boss) { if (r < 0.42 || info.boss) { const k = pickOf(['burrito', 'coffee', 'tape'], hash(S.fights, 8)); S.items[k]++; L.push({ t: `It dropped a ${ITEMS[k].short.toLowerCase() === 'tape' ? 'roll of duct tape' : ITEMS[k].name.toLowerCase()}.`, run: () => sfx('item') }); } if (r > 0.3 && S.stones < 9) { const n = 1 + (r > 0.7); S.stones += n; L.push(`You picked up ${n > 1 ? n + ' rocks' : 'a rock'}.`); } }
    for (const m of S.team) if (m.hp > 0) m.hp = Math.min(statsOf(m).hp, Math.round(m.hp + statsOf(m).hp * 0.3)); else m.hp = 1;
    if (info.story === 'roaches') { healAll(S); L.push('You all split a cold slice. Everybody feels better.'); } if (info.story === 'landroach' || info.story === 'wired') healAll(S);
    if (info.wildId && !this.room) S.gone[info.wildId] = S.time;
    if (info.story && !this.done(info.story)) { this.apply(info.story, { mine: true }); if (this.room) this.T.net.mark(info.story, 'won').catch(() => {}); } a.store();
    const T = this.T, F0 = info.lead || !this.room || !T.here ? null : this.farFrom(); this.say(L, () => { if (!F0 || !T.here) return back(); a.say('', [{ t: `Stay with ${T.name}, or go back to where you were?`, pick: [[`Stay with ${T.name}`, () => { S.area = T.area || S.area; [S.x, S.y] = near(T.p || S, a.scenes.field.free, S.area); back(); }], ['Go back', () => back()]] }]); });
  }

  farFrom() { const T = this.T, S = this.S, p = T.p; return !!p && !!AREAS[T.area] && (T.area !== S.area || Math.hypot(p.x - S.x, p.y - S.y) > 110); } // is my friend somewhere else

  // --- people and things ---
  talk(id) {
    const a = this.app, S = this.S; if (id === 'noor') return openShop(a);
    if (id === 'lon' && this.done('still') && !this.done('rent')) return this.big('rent');
    const l = W.TALK[id]?.(this.c()); if (!l) return; const first = (id === 'lon' && !this.done('lon')) || (id === 'bev' && !S.found.bev);
    this.say(l, () => { if (!first) return; if (id === 'lon') this.step('lon'); if (id === 'bev') { S.found.bev = 1; S.stones += 3; sfx('item'); a.tell('3 rocks'); this.step('bev'); a.store(); } });
  }
  look(id, G) {
    const a = this.app, S = this.S; if (id === 'stop') return a.say('', [...this.lines(S.camp ? [] : W.REST.first), { t: W.REST.ask, pick: [['Sit down', () => G.rest()], ['Keep going', null]] }]);
    if (id === 'fishing') return G.fish(); if (id === 'store') return openShop(a);
    if (id === 'couch' && S.team.length && S.found.couch) return a.say('', [{ t: 'Flop on the couch for a minute? Everybody patches up.', pick: [['Flop', () => G.rest(true)], ['No time', null]] }]);
    const q = W.LOOK[id]; let l = typeof q === 'function' ? q(this.c()) : q; if (!l) return a.tell('Nothing there'); l = this.lines(l);
    const f = W.FOUND[id]; if (f && !S.found[id]) { S.found[id] = 1; const give = { couch: () => S.items.burrito++, plant: () => S.items.coffee++, boxes: () => S.items.tape++, curbcouch: () => { S.money += 3; S.stones++; }, dumpster: () => S.items.burrito++, bench: () => S.items.tape++, laundry: () => { S.money += 2; }, drain: () => S.items.coffee++ }[id]; l.push({ who: '', t: f, run: () => { give(); sfx('item'); } }); return a.say('', l, () => a.store()); }
    a.say('', l);
  }
  exit(e, G) { if (e.id === 'frontdoor' && !this.done('keys')) { G.nudge(0, -18); return this.say(W.NOPANTS); } G.travel(e); }
}
