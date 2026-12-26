// A fight on screen: the battlefield above, the buttons below. The rules live in battle.js, and colog.js keeps two phones in step.
import { text, textW, wrap, slab, box, bar, hpCol, sfx, music, clamp, hash, CREAM, INK, GOLD, icon, PAPER, DIM } from './app.js';
import * as B from './battle.js';
import { KIN, MOVES, ELEMENTS, FIELDS, ITEMS, GUYS, statsOf, nameOf } from './data.js';
import { fillWater, BW, BH, STEP } from './ground.js';
import { tileArt, decor, backdrop } from './fieldart.js';
import { kinSprite } from './kinart.js';
import * as A from './props.js';
import { squareInfo } from './squares.js';
import { LESSON } from './words.js';
import { LESSON2 } from './words2.js';
import { BOX3 } from './art_kin3.js';
import { BOX4 } from './art_kin4.js';
import { CALLS } from './words3.js';
import { speakerFace } from './stuff4.js';
import { openHelp } from './help.js';

const tall = {}; // how high a monster's picture reaches above its feet, measured once from the picture itself
function tallOf(m) {
  const id = m.kind + (m.wired ? '+' : '');
  if (tall[id]) return tall[id];
  const s = kinSprite(m.kind, { size: (KIN[m.kind].big ? 0.92 : 0.86) * (m.wired ? 1.2 : 1) });
  const px = s.img.getContext('2d').getImageData(0, 0, s.w, s.h).data;
  let top = 0;
  while (top < s.h - 1 && !px.subarray(top * s.w * 4, (top + 1) * s.w * 4).some((v, n) => n % 4 === 3 && v)) top++;
  return tall[id] = s.ay - top;
}

// A fight with nobody else in it, behind the same few functions as a shared one.
export class SoloFight {
  constructor(setup, s) { this.s = s ? B.relink(s) : B.createBattle({ ...setup, owner: 'a' }); this.on = {}; this.solo = true; }
  async send(en) { const s = B.clone(this.s), e = { by: 'a', ...en }, ev = B.act(s, e); if (!ev) return false; this.s = s; this.on.play?.(ev, s, e); return true; }
  myTurn() { return B.canAct(this.s, 'a'); }
  close() {}
}
export const kinTint = m => m.wired ? { k: 'wired', c: [150, 255, 120], t: 0.3 } : m.drained ? { k: 'gray', c: [128, 128, 136], t: 0.72 } : null;
const EL = k => ELEMENTS[k];
const WAY = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] }, LETTER = { r: 'bonk', t: 'trick', b: 'bag', c: 'swap', g: 'guard', u: 'undo', Backspace: 'undo' };
const WHY = { strong: 'Strong!', weak: 'Weak', high: 'High ground', low: 'From below', cover: 'In cover', soaked: 'Soaked', guard: 'Guarded', riff: 'Riff!', team: 'TEAM-UP!' };
export class Fight {
  constructor(app) { this.app = app; this.tiles = new Map(); this.t = 0; }
  enter(o) { // o: { F, by, info: { id, boss, wildId, story, first, both, mate } }
    if (this.F && this.F !== o.F) { this.F.on = {}; this.F.close(); } this.F = o.F; this.by = o.by || 'a'; this.info = o.info || {}; this.draft = null; this.sent = null; this.sending = false; this.bagging = false; this.left = false; this.enterT = 0;
    this.F.on = { play: (ev, s, en) => this.got(ev, s, en) }; this.begin(); this.app.state.fights++; this.snap(); if (this.F.s.over) this.finish();
  }
  get b() { return this.draft?.s || this.F.s; }
  get mate() { return this.F.s.who.find(q => q !== this.by); }
  get mateName() { return this.app.together?.name || 'Your friend'; }
  begin() {
    this.tiles.clear(); this.q = []; this.fx = []; this.nums = []; this.sel = null; this.aim = null; this.done = null; this.shake = 0; this.wait = 0.5; this.swapping = false; this.log = ''; this.turnOf = null;
    this.v = new Map(); for (const u of this.b.units) this.look(u);
    music(this.info.song || (this.info.boss ? 'landlord' : 'scrap'));
    const f = this.b.units.filter(u => u.side === 'foe'); this.log = this.info.log || (f.length > 1 ? `${f.length} of them!` : `It's a ${nameOf(f[0].mon)}!`);
  }
  look(u) { const v = this.v.get(u.id) || {}; Object.assign(v, { x: u.x, y: u.y, z: 0, hp: u.mon.hp, a: B.alive(u) ? 1 : 0, act: 'idle', fl: 0, flip: u.x < 3, ox: 0, oy: 0 }); this.v.set(u.id, v); return v; } // always the same object: a turn that sends one in and attacks holds on to it
  snap() { const S = this.app.state; S.battle = this.F.s.over || this.left ? null : this.F.solo ? { s: JSON.parse(JSON.stringify(this.F.s)), info: this.info } : { fid: this.F.id, info: this.info }; }
  // --- my turn is put together here first, and sent when it's complete ---
  step(c) { // a move, a trick, or sending someone in: shown at once, not final yet
    const r = B.tryStep(this.b, this.by, c); if (!r) { sfx('no'); return false; }
    this.draft = { s: r.s, c: [...(this.draft?.c || []), c], n: (this.draft?.n || 0) + r.ev.length, back: c.type === 'move' ? this.draft : undefined }; this.sel = null; this.aim = null; this.play(r.ev);
    if (!r.s.units.some(u => u.side === 'foe' && B.alive(u)) || !B.unitOf(r.s, this.by)) this.send(); return true; // that alone settled it
  }
  async send(c) {
    if (this.sending) return; this.sending = true; const cmds = [...(this.draft?.c || []), ...(c ? [c] : [])]; this.sent = { n: this.draft?.n || 0 }; this.sel = null; this.aim = null; let ok = false, err = null;
    try { ok = await this.F.send({ c: cmds }); } catch (e) { err = e; } this.sending = false; this.sent = null;
    if (!ok) { this.draft = null; this.sync(); this.app.tell(err ? 'The line dropped. Try that again.' : this.F.solo ? 'That doesn\'t work' : `${this.mateName} got in first. Pick again.`); sfx('no'); }
  }
  got(ev, s, en) { // an entry both phones agree on
    if (en.by === this.by && en.c) { ev = ev.slice(this.sent?.n || 0); this.draft = null; }
    else if (this.draft) { // the other one acted while I was still choosing: put my plan on top of what's there now
      let q = { s, c: [], n: 0 }; for (const c of this.draft.c) { const r = B.tryStep(q.s, this.by, c); if (!r) { q = null; break; } q = { s: r.s, c: [...q.c, c], n: q.n + r.ev.length }; }
      if (!q) { this.app.tell('That changed things. Pick again.'); this.sel = null; this.aim = null; this.resync = true; } if (this.sent && q) this.sent.n = q.n; this.draft = q; this.rk = null;
    }
    this.play(ev); this.snap(); if (s.over && !this.left) this.finish();
  }
  sync() { for (const u of this.b.units) { const on = B.alive(u), v = this.v.get(u.id); if (!v) { if (on) this.look(u); continue; } if (on) Object.assign(v, { x: u.x, y: u.y, z: 0, hp: u.mon.hp, a: 1, ox: 0, oy: 0, lerp: null, sleep: 0, dizzy: 0, act: 'idle' }); else v.a = 0; } }
  get me() { return !this.sending && !this.left && !this.gate && this.F.myTurn() && !this.F.s.auto[this.by] ? B.unitOf(this.b, this.by) || null : null; }
  get gate() { return this.info.both && !this.mate && this.enterT < 15 && !this.F.solo && this.app.together?.here; }
  get busy() { return this.q.length > 0 || this.wait > 0; }

  // --- the board on screen ---
  layout() { const a = this.app, bw = this.b.w * BW, bh = this.b.hgt * BH; this.X0 = Math.round((a.W - bw) / 2); const top = a.safeT + 24, room = a.viewH - top - 16; this.Y0 = Math.round(top + Math.max(26, (room - bh) * 0.62)); if (this.Y0 + bh > a.viewH - 14) this.Y0 = a.viewH - 14 - bh; }
  at(x, y) { const t = this.b.tiles[clamp(Math.round(y), 0, this.b.hgt - 1)][clamp(Math.round(x), 0, this.b.w - 1)]; return t; }
  sx(x) { return this.X0 + x * BW; }
  sy(x, y) { return this.Y0 + y * BH - this.at(x, y).h * STEP; }
  pick(px, py) { // which square is under a finger; the front ones win
    for (let y = this.b.hgt - 1; y >= 0; y--) for (let x = 0; x < this.b.w; x++) { const X = this.sx(x), Y = this.sy(x, y); if (px >= X && px < X + BW && py >= Y && py < Y + BH) return { x, y }; } return null;
  }
  tile(x, y) {
    const t = this.b.tiles[y][x], below = y + 1 < this.b.hgt ? this.b.tiles[y + 1][x].h : 0, face = y + 1 < this.b.hgt ? Math.max(0, (t.h - below) * STEP) : t.h * STEP + 5, k = [x, y, t.g, t.h, face].join();
    if (!this.tiles.has(k)) this.tiles.set(k, tileArt(t, x, y, face, FIELDS[this.b.field].look));
    return this.tiles.get(k);
  }

  // --- turning rule events into movement ---
  add(d, step, start, end) { this.q.push({ t: 0, d, step, start, end }); }
  play(ev) {
    const V = id => this.v.get(id), S0 = this.b, F0 = this.F.s, U = id => S0.units.find(u => u.id === id) || F0.units.find(u => u.id === id) || this.b.units.find(u => u.id === id), nm = id => { const u = U(id); return (u.owner && u.owner !== this.by ? this.mateName + '\'s ' : '') + nameOf(u.mon); };
    for (const e of ev) {
      if (e.e === 'move') { let p = e.from; for (const n of e.path) { const a = p; this.add(0.13, k => { const v = V(e.id); v.x = a.x + (n.x - a.x) * k; v.y = a.y + (n.y - a.y) * k; v.z = Math.sin(k * Math.PI) * 5; v.lerp = [a, n, k]; if (n.x !== a.x) v.flip = n.x > a.x; }, () => sfx('step'), () => { const v = V(e.id); v.x = n.x; v.y = n.y; v.z = 0; v.lerp = null; }); p = n; } }
      if (e.e === 'windup') { this.add(0.9, k => { V(e.id).act = 'wind'; V(e.id).ox = Math.sin(k * 60) * 1.2; }, () => { this.log = `${nm(e.id)} is winding up for something...`; sfx('stone'); }, () => { V(e.id).act = 'idle'; V(e.id).ox = 0; }); }
      if (e.e === 'attack') this.attack(e, V, U, nm);
      if (e.e === 'roll') { const a = e.from, n = Math.hypot(e.x - a.x, e.y - a.y); if (n) this.add(0.09 * n, k => { const v = V(e.id); v.x = a.x + (e.x - a.x) * k; v.y = a.y + (e.y - a.y) * k; v.act = 'hit'; v.lerp = [a, e, k]; }, null, () => { const v = V(e.id); v.x = e.x; v.y = e.y; v.lerp = null; v.act = 'idle'; }); }
      if (e.e === 'hurt') { const team = e.why?.includes('team'), big = team || e.why?.includes('strong') || e.n > 13; this.add(e.by ? 0.42 : 0.34, k => { const v = V(e.id); v.fl = k < 0.4 ? 1 : 0; v.act = 'hurt'; v.ox = Math.sin(k * 40) * 2.4 * (1 - k); v.hp = e.hp + e.n * (1 - k); }, () => { sfx(e.by === 'fall' ? 'strong' : e.by === 'fire' || e.by === 'burn' ? 'ember' : big ? 'strong' : 'hit'); if (big || e.by === 'fall') this.shake = 0.25; if (team) sfx('vote'); const v = V(e.id); const notes = (e.why || []).filter(w => w !== 'low').map(w => WHY[w]); if (e.by) notes.push({ fall: 'Fell!', bump: 'Bumped', fire: 'Fire', burn: 'Burning' }[e.by]); this.nums.push({ id: e.id, t: 0, n: '-' + e.n, c: big ? GOLD : '#ffffff', s: big ? 2 : 2, notes }); this.puff(v, e.el || (e.by === 'fire' || e.by === 'burn' ? 'ember' : 'plain'), big ? 12 : 7); }, () => { const v = V(e.id); v.fl = 0; v.act = 'idle'; v.ox = 0; v.hp = e.hp; }); }
      if (e.e === 'heal') this.add(0.4, k => { V(e.id).hp = e.hp - e.n * (1 - k); }, () => { sfx('heal'); this.nums.push({ id: e.id, t: 0, n: '+' + e.n, c: '#9cf07c', s: 2, notes: [] }); }, () => { V(e.id).hp = e.hp; });
      if (e.e === 'push') this.add(0.2, k => { const v = V(e.id); v.x = e.from.x + (e.x - e.from.x) * k; v.y = e.from.y + (e.y - e.from.y) * k; v.lerp = [e.from, e, k]; }, () => sfx('push'), () => { const v = V(e.id); v.x = e.x; v.y = e.y; v.lerp = null; if (this.at(e.x, e.y).g === 'water') sfx('splash'); });
      if (e.e === 'status') { const T2 = { burn: ['Burning', '#ffa45c'], soak: ['Soaked', '#8cc8f4'], root: ['Held in place', '#9cd87c'], tire: ['Attacks tired', '#dcd2c0'], burnout: ['Fire out', '#8cc8f4'], gut: ['Regret', '#c8e070'], fixed: ['Good as new', '#9cf07c'], broke: ['Interrupted!', GOLD] }[e.k] || ['', CREAM]; this.add(0.3, null, () => this.nums.push({ id: e.id, t: 0, n: '', c: T2[1], s: 1, notes: [T2[0]], nc: T2[1] })); }
      if (e.e === 'open') this.add(0.25, null, () => { this.nums.push({ id: e.id, t: 0, n: '', c: GOLD, s: 1, notes: ['Set up!'], nc: GOLD }); this.log = this.b.who.length > 1 ? 'Set up! Now the other one hits it.' : 'Set up! Swap, and hit it with the next one.'; });
      if (e.e === 'tile') this.add(0.12, null, () => sfx(this.b.tiles[e.y][e.x].fire ? 'ember' : 'splash'));
      if (e.e === 'miss') this.add(0.3, null, () => { this.nums.push({ x: e.x, y: e.y, t: 0, n: '', c: DIM, s: 1, notes: ['Missed'], nc: CREAM }); });
      if (e.e === 'riff') this.add(0.7, k => { if (Math.random() < 0.5) this.spark(this.foot(V(e.id))[0], this.foot(V(e.id))[1] - 30, 'noise', 2, 50); }, () => { sfx('riff'); this.log = U(e.id).owner === this.by ? 'You play the good part. Your side hits harder!' : `${this.mateName} plays the good part. Your side hits harder!`; });
      if (e.e === 'reel') this.add(0.35, k => { const a = this.foot(V(e.id)), b = this.foot(V(e.to)); this.line = [a[0], a[1] - 24, b[0], b[1] - 16]; }, () => { sfx('reel'); this.log = `Hooked! Get over here, ${nm(e.to)}.`; }, () => { this.line = null; });
      if (e.e === 'item') this.add(0.45, k => { const v = V(e.id); v.z = Math.abs(Math.sin(k * 9)) * 3; }, () => { sfx({ burrito: 'eat', coffee: 'sip', tape: 'tape', spud: 'eat' }[e.k]); this.log = e.k === 'coffee' ? `${nameOf(F0.teams[U(e.id).owner][e.slot] || U(e.id).mon)} is up! It's not happy about it.` : `${nm(e.id)}: ${ITEMS[e.k].name}!`; }, () => { V(e.id).z = 0; });
      if (e.e === 'auto') this.add(0.1, null, () => { this.log = e.on ? `Playing for ${this.mateName} until they're back` : `${e.by === this.by ? 'You\'re' : this.mateName + ' is'} back in`; });
      if (e.e === 'leave' && e.id) this.add(0.4, k => { V(e.id).a = 1 - k; }, () => { this.log = `${this.mateName} slipped out`; }, () => { V(e.id).a = 0; });
      if (e.e === 'guard') this.add(0.3, null, () => { sfx('tap'); this.nums.push({ id: e.id, t: 0, n: '', s: 1, notes: ['On guard'], nc: '#cfe4ee' }); });
      if (e.e === 'faint') this.add(0.7, k => { const v = V(e.id); v.a = 1 - k; v.oy = k * 9; }, () => { sfx('faint'); this.log = `${nm(e.id)} is worn out.`; }, () => { V(e.id).a = 0; });
      if (e.e === 'swap') { this.add(0.3, k => { V(e.out).a = 1 - k; }, () => sfx('umbrella'), () => { V(e.out).a = 0; this.look(U(e.id)); V(e.id).a = 0; }); this.add(0.3, k => { V(e.id).a = k; V(e.id).z = (1 - k) * 22; }, () => { this.log = `In you go, ${nm(e.id)}!`; }, () => { V(e.id).a = 1; V(e.id).z = 0; }); }
      if (e.e === 'enter') this.add(0.35, k => { V(e.id).a = k; V(e.id).z = (1 - k) * 22; }, () => { this.look(U(e.id)); V(e.id).a = 0; sfx('umbrella'); this.log = `In you go, ${nm(e.id)}!`; }, () => { V(e.id).a = 1; V(e.id).z = 0; });
      if (e.e === 'bonk') { const o = U(e.to), u = U(e.id); this.add(0.5, k => { const a = this.foot(V(e.id)), b = this.foot(V(e.to)); this.rock = [a[0] + (b[0] - a[0]) * k, a[1] - 16 + (b[1] - 26 - a[1] + 16) * k - Math.sin(k * Math.PI) * 38]; }, () => { sfx('throw'); this.log = o.owner === undefined && u.owner !== this.by ? `${this.mateName} throws a rock...` : 'You throw a rock...'; }, () => { this.rock = null; sfx('bonk'); this.shake = 0.15; this.nums.push({ id: e.to, t: 0, n: 'BONK', c: GOLD, s: 2, notes: [] }); this.puff(V(e.to), 'stone', 8); }); this.add(1, k => { const v = V(e.to); v.ox = Math.sin(k * 22) * 2.6 * (1 - k); v.dizzy = 1; }, () => sfx('spin'), () => { V(e.to).dizzy = 0; }); if (e.ok) this.add(0.8, k => { const v = V(e.to); v.oy = Math.min(1, k * 2) * 6; v.sleep = 1; v.a = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1; }, () => { sfx('catch'); this.log = `Out cold! ${nm(e.to)} is coming with ${u.owner === this.by ? 'you' : this.mateName}.`; }, () => { V(e.to).a = 0; }); else this.add(0.5, null, () => { sfx('no'); this.log = `${nm(e.to)} shakes it off.`; }); }
    }
  }
  attack(e, V, U, nm) {
    const u = U(e.id); if (!V(e.id)) this.look(u).a = 0; /* sent in and attacking in the same turn */ const m = MOVES[B.movesOf(u)[e.slot]], v = V(e.id), from = { x: u.x, y: u.y };
    if (u.side === 'foe' || e.landed || u.owner !== this.by) this.add(0.55, null, () => { this.hl = { cells: e.cells, c: 'red' }; this.log = `${nm(e.id)}: ${m.name}!`; });
    else this.log = `${nm(e.id)}: ${m.name}!`;
    const dx = Math.sign(e.aim.x - v.x), dy = Math.sign(e.aim.y - v.y);
    this.add(0.16, k => { v.act = 'hit'; v.ox = dx * 7 * k; v.oy = dy * 5 * k; }, () => { if (e.aim.x !== from.x) v.flip = e.aim.x > from.x; }, null);
    if (m.shape === 'one' && m.max > 1) this.add(0.26, k => { const a = this.foot(v), b = [this.sx(e.aim.x) + BW / 2, this.sy(e.aim.x, e.aim.y) + 14]; const x = a[0] + (b[0] - a[0]) * k, y = a[1] - 14 + (b[1] - 8 - a[1] + 14) * k - (m.arc ? Math.sin(k * Math.PI) * 34 : 0); this.shot = [x, y, m.el]; if (Math.floor(k * 14) !== this.lastP) { this.lastP = Math.floor(k * 14); this.spark(x, y, m.el, 2, 14); } }, () => sfx(m.el), () => { this.shot = null; });
    else this.add(0.24, k => { const n = Math.ceil(k * e.cells.length * (m.shape === 'line' ? 1 : 1)); for (let i = 0; i < e.cells.length; i++) if (m.shape !== 'line' || i < n) if (Math.random() < 0.6) { const c = e.cells[i]; this.spark(this.sx(c.x) + 4 + Math.random() * 22, this.sy(c.x, c.y) + 6 + Math.random() * 14, m.el, 1, 30); } }, () => sfx(m.el), null);
    this.add(0.1, k => { v.ox = dx * 7 * (1 - k); v.oy = dy * 5 * (1 - k); }, () => { this.hl = null; }, () => { v.ox = v.oy = 0; v.act = 'idle'; });
  }
  puff(v, el, n) { const p = this.foot(v); this.spark(p[0], p[1] - 14, el, n, 70); }
  spark(x, y, el, n, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = sp * (0.3 + Math.random() * 0.7); this.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - sp * 0.3, t: 0, d: 0.3 + Math.random() * 0.35, el, r: Math.random() < 0.4 ? 2 : 1 }); } if (this.fx.length > 220) this.fx.splice(0, this.fx.length - 220); }
  foot(v) { // where a unit stands on screen, smooth between heights
    let h; if (v.lerp) { const [a, b, k] = v.lerp; h = this.at(a.x, a.y).h * (1 - k) + this.at(b.x, b.y).h * k; } else h = this.at(v.x, v.y).h;
    return [this.X0 + v.x * BW + BW / 2 + v.ox, this.Y0 + v.y * BH - h * STEP + 17 + v.oy];
  }

  // --- turns ---
  update(dt) {
    this.idle(dt); this.enterT += dt; if (this.q.length) return; if (this.wait > 0) { this.wait -= dt; return; }
    if (this.done) { const d = this.done; this.done = null; d(); return; }
    const s = this.F.s; if (s.over || this.left) return; const sk = `${this.F.n || 0}:${s.round}:${Object.keys(s.acted).length}:${s.units.length}:${this.draft?.n || 0}`; if (sk !== this.synced || this.resync) { this.synced = sk; this.resync = false; this.sync(); }
    if (s.auto[this.by] && !this.sending && !this.taking) { this.taking = true; this.F.send({ auto: this.by, on: false }).catch(() => {}).then(() => { this.taking = false; }); return; } // back from a dropout: take the monster back
    if (this.F.myTurn() && !this.sending && !this.gate) {
      if (this.b.need[this.by]) { this.swapping = true; return; }
      if (this.turnOf !== s.round) { this.turnOf = s.round; if (this.info.calls && CALLS[s.round]) this.call = { t: wrap(`"${CALLS[s.round]}"`, this.app.W - 66), left: 5 }; this.sel = null; this.aim = null; this.swapping = this.bagging = false; sfx('tap'); const u = B.unitOf(this.b, this.by); if (u) this.log = `Your turn, ${nameOf(u.mon)}`; if (this.info.first && !this.tipped) { this.tipped = true; this.app.state.tips.fight = 1; this.app.say('How a fight goes', LESSON); } else if (s.combo && !this.app.state.tips.team) { this.app.state.tips.team = 1; this.app.say('How a fight goes', s.who.length > 1 || this.mate ? LESSON2.two : LESSON2.one); } }
    }
  }
  idle(dt) {
    this.t += dt; if (this.call) this.call.left -= dt; if (this.shake > 0) this.shake -= dt;
    for (const p of this.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt * (p.el === 'ember' ? -0.6 : p.el === 'storm' ? 1.6 : 1); } this.fx = this.fx.filter(p => p.t < p.d);
    if (this.peek) this.peek.t += dt; for (const n of this.nums) n.t += dt; this.nums = this.nums.filter(n => n.t < 1.25);
    let left = dt; while (this.q.length && left > 0) { const s = this.q[0]; if (!s.on) { s.on = 1; s.start?.(); } const use = Math.min(left, s.d - s.t); s.t += use; left -= use; s.step?.(clamp(s.t / s.d, 0, 1)); if (s.t >= s.d - 1e-6) { s.end?.(); this.q.shift(); } else break; }
  }
  take() { const S = this.app.state, t = this.F.s.teams[this.by]; t?.forEach((m, i) => { if (S.team[i]) S.team[i].hp = m.hp; }); if (this.F.s.stones[this.by] !== undefined) { S.stones = this.F.s.stones[this.by]; S.items = { ...this.F.s.bag[this.by] }; } S.battle = null; }
  finish() {
    if (this.ended) return; this.ended = true; const s = this.F.s; this.take(); this.wait = 0.6;
    this.done = () => { this.ended = false; this.F.close(); this.app.tale.after(s, this.by, this.info); };
  }
  flee() { this.left = true; if (!this.F.solo) this.F.send({ leave: true }).catch(() => {}); this.take(); const F = this.F; setTimeout(() => F.close(), 3000); sfx('back'); this.app.over = null; this.app.go('field', { after: () => { this.app.scene.grace = 3; this.app.tell('You got out of there'); } }); }

  // --- your turn ---
  up(p) { // a tap on the board
    if (this.busy || this.swapping || this.bagging) return;
    if (p.y > this.app.viewH || Math.hypot(p.x - p.x0, p.y - p.y0) > 14) return;
    const c = this.pick(p.x, p.y); if (c) this.tap(c); else if (!this.peek?.go) this.peek = null;
  }
  tap(c) { // a square, by finger, mouse or key
    const u = this.me; this.peek = null; const o = B.unitAt(this.b, c.x, c.y); if (!u) return this.look2(c, false); // you can still read the board while you wait
    if (o && o.side === 'foe' && this.sel !== null) { const w = this.cant(u, o); if (w) return this.peek = { ...c, go: false, t: 0, why: 1, info: { title: 'Can\'t hit that one', lines: [w] } }, sfx('no'); }
    if (this.sel === 'bonk') return o && B.bonkTargets(this.b, u).includes(o) ? this.send({ type: 'bonk', id: o.id }) : this.cancel();
    if (this.sel === 'reel') return o && B.reelTargets(this.b, u).includes(o) ? this.step({ type: 'trick', id: o.id }) : this.cancel();
    if (this.sel !== null) {
      const ok = this.aims.some(a => a.x === c.x && a.y === c.y), m = MOVES[B.movesOf(u)[this.sel]], inArea = this.aim && B.area(this.b, u, this.sel, this.aim).some(a => a.x === c.x && a.y === c.y);
      if (this.aim && (inArea && (m.shape !== 'burst' || (this.aim.x === c.x && this.aim.y === c.y)))) return this.fire();
      if (m.shape === 'ring') return inArea || (c.x === u.x && c.y === u.y) ? this.fire() : this.cancel();
      if (ok) { this.aim = c; sfx('tap'); return; } return this.cancel();
    }
    // Tapping a square only selects it. The Move button is what moves you
    const spot = !u.moved && (c.x !== u.x || c.y !== u.y) && this.reach().find(r => r.x === c.x && r.y === c.y);
    if (spot) return this.look2(c, true, spot.path);
    this.look2(c, false);
  }
  // --- the same turn from a keyboard. Keys press the buttons you can see, so they can never do more than a finger could ---
  key(k, act) {
    const a = this.app, way = WAY[k], u = this.me; if (k === 'h' || k === '?') return a.press('help'); if (k === 'x') return a.press('flee');
    if (this.busy) return; if (k === 'Escape' || (k === 'Backspace' && (this.peek || this.sel !== null || this.swapping || this.bagging))) { if (this.peek) { this.peek = null; sfx('back'); } else if (this.sel !== null) this.cancel(); else a.press('swx'); return; }
    if (/^[1-9]$/.test(k)) { if (this.bagging) a.hot.filter(h => h.id.startsWith('it'))[k - 1]?.fn(); else a.press((this.swapping ? 'sw' : 'mv') + (k - 1)); return; }
    if (!u || this.swapping || this.bagging) return;
    if (LETTER[k]) { if (this.peek?.go) { this.peek = null; this.after = LETTER[k]; } else a.press(LETTER[k]); return; } // the small buttons come back once no square is picked
    const T = this.throwAt();
    if (way) {
      if (typeof this.sel === 'number') return this.turnAim(way); if (T) { this.kt = (this.spotK + way[0] + way[1] + T.length) % T.length; sfx('tap'); return; }
      const from = this.peek || u, x = clamp(from.x + way[0], 0, this.b.w - 1), y = clamp(from.y + way[1], 0, this.b.hgt - 1); if (x === from.x && y === from.y) return; this.tap({ x, y }); if (this.peek) this.peek.kb = 1; return;
    }
    if (!act) return; if (this.peek?.go) return this.goThere(); if (typeof this.sel === 'number') return this.aim ? this.fire() : a.tell('No target in reach'); if (T) return this.tap(T[this.spotK]);
    if (this.peek) { sfx('no'); return a.tell(u.moved ? 'You already moved this turn' : 'You can\'t walk there'); } a.tell(u.moved ? '1 to 4 pick an attack' : 'Arrows pick a square, 1 to 4 pick an attack');
  }
  throwAt() { const u = this.me, T = !u ? [] : this.sel === 'bonk' ? B.bonkTargets(this.b, u) : this.sel === 'reel' ? B.reelTargets(this.b, u) : []; this.spotK = T.length ? (this.kt || 0) % T.length : 0; return T.length ? T : null; }
  turnAim([dx, dy]) { // the nearest square this attack can take, that way
    const o = this.aim || this.me, m = MOVES[B.movesOf(this.me)[this.sel]]; if (m.shape === 'ring') return; const far = p => Math.abs(p.x - o.x) * (dx ? 1 : 2) + Math.abs(p.y - o.y) * (dy ? 1 : 2);
    const q = this.aims.filter(p => (p.x - o.x) * dx + (p.y - o.y) * dy > 0).sort((p, r) => far(p) - far(r))[0]; if (q) { this.aim = q; sfx('tap'); }
  }
  cant(u, o) { // why the thing you've picked doesn't work on this one, or nothing when it does
    const b = this.b; if (typeof this.sel === 'number') return B.whyNot(b, u, this.sel, o);
    if (this.sel === 'bonk') return B.bonkTargets(b, u).includes(o) ? '' : B.dist(u, o) > 4 ? 'Too far. Rocks fly 4 squares.' : 'Still too lively. Wear it down first.';
    if (this.sel === 'reel') return B.reelTargets(b, u).includes(o) ? '' : B.dist(u, o) < 2 ? 'It\'s already next to you.' : 'Too far. The line is 5 squares long.'; return '';
  }
  over(p, m) { return Math.max(this.app.safeT + 28, p[1] - tallOf(m) - 14); } // where the arrow goes: just above a monster's head
  beside(g, s, p, m, c) { const w = textW(s) * 2, left = p[0] + 10 + w > this.app.W - 3; text(g, s, p[0] + (left ? -9 : 10), this.over(p, m) - 2, c, { align: left ? 1 : 0, size: 2, outline: INK }); } // a number next to the arrow, on whichever side has room
  drawAims(g, me) { // a green arrow over what you can hit from here, a red X over what you can't
    const b = this.b; for (const o of b.units) { if (o.side !== 'foe' || !B.alive(o)) continue; const v = this.v.get(o.id); if (!v || v.a < 0.5) continue; const ok = !this.cant(me, o), p = this.foot(v);
      const x = Math.round(p[0]), y = Math.round(this.over(p, o.mon) + (ok ? Math.sin(this.t * 6) * 2 : 0));
      if (ok) { const R = [[-2, 0, 5], [-2, 1, 5], [-2, 2, 5], [-2, 3, 5], [-5, 4, 11], [-4, 5, 9], [-3, 6, 7], [-2, 7, 5], [-1, 8, 3], [0, 9, 1]]; g.fillStyle = INK; for (const [i, j, w] of R) g.fillRect(x + i - 1, y + j - 1, w + 2, 3); g.fillStyle = '#5ee05a'; for (const [i, j, w] of R) g.fillRect(x + i, y + j, w, 1); g.fillStyle = '#c8ffb4'; g.fillRect(x - 2, y, 1, 4); }
      else for (const [c, q] of [[INK, 1], ['#f04a3c', 0]]) { g.fillStyle = c; for (let i = -4; i <= 4; i++) for (const s of [1, -1]) g.fillRect(x + i - 1 - q, y + 4 + i * s - q, 3 + q * 2, 1 + q * 2); } }
  }
  goThere() { // the Move button
    const { x, y } = this.peek;
    this.peek = null;
    this.step({ type: 'move', x, y });
  }
  drawPath(g) { // where you'd walk: a dot on every square on the way, and a frame on the last one
    const { x, y, path } = this.peek;
    for (const p of path.slice(0, -1)) {
      const cx = this.sx(p.x) + BW / 2, cy = this.sy(p.x, p.y) + BH / 2;
      g.fillStyle = INK; g.fillRect(cx - 3, cy - 3, 6, 6);
      g.fillStyle = GOLD; g.fillRect(cx - 2, cy - 2, 4, 4);
    }
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(this.sx(x) + 1, this.sy(x, y) + 1, BW - 2, BH - 2);
    g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(this.sx(x) + 1, this.sy(x, y) + 1, BW - 2, BH - 2);
  }
  look2(c, go, path = []) { this.peek = { ...c, go, path, t: 0, info: squareInfo(this.b, this.me, c), n: this.F.n }; sfx('tap'); }
  drawPeek(g) { // what the tapped square does, next to it
    const q = this.peek, a = this.app; if (!q) return; if (this.busy || (this.sel !== null && !q.why) || (q.why && this.sel === null) || this.swapping || this.bagging || a.talk || a.over) { this.peek = null; return; } if (!q.go && q.t > 6 && !q.kb) { this.peek = null; return; }
    if (q.go) {
      if (!this.reach().some(r => r.x === q.x && r.y === q.y)) { this.peek = null; return; } // your friend took that square
      this.drawPath(g);
      if (q.info.plain) return;
    }
    const o = q.why && B.unitAt(this.b, q.x, q.y), ho = o ? KIN[o.mon.kind].big ? 64 : KIN[o.mon.kind].tall ? 52 : 36 : 0, X = this.sx(q.x), Y = this.sy(q.x, q.y); g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(X + 1, Y + 1, BW - 2, BH - 2);
    const mw = Math.min(a.W - 16, 178), L = q.info.lines.flatMap(s => wrap(s, mw - 14)), w = Math.min(mw, Math.max(textW(q.info.title), ...L.map(s => textW(s))) + 14), h = 18 + L.length * 11, x = clamp(X + BW / 2 - w / 2, 5, a.W - w - 5), up = Y - ho - h - 5 > a.safeT + 26, y = up ? Y - ho - h - 5 : Math.min(a.viewH - h - 2, Y + BH + 5);
    slab(g, x, y, w, h, INK, 3); slab(g, x + 1, y + 1, w - 2, h - 2, PAPER, 3); g.fillStyle = INK; g.fillRect(clamp(X + BW / 2 - 2, x + 4, x + w - 8), up ? y + h : y - 2, 4, 2); text(g, q.info.title, x + 7, y + 5, '#8a3a4c'); L.forEach((s, i) => text(g, s, x + 7, y + 17 + i * 11, '#3a2a20'));
  }
  reach() { const u = this.me, k = JSON.stringify([this.F.n, this.b.round, this.draft?.n, u?.id, u?.x, u?.y, u?.moved]); if (this.rk !== k) { this.rk = k; this.rc = !u || u.moved ? [] : B.reachable(this.b, u); } return this.rc; }
  choose(i) {
    this.peek = null;
    const u = this.me; if (this.sel === i) { if (this.aim) return this.fire(); return this.cancel(); }
    this.sel = i; this.aims = B.aims(this.b, u, i); const m = MOVES[B.movesOf(u)[i]];
    const good = this.aims.map(a => ({ a, n: B.targets(this.b, u, i, a).reduce((s, o) => s + B.damage(this.b, u, i, o).n, 0) })).filter(q => q.n).sort((p, q) => q.n - p.n);
    this.aim = good.length ? good[0].a : m.shape === 'ring' ? this.aims[0] : null;
  }
  cancel() { this.sel = null; this.aim = null; sfx('back'); }
  fire() { const s = this.sel, a = this.aim; this.send({ type: 'attack', slot: s, x: a.x, y: a.y }); }
  takeBack() { this.peek = null; this.draft = this.draft.back || null; this.sel = null; this.aim = null; this.rk = null; this.sync(); sfx('back'); }

  // --- drawing ---
  draw(g) {
    this.layout(); const a = this.app, b = this.b, sh = this.shake > 0 ? Math.round(Math.sin(this.t * 80) * 2) : 0, look = FIELDS[b.field].look;
    g.save(); g.beginPath(); g.rect(0, 0, a.W, a.viewH); g.clip(); g.translate(sh, 0);
    backdrop(g, look, a.W, a.viewH, this.X0, this.Y0, b.w * BW, b.hgt * BH, this.t);
    if (['canal', 'creek', 'dock', 'bank', 'island', 'shallows'].includes(look)) fillWater(g, this.X0, this.Y0, b.w * BW, b.hgt * BH, Math.floor(this.t * 4), this.X0, this.Y0);
    const me = !this.busy && !a.over && (!a.talk || a.talk.L[0].who === 'How a fight goes') ? this.me : null, pulse = 0.5 + Math.sin(this.t * 5) * 0.5;
    const marks = new Map(), put = (c, k) => marks.set(c.y * 100 + c.x, k);
    if (me && this.sel === null) for (const r of this.reach()) if (r.x !== me.x || r.y !== me.y) put(r, 'move');
    if (me && typeof this.sel === 'number') { for (const c of this.aims) put(c, 'aim'); if (this.aim) for (const c of B.area(b, me, this.sel, this.aim)) put(c, 'hit'); }
    if (me && this.sel === 'bonk') for (const o of B.bonkTargets(b, me)) put(o, 'aim');
    if (me && this.sel === 'reel') for (const o of B.reelTargets(b, me)) put(o, 'aim');
    if (this.hl) for (const c of this.hl.cells) put(c, 'red');
    const danger = new Set(); for (const u of b.units) if (u.mark && B.alive(u)) for (const c of u.mark.cells) danger.add(c.y * 100 + c.x);
    for (let y = 0; y < b.hgt; y++) {
      for (let x = 0; x < b.w; x++) {
        const t = b.tiles[y][x], X = this.sx(x), Y = this.sy(x, y), m = marks.get(y * 100 + x);
        g.drawImage(this.tile(x, y), X, Y);
        if (t.h && x > 0 && b.tiles[y][x - 1].h < t.h) { g.fillStyle = 'rgba(255,250,220,.25)'; g.fillRect(X, Y, 1, BH); }
        if (x < b.w - 1 && b.tiles[y][x + 1].h > t.h) { g.fillStyle = 'rgba(8,16,24,.28)'; g.fillRect(X + BW - 4, Y, 4, BH); }
        if (danger.has(y * 100 + x)) { g.fillStyle = `rgba(238,70,50,${0.22 + pulse * 0.2})`; g.fillRect(X, Y, BW, BH); g.fillStyle = 'rgba(255,220,120,.75)'; for (let i = 0; i < 3; i++) { const q = (i * 12 + this.t * 14) % 36 - 6; for (let j = 0; j < BH; j++) { const xx = q + j * 0.5; if (xx >= 0 && xx < BW - 2) g.fillRect(X + Math.floor(xx), Y + BH - 1 - j, 2, 1); } } }
        if (m) { const c = { move: ['90,170,255', '200,232,255'], aim: ['255,190,70', '255,232,160'], hit: ['255,96,60', '255,214,170'], red: ['240,60,44', '255,190,160'] }[m], k = m === 'move' ? 0.26 : m === 'aim' ? 0.24 : 0.4 + pulse * 0.15; g.fillStyle = `rgba(${c[0]},${k})`; g.fillRect(X + 1, Y + 1, BW - 2, BH - 2); g.fillStyle = `rgba(${c[1]},.85)`; g.fillRect(X + 1, Y + 1, 5, 1); g.fillRect(X + 1, Y + 1, 1, 5); g.fillRect(X + BW - 6, Y + 1, 5, 1); g.fillRect(X + BW - 2, Y + 1, 1, 5); g.fillRect(X + 1, Y + BH - 2, 5, 1); g.fillRect(X + 1, Y + BH - 6, 1, 5); g.fillRect(X + BW - 6, Y + BH - 2, 5, 1); g.fillRect(X + BW - 2, Y + BH - 6, 1, 5); }
      }
      const row = [];
      for (let x = 0; x < b.w; x++) { const t = b.tiles[y][x], X = this.sx(x), Y = this.sy(x, y); for (const d of decor(t, x, y, look)) row.push({ z: d.z, s: d.s, x: X + d.dx, y: Y + d.dy, fade: d.fade, col: x }); if (t.fire) row.push({ z: 21, fire: 1, x: X + 15, y: Y + 20 }); }
      for (const u of b.units) { const v = this.v.get(u.id); if (v && v.a > 0 && Math.round(v.y) === y) row.push({ z: 17, u, v }); }
      row.sort((p, q) => p.z - q.z);
      for (const o of row) {
        if (o.s) { const near = o.fade && b.units.some(u => B.alive(u) && u.y < y && u.y > y - 3 && u.x === o.col); if (near) g.globalAlpha = 0.45; g.drawImage(o.s.img, Math.round(o.x - o.s.ax), Math.round(o.y - o.s.ay)); g.globalAlpha = 1; }
        else if (o.fire) this.flame(g, o.x, o.y); else { const T = o.v.a > 0.3 && this.tagAt(o.u, o.v); if (T?.behind) this.tag(g, o.u, o.v, T); this.unit(g, o.u, o.v); }
      }
    }
    for (const u of b.units) { const v = this.v.get(u.id); if (v && v.a > 0.3) { const T = this.tagAt(u, v); if (!T.behind) this.tag(g, u, v, T); } }
    if (this.line) { const [x0, y0, x1, y1] = this.line; g.fillStyle = '#eef6f8'; for (let i = 0; i <= 24; i++) { const k = i / 24; g.fillRect(Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k + Math.sin(k * 3.14) * 5), 1, 1); } }
    if (this.shot) { const [x, y, el] = this.shot, c = ELEMENTS[el].col; g.fillStyle = INK; g.fillRect(x - 4, y - 3, 8, 6); g.fillRect(x - 3, y - 4, 6, 8); g.fillStyle = c; g.fillRect(x - 3, y - 2, 6, 4); g.fillRect(x - 2, y - 3, 4, 6); g.fillStyle = '#fff'; g.fillRect(x - 2, y - 2, 2, 2); }
    if (this.rock) { const s = A.rock(2, 0.4); g.drawImage(s.img, Math.round(this.rock[0] - s.ax), Math.round(this.rock[1] - 4)); }
    for (const p of this.fx) { const k = p.t / p.d, c = { ember: ['#fff0a8', '#fa9c34', '#c8401c'], moss: ['#ccec8a', '#5cb044', '#24602c'], storm: ['#ffffff', '#8cc8f4', '#4474b4'], stone: ['#dcdcd4', '#91959a', '#5e4f4c'], plain: ['#ffffff', '#eedcb4', '#a08c70'], tide: ['#e4fbff', '#5cc0e4', '#1f6ca0'], rust: ['#ffd8a0', '#d0784c', '#6a3420'], grime: ['#e8e08c', '#a8a044', '#525018'], haze: ['#f4ecff', '#c0a8dc', '#7c649c'], noise: ['#ffffff', '#ec78b0', '#9c3470'], zap: ['#ffffff', '#c8ff6c', '#58c83c'] }[p.el][Math.min(2, Math.floor(k * 3))]; g.fillStyle = c; g.fillRect(Math.round(p.x), Math.round(p.y), p.r, p.r); }
    for (const n of this.nums) { const v = n.id ? this.v.get(n.id) : null, p = v ? this.foot(v) : [this.sx(n.x) + 15, this.sy(n.x, n.y) + 14], k = Math.min(1, n.t * 5), y = p[1] - 40 - k * 8 - n.t * 5, big = v && KIN[b.units.find(u => u.id === n.id).mon.kind].big ? 22 : 0, X = clamp(p[0], 26, a.W - 26), Y = Math.max(a.safeT + 26, y - big); if (n.t > 1) g.globalAlpha = 1 - (n.t - 1) / 0.25; if (n.n) text(g, n.n, X, Y, n.c, { align: 0.5, size: n.s, outline: INK }); n.notes.slice(0, 2).forEach((q, i) => { const w = textW(q) / 2; text(g, q, clamp(X, w + 4, a.W - w - 4), Y + (n.n ? 17 : 4) + i * 10, n.nc || (q === 'Weak' || q === 'In cover' || q === 'Guarded' ? '#bcd0dc' : GOLD), { align: 0.5, outline: INK }); }); g.globalAlpha = 1; }
    if (me && this.aim && typeof this.sel === 'number') for (const o of B.targets(b, me, this.sel, this.aim)) { const d = B.damage(b, me, this.sel, o), p = this.foot(this.v.get(o.id)), X = p[0], Y = this.over(p, o.mon) - 3; this.beside(g, '-' + d.n, p, o.mon, d.n >= o.mon.hp ? GOLD : '#fff'); const w = d.why.filter(q => q !== 'low')[0]; if (w) text(g, WHY[w], clamp(X, 30, a.W - 30), Y - 10, GOLD, { align: 0.5, outline: INK }); }
    if (me && this.sel !== null) this.drawAims(g, me);
    if (me && a.keyed && this.throwAt()) { const o = this.throwAt()[this.spotK]; g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(this.sx(o.x) + 1, this.sy(o.x, o.y) + 1, BW - 2, BH - 2); }
    if (me && this.sel === 'bonk') for (const o of B.bonkTargets(b, me)) { const p = this.foot(this.v.get(o.id)); this.beside(g, Math.round(B.bonkChance(o) * 100) + '%', p, o.mon, '#fff'); }
    for (const u of b.units) if (u.mon.wired && B.alive(u) && Math.random() < 0.3) { const v = this.v.get(u.id), p = v && this.foot(v); if (p) this.spark(p[0] + Math.random() * 30 - 15, p[1] - 10 - Math.random() * 24, 'zap', 1, 40); }
    for (const u of b.units) if (u.owner && B.alive(u)) { const v = this.v.get(u.id); if (v && v.a > 0.5) { const p = this.foot(v); a.emotes.over(g, u.owner === this.by ? 'me' : 'mate', p[0], p[1] - 47 - v.z); if (!a.emotes.on.size) a.voice?.over(g, u.owner === this.by ? 'me' : 'mate', p[0], p[1] - 42 - v.z); } }
    g.restore();
    this.order(g); this.logline(g); this.drawCall(g); this.drawPeek(g); this.controls(g); if (this.after) { const q = this.after; this.after = null; a.press(q); }
  }
  flame(g, x, y) { for (let i = 0; i < 5; i++) { const h = 8 + Math.sin(this.t * 9 + i * 2) * 3 + (i === 2 ? 4 : 0), X = Math.round(x - 11 + i * 5); g.fillStyle = '#c8401c'; g.fillRect(X - 1, y - h, 5, h); g.fillStyle = '#fa9c34'; g.fillRect(X, y - h + 2, 3, h - 2); g.fillStyle = '#ffe9a0'; g.fillRect(X + 1, y - h * 0.5, 1, h * 0.5); } }
  unit(g, u, v) {
    const k = KIN[u.mon.kind], p = this.foot(v), fly = k.walk === 'fly' ? 5 + Math.sin(this.t * 3 + u.id) * 1.5 : 0, me = this.me === u && !this.busy;
    const x = Math.round(p[0]), y = Math.round(p[1]), r = k.big ? 30 : k.tall ? 17 : 13;
    if (u.open && u.side === 'foe') { const q = 0.5 + Math.sin(this.t * 8) * 0.5; g.strokeStyle = `rgba(255,210,90,${0.5 + q * 0.5})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r + 4 + q * 2, (r + 4 + q * 2) * 0.42, 0, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { const an = this.t * 1.6 + i * 1.571; g.fillStyle = GOLD; g.fillRect(Math.round(x + Math.cos(an) * (r + 7)) - 1, Math.round(y + Math.sin(an) * (r + 7) * 0.42) - 1, 2, 2); } }
    g.globalAlpha = v.a; g.fillStyle = 'rgba(8,20,26,.38)'; g.beginPath(); g.ellipse(x, y, r - fly * 0.5, (r - fly * 0.5) * 0.36, 0, 0, 7); g.fill();
    if (me) { g.strokeStyle = GOLD; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r + 1 + Math.sin(this.t * 6), (r + 1) * 0.42, 0, 0, 7); g.stroke(); }
    const act = v.sleep ? 'sleep' : v.act === 'hurt' && !BOX3[u.mon.kind] && !BOX4[u.mon.kind] ? 'idle' : v.act, s = kinSprite(u.mon.kind, { size: (k.big ? 0.92 : 0.86) * (u.mon.wired ? 1.2 : 1), frame: Math.floor(this.t * 7 + u.id * 3) % 8, act, flip: v.flip, blink: v.sleep || v.dizzy || (this.t + u.id) % 3.4 < 0.13, tint: v.fl ? { k: 'w', c: [255, 255, 255], t: 0.72 } : kinTint(u.mon) });
    let Y = y - s.ay - Math.round(v.z + fly); const deep = this.at(v.x, v.y).g === 'water' && !fly && !v.lerp;
    if (deep) { const cut = 6; g.drawImage(s.img, 0, 0, s.w, s.ay - cut + 2, x - s.ax, Y + cut - 1, s.w, s.ay - cut + 2); g.fillStyle = 'rgba(207,238,226,.8)'; const q = Math.round(Math.sin(this.t * 4)); g.fillRect(x - 13 - q, y + 1, 26 + q * 2, 1); g.fillRect(x - 9, y + 3, 18, 1); } else g.drawImage(s.img, x - s.ax, Y);
    if (v.dizzy) for (let i = 0; i < 3; i++) { const q = this.t * 7 + i * 2.1; g.fillStyle = GOLD; const X = Math.round(x + Math.cos(q) * 13), YY = Math.round(y - 42 + Math.sin(q) * 4); g.fillRect(X - 1, YY, 3, 1); g.fillRect(X, YY - 1, 1, 3); }
    g.globalAlpha = 1;
  }
  // health sits on the ground under the feet, out of the way of the action. If someone stands right below, it slips to the side
  tagAt(u, v) {
    const p = this.foot(v), k = KIN[u.mon.kind], w = k.big || k.tall || u.mon.wired ? 34 : 20, o = this.b.units.filter(q => q !== u && this.v.get(q.id)?.a > 0.3).map(q => ({ v: this.v.get(q.id), k: KIN[q.mon.kind] })), W = this.app.W;
    const free = (x, y) => !o.some(q => { const f = this.foot(q.v), hw = q.k.big ? 26 : q.k.tall ? 16 : 13, top = f[1] - (q.k.big ? 64 : q.k.tall ? 66 : 38); return x < f[0] + hw && x + w > f[0] - hw && y + 4 > top && y < f[1] + 2; });
    const y = Math.round(Math.min(this.app.viewH - 22, p[1] + (k.big ? 9 : 6))), x = Math.round(p[0] - w / 2); for (const d of [0, BW - 4, 4 - BW, BW + 6, -BW - 6]) if (x + d > 4 && x + d + w < W - 4 && free(x + d, d ? y - 6 : y)) return { x: x + d, y: d ? y - 6 : y, w, under: !d };
    return { x: clamp(x, 5, W - w - 4), y, w, behind: true };
  }
  tag(g, u, v, T = this.tagAt(u, v)) {
    const { x, y, w } = T, max = statsOf(u.mon).hp, mine = u.owner === this.by; g.globalAlpha = v.a; bar(g, x, y, w, 2, v.hp / max, hpCol(v.hp / max)); g.fillStyle = u.side === 'foe' ? '#ee5a48' : mine ? '#74b8f4' : '#7cd88c'; g.fillRect(x - 3, y - 1, 2, 4);
    let i = 0; for (const [q, c] of [['burn', '#ff9a4a'], ['soak', '#7cc4ff'], ['root', '#7cd05c'], ['guard', '#dfe8ee'], ['pump', '#ec78b0']]) if (u[q]) { g.fillStyle = INK; g.fillRect(x + i * 5, y + 4, 5, 5); g.fillStyle = c; g.fillRect(x + 1 + i * 5, y + 5, 3, 3); i++; } g.globalAlpha = 1;
  }
  order(g) { // who's in it, and who has already gone this round
    const a = this.app, b = this.b, s = this.F.s, y = a.safeT + 3, list = b.units.filter(u => B.alive(u)).sort((p, q) => (p.side === 'foe') - (q.side === 'foe') || (q.owner === this.by) - (p.owner === this.by)); let x = 5;
    for (const u of list.slice(0, 5)) { const went = u.side === 'ally' && s.acted[u.owner], w = 22; g.globalAlpha = went ? 0.5 : 1; slab(g, x, y, w, 18, INK, 2); slab(g, x + 1, y + 1, w - 2, 16, u.side === 'foe' ? '#7c3428' : u.owner === this.by ? '#2a5c84' : '#3c6a4a', 2); const k = KIN[u.mon.kind], q = kinSprite(u.mon.kind, { size: Math.min(0.36, Math.floor(1300 / tallOf(u.mon)) / 100), tint: kinTint(u.mon) }); g.save(); g.beginPath(); g.rect(x + 1, y + 1, w - 2, 16); g.clip(); g.drawImage(q.img, Math.round(x + w / 2 - q.ax), Math.round(y + 17 - q.ay)); g.restore(); g.globalAlpha = 1; { const f = clamp((this.v.get(u.id)?.hp ?? u.mon.hp) / statsOf(u.mon).hp, 0, 1); g.fillStyle = INK; g.fillRect(x + 1, y + 18, w - 2, 4); g.fillStyle = hpCol(f); g.fillRect(x + 2, y + 19, Math.max(1, Math.round((w - 4) * f)), 2); } if (went) { g.fillStyle = '#9cf07c'; g.fillRect(x + w - 8, y + 11, 2, 2); g.fillRect(x + w - 6, y + 13, 2, 2); g.fillRect(x + w - 4, y + 9, 2, 4); } x += w + 3; }
    text(g, 'Round ' + b.round, a.W - 32, y + 6, CREAM, { align: 1, outline: INK });
    a.button('help', a.W - 27, y + 22, 23, 20, { label: '?', color: a.state?.tips.help ? 'slate' : 'gold', key: 'H', quiet: 1 }, () => openHelp(a, this));
    if (!this.info.boss) a.button('flee', a.W - 27, y - 1, 23, 20, { icon: 'exit', color: 'slate', key: 'X' }, () => a.say('', [{ t: this.mate ? `Slip out? ${this.mateName} stays in.` : 'Slip out of this fight?', pick: [['Slip out', () => this.flee()], ['Stay', null]] }]));
    else if (this.F.solo) a.button('flee', a.W - 27, y - 1, 23, 20, { icon: 'exit', color: 'slate', key: 'X' }, () => a.say('', [{ t: 'Back off? It\'ll be right here when you\'re ready.', pick: [['Back off', () => { this.flee(); a.scenes.field.stepBack?.(this.info.story); }], ['Stay', null]] }]));
  }
  drawCall(g) { // somebody yelling over a loudspeaker. It never waits for you
    const c = this.call, a = this.app; if (!c || c.left <= 0) return;
    const face = speakerFace(Math.floor(this.t * 8) % 2), h = Math.max(28, c.t.length * 11 + 10), y = a.viewH - 20 - h, w = a.W - 12; g.globalAlpha = Math.min(1, c.left * 3);
    slab(g, 6, y, w, h, INK, 2); g.drawImage(face.img, 8, y + h / 2 - 15, 30, 30); c.t.forEach((l, i) => text(g, l, 42, y + 6 + i * 11, CREAM)); g.globalAlpha = 1;
  }
  logline(g) { const a = this.app, s = this.log; if (!s) return; const w = Math.min(a.W - 8, textW(s) + 14), y = a.viewH - 15; g.globalAlpha = 0.9; slab(g, (a.W - w) / 2, y, w, 14, INK, 2); g.globalAlpha = 1; text(g, s, a.W / 2, y + 4, CREAM, { align: 0.5 }); }
  controls(g) {
    const a = this.app, b = this.b, y0 = a.viewH + 4, W = a.W, u = this.me, pH = a.panelH - a.safeB - 8;
    a.panel();
    if (this.swapping && !this.busy) return this.swapPanel(g, y0, pH);
    if (this.bagging && !this.busy && u) return this.bagPanel(g, y0, pH);
    if (!u || this.busy) return this.waitCard(g, y0 + 4);
    const m = u.mon, max = statsOf(m).hp, k = KIN[m.kind];
    icon(g, k.el, 7, y0 + 2, EL(k.el).col); text(g, nameOf(m), 19, y0 + 3, CREAM); text(g, 'Lv ' + m.level, 22 + textW(nameOf(m)), y0 + 3, GOLD); bar(g, W - 62, y0 + 5, 54, 4, m.hp / max, hpCol(m.hp / max)); text(g, m.hp + '/' + max, W - 66, y0 + 3, CREAM, { align: 1 });
    const gap = 3, bw = Math.floor((W - 10 - gap) / 2), low = 27, bh = Math.min(34, Math.floor((pH - 27 - low - gap * 3) / 2)), y1 = y0 + 15;
    B.movesOf(u).forEach((key, i) => {
      const q = MOVES[key], x = 5 + (i % 2) * (bw + gap), y = y1 + (i >> 1) * (bh + gap), cd = u.cd[i], sel = this.sel === i;
      const sub = sel ? (this.aim ? 'Tap again to use' : 'No target in reach') : `${q.pow} power${q.shape === 'ring' ? ', all around' : q.max > 1 ? `, reach ${q.max}` : ', close'}`;
      a.button('mv' + i, x, y, bw, bh, { label: q.name, sub, icon: q.el, left: 1, color: q.el, sel, key: String(i + 1), off: cd > 0, offText: `rests ${cd}`, why: `${q.name} is resting for ${cd} more turn${cd > 1 ? 's' : ''}` }, () => this.choose(i));
    });
    const y2 = y1 + (bh + gap) * 2, T = b.teams[this.by], bench = T.some((t, i) => i !== u.slot && t.hp > 0), can = B.bonkTargets(b, u).length > 0, n = 6, wb = Math.floor((W - 10 - 2 * (n - 1)) / n), hh = low - 2, stones = b.stones[this.by] || 0, bag = b.bag[this.by] || {}, items = Object.values(bag).reduce((p, q) => p + q, 0), perk = b.perk[this.by], used = b.used[this.by];
    const list = [this.draft?.c.at(-1)?.type === 'move' && this.sel === null ? ['undo', 'Undo', 'undo', 'slate', 0, () => this.takeBack()] : ['move', 'Move', 'move', 'cream', u.moved || u.root > 0, () => { if (this.sel !== null) this.cancel(); else a.tell('Tap a blue square first'); }, u.moved ? 'You already moved this turn' : 'Stuck in place this turn'],
      ['trick', GUYS[perk]?.trick || 'Trick', perk === 'guitar' ? 'noise' : 'hook', used ? 'slate' : 'plum', !perk || used || (perk === 'fish' && !B.reelTargets(b, u).length), () => { if (perk === 'guitar') return this.step({ type: 'trick' }); const t = B.reelTargets(b, u); if (this.sel === 'reel' || t.length === 1) return this.step({ type: 'trick', id: t[0].id }); this.sel = 'reel'; this.aim = null; }, used ? 'Once per fight. That was the once.' : 'Nothing to reel in from here'],
      ['bag', items ? `Bag ${items}` : 'Bag', 'pack', 'cream', !items, () => { this.bagging = true; }, 'Your pockets are empty'], ['bonk', `Rock ${stones}`, 'stone', can ? 'gold' : 'cream', !can, () => { const t = B.bonkTargets(b, u); if (this.sel === 'bonk' || t.length === 1) return this.send({ type: 'bonk', id: t[0].id }); this.sel = 'bonk'; this.aim = null; }, !b.wild ? 'This one isn\'t looking for a home' : stones <= 0 ? 'No rocks left' : 'Wear it down first, then get within 4 squares'],
      ['swap', 'Swap', 'swap', 'cream', !bench, () => { this.swapping = true; }, 'Nobody to swap with'], ['guard', 'Guard', 'guard', 'cream', 0, () => this.send({ type: 'guard' })]];
    const picked = this.peek?.go;
    if (picked) { // a square is selected: the small buttons make room for these two
      const wide = Math.floor((W - 10 - gap) * 0.6);
      a.button('gothere', 5, y2, wide, hh, { label: 'Move here', icon: 'move', color: 'gold', main: 1 }, () => this.goThere());
      a.button('stay', 5 + wide + gap, y2, W - 10 - gap - wide, hh, { label: 'Cancel', color: 'slate' }, () => { this.peek = null; sfx('back'); });
    } else list.forEach(([id, label, ic, color, off, fn, why], i) => a.button(id, 5 + i * (wb + 2), y2, wb, hh, { label, icon: ic, stack: 1, color, off, why, key: { bonk: 'R', trick: 'T', bag: 'B', swap: 'C', guard: 'G', undo: 'U' }[id], sel: (id === 'bonk' && this.sel === 'bonk') || (id === 'trick' && this.sel === 'reel') }, fn));
    const ripe = b.combo && b.units.some(o => B.alive(o) && B.teamUp(b, u, o)), tagUp = B.canTag(b, u) && bench; if (tagUp && !picked && Math.sin(this.t * 6) > -0.2) { g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(5 + 4 * (wb + 2) + 0.5, y2 + 0.5, wb - 1, hh - 1); }
    if (b.combo) B.movesOf(u).forEach((key, i) => { if (B.opens(key) && !u.cd[i]) { const x = 5 + (i % 2) * (bw + gap) + bw - 10, y = y1 + (i >> 1) * (bh + gap) + 4; g.fillStyle = INK; g.fillRect(x - 1, y - 1, 7, 7); g.fillStyle = GOLD; g.fillRect(x + 2, y, 1, 5); g.fillRect(x, y + 2, 5, 1); } }); // a little plus: this one sets up a team-up
    const tip = picked ? 'Move here, or tap another square' : this.sel === 'bonk' ? 'Tap the one to bonk' : this.sel === 'reel' ? GUYS.fish.tip : typeof this.sel === 'number' ? MOVES[B.movesOf(u)[this.sel]].text : ripe ? 'It\'s set up! Hit it for a team-up' : tagUp ? 'You set it up. Swap, and the next one hits hard' : u.moved ? 'Now attack, or guard' : 'Tap a blue square to move, then attack';
    text(g, tip, W / 2, y2 + hh + 4, '#cfe0e6', { align: 0.5 });
  }
  waitCard(g, y) { // while something else is happening
    const a = this.app, s = this.F.s, T = a.together, w = B.waitingFor(s), it = this.mate; if (s.over || this.left) return;
    if (this.gate) return text(g, `${this.mateName} is getting in...`, a.W / 2, y + 40, CREAM, { align: 0.5 });
    if (!this.busy && it && w.includes(it) && !s.auto[it]) {
      const away = T?.net?.state !== 'here'; if (T?.net?.mate?.bye) { text(g, `${this.mateName} left. Their monster fights on by itself.`, a.W / 2, y + 22, CREAM, { align: 0.5 }); if (a.time - (this.byeT ?? -9) > 2) { this.byeT = a.time; this.F.send({ auto: it, on: true }).catch(() => {}); } return; } text(g, away ? `${this.mateName} dropped out. The fight's on hold.` : `Waiting for ${this.mateName}...`, a.W / 2, y + 22, CREAM, { align: 0.5 });
      if (away) a.button('auto', 20, y + 42, a.W - 40, 30, { label: `Play for ${this.mateName} until they're back`, color: 'gold', main: 1 }, () => { this.F.send({ auto: it, on: true }).catch(() => a.tell('No signal. Try again.')); }); return;
    }
    if (it && !B.unitOf(s, this.by) && !s.need[this.by]) text(g, 'Your crew\'s done. Cheer from the side.', a.W / 2, y - 1, DIM, { align: 0.5 });
    const f = s.units.find(u => u.side === 'foe' && B.alive(u)); if (f) this.foeCard(g, f, y + (it && !B.unitOf(s, this.by) ? 12 : 0));
  }
  foeCard(g, f, y) { const a = this.app, k = KIN[f.mon.kind], max = statsOf(f.mon).hp, hp = this.v.get(f.id)?.hp ?? f.mon.hp, s = kinSprite(f.mon.kind, { size: k.big ? 0.6 : k.tall ? 0.7 : 0.95, frame: Math.floor(this.t * 6) % 8, tint: kinTint(f.mon) }); slab(g, 8, y, 74, 66, INK); slab(g, 9, y + 1, 72, 64, '#2c4252'); g.save(); g.beginPath(); g.rect(9, y + 1, 72, 64); g.clip(); g.drawImage(s.img, Math.round(45 - s.ax), Math.round(y + 60 - s.ay)); g.restore(); text(g, nameOf(f.mon), 90, y + 2, CREAM); text(g, 'Lv ' + f.mon.level, a.W - 8, y + 2, GOLD, { align: 1 }); icon(g, k.el, 90, y + 14, EL(k.el).col); text(g, EL(k.el).name, 102, y + 15, EL(k.el).col); bar(g, 91, y + 28, a.W - 104, 4, hp / max, hpCol(hp / max)); wrap(k.way + '.', a.W - 98).slice(0, 2).forEach((l, i) => text(g, l, 90, y + 37 + i * 10, DIM)); wrap(k.style + '.', a.W - 98).slice(0, 2).forEach((l, i) => text(g, l, 90, y + 57 + i * 10, DIM)); }
  swapPanel(g, y, h) {
    const a = this.app, b = this.b, must = !!b.need[this.by], cur = must ? -1 : this.me?.slot, tag = !must && this.me && B.canTag(b, this.me), T = b.teams[this.by]; text(g, must ? 'Who goes next?' : tag ? 'Tag in! The new one still gets a turn.' : 'Swap someone in. It uses your turn.', a.W / 2, y + 4, CREAM, { align: 0.5 });
    const bh = Math.min(28, Math.floor((h - 22) / 4)); T.forEach((m, i) => { const max = statsOf(m).hp, yy = y + 16 + i * (bh + 3); a.button('sw' + i, 10, yy, a.W - 20, bh, { label: '', key: String(i + 1), color: KIN[m.kind].el, off: m.hp <= 0 || i === cur, why: m.hp <= 0 ? 'Too worn out' : 'Already out there' }, () => { this.swapping = false; if (must) this.step({ type: 'send', slot: i }); else if (tag) this.step({ type: 'swap', slot: i }); else this.send({ type: 'swap', slot: i }); }); text(g, `${nameOf(m)}  Lv ${m.level}`, 18, yy + bh / 2 - 5, CREAM, { shadow: INK }); bar(g, a.W - 74, yy + bh / 2 - 2, 50, 4, m.hp / max, hpCol(m.hp / max)); });
    if (!must) a.button('swx', 10, y + 16 + 3 * (bh + 3), a.W - 20, bh, { label: 'Never mind', color: 'slate' }, () => { this.swapping = false; });
  }
  bagPanel(g, y, h) {
    const a = this.app, b = this.b, bag = b.bag[this.by], T = b.teams[this.by], u = this.me, down = T.findIndex(m => m.hp <= 0), full = u.mon.hp >= statsOf(u.mon).hp, bh = Math.min(28, Math.floor((h - 22) / 4)); text(g, 'Using something takes your turn', a.W / 2, y + 4, CREAM, { align: 0.5 });
    const need = b.units.some(o => o.owner && B.alive(o) && o.mon.hp < statsOf(o.mon).hp), cw = (a.W - 24) / 2, ch = Math.min(36, Math.floor((h - 26 - bh) / 2)); ['burrito', 'coffee', 'tape', 'spud'].forEach((k, i) => { const n = bag[k] || 0, why = !n ? k === 'spud' ? 'Only the potato truck has those' : 'You\'re out of those' : k === 'burrito' && full ? 'Not hungry' : k === 'coffee' && down < 0 ? 'Everybody\'s awake' : k === 'spud' && !need ? 'Nobody\'s hungry' : k === 'tape' && !(u.burn || u.root || u.soak || u.cd.some(c => c)) ? 'Nothing to fix' : ''; a.button('it' + k, 10 + (i % 2) * (cw + 4), y + 16 + (i >> 1) * (ch + 3), cw, ch, { label: `${ITEMS[k].short} x${n}`, sub: { burrito: 'heals a lot', coffee: 'wakes one up', tape: 'fixes one up', spud: 'heals everyone' }[k], color: 'cream', off: !!why, why }, () => { this.bagging = false; this.send({ type: 'item', kind: k, slot: down }); }); });
    a.button('swx', 10, y + 16 + 2 * (ch + 3), a.W - 20, bh, { label: 'Never mind', color: 'slate' }, () => { this.bagging = false; });
  }
}
const a_on = a => a.emotes.on.has('mate');
