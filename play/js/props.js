// People, trees, houses and other things that stand around in the world.
import { Pix, paint, ramp, hex, mix, hash, noise, dither, clamp, E, C, D, P } from './pix.js';
import { KIN_RAMPS as K } from './kinart.js';
import { G, tex } from './ground.js';

export const COATS = {
  yellow: ramp('#5a3a0c', '#b07c14', '#dca41e', '#f8cc38', '#ffe676', '#fff8c4'),
  teal: ramp('#0e2f3a', '#17606c', '#218a92', '#3cb4b0', '#7ad8c8', '#c0f2e2'),
  plum: ramp('#2e1636', '#5c2c64', '#824488', '#aa66aa', '#cc92c8', '#eec8e6'),
  red: ramp('#3e1014', '#8a2424', '#b83a30', '#dc5c44', '#f28c6c', '#ffc4a4'),
  olive: ramp('#22280f', '#4a5420', '#6a7630', '#8c9846', '#b0b866', '#d6da96'),
  denim: ramp('#141e34', '#2a3e62', '#3e5a86', '#587aa8', '#80a0c8', '#b6cce4'),
};
const SKIN = [ramp('#4a2418', '#b0704c', '#d8966c', '#f0b88c', '#fcd6b0'), ramp('#2a140e', '#6a3e28', '#8c5838', '#aa744c', '#c89468'), ramp('#38201a', '#90583c', '#b67a54', '#d49c74', '#ecc09c')];
const HAIR = { brown: ramp('#22120c', '#46281a', '#68402a', '#8c5c3c'), grey: ramp('#3a3c44', '#7c8088', '#a4a8ac', '#ccd0d0', '#f0f0ec'), black: ramp('#0c0c14', '#1e1e2a', '#34344a', '#50506c'), rust: ramp('#3c150a', '#7c3214', '#ac5020', '#d47838', '#f0a464') };
const BOOT = ramp('#18141c', '#34303c', '#4e4a58', '#706c7a'), PANT = ramp('#161c2c', '#2c3850', '#40506e', '#5c6e8e');
const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const spr = (pix, ax, ay) => ({ img: pix.canvas(), w: pix.w, h: pix.h, ax, ay });

// look: { coat, skin, hair, hood, hat }. dir: down up left right. f: walking frame 0 to 3 (0 and 2 stand)
export function person(look, dir = 'down', f = 0) {
  return memo('p' + JSON.stringify(look) + dir + f, () => {
    const coat = COATS[look.coat], sk = SKIN[look.skin || 0], hr = HAIR[look.hair || 'brown'], o = [];
    const st = f === 1 ? 1 : f === 3 ? -1 : 0, bob = st ? 0.8 : 0, side = dir === 'left' || dir === 'right', back = dir === 'up';
    if (side) {
      o.push(C(PANT, 0, -6, 2.2, st * 2.8, -2.4, 1.9), E(BOOT, st * 2.8 - 0.8, -1.3, 2.7, 1.7), C(PANT, 0, -6, 2.2, -st * 2.8, -2.4, 1.9), E(BOOT, -st * 2.8 - 0.8, -1.3, 2.7, 1.7));
      if (look.pack) o.push(E(K.strap, 5, -11 - bob, 3, 4.2));
      o.push(C(coat, 0, -11.5 - bob, 4.4, 0.4, -7.4 - bob * 0.4, 5.2));
      o.push(C(coat, 0.6, -12.6 - bob, 2, 0.6 - st * 2.6, -7.4 - bob, 1.8), E(sk, 0.4 - st * 2.9, -6 - bob, 1.4, 1.3));
      const hy = -19 - bob;
      if (look.hood) { o.push(E(coat, 0.8, hy, 6.8, 6.8), E(sk, -2.4, hy + 0.8, 4.2, 4.7, { soft: 1 }), E(hr, -3, hy - 3.4, 3.2, 1.7, { soft: 1 })); }
      else { o.push(E(sk, -0.4, hy, 5.7, 5.8), E(hr, 1.6, hy - 1, 5.6, 5.8), E(hr, -1.6, hy - 4, 4.8, 2.6)); }
      o.push(D('#241822', -4, hy + 1, 0.75, 1.25));
      if (look.hat) hat(o, look, hy);
    } else {
      const a = st > 0 ? 1.2 : 0, b = st < 0 ? 1.2 : 0;
      o.push(C(PANT, -2.2, -6, 2.2, -2.3, -2.6 - a, 1.9), E(BOOT, -2.4, -1.3 - a, 2.3, 1.7), C(PANT, 2.2, -6, 2.2, 2.3, -2.6 - b, 1.9), E(BOOT, 2.4, -1.3 - b, 2.3, 1.7));
      o.push(C(coat, -4.2, -12.6 - bob, 2, -5.4, -7.4 - bob + st, 1.8), E(sk, -5.5, -6 - bob + st, 1.4, 1.3), C(coat, 4.2, -12.6 - bob, 2, 5.4, -7.4 - bob - st, 1.8), E(sk, 5.5, -6 - bob - st, 1.4, 1.3));
      o.push(C(coat, 0, -11.8 - bob, 4.8, 0, -7.4 - bob * 0.4, 5.7));
      if (!back) o.push(D(coat[1], 0, -7.4, 0.5, 4.4), D(coat[5] || coat[4], 1.4, -10 - bob, 0.6), D(coat[5] || coat[4], 1.4, -7 - bob, 0.6));
      if (back && look.pack) o.push(E(K.strap, 0, -10.4 - bob, 4.6, 4.6), C(K.strap, -2.6, -8 - bob, 1.1, 2.6, -8 - bob, 1.1, { up: 0.15 }));
      const hy = -19 - bob;
      if (look.hood) { o.push(E(coat, 0, hy, 7, 6.9)); if (!back) o.push(E(sk, 0, hy + 1, 5.2, 4.9, { soft: 1 }), E(hr, 0.4, hy - 2.7, 4.4, 1.9, { soft: 1 })); }
      else if (back) o.push(E(sk, 0, hy, 5.8, 5.8), E(hr, 0, hy - 0.6, 6.4, 6.3));
      else o.push(E(hr, 0, hy - 0.6, 6.6, 6.3), E(sk, 0, hy + 1, 5.3, 4.9, { soft: 1 }), E(hr, -1.4, hy - 3.2, 4.8, 2.1, { soft: 1 }));
      if (!back) { o.push(D('#241822', -2.1, hy + 1.1, 0.8, 1.3), D('#241822', 2.1, hy + 1.1, 0.8, 1.3), D('#ffffff', -2.4, hy + 0.6, 0.4), D('#ffffff', 1.8, hy + 0.6, 0.4)); if (look.beard) o.push(E(hr, 0, hy + 4.4, 3.9, 2.4)); }
      if (look.hat) hat(o, look, hy);
    }
    const p = paint(o, { w: 30, h: 38, ox: 15, oy: 35, flip: dir === 'right' });
    return spr(p, 15, 35);
  });
}
function hat(o, look, hy) {
  const r = COATS[look.hat];
  o.push(E(r, 0, hy - 2.6, 8.4, 2.2), E(r, 0, hy - 5, 5.4, 4, { cut: hy - 3 }));
}

export const fir = (size, seed) => memo(`fir${size}${seed}`, () => { // a tall fir: stacked skirts of branches, lit from the left
  const H = Math.round(64 * size), W = Math.round(36 * size) | 1, p = new Pix(W + 6, H + 8), cx = (W + 6) / 2, r = seed % 3 === 1 ? ramp('#122a2a', '#17403a', '#1f5746', '#2f7050', '#4c8c58', '#7cb068') : ramp('#10261e', '#173c2a', '#205234', '#30693c', '#4b8746', '#7aa858');
  for (let y = 0; y < 8 * size; y++) for (let x = -3 * size; x < 3 * size; x++) p.set(cx + x, H - 1 + y - 4 * size, K.wood[x < -1 ? 3 : x < 1 ? 2 : 1]);
  const tiers = Math.round(6 * size + 1), top = 3;
  for (let i = tiers - 1; i >= 0; i--) {
    const y0 = top + i * (H - 12 * size) / tiers - 2, th = (H - 12 * size) / tiers * 1.9, w0 = 1 + i * 0.9, w1 = 5 + (i + 1) / tiers * (W / 2 - 5);
    for (let y = 0; y < th; y++) {
      const u = y / th, half = w0 + (w1 - w0) * Math.pow(u, 0.85);
      for (let x = -Math.ceil(half); x <= half; x++) {
        const jag = (hash(Math.floor(x / 2) + 50, i, seed) * 0.5 + (Math.abs(x) % 4) / 8) * 0.34;
        if (u > 1 - jag * (0.5 + Math.abs(x) / half * 0.7) || Math.abs(x) > half - hash(y, i, seed + 2) * 2) continue;
        let v = 0.6 - (x / half) * 0.34 - u * 0.12 + (noise((x + 40) / 2.4, (y + i * 9) / 3.4, seed) - 0.5) * 0.7;
        if (u < 0.28) v -= 0.34 * (1 - u / 0.28) * (i ? 1 : 0);
        const n = clamp(Math.floor(v * 5 + 1 + dither(x + 100, y) * 0.8), 1, 5);
        p.set(Math.floor(cx + x), Math.floor(y0 + y), r[n]);
      }
    }
  }
  p.outline(r[0]);
  return spr(p, Math.round(cx), H + 1);
});
export const maple = seed => memo('maple' + seed, () => {
  const pal = [ramp('#4a1e10', '#8a3a14', '#bc5c1a', '#e08428', '#f4ac40', '#fcd474'), ramp('#1e3414', '#345a20', '#4e7c2a', '#6e9c36', '#98bc4c', '#c6dc78'), ramp('#54340c', '#92640e', '#c48e16', '#e8b62c', '#f8d65c', '#fff0a4')][seed % 3];
  const o = [C(K.wood, 0, -2, 3.6, 0, -20, 2.8), C(K.wood, 0, -14, 2, -9, -24, 1.4), C(K.wood, 0, -16, 2, 9, -26, 1.4), E(K.wood, -3, -1, 3, 1.6), E(K.wood, 3, -1, 3, 1.6)];
  const t = s => ({ g: 'leaf', soft: 1, tex: (x, y) => (noise(x / 2.2 + 50, y / 2 + 90, s) - 0.5) * 0.75 });
  for (const [x, y, r] of [[11, -25, 10], [-11, -24, 10], [0, -22, 11], [7, -36, 10], [-7, -36, 10.5], [0, -42, 9], [-15, -31, 7], [15, -32, 7], [0, -31, 12]]) o.push(E(pal, x + hash(x, seed) * 3 - 1.5, y, r, r * 0.86, { ...t(seed + x), up: (y + 30) * -0.006 }));
  return spr(paint(o, { w: 58, h: 62, ox: 29, oy: 58 }), 29, 58);
});
export const bush = (seed, berries) => memo('bush' + seed + !!berries, () => {
  const o = [], r = G.lush.slice(); r[0] = hex('#16301f');
  for (const [x, y, q] of [[6, -6, 6], [-6, -6, 6], [0, -10, 7], [0, -5, 7]]) o.push(E(r, x, y, q, q * 0.8, { g: 'b', soft: 1, tex: (a, b) => (noise(a / 1.8 + 30, b / 1.6 + 30, seed + x) - 0.5) * 0.8 }));
  if (berries) for (let i = 0; i < 7; i++) o.push(E(K.night, -9 + hash(i, seed) * 18, -13 + hash(seed, i) * 10, 1.4, 1.4, { up: 0.1 }));
  return spr(paint(o, { w: 28, h: 22, ox: 14, oy: 19 }), 14, 19);
});
export const fern = seed => memo('fern' + seed, () => {
  const p = new Pix(24, 18), r = K.fern;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * (0.08 + i / 6 * 0.84), L = 9 + hash(i, seed) * 3;
    for (let k = 0; k <= L; k++) {
      const x = 12 + Math.cos(a) * k, y = 15 + Math.sin(a) * k * 0.95 + (k * k) / 26, w = Math.max(0, 2.2 - Math.abs(k - L * 0.45) * 0.4);
      for (let q = -w; q <= w; q++) p.set(Math.round(x - Math.sin(a) * q), Math.round(y + Math.cos(a) * q * 0.7), r[clamp(3 + (q < 0 ? 1 : 0) - (i % 2) + (k > L * 0.6 ? 1 : 0), 1, 5)]);
    }
  }
  p.outline(r[0]);
  return spr(p, 12, 15);
});
export const rock = (seed, s = 1) => memo('rock' + seed + s, () => {
  const t = { tex: (x, y) => (noise(x / 3 + 20, y / 2.4 + 20, seed) - 0.5) * 0.35 }, o = [E(K.stone, 0, -6 * s, 10 * s, 7.4 * s, t), E(K.stone, -5 * s, -4 * s, 7 * s, 5 * s, { ...t, g: 0 }), E(K.stone, 6 * s, -3 * s, 5 * s, 4 * s, t)];
  if (seed % 2) o.push(E(K.moss, -2 * s, -11.6 * s, 6 * s, 2.4 * s, { tex: (x, y) => hash(x, y) * 0.3 - 0.15 }));
  return spr(paint(o, { w: Math.ceil(28 * s), h: Math.ceil(24 * s), ox: 14 * s, oy: 21 * s }), Math.round(14 * s), Math.round(21 * s));
});
export const stump = () => memo('stump', () => spr(paint([E(K.wood, 0, -2, 10, 4), C(K.wood, 0, -3, 7, 0, -6, 7, { up: -0.1 }), E(K.wood, 0, -11, 7, 3.4, { up: 0.3 }), E(K.wood, 0, -11, 4, 1.8, { up: 0 }), E(K.moss, 5, -5, 3, 3)], { w: 26, h: 24, ox: 13, oy: 21 }), 13, 21));

const box = (p, x, y, w, h, r, v = 0.5, k = 0.4) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, r[clamp(Math.floor(v * (r.length - 1) + 1 + dither(x + i, y + j) * k), 1, r.length - 1)]); };
const PAL = {
  sage: ramp('#26362c', '#4c6654', '#64826a', '#7f9e80', '#a0bc98', '#c6d8b4'), cream: ramp('#54463a', '#a08c70', '#c4ae88', '#dccba4', '#efe3c2', '#fbf6e2'),
  rust: ramp('#3c1a14', '#7a3a28', '#9c5038', '#bc6c4c', '#d68e68', '#ecb48c'), blue: ramp('#1c2a40', '#3a5474', '#507092', '#6e90ae', '#94b2c8', '#c0d6e0'),
  roofA: ramp('#1e2028', '#363a46', '#4a505e', '#616876', '#7c8490', '#a0a8ac'), roofB: ramp('#2c1814', '#54302a', '#74463a', '#925e4c', '#b07c64', '#cca086'), roofC: ramp('#16262a', '#28464a', '#386062', '#4e7c78', '#6c9a90', '#98bcac'),
};
const glow = [ramp('#7a4a18', '#d89030', '#f4bc50', '#fcdc84', '#fff4c4')][0];
// A house seen from the front and a bit above. w, d in pixels; opts: wall, roof, door, sign, shop
export const house = o => memo('h' + JSON.stringify(o), () => {
  const w = o.w, wallH = o.wallH || 30, roofH = o.roofH || 38, p = new Pix(w + 14, wallH + roofH + 12), wall = PAL[o.wall], roof = PAL[o.roof], X = 7, Y = roofH + 4;
  box(p, X, Y, w, wallH, wall, 0.5);
  for (let j = 0; j < wallH; j++) for (let i = 0; i < w; i++) { // clapboards
    if (j % 5 === 4) p.set(X + i, Y + j, wall[1]); else if (j % 5 === 0) p.set(X + i, Y + j, wall[4]);
    if (j < 5) p.set(X + i, Y + j, wall[1]); if (i > w - 5) p.set(X + i, Y + j, wall[2]);
  }
  for (const q of [0, w - 3]) box(p, X + q, Y, 3, wallH, PAL.cream, 0.7);
  box(p, X, Y + wallH - 4, w, 4, K.stone, 0.4);
  const win = (x, y, ww = 13, hh = 13) => {
    box(p, x - 2, y - 2, ww + 4, hh + 4, PAL.cream, 0.75); for (let i = 0; i < ww + 4; i++) p.set(x - 2 + i, y + hh + 2, PAL.cream[1]);
    for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) p.set(x + i, y + j, glow[clamp(Math.floor(3.4 - j / hh * 1.6 + dither(i, j)), 1, 4)]);
    for (let j = 0; j < hh; j++) p.set(x + (ww >> 1), y + j, PAL.cream[2]); for (let i = 0; i < ww; i++) p.set(x + i, y + (hh >> 1), PAL.cream[2]);
    if (o.boxes) { box(p, x - 2, y + hh + 3, ww + 4, 3, K.wood, 0.5); for (let i = 0; i < ww + 4; i += 2) p.set(x - 2 + i, y + hh + 2, hex(['#e8607c', '#f4d050', '#f0f0f0'][i % 3])); }
  };
  const dx = X + Math.round(w * (o.doorAt ?? 0.5)) - 7;
  box(p, dx - 2, Y + wallH - 24, 18, 24, PAL.cream, 0.7); box(p, dx, Y + wallH - 22, 14, 22, COATS[o.door], 0.45);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { p.set(dx + 2 + i, Y + wallH - 19 + j, glow[3]); p.set(dx + 8 + i, Y + wallH - 19 + j, glow[3]); }
  p.set(dx + 11, Y + wallH - 9, glow[4]); p.set(dx + 11, Y + wallH - 8, glow[1]);
  box(p, dx - 4, Y + wallH - 2, 22, 5, K.stone, 0.65);
  for (const f of o.wins || [0.2, 0.8]) win(X + Math.round(w * f) - 6, Y + 8);
  // roof
  for (let j = 0; j < roofH; j++) {
    const row = Math.floor(j / 5), inset = Math.max(0, Math.round((1 - j / roofH) * (o.hip ?? 10))) - 5;
    for (let i = inset; i < w - inset; i++) {
      const sx = Math.floor((i + (row & 1) * 4) / 8), fx = (i + (row & 1) * 4) % 8, fy = j % 5;
      let v = 0.42 + hash(sx, row, w) * 0.2 - j / roofH * 0.02 - (i / w) * 0.14 + (fy === 0 ? 0.2 : 0);
      if (fy === 4 || fx === 0) v = 0.12;
      let c = roof[clamp(Math.floor(v * 5 + 1 + dither(i + 9, j) * 0.4), 1, 5)];
      if (noise((i + w) / 9, j / 6, 61) > 0.7) c = K.moss[clamp(Math.floor(2 + hash(i, j) * 2.4), 1, 5)];
      if (j < 2) c = roof[5]; if (j > roofH - 3) c = roof[1];
      p.set(X + i, 4 + j, c);
    }
  }
  if (o.chimney) { const cx = X + Math.round(w * o.chimney); box(p, cx, 0, 9, 15, PAL.rust, 0.5); for (let j = 3; j < 15; j += 4) for (let i = 0; i < 9; i++) p.set(cx + i, j, PAL.rust[1]); box(p, cx - 1, 0, 11, 3, K.stone, 0.6); }
  if (o.awning) { const c = COATS[o.awning]; for (let i = -2; i < w + 2; i++) for (let j = 0; j < 9 + (Math.floor((i + 2) / 8) % 2 ? 0 : 1); j++) p.set(X + i, Y - 1 + j, Math.floor((i + 2) / 8) % 2 ? PAL.cream[j < 6 ? 4 : 3] : c[j < 6 ? 3 : 2]); }
  p.outline(hex('#1c1820'));
  return spr(p, Math.round((w + 14) / 2), wallH + roofH + 6);
});
export const shelter = () => memo('shelter', () => { // the bus shelter
  const p = new Pix(82, 58);
  box(p, 6, 14, 70, 34, PAL.blue, 0.24); for (let j = 16; j < 44; j++) for (let i = 9; i < 73; i++) { const v = 0.3 + (((i + j) % 23) < 5 ? 0.2 : 0) + (((i + j) % 23) === 8 ? 0.2 : 0); p.set(i, j, PAL.blue[clamp(Math.floor(v * 5 + 1), 1, 5)]); }
  for (const x of [6, 29, 52, 73]) box(p, x, 12, 3, 42, K.steel, 0.5);
  box(p, 12, 38, 58, 4, K.wood, 0.7); box(p, 12, 42, 58, 2, K.wood, 0.3); box(p, 16, 44, 3, 8, K.steel, 0.3); box(p, 62, 44, 3, 8, K.steel, 0.3);
  for (let j = 0; j < 13; j++) for (let i = 0; i < 80; i++) { const c = COATS.teal[clamp(Math.floor(3.6 - j / 5 + (i % 8 === 0 ? -1 : 0) + dither(i, j) * 0.4), 1, 5)]; p.set(1 + i, 2 + j, noise(i / 7, j / 4, 9) > 0.72 && j < 9 ? K.moss[3] : c); }
  for (let i = 0; i < 80; i++) p.set(1 + i, 14, COATS.teal[1]);
  p.outline(hex('#14202a'));
  return spr(p, 41, 53);
});
export const lamp = on => memo('lamp' + on, () => { const p = new Pix(16, 52); box(p, 7, 14, 3, 36, K.steel, 0.3); box(p, 5, 46, 7, 4, K.steel, 0.25); box(p, 3, 12, 11, 2, K.steel, 0.3); for (let j = 0; j < 8; j++) for (let i = 0; i < 7; i++) p.set(5 + i, 4 + j, glow[on ? (i > 1 && i < 5 ? 4 : 3) : 1]); box(p, 4, 2, 9, 2, K.steel, 0.35); p.outline(hex('#14161e')); return spr(p, 8, 49); });
export const sign = () => memo('sign', () => { const p = new Pix(24, 24); box(p, 10, 12, 4, 11, K.wood, 0.4); box(p, 2, 3, 20, 11, K.wood, 0.65); for (const y of [6, 9]) for (let i = 5; i < 19; i++) if ((i * y) % 5) p.set(i, y, K.wood[1]); p.outline(K.wood[0]); return spr(p, 12, 22); });
export const fence = () => memo('fence', () => { const p = new Pix(26, 20); for (const y of [7, 12]) box(p, 0, y, 26, 2, PAL.cream, 0.5); for (const x of [2, 8, 14, 20]) { box(p, x, 4, 4, 14, PAL.cream, 0.72); p.set(x, 4, PAL.cream[1]); p.set(x + 3, 4, PAL.cream[1]); } p.outline(PAL.cream[0]); return spr(p, 13, 18); });
export const mailbox = () => memo('mail', () => { const p = new Pix(16, 24); box(p, 7, 12, 3, 10, K.wood, 0.4); box(p, 3, 4, 11, 8, COATS.denim, 0.55); box(p, 3, 4, 11, 2, COATS.denim, 0.85); box(p, 13, 2, 1, 5, COATS.red, 0.6); p.outline(COATS.denim[0]); return spr(p, 8, 21); });
export const bench = () => memo('bench', () => { const p = new Pix(34, 20); box(p, 3, 2, 28, 5, K.wood, 0.6); box(p, 3, 9, 28, 4, K.wood, 0.75); box(p, 5, 7, 2, 11, K.steel, 0.3); box(p, 27, 7, 2, 11, K.steel, 0.3); p.outline(K.wood[0]); return spr(p, 17, 18); });
export const bike = c => memo('bike' + c, () => { const p = new Pix(36, 26), r = COATS[c]; for (const cx of [8, 27]) { for (let a = 0; a < 40; a++) p.set(Math.round(cx + Math.cos(a / 40 * 6.283) * 6.5), Math.round(17 + Math.sin(a / 40 * 6.283) * 6.5), K.tire[2]); for (let a = 0; a < 6; a++) p.line(cx, 17, Math.round(cx + Math.cos(a * 1.047) * 5), Math.round(17 + Math.sin(a * 1.047) * 5), K.steel[3], 150); } for (const [a, b, d, e] of [[8, 17, 14, 8], [14, 8, 25, 8], [25, 8, 17, 17], [17, 17, 14, 8], [17, 17, 8, 17], [25, 8, 27, 17], [25, 8, 24, 4], [14, 8, 13, 5]]) { p.line(a, b, d, e, r[3]); p.line(a, b + 1, d, e + 1, r[2]); } box(p, 10, 3, 7, 2, K.strap, 0.4); box(p, 21, 3, 6, 2, K.steel, 0.3); return spr(p, 18, 24); });
export const stall = c => memo('stall' + c, () => { const p = new Pix(54, 50), r = COATS[c]; for (const x of [5, 46]) box(p, x, 14, 3, 33, K.wood, 0.4); box(p, 4, 30, 46, 6, K.wood, 0.75); box(p, 4, 36, 46, 10, K.wood, 0.45); for (let i = 7; i < 47; i += 5) { const k = ['#e0553a', '#f4c848', '#8cc04c', '#8876c0'][(i / 5 | 0) % 4], q = hex(k); for (const [a, b] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [1, -1], [3, 1]]) p.set(i + a, 28 + b, a === 0 ? mix(q, [255, 255, 255], 0.35) : q); } for (let j = 0; j < 15; j++) for (let i = 0; i < 50; i++) { const s = Math.floor(i / 7) % 2; if (j > 11 && (i % 7 === 0 || i % 7 === 6) && j > 12) continue; p.set(2 + i, 2 + j, (s ? PAL.cream : r)[clamp(4 - Math.floor(j / 5), 1, 5)]); } p.outline(hex('#221a18')); return spr(p, 27, 46); });
export const statue = () => memo('statue', () => { // the town slug, in stone
  const s = K.stone, o = [E(s, 0, -4, 19, 6), E(s, 0, -8, 17, 4, { up: 0.1 }), C(s, 12, -15, 4.4, -8, -15, 5), C(s, 12, -14, 4, 20, -12, 1.4), C(s, -8, -15, 5, -13, -25, 4.6), C(s, -11, -27, 1.4, -8, -35, 1.2), C(s, -15, -27, 1.4, -18, -35, 1.2), E(s, -8, -36, 2, 2), E(s, -18, -36, 2, 2), E(K.moss, 6, -19.6, 7, 2, { tex: (x, y) => hash(x, y) * 0.3 - 0.15 }), D('#2c2c34', -16.4, -22, 1.6, 0.6), P(K.metal, [[-18, -30], [-18.6, -35], [-15.4, -32.6], [-13, -36.6], [-10.6, -32.6], [-7.6, -35], [-8, -30]], 0.7)];
  return spr(paint(o, { w: 50, h: 46, ox: 25, oy: 43 }), 25, 43);
});
export const belltower = () => memo('bell', () => { const p = new Pix(64, 104), w = PAL.cream;
  box(p, 14, 40, 36, 58, w, 0.55); for (let j = 40; j < 98; j++) for (let i = 14; i < 50; i++) { if ((j - 40) % 6 === 5) p.set(i, j, w[2]); if (i > 45) p.set(i, j, w[2]); }
  box(p, 10, 96, 44, 5, K.stone, 0.5); box(p, 25, 78, 14, 20, COATS.teal, 0.4); box(p, 23, 76, 18, 2, w, 0.95); box(p, 27, 54, 10, 12, glow, 0.6); for (let j = 54; j < 66; j++) p.set(32, j, w[3]);
  box(p, 12, 36, 40, 4, w, 0.95); box(p, 16, 20, 4, 16, w, 0.8); box(p, 44, 20, 4, 16, w, 0.5); box(p, 20, 20, 24, 16, PAL.blue, 0.05);
  for (let j = 0; j < 20; j++) { const h = 3 + j * 1.15; for (let i = -h; i < h; i++) p.set(32 + i, 1 + j, PAL.roofC[clamp(Math.floor(4 - (i + h) / (2 * h) * 2.4 + (j % 4 === 3 ? -1.2 : 0) + dither(i + 60, j) * 0.4), 1, 5)]); }
  p.outline(hex('#1c1820')); return spr(p, 32, 99); });
export const bell = () => memo('bellb', () => spr(paint([E(K.metal, 0, -8, 3, 3), C(K.metal, 0, -8, 3.4, 0, -4, 5), E(K.metal, 0, -1.4, 7, 1.8)], { w: 20, h: 16, ox: 10, oy: 13 }), 10, 2));
export const portal = () => memo('portal', () => { // the end of the covered bridge: you walk through the opening
  const p = new Pix(140, 84), r = COATS.red; const L = 18, R = 122;
  for (let j = 0; j < 40; j++) { const h = 16 + j * 1.35; for (let i = -h; i < h; i++) { const x = 70 + i, y = 2 + j; const v = 0.55 - i / 220 + ((x % 7) === 0 ? -0.35 : 0) + (noise(x / 4, y / 9, 7) - 0.5) * 0.24; p.set(Math.round(x), y, r[clamp(Math.floor(v * 5 + 1 + dither(x, y) * 0.4), 1, 5)]); } }
  for (let j = 0; j < 40; j++) { const h = 16 + j * 1.35; for (let q = 0; q < 5; q++) { p.set(Math.round(70 - h + q), 2 + j, PAL.roofA[4 - (q > 2 ? 2 : 0)]); p.set(Math.round(70 + h - q), 2 + j, PAL.roofA[3 - (q > 2 ? 2 : 0)]); } }
  box(p, L - 8, 42, R - L + 16, 6, PAL.cream, 0.8); box(p, L, 48, 12, 32, r, 0.45); box(p, R - 12, 48, 12, 32, r, 0.3); box(p, L + 12, 48, 3, 32, PAL.cream, 0.8); box(p, R - 15, 48, 3, 32, PAL.cream, 0.6);
  for (let i = 0; i < 14; i++) for (let k = 0; k < 14 - i; k++) { p.set(L + 15 + i, 48 + k, PAL.cream[4]); p.set(R - 16 - i, 48 + k, PAL.cream[3]); }
  box(p, 54, 22, 32, 10, PAL.cream, 0.7); for (let i = 58; i < 82; i++) if (hash(i, 3) > 0.35) { p.set(i, 26, r[1]); if (hash(i, 9) > 0.4) p.set(i, 28, r[1]); }
  p.outline(hex('#241016')); return spr(p, 70, 80); });
export const rail = () => memo('rail', () => { const p = new Pix(10, 34); box(p, 2, 4, 6, 28, COATS.red, 0.35); box(p, 1, 2, 8, 3, PAL.cream, 0.7); p.outline(hex('#241016')); return spr(p, 5, 32); });
export const flower = k => memo('fl' + k, () => { const p = new Pix(8, 9), c = hex(['#f4d050', '#f08ca8', '#f4f4ec', '#9c84e0'][k % 4]); p.set(4, 5, G.lush[3]); p.set(4, 6, G.lush[2]); p.set(4, 7, G.lush[2]); p.set(3, 6, G.lush[4]); for (const [x, y] of [[4, 2], [3, 3], [5, 3], [4, 4]]) p.set(x, y, c); p.set(4, 3, hex('#fff2a0')); return spr(p, 4, 8); });
export const reeds = s => memo('reed' + s, () => { const p = new Pix(16, 24); for (let i = 0; i < 6; i++) { const x = 2 + i * 2.2, h = 10 + hash(i, s) * 9, b = (hash(s, i) - 0.5) * 5; for (let k = 0; k < h; k++) p.set(Math.round(x + b * (k / h) ** 2), 22 - k, K.fern[clamp(2 + Math.floor(k / h * 3), 1, 5)]); if (i % 2) for (let k = 0; k < 5; k++) p.set(Math.round(x + b), Math.round(22 - h - k + 2), K.wood[k ? 2 : 3]); } p.outline(hex('#14301c')); return spr(p, 8, 22); });
export const dock = () => memo('dock', () => { const p = new Pix(48, 74); for (let j = 0; j < 72; j++) for (let i = 0; i < 48; i++) p.set(i, j, tex('plank', i + 300, j + 600)); for (const x of [0, 43]) for (const y of [0, 34, 66]) box(p, x, y, 5, 7, K.wood, 0.7); return spr(p, 24, 72); });
