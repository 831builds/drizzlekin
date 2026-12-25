// The title, choosing a coat and a friend, the pack, the map and the last page.
import { text, textW, wrap, slab, box, bar, hpCol, sfx, music, clamp, hash, CREAM, INK, GOLD, PAPER, DIM, PANEL, icon } from './app.js';
import { kinSprite } from './kinart.js';
import { KIN, MOVES, ELEMENTS, STARTERS, WILD, statsOf, xpFor } from './data.js';
import { rain, glow, chunk } from './field.js';
import * as A from './props.js';
import * as W from './world.js';
import { T, tex } from './ground.js';
import { makeCanvas, Pix, hex } from './pix.js';
import { newState, INTRO } from './story.js';
import * as save from './save.js';

const shade = (g, a, k = 0.62) => { g.fillStyle = `rgba(8,16,24,${k})`; g.fillRect(0, 0, a.W, a.H); };
const eld = m => ELEMENTS[KIN[m.kind || m].el];

export class Title {
  constructor(app) { this.app = app; this.t = 0; }
  enter() { this.mode = 'main'; this.old = save.read(); music('title'); }
  key(k, act) { if (act) this.app.hot.findLast(h => h.main)?.fn(); }
  update(dt) { this.t += dt; }
  start(coat) {
    const a = this.app; save.clear(); a.state = newState(coat);
    a.fade = { t: 0, d: 0.5, how: 'dark', swap: () => { a.scene = a.scenes.intro; a.name = 'intro'; a.scene.enter(); } };
  }
  resume() {
    const a = this.app; a.state = this.old; a.env.fullscreen?.();
    if (this.old.battle) { const r = this.old.battle; return a.go('fight', { resume: r }); }
    a.go('field', {});
  }
  draw(g) {
    const a = this.app, w = a.W, h = a.H, gy = Math.round(h * 0.6);
    const sky = ['#16283c', '#1c3448', '#244256', '#2e5264', '#3a6270']; sky.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, Math.round(gy * i / 5), w, Math.ceil(gy / 5) + 1); });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const s = A.fir([1.3, 1.15, 1][r] + (i % 3) * 0.12, i % 5), x = (i + hash(i, r)) / 8.4 * (w + 40) - 20 + Math.sin(this.t * 0.12) * (r + 1) * 1.6; g.globalAlpha = [0.3, 0.55, 1][r]; g.drawImage(s.img, Math.round(x - s.ax), Math.round(gy - 14 + r * 9 - s.ay)); } g.globalAlpha = 1;
    if (!this.ground || this.ground.width !== w) { const p = new Pix(w, 90); for (let y = 0; y < 90; y++) for (let x = 0; x < w; x++) p.set(x, y, tex(y < 34 ? 'forest' : 'grass', x, y)); this.ground = p.canvas(); }
    g.drawImage(this.ground, 0, gy - 6); g.fillStyle = PANEL; g.fillRect(0, gy + 80, w, h);
    // a big umbrella with everyone under it
    const cx = w / 2, by = gy + 52, u = umbrella(); glow(g, cx, by - 30, 92, 0.8);
    g.fillStyle = 'rgba(8,16,24,.4)'; g.beginPath(); g.ellipse(cx, by + 3, 78, 12, 0, 0, 7); g.fill();
    const f = i => Math.floor(this.t * 7 + i * 3) % 8;
    for (const [k, x, y, fl, i] of [['fernewt', -44, -8, 1, 0], ['penillon', 22, 5, 0, 1], ['kindlaze', 62, -4, 0, 2], ['brellow', -74, -30, 1, 3]]) { const s = kinSprite(k, { frame: f(i), flip: !!fl, blink: (this.t + i * 1.3) % 3.7 < 0.14 }); g.drawImage(s.img, Math.round(cx + x - s.ax), Math.round(by + y - s.ay)); }
    const me = A.person({ coat: 'yellow', hood: 1, pack: 1 }, 'down', 0); g.drawImage(u.canvas, Math.round(cx - u.w / 2), Math.round(by - 104 + Math.sin(this.t * 1.6) * 1.2)); g.drawImage(me.img, Math.round(cx - 6 - me.ax), Math.round(by + 4 - me.ay));
    rain(g, w, gy + 80, this.t, 1);
    const ty = Math.max(a.safeT + 14, Math.round(h * 0.075)), nm = 'Drizzlekin'; text(g, nm, w / 2, ty, CREAM, { align: 0.5, size: 4, outline: '#12303c' }); text(g, nm, w / 2, ty, '#ffe9a8', { align: 0.5, size: 4, shadow: '#dca41e' });
    text(g, 'An early sample. The name is a placeholder.', w / 2, ty + 36, '#d4e4ea', { align: 0.5, outline: INK });
    const top = gy + 86, room = h - a.safeB - top - 8;
    if (this.mode === 'main') {
      const bh = Math.min(34, Math.floor((room - 22) / 2)), x = 20, bw = w - 40;
      if (this.old) { a.button('cont', x, top, bw, bh, { label: 'Keep playing', color: 'gold', main: 1 }, () => this.resume()); a.button('new', x, top + bh + 6, bw, bh, { label: 'New game', color: 'slate' }, () => a.say('', [{ t: 'Start over? Your old save goes away.', pick: [['Start over', () => { this.mode = 'coat'; }], ['Keep it', null]] }])); }
      else a.button('new', x, top + 4, bw, bh + 8, { label: 'Play', color: 'gold', main: 1 }, () => { a.env.fullscreen?.(); this.mode = 'coat'; });
      const tip = a.env.standalone ? '' : a.env.ios ? 'Best full screen: Share, then Add to Home Screen' : a.env.android ? 'Best full screen: add it to your Home Screen' : 'Arrow keys to walk, Enter to talk';
      text(g, tip, w / 2, h - a.safeB - 13, DIM, { align: 0.5 });
    } else {
      text(g, 'Pick a raincoat', w / 2, top, CREAM, { align: 0.5 }); const n = 3, bw = Math.floor((w - 32) / 3), bh = Math.min(60, room - 16);
      ['yellow', 'teal', 'plum'].forEach((c, i) => { const x = 10 + i * (bw + 6); a.button('coat' + i, x, top + 14, bw, bh, { label: '', color: c === 'yellow' ? 'gold' : c, main: !i }, () => this.start(c)); const s = A.person({ coat: c, hood: 1, pack: 1 }, 'down', Math.floor(this.t * 5 + i) % 4); g.drawImage(s.img, 0, 0, s.w, s.h, Math.round(x + bw / 2 - s.w * 0.75), Math.round(top + 12 + (bh - s.h * 1.5) / 2), Math.round(s.w * 1.5), Math.round(s.h * 1.5)); });
    }
  }
}
let umb = null;
function umbrella() {
  if (umb) return umb;
  const p = new Pix(172, 104), A1 = ['#0f2f3c', '#165266', '#1f7a8c', '#36a3ac', '#6cc9c4', '#b0ece0'].map(hex), B1 = ['#4a3a2c', '#b39a72', '#d6c296', '#eedfb8', '#faf1d8', '#ffffff'].map(hex), n = 8;
  for (let y = 50; y < 98; y++) for (let x = 84; x < 88; x++) p.set(x, y, hex(['#5c3820', '#ac7844', '#865630', '#5c3820'][x - 84]));
  for (let y = 0; y < 66; y++) for (let x = 0; x < 172; x++) {
    const u = (x - 85.5) / 82; if (Math.abs(u) > 1) continue; const th = Math.asin(u) / Math.PI + 0.5, seg = Math.min(n - 1, Math.floor(th * n)), f = th * n - seg, top = 58 - 48 * Math.sqrt(1 - u * u), bot = 58 - Math.sin(f * Math.PI) * 8; if (y < top || y > bot) continue;
    const r = seg % 2 ? B1 : A1, ny = (y - 58) / 48, v = Math.max(0, u * -0.48 - ny * 0.55 + Math.sqrt(Math.max(0, 1 - u * u - ny * ny)) * 0.45) + 0.1; let k = 1 + v * 4.6 + ((x + y) & 1 ? 0.25 : -0.25); if (f < 0.05 || f > 0.95) k = 1; p.set(x, y, r[clamp(Math.floor(k), 1, 5)]);
  }
  p.rect(84, 4, 4, 8, hex('#d6c274')); p.outline(hex('#12222c'));
  umb = { canvas: p.canvas(), w: 172 }; return umb;
}

export class Intro {
  constructor(app) { this.app = app; }
  enter() { this.t = 0; this.i = 0; this.app.env.fullscreen?.(); }
  key(k, act) { if (act) this.next(); }
  up() { this.next(); }
  next() { if (this.t < 0.4) return; this.t = 0; this.i++; sfx('tap'); if (this.i >= INTRO.length) { this.i = INTRO.length - 1; this.t = -99; this.app.go('field', { after: () => this.app.store() }, 'umbrella'); } }
  update(dt) { this.t += dt; }
  draw(g) { const a = this.app; g.fillStyle = '#101e2a'; g.fillRect(0, 0, a.W, a.H); rain(g, a.W, a.H, a.time, 1); const L = wrap(INTRO[this.i], a.W - 50), k = this.t < 0 ? 1 : clamp(this.t * 2.5, 0, 1); g.globalAlpha = k; L.forEach((l, i) => text(g, l, a.W / 2, a.H * 0.4 + i * 14 - L.length * 7, CREAM, { align: 0.5 })); g.globalAlpha = 1; if (this.t > 0.8 || this.t < 0) text(g, 'Tap to go on', a.W / 2, a.H - a.safeB - 40, DIM, { align: 0.5 }); }
}

// --- choosing who to share the umbrella with ---
export function openStarter(a, done) {
  let i = 0, t = 0; const close = () => { a.over = null; };
  a.over = { close, draw(g, dt) {
    t += dt; shade(g, a, 0.84); rain(g, a.W, a.H, t, 0.8); const k = STARTERS[i], d = KIN[k], el = ELEMENTS[d.el], w = a.W, y = a.safeT + 10;
    text(g, 'Who will you walk with?', w / 2, y, CREAM, { align: 0.5, size: 1 });
    const cy = y + 16, ph = 92; slab(g, 8, cy, w - 16, ph, INK); slab(g, 9, cy + 1, w - 18, ph - 2, '#22384a'); glow(g, w / 2, cy + 50, 60, 0.9);
    STARTERS.forEach((q, j) => { const on = j === i, x = w / 2 + (j - i) * 74 * (w / 230), s = kinSprite(q, { size: on ? 1.3 : 0.72, frame: Math.floor(t * 7 + j * 3) % 8, blink: (t + j) % 3.3 < 0.13 }); if (x < 24 || x > w - 24) { if (!on && Math.abs(j - i) > 1) return; } g.globalAlpha = on ? 1 : 0.45; g.drawImage(s.img, Math.round(clamp(x, 30, w - 30) - s.ax), Math.round(cy + ph - 12 - s.ay)); g.globalAlpha = 1; });
    let Y = cy + ph + 8; icon(g, d.el, 14, Y + 3, el.col); text(g, d.name, 28, Y, CREAM, { size: 2, shadow: INK }); text(g, el.name, w - 14, Y + 4, el.col, { align: 1 }); Y += 22;
    wrap(d.note, w - 28).forEach(l => { text(g, l, 14, Y, '#dce8ec'); Y += 10; }); Y += 3; text(g, d.way + '. ' + d.style + '.', 14, Y, GOLD); Y += 14;
    const s = statsOf({ kind: k, level: 4 }); [['Health', s.hp / 52], ['Power', s.atk / 15], ['Tough', s.def / 15], ['Speed', s.spd / 15]].forEach(([n, f], j) => { const x = 14 + (j % 2) * (w / 2 - 8), yy = Y + (j >> 1) * 11; text(g, n, x, yy, DIM); bar(g, x + 36, yy + 2, w / 2 - 62, 3, f, el.col); }); Y += 26;
    for (const key of d.moves) { const m = MOVES[key]; if (Y > a.H - a.safeB - 88) break; icon(g, m.el, 14, Y - 1, ELEMENTS[m.el].col); text(g, m.name, 27, Y, CREAM); text(g, m.text, w - 14, Y, DIM, { align: 1 }); Y += 12; }
    const by = a.H - a.safeB - 74; const bw = Math.floor((w - 28) / 3); STARTERS.forEach((q, j) => a.button('st' + j, 8 + j * (bw + 6), by, bw, 28, { label: KIN[q].name, color: j === i ? KIN[q].el : 'slate' }, () => { i = j; }));
    a.button('stgo', 8, by + 34, w - 16, 34, { label: `Share the umbrella with ${d.name}`, color: 'gold', main: 1 }, () => { close(); done(k); });
  } };
}

// --- the pack: team, monsters found, options ---
export function openMenu(a) {
  let tab = 'team', pick = 0, t = 0; const S = a.state, close = () => { a.over = null; }; a.store();
  a.over = { close, draw(g, dt) {
    t += dt; shade(g, a, 0.5); const w = a.W, x = 5, y = a.safeT + 5, h = a.H - a.safeB - y - 6; box(g, x, y, w - 10, h);
    const tw = Math.floor((w - 24 - 28) / 3); [['team', 'Team'], ['found', 'Found'], ['opts', 'Options']].forEach(([k, l], i) => a.button('tab' + k, x + 6 + i * (tw + 3), y + 6, tw, 24, { label: l, color: tab === k ? 'teal' : 'cream' }, () => { tab = k; pick = 0; }));
    a.button('close', w - 37, y + 6, 26, 24, { icon: 'x', color: 'red' }, () => { sfx('back'); close(); });
    const X = x + 8, wi = w - 26, dark = '#3a2a20', mid = '#8a6c4c'; let Y0 = y + 36;
    if (!a.env.standalone && a.env.canFull && !a.env.isFull()) { a.button('fullbig', X, Y0, wi, 30, { label: 'Go full screen', icon: 'full', color: 'gold' }, () => a.env.toggleFull()); Y0 += 36; } // one tap, on every tab
    else if (!a.env.standalone && a.env.ios && !a.env.canFull) { slab(g, X, Y0, wi, 30, '#dcc498', 2); wrap('For full screen: in Safari tap Share, then Add to Home Screen, and open it there.', wi - 12).slice(0, 2).forEach((l, i) => text(g, l, X + wi / 2, Y0 + 5 + i * 11, dark, { align: 0.5 })); Y0 += 36; }
    if (tab === 'team') teamTab(g, X, Y0, wi, y + h - 8); else if (tab === 'found') foundTab(g, X, Y0, wi, y + h - 8); else optsTab(g, X, Y0, wi, y + h - 8);
    function teamTab(g, X, Y, W0, B) {
      if (!S.team.length) { wrap('No friends yet. The bus shelter would be a good place to look.', W0).forEach((l, i) => text(g, l, X, Y + 6 + i * 11, dark)); return; }
      const all = [...S.team, ...S.box], rh = 34; all.slice(0, 6).forEach((m, i) => { const yy = Y + i * (rh + 2); if (yy + rh > B - 110) return; const sel = i === pick, max = statsOf(m).hp; slab(g, X, yy, W0, rh, sel ? '#c8894a' : '#dcc498', 2); slab(g, X + 1, yy + 1, W0 - 2, rh - 2, sel ? '#ffedc0' : '#efdcb4', 2); g.save(); g.beginPath(); g.rect(X + 2, yy + 1, 42, rh - 2); g.clip(); const s = kinSprite(m.kind, { size: 0.62, frame: sel ? Math.floor(t * 7) % 8 : 0 }); g.drawImage(s.img, Math.round(X + 22 - s.ax), Math.round(yy + rh - 3 - s.ay)); g.restore(); text(g, KIN[m.kind].name, X + 48, yy + 6, dark); text(g, 'Lv ' + m.level, X + W0 - 6, yy + 6, mid, { align: 1 }); bar(g, X + 49, yy + 19, W0 - 100, 4, m.hp / max, hpCol(m.hp / max)); text(g, `${m.hp}/${max}`, X + W0 - 6, yy + 17, dark, { align: 1 }); if (i === 0) text(g, 'leads', X + 48, yy + 25, '#2f7a4c'); if (i >= 3) text(g, 'waiting', X + 48, yy + 25, mid); a.area('row' + i, X, yy, W0, rh, () => { pick = i; sfx('tap'); }); });
      const m = all[pick] || all[0], d = KIN[m.kind]; let yy = B - 104; g.fillStyle = '#cfae7c'; g.fillRect(X, yy - 4, W0, 1); icon(g, d.el, X, yy, ELEMENTS[d.el].dark); text(g, `${ELEMENTS[d.el].name}. ${d.way}.`, X + 13, yy + 1, dark); yy += 12; for (const k of d.moves) { icon(g, MOVES[k].el, X, yy - 1, ELEMENTS[MOVES[k].el].dark); text(g, MOVES[k].name, X + 13, yy, dark); text(g, `${MOVES[k].pow} power`, X + W0, yy, mid, { align: 1 }); yy += 11; } text(g, `Next level in ${xpFor(m.level) - m.xp} experience`, X, yy + 1, mid);
      const bw = Math.floor((W0 - 4) / 2); if (pick > 0) a.button('lead', X, B - 26, bw, 26, { label: 'Lead the way', color: 'teal' }, () => { const L = [...S.team, ...S.box], q = L.splice(pick, 1)[0]; L.unshift(q); S.team = L.slice(0, 3); S.box = L.slice(3); pick = 0; sfx('umbrella'); }); text(g, `River stones: ${S.stones}`, X + W0, B - 16, dark, { align: 1 });
    }
    function foundTab(g, X, Y, W0, B) {
      const list = [...WILD, 'mudgeon'], n = WILD.filter(k => S.caught[k]).length; text(g, `Wild friends: ${n} of 5`, X, Y + 2, dark); const cw = Math.floor((W0 - 4) / 2), ch = Math.min(58, Math.floor((B - Y - 74) / 3) - 3);
      list.forEach((k, i) => { const seen = S.seen[k], xx = X + (i % 2) * (cw + 4), yy = Y + 14 + (i >> 1) * (ch + 3), sel = i === pick; slab(g, xx, yy, cw, ch, sel ? '#c8894a' : '#dcc498', 2); slab(g, xx + 1, yy + 1, cw - 2, ch - 2, sel ? '#ffedc0' : '#efdcb4', 2); g.save(); g.beginPath(); g.rect(xx + 1, yy + 1, cw - 2, ch - 13); g.clip(); const s = kinSprite(k, { size: k === 'mudgeon' ? 0.5 : 0.74, frame: seen && sel ? Math.floor(t * 7) % 8 : 0, tint: seen ? null : { k: 'd', c: [150, 120, 86], t: 1 } }); g.drawImage(s.img, Math.round(xx + cw / 2 - s.ax), Math.round(yy + ch - 14 - s.ay)); g.restore(); text(g, seen ? KIN[k].name : '???', xx + cw / 2, yy + ch - 11, S.caught[k] ? '#2f7a4c' : dark, { align: 0.5 }); a.area('fd' + i, xx, yy, cw, ch, () => { pick = i; sfx('tap'); }); });
      const k = list[pick], yy = B - 54; g.fillStyle = '#cfae7c'; g.fillRect(X, yy - 4, W0, 1); if (S.seen[k]) wrap(`${KIN[k].note} ${KIN[k].way}. ${KIN[k].style}.`, W0).slice(0, 5).forEach((l, i) => text(g, l, X, yy + i * 10, dark)); else text(g, { sluggage: 'Somewhere slow, near the start.', kettlecraw: 'Something whistles by the water.', spokehog: 'A light on the bike path.', pinecrank: 'Shouting in the firs.', fogget: 'Lost in the Fog Dell.', mudgeon: 'Something big, under a bridge.' }[k], X, yy, dark);
    }
    function optsTab(g, X, Y, W0, B) {
      const rows = [[a.set.mute ? 'Sound is off' : 'Sound is on', 'teal', () => a.setOpt('mute', !a.set.mute)]]; if (a.env.canFull && a.env.isFull()) rows.push(['Leave full screen', 'teal', () => a.env.toggleFull()]);
      rows.push(['Save now', 'gold', () => a.store(false)], ['How to play', 'cream', () => { close(); a.say('How to play', ['Drag on the left to walk. The big button talks and looks at things.', 'Walk up to a wild monster to start a fight. Bus stops heal everyone.', 'In a fight: tap a blue square to move, then pick an attack. Attacks that say rests need a turn or two before you can use them again.', 'When a wild one is nearly worn out, throw a river stone to bring it along. You can carry three friends.', 'Tap the smiley to show an emote over your head.', 'The game saves by itself every minute and a half and after big moments. For now the save stays on this phone.']); }], ['Back to the title', 'slate', () => { a.store(); close(); a.go('title', null, 'dark'); }]);
      const bh = Math.min(32, Math.floor((B - Y - 40) / rows.length) - 5); rows.forEach(([l, c, f], i) => a.button('op' + i, X, Y + i * (bh + 5), W0, bh, { label: l, color: c }, f)); wrap(a.env.standalone ? '' : a.env.ios ? 'For full screen: tap Share, then Add to Home Screen, and open it from there. The save there is a separate one.' : 'For the best full screen, add this page to your Home Screen and open it from there.', W0).forEach((l, i) => text(g, l, X, Y + rows.length * (bh + 5) + 4 + i * 10, mid));
    }
  } };
}

// --- the map: closed until you ask for it ---
const MAPC = { '.': '#5f9a52', ',': '#4c8a50', f: '#3f6638', '-': '#cba678', '=': '#8a8f98', b: '#b87a5c', '#': '#a8744a', '~': '#3f8aa8' }; let mapImg = null;
export function openMap(a) {
  let t = 0; const S = a.state, close = () => { a.over = null; }; if (!mapImg) { mapImg = makeCanvas(W.MW * 4, W.MH * 4); const q = mapImg.getContext('2d'); for (let y = 0; y < W.MH; y++) for (let x = 0; x < W.MW; x++) { q.fillStyle = MAPC[W.at(x, y)]; q.fillRect(x * 4, y * 4, 4, 4); if (hash(x, y, 3) > 0.7) { q.fillStyle = 'rgba(255,255,255,.08)'; q.fillRect(x * 4 + 1, y * 4 + 1, 2, 1); } } for (const o of W.things) { const x = Math.round(o.x / 6), y = Math.round(o.y / 6); if (o.tree) { q.fillStyle = '#24482c'; q.fillRect(x - 1, y - 3, 3, 3); q.fillStyle = '#386a3c'; q.fillRect(x, y - 4, 1, 3); } else if (o.s.h > 70 && o.s.w > 90 && !o.over) { q.fillStyle = '#3a2620'; q.fillRect(x - 8, y - 9, 16, 9); q.fillStyle = '#a85c48'; q.fillRect(x - 7, y - 8, 14, 4); q.fillStyle = '#eedcb4'; q.fillRect(x - 7, y - 4, 14, 3); } } }
  sfx('tap');
  a.over = { close, draw(g, dt) {
    t += dt; shade(g, a, 0.7); const y0 = a.safeT + 5, H = a.H - a.safeB - y0 - 6, k = Math.min((H - 44) / (W.MH * 4), 1.15), mw = Math.round(W.MW * 4 * k), mh = Math.round(W.MH * 4 * k), bw = Math.min(a.W - 10, mw + 100), x0 = Math.round((a.W - bw) / 2); box(g, x0, y0, bw, H); const X = x0 + 9, Y = y0 + 30; text(g, 'Map', x0 + 12, y0 + 11, '#3a2a20', { size: 2 }); a.button('mclose', x0 + bw - 36, y0 + 5, 28, 22, { icon: 'x', color: 'red' }, () => { sfx('back'); close(); });
    g.fillStyle = INK; g.fillRect(X - 1, Y - 1, mw + 2, mh + 2); g.drawImage(mapImg, X, Y, mw, mh); const P = (x, y) => [X + x / T * 4 * k, Y + y / T * 4 * k];
    for (const p of W.PLACES) { const yy = Y + (p.y0 + p.y1) / 2 * 4 * k, L = wrap(p.name, bw - mw - 24); L.forEach((l, i) => text(g, l, X + mw + 7, yy - L.length * 5 + i * 10, '#3a2a20')); g.fillStyle = '#c8a26a'; g.fillRect(X + mw + 1, Math.round(Y + p.y0 * 4 * k), bw - mw - 20, 1); }
    for (const s of [W.SHELTER, W.STOP2, W.STOP3]) { const [x, y] = P(s.x, s.y); g.fillStyle = INK; g.fillRect(x - 4, y - 6, 8, 6); g.fillStyle = '#3cb4b0'; g.fillRect(x - 3, y - 5, 6, 4); }
    const go = !S.flags.umbrella ? W.people[0] : !S.flags.starter ? W.SHELTER : !S.flags.bridge ? W.BOSS : !S.flags.bell ? W.people.find(p => p.id === 'odell') : null; if (go) { const [x, y] = P(go.x, go.y), b = Math.round(Math.sin(t * 5) * 1.5); text(g, '!', x, y - 20 + b, GOLD, { align: 0.5, outline: INK, size: 2 }); }
    const [x, y] = P(S.x, S.y); if (t % 0.8 < 0.56) { g.fillStyle = INK; g.fillRect(x - 3, y - 6, 6, 7); g.fillStyle = '#f8cc38'; g.fillRect(x - 2, y - 5, 4, 5); } text(g, 'You', X + mw + 19, Y + mh - 9, '#3a2a20'); g.fillStyle = INK; g.fillRect(X + mw + 8, Y + mh - 9, 6, 7); g.fillStyle = '#f8cc38'; g.fillRect(X + mw + 9, Y + mh - 8, 4, 5); const q = a.together?.visible(); if (q) { const [px, py] = P(q.x, q.y); if (t % 0.8 < 0.56) { g.fillStyle = INK; g.fillRect(px - 3, py - 6, 6, 7); g.fillStyle = '#5cc4bc'; g.fillRect(px - 2, py - 5, 4, 5); } text(g, a.together.name, X + mw + 19, Y + mh - 21, '#3a2a20'); g.fillStyle = INK; g.fillRect(X + mw + 8, Y + mh - 21, 6, 7); g.fillStyle = '#5cc4bc'; g.fillRect(X + mw + 9, Y + mh - 20, 4, 5); }
    a.area('manyw', X, Y, mw, mh, close); if (q) a.button('goto', X + mw + 5, Y + mh - 56, bw - mw - 20, 28, { label: 'Go there', color: 'gold', main: 1 }, () => a.together.go(a.together.o.free));
  } };
}

export function openEnding(a) {
  let t = 0; const S = a.state, close = () => { a.over = null; a.store(); };
  a.over = { close, draw(g, dt) {
    t += dt; shade(g, a, 0.45); const w = a.W, x = 8, h = 268, y = Math.round((a.H - h) / 2); box(g, x, y, w - 16, h); text(g, 'The rain stopped.', w / 2, y + 14, '#2f7a4c', { align: 0.5, size: 2 }); text(g, 'That\'s the end of this sample.', w / 2, y + 36, '#3a2a20', { align: 0.5 });
    const all = [...S.team, ...S.box].slice(0, 4), st = Math.min(58, (w - 60) / Math.max(1, all.length)); all.forEach((m, i) => { const s = kinSprite(m.kind, { frame: Math.floor(t * 7 + i * 3) % 8, size: 0.95 }); g.drawImage(s.img, Math.round(w / 2 + (i - (all.length - 1) / 2) * st - s.ax), Math.round(y + 112 - s.ay - Math.abs(Math.sin(t * 5 + i)) * 4)); });
    const min = Math.floor(S.time / 60), rows = [['Time', `${min} min ${Math.floor(S.time % 60)} s`], ['Fights', S.fights], ['Wild friends', `${WILD.filter(k => S.caught[k]).length} of 5`], ['Best level', Math.max(...S.team.map(m => m.level))]]; rows.forEach(([l, v], i) => { text(g, l, x + 26, y + 124 + i * 13, '#8a6c4c'); text(g, v, w - x - 26, y + 124 + i * 13, '#3a2a20', { align: 1 }); });
    wrap('Everything here can change: the world, the monsters, the look, the music. What should stay, and what should go?', w - 50).forEach((l, i) => text(g, l, w / 2, y + 184 + i * 11, '#3a2a20', { align: 0.5 })); a.button('endgo', x + 20, y + h - 42, w - 56, 32, { label: 'Keep exploring', color: 'gold', main: 1 }, close);
  } };
}
export function askLeave(a, leave) { if (a.over?.leave) return; const back = a.over; let shown = 0; a.over = { leave: 1, close: () => { a.over = back; }, draw(g) { shown++; shade(g, a, 0.6); const w = a.W, h = 118, y = Math.round((a.H - h) / 2); box(g, 14, y, w - 28, h); text(g, 'Leave the game?', w / 2, y + 14, '#3a2a20', { align: 0.5, size: 1 }); text(g, a.state ? 'Your game is saved.' : '', w / 2, y + 28, '#8a6c4c', { align: 0.5 }); a.button('stay', 28, y + 44, w - 56, 28, { label: 'Keep playing', color: 'gold', main: 1 }, () => { a.over = back; }); a.button('leave', 28, y + 78, w - 56, 26, { label: 'Leave', color: 'slate' }, () => { a.store(); leave(); }); } }; }
