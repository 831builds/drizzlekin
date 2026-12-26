// Everything that stands around in Unit 7 and on The Block: furniture, junk, fronts, vehicles, trees.
// Every maker returns a cached sprite { img, w, h, ax, ay }; ax, ay is the point that stands on the ground.
import { Pix, paint, ramp, hex, mix, hash, noise, dither, clamp, E, C, D, P } from './pix.js';
import { KIN_RAMPS as K } from './kinart.js';

export const S = {
  cream: ramp('#4a3a2c', '#9c8462', '#c2a87c', '#dcc79c', '#efe0bc', '#fcf5de'),
  white: ramp('#343844', '#8b8f96', '#b4b7b6', '#d4d5ce', '#ebeae0', '#fffdf4'),
  mint: ramp('#1c3a38', '#4a7a70', '#6b9c8c', '#8fbda6', '#b6d9c0', '#def2dc'),
  teal: ramp('#0f2c36', '#1d5462', '#2d7680', '#46999a', '#76bdb2', '#b6e2d0'),
  sofa: ramp('#241c30', '#4b3a52', '#6a5068', '#8a6a7a', '#ab8a8e', '#ccb0a6'),
  mustard: ramp('#43280c', '#8a5a18', '#b57e24', '#d8a338', '#f0c65c', '#fde79c'),
  rust: ramp('#36160f', '#74301e', '#9c4a2a', '#c0673a', '#dd8d58', '#f4ba88'),
  red: ramp('#3a0f16', '#84242a', '#b23a34', '#d85c46', '#f08a68', '#ffc2a0'),
  pink: ramp('#40182c', '#92425e', '#bc6278', '#dc8894', '#f2b0b0', '#ffd8cc'),
  blue: ramp('#141f3a', '#2c4470', '#436494', '#6488b4', '#90b0d0', '#c6dcea'),
  olive: ramp('#20260f', '#475222', '#677434', '#88954a', '#adb76a', '#d6da9c'),
  green: ramp('#12291f', '#23503a', '#346f4a', '#4c8f58', '#78b070', '#b0d494'),
  leaf: ramp('#1d3a1a', '#315c24', '#48802e', '#689f38', '#94c04c', '#cade74'),
  leaf2: ramp('#24350f', '#48641c', '#6b8826', '#92ab36', '#bccb54', '#e6e68a'),
  dry: ramp('#3a2a14', '#6e5426', '#957638', '#ba9a50', '#d8bf78', '#efdda6'),
  brick: ramp('#33161a', '#6c3230', '#8c463a', '#aa5e48', '#c67e5e', '#e2a57e'),
  mortar: ramp('#4a3230', '#7c5a50', '#a08070', '#bda08a', '#d2b8a0', '#e4d0b8'),
  stone: ramp('#2e2c36', '#57555e', '#7b7a7e', '#9e9c98', '#c0bdb2', '#e2ded0'),
  tar: ramp('#1c1c28', '#32323f', '#454653', '#5a5c67', '#74777d', '#969894'),
  card: ramp('#3c2614', '#7e5630', '#a27444', '#c2945c', '#dab27c', '#eed0a2'),
  wood: ramp('#2a180f', '#54331d', '#7a4e2c', '#a06e40', '#c4935a', '#e2b981'),
  dark: ramp('#0e0d16', '#1c1b28', '#2a2a3a', '#3c3d50', '#55586c', '#7a7e90'),
  steel: ramp('#1f2530', '#475060', '#6e7888', '#98a2ae', '#c2cad0', '#eef2f0'),
  tire: ramp('#121218', '#22222b', '#32333e', '#474954', '#62656e', '#868a8e'),
  bag: ramp('#0d0e18', '#1b1d2b', '#292d40', '#3e445c', '#626a84', '#9aa4b8'),
  gold: ramp('#4a2e0a', '#a8701a', '#dca030', '#f8cc50', '#ffe88c', '#fffbd0'),
  glow: ramp('#7a4a18', '#d08a30', '#f0b44c', '#fbd880', '#fff2c0', '#fffce8'),
  orange: ramp('#421c08', '#a4480f', '#d8681a', '#f58c30', '#ffb35c', '#ffdca0'),
  ooze: ramp('#184a1c', '#3a9430', '#66c83c', '#9cec58', '#d0ff90', '#f6ffd8'),
  purple: ramp('#24143c', '#4c2c70', '#6d4696', '#9268b8', '#b892d4', '#dec4ec'),
  glass: ramp('#16283a', '#264a60', '#3a6a7e', '#5a909c', '#8cbcba', '#d4eedc'),
};
const SKINS = ramp('#4a2418', '#b0704c', '#d8966c', '#f0b88c', '#fcd6b0');
const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const spr = (p, ax, ay) => ({ img: p.canvas(), w: p.w, h: p.h, ax, ay });

// --- little drawing tools ---
export const at = (r, v, x, y, k = 0.5) => r[clamp(Math.floor(v * (r.length - 1) + 1 + dither(x, y) * k), 1, r.length - 1)];
export const box = (p, x, y, w, h, r, v = 0.5, k = 0.4) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, at(r, v, x + i, y + j, k)); };
export const grad = (p, x, y, w, h, r, v0, v1, k = 0.7) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, at(r, v0 + (v1 - v0) * j / Math.max(1, h - 1) - i / w * 0.08, x + i, y + j, k)); };
export const slab = (p, x, y, w, h, r, v = 0.5) => { // a flat panel with a lit top left edge and a dark bottom right one
  grad(p, x, y, w, h, r, v + 0.06, v - 0.1, 0.6);
  for (let i = 0; i < w; i++) { p.set(x + i, y, at(r, v + 0.3, x, y, 0)); p.set(x + i, y + h - 1, at(r, v - 0.3, x, y, 0)); }
  for (let j = 1; j < h - 1; j++) { p.set(x, y + j, at(r, v + 0.16, x, y, 0)); p.set(x + w - 1, y + j, at(r, v - 0.24, x, y, 0)); }
};
export const cube = (p, x, y, w, d, h, r, v = 0.5) => { // seen from the front and a bit above: top face d deep, front face h tall
  for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, at(r, v + 0.3 - i / w * 0.1, x + i, y + j, 0.5));
  for (let i = 0; i < w; i++) p.set(x + i, y, at(r, v + 0.42, 0, 0, 0));
  slab(p, x, y + d, w, h, r, v);
};
export const disc = (p, cx, cy, rx, ry, f) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; if (u * u + v * v <= 1) { const c = typeof f === 'function' ? f(u, v, x, y) : f; if (c) p.set(x, y, c); } } };
export const poly = (p, q, f) => {
  const ys = q.map(a => a[1]), xs = q.map(a => a[0]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys)), x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let r = false; const X = x + 0.5, Y = y + 0.5;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > Y) !== (q[j][1] > Y) && X < (q[j][0] - q[i][0]) * (Y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) r = !r;
    if (r) { const c = typeof f === 'function' ? f((x - x0) / (x1 - x0 || 1), (y - y0) / (y1 - y0 || 1), x, y) : f; if (c) p.set(x, y, c); }
  }
};
const curve = (p, x0, y0, x1, y1, sag, c, w = 1, c2) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(sag) * 2, 1) * 1.5; for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag; for (let k = 0; k < w; k++) p.set(Math.round(x), Math.round(y) + k, k === w - 1 && c2 ? c2 : c); } };
const F5 = { A: '01110 10001 10001 11111 10001 10001 10001', C: '01111 10000 10000 10000 10000 10000 01111', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', U: '10001 10001 10001 10001 10001 10001 01110', B: '11110 10001 10001 11110 10001 10001 11110', '?': '01110 10001 00001 00110 00100 00000 00100', '.': '00000 00000 00000 00000 00000 01100 01100' };
const F3 = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '1000111011101011000110001', N: '10011101101110011001', O: '010101101101010', P: '110101110100100', Q: '010101101111011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101011', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '010101101101010', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 5: '111100110001110', 7: '111001010010010', 9: '010101011001010', '!': '010010010000010', '?': '110001010000010', '.': '000000000000010', '-': '000000111000000', '~': '000011110000000', "'": '010010000000000' };
export const big = (p, s, x, y, c, o = {}) => { // sign letters, 5 by 7 dots, a bit bold
  for (const ch of s) { if (ch !== ' ' && F5[ch]) F5[ch].split(' ').forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') for (let k = 0; k < (o.bold ? 2 : 1); k++) { if (o.sh) p.set(x + i + k + 1, y + j + 1 + Math.round((o.tilt || 0) * (x + i)), o.sh); } })); if (ch !== ' ' && F5[ch]) F5[ch].split(' ').forEach((row, j) => [...row].forEach((b, i) => { if (b === '1') for (let k = 0; k < (o.bold ? 2 : 1); k++) p.set(x + i + k, y + j + Math.round((o.tilt || 0) * (x + i)), typeof c === 'function' ? c(j) : c); })); x += ch === ' ' ? 4 : ch === '.' ? 5 : 6 + (o.gap ?? 1); }
};
export const tiny = (p, s, x, y, c) => { for (const ch of s) { const g = F3[ch], w = g ? g.length / 5 : 3; if (g) for (let i = 0; i < g.length; i++) if (g[i] === '1') p.set(x + i % w, y + Math.floor(i / w), c); x += w + 1; } };
const speck = (p, x, y, w, h, c, n, s, a = 255) => { for (let i = 0; i < n; i++) { const X = x + Math.floor(hash(i, s) * w), Y = y + Math.floor(hash(s, i) * h); if (p.has(X, Y)) p.set(X, Y, c, a); } };
const INK = hex('#1a1420'), PAPER = hex('#f6eed8'), WHITE = hex('#fffaf0');
const can = (p, x, y, c) => { const q = hex(c); p.rect(x, y, 3, 5, q); p.set(x, y + 1, mix(q, [255, 255, 255], 0.5)); p.set(x, y + 2, mix(q, [255, 255, 255], 0.35)); for (let j = 1; j < 5; j++) p.set(x + 2, y + j, mix(q, [20, 10, 40], 0.35)); p.rect(x, y, 3, 1, S.steel[4]); };
const pizzaBox = (p, x, y, w = 17, open = false, h = 3) => { // lid drawn as a flat square with a round stamp
  for (let j = 0; j < 9; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, at(S.white, 0.74 - i / w * 0.12, x + i, y + j, 0.5));
  for (let i = 0; i < w; i++) { p.set(x + i, y, S.white[5]); for (let j = 0; j < h; j++) p.set(x + i, y + 9 + j, at(S.card, 0.5, x + i, y + j, 0.3)); p.set(x + i, y + 9, S.card[1]); }
  if (open) { for (let j = 1; j < 8; j++) for (let i = 1; i < w - 1; i++) p.set(x + i, y + j, S.card[j < 2 ? 2 : 3]); poly(p, [[x + 3, y + 1], [x + 10, y + 2], [x + 6, y + 8]], (u, v) => v < 0.25 ? S.card[2] : S.gold[3]); p.set(x + 6, y + 4, S.red[3]); p.set(x + 7, y + 3, S.red[2]); p.set(x + 5, y + 3, S.red[3]); p.set(x + 12, y + 6, S.card[1]); p.set(x + 13, y + 5, S.card[1]); }
  else { disc(p, x + w / 2, y + 4.8, 4.4, 3, S.red[3]); disc(p, x + w / 2, y + 4.8, 2.6, 1.6, S.white[5]); }
};

// ================= INDOORS =================
export const couch = (kind = 'home') => memo('couch' + kind, () => {
  const curb = kind === 'curb', r = curb ? S.mustard : S.sofa, o = [];
  const cloth = curb
    ? (x, y) => { const a = Math.floor((x + 60) / 7), b = Math.floor((y + 60) / 6), h = hash(a, b, 3), u = (x + 60) - a * 7 - 3, v = (y + 60) - b * 6 - 3; return h > 0.45 && u * u + v * v < 3.2 ? 0.26 : hash(x | 0, y | 0) * 0.08 - 0.04; }
    : (x, y) => (Math.abs((x + 90) % 5) < 1 ? -0.13 : 0) + hash(x | 0, y | 0, 2) * 0.08 - 0.04;
  const t = { tex: cloth };
  for (const x of [-27, 27]) o.push(E(S.wood, x, -1.4, 2.6, 1.8));
  o.push(C(r, -23, -22, 7.5, 23, -21.4, 7.5, { ...t, g: 'b' }), C(r, -23, -16, 7, 23, -16, 7, { ...t, g: 'b', up: -0.12 }));
  o.push(C(r, -25, -6, 4.4, 25, -6, 4.4, { ...t, up: -0.2 }));
  if (curb) o.push(C(r, -18, -12.4, 5, -7, -11.8, 5, t), D(r[1], 6, -11, 9.5, 3.4), C(S.dark, -1, -11, 0.8, 12, -12.6, 0.8), C(r, 17, -13.6, 4.8, 22, -13.4, 4.6, t));
  else o.push(C(r, -20, -12.6, 5, -11, -12, 5, { ...t, up: 0.05 }), C(r, -4, -10.6, 5, 5, -10.6, 5, { ...t, up: 0.02 }), C(r, 12, -12, 5, 20, -12.6, 5, { ...t, up: 0.05 }));
  o.push(C(r, -30, -17, 4.8, -30, -5.4, 4.6, t), C(r, 30, -17, 4.8, 30, -5.4, 4.6, t));
  if (!curb) o.push(E(S.mustard, -21, -18, 5.4, 4.6, { a: 0.5, up: 0.04 }), E(S.white, 28.5, -20.6, 3, 1.8), E(S.white, 26.4, -19.6, 1.8, 1.4));
  else o.push(E(S.white, 4, -11, 2.6, 1.8), E(S.white, 8.4, -10.4, 2, 1.4));
  const p = paint(o, { w: 78, h: 44, ox: 39, oy: 40 });
  if (!curb) { // tape patches, crumbs
    for (const [x, y, w, h] of [[45, 28, 8, 4], [21, 15, 4, 7]]) { box(p, x, y, w, h, S.steel, 0.6); for (let i = 0; i < w; i++) p.set(x + i, y, S.steel[5]); }
    speck(p, 26, 26, 30, 5, S.gold[3], 7, 4);
  } else { // a "free" sign, taped on
    box(p, 46, 7, 21, 11, S.card, 0.85); for (let i = 0; i < 21; i++) p.set(46 + i, 18, S.card[1]); tiny(p, 'FREE', 49, 10, hex('#3a1c1c')); p.rect(55, 5, 4, 3, S.steel[4]);
  }
  return spr(p, 39, 40);
});
export const lump = () => memo('lump', () => { // someone asleep under a blanket. Same foot point as the couch, one pixel lower.
  const q = S.teal, t = { tex: (x, y) => ((Math.floor((x + 60) / 5) + Math.floor((y + 60) / 4)) % 2 ? 0.14 : -0.06) };
  const o = [E(K.wood, -17, -17, 4.6, 4.4), E(SKINS, -16.4, -15.4, 3.4, 3), C(q, -8, -16, 6.6, 6, -14.6, 6, t), C(q, 4, -14.6, 5.6, 16, -14, 4.6, t), C(q, -10, -11, 3.4, 15, -10, 3.4, { ...t, up: -0.16 }), E(S.white, 22, -14.6, 3.2, 2.6), E(S.white, 23.6, -17, 1.8, 2.6), E(SKINS, -9, -10, 1.8, 3)];
  return spr(paint(o, { w: 56, h: 34, ox: 28, oy: 30 }), 28, 30);
});
export const table = () => memo('table', () => {
  const p = new Pix(56, 40);
  for (const x of [6, 46]) { box(p, x, 26, 4, 11, S.wood, 0.1); }
  for (let j = 0; j < 14; j++) for (let i = 0; i < 50; i++) p.set(3 + i, 11 + j, at(S.wood, 0.4 + (noise(i / 9, j / 1.5, 4) - 0.5) * 0.34 - i / 50 * 0.1, i, j, 0.4));
  for (let i = 0; i < 50; i++) { p.set(3 + i, 11, S.wood[4]); p.set(3 + i, 25, S.wood[4]); p.set(3 + i, 26, S.wood[2]); p.set(3 + i, 27, S.wood[1]); }
  for (const [x, y] of [[28, 21], [40, 14]]) for (let a = 0; a < 16; a++) p.set(Math.round(x + Math.cos(a / 2.55) * 2.6), Math.round(y + Math.sin(a / 2.55) * 1.6), S.wood[2]); // mug rings
  pizzaBox(p, 6, 13, 18); pizzaBox(p, 7, 9, 17); pizzaBox(p, 5, 5, 17); pizzaBox(p, 32, 13, 18, true, 2);
  can(p, 26, 14, '#d84a3c'); can(p, 29, 11, '#3c9cb0'); can(p, 27, 20, '#e8b038'); p.rect(24, 24, 5, 1, S.dark[2]);
  p.rect(52, 20, 1, 1, INK);
  p.outline(S.wood[0]);
  return spr(p, 28, 37);
});
export const tv = (on = 1) => memo('tv' + on, () => {
  const p = new Pix(44, 60);
  // crate
  slab(p, 9, 42, 26, 15, S.orange, 0.5); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) p.rect(11 + i * 4, 44 + j * 4, 2, 2, S.orange[0]); for (let i = 0; i < 26; i++) p.set(9 + i, 42, S.orange[4]);
  // set
  cube(p, 5, 15, 34, 4, 24, S.wood, 0.42); for (let j = 0; j < 24; j++) for (let i = 0; i < 34; i++) if (noise(i / 11, (j + 3) / 1.8, 6) > 0.62) p.set(5 + i, 19 + j, S.wood[2]);
  box(p, 7, 21, 24, 19, S.dark, 0.2);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 21; i++) {
    if ((i === 0 || i === 20) && (j === 0 || j === 15)) continue;
    let c = at(S.teal, 0.62 - j / 40 + (i + j < 13 && i + j > 8 ? 0.22 : 0), i, j, 0.6); // a fishing show, badly tuned
    if (j > 9) c = at(S.blue, 0.5 + (hash(i, j) > 0.7 ? 0.2 : 0), i, j); if (Math.hypot(i - 14.5, j - 5) < 3) c = S.gold[4];
    if (i > 4 && i < 9 && j > 4 && j < 11) c = S.red[j < 6 ? 4 : 2]; if (i > 8 && i < 12 && j === 5 - (i - 9)) c = S.wood[1]; if (j % 3 === 2) c = mix(c, [10, 20, 40], 0.22); if (j === 12) c = mix(c, [255, 255, 255], 0.5);
    p.set(9 + i, 22 + j, on ? c : S.dark[i + j < 12 && i + j > 8 ? 4 : 2]);
  }
  for (const y of [23, 28]) { disc(p, 35, y + 1, 2, 2, S.gold[2]); p.set(35, y, S.gold[4]); } for (let j = 33; j < 39; j += 2) p.rect(33, j, 4, 1, S.wood[1]);
  p.line(20, 14, 9, 2, S.steel[4]); p.line(23, 14, 33, 3, S.steel[3]); disc(p, 9, 3, 2.6, 2, (u, v) => S.steel[v < 0 ? 5 : 3]); disc(p, 33.5, 3.5, 2, 2, S.steel[4]); disc(p, 21.5, 15, 4, 1.8, S.dark[3]);
  p.outline(INK);
  return spr(p, 22, 57);
});
export const fridge = () => memo('fridge', () => {
  const p = new Pix(34, 64), r = S.mint;
  cube(p, 3, 4, 28, 6, 49, r, 0.52);
  for (let j = 0; j < 49; j++) for (let i = 0; i < 28; i++) if (i > 21) p.set(3 + i, 10 + j, at(r, 0.36 - (i - 21) * 0.02, i, j, 0.6));
  p.rect(3, 25, 28, 1, r[1]); p.rect(3, 26, 28, 1, r[5]); p.rect(27, 14, 2, 8, S.steel[5]); p.rect(27, 29, 2, 13, S.steel[5]); p.rect(28, 15, 1, 8, r[0]); p.rect(28, 30, 1, 13, r[0]);
  disc(p, 14, 48, 7, 5, (u, v, x, y) => at(r, 0.4 + (u + v) * 0.26, x, y, 0.6)); p.line(9, 45, 12, 43, r[1]); // the dent
  for (const [x, y, c] of [[6, 13, '#e0503c'], [12, 12, '#f4c23c'], [17, 16, '#4a78c8'], [7, 19, '#8a58b0']]) { p.rect(x, y, 3, 3, hex(c)); p.set(x, y, WHITE); }
  p.rect(6, 29, 10, 12, PAPER); p.rect(16, 30, 1, 12, r[1]); for (let j = 0; j < 4; j++) p.rect(8, 32 + j * 2, 5 + (j % 2) * 2 - (j === 3 ? 4 : 0), 1, S.stone[2]); p.rect(10, 28, 3, 2, S.red[3]);
  p.rect(18, 31, 8, 8, hex('#bfe4f0')); p.set(21, 34, S.gold[3]); p.set(22, 34, S.gold[3]); p.rect(19, 37, 6, 1, S.leaf[3]); p.rect(20, 35, 4, 2, S.red[3]); p.set(21, 30, S.leaf[4]); // a kid-style drawing of the building
  speck(p, 3, 52, 28, 7, S.rust[3], 14, 3); box(p, 4, 59, 26, 2, S.dark, 0.1);
  can(p, 6, 2, '#5a8ac0'); p.rect(12, 1, 14, 5, S.card[4]); p.rect(12, 5, 14, 2, S.card[2]); p.rect(14, 2, 8, 1, S.red[3]); // cereal box, lying down
  p.outline(r[0]);
  return spr(p, 17, 61);
});
export const stove = () => memo('stove', () => {
  const p = new Pix(34, 52), r = S.white;
  slab(p, 3, 10, 28, 9, r, 0.5); for (let i = 0; i < 4; i++) { disc(p, 8 + i * 6, 14.5, 2, 2, S.dark[2]); p.set(7 + i * 6, 13, S.steel[5]); }
  for (let j = 0; j < 11; j++) for (let i = 0; i < 28; i++) p.set(3 + i, 19 + j, at(r, 0.74 - i / 70, i, j, 0.5));
  for (const [x, y] of [[10, 22], [24, 22], [10, 27], [24, 27]]) { disc(p, x, y, 4.6, 2.2, S.dark[2]); disc(p, x, y, 3, 1.3, S.dark[4]); disc(p, x, y, 1.6, 0.8, S.dark[1]); }
  slab(p, 3, 30, 28, 18, r, 0.46); p.rect(6, 32, 22, 1, S.steel[1]); p.rect(6, 31, 22, 1, S.steel[5]); box(p, 7, 35, 20, 9, S.dark, 0.25); for (let j = 0; j < 8; j++) p.set(10 + j, 43 - j, S.dark[4]); p.line(12, 43, 19, 36, S.dark[4]);
  p.rect(4, 48, 26, 1, S.dark[1]);
  // a pot that has been like that for a while
  p.line(15, 11, 21, 1, S.wood[4]); p.line(16, 11, 22, 1, S.wood[2]); p.rect(2, 16, 26 - 6, 2, S.dark[1]);
  slab(p, 4, 14, 16, 12, S.red, 0.55); for (let i = 0; i < 16; i++) p.set(4 + i, 25, S.red[1]); disc(p, 12, 14, 8, 3, S.red[4]); disc(p, 12, 14, 6.6, 2.2, S.olive[3]); disc(p, 10, 13.4, 2, 1, S.olive[5]); disc(p, 14.5, 14.6, 1.4, 0.8, S.olive[4]);
  p.rect(6, 16, 3, 6, S.olive[4]); p.set(7, 22, S.olive[4]); p.rect(15, 16, 2, 4, S.olive[3]);
  speck(p, 18, 19, 12, 11, S.rust[2], 9, 5); speck(p, 5, 31, 24, 15, S.olive[2], 7, 9);
  p.outline(r[0]);
  return spr(p, 17, 49);
});
export const cabinet = (w = 28, drawers = 1, stuffOn = 0) => memo('cab' + [w, drawers, stuffOn], () => { // one piece of kitchen counter
  const p = new Pix(w + 6, 44), r = S.cream, y = 12;
  for (let j = 0; j < 11; j++) for (let i = 0; i < w; i++) p.set(3 + i, y + j, at(S.mint, 0.7 + (hash(i, j, 3) > 0.85 ? 0.2 : 0) - i / w * 0.08, i, j, 0.3));
  for (let i = 0; i < w; i++) { p.set(3 + i, y, S.mint[5]); p.set(3 + i, y + 10, S.mint[2]); p.set(3 + i, y + 11, S.mint[1]); }
  grad(p, 3, y + 12, w, 16, r, 0.52, 0.34); p.rect(3, y + 12, w, 1, r[1]);
  const n = Math.max(1, Math.round(w / 15)), q = Math.floor((w - 1) / n);
  for (let k = 0; k < n; k++) { const x = 4 + k * q; if (drawers) { slab(p, x, y + 14, q - 1, 5, r, 0.62); p.rect(x + q / 2 - 2, y + 16, 3, 1, S.rust[1]); slab(p, x, y + 20, q - 1, 7, r, 0.56); p.set(x + q - 4, y + 23, S.rust[1]); p.set(x + q - 4, y + 22, S.gold[4]); } else { slab(p, x, y + 14, q - 1, 13, r, 0.6); p.set(x + q - 4, y + 20, S.rust[1]); p.set(x + q - 4, y + 19, S.gold[4]); } }
  p.rect(4, y + 28, w - 2, 1, S.dark[1]);
  if (stuffOn === 1) { slab(p, 6, 7, 11, 9, S.steel, 0.6); p.rect(8, 6, 3, 2, S.dark[1]); p.rect(12, 6, 3, 2, S.dark[1]); p.rect(8, 4, 3, 3, S.card[3]); p.rect(16, 10, 2, 2, S.dark[1]); for (const [x, c] of [[21, '#d8503c'], [25, '#e8b438']]) if (x < w) { p.rect(x, 8, 3, 8, hex(c)); p.rect(x, 7, 2, 2, PAPER); p.set(x, 9, WHITE); } }
  if (stuffOn === 2) { pizzaBox(p, 6, 8, 16); p.rect(w - 7, 8, 5, 9, S.blue[3]); p.rect(w - 7, 8, 1, 9, S.blue[5]); p.rect(w - 6, 11, 3, 3, PAPER); p.rect(w - 6, 6, 3, 2, S.blue[2]); }
  if (stuffOn === 3) { disc(p, w / 2 + 3, 15, 8, 4, S.wood[2]); disc(p, w / 2 + 3, 14, 8, 3.4, S.wood[4]); for (const [x, y2, c] of [[-4, 12, '#e8c030'], [0, 10, '#7c5a2c'], [4, 12, '#a8b43c']]) disc(p, w / 2 + 3 + x, y2, 3, 2.8, (u, v) => mix(hex(c), v + u < -0.5 ? [255, 255, 255] : [30, 10, 30], v + u < -0.5 ? 0.4 : (u + v > 0.6 ? 0.35 : 0))); }
  p.outline(r[0]);
  return spr(p, Math.round((w + 6) / 2), y + 29);
});
export const sink = () => memo('sink', () => {
  const W = 46, p = new Pix(W + 6, 66), r = S.cream, y = 34;
  for (let j = 0; j < 11; j++) for (let i = 0; i < W; i++) p.set(3 + i, y + j, at(S.mint, 0.7 - i / W * 0.08 + (hash(i, j, 3) > 0.85 ? 0.2 : 0), i, j, 0.3));
  for (let i = 0; i < W; i++) { p.set(3 + i, y, S.mint[5]); p.set(3 + i, y + 10, S.mint[2]); p.set(3 + i, y + 11, S.mint[1]); }
  grad(p, 3, y + 12, W, 16, r, 0.52, 0.34); p.rect(3, y + 12, W, 1, r[1]); for (const x of [4, 19, 34]) { slab(p, x, y + 14, 14, 13, r, 0.6); p.set(x + 11, y + 20, S.rust[1]); p.set(x + 11, y + 19, S.gold[4]); } p.rect(4, y + 28, W - 2, 1, S.dark[1]);
  box(p, 13, y + 2, 26, 7, S.steel, 0.7); box(p, 15, y + 3, 22, 5, S.steel, 0.15);
  // tap
  p.rect(26, y - 13, 2, 15, S.steel[4]); p.rect(28, y - 13, 1, 15, S.steel[2]); p.rect(26, y - 14, 7, 2, S.steel[5]); p.rect(32, y - 12, 2, 3, S.steel[3]);
  // the mountain
  const plate = (x, yy, w, c) => { disc(p, x, yy, w, 2.6, c[2]); disc(p, x, yy - 1, w, 2.4, c[4]); disc(p, x, yy - 1, w * 0.62, 1.3, c[3]); p.set(x - w + 2, yy - 2, WHITE); };
  const mug = (x, yy, c) => { slab(p, x, yy, 7, 7, c, 0.6); p.rect(x + 1, yy, 5, 1, c[0]); p.rect(x + 7, yy + 2, 2, 1, c[3]); p.rect(x + 8, yy + 3, 1, 2, c[2]); p.rect(x + 7, yy + 5, 2, 1, c[2]); };
  slab(p, 8, y - 6, 13, 9, S.steel, 0.55); p.rect(4, y - 4, 5, 2, S.dark[2]); // a pan
  for (let k = 0; k < 4; k++) plate(20 + (k % 2) * 2 - 1, y + 1 - k * 3, 10 - k * 0.4, k % 2 ? S.white : S.blue);
  for (let k = 0; k < 6; k++) plate(37 + (k % 3) - 1, y + 3 - k * 3, 8.6 - (k > 3 ? 1.6 : 0), [S.white, S.pink, S.white, S.mustard, S.white, S.teal][k]);
  mug(16, y - 17, S.red); mug(33, y - 21, S.teal); mug(13, y - 24, S.mustard); disc(p, 23, y - 12, 5.4, 3.6, (u, v) => v > -0.2 ? S.pink[u < 0 ? 4 : 3] : null); disc(p, 23, y - 13, 5.4, 1.6, S.olive[3]);
  p.line(24, y - 14, 28, y - 24, S.steel[5]); p.line(38, y - 22, 41, y - 29, S.steel[4]); p.rect(27, y - 26, 2, 3, S.steel[5]); // forks
  disc(p, 16, y - 26, 4, 2.4, (u, v) => v < 0.3 ? S.olive[u < 0 ? 5 : 3] : null); // something growing
  p.rect(15, y - 29, 1, 3, S.leaf[4]); p.set(14, y - 30, S.leaf[5]); p.set(16, y - 30, S.leaf[4]);
  p.rect(43, y + 1, 4, 7, S.leaf[4]); p.rect(44, y - 1, 2, 2, S.red[3]); p.rect(43, y + 1, 1, 7, S.leaf[5]); // soap, full
  p.outline(hex('#33302e'));
  return spr(p, 26, y + 29);
});
export const deadPlant = () => memo('dplant', () => {
  const p = new Pix(30, 44);
  poly(p, [[8, 30], [22, 30], [20, 41], [10, 41]], (u, v, x, y) => at(S.rust, 0.66 - u * 0.4, x, y)); box(p, 7, 28, 16, 3, S.rust, 0.7); for (let i = 0; i < 16; i++) p.set(7 + i, 31, S.rust[1]);
  box(p, 9, 27, 12, 1, K.mud, 0.4);
  for (const [x1, y1, s] of [[15, 8, 0], [6, 17, -5], [25, 15, -5], [10, 11, -2], [21, 9, -3]]) curve(p, 15, 27, x1, y1, s, S.dry[2], 1);
  for (const [x, y, a] of [[4, 20, 1], [7, 15, 0], [26, 18, 1], [23, 9, 0], [16, 7, 0], [11, 12, 1], [19, 17, 1], [9, 23, 1], [26, 23, 1]]) { const c = S.dry; for (let k = 0; k < 6; k++) for (let q = 0; q < (k > 0 && k < 5 ? 3 : 1); q++) p.set(x - 1 + q, y + k, c[clamp(4 - q + (k < 2 ? 1 : 0) - a, 1, 5)]); }
  p.rect(12, 40, 5, 1, S.dry[4]); p.rect(3, 41, 4, 2, S.dry[3]); p.rect(23, 41, 4, 1, S.dry[4]);
  box(p, 18, 24, 9, 5, S.white, 0.8); p.line(18, 32, 20, 28, S.wood[4]); p.rect(20, 26, 5, 1, S.stone[1]);
  p.outline(hex('#2e1c12'));
  return spr(p, 15, 41);
});
export const laundry = (s = 0) => memo('laun' + s, () => {
  const L = [S.red, S.blue, S.white, S.mustard, S.teal, S.pink, S.olive, S.white], o = [], n = s ? 7 : 11;
  o.push(E(S.blue, 0, -4, s ? 12 : 17, 4.4));
  for (let i = 0; i < n; i++) { const a = i / n, x = (hash(i, 7 + s) - 0.5) * (s ? 18 : 28) * (1 - a * 0.7), y = -4 - a * (s ? 8 : 15), r = L[(i * 3 + s) % 8]; const st = i % 3; o.push(E(r, x, y, 6.4 - a, 3.8, { a: (hash(i, 3) - 0.5) * 1.1, tex: st === 0 ? (u, v) => (Math.floor(v + 40) % 3 ? 0 : 0.26) : (u, v) => (noise(u / 2 + 30, v / 2 + 30, i) - 0.5) * 0.5 })); }
  const p = paint(o, { w: 46, h: 34, ox: 23, oy: 30 });
  if (!s) { p.rect(34, 25, 3, 4, S.white[5]); p.rect(34, 28, 6, 3, S.white[4]); p.rect(34, 25, 3, 1, S.red[3]); p.rect(34, 31, 6, 1, S.white[1]); p.rect(20, 7, 7, 3, S.pink[4]); p.rect(20, 10, 3, 2, S.pink[3]); p.rect(25, 10, 3, 2, S.pink[3]); }
  return spr(p, 23, 30);
});
export const bags = (n = 3, s = 0) => memo('bags' + n + s, () => {
  const o = [], q = [[-9, -7, 8], [9, -6.4, 7.6], [0, -9, 8.4], [2, -16, 6.4]].slice(0, n === 1 ? 1 : n + (s & 1)), off = n === 1 ? 9 : 0;
  q.forEach(([x, y, r], i) => { const b = (i + s) % 4 === 3 ? S.white : S.bag, X = x + off; o.push(E(b, X, y, r, r * 0.9, { tex: (u, v) => (noise(u / 2.4 + 40, v / 3 + 40, i + s) - 0.5) * 0.7 }), E(b, X + 1, y - r * 0.92, 2, 2.4, { up: 0.1 }), E(b, X + 3.4, y - r * 1.06, 1.8, 1.1, { a: -0.5 }), E(b, X - 1.6, y - r * 1.08, 1.8, 1.1, { a: 0.5 })); });
  return spr(paint(o, { w: 42, h: 36, ox: 21, oy: 33 }), 21, 33);
});
export const guitarAmp = () => memo('amp', () => {
  const p = new Pix(58, 58);
  // amp
  cube(p, 3, 25, 28, 6, 23, S.dark, 0.42); box(p, 5, 38, 24, 14, S.card, 0.28); for (let j = 38; j < 52; j++) for (let i = 5; i < 29; i++) if ((i + j) % 2 === 0) p.set(i, j, S.card[(Math.hypot(i - 17, j - 45) < 6.5) ? 1 : 3]);
  p.rect(5, 33, 24, 3, S.gold[2]); for (let i = 0; i < 5; i++) { p.rect(7 + i * 4, 33, 2, 2, S.dark[1]); p.set(7 + i * 4, 33, WHITE); } p.rect(27, 34, 1, 1, S.red[4]); tiny(p, 'OW', 21, 45, S.gold[4]); p.rect(11, 24, 12, 2, S.dark[1]); p.rect(11, 23, 12, 1, S.dark[4]);
  p.rect(3, 52, 3, 3, S.steel[4]); p.rect(28, 52, 3, 3, S.steel[3]); can(p, 6, 23, '#e0503c');
  p.line(38, 54, 44, 40, S.steel[2]); p.line(52, 54, 46, 40, S.steel[2]); p.rect(37, 54, 3, 2, S.dark[1]); p.rect(51, 54, 3, 2, S.dark[1]);
  curve(p, 28, 49, 42, 48, 7, S.dark[3]);
  // guitar
  const g = paint([E(S.red, 0, -10, 8, 7.4), E(S.red, 0.6, -20, 6, 5.4, { g: 0 }), E(S.red, -5.4, -23, 2.4, 3.6, { g: 0 }), E(S.red, 6, -22, 2.2, 3, { g: 0 }), P(S.white, [[-5, -16], [4, -20], [6, -9], [-1, -6]], 0.8)], { w: 24, h: 34, ox: 12, oy: 32 });
  p.blit(g, 33, 18);
  p.rect(43, 7, 4, 26, S.wood[2]); p.rect(43, 7, 1, 26, S.wood[4]); for (let j = 9; j < 32; j += 3) p.rect(43, j, 4, 1, S.gold[3]); p.rect(44, 8, 1, 36, S.steel[5]);
  poly(p, [[42, 1], [48, 0], [49, 8], [42, 8]], S.wood[3]); for (const j of [2, 5]) { p.set(41, j, S.steel[5]); p.set(49, j, S.steel[5]); } p.rect(42, 42, 6, 2, S.steel[4]); p.rect(42, 36, 6, 2, S.dark[1]);
  p.set(37, 40, S.gold[4]); p.set(38, 39, S.gold[3]);
  p.outline(INK);
  return spr(p, 29, 55);
});
export const rods = () => memo('rods', () => {
  const p = new Pix(44, 66);
  for (const [x0, x1, y1, c] of [[10, 5, 3, S.teal], [16, 17, 1, S.red], [22, 30, 6, S.gold]]) { p.line(x0, 61, x1, y1, c[2]); p.line(x0 + 1, 61, x1 + 1, y1, c[4]); for (let k = 1; k < 5; k++) { const t = k / 5, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(61 + (y1 - 61) * t); p.set(x - 1, y, S.steel[5]); p.set(x - 1, y + 1, S.steel[3]); } p.rect(x0 - 1, 50, 3, 10, S.card[2]); p.rect(x0 - 1, 50, 1, 10, S.card[4]); disc(p, x0 - 2, 47, 3, 3, (u, v) => S.steel[u + v < -0.2 ? 5 : u + v < 0.6 ? 3 : 2]); p.set(x0 - 2, 46, S.dark[1]); }
  curve(p, 31, 7, 35, 36, 0, S.white[4]); disc(p, 35.5, 39, 2.4, 2.4, (u, v) => v < 0 ? S.red[4] : WHITE); // a bobber
  cube(p, 20, 46, 21, 5, 11, S.green, 0.5); p.rect(20, 55, 21, 1, S.green[1]); p.rect(27, 44, 8, 2, S.green[1]); p.rect(29, 54, 4, 4, S.steel[4]); p.rect(29, 57, 4, 1, S.steel[2]); // tackle box
  p.rect(37, 53, 3, 3, S.gold[3]); p.set(38, 54, INK);
  p.outline(hex('#1c1a22'));
  return spr(p, 22, 62);
});
const DOORS = { bed1: S.wood, bed2: S.teal, bath: S.white, front: S.red };
export const door = (kind = 'bed1') => memo('door' + kind, () => { // 26 wide with its frame, 40 tall; stands against a wall
  const p = new Pix(34, 48), r = DOORS[kind];
  box(p, 3, 3, 28, 42, S.cream, 0.7); for (let j = 0; j < 42; j++) { p.set(3, 3 + j, S.cream[5]); p.set(30, 3 + j, S.cream[2]); if (j < 39) p.set(28, 6 + j, S.cream[1]); } p.rect(3, 3, 28, 1, S.cream[5]); p.rect(6, 5, 22, 1, S.cream[1]);
  grad(p, 6, 6, 22, 39, r, 0.56, 0.42); p.rect(6, 6, 22, 1, r[1]); p.rect(6, 6, 1, 39, r[2]);
  const panel = (x, y, w, h) => { p.rect(x, y, w, h, at(r, 0.36, 0, 0, 0)); p.rect(x, y, w, 1, r[1]); p.rect(x, y, 1, h, r[1]); p.rect(x, y + h - 1, w, 1, r[4]); p.rect(x + w - 1, y, 1, h, r[4]); };
  panel(9, 9, 7, 13); panel(18, 9, 7, 13); panel(9, 26, 7, 15); panel(18, 26, 7, 15);
  disc(p, 25, 25, 1.8, 1.8, S.gold[2]); p.set(24, 24, S.gold[5]);
  if (kind === 'bed1') { box(p, 9, 11, 15, 9, S.green, 0.6); disc(p, 15.5, 15.5, 4.4, 2.4, S.gold[4]); poly(p, [[19, 15], [23, 12], [23, 19]], S.gold[4]); p.set(13, 15, INK); p.rect(9, 11, 15, 1, S.green[5]); p.rect(6, 43, 22, 2, S.gold[4], 120); } // a fish sign
  if (kind === 'bed2') { box(p, 10, 10, 13, 13, S.dark, 0.3); p.rect(15, 12, 4, 7, S.gold[3]); p.rect(18, 12, 1, 6, S.gold[5]); disc(p, 14, 19, 2.4, 1.8, S.gold[3]); p.rect(10, 28, 6, 5, S.pink[3]); p.rect(17, 32, 7, 4, S.mustard[4]); p.rect(12, 37, 5, 4, S.blue[4]); p.set(19, 33, INK); p.set(21, 33, INK); } // stickers
  if (kind === 'bath') { box(p, 7, 14, 19, 11, S.gold, 0.7); p.rect(7, 14, 19, 1, S.gold[5]); p.rect(7, 24, 19, 1, S.gold[1]); tiny(p, 'NOPE', 9, 17, hex('#8a1c1c')); p.rect(9, 13, 2, 2, S.steel[4]); p.rect(22, 13, 2, 2, S.steel[4]); disc(p, 16, 46, 10, 2, S.olive[3]); disc(p, 14, 45.4, 5, 1, S.olive[4]); for (const [x, h] of [[10, 5], [13, 8], [20, 6]]) p.rect(x, 45 - h, 1, h, S.leaf[3]); }
  if (kind === 'front') { box(p, 13, 9, 8, 5, S.gold, 0.7); tiny(p, '7', 15, 9, INK); p.rect(9, 20, 16, 1, S.steel[3]); p.rect(12, 29, 10, 2, S.gold[3]); p.rect(12, 31, 10, 1, S.gold[1]); disc(p, 17, 17, 1.4, 1.4, S.dark[1]); }
  p.outline(kind === 'bath' ? S.white[0] : r[0]);
  return spr(p, 17, 45);
});
export const mat = () => memo('mat', () => { // lies flat; ay is its top edge
  const p = new Pix(34, 16); for (let j = 0; j < 14; j++) for (let i = 0; i < 32; i++) { const e = i < 2 || i > 29 || j < 2 || j > 11; p.set(1 + i, 1 + j, e ? S.rust[(i + j) % 2 ? 2 : 1] : S.card[(hash(i, j) > 0.5 ? 3 : 2)]); } tiny(p, 'WIPE?', 7, 5, S.dark[1]); return spr(p, 17, 1);
});
export const window_ = (w = 40) => memo('win' + w, () => { // sun coming in, blinds half broken
  const p = new Pix(w + 8, 38), H = 24;
  box(p, 2, 2, w + 4, H + 5, S.cream, 0.72); p.rect(2, 2, w + 4, 1, S.cream[5]); box(p, 0, H + 6, w + 8, 4, S.cream, 0.85); p.rect(0, H + 10, w + 8, 1, S.cream[1]);
  for (let j = 0; j < H; j++) for (let i = 0; i < w; i++) {
    const d = Math.hypot(i - 9, j - 8) / 40; let c = mix(hex('#fff6cc'), hex('#8ccfe8'), clamp(d * 1.2, 0, 1)); if (d < 0.13) c = hex('#fffdf0');
    const roof = 17 + Math.floor(noise(i / 6, 2, 5) * 6) - (Math.floor(i / 9) % 2) * 4; if (j > roof) c = mix(S.brick[3], hex('#ffe2a8'), 0.45); if (dither(i, j) * 0.06 + d > 0.5 && j < roof) c = mix(c, hex('#6cb8dc'), 0.3);
    p.set(4 + i, 4 + j, c);
  }
  p.rect(4 + (w >> 1), 4, 2, H, S.cream[4]); p.rect(5 + (w >> 1), 4, 1, H, S.cream[2]); p.rect(4, 15, w, 2, S.cream[4]); p.rect(4, 16, w, 1, S.cream[2]);
  for (let j = 0; j < 9; j += 3) for (let i = 0; i < w; i++) { const y = 4 + j + Math.round(i > w * 0.6 ? (i - w * 0.6) * 0.35 : 0); p.set(4 + i, y, WHITE); p.set(4 + i, y + 1, S.cream[3]); } p.line(w - 2, 5, w - 2, 20, S.cream[3]);
  can(p, 8, H + 1, '#4c9c5c'); disc(p, w - 6, H + 3, 3, 3.4, (u, v) => S.leaf[u + v < 0 ? 4 : 3]); p.rect(w - 9, H + 4, 6, 3, S.rust[3]); p.rect(w - 7, H - 2, 1, 4, S.leaf[3]);
  p.outline(S.cream[0]);
  return spr(p, Math.round((w + 8) / 2), 37);
});
export const poster = (k = 0) => memo('poster' + k, () => { // bands that never were
  const p = new Pix(32, 36);
  for (let j = 0; j < 32; j++) for (let i = 0; i < 28; i++) p.set(2 + i, 2 + j, k ? S.purple[j < 10 ? 2 : 3] : mix(hex('#f4a83c'), hex('#d8483c'), clamp(j / 22 + dither(i, j) * 0.2, 0, 1)));
  if (!k) { // SOGGY MAYOR: a moustache rising from the sea
    disc(p, 16, 12, 8, 8, (u, v, x, y) => (y % 3 === 0 && v > 0 ? null : hex('#fde8a8')));
    disc(p, 12.5, 13, 4, 2, INK); disc(p, 19.5, 13, 4, 2, INK); p.rect(7, 11, 2, 2, INK); p.rect(23, 11, 2, 2, INK); p.rect(12, 7, 3, 2, INK); p.rect(18, 7, 3, 2, INK);
    for (let i = 0; i < 28; i++) { const y = 18 + Math.round(Math.sin(i * 0.8)); for (let j = y; j < 22; j++) p.set(2 + i, j, j === y ? S.teal[5] : S.teal[2]); }
    p.rect(2, 21, 28, 13, hex('#fbeecb')); tiny(p, 'SOGGY', 6, 22, hex('#a82c2c')); tiny(p, 'MAYOR', 5, 28, hex('#1d5462'));
  } else { // HUNGRY PEBBLE: a rock with a mouth
    disc(p, 16, 12, 9, 7, (u, v, x, y) => at(S.stone, 0.6 - (u + v) * 0.3, x, y)); disc(p, 16, 15, 5, 3, INK); p.rect(13, 13, 2, 1, WHITE); p.rect(18, 13, 2, 1, WHITE); p.rect(11, 8, 3, 2, S.gold[4]); p.rect(18, 8, 3, 2, S.gold[4]);
    tiny(p, 'HUNGRY', 4, 21, S.gold[4]); tiny(p, 'PEBBLE', 4, 27, S.gold[4]);
  }
  p.rect(12, 1, 7, 2, S.steel[4]); for (let k2 = 0; k2 < 4; k2++) for (let q = 0; q <= k2; q++) p.set(26 + k2, 33 - q, q === k2 ? S.cream[2] : S.cream[4]);
  p.outline(hex('#3a2430'));
  return spr(p, 16, 35);
});
export const lights = (w = 90) => memo('lights' + w, () => { // hangs from the wall; ax, ay is its left top end
  const p = new Pix(w + 4, 22), n = Math.max(1, Math.round(w / 46)), L = w / n;
  for (let i = 0; i < w; i++) { const t = (i % L) / L, y = 3 + Math.round(Math.sin(t * Math.PI) * 9); p.set(2 + i, y, S.dark[2]); }
  for (let i = 4; i < w; i += 8) { const t = (i % L) / L, y = 4 + Math.round(Math.sin(t * Math.PI) * 9), c = hex(['#ffd85c', '#ff8c6c', '#8ce0c8', '#ffb0d0'][(i / 8 | 0) % 4]); const off = i === 28; p.rect(1 + i, y, 3, 4, off ? S.stone[2] : c); p.set(2 + i, y + 4, off ? S.stone[1] : mix(c, [255, 255, 255], 0.3)); if (!off) { p.set(1 + i, y + 1, WHITE); for (const [a, b] of [[-1, 1], [5, 1], [-1, 2], [3, 2], [2, 6]]) p.set(1 + i + a, y + b, c, 90); } }
  return spr(p, 2, 2);
});
export const floorLamp = () => memo('flamp', () => {
  const p = new Pix(30, 66);
  disc(p, 15, 61, 8, 2.6, (u, v) => S.dark[v < 0 ? 4 : 2]); p.rect(14, 22, 2, 39, S.gold[1]); p.rect(14, 22, 1, 39, S.gold[3]);
  poly(p, [[9, 4], [21, 4], [27, 22], [3, 22]], (u, v, x, y) => { const f = Math.abs(u - 0.42) * 1.7; return at(S.glow, 0.95 - f * 0.5 - (v > 0.8 ? 0.2 : 0) - (v < 0.1 ? 0.2 : 0), x, y, 0.7); });
  for (let i = 4; i < 27; i += 2) p.set(i, 23, S.gold[2]); p.rect(20, 23, 1, 9, S.gold[2]); p.set(20, 32, S.gold[4]);
  p.rect(6, 12, 5, 4, S.steel[4]); // tape
  p.outline(S.glow[0]);
  return spr(p, 15, 62);
});
export const boxes = (n = 0) => memo('boxes' + n, () => {
  const p = new Pix(50, 52), one = (x, y, w, d, h, s, o) => { cube(p, x, y, w, d, h, S.card, 0.48); p.rect(x + (w >> 1) - 2, y, 4, d + 4, S.card[5]); p.rect(x + (w >> 1) - 2, y + d, 4, 1, S.card[2]); if (o) { poly(p, [[x, y], [x + w, y], [x + w - 3, y + d], [x + 3, y + d]], S.dark[2]); poly(p, [[x - 3, y - 4], [x + 3, y - 2], [x + 3, y + d], [x, y + d]], S.card[4]); poly(p, [[x + w + 3, y - 3], [x + w - 3, y - 1], [x + w - 3, y + d], [x + w, y + d]], S.card[2]); } if (s) tiny(p, s, x + 3, y + d + 5, S.wood[1]); };
  if (n === 0) { one(5, 25, 24, 7, 16, 'MISC'); one(27, 30, 18, 6, 12, ''); tiny(p, '?', 41, 40, S.wood[1]); one(8, 10, 21, 6, 13, 'ETC', 1); p.rect(13, 6, 3, 8, S.blue[4]); p.rect(18, 4, 2, 10, S.wood[4]); disc(p, 24, 10, 3, 3, S.red[3]); }
  else { one(8, 24, 28, 8, 17, 'BOOKS'); tiny(p, 'OK', 11, 43, S.wood[1]); }
  p.outline(S.card[0]);
  return spr(p, 25, 49);
});

// ================= OUTDOORS: fronts =================
// Small bricks in warm light. (i, j) inside the wall, seed keeps two walls apart.
export const brickAt = (i, j, s, r = S.brick, lo = 0.5) => {
  const row = Math.floor(j / 4), off = (row & 1) * 4, bx = Math.floor((i + off) / 8), fx = i + off - bx * 8, fy = j - row * 4;
  let v = lo + (hash(bx, row, s) - 0.5) * 0.34 + (noise(i / 26, j / 22, s + 3) - 0.5) * 0.36;
  if (fy === 3 || fx === 7) return at(r, v - 0.24, i, j, 0.3);
  if (fy === 0) v += 0.1;
  return at(r, v, i, j, 0.35);
};
const roofTop = (p, x, y, w, d, s, junk) => { // a flat tar roof with a low wall around it
  for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { let v = 0.62 + (noise(i / 14, j / 8, s) - 0.5) * 0.4 + (hash(i, j, s) > 0.92 ? 0.2 : 0); if (i % 38 === 0 || (j % 13 === 0 && noise(i / 9, j, s) > 0.3)) v -= 0.22; if (j < 7) v -= 0.2; if (i < 9) v -= 0.16; p.set(x + i, y + j, at(S.tar, v, i, j)); }
  for (let i = 0; i < w; i++) { p.set(x + i, y, S.mortar[5]); p.set(x + i, y + 1, S.mortar[4]); p.set(x + i, y + 2, S.mortar[3]); p.set(x + i, y + 3, S.mortar[1]); }
  for (let j = 0; j < d; j++) { for (let k = 0; k < 3; k++) { p.set(x + k, y + j, S.mortar[5 - k]); p.set(x + w - 3 + k, y + j, S.mortar[4 - k]); } p.set(x + 3, y + j, S.tar[1]); }
  junk && junk(p, x, y);
};
const pane = (p, x, y, w, h, s) => { // glass that catches the morning sky
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = i + j * 0.9; let v = 0.3 - j / h * 0.16 + (hash(s, 2) - 0.5) * 0.12; if (d > w * 0.5 && d < w * 0.78) v += 0.36; else if (d > w * 0.9 && d < w * 1.02) v += 0.24; p.set(x + i, y + j, at(S.glass, v, x + i, y + j, 0.5)); }
};
const sash = (p, x, y, k, s) => { // an apartment window, 20 by 24. k picks what's going on in it
  box(p, x - 2, y - 4, 24, 4, S.mortar, 0.72); p.rect(x - 2, y - 4, 24, 1, S.mortar[5]); for (let i = 0; i < 24; i += 5) p.rect(x - 2 + i, y - 4, 1, 4, S.mortar[2]);
  box(p, x, y, 20, 24, S.cream, 0.6); p.rect(x, y, 20, 1, S.cream[1]); pane(p, x + 2, y + 2, 16, 20, s);
  const cl = (c, a, b, w2) => { for (let j = 0; j < 20; j++) for (let i = a; i < b; i++) { const lim = w2 ? j / 20 * w2 : 0; if (i < a + lim && !w2) continue; p.set(x + 2 + i, y + 2 + j, c[clamp(4 - (i % 3) - (j > 16 ? 1 : 0), 1, 5)]); } };
  if (k === 1) { cl(S.mustard, 0, 5); cl(S.mustard, 12, 16); }
  if (k === 2) for (let j = 0; j < 20; j++) for (let i = 0; i < 16; i++) { const v = noise(i / 2.6, j / 2.6, s); p.set(x + 2 + i, y + 2 + j, S.steel[v > 0.62 ? 5 : v > 0.45 ? 4 : v > 0.3 ? 3 : 2]); } // tinfoil
  if (k === 3) { for (const [a, b] of [[3, -1], [10, 1], [16, -1]]) for (let i = -2; i < 22; i++) for (let j = 0; j < 5; j++) p.set(x + i, y + a + j + Math.round(i * b * 0.12), j === 0 ? S.wood[5] : j === 4 ? S.wood[1] : at(S.wood, 0.62 + (hash(i, a) - 0.5) * 0.2, i, j)); } // boards
  if (k === 4) { cl(S.pink, 0, 16); p.rect(x + 9, y + 2, 1, 20, S.pink[1]); }
  if (k === 5) { for (let j = 0; j < 20; j += 2) p.rect(x + 2, y + 2 + j, 16, 1, S.white[j > 13 ? 3 : 4]); p.rect(x + 12, y + 12, 5, 8, S.glass[1]); }
  if (k === 6) { for (let j = 0; j < 20; j++) for (let i = 0; i < 16; i++) p.set(x + 2 + i, y + 2 + j, at(S.glow, 0.42 - j / 60, i, j)); disc(p, x + 9, y + 18, 4, 4.4, S.dark[1]); disc(p, x + 9, y + 12.6, 3, 2.8, S.dark[1]); p.set(x + 6, y + 9, S.dark[1]); p.set(x + 11, y + 9, S.dark[1]); p.set(x + 8, y + 12, S.gold[4]); p.set(x + 10, y + 12, S.gold[4]); p.line(x + 13, y + 20, x + 15, y + 15, S.dark[1]); } // a cat that knows
  if (k === 7) for (let j = 0; j < 20; j++) for (let i = 0; i < 16; i++) p.set(x + 2 + i, y + 2 + j, at(S.glow, 0.7 - Math.hypot(i - 8, j - 7) / 26, i, j)); // someone's up
  if (k !== 3) { p.rect(x + 1, y + 11, 18, 2, S.cream[4]); p.rect(x + 1, y + 13, 18, 1, S.cream[1]); }
  box(p, x - 2, y + 24, 24, 3, S.mortar, 0.85); p.rect(x - 2, y + 27, 24, 1, S.brick[1]);
};
const aircon = (p, x, y) => { slab(p, x, y, 17, 11, S.white, 0.5); for (let j = 3; j < 10; j += 2) p.rect(x + 2, y + j, 10, 1, S.stone[1]); p.rect(x + 13, y + 3, 2, 2, S.dark[2]); p.rect(x + 1, y + 11, 15, 1, S.dark[1]); for (let j = 0; j < 14; j++) p.set(x + 4 + (j > 7 ? 1 : 0), y + 12 + j, S.brick[1], 200 - j * 12); };
export const apartment = () => memo('apart', () => { // the REGAL ARMS. ax is its middle, ay the foot of the wall; the steps stick out below
  const W = 200, X = 4, RD = 32, Y = RD + 10, H = 130, p = new Pix(W + 8, Y + H + 12);
  roofTop(p, X, 6, W, RD, 3, (q, x, y) => {
    cube(q, x + 18, y + 6, 24, 6, 10, S.steel, 0.5); disc(q, x + 30, y + 9, 7, 2.6, S.dark[2]); disc(q, x + 30, y + 9, 4, 1.4, S.steel[3]); // a fan
    q.rect(x + 66, y + 4, 2, 20, S.steel[2]); q.rect(x + 116, y + 4, 2, 20, S.steel[2]); curve(q, x + 67, y + 6, x + 117, y + 6, 4, S.white[4]);
    for (const [a, c, w, h] of [[72, S.red, 9, 9], [84, S.white, 12, 8], [99, S.teal, 7, 11], [108, S.gold, 6, 6]]) { slab(q, x + a, y + 9, w, h, c, 0.6); } // laundry line
    slab(q, x + 140, y + 9, 14, 3, S.green, 0.7); slab(q, x + 140, y + 12, 14, 8, S.green, 0.5); q.rect(x + 141, y + 20, 1, 4, S.steel[3]); q.rect(x + 152, y + 20, 1, 4, S.steel[3]); can(q, x + 157, y + 18, '#e0503c'); // best seat in the house
    for (const [a, b] of [[172, 8], [180, 12]]) { q.rect(x + a, y + b, 5, 12, S.rust[3]); q.rect(x + a, y + b, 1, 12, S.rust[5]); q.rect(x + a - 1, y + b, 7, 2, S.rust[2]); }
  });
  // cornice
  for (let i = -2; i < W + 2; i++) for (let j = 0; j < 9; j++) p.set(X + i, Y - 5 + j, j === 8 ? S.brick[0] : j < 2 ? S.mortar[5] : (j > 3 && i % 8 < 3) ? S.mortar[2] : at(S.mortar, 0.62, i, j));
  for (let j = 4; j < H; j++) for (let i = 0; i < W; i++) {
    let c = brickAt(i, j, 1), n = noise(i / 17 + 5, j / 13, 9);
    if (n > 0.8) c = at(S.mortar, 0.6 + (n - 0.8) * 1.4 + (hash(i, j) - 0.5) * 0.1, i, j); else if (n > 0.775) c = S.brick[1]; // plaster worn through
    if (j < 9) c = mix(c, [40, 16, 40], 0.36 - j * 0.02); if (j > H - 16) c = mix(c, [60, 34, 40], (j - H + 16) / 40); if (i > W - 5) c = mix(c, [40, 16, 50], 0.25);
    p.set(X + i, Y + j, c);
  }
  for (const y of [44, 86]) { box(p, X, Y + y, W, 3, S.mortar, 0.66); p.rect(X, Y + y, W, 1, S.mortar[5]); p.rect(X, Y + y + 3, W, 1, S.brick[1]); }
  const kinds = [[1, 2, 6, 7, 4], [0, 1, 3, 5, 1], [5, 4, 0, 2, 1]], cols = [12, 48, 90, 132, 168];
  for (let f = 0; f < 3; f++) cols.forEach((c, i) => { if (f === 2 && i === 2) return; if (f === 1 && i === 2) return; sash(p, X + c, Y + 13 + f * 42 - (f ? 0 : 0), kinds[f][i], f * 7 + i); });
  aircon(p, X + 50, Y + 27); aircon(p, X + 169, Y + 69); aircon(p, X + 13, Y + 69 + 42 - 42 + 0); aircon(p, X + 134, Y + 27);
  // flower box and a towel
  box(p, X + 166, Y + 38, 24, 4, S.wood, 0.5); for (let i = 0; i < 24; i += 3) { p.rect(X + 166 + i, Y + 35, 2, 3, S.leaf[3]); p.set(X + 167 + i, Y + 34, [S.red[4], S.gold[4], S.pink[4]][i % 3]); }
  slab(p, X + 14, Y + 37, 9, 13, S.blue, 0.6); p.rect(X + 14, Y + 41, 9, 2, S.white[5]); slab(p, X + 26, Y + 37, 5, 6, S.gold, 0.6);
  // drain pipe and wires
  p.rect(X + 38, Y + 5, 2, H - 8, S.steel[3]); p.rect(X + 40, Y + 5, 1, H - 8, S.brick[1]); for (const y of [20, 62, 100]) p.rect(X + 37, Y + y, 4, 2, S.steel[1]); p.rect(X + 36, Y + H - 6, 4, 4, S.steel[3]);
  curve(p, X + 122, Y + 4, X + 128, Y + 88, 0, S.dark[1]); curve(p, X + 128, Y + 88, X + 199, Y + 60, 8, S.dark[1]);
  // the way in
  const dx = X + 100, base = Y + H;
  box(p, dx - 19, base - 46, 38, 46, S.mortar, 0.62); for (let j = 0; j < 46; j++) { p.set(dx - 19, base - 46 + j, S.mortar[5]); p.set(dx + 18, base - 46 + j, S.mortar[1]); if (j % 9 === 8) { p.rect(dx - 19, base - 46 + j, 5, 1, S.mortar[2]); p.rect(dx + 14, base - 46 + j, 5, 1, S.mortar[2]); } }
  box(p, dx - 14, base - 41, 28, 41, S.dark, 0.05);
  for (const s of [-1, 1]) { p.rect(dx + s * 23 - 1, base - 32, 3, 6, S.dark[2]); disc(p, dx + s * 23 + 0.5, base - 25, 3, 3.4, S.glow[4]); p.set(dx + s * 23, base - 26, S.glow[5]); }
  // crooked sign, letters missing: they left clean brick-colored ghosts
  const sy = base - 66, tilt = (x) => Math.round((x - dx) * 0.05);
  for (let i = -50; i < 50; i++) for (let j = 0; j < 16; j++) p.set(dx + i, sy + j + tilt(dx + i), j === 0 ? S.gold[4] : j === 15 ? S.dark[0] : i === -50 || i === 49 || j === 1 || j === 14 ? S.gold[2] : at(S.green, 0.22 + (noise(i / 9 + 9, j / 5, 2) - 0.5) * 0.3, i, j));
  [...'REGAL ARMS'].forEach((ch, i) => { const x = dx - 43 + i * 9 - (i > 5 ? 2 : 0), y = sy + 4 + tilt(x + 3); if (ch === ' ') return; if (i === 2 || i === 8) { big(p, ch, x, y, S.green[1], { bold: 1 }); p.set(x + 1, y, S.dark[4]); p.set(x + 4, y + 5, S.dark[4]); } else big(p, ch, x, y + (i === 4 ? 2 : 0), S.gold[4], { bold: 1, sh: S.dark[0] }); });
  p.line(dx - 44, sy - 6, dx - 44, sy - 3, S.steel[2]); p.line(dx + 44, sy - 3, dx + 44, sy + 2, S.steel[2]);
  // steps
  for (let k = 0; k < 3; k++) { const w = 34 + k * 6, y = base - 4 + k * 4; box(p, dx - w / 2, y, w, 2, S.stone, 0.95); box(p, dx - w / 2, y + 2, w, 2, S.stone, 0.42); }
  // tags near the ground and buzzers
  box(p, dx + 28, base - 24, 8, 11, S.steel, 0.55); for (let j = 0; j < 4; j++) { p.rect(dx + 30, base - 22 + j * 2, 3, 1, PAPER); p.set(dx + 34, base - 22 + j * 2, S.dark[1]); }
  for (let i = 0; i < 18; i++) { p.set(X + 60 + i, base - 8 + Math.round(Math.sin(i * 0.9) * 3), S.teal[4]); p.set(X + 60 + i, base - 7 + Math.round(Math.sin(i * 0.9) * 3), S.teal[3]); }
  for (let i = 0; i < W; i += 2) if (hash(i, 77) > 0.66 && Math.abs(i - 100) > 26) { const h = 2 + hash(i, 78) * 5; p.rect(X + i, base - h, 1, h, S.leaf[2 + (i % 3)]); }
  p.outline(hex('#22121e'));
  return spr(p, X + 100, Y + H);
});
const shopWall = (p, X, Y, W, H, r, s) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { let v = 0.56 + (noise(i / 22, j / 16, s) - 0.5) * 0.4; if (j % 7 === 6) v -= 0.16; if (j % 7 === 0) v += 0.08; if (j > H - 12) v -= 0.18; if (i > W - 5) v -= 0.18; if (noise(i / 6, j / 8, s + 3) > 0.84) v += 0.25; p.set(X + i, Y + j, at(r, v, i, j)); } };
export const laundromat = () => memo('wash', () => { // SOCK ORPHANAGE. Its door is a separate piece: washDoor()
  const W = 148, X = 4, RD = 30, SH = 20, Y = RD + SH + 6, H = 50, p = new Pix(W + 8, Y + H + 3);
  roofTop(p, X, 4, W, RD, 8, (q, x, y) => { for (const a of [16, 40, 64]) { cube(q, x + a, y + 7, 14, 4, 7, S.steel, 0.55); q.rect(x + a + 4, y + 3, 6, 5, S.steel[3]); q.rect(x + a + 3, y + 2, 8, 2, S.steel[5]); } disc(q, x + 116, y + 14, 15, 8, S.white[2]); disc(q, x + 116, y + 13, 14, 7.4, S.white[4]); disc(q, x + 117, y + 14, 9, 4.4, S.white[3]); q.line(x + 116, y + 14, x + 126, y + 4, S.steel[2]); q.rect(x + 125, y + 3, 3, 3, S.red[3]); });
  // sign band
  for (let j = 0; j < SH; j++) for (let i = -2; i < W + 2; i++) p.set(X + i, RD + 4 + j, j === 0 ? S.pink[5] : j === SH - 1 ? S.pink[0] : j < 3 || j > SH - 4 ? S.white[4 - (j > 9 ? 1 : 0)] : at(S.pink, 0.5 + (noise(i / 12, j / 5, 4) - 0.5) * 0.3, i, j));
  big(p, 'SOCK ORPHANAGE', X + 27, RD + 10, WHITE, { bold: 1, gap: 1, sh: S.pink[0] });
  { const x = X + 8, y = RD + 3; p.rect(x, y, 7, 13, S.gold[4]); p.rect(x, y + 11, 14, 7, S.gold[4]); p.rect(x, y, 7, 3, S.red[3]); p.rect(x, y + 5, 7, 2, S.red[3]); p.rect(x + 11, y + 12, 3, 6, S.red[3]); p.rect(x, y + 18, 14, 1, S.gold[1]); p.rect(x + 6, y + 7, 1, 4, S.gold[2]); p.set(x + 2, y + 9, INK); p.set(x + 5, y + 9, INK); p.set(x + 2, y + 13, INK); p.set(x + 3, y + 12, INK); p.set(x + 4, y + 13, INK); p.set(x + 2, y + 10, S.blue[4]); } // a lonely sock
  shopWall(p, X, Y, W, H, S.mint, 5);
  for (let i = 0; i < W; i++) for (let j = 0; j < 7; j++) p.set(X + i, Y + j, mix(p.get(X + i, Y + j), [20, 20, 50], 0.4 - j * 0.05));
  // big windows with the machines behind
  const win = (x, w) => { box(p, x - 2, Y + 5, w + 4, 31, S.white, 0.62); p.rect(x - 2, Y + 5, w + 4, 1, S.white[5]); p.rect(x - 2, Y + 36, w + 4, 2, S.stone[1]); box(p, x, Y + 7, w, 27, S.glass, 0.22);
    p.rect(x, Y + 8, w, 1, S.glow[4]); p.rect(x, Y + 9, w, 1, S.glass[2]);
    for (let k = 0; k * 14 + 13 <= w; k++) { const q = x + 1 + k * 14; slab(p, q, Y + 14, 13, 20, S.white, 0.58); p.rect(q + 1, Y + 16, 11, 2, S.stone[1]); p.set(q + 2, Y + 16, S.red[4]); p.set(q + 10, Y + 16, S.leaf[4]); disc(p, q + 6.5, Y + 25.5, 5.4, 5.4, S.steel[2]); disc(p, q + 6.5, Y + 25.5, 4, 4, (u, v, X2, Y2) => { const h = noise(X2 / 2, Y2 / 2, k + x); return h > 0.62 ? [S.red, S.gold, S.blue, S.pink][(k + x) % 4][4] : h > 0.45 ? S.white[4] : S.blue[2]; }); p.set(q + 4, Y + 23, WHITE); if (k === 2) { p.rect(q + 1, Y + 20, 11, 5, PAPER); tiny(p, 'NO', q + 3, Y + 20, S.red[2]); } }
    for (let j = 0; j < 27; j++) for (let i = 0; i < w; i++) { const d = (i + j) % 46; if (d < 5 || d === 8) p.set(x + i, Y + 7 + j, [220, 250, 240], 90); } };
  win(X + 8, 57); win(X + 98, 43);
  box(p, X + 68, Y + 3, 27, 47, S.white, 0.5); // where the door sits
  // notices taped inside
  p.rect(X + 12, Y + 9, 15, 9, PAPER); tiny(p, 'LOST', X + 12, Y + 10, S.red[2]); p.rect(X + 13, Y + 16, 11, 1, S.stone[2]); p.rect(X + 124, Y + 9, 13, 8, S.gold[4]); tiny(p, 'ALL', X + 125, Y + 10, INK);
  box(p, X, Y + H - 5, W, 5, S.stone, 0.42); p.rect(X, Y + H - 5, W, 1, S.stone[4]);
  for (let i = 0; i < W; i += 2) if (hash(i, 87) > 0.76 && Math.abs(i - 81) > 16) { const h = 2 + hash(i, 88) * 4; p.rect(X + i, Y + H - h, 1, h, S.leaf[2 + (i % 3)]); }
  p.outline(hex('#1c1a2a'));
  return spr(p, X + W / 2, Y + H);
});
export const washDoor = () => memo('washdoor', () => {
  const p = new Pix(30, 46); slab(p, 2, 1, 26, 43, S.teal, 0.5); pane(p, 6, 5, 18, 32, 4); p.rect(6, 21, 18, 2, S.steel[5]); p.rect(6, 23, 18, 1, S.steel[1]);
  box(p, 8, 8, 14, 9, S.white, 0.85); tiny(p, 'OPEN', 8, 10, S.green[2]); p.rect(7, 26, 16, 7, S.gold[4]); tiny(p, 'ISH', 9, 27, INK); p.rect(3, 38, 24, 1, S.teal[1]); p.outline(S.teal[0]); return spr(p, 15, 44);
});
export const store = () => memo('store', () => { // GAS? NO. SNACKS. The hatch is open; storeCounter() goes in front of whoever is inside
  const W = 160, X = 6, RD = 32, SH = 21, Y = RD + SH + 6, H = 56, p = new Pix(W + 12, Y + H + 3);
  roofTop(p, X, 4, W, RD, 12, (q, x, y) => { cube(q, x + 16, y + 8, 30, 7, 9, S.steel, 0.55); for (let i = 0; i < 28; i += 3) q.rect(x + 17 + i, y + 17, 2, 6, S.steel[1]); q.rect(x + 66, y + 4, 2, 24, S.steel[3]); q.rect(x + 100, y + 4, 2, 24, S.steel[3]);
    for (const [r0, k] of [[9, 1], [7.6, 0]]) for (let t = 0; t <= 40; t++) { const u = t / 40, X2 = x + 62 + u * 46, Y2 = y + 12 + Math.sin(u * 3.1) * 3 - 1; disc(q, X2, Y2, r0 * (0.72 + Math.sin(u * 3.14) * 0.28), r0 * (0.72 + Math.sin(u * 3.14) * 0.28), (a, c, i, j) => k ? S.leaf[0] : at(S.leaf, 0.66 - (j - y - 12) / 13 + (hash(Math.floor(i / 2), Math.floor(j / 2), 5) > 0.86 ? 0.3 : 0), i, j)); } q.rect(x + 57, y + 9, 4, 3, S.leaf[2]); for (const i of [80, 90]) { q.rect(x + i, y + 8, 4, 4, WHITE); q.rect(x + i + 1, y + 9, 2, 3, INK); } for (let i = 0; i < 9; i++) q.set(x + 82 + i, y + 15 + Math.round(Math.sin(i / 8 * 3.14) * 2), INK); // a giant pickle, pleased with itself
    q.rect(x + 128, y + 6, 6, 14, S.steel[3]); q.rect(x + 127, y + 5, 8, 3, S.steel[5]); });
  for (let j = 0; j < SH; j++) for (let i = -3; i < W + 3; i++) p.set(X + i, RD + 4 + j, j === 0 ? S.gold[5] : j === SH - 1 ? S.rust[0] : j < 2 || j > SH - 4 ? S.gold[3] : at(S.red, 0.4 + (noise(i / 14, j / 5, 7) - 0.5) * 0.25, i, j));
  big(p, 'GAS?', X + 9, RD + 11, S.gold[5], { bold: 1, sh: S.red[0] }); big(p, 'NO.', X + 47, RD + 11, WHITE, { bold: 1, sh: S.red[0] }); big(p, 'SNACKS.', X + 77, RD + 11, S.gold[5], { bold: 1, gap: 2, sh: S.red[0] }); // spaced so it can be said out loud
  p.line(X + 8, RD + 14, X + 36, RD + 15, S.dark[1]);
  shopWall(p, X, Y, W, H, S.cream, 9);
  for (let i = 0; i < W; i++) for (let j = 0; j < 8; j++) p.set(X + i, Y + j, mix(p.get(X + i, Y + j), [40, 20, 50], 0.42 - j * 0.05));
  // the hatch: shelves in the dark
  const hx = X + 52, hw = 64; box(p, hx - 3, Y + 10, hw + 6, 46, S.wood, 0.35); box(p, hx, Y + 12, hw, 36, S.dark, 0.3);
  for (const [k, y] of [[0, 14], [1, 24], [2, 34]]) { p.rect(hx, Y + y + 8, hw, 2, S.wood[3]); p.rect(hx, Y + y + 10, hw, 1, S.dark[1]); for (let i = 0; i < hw - 4; i += 5) { const c = [S.red, S.gold, S.teal, S.pink, S.leaf, S.orange, S.blue, S.purple][Math.floor(hash(i, k, 4) * 8)], h = 4 + Math.floor(hash(k, i, 5) * 4); p.rect(hx + 2 + i, Y + y + 8 - h, 4, h, c[3]); p.rect(hx + 2 + i, Y + y + 8 - h, 1, h, c[5]); p.rect(hx + 3 + i, Y + y + 6 - (h >> 1), 2, 2, c[1]); } }
  for (let j = 0; j < 36; j++) for (let i = 0; i < hw; i++) p.set(hx + i, Y + 12 + j, [24, 16, 44], clamp(150 - j * 1.6 - (Math.abs(i - 32) < 14 ? 30 : 0), 20, 170));
  // left: ice box and a door that hasn't opened in years. right: posters and prices
  slab(p, X + 7, Y + 16, 36, 36, S.white, 0.5); p.rect(X + 8, Y + 18, 34, 9, S.blue[3]); tiny(p, 'COLD', X + 12, Y + 20, WHITE); p.set(X + 31, Y + 19, WHITE); for (const [a, b] of [[30, 21], [32, 21], [31, 23], [29, 23], [33, 23], [31, 21]]) p.set(X + a, Y + b, WHITE); p.rect(X + 24, Y + 28, 1, 23, S.stone[1]); p.rect(X + 21, Y + 36, 2, 7, S.steel[1]); p.rect(X + 26, Y + 36, 2, 7, S.steel[1]); for (let i = 0; i < 34; i++) if (hash(i, 5) > 0.4) p.rect(X + 8 + i, Y + 48 - Math.floor(hash(i, 6) * 5), 1, 4, S.blue[5], 150);
  const note = (x, y, w, h, c, s, k, a = 0) => { box(p, x, y, w, h, c, 0.72); p.rect(x, y + h, w, 1, S.cream[1]); tiny(p, s, x + 2, y + 2, k); if (a) for (let q = 0; q < a; q++) p.rect(x + 2, y + 9 + q * 2, w - 5 - q * 3, 1, S.stone[2]); p.rect(x + (w >> 1) - 1, y - 1, 3, 2, S.steel[4]); };
  note(X + 126, Y + 15, 30, 15, S.gold, 'HOT DOG', INK, 2); note(X + 126, Y + 34, 14, 11, S.pink, '2-1', S.red[1], 1); note(X + 143, Y + 33, 13, 13, S.white, 'NO', S.red[2], 2);
  box(p, X, Y + H - 5, W, 5, S.stone, 0.42); p.rect(X, Y + H - 5, W, 1, S.stone[4]);
  p.outline(hex('#22141c'));
  return spr(p, X + W / 2, Y + H);
});
export const storeCounter = () => memo('storec', () => { // awning above, counter below; the gap shows the person behind. Foot is one or two pixels in front of the store's.
  const p = new Pix(84, 62), W = 78;
  for (let i = 0; i < W; i++) { const s = Math.floor(i / 9) % 2, drop = 13 + (Math.abs((i % 9) - 4) < 3 ? 2 : Math.abs((i % 9) - 4) < 4 ? 1 : 0); for (let j = 0; j < drop; j++) p.set(3 + i, 2 + j, (s ? S.white : S.teal)[clamp(5 - Math.floor(j / 5) - (i > W - 8 ? 1 : 0), 1, 5)]); p.set(3 + i, 2 + drop, S.dark[1], 200); }
  for (const x of [5, 77]) p.rect(x, 16, 2, 34, S.wood[2]);
  cube(p, 5, 46, 74, 3, 10, S.wood, 0.5); for (let i = 0; i < 74; i += 9) p.rect(5 + i, 50, 1, 9, S.wood[1]); p.rect(5, 45, 74, 1, S.wood[5]);
  tiny(p, 'SNACKS', 30, 52, S.gold[4]); // jars, a bell, a lucky cat that isn't
  slab(p, 9, 37, 8, 10, S.glass, 0.7); for (const [a, b, c] of [[10, 42, S.red], [13, 43, S.gold], [11, 45, S.leaf], [14, 40, S.pink]]) p.rect(a, b, 2, 2, c[4]); p.rect(9, 36, 8, 2, S.red[3]);
  slab(p, 19, 39, 7, 8, S.glass, 0.7); p.rect(20, 42, 5, 4, S.orange[4]); p.rect(19, 38, 7, 2, S.blue[3]); disc(p, 63, 45, 3, 2, S.gold[4]); p.set(63, 42, S.gold[2]); p.rect(69, 38, 7, 9, S.card[4]); p.rect(70, 40, 5, 3, S.red[3]); p.rect(71, 36, 1, 3, S.leaf[4]); p.rect(73, 36, 1, 3, S.red[4]);
  p.outline(hex('#1e1624'));
  return spr(p, 42, 59);
});

// ================= OUTDOORS: things on the street =================
const wheel = (p, x, y, r = 6) => { disc(p, x, y, r, r, S.tire[1]); disc(p, x - 0.4, y - 0.4, r - 1, r - 1, S.tire[2]); disc(p, x, y, r * 0.55, r * 0.55, S.steel[2]); disc(p, x - 0.5, y - 0.5, r * 0.4, r * 0.4, S.steel[4]); p.set(x, y, S.steel[1]); };
export const shelter = () => memo('shelter', () => { // our bus stop: a bent tin roof, a bench, a route sign and a lamp that still works
  const p = new Pix(104, 74), L = 6, R = 80;
  for (let j = 22; j < 58; j++) for (let i = L + 3; i < R - 2; i++) { const d = (i + j) % 30; let c = at(S.glass, 0.5 + (d < 6 ? 0.24 : d === 9 ? 0.2 : 0) - (j - 22) / 120, i, j); p.set(i, j, c); }
  for (const x of [L, 30, 55, R - 3]) { box(p, x, 18, 3, 50, S.orange, 0.42); p.rect(x, 18, 1, 50, S.orange[4]); }
  p.rect(L, 56, R - L, 2, S.orange[2]);
  // taped crack and a poster
  p.line(12, 28, 20, 36, WHITE); p.line(20, 36, 17, 46, WHITE); p.line(20, 36, 27, 38, WHITE); p.rect(16, 34, 9, 3, S.steel[4]);
  box(p, 59, 26, 16, 24, S.purple, 0.5); p.rect(59, 26, 16, 1, S.purple[5]); disc(p, 67, 34, 5, 4, S.gold[4]); p.rect(65, 33, 1, 2, INK); p.rect(69, 33, 1, 2, INK); p.rect(65, 37, 5, 1, INK); tiny(p, 'SOON', 60, 43, WHITE);
  // bench
  box(p, 10, 50, 66, 4, S.wood, 0.85); p.rect(10, 54, 66, 3, S.wood[2]); p.rect(10, 50, 66, 1, S.wood[5]); for (const x of [15, 41, 68]) { p.rect(x, 57, 3, 9, S.dark[2]); p.rect(x, 57, 1, 9, S.dark[4]); } p.rect(22, 46, 8, 5, S.card[4]); p.rect(22, 46, 8, 1, S.card[5]); p.rect(24, 44, 3, 2, S.card[2]); can(p, 46, 46, '#4c9cc0');
  // roof
  for (let i = 0; i < 84; i++) { const y = 8 + Math.round(Math.sin(i / 84 * 3.14) * -4 + (i > 58 ? (i - 58) * 0.14 : 0)); for (let j = 0; j < 13; j++) { const rib = i % 6; let v = 0.72 - j / 18 + (rib === 0 ? 0.2 : rib === 3 ? -0.2 : 0); let c = at(S.orange, v, i, j, 0.5); if (noise(i / 5, j / 5, 4) > 0.74) c = at(S.rust, 0.4, i, j); p.set(2 + i, y + j, j === 12 ? S.orange[0] : c); } }
  p.rect(40, 20, 6, 3, S.glow[4]); p.rect(41, 23, 4, 1, S.glow[5]);
  // route sign
  p.rect(92, 14, 2, 56, S.steel[3]); p.rect(92, 14, 1, 56, S.steel[5]); disc(p, 93, 10, 9, 9, S.white[4]); disc(p, 93, 10, 7.6, 7.6, S.teal[2]); big(p, 'B', 90, 7, WHITE, { bold: 1 }); slab(p, 84, 22, 18, 10, S.gold, 0.7); tiny(p, 'LATE', 86, 25, INK); p.rect(89, 69, 8, 2, S.stone[3]);
  p.outline(hex('#20161c'));
  return spr(p, 44, 69);
});
export const dumpster = () => memo('dump', () => {
  const p = new Pix(54, 48), r = S.green;
  disc(p, 16, 12, 9, 6, (u, v, x, y) => at(S.bag, 0.6 - (u + v) * 0.3, x, y)); disc(p, 27, 11, 6, 5, (u, v, x, y) => at(S.white, 0.6 - (u + v) * 0.3, x, y)); p.rect(20, 4, 9, 8, S.card[4]); p.rect(20, 4, 9, 1, S.card[5]); p.line(10, 6, 5, 1, S.wood[4]);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 48; i++) { const open = i < 25; if (open) { if (j > 5) p.set(3 + i, 11 + j, S.dark[1]); } else p.set(3 + i, 11 + j, at(S.dark, 0.72 - j / 20, i, j)); }
  p.rect(28, 11, 23, 1, S.dark[5]);
  for (let j = 0; j < 23; j++) for (let i = 0; i < 48; i++) { if (i < j * 0.12 || i > 47 - j * 0.12) continue; let v = 0.6 - j / 60 - (i > 40 ? 0.16 : 0) + (noise(i / 7, j / 6, 5) - 0.5) * 0.3; const rib = i % 12; if (rib === 0) v += 0.26; if (rib === 11) v -= 0.2; p.set(3 + i, 18 + j, j < 3 ? r[j === 0 ? 5 : 3] : noise(i / 4, j / 5, 12) > 0.78 ? at(S.rust, 0.5, i, j) : at(r, v, i, j)); }
  p.rect(0 + 1, 22, 4, 8, S.steel[2]); p.rect(49, 22, 4, 8, S.steel[1]);
  p.rect(13, 25, 3, 5, WHITE); p.rect(22, 25, 3, 5, WHITE); p.rect(14, 27, 2, 3, INK); p.rect(23, 27, 2, 3, INK); for (let i = 0; i < 13; i++) p.set(13 + i, 33 + Math.round(Math.sin(i / 12 * 3.14) * 3), WHITE); // painted on with love
  tiny(p, 'FEED', 32, 28, S.gold[4]); tiny(p, 'ME', 36, 34, S.gold[4]);
  for (const x of [8, 42]) disc(p, x, 43, 3, 3, S.dark[1]);
  p.outline(r[0]);
  return spr(p, 27, 45);
});
export const deadCar = () => memo('car', () => { // up on blocks, home to something
  const p = new Pix(88, 46), r = S.blue, ru = S.rust;
  const paintAt = (x, y, v) => noise(x / 7, y / 5, 6) > 0.66 || y > 31 && noise(x / 4, y / 4, 8) > 0.5 ? at(ru, v, x, y) : at(r, v, x, y);
  // roof, windows
  poly(p, [[26, 16], [33, 4], [57, 4], [66, 16]], (u, v, x, y) => paintAt(x, y, 0.85 - v * 0.2));
  poly(p, [[29, 16], [35, 7], [44, 7], [44, 16]], (u, v, x, y) => at(S.glass, 0.3 + ((x + y) % 14 < 5 ? 0.34 : 0), x, y)); poly(p, [[47, 16], [47, 7], [56, 7], [62, 16]], (u, v, x, y) => at(S.glass, 0.24 + ((x + y) % 14 < 4 ? 0.3 : 0), x, y));
  p.line(50, 9, 54, 12, WHITE); p.line(54, 12, 52, 15, WHITE); p.line(54, 12, 58, 13, WHITE);
  // body
  poly(p, [[4, 20], [9, 16], [80, 16], [84, 20], [84, 31], [4, 31]], (u, v, x, y) => paintAt(x, y, 0.72 - v * 0.42));
  p.rect(8, 16, 72, 1, r[5]); p.rect(4, 24, 80, 1, S.steel[4]); p.rect(4, 25, 80, 1, r[1]);
  for (const x of [28, 46, 65]) p.line(x, 17, x, 30, r[1]); p.rect(39, 20, 4, 1, S.steel[5]); p.rect(57, 20, 4, 1, S.steel[5]);
  poly(p, [[47, 17], [64, 17], [64, 30], [47, 30]], (u, v, x, y) => noise(x / 5, y / 4, 3) > 0.7 ? ru[3] : at(S.mustard, 0.62 - v * 0.34, x, y)); p.rect(57, 20, 4, 1, S.steel[5]); // the one yellow door
  p.rect(4, 19, 3, 4, S.gold[5]); p.rect(82, 19, 2, 4, S.red[3]); box(p, 1, 27, 6, 3, S.steel, 0.7); box(p, 81, 27, 6, 3, S.steel, 0.5);
  // empty arches and cinder blocks
  for (const x of [19, 70]) { disc(p, x, 31, 8, 7.4, S.dark[1]); disc(p, x, 28, 3, 3, S.steel[1]); }
  p.rect(5, 31, 78, 2, S.dark[1]);
  for (const x of [13, 64]) { slab(p, x, 32, 13, 5, S.stone, 0.6); slab(p, x + 1, 37, 13, 5, S.stone, 0.5); for (const q of [3, 8]) { p.rect(x + q, 33, 3, 3, S.stone[0]); p.rect(x + 1 + q, 38, 3, 3, S.stone[0]); } }
  // a bird's nest on the roof, a paper under the wiper, weeds
  disc(p, 40, 4, 5, 2.4, S.dry[2]); disc(p, 40, 3, 3.4, 1.2, S.dry[1]); p.set(39, 2, WHITE); p.set(41, 2, WHITE); p.rect(66, 12, 6, 4, S.gold[4]); p.rect(67, 13, 4, 1, S.red[2]);
  for (let i = 0; i < 22; i++) { const x = 6 + i * 3.6, h = 3 + hash(i, 3) * 8; p.line(x, 42, x + (hash(i, 5) - 0.5) * 4, 42 - h, S.leaf[2 + (i % 3)]); }
  p.outline(hex('#1a1626'));
  return spr(p, 44, 42);
});
export const poundTruck = () => memo('truck', () => { // comes for monsters nobody signed for
  const p = new Pix(100, 60), r = S.white, o = S.orange;
  // box with a barred window
  slab(p, 3, 7, 62, 38, r, 0.56); for (let j = 8; j < 44; j++) for (let i = 4; i < 64; i++) if (noise(i / 9, j / 8, 7) > 0.74) p.set(i, j, at(r, 0.4, i, j)); box(p, 3, 34, 62, 5, o, 0.55); p.rect(3, 34, 62, 1, o[5]); p.rect(3, 4, 62, 3, r[5]); p.rect(3, 7, 62, 1, r[1]);
  big(p, 'POUND', 11, 23, S.red[2], { bold: 1, gap: 2, sh: r[2] });
  box(p, 10, 11, 42, 9, S.dark, 0.2); p.rect(10, 11, 42, 1, S.dark[0]); p.rect(16, 14, 2, 2, S.gold[4]); p.rect(20, 14, 2, 2, S.gold[4]); p.rect(38, 15, 2, 1, S.ooze[4]); p.rect(42, 15, 2, 1, S.ooze[4]); for (let i = 12; i < 52; i += 4) { p.rect(i, 11, 1, 9, S.steel[4]); } p.rect(9, 20, 44, 1, S.steel[5]); // someone is in there
  // cab
  poly(p, [[65, 13], [80, 13], [88, 27], [95, 29], [95, 45], [65, 45]], (u, v, x, y) => at(r, 0.74 - v * 0.34 - u * 0.1, x, y)); poly(p, [[69, 16], [79, 16], [85, 27], [69, 27]], (u, v, x, y) => at(S.glass, 0.3 + ((x + y) % 16 < 6 ? 0.34 : 0), x, y)); p.rect(65, 34, 30, 5, o[3]); p.rect(65, 34, 30, 1, o[5]); p.rect(66, 14, 1, 31, r[1]); p.rect(71, 31, 4, 1, S.steel[1]); p.rect(92, 31, 3, 4, S.gold[5]); box(p, 88, 42, 9, 4, S.steel, 0.55);
  p.rect(70, 9, 9, 4, o[4]); p.rect(70, 9, 9, 1, o[5]); p.rect(71, 10, 3, 2, WHITE); p.rect(69, 13, 11, 1, S.dark[1]);
  // a net on a pole, strapped on the roof
  p.rect(8, 2, 40, 1, S.wood[3]); p.rect(8, 3, 40, 1, S.wood[1]); disc(p, 54, 4, 6, 3.4, S.wood[2]); disc(p, 54, 4, 4.6, 2.2, S.steel[3]); for (let i = 50; i < 59; i += 2) p.rect(i, 3, 1, 3, S.steel[1]);
  p.rect(3, 45, 92, 3, S.dark[1]); for (const x of [18, 80]) { disc(p, x, 46, 9, 8, S.dark[0]); wheel(p, x, 48, 7); }
  speck(p, 4, 38, 60, 6, S.card[2], 26, 3); p.rect(28, 41, 14, 4, S.gold[4]); tiny(p, 'BAD', 29, 41, INK);
  p.outline(hex('#22202c'));
  return spr(p, 50, 55);
});
export const tires = (n = 3) => memo('tires' + n, () => {
  const p = new Pix(32, 12 + n * 7 + 6);
  for (let k = 0; k < n; k++) { const y = p.h - 8 - k * 7, x = 16 + (k % 2 ? 1.5 : -0.5); disc(p, x, y + 1, 12.4, 6, S.tire[1]); for (let j = 0; j < 5; j++) for (let i = -12; i <= 12; i++) if (Math.abs(i) < 12.2) p.set(x + i, y - 3 + j + Math.round(Math.sqrt(1 - (i / 12.6) ** 2) * 4), at(S.tire, 0.5 - i / 34 + ((i + 20) % 3 === 0 ? -0.24 : 0), i, j)); disc(p, x, y - 3, 12.4, 5.6, (u, v, a, b) => at(S.tire, 0.62 - (u + v) * 0.24, a, b)); if (k === n - 1) { disc(p, x, y - 3, 6.4, 2.8, S.tire[0]); disc(p, x, y - 2.4, 5.6, 1.8, S.leaf[2]); p.line(x - 1, y - 2, x - 3, y - 9, S.leaf[4]); p.line(x + 1, y - 2, x + 3, y - 10, S.leaf[3]); p.set(x + 3, y - 11, S.gold[4]); p.set(x + 2, y - 10, S.gold[4]); p.set(x + 4, y - 10, S.gold[5]); } }
  p.outline(S.tire[0]);
  return spr(p, 16, p.h - 2);
});
export const chain = (w = 48, k = 0) => memo('chain' + w + k, () => { // chain-link fence. k 1: somebody's shortcut, k 2: with a sign
  const p = new Pix(w + 4, 42), H = 32;
  for (let j = 0; j < H; j++) for (let i = 0; i < w; i++) { if (k === 1 && ((i - w / 2) / 11) ** 2 + ((j - H) / 21) ** 2 < 1) { if (((i - w / 2) / 11) ** 2 + ((j - H) / 21) ** 2 > 0.8 && hash(i, j) > 0.4) p.set(2 + i, 6 + j, S.steel[3]); continue; } const a = (i + j) % 6, b = (i - j + 60) % 6; if (a === 0) p.set(2 + i, 6 + j, S.steel[4], 235); else if (b === 0) p.set(2 + i, 6 + j, S.steel[2], 235); }
  for (let i = 0; i < w; i++) { p.set(2 + i, 5, S.steel[5]); p.set(2 + i, 6, S.steel[3]); p.set(2 + i, 7, S.steel[1]); }
  for (const x of [2, w - 1]) { p.rect(x, 3, 3, 36, S.steel[3]); p.rect(x, 3, 1, 36, S.steel[5]); p.rect(x + 2, 3, 1, 36, S.steel[1]); p.rect(x - 0, 2, 3, 1, S.steel[4]); }
  if (k === 2) { slab(p, w / 2 - 17, 12, 38, 17, S.white, 0.62); tiny(p, 'KEEP OUT', w / 2 - 14, 14, S.red[2]); tiny(p, 'MOSTLY', w / 2 - 10, 21, INK); }
  for (let i = 0; i < w; i += 2) if (hash(i, k, 9) > 0.5 && !(k === 1 && Math.abs(i - w / 2) < 12)) { const h = 3 + hash(i, 8, k) * 7; p.line(2 + i, 39, 2 + i + (hash(i, 2) - 0.5) * 4, 39 - h, (hash(i, 4) > 0.6 ? S.dry : S.leaf)[3 + (i % 2)]); }
  return spr(p, Math.round(w / 2) + 2, 39);
});
export const powerPole = () => memo('pole', () => {
  const p = new Pix(56, 132), r = S.wood;
  for (let j = 0; j < 124; j++) for (let i = 0; i < 5; i++) p.set(26 + i, 5 + j, at(r, 0.66 - i * 0.14 + (noise(i, j / 7, 3) - 0.5) * 0.3, i, j));
  for (const [y, w] of [[13, 46], [25, 34]]) { box(p, 28 - w / 2, y, w, 3, r, 0.66); p.rect(28 - w / 2, y + 3, w, 1, r[1]); for (const q of [0.08, 0.3, 0.72, 0.94]) { p.rect(28 - w / 2 + w * q, y - 4, 2, 4, S.teal[4]); p.set(28 - w / 2 + w * q, y - 4, S.teal[5]); } }
  slab(p, 32, 30, 11, 16, S.steel, 0.5); disc(p, 37.5, 30, 5.4, 2, S.steel[4]); p.line(37, 28, 40, 20, S.dark[1]); p.line(26, 28, 12, 17, r[2]);
  // old shoes on the line, and flyers
  p.line(14, 28, 14, 34, WHITE); p.rect(12, 34, 5, 3, S.red[3]); p.rect(12, 36, 5, 1, WHITE); p.rect(24, 92, 9, 10, PAPER); p.rect(25, 94, 7, 4, S.orange[3]); p.rect(25, 100, 6, 1, S.stone[2]); p.rect(25, 104, 7, 6, S.pink[4]); for (let i = 0; i < 9; i++) p.set(26 + hash(i, 3) * 5, 88 + hash(i, 4) * 26, S.steel[5]);
  p.outline(r[0]);
  return spr(p, 28, 128);
});
export const streetLamp = () => memo('slamp', () => {
  const p = new Pix(34, 86), r = S.teal;
  p.rect(8, 14, 3, 66, r[2]); p.rect(8, 14, 1, 66, r[4]); box(p, 6, 70, 7, 12, r, 0.4); p.rect(6, 70, 7, 1, r[4]); p.rect(4, 81, 11, 2, r[1]);
  curve(p, 9, 14, 24, 10, -8, r[3], 2, r[1]); slab(p, 19, 9, 12, 5, r, 0.6); p.rect(21, 14, 8, 2, S.glow[4]); p.rect(22, 16, 6, 1, S.glow[5]);
  p.rect(4, 40, 11, 7, S.gold[4]); tiny(p, 'YAS', 4, 41, INK); p.rect(11, 52, 3, 9, S.pink[3]);
  p.outline(r[0]);
  return spr(p, 9, 82);
});
export const hydrant = () => memo('hyd', () => {
  const p = new Pix(20, 26), r = S.red;
  box(p, 6, 8, 8, 14, r, 0.5); p.rect(6, 8, 2, 14, r[4]); p.rect(12, 8, 2, 14, r[2]); disc(p, 10, 7, 5, 3.6, (u, v) => r[v < -0.2 ? 5 : 3]); p.rect(9, 1, 3, 3, S.gold[4]); p.rect(3, 11, 3, 4, S.gold[3]); p.rect(14, 11, 3, 4, S.gold[2]); disc(p, 10, 14, 2.6, 2.6, S.gold[4]); p.set(10, 14, S.gold[1]); box(p, 4, 21, 12, 3, r, 0.3); p.rect(4, 21, 12, 1, r[4]);
  p.set(8, 9, WHITE); p.set(12, 9, WHITE); // googly, if you look long enough
  p.outline(r[0]); return spr(p, 10, 23);
});
export const mailboxes = () => memo('mails', () => {
  const p = new Pix(44, 38);
  p.rect(9, 22, 3, 13, S.wood[2]); p.rect(32, 22, 3, 13, S.wood[2]); cube(p, 3, 4, 38, 4, 16, S.steel, 0.5);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = 4 + i * 9, y = 9 + j * 7; slab(p, x, y, 8, 6, [S.steel, S.blue, S.steel, S.mint][(i + j * 3) % 4], 0.55); p.rect(x + 2, y + 2, 4, 1, S.dark[1]); p.set(x + 6, y + 4, S.gold[4]); }
  p.rect(14, 12, 6, 4, WHITE); p.rect(15, 15, 6, 4, PAPER); p.rect(15, 15, 6, 1, S.pink[3]); p.rect(33, 17, 5, 6, S.gold[4]); p.rect(20, 32, 6, 3, WHITE); p.rect(24, 34, 5, 2, S.pink[4]); p.rect(6, 1, 8, 3, S.card[4]); p.rect(6, 3, 8, 1, S.card[2]);
  p.outline(S.steel[0]); return spr(p, 22, 35);
});
export const cart = (k = 0) => memo('cart' + k, () => { // shopping cart. k 1: with something in it
  const p = new Pix(36, 34);
  if (k) { disc(p, 15, 10, 8, 6, (u, v, x, y) => at(S.bag, 0.6 - (u + v) * 0.3, x, y)); p.rect(20, 2, 5, 12, S.mustard[4]); p.rect(20, 2, 1, 12, S.mustard[5]); disc(p, 11, 7, 3, 3, S.red[4]); }
  poly(p, [[4, 8], [30, 6], [27, 22], [8, 22]], (u, v, x, y) => (x % 3 === 0 || y % 3 === 0) ? S.steel[y % 3 === 0 ? 4 : 3] : k ? null : null);
  p.line(4, 8, 30, 6, S.steel[5]); p.line(4, 9, 8, 22, S.steel[4]); p.line(30, 7, 27, 22, S.steel[2]); p.line(8, 22, 27, 22, S.steel[4]); p.line(30, 6, 34, 3, S.steel[4]); p.rect(32, 2, 4, 2, S.red[3]); p.line(10, 22, 8, 27, S.steel[2]); p.line(26, 22, 28, 27, S.steel[2]); p.line(8, 27, 28, 27, S.steel[3]);
  for (const x of [9, 28]) { disc(p, x, 29.5, 2.4, 2.4, S.dark[1]); p.set(x, 29, S.steel[4]); }
  return spr(p, 18, 32);
});
export const cone = (k = 0) => memo('cone' + k, () => {
  if (k) { const o = [C(S.orange, 9, -4, 4, -6, -3.4, 1.2), E(S.orange, 11, -4, 2, 5.6), C(S.white, 4, -3.8, 3.2, 1, -3.7, 2.7)]; return spr(paint(o, { w: 32, h: 16, ox: 14, oy: 13 }), 14, 13); }
  const p = new Pix(18, 22); poly(p, [[8, 1], [10, 1], [14, 17], [4, 17]], (u, v, x, y) => (v > 0.34 && v < 0.54) || (v > 0.74 && v < 0.84) ? S.white[u < 0.6 ? 5 : 3] : at(S.orange, 0.74 - u * 0.5, x, y)); box(p, 2, 17, 14, 3, S.orange, 0.5); p.rect(2, 17, 14, 1, S.orange[5]); p.rect(2, 19, 14, 1, S.orange[1]); p.outline(S.orange[0]); return spr(p, 9, 20);
});
export const roadblock = (k = 0) => memo('rblock' + k, () => {
  const p = new Pix(58, 44);
  for (const x of [8, 46]) { p.line(x, 12, x - 4, 39, S.wood[3]); p.line(x + 1, 12, x - 3, 39, S.wood[2]); p.line(x + 1, 12, x + 5, 39, S.wood[4]); p.line(x + 2, 12, x + 6, 39, S.wood[1]); }
  for (const y of [13, 25]) for (let j = 0; j < 8; j++) for (let i = 0; i < 52; i++) { const st = Math.floor((i + j + 40) / 7) % 2, r = st ? S.orange : S.white; p.set(3 + i, y + j, j === 0 ? r[5] : j === 7 ? r[1] : at(r, 0.6 - i / 260 + (noise(i / 5, j / 3, k) - 0.5) * 0.24, i, j)); }
  for (const x of [8, 46]) { p.rect(x - 1, 6, 6, 6, S.gold[3]); p.rect(x, 5, 4, 1, S.gold[4]); p.rect(x, 7, 2, 2, S.gold[5]); p.rect(x - 1, 12, 6, 1, S.dark[1]); }
  if (k === 1) { slab(p, 15, 13, 28, 18, S.white, 0.7); tiny(p, 'ROAD', 21, 16, INK); tiny(p, 'NO', 25, 23, S.red[2]); }
  p.outline(hex('#2a1810')); return spr(p, 29, 40);
});
export const barSign = (open = 0) => memo('barsign' + open, () => { // this way to the bar
  const p = new Pix(44, 50); box(p, 20, 20, 4, 27, S.wood, 0.5); p.rect(20, 20, 1, 27, S.wood[5]);
  poly(p, [[3, 5], [32, 5], [41, 13], [32, 22], [3, 22]], (u, v, x, y) => at(S.wood, 0.7 - v * 0.2 + (noise(x / 9, y / 1.6, 3) - 0.5) * 0.4, x, y)); p.rect(3, 5, 29, 1, S.wood[5]); big(p, 'BAR', 7, 10, S.gold[5], { bold: 1, sh: S.wood[0] });
  slab(p, 8, 25, 28, 9, S.white, 0.7); if (open) tiny(p, 'OPEN', 14, 27, S.leaf[2]); else { tiny(p, 'CLOSED', 10, 27, S.red[2]); p.line(9, 33, 34, 27, S.leaf[3]); } p.rect(8, 24, 1, 2, S.steel[1]); p.outline(S.wood[0]); return spr(p, 22, 47);
});
export const drain = () => memo('drain', () => {
  const p = new Pix(38, 20); slab(p, 2, 2, 34, 6, S.stone, 0.72); box(p, 4, 8, 30, 6, S.dark, 0.02); p.rect(2, 8, 2, 7, S.stone[3]); p.rect(34, 8, 2, 7, S.stone[1]); for (let i = 7; i < 34; i += 4) { p.rect(i, 8, 1, 6, S.steel[2]); } p.rect(3, 14, 32, 2, S.stone[2]); p.set(14, 11, S.gold[4]); p.set(17, 11, S.gold[4]); p.rect(26, 14, 5, 3, S.olive[3]); p.rect(26, 14, 5, 1, S.olive[4]); p.outline(S.stone[0]); return spr(p, 19, 16); // two eyes in there
});
export const rail = (w = 48) => memo('rail' + w, () => { // the canal rail, once painted yellow
  const p = new Pix(w + 4, 28), r = S.gold; for (const y of [5, 13]) for (let i = 0; i < w; i++) { const ru = noise(i / 5, y, 4) > 0.62; p.set(2 + i, y, ru ? S.rust[4] : r[4]); p.set(2 + i, y + 1, ru ? S.rust[3] : r[3]); p.set(2 + i, y + 2, ru ? S.rust[1] : r[1]); }
  for (let x = 2; x < w; x += 23) { p.rect(x, 3, 4, 22, r[2]); p.rect(x, 3, 1, 22, r[4]); p.rect(x + 3, 3, 1, 22, S.rust[1]); p.rect(x - 1, 23, 6, 2, S.stone[2]); } p.outline(hex('#33200e')); return spr(p, Math.round(w / 2) + 2, 25);
});
export const board = () => memo('board', () => { // everybody's news
  const p = new Pix(56, 58); for (const x of [7, 45]) { box(p, x, 10, 4, 45, S.wood, 0.45); p.rect(x, 10, 1, 45, S.wood[4]); }
  poly(p, [[2, 10], [8, 2], [48, 2], [54, 10]], (u, v, x, y) => at(S.teal, 0.8 - v * 0.4 + (x % 5 === 0 ? -0.2 : 0), x, y)); p.rect(2, 10, 52, 1, S.teal[1]);
  box(p, 5, 11, 46, 29, S.wood, 0.4); box(p, 8, 13, 40, 25, S.card, 0.45);
  const n = (x, y, w, h, c, f) => { p.rect(x, y, w, h, c); p.rect(x + w - 1, y, 1, h, mix(c, [40, 20, 40], 0.3)); p.rect(x, y + h - 1, w, 1, mix(c, [40, 20, 40], 0.3)); p.set(x + (w >> 1), y, S.red[4]); f && f(x, y); };
  n(9, 14, 13, 15, hex('#fbf1cf'), (x, y) => { disc(p, x + 6.5, y + 6, 3.4, 3, S.orange[3]); p.set(x + 4, y + 2, S.orange[2]); p.set(x + 8, y + 2, S.orange[2]); p.rect(x + 2, y + 11, 9, 1, S.stone[1]); }); n(24, 13, 11, 10, S.pink[4], (x, y) => { p.rect(x + 2, y + 3, 7, 1, S.pink[1]); p.rect(x + 2, y + 5, 5, 1, S.pink[1]); }); n(37, 15, 10, 13, S.teal[4], (x, y) => { p.rect(x + 3, y + 3, 1, 5, INK); p.rect(x + 6, y + 2, 1, 5, INK); p.rect(x + 3, y + 2, 4, 1, INK); p.rect(x + 2, y + 7, 2, 2, INK); p.rect(x + 5, y + 6, 2, 2, INK); }); n(23, 25, 14, 11, S.gold[4], (x, y) => { tiny(p, 'HUH', x + 1, y + 3, INK); }); n(10, 30, 11, 7, S.white[5], (x, y) => { for (let i = 0; i < 11; i += 2) p.rect(x + i, y + 4, 1, 4, S.stone[1]); p.rect(x + 1, y + 1, 8, 1, S.red[2]); }); n(39, 29, 9, 9, S.leaf[4], (x, y) => { p.rect(x + 2, y + 3, 5, 3, S.leaf[1]); });
  p.outline(S.wood[0]); return spr(p, 28, 55);
});
export const chair = (c = 'teal') => memo('chair' + c, () => { const p = new Pix(26, 30), r = S[c]; p.line(5, 27, 19, 15, S.steel[3]); p.line(20, 27, 6, 15, S.steel[4]); p.rect(4, 3, 2, 15, S.steel[4]); p.rect(20, 3, 2, 15, S.steel[2]); for (let j = 0; j < 11; j++) for (let i = 0; i < 14; i++) p.set(6 + i, 4 + j, (Math.floor(i / 3) + Math.floor(j / 3)) % 2 ? S.white[4] : r[3]); for (let j = 0; j < 4; j++) for (let i = 0; i < 17; i++) p.set(4 + i, 15 + j, j === 3 ? r[1] : Math.floor(i / 3) % 2 ? S.white[5] : r[4]); p.rect(3, 13, 3, 2, S.steel[5]); p.rect(20, 13, 3, 2, S.steel[4]); p.outline(r[0]); return spr(p, 13, 28); });
export const rug = () => memo('rug', () => { // round, woven, flat on the grass. ay is its top edge
  const p = new Pix(76, 48); disc(p, 38, 24, 36, 21, (u, v, x, y) => { const d = Math.sqrt(u * u + v * v), a = Math.atan2(v, u), k = Math.floor(d * 8); let c = [S.gold[4], S.purple[3], S.orange[3], S.teal[3], S.white[4], S.purple[2], S.orange[3], S.gold[3]][clamp(k, 0, 7)]; if ((k === 3 || k === 6) && Math.cos(a * 12) > 0.3) c = k === 3 ? S.gold[4] : S.purple[1]; if (k === 4 && Math.cos(a * 16) > 0.5) c = S.red[3]; return mix(c, (x + y) % 2 ? [255, 240, 200] : [40, 10, 40], 0.1); });
  for (let a = 0; a < 60; a++) { const t = a / 60 * 6.283; p.set(Math.round(38 + Math.cos(t) * 37), Math.round(24 + Math.sin(t) * 22.4), S.white[4]); } return spr(p, 38, 1);
});
export const drum = (k = 0) => memo('drum' + k, () => { const c = k ? S.teal : S.red; return spr(paint([C(c, 0, -3.4, 5.4, 0, -9, 7, { tex: (x, y) => (Math.abs((x + 40) % 4 - 2) < 0.6 ? 0.3 : 0) }), E(S.white, 0, -13, 7.4, 3, { up: 0.1 }), E(S.card, 0, -13.2, 5, 1.8, { up: 0.1 })], { w: 20, h: 22, ox: 10, oy: 19 }), 10, 19); });
export const bench = () => memo('bench', () => { const p = new Pix(46, 28); for (const y of [3, 8]) { box(p, 3, y, 40, 4, S.green, 0.6); p.rect(3, y, 40, 1, S.green[5]); p.rect(3, y + 3, 40, 1, S.green[1]); } box(p, 2, 14, 42, 5, S.green, 0.75); p.rect(2, 14, 42, 1, S.green[5]); p.rect(2, 18, 42, 1, S.green[1]); for (const x of [6, 37]) { p.rect(x, 12, 3, 13, S.dark[2]); p.rect(x, 12, 1, 13, S.dark[4]); } p.rect(17, 8, 12, 4, S.gold[3]); p.rect(18, 9, 9, 1, S.gold[1]); p.outline(S.green[0]); return spr(p, 23, 25); });
export const jersey = (w = 40) => memo('jersey' + w, () => { const p = new Pix(w + 8, 32); for (let j = 0; j < 24; j++) { const e = j < 14 ? 0 : Math.round((j - 14) * 0.4); for (let i = -e; i < w + e; i++) p.set(4 + i, 4 + j, j < 4 ? at(S.stone, 0.95, i, j) : at(S.stone, 0.62 - j / 60 + (j === 14 ? 0.24 : 0) + (noise(i / 8, j / 9, w) - 0.5) * 0.3, i, j)); } for (let i = 0; i < 4; i++) poly(p, [[8 + i * 10, 10], [13 + i * 10, 10], [10 + i * 10, 16], [5 + i * 10, 16]], S.gold[3]); p.outline(S.stone[0]); return spr(p, (w >> 1) + 4, 28); });
export const crate = () => memo('crate', () => { const p = new Pix(30, 30); cube(p, 3, 3, 24, 7, 17, S.wood, 0.55); for (const y of [15, 20]) p.rect(4, y, 22, 1, S.wood[1]); p.line(4, 11, 25, 26, S.wood[4]); p.line(4, 12, 25, 27, S.wood[1]); for (const [x, y] of [[5, 12], [24, 12], [5, 24], [24, 24]]) p.set(x, y, S.steel[5]); tiny(p, 'FISH', 7, 5, S.wood[1]); p.outline(S.wood[0]); return spr(p, 15, 27); });
export const trashCan = () => memo('tcan', () => { const p = new Pix(28, 36); poly(p, [[5, 13], [23, 13], [21, 33], [7, 33]], (u, v, x, y) => at(S.steel, 0.72 - u * 0.6 + (x % 4 === 0 ? -0.16 : 0), x, y)); disc(p, 14, 33, 7, 1.6, S.steel[1]); p.rect(5, 18, 18, 1, S.steel[1]); disc(p, 14, 13, 9.4, 3.4, S.dark[1]); disc(p, 11, 9, 5, 4, (u, v) => S.white[u + v < 0 ? 5 : 3]); disc(p, 17, 9, 5, 4.4, (u, v, x, y) => at(S.bag, 0.6 - (u + v) * 0.3, x, y)); p.rect(9, 3, 3, 7, S.gold[4]); p.rect(12, 5, 5, 2, S.gold[3]); disc(p, 20, 6, 6, 2.4, S.steel[2]); disc(p, 20, 5.4, 6, 2, S.steel[4]); p.outline(S.steel[0]); return spr(p, 14, 34); });
export const block = () => memo('cblock', () => { const p = new Pix(32, 26); cube(p, 3, 3, 26, 8, 11, S.stone, 0.55); for (const x of [6, 17]) { p.rect(x, 14, 8, 6, S.stone[0]); p.rect(x, 19, 8, 1, S.stone[3]); } speck(p, 3, 3, 26, 18, S.stone[2], 16, 4); disc(p, 9, 4, 5, 2, S.leaf[3]); disc(p, 8, 3.6, 3, 1, S.leaf[4]); p.outline(S.stone[0]); return spr(p, 16, 23); });
export const mattress = () => memo('matt', () => { const p = new Pix(40, 24); poly(p, [[7, 3], [37, 5], [34, 17], [3, 15]], (u, v, x, y) => { const s = (x + y) % 6 === 0 || (x - y + 60) % 6 === 0; let c = at(S.blue, s ? 0.6 : 0.92, x, y, 0.3); if (Math.hypot(x - 25, (y - 11) * 1.5) < 5) c = mix(c, S.card[3], 0.6); return c; }); poly(p, [[3, 15], [34, 17], [34, 21], [3, 19]], (u, v, x) => S.blue[x % 5 === 0 ? 2 : 3]); p.line(28, 6, 31, 2, S.steel[4]); p.set(32, 3, S.steel[5]); p.set(33, 1, S.steel[4]); p.outline(S.blue[0]); return spr(p, 20, 21); });
export const lotSign = () => memo('lots', () => { const p = new Pix(76, 60); for (const x of [10, 60]) { box(p, x, 34, 4, 23, S.wood, 0.4); } slab(p, 3, 4, 70, 33, S.white, 0.66); box(p, 5, 6, 66, 14, S.blue, 0.8); poly(p, [[10, 20], [22, 10], [34, 20]], S.leaf[3]); poly(p, [[28, 20], [44, 8], [60, 20]], S.leaf[2]); disc(p, 62, 11, 3, 3, S.gold[4]); p.rect(20, 14, 12, 6, WHITE); p.rect(20, 13, 12, 1, S.red[3]); // a drawing of the plan: very little
   p.rect(5, 22, 66, 14, S.white[4]); tiny(p, 'FUTURE SITE OF', 11, 23, INK); tiny(p, 'NOTHING', 25, 30, S.red[2]); for (let i = 0; i < 26; i++) p.set(40 + i, 12 + Math.round(Math.sin(i * 0.7) * 3 + i * 0.1), S.purple[3]); p.outline(hex('#2a2030')); return spr(p, 38, 57); });
export const gnome = () => memo('gnome', () => spr(paint([E(S.blue, 0, -4, 4.6, 4.4), E(S.white, 0, -8, 3.6, 3.8), E(SKINS, 0, -10, 3, 2.4), C(S.red, 0, -12, 3.4, 1, -18, 0.8), D('#241822', -1.2, -10.4, 0.6), D('#241822', 1.4, -10.4, 0.6)], { w: 16, h: 24, ox: 8, oy: 21 }), 8, 21));
export const bucket = () => memo('bucket', () => { // the fishing spot: a bucket, a rod in a pipe, a can of worms
  const p = new Pix(40, 58); p.line(10, 52, 34, 4, S.wood[3]); p.line(11, 52, 35, 4, S.wood[5]); p.line(8, 55, 12, 45, S.steel[3]); p.line(9, 55, 13, 45, S.steel[1]); disc(p, 15, 43, 2.6, 2.6, S.steel[4]); p.rect(34, 2, 2, 3, S.red[4]);
  poly(p, [[18, 41], [33, 41], [31, 54], [20, 54]], (u, v, x, y) => at(S.blue, 0.8 - u * 0.5, x, y)); disc(p, 25.5, 41, 7.6, 2.6, S.blue[5]); disc(p, 25.5, 41, 6.2, 1.8, S.teal[2]); poly(p, [[24, 41], [29, 34], [33, 36], [28, 41]], S.steel[4]); p.set(28, 38, INK); p.rect(19, 46, 13, 1, S.blue[1]); slab(p, 2, 50, 6, 6, S.red, 0.6); p.set(3, 49, S.pink[4]); p.set(5, 48, S.pink[4]); p.set(5, 49, S.pink[4]); p.outline(hex('#1c2030')); return spr(p, 20, 55);
});
export const weeds = (s = 0) => memo('weeds' + s, () => { // lot weeds: tall, sunburnt, some in flower
  const p = new Pix(30, 30), n = 9 + (s % 3) * 2;
  for (let i = 0; i < n; i++) { const x = 15 + (hash(i, s) - 0.5) * 18, h = 9 + hash(s, i, 2) * 14, b = (x - 15) * 0.5 + (hash(i, s, 3) - 0.5) * 5, r = hash(i, s, 5) > 0.55 ? S.dry : S.leaf; for (let k = 0; k < h; k++) { const t = k / h, X = x + b * t * t; p.set(Math.round(X), 26 - k, r[clamp(2 + Math.floor(t * 3.4), 1, 5)]); if (k % 4 === 2 && t < 0.8) p.set(Math.round(X) + (k % 8 < 4 ? 1 : -1), 26 - k, r[4]); } if (i % 3 === s % 3) { const X = Math.round(x + b), Y = Math.round(26 - h); const c = [S.gold[4], S.white[5], S.pink[4], S.purple[4]][(s + i) % 4]; for (const [q, w] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) p.set(X + q, Y + w, c); p.set(X, Y, S.gold[5]); } else if (r === S.dry) for (let k = 0; k < 4; k++) p.set(Math.round(x + b) + (k % 2), Math.round(26 - h) - k + 1, S.dry[5]); }
  for (let i = 0; i < 10; i++) { const x = 5 + hash(i, s, 8) * 20; p.line(x, 26, x + (hash(i, s, 9) - 0.5) * 6, 22 - hash(i, s, 7) * 3, S.leaf[2 + (i % 2)]); }
  p.outline(hex('#26361a')); return spr(p, 15, 27);
});
export const tree = (s = 0) => memo('tree' + s, () => { // a street tree in morning light: leaf clumps from back to front, each lit from the top left
  const w = 78, h = 86, p = new Pix(w, h), cx = 39, r = [S.leaf, S.leaf2, S.green][s % 3], T0 = 83;
  for (let j = 0; j < 40; j++) { const half = 3 + (j < 4 ? (4 - j) * 0.9 : 0) - j * 0.02; for (let i = -Math.ceil(half); i <= half; i++) if (Math.abs(i) <= half) p.set(cx + i + Math.round(Math.sin(j / 9 + s) * 1.2), T0 - 1 - j, at(S.wood, 0.62 - i / half * 0.34 + (hash(i, j >> 2, s) - 0.5) * 0.3, i, j)); }
  p.line(cx, T0 - 30, cx - 14, T0 - 44, S.wood[2]); p.line(cx + 1, T0 - 30, cx - 13, T0 - 44, S.wood[3]); p.line(cx + 1, T0 - 28, cx + 15, T0 - 42, S.wood[1]); p.line(cx + 2, T0 - 28, cx + 16, T0 - 42, S.wood[2]);
  const blobs = []; for (let i = 0; i < 17; i++) { const a = i / 17 * 6.283 + hash(i, s) * 0.5, d = i < 6 ? 0.35 : 1; blobs.push([cx + Math.cos(a) * 23 * d, 32 + Math.sin(a) * 18 * d, 8.5 + hash(s, i) * 4]); }
  blobs.push([cx, 30, 15], [cx - 9, 22, 11], [cx + 10, 34, 11]); blobs.sort((a, b) => b[1] - a[1]);
  for (const [bx, by, R] of blobs) for (let y = Math.floor(by - R); y <= by + R; y++) for (let x = Math.floor(bx - R); x <= bx + R; x++) {
    const u = (x - bx) / R, v = (y - by) / R / 0.88, d = u * u + v * v; if (d > 1 - (hash(x, y, s) > 0.5 ? 0.26 : 0)) continue;
    let q = 0.42 - (u * 0.5 + v * 0.75) * 0.44 - ((x - cx) * 0.006 + (y - 32) * 0.008); if (d > 0.62 && v > 0.1) q -= 0.2;
    const lx = Math.floor(x / 3), ly = Math.floor((y + (lx & 1)) / 2); q += (hash(lx, ly, s) - 0.5) * 0.42; p.set(x, y, at(r, q, x, y, 0.3));
  }
  for (let i = 0; i < 16; i++) { const x = Math.floor(cx + (hash(i, s, 3) - 0.6) * 44), y = Math.floor(14 + hash(i, s, 4) * 22); if (p.has(x, y) && p.has(x + 1, y)) { p.set(x, y, r[5]); p.set(x + 1, y, r[5]); } }
  p.outline(r[0]); return spr(p, cx, T0);
});
export const shrub = (s = 0) => memo('shrub' + s, () => { const r = s % 2 ? S.leaf : S.green, o = []; for (const [x, y, q] of [[8, -7, 7], [-8, -7, 7], [0, -12, 8], [0, -6, 8]]) o.push(E(r, x, y, q, q * 0.82, { g: 'b', soft: 1, tex: (a, b) => (hash(Math.floor(a / 2) + 40, Math.floor(b / 1.6) + 40, s + x) - 0.5) * 0.62 })); return spr(paint(o, { w: 34, h: 26, ox: 17, oy: 23 }), 17, 23); });
// The still: a shopping cart of bad ideas. Pure nonsense, no real parts of anything.
const jar = (p, x, y, r, w = 7, h = 9) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, j < 3 ? at(S.glass, 0.8, i, j) : r[clamp(5 - Math.floor(j / 3) - (i > w - 3 ? 1 : 0), 1, 5)]); p.rect(x + 1, y - 2, w - 2, 2, S.gold[2]); p.set(x + 1, y + 2, WHITE); p.set(x + 1, y + 4, WHITE); p.set(x + 3, y + 5, WHITE); for (let j = -2; j < h + 2; j++) for (const i of [-2, -1, w, w + 1]) if (p.has(x + i, y + j)) p.set(x + i, y + j, r[4], 60); };
const battery = (p, x, y) => { cube(p, x, y, 13, 3, 8, S.dark, 0.5); p.rect(x + 1, y + 5, 11, 3, S.gold[3]); p.rect(x + 2, y - 2, 3, 2, S.red[4]); p.rect(x + 8, y - 2, 3, 2, S.steel[4]); };
export const still = () => memo('still', () => {
  const p = new Pix(76, 88);
  p.rect(37, 8, 2, 50, S.wood[3]); p.rect(37, 8, 1, 50, S.wood[5]);
  // drums and junk inside the cart
  slab(p, 26, 38, 15, 20, S.rust, 0.6); disc(p, 33.5, 38, 7.4, 2.6, S.rust[5]); disc(p, 33.5, 38, 5, 1.6, S.ooze[4]); p.rect(26, 46, 15, 1, S.rust[1]); disc(p, 48, 44, 7, 7, (u, v, x, y) => at(S.steel, 0.6 - (u + v) * 0.32, x, y)); p.rect(46, 35, 4, 4, S.steel[3]); disc(p, 48, 45, 3, 3, WHITE); p.line(48, 45, 50, 43, S.red[3]);
  battery(p, 11, 60); battery(p, 14, 48);
  // cart cage
  for (let j = 0; j < 18; j++) for (let i = 0; i < 46; i++) { const l = j * 0.25; if (i < l || i > 45 - l) continue; if (i % 4 === 0 || j % 5 === 0) p.set(14 + i, 50 + j, S.steel[j % 5 === 0 ? 4 : 3]); } p.rect(12, 49, 50, 2, S.steel[5]); p.line(61, 49, 68, 42, S.steel[4]); p.rect(65, 40, 7, 3, S.red[3]); p.rect(16, 70, 42, 2, S.steel[2]); for (const x of [20, 54]) { p.rect(x, 72, 2, 5, S.steel[2]); disc(p, x + 1, 79, 3.4, 3.4, S.dark[1]); disc(p, x + 1, 79, 1.4, 1.4, S.steel[4]); }
  // hoses going nowhere sensible
  curve(p, 33, 37, 48, 35, -13, S.leaf[4], 2, S.leaf[2]); curve(p, 47, 37, 62, 58, 14, S.pink[4], 2, S.pink[2]); curve(p, 18, 47, 28, 40, -10, S.gold[4], 2, S.gold[2]); curve(p, 60, 60, 40, 66, 12, S.teal[4], 2, S.teal[2]); curve(p, 12, 62, 6, 74, 8, S.leaf[4], 2, S.leaf[2]);
  jar(p, 50, 56, S.ooze, 8, 11); jar(p, 26, 59, S.pink, 7, 9); jar(p, 61, 68, S.ooze, 8, 10); jar(p, 2, 71, S.gold, 7, 9); jar(p, 38, 60, S.purple, 6, 8);
  p.set(30, 33, S.ooze[5]); p.set(36, 30, S.ooze[4]); p.set(34, 27, S.ooze[4], 150); p.set(38, 24, S.ooze[4], 120);
  // umbrella: patched, proud
  const um = paint([{ k: 'dome', x: 0, y: 0, rx: 33, ry: 20, n: 7, ramps: [S.purple, S.gold], sc: 4 }], { w: 76, h: 34, ox: 38, oy: 25 }); p.blit(um, 0, 2);
  p.rect(37, 3, 2, 4, S.wood[4]); slab(p, 18, 15, 8, 6, S.steel, 0.7); slab(p, 49, 12, 6, 6, S.red, 0.6); p.line(54, 25, 58, 32, S.purple[1]);
  p.outline(hex('#1c1424')); return spr(p, 38, 82);
});
export const stillSmashed = () => memo('stillx', () => {
  const p = new Pix(92, 52);
  disc(p, 46, 43, 40, 7, (u, v, x, y) => at(S.ooze, 0.42 - v * 0.2 + (noise(x / 5, y / 2, 3) > 0.64 ? 0.4 : 0), x, y)); disc(p, 70, 40, 14, 4, (u, v, x, y) => at(S.pink, 0.6 - v * 0.2, x, y));
  // the cart on its side
  for (let j = 0; j < 22; j++) for (let i = 0; i < 36; i++) { const l = Math.abs(j - 11) * 0.14; if (i < l || i > 35 - l) continue; if (i % 5 === 0 || j % 4 === 0) p.set(26 + i, 20 + j, S.steel[j % 4 === 0 ? 4 : 2]); } p.rect(60, 18, 2, 26, S.steel[5]); p.line(26, 20, 60, 18, S.steel[4]); for (const y of [18, 40]) { disc(p, 22, y, 3.4, 3.4, S.dark[1]); disc(p, 22, y, 1.4, 1.4, S.steel[4]); p.line(25, y, 28, y + 2, S.steel[2]); }
  slab(p, 34, 24, 18, 13, S.rust, 0.55); for (const x of [38, 45]) p.rect(x, 24, 1, 13, S.rust[1]); p.rect(51, 27, 2, 8, S.dark[1]);
  battery(p, 64, 33); battery(p, 8, 34);
  // umbrella, inside out
  const um = paint([{ k: 'dome', x: 0, y: 0, rx: 21, ry: 14, n: 7, ramps: [S.purple, S.gold], sc: 4 }], { w: 48, h: 24, ox: 24, oy: 18 }); for (let y = 0; y < um.h; y++) for (let x = 0; x < um.w; x++) if (um.has(x, y)) p.set(50 + x * 0.84 + (um.h - y) * 0.3, 27 - y * 0.8 + x * 0.12, um.get(x, y)); p.line(78, 24, 82, 40, S.wood[4]); p.line(79, 24, 83, 40, S.wood[2]);
  curve(p, 4, 44, 32, 40, -12, S.leaf[4], 2, S.leaf[2]); curve(p, 52, 40, 74, 46, 5, S.pink[4], 2, S.pink[2]); curve(p, 12, 30, 28, 30, -14, S.gold[4], 2, S.gold[2]);
  for (const [x, y] of [[14, 45], [18, 43], [40, 46], [57, 45], [61, 47], [82, 44], [47, 47]]) { p.line(x, y, x + 2, y - 3, S.glass[5]); p.set(x + 2, y, S.glass[4]); } jar(p, 2, 35, S.gold, 6, 8);
  p.rect(36, 14, 1, 6, S.stone[4], 120); p.rect(38, 8, 1, 7, S.stone[4], 90); p.rect(35, 5, 1, 5, S.stone[4], 60);
  p.outline(hex('#1c1424')); return spr(p, 46, 47);
});
export const chainSide = (h = 144) => memo('chside' + h, () => { // the same fence, seen end on
  const p = new Pix(10, h + 34); for (let j = 0; j < h + 28; j++) { p.set(4, 3 + j, S.steel[j < h ? 5 : 3]); p.set(5, 3 + j, S.steel[j < h ? 4 : 2]); if (j > 4 && j % 3 === 0) { p.set(3, 3 + j, S.steel[3], 190); p.set(6, 4 + j, S.steel[2], 190); } } for (let y = 2; y <= h + 2; y += 36) { p.rect(3, y, 4, 30, S.steel[3]); p.rect(3, y, 1, 30, S.steel[5]); p.rect(6, y, 1, 30, S.steel[1]); p.rect(3, y - 1, 4, 1, S.steel[5]); }
  for (let j = 24; j < h + 30; j += 5) p.line(5, 2 + j, 2 + hash(j, 2) * 7, 2 + j - 3 - hash(j, 3) * 4, S.leaf[3 + (j & 1)]); return spr(p, 5, h + 31);
});
export const warehouse = () => memo('ware', () => { // behind the shops: an old works with a faded mural
  const W = 376, H = 92, RD = 26, p = new Pix(W, RD + H + 2);
  for (let j = 0; j < RD; j++) for (let i = 0; i < W; i++) { const t = i % 47, up = Math.max(0, 14 - Math.floor(t * 0.3)); if (j < up) { p.set(i, j, j < up ? null || at(S.green, 0.2 + noise(i / 6, j / 5, 4) * 0.3, i, j) : null); continue; } p.set(i, j, j < up + 2 ? S.mortar[5] : t < 3 ? at(S.glass, 0.7, i, j) : at(S.tar, 0.72 - t / 90 + (j % 5 === 0 ? -0.16 : 0), i, j)); } // saw-tooth roof
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let c = brickAt(i, j, 21, S.rust, 0.52); const n = noise(i / 12, j / 10, 33);
    if (i > 52 && i < 300 && n < 0.74) { // mural: hills, a sun, a snail the size of a bus
      const y = j, hill = 52 + Math.sin(i / 26) * 9 + Math.sin(i / 11) * 3; let m = y < 14 ? S.orange[5] : y < 28 ? S.gold[4] : S.orange[4];
      const d = Math.hypot(i - 250, y - 30); if (d < 17) m = S.white[5]; else if (d < 24 && Math.floor(Math.atan2(y - 30, i - 250) * 5) % 2 === 0) m = S.white[5]; if (y > hill) m = S.teal[3]; if (y > hill + 13) m = S.green[3];
      const s1 = Math.hypot(i - 142, (y - 40) * 1.05); if (s1 < 27) { m = S.pink[3]; const a = Math.atan2(y - 40, i - 142), sp = (s1 + a * 1.6) % 10; if (sp < 3 && sp >= 0) m = S.purple[2]; } if (y > 60 && y < 71 && i > 108 && i < 196) m = S.mustard[4]; if (i > 184 && i < 198 && y > 38 && y < 71) m = S.mustard[4]; if ((i === 187 || i === 188 || i === 194 || i === 195) && y > 26 && y < 40) m = S.mustard[4]; if (Math.hypot(i - 187.5, y - 26) < 3 || Math.hypot(i - 194.5, y - 26) < 3) m = INK; if (y === 50 && i > 188 && i < 196) m = INK;
      c = mix(c, m, 0.6 + (hash(i, j) - 0.5) * 0.16);
    }
    if (j < 6) c = mix(c, [40, 20, 50], 0.4 - j * 0.05); p.set(i, RD + j, c);
  }
  p.rect(0, RD, W, 2, S.mortar[4]);
  const wn = (x, y) => { p.rect(x - 1, RD + y - 1, 30, 24, S.mortar[4]); for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) { const br = hash(a + x, b, 5) > 0.72; box(p, x + a * 7, RD + y + b * 7, 6, 6, S.glass, br ? 0 : 0.34 + hash(a, b, x) * 0.4); if (!br) p.line(x + a * 7, RD + y + 4 + b * 7, x + 4 + a * 7, RD + y + b * 7, S.glass[4]); p.rect(x + 6 + a * 7, RD + y + b * 7, 1, 7, S.dark[2]); p.rect(x + a * 7, RD + y + 6 + b * 7, 7, 1, S.dark[2]); } };
  wn(12, 12); wn(12, 46); wn(310, 12); wn(342, 12); wn(310, 46); wn(342, 46);
  for (let i = 0; i < W; i++) { const h = Math.max(0, noise(i / 14, 1, 71) - 0.52) * 130; for (let j = 0; j < h; j++) if (hash(i >> 1, j >> 1, 4) > 0.24) p.set(i, RD + H - j, at(S.green, 0.4 + hash(i >> 1, j >> 1, 9) * 0.5, i, j)); }
  return spr(p, W / 2, RD + H);
});
export const beanbag = () => memo('bean', () => { const t = { g: 'b', tex: (x, y) => (noise(x / 5 + 20, y / 4 + 20, 3) - 0.5) * 0.4 }; const p = paint([E(S.orange, 0, -6, 17, 6.6, t), E(S.orange, 1, -12, 14, 8.6, t), E(S.orange, 5, -18, 9, 6, t)], { w: 42, h: 32, ox: 20, oy: 28 }); disc(p, 17, 15, 7, 3, S.orange[2]); disc(p, 16, 14.4, 5, 1.8, S.orange[1]); p.rect(29, 19, 5, 5, S.steel[4]); p.rect(29, 19, 5, 1, S.steel[5]); return spr(p, 20, 29); });
