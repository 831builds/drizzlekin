// The two places of chapter one: Unit 7 (the flat) and The Block (the street outside). All positions are pixels.
// Ground letters. flat: w wall, c carpet, l lino. block: B building, g grass, d dirt, s sidewalk, r road, a alley, k canal wall, ~ water.
import { AREAS3 } from './areas3.js';
import { AREAS4 } from './areas4.js';
import { Pix, hash, noise, dither, clamp, mix, hex } from './pix.js';
import { T, G, tex } from './ground.js';
import * as F from './stuff.js';
const { S, at: pick, brickAt } = F;
const BLANK = { img: null, w: 1, h: 1, ax: 0, ay: 0 };
const blank = () => { if (!BLANK.img) BLANK.img = new Pix(1, 1).canvas(); return BLANK; };
const lift = (s, d) => ({ ...s, ay: s.ay + d }); // draw it d pixels higher than where it stands
const kit = () => { const things = []; return [things, (s, x, y, solid = null, extra = {}) => { const o = { s, x, y, solid: solid && [x + solid[0], y + solid[1], solid[2], solid[3]], ...extra }; things.push(o); return o; }]; };
const DUSK = [34, 26, 78], SUN = [255, 236, 170];

// ================= UNIT 7 =================
const FW = 14, FH = 13, KX = 216, KY = 216; // the kitchen is right of KX and above KY
const wallpaper = (x, y) => { // y 0 to 47
  if (y < 5) return y === 4 ? hex('#2a1c28') : pick(S.cream, 0.42 - y * 0.05, x, y);
  const kitchen = x >= KX - 2;
  if (y > 41) return y === 42 ? S.cream[5] : y === 47 ? S.cream[1] : S.cream[4];
  let c;
  if (kitchen) { const u = x % 8, v = (y - 5) % 8; c = u === 7 || v === 7 ? S.mint[3] : pick(S.white, 0.62 + (hash(x >> 3, (y - 5) >> 3, 6) - 0.5) * 0.24 + (v === 0 || u === 0 ? 0.2 : 0), x, y, 0.3); if (hash(x >> 3, (y - 5) >> 3, 7) > 0.94) c = S.mint[2]; }
  else { const u = x % 12, v = (y + ((x / 12 | 0) & 1) * 6) % 12; c = pick(S.mustard, 0.82 + (u < 1 ? -0.16 : 0) + (noise(x / 20, y / 14, 3) - 0.5) * 0.24, x, y, 0.4); if ((u === 6 && v > 2 && v < 8) || (v === 4 && u > 4 && u < 8) || (v === 6 && u > 4 && u < 8)) c = S.rust[4]; if (noise(x / 9 + 7, y / 8, 12) > 0.83) c = pick(S.cream, 0.6, x, y); }
  const d = Math.abs(x - 132) / 60; if (!kitchen && d < 1) c = mix(c, SUN, 0.18 * (1 - d));
  if (y < 9) c = mix(c, DUSK, 0.34 - (y - 5) * 0.06);
  if (Math.abs(x - KX + 2) < 2) c = S.cream[y % 9 === 0 ? 3 : 5];
  return c;
};
const carpet = (x, y) => {
  let v = 0.44 + (noise(x / 30, y / 26, 5) - 0.5) * 0.3 + (hash(x, y, 6) - 0.5) * 0.26; const u = Math.floor(x / 2) + Math.floor(y / 2); if (u % 5 === 0) v += 0.07;
  let c = pick(S.teal, v, x, y, 0.4); c = mix(c, hex('#8c8a86'), 0.42);
  if (x > 62 && x < 164 && y > 124 && y < 196) { const e = Math.min(x - 63, 163 - x, y - 125, 195 - y), z = Math.abs(((x + 200) % 16) - 8) + Math.abs(((y + 200) % 12) - 6); c = e < 1 ? S.rust[1] : e < 4 ? S.gold[e === 2 ? 3 : 2] : e < 7 ? S.rust[2] : z < 4 ? S.gold[3] : z < 6 ? S.red[2] : S.rust[3]; c = mix(pick([c, mix(c, [20, 10, 30], 0.2), c, c, mix(c, [255, 230, 190], 0.14)], 0.5 + (hash(x, y, 12) - 0.5) * 0.9, x, y), hex('#7c6a66'), 0.3); if (e < 1 && (x + y) % 3 === 0) return S.cream[3]; }
  const worn = noise(x / 22 + 4, y / 18 + 2, 8); if (worn > 0.66) c = mix(c, hex('#c0b294'), (worn - 0.66) * 1.2);
  for (const [a, b, r, k] of [[176, 196, 11, '#6a3038'], [74, 222, 8, '#5a4a30'], [240, 250, 9, '#4c5a34'], [128, 98, 6, '#6a4a30']]) { const d = Math.hypot(x - a, (y - b) * 1.4) + noise(x / 3, y / 3, 9) * 4; if (d < r) c = mix(c, hex(k), d > r - 2 ? 0.5 : 0.34); }
  return c;
};
const lino = (x, y) => {
  const a = Math.floor(x / 12), b = Math.floor(y / 12), odd = (a + b) & 1, fx = x - a * 12, fy = y - b * 12;
  let v = 0.66 + (hash(a, b, 3) - 0.5) * 0.12 + (noise(x / 14, y / 12, 4) - 0.5) * 0.3 + (fx === 0 || fy === 0 ? 0.1 : 0); if (fx === 11 || fy === 11) v -= 0.18;
  let c = pick(odd ? S.cream : S.rust, odd ? v + 0.06 : v - 0.1, x, y, 0.35); if (!odd) c = mix(c, S.pink[3], 0.3);
  if (hash(a, b, 11) > 0.94) c = fx + fy < 11 ? c : pick(S.card, 0.3, x, y); // corners lifting
  const g = Math.hypot(x - 262, (y - 92) * 1.7) + noise(x / 4, y / 4, 6) * 9; if (g < 24) c = mix(c, S.olive[2], 0.3);
  const s = Math.hypot(x - 296, (y - 168) * 1.5) + noise(x / 3, y / 3, 7) * 5; if (s < 13) c = s > 11 ? S.purple[1] : mix(S.purple[s < 5 ? 3 : 2], c, 0.2);
  return c;
};
const CRUMBS = [[92, 186, 'sock'], [170, 120, 'can'], [140, 246, 'slice'], [60, 200, 'can'], [230, 236, 'sock'], [296, 200, 'slice'], [252, 146, 'can'], [120, 276, 'paper'], [198, 104, 'paper'], [84, 104, 'slice'], [304, 224, 'paper']];
const FLOORBITS = new Map();
const bit = (x, y, k) => { const st = (a, b, c) => FLOORBITS.set((y + b) * 1000 + x + a, c); const R = (a, b, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) st(a + i, b + j, c); };
  if (k === 'sock') { R(0, 0, 4, 6, S.white[5]); R(0, 0, 4, 1, S.red[3]); R(0, 5, 8, 3, S.white[4]); R(0, 8, 8, 1, S.dark[4]); }
  if (k === 'can') { R(0, 0, 6, 3, S.red[4]); R(0, 0, 1, 3, S.steel[5]); R(1, 1, 4, 1, WHITE); R(0, 3, 7, 1, S.dark[3]); }
  if (k === 'slice') { for (let j = 0; j < 7; j++) R(j >> 1, j, 8 - j, 1, j === 0 ? S.card[2] : S.gold[4]); st(3, 2, S.red[3]); st(5, 2, S.red[3]); st(4, 4, S.red[3]); }
  if (k === 'paper') { R(0, 0, 8, 6, S.white[4]); R(1, 1, 5, 1, S.stone[2]); R(1, 3, 6, 1, S.stone[2]); R(0, 6, 8, 1, S.dark[4]); } };
const WHITE = hex('#fffaf0');
for (const c of CRUMBS) bit(...c);
function paintFlat(px, py, w, h) {
  const p = new Pix(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = px + i, y = py + j; let c;
    if (x < 0 || y < 0 || x >= FW * T || y >= FH * T) c = hex('#1a1220');
    else if (y >= 304) { c = x >= 34 && x < 62 ? mix(hex('#ffe9b0'), S.stone[4], (y - 304) / 14) : y === 304 ? S.cream[5] : pick(S.cream, 0.5 - (y - 304) * 0.07, x, y); if (x === 33 || x === 62) c = S.cream[1]; }
    else if (x < 8 || x >= 328) { c = (x === 7 || x === 328) ? S.cream[5] : pick(S.cream, 0.36, x, y); if (x === 0 || x === 335) c = S.cream[1]; }
    else if (y < 48) c = wallpaper(x, y);
    else {
      const kit = x >= KX && y < KY;
      c = kit ? lino(x, y) : carpet(x, y);
      if ((x === KX - 1 || x === KX - 2) && y < KY + 2 || (y === KY || y === KY + 1) && x >= KX - 2) c = S.gold[(x + y) % 9 === 0 ? 1 : x === KX - 2 || y === KY ? 4 : 2]; // metal strip
      const b = FLOORBITS.get(y * 1000 + x); if (b) c = b;
      // sun through the window, bent across the floor
      const u = x - (y - 48) * 0.62, inSun = u > 116 && u < 158 && y < 186; if (inSun && !(Math.abs(u - 137) < 2) && !(y > 104 && y < 109)) c = mix(c, SUN, 0.34 - (y - 48) / 640 + (dither(x, y) * 0.05));
      let sh = 0; if (y < 56) sh = 0.3 - (y - 48) * 0.035; if (x < 16) sh = Math.max(sh, 0.26 - (x - 8) * 0.03);
      if (!kit && x >= 34 && x < 62 && y > 262) c = mix(c, SUN, (y - 262) / 130); // daylight under the door
      for (const [a, b2, rx, ry] of FLATSH) { const d = ((x - a) / rx) ** 2 + ((y - b2) / ry) ** 2; if (d < 1) sh = Math.max(sh, d > 0.8 ? 0.2 : 0.36); }
      if (sh > 0) c = mix(c, DUSK, sh);
    }
    p.set(i, j, c);
  }
  return p.canvas();
}
const FLATSH = [];
function makeFlat() {
  const [things, put] = kit();
  const wall = (s, x, id, dy = 0) => put(lift(s, dy), x, 49, id ? [-13, -8, 26, 9] : null, id ? { id } : {});
  wall(F.door('bed1'), 34, 'bed1', 1); wall(F.door('bath'), 98, 'bath', 1); wall(F.door('bed2'), 188, 'bed2', 1);
  wall(F.window_(), 140, 'window', 6); wall(F.poster(0), 66, 'poster', 7); put(lift(F.lights(54), 42), 113, 49.5);
  put(F.fridge(), 232, 72, [-14, -23, 28, 24], { id: 'fridge' }); put(F.stove(), 260, 72, [-14, -23, 28, 24], { id: 'stove' }); put(F.sink(), 298, 72, [-23, -23, 53, 24], { id: 'sink' });
  put(F.cabinet(28, 0, 3), 313, 100, [-15, -28, 30, 29]); put(F.cabinet(44, 1, 2), 240, 214, [-22, -14, 44, 15]);
  put(F.deadPlant(), 156, 66, [-7, -6, 14, 7], { id: 'plant' });
  put(F.couch(), 112, 134, [-34, -15, 68, 16], { id: 'couch' }); put(F.table(), 112, 168, [-24, -11, 48, 12], { id: 'table' });
  put(F.tv(), 36, 156, [-16, -12, 32, 13], { id: 'tv', light: 1 }); put(F.floorLamp(), 64, 122, [-6, -4, 12, 5], { light: 1 });
  put(F.laundry(), 28, 94, [-16, -8, 32, 9], { id: 'laundry' }); put(F.laundry(1), 160, 288, null);
  put(F.guitarAmp(), 196, 260, [-26, -9, 52, 10], { id: 'amp' });
  put(F.rods(), 26, 230, [-15, -7, 34, 8], { id: 'rods' });
  put(F.boxes(), 300, 298, [-22, -16, 45, 17], { id: 'boxes' }); put(F.bags(3), 226, 300, [-17, -9, 34, 10]); put(F.boxes(1), 262, 299, [-15, -14, 30, 15]); put(F.beanbag(), 92, 246, [-15, -8, 30, 10]);
  put(F.mat(), 48, 288, null);
  // walls you can't see as things
  for (const [x, y, w, h] of [[0, 0, 8, 312], [328, 0, 8, 312], [0, 304, 34, 8], [62, 304, 274, 8]]) { const o = put(blank(), x, y); o.solid = [x, y, w, h]; }
  for (const [a, b, c, d] of [[116, 134, 40, 6], [116, 168, 30, 6], [40, 156, 22, 5], [32, 93, 22, 5], [202, 258, 32, 6], [30, 229, 22, 4], [306, 297, 28, 6], [230, 299, 22, 5], [266, 298, 18, 5], [96, 245, 21, 6], [246, 214, 26, 5], [236, 74, 18, 6], [264, 74, 18, 6], [302, 74, 28, 6], [160, 65, 10, 3], [67, 121, 9, 3], [318, 101, 16, 5]]) FLATSH.push([a, b, c, d]);
  return things.sort((a, b) => a.y - b.y);
}
export const flat = {
  id: 'flat', name: 'Unit 7', w: FW, h: FH, indoor: true, song: 'flat',
  at: (tx, ty) => ty < 2 || tx < 0 || tx >= FW || ty >= FH ? 'w' : tx >= 9 && ty < 9 ? 'l' : 'c',
  paint: paintFlat, water: () => false,
  solidGround: (tx, ty) => ty < 2 || tx < 0 || tx >= FW || ty >= FH,
  things: makeFlat(),
  spots: { start_a: [72, 150], start_b: [160, 150], door: [48, 284], kitchen: [272, 140], lump: [112, 135] },
  exits: [{ rect: [34, 300, 28, 12], to: 'block', spot: 'home', dir: 'down', id: 'frontdoor' }],
  people: [], wilds: [], zones: { kitchen: [218, 74, 108, 140] },
};

// ================= THE BLOCK =================
const BWT = 36, BHT = 24, BX = BWT * T, BY = BHT * T;
const BASE = 228, CURB = 276, CURB2 = 366, LAWN = 414, WALK = 484, EDGE = 504, WATER = 528; // the bands of the street, top to bottom
const LX0 = 24, LX1 = 216, LY0 = 76, AX0 = 416, AX1 = 488, AY0 = 48, GX0 = 312, GX1 = 360;
const CASTS = [], CANOPY = [];
const grassAt = (x, y, dry) => { let c = tex('grass', x, y); const n = noise(x / 24 + 3, y / 18, 44) + dry; if (n > 0.62) c = mix(c, tex('dirt', x, y), clamp((n - 0.62) * 2.6, 0, 0.75)); c = mix(c, SUN, 0.1); if (hash(x >> 1, y >> 1, 61) > 0.992) c = [S.gold[4], S.white[5], S.pink[4]][(x + y) % 3]; return c; };
const lotAt = (x, y) => {
  const path = Math.min(Math.abs(x - 118 + Math.sin(y / 17) * 14) - 13, Math.hypot(x - 128, (y - 150) * 1.2) - 34) + (noise(x / 8, y / 7, 31) - 0.5) * 22;
  if (path < 0) { let c = tex('dirt', x, y); if (path > -3) c = mix(c, G.dirt[1], 0.3); if (hash(x >> 1, y >> 1, 9) > 0.985) c = S.stone[4]; return mix(c, SUN, 0.06); }
  let c = tex(noise(x / 16, y / 12, 9) > 0.5 ? 'lush' : 'grass', x, y); const d = noise(x / 11, y / 9, 71); if (d > 0.6) c = mix(c, S.dry[3 + (hash(x, y) > 0.6 ? 1 : 0)], 0.6);
  return mix(c, SUN, 0.08);
};
const walkAt = (x, y, top) => { // sidewalk slabs, 24 by 24, some cracked, gum included
  const a = Math.floor(x / 24), b = Math.floor((y - top) / 24), fx = x - a * 24, fy = y - top - b * 24;
  let v = 0.6 + (hash(a, b, 5 + top) - 0.5) * 0.16 + (noise(x / 15, y / 12, 14) - 0.5) * 0.26 + (hash(x, y, 15) > 0.94 ? -0.12 : 0);
  if (fx === 0 || fy === 0) v += 0.14; if (fx === 23 || fy === 23) { if (noise(x / 5, y / 5, 18) > 0.66) return S.leaf[2 + ((x + y) % 3)]; v -= 0.4; }
  if (hash(a, b, 21) > 0.7) { const q = Math.abs(fx - 12 - Math.round((noise(fy / 4, a, 22) - 0.5) * 16)); if (q < 1) v -= 0.36; }
  let c = pick(S.stone, v, x, y, 0.4); c = mix(c, hex('#e8c89a'), 0.24); if (hash(x >> 1, y >> 1, 19) > 0.9988) c = S.pink[3];
  return c;
};
const roadAt = (x, y) => {
  let v = 0.4 + (noise(x / 40, y / 22, 24) - 0.5) * 0.34 + (hash(x, y, 25) > 0.9 ? 0.16 : 0) - (hash(x, y, 26) > 0.93 ? 0.16 : 0), c;
  for (const [a, b, w, h] of [[150, 334, 54, 20], [388, 288, 40, 26], [596, 330, 46, 24]]) if (x >= a && y >= b && x < a + w && y < b + h) v = x === a || y === b || x === a + w - 1 || y === b + h - 1 ? 0.1 : v - 0.14; // patches
  c = pick(S.tar, v, x, y, 0.5); c = mix(c, hex('#a08a78'), 0.2);
  const cr = Math.abs(y - 344 - (noise(x / 13, 3, 27) - 0.5) * 46); if (cr < 0.8 && noise(x / 30, 1, 28) > 0.4) c = S.tar[1];
  if (y >= 319 && y < 323 && (x % 52) < 28 && noise(x / 3, y / 2, 29) > 0.3) c = mix(c, S.gold[4], 0.72); // middle line
  if (x > 458 && x < 506 && Math.floor((x - 458) / 6) % 2 === 0 && y > CURB + 6 && y < CURB2 - 4 && noise(x / 3, y / 4, 30) > 0.34) c = mix(c, S.white[4], 0.7); // crossing
  for (const [a, b, r] of [[300, 326, 12], [620, 312, 9], [724, 356, 13]]) { const d = Math.hypot(x - a, (y - b) * 1.6) + noise(x / 4, y / 4, 32) * 5; if (d < r) c = d > r - 2 ? S.tar[4] : d > r - 4 ? S.tar[1] : mix(S.mortar[1], S.tar[2], 0.5); } // potholes
  const m = Math.hypot(x - 400, (y - 344) * 1.5); if (m < 13) c = m > 11 ? S.tar[1] : m > 9.6 ? S.tar[5] : (x + y) % 4 === 0 || (x - y) % 4 === 0 ? S.tar[2] : S.tar[4];
  if (y > CURB2 - 4) c = mix(c, DUSK, 0.18); if (y < CURB + 11) c = mix(c, DUSK, y < CURB + 7 ? 0.3 : 0.12);
  if (noise(x / 9, y / 7, 35) > 0.84) c = mix(c, S.dark[1], 0.4); // oil
  return c;
};
const alleyAt = (x, y) => {
  if (y < AY0) { if (y < 6) return S.mortar[y < 2 ? 5 : 3]; let c = brickAt(x, y, 17, S.brick, 0.46); if (y > 40) c = mix(c, DUSK, 0.24); if (y < 10) c = mix(c, DUSK, 0.3); if (x > 428 && x < 446 && y > 14) c = x === 429 || x === 445 || y === 15 ? S.steel[1] : pick(S.green, 0.34 + (y % 6 === 0 ? 0.2 : 0), x, y); if (x > 456 && x < 480 && y > 16 && y < 26) { c = pick(S.white, 0.6, x, y); } return c; }
  let v = 0.46 + (noise(x / 14, y / 16, 36) - 0.5) * 0.4 + (hash(x, y, 37) > 0.9 ? 0.16 : 0), c = mix(pick(S.tar, v, x, y), hex('#8a7a78'), 0.3);
  const g = Math.abs(x - 456 - Math.sin(y / 30) * 3); if (g < 5) c = mix(c, S.tar[1], g < 3 ? 0.5 : 0.25);
  for (const [a, b, r] of [[448, 152, 14], [474, 118, 8], [462, 212, 10]]) { const d = Math.hypot(x - a, (y - b) * 1.9) + noise(x / 4, y / 3, 38) * 5; if (d < r) c = d > r - 1.6 ? S.tar[1] : pick(S.blue, 0.42 + (y - b < -2 ? 0.26 : 0) + (noise(x / 5, y / 1.6, 39) > 0.7 ? 0.24 : 0), x, y); }
  if (y < 128 && noise(x / 6, y / 5, 41) > 0.72) c = mix(c, S.ooze[3], 0.34); // something dripped here
  if (hash(x >> 2, y >> 1, 42) > 0.985) c = S.card[4];
  return c;
};
const canalWall = (x, y) => { // the bank going down to the water
  const f = (y - EDGE) / (WATER - EDGE); let v = 0.62 - f * 0.4 + (noise(x / 13, y / 8, 45) - 0.5) * 0.3 + (x % 48 === 0 ? -0.3 : x % 48 === 1 ? 0.16 : 0), c = mix(pick(S.stone, v, x, y), hex('#d8b088'), 0.18);
  if (noise(x / 5, 3, 46) > 0.6 && noise(x / 5, 3, 46) - 0.6 > f * 0.2 - 0.05) c = mix(c, S.stone[1], 0.35); // streaks
  if (f > 0.66 + (noise(x / 6, 1, 47) - 0.5) * 0.3) c = pick(S.green, 0.5 - f * 0.2 + hash(x, y) * 0.3, x, y);
  const tag = (a, w, k, s) => { const u = (x - a) / w, q = (y - EDGE - 3) / 13; if (u > 0 && u < 1 && q > 0 && q < 1) { const m = Math.abs(q - 0.5 - Math.sin(u * 14 + s) * 0.34); if (m < 0.16) c = k[4]; else if (m < 0.27) c = k[1]; } }; tag(110, 60, S.pink, 0); { const u = (x - 520) / 17, q = (y - EDGE - 10) / 7, d = u * u + q * q, t = x > 535 && x < 552 && Math.abs(y - EDGE - 10) < (x - 533) * 0.45; if (d < 1 || t) c = d < 1 && d > 0.7 || t && Math.abs(y - EDGE - 10) > (x - 533) * 0.45 - 2 ? S.gold[1] : S.gold[4]; if (Math.hypot(x - 511, y - EDGE - 8) < 2) c = S.dark[1]; if (x > 507 && x < 514 && y === EDGE + 13) c = S.dark[1]; } tag(700, 48, S.teal, 4);
  for (const a of [226, 620]) { const d = Math.hypot(x - a, y - EDGE - 12); if (d < 8) c = d > 6 ? S.stone[5 - (y > EDGE + 12 ? 3 : 0)] : S.dark[1]; else if (Math.abs(x - a) < 3 && y > EDGE + 17) c = S.water ? c : mix(G.water[5], c, 0.3); }
  if (y < EDGE + 2) c = S.stone[y === EDGE ? 5 : 2];
  return c;
};
const landing = (x, y) => { // steps, then a slab by the water
  if (x === GX0 || x === GX1 - 1) return S.stone[1];
  if (y < EDGE + 16) { const k = (y - EDGE) % 4; return mix(pick(S.stone, k === 3 ? 0.2 : k === 0 ? 0.95 : 0.66, x, y), hex('#e8c89a'), 0.2); }
  if (y >= BY - T - 6) return pick(S.stone, y >= BY - T - 2 ? 0.02 : 0.24, x, y);
  let c = mix(pick(S.stone, 0.64 + (noise(x / 9, y / 7, 48) - 0.5) * 0.4, x, y), hex('#e8c89a'), 0.2); if (y > BY - T - 14 && noise(x / 4, y / 3, 49) > 0.5) c = mix(c, S.green[2], 0.45); if (y === BY - T - 7) c = S.stone[5]; if (x < GX0 + 5 || x > GX1 - 6) c = S.gold[(x + y) % 8 < 4 ? 3 : 1];
  return c;
};
function groundBlock(x, y) { // null where the water shows
  if (y >= EDGE) { if (x >= GX0 && x < GX1 && y < BY - T) return landing(x, y); return y < WATER ? canalWall(x, y) : null; }
  if (y >= WALK) { let c = walkAt(x, y, WALK - 4); if (y === WALK) c = S.stone[5]; if (y > EDGE - 3) c = S.stone[4]; return c; }
  if (y >= LAWN) { let dry = -0.05; const d = Math.abs(x - 336 - (WALK - y) * 0.5) - 8 + (noise(x / 6, y / 6, 51) - 0.5) * 9; if (y === LAWN) return S.stone[2]; if (d < 0) return mix(tex('dirt', x, y), SUN, 0.06); if (y - LAWN < 2 + hash(x, 5) * 3) return S.leaf[3 + (x % 2)]; return grassAt(x, y, dry); }
  if (y >= CURB2) return y < CURB2 + 4 ? S.stone[y === CURB2 ? 1 : y < CURB2 + 3 ? 5 : 3] : walkAt(x, y, CURB2 + 2);
  if (y >= CURB) return y < CURB + 4 ? pick(S.stone, y === CURB + 3 ? 0.05 : 0.3, x, y) : roadAt(x, y);
  if (y >= BASE) { if (y >= CURB - 3) return S.stone[y === CURB - 1 ? 4 : 5]; if (x < LX1 && y < BASE + 9 + noise(x / 6, 2, 52) * 10) return lotAt(x, y); return walkAt(x, y, BASE); }
  if (x >= AX0 && x < AX1) return alleyAt(x, y);
  if (x < LX1) return y < LY0 - 2 || x < LX0 - 4 ? mix(tex('lush', x, y), DUSK, 0.24) : lotAt(x, y);
  if (x > 810) return mix(tex('lush', x, y), DUSK, y < 140 ? 0.4 : 0.2); // a scrap of yard past the store
  if (x < AX0) { // roofs of the next street over
    const u = (x - LX1) % 70, v = y + ((x - LX1) / 70 | 0) * 7; if (u < 3 || v % 46 === 0 || v % 46 === 1) return S.mortar[u === 0 ? 5 : 3]; if (u > 22 && u < 40 && v % 46 > 14 && v % 46 < 28) return v % 46 < 19 ? S.steel[4] : pick(S.steel, 0.36, x, y); if (u > 50 && u < 56 && v % 46 > 18 && v % 46 < 32) return S.rust[u < 52 ? 4 : 2];
    return mix(pick(S.tar, 0.44 + (noise(x / 14, y / 9, 61) - 0.5) * 0.4 - (v % 46 < 8 ? 0.2 : 0), x, y), DUSK, 0.24);
  }
  return mix(pick(S.green, 0.3 + (noise(x / 7, y / 6, 62) - 0.5) * 0.6, x, y), DUSK, 0.3);
}
function paintBlock(px, py, w, h) {
  const p = new Pix(w, h), near = CASTS.filter(([a, b, y, l]) => y < py + h && y + l > py && a < px + w && b + l > px), can = CANOPY.filter(([a, b, rx, ry]) => a - rx < px + w && a + rx > px && b - ry < py + h && b + ry > py);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = px + i, y = py + j; if (x < 0 || y < 0 || x >= BX || y >= BY) { p.set(i, j, [26, 18, 32]); continue; }
    let c = groundBlock(x, y);
    if (!c) { if (y < WATER + 9) p.set(i, j, [10, 24, 46], 110 - (y - WATER) * 9); else if (x >= GX1 && x < GX1 + 14 && y < BY - T + 8) p.set(i, j, [10, 24, 46], 90); else if (x >= GX0 - 1 && x < GX1 + 8 && y >= BY - T && y < BY - T + 7) p.set(i, j, [10, 24, 46], 100); if (y === WATER || (y === BY - T && x >= GX0 && x < GX1)) p.set(i, j, G.water[5]); continue; }
    let sh = 0;
    for (const [a, b, y0, l] of near) { const d = y - y0; if (d < 0 || d > l) continue; const u = x - d * 0.9, e = d > l - 6 ? (l - d) / 6 * 3 - 3 : 0; if (u > a - e - dither(x, y) && u < b + e + dither(x, y)) sh = Math.max(sh, 0.36); }
    for (const [a, b, rx, ry] of can) { const d = ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 + (noise(x / 5, y / 4, 55) - 0.5) * 0.5; if (d < 1) { const hole = noise(x / 4.2, y / 3.4, 56) > 0.66; if (!hole) sh = Math.max(sh, 0.34); else c = mix(c, SUN, 0.12); } }
    if (x >= AX0 && x < AX1 && y >= AY0 && y < BASE + 34) { const beam = Math.abs(y - 176 - (x - AX0) * 0.5) < 15 || Math.abs(y - 96 - (x - AX0) * 0.5) < 9; const edge = y > BASE ? (y - BASE) * 2 : 0; if (!beam && x < AX1 - 3 + edge * 0 && y < BASE + (AX1 - x) * 0.45) sh = Math.max(sh, 0.34); else if (beam) c = mix(c, SUN, 0.16); }
    if (sh) c = mix(c, DUSK, sh);
    p.set(i, j, c);
  }
  return p.canvas();
}
function makeBlock() {
  const [things, put0] = kit();
  const put = (s, x, y, solid, extra = {}) => { const { cast, ...rest } = extra, o = put0(s, x, y, solid, rest); if (cast) CASTS.push([x - cast[0], x + cast[0], y - 2, cast[1]]); return o; };
  const tree = (k, x, y) => { put(F.tree(k), x, y, [-5, -5, 10, 6], { tree: 1 }); CANOPY.push([x + 30, y + 12, 36, 17]); CASTS.push([x - 3, x + 3, y - 1, 14]); };
  // --- fronts ---
  put(lift(F.warehouse(), -100), 676, 30); put(F.apartment(), 316, BASE, [-100, -172, 200, 173], { cast: [100, 14] });
  put(lift(F.door('front'), 5), 316, BASE + 1, [-14, -10, 28, 11], { id: 'homedoor' });
  put(F.laundromat(), 562, BASE, [-74, -110, 148, 111], { cast: [74, 12] }); put(lift(F.washDoor(), 4), 569, BASE + 1, [-14, -8, 28, 10], { id: 'wash' });
  put(F.store(), 730, BASE, [-80, -110, 160, 111], { cast: [80, 12] }); put(F.storeCounter(), 734, 232, [-38, -8, 76, 10], { id: 'store', cast: [38, 12] });
  put(F.trashCan(), 643, 233, [-8, -34, 16, 35], { cast: [8, 12] });
  put(F.tree(2), 846, 172, null, { tree: 1 }); put(F.chain(48, 0), 838, 214, null); put(F.tree(1), 838, 120, null, { tree: 1 });
  // --- the lot ---
  for (const [x, k] of [[48, 0], [96, 0], [144, 1], [192, 0]]) put(F.chain(48, k), x, LY0 + 2, [-24, -6, 48, 8]);
  put(F.chainSide(150), LX0 - 1, 232, [-4, -160, 7, 164]); put(F.chain(48, 2), 48, 233, [-24, -4, 48, 5], { cast: [24, 5] }); put(F.chain(48, 0), 192, 233, [-24, -4, 48, 5], { cast: [24, 5] });
  put(F.lotSign(), 104, 106, [-34, -5, 68, 7], { cast: [32, 10] }); put(F.tires(3), 42, 112, [-13, -9, 26, 11], { cast: [12, 14] }); put(F.tires(1), 60, 122, [-12, -8, 24, 10], { cast: [12, 8] });
  put(F.cart(1), 200, 108, [-12, -7, 24, 9], { cast: [12, 12] }); put(F.block(), 170, 104, [-13, -10, 26, 12], { cast: [13, 7] }); put(F.gnome(), 38, 206, [-5, -4, 10, 5], { cast: [4, 8] }); put(F.mattress(), 60, 224, null); put(F.crate(), 200, 224, [-12, -10, 24, 12], { cast: [12, 9] });
  [[34, 140, 0], [50, 176, 1], [84, 126, 2], [150, 112, 3], [208, 140, 4], [206, 186, 5], [36, 190, 6], [92, 218, 7], [180, 224, 8], [146, 224, 1], [30, 162, 3], [210, 164, 2], [128, 96, 5], [74, 100, 0], [190, 92, 3], [32, 100, 4], [168, 176, 0], [94, 180, 5]].forEach(([x, y, s]) => put(F.weeds(s), x, y));
  for (const [k, x, y] of [[0, 26, 58], [2, 78, 64], [1, 140, 56], [0, 196, 62]]) put(F.tree(k), x, y, null, { tree: 1 });
  for (const [k, x, y] of [[0, 52, 70], [1, 108, 70], [0, 168, 70], [1, 8, 96], [0, 6, 130], [1, 9, 164], [0, 5, 200], [1, 8, 234], [0, 6, 262]]) put(F.shrub(k), x, y, [-12, -6, 24, 8]);
  // --- front of the building ---
  put(F.chair('teal'), 286, 238, [-9, -5, 18, 6], { cast: [8, 9] }); put(F.mailboxes(), 388, 240, [-19, -6, 38, 8], { cast: [18, 12] });
  put(F.couch('curb'), 240, 268, [-34, -14, 68, 15], { id: 'curbcouch', cast: [33, 8] }); put(F.boxes(1), 232, 243, [-14, -12, 28, 13], { cast: [13, 8] });
  // --- the alley ---
  put(F.dumpster(), 440, 198, [-25, -14, 50, 16], { id: 'dumpster' }); put(F.bags(3), 470, 146, [-14, -8, 32, 10]); put(F.bags(1, 3), 426, 146, [-8, -6, 17, 8]);
  put(F.still(), 456, 94, [-30, -12, 60, 14], { id: 'still', when: 'before:still', light: 1 }); put(F.stillSmashed(), 454, 92, [-34, -10, 66, 12], { id: 'stillx', when: 'after:still' });
  // --- the street ---
  put(F.streetLamp(), 492, 272, [-5, -5, 10, 6], { light: 1, cast: [2, 40] }); put(F.streetLamp(), 638, 272, [-5, -5, 10, 6], { light: 1, cast: [2, 40] }); put(F.hydrant(), 596, 270, [-7, -5, 14, 6], { cast: [5, 10] });
  put(F.cart(0), 526, 248, [-12, -7, 24, 9], { cast: [11, 10] }); put(F.drain(), 566, 288, [-17, -12, 34, 9], { id: 'drain' });
  put(F.deadCar(), 136, 314, [-42, -15, 84, 17], { id: 'car', cast: [42, 13] }); put(F.tires(2), 226, 312, [-13, -9, 26, 11], { cast: [12, 11] }); put(F.cart(1), 318, 306, [-12, -7, 24, 9], { cast: [11, 11] }); put(F.mattress(), 58, 352, [-16, -10, 34, 11], { cast: [16, 4] });
  put(F.cone(1), 356, 340, null); put(F.cone(), 292, 340, [-6, -4, 12, 5], { cast: [5, 9] }); put(F.cone(), 762, 296, [-6, -4, 12, 5], { cast: [5, 9] }); put(F.cone(), 756, 362, [-6, -4, 12, 5], { cast: [5, 9] });
  put(F.poundTruck(), 700, 334, [-46, -17, 94, 19], { id: 'poundtruck', cast: [46, 14] });
  put(F.roadblock(0), 802, 300, [-27, -5, 54, 7], { id: 'roadblock', cast: [26, 9], when: 'before:rent' }); put(F.roadblock(1), 808, 332, [-27, -5, 54, 7], { id: 'roadblock', cast: [26, 9], when: 'before:rent' }); put(F.roadblock(0), 802, 362, [-27, -5, 54, 7], { id: 'roadblock', cast: [26, 6], when: 'before:rent' });
  put(F.barSign(), 846, 300, null, { cast: [4, 14], when: 'before:rent' }); put(F.barSign(1), 846, 300, null, { when: 'after:rent' }); put(F.tires(2), 846, 356, null, { cast: [12, 8] });
  for (const [x, y] of [[14, 304], [10, 332], [14, 360]]) put(F.jersey(40), x, y, [-24, -8, 48, 10], { cast: [20, 10] });
  put(F.jersey(40), 838, 270, [-24, -8, 48, 10], { cast: [20, 10] }); put(F.shrub(0), 838, 240, [-24, -14, 48, 17]); put(F.shrub(1), 822, 236, null); put(F.jersey(40), 840, 404, [-24, -8, 48, 10], { cast: [20, 10] }); put(F.jersey(40), 12, 404, [-24, -8, 48, 10], { cast: [20, 10] });
  // --- across the road ---
  put(F.shelter(), 566, 394, [-40, -13, 92, 15], { id: 'stop', light: 1, cast: [38, 16] }); put(F.board(), 712, 398, [-24, -6, 48, 8], { id: 'board', cast: [23, 14] }); put(F.trashCan(), 516, 396, [-8, -5, 16, 7], { cast: [7, 11] });
  put(F.powerPole(), 256, 410, [-5, -5, 10, 7], { cast: [3, 60] }); put(F.streetLamp(), 122, 410, [-5, -5, 10, 6], { light: 1, cast: [2, 40] }); put(F.streetLamp(), 780, 410, [-5, -5, 10, 6], { light: 1, cast: [2, 40] });
  // --- the grass ---
  tree(0, 46, 474); tree(1, 214, 474); tree(2, 420, 474); tree(0, 652, 476); tree(1, 826, 474);
  put(F.rug(), 138, 432, null); put(F.drum(0), 104, 466, [-7, -4, 14, 6], { cast: [6, 6] }); put(F.drum(1), 174, 462, [-7, -4, 14, 6], { cast: [6, 6] });
  put(F.bench(), 700, 474, [-20, -7, 40, 9], { id: 'bench', cast: [19, 7] }); put(F.shrub(1), 270, 478, [-13, -7, 26, 9], { cast: [12, 5] }); put(F.shrub(0), 540, 444, [-13, -7, 26, 9], { cast: [12, 6] }); put(F.shrub(1), 20, 480, [-13, -7, 26, 9], { cast: [12, 5] }); put(F.gnome(), 560, 446, [-5, -4, 10, 5], { cast: [4, 7] });
  [[30, 430, 1], [92, 482, 2], [180, 482, 6], [462, 482, 4], [536, 482, 3], [664, 430, 5], [748, 482, 0], [850, 430, 2], [846, 482, 7], [380, 432, 0]].forEach(([x, y, s]) => put(F.weeds(s), x, y));
  // --- the canal ---
  for (let x = LX0; x < BX - 24; x += 48) if (x < GX0 - 2 || x >= GX1) put(F.rail(48), x + 24, 500, [-24, -5, 48, 7], { cast: [22, 3] }); put(F.rail(24), 12, 500, [-12, -5, 24, 7]); put(F.rail(24), 852, 500, [-12, -5, 24, 7]);
  put(F.bucket(), 350, 546, [-12, -6, 20, 8], { id: 'fishing' }); put(F.crate(), 374, 484, [-12, -9, 24, 11], { cast: [12, 7] });
  return things.sort((a, b) => a.y - b.y);
}
const letter = (tx, ty) => {
  const x = tx * T + 12, y = ty * T + 12; if (tx < 0 || ty < 0 || tx >= BWT || ty >= BHT) return 'B';
  if (y >= EDGE) return x >= GX0 && x < GX1 && y < BY - T ? 's' : ty === 21 ? 'k' : '~';
  if (y >= WALK) return 's'; if (y >= LAWN) return Math.abs(x - 340) < 18 ? 'd' : 'g'; if (y >= CURB2) return 's'; if (y >= CURB) return 'r'; if (y >= BASE) return 's';
  if (x >= AX0 && x < AX1) return ty < 2 ? 'B' : 'a'; if (x < LX1 && ty >= 3 && tx > 0) return Math.abs(x - 124) < 30 ? 'd' : 'g'; return 'B';
};
export const block = {
  id: 'block', name: 'The Block', w: BWT, h: BHT, indoor: false, song: 'block',
  at: letter, paint: paintBlock,
  water: (tx, ty) => letter(tx, ty) === '~',
  solidGround: (tx, ty) => { const k = letter(tx, ty); if (ty === 9 && (tx < 1 || tx > 33)) return true; if (k === 'B' && ty >= 0 && ty < BHT && tx >= 17 && tx <= 20 && ty >= 2 && ty < 10) return false; return k === 'B' || k === 'k' || (ty > 10 && ty < 16 && tx >= 34); },
  things: makeBlock(),
  spots: { home: [316, 252], stop: [560, 408], alley_in: [454, 164], fishing: [328, 536], lot: [120, 240], store: [734, 246], fromstrip: [764, 334] },
  exits: [{ rect: [302, 229, 28, 11], to: 'flat', spot: 'door', dir: 'up', id: 'homedoor' }, { rect: [788, 288, 26, 90], to: 'strip', spot: 'fromblock', dir: 'right', id: 'tostrip', when: 'after:rent' }],
  people: [
    { id: 'lon', x: 348, y: 240, dir: 'down' }, { id: 'bev', x: 286, y: 239, dir: 'down' }, { id: 'randy', x: 640, y: 338, dir: 'right' }, { id: 'noor', x: 734, y: 230, dir: 'down' },
    { id: 'dez', x: 630, y: 400, dir: 'left' }, { id: 'walt', x: 296, y: 480, dir: 'down' }, { id: 'tess', x: 380, y: 398, dir: 'left', roam: 70 }, { id: 'gus', x: 226, y: 270, dir: 'down' }, { id: 'mona', x: 194, y: 268, dir: 'right' },
    { id: 'fern', x: 138, y: 456, dir: 'down' }, { id: 'pollen', x: 244, y: 477, dir: 'left' }, { id: 'skid', x: 425, y: 112, dir: 'right', when: 'before:still' },
  ],
  wilds: [
    { id: 'b1', kind: 'sluggage', lv: 3, x: 68, y: 156, r: 22, field: 'lot' }, { id: 'b2', kind: 'cartwheeze', lv: 3, x: 128, y: 142, r: 22, field: 'lot' }, { id: 'b3', kind: 'cartwheeze', lv: 4, x: 182, y: 142, r: 20, field: 'lot' }, { id: 'b4', kind: 'honkadove', lv: 3, x: 128, y: 196, r: 24, field: 'lot' },
    { id: 'b5', kind: 'cartwheeze', lv: 3, x: 436, y: 322, r: 36, field: 'street' }, { id: 'b6', kind: 'honkadove', lv: 3, x: 480, y: 450, r: 26, field: 'street' }, { id: 'b7', kind: 'honkadove', lv: 4, x: 768, y: 448, r: 24, field: 'street' }, { id: 'b8', kind: 'kettlecraw', lv: 4, x: 602, y: 470, r: 22, field: 'canal' },
  ],
  zones: { alley: [416, 48, 72, 96], lot: [24, 84, 192, 144], landing: [312, 504, 48, 48] },
};
export const AREAS = { flat, block, ...AREAS3, ...AREAS4 };
// --- chapter two: who stands where, and what lives there ---
AREAS.strip.people.push(
  { id: 'deb', x: 512, y: 262, dir: 'down' }, { id: 'sable', x: 540, y: 264, dir: 'left' }, { id: 'pilar', x: 214, y: 484, dir: 'left' }, { id: 'boone', x: 328, y: 494, dir: 'left', when: 'before:booned' },
);
AREAS.strip.wilds.push(
  { id: 't1', kind: 'gutterpup', lv: 7, x: 770, y: 196, r: 18, field: 'lotb', story: 'glove', when: 'after:tab' }, { id: 't2', kind: 'gutterpup', lv: 6, x: 726, y: 186, r: 14, field: 'lotb' }, { id: 't3', kind: 'tabbytab', lv: 6, x: 838, y: 186, r: 20, field: 'lotb' }, { id: 't4', kind: 'cartwheeze', lv: 6, x: 560, y: 350, r: 26, field: 'street' }, { id: 't5', kind: 'soapossum', lv: 6, x: 560, y: 476, r: 20, field: 'lotb' }, { id: 't6', kind: 'tabbytab', lv: 7, x: 700, y: 476, r: 20, field: 'lotb' },
);
Object.assign(AREAS.strip.zones, { poleL: [58, 474, 50, 40], poleR: [284, 474, 46, 40] });
AREAS.bar.people.push(
  { id: 'marge', x: 166, y: 104, dir: 'down' }, { id: 'hollis', x: 356, y: 106, dir: 'down' }, { id: 'odette', x: 222, y: 300, dir: 'up' }, { id: 'imani', x: 108, y: 200, dir: 'left' }, { id: 'wren', x: 292, y: 158, dir: 'left' }, { id: 'ron', x: 40, y: 98, dir: 'up' }, { id: 'don', x: 68, y: 102, dir: 'left' },
  { id: 'boone', x: 312, y: 236, dir: 'left', when: 'after:booned' }, { id: 'clip', x: 372, y: 262, dir: 'right', when: 'after:juke&before:clip' },
);
AREAS.cellar.wilds.push(
  { id: 'u0', kind: 'kombuchimp', lv: 6, x: 150, y: 150, r: 12, show: 1, when: 'before:cellar' }, { id: 'u4', kind: 'kombuchimp', lv: 6, x: 196, y: 230, r: 12, show: 1, when: 'before:cellar' },
  { id: 'u1', kind: 'kombuchimp', lv: 7, x: 140, y: 230, r: 18, field: 'cellar', when: 'after:cellar' }, { id: 'u2', kind: 'soapossum', lv: 7, x: 250, y: 236, r: 16, field: 'cellar', when: 'after:cellar' }, { id: 'u3', kind: 'tabbytab', lv: 7, x: 150, y: 120, r: 14, field: 'cellar', when: 'after:cellar' },
);
Object.assign(AREAS.cellar.zones, { den: [96, 100, 260, 200] }); AREAS.cellar.song = 'strip';
