// A small painter: every picture in the game is made here from shapes and numbers. No image files.
export const makeCanvas = (w, h) => globalThis.__makeCanvas ? globalThis.__makeCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
export const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export const ramp = (...cs) => cs.map(hex); // dark to light; the first one is the outline
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export function hash(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise(x, y, s = 0) { // smooth noise, 0 to 1
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
export const dither = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

export class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c, a = 255) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4, d = this.d;
    if (a >= 255) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; return; }
    const t = a / 255, b = d[i + 3] ? 1 : 0;
    d[i] = b ? d[i] + (c[0] - d[i]) * t : c[0]; d[i + 1] = b ? d[i + 1] + (c[1] - d[i + 1]) * t : c[1]; d[i + 2] = b ? d[i + 2] + (c[2] - d[i + 2]) * t : c[2];
    d[i + 3] = b ? d[i + 3] : a;
  }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  get(x, y) { const i = (y * this.w + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2]]; }
  rect(x, y, w, h, c, a) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c, a); }
  line(x0, y0, x1, y1, c, a) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c, a);
  }
  blit(p, x, y) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const k = (j * p.w + i) * 4; if (p.d[k + 3]) this.set(x + i, y + j, [p.d[k], p.d[k + 1], p.d[k + 2]], p.d[k + 3]); } }
  outline(c) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
      if (!this.has(x, y) && (this.has(x - 1, y) || this.has(x + 1, y) || this.has(x, y - 1) || this.has(x, y + 1))) add.push([x, y]);
    for (const [x, y] of add) this.set(x, y, c);
  }
  canvas() {
    const c = makeCanvas(this.w, this.h), g = c.getContext('2d'), im = g.createImageData(this.w, this.h);
    im.data.set(this.d); g.putImageData(im, 0, 0);
    return c;
  }
}

// Shaded parts. Each part is a round 3D-ish shape lit from the top left, squeezed into a few colors.
// e: ellipse {x,y,rx,ry,a}   c: capsule {x,y,r,x2,y2,r2}   d: flat dot {x,y,rx,ry,col}   p: flat polygon {pts, s}
// dome: umbrella {x,y,rx,ry,n,ramps}
const LX = -0.48, LY = -0.68, LZ = 0.56;
export function paint(parts, { w, h, ox, oy, s = 1, flip = false, tint = null, outline = true }) {
  const pix = new Pix(w, h), own = new Int16Array(w * h).fill(-1), idx = new Float32Array(w * h), col = new Array(w * h);
  parts.forEach((p, n) => {
    const b = bounds(p);
    const x0 = Math.max(1, Math.floor(ox + b[0] * s) - 1), x1 = Math.min(w - 2, Math.ceil(ox + b[2] * s) + 1);
    const y0 = Math.max(1, Math.floor(oy + b[1] * s) - 1), y1 = Math.min(h - 2, Math.ceil(oy + b[3] * s) + 1);
    for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
      const x = (px + 0.5 - ox) / s, y = (py + 0.5 - oy) / s, i = py * w + px;
      let nx, ny, r = p.ramp, v = null;
      if (p.k === 'e' || p.k === 'd') {
        let dx = x - p.x, dy = y - p.y;
        if (p.a) { const c = Math.cos(p.a), q = Math.sin(p.a), t = dx * c + dy * q; dy = -dx * q + dy * c; dx = t; }
        nx = dx / p.rx; ny = dy / p.ry;
        if (nx * nx + ny * ny > 1) continue;
        if (p.cut !== undefined && y > p.cut) continue;
        if (p.top !== undefined && y < p.top) continue;
        if (p.a) { const c = Math.cos(p.a), q = Math.sin(p.a), t = nx * c - ny * q; ny = nx * q + ny * c; nx = t; }
        if (p.k === 'd') { own[i] = n; col[i] = p.col; idx[i] = 0; continue; }
      } else if (p.k === 'c') {
        const vx = p.x2 - p.x, vy = p.y2 - p.y, L = vx * vx + vy * vy || 1, t = clamp(((x - p.x) * vx + (y - p.y) * vy) / L, 0, 1);
        const rr = p.r + (p.r2 - p.r) * t, dx = x - p.x - vx * t, dy = y - p.y - vy * t;
        if (dx * dx + dy * dy > rr * rr) continue;
        nx = dx / rr; ny = dy / rr;
      } else if (p.k === 'p') {
        if (!inPoly(p.pts, x, y)) continue;
        v = p.s ?? 0.6;
        if (p.grad) v += (y - p.y0) / (p.y1 - p.y0) * p.grad;
      } else if (p.k === 'dome') {
        const u = (x - p.x) / p.rx;
        if (u < -1 || u > 1) continue;
        const th = Math.asin(u) / Math.PI + 0.5, seg = Math.min(p.n - 1, Math.floor(th * p.n)), f = th * p.n - seg;
        const top = p.y - p.ry * Math.sqrt(1 - u * u), bot = p.y - Math.sin(f * Math.PI) * p.sc + (p.lift || 0) * u * u;
        if (y < top || y > bot) continue;
        r = p.ramps[seg % p.ramps.length]; nx = u * 0.9; ny = clamp((y - p.y) / p.ry, -1, 0) * 0.95 + 0.25;
        if (f < 0.07 || f > 0.93) v = 0.12;
      }
      if (v === null) {
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        v = Math.max(0, nx * LX + ny * LY + nz * LZ) * 0.85 + 0.12;
        if (ny > 0.55) v += 0.05; // a little bounce light from the ground
      }
      v += (p.up || 0) + (p.tex ? p.tex(x, y, px, py) : 0);
      own[i] = n; col[i] = null;
      idx[i] = p.glow ? 1 + v * (r.length - 1) : 1 + v * (r.length - 1) + dither(px, py) * 0.45;
    }
  });
  const A = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? -1 : own[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = A(x, y);
    if (n < 0) continue;
    const p = parts[n];
    let c = col[y * w + x];
    if (!c) {
      let v = idx[y * w + x];
      const front = m => m > n && parts[m].k !== 'd' && (parts[m].g ?? m) !== (p.g ?? n) && !parts[m].soft;
      if (!p.glow && (front(A(x - 1, y)) || front(A(x, y - 1)) || front(A(x - 1, y - 1)))) v -= 1.3; // shadow under a part in front
      const back = m => m >= 0 && m < n && parts[m].k !== 'd' && (parts[m].g ?? m) !== (p.g ?? n);
      if (!p.glow && !p.soft && (back(A(x + 1, y)) || back(A(x, y + 1)))) v -= 1.2;
      const r = p.k === 'dome' ? p.ramps[domeSeg(p, (x + 0.5 - ox) / s)] : p.ramp;
      c = r[clamp(Math.floor(v), 1, r.length - 1)];
    }
    if (tint) c = mix(c, tint.c, tint.t);
    pix.set(x, y, c);
  }
  if (outline) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (A(x, y) >= 0) continue;
    const m = Math.max(A(x - 1, y), A(x + 1, y), A(x, y - 1), A(x, y + 1));
    if (m >= 0) { const p = parts[m]; let c = p.ol || (p.k === 'dome' ? p.ramps[0][0] : p.ramp ? p.ramp[0] : p.col); if (tint) c = mix(c, tint.c, tint.t); pix.set(x, y, c); }
  }
  if (flip) { const q = new Pix(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (pix.has(x, y)) q.set(w - 1 - x, y, pix.get(x, y)); return q; }
  return pix;
}
function domeSeg(p, x) { const u = clamp((x - p.x) / p.rx, -1, 1); return Math.min(p.n - 1, Math.floor((Math.asin(u) / Math.PI + 0.5) * p.n)) % p.ramps.length; }
function bounds(p) {
  if (p.k === 'e' || p.k === 'd') { const r = p.a ? Math.max(p.rx, p.ry) : 0; return [p.x - (r || p.rx), p.y - (r || p.ry), p.x + (r || p.rx), p.y + (r || p.ry)]; }
  if (p.k === 'c') { const r = Math.max(p.r, p.r2); return [Math.min(p.x, p.x2) - r, Math.min(p.y, p.y2) - r, Math.max(p.x, p.x2) + r, Math.max(p.y, p.y2) + r]; }
  if (p.k === 'dome') return [p.x - p.rx, p.y - p.ry, p.x + p.rx, p.y + 4];
  const xs = p.pts.map(q => q[0]), ys = p.pts.map(q => q[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
function inPoly(q, x, y) {
  let r = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [xi, yi] = q[i], [xj, yj] = q[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
  }
  return r;
}
export const E = (ramp, x, y, rx, ry, o = {}) => ({ k: 'e', ramp, x, y, rx, ry, ...o });
export const C = (ramp, x, y, r, x2, y2, r2, o = {}) => ({ k: 'c', ramp, x, y, r, x2, y2, r2, ...o });
export const D = (col, x, y, rx, ry = rx, o = {}) => ({ k: 'd', col: typeof col === 'string' ? hex(col) : col, x, y, rx, ry, ...o });
export const P = (ramp, pts, s = 0.6, o = {}) => ({ k: 'p', ramp, pts, s, ...o });
