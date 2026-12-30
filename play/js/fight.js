// A fight on screen: the battlefield above, the buttons below. The rules live in battle.js.
import { text, textW, wrap, slab, box, bar, hpCol, sfx, music, clamp, hash, CREAM, INK, GOLD, icon, PAPER, DIM } from './app.js';
import * as B from './battle.js';
import { KIN, MOVES, ELEMENTS, FIELDS, statsOf, makeKin } from './data.js';
import { battleTile, fillWater, BW, BH, STEP } from './ground.js';
import { kinSprite } from './kinart.js';
import { rain } from './field.js';
import * as A from './props.js';
import { healAll, CAMPS } from './story.js';
import { T } from './ground.js';

const EL = k => ELEMENTS[k];
const WHY = { strong: 'Strong!', weak: 'Weak', high: 'High ground', low: 'From below', cover: 'In cover', soaked: 'Soaked', guard: 'Guarded' };
export class Fight {
  constructor(app) { this.app = app; this.tiles = new Map(); this.t = 0; }
  enter(o) {
    const S = this.app.state;
    this.info = { wildId: o.wildId, boss: !!o.boss, first: !!o.first };
    this.b = o.resume ? B.relink(o.resume.b) : B.createBattle({ field: o.field, team: S.team, foes: o.foes, wild: o.wild, boss: !!o.boss, stones: S.stones, seed: (Date.now() ^ (S.fights * 7919)) | 0 });
    if (o.resume) this.info = o.resume.info;
    this.begin(); S.fights++;
    this.snap();
  }
  begin() {
    this.tiles.clear(); this.q = []; this.fx = []; this.nums = []; this.sel = null; this.aim = null; this.undo = null; this.done = null; this.shake = 0; this.wait = 0.5; this.swapping = false; this.log = '';
    this.v = new Map(); for (const u of this.b.units) this.look(u);
    music(this.info.boss ? 'boss' : 'battle');
    this.log = this.info.boss ? 'Mudgeon blocks the bridge!' : `A wild ${KIN[this.b.units.find(u => u.side === 'foe').mon.kind].name}!`;
  }
  look(u) { this.v.set(u.id, { x: u.x, y: u.y, z: 0, hp: u.mon.hp, a: B.alive(u) ? 1 : 0, act: 'idle', fl: 0, flip: u.side === 'ally', ox: 0, oy: 0 }); }
  snap() { const S = this.app.state; S.battle = this.b.over ? null : { b: JSON.parse(JSON.stringify(this.b)), info: this.info }; }
  get me() { const u = B.current(this.b); return u && u.side === 'ally' && B.alive(u) && !this.b.over && !this.b.need ? u : null; }
  get busy() { return this.q.length > 0 || this.wait > 0; }

  // --- the board on screen ---
  layout() { const a = this.app, bw = this.b.w * BW, bh = this.b.hgt * BH; this.bx = Math.round((a.W - bw) / 2); const top = a.safeT + 24, room = a.viewH - top - 16; this.by = Math.round(top + Math.max(26, (room - bh) * 0.62)); if (this.by + bh > a.viewH - 14) this.by = a.viewH - 14 - bh; }
  at(x, y) { const t = this.b.tiles[clamp(Math.round(y), 0, this.b.hgt - 1)][clamp(Math.round(x), 0, this.b.w - 1)]; return t; }
  sx(x) { return this.bx + x * BW; }
  sy(x, y) { return this.by + y * BH - this.at(x, y).h * STEP; }
  pick(px, py) { // which square is under a finger; the front ones win
    for (let y = this.b.hgt - 1; y >= 0; y--) for (let x = 0; x < this.b.w; x++) { const X = this.sx(x), Y = this.sy(x, y); if (px >= X && px < X + BW && py >= Y && py < Y + BH) return { x, y }; } return null;
  }
  tile(x, y) {
    const t = this.b.tiles[y][x], below = y + 1 < this.b.hgt ? this.b.tiles[y + 1][x].h : 0, face = y + 1 < this.b.hgt ? Math.max(0, (t.h - below) * STEP) : t.h * STEP + 5, k = [x, y, t.g, t.h, face].join();
    if (!this.tiles.has(k)) this.tiles.set(k, battleTile(t, x, y, face, FIELDS[this.b.field].look));
    return this.tiles.get(k);
  }

  // --- turning rule events into movement ---
  add(d, step, start, end) { this.q.push({ t: 0, d, step, start, end }); }
  run(cmd) {
    const S = this.app.state, ev = B.apply(this.b, cmd); if (!ev.length) { sfx('no'); return false; }
    this.play(ev); this.snap(); S.stones = this.b.stones;
    if (this.b.over) this.finish(); 
    return true;
  }
  play(ev) {
    const V = id => this.v.get(id), U = id => this.b.units.find(u => u.id === id), nm = id => KIN[U(id).mon.kind].name;
    for (const e of ev) {
      if (e.e === 'move') { let p = e.from; for (const n of e.path) { const a = p; this.add(0.13, k => { const v = V(e.id); v.x = a.x + (n.x - a.x) * k; v.y = a.y + (n.y - a.y) * k; v.z = Math.sin(k * Math.PI) * 5; v.lerp = [a, n, k]; if (n.x !== a.x) v.flip = n.x > a.x; }, () => sfx('step'), () => { const v = V(e.id); v.x = n.x; v.y = n.y; v.z = 0; v.lerp = null; }); p = n; } }
      if (e.e === 'windup') { this.add(0.9, k => { V(e.id).act = 'wind'; V(e.id).ox = Math.sin(k * 60) * 1.2; }, () => { this.log = `${nm(e.id)} raises its fists...`; sfx('stone'); }, () => { V(e.id).act = 'idle'; V(e.id).ox = 0; }); }
      if (e.e === 'attack') this.attack(e, V, U, nm);
      if (e.e === 'roll') { const a = e.from, n = Math.hypot(e.x - a.x, e.y - a.y); if (n) this.add(0.09 * n, k => { const v = V(e.id); v.x = a.x + (e.x - a.x) * k; v.y = a.y + (e.y - a.y) * k; v.act = 'hit'; v.lerp = [a, e, k]; }, null, () => { const v = V(e.id); v.x = e.x; v.y = e.y; v.lerp = null; v.act = 'idle'; }); }
      if (e.e === 'hurt') { const big = e.why?.includes('strong') || e.n > 13; this.add(e.by ? 0.42 : 0.34, k => { const v = V(e.id); v.fl = k < 0.4 ? 1 : 0; v.act = 'hurt'; v.ox = Math.sin(k * 40) * 2.4 * (1 - k); v.hp = e.hp + e.n * (1 - k); }, () => { sfx(e.by === 'fall' ? 'strong' : e.by === 'fire' || e.by === 'burn' ? 'ember' : big ? 'strong' : 'hit'); if (big || e.by === 'fall') this.shake = 0.25; const v = V(e.id); const notes = (e.why || []).filter(w => w !== 'low').map(w => WHY[w]); if (e.by) notes.push({ fall: 'Fell!', bump: 'Bumped', fire: 'Fire', burn: 'Burning' }[e.by]); this.nums.push({ id: e.id, t: 0, n: '-' + e.n, c: big ? GOLD : '#ffffff', s: big ? 2 : 2, notes }); this.puff(v, e.el || (e.by === 'fire' || e.by === 'burn' ? 'ember' : 'plain'), big ? 12 : 7); }, () => { const v = V(e.id); v.fl = 0; v.act = 'idle'; v.ox = 0; v.hp = e.hp; }); }
      if (e.e === 'heal') this.add(0.4, k => { V(e.id).hp = e.hp - e.n * (1 - k); }, () => { sfx('heal'); this.nums.push({ id: e.id, t: 0, n: '+' + e.n, c: '#9cf07c', s: 2, notes: [] }); }, () => { V(e.id).hp = e.hp; });
      if (e.e === 'push') this.add(0.2, k => { const v = V(e.id); v.x = e.from.x + (e.x - e.from.x) * k; v.y = e.from.y + (e.y - e.from.y) * k; v.lerp = [e.from, e, k]; }, () => sfx('push'), () => { const v = V(e.id); v.x = e.x; v.y = e.y; v.lerp = null; if (this.at(e.x, e.y).g === 'water') sfx('splash'); });
      if (e.e === 'status') { const T2 = { burn: ['Burning', '#ffa45c'], soak: ['Soaked', '#8cc8f4'], root: ['Held in place', '#9cd87c'], tire: ['Attacks tired', '#dcd2c0'], burnout: ['Fire out', '#8cc8f4'] }[e.k]; this.add(0.3, null, () => this.nums.push({ id: e.id, t: 0, n: '', c: T2[1], s: 1, notes: [T2[0]], nc: T2[1] })); }
      if (e.e === 'tile') this.add(0.12, null, () => sfx(this.b.tiles[e.y][e.x].fire ? 'ember' : 'splash'));
      if (e.e === 'miss') this.add(0.3, null, () => { this.nums.push({ x: e.x, y: e.y, t: 0, n: '', c: DIM, s: 1, notes: ['Missed'], nc: CREAM }); });
      if (e.e === 'guard') this.add(0.3, null, () => { sfx('tap'); this.nums.push({ id: e.id, t: 0, n: '', s: 1, notes: ['On guard'], nc: '#cfe4ee' }); });
      if (e.e === 'faint') this.add(0.7, k => { const v = V(e.id); v.a = 1 - k; v.oy = k * 9; }, () => { sfx('faint'); this.log = `${nm(e.id)} is worn out.`; }, () => { V(e.id).a = 0; });
      if (e.e === 'swap') { this.add(0.3, k => { V(e.out).a = 1 - k; }, () => sfx('umbrella'), () => { V(e.out).a = 0; this.look(U(e.id)); V(e.id).a = 0; }); this.add(0.3, k => { V(e.id).a = k; V(e.id).z = (1 - k) * 22; }, () => { this.log = `Your turn, ${nm(e.id)}!`; }, () => { V(e.id).a = 1; V(e.id).z = 0; }); }
      if (e.e === 'enter') this.add(0.35, k => { V(e.id).a = k; V(e.id).z = (1 - k) * 22; }, () => { this.look(U(e.id)); V(e.id).a = 0; sfx('umbrella'); this.log = `Your turn, ${nm(e.id)}!`; }, () => { V(e.id).a = 1; V(e.id).z = 0; });
      if (e.e === 'bonk') { const o = U(e.to), u = U(e.id); this.add(0.5, k => { const a = this.foot(V(e.id)), b = this.foot(V(e.to)); this.rock = [a[0] + (b[0] - a[0]) * k, a[1] - 16 + (b[1] - 26 - a[1] + 16) * k - Math.sin(k * Math.PI) * 38]; }, () => { sfx('throw'); this.log = 'You throw a river stone...'; }, () => { this.rock = null; sfx('bonk'); this.shake = 0.15; this.nums.push({ id: e.to, t: 0, n: 'BONK', c: GOLD, s: 2, notes: [] }); this.puff(V(e.to), 'stone', 8); }); this.add(1, k => { const v = V(e.to); v.ox = Math.sin(k * 22) * 2.6 * (1 - k); v.dizzy = 1; }, () => sfx('spin'), () => { V(e.to).dizzy = 0; }); if (e.ok) this.add(0.8, k => { const v = V(e.to); v.oy = Math.min(1, k * 2) * 6; v.sleep = 1; v.a = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1; }, () => { sfx('catch'); this.log = `Out cold! ${nm(e.to)} is coming with you.`; }, () => { V(e.to).a = 0; }); else this.add(0.5, null, () => { sfx('no'); this.log = `${nm(e.to)} shakes it off.`; }); }
      if (e.e === 'turn') this.add(0.05, null, () => { const u = U(e.id); if (u.side === 'ally') { this.log = `Your turn, ${nm(e.id)}.`; } });
    }
  }
  attack(e, V, U, nm) {
    const u = U(e.id), m = MOVES[B.movesOf(u)[e.slot]], v = V(e.id), from = { x: u.x, y: u.y };
    if (u.side === 'foe' || e.landed) this.add(0.55, null, () => { this.hl = { cells: e.cells, c: 'red' }; this.log = `${nm(e.id)}: ${m.name}!`; });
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
    return [this.bx + v.x * BW + BW / 2 + v.ox, this.by + v.y * BH - h * STEP + 17 + v.oy];
  }

  // --- turns ---
  update(dt) {
    this.idle(dt);
    if (this.q.length) return;
    if (this.wait > 0) { this.wait -= dt; return; }
    const b = this.b;
    if (this.done) { const d = this.done; this.done = null; d(); return; }
    if (b.over) return;
    if (b.need) { this.swapping = true; return; }
    const u = B.current(b);
    if (u.side === 'foe') { // the wild one's turn
      if (!this.plan) { this.plan = B.think(b); this.wait = 0.35; return; }
      const c = this.plan.shift(); if (!this.plan.length) this.plan = null; this.run(c); if (this.b.over || B.current(b) !== u) this.plan = null; this.wait = 0.12;
    }
    else if (!this.plan) { if (this.turnOf !== u.id + ':' + b.round) { this.turnOf = u.id + ':' + b.round; this.sel = null; this.aim = null; this.undo = null; sfx('tap'); if (this.info.first && !this.tipped) { this.tipped = true; this.lesson(); } } }
  }
  idle(dt) {
    this.t += dt; if (this.shake > 0) this.shake -= dt;
    for (const p of this.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt * (p.el === 'ember' ? -0.6 : p.el === 'storm' ? 1.6 : 1); } this.fx = this.fx.filter(p => p.t < p.d);
    for (const n of this.nums) n.t += dt; this.nums = this.nums.filter(n => n.t < 1.25);
    let left = dt; while (this.q.length && left > 0) { const s = this.q[0]; if (!s.on) { s.on = 1; s.start?.(); } const use = Math.min(left, s.d - s.t); s.t += use; left -= use; s.step?.(clamp(s.t / s.d, 0, 1)); if (s.t >= s.d - 1e-6) { s.end?.(); this.q.shift(); } else break; }
  }
  lesson() { this.app.state.tips.fight = 1; this.app.say('How a fight goes', ['Blue squares are where you can go. Tap one to move there. You can take it back.', 'Then pick one of four attacks, and tap a glowing square to aim. That ends your turn.', 'Standing on high ground hits harder and reaches farther. Pushing something off a ledge or into the water helps too.']); }
  finish() {
    const a = this.app, S = a.state, b = this.b, won = b.over === 'win';
    S.battle = null; S.stones = b.stones; b.teams.p1.forEach((m, i) => { S.team[i].hp = m.hp; });
    this.done = () => {
      if (!won) { music(null); if (this.info.boss) S.flags.tired = (S.flags.tired || 0) + 1; return a.say('', ['Everyone is worn out. You pull up your hood and carry your friends back.', ...(this.info.boss ? [S.team.length < 3 ? 'Mudgeon looked tired too. More friends would help. Throw a river stone at a worn out wild one, and it comes along.' : 'Mudgeon looked tired too. One more try might do it.'] : [])], () => { a.go('field', { after: () => a.tell('You rested at ' + CAMPS[S.camp][2], 3) }, 'dark'); const sw = a.fade.swap; a.fade.swap = () => { const c = CAMPS[S.camp]; S.x = c[0] * T; S.y = c[1] * T; S.dir = 'down'; healAll(S); S.gone = {}; sw(); sfx('heal'); a.store(); }; }); }
      music(null); sfx('win');
      const foe = b.beaten[b.beaten.length - 1], lines = [], ups = B.rewards(b, S.team);
      for (const k of b.beaten) S.caught[k.kind] = S.caught[k.kind] || 0;
      for (const m of b.caught) { S.caught[m.kind] = (S.caught[m.kind] || 0) + 1; const mm = { kind: m.kind, level: m.level, xp: 0, hp: 0 }; mm.hp = Math.round(statsOf(mm).hp * 0.6); const nm = KIN[m.kind].name; if (S.team.length < 3) { S.team.push(mm); lines.push(`${nm} wakes up, looks at you, and decides you're in charge. It joined your team!`); } else { S.box.push(mm); lines.push(`${nm} wakes up and likes you. Your team is full, so it will wait at the bus stops.`); } }
      if (!b.caught.length && !this.info.boss) lines.push(`You won! ${KIN[foe.kind].name} wanders off to think about it.`);
      const lead = ups.find(u => u.ups) ; for (const u of ups) if (u.ups) lines.push({ t: `${KIN[S.team[u.i].kind].name} reached level ${u.level}!`, run: () => sfx('level') });
      if (!lead && ups[0]) lines.push(`${KIN[S.team[ups[0].i].kind].name} got ${ups[0].gain} experience.`);
      if (!this.info.boss && S.stones < 5 && hash(S.fights, 3) < 0.75) { S.stones += 2; lines.push('You found 2 river stones.'); }
      for (const m of S.team) if (m.hp > 0) m.hp = Math.min(statsOf(m).hp, Math.round(m.hp + statsOf(m).hp * 0.3)); else m.hp = 1; // a short breather
      if (this.info.wildId) S.gone[this.info.wildId] = 1;
      if (this.info.boss) { S.flags.bridge = 1; lines.unshift({ who: 'Mudgeon', t: 'Fine. FINE. Ring your silly bell. If the rain stops, maybe I can finally get some sleep.' }, { who: 'Mudgeon', t: 'Mind the third plank.' }); }
      a.say('', lines, () => { a.store(); a.go('field', {}); });
    };
    this.wait = 0.5;
  }
  flee() { const a = this.app, S = a.state; a.over = null; S.battle = null; S.stones = this.b.stones; this.b.teams.p1.forEach((m, i) => { S.team[i].hp = Math.max(1, m.hp); }); sfx('back'); a.go('field', { after: () => { a.scene.grace = 3; a.tell('You slipped away'); } }); }

  // --- your turn ---
  up(p) { // a tap on the board
    if (this.busy || !this.me || this.swapping) return;
    if (p.y > this.app.viewH || Math.hypot(p.x - p.x0, p.y - p.y0) > 14) return;
    const c = this.pick(p.x, p.y), u = this.me; if (!c) return;
    if (this.sel === 'bonk') { const o = B.unitAt(this.b, c.x, c.y); if (o && B.bonkTargets(this.b, u).includes(o)) return this.bonk(o); return this.cancel(); }
    if (this.sel !== null) {
      const ok = this.aims.some(a => a.x === c.x && a.y === c.y), m = MOVES[B.movesOf(u)[this.sel]];
      const inArea = this.aim && B.area(this.b, u, this.sel, this.aim).some(a => a.x === c.x && a.y === c.y);
      if (this.aim && (inArea && (m.shape !== 'burst' || (this.aim.x === c.x && this.aim.y === c.y)))) return this.fire();
      if (m.shape === 'ring') return inArea || (c.x === u.x && c.y === u.y) ? this.fire() : this.cancel();
      if (ok) { this.aim = c; sfx('tap'); return; }
      return this.cancel();
    }
    if (!this.b.moved && this.reach().some(r => r.x === c.x && r.y === c.y) && (c.x !== u.x || c.y !== u.y)) { this.undo = JSON.stringify(this.b); this.run({ type: 'move', ...c }); if (B.current(this.b) !== u) this.undo = null; return; }
    const o = B.unitAt(this.b, c.x, c.y); if (o) { this.card = o.id; this.cardT = this.t; sfx('tap'); }
  }
  reach() { const k = JSON.stringify([this.b.turn, this.b.round, this.me?.x, this.me?.y, this.b.moved]); if (this.rk !== k) { this.rk = k; this.rc = this.b.moved ? [] : B.reachable(this.b, this.me); } return this.rc; }
  choose(i) {
    const u = this.me; if (this.sel === i) { if (this.aim) return this.fire(); return this.cancel(); }
    this.sel = i; this.aims = B.aims(this.b, u, i); const m = MOVES[B.movesOf(u)[i]];
    const good = this.aims.map(a => ({ a, n: B.targets(this.b, u, i, a).reduce((s, o) => s + B.damage(this.b, u, i, o).n, 0) })).filter(q => q.n).sort((p, q) => q.n - p.n);
    this.aim = good.length ? good[0].a : m.shape === 'ring' ? this.aims[0] : null;
  }
  cancel() { this.sel = null; this.aim = null; sfx('back'); }
  fire() { const s = this.sel, a = this.aim; this.sel = null; this.aim = null; this.undo = null; this.run({ type: 'attack', slot: s, x: a.x, y: a.y }); }
  bonk(o) { this.sel = null; this.undo = null; this.run({ type: 'bonk', id: o.id }); }
  takeBack() { const u = this.me; this.b = B.relink(JSON.parse(this.undo)); this.undo = null; const w = B.current(this.b), v = this.v.get(w.id); v.x = w.x; v.y = w.y; v.hp = w.mon.hp; this.rk = null; this.sel = null; this.aim = null; this.snap(); }

  // --- drawing ---
  draw(g) {
    this.layout(); const a = this.app, b = this.b, sh = this.shake > 0 ? Math.round(Math.sin(this.t * 80) * 2) : 0, look = FIELDS[b.field].look;
    g.save(); g.beginPath(); g.rect(0, 0, a.W, a.viewH); g.clip(); g.translate(sh, 0);
    this.back(g, look);
    fillWater(g, this.bx, this.by, b.w * BW, b.hgt * BH, Math.floor(this.t * 4), this.bx, this.by);
    const me = !this.busy && !a.over && (!a.talk || a.talk.L[0].who === 'How a fight goes') ? this.me : null, pulse = 0.5 + Math.sin(this.t * 5) * 0.5;
    const marks = new Map(), put = (c, k) => marks.set(c.y * 100 + c.x, k);
    if (me && this.sel === null) for (const r of this.reach()) if (r.x !== me.x || r.y !== me.y) put(r, 'move');
    if (me && typeof this.sel === 'number') { for (const c of this.aims) put(c, 'aim'); if (this.aim) for (const c of B.area(b, me, this.sel, this.aim)) put(c, 'hit'); }
    if (me && this.sel === 'bonk') for (const o of B.bonkTargets(b, me)) put(o, 'aim');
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
      for (let x = 0; x < b.w; x++) { const t = b.tiles[y][x], X = this.sx(x) + 15, Y = this.sy(x, y); if (t.g === 'tree') row.push({ z: 20, s: look === 'path' || look === 'meadow' ? A.maple((x + y) % 3) : A.fir(0.85, x + y), x: X, y: Y + 20, fade: 1 }); if (t.g === 'rock') row.push({ z: 19, s: A.rock((x * 3 + y) % 5, 1.05), x: X, y: Y + 21 }); if (t.g === 'brush') row.push({ z: 13, s: A.fern(x + y * 3), x: X - 6, y: Y + 14 }, { z: 22, s: A.fern(x * 2 + y), x: X + 6, y: Y + 23 }); if (t.fire) row.push({ z: 21, fire: 1, x: X, y: Y + 20 }); }
      for (const u of b.units) { const v = this.v.get(u.id); if (v && v.a > 0 && Math.round(v.y) === y) row.push({ z: 17, u, v }); }
      row.sort((p, q) => p.z - q.z);
      for (const o of row) {
        if (o.s) { const near = o.fade && b.units.some(u => B.alive(u) && u.y < y && u.y > y - 3 && Math.abs(u.x - Math.round((o.x - 15 - this.bx) / BW)) <= 0); g.fillStyle = 'rgba(8,20,26,.25)'; g.beginPath(); g.ellipse(o.x, o.y - 1, 12, 4, 0, 0, 7); g.fill(); if (near) g.globalAlpha = 0.45; g.drawImage(o.s.img, Math.round(o.x - o.s.ax), Math.round(o.y - o.s.ay)); g.globalAlpha = 1; }
        else if (o.fire) this.flame(g, o.x, o.y); else this.unit(g, o.u, o.v);
      }
    }
    for (const u of b.units) { const v = this.v.get(u.id); if (v && v.a > 0.3) this.tag(g, u, v); }
    if (this.shot) { const [x, y, el] = this.shot, c = ELEMENTS[el].col; g.fillStyle = INK; g.fillRect(x - 4, y - 3, 8, 6); g.fillRect(x - 3, y - 4, 6, 8); g.fillStyle = c; g.fillRect(x - 3, y - 2, 6, 4); g.fillRect(x - 2, y - 3, 4, 6); g.fillStyle = '#fff'; g.fillRect(x - 2, y - 2, 2, 2); }
    if (this.rock) { const s = A.rock(2, 0.4); g.drawImage(s.img, Math.round(this.rock[0] - s.ax), Math.round(this.rock[1] - 4)); }
    for (const p of this.fx) { const k = p.t / p.d, c = { ember: ['#fff0a8', '#fa9c34', '#c8401c'], moss: ['#ccec8a', '#5cb044', '#24602c'], storm: ['#ffffff', '#8cc8f4', '#4474b4'], stone: ['#dcdcd4', '#91959a', '#5e4f4c'], plain: ['#ffffff', '#eedcb4', '#a08c70'] }[p.el][Math.min(2, Math.floor(k * 3))]; g.fillStyle = c; g.fillRect(Math.round(p.x), Math.round(p.y), p.r, p.r); }
    rain(g, a.W, a.viewH, this.t, a.state.flags.bell ? 0 : 0.42);
    for (const n of this.nums) { const v = n.id ? this.v.get(n.id) : null, p = v ? this.foot(v) : [this.sx(n.x) + 15, this.sy(n.x, n.y) + 14], k = Math.min(1, n.t * 5), y = p[1] - 40 - k * 8 - n.t * 5, big = v && KIN[b.units.find(u => u.id === n.id).mon.kind].big ? 22 : 0, X = clamp(p[0], 26, a.W - 26), Y = Math.max(a.safeT + 26, y - big); if (n.t > 1) g.globalAlpha = 1 - (n.t - 1) / 0.25; if (n.n) text(g, n.n, X, Y, n.c, { align: 0.5, size: n.s, outline: INK }); n.notes.slice(0, 2).forEach((q, i) => { const w = textW(q) / 2; text(g, q, clamp(X, w + 4, a.W - w - 4), Y + (n.n ? 17 : 4) + i * 10, n.nc || (q === 'Weak' || q === 'In cover' || q === 'Guarded' ? '#bcd0dc' : GOLD), { align: 0.5, outline: INK }); }); g.globalAlpha = 1; }
    if (me && this.aim && typeof this.sel === 'number') for (const o of B.targets(b, me, this.sel, this.aim)) { const d = B.damage(b, me, this.sel, o), p = this.foot(this.v.get(o.id)), big = KIN[o.mon.kind].big ? 24 : 0, X = clamp(p[0], 26, a.W - 26), Y = Math.max(a.safeT + 26, p[1] - 54 - big); text(g, '-' + d.n, X, Y, d.n >= o.mon.hp ? GOLD : '#fff', { align: 0.5, size: 2, outline: INK }); const w = d.why.filter(q => q !== 'low')[0]; if (w) text(g, WHY[w], clamp(X, 30, a.W - 30), Y - 10, GOLD, { align: 0.5, outline: INK }); }
    if (me && this.sel === 'bonk') for (const o of B.bonkTargets(b, me)) { const p = this.foot(this.v.get(o.id)); text(g, Math.round(B.bonkChance(o) * 100) + '%', p[0], p[1] - 52, '#fff', { align: 0.5, size: 2, outline: INK }); }
    for (const u of b.units) if (u.owner && B.alive(u)) { const v = this.v.get(u.id); if (v && v.a > 0.5) { const p = this.foot(v); a.emotes.over(g, u.owner === 'p1' ? 'me' : u.owner, p[0], p[1] - 47 - v.z); } }
    g.restore();
    this.order(g); this.logline(g); this.controls(g);
  }
  back(g, look) { // what lies behind the board
    const a = this.app, key = look + a.W + a.viewH; if (this.bk !== key) { this.bk = key; this.bkImg = null; }
    const sky = { creek: ['#3c6470', '#2c5046'], forest: ['#2c4a4a', '#243c30'], path: ['#4a6c7c', '#33563c'], meadow: ['#4c7078', '#36603c'], bridge: ['#34546c', '#1c4460'] }[look];
    g.fillStyle = sky[1]; g.fillRect(-4, 0, a.W + 8, a.viewH); g.fillStyle = sky[0]; g.fillRect(-4, 0, a.W + 8, this.by - 14);
    for (let i = 0; i < 9; i++) { const s = A.fir([1, 1.15, 0.85, 1.3][i % 4], i % 5), x = (i + 0.4) / 9 * (a.W + 30) - 15; g.globalAlpha = 0.55; g.drawImage(s.img, Math.round(x - s.ax), Math.round(this.by - 8 + (i % 3) * 3 - s.ay)); g.globalAlpha = 1; }
    g.fillStyle = sky[1]; g.fillRect(-4, this.by - 10, a.W + 8, 14);
    if (look === 'bridge') fillWater(g, -4, this.by + 20, a.W + 8, a.viewH, Math.floor(this.t * 4));
    else for (let i = 0; i < 14; i++) { const s = A.fern(i % 5), l = i % 2, y = this.by + 12 + hash(i, 4) * (a.viewH - this.by - 20), x = l ? this.bx - 4 - hash(i, 5) * 10 : a.W - this.bx + 4 + hash(i, 6) * 10; g.drawImage(s.img, Math.round(x - 12), Math.round(y - 14)); }
    g.fillStyle = 'rgba(8,20,26,.35)'; g.fillRect(this.bx - 2, this.by + 6, this.b.w * BW + 4, this.b.hgt * BH + 4);
  }
  flame(g, x, y) { for (let i = 0; i < 5; i++) { const h = 8 + Math.sin(this.t * 9 + i * 2) * 3 + (i === 2 ? 4 : 0), X = Math.round(x - 11 + i * 5); g.fillStyle = '#c8401c'; g.fillRect(X - 1, y - h, 5, h); g.fillStyle = '#fa9c34'; g.fillRect(X, y - h + 2, 3, h - 2); g.fillStyle = '#ffe9a0'; g.fillRect(X + 1, y - h * 0.5, 1, h * 0.5); } }
  unit(g, u, v) {
    const k = KIN[u.mon.kind], p = this.foot(v), fly = k.walk === 'fly' ? 5 + Math.sin(this.t * 3 + u.id) * 1.5 : 0, me = this.me === u && !this.busy;
    const x = Math.round(p[0]), y = Math.round(p[1]), r = k.big ? 30 : 13;
    g.globalAlpha = v.a; g.fillStyle = 'rgba(8,20,26,.38)'; g.beginPath(); g.ellipse(x, y, r - fly * 0.5, (r - fly * 0.5) * 0.36, 0, 0, 7); g.fill();
    if (me) { g.strokeStyle = GOLD; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r + 1 + Math.sin(this.t * 6), (r + 1) * 0.42, 0, 0, 7); g.stroke(); }
    const act = v.sleep ? 'sleep' : v.act === 'hurt' ? 'idle' : v.act, s = kinSprite(u.mon.kind, { size: k.big ? 0.92 : 0.86, frame: Math.floor(this.t * 7 + u.id * 3) % 8, act, flip: v.flip, blink: v.sleep || v.dizzy || (this.t + u.id) % 3.4 < 0.13, tint: v.fl ? { k: 'w', c: [255, 255, 255], t: 0.72 } : null });
    let Y = y - s.ay - Math.round(v.z + fly); const deep = this.at(v.x, v.y).g === 'water' && !fly && !v.lerp;
    if (deep) { const cut = 6; g.drawImage(s.img, 0, 0, s.w, s.ay - cut + 2, x - s.ax, Y + cut - 1, s.w, s.ay - cut + 2); g.fillStyle = 'rgba(207,238,226,.8)'; const q = Math.round(Math.sin(this.t * 4)); g.fillRect(x - 13 - q, y + 1, 26 + q * 2, 1); g.fillRect(x - 9, y + 3, 18, 1); } else g.drawImage(s.img, x - s.ax, Y);
    if (v.dizzy) for (let i = 0; i < 3; i++) { const q = this.t * 7 + i * 2.1; g.fillStyle = GOLD; const X = Math.round(x + Math.cos(q) * 13), YY = Math.round(y - 42 + Math.sin(q) * 4); g.fillRect(X - 1, YY, 3, 1); g.fillRect(X, YY - 1, 1, 3); }
    g.globalAlpha = 1;
  }
  tag(g, u, v) { // health above the head
    const p = this.foot(v), k = KIN[u.mon.kind], max = statsOf(u.mon).hp, w = k.big ? 48 : 24, x = Math.round(clamp(p[0] - w / 2, 3, this.app.W - w - 3)), y = Math.round(Math.max(this.app.safeT + 22, p[1] - (k.big ? 70 : 43) - v.z)); g.globalAlpha = v.a;
    bar(g, x, y, w, 3, v.hp / max, hpCol(v.hp / max)); if (u.side === 'foe') { g.fillStyle = '#ee5a48'; } else g.fillStyle = '#74b8f4'; g.fillRect(x - 3, y - 1, 2, 5);
    let i = 0; for (const [q, c] of [['burn', '#ff9a4a'], ['soak', '#7cc4ff'], ['root', '#7cd05c'], ['guard', '#dfe8ee']]) if (u[q]) { g.fillStyle = INK; g.fillRect(x + i * 6, y + 5, 5, 5); g.fillStyle = c; g.fillRect(x + 1 + i * 6, y + 6, 3, 3); i++; } g.globalAlpha = 1;
  }
  order(g) { // whose turn comes next
    const a = this.app, b = this.b, y = a.safeT + 3, list = []; for (let i = b.turn; i < b.order.length + b.turn && list.length < 5; i++) { const u = b.units.find(q => q.id === b.order[i % b.order.length]); if (u && B.alive(u)) list.push(u); }
    const next = [...list]; while (next.length && next.length < 4) next.push(...list.slice(0, 4 - next.length)); if (!list.length) return;
    next.slice(0, 4).forEach((u, i) => { const x = 5 + i * 24 + (i ? 4 : 0), w = i ? 22 : 26; g.globalAlpha = i ? 0.85 : 1; slab(g, x, y, w, 18, INK, 2); slab(g, x + 1, y + 1, w - 2, 16, u.side === 'foe' ? '#7c3428' : '#2a5c84', 2); const s = kinSprite(u.mon.kind, { size: KIN[u.mon.kind].big ? 0.26 : 0.36 }); g.save(); g.beginPath(); g.rect(x + 1, y + 1, w - 2, 16); g.clip(); g.drawImage(s.img, Math.round(x + w / 2 - s.ax), Math.round(y + 17 - s.ay)); g.restore(); if (!i) { g.fillStyle = GOLD; g.fillRect(x + 3, y + 18, w - 6, 1); } g.globalAlpha = 1; });
    text(g, 'Round ' + b.round, a.W - 32, y + 6, CREAM, { align: 1, outline: INK });
    if (!b.boss) a.button('flee', a.W - 27, y - 1, 23, 20, { icon: 'exit', color: 'slate' }, () => a.say('', [{ t: 'Slip away from this fight?', pick: [['Slip away', () => this.flee()], ['Stay', null]] }]));
    else a.button('flee', a.W - 27, y - 1, 23, 20, { icon: 'exit', color: 'slate' }, () => a.say('', [{ t: 'Back off the bridge? Mudgeon will be waiting.', pick: [['Back off', () => { this.flee(); a.state.y = 29.4 * T; }], ['Stay', null]] }]));
  }
  logline(g) { const a = this.app, s = this.log; if (!s) return; const w = Math.min(a.W - 8, textW(s) + 14), y = a.viewH - 15; g.globalAlpha = 0.9; slab(g, (a.W - w) / 2, y, w, 14, INK, 2); g.globalAlpha = 1; text(g, s, a.W / 2, y + 4, CREAM, { align: 0.5 }); }
  controls(g) {
    const a = this.app, b = this.b, y0 = a.viewH + 4, W = a.W, u = this.me, pH = a.panelH - a.safeB - 8;
    a.panel();
    if (this.swapping && !this.busy) return this.swapPanel(g, y0, pH);
    if (!u || this.busy) { const f = B.current(b); if (f && f.side === 'foe' && !b.over) this.foeCard(g, f, y0 + 4); return; }
    const m = u.mon, max = statsOf(m).hp, k = KIN[m.kind];
    icon(g, k.el, 7, y0 + 2, EL(k.el).col); text(g, k.name, 19, y0 + 3, CREAM); text(g, 'Lv ' + m.level, 22 + textW(k.name), y0 + 3, GOLD); bar(g, W - 62, y0 + 5, 54, 4, m.hp / max, hpCol(m.hp / max)); text(g, m.hp + '/' + max, W - 66, y0 + 3, CREAM, { align: 1 });
    const gap = 3, bw = Math.floor((W - 10 - gap) / 2), low = 27, bh = Math.min(34, Math.floor((pH - 27 - low - gap * 3) / 2)), y1 = y0 + 15;
    B.movesOf(u).forEach((key, i) => {
      const q = MOVES[key], x = 5 + (i % 2) * (bw + gap), y = y1 + (i >> 1) * (bh + gap), cd = u.cd[i], sel = this.sel === i;
      const sub = sel ? (this.aim ? 'Tap again to use' : 'No target in reach') : `${q.pow} power${q.shape === 'ring' ? ', all around' : q.max > 1 ? `, reach ${q.max}` : ', close'}`;
      a.button('mv' + i, x, y, bw, bh, { label: q.name, sub, icon: q.el, left: 1, color: q.el, sel, off: cd > 0, offText: `rests ${cd}`, why: `${q.name} is resting for ${cd} more turn${cd > 1 ? 's' : ''}` }, () => this.choose(i));
    });
    const y2 = y1 + (bh + gap) * 2, bench = b.teams.p1.some((t, i) => i !== u.slot && t.hp > 0), can = B.bonkTargets(b, u).length > 0, w4 = Math.floor((W - 10 - gap * 3) / 4), hh = low - 2;
    const four = [this.undo && this.sel === null ? ['undo', 'Undo', 'undo', 'slate', 0, () => this.takeBack()] : ['move', 'Move', 'move', 'cream', b.moved || u.root > 0, () => { if (this.sel !== null) this.cancel(); else a.tell('Tap a blue square to go there'); }, b.moved ? 'You already moved this turn' : 'Held in place this turn'],
      ['swap', 'Swap', 'swap', 'cream', !bench, () => { this.swapping = true; }, 'Nobody to swap with yet'], ['bonk', `Throw ${b.stones}`, 'stone', can ? 'gold' : 'cream', !can, () => { if (this.sel === 'bonk') { const t = B.bonkTargets(b, u); return this.bonk(t[0]); } this.sel = 'bonk'; this.aim = null; }, !b.wild ? 'Mudgeon is too big to bonk' : b.stones <= 0 ? 'No river stones left' : 'Wear it down first, then get within 4 squares'], ['guard', 'Guard', 'guard', 'cream', 0, () => { this.undo = null; this.sel = null; this.run({ type: 'guard' }); }]];
    four.forEach(([id, label, ic, color, off, fn, why], i) => a.button(id, 5 + i * (w4 + gap), y2, w4, hh, { label, icon: ic, stack: 1, color, off, why, sel: id === 'bonk' && this.sel === 'bonk' }, fn));
    const tip = this.sel === 'bonk' ? 'Tap Throw again to throw' : typeof this.sel === 'number' ? MOVES[B.movesOf(u)[this.sel]].text : b.moved ? 'Now pick an attack, or guard' : 'Tap a blue square to move, then attack';
    text(g, tip, W / 2, y2 + hh + 4, '#cfe0e6', { align: 0.5 });
  }
  foeCard(g, f, y) { const a = this.app, k = KIN[f.mon.kind], max = statsOf(f.mon).hp, s = kinSprite(f.mon.kind, { size: k.big ? 0.6 : 0.95, frame: Math.floor(this.t * 6) % 8 }); slab(g, 8, y, 74, 66, INK); slab(g, 9, y + 1, 72, 64, '#2c4252'); g.save(); g.beginPath(); g.rect(9, y + 1, 72, 64); g.clip(); g.drawImage(s.img, Math.round(45 - s.ax), Math.round(y + 60 - s.ay)); g.restore(); text(g, k.name, 90, y + 2, CREAM); text(g, 'Lv ' + f.mon.level, 94 + textW(k.name), y + 2, GOLD); icon(g, k.el, 90, y + 14, EL(k.el).col); text(g, EL(k.el).name, 102, y + 15, EL(k.el).col); bar(g, 91, y + 28, a.W - 104, 4, this.v.get(f.id).hp / max, hpCol(this.v.get(f.id).hp / max)); wrap(k.way + '.', a.W - 98).slice(0, 2).forEach((l, i) => text(g, l, 90, y + 37 + i * 10, DIM)); wrap(k.style + '.', a.W - 98).slice(0, 2).forEach((l, i) => text(g, l, 90, y + 57 + i * 10, DIM)); }
  swapPanel(g, y, h) {
    const a = this.app, b = this.b, must = !!b.need, cur = must ? -1 : this.me?.slot; text(g, must ? 'Who goes next?' : 'Swap in a friend. It uses your turn.', a.W / 2, y + 4, CREAM, { align: 0.5 });
    const bh = Math.min(28, Math.floor((h - 22) / 4)); b.teams.p1.forEach((m, i) => { const max = statsOf(m).hp, yy = y + 16 + i * (bh + 3); a.button('sw' + i, 10, yy, a.W - 20, bh, { label: '', color: KIN[m.kind].el, off: m.hp <= 0 || i === cur, why: m.hp <= 0 ? 'Too worn out' : 'Already out there' }, () => { this.swapping = false; this.sel = null; this.undo = null; this.run({ type: 'swap', slot: i }); }); text(g, `${KIN[m.kind].name}  Lv ${m.level}`, 18, yy + bh / 2 - 5, CREAM, { shadow: INK }); bar(g, a.W - 74, yy + bh / 2 - 2, 50, 4, m.hp / max, hpCol(m.hp / max)); });
    if (!must) a.button('swx', 10, y + 16 + 3 * (bh + 3), a.W - 20, bh, { label: 'Never mind', color: 'slate' }, () => { this.swapping = false; });
  }
}
