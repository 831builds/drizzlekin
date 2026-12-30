// Two players in one world: joining, seeing each other, talks both watch, fast travel and invites.
import { text, textW, slab, box, sfx, clamp, CREAM, INK, GOLD, DIM, PAPER, wrap } from './app.js';
import { Net, readLink, newRoom, roomOf, settle } from './net.js';
import * as A from './props.js';
export const COATS = ['yellow', 'teal', 'plum', 'red', 'olive', 'denim'];
export const cleanName = t => String(t || '').replace(/[^A-Za-z0-9 .'-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
const ME = 'me', IT = 'mate';

export class Together {
  constructor(app, o = {}) { // o: { connect: async () => ({ fb, cfg, emu? }) | null, store, link: { get, set }, share }
    this.app = app; this.o = o; this.phase = 'off'; this.scenes = {}; this.note = ''; this.back = null; this.lead = null; this.watch = null; this.stepT = 0; app.together = this;
    app.emotes.send = (ch, i) => this.net?.emote(i);
  }
  get me() { return this.app.state; }
  get here() { return this.phase === 'in' && this.net.state === 'here'; }
  get name() { return this.net?.mate?.name || 'Your friend'; }
  async start() { // finds the settings, signs in as a guest, and sits down again if this phone already has a seat
    if (['load', 'ready', 'in'].includes(this.phase)) return; this.phase = 'load'; this.note = 'Connecting...';
    try {
      const c = await this.o.connect(); if (!c) { this.phase = 'none'; this.note = 'Playing together isn\'t set up yet.'; return; }
      this.net = new Net(c.fb, { store: this.o.store }); this.hook(); await this.net.start(c.cfg, c.emu); this.phase = 'ready'; this.note = '';
      const l = readLink(this.o.link?.get()), was = this.o.store.get('room'); if (l) await this.sit(l.code, l.key ? l : null); else if (was) await this.sit(was.code);
    } catch (e) { this.fail(e); }
  }
  fail(e) {
    const m = String(e?.code || e?.message || e); this.why = m; this.phase = this.net?.uid ? 'ready' : 'bad';
    this.note = m === 'full' ? 'That room is full. Two phones are in it already.' : m === 'short' ? 'Use at least 6 letters or numbers.' : /permission.denied/i.test(m) ? 'The database said no. The rules may be missing.' : /configuration.not.found|admin.restricted|operation.not.allowed/i.test(m) ? 'Guest sign-in is off in Firebase.' : /api.key/i.test(m) ? 'The pasted settings don\'t look right.' : 'No connection. Check your signal and try again.';
  }
  async sit(code, mine) { this.phase = 'load'; this.note = 'Joining...'; try { await this.net.open(code, mine); this.phase = 'in'; this.note = ''; this.o.link?.set?.(`${code}-${this.net.slot}-${this.net.key}`); this.hello(); return true; } catch (e) { this.fail(e); return false; } }
  make() { return this.sit(newRoom()); }
  async code(t) { const id = await roomOf(t); if (!id) return this.fail(new Error('short')); return this.sit(id); }
  paste(t) { const l = readLink(t); if (!l) { this.note = 'That isn\'t one of our links.'; return; } return this.sit(l.code, l.key ? l : null); }
  hello() { const w = this.o.who?.() || this.me; if (w && this.phase === 'in') this.net.hello({ name: w.name || '', coat: w.coat || 'yellow', v: 1 }); }
  hook() {
    const n = this.net, a = this.app;
    n.on.mate = s => { if (s === 'here' && this.was !== 'here') { if (this.me && a.name !== 'start') { a.tell(`${this.name} is here`); sfx('alert'); } } else if (s === 'away' && this.was === 'here') { if (a.name !== 'start') a.tell(`${this.name} went away`); if (this.watch) this.goBack('The talk broke off. Back to where you were.'); if (this.lead?.wait) this.lead.go(); } if (s === 'here' || s === 'away') this.was = s; };
    n.on.emote = i => a.emotes.show(IT, a.emotes.list[i]);
    n.on.kicked = () => { if (this.phase !== 'in') return; n.leave(); this.phase = 'ready'; this.note = 'Your seat is in use in another window.'; this.lost = true; };
    n.on.talk = v => this.follow(v); n.on.ack = id => { if (this.lead?.wait && id === this.lead.id) this.lead.go(); };
    n.on.ask = q => this.invited(q); n.on.answer = (id, y) => { const f = this.asked; if (f?.id === id) { this.asked = null; f.then(y); } };
    n.on.story = (k, v) => { if (v.by !== n.slot && this.me && v.v && this.me.recap?.[k] === undefined) { (this.me.recap ||= {})[k] = 1; if (n.serverNow() - v.at < 60000) a.tell(`${this.name}: ${v.v}`, 4); } this.o.story?.(k, v); };
  }
  // --- every frame ---
  tick(dt) {
    if (this.phase !== 'in' || !this.net) return; const S = this.me; this.net.stat && (this.t = (this.t || 0) + dt);
    const on = S && this.app.name !== 'start' && this.app.name !== 'title', f = this.app.scenes.field; this.net.tick(on ? { x: S.x, y: S.y, d: S.dir, w: this.app.name === 'field' && f?.step > 0 && !this.app.modal() ? 1 : 0, a: this.app.name === 'fight' ? 'fight' : this.watch ? 'watch' : S.area || 'home' } : { x: 0, y: 0, d: 'down', w: 0, a: 'lobby' });
    this.p = this.net.partner(); if (this.p?.w) this.stepT += dt * 7.2; else this.stepT = 0;
  }
  visible() { return this.here && this.p && (this.p.a === (this.me.area || 'home') || this.p.a === 'watch') ? this.p : null; }
  sprite(list) { const p = this.visible(); if (p) list.push({ y: p.y - 0.2, s: A.person({ coat: this.net.mate?.coat && COATS.includes(this.net.mate.coat) ? this.net.mate.coat : 'teal', hood: 1, pack: 1 }, p.d, p.w ? Math.floor(this.stepT) % 4 : 0), x: p.x, sh: 6, mate: 1 }); }
  tag(g, x, y) { if (this.app.emotes.on.has(IT)) return; const n = this.net.mate?.name; if (n) text(g, n, x, y - 2, CREAM, { align: 0.5, outline: INK }); }
  arrow(g, cx, cy, vw, vh, t) { // a small see-through pointer at the edge, only while they're out of view
    const p = this.visible(), a = this.app; if (!p) return; const x = p.x - cx, y = p.y - 12 - cy; if (x > -4 && x < vw + 4 && y > 4 && y < vh + 6) return;
    const mx = vw / 2, my = vh / 2, dx = x - mx, dy = y - my, k = Math.min((mx - 15) / Math.abs(dx || 0.01), (my - 34 - (dy < 0 ? a.safeT : 0)) / Math.abs(dy || 0.01)), X = Math.round(mx + dx * k), Y = Math.round(my + dy * k), an = Math.atan2(dy, dx), far = Math.hypot(this.me.x - p.x, this.me.y - p.y);
    g.globalAlpha = clamp((far - 60) / 160, 0.35, 0.75); g.fillStyle = INK; const tri = (r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(X + Math.cos(an) * r, Y + Math.sin(an) * r); g.lineTo(X + Math.cos(an + 2.5) * r, Y + Math.sin(an + 2.5) * r); g.lineTo(X + Math.cos(an - 2.5) * r, Y + Math.sin(an - 2.5) * r); g.fill(); }; tri(10, INK); tri(7.5, GOLD); g.globalAlpha = 1;
  }
  chip(g, x, y) { // who is on, top left
    const s = this.phase !== 'in' ? 'Alone' : !this.net.online ? 'Reconnecting' : this.net.state === 'here' ? this.name : this.net.state === 'away' ? this.name + ' is away' : this.net.full ? 'Friend is away' : 'Waiting for a friend', c = this.phase !== 'in' ? '#9fb4bc' : !this.net.online ? '#ee5a48' : this.net.state === 'here' ? '#74cc5c' : '#f4c040', w = textW(s) + 19;
    g.globalAlpha = 0.86; slab(g, x, y, w, 15, INK, 2); g.globalAlpha = 1; g.fillStyle = c; g.fillRect(x + 5, y + 5, 5, 5); text(g, s, x + 14, y + 4, CREAM); return w;
  }
  // --- fast travel ---
  canGo() { return this.here && !!this.visible() && this.app.name === 'field' && !this.app.talk && !this.watch && !this.lead && this.p.a !== 'watch'; }
  go(free) { if (!this.canGo()) return this.app.tell(this.here ? 'Not right now' : 'Nobody to go to'); const a = this.app, S = a.state; a.over = null; a.fade = { t: 0, d: 0.42, how: 'umbrella', swap: () => { const p = this.visible(); if (!p) return; [S.x, S.y] = near(p, free); a.scenes.field.jumped?.(); } }; sfx('umbrella'); }
  // --- talks both see. Lines come from `scenes`, which both phones have; only the line number travels. ---
  async tell(id, then, o = {}) {
    const a = this.app, L = this.scenes[id], S = a.state; if (!this.here) { if (o.both) return a.say('', `This one needs both of you. ${this.net?.full ? this.name + ' isn\'t here right now.' : ''}`); return this.play(id, L, then); }
    if (this.lead || this.watch) return; const me = this.lead = { id, wait: true, go: () => { if (!me.wait) return; me.wait = false; clearTimeout(me.stop); a.over = null; this.play(id, L, then, true); } };
    const busy = this.p?.a === 'fight'; a.over = { quiet: 1, close: () => {}, draw: g => { const s = busy ? `${this.name} is finishing a fight...` : `Bringing ${this.name} over...`, w = textW(s) + 20; slab(g, (a.W - w) / 2, a.viewH - 40, w, 20, INK); text(g, s, a.W / 2, a.viewH - 34, CREAM, { align: 0.5 }); a.panel(); } };
    if (!await this.net.lead(id, -1, `${Math.round(S.x)},${Math.round(S.y)},${S.area || 'home'}`)) { if (this.lead === me) { this.lead = null; a.over = null; } return; } // they started one at the same instant, so watch theirs
    if (!busy) me.stop = setTimeout(() => me.go(), 6000);
  }
  play(id, L, then, lead) {
    const a = this.app; a.say(L[0].who || '', L, () => { this.lead = null; if (lead) this.net.endTalk(); then?.(); });
    if (lead) { this.net.lead(id, 0); a.talk.onLine = i => { if (i < L.length) this.net.lead(id, i); }; }
  }
  follow(v) {
    const a = this.app, S = a.state; if (!S || a.name === 'start') return;
    if (!v) { if (this.watch) this.goBack(); return; } if (v.by === this.net.slot || !this.scenes[v.id]) return;
    if (v.i < 0 || !this.watch) {
      if (a.name === 'fight') { this.later = v; return a.tell('Story time! Finish this fight first'); }
      if (this.watch) return; const [x, y, area] = String(v.p || '').split(','), at = v.p ? { x: +x, y: +y, area } : this.p; if (!at) return;
      this.watch = { id: v.id, i: v.i, ready: false }; this.back = { x: S.x, y: S.y, dir: S.dir, area: S.area }; a.over = null; a.talk = null; a.emotes.open = false; sfx('bell');
      a.fade = { t: 0, d: 0.45, how: 'dark', swap: () => { if (!this.watch) return; [S.x, S.y] = near(at, this.o.free); S.area = at.area; S.dir = S.x < at.x ? 'right' : 'left'; a.scenes.field.jumped?.(); this.watch.ready = true; this.net.ack(v.id); this.show(); } }; return;
    }
    this.watch.i = v.i; if (this.watch.ready) this.show();
  }
  show() { const a = this.app, w = this.watch, L = this.scenes[w.id]; if (w.i < 0) { a.talk = { L: [{ who: '', t: `${this.name} pulled you in for this...` }], i: 0, n: 0, watch: this.name }; return; } a.talk = { L, i: Math.min(w.i, L.length - 1), n: 0, watch: this.name }; }
  goBack(msg) { const a = this.app, S = a.state, b = this.back; this.watch = null; this.back = null; a.talk = null; a.talkEnd = a.time; if (b) a.fade = { t: 0, d: 0.45, how: 'dark', swap: () => { Object.assign(S, b); a.scenes.field.jumped?.(); if (msg) a.tell(msg, 3); } }; }
  safe(S) { return this.back ? { ...S, ...this.back } : S; } // a save made while watching keeps the real spot
  // --- "want to join?" ---
  invite(kind, what, then) { if (!this.here) return then(null); this.asked = { id: this.net.ask(kind, what), then }; this.app.tell(`Asked ${this.name}`); }
  invited(q) { const a = this.app; if (!a.state || a.modal() || a.name !== 'field') { this.net.answer(q.id, false); return; } sfx('alert'); a.say('', [{ t: `${this.name} ${q.what}. Want to join?`, pick: [['I\'m in', () => { this.net.answer(q.id, true); this.go(this.o.free); }], ['Not now', () => this.net.answer(q.id, false)]] }]); }
}
export const near = (p, free) => { for (const [x, y] of [[20, 2], [-20, 2], [0, 18], [0, -18], [30, 10], [-30, 10]]) if (!free || free(p.x + x, p.y + y)) return [p.x + x, p.y + y]; return [p.x, p.y]; };
export { settle, ME, IT, wrap, box, DIM, PAPER };
