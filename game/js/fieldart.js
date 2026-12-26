// Battlefields of chapter one: the kitchen, the vacant lot, the street, the canal and the alley.
// tileArt paints one square (top face, then the front face if it stands higher), decor lists what stands on it, backdrop paints what's around the board.
import { Pix, hash, noise, dither, clamp, mix, hex, makeCanvas } from './pix.js';
import { G, tex, BW, BH } from './ground.js';
import { FIELDS } from './data.js';
import * as F from './stuff.js';
import { LOOKS3 as INSIDE } from './fieldart3.js';
import { LOOKS4 } from './fieldart4.js';
const { S, at: pick, box, slab, cube, disc, poly, grad, tiny, brickAt } = F;
const SUN = [255, 240, 186], DUSK = [30, 22, 70], WHITE = hex('#fffaf0'), INK = hex('#1a1420');
const PLAIN = { g: 'grass', d: 'dirt', f: 'floor', a: 'road', w: 'water', p: 'plank' };

const LOOKS3 = new Proxy({}, { get: (_, k) => INSIDE[k] || LOOKS4[k] }); // looks painted in files of their own

// What lies under a cover piece or a rock: whatever most of its neighbors are.
const unders = new Map();
export function under(t, x, y, look) {
  if (Object.values(PLAIN).includes(t.g)) return t.g;
  const k = look + x + ',' + y; if (unders.has(k)) return unders.get(k);
  const n = {}, R = FIELDS[look]?.rows.map(r => r.split(' ')) || [];
  for (const [a, b, w] of [[1, 0, 2], [-1, 0, 2], [0, 1, 1.5], [0, -1, 1.5], [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1]]) { const c = R[y + b]?.[x + a], g = c && PLAIN[c[0]]; if (g) n[g] = (n[g] || 0) + w + (+c[1] === t.h ? 1 : 0); }
  const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || { kitchen: 'floor', lot: 'grass', street: 'road', canal: 'floor', alley: 'road' }[look] || 'grass';
  unders.set(k, best); return best;
}
export const cell = (look, x, y) => { const c = FIELDS[look]?.rows[y]?.split(' ')[x]; return c ? { g: c[0], h: +c[1] } : null; };
function topColor(kind, look, h, i, j, x, y) { // i, j inside the square; x, y the square
  const X = x * BW + i, Y = y * BH + j;
  if (look === 'kitchen') {
    if (h) { // laminate counter tops, brighter the higher they are
      const seam = i === BW - 1 && x % 2 ? -0.2 : 0; let c = pick(h > 1 ? S.mint : S.card, (h > 1 ? 0.78 : 0.7) + (hash(X, Y, 3) > 0.86 ? 0.2 : 0) + (h > 1 ? 0 : (noise(X / 12, Y / 1.6, 5) - 0.5) * 0.4) + seam, X, Y, 0.3);
      if (h > 1) c = mix(c, SUN, 0.16); return c;
    }
    const a = Math.floor(X / 15), b = Math.floor(Y / 12), odd = (a + b) & 1, fx = X % 15, fy = Y % 12; let v = 0.62 + (hash(a, b, 3) - 0.5) * 0.12 + (noise(X / 14, Y / 12, 4) - 0.5) * 0.28; if (fx === 14 || fy === 11) v -= 0.16; if (fx === 0 || fy === 0) v += 0.08;
    let c = pick(odd ? S.cream : S.rust, odd ? v : v - 0.1, X, Y, 0.35); if (!odd) c = mix(c, S.pink[3], 0.3); if (hash(X >> 1, Y >> 1, 31) > 0.988) c = S.gold[3]; return mix(c, DUSK, 0.08);
  }
  if (look === 'lot') {
    if (kind === 'dirt') return mix(tex('dirt', X, Y), SUN, 0.06);
    let c = tex('grass', X, Y); const d = noise(X / 14, Y / 10, 71); if (d > 0.62) c = mix(c, S.dry[3 + (hash(X, Y) > 0.6 ? 1 : 0)], Math.min(0.5, (d - 0.62) * 3)); return mix(c, SUN, 0.03 + h * 0.15);
  }
  if (kind === 'grass') { let c = tex('grass', X, Y + 40); return mix(c, SUN, 0.06 + h * 0.08); }
  if (kind === 'road') {
    const alley = look === 'alley'; let v = 0.42 + (noise(X / 22, Y / 14, 24) - 0.5) * 0.36 + (hash(X, Y, 25) > 0.9 ? 0.16 : 0) - (hash(X, Y, 26) > 0.93 ? 0.16 : 0), c = mix(pick(S.tar, v, X, Y), hex(alley ? '#746a86' : '#a08a78'), alley ? 0.3 : 0.24);
    if (!alley && y === 4 && j < 3 && X % 44 < 26 && noise(X / 3, Y / 2, 29) > 0.3) c = mix(c, S.gold[4], 0.72);
    if (Math.abs(Y - 90 - (noise(X / 12, look.length, 27) - 0.5) * 90) < 0.8) c = S.tar[1];
    if (alley) { const p = noise(X / 11 + 3, Y / 6, 39); if (p > 0.72) c = mix(c, S.blue[p > 0.8 && hash(X >> 2, Y, 3) > 0.6 ? 5 : 3], 0.5); }
    return c;
  }
  // concrete: sidewalk, dock, canal bank
  let v = 0.6 + (hash(x, y, 5) - 0.5) * 0.12 + (noise(X / 15, Y / 12, 14) - 0.5) * 0.26 + (hash(X, Y, 15) > 0.94 ? -0.12 : 0); if (j === BH - 1) v -= 0.12;
  if (i === BW - 1) return look !== 'alley' && noise(Y / 5, X, 18) > 0.6 ? S.leaf[3] : S.stone[2];
  let c = mix(pick(S.stone, v, X, Y, 0.4), hex(look === 'alley' ? '#b8a0b0' : '#e8c89a'), 0.24); c = mix(c, SUN, h * 0.12);
  if (look === 'canal' && noise(X / 8, Y / 6, 49) > 0.7) c = mix(c, S.green[3], 0.5);
  if (look === 'alley' && h && j > BH - 5) c = Math.floor((X + j) / 5) % 2 ? S.gold[4] : S.dark[2]; // hazard stripe on the dock's lip
  return c;
}
const SPILL = { kitchen: S.purple, street: S.orange, alley: S.ooze };
export function tileArt(t, x, y, faceH, look) {
  if (LOOKS3[look]) return LOOKS3[look].tile(t, x, y, faceH, look);
  const kind = under(t, x, y, look), p = new Pix(BW, BH + faceH), h = t.h, hiN = cell(look, x, y - 1)?.h > h, hiW = cell(look, x - 1, y)?.h > h;
  const land = [[0, -1], [-1, 0], [1, 0], [0, 1]].map(([a, b]) => { const c = cell(look, x + a, y + b); return !!c && c.g !== 'w' && !(c.g === 'r' && under({ g: 'rock', h: c.h }, x + a, y + b, look) === 'water'); });
  for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
    if (kind === 'water') { // see-through, with a shadow under the bank and foam along the edges
      if (land[0] && j < 6) p.set(i, j, [8, 20, 44], 150 - j * 22); else if (land[1] && i < 2 && noise((y * BH + j) / 3, x, 5) > 0.3 || land[2] && i > BW - 3 && noise((y * BH + j) / 3, x, 6) > 0.3 || land[3] && j > BH - 3 && noise((x * BW + i) / 3, y, 7) > 0.3) p.set(i, j, G.water[6], 170); else if (j === 0 || i === 0) p.set(i, j, G.water[1], 90); continue; }
    let c = topColor(kind, look, h, i, j, x, y);
    if (hiN && j < 5) c = mix(c, DUSK, 0.36 - j * 0.06); if (hiW && i < 5) c = mix(c, DUSK, 0.32 - i * 0.055); // tucked under something taller
    if (i === 0 || j === 0) c = mix(c, h ? [255, 250, 230] : [10, 6, 30], h ? 0.3 : 0.16);
    p.set(i, j, c);
  }
  if (t.g === 'spill') { // sticky, glossy, a bit alive
    const r = SPILL[look] || S.purple, n = (a, b) => cell(look, x + a, y + b)?.g === 's', L = n(-1, 0), Rr = n(1, 0), U = n(0, -1), Dn = n(0, 1);
    for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) { const X = x * BW + i, Y = y * BH + j, d = (i < 14.5 && L || i > 14.5 && Rr ? 0 : ((i - 14.5) / 14.5) ** 2) + (j < 12 && U || j > 12 && Dn ? 0 : ((j - 12) / 10.5) ** 2) + (noise(X / 5, Y / 4, 3) - 0.5) * 0.7; if (d < 1) p.set(i, j, d > 0.84 ? r[1] : d > 0.72 && j < 12 && !U ? r[5] : pick(r, 0.4 + (noise(X / 9, Y / 2.6, 6) > 0.74 ? 0.4 : 0) + (noise(X / 13, Y / 9, 8) - 0.5) * 0.3 - (j > 15 && !Dn ? 0.14 : 0), i, j)); }
    for (let k = 0; k < 3; k++) { const a = 7 + hash(x, y, k) * 15, b = 7 + hash(y, x, k + 3) * 9; disc(p, a, b, 2, 1.6, r[5]); p.set(a, b, r[2]); }
  }
  if (faceH > 0) face(p, look, kind, h, x, y, faceH);
  return p.canvas();
}
function face(p, look, kind, h, x, y, H) {
  const lip = Math.min(H, 2);
  if (look === 'kitchen' && h) {
    grad(p, 0, BH, BW, H, S.cream, 0.5, 0.34); const toe = H > 9 ? 2 : 0, body = H - toe - lip;
    for (let i = 0; i < BW; i++) { p.set(i, BH, (h > 1 ? S.mint : S.card)[3]); p.set(i, BH + 1, S.cream[1]); if (toe) { p.set(i, BH + H - 1, S.dark[1]); p.set(i, BH + H - 2, S.dark[2]); } }
    const drawer = (yy, hh) => { slab(p, 1, yy, BW - 2, hh, S.cream, 0.6); p.rect(11, yy + (hh >> 1) - 1, 8, 1, S.rust[3]); p.rect(11, yy + (hh >> 1), 8, 1, S.rust[1]); };
    if (body < 12) drawer(BH + lip, body); else { drawer(BH + lip, 7); if ((x + y) % 3 === 1) { drawer(BH + lip + 7, body - 7); } else for (const a of [1, 15]) { slab(p, a, BH + lip + 7, 14, body - 7, S.cream, 0.55); p.rect(a + (a > 1 ? 2 : 10), BH + lip + 9, 2, 2, S.rust[2]); } }
    if (hash(x, y, 7) > 0.6) p.rect(4 + hash(x, y, 8) * 18, BH + 2, 2, Math.min(H - 3, 7), S.olive[3]); // something ran down
    return;
  }
  if (look === 'lot' || kind === 'grass' && look !== 'canal') {
    for (let j = 0; j < H; j++) for (let i = 0; i < BW; i++) { const X = x * BW + i, hang = 2 + noise(X / 3, 1, 13) * 4; let c = pick(S.rust, 0.42 - j / H * 0.2 + (noise(X / 5, (j + y * 7) / 3, 12) - 0.5) * 0.4, i, j); c = mix(c, G.dirt[2], 0.55); if (hash(X >> 1, j >> 1, 14) > 0.93) c = S.stone[4]; if (j < hang) c = kind === 'dirt' ? G.dirt[4] : G.grass[j < 1 ? 5 : j < hang - 1 ? 3 : 1]; if (j === H - 1) c = S.rust[0]; p.set(i, BH + j, c); }
    if (H > 7 && hash(x, y, 4) > 0.5) p.line(8 + hash(x, 2) * 12, BH + 5, 12 + hash(y, 2) * 12, BH + H - 2, S.dry[2]); return;
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < BW; i++) { // concrete
    const X = x * BW + i; let v = 0.44 - j / H * 0.22 + (noise(X / 9, (j + y * 9) / 6, 45) - 0.5) * 0.3 + (i === 0 ? 0.14 : i === BW - 1 ? -0.2 : 0), c = mix(pick(S.stone, v, i, j), hex('#c8a088'), 0.18);
    if (j < 2) c = S.stone[j ? 3 : 5]; if (j === H - 1) c = S.stone[0];
    if (look === 'canal') { if (kind === 'grass') { const hang = 2 + noise(X / 3, 1, 13) * 4; if (j < hang) c = G.grass[j < 1 ? 5 : j < hang - 1 ? 3 : 1]; } if (noise(X / 5, 3, 46) > 0.62 && j > 1) c = mix(c, S.green[2], 0.45); }
    if (look === 'street' && j > 1 && j < H - 1 && (x + y) % 4 === 0) c = mix(c, S.red[3], 0.62);
    p.set(i, BH + j, c);
  }
  if (look === 'alley' && H > 8) { for (const a of [3, 21]) { p.rect(a, BH + 3, 6, H - 5, S.dark[1]); p.rect(a, BH + 3, 1, H - 5, S.dark[4]); p.set(a + 3, BH + 4, S.steel[4]); } if (H > 14) { p.rect(12, BH + 6, 6, 5, S.dark[0]); for (let k = 0; k < 5; k += 2) p.rect(12, BH + 6 + k, 6, 1, S.steel[2]); } }
}

// --- things standing on the board ---
const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const spr = (p, ax, ay) => ({ img: p.canvas(), w: p.w, h: p.h, ax, ay });
const lid = (p, x, y, w, k) => { for (let j = 0; j < 8; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, pick(S.white, 0.76 - i / w * 0.14, x + i, y + j)); p.rect(x, y, w, 1, S.white[5]); p.rect(x, y + 8, w, 1, S.card[1]); p.rect(x, y + 9, w, 3, S.card[3]); p.rect(x, y + 9, 1, 3, S.card[5]); disc(p, x + w / 2, y + 4.4, 4, 2.6, k ? S.teal[3] : S.red[3]); disc(p, x + w / 2, y + 4.4, 2.2, 1.4, S.white[5]); };
const boxesBack = s => memo('pb' + s, () => { const p = new Pix(34, 40), n = 3 + (s & 1); for (let k = 0; k < n; k++) lid(p, 6 + Math.round(hash(k, s) * 5), 26 - k * 5, 20, (k + s) & 1); const top = 26 - (n - 1) * 5; if (s % 3 === 0) { p.rect(15, top - 4, 4, 7, S.red[3]); p.rect(15, top - 4, 1, 7, S.red[5]); p.rect(15, top - 4, 4, 1, S.steel[5]); } p.outline(S.card[0]); return spr(p, 17, 38); });
const boxesFront = s => memo('pf' + s, () => { const p = new Pix(38, 24); lid(p, 3, 10, 18, s & 1); lid(p, 17, 9, 17, !(s & 1)); poly(p, [[8, 8], [19, 5], [13, 13]], (u, v) => v < 0.3 ? S.card[2] : S.gold[4]); p.set(13, 8, S.red[3]); p.set(14, 10, S.red[3]); p.outline(S.card[0]); return spr(p, 19, 22); });
const pantry = () => memo('pantry', () => { const p = new Pix(34, 70); cube(p, 3, 4, 28, 6, 56, S.wood, 0.5); slab(p, 5, 13, 12, 26, S.wood, 0.62); slab(p, 17, 13, 12, 26, S.wood, 0.56); slab(p, 5, 41, 24, 11, S.wood, 0.6); slab(p, 5, 53, 24, 11, S.wood, 0.56); p.rect(14, 25, 2, 3, S.gold[4]); p.rect(18, 25, 2, 3, S.gold[3]); p.rect(14, 46, 6, 1, S.gold[4]); p.rect(14, 58, 6, 1, S.gold[4]); p.rect(20, 48, 9, 6, S.pink[4]); p.rect(22, 54, 3, 3, S.pink[3]); p.rect(7, 16, 8, 8, S.gold[4]); tiny(p, 'NO', 7, 17, S.red[2]); p.rect(5, 0, 8, 7, S.steel[4]); p.rect(5, 0, 1, 7, S.steel[5]); p.rect(6, 2, 6, 3, S.leaf[3]); p.rect(16, 2, 10, 5, S.card[4]); p.outline(S.wood[0]); return spr(p, 17, 66); });
const boxTower = () => memo('btower', () => { const p = new Pix(36, 64); const one = (x, y, w, d, h, s) => { cube(p, x, y, w, d, h, S.card, 0.5); p.rect(x + (w >> 1) - 2, y, 4, d + 4, S.card[5]); if (s) tiny(p, s, x + 3, y + d + 6, S.wood[1]); }; one(3, 38, 29, 6, 17, 'MISC'); one(6, 22, 24, 5, 14, 'MORE'); one(5, 10, 18, 5, 10, ''); p.rect(9, 2, 3, 11, S.wood[4]); disc(p, 18, 9, 5, 4, (u, v) => S.orange[u + v < 0 ? 5 : 3]); p.outline(S.card[0]); return spr(p, 18, 61); });
const miniBoard = () => memo('mboard', () => { const p = new Pix(46, 62); for (const x of [11, 31]) box(p, x, 32, 4, 28, S.wood, 0.4); slab(p, 2, 4, 42, 32, S.white, 0.66); box(p, 4, 6, 38, 13, S.blue, 0.8); poly(p, [[6, 19], [16, 9], [27, 19]], S.leaf[3]); poly(p, [[20, 19], [31, 11], [42, 19]], S.leaf[2]); disc(p, 36, 10, 2.6, 2.6, S.gold[4]); tiny(p, 'NOTHING', 7, 21, S.red[2]); tiny(p, 'SOON', 13, 28, INK); p.line(9, 15, 38, 9, S.purple[3]); p.line(9, 16, 38, 10, S.purple[2]); p.outline(INK); return spr(p, 23, 59); });
const binTower = s => memo('bint' + s, () => { const p = new Pix(38, 72), r = s ? S.teal : S.green; disc(p, 13, 16, 8, 7, (u, v, x, y) => pick(S.bag, 0.6 - (u + v) * 0.3, x, y)); disc(p, 24, 18, 7, 6, (u, v, x, y) => pick(s ? S.bag : S.white, 0.6 - (u + v) * 0.3, x, y)); p.rect(20, 6, 11, 9, S.card[4]); p.rect(20, 6, 11, 2, S.card[5]); p.rect(29, 6, 2, 9, S.card[2]); p.line(8, 12, 3, 1, S.wood[4]); p.line(9, 12, 4, 1, S.wood[2]);
  const bin = (y, h, q) => { for (let j = 0; j < h; j++) for (let i = 0; i < 32; i++) { let v = 0.6 - j / 60 - (i > 26 ? 0.18 : 0) + (noise(i / 7, (j + y) / 6, 5) - 0.5) * 0.3 + (i % 8 === 0 ? 0.24 : i % 8 === 7 ? -0.2 : 0); p.set(3 + i, y + j, j < 3 ? q[j === 0 ? 5 : 3] : noise(i / 4, (j + y) / 5, 12) > 0.8 ? pick(S.rust, 0.5, i, j) : pick(q, v, i, j)); } p.rect(3, y + h - 1, 32, 1, q[0]); }; bin(23, 20, s ? S.olive : S.teal); bin(43, 24, r); p.rect(1, 48, 3, 7, S.steel[3]); p.rect(34, 48, 3, 7, S.steel[1]); p.rect(12, 51, 2, 4, WHITE); p.rect(21, 51, 2, 4, WHITE); for (let i = 0; i < 9; i++) p.set(13 + i, 59 - Math.round(Math.sin(i / 8 * 3.14) * (s ? 2 : -2)), WHITE); disc(p, 9, 67, 2.6, 2.6, S.dark[1]); disc(p, 29, 67, 2.6, 2.6, S.dark[1]); p.outline(r[0]); return spr(p, 19, 69); });
const junkLamp = () => memo('jlamp', () => { const p = new Pix(40, 78), r = S.teal; p.rect(18, 14, 4, 54, r[2]); p.rect(18, 14, 1, 54, r[4]); p.rect(21, 14, 1, 54, r[1]); slab(p, 13, 4, 14, 5, r, 0.6); grad(p, 15, 9, 10, 6, S.glow, 0.9, 0.6); p.rect(11, 34, 18, 9, S.gold[4]); p.rect(11, 42, 18, 1, S.gold[2]); tiny(p, 'LOST', 13, 36, INK);
  box(p, 15, 62, 10, 11, r, 0.4); p.rect(15, 62, 10, 1, r[4]); disc(p, 9, 66, 7, 6.6, (u, v, x, y) => pick(S.bag, 0.62 - (u + v) * 0.32, x, y)); p.rect(8, 57, 3, 3, S.bag[3]); cube(p, 24, 58, 13, 4, 12, S.card, 0.5); p.rect(29, 58, 3, 8, S.card[5]); p.line(27, 50, 31, 58, S.wood[4]); disc(p, 27, 49, 3, 2, S.red[4]); p.outline(hex('#16202a')); return spr(p, 20, 74); });
export const reeds = s => memo('cre' + s, () => { const p = new Pix(28, 34); for (let i = 0; i < 10; i++) { const x = 5 + i * 1.9, h = 13 + hash(i, s) * 14, b = (hash(s, i) - 0.4) * 7; for (let k = 0; k < h; k++) { p.set(Math.round(x + b * (k / h) ** 2), 31 - k, S[i % 3 ? 'leaf' : 'green'][clamp(2 + Math.floor(k / h * 4), 1, 5)]); } if (i % 3 === 1) for (let k = 0; k < 6; k++) { p.set(Math.round(x + b), Math.round(31 - h - 2 + k), S.wood[2]); p.set(Math.round(x + b) + 1, Math.round(31 - h - 2 + k), S.wood[4]); } } p.outline(hex('#12301c')); return spr(p, 14, 31); });
export const wetBlock = () => memo('wblock', () => { const b = F.block(), p = new Pix(38, 32), c = makeCanvas(38, 32), g = c.getContext('2d'); disc(p, 19, 25, 17, 5, G.water[5]); disc(p, 19, 25.6, 15.6, 4, G.water[1]); g.drawImage(p.canvas(), 0, 0); g.drawImage(b.img, 3, 1); return { img: c, w: 38, h: 32, ax: 19, ay: 26 }; });
export const smallTree = s => memo('ltree' + s, () => { const t = F.tree(s), k = 0.8, w = Math.round(t.w * k), h = Math.round(t.h * k), c = makeCanvas(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(t.img, 0, 0, w, h); return { img: c, w, h, ax: Math.round(t.ax * k), ay: Math.round(t.ay * k) }; });

export function decor(t, x, y, look) {
  if (LOOKS3[look]) return LOOKS3[look].decor(t, x, y, look);
  const s = x * 3 + y * 5, o = (sp, dx, dy, z, fade) => ({ s: sp, dx, dy, z, ...(fade ? { fade } : {}) });
  if (t.g === 'brush') {
    if (look === 'kitchen') return [o(boxesBack(s % 6), 13, 13, 13), o(boxesFront(s % 2), 16, 24, 22)];
    if (look === 'lot') return [o(F.weeds(s % 9), 9, 14, 13), o(F.weeds((s + 4) % 9), 22, 16, 13), o(F.weeds((s + 2) % 9), 15, 25, 23)];
    if (look === 'alley') return [o(F.bags(3, s % 4), 15, 14, 13), o(F.bags(1, s % 3), 6, 25, 23), o(F.boxes(2 + s % 2) && F.cone(1), 24, 24, 23)].slice(0, x % 2 ? 2 : 3);
    if (look === 'canal') return [o(F.crate(), 19, 13, 13), o(reeds(s % 4), 7, 15, 14), o(reeds((s + 1) % 4), 24, 25, 23)];
    if (look === 'street') return [o(F.mattress(), 15, 13, 13), o(F.cone(), 6, 24, 23), o(F.cone(), 25, 25, 23)];
    return [o(F.weeds(s % 5), 15, 15, 13)];
  }
  if (t.g === 'tree') {
    if (look === 'kitchen') return [o(y > 3 ? boxTower() : x < 3 ? F.fridge() : pantry(), 15, 22, 20, 1)];
    if (look === 'lot') return [o(y > 3 ? miniBoard() : smallTree(0), 15, 21, 20, 1)];
    if (look === 'alley') return [o(binTower(x > 3 ? 1 : 0), 15, 22, 20, 1)];
    if (look === 'street') return [o(junkLamp(), 15, 22, 20, 1)];
    return [o(smallTree(s % 3), 15, 21, 20, 1)];
  }
  if (t.g === 'rock') {
    if (look === 'kitchen') return [o(F.trashCan(), 15, 22, 19)];
    if (look === 'lot') return [o([F.tires(2), F.block(), F.tires(1)][(x + y) % 3], 15, 22, 19)];
    if (look === 'alley') return [o((x + y) % 2 ? F.crate() : F.trashCan(), 15, 23, 19)];
    if (look === 'street') return [o(t.h ? F.hydrant() : F.tires(2), 15, 22, 19)];
    if (look === 'canal') return [o(under(t, x, y, look) === 'water' ? wetBlock() : F.block(), 15, 22, 19)];
    return [o(F.block(), 15, 22, 19)];
  }
  return [];
}

// --- around the board ---
const backs = new Map();
function paintBack(look, W, H, bx, by, bw, bh) {
  const p = new Pix(W, H), top = by + 4; // where the ground begins, just behind the first row
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x - bx + 600, Y = y - by + 480, wy = top - y; let c;
    if (look === 'kitchen') {
      if (y < top) { if (wy < 7) c = wy === 6 ? S.cream[5] : wy < 2 ? S.cream[1] : S.cream[4]; else { const u = X % 9, v = wy % 9; c = u === 8 || v === 8 ? S.mint[2] : pick(S.white, 0.5 + (hash(X / 9 | 0, wy / 9 | 0, 6) - 0.5) * 0.24 + (u === 0 || v === 7 ? 0.2 : 0), x, y, 0.3); if (hash(X / 9 | 0, wy / 9 | 0, 7) > 0.93) c = pick(S.mint, 0.5, x, y); } } else c = mix(topColor('floor', look, 0, X % 30, Y % 24, X / 30 | 0, Y / 24 | 0), DUSK, 0.34);
    } else if (look === 'lot') c = mix(topColor('grass', look, 0, X % 30, Y % 24, X / 30 | 0, Y / 24 | 0), DUSK, y < top ? 0.42 : 0.24);
    else if (look === 'street') c = y < top + 2 ? mix(topColor('floor', look, 0, X % 30, Y % 24, X / 30 | 0, Y / 24 | 0), DUSK, 0.2) : mix(topColor(y > by + bh - 48 ? 'floor' : 'road', look, 0, X % 30, Y % 24, X / 30 | 0, 1), DUSK, 0.28);
    else if (look === 'canal') { const ry = y - by; c = ry > 48 && ry < 120 ? null : mix(topColor(ry < 24 || ry > 168 ? 'grass' : 'floor', look, 0, X % 30, Y % 24, X / 30 | 0, Y / 24 | 0), DUSK, 0.22); }
    else { c = y < top ? brickAt(X, wy + 200, 17, S.brick, 0.42) : x < bx - 1 || x >= bx + bw + 1 ? mix(brickAt(X + 7, Y, 19, S.brick, 0.4), DUSK, 0.3) : mix(topColor('road', look, 0, X % 30, Y % 24, X / 30 | 0, Y / 24 | 0), DUSK, 0.2); if (y < top) c = mix(c, DUSK, wy < 6 ? 0.34 : 0.14); }
    if (c) p.set(x, y, c); else p.set(x, y, [10, 24, 46], 60);
  }
  const c = makeCanvas(W, H), g = c.getContext('2d'); g.drawImage(p.canvas(), 0, 0);
  const stand = (s, x, y) => g.drawImage(s.img, Math.round(x - s.ax), Math.round(y - s.ay)), mid = bx + bw / 2;
  const dim = (y0, y1, a) => { g.fillStyle = `rgba(40,26,80,${a})`; g.fillRect(0, y0, W, y1 - y0); };
  if (look === 'kitchen') { stand(F.window_(44), mid - 34, top - 16); stand(F.poster(0), mid + 32, top - 14); const l = F.lights(W - 8); g.drawImage(l.img, 4, Math.max(0, top - 62)); // a shelf with mugs
    g.fillStyle = '#7a4e2c'; g.fillRect(mid + 56, top - 24, 34, 3); g.fillStyle = '#54331d'; g.fillRect(mid + 56, top - 21, 34, 1); ['#b23a34', '#46999a', '#d8a338', '#dcc79c'].forEach((q, i) => { g.fillStyle = q; g.fillRect(mid + 58 + i * 8, top - 30, 6, 6); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(mid + 58 + i * 8, top - 30, 1, 6); }); }
  if (look === 'lot') { for (let i = 0; i < 4; i++) stand(F.tree(i % 3), (i + 0.4) / 4 * (W + 20) - 6, top - 16 + (i % 2) * 4); dim(0, top - 4, 0.14); for (let i = 0; i * 48 < W + 48; i++) stand(F.chain(48, i === 2 ? 2 : 0), i * 48 + 10, top - 2); for (let i = 0; i < 6; i++) { stand(F.weeds(i), i % 2 ? W - 3 : 2, by + 40 + i * 30); } for (let i = 0; i < 9; i++) stand(F.weeds(i % 7), i * 27 + 6, by + bh + 22 + (i % 2) * 4); }
  if (look === 'street') { stand(F.laundromat(), mid - 62, top - 8); stand(F.washDoor(), mid - 55, top - 10); stand(F.store(), mid + 96, top - 8); stand(F.storeCounter(), mid + 100, top - 6); dim(0, top - 8, 0.12); stand(F.cone(), 4, by + bh + 12); stand(F.cart(1), W - 14, by + bh + 14); }
  if (look === 'canal') { stand(F.warehouse(), mid + 20, top - 34); for (const [k, x] of [[0, 22], [2, 92], [1, W - 24]]) stand(F.tree(k), x, top - 14); dim(0, top - 14, 0.12); for (let i = 0; i * 46 < W + 46; i++) stand(F.rail(48), i * 46 + 8, top - 2); stand(F.shrub(0), 10, by + bh + 14); stand(F.shrub(1), W - 12, by + bh + 14); }
  if (look === 'alley') { g.drawImage(F.lights(W - 6).img, 3, Math.max(0, top - 58)); stand(F.door('bath'), mid + 6, top); for (const x of [mid - 58, mid + 62]) { g.fillStyle = '#1c1b28'; g.fillRect(x - 13, top - 46, 26, 22); g.fillStyle = '#f0b44c'; g.fillRect(x - 11, top - 44, 22, 18); g.fillStyle = '#fbd880'; g.fillRect(x - 11, top - 44, 22, 7); g.fillStyle = '#1c1b28'; g.fillRect(x - 1, top - 44, 2, 18); g.fillRect(x - 11, top - 36, 22, 2); g.fillStyle = '#a08070'; g.fillRect(x - 15, top - 24, 30, 3); } g.fillStyle = '#6e7888'; g.fillRect(mid - 24, 0, 4, top); g.fillStyle = '#98a2ae'; g.fillRect(mid - 24, 0, 1, top); g.fillStyle = '#475060'; for (let y = 6; y < top; y += 18) g.fillRect(mid - 26, y, 8, 3); stand(F.bags(3, 1), 8, by + bh + 14); stand(F.crate(), W - 12, by + bh + 14); }
  // soft light from the top left, and the shadow the board sits in
  g.fillStyle = 'rgba(20,10,44,.42)'; g.fillRect(bx - 3, by + 2, bw + 6, bh + 9); g.fillStyle = 'rgba(20,10,44,.3)'; g.fillRect(bx - 5, by + 6, bw + 12, bh + 9);
  if (look === 'canal') g.clearRect(bx, by, bw, bh);
  return c;
}
export function backdrop(g, look, W, viewH, bx, by, bw, bh, time = 0) {
  if (LOOKS3[look]) return LOOKS3[look].backdrop(g, look, W, viewH, bx, by, bw, bh, time);
  const k = [look, W, viewH, bx, by, bw, bh].join(); if (!backs.has(k)) { if (backs.size > 6) backs.clear(); backs.set(k, paintBack(look, W, viewH, bx, by, bw, bh)); }
  g.drawImage(backs.get(k), 0, 0);
  const top = by + 4; // one small thing that moves
  if (look === 'kitchen') { const c = time * 0.09 % 1, x = Math.round(c * (W + 260) - 20); if (x < W + 10) { const j = Math.floor(time * 12) & 1; g.fillStyle = '#54231c'; g.fillRect(x, top - 10, 5, 3); g.fillStyle = '#9c4a2a'; g.fillRect(x + 1, top - 10, 3, 1); g.fillStyle = '#2a1410'; g.fillRect(x + 5, top - 11, 2, 1); g.fillRect(x + j, top - 7, 1, 1); g.fillRect(x + 3 - j, top - 7, 1, 1); } }
  if (look === 'lot' || look === 'canal') for (let i = 0; i < 3; i++) { const x = (hash(i, 3) * W + time * (5 + i * 3)) % (W + 20) - 10, y = top - 14 - i * 9 + Math.sin(time * 2 + i * 2) * 5, f = Math.floor(time * 8 + i) & 1; g.fillStyle = ['#ffe88c', '#ffffff', '#f2b0b0'][i]; g.fillRect(Math.round(x), Math.round(y), f ? 3 : 1, 2); }
  if (look === 'alley') { const on = Math.sin(time * 31) + Math.sin(time * 7.3) > -1.5; if (on) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,190,90,.07)'; g.fillRect(0, 0, W, top + 6); g.globalCompositeOperation = 'source-over'; } }
  if (look === 'street') { const x = W - ((time * 7) % (W + 60)) + 10; g.fillStyle = '#fffaf0'; g.fillRect(Math.round(x), Math.round(top - 3 - Math.abs(Math.sin(time * 5)) * 3), 4, 3); g.fillStyle = '#b4b7b6'; g.fillRect(Math.round(x) + 1, Math.round(top - 1 - Math.abs(Math.sin(time * 5)) * 3), 3, 1); } // a paper cup, going places
}
