// The map from Yewgene to Bellwick: ground, things to bump into, people and where the wild ones live.
import { hash, noise } from './pix.js';
import { T } from './ground.js';
import * as A from './props.js';

export const MW = 28, MH = 104;
const grid = Array.from({ length: MH }, () => Array(MW).fill('.'));
export const at = (x, y) => y < 0 || y >= MH || x < 0 || x >= MW ? (y > 21 && y < 28 ? '~' : 'f') : grid[y][x];
const fill = (k, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (y >= 0 && y < MH && x >= 0 && x < MW) grid[y][x] = k; };
const trail = (k, pts, w = 2) => { for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 3 || 1; for (let s = 0; s <= n; s++) { const x = Math.round(x0 + (x1 - x0) * s / n), y = Math.round(y0 + (y1 - y0) * s / n); fill(k, x, y, x + w - 1, y + w - 1); } } };

// --- ground, from the bottom of the map (Yewgene) up to Bellwick ---
for (let y = 29; y < 47; y++) for (let x = 0; x < MW; x++) grid[y][x] = 'f';
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if ((x < 2 || x > 25) && (y < 21 || y > 28)) grid[y][x] = 'f';
fill('f', 0, 101, 27, 103);
for (let y = 60; y < 78; y++) for (let x = 2; x < 12; x++) if (noise(x / 3, y / 3, 77) > 0.42) grid[y][x] = ',';
for (let y = 47; y < 56; y++) for (let x = 2; x < 17; x++) if (noise(x / 3, y / 3, 78) > 0.55) grid[y][x] = ',';
for (let y = 2; y < 20; y++) for (let x = 2; x < 18; x++) if (noise(x / 3, y / 3, 79) > 0.62) grid[y][x] = ',';
trail('=', [[3, 90], [23, 90]]);                       // Yewgene, main street
trail('=', [[4, 99], [22, 99]]); trail('=', [[13, 90], [13, 99]]);
fill('b', 9, 87, 18, 94);                              // the market square
fill('b', 18, 94, 23, 95);
trail('=', [[13, 88], [13, 68], [19, 62], [19, 47]]);  // bike path north
for (let x = 0; x < MW; x++) { const y = 57 + Math.round(Math.sin(x / 4.2) * 1.3); fill('~', x, y, x, y + 2); } // the creek
fill('~', 6, 55, 10, 58);
fill('#', 19, 54, 20, 62);
trail('-', [[18, 45], [11, 44], [7, 42], [7, 37], [13, 34], [13, 28]]);
trail('-', [[14, 37], [19, 37]], 2); fill('-', 18, 35, 22, 38);                        // side path to the Fog Dell
fill('b', 18, 45, 24, 46);
fill('~', 0, 21, 27, 27);                              // the river
trail('-', [[13, 19], [13, 12]]);
fill('#', 12, 20, 15, 28);
fill('b', 9, 7, 18, 12); trail('-', [[3, 12], [24, 12]]);                             // Bellwick
for (let y = 14; y < 22; y++) for (let x = 19; x < 28; x++) if (((x - 25) / 6) ** 2 + ((y - 18.5) / 4.2) ** 2 < 1) grid[y][x] = '~';

// --- things ---
export const things = []; // { s: sprite, x, y (feet, in pixels), solid: [x, y, w, h] or null }
const put = (s, tx, ty, solid = null, extra = {}) => { const o = { s, x: Math.round(tx * T), y: Math.round(ty * T), ...extra }; if (solid) o.solid = [o.x + solid[0], o.y + solid[1], solid[2], solid[3]]; things.push(o); return o; };
const HOUSE = w => [-w / 2, -34, w, 36];
put(A.house({ w: 92, wall: 'sage', roof: 'roofA', door: 'red', chimney: 0.74, boxes: 1 }), 5.5, 89.3, HOUSE(92), { read: 'home' });
put(A.house({ w: 108, wall: 'rust', roof: 'roofB', door: 'teal', awning: 'yellow', wins: [0.18, 0.82] }), 22.2, 89.3, HOUSE(108), { read: 'bikes' });
put(A.house({ w: 96, wall: 'blue', roof: 'roofC', door: 'plum', wins: [0.76], doorAt: 0.28, boxes: 1 }), 5.6, 98.2, HOUSE(96), { read: 'soup' });
put(A.house({ w: 92, wall: 'cream', roof: 'roofB', door: 'denim', chimney: 0.2 }), 21.6, 98.6, HOUSE(92), { read: 'cream' });
put(A.statue(), 11.2, 92.6, [-20, -10, 40, 12], { read: 'statue' });
export const SHELTER = put(A.shelter(), 21, 94.6, [-37, -16, 74, 14], { read: 'shelter' });
put(A.stall('teal'), 10.3, 88.6, [-24, -14, 48, 15], { read: 'stall' }); put(A.stall('red'), 17.4, 88.6, [-24, -14, 48, 15], { read: 'stall2' });
put(A.bike('red'), 24.7, 90.1, [-14, -6, 28, 7]); put(A.bike('teal'), 20, 90, null); put(A.bike('plum'), 11.4, 80.2, [-14, -6, 28, 7]);
put(A.mailbox(), 8.3, 89.4, [-5, -5, 10, 6]); put(A.bench(), 17.6, 93.9, [-14, -7, 28, 8]);
for (const [x, y] of [[9, 90], [18.9, 92.6], [12.4, 84], [15.7, 78], [12.4, 71], [18.4, 50], [21.7, 55]]) put(A.lamp(true), x, y, [-4, -5, 8, 6], { light: 1 });
for (let x = 2.6; x < 12; x += 1.08) put(A.fence(), x, 82.4, [-13, -6, 26, 7]);
for (let x = 16.6; x < 26; x += 1.08) put(A.fence(), x, 82.4, [-13, -6, 26, 7]);
put(A.sign(), 16.3, 81.4, [-8, -5, 16, 6], { read: 'signNorth' });
put(A.sign(), 17.6, 63.4, [-8, -5, 16, 6], { read: 'signFord' });
export const STOP2 = put(A.shelter(), 22.2, 45.4, [-37, -16, 74, 14], { read: 'stop2' });
put(A.sign(), 17.6, 47.6, [-8, -5, 16, 6], { read: 'signFirs' });
put(A.sign(), 15.6, 30, [-8, -5, 16, 6], { read: 'signBridge' });
put(A.sign(), 16.5, 36.6, [-8, -5, 16, 6], { read: 'signDell' });
put(A.portal(), 14, 28.9, null, { over: 1, flat: [[-52, -4, 12, 6], [40, -4, 12, 6]] });
put(A.portal(), 14, 20.6, null, { over: 1, flat: [[-52, -4, 12, 6], [40, -4, 12, 6]] });
for (let y = 21.4; y < 28; y += 0.98) { put(A.rail(), 11.9, y, null); put(A.rail(), 16.1, y, null); }
put(A.belltower(), 13.9, 7.6, [-22, -22, 44, 24], { read: 'tower' });
put(A.house({ w: 96, wall: 'cream', roof: 'roofC', door: 'teal', chimney: 0.7, boxes: 1 }), 5.6, 11.2, HOUSE(96), { read: 'ridge1' });
put(A.house({ w: 92, wall: 'blue', roof: 'roofA', door: 'yellow', wins: [0.2, 0.8] }), 22.4, 11.2, HOUSE(92), { read: 'ridge2' });
export const STOP3 = put(A.shelter(), 6.4, 16.4, [-37, -16, 74, 14], { read: 'stop3' });
put(A.bench(), 17.4, 15.2, [-14, -7, 28, 8]); put(A.stall('plum'), 10.4, 8.9, [-24, -14, 48, 15], { read: 'jam' }); put(A.lamp(true), 11.4, 14.2, [-4, -5, 8, 6], { light: 1 }); put(A.lamp(true), 16.6, 12.6, [-4, -5, 8, 6], { light: 1 });
put(A.stump(), 9.4, 45.6, [-9, -9, 18, 10]); put(A.stump(), 21.6, 33.9, [-9, -9, 18, 10]);
put(A.rock(1), 5, 66, [-10, -8, 20, 9]); put(A.rock(2), 10, 62.4, [-10, -8, 20, 9]); put(A.rock(3, 1.2), 14.6, 53.4, [-12, -9, 24, 10]); put(A.rock(4), 23.6, 65, [-10, -8, 20, 9]); put(A.rock(5), 10.8, 40.4, [-10, -8, 20, 9]); put(A.rock(1, 1.3), 18.6, 31.2, [-13, -10, 26, 11]); put(A.rock(2), 9, 30.4, [-10, -8, 20, 9]);

// People. talk is looked up in story.js by id.
export const people = [
  { id: 'juniper', look: { coat: 'red', hair: 'rust', skin: 2 }, x: 18.8, y: 90.3, dir: 'left' },
  { id: 'marlo', look: { coat: 'olive', skin: 1, hair: 'black', hat: 'yellow' }, x: 15.4, y: 80.6, dir: 'down' },
  { id: 'soupguy', look: { coat: 'plum', hair: 'grey', beard: 1 }, x: 9, y: 98.7, dir: 'down' },
  { id: 'kid', look: { coat: 'teal', skin: 1, hair: 'black', hood: 1 }, x: 12, y: 95.2, dir: 'right', roam: 1 },
  { id: 'jogger', look: { coat: 'denim', skin: 0, hair: 'brown' }, x: 17.4, y: 70, dir: 'left' },
  { id: 'angler', look: { coat: 'olive', skin: 2, hair: 'grey', hat: 'olive' }, x: 22.4, y: 61.2, dir: 'up' },
  { id: 'ranger', look: { coat: 'olive', skin: 1, hair: 'rust', hat: 'red' }, x: 19.2, y: 46.4, dir: 'left' },
  { id: 'odell', look: { coat: 'denim', skin: 1, hair: 'grey', beard: 1, hat: 'plum' }, x: 14, y: 8.9, dir: 'down' },
  { id: 'jam', look: { coat: 'yellow', skin: 0, hair: 'rust' }, x: 8.2, y: 9, dir: 'right' },
  { id: 'fisher', look: { coat: 'red', skin: 2, hair: 'black', hood: 1 }, x: 19.2, y: 14.4, dir: 'right' },
].map(p => ({ ...p, x: p.x * T, y: p.y * T, hx: p.x * T, hy: p.y * T }));

// Wild monsters you can see before you fight them. field: which battlefield they use.
export const wilds = [
  { id: 'w1', kind: 'sluggage', lv: 2, x: 6.5, y: 74, r: 2.2, field: 'meadow' }, { id: 'w2', kind: 'sluggage', lv: 3, x: 4.4, y: 64.2, r: 2, field: 'meadow' },
  { id: 'w3', kind: 'kettlecraw', lv: 2, x: 12.6, y: 62, r: 1.6, field: 'creek' }, { id: 'w4', kind: 'kettlecraw', lv: 3, x: 12.4, y: 54, r: 1.6, field: 'creek' },
  { id: 'w5', kind: 'spokehog', lv: 3, x: 20, y: 51, r: 2.6, field: 'path', dash: 1 },
  { id: 'w6', kind: 'pinecrank', lv: 3, x: 8, y: 40.4, r: 0, field: 'firs', block: 1 }, { id: 'w7', kind: 'pinecrank', lv: 3, x: 4.4, y: 33, r: 1.6, field: 'firs' },
  { id: 'w8', kind: 'fogget', lv: 3, x: 20.2, y: 36.4, r: 1.6, field: 'firs' }, { id: 'w9', kind: 'fogget', lv: 4, x: 22.8, y: 38.2, r: 1.2, field: 'firs' },
].map(w => ({ ...w, x: w.x * T, y: w.y * T, hx: w.x * T, hy: w.y * T, r: w.r * T }));
export const BOSS = { x: 14 * T, y: 24.6 * T };
export const PLACES = [
  { name: 'Yewgene', y0: 79, y1: 104, song: 'town' }, { name: 'Puddle Mile', y0: 47, y1: 79, song: 'route' },
  { name: 'The Leaning Firs', y0: 29, y1: 47, song: 'route' }, { name: 'The Covered Bridge', y0: 20, y1: 29, song: 'route' }, { name: 'Bellwick', y0: 0, y1: 20, song: 'ridge' },
];
export const placeAt = y => PLACES.find(p => y / T >= p.y0 && y / T < p.y1) || PLACES[0];

// --- trees and plants fill the empty ground, away from paths and people ---
const busy = (x, y, r) => things.some(o => o.solid && x * T > o.solid[0] - r * T && x * T < o.solid[0] + o.solid[2] + r * T && y * T > o.solid[1] - r * T && y * T < o.solid[1] + o.solid[3] + r * T + (o.read ? T : 0))
  || people.some(p => Math.hypot(p.hx / T - x, p.hy / T - y) < r + 0.8) || wilds.some(w => Math.hypot(w.hx / T - x, w.hy / T - y) < w.r / T + 0.9 + r * 0.4);
const openNear = (x, y, r) => { for (let j = Math.floor(y - r); j <= Math.floor(y + r * 0.7); j++) for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) if ('-=b#~'.includes(at(i, j))) return true; return false; };
for (let y = 1; y < MH; y++) for (let x = 0; x < MW; x++) {
  const h = hash(x, y, 101), k = at(x, y), jx = x + 0.3 + hash(x, y, 102) * 0.5, jy = y + 0.55 + hash(x, y, 103) * 0.4, seed = Math.floor(hash(x, y, 104) * 5);
  if ('-=b#~'.includes(k)) continue;
  const edge = x < 2 || x > 25 || y > 101 || y < 3;
  const deep = k === 'f' && y > 28 && y < 47;
  if ((edge ? h < 0.8 : deep ? h < 0.4 : h < 0.035) && !openNear(jx, jy, edge ? 0.6 : 1.15) && !busy(jx, jy, 0.7)) {
    const fir = edge ? hash(x, y, 105) < 0.8 : deep ? hash(x, y, 105) < 0.93 : hash(x, y, 105) < 0.3;
    put(fir ? A.fir([0.85, 1, 1.15, 1.3, 1][seed], seed) : A.maple(seed % 3), jx, jy, [-7, -6, 14, 8], { tree: 1 });
  } else if (h > 0.9 && !openNear(jx, jy, 0.6) && !busy(jx, jy, 0.6)) put(h > 0.975 ? A.bush(seed, seed % 2) : A.fern(seed), jx, jy, h > 0.975 ? [-9, -6, 18, 7] : null);
  else if (h > 0.83 && (k === '.' || k === ',') && !openNear(jx, jy, 0.3)) put(A.flower(seed), jx, jy);
  else if (h > 0.78 && k !== 'f' && ('~'.includes(at(x + 1, y)) || at(x - 1, y) === '~' || at(x, y + 1) === '~')) put(A.reeds(seed), jx, jy);
}
things.sort((a, b) => a.y - b.y);

// --- bumping into things ---
const cells = new Map();
const addSolid = (x, y, w, h) => { for (let j = Math.floor(y / T); j <= Math.floor((y + h) / T); j++) for (let i = Math.floor(x / T); i <= Math.floor((x + w) / T); i++) { const k = j * 100 + i; if (!cells.has(k)) cells.set(k, []); cells.get(k).push([x, y, w, h]); } };
for (const o of things) { if (o.solid) addSolid(...o.solid); if (o.flat) for (const f of o.flat) addSolid(o.x + f[0], o.y + f[1], f[2], f[3]); }
export function blocked(x, y, hw = 5, hh = 5) { // feet box around x, y
  if (x < 14 || x > MW * T - 14 || y < 3 * T || y > MH * T - 8) return true;
  for (const [cx, cy] of [[x - hw, y - hh], [x + hw, y - hh], [x - hw, y], [x + hw, y]]) {
    const tx = Math.floor(cx / T), ty = Math.floor(cy / T), k = at(tx, ty);
    if (k === '~') return true;
    if (k === '#' && ty > 20 && ty < 28 && (cx < 12 * T + 3 || cx > 16 * T - 3)) return true;
    for (const s of cells.get(ty * 100 + tx) || []) if (x + hw > s[0] && x - hw < s[0] + s[2] && y > s[1] && y - hh < s[1] + s[3]) return true;
  }
  return people.some(p => !p.gone && Math.abs(p.x - x) < hw + 6 && y > p.y - 7 && y - hh < p.y + 1);
}
