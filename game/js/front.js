// The picture behind the front page: the block at sundown, seen from across the street.
import { hash } from './pix.js';
const WALK = 15;            // how deep the sidewalk is
export const FEET = 6;      // where feet go on it, counted up from its front edge
let img = null, key = '';
export function back(g, w, h, H, t) {
  const k = w + 'x' + h; if (key !== k) { key = k; img = null; }
  const sky = ['#2c2a52', '#4a3568', '#7c4470', '#b85a62', '#e88a58', '#f8bc68']; const top = Math.round(h * 0.8); sky.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, Math.round(top * i / 6), w, Math.ceil(top / 6) + 1); });
  g.fillStyle = '#ffe2a0'; for (let j = -13; j <= 13; j++) { const q = Math.floor(Math.sqrt(169 - j * j)); g.fillRect(Math.round(w * 0.72 - q), Math.round(top * 0.86 + j), q * 2 + 1, 1); }
  g.fillStyle = '#54406c'; g.fillRect(0, top, w, h - top); for (let x = 0; x < w; x++) { const y = 26 * Math.exp(-((x - w * 0.2) ** 2) / 900) + 16 * Math.exp(-((x - w * 0.93) ** 2) / 1300) + 6; g.fillRect(x, Math.round(top - y), 1, y + 2); } // two hills, one at each end of town
  g.fillStyle = '#35304e'; for (let i = 0; i < 40; i++) { const x = hash(i, 1) * w, s = 5 + hash(i, 2) * 8; for (let q = 0; q < s; q++) g.fillRect(Math.round(x - q * 0.35), Math.round(top + 2 - s + q), Math.ceil(q * 0.7) + 1, 1); }
  // the building
  const bx = Math.round(w * 0.09), bw = Math.round(w * 0.82), by = Math.round(h * 0.42), bh = h - by - WALK; g.fillStyle = '#241d30'; g.fillRect(bx - 3, by - 5, bw + 6, 6); g.fillStyle = '#8a5a4c'; g.fillRect(bx, by, bw, bh); g.fillStyle = '#7a4c42'; for (let y = 0; y < bh; y += 4) for (let x = (y / 4 % 2) * 5; x < bw; x += 10) g.fillRect(bx + x, by + y, Math.min(9, bw - x), 1);
  g.fillStyle = '#6a4038'; g.fillRect(bx, by, bw, 3); const n = Math.floor(bw / 34), gap = bw / n;
  for (let r = 0; r < Math.floor((bh - 34) / 26) + 1; r++) for (let i = 0; i < n; i++) { const x = Math.round(bx + gap * i + gap / 2 - 8), y = by + 9 + r * 26, on = hash(i, r, 4) > 0.45, fl = on && hash(i, r, 9) > 0.8 && Math.sin(t * 23 + i) > 0.7; if (y + 18 > h - 36) continue; g.fillStyle = '#2a2234'; g.fillRect(x - 1, y - 1, 18, 17); g.fillStyle = on ? (fl ? '#7a6a50' : ['#ffd87a', '#ffb860', '#9ad0c8'][Math.floor(hash(i, r, 5) * 3)]) : '#3c3a54'; g.fillRect(x, y, 16, 15); g.fillStyle = '#2a2234'; g.fillRect(x + 7, y, 1, 15); g.fillRect(x, y + 7, 16, 1); if (hash(i, r, 6) > 0.7) { g.fillStyle = '#c8b89a'; g.fillRect(x + 1, y + 9, 8, 6); } if (hash(i, r, 7) > 0.72) { g.fillStyle = '#9aa4ac'; g.fillRect(x + 9, y + 10, 9, 7); g.fillStyle = '#5a646c'; g.fillRect(x + 10, y + 12, 7, 1); g.fillRect(x + 10, y + 14, 7, 1); } }
  const dx = Math.round(w / 2 - 11), dy = h - WALK - 28; g.fillStyle = '#241d30'; g.fillRect(dx - 2, dy - 2, 26, 30); g.fillStyle = '#3f6a5c'; g.fillRect(dx, dy, 22, 28); g.fillStyle = '#ffd87a'; g.fillRect(dx + 3, dy + 3, 16, 9); g.fillStyle = '#2a4a40'; g.fillRect(dx + 10, dy, 1, 28);
  g.fillStyle = '#6c6470'; g.fillRect(0, h - WALK, w, WALK); g.fillStyle = '#847c88'; g.fillRect(0, h - WALK, w, 2); g.fillStyle = '#524a58'; for (let i = 0; i < w; i += 27) g.fillRect(i, h - WALK, 1, WALK); g.fillRect(0, h - 3, w, 1);
  g.fillStyle = 'rgba(8,16,24,.3)'; g.fillRect(bx + 5, h - WALK + 4, 32, 2);
  g.fillStyle = '#b8a888'; g.fillRect(bx + 8, h - WALK - 6, 26, 10); g.fillStyle = '#9a8a6c'; g.fillRect(bx + 8, h - WALK - 10, 26, 4); g.fillRect(bx + 6, h - WALK - 8, 4, 13); g.fillRect(bx + 32, h - WALK - 8, 4, 13); // the couch somebody left outside
}
