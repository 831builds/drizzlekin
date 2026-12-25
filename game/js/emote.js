// Emotes: a small picker, and a bubble with an emoji over someone's head.
// The emoji are the phone's own characters, drawn as text at full sharpness on top of the pixel picture.
import { slab, sfx, clamp, INK, PAPER, CREAM, DIM, text } from './app.js';
import { makeCanvas } from './pix.js';

export const EMOTES = ['👋', '👍', '👎', '❤️', '🎉', '😂', '😮', '😢', '😡', '😴', '🔥', '❓', '🆘', '🏃', '💀'];
export const LASTS = 3, WAIT = 0.5; // seconds a bubble stays, and between two of your own
const FONT = '"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif', cache = new Map();
function stamp(ch, px) { // one emoji on its own canvas, centered by what was really drawn, because phones place them differently
  const k = ch + px; if (cache.has(k)) return cache.get(k);
  const n = Math.ceil(px * 1.5), c = makeCanvas(n, n), g = c.getContext('2d'); g.font = `${px}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#20303c';
  const m = g.measureText(ch), l = m.actualBoundingBoxLeft ?? 0, r = m.actualBoundingBoxRight ?? m.width, u = m.actualBoundingBoxAscent ?? px * 0.8, d = m.actualBoundingBoxDescent ?? px * 0.2;
  g.fillText(ch, n / 2 - (r - l) / 2, n / 2 + (u - d) / 2);
  if (cache.size > 90) cache.clear(); cache.set(k, c); return c;
}
export class Emotes {
  constructor(app) { this.app = app; this.list = EMOTES; this.on = new Map(); this.open = false; this.queue = []; this.last = -9; this.send = null; }
  // who: 'me' for this phone's player. A partner's emote will arrive through this same call with their own id.
  show(who, ch) { if (!EMOTES.includes(ch)) return false; this.on.set(who, { ch, t: 0 }); sfx('emote'); return true; }
  mine(ch) { const a = this.app; this.open = false; if (a.time - this.last < WAIT) return; this.last = a.time; if (this.show('me', ch)) this.send?.(ch, EMOTES.indexOf(ch)); }
  tick(dt) { this.queue.length = 0; for (const [k, e] of this.on) { e.t += dt; if (e.t > LASTS) this.on.delete(k); } }
  glyph(ch, x, y, size, alpha = 1) { this.queue.push([ch, x, y, size, alpha]); }
  over(g, who, x, y) { // the bubble; x, y is just above the head
    const e = this.on.get(who); if (!e) return; const a = this.app, k = clamp(e.t * 7, 0, 1), pop = k < 1 ? 0.5 + k * 0.62 : 1 + Math.max(0, 0.12 - (e.t - 1 / 7) * 0.8), out = clamp((LASTS - e.t) * 4, 0, 1), bob = Math.sin(e.t * 4) * 1.2;
    const w = Math.round(25 * pop), h = Math.round(23 * pop), X = Math.round(clamp(x, 16, a.W - 16)), Y = Math.round(Math.max(a.safeT + 2 + h, y - 4 + bob));
    g.globalAlpha = out; slab(g, X - w / 2 - 1, Y - h - 1, w + 2, h + 2, INK, 3); slab(g, X - w / 2, Y - h, w, h, PAPER, 3);
    g.fillStyle = INK; g.fillRect(X - 4, Y, 8, 1); g.fillRect(X - 3, Y + 1, 6, 1); g.fillRect(X - 2, Y + 2, 4, 1); g.fillRect(X - 1, Y + 3, 2, 1); g.fillStyle = PAPER; g.fillRect(X - 3, Y - 1, 6, 1); g.fillRect(X - 3, Y, 6, 1); g.fillRect(X - 2, Y + 1, 4, 1); g.fillRect(X - 1, Y + 2, 2, 1); g.globalAlpha = 1;
    this.glyph(e.ch, X, Y - h / 2, 16 * pop, out);
  }
  button() { const a = this.app; a.button('emote', 4, a.viewH - 26, 27, 23, { icon: 'smile', color: 'plum' }, () => { this.open = true; }); }
  picker(g) { // covers the controls; the world above keeps going
    const a = this.app, y0 = a.viewH, h = a.panelH - a.safeB, cols = 5, gap = 3, cw = Math.floor((a.W - 10 - gap * (cols - 1)) / cols), top = 17, ch = Math.floor((h - top - 6 - gap * 2) / 3);
    a.hot = []; a.area('emoteOff', 0, 0, a.W, a.H, () => { this.open = false; sfx('back'); }); a.panel(); this.queue.length = 0;
    text(g, 'Show an emote', 8, y0 + 6, CREAM); text(g, 'Tap up here to close', a.W - 8, y0 + 6, DIM, { align: 1 });
    EMOTES.forEach((e, i) => { const x = 5 + (i % cols) * (cw + gap), y = y0 + top + Math.floor(i / cols) * (ch + gap), id = 'emo' + i; a.button(id, x, y, cw, ch, { label: '', color: 'slate', quiet: 1 }, () => this.mine(e)); this.glyph(e, x + cw / 2, y + ch / 2 - (a.held(id) ? 0 : 1), Math.min(24, ch - 9)); });
  }
  paint(o) { // after the pixel picture is on the screen
    const a = this.app, s = a.scale; o.imageSmoothingEnabled = true;
    for (const [ch, x, y, size, al] of this.queue) { const base = Math.max(8, Math.round((size > 17 ? size : 16) * s)), c = stamp(ch, base), n = c.width * (size * s / base); o.globalAlpha = al; o.drawImage(c, a.offX + x * s - n / 2, y * s - n / 2, n, n); }
    o.globalAlpha = 1; o.imageSmoothingEnabled = false;
  }
}
