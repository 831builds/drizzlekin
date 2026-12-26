// A monster changing into something bigger: the rule, and the little show around it.
import { text, slab, sfx, CREAM, INK, GOLD } from './app.js';
import { kinSprite } from './kinart.js';
import { KIN, GROWS, ELEMENTS, statsOf, nameOf } from './data.js';
import { glow } from './light.js';

export const canGrow = m => !!m && !!GROWS[m.kind] && m.level >= GROWS[m.kind].at;

// Same monster, new shape. It keeps its name, its level and how hurt it is.
export function grow(m) {
  const share = m.hp / statsOf(m).hp;
  m.kind = GROWS[m.kind].to;
  m.hp = Math.max(1, Math.round(statsOf(m).hp * share));
  return m;
}

export function openGrow(a, m, then) {
  const S = a.state, before = m.kind, old = nameOf(m), was = statsOf(m), next = GROWS[m.kind].to;
  let t = 0, changed = false;
  const change = () => { changed = true; grow(m); S.seen[next] = 1; S.caught[next] = (S.caught[next] || 0) + 1; a.scenes.field.pal = null; a.store(); sfx('win'); };
  const close = () => { if (!changed) change(); a.over = null; then?.(KIN[next].name); };
  sfx('level');
  a.over = { close, quiet: 0, draw(g, dt) {
    t += dt;
    g.fillStyle = 'rgba(8,10,24,.9)'; g.fillRect(0, 0, a.W, a.H);
    const x = a.W / 2, y = a.safeT + Math.round(a.H * 0.4), el = ELEMENTS[KIN[next].el];
    glow(g, x, y - 34, 70 + Math.sin(t * 5) * 8, Math.min(1, t * 0.5), '255,230,150');
    // faster and faster between the two, all light, until it settles
    const settle = 2.8, flick = t < settle && Math.sin(t * t * 9) > 0, kind = t >= settle || flick ? next : before;
    if (t >= settle && !changed) change();
    const white = t < settle ? { k: 'w' + Math.floor(t * 4), c: [255, 244, 214], t: Math.min(0.92, t * 0.5) } : null;
    const s = kinSprite(kind, { size: 1.5, frame: Math.floor(t * 7) % 8, tint: white });
    g.drawImage(s.img, Math.round(x - s.ax), Math.round(y - s.ay));
    for (let i = 0; i < 14; i++) { const k = (t * 0.7 + i / 14) % 1, q = i * 2.4; g.fillStyle = `rgba(255,236,170,${(1 - k).toFixed(2)})`; g.fillRect(Math.round(x + Math.cos(q) * k * 90), Math.round(y - 36 + Math.sin(q) * k * 70), 2, 2); }
    if (t < settle) return text(g, `${old} is changing...`, x, y + 24, CREAM, { align: 0.5 });
    const now = statsOf(m);
    text(g, KIN[next].name, x, y + 20, el.col, { align: 0.5, size: 2, outline: INK });
    [['Health', was.hp, now.hp], ['Attack', was.atk, now.atk], ['Defense', was.def, now.def], ['Speed', was.spd, now.spd]].forEach(([k, b, n], i) => {
      const Y = y + 48 + i * 13;
      text(g, k, x - 60, Y, CREAM); text(g, String(Math.round(b)), x + 14, Y, '#9fb4bc', { align: 1 }); text(g, String(Math.round(n)), x + 58, Y, n > b ? '#a8ec8c' : CREAM, { align: 1 });
      if (n > b) { g.fillStyle = GOLD; g.fillRect(x + 24, Y + 3, 8, 1); g.fillRect(x + 29, Y + 1, 1, 5); g.fillRect(x + 31, Y + 2, 1, 3); }
    });
    a.button('grown', 30, a.H - a.safeB - 56, a.W - 60, 36, { label: 'Good', color: 'gold', main: 1 }, close);
  } };
}
