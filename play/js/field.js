// Walking around: the camera, the player, friends, wild monsters, rain and light.
import { text, textW, slab, sfx, music, clamp, hash, CREAM, INK, GOLD, icon, bar, hpCol, PAPER, DIM } from './app.js';
import { makeCanvas, noise } from './pix.js';
import { T, paintChunk, fillWater } from './ground.js';
import * as W from './world.js';
import * as A from './props.js';
import { kinSprite } from './kinart.js';
import { makeKin, KIN, statsOf } from './data.js';
import { talkTo, readThing, CAMPS, healAll, gainStarter } from './story.js';
import { openMenu, openMap, openStarter, openEnding } from './menus.js';

const CH = 96, SPEED = 86;
const tired = (m, n = 0) => { m.hp = Math.round(m.hp * (1 - 0.1 * Math.min(n, 4))); return m; }; // each lost try leaves the bridge boss a bit more worn out
const chunks = new Map();
export function chunk(cx, cy) {
  const k = cx + ',' + cy;
  if (!chunks.has(k)) { if (chunks.size > 90) chunks.delete(chunks.keys().next().value); chunks.set(k, paintChunk(W.at, cx * CH, cy * CH, CH, CH)); }
  return chunks.get(k);
}
let glowImg = null;
export function glow(g, x, y, r, a = 1) {
  if (!glowImg) { glowImg = makeCanvas(64, 64); const q = glowImg.getContext('2d'), d = q.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, 'rgba(255,206,120,.55)'); d.addColorStop(0.4, 'rgba(255,180,90,.2)'); d.addColorStop(1, 'rgba(255,170,80,0)'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(glowImg, Math.round(x - r), Math.round(y - r), r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
let fogImg = null;
function fog() { if (!fogImg) { fogImg = makeCanvas(64, 64); const q = fogImg.getContext('2d'), d = q.createRadialGradient(32, 32, 1, 32, 32, 32); d.addColorStop(0, 'rgba(226,236,246,.8)'); d.addColorStop(0.5, 'rgba(220,232,244,.4)'); d.addColorStop(1, 'rgba(216,230,242,0)'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); } return fogImg; }
const drops = Array.from({ length: 90 }, (_, i) => ({ x: hash(i, 1), y: hash(i, 2), s: 0.8 + hash(i, 3) * 0.5 }));
export function rain(g, w, h, t, k, ox = 0, oy = 0) {
  if (k <= 0) return;
  const n = Math.round(drops.length * k);
  for (let i = 0; i < n; i++) {
    const d = drops[i], sp = 330 * d.s, X = w + 40, Y = h + 40;
    const y = ((d.y * Y + t * sp - oy) % Y + Y) % Y - 20, x = ((d.x * X - t * sp * 0.16 - ox) % X + X) % X - 20;
    g.fillStyle = 'rgba(206,230,244,.5)'; const L = Math.round(6 * d.s); for (let q = 0; q < L; q++) g.fillRect(Math.round(x - q * -0.16), Math.round(y - q), 1, 1);
    if (i % 3 === 0) { const p = (t * 2.4 * d.s + d.x * 7) % 1, sx = ((d.y * X * 3 + Math.floor(t * 2.4 * d.s + d.x * 7) * 61 - ox) % X + X) % X - 20, sy = ((d.x * Y * 5 + Math.floor(t * 2.4 * d.s + d.x * 7) * 37 - oy) % Y + Y) % Y - 20; if (p < 0.35) { g.fillStyle = 'rgba(226,242,250,.55)'; const q = Math.round(p * 7); g.fillRect(Math.round(sx - q - 1), Math.round(sy), 2, 1); g.fillRect(Math.round(sx + q), Math.round(sy), 2, 1); if (p < 0.15) g.fillRect(Math.round(sx), Math.round(sy) - 2, 1, 2); } }
  }
}

export class Field {
  constructor(app) { this.app = app; this.cam = { x: 0, y: 0 }; this.trail = []; this.step = 0; this.stick = null; this.wet = 1; this.grace = 0; this.mist = 0; this.wild = W.wilds.map(w => ({ ...w })); this.shakeT = 0; }
  enter(arg) {
    const S = this.app.state; this.trail = []; this.stick = null; this.grace = 1.2; this.wet = S.flags.bell ? 0 : 1; this.near = null; this.place = null;
    for (const w of this.wild) { w.gone = !!S.gone[w.id]; w.x = w.hx; w.y = w.hy; w.see = 0; }
    this.follow(1); this.song();
    if (arg?.after) arg.after();
  }
  pack() { openMenu(this.app); }
  jumped() { this.trail = []; this.stick = null; this.pal = null; this.place = null; this.grace = 1.2; this.follow(1); } // after fast travel
  song() { const S = this.app.state, p = W.placeAt(S.y); music(S.flags.bell && p.song === 'town' ? 'ridge' : p.song); }
  follow(k) { const a = this.app, S = a.state, x = S.x - a.W / 2, y = S.y - 14 - a.viewH * 0.54; this.cam.x += (clamp(x, 0, W.MW * T - a.W) - this.cam.x) * k; this.cam.y += (clamp(y, 24, W.MH * T - a.viewH) - this.cam.y) * k; }
  // --- controls ---
  down(p) { const a = this.app; if (p.y > a.viewH && p.x < a.W * 0.62) { p.cx = clamp(p.x, 34, a.W * 0.62 - 8); p.cy = clamp(p.y, a.viewH + 30, a.H - 26 - a.safeB * 0.5); this.stick = p; return 'stick'; } return 'free'; }
  up(p) { if (p === this.stick) this.stick = null; }
  key(k, act) { if (act) this.act(); if (k === 'm') openMap(this.app); if (k === 'Escape' || k === 'i') openMenu(this.app); }
  dir() {
    const K = this.app.keys; let x = (K.has('ArrowRight') || K.has('d') ? 1 : 0) - (K.has('ArrowLeft') || K.has('a') ? 1 : 0), y = (K.has('ArrowDown') || K.has('s') ? 1 : 0) - (K.has('ArrowUp') || K.has('w') ? 1 : 0);
    if (this.stick && [...this.app.ptr.values()].includes(this.stick)) { const s = this.stick, dx = s.x - s.cx, dy = s.y - s.cy, d = Math.hypot(dx, dy); if (d > 5) { const m = Math.min(1, d / 20) / d; x = dx * m; y = dy * m; } } else this.stick = null;
    const d = Math.hypot(x, y); return d > 1 ? [x / d, y / d] : [x, y];
  }
  update(dt) {
    const a = this.app, S = a.state, [dx, dy] = this.dir(), v = Math.hypot(dx, dy);
    this.t = (this.t || 0) + dt; this.grace = Math.max(0, this.grace - dt);
    if (v > 0.12) {
      S.dir = Math.abs(dx) > Math.abs(dy) * 1.05 ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
      const nx = S.x + dx * SPEED * dt, ny = S.y + dy * SPEED * dt; let moved = false;
      if (!W.blocked(nx, S.y)) { S.x = nx; moved = true; } else if (!dy && Math.abs(dx) > 0.5) for (const q of [-1, 1]) if (!W.blocked(nx, S.y + q * 7) && !W.blocked(S.x, S.y + q)) { S.y += q * 40 * dt; break; } // slide round corners
      if (!W.blocked(S.x, ny)) { S.y = ny; moved = true; } else if (Math.abs(dy) > 0.5 && Math.abs(dx) < 0.3) for (const q of [-1, 1]) if (!W.blocked(S.x + q * 7, ny) && !W.blocked(S.x + q, S.y)) { S.x += q * 40 * dt; break; }
      if (moved) { this.step += dt * v * 7.2; const n = Math.floor(this.step); if (n !== this.lastStep) { this.lastStep = n; if (n % 2) sfx('step'); } this.trail.unshift([S.x, S.y]); if (this.trail.length > 60) this.trail.length = 60; } else this.step = 0;
    } else this.step = 0;
    this.follow(Math.min(1, dt * 9));
    const p = W.placeAt(S.y); if (p !== this.place) { if (this.place || this.t < 1) this.banner = { n: p.name, t: 2.6 }; this.place = p; this.song(); }
    this.mist += ((S.x > 15 * T && S.y > 33 * T && S.y < 40 * T ? 1 : 0) - this.mist) * Math.min(1, dt * 1.6);
    for (const q of W.people) if (q.roam) { const k = this.t * 0.7; const x = q.hx + Math.sin(k) * 26; if (Math.hypot(S.x - x, S.y - q.y) > 18) { q.dir = Math.cos(k) > 0 ? 'right' : 'left'; q.x = x; q.walk = 1; } else q.walk = 0; }
    this.wilds(dt);
    this.near = this.findNear();
    this.events();
  }
  idle(dt) { this.t = (this.t || 0) + dt; }
  wilds(dt) {
    const S = this.app.state;
    for (const w of this.wild) {
      if (w.gone) continue;
      const t = this.t + w.hx, d = Math.hypot(S.x - w.x, S.y - w.y), k = KIN[w.kind]; let vx = 0, vy = 0;
      if (w.dash) { w.ph = (w.ph || 0) + dt * 0.55; const y = w.hy + Math.sin(w.ph) * w.r; vy = (y - w.y) / dt; w.y = y; }
      else if (w.r) {
        const see = d < 58 && !this.grace && S.team.length; w.see = see ? Math.min(1, (w.see || 0) + dt * 3) : 0;
        const sp = { sluggage: 9, kettlecraw: 22, pinecrank: 24, fogget: 26 }[w.kind];
        if (see) { vx = (S.x - w.x) / d * sp * 1.25; vy = (S.y - w.y) / d * sp * 1.25; } else { const n = noise(t * 0.35, w.hy, 5) * 12.6, on = noise(t * 0.5, w.hx, 6) > 0.42; if (on) { vx = Math.cos(n) * sp; vy = Math.sin(n) * sp; } }
        const nx = w.x + vx * dt, ny = w.y + vy * dt; if (Math.hypot(nx - w.hx, ny - w.hy) < w.r + (see ? 26 : 0) && !W.blocked(nx, ny, 6, 5)) { w.x = nx; w.y = ny; } else if (!see && Math.hypot(w.x - w.hx, w.y - w.hy) > w.r) { w.x += (w.hx - w.x) * dt; w.y += (w.hy - w.y) * dt; }
      }
      if (Math.abs(vx) > 3) w.flip = vx > 0; else if (d < 70) w.flip = S.x > w.x;
      if (d < 15 && !this.grace && S.team.length) return this.meet(w, k);
    }
  }
  meet(w, k) {
    const a = this.app, S = a.state; this.stick = null; sfx('alert'); S.seen[w.kind] = S.seen[w.kind] || 1;
    this.pop = { x: w.x, y: w.y - 34, t: 0.7 };
    const first = !S.tips.fight;
    a.fade = { t: -0.35, d: 0.42, how: 'umbrella', swap: () => { a.scene = a.scenes.fight; a.name = 'fight'; a.scene.enter({ field: w.field, foes: [makeKin(w.kind, w.lv)], wild: true, wildId: w.id, first }); } };
    setTimeout(() => sfx('umbrella'), 350);
  }
  events() { // story lines on the map
    const a = this.app, S = a.state, F = S.flags;
    if (!F.starter && S.y < 80.4 * T) { S.y = 80.6 * T; this.stick = null; W.people.find(p => p.id === 'marlo').dir = 'left'; return talkTo('marlo', this); }
    if (F.starter && !F.grump && S.y < 41.4 * T && S.y > 36 * T && S.x < 14 * T) {
      const w = this.wild.find(q => q.id === 'w6'); F.grump = 1; this.stick = null;
      if (!w.gone) { w.x = S.x + 4; w.y = S.y - 40; sfx('alert'); this.pop = { x: w.x, y: w.y - 34, t: 1 }; return a.say('Pinecrank', ['HEY! This is MY forest! Those are MY needles you\'re stepping on!', '(It is a very small pinecone. It is very, very angry.)'], () => this.meet(w)); }
    }
    if (F.starter && !F.bridge && S.y < 26.8 * T && S.y > 21 * T) {
      this.stick = null; S.y = 27 * T; S.dir = 'up'; this.shakeT = 0.6; sfx('stone');
      a.say('Mudgeon', ['Clomp. Clomp. Clomp. All day. On MY roof.', F.tired ? 'You AGAIN? I haven\'t even caught my breath from last time.' : 'Ninety years I slept under this bridge. Then a bell. Then rain. Now YOU.'], () => a.say('', [{ t: 'Mudgeon fills the whole bridge. Get past it?', pick: [['Stand your ground', () => { S.seen.mudgeon = 1; a.store(); a.go('fight', { field: 'bridge', foes: [tired(makeKin('mudgeon', 5), F.tired)], wild: false, boss: true }); sfx('umbrella'); }], ['Back away slowly', () => { S.y = 28.4 * T; S.dir = 'down'; }]] }]));
    }
  }
  findNear() {
    const S = this.app.state, d = { down: [0, 9], up: [0, -11], left: [-11, -1], right: [11, -1] }[S.dir], x = S.x + d[0], y = S.y + d[1]; let best = null, bd = 1e9;
    for (const p of W.people) { const q = Math.hypot(p.x - x, p.y - y); if (q < 21 && q < bd) { bd = q; best = { p, label: 'Talk', x: p.x, y: p.y - 32 }; } }
    if (!best) for (const o of W.things) if (o.read && o.solid && Math.abs(o.y - S.y) < 90) { const [sx, sy, w, h] = o.solid, qx = clamp(x, sx, sx + w), qy = clamp(y, sy, sy + h), q = Math.hypot(qx - x, qy - y); if (q < 20 && q < bd) { bd = q; best = { o, label: ['shelter', 'stop2', 'stop3'].includes(o.read) ? (S.flags.umbrella && !S.flags.starter ? 'Share' : 'Rest') : 'Look', x: o.x, y: Math.max(o.y - o.s.ay - 2, S.y - 60) }; } }
    return best;
  }
  act() { const n = this.near; if (!n || this.app.modal() || this.app.time - (this.app.talkEnd ?? -9) < 0.4) return; this.stick = null; sfx('tap'); if (n.p) { const S = this.app.state; n.p.dir = Math.abs(S.x - n.p.x) > Math.abs(S.y - n.p.y) ? (S.x < n.p.x ? 'left' : 'right') : (S.y < n.p.y ? 'up' : 'down'); talkTo(n.p.id, this); } else readThing(n.o.read, this); }
  chooseStarter() { openStarter(this.app, kind => gainStarter(this, kind)); }
  rest(camp) { const a = this.app, S = a.state; a.fade = { t: 0, d: 0.5, how: 'dark', swap: () => { healAll(S); S.camp = camp; S.gone = {}; for (const w of this.wild) { w.gone = false; w.x = w.hx; w.y = w.hy; w.see = 0; } this.grace = 1.5; sfx('heal'); a.store(); a.tell('Everyone feels better. Saved.'); } }; }
  ringBell() {
    const a = this.app, S = a.state; music(null); S.dir = 'up';
    a.fade = { t: 0, d: 0.7, how: 'dark', swap: () => { S.x = 14 * T; S.y = 10.6 * T; S.dir = 'up'; this.follow(1); this.ring = { t: 0 }; } };
  }
  ringing(dt) {
    const a = this.app, S = a.state, r = this.ring; r.t += dt;
    if (r.t > 0.9 && !r.a) { r.a = 1; sfx('bell'); this.shakeT = 0.3; } if (r.t > 2.7 && !r.b) { r.b = 1; sfx('bell'); this.shakeT = 0.3; } if (r.t > 4.5 && !r.c) { r.c = 1; sfx('bell'); }
    this.wet = clamp(1 - (r.t - 1) / 4, 0, 1);
    if (r.t > 6.4) { this.ring = null; S.flags.bell = 1; this.wet = 0; music('ridge'); a.store(); a.say('Odell', ['Listen to that. Hear it?', 'Nothing. No rain. Forty one days, and there it goes.', 'You know, that clapper didn\'t fall off. It was cut. There was a tall man here in spring, hair like a blackberry bush. Sells umbrellas.', 'Corwin Squall, he called himself. I don\'t think he\'s going to like today.', 'Bellwick owes you one, though. And jam, probably.'], () => openEnding(a)); }
  }
  // --- drawing ---
  draw(g, dt) {
    const a = this.app, S = a.state, sh = this.shakeT > 0 ? (this.shakeT -= dt, Math.round(Math.sin(this.t * 70) * 2)) : 0, cx = Math.round(this.cam.x) + sh, cy = Math.round(this.cam.y), vw = a.W, vh = a.viewH;
    if (this.ring) this.ringing(dt);
    g.save(); g.beginPath(); g.rect(0, 0, vw, vh); g.clip();
    fillWater(g, 0, 0, vw, vh, Math.floor(this.t * 5), -cx, -cy);
    for (let j = Math.floor(cy / CH); j <= Math.floor((cy + vh) / CH); j++) for (let i = Math.floor(cx / CH); i <= Math.floor((cx + vw) / CH); i++) g.drawImage(chunk(i, j), i * CH - cx, j * CH - cy);
    // everything that stands up, back to front
    const list = [], marks = [], heads = [];
    for (const o of W.things) { const x = o.x - cx, y = o.y - cy; if (y - o.s.h > vh || y + 6 < 0 || x + 80 < 0 || x - 80 > vw) continue; list.push({ y: o.y + (o.over ? 2 : 0), o }); }
    for (const p of W.people) if (Math.abs(p.y - cy - vh / 2) < vh) list.push({ y: p.y, s: A.person(p.look, p.dir, p.walk ? Math.floor(this.t * 6) % 4 : 0), x: p.x, sh: 6, id: p.id, p });
    for (const w of this.wild) if (!w.gone && Math.abs(w.y - cy - vh / 2) < vh) { const fly = KIN[w.kind].walk === 'fly'; list.push({ y: w.y, s: kinSprite(w.kind, { size: 0.62, frame: Math.floor(this.t * 7 + w.hx) % 8, flip: !!w.flip, act: w.dash ? 'hit' : 'idle' }), x: w.x, sh: 10, up: fly ? 3 : w.kind === 'pinecrank' && w.see ? Math.abs(Math.sin(this.t * 9)) * 4 : 0, w }); }
    if (!S.flags.bridge && Math.abs(W.BOSS.y - cy) < vh + 80) list.push({ y: W.BOSS.y, s: kinSprite('mudgeon', { size: 0.8, frame: Math.floor(this.t * 3) % 8 }), x: W.BOSS.x, sh: 26 });
    const walking = this.step > 0;
    list.push({ y: S.y, s: A.person({ coat: S.coat, hood: 1, pack: 1 }, S.dir, walking ? Math.floor(this.step) % 4 : 0), x: S.x, sh: 6, me: 1 });
    a.together?.sprite(list);
    if (S.team.length) { const m = S.team.find(q => q.hp > 0) || S.team[0], q = this.trail[Math.min(19, this.trail.length - 1)] || [S.x + 18, S.y + 1]; this.pal = this.pal || { x: q[0], y: q[1] }; if (Math.hypot(S.x - this.pal.x, S.y - this.pal.y) > 90) { this.pal.x = q[0]; this.pal.y = q[1]; } const ox = this.pal.x; this.pal.x += (q[0] - this.pal.x) * Math.min(1, dt * 14); this.pal.y += (q[1] - this.pal.y) * Math.min(1, dt * 14); if (Math.abs(this.pal.x - ox) > 0.2) this.palFlip = this.pal.x > ox; list.push({ y: this.pal.y - 0.5, s: kinSprite(m.kind, { size: 0.55, frame: Math.floor(this.t * (walking ? 12 : 6)) % 8, flip: this.palFlip }), x: this.pal.x, sh: 9, up: KIN[m.kind].walk === 'fly' ? 4 : walking ? Math.abs(Math.sin(this.t * 11)) * 2 : 0 }); }
    list.sort((p, q) => p.y - q.y);
    for (const q of list) {
      const s = q.o ? q.o.s : q.s, x = Math.round((q.o ? q.o.x : q.x) - cx), y = Math.round((q.o ? q.o.y : q.y) - cy);
      const w = q.sh || (q.o.tree ? 13 : 0); if (w) { g.fillStyle = 'rgba(10,24,30,.3)'; g.beginPath(); g.ellipse(x, y - 1, w, w * 0.42, 0, 0, 7); g.fill(); }
      const hide = q.o && (q.o.tree || q.o.over || s.h > 60) && S.y < q.o.y && S.y > q.o.y - s.ay + 14 && Math.abs(S.x - q.o.x) < s.w / 2 - 4; // trees fade when you are behind them
      if (hide) g.globalAlpha = 0.5; g.drawImage(s.img, x - s.ax, y - s.ay - Math.round(q.up || 0)); g.globalAlpha = 1;
      if (q.me) heads.push(['me', x, y - 33]); if (q.mate) heads.push(['mate', x, y - 33]);
      if (q.w && q.w.see > 0.3) text(g, '!', x, y - s.h - 2, GOLD, { align: 0.5, outline: INK });
      if (q.id === 'juniper') { const s2 = kinSprite('brellow', { size: 0.6, frame: Math.floor(this.t * 5) % 8, flip: true }); g.drawImage(s2.img, x + 17 - s2.ax, Math.round(y - 12 - s2.ay + Math.sin(this.t * 2) * 2)); }
      if (q.id === 'juniper' && !S.flags.starter || q.id === 'odell' && S.flags.bridge && !S.flags.bell) { const b = Math.round(Math.sin(this.t * 4) * 2); marks.push([x, y - 54 + b]); }
    }
    if (S.flags.umbrella && !S.flags.starter) { const b = Math.round(Math.sin(this.t * 4) * 2); marks.push([W.SHELTER.x - cx, W.SHELTER.y - cy - 76 + b]); }
    if (this.ring || S.flags.bell) { const sw = this.ring && this.ring.t > 0.8 ? Math.round(Math.sin(this.ring.t * 9) * 5) : 0; g.drawImage(A.bell().img, 13.9 * T - 10 - cx + sw, 7.6 * T - 78 - cy); }
    this.light(g, cx, cy, vw, vh);
    for (const [x, y] of marks) { slab(g, x - 7, y - 2, 14, 19, INK, 2); slab(g, x - 6, y - 1, 12, 17, GOLD, 2); g.fillStyle = INK; g.fillRect(x - 1, y + 17, 2, 2); text(g, '!', x, y + 1, '#8a3a14', { align: 0.5, size: 2 }); }
    if (this.near && !a.modal()) { const n = this.near, x = Math.round(n.x - cx), y = Math.round(n.y - cy + Math.sin(this.t * 5) * 1.5), w = textW(n.label) + 10; slab(g, x - w / 2, y - 14, w, 13, INK, 2); slab(g, x - w / 2 + 1, y - 13, w - 2, 11, PAPER, 2); g.fillStyle = INK; g.fillRect(x - 2, y - 1, 4, 1); g.fillRect(x - 1, y, 2, 1); text(g, n.label, x, y - 11, '#3a2a20', { align: 0.5 }); }
    for (const [who, x, y] of heads) { if (who === 'mate') a.together.tag(g, x, y - 6); a.emotes.over(g, who, x, y); }
    if (!a.modal()) a.together?.arrow(g, cx, cy, vw, vh, this.t);
    if (this.pop) { this.pop.t -= dt; text(g, '!', this.pop.x - cx, this.pop.y - cy, GOLD, { align: 0.5, outline: INK, size: 2 }); if (this.pop.t < 0) this.pop = null; }
    g.restore();
    this.hud(g, dt);
  }
  light(g, cx, cy, vw, vh) {
    const S = this.app.state, wet = this.wet;
    if (this.mist > 0.02) for (let i = 0; i < 9; i++) { const x = ((hash(i, 7) * (vw + 160) + this.t * (6 + i * 2) - cx * 0.4) % (vw + 160) + vw + 160) % (vw + 160) - 80, y = hash(i, 8) * vh; g.globalAlpha = 0.5 * this.mist; g.drawImage(fog(), Math.round(x - 80), Math.round(y - 32 - i), 160, 64 + i * 2); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = wet > 0 ? `rgba(${Math.round(255 - 72 * wet)},${Math.round(255 - 52 * wet)},${Math.round(255 - 22 * wet)},1)` : '#fff2d8'; g.fillRect(0, 0, vw, vh); g.globalCompositeOperation = 'source-over';
    if (wet < 1) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,176,70,${0.13 * (1 - wet)})`; g.fillRect(0, 0, vw, vh); for (let i = 0; i < 4; i++) { const x = (i * 86 - cx * 0.3 + this.t * 3) % (vw + 160) - 60; g.fillStyle = `rgba(255,226,150,${0.06 * (1 - wet)})`; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 30, 0); g.lineTo(x - 60, vh); g.lineTo(x - 110, vh); g.fill(); } g.globalCompositeOperation = 'source-over'; }
    if (wet > 0) for (const o of W.things) if (o.light) { const x = o.x - cx, y = o.y - cy; if (x > -50 && x < vw + 50 && y > -20 && y < vh + 80) { glow(g, x, y - 41, 34, 0.9 * wet); glow(g, x, y, 24, 0.5 * wet); } } else if (o.read && o.s.h > 70 && o.s.w > 90) { const x = o.x - cx, y = o.y - cy; if (x > -80 && x < vw + 80 && y > -20 && y < vh + 80) glow(g, x, y - 6, 46, 0.4 * wet); }
    rain(g, vw, vh, this.t, wet * 0.8, cx, cy);
  }
  hud(g, dt) {
    const a = this.app, S = a.state, y0 = a.viewH, W0 = a.W;
    if (this.banner) { const b = this.banner; b.t -= dt; const k = clamp(Math.min(b.t * 2, (2.6 - b.t) * 3), 0, 1), w = textW(b.n) * 2 + 24, y = a.safeT + 12 - Math.round((1 - k) * 40); slab(g, (W0 - w) / 2, y, w, 26, INK); slab(g, (W0 - w) / 2 + 1, y + 1, w - 2, 24, '#1f6a74'); text(g, b.n, W0 / 2, y + 6, CREAM, { align: 0.5, size: 2, shadow: '#0e2a34' }); if (b.t <= 0) this.banner = null; }
    a.panel();
    if (this.ring) return;
    const cy = y0 + (a.panelH - a.safeB) / 2 + 2;
    // thumb stick
    const st = this.stick, bx = st ? st.cx : 56, by = st ? st.cy : cy; let kx = 0, ky = 0; if (st) { const dx = st.x - bx, dy = st.y - by, d = Math.hypot(dx, dy) || 1, m = Math.min(d, 24) / d; kx = dx * m; ky = dy * m; }
    const ring = (x, y, r, c) => { g.fillStyle = c; for (let j = -r; j <= r; j++) { const q = Math.floor(Math.sqrt(r * r - j * j)); g.fillRect(Math.round(x - q), Math.round(y + j), q * 2 + 1, 1); } };
    ring(bx, by, 38, INK); ring(bx, by, 37, '#2c4252'); ring(bx, by, 34, '#22384a');
    for (const [x, y] of [[0, -29], [0, 29], [-29, 0], [29, 0]]) { g.fillStyle = '#5c7c8c'; for (let i = 0; i < 3; i++) { if (x) g.fillRect(Math.round(bx + x + Math.sign(x) * (2 - i)), Math.round(by - i), 1, i * 2 + 1); else g.fillRect(Math.round(bx - i), Math.round(by + y + Math.sign(y) * (2 - i)), i * 2 + 1, 1); } }
    ring(bx + kx, by + ky, 17, INK); ring(bx + kx, by + ky, 16, '#c4ab80'); ring(bx + kx, by + ky - 1, 15, '#eedcb4'); ring(bx + kx - 3, by + ky - 5, 5, '#fffaea');
    // action and menu buttons
    const n = this.near, bw = 66, X = W0 - bw - 10;
    a.button('act', X, cy - 8, bw, 46, { label: n ? n.label : 'Look', color: n ? 'gold' : 'slate', off: 0, main: 1, quiet: 1 }, () => n ? this.act() : a.tell('Nothing to look at here'));
    a.button('pack', X, cy - 46, bw, 31, { label: this.packLabel || 'Pack', icon: 'pack', color: 'teal' }, () => this.pack());
    a.button('map', W0 - 31, a.safeT + 6, 26, 24, { icon: 'map', color: 'slate' }, () => openMap(a));
    // lead friend, small, top left
    if (a.together) a.together.chip(g, 5, a.safeT + (S.team[0] ? 30 : 6));
    const m = S.team[0]; if (m) { const w = 72, y = a.safeT + 6; g.globalAlpha = 0.86; slab(g, 5, y, w, 21, INK, 2); g.globalAlpha = 1; text(g, KIN[m.kind].name, 9, y + 3, CREAM); text(g, m.level, 5 + w - 4, y + 3, GOLD, { align: 1 }); bar(g, 10, y + 14, w - 10, 3, m.hp / statsOf(m).hp, hpCol(m.hp / statsOf(m).hp)); }
    if (!S.flags.moved) { text(g, 'Drag here to walk', 56, y0 + 6, DIM, { align: 0.5 }); if (Math.hypot(S.x - 5.5 * T, S.y - 90.6 * T) > 40) S.flags.moved = 1; }
  }
}
