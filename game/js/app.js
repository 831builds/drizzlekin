// The frame everything runs in: screen size, touch, buttons, dialog, fades and saving.
import { makeCanvas, clamp, mix, hash } from './pix.js';
import { text, textW, wrap, LINE } from './font.js';
import { ELEMENTS } from './data.js';
import { sfx, music, unlock, setMuted } from './audio.js';
import * as save from './save.js';
import { Emotes } from './emote.js';

export const INK = '#14202c', PAPER = '#f6ead0', CREAM = '#fff8e4', DIM = '#9fb4bc', PANEL = '#1b2c3a', GOLD = '#ffd25a';
const BTN = {
  teal: ['#0e2a34', '#1f6a74', '#2f939a', '#5cc4bc'], cream: ['#4a3a2a', '#c4ab80', '#eedcb4', '#fffaea'], red: ['#3a1216', '#8e2f2a', '#c84c3a', '#f28a68'], slate: ['#101a24', '#2c4252', '#3f5c6e', '#6c8c9c'],
  gold: ['#4a300c', '#b07c1c', '#e8b23a', '#ffe08a'], plum: ['#241232', '#54346c', '#7a4e94', '#aa80c4'], ember: ['#3c140c', '#97361a', '#d8602a', '#ffa45c'], moss: ['#14281a', '#33622f', '#528c3e', '#8cc45c'], stone: ['#2a2420', '#6a5a46', '#94805f', '#c8b48c'], storm: ['#121e3c', '#2c4c86', '#4474b4', '#84b4e4'], tide: ['#0c2438', '#1c5c84', '#2c86b4', '#78c8ec'], rust: ['#2e140c', '#7c3c22', '#a85834', '#dc9468'], grime: ['#201f0a', '#57551c', '#7c792c', '#bcb458'], haze: ['#241a34', '#594876', '#80699f', '#bca6d8'], noise: ['#34102a', '#8c2f64', '#bc4888', '#f090c0'], plain: ['#26262a', '#5c5a58', '#86827a', '#bcb6a8'],
};
const ICON = {
  hook: ['......##.', '......##.', '.......#.', '.......#.', '.#.....#.', '##.....#.', '.##...##.', '..#####..', '...###...'],
  tide: ['....#....', '...###...', '...###...', '..#####..', '.##.####.', '.#.#####.', '.#######.', '..#####..', '...###...'], rust: ['...#.#...', '.#.###.#.', '..#####..', '.###.###.', '###...###', '.###.###.', '..#####..', '.#.###.#.', '...#.#...'], grime: ['.........', '...##....', '..####.#.', '.######..', '.#######.', '#########', '.#######.', '.#.##.#..', '....#....'],
  haze: ['.........', '..####...', '.######..', '.#######.', '#########', '.........', '.#######.', '.........', '..#####..'], noise: ['...#....#', '..##..#.#', '####.#.#.', '####.#.#.', '####.#.#.', '####.#.#.', '..##..#.#', '...#....#', '.........'],
  bag: ['..#...#..', '..#...#..', '.#######.', '#########', '#########', '#########', '#########', '.#######.', '.........'], swapw: ['..#......', '.########', '..#......', '.........', '......#..', '########.', '......#..', '.........', '.........'],
  smile: ['..#####..', '.#.....#.', '#.......#', '#..#.#..#', '#.......#', '#.#...#.#', '#..###..#', '.#.....#.', '..#####..'],
  full: ['###...###', '#.......#', '#.......#', '.........', '.........', '.........', '#.......#', '#.......#', '###...###'],
  book: ['.........', '####.####', '#..#.#..#', '#..#.#..#', '#..#.#..#', '#..#.#..#', '#..#.#..#', '####.####', '....#....'],
  map: ['..#...#..', '.##...##.', '#.##.##.#', '#..###..#', '#..#.#..#', '#..#.#..#', '#.##.##.#', '##.....##', '#.......#'], pack: ['...###...', '..#...#..', '.#######.', '#########', '#..###..#', '#########', '#########', '#########', '.#######.'],
  move: ['....#....', '...###...', '....#....', '.#..#..#.', '#########', '.#..#..#.', '....#....', '...###...', '....#....'], swap: ['..#......', '.########', '..#......', '.........', '......#..', '########.', '......#..', '.........', '.........'],
  stone: ['.........', '..####...', '.######..', '#..#####.', '#.#######', '#########', '.########', '..######.', '.........'], guard: ['#########', '#...#...#', '#...#...#', '#########', '#...#...#', '.#..#..#.', '.#..#..#.', '..#.#.#..', '...###...'],
  undo: ['..#......', '.##......', '#######..', '.##....#.', '..#.....#', '........#', '.......#.', '...####..', '.........'], exit: ['#####....', '#...#.#..', '#...#.##.', '#...#####', '#..##.##.', '#...#.#..', '#...#....', '#...#....', '#####....'], x: ['#.....#', '##...##', '.##.##.', '..###..', '.##.##.', '##...##', '#.....#'],
  ember: ['....#....', '...##....', '..###..#.', '.####.##.', '.#######.', '#########', '#########', '.###.###.', '..#...#..'], moss: ['......###', '...#####.', '..######.', '.######..', '.####.#..', '.##.###..', '.#####...', '#.##.....', '#........'], stone2: ['...###...', '..#####..', '.#######.', '.##.####.', '#########', '####.####', '#########', '.#######.', '..#####..'], storm: ['.....##..', '....##...', '...##....', '..######.', '.....##..', '....##...', '...##....', '..##.....', '..#......'], plain: ['.........', '...###...', '..#####..', '.#######.', '.#######.', '.#######.', '..#####..', '...###...', '.........'],
};
const iconCache = new Map();
export function icon(g, name, x, y, col) {
  const k = name + col; if (name === 'stone' && ELEMENTS.stone.col === col) name = 'stone2';
  if (!iconCache.has(k)) { const r = ICON[name], c = makeCanvas(r[0].length, r.length), q = c.getContext('2d'); q.fillStyle = col; r.forEach((l, j) => [...l].forEach((b, i) => { if (b === '#') q.fillRect(i, j, 1, 1); })); iconCache.set(k, c); }
  g.drawImage(iconCache.get(k), Math.round(x), Math.round(y));
}
export function slab(g, x, y, w, h, c, r = 3) { // a filled rectangle with stepped corners
  g.fillStyle = c; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const cut = r >= 3 ? [3, 1, 1] : r === 2 ? [2, 1] : r === 1 ? [1] : [];
  cut.forEach((q, i) => { g.fillRect(x + q, y + i, w - q * 2, 1); g.fillRect(x + q, y + h - 1 - i, w - q * 2, 1); });
  g.fillRect(x, y + cut.length, w, h - cut.length * 2);
}
export function bar(g, x, y, w, h, f, col, back = '#0c141c') { g.fillStyle = INK; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = back; g.fillRect(x, y, w, h); const n = f > 0 ? Math.max(1, Math.round(w * f)) : 0; g.fillStyle = col; g.fillRect(x, y, n, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, n, 1); }
export const hpCol = f => f > 0.5 ? '#74cc5c' : f > 0.25 ? '#f4c040' : '#ee5a48';
export function box(g, x, y, w, h) { slab(g, x, y, w, h, INK, 3); slab(g, x + 1, y + 1, w - 2, h - 2, '#b8935e', 3); slab(g, x + 2, y + 2, w - 4, h - 4, PAPER, 2); g.fillStyle = 'rgba(160,110,50,.16)'; for (let i = 0; i < w - 12; i += 6) g.fillRect(x + 6 + i, y + h - 5, 3, 1); }

export class App {
  constructor(canvas, env = {}) {
    this.cv = canvas; this.out = canvas.getContext('2d'); this.env = env;
    this.buf = makeCanvas(8, 8); this.g = this.buf.getContext('2d');
    this.time = 0; this.hot = []; this.ptr = new Map(); this.keys = new Set(); this.scenes = {}; this.scene = null;
    this.talk = null; this.over = null; this.fade = null; this.toast = null; this.state = null; this.sinceSave = 0; this.set = save.settings(); this.emotes = new Emotes(this);
    setMuted(!!this.set.mute);
  }
  resize(w, h, safeTop = 0, safeBottom = 0) { // device pixels
    let gw = w; const ar = w / h;
    if (ar > 0.72) gw = Math.round(h * 0.56); // wide screens: a phone-shaped picture in the middle
    this.scale = Math.max(1, Math.floor(gw / 216)); if (h / this.scale < 340) this.scale = Math.max(1, Math.floor(h / 340));
    this.W = Math.floor(gw / this.scale); this.H = Math.floor(h / this.scale);
    this.offX = Math.floor((w - this.W * this.scale) / 2); this.sw = w; this.sh = h;
    this.cv.width = w; this.cv.height = h; this.buf.width = this.W; this.buf.height = this.H;
    this.safeT = Math.ceil(safeTop / this.scale); this.safeB = Math.ceil(safeBottom / this.scale);
    this.panelH = clamp(Math.round(this.H * 0.33), 134, 172) + this.safeB; this.viewH = this.H - this.panelH;
    this.out.imageSmoothingEnabled = false; this.g.imageSmoothingEnabled = false; this.sized = true;
  }
  go(name, arg, how = 'umbrella') { // change scene behind a pizza
    const swap = () => { this.scene = this.scenes[name]; this.name = name; this.scene.enter?.(arg); };
    if (!how) return swap();
    this.fade = { t: 0, d: 0.42, swap, how }; if (how === 'umbrella') sfx('umbrella');
  }
  say(who, lines, then) { const L = (Array.isArray(lines) ? lines : [lines]).map(l => typeof l === 'string' ? { who, t: l } : { who, ...l }); this.talk = { L, i: 0, n: 0, then }; }
  tell(msg, sec = 2.2) { this.toast = { msg, t: sec }; }
  store(quiet = true) { if (!this.state) return; this.scene?.beforeSave?.(); const S = this.together ? this.together.safe(this.state) : this.state, ok = save.write(S, this.env.box); this.together?.online(S); this.sinceSave = 0; if (ok) this.savedAt = this.time; if (!quiet) this.tell(ok ? 'Saved' : 'This browser blocked saving'); return ok; }
  setOpt(k, v) { this.set[k] = v; save.saveSettings(this.set); if (k === 'mute') setMuted(v); }

  // --- touch, mouse and keys, in device pixels ---
  toGame(x, y) { return [(x - this.offX) / this.scale, y / this.scale]; }
  down(id, sx, sy) {
    unlock(); this.touched = true;
    const [x, y] = this.toGame(sx, sy), p = { x, y, x0: x, y0: y, t: this.time };
    this.ptr.set(id, p);
    if (this.fade) return;
    const h = this.hitAt(x, y); p.hot = h?.id; p.kind = h ? 'btn' : 'free';
    if (h?.press) h.press(p);
    if (!h && !this.modal()) { p.kind = this.scene?.down?.(p) || 'free'; }
  }
  move(id, sx, sy) { const p = this.ptr.get(id); if (!p) return; [p.x, p.y] = this.toGame(sx, sy); }
  up(id, cancel) {
    const p = this.ptr.get(id); this.ptr.delete(id);
    if (!p || cancel || this.fade) return;
    if (p.kind === 'btn') { const h = this.hot.find(q => q.id === p.hot); if (h && !h.press && p.x > h.x - 6 && p.x < h.x + h.w + 6 && p.y > h.y - 6 && p.y < h.y + h.h + 6) h.fn(p); }
    else if (!this.modal()) this.scene?.up?.(p);
  }
  hitAt(x, y) { for (let i = this.hot.length - 1; i >= 0; i--) { const h = this.hot[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h; } return null; }
  modal() { return this.talk || this.over; }
  key(k, on) {
    if (on) unlock();
    if (on && !this.keys.has(k)) {
      this.keyed = true; // somebody has a keyboard: buttons start showing their keys
      const act = k === 'Enter' || k === ' ' || k === 'e';
      if (this.fade) { /* wait */ }
      else if (this.over) { if (this.over.key?.(k)) { /* done */ } else if (k === 'Escape') this.over.close?.(); else if (act) this.hot.findLast(h => h.main)?.fn(); else if (/^[1-9]$/.test(k)) this.press('vote' + (k - 1)); }
      else if (this.talk) this.talkKey(k, act);
      else if (k === 'q' && (this.name === 'field' || this.name === 'fight')) this.emotes.open = !this.emotes.open;
      else this.scene?.key?.(k, act);
    }
    if (on) this.keys.add(k); else this.keys.delete(k);
  }
  press(id) { const h = this.hot.findLast(q => q.id === id); if (h) h.fn(); return !!h; } // a key that stands in for a button: only works while that button is on screen
  talkKey(k, act) {
    const t = this.talk, l = t.L[t.i], n = l.pick && t.n >= l.t.length ? l.pick.length : 0; if (!n) { if (act) this.nextLine(); return; }
    const d = k === 'ArrowUp' || k === 'w' ? -1 : k === 'ArrowDown' || k === 's' ? 1 : 0;
    if (d) { t.k = t.k === undefined ? (d > 0 ? 0 : n - 1) : (t.k + d + n) % n; sfx('tap'); }
    else if (/^[1-9]$/.test(k)) this.press('pick' + (k - 1));
    else if (act && t.k !== undefined) this.press('pick' + t.k); // Enter alone never picks for you, so racing through a talk is safe
  }
  held(id) { for (const p of this.ptr.values()) if (p.hot === id) return true; return false; }

  // --- widgets; drawing one also makes it touchable for this frame ---
  area(id, x, y, w, h, fn, extra) { this.hot.push({ id, x, y, w, h, fn, ...extra }); }
  button(id, x, y, w, h, o, fn) {
    const g = this.g, c = BTN[o.color || 'cream'], on = this.held(id) && !o.off, d = on ? 1 : 0, dark = ['cream', 'gold'].includes(o.color || 'cream');
    x = Math.round(x); y = Math.round(y);
    slab(g, x, y, w, h, c[0]); slab(g, x + 1, y + 1 + d, w - 2, h - 2 - d, c[1]); slab(g, x + 1, y + 1 + d, w - 2, h - 4 - d, on ? c[1] : c[2]);
    if (!on) { g.fillStyle = c[3]; g.fillRect(x + 4, y + 2, w - 8, 1); }
    const ink = dark ? '#33241a' : CREAM, sh = dark ? null : c[0], ty = y + d;
    if (o.sel) { g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); g.strokeRect(x + 2.5, y + 2.5, w - 5, h - 5); }
    if (o.icon) { const iw = o.label ? 9 : 9, ix = o.label && !o.stack ? x + 6 : x + (w - iw) / 2, iy = o.stack || o.sub ? ty + 4 : ty + (h - 9) / 2 - 1; icon(g, o.icon, ix, iy + 1, c[0]); icon(g, o.icon, ix, iy, ink); }
    if (o.label) { const lx = o.icon && !o.stack ? x + 18 + (o.left ? 0 : (w - 24 - textW(o.label)) / 2) : x + w / 2; text(g, o.label, lx, o.stack ? ty + 15 : o.sub ? ty + Math.max(4, (h - 24) / 2) : ty + (h - 9) / 2, ink, { shadow: sh, align: o.icon && !o.stack ? 0 : 0.5 }); }
    if (o.sub) text(g, o.sub, o.icon && !o.stack ? x + 6 : x + w / 2, ty + Math.max(4, (h - 24) / 2) + 12, dark ? '#7a6244' : '#f0e6d0', { align: o.icon && !o.stack ? 0 : 0.5 });
    if (o.off) { g.globalAlpha = 0.5; slab(g, x, y, w, h, '#16222c'); g.globalAlpha = 1; if (o.offText) { text(g, o.offText, x + w - 5, ty + 17, CREAM, { align: 1, outline: INK }); } }
    if (o.key && this.keyed) { const kw = textW(o.key) + 4; slab(g, x - 1, y - 2, kw, 10, INK, 1); text(g, o.key, x + 1, y, GOLD); }
    this.area(id, x, y, w, h, () => { if (o.off) { sfx('no'); o.why && this.tell(o.why); return; } if (!o.quiet) sfx('tap'); fn(); }, { main: o.main });
  }
  panel() { // the control area
    const g = this.g, y = this.viewH, W = this.W;
    g.fillStyle = PANEL; g.fillRect(0, y, W, this.panelH);
    g.fillStyle = '#22384a'; for (let j = 0; j < this.panelH; j += 9) for (let i = (j / 9 % 2) * 7; i < W; i += 14) { g.fillRect(i, y + j + 3, 1, 3); g.fillRect(i + 1, y + j + 2, 1, 2); }
    g.fillStyle = INK; g.fillRect(0, y, W, 2); g.fillStyle = '#c8a26a'; g.fillRect(0, y + 1, W, 1); g.fillStyle = '#3c5668'; g.fillRect(0, y + 2, W, 1);
  }
  nextLine() {
    const t = this.talk, l = t.L[t.i], full = l.t.length; if (t.watch) { t.n = full; return; }
    if (t.n < full) { t.n = full; return; }
    if (l.pick) return;
    if (l.run && !l.ran) { l.ran = true; l.run(); } // a very quick tap still gets what the line gives
    if (!this.skipping) sfx('page'); t.i++; t.n = 0; if (!this.skipping) t.onLine?.(t.i);
    if (t.i >= t.L.length) { this.talk = null; this.talkEnd = this.time; t.then?.(); }
  }
  skipTalk() { const t = this.talk; if (!t || t.watch) return; this.skipping = true; for (let i = 0; i < 60 && this.talk === t && !t.L[t.i].pick; i++) { t.n = 1e6; this.nextLine(); } this.skipping = false; sfx('page'); if (this.talk === t) t.onLine?.(t.i); } // straight to the end, or to the next choice. Still gets whatever the lines give
  drawTalk(dt) {
    const t = this.talk, g = this.g, l = t.L[t.i], old = Math.floor(t.n);
    if (l.run && !l.ran) { l.ran = true; l.run(); }
    t.n = Math.min(l.t.length, t.n + dt * 48); if (Math.floor(t.n) > old && Math.floor(t.n) % 3 === 0) sfx('talk');
    const lines = wrap(l.t, this.W - 32), h = Math.max(46, 18 + lines.length * LINE), y = this.viewH - h - 4;
    const f = l.face && this.env.face?.(l, t.n < l.t.length && Math.floor(this.time * 9) % 2 === 0); if (f) { g.fillStyle = 'rgba(8,16,24,.35)'; g.fillRect(10, y - 3, 44, 3); g.drawImage(f.img, 9, y - f.h + 2); } // stands on the box, so it never takes room from the words
    box(g, 5, y, this.W - 10, h);
    if (l.who) { const w = textW(l.who) + 12, X = f ? 55 : 11; slab(g, X, y - 7, w, 14, INK, 2); slab(g, X + 1, y - 6, w - 2, 12, '#2f939a', 2); text(g, l.who, X + 6, y - 3, CREAM, { shadow: '#0e2a34' }); }
    let n = Math.floor(t.n); lines.forEach((s, i) => { const k = s.slice(0, Math.max(0, n)); n -= s.length + 1; text(g, k, 16, y + 11 + i * LINE, '#3a2a20'); });
    const done = t.n >= l.t.length;
    this.panel();
    if (l.pick && done) {
      const n2 = l.pick.length, bh = 28, y0 = this.viewH + (this.panelH - this.safeB - n2 * (bh + 6)) / 2;
      l.pick.forEach((p, i) => this.button('pick' + i, 16, y0 + i * (bh + 6), this.W - 32, bh, { label: p[0], color: i ? 'slate' : 'teal', main: !i, sel: t.k === i, key: String(i + 1) }, () => { this.talk = null; p[1]?.(); }));
    } else if (t.watch) { text(g, `${t.watch} is reading`, this.W / 2, this.viewH + (this.panelH - this.safeB) / 2 - 5, DIM, { align: 0.5 });
    } else {
      if (done && this.time % 0.8 < 0.5) { g.fillStyle = '#b05a30'; for (let i = 0; i < 4; i++) g.fillRect(this.W - 20 + i, y + h - 9 + i, 7 - i * 2, 1); }
      const by = this.viewH + (this.panelH - this.safeB) / 2 - 18;
      this.button('talkNext', this.W / 2 - 50, by, 100, 36, { label: done ? 'Next' : 'Skip ahead', color: 'teal', quiet: 1, main: 1 }, () => this.nextLine());
      if (t.L.length - t.i > 2) this.button('talkSkip', this.W - 50, by + 6, 42, 24, { label: 'Skip', color: 'slate' }, () => this.skipTalk());
      this.hot.unshift({ id: 'talkAny', x: 0, y: 0, w: this.W, h: this.H, fn: () => this.nextLine() });
    }
    if (!l.pick || !done) this.voice?.button(12, this.viewH + (this.panelH - this.safeB) / 2 - 15);
  }
  frame(dt) {
    if (!this.sized) return;
    dt = Math.min(dt, 0.05); this.time += dt; this.hot = [];
    const g = this.g;
    this.together?.tick(dt);
    if (this.state && this.name !== 'title' && this.name !== 'start') { this.state.time += dt; this.sinceSave += dt; if (this.sinceSave >= 90) this.store(); } // online saves will use this same step
    if (!this.modal() && !(this.fade && this.fade.how === 'umbrella')) this.scene?.update?.(dt); else this.scene?.idle?.(dt);
    this.emotes.tick(dt); this.voice?.tick(); const walk = this.name === 'field' || this.name === 'fight';
    this.scene?.draw?.(g, dt);
    if (walk && !this.scene.ring) { this.emotes.button(); if (this.name === 'fight') this.voice?.button(34, this.viewH - 26, 27, 23); }
    if (this.env.touch && this.env.canFull && !this.env.standalone && !this.env.isFull() && this.name !== 'title' && this.name !== 'start' && this.name !== 'intro') this.button('full', this.W - 29, this.name === 'fight' ? this.viewH - 25 : this.safeT + 34, 26, this.name === 'fight' ? 22 : 24, { icon: 'full', color: 'slate' }, () => this.env.fullscreen());
    if (this.emotes.open) { if (!walk || this.modal() || this.fade) this.emotes.open = false; else this.emotes.picker(g); }
    if (this.talk) { const j = !this.talk.watch && this.name === 'field' && this.hot.find(h => h.id === 'joinf'); this.hot = []; this.drawTalk(dt); if (j) this.hot.push(j); } // Join fight works in the middle of a talk too
    if (this.over) { if (!this.over.seen) { this.over.seen = 1; this.toast = null; } this.hot = []; this.emotes.queue.length = 0; this.over.draw(g, dt); }
    this.voice?.banner(g);
    if (this.toast) { const q = this.toast; q.t -= dt; const R = wrap(q.msg, this.W - 28), w = Math.max(...R.map(r => textW(r))) + 16, h = 5 + R.length * 11, y = this.safeT + (this.over ? 8 : 34); slab(g, (this.W - w) / 2, y, w, h, INK, 2); slab(g, (this.W - w) / 2 + 1, y + 1, w - 2, h - 2, '#2c4252', 2); R.forEach((r, i) => text(g, r, this.W / 2, y + 5 + i * 11, CREAM, { align: 0.5 })); if (q.t <= 0) this.toast = null; }
    if (this.savedAt && this.time - this.savedAt < 1.4) { if (!this.over) text(g, 'saved', this.W - 6, this.viewH - 12, CREAM, { align: 1, outline: INK }); }
    if (this.fade) { this.hot = []; this.emotes.queue.length = 0; this.drawFade(g, dt); }
    const o = this.out;
    if (this.offX > 0) { o.fillStyle = '#0c141c'; o.fillRect(0, 0, this.sw, this.sh); }
    o.imageSmoothingEnabled = false;
    o.drawImage(this.buf, 0, 0, this.W, this.H, this.offX, 0, this.W * this.scale, this.H * this.scale);
    if (this.emotes.queue.length) this.emotes.paint(o);
    if (this.H * this.scale < this.sh) { o.fillStyle = PANEL; o.fillRect(this.offX, this.H * this.scale, this.W * this.scale, this.sh - this.H * this.scale); }
  }
  drawFade(g, dt) {
    const f = this.fade; f.t += dt;
    if (f.t >= f.d && !f.did) { f.did = true; f.swap(); f.t = f.d; }
    const k = f.did ? 1 - (f.t - f.d) / f.d : f.t / f.d;
    if (f.did && f.t >= f.d * 2) { this.fade = null; return; }
    if (f.how === 'dark') { g.fillStyle = `rgba(8,14,20,${clamp(k * 1.2, 0, 1)})`; g.fillRect(0, 0, this.W, this.H); return; }
    const cx = this.W / 2, cy = this.H * 0.42, R = Math.hypot(this.W, this.H) * 0.66 * clamp(k, 0, 1) * (2 - clamp(k, 0, 1)), spin = this.time * 1.1, disc = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, Math.max(0, r), 0, 7); g.fill(); };
    disc(R, '#5a3418'); disc(R * 0.985, '#d89a4c'); disc(R * 0.9, '#b8442c'); disc(R * 0.87, '#f0c050'); // a pizza closes over everything
    for (let i = 0; i < 26; i++) { const an = spin + i * 2.4, r = R * 0.83 * Math.sqrt((i + 0.6) / 26), x = cx + Math.cos(an) * r, y = cy + Math.sin(an) * r, q = R * 0.055; g.fillStyle = '#8c2a20'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.fillStyle = '#d0503c'; g.beginPath(); g.arc(x, y - q * 0.12, q * 0.82, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(120,60,20,.6)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { const an = spin + i * Math.PI / 4; g.beginPath(); g.moveTo(cx - Math.cos(an) * R * 0.98, cy - Math.sin(an) * R * 0.98); g.lineTo(cx + Math.cos(an) * R * 0.98, cy + Math.sin(an) * R * 0.98); g.stroke(); }
  }
}
export { text, textW, wrap, LINE, sfx, music, clamp, mix, hash };
