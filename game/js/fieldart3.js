// Battlefields of chapter two: the bar, the cellar and the lot at night. Same functions and arguments as fieldart.js, one set per look.
import { Pix, hash, noise, dither, clamp, mix, hex, makeCanvas } from './pix.js';
import { tex, BW, BH } from './ground.js';
import * as F from './stuff.js';
import * as N from './stuff3.js';
import { FIELDS3 } from './data3.js';
import { GROUND3 as A } from './areas3.js';
const { S, at: pick, box, slab, disc, tiny } = F, { lightField, relight, shine, LAMP, PINK, WARM, FIRE, VIOLET } = N;
const DUSK = [18, 14, 40], WHITE = hex('#fffaf0');

// f floor (raised: the counter or the pool table, crates in the cellar), p the lit dance floor, s spilled beer, w the puddle, b cover, r low, t tall, d gravel, g grass
const BED = { bar: 'f', cellar: 'f', lotb: 'd' }, FULL = { grass: 'g', dirt: 'd', water: 'w', brush: 'b', tree: 't', rock: 'r', plank: 'p', floor: 'f', road: 'a', spill: 's' };
const cell = (look, x, y) => { const c = FIELDS3[look].rows[y]?.split(' ')[x]; return c ? { g: c[0], h: +c[1] } : null; };
const under = (g, x, y, look) => { if (!'btr'.includes(g)) return g; if (look !== 'lotb') return BED[look]; let n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = cell(look, x + a, y + b); if (c) n += c.g === 'g' ? 1 : c.g === 'd' ? -1 : 0; } return n > 0 ? 'g' : 'd'; };

// Light on each board, in board pixels.
const LIGHT = {
  bar: lightField([0.72, 0.6, 0.72], [[105, 6, 130, 40, WARM, 0.42], [105, 96, 84, 58, PINK, 0.3], [105, 96, 70, 46, VIOLET, 0.2], [30, 136, 60, 44, [0.9, 0.9, 0.5], 0.42], [190, 160, 56, 50, WARM, 0.3]]),
  cellar: lightField([0.6, 0.64, 0.8], [[104, 104, 124, 92, LAMP, 0.42], [16, 10, 66, 52, FIRE, 0.5], [188, 176, 60, 46, WARM, 0.2]]),
  lotb: lightField([0.54, 0.58, 0.88], [[190, 184, 104, 74, LAMP, 0.6], [186, 22, 84, 60, LAMP, 0.42], [6, 70, 60, 90, PINK, 0.24]]),
};
const pool = (look, x, y, h) => look === 'bar' && h === 1 && y > 3; // the pool table, not the end of the counter
// How much of a letter lies around a pixel, 0 to 1, with rounded corners. Squares at another height count as more of the same.
const soft = (look, x, y, i, j, g) => { const own = cell(look, x, y), at0 = (a, b) => { const c = cell(look, a, b); if (!c && g !== 'g') return 0; if (!c || c.h !== own.h) return under(own.g, x, y, look) === g ? 1 : 0; return under(c.g, a, b, look) === g ? 1 : 0; }, u = x + (i + 0.5) / BW - 0.5, v = y + (j + 0.5) / BH - 0.5, X = Math.floor(u), Y = Math.floor(v), fx = u - X, fy = v - Y; return (at0(X, Y) * (1 - fx) + at0(X + 1, Y) * fx) * (1 - fy) + (at0(X, Y + 1) * (1 - fx) + at0(X + 1, Y + 1) * fx) * fy + (noise((x * BW + i) / 6, (y * BH + j) / 5, 40) - 0.5) * 0.34; };
const DANCE = [[S.pink, S.gold, S.teal], [S.gold, S.purple, S.pink]];
function top(kind, look, h, i, j, x, y) { // color of one pixel of the top face, before light. A one item array glows by itself
  const X = x * BW + i, Y = y * BH + j;
  if (look === 'bar') {
    if (kind === 'p') { const e = i === 0 || j === 0 ? 3 : i === BW - 1 || j === BH - 1 ? 1 : 0; if (e) return S.dark[e]; const r = DANCE[(y - 3) & 1][(x - 2 + 3) % 3], d = Math.hypot((i - 14.5) / 1.2, j - 11.5) / 15; return [pick(r, 0.86 - d * 0.58 + (i + j < 9 ? 0.16 : 0), i, j, 0.6)]; }
    if (pool(look, x, y, h)) { const n = (a, b) => { const c = cell(look, x + a, y + b); return c && c.h === 1; }, l = n(-1, 0) ? 99 : i, r = n(1, 0) ? 99 : BW - 1 - i, u = n(0, -1) ? 99 : j, d = n(0, 1) ? 99 : BH - 1 - j, m = Math.min(l, r, u, d), corner = Math.min(l, r) < 8 && Math.min(u, d) < 7; if (corner && Math.hypot(Math.min(l, r) - 4, Math.min(u, d) - 4) < 3.6) return S.dark[Math.hypot(Math.min(l, r) - 4, Math.min(u, d) - 4.6) < 2.2 ? 1 : 0]; if (m < 4) return m === 0 ? S.wood[5] : pick(S.wood, 0.6 + (noise(X / 9, Y / 2, 6) - 0.5) * 0.3, i, j); if (m < 6) return S.green[1]; return pick(S.green, 0.6 + (noise(X / 13, Y / 9, 7) - 0.5) * 0.24, i, j); }
    if (h === 1) { const b = i % 10; return j === 0 ? S.card[5] : b === 9 ? S.card[1] : pick(S.card, 0.56 + (hash(i / 10 | 0, x) - 0.5) * 0.2 + (noise(i / 2, j / 9, 4) - 0.5) * 0.3, i, j); }
    if (h) { let c = pick(S.wood, 0.7 + (noise(X / 16, Y / 1.7, 8) - 0.5) * 0.44 + (j < 2 ? 0.2 : 0), i, j, 0.4); if (j > BH - 4) c = S.gold[j === BH - 1 ? 2 : X % 9 < 5 ? 4 : 3]; const q = Math.hypot((X % 70) - 38, (j - 11) * 1.7); if (q > 3.4 && q < 4.6) c = S.wood[2]; return c; }
    return A.planks(X + 40, Y + 16);
  }
  if (look === 'cellar') {
    if (h) { const b = Math.floor(j / 6), f = j % 6; if (i === 0 || j === 0) return S.wood[5]; if (i === BW - 1 || f === 5) return S.wood[1]; let v = 0.56 + h * 0.08 + (hash(b, x, y) - 0.5) * 0.24 + (noise(i / 9, j / 1.4, x + y) - 0.5) * 0.4; if ((i === 3 || i === 26) && f === 2) return S.steel[4]; return pick(S.wood, v, i, j, 0.4); }
    let c = A.flags(X + 24, Y + 8); if (noise(X / 9, Y / 8, 44) > 0.75) c = mix(c, S.green[2], 0.36); return c;
  }
  if (kind === 'g' || kind === 'd') kind = soft(look, x, y, i, j, 'g') > 0.5 ? 'g' : 'd';
  if (kind === 'g') { let c = tex('grass', X, Y); const d = noise(X / 14, Y / 10, 71); if (d > 0.62) c = mix(c, S.dry[3], Math.min(0.5, (d - 0.62) * 3)); return mix(c, WHITE, h * 0.07); }
  return A.gravel(X + 660, Y + 400);
}
const lit = (look, c, X, Y) => c.length === 1 ? c[0] : shine(c, LIGHT[look].at(X, Y));
function tile(t, x, y, faceH, look) {
  const kind = under(FULL[t.g] || t.g, x, y, look), p = new Pix(BW, BH + faceH), h = t.h, hiN = cell(look, x, y - 1)?.h > h, hiW = cell(look, x - 1, y)?.h > h, joined = pool(look, x, y, h);
  for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
    const X = x * BW + i, Y = y * BH + j; let c = top(kind, look, h, i, j, x, y);
    if (c.length === 3) {
      if (kind === 's' || kind === 'w') { const d = 2.24 - soft(look, x, y, i, j, kind) * 2, r = kind === 's' ? S.gold : S.blue, foam = noise(X / 4, Y / 2.6, 12) > 0.66; if (d < 1) c = d > 0.86 ? (kind === 's' ? S.card[1] : S.stone[1]) : kind === 's' && d > 0.6 && foam ? S.white[5] : mix(pick(r, (kind === 's' ? 0.42 : 0.3) + (noise(X / 9, Y / 2.2, 6) > 0.72 ? 0.36 : 0) + (noise(X / 13, Y / 9, 8) - 0.5) * 0.3 + (d > 0.7 && j < 10 ? -0.12 : 0), i, j), c, 0.12); else if (d < 1.25) c = mix(c, r[1], 0.4); if (kind === 'w' && d < 0.8) { const q = Math.hypot(X - 98, (Y - 82) * 1.7); if (q > 10 && q < 11.5 || q > 20 && q < 21.4) c = S.blue[5]; } }
      if (hiN && j < 5) c = mix(c, DUSK, 0.4 - j * 0.07); if (hiW && i < 5) c = mix(c, DUSK, 0.36 - i * 0.06); // tucked under something taller
      if ((i === 0 || j === 0) && !joined) c = mix(c, h ? [255, 250, 230] : [10, 6, 30], h ? 0.24 : 0.2);
    }
    p.set(i, j, lit(look, c, X, Y));
  }
  for (let j = 0; j < faceH; j++) for (let i = 0; i < BW; i++) p.set(i, BH + j, lit(look, mix(face(look, kind, h, i, j, faceH, x, y), DUSK, 0.1 + j / faceH * 0.12), x * BW + i, y * BH + BH));
  return p.canvas();
}
function face(look, kind, h, i, j, H, x, y) {
  const X = x * BW + i;
  if (look === 'bar') {
    if (!h) return S.wood[j < 1 ? 3 : 1];
    if (pool(look, x, y, h)) { if (j === 0) return S.wood[1]; if (j === H - 1) return S.wood[0]; if (j > 6 && !(x === 0 ? i > 3 && i < 12 : i > 17 && i < 26)) return S.dark[1]; return pick(S.wood, 0.46 - j / 60 + (noise(X / 9, j / 2, 3) - 0.5) * 0.2, i, j); }
    if (h === 1) return j < 2 ? S.card[j ? 2 : 4] : i < 2 || i > BW - 3 ? S.card[3] : (j - 2) % 5 === 4 ? S.card[1] : pick(S.card, 0.4 + (noise(i / 8, j, x) - 0.5) * 0.3, i, j);
    if (j === 0) return S.wood[0]; if (j >= H - 2) return S[j === H - 2 ? 'gold' : 'dark'][j === H - 2 ? 3 : 1]; const e = i < 4 || i > BW - 5 || j < 4 || j > H - 5; if (e) return pick(S.rust, 0.44, i, j); return i === 4 || j === 4 ? S.rust[1] : i === BW - 5 || j === H - 5 ? S.rust[4] : S.rust[3];
  }
  if (look === 'cellar') { if (!h) return S.stone[j < 1 ? 3 : 1]; if (i < 3) return S.wood[i === 0 ? 5 : 3]; if (i > BW - 4) return S.wood[i === BW - 1 ? 1 : 2]; if (j === 0 || j === H - 1) return S.wood[j ? 0 : 1]; const f = (j - 1) % 6; if (f === 5) return S.wood[1]; const d = Math.abs(j * 1.3 - (i - 3)); if (H > 14 && d < 1.4) return S.wood[4]; return pick(S.wood, 0.42 + (noise(i / 8, j, x + y) - 0.5) * 0.3, i, j); }
  const hang = 2 + noise(X / 3, 1, 13) * 4; if (kind === 'g' && j < hang) return S.leaf[j < 1 ? 4 : j < hang - 1 ? 3 : 1]; if (j === H - 1) return S.rust[0]; if (hash(X >> 1, (j + y * 9) >> 1, 14) > 0.86) return S.stone[hash(X >> 1, j >> 1, 4) > 0.5 ? 4 : 3]; return mix(pick(S.rust, 0.4 - j / H * 0.18 + (noise(X / 5, (j + y * 7) / 3, 12) - 0.5) * 0.4, i, j), S.stone[2], 0.45);
}

// --- things on the board ---
const cache = new Map(), memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const spr = (p, ax, ay) => ({ img: p.canvas(), w: p.w, h: p.h, ax, ay, pix: p });
const tower = () => { const p = new N.Lit(32, 70), k = N.keg(0); p.put(k, 1, 26); p.put(k, 0, 1); return spr(p, 16, 65); }; // two kegs
const amps = () => { const p = new N.Lit(32, 78), a = N.speaker(); p.put(a, 3, 34); p.put(a, 2, 4); p.on = 1; for (const [x, c] of [[7, S.pink], [12, S.gold], [17, S.teal]]) p.rect(x, 2, 3, 3, c[4]); p.on = 0; return spr(p, 16, 75); }; // speakers, with party lights
const bottles = () => { const p = new N.Lit(34, 74), j = N.backbar(), g = makeCanvas(32, 56), q = g.getContext('2d'); q.drawImage(j.img, 1, 2, 30, 56, 0, 0, 30, 56); box(p, 2, 6, 30, 64, S.wood, 0.4); p.put({ img: g, w: 30, h: 56 }, 2, 8); p.rect(30, 6, 2, 64, S.wood[2]); p.rect(1, 4, 32, 3, S.wood[4]); p.rect(1, 4, 32, 1, S.wood[5]); p.on = 1; for (const y of [30, 47]) p.rect(8, y, 21, 1, S.gold[3]); p.on = 0; p.outline(S.wood[0]); return spr(p, 17, 69); };
const rack = () => { const p = new N.Lit(34, 66); p.rect(16, 6, 2, 54, S.wood[3]); p.rect(16, 6, 1, 54, S.wood[5]); for (const s of [-1, 1]) for (const [y, w] of [[10, 10], [18, 8]]) { p.line(16, y + 4, 16 + s * w, y, S.wood[3]); p.set(16 + s * w, y - 1, S.wood[5]); } p.line(16, 56, 8, 62, S.wood[2]); p.line(17, 56, 26, 62, S.wood[2]); const um = (x, y, h) => { for (let j = 0; j < h; j++) { const w = 1.4 + Math.sin(j / h * 3) * 2.2; for (let i = -Math.round(w); i <= w; i++) p.set(x + i, y + j, S.dark[i < 0 ? 4 : i > 1 ? 1 : 2]); } p.line(x, y + h, x, y + h + 4, S.steel[3]); }; um(6, 12, 24); um(27, 12, 26); um(10, 21, 24); um(23, 21, 22); box(p, 11, 3, 12, 4, S.rust, 0.6); p.rect(9, 7, 16, 1, S.rust[2]); p.outline(S.dark[0]); return spr(p, 17, 62); }; // hats and too many umbrellas
const tank = () => { const p = new N.Lit(34, 84), r = S.rust; p.rect(14, 0, 5, 18, S.steel[3]); p.rect(14, 0, 1, 18, S.steel[5]); for (let y = 14; y < 76; y++) for (let x = 3; x < 31; x++) { const u = (x + 0.5 - 17) / 14, v = (y - 45) / 31; if (Math.abs(u) ** 4 + Math.abs(v) ** 5 > 1) continue; p.set(x, y, pick(r, 0.6 - u * 0.36 - v * 0.14 + ((y - 14) % 15 === 0 ? 0.26 : (y - 14) % 15 === 1 ? -0.3 : 0) + (noise(x / 6, y / 7, 4) - 0.5) * 0.3, x, y)); } disc(p, 17, 28, 5, 5, S.steel[1]); disc(p, 17, 28, 4, 4, S.cream[4]); p.line(17, 28, 19, 25, S.red[3]); p.rect(8, 52, 18, 14, S.dark[1]); p.on = 1; for (let y = 54; y < 65; y++) for (let x = 10; x < 24; x++) p.set(x, y, S.orange[clamp(1 + Math.round(noise(x / 3, y / 3, 5) * 2 + (y - 54) / 5), 1, 5)]); p.on = 0; for (const x of [13, 18]) p.rect(x, 53, 1, 12, S.dark[1]); p.rect(6, 75, 5, 4, S.dark[2]); p.rect(23, 75, 5, 4, S.dark[2]); p.lamp(17, 60, 22, 20, FIRE, 0.7); p.outline(r[0]); return spr(p, 17, 78); };
const half = (s, k) => { const w = s.w >> 1, c = makeCanvas(w, s.h); c.getContext('2d').drawImage(s.img, k ? w : 0, 0, w, s.h, 0, 0, w, s.h); return { img: c, w, h: s.h, ax: k ? 0 : w, ay: s.ay }; };
const lightOn = (look, key, make, x, y, dx, dy) => memo([look, key, x, y, dx, dy].join(), () => { const s = make(); return relight(s, x * BW + dx, y * BH + dy, LIGHT[look]); });
function decor(t, x, y, look) {
  const g = FULL[t.g] || t.g, s = x * 3 + y * 5, o = (key, make, dx, dy, z, fade) => ({ s: lightOn(look, key, make, x, y, dx, dy), dx, dy, z, ...(fade ? { fade } : {}) });
  if (look === 'bar') {
    if (g === 'b') return [o('s1', () => N.stool(s & 1), 9, 14, 13), o('s2', () => N.stool((s + 1) & 1), 22, 13, 13), o('s3', () => N.stool(s & 1), 15, 23, 23)];
    if (g === 'r') return [o('ht', () => N.highTable(0), 15, 22, 19)];
    if (g === 't') return [y < 4 ? x < 3 ? o('amps', amps, 15, 22, 20, 1) : o('bot', bottles, 15, 21, 20, 1) : x < 3 ? o('kt', tower, 15, 22, 20, 1) : o('rack', rack, 15, 22, 20, 1)];
  }
  if (look === 'cellar') {
    if (g === 'b') return [o('k0', () => N.keg(1), 14, 14, 13), ...(s & 1 ? [o('k2', () => N.keg(1), 17, 24, 23)] : [o('k1', () => N.keg(0), 22, 24, 23)])];
    if (g === 'r') return [o('cr', () => N.crateStack(1), 15, 22, 19)];
    if (g === 't') return [y < 4 && x < 3 ? o('tank', tank, 15, 22, 20, 1) : y < 4 ? o('jar', () => N.jars(27), 15, 21, 20, 1) : o('kt', tower, 15, 22, 20, 1)];
  }
  if (look === 'lotb') {
    if (g === 'b') return [o('w1' + s % 9, () => F.weeds(s % 9), 9, 14, 13), o('w2' + s % 9, () => F.weeds((s + 4) % 9), 22, 16, 13), o('w3' + s % 9, () => F.weeds((s + 2) % 9), 15, 25, 23)];
    if (g === 'r') return [o('r' + (s & 1), s & 1 ? () => F.tires(1) : F.block, 15, 22, 19)];
    if (g === 't') { if (cell(look, x + 1, y)?.g === 't') return [{ s: memo('carL', () => half(relight(N.wreck(2), (x + 1) * BW, y * BH + 22, LIGHT.lotb), 0)), dx: 30, dy: 22, z: 20, fade: 1 }]; if (cell(look, x - 1, y)?.g === 't') return [{ s: memo('carR', () => half(relight(N.wreck(2), x * BW, y * BH + 22, LIGHT.lotb), 1)), dx: 0, dy: 22, z: 20, fade: 1 }]; return [y < 4 ? o('tt', () => F.tires(3), 15, 22, 20, 1) : o('lamp', N.nightLamp, 12, 21, 20, 1)]; }
  }
  return [];
}

// --- around the board ---
const backs = new Map();
function paintBack(look, W, H, bx, by, bw, bh) {
  const p = new Pix(W, H), top = by + 4, L = LIGHT[look], wallL = look === 'bar' ? lightField([0.6, 0.5, 0.62], [[W / 2, top - 30, 120, 50, WARM, 0.5], [20, top - 30, 60, 50, PINK, 0.5]]) : look === 'cellar' ? lightField([0.5, 0.54, 0.72], [[W * 0.5, top - 20, 110, 60, LAMP, 0.4], [12, top, 70, 60, FIRE, 0.5]]) : lightField(A.NIGHT, [[W - 14, top - 10, 80, 60, LAMP, 0.5]]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x - bx, Y = y - by, wy = top - y; let c;
    if (wy > 0) {
      if (look === 'bar') c = A.barWall(x + 300, clamp(72 - wy, 0, 71)); else if (look === 'cellar') { c = A.stones(x + 200, y + 200, 71, 0.46); if (wy < 9) c = mix(c, S.green[2], 0.4); if (wy < 3) c = mix(c, DUSK, 0.5); }
      else { c = wy < 30 ? mix(pick(S.green, 0.3 + (noise(x / 7, y / 6, 62) - 0.5) * 0.6, x, y), DUSK, 0.3) : A.roofs(x + 360, y + 60); }
      p.set(x, y, c.length === 2 ? c[0] : shine(c, wallL.at(x, y))); continue;
    }
    c = look === 'bar' ? A.planks(X + 640, Y + 336) : look === 'cellar' ? A.flags(X + 344, Y + 208) : noise(X / 16, Y / 11, 5) > 0.56 ? tex('grass', X + 600, Y + 600) : A.gravel(X + 760, Y + 500);
    p.set(x, y, shine(mix(c, DUSK, 0.24), L.at(X, Y)));
  }
  const c = makeCanvas(W, H), g = c.getContext('2d'); g.drawImage(p.canvas(), 0, 0); const mid = bx + bw / 2;
  const stand = (s, x, y, f = wallL) => { const q = relight(s, x, y, f); g.drawImage(q.img, Math.round(x - q.ax), Math.round(y - q.ay)); }, low = lightField(L.amb, L.lights.map(l => [l[0] + bx, l[1] + by, ...l.slice(2)]));
  if (look === 'bar') { stand(N.backbar(), mid, top - 8); g.drawImage(relight(N.beam(W + 8), 0, top - 60, wallL).img, -4, Math.max(0, top - 84)); stand(N.booth(1), 26, by + bh + 50, low); stand(N.highTable(1), W - 34, by + bh + 40, low); stand(N.stool(0), W - 62, by + bh + 38, low); }
  if (look === 'cellar') { stand(N.stairsUp(), mid - 48, top - 1); stand(N.leakPipe(170), mid + 40, top - 34); stand(N.breaker(0), mid + 58, top - 8); stand(N.keg(2), 32, by + bh + 46, low); stand(N.crateStack(0), W - 30, by + bh + 48, low); stand(N.keg(0), W - 74, by + bh + 42, low); }
  if (look === 'lotb') { for (let i = 0; i < 4; i++) stand(F.tree(i % 3), (i + 0.5) / 4 * (W + 20) - 10, top - 14 + (i & 1) * 4); for (let i = 0; i * 48 < W + 48; i++) stand(F.chain(48, i === 3 ? 1 : 0), i * 48 + 6, top - 2); for (let i = 0; i < 9; i++) stand(F.weeds(i % 7), i * 28 + 4, by + bh + 24 + (i & 1) * 4, low); stand(F.tires(2), W - 24, by + bh + 46, low); stand(F.crate(), 24, by + bh + 48, low); }
  g.fillStyle = 'rgba(10,6,30,.46)'; g.fillRect(bx - 3, by + 2, bw + 6, bh + 9); g.fillStyle = 'rgba(10,6,30,.3)'; g.fillRect(bx - 5, by + 6, bw + 12, bh + 9); return c;
}
function backdrop(g, look, W, viewH, bx, by, bw, bh, time = 0) {
  const k = [look, W, viewH, bx, by, bw, bh].join(); if (!backs.has(k)) { if (backs.size > 3) backs.clear(); backs.set(k, paintBack(look, W, viewH, bx, by, bw, bh)); }
  g.drawImage(backs.get(k), 0, 0); const top = by + 4; // one small thing that moves
  if (look === 'bar') { const cs = ['236,72,150', '255,206,80', '70,214,214', '150,96,240']; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = W / 2 + Math.cos(time * 0.7 + i * 1.57) * W * 0.46, y = top - 30 + Math.sin(time * 1.1 + i * 2) * 16; g.fillStyle = `rgba(${cs[i]},.16)`; g.fillRect(Math.round(x) - 7, Math.round(y) - 3, 14, 7); g.fillRect(Math.round(x) - 5, Math.round(y) - 5, 10, 11); } g.globalCompositeOperation = 'source-over'; } // spots from the stage lights
  if (look === 'cellar') { const q = time * 0.8 % 1, x = Math.round(bx + bw / 2 + 40), y0 = top - 58; if (q < 0.5) { const y = Math.round(y0 + 6 + q * q * 200); if (y < top) { g.fillStyle = '#8accc8'; g.fillRect(x, y, 1, 3); g.fillStyle = '#dff4ec'; g.fillRect(x, y + 2, 1, 1); } } else if (q < 0.7) { const r = Math.round((q - 0.5) * 26); g.fillStyle = 'rgba(144,176,208,.8)'; g.fillRect(x - r, top + 1, 2, 1); g.fillRect(x + r - 1, top + 1, 2, 1); } } // the pipe
  if (look === 'lotb') for (let i = 0; i < 5; i++) { const a = Math.sin(time * 1.7 + i * 2.3); if (a < 0) continue; const x = (hash(i, 3) * W + Math.sin(time * 0.5 + i) * 14 + W) % W, y = top - 10 - hash(i, 5) * 26 + Math.sin(time * 1.3 + i * 2) * 4; g.fillStyle = `rgba(208,255,144,${(0.3 + a * 0.6).toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y), 1, 1); g.fillStyle = `rgba(156,236,88,${(a * 0.22).toFixed(2)})`; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); } // fireflies
}
const look3 = { tile, decor, backdrop };
export const LOOKS3 = { bar: look3, cellar: look3, lotb: look3 };
