// The question mark in a fight: how a turn goes, attacks, catching, what beats what, and the keys on a computer.
import { text, textW, wrap, box, slab, icon, sfx, INK } from './app.js';
import { ELEMENTS, KIN } from './data.js';
const dark = '#3a2a20', mid = '#8a6c4c', red = '#8a3a4c';
const swatch = (a, b) => (g, x, y) => { g.fillStyle = b; g.fillRect(x, y, 11, 9); g.fillStyle = a; g.fillRect(x + 1, y + 1, 9, 7); };
const arrow = (g, x, y) => { g.fillStyle = INK; g.fillRect(x + 2, y - 1, 7, 6); g.fillRect(x, y + 3, 11, 4); g.fillRect(x + 2, y + 6, 7, 3); g.fillStyle = '#5ee05a'; g.fillRect(x + 3, y, 5, 4); g.fillRect(x + 1, y + 4, 9, 1); g.fillRect(x + 2, y + 5, 7, 1); g.fillRect(x + 3, y + 6, 5, 1); g.fillRect(x + 4, y + 7, 3, 1); };
const cross = (g, x, y) => icon(g, 'x', x + 2, y + 1, '#d8382c');
const pic = (n, c = mid) => (g, x, y) => icon(g, n, x + 1, y, c);
const PAGES = [
  { t: 'Your turn', L: [
    [pic('move'), 'You get one move and one action. The action ends your turn, so move first.'],
    [swatch('#6fb0ec', '#2c5c94'), 'Blue squares are where you can go. Pick one, then press Move here.'],
    [swatch('#ee5a48', '#7c2418'), 'Striped red squares are about to get hit hard. Don\'t be on one.'],
    [pic('smile'), 'Tap any square to see what it does.'],
    [pic('storm'), 'High ground hits 20% harder. Getting shoved off it hurts.'],
  ] },
  { t: 'Attacking', L: [
    [pic('ember'), 'Tap an attack to see who it reaches. Tap it again to use it.'],
    [arrow, 'Green arrow: you can hit that one.'],
    [cross, 'Red X: you can\'t. Tap it to see why.'],
    [pic('undo'), 'Big attacks have to rest before you can use them again.'],
    [pic('guard'), 'Guard takes about a third off the hits until your next turn.'],
    [pic('swap'), 'Swap sends in somebody else. That\'s your turn.'],
  ] },
  { t: 'Catching', L: [
    [pic('ember'), 'Wild ones only. Get its health down to 40% or less, but don\'t knock it out.'],
    [pic('move'), 'Get within 4 squares.'],
    [pic('stone'), 'Tap Rock. The weaker it is, the better your odds.'],
    [cross, 'If you miss, the rock\'s gone and so is your turn.'],
  ] },
  { t: 'What beats what', chart: 1 },
];
const KEYS = { t: 'Keys', K: [['Arrows, WASD', 'pick a square or a target'], ['Enter, Space', 'go there, or attack'], ['1 2 3 4', 'attacks. Twice to use it'], ['R', 'rock'], ['T', 'trick'], ['B', 'bag'], ['C', 'swap'], ['G', 'guard'], ['U', 'undo your move'], ['Esc', 'never mind'], ['X', 'leave the fight'], ['H', 'this page']] };

export function openHelp(a, fight) {
  const P = a.env.touch && !a.keyed ? PAGES : [...PAGES, KEYS], T = a.state.tips; let p = 0;
  const close = () => { sfx('back'); a.over = null; }, turn = d => { const q = p + d; if (q >= 0 && q < P.length) { p = q; sfx('page'); } }; T.help = 1; sfx('page');
  a.over = { close, key(k) { // true when the key was for this window
    if (k === 'ArrowRight' || k === 'd') turn(1); else if (k === 'ArrowLeft' || k === 'a') turn(-1); else if (k === 'h' || k === '?') close(); else return false; return true;
  }, draw(g) {
    g.fillStyle = 'rgba(8,16,24,.6)'; g.fillRect(0, 0, a.W, a.H); const x = 5, y = a.safeT + 5, w = a.W - 10, h = Math.min(330, a.H - a.safeB - y - 6), X = x + 10, W0 = w - 20, q = P[p]; box(g, x, y, w, h);
    text(g, q.t, X, y + 9, dark, { size: 2 }); a.button('close', x + w - 32, y + 6, 26, 24, { icon: 'x', color: 'red', quiet: 1 }, close); let Y = y + 40;
    if (q.L) for (const [draw, s] of q.L) { draw(g, X, Y); const L = wrap(s, W0 - 20); L.forEach((l, i) => text(g, l, X + 20, Y + 1 + i * 11, dark)); Y += L.length * 11 + 9; }
    if (q.K) for (const [k, s] of q.K) { text(g, k, X, Y, red); text(g, s, X + 74, Y, dark); Y += 16; }
    if (q.chart) {
      for (const l of wrap('The right element hits 40% harder. The wrong one hits softer.', W0)) { text(g, l, X, Y, dark); Y += 11; } Y += 6;
      const el = s => new Set((fight?.b.units || []).filter(u => u.side === s && u.mon.hp > 0 && !u.gone && (s === 'foe' || u.owner === fight.by)).map(u => KIN[u.mon.kind].el)), us = el('ally'), them = el('foe');
      for (const [k, e] of Object.entries(ELEMENTS)) { if (!e.beats.length) continue; const m = us.has(k) ? 'you' : them.has(k) ? 'them' : '';
        if (m) slab(g, X - 3, Y - 4, W0 + 6, 17, us.has(k) ? '#c4dcec' : '#f0c4b0', 2);
        icon(g, k, X, Y, e.dark); text(g, e.name, X + 13, Y + 1, dark); text(g, 'beats', X + 48, Y + 1, mid); let xx = X + 76; for (const b of e.beats) { icon(g, b, xx, Y, ELEMENTS[b].dark); text(g, ELEMENTS[b].name, xx + 11, Y + 1, dark); xx += 16 + textW(ELEMENTS[b].name); }
        if (m) text(g, us.has(k) && them.has(k) ? 'both' : m, X + W0, Y + 1, red, { align: 1 }); Y += 18; }
    }
    const b = y + h - 31; a.button('hprev', X, b, 56, 24, { label: 'Back', color: 'slate', off: !p, quiet: 1 }, () => turn(-1)); text(g, `${p + 1} of ${P.length}`, a.W / 2, b + 8, mid, { align: 0.5 });
    const last = p === P.length - 1; a.button('hnext', X + W0 - 56, b, 56, 24, { label: last ? 'Got it' : 'Next', color: last ? 'gold' : 'teal', main: 1, quiet: 1 }, () => last ? close() : turn(1));
  } };
}
