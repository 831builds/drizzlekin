// Ground textures and the painted world map.
import { Pix, ramp, hash, noise, dither, mix, hex, clamp, makeCanvas } from './pix.js';

export const G = {
  grass: ramp('#24482c', '#2f6035', '#3b7640', '#4b8c48', '#64a452', '#86bf60'),
  lush: ramp('#1c3f30', '#245438', '#2f6b40', '#3f8247', '#58994e', '#7cb45c'),
  dirt: ramp('#5a4030', '#7c5a40', '#9a7450', '#b48c62', '#caa67a', '#dfc298'),
  road: ramp('#3a3c48', '#4c4f5c', '#5e626e', '#70757f', '#868b92', '#a4a8a8'),
  brick: ramp('#5c3030', '#7c4238', '#9a5644', '#b46c52', '#ca8868', '#dca888'),
  plank: ramp('#3c2418', '#5e3a24', '#805232', '#a06c42', '#be8a58', '#d8aa76'),
  water: ramp('#12304c', '#1a4666', '#22607f', '#2f7d98', '#4ba0b0', '#8accc8', '#dff4ec'),
  forest: ramp('#22301f', '#2f4229', '#3d5531', '#4f6a39', '#688244', '#8a9c58'),
  cliff: ramp('#2c2630', '#443a40', '#5e4f4c', '#7a675a', '#97826c', '#b4a084'),
};
const pick = (r, v, x, y, k = 0.7) => r[clamp(Math.floor(v * (r.length - 1) + 1 + dither(x, y) * k), 1, r.length - 1)];

export function tex(kind, x, y) { // color of one ground pixel at world position x, y
  if (kind === 'grass' || kind === 'lush' || kind === 'forest') {
    const r = G[kind];
    let v = 0.2 + noise(x / 34, y / 30, 1) * 0.34 + noise(x / 9, y / 7, 2) * 0.16;
    const cx = Math.floor(x / 7), cy = Math.floor((y + (cx & 1) * 3) / 6), h = hash(cx, cy, 5);
    const fx = x - cx * 7, fy = y + (cx & 1) * 3 - cy * 6;
    if (h < 0.42) { // little tufts
      const bx = 1 + Math.floor(h * 9), on = (fx === bx && fy > 1 && fy < 5) || (fx === bx + 2 && fy > 0 && fy < 5) || (fx === bx + 1 && fy > 2 && fy < 5);
      if (on) return r[clamp(Math.floor(v * 5 + (fy < 3 ? 2.6 : 1.4)), 1, 5)];
      if (fy === 5 && fx >= bx && fx <= bx + 3) v -= 0.16;
    }
    if (kind === 'forest' && hash(x, y, 8) > 0.965) return hex(hash(x, y, 9) > 0.5 ? '#8a6238' : '#a8823e');
    return pick(r, v, x, y);
  }
  if (kind === 'dirt') {
    let v = 0.34 + noise(x / 20, y / 16, 3) * 0.3 + noise(x / 5, y / 4, 4) * 0.12;
    const h = hash(Math.floor(x / 5), Math.floor(y / 4), 6);
    if (h > 0.9) { const fx = x % 5, fy = y % 4; if (fx > 0 && fx < 4 && fy > 0) return G.dirt[fy === 1 ? 5 : fy === 3 ? 2 : 4]; }
    return pick(G.dirt, v, x, y);
  }
  if (kind === 'road') { // paved bike path
    let v = 0.42 + noise(x / 26, y / 26, 7) * 0.16 + (hash(x, y, 7) > 0.88 ? 0.16 : 0) - (hash(x, y, 17) > 0.93 ? 0.2 : 0);
    if (noise(x / 13, y / 40, 21) > 0.78 && noise(x / 3, y / 3, 22) > 0.6) v -= 0.25;
    return pick(G.road, v, x, y, 0.4);
  }
  if (kind === 'brick') {
    const row = Math.floor(y / 5), off = (row & 1) * 5, bx = Math.floor((x + off) / 10), fx = (x + off) - bx * 10, fy = y - row * 5;
    if (fy === 4 || fx === 9) return G.brick[1];
    const v = 0.34 + hash(bx, row, 3) * 0.34 + (fy === 0 ? 0.16 : 0) + (noise(x / 24, y / 20, 4) - 0.5) * 0.3;
    if (noise(x / 9, y / 9, 31) > 0.76) return pick(G.lush, 0.5, x, y);
    return pick(G.brick, v, x, y, 0.4);
  }
  if (kind === 'plank') {
    const row = Math.floor(y / 6), fy = y - row * 6, bx = Math.floor((x + hash(row, 1, 2) * 40) / 34), fx = (x + Math.floor(hash(row, 1, 2) * 40)) - bx * 34;
    if (fy === 5) return G.plank[1];
    if (fx === 0) return G.plank[1];
    let v = 0.36 + hash(row, bx, 4) * 0.26 + (fy === 0 ? 0.2 : 0) + (noise(x / 14, y / 2.2, 5) - 0.5) * 0.3;
    if ((fx === 2 || fx === 31) && fy === 2) return G.plank[1];
    return pick(G.plank, v, x, y, 0.4);
  }
  return G.grass[3];
}

// Flowing water, made as a few looping frames.
const WS = 96;
let waterFrames = null;
export function water(frame) {
  if (!waterFrames) {
    waterFrames = [];
    const pn = (x, y, px, py, s) => { // smooth noise that wraps
      const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), m = (a, b) => ((a % b) + b) % b;
      const g = (a, b) => hash(m(a, px), m(b, py), s);
      return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v;
    };
    for (let f = 0; f < 8; f++) {
      const p = new Pix(WS, WS), a = f / 8;
      for (let y = 0; y < WS; y++) for (let x = 0; x < WS; x++) {
        const w = pn(x / 16 + a * 6, y / 12, 6, 8, 1), q = pn(x / 12, y / 6 + a * 0 + w * 0.8, 8, 16, 2), z = pn(x / 6 + a * 16, y / 4, 16, 24, 3);
        let v = 0.2 + w * 0.26 + q * 0.12;
        const ridge = Math.abs(q * 0.65 + w * 0.35 - 0.5);
        if (ridge < 0.022 && z > 0.35) v = 0.62; else if (ridge < 0.04 && z > 0.55) v = 0.5;
        if (ridge < 0.012 && z > 0.72) v = 0.86;
        p.set(x, y, pick(G.water, v, x, y, 0.5));
      }
      waterFrames.push(p.canvas());
    }
  }
  return waterFrames[((frame % 8) + 8) % 8];
}
export function fillWater(g, x, y, w, h, frame, ox = 0, oy = 0) { // ox, oy: where the world starts on screen
  const im = water(frame), sx = ((x - ox) % WS + WS) % WS, sy = ((y - oy) % WS + WS) % WS;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let j = y - sy; j < y + h; j += WS) for (let i = x - sx; i < x + w; i += WS) g.drawImage(im, i, j);
  g.restore();
}

// Paints a stretch of the overworld. at(tx, ty) gives the ground letter of a tile.
export const T = 24;
const KINDS = { '.': 'grass', ',': 'lush', f: 'forest', '-': 'dirt', '=': 'road', b: 'brick', '#': 'plank', '~': 'water' };
const ORDER = ['forest', 'lush', 'dirt', 'road', 'brick']; // painted over grass, in this order
export function paintChunk(at, x0, y0, w, h) {
  const p = new Pix(w, h);
  const is = (k, tx, ty) => KINDS[at(tx, ty)] === k ? 1 : 0;
  const soft = (k, x, y) => { // how much of terrain k is around this pixel, with rounded corners
    const u = x / T - 0.5, v = y / T - 0.5, xi = Math.floor(u), yi = Math.floor(v), fx = u - xi, fy = v - yi;
    const a = is(k, xi, yi), b = is(k, xi + 1, yi), c = is(k, xi, yi + 1), d = is(k, xi + 1, yi + 1);
    if (a + b + c + d === 0) return 0; if (a + b + c + d === 4) return 1;
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 + i, y = y0 + j, tx = Math.floor(x / T), ty = Math.floor(y / T), here = at(tx, ty);
    if (here === '#') { p.set(i, j, tex('plank', x, y)); continue; }
    const n = (noise(x / 6, y / 6, 40) - 0.5) * 0.3 + (hash(x, y, 41) - 0.5) * 0.1;
    let c = null;
    const wv = soft('water', x, y) + n * 0.7;
    if (wv > 0.5) { // water shows through; a dark bank at the top, foam lines at the edge
      const up = soft('water', x, y - 7) + n * 0.7;
      if (up <= 0.5) { p.set(i, j, up <= 0.5 && soft('water', x, y - 3) + n * 0.7 <= 0.5 ? G.cliff[3] : G.cliff[2]); continue; }
      if (wv < 0.56) { p.set(i, j, hex('#cfeee2')); continue; }
      if (soft('water', x, y - 10) + n * 0.7 <= 0.5) { p.set(i, j, G.water[1], 150); continue; }
      continue;
    }
    let kind = 'grass';
    for (const k of ORDER) {
      const s = soft(k, x, y) + (k === 'road' || k === 'brick' ? n * 0.35 : n);
      if (s > 0.5) { kind = k; c = null; if (s < (k === 'forest' || k === 'lush' ? 0 : 0.58)) c = mix(tex(k, x, y), k === 'dirt' ? G.dirt[1] : G.road[0], 0.45); }
      else if (s > 0.42 && k !== 'forest' && k !== 'lush') { c = mix(tex(kind, x, y), [255, 255, 210], 0.12); }
    }
    if (!c) c = tex(kind, x, y);
    if (kind === 'road' && here === '=') { // dashed middle line
      const L = at(tx - 1, ty) === '=', R = at(tx + 1, ty) === '=', fx = x - tx * T;
      if (!L && R && at(tx + 2, ty) !== '=' && fx >= 23 && y % 22 < 11 && hash(x, y, 50) > 0.15) c = hex('#e8d070');
      if (L && !R && at(tx - 2, ty) !== '=' && fx < 1 && y % 22 < 11 && hash(x, y, 50) > 0.15) c = hex('#e8d070');
    }
    if (wv > 0.4) c = mix(c, G.cliff[4], 0.5);
    p.set(i, j, c);
  }
  return p.canvas();
}

// One battlefield square: a top face and, if it stands higher than its neighbor below, a cliff face.
export const BW = 30, BH = 24, STEP = 10;
export function battleTile(t, x, y, faceH, look) {
  const top = { grass: look === 'forest' ? 'forest' : 'grass', brush: look === 'forest' ? 'forest' : 'lush', tree: look === 'forest' ? 'forest' : 'grass', rock: look === 'bridge' ? 'plank' : 'dirt', dirt: look === 'path' ? 'road' : 'dirt', puddle: 'dirt', plank: 'plank', water: 'water' }[t.g];
  const p = new Pix(BW, BH + faceH), wx = x * BW + 400 * t.h, wy = y * BH + 300;
  for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
    if (top === 'water') { if (j === 0 || i === 0) p.set(i, j, G.water[1], 90); continue; }
    let c = tex(top, wx + i, wy + j);
    if (t.h) c = mix(c, [255, 246, 200], 0.07 * t.h);
    if (i === 0 || j === 0) c = mix(c, [0, 10, 20], 0.1);
    p.set(i, j, c);
  }
  if (t.g === 'puddle') for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) { const dx = (i - 15) / 12, dy = (j - 12.5) / 8, d = dx * dx + dy * dy + (noise((wx + i) / 5, (wy + j) / 4, 3) - 0.5) * 0.5; if (d < 1) p.set(i, j, d > 0.82 ? G.dirt[1] : pick(G.water, 0.38 + (j < 9 ? 0.12 : 0) + (noise(i / 4, j / 1.6, 6) > 0.72 ? 0.3 : 0), i, j)); }
  for (let j = 0; j < faceH; j++) for (let i = 0; i < BW; i++) {
    let c;
    if (top === 'plank') c = i % 10 === 0 || j % 7 === 6 ? G.plank[1] : pick(G.plank, 0.24 + hash(Math.floor(i / 10), Math.floor(j / 7), x) * 0.2, i, j, 0.4);
    else {
      const v = 0.42 - j / faceH * 0.22 + (noise((wx + i) / 5, (wy + j) / 3, 12) - 0.5) * 0.5;
      c = pick(G.cliff, v, i, j);
      const hang = 2 + noise((wx + i) / 3, 1, 13) * 4;
      if (j < hang && top !== 'dirt') c = G[top === 'road' ? 'grass' : top][j < 1 ? 4 : j < hang - 1 ? 3 : 1];
      if (j === faceH - 1) c = G.cliff[1];
    }
    p.set(i, BH + j, c);
  }
  return p.canvas();
}
