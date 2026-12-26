// Walking around: the camera, you, your crew, your friend, townspeople, wild monsters and the light.
import { waitingSign } from './strangers.js';
import { text, textW, slab, sfx, music, clamp, hash, CREAM, INK, GOLD, bar, hpCol, PAPER, DIM, wrap } from './app.js';
import { noise } from './pix.js';
import { T, fillWater } from './ground.js';
import { AREAS } from './areas.js';
import * as F from './stuff.js';
import { person, CAST } from './people.js';
import { kinSprite } from './kinart.js';
import { makeKin, KIN, statsOf, nameOf, ITEMS } from './data.js';
import { healAll } from './tale.js';
import { REST, FISH } from './words.js';
import { openMenu, openMap } from './pack.js';
import { glow, rain } from './light.js';
import { warm } from './audio.js';
import { nightLight } from './areas3.js';
import { bridge, bridgeRings, bridgeHud } from './puzzles3.js';
import { barLights, poles, poleHud, poleRings, lightsHud } from './puzzles.js';
import { openJournal } from './journal.js';
import { kinTint } from './fight.js';

const CH = 96, SPEED = 88, AWAY = 240; // seconds before a wild one comes back
export const lookOf = m => ({ coat: m.coat || 'yellow', skin: 0, hair: 'brown', hs: 'short', ...(m.look || {}) });
export function blocked(A, done, x, y, hw = 5, hh = 5, folk = true) { // is there room for a pair of feet here
  if (x < hw + 2 || x > A.w * T - hw - 2 || y < hh + 2 || y > A.h * T - 1) return true;
  for (const [cx, cy] of [[x - hw, y - hh], [x + hw, y - hh], [x - hw, y], [x + hw, y]]) { const tx = Math.floor(cx / T), ty = Math.floor(cy / T); if (A.solidGround(tx, ty) || A.water(tx, ty)) return true; }
  for (const o of A.things) { const s = o.solid; if (s && x + hw > s[0] && x - hw < s[0] + s[2] && y > s[1] && y - hh < s[1] + s[3] && shown(o, done)) return true; }
  return folk && A.people.some(p => !p.roam && shown(p, done) && Math.abs(p.x - x) < hw + 6 && y > p.y - 7 && y - hh < p.y + 1);
}
export const shown = (o, done) => !o.when || o.when.split('&').every(c => { const [w, k] = c.split(':'); return w === 'after' ? !!done(k) : !done(k); });

export class Walk {
  constructor(app) { this.app = app; this.cam = { x: 0, y: 0 }; this.trail = []; this.step = 0; this.stick = null; this.grace = 0; this.t = 0; this.shakeT = 0; this.chunks = new Map(); this.cloud = 0; }
  get A() { return AREAS[this.app.state.area] || AREAS.flat; }
  done = k => this.app.tale.done(k);
  free = (x, y, area) => !blocked(AREAS[area] || this.A, this.done, x, y);
  blocked(x, y, hw, hh) { return blocked(this.A, this.done, x, y, hw, hh); }
  now() { const N = this.app.together?.net; return (this.app.tale.room ? N.serverNow() : Date.now()) / 1000; }
  enter(arg) {
    const S = this.app.state; if (!S.x) [S.x, S.y] = AREAS.flat.spots[this.app.together?.net?.slot === 'b' && a0(this.app) ? 'start_b' : 'start_a'];
    this.trail = []; this.stick = null; this.grace = 1.2; this.near = null; this.place = null; this.fishing = null; this.pal = null; this.t = 0; if (this.blocked(S.x, S.y)) this.unstick(); this.follow(1); this.warmUp(); arg?.after?.();
  }
  unstick() { const S = this.app.state; for (let r = 6; r < 140; r += 6) for (let i = 0; i < 12; i++) { const x = S.x + Math.cos(i * 0.5236) * r, y = S.y + Math.sin(i * 0.5236) * r; if (!this.blocked(x, y)) { S.x = x; S.y = y; return; } } }
  jumped() { this.trail = []; this.stick = null; this.pal = null; this.place = null; this.fishing = null; this.grace = 1.2; if (this.blocked(this.app.state.x, this.app.state.y)) this.unstick(); this.follow(1); this.warmUp(); } // after being taken somewhere
  refresh() { this.near = null; }
  warmUp() { const a = this.app; for (const [i, j] of this.view()) this.chunk(i, j); for (const s of [this.A.song, 'scrap', this.A.id === 'bar' ? 'juke' : 'landlord']) if (a.touched) warm(s); }
  view() { const a = this.app, cx = Math.round(this.cam.x), cy = Math.round(this.cam.y), l = []; for (let j = Math.floor(cy / CH); j <= Math.floor((cy + a.viewH) / CH); j++) for (let i = Math.floor(cx / CH); i <= Math.floor((cx + a.W) / CH); i++) l.push([i, j]); return l; }
  chunk(i, j) { const A = this.A, k = A.id + (A.tone?.() || '') + i + ',' + j; let c = this.chunks.get(k); if (c === undefined) { if (this.chunks.size > 120) this.chunks.delete(this.chunks.keys().next().value); c = i < 0 || j < 0 || i * CH >= A.w * T || j * CH >= A.h * T ? null : A.paint(i * CH, j * CH, CH, CH); this.chunks.set(k, c); } return c; }
  follow(k) { const a = this.app, W0 = a.together?.watch, S = W0?.ready !== undefined && W0.at?.area === a.state.area ? W0.at : a.state, /* a talk that pulled you in: both screens look at the same spot */ w = this.A.w * T, h = this.A.h * T, to = (v, size, view) => size <= view ? (size - view) / 2 : clamp(v, 0, size - view); this.cam.x += (to(S.x - a.W / 2, w, a.W) - this.cam.x) * k; this.cam.y += (to(S.y - 14 - a.viewH * 0.54, h, a.viewH) - this.cam.y) * k; }
  // --- controls ---
  down(p) { const a = this.app; if (this.fishing) { this.hook(); return 'free'; } if (p.y > a.viewH && p.x < a.W * 0.62) { p.cx = clamp(p.x, 34, a.W * 0.62 - 8); p.cy = clamp(p.y, a.viewH + 30, a.H - 26 - a.safeB * 0.5); this.stick = p; return 'stick'; } return 'free'; }
  up(p) { if (p === this.stick) this.stick = null; }
  key(k, act) { if (act) this.fishing ? this.hook() : this.act(); if (k === 'm') openMap(this.app); if (k === 'j') openJournal(this.app); if (k === 'Escape' || k === 'i') openMenu(this.app); }
  dir() {
    const K = this.app.keys; let x = (K.has('ArrowRight') || K.has('d') ? 1 : 0) - (K.has('ArrowLeft') || K.has('a') ? 1 : 0), y = (K.has('ArrowDown') || K.has('s') ? 1 : 0) - (K.has('ArrowUp') || K.has('w') ? 1 : 0);
    if (this.stick && [...this.app.ptr.values()].includes(this.stick)) { const s = this.stick, dx = s.x - s.cx, dy = s.y - s.cy, d = Math.hypot(dx, dy); if (d > 5) { const m = Math.min(1, d / 20) / d; x = dx * m; y = dy * m; } } else this.stick = null;
    const d = Math.hypot(x, y); return d > 1 ? [x / d, y / d] : [x, y];
  }
  nudge(dx, dy) { const S = this.app.state; this.stick = null; for (let i = 1; i <= 8; i++) { const x = S.x + dx * i / 8, y = S.y + dy * i / 8; if (this.blocked(x, y)) break; if (i === 8) { S.x = x; S.y = y; } else this.last = [x, y]; } this.follow(1); }
  stepBack(story) { this.app.tale.backed = 1; if (story === 'landroach') this.nudge(0, 60); if (story === 'wired') this.nudge(0, 50); if (story === 'cellar') this.nudge(-70, 0); }
  update(dt) {
    const a = this.app, S = a.state; this.t += dt; this.grace = Math.max(0, this.grace - dt); if (this.fishing) return this.fishTick(dt);
    const [dx, dy] = this.dir(), v = Math.hypot(dx, dy);
    if (v > 0.12) {
      S.dir = Math.abs(dx) > Math.abs(dy) * 1.05 ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'); const nx = S.x + dx * SPEED * dt, ny = S.y + dy * SPEED * dt; let moved = false;
      if (!this.blocked(nx, S.y)) { S.x = nx; moved = true; } else if (Math.abs(dy) < 0.3 && Math.abs(dx) > 0.5) for (const q of [-1, 1]) if (!this.blocked(nx, S.y + q * 8) && !this.blocked(S.x, S.y + q)) { S.y += q * 42 * dt; break; } // slide round corners
      if (!this.blocked(S.x, ny)) { S.y = ny; moved = true; } else if (Math.abs(dy) > 0.5 && Math.abs(dx) < 0.3) for (const q of [-1, 1]) if (!this.blocked(S.x + q * 8, ny) && !this.blocked(S.x + q, S.y)) { S.x += q * 42 * dt; break; }
      if (moved) { this.step += dt * v * 7.2; const n = Math.floor(this.step); if (n !== this.lastStep) { this.lastStep = n; if (n % 2) sfx('step'); } this.trail.unshift([S.x, S.y]); if (this.trail.length > 60) this.trail.length = 60; } else this.step = 0;
    } else this.step = 0;
    this.follow(Math.min(1, dt * 9)); const A = this.A; if (this.place !== A.id) { if (this.place || !S.tips['in_' + A.id]) this.banner = { n: A.name, t: 2.4 }; S.tips['in_' + A.id] = 1; this.place = A.id; music(A.song); }
    if (this.landed && (v < 0.12 || Math.hypot(S.x - this.landed[0], S.y - this.landed[1]) > 40)) this.landed = null; if (!this.landed) for (const e of A.exits) { if (!shown(e, this.done) || (e.push && dy * e.push < Math.max(0.3, Math.abs(dx) * 1.15))) continue; /* push: a door in a wall. Walk into it, not past it */ const [x, y, w, h] = e.rect; if (S.x > x && S.x < x + w && S.y > y && S.y < y + h) return a.tale.exit(e, this); }
    this.wilds(); if (a.fade) return; if (A.id === 'strip') poles(this, dt); if (a.tale.done('last')) bridge(this, dt); this.near = this.findNear(); if (a.together?.later && !a.modal()) return a.together.catchUp(); const P = a.together?.pending; if (P && !a.modal()) { a.together.pending = null; if (a.time - P.t < 90 && !(P.key.startsWith('s_') && this.done(P.key.slice(2)))) return a.tale.enter(P); } a.tale.events(this); if (a.name === 'field' && !a.modal() && !a.tale.busy && !a.fade) a.restore?.quiet();
  }
  idle(dt) { this.t += dt; }
  travel(e) { const a = this.app, S = a.state; if (a.fade) return; this.stick = null; sfx('door'); a.fade = { t: 0, d: 0.3, how: 'dark', swap: () => { S.area = e.to; [S.x, S.y] = AREAS[e.to].spots[e.spot]; S.dir = e.dir || 'down'; this.jumped(); this.landed = [S.x, S.y]; /* still holding a key: don't walk straight back out */ a.store(); } }; }
  // --- wild ones: where they are follows from the clock, so both phones see the same ---
  gone(w) { if (!shown(w, this.done) || (w.story && this.done(w.story))) return true; if (w.story || w.show) return false; const a = this.app, S = a.state, N = a.together?.net; if (a.tale.room) { const r = N.wild[w.id]; return !!r && N.serverNow() / 1000 - (r.t || 0) / 1000 < AWAY; } return S.gone[w.id] !== undefined && S.time - S.gone[w.id] < AWAY; }
  spot(w, t = this.now()) { const s = w.x + w.y, slow = KIN[w.kind].walk === 'climb' ? 0.05 : KIN[w.kind].walk === 'wheel' ? 0.22 : 0.13, p = q => [w.x + (noise(q * slow, s, 5) * 2 - 1) * w.r * 1.5, w.y + (noise(q * slow, s, 9) * 2 - 1) * w.r]; const [x, y] = p(t), [x2] = p(t + 0.3); return { x, y, flip: x2 > x, go: Math.abs(x2 - x) > 0.4 }; }
  wilds() { const S = this.app.state; if (this.grace || !S.team.some(m => m.hp > 0) || this.app.tale.busy) return; for (const w of this.A.wilds) { if (w.show || this.gone(w)) continue; const p = this.spot(w); if (Math.hypot(S.x - p.x, S.y - p.y) < 15) { this.stick = null; this.pop = { x: p.x, y: p.y - 34, t: 0.7 }; this.grace = 2; return this.app.tale.wild(w); } } }
  // --- what's in front of you ---
  mateFight() { // a fight the other one is in, that you could get into
    const a = this.app, T = a.together; if (!a.tale.room || !T.here || !T.p?.a?.endsWith('!') || !a.state.team.some(m => m.hp > 0)) return null; const W = T.net.wild, k = Object.keys(W).filter(q => W[q].by !== T.net.slot).sort((x, y) => W[y].t - W[x].t)[0]; return k && !(k.startsWith('s_') && this.done(k.slice(2))) && T.net.serverNow() - W[k].t < 900000 ? { id: W[k].f, key: k } : null;
  }
  findNear() {
    const S = this.app.state, A = this.A, d = { down: [0, 9], up: [0, -11], left: [-11, -1], right: [11, -1] }[S.dir], x = S.x + d[0], y = S.y + d[1]; let best = null, bd = 1e9;
    for (const p of A.people) { if (!shown(p, this.done) || p.id === 'skid') continue; const q = p.id === 'noor' ? 99 : Math.hypot(this.px(p) - x, p.y - y); if (q < 22 && q < bd) { bd = q; best = { p, label: 'Talk', x: this.px(p), y: p.y - 38 }; } }
    if (S.area === 'flat' && this.lump()) { const [lx, ly] = A.spots.lump; if (Math.hypot(lx - x, ly + 10 - y) < 26) return { p: { id: 'lump' }, label: 'Poke', x: lx, y: ly - 26 }; }
    if (!best) for (const o of A.things) if (o.id && o.solid && shown(o, this.done) && !['homedoor', 'frontdoor'].includes(o.id)) { const [sx, sy, w, h] = o.solid, qx = clamp(x, sx, sx + w), qy = clamp(y, sy, sy + h), q = Math.hypot(qx - x, qy - y); if (q < 19 && q < bd) { bd = q; best = { o, label: { stop: 'Rest', fishing: 'Fish', riverfish: 'Fish', penn: 'Talk', merlesdesk: 'Talk', ticket: 'Talk', truck: this.done('lights') ? 'Shop' : 'Look', store: 'Shop', counter: 'Talk', stage: 'Sing', jukebox: this.done('breaker') ? 'Play' : 'Look', breaker: this.done('breaker') ? 'Look' : 'Open' }[o.id] || 'Look', x: clamp(o.x, S.x - 40, S.x + 40), y: Math.max(o.y - o.s.ay - 2, S.y - 60) }; } }
    if (!best && S.area === 'block') { const [fx, fy] = A.spots.fishing; if (Math.hypot(S.x - fx, S.y - fy) < 20) best = { o: { id: 'fishing' }, label: 'Fish', x: fx, y: fy - 34 }; }
    return best;
  }
  lump() { return !this.app.tale.full; } // the roommate, asleep, as long as nobody is playing him
  px(p) { // someone strolling stops while you stand next to them, then catches up
    if (!p.roam) return p.x; const S = this.app.state, to = p.x + Math.sin(this.now() * 0.5) * p.roam, t = this.t, dt = Math.min(0.1, Math.max(0, t - (p.pt ?? t))); p.pt = t; if (p.at === undefined || Math.abs(to - p.at) > 80) p.at = to;
    p.still = Math.hypot(S.x - p.at, S.y - p.y) < 30; if (!p.still) p.at += Math.max(-60 * dt, Math.min(60 * dt, to - p.at)); return p.at;
  }
  act() { const n = this.near, a = this.app; if (!n || a.modal() || a.tale.busy || a.together?.lead || a.time - (a.talkEnd ?? -9) < 0.4) return; this.stick = null; sfx('tap'); if (n.p) { const S = a.state; if (n.p.x && !n.p.roam) n.p.face = Math.abs(S.x - n.p.x) > Math.abs(S.y - n.p.y) ? (S.x < n.p.x ? 'left' : 'right') : (S.y < n.p.y ? 'up' : 'down'); a.tale.talk(n.p.id); } else a.tale.look(n.o.id, this); }
  rest(home) { const a = this.app, S = a.state, camp = S.area === 'block' ? 'stop' : S.area; a.fade = { t: 0, d: 0.5, how: 'dark', swap: () => { healAll(S); if (!home) { S.camp = camp; sfx('bus'); } else sfx('heal'); this.grace = 1.5; a.store(); a.tell(REST.done, 3); } }; }
  // --- fishing: wait for the bobber to go under, then tap ---
  fish() { const S = this.app.state; if (!S.team.length) return; const [x, y] = this.A.spots.fishing; const [bx, by] = this.A.fishAt || [6, 28]; this.fishing = { t: 0, at: (S.bg === 'fish' ? 1.6 : 2.4) + Math.random() * 3.5, x: x + bx, y: y + by }; S.dir = by < 0 ? 'up' : 'down'; this.near = null; sfx('reel'); setTimeout(() => sfx('plop'), 350); }
  fishTick(dt) { const f = this.fishing; f.t += dt; if (!f.bit && f.t > f.at) { f.bit = true; sfx('bite'); this.pop = { x: this.app.state.x, y: this.app.state.y - 44, t: 0.7 }; } if (f.bit && f.t > f.at + (this.app.state.bg === 'fish' ? 1.1 : 0.8)) this.land(false); }
  hook() { const f = this.fishing; if (f && f.t > 0.5) this.land(!!f.bit); }
  land(ok) {
    const a = this.app, S = a.state, r = Math.random(), good = S.bg === 'fish' ? 0.12 : 0; this.fishing = null; this.grace = 1; S.casts = (S.casts || 0) + 1; if (!ok) { sfx('no'); return a.tell(FISH.miss[S.casts % 3], 2.6); } sfx('reel');
    if (r < 0.38 + good || (S.casts > 3 && !S.seen.bassackward)) return a.say('', FISH.bite, () => a.tale.wild({ id: 'fish' + (S.casts % 6), kind: 'bassackward', lv: 3 + (Math.random() * 2 | 0), field: 'canal' }));
    if (r < 0.8 + good) { const k = ['burrito', 'coffee', 'tape', 'rock', 'cash'][Math.random() * 5 | 0]; if (k === 'rock') S.stones += 2; else if (k === 'cash') S.money += 4; else S.items[k]++; sfx('item'); return a.say('', k === 'rock' ? 'Two very good rocks.' : k === 'cash' ? 'Four wet dollars. They still count.' : `A ${ITEMS[k].name.toLowerCase()}, still sealed. Mostly.`); }
    a.say('', FISH.junk[S.casts % 3]);
  }
  // --- drawing ---
  draw(g, dt) {
    const a = this.app, S = a.state, A = this.A, T2 = a.together, sh = this.shakeT > 0 ? (this.shakeT -= dt, Math.round(Math.sin(this.t * 70) * 2)) : 0, cx = Math.round(this.cam.x) + sh, cy = Math.round(this.cam.y), vw = a.W, vh = a.viewH, now = this.now(), done = this.done;
    g.save(); g.beginPath(); g.rect(0, 0, vw, vh); g.clip(); g.fillStyle = A.indoor ? '#1a1420' : '#1c3028'; g.fillRect(0, 0, vw, vh);
    if (!A.indoor && !A.night) fillWater(g, 0, 0, vw, vh, Math.floor(this.t * 5), -cx, -cy);
    for (const [i, j] of this.view()) { const c = this.chunk(i, j); if (c) g.drawImage(c, i * CH - cx, j * CH - cy); }
    const list = [], marks = [], heads = [], on = (x, y, w = 60, h = 60) => x + w > cx && x - w < cx + vw && y > cy - 4 && y - h < cy + vh;
    for (const o of A.things) if (shown(o, done) && o.x - o.s.ax < cx + vw && o.x - o.s.ax + o.s.w > cx && o.y - o.s.ay < cy + vh && o.y - o.s.ay + o.s.h > cy) list.push({ y: o.y + (o.over ? 2 : 0), o });
    if (A.id === 'flat' && this.lump()) { const s = F.lump(), [x, y] = A.spots.lump; list.push({ y: y + 1, s, x, yy: y }); }
    for (const p of A.people) if (shown(p, done)) { const x = this.px(p); if (!on(x, p.y)) continue; const mv = p.roam && !p.still ? Math.cos(now * 0.5) : 0, d = p.roam && !p.still ? (mv > 0 ? 'right' : 'left') : p.face && a.time - (p.faceT || (p.faceT = a.time)) < 8 ? p.face : (p.face = null, p.faceT = 0, p.dir); list.push({ y: p.y, s: person(CAST[p.id], d, p.roam && Math.abs(mv) > 0.25 ? Math.floor(now * 7) % 4 : 0), x: x + (p.id === 'skid' ? Math.round(noise(this.t * 9, 1, 2) * 2 - 1) : 0), sh: 7, id: p.id }); }
    for (const w of A.wilds) if (!this.gone(w)) { const p = this.spot(w, now); if (!on(p.x, p.y)) continue; const fly = KIN[w.kind].walk === 'fly'; list.push({ y: p.y, s: kinSprite(w.kind, { size: 0.62, frame: Math.floor(this.t * (p.go ? 11 : 6) + w.x) % 8, flip: p.flip, tint: w.gray ? kinTint({ drained: 1 }) : null }), x: p.x, sh: 10, up: fly ? 3 : 0, w, d: Math.hypot(S.x - p.x, S.y - p.y) }); }
    if (A.id === 'flat' && done('wake') && !done('keys') ) { const [kx, ky] = A.spots.kitchen; const n = done('roaches') ? 0 : 2; for (let i = 0; i < n; i++) list.push({ y: ky - 18 + i * 16, s: kinSprite('sublet', { size: 0.6, frame: Math.floor(this.t * 6 + i * 3) % 8 }), x: kx - 24 + i * 34, sh: 7 }); list.push({ y: ky - 6, s: kinSprite('landroach', { size: 0.62, frame: Math.floor(this.t * 5) % 8 }), x: kx + 22, sh: 11, mark: !done('pound') || done('roaches') }); }
    const walking = this.step > 0, me = lookOf(S); list.push({ y: S.y, s: person(me, S.dir, walking ? Math.floor(this.step) % 4 : 0), x: S.x, sh: 7, me: 1 }); T2?.sprite(list);
    const lead = S.team.find(q => q.hp > 0) || S.team[0]; if (lead) this.crew(list, lead, S.x, S.y, this, walking, dt); const mp = T2?.visible(), mk = T2?.net?.mate?.kin; if (mp && KIN[mk]) this.crew(list, { kind: mk }, mp.x, mp.y, this.mateCrew ||= {}, mp.w, dt);
    list.sort((p, q) => p.y - q.y);
    for (const q of list) {
      const s = q.o ? q.o.s : q.s, x = Math.round((q.o ? q.o.x : q.x) - cx), y = Math.round((q.o ? q.o.y : q.yy ?? q.y) - cy), w = q.sh || (q.o?.tree ? 13 : 0); if (w) { g.fillStyle = 'rgba(20,20,40,.28)'; g.beginPath(); g.ellipse(x, y - 1, w, w * 0.42, 0, 0, 7); g.fill(); }
      const hide = q.o && (q.o.tree || q.o.over || s.h > 60) && S.y < q.o.y && S.y > q.o.y - s.ay + 14 && Math.abs(S.x - q.o.x) < s.w / 2 - 4; if (hide) g.globalAlpha = 0.5; g.drawImage(s.img, x - s.ax, y - s.ay - Math.round(q.up || 0)); g.globalAlpha = 1;
      if (q.me) heads.push(['me', x, y - 40]); if (q.mate) heads.push(['mate', x, y - 40, q.mode]); if (q.w && q.d < 50) text(g, '!', x, y - s.h - 1, GOLD, { align: 0.5, outline: INK }); if (q.mark) marks.push([x, y - 60]);
      if ((q.id === 'lon' && done('keys') && (!done('lon') || (done('still') && !done('rent')))) || (q.id === 'bev' && !S.found.bev && done('keys')) || (q.id && !q.o && a.tale.wants(q.id))) marks.push([x, y - 58]); if (q.o?.id && a.tale.wants(q.o.id) && !marks.ids?.has(q.o.id)) (marks.ids ||= new Set()).add(q.o.id), marks.push([x, y - Math.min(70, q.o.s.ay) - 14]);
      if (q.o?.id && FINDS.has(q.o.id) && !S.found[q.o.id] && (this.t * 0.9 + q.o.x) % 3 < 0.5) { g.fillStyle = '#fff6c8'; const k = Math.round(((this.t * 0.9 + q.o.x) % 3) * 8), X = x + ((q.o.x * 7) % 14) - 7, Y = y - 12; g.fillRect(X - k, Y, k * 2 + 1, 1); g.fillRect(X, Y - k, 1, k * 2 + 1); }
      if (q.o?.id === 'still') { glow(g, x, y - 22, 40, 0.5 + Math.sin(this.t * 7) * 0.2, '120,255,90'); }
    }
    if (done('lon') && !done('wired') && A.id === 'block') marks.push([A.spots.alley_in[0] - cx, A.spots.alley_in[1] - cy - 46]);
    if (!done('pound') && done('wake') && A.id === 'flat' && !marks.length) marks.push([A.spots.kitchen[0] - cx, A.spots.kitchen[1] - cy - 40]);
    this.light(g, A, cx, cy, vw, vh);
    for (const [x, y0] of marks) { const y = Math.round(y0 + Math.sin(this.t * 4) * 2); slab(g, x - 7, y - 2, 14, 19, INK, 2); slab(g, x - 6, y - 1, 12, 17, GOLD, 2); g.fillStyle = INK; g.fillRect(x - 1, y + 17, 2, 2); text(g, '!', x, y + 1, '#8a3a14', { align: 0.5, size: 2 }); }
    if (this.fishing) this.drawFish(g, cx, cy);
    if (this.near && !a.modal()) { const n = this.near, x = Math.round(n.x - cx), y = Math.round(n.y - cy + Math.sin(this.t * 5) * 1.5), w = textW(n.label) + 10; slab(g, x - w / 2, y - 14, w, 13, INK, 2); slab(g, x - w / 2 + 1, y - 13, w - 2, 11, PAPER, 2); g.fillStyle = INK; g.fillRect(x - 2, y - 1, 4, 1); g.fillRect(x - 1, y, 2, 1); text(g, n.label, x, y - 11, '#3a2a20', { align: 0.5 }); }
    for (const [who, x, y, mode] of heads) { if (who === 'mate') { T2.tag(g, x, y + 46); if (mode === '!') text(g, 'fighting', x, y + 54, '#ffb0a0', { align: 0.5, outline: INK }); } a.emotes.over(g, who, x, y); if (!a.emotes.on.has(who)) a.voice?.over(g, who, x, y + 6); }
    if (!a.modal()) T2?.arrow(g, cx, cy, vw, vh, this.t);
    if (this.pop) { this.pop.t -= dt; text(g, '!', this.pop.x - cx, this.pop.y - cy, GOLD, { align: 0.5, outline: INK, size: 2 }); if (this.pop.t < 0) this.pop = null; }
    g.restore(); this.hud(g, dt);
  }
  crew(list, m, x, y, on, walking, dt) { // the one in front follows you around
    const q = on.trail?.[Math.min(19, on.trail.length - 1)] || [x + 18, y + 1]; on.pal = on.pal || { x: q[0], y: q[1] }; const P = on.pal; if (Math.hypot(x - P.x, y - P.y) > 90) { P.x = q[0]; P.y = q[1]; } const ox = P.x; P.x += (q[0] - P.x) * Math.min(1, dt * 14); P.y += (q[1] - P.y) * Math.min(1, dt * 14); if (Math.abs(P.x - ox) > 0.2) on.palFlip = P.x > ox;
    list.push({ y: P.y - 0.5, s: kinSprite(m.kind, { size: 0.55, frame: Math.floor(this.t * (walking ? 12 : 6)) % 8, flip: on.palFlip }), x: P.x, sh: 9, up: KIN[m.kind].walk === 'fly' ? 4 : walking ? Math.abs(Math.sin(this.t * 11)) * 2 : 0 });
  }
  drawFish(g, cx, cy) { const f = this.fishing, S = this.app.state, x = Math.round(f.x - cx), y = Math.round(f.y - cy), dip = f.bit ? 5 : Math.round(Math.sin(this.t * 3) * 1.2), sx = S.x - cx + 7, sy = S.y - cy - 24; g.fillStyle = '#6a4a2c'; for (let i = 0; i < 12; i++) g.fillRect(Math.round(sx - 4 + i * 0.7), Math.round(sy + 10 - i * 1.4), 1, 2); g.fillStyle = 'rgba(240,248,250,.8)'; for (let i = 0; i <= 20; i++) { const k = i / 20; g.fillRect(Math.round(sx + 4 + (x - sx - 4) * k), Math.round(sy - 6 + (y - sy + 6) * k + Math.sin(k * 3.14) * 6), 1, 1); } if (!f.bit) { g.fillStyle = '#e04030'; g.fillRect(x - 2, y - 4 + dip, 5, 3); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y - 1 + dip, 5, 2); } g.fillStyle = 'rgba(224,246,250,.8)'; const r = Math.round(4 + (this.t * 6) % 5); g.fillRect(x - r, y + 2, r * 2, 1); if (f.bit) { g.fillRect(x - 9, y - 2, 18, 1); g.fillRect(x - 5, y - 6, 2, 4); g.fillRect(x + 4, y - 7, 2, 5); } }
  light(g, A, cx, cy, vw, vh) {
    poleRings(g, cx, cy, this.t, this.app.tale); bridgeRings(g, cx, cy, this.t, this.app.tale); if (A.night) return nightLight(g, cx, cy, vw, vh, this.t); if (A.id === 'bar') return barLights(g, cx, cy, vw, vh, this.t, this.app.tale); if (A.id === 'cellar') return;
    if (A.indoor) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#fff4e4'; g.fillRect(0, 0, vw, vh); g.globalCompositeOperation = 'source-over'; for (const o of A.things) if (o.light) glow(g, o.x - cx, o.y - cy - o.s.ay * 0.7, 34, 0.35); return; }
    const q = Math.floor(this.now() / 420), want = hash(q, 17) < 0.14 ? 0.55 : 0; this.cloud += (want - this.cloud) * 0.01; const c = this.cloud; // now and then a shower, the same on both phones
    g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${255 - Math.round(60 * c)},${Math.round(247 - 40 * c)},${Math.round(224 + 8 * c)})`; g.fillRect(0, 0, vw, vh); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,190,90,${0.07 * (1 - c * 1.6)})`; g.fillRect(0, 0, vw, vh);
    if (c < 0.3) for (let i = 0; i < 4; i++) { const x = ((i * 86 - cx * 0.3 + this.t * 3) % (vw + 160) + vw + 160) % (vw + 160) - 60; g.fillStyle = `rgba(255,226,150,${0.05 * (1 - c * 3)})`; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 30, 0); g.lineTo(x - 60, vh); g.lineTo(x - 110, vh); g.fill(); } g.globalCompositeOperation = 'source-over'; rain(g, vw, vh, this.t, c, cx, cy);
  }
  hud(g, dt) {
    const a = this.app, S = a.state, y0 = a.viewH, W0 = a.W, T2 = a.together;
    if (this.banner) { const b = this.banner; b.t -= dt; const k = clamp(Math.min(b.t * 2, (2.4 - b.t) * 3), 0, 1), w = textW(b.n) * 2 + 24, y = a.safeT + 36 - Math.round((1 - k) * 64); slab(g, (W0 - w) / 2, y, w, 26, INK); slab(g, (W0 - w) / 2 + 1, y + 1, w - 2, 24, '#8a3a4c'); text(g, b.n, W0 / 2, y + 6, CREAM, { align: 0.5, size: 2, shadow: '#3a1420' }); if (b.t <= 0) this.banner = null; }
    a.panel(); const goal = a.tale.goal(), cy = y0 + (a.panelH - a.safeB) / 2 + 6; if (goal) text(g, goal, W0 / 2, y0 + 6, '#ffe0a0', { align: 0.5 });
    if (this.fishing) { a.button('hook', 30, cy - 20, W0 - 60, 44, { label: this.fishing.bit ? 'NOW!' : FISH.cast, color: this.fishing.bit ? 'gold' : 'slate', main: 1, quiet: 1 }, () => this.hook()); return; }
    const st = this.stick, bx = st ? st.cx : 56, by = st ? st.cy : cy + 4; let kx = 0, ky = 0; if (st) { const dx = st.x - bx, dy = st.y - by, d = Math.hypot(dx, dy) || 1, m = Math.min(d, 24) / d; kx = dx * m; ky = dy * m; }
    const ring = (x, y, r, c) => { g.fillStyle = c; for (let j = -r; j <= r; j++) { const q = Math.floor(Math.sqrt(r * r - j * j)); g.fillRect(Math.round(x - q), Math.round(y + j), q * 2 + 1, 1); } };
    ring(bx, by, 38, INK); ring(bx, by, 37, '#2c4252'); ring(bx, by, 34, '#22384a'); for (const [x, y] of [[0, -29], [0, 29], [-29, 0], [29, 0]]) { g.fillStyle = '#5c7c8c'; for (let i = 0; i < 3; i++) { if (x) g.fillRect(Math.round(bx + x + Math.sign(x) * (2 - i)), Math.round(by - i), 1, i * 2 + 1); else g.fillRect(Math.round(bx - i), Math.round(by + y + Math.sign(y) * (2 - i)), i * 2 + 1, 1); } }
    ring(bx + kx, by + ky, 17, INK); ring(bx + kx, by + ky, 16, '#c4ab80'); ring(bx + kx, by + ky - 1, 15, '#eedcb4'); ring(bx + kx - 3, by + ky - 5, 5, '#fffaea');
    const n = this.near, bw = 66, X = W0 - bw - 10; a.button('act', X, cy - 6, bw, 46, { label: n ? n.label : 'Look', color: n ? 'gold' : 'slate', off: 0, main: 1, quiet: 1 }, () => n ? this.act() : a.tell('Nothing to look at here')); a.button('pack', X, cy - 42, bw, 31, { label: 'Pack', icon: 'pack', color: 'teal' }, () => openMenu(a)); a.voice?.button(W0 - bw - 46, cy + 10, 30, 30); a.button('map', W0 - 31, a.safeT + 6, 26, 24, { icon: 'map', color: 'slate' }, () => openMap(a)); a.button('journal', W0 - 60, a.safeT + 6, 26, 24, { icon: 'book', color: 'slate' }, () => openJournal(a)); if (a.tale.news()) { g.fillStyle = INK; g.fillRect(W0 - 41, a.safeT + 4, 7, 7); g.fillStyle = GOLD; g.fillRect(W0 - 40, a.safeT + 5, 5, 5); } if (goal) a.area('goal', 20, y0 + 1, W0 - 40, 16, () => { sfx('tap'); openJournal(a); });
    const m = S.team[0]; let y = a.safeT + 6; if (m) { const f = m.hp / statsOf(m).hp; if (f < 1) { g.globalAlpha = 0.86; slab(g, 5, y, 46, 8, INK, 2); g.globalAlpha = 1; bar(g, 8, y + 3, 40, 2, f, hpCol(f)); y += 11; } } // only when it's hurt
    { const w = textW('$' + S.money) + 10; g.globalAlpha = 0.86; slab(g, 5, y, w, 15, INK, 2); g.globalAlpha = 1; text(g, '$' + S.money, 10, y + 4, '#a8ec8c'); y += 18; }
    if (T2 && a.tale.room) { T2.chip(g, 5, y); y += 18; const f = this.mateFight(); if (f) a.button('joinf', 5, y, 72, 24, { label: 'Join fight', color: 'gold' }, () => a.tale.enter(f, true)); }
    if (T2?.waiting) waitingSign(a, g);
    poleHud(g, a); lightsHud(g, a); bridgeHud(g, a);
    if (T2?.lead?.wait) { const s = `Bringing ${T2.name} over...`, w = textW(s) + 20; slab(g, (W0 - w) / 2, y0 - 40, w, 20, INK); text(g, s, W0 / 2, y0 - 34, CREAM, { align: 0.5 }); }
    if (!S.flags.moved) { text(g, 'Drag to walk', 56, y0 + a.panelH - a.safeB - 13, DIM, { align: 0.5 }); this.o0 ||= [S.x, S.y]; if (Math.hypot(S.x - this.o0[0], S.y - this.o0[1]) > 40) S.flags.moved = 1; }
  }
}
const a0 = app => app.tale.room;
const FINDS = new Set(['phone', 'couch2', 'booth', 'umbrellas', 'jars', 'couch', 'plant', 'boxes', 'curbcouch', 'dumpster', 'bench', 'laundry', 'drain']);
