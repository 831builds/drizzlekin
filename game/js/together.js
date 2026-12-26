// Two players in one world: joining, seeing each other, talks both watch, fast travel and invites.
import { text, textW, slab, box, sfx, clamp, CREAM, INK, GOLD, DIM, PAPER, wrap } from './app.js';
import { Net, readLink, newRoom, roomOf, settle } from './net.js';
import { person } from './people.js';
import { wrapUp } from './save.js';
import { OpenGames } from './open.js';
import { cleanMate, ASKS, WORDS } from './strangers.js';
export const cleanName = t => String(t || '').replace(/[^A-Za-z0-9 .'-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
export const BUILD = 10; // goes up with every release. Both phones have to be on the same one to play together
const ME = 'me', IT = 'mate';

export class Together {
  constructor(app, o = {}) { // o: { connect: async () => ({ fb, cfg, emu? }) | null, store, link: { get, set }, share }
    this.app = app; this.o = o; this.phase = 'off'; this.note = ''; this.back = null; this.lead = null; this.watch = null; this.stepT = 0; app.together = this; this.open = new OpenGames(this);
    app.emotes.send = (ch, i) => this.net?.emote(i);
  }
  get me() { const S = this.app.state; return S && this.net?.code && S.slot === this.net.code ? S : null; } // my side of the shared game, or nothing while I play alone
  get here() { return this.phase === 'in' && this.net.state === 'here' && !!this.p && this.p.a !== 'lobby'; } // on, and past the front page
  get area() { return (this.p?.a || '').replace(/[!?]$/, ''); }
  get mode() { return /[!?]$/.exec(this.p?.a || '')?.[0] || ''; }
  // --- with a stranger (open.js has the list, strangers.js the screens) ---
  get entry() { const q = this.o.slots; return this.phase === 'in' && q ? q.L[q.at(this.net.code)] || {} : {}; }
  get pub() { return !!this.entry.pub; }
  get waiting() { return this.pub && !this.net.full && !!this.me && this.app.name !== 'start' && !Object.keys(this.net.story).length; } // the game is open and nobody has come yet
  get voiceOn() { return !!this.entry.von; }
  get theirVoice() { return !!this.net?.mate?.von; }
  get voiceOK() { return !this.pub || (this.voiceOn && this.theirVoice && !this.muted); }
  get muted() { return !!this.entry.muted; }
  setVoice(on) { this.o.slots.mark(this.net.code, { von: on ? 1 : 0, ...(on ? { muted: 0 } : {}) }); if (!on) { this.app.voice?.release(); this.app.voice?.drop(); } this.hello(); }
  setMuted(on) { this.o.slots.mark(this.net.code, { muted: on ? 1 : 0 }); if (on) { this.app.voice?.drop(); this.app.emotes.on.delete(IT); } }
  async host(i) { this.o.slots.want = i; if (!await this.make()) return false; try { await this.net.goPublic(); } catch (e) { this.o.slots.clear(i); this.leave(); this.fail(e); return false; } this.o.slots.mark(this.net.code, { pub: 1 }); this.hello(); return true; }
  async joinOpen(i, game) { this.o.slots.want = i; const ok = await this.sit(game.code); if (!ok) { if (this.why === 'full') this.note = WORDS.gone; return false; } this.o.slots.mark(game.code, { pub: 1 }); this.hello(); return true; }
  bye() { this.left = 1; const w = this.me; return this.net.fb.set(this.net.room('me/' + this.net.slot), JSON.stringify({ name: w?.name || '', v: BUILD, bye: 1 })).catch(() => {}); } // the last thing the other phone hears from this one
  rest() { try { this.net?.fb.goOffline(this.net.db); } catch { /* never mind */ } } // the free server only has room for so many at once, and playing alone doesn't need it
  wake() { try { this.net?.fb.goOnline(this.net.db); } catch { /* never mind */ } }
  settle(q, v) { return settle(q, v); }
  get name() { return this.net?.mate?.name || 'Your friend'; }
  async start() { // finds the settings, signs in as a guest, and sits down again if this phone already has a seat
    this.wake(); if (['load', 'ready', 'in'].includes(this.phase)) return; this.phase = 'load'; this.note = 'Connecting...';
    try {
      const c = await this.o.connect(); if (!c) { this.phase = 'none'; this.note = 'Playing together isn\'t set up yet.'; return; }
      this.net = new Net(c.fb, { store: this.o.slots }); this.hook(); await this.net.start(c.cfg, c.emu); this.phase = 'ready'; this.note = ''; this.open.probe();
this.o.ready?.(readLink(this.o.link?.get()));
    } catch (e) { this.fail(e); }
  }
  fail(e) {
    const m = String(e?.code || e?.message || e); this.why = m; this.phase = this.net?.uid ? 'ready' : 'bad';
    this.note = m === 'full' ? 'That room is full. Two phones are in it already.' : m === 'short' ? 'Use at least 6 letters or numbers.' : /permission.denied/i.test(m) ? 'The database said no. The rules may be missing.' : /configuration.not.found|admin.restricted|operation.not.allowed/i.test(m) ? 'Guest sign-in is off in Firebase.' : /api.key/i.test(m) ? 'The pasted settings don\'t look right.' : 'No connection. Check your signal and try again.';
  }
  async sit(code, mine) { if (this.phase === 'in' && this.net.code === code) return true; this.leave(); this.phase = 'load'; this.note = 'Joining...'; try { await this.net.open(code, mine); this.phase = 'in'; this.note = ''; this.o.link?.set?.(`${code}-${this.net.slot}-${this.net.key}`); this.hello(); return true; } catch (e) { this.fail(e); return false; } }
  leave() { // back to the front page with nobody in it, before another game is opened
    clearTimeout(this.saveLater); this.open.takeOff(); this.left = 0; if (this.net?.code) { if (this.pub) this.o.link?.set?.(''); } if (this.net?.code) this.net.leave(); if (this.phase === 'in') this.phase = 'ready'; Object.assign(this, { back: null, lead: null, watch: null, pending: null, p: null, asked: null, joined: null, was: null, later: null, savedT: 0, note: '', warned: 0 });
  }
  make() { return this.sit(newRoom()); }
  async code(t) { const id = await roomOf(t); if (!id) return this.fail(new Error('short')); return this.sit(id); }
  hello() { const w = this.o.who?.() || this.me; if (w && !this.left && this.phase === 'in') this.net.hello({ name: w.name || '', coat: w.coat || 'yellow', bg: w.bg || 'fish', look: w.look || {}, kin: this.kin = w.team ? (w.team.find(m => m.hp > 0) || w.team[0])?.kind || '' : '', vo: this.app.voice?.sid || '', ...(this.pub ? { von: this.voiceOn ? 1 : 0 } : {}), ...(w.sw ? { sw: w.sw } : {}), v: BUILD }); }
  hook() {
    const n = this.net, a = this.app;
    n.on.wild = w => { const a2 = this.app; if (!this.me || a2.name === 'start') return; for (const k in w) if (k.startsWith('s_') && w[k].by !== n.slot && w[k].f !== this.joined && n.serverNow() - w[k].t < 60000 && !a2.tale.done(k.slice(2)) && !a2.tale.isOpen(k.slice(2))) { this.joined = w[k].f; this.pending = { id: w[k].f, key: k, t: a2.time }; } };
    n.on.mate = s => { if (s === 'info') { const had = n.mate?.bye ? 1 : this.hadVoice; n.mate = cleanMate(n.mate, this.pub); if (this.pub && this.me && n.mate?.von && !had && !this.voiceOn) a.tell(WORDS.asksVoice(this.name), 5); this.hadVoice = !!n.mate?.von; } if (s === 'info' && this.me) a.voice?.hear(this.voiceOK ? n.mate?.vo || '' : ''); if (s === 'info') this.o.slots?.mate(n.code, n.mate?.name); if (s === 'info' && n.mate && this.me && a.name !== 'start') { const v = n.mate.v || 0; if (v > BUILD && !this.warned) { this.warned = 1; this.o.old?.(); } else if (v < BUILD) a.tell(`${this.name} needs to reload the page`, 5); } if (s === 'here' && this.was !== 'here') { if (this.me && a.name !== 'start') { a.tell(`${this.name} is here`); sfx('alert'); } } else if (s === 'away' && this.was === 'here') { if (a.name !== 'start') a.tell(`${this.name} went away`); if (this.watch) this.goBack('The talk broke off. Back to where you were.'); if (this.lead?.wait) this.drop(); } if (s === 'here' || s === 'away') this.was = s; };
    n.on.emote = i => this.muted || a.emotes.show(IT, a.emotes.list[i]);
    n.on.kicked = () => { if (this.phase !== 'in') return; const live = this.me && a.name !== 'start'; if (live) a.store(); this.leave(); this.note = 'That game is open in another window.'; if (live) { a.talk = a.over = null; a.go('start', null, 'dark'); } };
    n.on.talk = v => this.follow(v); n.on.ack = id => { if (this.lead?.wait && String(id).split('~')[0] === this.lead.id) this.lead.go(); };
    n.on.ask = q => this.invited(q); n.on.answer = (id, y) => { const f = this.asked; if (f?.id === id) { this.asked = null; f.then(y); } };
    n.on.era = () => this.o.era?.();
    n.on.story = (k, v) => { if (v.by !== n.slot && this.me && v.v && (!this.pub || a.tale.recap(k)) && this.me.recap?.[k] === undefined) { (this.me.recap ||= {})[k] = 1; if (n.serverNow() - v.at < 60000) a.tell(`${this.name}: ${this.pub ? a.tale.recap(k) : v.v}`, 4); } this.o.story?.(k, v); };
  }
  // --- every frame ---
  tick(dt) {
    if (this.phase === 'in' && this.net) this.open.tick();
    if (this.phase !== 'in' || !this.net) return; const S = this.me; this.net.stat && (this.t = (this.t || 0) + dt);
    const on = S && this.app.name !== 'start' && this.app.name !== 'title', f = this.app.scenes.field; this.net.tick(on ? { x: S.x, y: S.y, d: S.dir, w: this.app.name === 'field' && f?.step > 0 && !this.app.modal() ? 1 : 0, a: S.area + (this.app.name === 'fight' ? '!' : this.watch ? '?' : '') } : { x: 0, y: 0, d: 'down', w: 0, a: 'lobby' });
    if (on && this.app.name === 'field') { const k = (S.team.find(m => m.hp > 0) || S.team[0])?.kind || ''; if (k !== this.kin) this.hello(); } this.p = this.net.partner(); this.fightT = this.mode === '!' ? (this.fightT || 0) + dt : 0; if (this.lead?.wait && this.mode === '!') this.drop(); if (this.watch && (!this.net.talk || (!this.watch.ready && !this.app.fade))) { this.lost = (this.lost || 0) + dt; if (this.lost > 2) this.goBack(); } else this.lost = 0; /* nobody is telling it any more */ if (S && !this.lead && this.net.talk?.by === this.net.slot) { this.stale = (this.stale || 0) + dt; if (this.stale > 2) { this.stale = -8; this.net.endTalk(); } } else this.stale = 0; /* a talk of mine that a reload cut short */ if (this.p?.w) this.stepT += dt * 7.2; else this.stepT = 0;
  }
  visible() { return this.here && this.area === this.me.area ? this.p : null; }
  sprite(list) { const p = this.visible(), m = this.net?.mate; if (p) list.push({ y: p.y - 0.2, s: person({ coat: m?.coat || 'teal', skin: 0, hair: 'brown', hs: 'short', ...(m?.look || {}) }, p.d, p.w ? Math.floor(this.stepT) % 4 : 0), x: p.x, sh: 7, mate: 1, mode: this.mode }); }
  tag(g, x, y) { if (this.app.emotes.on.has(IT)) return; const n = this.net.mate?.name; if (n) text(g, n, x, y - 2, CREAM, { align: 0.5, outline: INK }); }
  arrow(g, cx, cy, vw, vh, t) { // a small see-through pointer at the edge, only while they're out of view
    const p = this.visible(), a = this.app; if (!p) return; const x = p.x - cx, y = p.y - 12 - cy; if (x > -4 && x < vw + 4 && y > 4 && y < vh + 6) return;
    const mx = vw / 2, my = vh / 2, dx = x - mx, dy = y - my, k = Math.min((mx - 15) / Math.abs(dx || 0.01), (my - 34 - (dy < 0 ? a.safeT : 0)) / Math.abs(dy || 0.01)), X = Math.round(mx + dx * k), Y = Math.round(my + dy * k), an = Math.atan2(dy, dx), far = Math.hypot(this.me.x - p.x, this.me.y - p.y);
    g.globalAlpha = clamp((far - 60) / 160, 0.35, 0.75); g.fillStyle = INK; const tri = (r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(X + Math.cos(an) * r, Y + Math.sin(an) * r); g.lineTo(X + Math.cos(an + 2.5) * r, Y + Math.sin(an + 2.5) * r); g.lineTo(X + Math.cos(an - 2.5) * r, Y + Math.sin(an - 2.5) * r); g.fill(); }; tri(10, INK); tri(7.5, GOLD); g.globalAlpha = 1;
  }
  chip(g, x, y) { // who is on, top left
    const s = this.phase !== 'in' ? 'Alone' : !this.net.online ? 'Reconnecting' : this.here ? this.name + (this.area !== this.me?.area ? { flat: ' is home', block: ' is on the block', strip: ' is on Blister St', bar: ' is at the bar', cellar: ' is in the cellar', landing: ' is by the river', boathouse: ' is in the boathouse', isle: ' is on the island' }[this.area] || '' : this.mode === '!' ? ' is fighting' : '') : this.net.state === 'away' ? this.name + ' is away' : this.net.full ? (this.pub ? 'They\'re away' : 'Friend is away') : this.pub ? 'Open to anyone' : 'Waiting for a friend', c = this.phase !== 'in' ? '#9fb4bc' : !this.net.online ? '#ee5a48' : this.here ? '#74cc5c' : '#f4c040', w = textW(s) + 19;
    g.globalAlpha = 0.86; slab(g, x, y, w, 15, INK, 2); g.globalAlpha = 1; g.fillStyle = c; g.fillRect(x + 5, y + 5, 5, 5); text(g, s, x + 14, y + 4, CREAM); return w;
  }
  // --- fast travel ---
  canGo() { return this.here && this.app.name === 'field' && !this.app.talk && !this.watch && !this.lead && this.mode !== '?' && this.app.tale.done('keys'); }
  go(free) { if (!this.canGo()) return this.app.tell(this.here ? 'Not right now' : 'Nobody to go to'); const a = this.app, S = a.state; a.over = null; a.scenes.field.stick = null; a.fade = { t: 0, d: 0.42, how: 'umbrella', swap: () => { const p = this.p; if (!p || !this.here) return; S.area = this.area; [S.x, S.y] = near(p, free, S.area); a.scenes.field.jumped?.(); } }; sfx('umbrella'); }
  // --- talks both see. Lines come from `scenes`, which both phones have; only the line number travels. ---
  async tell(id, then, o = {}) {
    const a = this.app, L = a.tale.scene(id), S = a.state; if (!this.here) return this.play(id, L, then);
    if (this.lead || this.watch || this.fighting()) return; const me = this.lead = { id, wait: true, go: () => { if (!me.wait || this.lead !== me) return; if (a.name !== 'field' || a.fade) return this.drop(); me.wait = false; clearTimeout(me.stop); a.over = null; a.talk = null; this.play(id, L, then, true); } };
    let ok = false; try { ok = await this.net.lead(id, -1, `${Math.round(S.x)},${Math.round(S.y)},${S.area}`); } catch { /* no signal: it comes round again */ }
    if (this.lead !== me) { if (ok) this.net.endTalk(); return; } if (!ok) { this.lead = null; a.tale.backed = 0; return; } // they started one at the same instant, so watch theirs
    me.stop = setTimeout(() => me.go(), 6000);
  }
  // While the other one fights, a talk for two just waits its turn. Nothing is locked: you can walk, open things, or join in.
  fighting() { if (!this.here || this.mode !== '!') return false; this.app.tale.backed = 0; if (this.fightT > 1.5) this.app.tale.nag(`This part waits for ${this.name}`); return true; }
  drop() { const me = this.lead; if (!me?.wait) return; clearTimeout(me.stop); this.lead = null; this.app.tale.backed = 0; this.net.endTalk(); } // lets go of a talk that hadn't started. It's offered again later

  play(id, L, then, lead) {
    const a = this.app; a.say(L[0].who || '', L, () => { this.lead = null; if (lead) this.net.endTalk(); then?.(); });
    if (lead) { this.net.lead(id, 0); a.talk.onLine = i => { if (i < L.length) this.net.lead(id, i); }; }
  }
  follow(v) {
    const a = this.app, S = this.me; if (!S || a.name === 'start') return;
    if (!v) { if (this.watch) this.goBack(); return; } if (v.by === this.net.slot || !a.tale.scene(v.id)) return;
    if (v.i < 0 || !this.watch) {
      if (a.name === 'fight') { this.later = v; return a.tell('Story time! Finish this fight first'); }
      if (this.watch) return; const [x, y, area] = String(v.p || '').split(','), at = v.p ? { x: +x, y: +y, area } : this.p && this.area ? { x: this.p.x, y: this.p.y, area: this.area } : null; if (!at) return;
      this.watch = { id: v.id, i: v.i, at, ready: false, L: a.tale.scene(v.id) }; a.tale.seen(v.id); a.scenes.field.fishing = null; this.back = { x: S.x, y: S.y, dir: S.dir, area: S.area }; a.over = null; a.talk = null; a.emotes.open = false; sfx('bell');
      a.fade = { t: 0, d: 0.45, how: 'dark', swap: () => { if (!this.watch) return; S.area = at.area; [S.x, S.y] = near(at, this.o.free, S.area); S.dir = S.x < at.x ? 'right' : 'left'; a.scenes.field.jumped?.(); this.watch.ready = true; this.net.ack(v.id); this.show(); } }; return;
    }
    this.watch.i = v.i; if (this.watch.ready) this.show();
  }
  catchUp() { const v = this.later; this.later = null; if (v && this.net.talk?.id === v.id && this.net.talk.by !== this.net.slot) this.follow({ ...this.net.talk, i: Math.max(-1, this.net.talk.i) }); } // a talk that started while this one was in a fight
  show() { const a = this.app, w = this.watch, L = w.L; if (w.i < 0) { a.talk = { L: [{ who: '', t: `${this.name} pulled you in for this...` }], i: 0, n: 0, watch: this.name }; return; } a.talk = { L, i: Math.min(w.i, L.length - 1), n: 0, watch: this.name }; }
  toFight() { // a fight of yours began in the same moment as their talk: you fight, and the talk catches up with you after
    const S = this.app.state; if (!this.watch) return; Object.assign(S, this.back || {}); this.watch = this.back = null; this.app.talk = null; this.app.fade = null; this.later = this.net.talk ? { ...this.net.talk } : null;
  }
  goBack(msg) { const a = this.app, S = a.state, b = this.back; this.watch = null; this.back = null; a.talk = null; a.talkEnd = a.time; if (b) a.fade = { t: 0, d: 0.45, how: 'dark', swap: () => { Object.assign(S, b); a.scenes.field.jumped?.(); if (msg) a.tell(msg, 3); } }; }
  // --- saves: on this phone every time, online at most every 15 seconds ---
  async online(S) { if (this.phase !== 'in' || S.slot !== this.net.code) return; const t = Date.now(); if (t - (this.savedT || 0) < 15000) { clearTimeout(this.saveLater); this.saveLater = setTimeout(() => { if (this.app.state) this.online(this.safe(this.app.state)); }, 15200 - (t - this.savedT)); return; } this.savedT = t; try { await this.net.save(JSON.stringify({ ...wrapUp(S), points: this.app.restore?.chapters(S.slot) })); this.savedOK = true; } catch { this.savedT = t - 10000; } }
  async best(slot, local, upgrade) { // the newer of this phone's save and the online one, by how long it was played
    try { const o = await Promise.race([this.net.load(), new Promise(r => setTimeout(r, 6000))]), all = o && JSON.parse(o.d), d = o && upgrade(all); if (d && all.points) d.points = all.points; if (d?.newer) return d; if (d && !local?.newer && d.state.slot === slot && (!local || newer(d.state, local.state))) return d; } catch { /* no signal: the phone's own copy will do */ } return local;
  }
  safe(S) { return this.back ? { ...S, ...this.back } : S; } // a save made while watching keeps the real spot
  // --- "want to join?" ---
  invite(kind, what, then) { if (!this.here) return then(null); this.asked = { id: this.net.ask(kind, what), then }; this.app.tell(`Asked ${this.name}`); }
  askedBack(q) { // your friend wants both of you to go back to a restore point
    const a = this.app;
    if (a.over || a.fade || a.talk || !['field', 'start'].includes(a.name)) return this.net.answer(q.id, false);
    sfx('alert');
    a.say('', [
      { t: `${this.name} ${q.what}.` },
      { t: 'You\'d both go. Where you are now is kept, so you can undo it.', pick: [['Go back together', () => this.net.answer(q.id, true)], ['Stay here', () => this.net.answer(q.id, false)]] },
    ]);
  }
  invited(q) { const a = this.app; if (this.pub) q = { ...q, what: ASKS[q.kind] || 'wants your help' }; if (q.kind === 'back') return this.askedBack(q); if (!this.me || a.over || a.fade || a.talk || a.name !== 'field') { this.net.answer(q.id, false); return; } sfx('alert'); a.say('', [{ t: `${this.name} ${q.what}. Want to join?`, pick: [['I\'m in', () => { this.net.answer(q.id, true); if (q.kind === 'trade') this.o.trade?.(); else this.go(this.o.free); }], ['Not now', () => this.net.answer(q.id, false)]] }]); }
}
// Which save is further on. After going back you've played less, but it's still the newer game.
const newer = (a, b) => (a.era || 0) !== (b.era || 0) ? (a.era || 0) > (b.era || 0) : (a.time || 0) > (b.time || 0);
export const near = (p, free, area) => { for (const [x, y] of [[20, 2], [-20, 2], [0, 18], [0, -18], [30, 10], [-30, 10], [14, 0], [-14, 0]]) if (!free || free(p.x + x, p.y + y, area)) return [p.x + x, p.y + y]; return [p.x, p.y]; };
export { settle, ME, IT, wrap, box, DIM, PAPER };
