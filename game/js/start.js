// The front door: your name, who you were, your outfit, and getting into the same world as your friend.
import { text, textW, slab, sfx, wrap, CREAM, INK, DIM, GOLD, PANEL } from './app.js';
import { cleanName } from './together.js';
import { person } from './people.js';
import { outfit } from './pack.js';
import { lookOf } from './walk.js';
import { GUYS } from './data.js';
const WHO = { fish: { ...GUYS.fish, col: 'teal' }, guitar: { ...GUYS.guitar, col: 'plum' } };
export class Start {
  constructor(app, o) { this.app = app; this.o = o; this.t = 0; this.page = 'main'; }
  enter() { this.page = 'main'; this.app.together?.start(); }
  update(dt) { this.t += dt; }
  idle(dt) { this.t += dt; }
  key(k, act) { if (act) this.app.hot.findLast(h => h.main)?.fn(); }
  get P() { return this.o.me; } // name, background, jacket and looks, kept on this phone
  set(k, v) { this.P[k] = v; this.o.keep(); this.app.together?.hello(); }
  askName(then) { this.app.env.ask({ title: 'What do they call you?', hint: 'Your friend sees this name', value: this.P.name || '', max: 12, ok: v => { const n = cleanName(v); if (!n) return false; this.set('name', n); then?.(); return true; } }); }
  draw(g) {
    const a = this.app, T = a.together, w = a.W, h = a.H, B = h - a.safeB - 8; if (this.P.name && !this.P.bg) this.page = 'bg'; if (this.page === 'bg' || this.page === 'look') return this.big(g, B);
    const gy = Math.round(h * 0.44); this.o.back(g, w, gy, h, this.t); g.fillStyle = PANEL; g.fillRect(0, gy, w, h - gy); g.fillStyle = INK; g.fillRect(0, gy, w, 2);
    const ty = Math.max(a.safeT + 12, Math.round(h * 0.06)); this.o.title.forEach((l, i) => { text(g, l, w / 2, ty + i * 27, CREAM, { align: 0.5, size: 3, outline: '#12303c' }); text(g, l, w / 2, ty + i * 27, '#ffe9a8', { align: 0.5, size: 3, shadow: '#c0762c' }); }); if (this.o.sub) text(g, this.o.sub, w / 2, ty + this.o.title.length * 27 + 2, '#e4eef0', { align: 0.5, outline: INK });
    const it = T?.phase === 'in' && T.net.mate, dx = it ? 17 : 0, by = gy - 14;
    for (const [m, x, n, mate] of [[this.P, w / 2 - dx, this.P.name], ...(it ? [[it, w / 2 + dx, it.name, 1]] : [])]) { const s = person(lookOf(m), 'down', 0); g.fillStyle = 'rgba(8,16,24,.4)'; g.beginPath(); g.ellipse(x, by, 8, 3, 0, 0, 7); g.fill(); if (mate && T.net.state !== 'here') g.globalAlpha = 0.45; g.drawImage(s.img, Math.round(x - s.ax), Math.round(by - s.ay)); g.globalAlpha = 1; if (n) text(g, n, x + (it ? (mate ? 10 : -10) : 0), by - 50, CREAM, { align: 0.5, outline: INK }); }
    const x = 14, bw = w - 28, rows = []; let y = gy + 10; const say = (s, c = CREAM) => { for (const l of wrap(s, bw)) { text(g, l, w / 2, y, c, { align: 0.5 }); y += 11; } y += 3; }, but = (id, label, color, fn, o = {}) => { rows.push([id, label, color, fn, o]); };
    const st = T.phase, N = T.net, solo = this.o.has('solo');
    if (!this.P.name) { say('First things first.'); but('name', 'Pick a name', 'gold', () => this.askName(), { main: 1 }); }
    else if (this.page === 'join') {
      say('Once is enough. Both phones remember it.', DIM); but('mk', 'Make a private link', 'gold', async () => { if (await T.make()) { this.page = 'main'; this.share(); } }, { main: 1 }); but('code', 'Use our own code', 'teal', () => a.env.ask({ title: 'Your own code', hint: 'At least 6 letters or numbers. Both type the same one.', value: '', max: 40, ok: v => { T.code(v).then?.(ok => { if (ok) this.page = 'main'; }); return true; } })); but('paste', 'Paste a link', 'slate', () => a.env.ask({ title: 'Paste the link', hint: '', value: '', max: 300, ok: v => { const r = T.paste(v); r?.then?.(ok => { if (ok) this.page = 'main'; }); return !!r; } })); but('bk', 'Back', 'slate', () => { this.page = 'main'; });
    } else if (this.page === 'room') {
      say(N?.full ? `${T.name}: ${N.state === 'here' ? 'on now' : 'not here right now'}` : st === 'in' ? 'The other seat is still free.' : 'Who are you today?'); if (st === 'in') but('share', 'Send the private link', 'gold', () => this.share(), { main: 1 }); but('look', 'Outfit', 'teal', () => { this.page = 'look'; }); but('ren', 'Name', 'slate', () => this.askName()); but('bg', 'Background', 'slate', () => { this.page = 'bg'; });
      if (st === 'in' && N.full && N.state !== 'here') but('free', 'Friend has a new phone', 'slate', () => a.say('', [{ t: 'Free the other seat, so a new phone can sit down? The save stays.', pick: [['Free it', async () => { const ok = await N.freeSeat(); T.note = ok ? 'Done. Open the link on the new phone.' : 'Not yet. The old phone has to be off for a minute.'; }], ['No', () => {}]] }])); if (solo) but('over', 'Restart my solo game', 'slate', () => a.say('', [{ t: 'Wipe your solo game and start from the couch? The game with your friend stays.', pick: [['Wipe it', () => { this.o.wipe(); T.note = 'Gone. Fresh start.'; this.page = 'main'; }], ['No', () => {}]] }])); but('bk', 'Back', 'slate', () => { this.page = 'main'; });
    } else {
      if (this.going) say('Getting your game...', DIM);
      else if (st === 'in') { say(N.state === 'here' ? `${T.name} is on now` : N.full ? `${T.name} isn't on right now` : 'Now your friend joins the same way', N.state === 'here' ? '#8ce474' : CREAM); but('go', N.state === 'here' ? `Play with ${T.name}` : N.full ? 'Keep playing' : 'Start, they can join later', 'gold', () => this.play('room'), { main: 1 }); }
      else if (st === 'load' || st === 'off') say(T.note || 'Connecting...', DIM);
      else if (st === 'ready') but('join', T.lost ? 'Play here instead' : 'Play together', 'gold', () => { if (T.lost) { T.lost = false; T.sit(T.o.store.get('room').code); } else { T.note = ''; this.page = 'join'; } }, { main: 1 });
      else if (st === 'bad') but('again', 'Try again', 'gold', () => T.start(), { main: 1 });
      if (!this.going) { but('solo', solo ? 'Keep playing alone' : 'Play alone', st === 'in' ? 'slate' : 'teal', () => this.play('solo')); but('room', st === 'in' ? 'Room, name and outfit' : 'Name and outfit', 'slate', () => { this.page = 'room'; }); }
    }
    if (T.note && st !== 'load' && st !== 'off') say(T.note, '#ffc48a');
    const n = rows.length, bh = Math.min(36, Math.floor((B - y - (n - 1) * 5) / Math.max(1, n))); rows.forEach(([id, label, color, fn, o], i) => a.button(id, x, y + i * (bh + 5), bw, bh, { label, color, ...o }, fn));
  }
  async play(how) { if (this.going) return; this.going = true; try { await this.o.go(how); } finally { this.going = false; } }
  big(g, B) { // picking who you were, and the outfit
    const a = this.app, w = a.W; let y = a.safeT + 12; g.fillStyle = PANEL; g.fillRect(0, 0, w, a.H);
    if (this.page === 'look') { slab(g, 6, y - 4, w - 12, B - y + 6, INK); slab(g, 7, y - 3, w - 14, B - y + 4, '#f6ead0'); outfit(a, g, 14, y + 4, w - 28, B - 42, this.P, this.t, () => { this.o.keep(); a.together?.hello(); }); a.button('done', 14, B - 36, w - 28, 32, { label: 'Looking good', color: 'gold', main: 1 }, () => { this.page = 'main'; }); return; }
    text(g, 'Who were you?', w / 2, y, CREAM, { align: 0.5, size: 2, shadow: INK }); y += 26; const ch = Math.floor((B - y - 6) / 2);
    Object.entries(WHO).forEach(([k, q], i) => { const Y = y + i * (ch + 6), on = this.P.bg === k; slab(g, 8, Y, w - 16, ch, on ? GOLD : INK); slab(g, 9, Y + 1, w - 18, ch - 2, i ? '#3e2c52' : '#1f4a54'); const s = person(k === 'fish' ? { coat: 'denim', skin: 0, hair: 'brown', hs: 'short', hatk: 'cap', hat: 'olive' } : { coat: 'flannel', skin: 0, hair: 'black', hs: 'long' }, 'down', 0); g.drawImage(s.img, 34 - s.ax, Math.round(Y + 66 - s.ay)); text(g, q.name, 62, Y + 9, '#ffe9a8'); let yy = Y + 23; const lines = (t, X, W, c) => { for (const l of wrap(t, W)) { text(g, l, X, yy, c); yy += 10; } }; lines(q.lines[0], 62, w - 80, CREAM); yy = Math.max(yy, Y + 72) + 3; lines(q.lines[1], 18, w - 36, CREAM); yy += 4; lines(q.perk, 18, w - 36, GOLD); a.button('bg' + k, 18, Y + ch - 34, w - 36, 28, { label: 'That was me', color: q.col, main: !i }, () => { const first = !this.P.bg; if (first && !this.P.coat) this.P.coat = k === 'fish' ? 'denim' : 'flannel'; this.set('bg', k); this.page = first ? 'look' : 'main'; }); });
  }
  async share() { const l = this.o.url() + '#k=' + this.app.together.net.code, r = await this.app.env.share(l); this.app.together.note = r === 'copied' ? 'Link copied. Send it to your friend only.' : r === 'shared' ? 'Only your friend should get that link.' : 'Couldn\'t copy it here.'; }
}
