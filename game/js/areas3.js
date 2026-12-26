// The three places of chapter two: Blister Street, The Last Call and its cellar. Same format as areas.js; all positions are pixels.
// Each area carries its own light: ground and props are painted already lit, so nothing has to change in how an area is drawn.
import { Pix, hash, noise, dither, clamp, mix, hex } from './pix.js';
import { T, tex, G } from './ground.js';
import * as F from './stuff.js';
import { glow } from './light.js';
import * as N from './stuff3.js';
const { S, at: pick } = F, { lightField, relight, shine, LAMP, PINK, COOL, WARM, AQUA, FIRE, VIOLET } = N;
const WHITE = hex('#fffaf0'), DUSK = [18, 14, 40];
const lift = (s, d) => ({ ...s, ay: s.ay + d });
const blank = () => { const p = new Pix(1, 1); return { img: p.canvas(), w: 1, h: 1, ax: 0, ay: 0 }; };
const lazy = f => { let v; return () => v || (v = f()); }; // rooms are built the first time somebody walks in
const kit = (field, shadows) => { // put(sprite, x, y, solid, extra). lay: how far it's drawn above where it stands. sh: its shadow on the ground
  const things = [];
  return [things, (s, x, y, solid = null, extra = {}) => { const { lay = 0, sh, raw, ...rest } = extra, o = { s: lift(raw ? s : relight(s, x, y, field), lay), x, y, solid: solid && [x + solid[0], y + solid[1], solid[2], solid[3]], ...rest }; if (sh !== 0 && (solid || sh)) shadows.push([x + 2, y - 1, ...(sh || [solid[2] / 2 + 3, Math.min(8, 3 + solid[2] / 12)])]); things.push(o); return o; }];
};
const wallsOf = (put, list) => { for (const [x, y, w, h] of list) { const o = put(blank(), x, y, null, { raw: 1 }); o.solid = [x, y, w, h]; } };
const shadeAt = (sh, x, y) => { let k = 0; for (const [a, b, rx, ry] of sh) { const d = ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2; if (d < 1) k = Math.max(k, d > 0.7 + dither(x, y) * 0.14 ? 0.26 : 0.46); } return k; };
const painter = (W, H, build, ground, field, shadows, back) => (px, py, w, h) => { // ground color, then shadows, then light. ground returns [color, 1] for something that glows by itself
  build(); const p = new Pix(w, h), L = field.near(px, py, w, h), sh = shadows.filter(([a, b, rx, ry]) => a - rx < px + w && a + rx > px && b - ry < py + h && b + ry > py);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = px + i, y = py + j; if (x < 0 || y < 0 || x >= W || y >= H) { p.set(i, j, back); continue; } let c = ground(x, y); if (c.length === 2) { p.set(i, j, c[0]); continue; } const k = sh.length ? shadeAt(sh, x, y) : 0; if (k) c = mix(c, DUSK, k); p.set(i, j, shine(c, L.at(x, y))); }
  return p.canvas();
};

// ================= BLISTER STREET =================
const SW = 40, SH = 22, SX = SW * T, SY = SH * T;
const BASE = 240, CURB = 286, CURB2 = 382, VERGE = 432, FOOT = 512; // the bands of the street, top to bottom
const LX0 = 632, LX1 = 936, LY0 = 100, GX0 = 748, GX1 = 800; // the lot and the gap in its fence
const PLAZA = 332; // left of here, below the street: the truck's corner
const NIGHT = [0.4, 0.42, 0.74];
const LAMPS = [[196, 280], [358, 280], [612, 280], [838, 280], [56, 428], [420, 428], [752, 428]];
export const stripLight = lightField(NIGHT, [
  ...LAMPS.map(([x, y]) => [x + 17, y + 6, 74, 46, LAMP, 0.92]),
  [480, 262, 128, 54, PINK, 0.62], [480, 252, 44, 34, WARM, 0.9], [418, 246, 52, 28, WARM, 0.6], [544, 246, 52, 28, WARM, 0.6], // the bar
  [214, 248, 48, 40, COOL, 0.8], [304, 248, 48, 40, COOL, 0.8], [258, 250, 30, 34, COOL, 0.5], // the laundromat
  [178, 478, 96, 44, WARM, 0.95], [214, 500, 150, 34, WARM, 0.45], [112, 500, 34, 20, WARM, 0.5], // the truck and its string of lights
  [664, 414, 46, 32, LAMP, 0.9], [906, 330, 60, 60, [1.2, 0.5, 0.15], 0.35], [704, 170, 100, 70, [0.34, 0.4, 0.5], 0.6], [846, 158, 110, 70, [0.34, 0.4, 0.5], 0.6], [560, 480, 120, 40, [0.1, 0.16, 0.3], 0.6],
]);
const sShadow = [];
const slabs = (x, y, top) => { // old sidewalk: slabs, cracks, gum, weeds in the joints
  const a = Math.floor(x / 24), b = Math.floor((y - top) / 23), fx = x - a * 24, fy = y - top - b * 23; let v = 0.6 + (hash(a, b, 5 + top) - 0.5) * 0.2 + (noise(x / 15, y / 12, 14) - 0.5) * 0.28 + (hash(x, y, 15) > 0.94 ? -0.12 : 0);
  if (fx === 0 || fy === 0) v += 0.14; if (fx === 23 || fy === 22) { if (noise(x / 5, y / 5, 18) > 0.62) return S.leaf[2 + ((x + y) % 3)]; v -= 0.4; }
  if (hash(a, b, 21) > 0.52) { const q = Math.abs(fx - 12 - Math.round((noise(fy / 4, a, 22) - 0.5) * 18)); if (q < 1) v -= 0.4; else if (q < 2) v += 0.08; }
  let c = mix(pick(S.stone, v, x, y, 0.4), hex('#e0c8a8'), 0.2); if (hash(x >> 1, y >> 1, 19) > 0.9984) c = S.pink[3]; if (hash(x >> 1, y >> 2, 29) > 0.9992) c = WHITE; return c;
};
const HOLES = [[150, 346, 15], [330, 322, 11], [566, 350, 17], [716, 318, 12], [860, 352, 14]];
const road3 = (x, y) => { // the street that gave Blister Street its name: humps, cracks, patches on patches
  let v = 0.42 + (noise(x / 36, y / 20, 124) - 0.5) * 0.4 + (hash(x, y, 125) > 0.9 ? 0.16 : 0) - (hash(x, y, 126) > 0.93 ? 0.16 : 0), c;
  for (const [a, b, w, h] of [[70, 300, 50, 26], [236, 340, 62, 24], [430, 304, 44, 20], [630, 332, 56, 28], [782, 298, 40, 22]]) if (x >= a && y >= b && x < a + w && y < b + h) v = x === a || y === b ? 0.7 : x === a + w - 1 || y === b + h - 1 ? 0.08 : v - 0.13;
  for (const [a, b, r] of [[48, 328, 15], [276, 308, 12], [480, 356, 20], [670, 304, 13], [800, 364, 14]]) { const u = (x - a) / r, w = (y - b) / r * 1.6, d = u * u + w * w; if (d < 1) v += (-u * 0.5 - w * 0.7) * 0.34 + (d > 0.86 ? -0.12 : 0.05); } // blisters
  c = mix(pick(S.tar, v, x, y, 0.5), hex('#8c8090'), 0.16);
  for (const [k, s] of [[312, 27], [352, 57]]) { const cr = Math.abs(y - k - (noise(x / 12, 3, s) - 0.5) * 54); if (cr < 0.9 && noise(x / 26, 1, s + 1) > 0.34) c = S.tar[1]; else if (cr < 1.9 && cr > 0.9 && noise(x / 26, 1, s + 1) > 0.34) c = mix(c, S.tar[4], 0.4); } { const q = (y * 0.7 + 7000 - x) % 170, n = Math.abs(q - 40 - (noise(y / 7, Math.floor((7000 - x + y * 0.7) / 170), 91) - 0.5) * 26); if (n < 0.8) c = S.tar[1]; }
  if (y >= 332 && y < 336 && x % 54 < 30 && noise(x / 3, y / 2, 129) > 0.34) c = mix(c, S.gold[4], 0.66);
  if (x > 452 && x < 508 && Math.floor((x - 452) / 7) % 2 === 0 && y > CURB + 7 && y < CURB2 - 5 && noise(x / 3, y / 4, 130) > 0.36) c = mix(c, S.white[4], 0.62); // the way to the bar, painted by a regular
  for (const [a, b, r] of HOLES) { const d = Math.hypot(x - a, (y - b) * 1.7) + noise(x / 4, y / 4, 132) * 5; if (d < r) c = d > r - 1.8 ? S.tar[4] : d > r - 4 ? S.tar[1] : r > 13 ? pick(S.blue, 0.3 + (y - b < 0 ? 0.2 : 0) + (noise(x / 5, y / 1.6, 39) > 0.7 ? 0.36 : 0), x, y) : mix(S.mortar[1], S.tar[1], 0.5); } // some hold water
  { const m = Math.hypot(x - 388, (y - 356) * 1.5); if (m < 13) c = m > 11 ? S.tar[1] : m > 9.6 ? S.tar[5] : (x + y) % 4 === 0 || (x - y) % 4 === 0 ? S.tar[2] : S.tar[4]; }
  if (noise(x / 9, y / 7, 135) > 0.84) c = mix(c, S.dark[1], 0.4); if (y < CURB + 9) c = mix(c, DUSK, 0.24); return c;
};
const gravel = (x, y) => { // pale stones, tire tracks, weeds taking it back
  const a = Math.floor(x / 4), b = Math.floor((y + (a & 1) * 2) / 3), h = hash(a, b, 6), fx = x - a * 4, fy = y + (a & 1) * 2 - b * 3; let v = 0.46 + (noise(x / 26, y / 20, 3) - 0.5) * 0.4 + (h - 0.5) * 0.3; if (h > 0.3 && fx < 3) v += fy === 0 ? 0.16 : fy === 2 ? -0.16 : 0; else v -= 0.1;
  const t = Math.min(Math.abs(x - 764 + (y - 170) * 0.7 * (y < 200 ? 1 : 0.4)), Math.abs(x - 784 + (y - 170) * 0.7 * (y < 200 ? 1 : 0.4))); if (t < 4) v -= 0.16; let c = mix(pick(S.stone, v, x, y, 0.4), G.dirt[3], 0.34);
  const n = noise(x / 13, y / 10, 171) + (hash(x, y, 9) - 0.5) * 0.1; if (n > 0.62) c = mix(c, tex(n > 0.72 ? 'grass' : 'dirt', x, y), clamp((n - 0.58) * 6, 0, 0.9)); const oil = Math.hypot(x - 852, (y - 196) * 1.6) + noise(x / 4, y / 4, 8) * 8; if (oil < 20) c = mix(c, S.dark[1], 0.6); return c;
};
const plaza = (x, y) => { // the old car park where the truck lives: faded bays, a chalk game, mashed potato
  let v = 0.52 + (noise(x / 24, y / 15, 144) - 0.5) * 0.36 + (hash(x, y, 145) > 0.9 ? 0.14 : 0) - (hash(x, y, 146) > 0.93 ? 0.14 : 0), c = mix(pick(S.tar, v, x, y, 0.5), hex('#a48c86'), 0.34);
  if (x % 58 < 3 && y < 474 && noise(x / 3, y / 4, 147) > 0.3) c = mix(c, S.white[4], 0.5); const cr = Math.abs(x - 236 - (noise(y / 9, 5, 148) - 0.5) * 60); if (cr < 0.9) c = S.leaf[2 + (y & 1)]; const m = Math.hypot(x - 160, (y - 490) * 1.8) + noise(x / 3, y / 3, 9) * 6; if (m < 11) c = m > 9.4 ? S.dry[3] : pick(S.gold, 0.78 - (y - 490) / 14 + (noise(x / 3, y / 2, 4) - 0.5) * 0.4, x, y); return c;
};
const verge = (x, y) => { let c = tex('grass', x, y); const n = noise(x / 22 + 9, y / 14, 144); if (n > 0.6) c = mix(c, tex('dirt', x, y), clamp((n - 0.6) * 2.6, 0, 0.7)); if (hash(x >> 1, y >> 1, 161) > 0.991) c = [S.gold[4], S.white[5], S.purple[4]][(x + y) % 3]; return c; };
const roofs = (x, y) => { // the backs of the next street: tar roofs, a few lit skylights
  const k = Math.floor((x + 20) / 76), u = (x + 20) % 76, w = y + k * 11, v = w % 52; if (u < 3 || v < 2) return S.mortar[u === 0 || v === 0 ? 5 : 3]; if (u > 24 && u < 44 && v > 16 && v < 32) { const lit = hash(k, Math.floor(w / 52), 7) > 0.5, e = u === 25 || u === 43 || v === 17 || v === 31 || u === 34; return e ? S.steel[4] : lit ? [pick(S.glow, 0.44 - (v - 17) / 60, x, y), 1] : pick(S.glass, 0.3, x, y); }
  if (u > 56 && u < 62 && v > 18 && v < 34) return S.rust[u < 58 ? 4 : 2]; return pick(S.tar, 0.5 + (noise(x / 14, y / 9, 61) - 0.5) * 0.4 - (v < 9 ? 0.2 : 0), x, y);
};
const backyard = (x, y) => mix(pick(S.green, 0.3 + (noise(x / 7, y / 6, 62) - 0.5) * 0.6, x, y), DUSK, 0.3);
function groundStrip(x, y) {
  if (y < BASE - 4) { if (x >= LX0 - 4 && x < LX1 + 4 && y >= LY0 - 4) return gravel(x, y); if (x >= LX0 - 30) return backyard(x, y); if (x >= 336 && x < 378) { let c = mix(pick(S.tar, 0.44 + (noise(x / 9, y / 9, 71) - 0.5) * 0.5, x, y), DUSK, 0.3 + (BASE - y) / 400); return c; } return roofs(x, y); }
  if (y < CURB) { if (y >= CURB - 3) return S.stone[y === CURB - 1 ? 3 : 5]; if (x >= GX0 - 4 && x < GX1 + 4 && y < CURB - 3) { const e = noise(x / 5, y / 5, 72); if (e > 0.44 + (y - BASE) / 90) return gravel(x, y); } return slabs(x, y, BASE - 4); }
  if (y < CURB2) return y < CURB + 4 ? pick(S.stone, y === CURB + 3 ? 0.05 : 0.3, x, y) : road3(x, y);
  if (y < VERGE) return y < CURB2 + 4 ? S.stone[y === CURB2 ? 1 : y < CURB2 + 3 ? 5 : 3] : slabs(x, y, CURB2 + 3);
  const edge = PLAZA + Math.round((noise(y / 5, 3, 5) - 0.5) * 6); if (x < edge) return y === VERGE ? S.stone[2] : plaza(x, y); if (x < edge + 3) return S.stone[x === edge ? 5 : 2]; if (y === VERGE) return S.stone[2]; if (y - VERGE < 2 + hash(x, 5) * 3) return S.leaf[3 + (x % 2)]; return verge(x, y);
}
const buildStrip = lazy(() => {
  const [things, put] = kit(stripLight, sShadow);
  // --- fronts ---
  put(N.mattressFront(), 98, BASE, [-78, -112, 156, 113], { sh: 0 }); put(N.rinseFront(), 258, BASE, [-74, -112, 148, 113], { id: 'rinse', sh: 0 });
  put(N.barFront(), 480, BASE, [-105, -170, 210, 171], { sh: 0 }); put(N.barDoor(), 480, BASE + 1, null, { lay: 4 }); put(F.powerPole(), 596, 238, [-22, -60, 46, 62], { sh: [8, 4] }); put(F.trashCan(), 350, 236, [-16, -60, 44, 62]); put(F.bags(1, 1), 366, 238);
  // --- in front of them ---
  put(N.umbrellaPoster(1), 600, 246, null, { lay: 14 }); put(N.chalk(0), 402, 262, [-12, -6, 24, 8]); put(N.paperBox(), 434, 254, [-10, -6, 20, 8]); put(F.bags(3, 1), 28, 252, [-15, -8, 31, 10]); put(F.mattress(), 74, 254, [-18, -10, 36, 11]); put(F.cart(1), 318, 256, [-12, -7, 24, 9]);
  for (const [x, y] of LAMPS) put(N.nightLamp(), x, y, [-5, -5, 10, 6]); for (const x of [126, 292, 560]) put(N.meter(), x, 281, [-4, -4, 8, 5]); put(F.hydrant(), 666, 280, [-7, -5, 14, 6]);
  put(N.deadPhone(), 700, 262, [-14, -10, 28, 11], { id: 'phone' });
  // --- the lot ---
  for (let x = LX0; x < LX1; x += 48) if (x + 48 <= GX0 || x >= GX1) put(F.chain(48, x === 632 + 48 ? 2 : 0), x + 24, 239, [-24, -4, 48, 5]); put(F.chain(20, 0), 738, 239, [-12, -4, 22, 5]); put(F.chain(28, 0), 814, 239, [-14, -4, 28, 5]); 
  for (let x = LX0; x < LX1; x += 48) put(F.chain(48, x === 776 ? 1 : 0), x + 24, LY0 + 2, [-24, -6, 48, 8]); put(F.chainSide(136), LX0 - 1, 237, [-4, -146, 7, 150]); put(F.chainSide(136), LX1 + 1, 237, [-4, -146, 7, 150]);
  for (const [k, x, y] of [[0, 650, 62], [2, 724, 70], [1, 800, 60], [0, 878, 68], [2, 940, 78]]) put(F.tree(k), x, y, null, { tree: 1 }); for (const [x, k] of [[676, 0], [752, 1], [838, 0], [908, 1]]) put(F.shrub(k), x, 94, null);
  put(N.wreck(0), 690, 150, [-42, -14, 84, 16], { id: 'wreck' }); put(N.wreck(1), 852, 146, [-37, -12, 76, 14], { id: 'wreck' }); put(N.wreck(2), 902, 204, [-31, -14, 62, 16], { id: 'wreck' }); put(F.tires(3), 650, 206, [-13, -9, 26, 11]); put(F.tires(1), 680, 218, [-12, -8, 24, 10]); put(F.block(), 780, 116, [-13, -10, 26, 12]); put(F.crate(), 834, 222, [-12, -10, 24, 12]); put(F.gnome(), 921, 124, [-5, -4, 10, 5]);
  [[642, 124, 1], [660, 176, 3], [744, 122, 0], [812, 118, 2], [738, 160, 4], [914, 160, 5], [858, 222, 7], [716, 226, 8], [642, 230, 6], [800, 186, 2], [872, 182, 3], [926, 228, 1], [754, 206, 5], [820, 204, 0], [710, 184, 6]].forEach(([x, y, s]) => put(F.weeds(s), x, y));
  // --- the street ---
  put(F.cone(), 566, 332, [-6, -4, 12, 5]); put(F.cone(1), 594, 354, null); put(F.drain(), 270, 298, [-17, -12, 34, 9], { id: 'drain2' }); put(F.deadCar(), 262, 376, [-42, -15, 84, 17], { id: 'car2' });
  for (const [k, x, y] of [[0, 910, 306], [1, 914, 340], [0, 910, 372]]) put(F.roadblock(k), x, y, [-27, -5, 54, 7], { id: 'closed', when: 'before:last' }); for (const y of [268, 416]) put(F.jersey(40), 930, y, [-24, -8, 48, 10]); put(F.jersey(24), 950, 326, [-14, -8, 28, 10], { when: 'before:last' }); put(F.jersey(24), 950, 360, [-14, -8, 28, 10], { when: 'before:last' });
  // --- below the street ---
  put(N.nightStop(), 640, 410, [-40, -13, 100, 15], { id: 'stop' }); put(F.trashCan(), 572, 412, [-8, -5, 16, 7]); put(N.umbrellaPoster(2), 850, 412.5, null, { lay: 16 }); for (const x of [340, 850]) put(F.powerPole(), x, 412, [-5, -5, 10, 7], { sh: [8, 4] }); put(N.wire(510), 595, 412.2, null, { lay: 114 }); put(N.wire(340, 1), 170, 412.2, null, { lay: 114 }); put(N.umbrellaPoster(1), 340, 412.5, null, { lay: 20 });
  put(N.spudTruck(), 176, 462, [-58, -22, 116, 23], { id: 'truck' }); put(N.chalk(1), 252, 470, [-12, -6, 24, 8]); put(N.festoon(216), 198, 512.5, null, { sh: 0, when: 'after:lights' }); put(N.festoon(216, 1), 198, 512.5, null, { sh: 0, when: 'before:lights' }); put(N.picnic(0), 112, 511, [-26, -11, 52, 12], { id: 'picnic' }); put(N.picnic(1), 266, 511, [-26, -11, 52, 12]); put(F.trashCan(), 32, 474, [-8, -5, 16, 7]); put(N.sacks(), 58, 458, [-16, -10, 32, 12]);
  for (const [k, x, y] of [[0, 396, 494], [2, 530, 500], [1, 716, 496], [0, 870, 498]]) put(F.tree(k), x, y, [-5, -5, 10, 6], { tree: 1, sh: [34, 15] }); put(F.bench(), 616, 486, [-20, -7, 40, 9], { id: 'bench2' }); put(F.shrub(1), 460, 462, [-13, -7, 26, 9]); put(F.shrub(0), 790, 466, [-13, -7, 26, 9]); put(F.couch('curb'), 800, 500, [-34, -14, 68, 15], { id: 'couch2' });
  [[360, 456, 2], [432, 502, 4], [494, 470, 1], [570, 506, 6], [664, 456, 3], [752, 480, 0], [840, 456, 7], [926, 470, 5], [930, 504, 2]].forEach(([x, y, s]) => put(F.weeds(s), x, y));
  for (let x = 0; x < SX; x += 48) put(x < PLAZA ? N.brickWall(48) : N.hedge(48, (x / 48) % 5), x + 24, 527, [-24, -13, 48, 14], { sh: 0 });
  return things.sort((a, b) => a.y - b.y);
});
const stripAt = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= SW || ty >= SH) return 'B'; const x = tx * T + 12, y = ty * T + 12; if (ty < 10) return x > LX0 - 6 && x < LX1 && ty >= 4 ? 'g' : 'B'; if (y < CURB) return 's'; if (y < CURB2) return 'r'; if (y < VERGE) return 's'; return x < PLAZA ? 'd' : 'v'; };
export const strip = {
  id: 'strip', name: 'Blister Street', w: SW, h: SH, indoor: false, song: 'strip', night: true, // night: the engine should skip its sunshine here
  at: stripAt, // B building or yard, g gravel, s sidewalk, r road, d the truck's corner, v grass
  paint: painter(SX, SY, buildStrip, groundStrip, stripLight, sShadow, [10, 10, 22]), water: () => false,
  solidGround: (tx, ty) => stripAt(tx, ty) === 'B',
  get things() { return buildStrip(); },
  spots: { fromblock: [40, 340], bardoor: [480, 266], stop: [636, 424], truck: [176, 482], fromriver: [908, 340], lot: [774, 222], laundry: [258, 262] },
  exits: [{ rect: [-4, 244, 18, 262], to: 'block', spot: 'fromstrip', dir: 'down', id: 'toblock' }, { rect: [466, 238, 28, 16], to: 'bar', spot: 'door', dir: 'up', id: 'tobar', push: -1 }, { rect: [946, 286, 18, 90], to: 'landing', spot: 'fromstrip', dir: 'right', id: 'toriver', when: 'after:last' }],
  // places for people: a smoker by the bar's window [300, 268, down], someone who just left [556, 262, left], the spud seller [210, 484, left], a bus believer [604, 424, right], someone waiting by the phone [700, 284, down]
  // places for wild ones (x, y, roam): the lot [770, 196, 22] [726, 196, 16] [806, 170, 18] [870, 186, 14], field 'lotb'; the grass [560, 470, 22], field 'lotb'
  people: [], wilds: [], zones: { lot: [640, 108, 292, 128] },
};

// ================= THE LAST CALL =================
const BWD = 18, BHT = 15, RX = BWD * T, RY = BHT * T, WALL = 72, SILL = 350; // the back wall is 72 tall, the front wall starts at 350
const DX = 336, DY = 122, DOOR = 216; // the little dance floor, and the middle of the front door
export const barLight = lightField([0.64, 0.53, 0.66], [
  [92, 116, 74, 46, WARM, 0.5], [172, 116, 74, 46, WARM, 0.5], [252, 116, 74, 46, WARM, 0.5], // over the counter
  [166, 264, 74, 48, [1, 0.95, 0.55], 0.66], [48, 196, 54, 32, WARM, 0.55], [48, 264, 54, 32, WARM, 0.55], [48, 326, 54, 28, WARM, 0.45], // the pool table, the booths
  [382, 92, 62, 46, PINK, 0.6], [372, 144, 60, 42, VIOLET, 0.5], [394, 268, 60, 46, PINK, 0.55], [394, 262, 32, 24, LAMP, 0.4], [270, 226, 60, 44, WARM, 0.3], [306, 306, 60, 40, WARM, 0.42], [216, 344, 44, 28, [0.4, 0.5, 1], 0.5], [320, 92, 34, 28, LAMP, 0.45],
]);
const bShadow = [];
const barWall = (x, y) => { // dark panels below, old green paper above, one long smoke stain
  if (y > 40) { if (y < 44) return S.wood[y === 41 ? 5 : y === 42 ? 3 : 1]; if (y > 67) return S.wood[y === 68 ? 4 : y === 71 ? 0 : 2]; const u = x % 18; if (u === 0) return S.wood[1]; return pick(S.wood, 0.36 + (u === 1 ? 0.2 : u === 17 ? -0.14 : 0) + (noise(x / 3, y / 15, 6) - 0.5) * 0.26 - (y > 60 ? 0.08 : 0), x, y, 0.4); }
  const u = x % 14, v = (y + (Math.floor(x / 14) & 1) * 7) % 14, m = Math.abs(u - 7) + Math.abs(v - 7); let c = pick(S.teal, 0.36 + (noise(x / 22, y / 12, 3) - 0.5) * 0.24, x, y, 0.4); if (m === 4 || m === 1) c = S.gold[2]; else if (m < 4) c = pick(S.teal, 0.2, x, y); return mix(c, [60, 34, 18], clamp(0.44 - y / 110 + noise(x / 18, y / 9, 8) * 0.24, 0, 0.6));
};
const SPILLS = [[250, 176, 17, 'gold'], [130, 160, 11, 'rust'], [300, 262, 13, 'purple'], [196, 318, 12, 'gold'], [332, 206, 9, 'pink']];
const planks = (x, y) => { // boards that have been mopped with beer
  const row = Math.floor(y / 8), fy = y - row * 8, o = Math.floor(hash(row, 1, 2) * 48), b = Math.floor((x + o) / 48), fx = x + o - b * 48; let v = 0.42 + (hash(row, b, 4) - 0.5) * 0.24 + (fy === 0 ? 0.16 : fy === 7 ? -0.34 : 0) + (fx === 0 ? -0.34 : 0) + (noise(x / 16, y / 2.4, 5) - 0.5) * 0.34; if ((fx === 3 || fx === 44) && fy === 3) v -= 0.3;
  let c = pick(S.wood, v, x, y, 0.4); const worn = noise(x / 30 + 3, y / 22, 8); if (worn > 0.6) c = mix(c, S.card[4], (worn - 0.6) * 0.9); return c;
};
const barFloor = (x, y) => {
  if (x >= DX && x < DX + 72 && y >= DY && y < DY + 48) { const a = Math.floor((x - DX) / 24), b = Math.floor((y - DY) / 24), fx = (x - DX) % 24, fy = (y - DY) % 24; if (fx === 0 || fy === 0 || fx === 23 || fy === 23) return S.dark[fx === 0 || fy === 0 ? 3 : 1]; const r = [[S.pink, S.gold, S.teal], [S.gold, S.purple, S.pink]][b][a], d = Math.hypot(fx - 11.5, fy - 11.5) / 17; return [pick(r, 0.92 - d * 0.62 + (fx + fy < 9 ? 0.16 : 0), x, y, 0.6), 1]; }
  if (x >= DX - 3 && x < DX + 75 && y >= DY - 3 && y < DY + 51) return S.steel[x < DX || y < DY ? 4 : 2];
  let c = planks(x, y - WALL);
  for (const [a, e, r, k] of SPILLS) { const d = Math.hypot(x - a, (y - e) * 1.7) + noise(x / 4, y / 3, 9) * 7; if (d < r) c = d > r - 1.6 ? mix(c, S[k][1], 0.7) : mix(c, S[k][noise(x / 5, y / 1.6, 4) > 0.7 ? 5 : 3], 0.42); }
  if (Math.hypot(x - 398, y - 258) < 30 && hash(x >> 1, y >> 1, 3) > 0.965) c = S.steel[5]; if (hash(x >> 1, y >> 1, 77) > 0.9965) c = [S.gold[4], S.white[4], S.red[3], S.leaf[4]][(x >> 1) % 4]; // slugs by the jukebox, caps everywhere
  if (hash(x >> 2, y >> 3, 78) > 0.996 && (x & 3) < 2) c = S.dark[1]; return c; // gum
};
const groundBar = (x, y) => {
  if (y < WALL) return barWall(x, y); if (x < 8 || x >= RX - 8) return x === 7 || x === RX - 8 ? S.wood[4] : x === 0 || x === RX - 1 ? S.wood[0] : pick(S.wood, 0.34 + (noise(x, y / 9, 4) - 0.5) * 0.2, x, y);
  if (y >= SILL) { if (x >= DOOR - 14 && x < DOOR + 14) return mix(S.blue[4], S.stone[3], (y - SILL) / 10); if (x === DOOR - 15 || x === DOOR + 14) return S.wood[1]; return y === SILL ? S.wood[5] : pick(S.wood, 0.42 - (y - SILL) * 0.03 + (noise(x / 9, y, 4) - 0.5) * 0.2, x, y); }
  let c = barFloor(x, y); if (c.length === 2) return c; if (y < WALL + 7) c = mix(c, DUSK, 0.4 - (y - WALL) * 0.05); if (x < 14) c = mix(c, DUSK, 0.3 - (x - 8) * 0.05); return c;
};
const buildBar = lazy(() => {
  const [things, put] = kit(barLight, bShadow), hang = (s, x, dy, z = 73) => put(s, x, z, null, { lay: z - dy, sh: 0 });
  // --- the back wall ---
  hang(N.beam(RX - 16), 8, 2, 73.5); hang(N.backbar(), 166, 72); hang(N.wallDoor(), 319, 72); hang(N.tinsel(84), 382, 74); hang(N.dartboard(), 32, 52); hang(N.frame3(2), 290, 44); hang(N.wallSign(2), 382, 40, 74);
  // --- the counter. The bartender stands at 166, 104 ---
  put(N.counter(236), 166, 130, [-118, -20, 236, 21], { id: 'counter', sh: [122, 8] }); for (const [x, k] of [[62, 0], [92, 1], [122, 0], [212, 1], [242, 0], [272, 1]]) put(N.stool(k), x, 146, [-5, -5, 10, 6]);
  for (const x of [92, 172, 252]) put(N.pendant(), x, 131, null, { lay: 78, sh: 0 });
  // --- the stage, one song at a time ---
  put(N.stage(84), 382, 75, [-43, -5, 86, 49], { id: 'stage', lay: -43, sh: 0 }); put(N.micStand(), 376, 118.4, null, { lay: 14, sh: 0 }); put(N.speaker(), 412, 118.3, null, { lay: 20, sh: 0 });
  // --- against the right wall: the machine. Dark until the breaker is fixed, gone once 'juke' is done ---
  put(N.jukebox(1), 398, 250, [-23, -14, 46, 16], { id: 'jukebox', when: 'before:juke' }); put(N.jukebox(0), 398, 250.2, null, { when: 'before:breaker', sh: 0 }); put(N.jukeGone(), 396, 234, null, { when: 'after:juke', sh: 0 });
  // --- the floor ---
  put(N.booth(0), 50, 198, [-40, -20, 80, 21], { id: 'booth' }); put(N.booth(1), 50, 266, [-40, -20, 80, 21], { id: 'booth' }); put(N.booth(0), 50, 334, [-40, -20, 80, 21], { id: 'booth' });
  put(N.poolTable(), 166, 280, [-42, -36, 84, 37], { id: 'pool' }); put(N.poolLamp(), 166, 281, null, { lay: 66, sh: 0 });
  put(N.highTable(0), 268, 226, [-10, -7, 20, 9]); put(N.stool(1), 290, 230, [-5, -5, 10, 6]); put(N.highTable(1), 308, 306, [-10, -7, 20, 9]); put(N.stool(0), 330, 300, [-5, -5, 10, 6]); put(N.stool(1), 286, 310, [-5, -5, 10, 6]);
  put(N.umbrellaStand(), 256, 345, [-9, -7, 18, 8], { id: 'umbrellas' }); put(N.mopBucket(), 404, 340, [-14, -8, 30, 9], { id: 'mop' }); put(N.keg(0), 372, 342, [-10, -8, 20, 9]); put(N.doorOut(), DOOR, 334, null, { sh: 0 });
  wallsOf(put, [[0, 0, 8, RY], [RX - 8, 0, 8, RY], [0, SILL, DOOR - 14, 10], [DOOR + 14, SILL, RX, 10]]);
  return things.sort((a, b) => a.y - b.y);
});
export const bar = {
  id: 'bar', name: 'The Last Call', w: BWD, h: BHT, indoor: true, song: 'bar',
  at: (tx, ty) => ty < 3 || tx < 0 || tx >= BWD || ty >= BHT ? 'w' : 'p', paint: painter(RX, RY, buildBar, groundBar, barLight, bShadow, [20, 14, 24]), water: () => false, solidGround: (tx, ty) => ty < 3 || tx < 0 || tx >= BWD || ty >= BHT,
  get things() { return buildBar(); },
  spots: { door: [216, 326], counter: [166, 144], jukebox: [382, 274], stage: [372, 136], pool: [166, 298], booth: [108, 232], cellardoor: [319, 98] },
  exits: [{ rect: [202, 346, 28, 14], to: 'strip', spot: 'bardoor', dir: 'down', id: 'fromBar', push: 1 }, { rect: [307, 70, 24, 12], to: 'cellar', spot: 'stairs', dir: 'down', id: 'tocellar', push: -1 }],
  // places for people: the bartender [166, 104, down] (behind the counter, reached from the spot 'counter'), a pool player [222, 302, up], a booth regular [108, 200, left], one at the high table [290, 246, left], a singer on the stage [356, 106, down]
  // the man with the clipboard walks in from the spot 'door'
  people: [], wilds: [], zones: { juke: [352, 252, 70, 50], counter: [120, 132, 92, 34] },
};

// ================= THE CELLAR =================
const CW = 16, CH = 13, QX = CW * T, QY = CH * T, CWALL = 48, CSILL = 302;
export const cellarLight = lightField([0.46, 0.5, 0.66], [[62, 84, 60, 56, WARM, 0.85], [190, 150, 112, 84, LAMP, 0.66], [326, 214, 84, 58, FIRE, 0.75], [314, 66, 44, 36, [0.5, 0.9, 1.1], 0.5], [150, 74, 56, 30, WARM, 0.35], [70, 250, 70, 50, [0.3, 0.4, 0.6], 0.5]]);
const cShadow = [], PUDDLE = [[250, 116, 40, 17], [272, 130, 25, 11], [222, 126, 20, 8]];
const puddleAt = (x, y) => { let d = 9; for (const [a, b, rx, ry] of PUDDLE) d = Math.min(d, ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2); return d + (noise(x / 6, y / 4, 31) - 0.5) * 0.5; };
const stones = (x, y, s, lo) => { // rough blocks, wet at the bottom
  const row = Math.floor(y / 12), off = hash(row, s) * 20, b = Math.floor((x + off) / 22), fx = x + off - b * 22, fy = y - row * 12; let v = lo + (hash(row, b, s) - 0.5) * 0.3 + (noise(x / 7, y / 6, s) - 0.5) * 0.36; if (fx < 1 || fy === 11) return S.stone[1]; if (fy === 0 || fx < 2) v += 0.2; if (fy === 10 || fx > 20) v -= 0.2; return mix(pick(S.stone, v, x, y, 0.4), hex('#7a6a80'), 0.2);
};
const flags = (x, y) => { // packed flagstones
  const row = Math.floor(y / 20), o = (row & 1) * 16 + Math.floor(hash(row, 2) * 8), b = Math.floor((x + o) / 32), fx = x + o - b * 32, fy = y - row * 20; let v = 0.46 + (hash(row, b, 4) - 0.5) * 0.22 + (noise(x / 12, y / 9, 5) - 0.5) * 0.36 + (hash(x, y, 6) > 0.94 ? -0.14 : 0); if (fx === 0 || fy === 0) v += 0.14; if (fx === 31 || fy === 19) v -= 0.36; return mix(pick(S.stone, v, x, y, 0.4), hex('#8c6c64'), 0.24);
};
const cellarFloor = (x, y) => { // drains toward the middle, more or less
  let c = flags(x, y - CWALL);
  const d = puddleAt(x, y); if (d < 1) { if (d > 0.88) return S.stone[1]; const w = pick(S.blue, 0.3 + (d > 0.72 && y < 120 ? -0.1 : 0) + (noise(x / 9, y / 1.8, 7) > 0.7 ? 0.36 : 0) + (noise(x / 14, y / 7, 8) - 0.5) * 0.2, x, y); const r = Math.hypot(x - 250, (y - 114) * 2.2); return mix(w, c, 0.2).map((q, i) => (r > 9 && r < 10.4) || (r > 17 && r < 18.2) ? S.blue[5][i] : q); } if (d < 1.3) c = mix(c, S.blue[1], 0.36);
  { const t = Math.abs((y - 132) - (x - 230) * -1.5) - 3 + noise(x / 4, y / 5, 9) * 4; if (x < 232 && x > 196 && y > 126 && y < 186 && t < 3) c = mix(c, S.blue[2], 0.55); } // a trickle to the drain
  if (noise(x / 9, y / 8, 44) > 0.74) c = mix(c, S.green[2], 0.4); if (Math.hypot(x - 90, (y - 176) * 1.6) + noise(x / 4, y / 4, 3) * 8 < 17) c = mix(c, S.gold[2], 0.4); if (hash(x >> 1, y >> 1, 55) > 0.9965) c = S.dry[4]; return c;
};
const groundCellar = (x, y) => {
  if (y < CWALL) { if (y < 4) return S.dark[y === 3 ? 0 : 1]; let c = stones(x, y, 71, 0.44); if (y > 38) c = mix(c, S.green[2], clamp((y - 38) / 22 + (noise(x / 6, y / 4, 6) - 0.5) * 0.5, 0, 0.6)); if (y > 45) c = mix(c, DUSK, 0.4); const st = noise(x / 5, 2, 46); if (st > 0.7) c = mix(c, S.dark[1], 0.3); return c; }
  if (x < 8 || x >= QX - 8) return x === 7 || x === QX - 8 ? S.stone[4] : x === 0 || x === QX - 1 ? S.stone[0] : pick(S.stone, 0.3 + (noise(x, y / 7, 4) - 0.5) * 0.3, x, y); if (y >= CSILL) return y === CSILL ? S.stone[5] : pick(S.stone, 0.4 - (y - CSILL) * 0.03 + (noise(x / 7, y, 4) - 0.5) * 0.3, x, y);
  let c = cellarFloor(x, y); if (y < CWALL + 8) c = mix(c, DUSK, 0.42 - (y - CWALL) * 0.05); if (x < 16) c = mix(c, DUSK, 0.32 - (x - 8) * 0.04); return c;
};
const buildCellar = lazy(() => {
  const [things, put] = kit(cellarLight, cShadow), hang = (s, x, dy, z = 49) => put(s, x, z, null, { lay: z - dy, sh: 0 });
  hang(N.stairsUp(), 62, 49); put(N.jars(94), 152, 60, [-48, -10, 96, 11], { id: 'jars' }); hang(N.leakPipe(170), 250, 32);
  put(N.breaker(0), 316, 49, [-15, -8, 30, 10], { id: 'breaker', when: 'before:breaker', lay: 1, sh: 0 }); put(N.breaker(1), 316, 49, [-15, -8, 30, 10], { id: 'breaker', when: 'after:breaker', lay: 1, sh: 0 });
  put(N.bulb(), 190, 150, null, { lay: 72, sh: 0 }); put(N.floorDrain(), 190, 180, null, { sh: 0 });
  put(N.keg(2), 44, 176, [-33, -14, 66, 16], { id: 'kegs' }); put(N.keg(0), 24, 122, [-12, -8, 24, 10]); put(N.keg(1), 90, 180, [-17, -9, 34, 11]); put(N.keg(0), 30, 212, [-12, -8, 24, 10]);
  put(N.boiler(), 334, 206, [-32, -26, 64, 28], { id: 'boiler' }); put(N.crateStack(0), 44, 286, [-27, -16, 54, 18], { id: 'crates' }); put(N.crateStack(1), 100, 292, [-14, -10, 28, 12]); put(N.crateStack(0), 344, 290, [-27, -16, 54, 18]); put(N.crateStack(1), 288, 294, [-14, -10, 28, 12]);
  put(N.keg(0), 200, 292, [-12, -8, 24, 10]); put(N.keg(0), 226, 294, [-12, -8, 24, 10]); put(N.mopBucket(), 360, 128, [-14, -8, 28, 9]);
  wallsOf(put, [[0, 0, 8, QY], [QX - 8, 0, 8, QY], [0, CSILL, QX, 10]]);
  return things.sort((a, b) => a.y - b.y);
});
export const cellar = {
  id: 'cellar', name: 'The Cellar', w: CW, h: CH, indoor: true, song: 'cellar',
  at: (tx, ty) => ty < 2 || tx < 0 || tx >= CW || ty >= CH ? 'w' : 's', paint: painter(QX, QY, buildCellar, groundCellar, cellarLight, cShadow, [16, 14, 24]), water: () => false, solidGround: (tx, ty) => ty < 2 || tx < 0 || tx >= CW || ty >= CH,
  get things() { return buildCellar(); },
  spots: { stairs: [62, 78], breaker: [316, 76] },
  exits: [{ rect: [50, 46, 24, 12], to: 'bar', spot: 'cellardoor', dir: 'down', id: 'upstairs', push: -1 }],
  // places for wild ones (x, y, roam), field 'cellar': [140, 130, 18] [140, 236, 20] [250, 230, 18]
  people: [], wilds: [], zones: { breaker: [280, 52, 72, 46] },
};
// Optional: call it where the daylight is drawn when an area has night: true. Halos on the lamps, the sign's buzz, bulbs that breathe.
export function nightLight(g, cx, cy, vw, vh, t) {
  const on = (x, y, r, a, c) => { if (x + r > cx && x - r < cx + vw && y + r > cy && y - r < cy + vh) glow(g, x - cx, y - cy, r, a, c); }, buzz = Math.sin(t * 37) + Math.sin(t * 9.1) + Math.sin(t * 1.3) > -1.9 ? 1 : 0.25;
  LAMPS.forEach(([x, y], i) => on(x + 17, y - 72, 22, i === 2 && Math.sin(t * 23) + Math.sin(t * 2.1) < -1.2 ? 0.2 : 0.7, '255,214,130')); on(480, 170, 84, 0.42 * buzz, '255,70,140'); on(176, 418, 46, 0.3, '255,190,100'); on(258, 212, 60, 0.22, '120,255,240'); on(198, 466, 90, 0.16 + Math.sin(t * 1.4) * 0.03, '255,190,110'); on(664, 380, 26, 0.35, '255,236,180');
}
export const AREAS3 = { strip, bar, cellar };
export const GROUND3 = { barWall, planks, stones, flags, gravel, roofs, NIGHT }; // the same floors and walls, for the battlefields
