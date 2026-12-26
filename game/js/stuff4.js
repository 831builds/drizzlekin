// The river's things: the boathouse, docks and winches, the island's machine, and what's inside next to the canoe desk.
// Same rules as stuff.js: every maker returns a cached sprite { img, w, h, ax, ay }, and ax, ay is the point on the ground.
import { Pix, paint, ramp, hex, mix, hash, noise, E, C, D, P, makeCanvas } from './pix.js';
import { S, at, box, grad, slab, cube, disc, poly, tiny } from './stuff.js';
import { sign, signW, curve } from './stuff3.js';
import { kinSprite } from './kinart.js';

const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const spr = (p, ax, ay) => ({ img: p.canvas(), w: p.w, h: p.h, ax, ay, pix: p });
const INK = hex('#1a1420'), PAPER = hex('#f6eed8'), WHITE = hex('#fffaf0');
const HULL = ramp('#3a0c10', '#8a1f20', '#bc3428', '#e0553a', '#f48a5c', '#ffc49a');
const ZAP = ramp('#4a0c58', '#9c28b0', '#d048d8', '#f484ec', '#ffc8f8', '#ffffff');

// The same sprite with the color gone out of it.
export const gray = s => { if (!s.gray) { const c = makeCanvas(s.w, s.h), g = c.getContext('2d'); g.drawImage(s.img, 0, 0); const im = g.getImageData(0, 0, s.w, s.h), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) * 0.82 + 26; d[i] = v; d[i + 1] = v; d[i + 2] = v * 1.06; } g.putImageData(im, 0, 0); s.gray = { ...s, img: c }; } return s.gray; };

// ================= THE LANDING =================
const planksUp = (p, x, y, w, h, r, v, s) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const b = Math.floor(i / 9), e = i % 9; let q = v + (hash(b, s) - 0.5) * 0.22 + (noise(b * 7 + e / 3, j / 9, s) - 0.5) * 0.24 - j / h * 0.1; if (e === 0) q -= 0.4; if (e === 1) q += 0.14; if (hash(b, Math.floor(j / 23), s + 2) > 0.8 && j % 23 === 0) q -= 0.4; p.set(x + i, y + j, at(r, q, x + i, y + j, 0.4)); } };
export const boathouse = () => memo('boathouse', () => { // CANOE RETURN, and next door to it, something with a banner
  const W = 214, H = 132, p = new Pix(W, H), x0 = 9, w = 196, eave = 58, foot = 128;
  planksUp(p, x0, eave - 4, w, foot - eave + 4, S.teal, 0.56, 3); for (let i = 0; i < w; i++) for (let j = 0; j < 12; j++) if (noise(i / 9, j / 4, 7) + j / 26 > 0.86) p.set(x0 + i, foot - 1 - j + 0, at(S.green, 0.3, i, j)); // moss climbing up
  poly(p, [[x0 + 28, eave], [x0 + 98, 6], [x0 + 168, eave]], (u, v, x, y) => { const b = Math.floor(x / 9); return at(S.teal, 0.5 + (hash(b, 4) - 0.5) * 0.2 + (x % 9 === 0 ? -0.36 : 0), x, y, 0.4); });
  // roof: two long slopes of patched shingle, meeting over the sign
  const roof = (x, y) => { const row = Math.floor(y / 6), u = x + (row & 1) * 5, b = Math.floor(u / 10); let v = 0.5 + (hash(b, row, 5) - 0.5) * 0.44 - (y % 6 === 5 ? 0.34 : 0) + (y % 6 === 0 ? 0.16 : 0) - (u % 10 === 0 ? 0.2 : 0); return hash(b, row, 8) > 0.93 ? at(S.orange, v, x, y) : noise(x / 11, y / 7, 6) > 0.72 ? at(S.green, v, x, y) : at(S.rust, v, x, y); };
  poly(p, [[2, eave + 4], [x0 + 26, eave - 24], [x0 + 60, eave - 24], [x0 + 30, eave + 4]], (u, v, x, y) => roof(x, y)); poly(p, [[W - 2, eave + 4], [x0 + 170, eave - 24], [x0 + 136, eave - 24], [x0 + 166, eave + 4]], (u, v, x, y) => roof(x, y));
  for (const d of [-1, 1]) for (let k = 0; k < 7; k++) p.line(x0 + 98 + d * -2, 2 + k, x0 + 98 + d * 76, eave + 2 + k, k < 2 ? S.white[5] : k < 5 ? S.white[3] : S.white[1]);
  p.rect(x0, eave + 4, 30, 2, S.teal[1]); p.rect(x0 + 166, eave + 4, 30, 2, S.teal[1]);
  disc(p, x0 + 98, 28, 9, 9, S.white[4]); disc(p, x0 + 98, 28, 7, 7, (u, v, x, y) => at(S.glass, 0.6 - u * 0.3 - v * 0.3, x, y)); p.rect(x0 + 97, 20, 2, 16, S.white[4]); p.rect(x0 + 90, 27, 16, 2, S.white[4]);
  slab(p, x0 + 40, 44, 116, 17, S.cream, 0.72); { const t = 'CANOE RETURN', q = signW(t); sign(p, t, x0 + 98 - Math.round(q / 2), 49, hex('#a8302c'), { sh: S.cream[2] }); } for (const x of [44, 150]) { p.set(x0 + x, 47, S.steel[2]); p.set(x0 + x, 57, S.steel[2]); }
  // the big door for boats, open: canoes on racks inside
  const dx = x0 + 74; box(p, dx, 72, 48, foot - 72, S.dark, 0.16); for (const [y, r] of [[82, S.mustard], [97, S.green], [112, S.blue]]) { p.rect(dx + 2, y + 7, 44, 1, S.wood[2]); poly(p, [[dx + 3, y], [dx + 45, y], [dx + 40, y + 7], [dx + 8, y + 7]], (u, v, x, q) => at(r, 0.5 - v * 0.3, x, q)); p.rect(dx + 3, y, 43, 1, r[4]); }
  for (const x of [dx - 3, dx + 48]) { box(p, x, 70, 3, foot - 70, S.white, 0.7); } box(p, dx - 3, 69, 54, 3, S.white, 0.8); for (let j = 0; j < foot - 72; j++) { const u = j / (foot - 72); p.set(dx, 72 + j, S.dark[0]); if (u > 0.86) for (let i = 1; i < 47; i++) p.set(dx + i, 72 + j, mix(at(S.wood, 0.4, i, j), S.dark[1], 0.4)); }
  // left: a window with a very full lost and found
  slab(p, x0 + 14, 78, 44, 28, S.white, 0.66); box(p, x0 + 17, 81, 38, 22, S.glass, 0.44); for (const [x, y, r, q] of [[21, 97, S.orange, 5], [29, 98, S.red, 4], [37, 96, S.gold, 6], [47, 98, S.purple, 5]]) disc(p, x0 + x, y, q, q * 0.9, (u, v, a, b) => at(r, 0.6 - (u + v) * 0.3, a, b)); p.rect(x0 + 35, 81, 2, 22, S.white[3]); p.rect(x0 + 17, 91, 38, 1, S.white[3]); p.line(x0 + 19, 90, x0 + 27, 82, S.glass[5]); slab(p, x0 + 12, 105, 48, 4, S.white, 0.6);
  // right: the banner
  poly(p, [[x0 + 136, 72], [x0 + 186, 72], [x0 + 186, 112], [x0 + 161, 120], [x0 + 136, 112]], (u, v, x, y) => at(S.purple, 0.5 - u * 0.12 + Math.sin(x / 5) * 0.06, x, y)); p.rect(x0 + 134, 70, 54, 2, S.gold[3]); sign(p, 'MUSEUM', x0 + 141, 78, S.gold[4], { thin: 1 }); tiny(p, 'NOW OPEN', x0 + 146, 90, WHITE); tiny(p, 'AGAIN', x0 + 152, 98, WHITE); p.rect(x0 + 142, 106, 38, 1, S.gold[3]);
  p.rect(x0, foot - 3, w, 3, S.stone[2]); p.rect(x0, foot - 3, w, 1, S.stone[4]); p.outline(INK); return spr(p, W >> 1, foot);
});
export const canoe = (k = 0) => memo('canoe' + k, () => { // the rental, number 9, tied up. Seen from the side and a bit above
  const p = new Pix(98, 40), X = i => 6 + i; for (let i = 0; i < 86; i++) { const u = i / 85 * 2 - 1, lift = Math.pow(Math.abs(u), 4) * 9, half = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6))) * 6.4, top = 15 - lift - half * 0.9, rim = 15 - lift + half * 0.5, foot = 30 - Math.pow(Math.abs(u), 5) * 9; for (let y = Math.round(top); y <= foot; y++) { let c; if (y < rim) c = mix(at(S.wood, 0.4 + (i % 13 === 0 ? 0.4 : 0) + (y - top) / 26, i, y), INK, 0.2); else c = at(HULL, 0.68 - (y - rim) / (foot - rim) * 0.52 + (Math.abs((y - rim) % 5) < 1 ? -0.1 : 0), i, y); p.set(X(i), y, c); } p.set(X(i), Math.round(top), S.wood[5]); p.set(X(i), Math.round(rim), S.wood[5]); p.set(X(i), Math.round(rim) + 1, S.wood[3]); }
  for (const x of [28, 62]) { p.rect(X(x), 9, 5, 9, S.wood[4]); p.rect(X(x), 9, 5, 1, S.wood[5]); p.rect(X(x) + 4, 9, 1, 9, S.wood[2]); } disc(p, X(43), 24, 6, 4.6, S.white[4]); disc(p, X(43), 22.8, 2.4, 1.8, HULL[1]); disc(p, X(43), 22.8, 1, 0.8, S.white[4]); p.line(X(44), 23, X(43), 27, HULL[1]); p.line(X(45), 23, X(44), 27, HULL[1]);
  if (k) { p.line(X(16), 14, X(40), 6, S.wood[4]); } p.outline(HULL[0]); return spr(p, 49, 28);
});
export const winch = (k = 0) => memo('winch' + k, () => { // k 0: no handle, 1: ready
  const p = new Pix(44, 44); for (const x of [8, 28]) { poly(p, [[x, 40], [x + 3, 14], [x + 6, 14], [x + 9, 40]], (u, v, a, b) => at(S.wood, 0.62 - u * 0.3, a, b)); } box(p, 5, 36, 34, 4, S.wood, 0.5); p.rect(5, 36, 34, 1, S.wood[5]);
  for (let j = 0; j < 14; j++) for (let i = 0; i < 18; i++) p.set(13 + i, 15 + j, at(S.dry, 0.7 - Math.abs(j - 5) / 16 + ((i + (j >> 1)) % 3 === 0 ? -0.24 : 0), i, j)); for (const x of [11, 31]) disc(p, x + 0.5, 22, 2.4, 8.4, (u, v, a, b) => at(S.steel, 0.6 - v * 0.3, a, b)); disc(p, 36, 22, 3, 3, S.steel[2]); disc(p, 36, 22, 1.6, 1.6, k ? S.steel[4] : S.dark[0]);
  if (k) { p.line(36, 22, 36, 9, S.steel[4]); p.line(37, 22, 37, 9, S.steel[2]); p.rect(34, 5, 8, 4, S.red[3]); p.rect(34, 5, 8, 1, S.red[5]); } curve(p, 22, 28, 22, 39, 0, S.dry[4], 2); p.outline(S.wood[0]); return spr(p, 22, 40);
});
export const post = (w = 'BRIDGE') => memo('post' + w, () => { const n = signW(w) + 10, p = new Pix(n + 6, 44), m = (n + 6) >> 1; box(p, m - 2, 18, 4, 23, S.wood, 0.44); slab(p, 3, 4, n, 16, S.wood, 0.66); sign(p, w, 8, 8, PAPER, { sh: S.wood[1] }); p.outline(S.wood[0]); return spr(p, m, 40); });
export const flyers = (k = 0) => memo('flyers' + k, () => { // a post with somebody's monster on it
  const p = new Pix(34, 50); box(p, 15, 6, 4, 40, S.wood, 0.44); slab(p, 5, 6, 24, 25, S.white, 0.84); tiny(p, 'LOST', 10, 9, S.red[2]);
  const s = kinSprite(k ? 'soapossum' : 'kettlecraw', { size: 0.3 }), d = s.img.getContext('2d').getImageData(0, 0, s.w, s.h).data; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const q = (j * s.w + i) * 4, x = 17 - s.ax + i, y = 27 - s.ay + j; if (d[q + 3] && x > 5 && x < 28 && y > 14 && y < 29) p.set(x, y, [d[q], d[q + 1], d[q + 2]]); }
  slab(p, 9, 33, 17, 10, S.cream, 0.7); p.rect(11, 36, 12, 1, S.dark[4]); p.rect(11, 38, 9, 1, S.dark[4]); p.outline(INK); return spr(p, 17, 46);
});
export const span = (h = 72) => memo('span' + h, () => { // a stretch of float bridge, lying flat. ay is its top
  const p = new Pix(52, h + 6); for (let j = 0; j < h; j++) { const b = Math.floor(j / 8), e = j % 8; for (let i = 0; i < 44; i++) { let v = 0.58 + (hash(b, 3) - 0.5) * 0.24 + (noise(i / 9, b * 5, 4) - 0.5) * 0.3 + (e === 0 ? 0.2 : e === 7 ? -0.5 : 0) - i / 44 * 0.1; p.set(4 + i, j, at(S.wood, v, i, j, 0.5)); } } for (const x of [4, 45]) for (let j = 0; j < h; j++) { p.set(x, j, S.dry[(j % 5) < 3 ? 4 : 2]); p.set(x + 1, j, S.dry[(j % 5) < 3 ? 3 : 1]); } p.rect(4, h, 44, 4, S.wood[1]); return spr(p, 26, 0);
});
export const dock = (w = 72, h = 120) => memo('dock' + [w, h], () => { const p = new Pix(w + 8, h + 12); for (let j = 0; j < h; j++) { const b = Math.floor(j / 7), e = j % 7; for (let i = 0; i < w; i++) p.set(4 + i, j, at(S.wood, 0.62 + (hash(b, 9) - 0.5) * 0.24 + (noise(i / 11, b * 3, 5) - 0.5) * 0.28 + (e === 0 ? 0.18 : e === 6 ? -0.5 : 0) - i / w * 0.08, i, j, 0.5)); } p.rect(4, h, w, 5, S.wood[1]); p.rect(4, h + 5, w, 2, S.wood[0]); for (const y of [4, h - 6]) for (const x of [2, w + 2]) { p.rect(x, y - 3, 5, 12, S.wood[2]); disc(p, x + 2.5, y - 3, 3, 1.6, S.wood[5]); } return spr(p, (w >> 1) + 4, 0); });
export const reeds = (s = 0) => memo('reeds' + s, () => { const p = new Pix(34, 40), n = 12 + s % 3 * 2; for (let i = 0; i < n; i++) { const x = 6 + hash(i, s) * 22, h = 14 + hash(s, i, 2) * 18, b = (hash(i, s, 3) - 0.5) * 7, r = i % 3 ? S.leaf : S.green; for (let k = 0; k < h; k++) { const t = k / h; p.set(Math.round(x + b * t * t), 36 - k, r[Math.min(5, 2 + Math.floor(t * 3.4))]); } if (hash(i, s, 6) > 0.6) { const X = Math.round(x + b), Y = Math.round(36 - h); p.rect(X - 1, Y - 6, 3, 7, S.wood[2]); p.rect(X - 1, Y - 6, 1, 7, S.wood[4]); p.set(X, Y - 7, S.dry[4]); } } p.outline(hex('#20341c')); return spr(p, 17, 37); });
export const boulder = (s = 0) => memo('boulder' + s, () => { const w = 34 + s * 8, p = new Pix(w + 6, 34 + s * 2), cy = 18 + s; disc(p, w / 2 + 3, cy, w / 2, 13 + s, (u, v, x, y) => at(S.stone, 0.6 - u * 0.32 - v * 0.42 + (noise(x / 5, y / 4, s) - 0.5) * 0.5, x, y)); for (let i = 0; i < 40; i++) { const a = Math.floor(3 + hash(i, s) * w), b = Math.floor(4 + hash(s, i) * 9); if (p.has(a, b) && noise(a / 6, 2, s) > 0.4) p.set(a, b, S.leaf[2 + (i % 3)]); } p.outline(S.stone[0]); return spr(p, (w >> 1) + 3, cy + 11 + s); });
export const goose = (k = 0) => { const f = Math.floor(Date.now() / 170 + k * 3) % 8; return memo('goose' + k + ',' + f, () => { // one of the flock, off duty. k 3 has the vest on
  const s = kinSprite('gooselender', { size: 0.62, frame: f, flip: k % 2 === 1, act: k === 2 ? 'sleep' : 'idle' }); if (k !== 3) return s; const p = new Pix(s.w, s.h); p.blit(s.pix, 0, 0); const cx = Math.round(s.w / 2) - 3, cy = s.ay - 10; for (let j = -5; j < 5; j++) for (let i = -8; i < 8; i++) if (p.has(cx + i, cy + j) && (i / 8) ** 2 + (j / 5.4) ** 2 < 1) p.set(cx + i, cy + j, Math.abs(j) === 2 ? S.white[4] : at(S.orange, 0.6 - i / 30 - j / 20, i, j)); return { ...s, img: p.canvas() }; }); };

// ================= THE ISLAND =================
export const machine = (dead = 0) => memo('machine' + dead, () => { // monsters go in on the right, the drug comes out on the left
  const p = new Pix(134, 112), J = 106; for (const x of [16, 60, 108]) box(p, x, 88, 7, 18, S.steel, 0.36); cube(p, 6, 60, 120, 9, 24, S.rust, 0.5); for (let i = 0; i < 12; i++) p.set(12 + i * 10, 73, S.steel[5]); tiny(p, 'JAY', 90, 76, PAPER);
  // the tank
  disc(p, 36, 40, 23, 25, (u, v, x, y) => at(S.steel, 0.62 - u * 0.4 - v * 0.24, x, y)); disc(p, 36, 42, 17, 18, (u, v, x, y) => dead ? at(S.dark, 0.4 - v * 0.2, x, y) : at(ZAP, 0.5 - v * 0.3 + (noise(x / 5, y / 4, 3) - 0.5) * 0.6, x, y)); p.line(24, 34, 30, 28, WHITE); p.line(25, 34, 31, 28, WHITE); if (dead) { p.line(26, 32, 44, 56, S.white[5]); p.line(44, 34, 34, 46, S.white[4]); p.line(36, 44, 50, 48, S.white[4]); } box(p, 30, 8, 13, 9, S.steel, 0.5); p.rect(29, 7, 15, 2, S.steel[5]);
  // the drum it all goes through, and the pipe between
  for (let k = 0; k < 6; k++) { curve(p, 56, 30 + k, 84, 34 + k, -14, S.hose?.[2] || S.green[k < 2 ? 4 : 2]); } disc(p, 98, 44, 21, 21, (u, v, x, y) => at(S.rust, 0.56 - u * 0.34 - v * 0.3 + (noise(x / 4, y / 4, 8) - 0.5) * 0.24, x, y)); disc(p, 98, 44, 13, 13, S.dark[0]); for (let a = 0; a < 8; a++) p.line(98, 44, Math.round(98 + Math.cos(a * 0.785 + dead * 0.3) * 12), Math.round(44 + Math.sin(a * 0.785 + dead * 0.3) * 12), S.steel[3]); disc(p, 98, 44, 4, 4, S.steel[4]);
  // a chimney with an umbrella over it
  box(p, 73, 14, 7, 48, S.steel, 0.44); poly(p, [[60, 14], [76, 2], [92, 14]], (u, v, x, y) => at(Math.floor(u * 6) & 1 ? S.red : S.purple, 0.6 - v * 0.2, x, y)); // taps, a gauge, and tape
  for (const x of [16, 28, 40]) { p.rect(x, 84, 5, 6, S.gold[3]); p.rect(x, 84, 1, 6, S.gold[5]); if (!dead) p.rect(x + 1, 90, 2, 5, ZAP[3]); } disc(p, 64, 74, 6, 6, S.white[4]); p.line(64, 74, dead ? 60 : 68, dead ? 77 : 70, S.red[3]); for (const [x, y] of [[86, 62], [18, 56]]) { p.rect(x, y, 18, 5, S.steel[4]); p.rect(x, y, 18, 1, S.steel[5]); }
  if (dead) { for (const [x, y] of [[50, 80], [70, 92], [112, 84]]) { p.line(x, y, x + 9, y - 6, S.steel[4]); } disc(p, 62, 100, 8, 4, S.dark[2]); } p.outline(INK); return spr(p, 66, J);
});
export const cage = (open = 0) => memo('cage' + open, () => { const p = new Pix(84, 56); box(p, 4, 6, 76, 5, S.steel, 0.6); box(p, 4, 47, 76, 5, S.steel, 0.4); p.rect(4, 6, 76, 1, S.steel[5]); if (!open) for (const [k, x, a] of [['honkadove', 22, 0], ['bassackward', 58, 1], ['fogget', 40, 2]]) { const s = gray(kinSprite(k, { size: 0.55, frame: a * 2 })); const c = s.img.getContext('2d').getImageData(0, 0, s.w, s.h).data; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const q = (j * s.w + i) * 4; if (c[q + 3]) p.set(x - s.ax + i, 47 - s.ay + j, [c[q], c[q + 1], c[q + 2]]); } } for (let i = 0; i < 11; i++) { if (open && i > 3 && i < 8) continue; const x = 5 + i * 7; p.rect(x, 11, 2, 36, S.steel[3]); p.rect(x, 11, 1, 36, S.steel[5]); } if (open) { p.line(34, 47, 22, 54, S.steel[4]); p.line(35, 47, 23, 54, S.steel[2]); } p.outline(INK); return spr(p, 42, 51); });
export const poundCrate = (n = 1) => memo('pcrate' + n, () => { // what they come in. The yellow tag is from the city
  const p = new Pix(n > 1 ? 66 : 36, n > 1 ? 58 : 34), one = (x, y) => { cube(p, x, y, 28, 6, 20, S.wood, 0.52); p.rect(x + 4, y + 10, 20, 11, S.dark[0]); for (let i = 0; i < 5; i++) p.rect(x + 5 + i * 4, y + 10, 2, 11, S.wood[i & 1 ? 3 : 4]); slab(p, x + 15, y + 16, 12, 9, S.gold, 0.7); p.rect(x + 17, y + 19, 8, 1, INK); p.rect(x + 17, y + 21, 5, 1, INK); p.rect(x + 20, y + 13, 1, 3, S.white[4]); };
  if (n > 1) { one(19, 3); one(3, 27); one(34, 27); } else one(3, 3); p.outline(S.wood[0]); return spr(p, p.w >> 1, p.h - 4);
});
// Jay's loudspeaker: a pole with a horn on it. down: after it fell off
const horn = (p, x, y, r, open) => { // seen from the front and a bit to the side
  disc(p, x + r * 0.7, y, r * 0.5, r * 0.45, S.steel[1]); disc(p, x, y, r, r, (u, v, a, b) => at(S.red, 0.62 - u * 0.2 - v * 0.34, a, b)); disc(p, x - r * 0.1, y, r * 0.8, r * 0.8, (u, v, a, b) => at(S.dark, 0.5 + u * 0.3 + v * 0.3, a, b));
  disc(p, x - r * 0.12, y, r * (open ? 0.46 : 0.34), r * (open ? 0.46 : 0.34), (u, v, a, b) => at(S.steel, 0.66 - u * 0.3 - v * 0.4, a, b));
};
export const speaker = (down = 0) => memo('speaker' + down, () => {
  if (down) { const p = new Pix(34, 26); horn(p, 15, 12, 10, 0); p.outline(INK); return spr(p, 16, 22); }
  const p = new Pix(36, 74); box(p, 17, 20, 4, 50, S.wood, 0.5); horn(p, 15, 14, 11, 0); p.rect(17, 40, 4, 2, S.steel[3]); curve(p, 24, 16, 20, 40, 3, S.dark[1], 1); p.outline(INK); return spr(p, 19, 70);
});
export const speakerFace = open => memo('speakerface' + !!open, () => { // the picture next to what Jay says, until you get to see him
  const p = new Pix(44, 44); box(p, 21, 30, 5, 14, S.wood, 0.5); horn(p, 20, 21, 17, open); p.rect(28, 37, 4, 2, S.steel[3]);
  if (open) for (const [x, y, x2, y2] of [[3, 4, 7, 8], [1, 21, 5, 21], [3, 40, 7, 36]]) p.line(x, y, x2, y2, S.yellow?.[5] || WHITE);
  p.outline(INK); return spr(p, 22, 44);
});
export const hoseLine = (w = 80) => memo('hoseline' + w, () => { const p = new Pix(w + 4, 22); for (let k = 0; k < 4; k++) curve(p, 2, 6 + k, w, 12 + k, 6, S.green[[4, 3, 2, 1][k]]); p.outline(S.green[0]); return spr(p, 2, 8); });

// ================= INDOORS =================
export const hooks = m => memo('hooks' + m, () => { // PADDLE, VEST, SLIP. m: a bit for each one that's back
  const p = new Pix(112, 50); slab(p, 3, 3, 106, 42, S.wood, 0.5); ['PADDLE', 'VEST', 'SLIP'].forEach((t, i) => { const x = 8 + i * 34; slab(p, x, 6, 30, 9, S.cream, 0.7); tiny(p, t, x + 15 - Math.round((t.length * 4 - 1) / 2), 8, INK); p.rect(x + 14, 17, 2, 4, S.steel[4]); p.set(x + 16, 20, S.steel[5]); if (!(m >> i & 1)) return; if (i === 0) { p.line(x + 15, 19, x + 15, 36, S.wood[5]); p.line(x + 16, 19, x + 16, 36, S.wood[3]); box(p, x + 12, 33, 8, 10, S.gold, 0.7); } if (i === 1) { slab(p, x + 7, 20, 17, 21, S.orange, 0.6); p.rect(x + 14, 20, 3, 21, S.orange[1]); p.rect(x + 7, 28, 17, 2, S.white[4]); } if (i === 2) { slab(p, x + 8, 20, 15, 20, S.white, 0.8); for (let j = 0; j < 6; j++) p.rect(x + 10, 23 + j * 2, 11 - (j % 3) * 2, 1, S.dark[4]); } }); p.outline(S.wood[0]); return spr(p, 56, 46);
});
export const desk = (w = 96, r = 'wood') => memo('desk' + w + r, () => { const p = new Pix(w + 8, 42); cube(p, 4, 4, w, 10, 24, S[r], 0.52); for (let i = 0; i * 24 + 20 <= w; i++) { p.rect(8 + i * 24, 18, 18, 14, S[r][2]); p.rect(9 + i * 24, 19, 17, 13, at(S[r], 0.46, 0, 0, 0)); } p.rect(12, 6, 13, 6, S.white[4]); for (let j = 0; j < 3; j++) p.rect(14, 7 + j * 2, 9 - j * 2, 1, S.dark[4]); disc(p, w - 14, 7, 5, 3, S.gold[3]); disc(p, w - 14, 5.6, 4, 3, S.gold[4]); p.set(w - 14, 2, S.gold[5]); if (w > 70) { p.rect(40, 3, 10, 8, S.red[3]); p.rect(40, 3, 10, 1, S.red[5]); p.rect(41, 5, 8, 1, S.white[4]); } p.outline(S[r][0]); return spr(p, (w >> 1) + 4, 39); });
const plinth = p => { cube(p, 7, 32, 26, 7, 21, S.white, 0.62); slab(p, 12, 44, 16, 7, S.gold, 0.6); for (let i = 0; i < 3; i++) p.rect(14, 45 + i * 2, 12 - i * 3, 1, S.gold[1]); };
export const exhibit = k => memo('exhibit' + k, () => { // k 1 to 8 on a plinth. 9 is under glass
  const p = new Pix(40, 64); plinth(p); const X = 20, Y = 36;
  if (k === 1) { cube(p, 9, 22, 22, 7, 5, S.white, 0.7); disc(p, 20, 25.4, 5, 2.4, S.red[3]); p.rect(10, 29, 20, 2, S.card[3]); } // a pizza box
  if (k === 2) { slab(p, 12, 16, 15, 19, S.gold, 0.5); p.rect(14, 18, 11, 15, S.cream[4]); for (let j = 0; j < 6; j++) p.rect(15, 20 + j * 2, 9 - (j % 3) * 2, 1, S.dark[3]); poly(p, [[24, 28], [28, 27], [28, 35], [23, 35]], hex('#f4f0e6')); } // the lease, with a bite out of it
  if (k === 3) { disc(p, X, 29, 8, 7, (u, v, x, y) => at(ZAP, 0.5 - u * 0.3 - v * 0.3, x, y)); box(p, 16, 18, 8, 6, S.steel, 0.6); p.line(13, 27, 16, 24, WHITE); } // a jug
  if (k === 4) { p.rect(14, 12, 2, 23, S.gold[3]); p.rect(24, 12, 2, 23, S.gold[3]); poly(p, [[12, 12], [28, 12], [25, 24], [15, 24]], (u, v, x, y) => at(S.gold, 0.8 - u * 0.4, x, y)); p.rect(18, 24, 4, 8, S.gold[2]); p.rect(14, 32, 12, 4, S.gold[3]); sign(p, 'I', 18, 14, S.gold[1], { thin: 1 }); } // the trophy. A copy
  if (k === 5) { disc(p, X, 31, 10, 5, S.white[5]); disc(p, X, 30, 8, 3.4, S.orange[3]); for (const [x, y] of [[16, 29], [21, 31], [24, 29]]) p.set(x, y, S.orange[5]); for (let j = 0; j < 7; j++) p.set(18 + Math.round(Math.sin(j) * 1.4), 25 - j, S.white[4]); } // soup
  if (k === 6) { slab(p, 9, 10, 23, 25, S.wood, 0.5); p.rect(11, 12, 19, 21, S.dark[2]); for (let j = 0; j < 4; j++) { p.rect(13, 15 + j * 5, 3, 1, S.white[4]); p.rect(18, 15 + j * 5, 10 - j, 1, S.white[3]); } } // the night, hour by hour
  if (k === 7) { disc(p, 15, 33, 4.4, 3, S.wood[3]); p.rect(9, 27, 3, 8, S.red[2]); disc(p, 24, 29, 6, 6, S.wood[4]); disc(p, 24, 29, 2, 2, S.dark[0]); p.line(27, 25, 32, 12, S.wood[2]); p.line(28, 25, 33, 12, S.wood[4]); p.line(12, 33, 9, 12, S.dry[4]); } // a rod and a guitar, very small
  if (k === 8) { poly(p, [[8, 11], [32, 9], [33, 34], [7, 35]], (u, v, x, y) => at(S.blue, 0.5 + (noise(x / 4, y / 4, 2) - 0.5) * 0.2, x, y)); for (let j = 0; j < 5; j++) { disc(p, 12, 14 + j * 4.4, 1.4, 1.4, WHITE); p.rect(16, 14 + Math.round(j * 4.4), 12 - (j * 3) % 5, 1, S.blue[5]); } } // the plan
  if (k === 9) { slab(p, 14, 17, 12, 17, S.white, 0.84); for (let j = 0; j < 5; j++) p.rect(16, 20 + j * 2, 8 - (j % 3) * 2, 1, S.dark[4]); }
  p.outline(INK); if (k === 9) { for (let j = 8; j < 35; j++) { p.set(9, j, S.glass[5]); p.set(31, j, S.glass[4]); } p.rect(9, 7, 23, 1, S.glass[5]); p.line(12, 18, 18, 10, WHITE); p.line(12, 21, 20, 11, S.glass[5]); } return spr(p, 20, 60);
});
export const emptyCase = () => memo('emptycase', () => { const p = new Pix(40, 64); plinth(p); p.outline(INK); for (let j = 8; j < 35; j++) { p.set(9, j, S.glass[5]); p.set(31, j, S.glass[4]); } p.rect(9, 7, 23, 1, S.glass[5]); return spr(p, 20, 60); });
export const ropes = (w = 60) => memo('ropes' + w, () => { const p = new Pix(w + 12, 30); for (const x of [5, w + 4]) { disc(p, x + 0.5, 26, 4, 1.6, S.gold[2]); p.rect(x, 6, 2, 20, S.gold[3]); p.rect(x, 6, 1, 20, S.gold[5]); disc(p, x + 1, 5, 2.4, 2.4, S.gold[4]); } curve(p, 6, 8, w + 4, 8, 8, S.red[3], 2, S.red[1]); p.outline(INK); return spr(p, (w >> 1) + 6, 27); });
export const rack = () => memo('rack', () => { const p = new Pix(38, 56); p.rect(18, 4, 2, 46, S.steel[3]); disc(p, 19, 51, 10, 3, S.steel[2]); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = 5 + i * 10, y = 6 + j * 11, r = [S.blue, S.leaf, S.orange, S.pink][(i + j) % 4]; slab(p, x, y, 9, 9, S.white, 0.8); box(p, x + 1, y + 1, 7, 5, r, 0.6); p.rect(x + 2, y + 3, 1, 3, S.gold[4]); p.rect(x + 5, y + 3, 1, 3, S.teal[3]); } p.outline(INK); return spr(p, 19, 52); });
export const banner = () => memo('banner4', () => { const t = 'LAST THURSDAY', n = signW(t) + 22, p = new Pix(n + 6, 30); poly(p, [[3, 3], [n + 3, 3], [n - 3, 14], [n + 3, 25], [3, 25], [9, 14]], (u, v, x, y) => at(S.purple, 0.52 - v * 0.16, x, y)); p.rect(3, 4, n, 1, S.gold[3]); p.rect(3, 23, n, 1, S.gold[3]); sign(p, t, 14, 10, S.gold[4], { sh: S.purple[0] }); p.outline(INK); return spr(p, (n + 6) >> 1, 26); });
export const wallCanoe = () => memo('wcanoe', () => { const s = canoe(0), p = new Pix(98, 34); p.blit(s.pix, 0, 0); return spr(p, 49, 31); });
