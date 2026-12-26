// The front door: your name, who you were, your outfit, and getting into the same world as your friend.
import { text, textW, slab, sfx, wrap, CREAM, INK, DIM, GOLD, PANEL } from './app.js';
import { cleanName } from './together.js';
import { FEET } from './front.js';
import { WORDS as STRANGER } from './strangers.js';
import { niceName } from './names.js';
import { person } from './people.js';
import { outfit } from './pack.js';
import { lookOf } from './walk.js';
import { AREAS } from './areas.js';
import { readLink } from './net.js';
import { span, when } from './slots.js';
import { GUYS } from './data.js';
import { pointsOf, placeOf } from './restore.js';
const WHO = { fish: { ...GUYS.fish, col: 'teal' }, guitar: { ...GUYS.guitar, col: 'plum' } };
export class Start {
  constructor(app, o) { this.app = app; this.o = o; this.t = 0; this.page = 'main'; this.at = -1; this.pending = null; }
  enter() { this.page = 'main'; this.app.state = null; this.app.together.start(); }
  link(l) { if (l) { this.pending = l; this.take(); } } // a private link was opened
  async take() { // a room to sit down in: its own slot if there is one, or an empty one. Never over another game
    const l = this.pending, Q = this.o.slots, T = this.app.together; if (!l) return; const k = Q.at(l.code); if (k < 0 && Q.free < 0) { this.page = 'full'; return; }
    this.pending = null; if (k >= 0) return this.open(k); Q.want = Q.free; this.page = 'joining'; if (await T.sit(l.code, l.key ? l : null)) this.show(Q.at(l.code)); else this.page = 'main';
  }
  open(i) { const q = this.o.slots.info(i), T = this.app.together; if (!q) { this.at = i; this.page = 'new'; T.note = ''; return; } this.show(i); if (!q.solo && ['ready', 'in'].includes(T.phase)) T.sit(q.id); else if (q.solo) T.leave(); }
  show(i) { this.at = i; this.page = 'slot'; const S = this.o.slots.info(i)?.S; if (S) { Object.assign(this.P, { name: S.name || this.P.name, bg: S.bg, coat: S.coat, look: S.look }); this.o.keep(); this.app.together.hello(); } }
  update(dt) { this.t += dt; const T = this.app.together; this.offline = T.net?.online ? 0 : (this.offline || 0) + dt; if (T.phase === 'ready' && this.page === 'pubs') T.open.watch(); else T.open.unwatch(); }
  idle(dt) { this.t += dt; }
  key(k, act) { if (act) this.app.hot.findLast(h => h.main)?.fn(); }
  get home() { return this.at >= 0 && this.o.slots.L[this.at] ? 'slot' : 'main'; }
  get P() { return this.o.me; } // name, background, jacket and looks, kept on this phone
  set(k, v) { this.P[k] = v; this.o.keep(); this.app.together?.hello(); }
  askName(then) { this.app.env.ask({ title: 'What do they call you?', hint: 'Your friend sees this name', value: this.P.name || '', max: 12, ok: v => { const n = cleanName(v); if (!n) return false; this.set('name', n); then?.(); return true; } }); }
  draw(g) {
    const a = this.app, T = a.together, w = a.W, h = a.H, B = h - a.safeB - 8; if (this.P.name && !this.P.bg) this.page = 'bg'; if (this.page === 'bg' || this.page === 'look') return this.big(g, B);
    const gy = Math.round(h * 0.44); this.o.back(g, w, gy, h, this.t); g.fillStyle = PANEL; g.fillRect(0, gy, w, h - gy); g.fillStyle = INK; g.fillRect(0, gy, w, 2);
    const ty = Math.max(a.safeT + 12, Math.round(h * 0.06)); this.o.title.forEach((l, i) => { text(g, l, w / 2, ty + i * 27, CREAM, { align: 0.5, size: 3, outline: '#12303c' }); text(g, l, w / 2, ty + i * 27, '#ffe9a8', { align: 0.5, size: 3, shadow: '#c0762c' }); }); if (this.o.sub) text(g, this.o.sub, w / 2, ty + this.o.title.length * 27 + 2, '#e4eef0', { align: 0.5, outline: INK });
    const it = T?.phase === 'in' && T.net.mate, dx = it ? 17 : 0, by = gy - FEET;
    for (const [m, x, n, mate] of [[this.P, w / 2 - dx, this.P.name], ...(it ? [[it, w / 2 + dx, it.name, 1]] : [])]) { const s = person(lookOf(m), 'down', 0); g.fillStyle = 'rgba(8,16,24,.4)'; g.beginPath(); g.ellipse(x, by, 8, 3, 0, 0, 7); g.fill(); if (mate && T.net.state !== 'here') g.globalAlpha = 0.45; g.drawImage(s.img, Math.round(x - s.ax), Math.round(by - s.ay)); g.globalAlpha = 1; if (n) text(g, n, x + (it ? (mate ? 10 : -10) : 0), by - 50, CREAM, { align: 0.5, outline: INK }); }
    const x = 14, bw = w - 28, rows = [], Q = this.o.slots; let y = gy + 10; const say = (s, c = CREAM) => { for (const l of wrap(s, bw)) { text(g, l, w / 2, y, c, { align: 0.5 }); y += 11; } y += 3; }, but = (id, label, color, fn, o = {}) => { rows.push([id, label, color, fn, o]); };
    const st = T.phase, N = T.net, q = ['slot', 'points'].includes(this.page) ? Q.info(this.at) : null, back = p => but('bk', 'Back', 'slate', () => { T.note = ''; this.page = p; }), sat = async p => { if (await p) this.show(Q.at(N.code)); }; if (['slot', 'points'].includes(this.page) && !q) this.page = 'main';
    if (!this.P.name) { say('First things first.'); but('name', 'Pick a name', 'gold', () => this.askName(), { main: 1 }); }
    else if (this.page === 'main' || this.page === 'full') {
      if (this.page === 'full') { say('That link is for a new game, and all three slots are taken. Pick one to clear, or keep them all.', '#ffc48a'); }
      for (let i = 0; i < 3; i++) { const q2 = Q.info(i), S = q2?.S, live = q2 && !q2.solo && st === 'in' && N.code === q2.id; but('slot' + i, !q2 ? 'New game' : q2.solo ? `${S?.name || 'Solo'}, solo` : `${S?.name || this.P.name} and ${q2.mate || (q2.pub ? 'a stranger' : 'a friend')}`, !q2 ? 'slate' : q2.solo ? 'teal' : 'plum', () => this.page === 'full' ? this.ask(i) : this.open(i), { two: 1, sub: !q2 ? 'Empty slot' : S ? `${AREAS[S.area]?.name || 'Somewhere'}, ${span(S.time)}, ${when(q2.at)}` : 'Not started yet', live }); }
      if (this.page === 'full') but('bk', 'Keep them all', 'slate', () => { this.pending = null; this.page = 'main'; }); else but('you', 'Name and outfit', 'slate', () => { this.page = 'you'; });
    } else if (this.page === 'you') { say('Who are you today?'); but('look', 'Outfit', 'teal', () => { this.from = this.page; this.page = 'look'; }); but('ren', 'Name', 'slate', () => this.askName()); but('bg', 'Background', 'slate', () => { this.from = 'you'; this.page = 'bg'; }); back(this.at >= 0 && Q.L[this.at] && this.mid ? 'slot' : 'main'); }
    else if (this.page === 'new') {
      if (st === 'load' || st === 'off') say('Connecting...', DIM); if (st === 'ready' || st === 'in') but('join', 'Play with a friend', 'gold', () => { T.leave(); this.page = 'join'; }, { main: 1 }); else if (st === 'bad') but('again', 'Try again', 'gold', () => T.start(), { main: 1 });
      if (st === 'ready' && T.open.allowed) { but('pubjoin', 'Join a public game', 'plum', () => { T.note = ''; this.pubNext = 'pubs'; this.page = 'pubwarn'; }); but('pubhost', 'Host a public game', 'plum', () => { T.note = ''; this.pubNext = 'host'; this.page = 'pubwarn'; }); }
      but('solo', 'Play alone', 'teal', () => { const id = Q.solo(this.at); this.play(id); }); back('main');
    } else if (this.page === 'join') {
      if (st === 'load') say(T.note, DIM); else { say('Once is enough. Both phones remember it.', DIM); but('mk', 'Make a private link', 'gold', async () => { Q.want = this.at; if (await T.make()) { this.show(Q.at(N.code)); this.share(); } }, { main: 1 }); but('code', 'Use our own code', 'teal', () => a.env.ask({ title: 'Your own code', hint: 'At least 6 letters or numbers. Both type the same one.', value: '', max: 40, ok: v => { Q.want = this.at; sat(T.code(v)); return true; } })); but('paste', 'Paste a link', 'slate', () => a.env.ask({ title: 'Paste the link', hint: '', value: '', max: 300, ok: v => { const l = readLink(v); if (!l) { T.note = 'That isn\'t one of our links.'; return false; } this.pending = l; this.take(); return true; } })); back('new'); }
    } else if (this.page === 'pubwarn') this.warnPage(say, but, back);
    else if (this.page === 'pubs') this.listPage(say, but, back);
    else if (this.page === 'points') this.points(q, say, but);
    else if (this.page === 'joining') say(T.note || 'Joining...', DIM);
    else if (q) {
      if (this.going) say('Getting your game...', DIM);
      else if (q.solo) but('go', q.S ? 'Keep playing' : 'Start', 'gold', () => this.play(q.id), { main: 1 });
      else if (st === 'in' && N.code === q.id) { say(N.mate?.bye ? STRANGER.left(T.name) : N.state === 'here' ? `${T.name} is on now` : N.full ? `${T.name} isn't on right now` : q.pub ? 'Nobody has joined yet' : 'Now your friend joins the same way', N.state === 'here' ? '#8ce474' : CREAM); but('go', N.state === 'here' ? `Play with ${T.name}` : N.full || q.S || q.pub ? 'Keep playing' : 'Start, they can join later', 'gold', () => this.play(q.id), { main: 1 }); }
      else if (st === 'load' || st === 'off') say(T.note || 'Connecting...', DIM);
      else but('again', 'Connect again', 'gold', async () => { if (st === 'bad') await T.start(); T.sit(q.id); }, { main: 1 });
      if (!this.going) {
        if (!q.solo && !q.pub && st === 'in' && (!N.full || N.state !== 'here')) but('share', 'Send the private link', 'teal', () => this.share()); but('you', 'Name and outfit', 'slate', () => { this.mid = 1; this.page = 'you'; });
        if (!q.solo && !q.pub && st === 'in' && N.full && N.state !== 'here') but('free', 'Friend has a new phone', 'slate', () => a.say('', [{ t: 'Free the other seat, so a new phone can sit down? The save stays.', pick: [['Free it', async () => { const ok = await N.freeSeat(); T.note = ok ? 'Done. Open the link on the new phone.' : 'Not yet. The old phone has to be off for a minute.'; }], ['No', () => {}]] }]));
        if (q.S && (q.solo || st === 'in')) but('points', 'Earlier saves', 'slate', () => { T.note = ''; this.from0 = 0; this.page = 'points'; });
        but('wipe', 'Clear this game', 'slate', () => this.ask(this.at)); but('bk', 'Back', 'slate', () => { T.leave(); this.at = -1; this.mid = 0; this.page = 'main'; });
      }
    }
    if (T.note && st !== 'load' && st !== 'off') say(T.note, '#ffc48a');
    const n = rows.length, bh = Math.min(38, Math.floor((B - y - (n - 1) * 5) / Math.max(1, n))); rows.forEach(([id, label, color, fn, o], i) => { a.button(id, x, y + i * (bh + 5), bw, bh, { label, color, ...o, ...(bh < 28 ? { sub: undefined } : {}) }, fn); if (o.live) { g.fillStyle = '#74cc5c'; g.fillRect(x + bw - 12, y + i * (bh + 5) + 6, 5, 5); } });
  }
  // --- public games: a warning first, then your own open game or the list of them ---
  warnPage(say, but, back) {
    const T = this.app.together, host = this.pubNext === 'host';
    if (!niceName(this.P.name)) {
      say(STRANGER.badName);
      but('name', 'Pick a name', 'gold', () => this.askName(), { main: 1 });
      return back('new');
    }
    for (const line of STRANGER.warn(this.P.name)) say(line);
    this.tooFull(say);
    but('pubgo', host ? 'I\'m 18 or older. Open my game' : 'I\'m 18 or older. Show the games', 'gold', () => {
      if (!host) { T.note = ''; this.page = 'pubs'; return; }
      this.page = 'joining';
      T.host(this.at).then(ok => { if (ok) this.enterPublic(); else this.page = 'pubwarn'; });
    }, { main: 1 });
    back('new');
  }
  listPage(say, but, back) {
    const T = this.app.together, { open } = T, games = open.games && open.list;
    if (!T.net.online || !games) { say('Looking for open games...', DIM); this.tooFull(say); return back('new'); }
    say(games.length ? 'Everybody starts at the beginning. Who do you want to join?' : STRANGER.none);
    games.slice(0, 4).forEach((game, i) => but('pub' + i, game.name, 'plum', () => {
      this.page = 'joining';
      T.joinOpen(this.at, game).then(ok => { if (ok) this.enterPublic(); else this.page = 'pubs'; });
    }, { two: 1, sub: `Chapter one, ${open.waited(game)}` }));
    if (!games.length) but('pubhost', 'Host a public game', 'gold', () => { this.pubNext = 'host'; this.page = 'pubwarn'; }, { main: 1 });
    back('new');
  }
  // The free server takes a limited number of players at once. After a while without a line, say so.
  tooFull(say) { if (!this.app.together.net.online && this.offline > 8) say(STRANGER.busy, '#ffc48a'); }
  enterPublic() { const { net } = this.app.together; this.show(this.o.slots.at(net.code)); this.play(net.code); }
  // --- restore points: a list of places to go back to, a few at a time ---
  points(q, say, but) {
    const { together } = this.app;
    const PER_PAGE = 4;
    const all = pointsOf(q.id, this.o.slots.box);
    const shown = all.slice(this.from0, this.from0 + PER_PAGE);

    if (this.asking) say(`Asked ${together.name}...`, DIM);
    else say(all.length ? 'Go back to which one?' : 'Nothing to go back to yet. The game keeps a point at the start of each chapter and at the last few big moments.');

    if (!this.asking) {
      shown.forEach((point, i) => {
        const sub = `${placeOf(point)}, ${span(point.state.time)}, ${when(point.at)}`;
        but('point' + i, point.name, point.kind === 'chapter' ? 'teal' : point.kind === 'back' ? 'plum' : 'slate', () => this.askPoint(q, point), { two: 1, sub });
      });
      if (all.length > PER_PAGE) but('more', 'More', 'slate', () => { this.from0 = this.from0 + PER_PAGE < all.length ? this.from0 + PER_PAGE : 0; });
    }
    but('bk', 'Back', 'slate', () => { together.note = ''; if (this.asking) together.asked = null; this.asking = false; this.page = 'slot'; });
  }
  askPoint(q, point) {
    const { app } = this;
    const { together, restore } = app;
    const go = () => {
      together.note = '';
      if (q.solo) {
        restore.goBack(q.id, point);
        this.show(this.at);
        together.note = 'You\'re back. Your other game is in the list too.';
        return;
      }
      this.asking = true;
      restore.ask(point, problem => {
        if (!this.asking) return;
        this.asking = false;
        if (problem) together.note = problem;
        else this.play(q.id);
      });
    };
    const both = q.solo ? '' : ` ${together.name} goes back too, and gets asked first.`;
    app.say('', [
      { t: `Go back to "${point.name}"? That's ${span(point.state.time)} into the game.${both}` },
      { t: 'The game you have now is kept in the list, so you can undo this.', pick: [['Go back', go], ['Never mind', () => {}]] },
    ]);
  }
  ask(i) { // clearing a game asks twice
    const q = this.o.slots.info(i), a = this.app; if (!q) return; const who = q.solo ? 'your solo game' : `the game with ${q.mate || (q.pub ? 'a stranger' : 'your friend')}`, more = q.solo ? 'That can\'t be undone.' : 'It only clears your side. Your friend keeps theirs, and the room stays.';
    a.say('', [{ t: `Clear ${who}? ${q.S ? `That's ${span(q.S.time)} of play.` : ''} ${more}`, pick: [['Clear it', () => a.say('', [{ t: 'Really? Last chance.', pick: [['Keep it', () => {}], ['Yes, clear it', () => { a.together.leave(); this.o.slots.clear(i); a.together.note = 'Cleared.'; this.at = -1; this.page = 'main'; this.take(); }]] }])], ['Keep it', () => {}]] }]);
  }
  async play(id) { this.app.together.open.unwatch(); if (this.going) return; this.going = true; try { await this.o.go(id); } finally { this.going = false; } }
  big(g, B) { // picking who you were, and the outfit
    const a = this.app, w = a.W; let y = a.safeT + 12; g.fillStyle = PANEL; g.fillRect(0, 0, w, a.H);
    if (this.page === 'look') { slab(g, 6, y - 4, w - 12, B - y + 6, INK); slab(g, 7, y - 3, w - 14, B - y + 4, '#f6ead0'); outfit(a, g, 14, y + 4, w - 28, B - 42, this.P, this.t, () => { this.o.keep(); a.together?.hello(); }); a.button('done', 14, B - 36, w - 28, 32, { label: 'Looking good', color: 'gold', main: 1 }, () => { this.page = this.from || this.home; this.from = null; }); return; }
    text(g, 'Who were you?', w / 2, y, CREAM, { align: 0.5, size: 2, shadow: INK }); y += 26; const ch = Math.floor((B - y - 6) / 2);
    Object.entries(WHO).forEach(([k, q], i) => { const Y = y + i * (ch + 6), on = this.P.bg === k; slab(g, 8, Y, w - 16, ch, on ? GOLD : INK); slab(g, 9, Y + 1, w - 18, ch - 2, i ? '#3e2c52' : '#1f4a54'); const s = person(k === 'fish' ? { coat: 'denim', skin: 0, hair: 'brown', hs: 'short', hatk: 'cap', hat: 'olive' } : { coat: 'flannel', skin: 0, hair: 'black', hs: 'long' }, 'down', 0); g.drawImage(s.img, 34 - s.ax, Math.round(Y + 66 - s.ay)); text(g, q.name, 62, Y + 9, '#ffe9a8'); let yy = Y + 23; const lines = (t, X, W, c) => { for (const l of wrap(t, W)) { text(g, l, X, yy, c); yy += 10; } }; lines(q.lines[0], 62, w - 80, CREAM); yy = Math.max(yy, Y + 72) + 3; lines(q.lines[1], 18, w - 36, CREAM); yy += 4; lines(q.perk, 18, w - 36, GOLD); a.button('bg' + k, 18, Y + ch - 34, w - 36, 28, { label: 'That was me', color: q.col, main: !i }, () => { const first = !this.P.bg; if (first && !this.P.coat) this.P.coat = k === 'fish' ? 'denim' : 'flannel'; if (first && !this.P.look) this.P.look = k === 'fish' ? { hair: 'brown', hs: 'short', hatk: 'cap', hat: 'olive' } : { hair: 'black', hs: 'long' }; this.set('bg', k); this.page = first ? 'look' : this.from || this.home; }); });
  }
  async share() { const l = this.o.url() + '#k=' + this.app.together.net.code, r = await this.app.env.share(l); this.app.together.note = r === 'copied' ? 'Link copied. Send it to your friend only.' : r === 'shared' ? 'Only your friend should get that link.' : ''; if (r === 'no') this.app.env.showLink?.(l); }
}
