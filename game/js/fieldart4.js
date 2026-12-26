// Battlefields by the river: the dock, the bank, the meadow, the gravel island and the shallows.
// The island is gray for as long as Jay's machine is running.
import { Pix, hash, noise, mix, hex, makeCanvas } from './pix.js';
import { G, tex, BW, BH } from './ground.js';
import { LIVE } from './areas4.js';
import * as F from './stuff.js';
import { gray, reeds as tallReeds, boulder } from './stuff4.js';
import { under, cell, reeds, wetBlock, smallTree } from './fieldart.js';

const { S, at: pick } = F;
const SUN = [255, 240, 186], DUSK = [30, 22, 70];
const RIVER = ['dock', 'bank', 'flock', 'island', 'shallows'];
const drained = look => look === 'island' && !LIVE.island;

// --- one square ---
function top(kind, look, h, X, Y) {
  let c;
  if (kind === 'plank') {
    const board = Math.floor(Y / 6), v = 0.6 + (hash(board, 3) - 0.5) * 0.22 + (noise(X / 9, board * 5, 4) - 0.5) * 0.3 + (Y % 6 === 0 ? 0.18 : Y % 6 === 5 ? -0.42 : 0);
    c = pick(S.wood, v, X, Y, 0.4);
  } else if (kind === 'grass') c = tex('grass', X, Y + 40);
  else { // gravel: dirt with small round stones in it
    c = tex('dirt', X, Y);
    const stones = look === 'island' ? 0.72 : 0.86;
    if (hash(X >> 1, Y >> 1, 31) > stones) c = S.stone[hash(X >> 1, Y >> 1, 32) > 0.5 ? 4 : 3];
  }
  return mix(c, SUN, 0.04 + h * 0.1);
}
function water(p, t, x, y, look) { // see-through, with a shadow under the bank and foam along the edges
  const dry = (a, b) => { const c = cell(look, x + a, y + b); return !!c && c.g !== 'w' && !(c.g === 'r' && under({ g: 'rock', h: c.h }, x + a, y + b, look) === 'water'); };
  const up = dry(0, -1), left = dry(-1, 0), right = dry(1, 0), down = dry(0, 1);
  for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
    const foam = s => noise((x * BW + i + y * BH + j) / 3, x + y, s) > 0.3;
    if (up && j < 6) p.set(i, j, [8, 20, 44], 150 - j * 22);
    else if (left && i < 2 && foam(5) || right && i > BW - 3 && foam(6) || down && j > BH - 3 && foam(7)) p.set(i, j, G.water[5], 210);
  }
}
function tile(t, x, y, faceH, look) {
  const kind = under(t, x, y, look), p = new Pix(BW, BH + faceH), h = t.h;
  const higherN = cell(look, x, y - 1)?.h > h, higherW = cell(look, x - 1, y)?.h > h;
  if (kind === 'water') water(p, t, x, y, look);
  else for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
    let c = top(kind, look, h, x * BW + i, y * BH + j);
    if (higherN && j < 5) c = mix(c, DUSK, 0.36 - j * 0.06);
    if (higherW && i < 5) c = mix(c, DUSK, 0.32 - i * 0.055);
    if (i === 0 || j === 0) c = mix(c, h ? [255, 250, 230] : [10, 6, 30], h ? 0.3 : 0.14);
    p.set(i, j, c);
  }
  for (let j = 0; j < faceH; j++) for (let i = 0; i < BW; i++) { // the front, where a square stands higher
    const X = x * BW + i, v = 0.5 - j / faceH * 0.24 + (noise(X / 6, (j + y * 7) / 4, 12) - 0.5) * 0.4, post = i % 13 < 4;
    let c = kind === 'plank' ? post ? pick(S.wood, 0.42 - (i % 13) * 0.07, i, j) : G.water[0] : mix(pick(S.rust, v, i, j), G.dirt[2], 0.6);
    if (kind === 'grass' && j < 2 + noise(X / 3, 1, 13) * 4) c = G.grass[j < 1 ? 4 : 2];
    if (kind !== 'plank' && hash(X >> 1, j >> 1, 9) > 0.88) c = S.stone[3];
    p.set(i, BH + j, c);
  }
  const c = p.canvas();
  return drained(look) ? gray({ img: c, w: p.w, h: p.h, ax: 0, ay: 0 }).img : c;
}

// --- what stands on it ---
function decor(t, x, y, look) {
  const s = x * 3 + y * 5, put = (sprite, dx, dy, z, fade) => ({ s: drained(look) ? gray(sprite) : sprite, dx, dy, z, ...(fade ? { fade } : {}) });
  const wet = under(t, x, y, look) === 'water';
  if (t.g === 'brush') return look === 'dock' && y < 3
    ? [put(F.crate(), 15, 16, 14)]
    : [put(reeds(s % 4), 8, 15, 13), put(F.weeds(s % 9), 21, 16, 13), put(reeds((s + 2) % 4), 17, 25, 23)];
  if (t.g === 'tree') return [put(smallTree(s % 3), 15, 21, 20, 1)];
  if (t.g === 'rock') return [put(wet ? wetBlock() : boulder(0), 15, 22, 19)];
  return [];
}

// --- around the board: the river and its far bank, or the edge of the meadow ---
const backs = new Map();
function paintBack(look, W, H, bx, by, bw, bh) {
  const p = new Pix(W, H), edge = by + 4, meadow = look === 'flock', shore = by + bh * (look === 'island' ? 0.72 : 0.56);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + 600, Y = y + 480, far = edge - 44 + (noise(X / 16, 3, 5) - 0.5) * 8, near = shore + (noise(X / 14, 8, 6) - 0.5) * 12;
    let c;
    if (meadow || y < far) c = mix(tex('grass', X, Y), DUSK, 0.3);
    else if (y < far + 5) c = mix(tex('dirt', X, Y), DUSK, 0.3);
    else if (y < near) { const n = noise(X / 26, Y / 3.4, 7); c = G.water[n > 0.74 ? 3 : n > 0.44 ? 2 : 1]; if (y < far + 9 && noise(X / 4, Y, 8) > 0.45) c = G.water[5]; }
    else c = mix(tex(look === 'bank' || look === 'dock' ? 'grass' : 'dirt', X, Y), DUSK, 0.26);
    p.set(x, y, c);
  }
  const c = makeCanvas(W, H), g = c.getContext('2d'); g.drawImage(p.canvas(), 0, 0);
  const dull = drained(look), stand = (s, x, y) => { if (dull && y > edge) s = gray(s); g.drawImage(s.img, Math.round(x - s.ax), Math.round(y - s.ay)); };
  for (let i = 0; i < 6; i++) stand(F.tree(i % 3), (i + 0.3) / 6 * (W + 20) - 4, edge - (meadow ? 12 : 48) + (i % 2) * 5);
  if (!meadow) for (let i = 0; i < 4; i++) stand(tallReeds(i % 3), i % 2 ? W - 6 : 6, shore + 18 + i * 22);
  for (let i = 0; i < 8; i++) stand(F.weeds(i % 9), i * 30 + 6, by + bh + 22 + (i % 2) * 5);
  if (dull) { const im = g.getImageData(0, 0, W, H), d = im.data; for (let y = Math.round(shore) - 6; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4; if (d[k + 2] > d[k] + 20) continue; const v = (d[k] * 0.3 + d[k + 1] * 0.55 + d[k + 2] * 0.15) * 0.82 + 26; d[k] = v; d[k + 1] = v; d[k + 2] = v + 3; } g.putImageData(im, 0, 0); }
  g.fillStyle = 'rgba(20,10,44,.34)'; g.fillRect(bx - 3, by + 2, bw + 6, bh + 9);
  return c;
}
function backdrop(g, look, W, viewH, bx, by, bw, bh, time) {
  const k = [look, drained(look), W, viewH, bx, by, bw, bh].join();
  if (!backs.has(k)) { if (backs.size > 5) backs.clear(); backs.set(k, paintBack(look, W, viewH, bx, by, bw, bh)); }
  g.drawImage(backs.get(k), 0, 0);
  if (look !== 'flock') for (let i = 0; i < 7; i++) { // light on the water
    const x = (hash(i, 3) * W + time * 5) % (W + 20) - 10, y = by - 34 + hash(i, 4) * 30;
    if (Math.sin(time * 2 + i * 1.7) > 0.2) { g.fillStyle = 'rgba(223,244,236,.7)'; g.fillRect(Math.round(x), Math.round(y), 5, 1); }
  }
}
export const LOOKS4 = Object.fromEntries(RIVER.map(k => [k, { tile, decor, backdrop }]));
