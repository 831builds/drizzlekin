// A soft glow and rain.
import { makeCanvas, hash } from './pix.js';
const glows = new Map();
export function glow(g, x, y, r, a = 1, c = '255,186,96') {
  let glowImg = glows.get(c);
  if (!glowImg) { glowImg = makeCanvas(64, 64); const q = glowImg.getContext('2d'), d = q.createRadialGradient(32, 32, 2, 32, 32, 32); d.addColorStop(0, `rgba(${c},.55)`); d.addColorStop(0.4, `rgba(${c},.2)`); d.addColorStop(1, `rgba(${c},0)`); q.fillStyle = d; q.fillRect(0, 0, 64, 64); glows.set(c, glowImg); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(glowImg, Math.round(x - r), Math.round(y - r), r * 2, r * 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
const drops = Array.from({ length: 90 }, (_, i) => ({ x: hash(i, 1), y: hash(i, 2), s: 0.8 + hash(i, 3) * 0.5 }));
export function rain(g, w, h, t, k, ox = 0, oy = 0) {
  if (k <= 0) return;
  const n = Math.round(drops.length * k);
  for (let i = 0; i < n; i++) {
    const d = drops[i], sp = 330 * d.s, X = w + 40, Y = h + 40;
    const y = ((d.y * Y + t * sp - oy) % Y + Y) % Y - 20, x = ((d.x * X - t * sp * 0.16 - ox) % X + X) % X - 20;
    g.fillStyle = 'rgba(206,230,244,.5)'; const L = Math.round(6 * d.s); for (let q = 0; q < L; q++) g.fillRect(Math.round(x - q * -0.16), Math.round(y - q), 1, 1);
    if (i % 3 === 0) { const p = (t * 2.4 * d.s + d.x * 7) % 1, sx = ((d.y * X * 3 + Math.floor(t * 2.4 * d.s + d.x * 7) * 61 - ox) % X + X) % X - 20, sy = ((d.x * Y * 5 + Math.floor(t * 2.4 * d.s + d.x * 7) * 37 - oy) % Y + Y) % Y - 20; if (p < 0.35) { g.fillStyle = 'rgba(226,242,250,.55)'; const q = Math.round(p * 7); g.fillRect(Math.round(sx - q - 1), Math.round(sy), 2, 1); g.fillRect(Math.round(sx + q), Math.round(sy), 2, 1); if (p < 0.15) g.fillRect(Math.round(sx), Math.round(sy) - 2, 1, 2); } }
  }
}

