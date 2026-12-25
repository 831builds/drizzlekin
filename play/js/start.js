// The front door: your name, your jacket, and getting into the same world as your friend.
import { text, textW, slab, sfx, wrap, CREAM, INK, DIM, GOLD, PANEL } from './app.js';
import { COATS, cleanName } from './together.js';
import * as A from './props.js';
export class Start {
  constructor(app, o) { this.app = app; this.o = o; this.t = 0; this.page = 'main'; }
  enter() { this.page = 'main'; this.app.together?.start(); }
  update(dt) { this.t += dt; }
  key(k, act) { if (act) this.app.hot.findLast(h => h.main)?.fn(); }
  get P() { return this.o.me; } // { name, coat }, kept on this phone
  set(k, v) { this.P[k] = v; this.o.keep(this.P); const S = this.app.state; if (S) { S.name = this.P.name; S.coat = this.P.coat; } this.app.together?.hello(); }
  askName(then) { this.app.env.ask({ title: 'What do they call you?', hint: 'Your friend sees this name', value: this.P.name || '', max: 12, ok: v => { const n = cleanName(v); if (!n) return false; this.set('name', n); then?.(); return true; } }); }
  draw(g) {
    const a = this.app, T = a.together, w = a.W, h = a.H, gy = Math.round(h * 0.44); this.o.back(g, w, gy, h, this.t); g.fillStyle = PANEL; g.fillRect(0, gy, w, h - gy); g.fillStyle = INK; g.fillRect(0, gy, w, 2);
    const ty = Math.max(a.safeT + 12, Math.round(h * 0.06)); this.o.title.forEach((l, i) => { text(g, l, w / 2, ty + i * 27, CREAM, { align: 0.5, size: 3, outline: '#12303c' }); text(g, l, w / 2, ty + i * 27, '#ffe9a8', { align: 0.5, size: 3, shadow: '#c0762c' }); }); if (this.o.sub) text(g, this.o.sub, w / 2, ty + this.o.title.length * 27 + 2, '#e4eef0', { align: 0.5, outline: INK });
    const me = A.person({ coat: this.P.coat || 'yellow', hood: 1, pack: 1 }, 'down', 0), it = T?.phase === 'in' && T.net.mate; const dx = it ? 17 : 0, by = gy - 14;
    for (const [s, x, n] of [[me, w / 2 - dx, this.P.name], ...(it ? [[A.person({ coat: COATS.includes(it.coat) ? it.coat : 'teal', hood: 1, pack: 1 }, 'down', 0), w / 2 + dx, it.name]] : [])]) { g.fillStyle = 'rgba(8,16,24,.4)'; g.beginPath(); g.ellipse(x, by, 8, 3, 0, 0, 7); g.fill(); if (n === it?.name && it && T.net.state !== 'here') g.globalAlpha = 0.45; g.drawImage(s.img, Math.round(x - s.ax), Math.round(by - s.ay)); g.globalAlpha = 1; if (n) text(g, n, x + (it ? (x > w / 2 ? 10 : -10) : 0), by - 44 - (it && x > w / 2 ? 0 : 0), CREAM, { align: 0.5, outline: INK }); }
    const x = 14, bw = w - 28, B = h - a.safeB - 8, rows = []; let y = gy + 10; const say = (s, c = CREAM) => { for (const l of wrap(s, bw)) { text(g, l, w / 2, y, c, { align: 0.5 }); y += 11; } y += 3; }, but = (id, label, color, fn, o = {}) => { rows.push([id, label, color, fn, o]); };
    const st = T.phase, N = T.net;
    if (!this.P.name) { say('First things first.'); but('name', 'Pick a name', 'gold', () => this.askName(), { main: 1 }); }
    else if (this.page === 'coat') { say('Pick a jacket'); const cw = Math.floor((bw - 10) / 3), ch = Math.min(56, Math.floor((B - y - 44) / 2)); COATS.forEach((c, i) => { const X = x + (i % 3) * (cw + 5), Y = y + (i / 3 | 0) * (ch + 5); a.button('coat' + i, X, Y, cw, ch, { label: '', color: 'slate', sel: this.P.coat === c }, () => { this.set('coat', c); }); const s = A.person({ coat: c, hood: 1, pack: 1 }, 'down', 0); g.drawImage(s.img, Math.round(X + cw / 2 - s.ax), Math.round(Y + ch - 8 - s.ay)); }); y += ch * 2 + 12; but('done', 'That\'s me', 'gold', () => { this.page = 'main'; }, { main: 1 }); }
    else if (this.page === 'join') {
      say('Once is enough. Both phones remember it.', DIM); but('mk', 'Make a private link', 'gold', async () => { if (await T.make()) { this.page = 'main'; this.share(); } }, { main: 1 }); but('code', 'Use our own code', 'teal', () => a.env.ask({ title: 'Your own code', hint: 'At least 6 letters or numbers. Both type the same one.', value: '', max: 40, ok: v => { T.code(v).then?.(ok => { if (ok) this.page = 'main'; }); return true; } })); but('paste', 'Paste a link', 'slate', () => a.env.ask({ title: 'Paste the link', hint: '', value: '', max: 300, ok: v => { const r = T.paste(v); r?.then?.(ok => { if (ok) this.page = 'main'; }); return !!r; } })); but('bk', 'Back', 'slate', () => { this.page = 'main'; });
    } else if (this.page === 'room') {
      say(N.full ? `${T.name}: ${N.state === 'here' ? 'playing now' : 'not here right now'}` : 'The other seat is still free.'); but('share', 'Send the private link', 'gold', () => this.share(), { main: 1 }); but('ncoat', 'Name and jacket', 'teal', () => this.askName(() => { this.page = 'coat'; }));
      if (N.full && N.state !== 'here') but('free', 'Friend has a new phone', 'slate', () => a.say('', [{ t: `Free the other seat, so a new phone can sit down? The save stays.`, pick: [['Free it', async () => { const ok = await N.freeSeat(); T.note = ok ? 'Done. Open the link on the new phone.' : 'Not yet. The old phone has to be off for a minute.'; }], ['No', () => {}]] }])); but('bk', 'Back', 'slate', () => { this.page = 'main'; });
    } else {
      if (st === 'in') { say(N.state === 'here' ? `${T.name} is playing` : N.full ? `${T.name} isn't on right now` : 'Now your friend joins the same way', N.state === 'here' ? '#8ce474' : CREAM); but('go', N.state === 'here' ? `Join ${T.name}` : 'Go in', 'gold', () => this.o.go(), { main: 1 }); but('room', 'Room and jacket', 'teal', () => { this.page = 'room'; }); }
      else if (st === 'load' || st === 'off') say(T.note || 'Connecting...', DIM);
      else if (st === 'ready') { but('join', T.lost ? 'Play here instead' : 'Play together', 'gold', () => { if (T.lost) { T.lost = false; T.sit(T.o.store.get('room').code); } else { T.note = ''; this.page = 'join'; } }, { main: 1 }); }
      else if (st === 'bad') but('again', 'Try again', 'gold', () => T.start(), { main: 1 });
      if (st !== 'in' && this.o.solo !== false) but('solo', 'Walk around alone', 'slate', () => this.o.go());
      if (st !== 'in') but('ncoat', 'Name and jacket', 'slate', () => this.askName(() => { this.page = 'coat'; }));
    }
    if (T.note && st !== 'load' && st !== 'off') say(T.note, '#ffc48a');
    const n = rows.length, bh = Math.min(36, Math.floor((B - y - (n - 1) * 5) / Math.max(1, n))); rows.forEach(([id, label, color, fn, o], i) => a.button(id, x, y + i * (bh + 5), bw, bh, { label, color, ...o }, fn));
  }
  async share() { const l = this.o.url() + '#k=' + this.app.together.net.code, r = await this.app.env.share(l); this.app.together.note = r === 'copied' ? 'Link copied. Send it to your friend only.' : r === 'shared' ? 'Only your friend should get that link.' : 'Couldn\'t copy it here.'; }
}
