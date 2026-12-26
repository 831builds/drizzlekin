// The Last Call's monsters, as shapes. Same rules as art_kin.js: t is the breathing cycle, all face left, feet at 0.
// Acts: idle, hit (attack also works), hurt, sleep. jukejaw also has wind.
import { ramp, E, C, D, P, hash, noise } from './pix.js';

const R = {
  // jukejaw
  cab: ramp('#1c0a1c', '#471838', '#702448', '#9c3656', '#c85868', '#f0928a'),
  cabd: ramp('#140816', '#2a1028', '#421a38', '#5e2646', '#7e3858'),
  chrome: ramp('#1c2036', '#4c5676', '#7e8cac', '#b2c0d6', '#e2ecf6', '#ffffff'),
  brass: ramp('#4a300c', '#94681a', '#c89a2c', '#ecc84c', '#fcec98', '#ffffff'),
  tpink: ramp('#4a1034', '#b82868', '#ec4c84', '#ff86a4', '#ffc4cc', '#fff0f0'),
  tamb: ramp('#5a2a08', '#cc6c10', '#f89c20', '#ffc84c', '#ffe99a', '#fffbe0'),
  tteal: ramp('#0a3440', '#14808c', '#28b4b0', '#64e0cc', '#b4f8e4', '#f0fff8'),
  dead: ramp('#1c1a2a', '#34304a', '#4a4660', '#666280', '#8c8aa4', '#c0c0d0'),
  glass: ramp('#0c0818', '#140e26', '#211638', '#33224e', '#4e3668'),
  weave: ramp('#3c1c10', '#7c4420', '#a8682c', '#cc9040', '#e8bc64'),
  key: ramp('#4e3a34', '#b89c80', '#dcc8a4', '#f2e6c8', '#fffaea', '#ffffff'),
  disc: ramp('#08080e', '#14141e', '#22222e', '#363646', '#5a5c72', '#9aa0b8'),
  label: ramp('#4a0c10', '#a8242c', '#dc443c', '#f47c5c', '#ffc09a'),
  gullet: ramp('#1c040e', '#3a0a1a', '#5c1424', '#84222e'),
  // tabbytab
  slip: ramp('#3e3c4c', '#8e8c98', '#b8b6b8', '#dad6cc', '#f2eee0', '#ffffff'),
  slipd: ramp('#34323e', '#72707e', '#9a98a0', '#bcb8b4', '#d8d4c8'),
  coffee: ramp('#38200f', '#6e4420', '#8e5c2c', '#ac7a40', '#c89c62'),
  tack: ramp('#4a0c14', '#a41c28', '#dc3434', '#f86a58', '#ffc0ac', '#ffffff'),
  steel: ramp('#1e2432', '#5a6478', '#8a96a8', '#bcc8d2', '#eaf2f6', '#ffffff'),
  // kombuchimp
  jar: ramp('#1e3a40', '#4c8488', '#7cb4b0', '#aed8d0', '#dcf4ec', '#ffffff'),
  brew: ramp('#4a240c', '#9c5418', '#c87c24', '#e4a440', '#f4c870', '#fee8ac'),
  scoby: ramp('#5a3a2c', '#a8806a', '#cca68c', '#e6cab0', '#f8e8d4'),
  rub: ramp('#2c1430', '#5e2e5c', '#8a4a7c', '#b46e9a', '#d89ab8', '#f6ccd8'),
  rubd: ramp('#241028', '#46224a', '#683862', '#8c547c', '#ac7698'),
  cloth: ramp('#1c2450', '#304488', '#4c6cb4', '#dcdcd0', '#f4f2e4', '#ffffff'),
  twine: ramp('#3e2a14', '#86602c', '#b48a48', '#dcb878', '#f6e0ac'),
  // soapossum
  fur: ramp('#221e28', '#45404a', '#676068', '#8c8484', '#b4aca4', '#dcd6c8'),
  furd: ramp('#1a1822', '#302c38', '#48424e', '#645c66', '#847c82'),
  face: ramp('#4e4650', '#b0a4a0', '#d6ccc0', '#efe8da', '#fdfaf0', '#ffffff'),
  ear: ramp('#141018', '#241e2a', '#3a3040', '#564858', '#7c6c7c'),
  pink: ramp('#54202e', '#a8505c', '#d47c80', '#f0a8a2', '#fcd2c6'),
  soap: ramp('#2c5a50', '#6cae98', '#98d2b8', '#c2ecd4', '#e6fcee', '#ffffff'),
  stem: ramp('#16301a', '#2c5a2c', '#468038', '#6ea84a', '#a2d06c'),
  lav: ramp('#2e1a56', '#5a3a98', '#8258c4', '#a884e4', '#ceb4f8', '#f0e4ff'),
  sud: ramp('#5c7ea0', '#a4c8dc', '#cce6f0', '#e8f8fc', '#ffffff', '#ffffff'),
  // gutterpup
  pup: ramp('#141e2a', '#283c4a', '#3e5a66', '#5a7e84', '#82a69e', '#b8d0bc'),
  pupd: ramp('#101822', '#1e2e3a', '#2e4450', '#446068', '#5e7e80'),
  muz: ramp('#4a4034', '#a4947a', '#cabc9c', '#e6dcc0', '#f8f2de', '#ffffff'),
  iron: ramp('#2a120e', '#5e2c1a', '#8e4a24', '#ba6e34', '#dc9c58', '#f8d49a'),
  shoe: ramp('#460a16', '#961c28', '#cc3430', '#ec6046', '#fca27a', '#ffe0c0'),
  sole: ramp('#4a4238', '#b0a488', '#d8d0b4', '#f0ecd6', '#ffffff'),
  leaf: ramp('#4a2808', '#a05c10', '#d08c1c', '#f0bc3c', '#fce488'),
  water: ramp('#16405a', '#2a7494', '#4aa4bc', '#86d0d8', '#d0f4f0'),
};
const INK = '#1a1218', WHITE = '#ffffff', PI2 = Math.PI * 2, S = Math.sin, Co = Math.cos;
const path = (r, q, r0, r1, o = {}) => q.slice(1).map((b, i) => { const n = q.length - 1, a = q[i]; return C(r, a[0], a[1], r0 + (r1 - r0) * i / n, b[0], b[1], r0 + (r1 - r0) * (i + 1) / n, o); });
const hitting = act => act === 'hit' || act === 'attack' ? 1 : 0;

// Lean, move or squash a whole group of parts around the point px, py.
function xf(parts, { px = 0, py = 0, a = 0, dx = 0, dy = 0, sx = 1, sy = 1 }) {
  const c = Co(a), s = S(a);
  const m = (x, y) => { const u = (x - px) * sx, v = (y - py) * sy; return [px + dx + u * c - v * s, py + dy + u * s + v * c]; };
  const inv = (x, y) => { const u = x - px - dx, v = y - py - dy; return [px + (u * c + v * s) / sx, py + (-u * s + v * c) / sy]; };
  return parts.map(p => {
    const q = { ...p };
    if (p.tex) q.tex = (x, y, i, j) => { const n = inv(x, y); return p.tex(n[0], n[1], i, j); };
    if (p.k === 'p') { q.pts = p.pts.map(n => m(n[0], n[1])); return q; }
    [q.x, q.y] = m(p.x, p.y);
    if (p.k === 'c') { [q.x2, q.y2] = m(p.x2, p.y2); const k = (sx + sy) / 2; q.r *= k; q.r2 *= k; } else { q.rx *= sx; q.ry *= sy; if (a) q.a = (p.a || 0) + a; }
    return q;
  });
}
// Squeezed shut: > on one side, < on the other.
const wince = (x, y, r, d, col = INK, w = 0.7) => [C([[26, 18, 24], [26, 18, 24]], x - r * d, y - r * 0.8, w, x + r * d, y, w, { soft: 1, ol: [26, 18, 24], glow: 1 }), C([[26, 18, 24], [26, 18, 24]], x + r * d, y, w, x - r * d, y + r * 0.8, w, { soft: 1, ol: [26, 18, 24], glow: 1 })];
// Crumpled paper: every little facet catches its own light.
const crump = (k, sc, amp) => (x, y) => {
  const X = Math.floor(x / sc), Y = Math.floor(y / sc); let b = 99, b2 = 99, v = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const cx = (X + i + hash(X + i, Y + j, k)) * sc, cy = (Y + j + hash(X + i, Y + j, k + 9)) * sc, d = (x - cx) ** 2 + (y - cy) ** 2;
    if (d < b) { b2 = b; b = d; const q = hash(X + i, Y + j, k + 5); v = (q - 0.5) * amp - ((x - cx) * (q - 0.3) + (y - cy) * 0.5) / sc * amp * 0.5; } else if (d < b2) b2 = d;
  }
  return v - (Math.sqrt(b2) - Math.sqrt(b) < 0.55 ? amp * 0.45 : 0);
};
// A strip of paper that bends. Returns quads that catch the light by the way they face.
const strip = (r, q, w0, w1, o = {}) => {
  const n = q.length, L = [], T = [];
  q.forEach((p, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (w0 + (w1 - w0) * i / (n - 1)) / 2, nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push([p[0] + nx, p[1] + ny]); T.push([p[0] - nx, p[1] - ny]); });
  const out = [];
  for (let i = 0; i < n - 1; i++) { const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1; out.push(P(r, [L[i], L[i + 1], T[i + 1], T[i]], 0.6 + Math.abs(dx / l) * 0.16 + (dy / l) * 0.1, { g: 'st', ...o })); }
  return { parts: out, L, T };
};

export const DRAW3 = {
  jukejaw(t, act, blink) { // plays one song, and it is about itself
    const z = act === 'sleep', l = hitting(act), h = act === 'hurt' ? 1 : 0, u = act === 'wind' ? 1 : 0, b = S(t * PI2) * 0.8, k = S(t * PI2 + 0.8), beat = (S(t * PI2 * 2) + 1) / 2, o = [];
    const x0 = -23, x1 = 14, cx = (x0 + x1) / 2, sd = 9.5;
    const open = l ? 0.4 : h ? 0.16 : u ? 0.13 + beat * 0.03 : 0.045 + k * 0.012; // how far the lid is up, as an angle from the back hinge
    const lift = z ? 0 : b * 0.5, HX = x1 + sd, HY = -35;
    const lid = p => xf(p, { px: HX, py: HY, a: open, dy: lift - (z ? -1 : 0) });
    // rounded front, lit from the left
    const round = (x, y) => { const q = (x - cx) / 19; return 0.12 - q * 0.2 - Math.max(0, Math.abs(q) - 0.8) * 0.5 + (hash(x * 0.8, y * 0.14, 3) - 0.5) * 0.12; };
    const lit = z || h ? 0 : 1;
    const tube = (r, q, rr, g, on = lit) => path(on ? r : R.dead, q, rr, rr, { g, up: on ? 0.06 + beat * 0.08 : -0.05 });
    // --- feet: brass paws, far one first
    const foot = (x, d, s = 1) => { o.push(C(R.brass, x + 1, -9, 3.6 * s, x - 0.6 + d, -3.4, 3 * s, { g: 'ft' + x, up: s < 1 ? -0.16 : 0 }), E(R.brass, x - 2 + d, -2.4, 5 * s, 2.7 * s, { g: 'ft' + x, up: s < 1 ? -0.16 : 0.03 })); for (const q of [-4.4, -1.6]) o.push(D('#5a3c0c', x - 1 + q + d, -1.6, 0.5, 1.2)); };
    foot(19, 1, 0.9);
    // --- lower cabinet, which is also the jaw
    o.push(P(R.cabd, [[x1 - 1, -32], [x1 + sd, -34.6], [x1 + sd, -10.6], [x1 - 1, -7]], 0.5, { g: 'ls', tex: (x, y) => (hash(x * 0.7, y * 0.16, 5) - 0.5) * 0.12 - (x - x1) * 0.02 }));
    for (const y of [-27, -23.4, -19.8]) o.push(C(R.cabd, x1 + 3, y, 0.8, x1 + 7, y - 1.2, 0.8, { up: -0.35, soft: 1 })); // vents
    foot(7, 0); foot(-15, -l * 2);
    o.push(P(R.cab, [[x0, -32], [x1, -32], [x1, -7], [x0, -7]], 0.5, { g: 'lf', tex: round }));
    // speaker: gold cloth behind a chrome fan
    const gx = cx, gy = -9, fan = (a, r) => [gx + Co(a) * r * 1.02, gy + S(a) * r * 1.22], arc = (r, a0 = -Math.PI, a1 = 0, n = 14) => Array.from({ length: n + 1 }, (_, i) => fan(a0 + (a1 - a0) * i / n, r));
    o.push(P(R.weave, arc(12.4), 0.42, { g: 'gr', tex: (x, y, i, j) => ((i + j) & 1 ? 0.13 : -0.1) + (l || u ? beat * 0.2 : 0) - (x - gx) * 0.012 }));
    for (let i = 1; i < 6; i++) { const a = -Math.PI + i * Math.PI / 6, p = fan(a, 3), q = fan(a, 12); o.push(C(R.chrome, p[0], p[1], 0.75, q[0], q[1], 0.75, { g: 'fb' + i, up: i < 4 ? 0.1 : -0.12 })); }
    o.push(...path(R.chrome, arc(12.8), 1.25, 1.25, { g: 'fr' }), E(R.brass, gx, gy, 4, 4.4, { cut: -8.6 }));
    // side tubes on the jaw
    o.push(...tube(R.tpink, [[x0 + 3, -28], [x0 + 3, -11]], 1.7, 'j1'), ...tube(R.tteal, [[x1 - 3, -28], [x1 - 3, -11]], 1.7, 'j2', 0));
    o.push(D('#0c0818', x1 - 3.4, -19, 0.6, 2, { a: 0.6 }), D('#0c0818', x1 - 2.4, -16.4, 0.6, 1.6, { a: -0.6 }));
    // base trim
    o.push(C(R.chrome, x1 + 0.6, -7.6, 1.8, x1 + sd, -10.8, 1.4, { g: 'bt', up: -0.2 }), C(R.chrome, x0 - 0.6, -7.6, 2, x1 + 0.6, -7.6, 2, { g: 'bt' }));
    // --- the mouth between
    const lip = lid([D(INK, x0, -36, 1), D(INK, x1, -36, 1)]);
    o.push(P(R.gullet, [[x0 + 1.4, -32], [lip[0].x + 1.4, lip[0].y], [lip[1].x + 4, lip[1].y], [HX - 1, HY], [x1 + 3, -32]], 0.4, { g: 'gu', tex: (x, y) => -(y + 34) * 0.014 - (x > 4 ? 0.2 : 0) }));
    // a record for a tongue: grooves, two wedges of shine, a red label
    const rec = (x, y, rx, ry, a, g, big = 1) => {
      const c = Co(a), s = S(a), sp = l || u ? t * PI2 : 0.35, at = (n, m) => [x + (n * c * rx - m * s * ry), y + (n * s * rx + m * c * ry)];
      const q = [P(R.disc, Array.from({ length: 22 }, (_, i) => at(Co(i / 22 * PI2), S(i / 22 * PI2))), 0.24, { g, tex: (px, py) => { const dx = px - x, dy = py - y, U = (dx * c + dy * s) / rx, V = (-dx * s + dy * c) / ry, r = Math.hypot(U, V), w = Math.abs(Co(Math.atan2(V, U) - 2.2 - sp * 0.5)); return (w > 0.9 ? 0.4 : w > 0.78 ? 0.18 : 0) + (r > 0.86 ? 0.2 : Math.floor(r * 6) % 2 ? 0.05 : -0.08); } })];
      if (big) q.push(D('#dc443c', x, y, rx * 0.4, ry * 0.4, { a }), D('#f47c5c', x - rx * 0.08, y - ry * 0.1, rx * 0.26, ry * 0.22, { a }), D('#fff0d0', x, y, 0.8, 0.7));
      return q;
    };
    if (l) { o.push(...rec(-4, -36, 7, 3.6, -0.1, 'r1', 0), ...rec(-12, -36.6, 7.6, 4.4, -0.1, 'r2', 0), ...rec(-21, -36, 8.6, 5.6, -0.15, 'r4', 0), ...rec(-31, -32, 9.6, 8.6, -0.3, 'r3')); }
    // lower teeth: ivory song keys, filed
    const tooth = (x, y, w, hh, g, up = 0) => P(R.key, [[x - w, y], [x + w, y], [x + w * 0.35, y + hh], [x - w * 0.5, y + hh]], 0.74 + up, { g });
    for (let i = 0; i < 6; i++) if (!(l && i < 3 && i > 0)) o.push(tooth(x0 + 4 + i * 5.9, -31.4, 2.3, i === 4 ? -2.6 : -5.6, 'lt' + i, -i * 0.05));
    if (!l) o.push(...rec(-13 - (z ? 1 : 0), -28.4 + (z ? 1.6 : 0) + b * 0.3, 7, 8.2, 0.16, 'rt'));
    // lower lip
    const lx = [[C(R.chrome, x1 + 0.4, -31.4, 1.7, HX, -34, 1.4, { g: 'll', up: -0.2 })], [C(R.chrome, x0 - 0.8, -31.4, 2.1, x1 + 0.4, -31.4, 2.1, { g: 'll' })]];
    o.push(...lx[0]);
    if (l) o.push(...lx[1]); else o.push(C(R.chrome, x0 - 0.8, -31.4, 2.1, -20.4, -31.4, 2.1, { g: 'll' }), C(R.chrome, -5.8, -31.4, 2.1, x1 + 0.4, -31.4, 2.1, { g: 'll' }));
    // --- the lid: everything above the mouth
    const p = [], sp = -56, ah = 18, arch = (ins, base, n = 16) => { const hw = (x1 - x0) / 2 - ins, q = [[cx - hw, base]]; for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI; q.push([cx + Co(a) * hw, sp + S(a) * (ah - ins * 0.9)]); } q.push([cx + hw, base]); return q; };
    const A0 = arch(0, -36);
    p.push(P(R.cabd, [[cx, -36], A0[8], ...A0.slice(8).map(([x, y]) => [x + sd, y - 2.6]), [x1, -36]], 0.42, { g: 'us', tex: (x, y) => (hash(x * 0.7, y * 0.16, 5) - 0.5) * 0.12 + (y < -60 ? (-60 - y) * 0.012 : 0) - (x - x1) * 0.008 }));
    const uf = { g: 'uf', tex: (x, y) => round(x, y) + (y < -68 ? 0.12 : 0) }; // in two pieces, which paints faster
    p.push(P(R.cab, [[x0, -36], [x0, sp - 0.6], [x1, sp - 0.6], [x1, -36]], 0.5, uf), P(R.cab, A0.slice(1, -1), 0.5, uf));
    // tubes up and over the arch, with chrome cuffs, one length cracked and out
    const A1 = arch(3.4, -41), seg = (i, j) => A1.slice(i, j + 1);
    p.push(...tube(R.tpink, seg(0, 5), 2.5, 't1'), ...tube(R.tamb, seg(6, 12), 2.5, 't2'), ...tube(R.tteal, seg(13, 18), 2.5, 't3', h ? 0 : lit));
    p.push(...path(R.dead, [A1[14], A1[15]], 2.55, 2.55, { g: 't3', soft: 1, up: -0.1 }));
    { const [x, y] = A1[15]; p.push(D('#0c0818', x - 0.6, y - 2.4, 0.55, 2.2, { a: 0.5 }), D('#0c0818', x + 0.5, y + 0.4, 0.55, 1.8, { a: -0.6 }), D('#0c0818', x - 0.5, y + 2.8, 0.55, 1.6, { a: 0.5 })); if (lit && beat > 0.6) p.push(D('#f0fff8', x + 1.6, y - 1, 0.8), D('#64e0cc', x + 3, y - 2.4, 0.6)); }
    for (const i of [0, 5.5, 12.5, 18]) { const a = A1[Math.floor(i)], c = A1[Math.ceil(i)], x = (a[0] + c[0]) / 2, y = (a[1] + c[1]) / 2; p.push(E(R.chrome, x, y, 2.9, 2.5, { a: i === 5.5 ? -0.9 : i === 12.5 ? 0.9 : 0 })); }
    // window: dark glass, the works behind it
    const W = arch(7.6, -47.4);
    p.push(P(R.glass, W, 0.3, { g: 'wn', tex: (x, y) => (lit ? 0.26 : 0) * (1 - (y + 72) / 24) + (Math.abs(x + y * 0.5 + 22) < 1.4 ? 0.14 : 0) }));
    p.push(...path(R.brass, [...W, W[0]], 0.95, 0.95, { g: 'wf' }));
    // eyes behind the glass, chrome lids that have seen better customers
    const e1 = [-12.6, -57], e2 = [2.4, -57.6], up = u ? 1.4 : 0;
    if (h) p.push(E(R.tamb, e1[0], e1[1] + 0.6, 4.6, 4, { glow: 1 }), ...wince(e1[0], e1[1] + 0.6, 2.8, 1, INK, 0.9), E(R.tamb, e2[0], e2[1] + 0.6, 4.6, 4, { glow: 1 }), ...wince(e2[0], e2[1] + 0.6, 2.8, -1, INK, 0.9));
    else for (const [e, d] of [[e1, 1], [e2, -1]]) {
      if (blink || z) { p.push(E(R.cab, e[0], e[1], 5.4, 4.4, { up: 0.08 }), C(R.chrome, e[0] - 5, e[1] + 1.8, 0.9, e[0] + 5, e[1] + 1.8, 0.9)); continue; }
      p.push(D(INK, e[0], e[1], 6, 5.4), E(R.tamb, e[0], e[1], 5.2, 4.6, { glow: 1, up: 0.15 }), D('#c01c30', e[0] - 1.3, e[1] + 1 - up, 2, 2.5), D(INK, e[0] - 1.5, e[1] + 1 - up, 0.9, 1.9), D(WHITE, e[0] - 2.4, e[1] + 0.1 - up, 0.6));
      const y = e[1] - 1.9 - up; // angry lid
      p.push(P(R.cab, [[e[0] - 6.4, y - 1.6 * d], [e[0] + 6.4, y + 1.6 * d], [e[0] + 5.4, e[1] - 6.6], [e[0] - 5.4, e[1] - 6.6]], 0.62, { g: 'ld' + d }), C(R.chrome, e[0] - (d > 0 ? 6.4 : 4.6), y - 1.7 * d, 1.15, e[0] + (d > 0 ? 4.6 : 6.4), y + 1.7 * d, 1.15, { g: 'le' + d }));
      if (d > 0) for (const q of [-6.4, -4.2]) p.push(C(R.chrome, e[0] + q, y - Math.abs(q) * 0.26, 0.7, e[0] + q * 1.3, y - Math.abs(q) * 0.26 - 3, 0.5, { g: 'la' + d, up: 0.1 })); // lashes, naturally
    }
    // four buttons, one song
    for (let i = 0; i < 5; i++) if (i !== 2) p.push(E(i === 4 ? R.tack : R.key, x0 + 7 + i * 5.8, -43.2, 1.9, 1.8, { g: 'ss' + i, up: 0.12 - i * 0.03 }));
    // coin slot nose, a brass wedge that sticks out
    const nx = cx - 1.6;
    p.push(P(R.brass, [[nx - 2.6, -53], [nx + 2.4, -53], [nx + 4.2, -41], [nx - 4.6, -41]], 0.6, { g: 'no', tex: (x) => -(x - nx) * 0.06 }), P(R.brass, [[nx - 4.6, -41], [nx + 4.2, -41], [nx + 3, -38.8], [nx - 3.6, -38.8]], 0.2, { g: 'no' }), D(INK, nx - 0.4, -47, 0.95, 3.8), D('#fcec98', nx - 1.7, -47.4, 0.5, 3), D(INK, nx - 2.2, -40.4, 0.8, 0.6), D(INK, nx + 1.8, -40.4, 0.8, 0.6));
    // upper teeth, then the lip
    for (let i = 0; i < 6; i++) p.push(tooth(x0 + 4.4 + i * 5.9, -36.4, 2.5, (l ? 7 : 5) + (i === 0 || i === 5 ? 1.4 : 0) - (i === 2 ? 2.4 : 0), 'ut' + i, -i * 0.05));
    p.push(C(R.chrome, x1 + 0.4, -37, 1.7, HX, -39.4, 1.4, { g: 'ul', up: -0.2 }), C(R.chrome, x0 - 0.8, -37, 2.2, x1 + 0.4, -37, 2.2, { g: 'ul' }), C(R.chrome, x0 - 0.8, -37, 1.4, x0 - 2.4, -39.6, 0.9, { g: 'ul' })); // the sneer
    // chrome pompadour, combed
    const w = k * 0.5 - l * 1.5 + h * 3;
    const wave = [[10, -71], [5, -77.4], [-3 + w * 0.3, -81], [-13 + w * 0.7, -81.6], [-21 + w, -78], [-23.6 + w, -73]], thick = [3, 4.6, 5.8, 5.4, 4, 2.4];
    for (let i = 0; i < 5; i++) p.push(C(R.chrome, ...wave[i], thick[i], ...wave[i + 1], thick[i + 1], { g: 'p2', up: -0.02 }));
    p.push(C(R.chrome, -23.6 + w, -73, 2.4, -20.6 + w, -71.6, 1.2, { g: 'p2' }));
    for (const [d, up] of [[-2.6, 0.42], [-0.2, -0.5], [2.4, -0.55]]) p.push(...path(R.chrome, wave.slice(0, 5).map(([x, y], i) => [x + d * [-0.8, -0.7, -0.1, 0.2, 0.6][i], y + d * [0.4, 0.7, 1, 1, 0.7][i]]), 0.62, 0.55, { g: 'p2', soft: 1, up })); // comb lines
    p.push(C(R.tack, 5.6, -80.6, 1.6, 12, -74.6, 1.6, { g: 'cm', up: 0.05 })); for (let i = 0; i < 3; i++) p.push(C(R.tack, 5.8 + i * 2.5, -79 + i * 2.3, 0.85, 3 + i * 2.5, -76 + i * 2.3, 0.7, { g: 'cm', up: -0.1 })); // the comb never leaves
    o.push(...lid(p));
    if (h) { // small change and bad wiring
      const j = t * 3; for (const [i, x, y] of [[0, -29, -36], [1, -34, -27], [2, -27, -19]]) o.push(E(R.brass, x - j, y + j * (1 + i), 3, 2.6 - i * 0.7, { a: 0.4 * i, g: 'co' + i }), D('#94681a', x - j, y + j * (1 + i), 1.1, 0.9));
      const q = []; for (let i = 0; i < 9; i++) q.push([x1 + sd - 1 + i * 1.3, -30 - i * 1.5 + (i % 2 ? 2.2 : -2.2)]); o.push(...path(R.chrome, q, 0.85, 0.85, { g: 'sg' }));
      for (const [x, y] of [[24, -62], [28, -66], [25, -69]]) o.push(D('#fffbe0', x, y, 0.9), D('#ffc84c', x + 1.6, y + 1.4, 0.7));
    }
    if (l) return xf(o, { px: -17, a: -0.09, dx: -2 });
    if (h) return xf(o, { px: 20, a: 0.12, dx: 1 });
    if (u) return xf(o, { px: 20, a: 0.13, dx: 3, sx: 1 + beat * 0.04, sy: 0.96 });
    if (z) return xf(o, { px: 0, sy: 0.96, sx: 1.02 });
    return o;
  },

  tabbytab(t, act, blink) { // a cat made of everything you still owe
    const z = act === 'sleep', l = hitting(act), h = act === 'hurt' ? 1 : 0, b = S(t * PI2) * 0.6, w = S(t * PI2) * 1.4, w2 = S(t * PI2 + 1.2) * 1.6, o = [];
    const cr = crump(3, 5, 0.52), cb = crump(8, 5.6, 0.6);
    const ring = (x, y, r, a0, a1, rr = 0.75, n = 9) => path(R.coffee, Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Co(a) * r, y + S(a) * r]; }), rr, rr, { soft: 1, up: -0.05 });
    // the tail: a till roll, printed all the way down, torn off at the end
    const tail = (q, w0 = 5, w1 = 5.4) => {
      const s = strip(R.slip, q, w0, w1), r = [...s.parts], n = q.length - 1, L = s.L[n], T = s.T[n], dx = q[n][0] - q[n - 1][0], dy = q[n][1] - q[n - 1][1], m = Math.hypot(dx, dy) || 1, ux = dx / m * 2.4, uy = dy / m * 2.4, at = (f, k) => [L[0] + (T[0] - L[0]) * f + ux * k, L[1] + (T[1] - L[1]) * f + uy * k];
      r.push(P(R.slip, [at(0, -0.3), at(0.17, 1), at(0.34, 0), at(0.5, 1), at(0.67, 0), at(0.84, 1), at(1, -0.3)], 0.6, { g: 'st' }));
      for (let i = 0; i < n; i++) { const mid = (A, f) => [A[i][0] + (A[i + 1][0] - A[i][0]) * f, A[i][1] + (A[i + 1][1] - A[i][1]) * f]; for (const f of [0.25, 0.75]) { const a = mid(s.L, f), c = mid(s.T, f), e = 0.22, g = (i + (f > 0.5)) % 3 ? 0.76 : 0.5; r.push(C(i === n - 1 && f > 0.5 ? R.tack : R.slipd, a[0] + (c[0] - a[0]) * e, a[1] + (c[1] - a[1]) * e, 0.5, a[0] + (c[0] - a[0]) * g, a[1] + (c[1] - a[1]) * g, 0.5, { soft: 1, glow: 1, up: i === n - 1 && f > 0.5 ? 0.1 : -0.42, g: 'st' })); } }
      return r;
    };
    const ear = (x, y, d, g, far) => [P(R.slip, [[x - 4, y + 3], [x + d * 2.4, y - 9], [x + 4.4, y + 2.6]], far ? 0.42 : 0.66, { g: 'e' + g }), P(R.slipd, [[x - 1.8, y + 2], [x + d * 2, y - 5.6], [x + 2.4, y + 1.8]], 0.3, { g: 'e' + g })];
    const tack = (x, y) => [C(R.steel, x + 4, y + 0.6, 0.6, x + 7.4, y + 1.6, 0.5, { g: 'tk' }), E(R.tack, x - 0.4, y, 1.1, 2.4, { a: 0.3, g: 'tk1' }), E(R.tack, x - 2.4, y - 0.7, 1.7, 1.5, { g: 'tk2', up: 0.08 })];
    const head = (hx, hy) => {
      const q = [];
      const eb = h ? 3 : 0;
      q.push(...ear(hx + 4.6 + eb, hy - 5.6 + eb * 0.6, h ? 2 : 0.6, 1, true));
      q.push(E(R.slip, hx, hy, 9, 7.4, { g: 'hd', tex: cr, up: 0.02 }), P(R.slip, [[hx - 8.4, hy + 1], [hx - 10.6, hy + 4.6], [hx - 5, hy + 5]], 0.5, { g: 'hd' }), P(R.slip, [[hx + 8, hy], [hx + 10.6, hy + 4.4], [hx + 5, hy + 5]], 0.35, { g: 'hd' })); // cheek tufts are torn corners
      q.push(...ear(hx - 5 + eb, hy - 5.4 + eb * 0.5, h ? 2 : -0.8, 2, false));
      q.push(...tack(hx - 6.8 + eb * 2.1, hy - 8.4 + eb * 0.3));
      // tabby marks on the brow and cheek
      for (const [x, y, x2, y2] of [[-4.6, -5.6, -3.8, -3.4], [-1.6, -6.6, -1.4, -3.2], [1.6, -5.8, 1, -3.4]]) q.push(C(R.coffee, hx + x, hy + y, 0.85, hx + x2, hy + y2, 0.6, { soft: 1 }));
      q.push(...ring(hx + 11, hy + 1, 5, 2.4, 3.8, 0.75, 4));
      const ex = hx - 5, e2 = hx + 2.4, ey = hy - 0.4;
      if (h) q.push(...wince(ex, ey, 2, 1), ...wince(e2, ey, 2, -1));
      else if (blink || z) q.push(C(R.slipd, ex - 2, ey + 0.4, 0.55, ex, ey + 1.2, 0.6, { up: -0.6, soft: 1, glow: 1 }), C(R.slipd, ex, ey + 1.2, 0.6, ex + 2, ey + 0.4, 0.55, { up: -0.6, soft: 1, glow: 1 }), C(R.slipd, e2 - 2, ey + 0.4, 0.55, e2, ey + 1.2, 0.6, { up: -0.6, soft: 1, glow: 1 }), C(R.slipd, e2, ey + 1.2, 0.6, e2 + 2, ey + 0.4, 0.55, { up: -0.6, soft: 1, glow: 1 }));
      else for (const [x, d] of [[ex, 1], [e2, -1]]) q.push(D(INK, x, ey, 2.9, 2.7, { a: 0.25 * d }), D('#9ad83c', x, ey + 0.1, 2.2, 2, { a: 0.25 * d }), D('#e0f890', x - 0.2, ey + 1, 1.5, 0.8), D(INK, x - 0.5, ey + 0.1, l ? 0.6 : 0.85, 1.9), D(WHITE, x - 1.3, ey - 0.8, 0.55), C(R.slip, x - 3 * d, ey - 3 + (d > 0 ? 0 : 0), 0.8, x + 2.6 * d, ey - 1.5, 0.8, { up: -0.2, soft: 1 }));
      q.push(D('#dc5c5c', hx - 2.4, hy + 2.4, 1.2, 0.8));
      if (l) q.push(D('#5a1420', hx - 2.6, hy + 5.2, 2.8, 2), P(R.slip, [[hx - 4.8, hy + 3.4], [hx - 3.4, hy + 3.4], [hx - 4, hy + 6]], 0.95), P(R.slip, [[hx - 1.6, hy + 3.4], [hx - 0.2, hy + 3.4], [hx - 0.8, hy + 6]], 0.95));
      else if (h) q.push(D('#5a1420', hx - 2.4, hy + 4.8, 1.6, 1.3));
      else q.push(D(INK, hx - 3.6, hy + 4.2, 1.3, 0.5), D(INK, hx - 1.2, hy + 4.2, 1.3, 0.5), D(INK, hx + 0.4, hy + 3.4, 0.6, 0.5));
      return q;
    };
    const leg = (r, x, y, x2, y2, g, up = 0) => [C(r, x, y, 2.7, x2, y2 - 1.6, 2, { g, tex: cr, up }), E(r, x2 - 1, y2 - 1.4, 2.8, 1.7, { g, up: up + 0.05 })];
    if (z) { // screwed up in a ball, as if someone had thrown it at a bin
      o.push(E(R.slip, 3, -8.6 + b * 0.4, 13, 9 + b * 0.3, { g: 'bd', tex: cb }));
      for (const [x, y, x2, y2] of [[6, -17, 10, -20], [13, -14, 17, -16]]) o.push(P(R.slip, [[x - 3, y + 3], [x2, y2], [x + 3, y + 3.4]], 0.6, { g: 'bd' }));
      o.push(...ring(8, -10 + b * 0.4, 5, 0, PI2, 0.8, 14), ...ring(0, -14, 4, -0.4, 2.2, 0.75, 6));
      o.push(...head(-8, -8.4 + b * 0.3));
      o.push(...tail([[17, -8], [16, -4], [9, -2.8], [0, -3], [-8, -2.8], [-17, -3 + b * 0.3]], 5, 5));
      return o;
    }
    const tl = h ? [[11, -7], [18, -9], [19, -16], [25, -18], [24, -25], [30, -28]] : l ? [[12, -13], [18, -18], [22, -15], [27, -18], [30, -24], [27, -29]] : [[11, -6], [17, -7.6], [20.6, -13], [19 + w * 0.3, -20], [16 + w * 0.6, -26], [18.4 + w, -31.6], [24 + w * 1.2, -32.4]];
    o.push(...tail(tl));
    if (l) {
      o.push(...leg(R.slipd, 8, -9, 14, 0, 'l1', -0.05), ...leg(R.slipd, -4, -12, -9, -3, 'l2', -0.05));
      o.push(C(R.slip, 8, -11, 7, -6, -15, 6.6, { g: 'bd', tex: cb }), ...ring(7, -12, 4.6, 0, PI2, 0.8, 14), ...ring(-1, -20, 5, 0.6, 2.4, 0.75, 6));
      o.push(...leg(R.slip, 9, -8, 11, 0, 'l3'));
      o.push(...head(-13, -19));
      o.push(C(R.slip, -6, -11, 2.9, -18, -9, 2.6, { g: 'pw', tex: cr }), E(R.slip, -20, -9, 3.6, 3, { g: 'pw', up: 0.06 }));
      for (const [i, d] of [[0, -2.2], [1, 0], [2, 2.2]]) o.push(...path(R.steel, [[-22, -9 + d], [-26, -9.6 + d * 1.3], [-27, -7.6 + d * 1.3]], 0.75, 0.55, { g: 'cl' + i, up: 0.15 })); // staples for claws
      return o;
    }
    o.push(...leg(R.slipd, 0, -7, -1.6 - h * 3, 0, 'l1', -0.05));
    o.push(C(R.slip, 6.4, -7.4 + b * 0.3, 7.6, -1.4, -13 + b * 0.6, 6, { g: 'bd', tex: cb }));
    o.push(E(R.slip, 7.4, -6 + b * 0.2, 6.4, 5.8, { g: 'hn', tex: cr, up: 0.03 }));
    for (const [x, y, x2, y2] of [[2, -17, 7, -20], [9, -12, 15, -14]]) o.push(P(R.slip, [[x - 2.4, y + 1], [x2, y2 + b * 0.4], [x + 3, y + 4]], 0.66, { g: 'bd' })); // corners that won't lie flat
    o.push(...ring(8, -6.8 + b * 0.2, 3.9, 0, PI2, 0.8, 14), ...ring(5.4, -18 + b * 0.5, 4.4, 0.9, 2.6, 0.75, 5), ...ring(-1, -16 + b * 0.5, 6.4, 0.5, 1.5, 0.75, 5));
    for (const [y, a, c] of [[-10.4, -5.4, -2], [-8.4, -5.2, -3]]) o.push(C(R.slipd, a, y + b * 0.4, 0.5, c, y + 0.3 + b * 0.4, 0.5, { soft: 1, glow: 1, up: -0.4 }));
    o.push(E(R.slip, 5, -1.5, 4.6, 1.8, { g: 'ff', up: 0.04 }), ...leg(R.slip, -4, -9 + b * 0.3, -6 - h * 4, 0 - h * 2, 'l2'));
    o.push(...head(-7 + h * 2, -21 + b + h * 2));
    if (h) { for (const [x, y, a] of [[-19, -31, 0.4], [-22, -18, -0.5], [6, -39, 0.9]]) { const c = Co(a + t * 4) * 2.4, s = S(a + t * 4) * 2.4; o.push(P(R.slip, [[x + c, y + s], [x - s, y + c], [x - c, y - s], [x + s, y - c]], 0.75), D('#72707e', x, y, 1, 0.45)); } return xf(o, { px: 8, a: 0.16, sy: 0.94, dx: 1, dy: -1 }); }
    return o;
  },

  kombuchimp(t, act, blink) { // has done its own research
    const z = act === 'sleep', l = hitting(act), h = act === 'hurt' ? 1 : 0, b = S(t * PI2) * 0.6, k = S(t * PI2 + 0.9), k2 = S(t * PI2 + 2.2), o = [];
    const Y = -4 + (z ? 2.6 : b * 0.4), T = Y - 25, sl = h ? 0.34 : l ? -0.2 : k * 0.05; // jar floor, jar shoulder, slosh
    // a jar outline with round corners
    const jar = (i, top, bot, c = 4) => { const w = 12 - i; return [[-w + c * 0.3, top + c * 0.3], [-w + c, top], [w - c, top], [w - c * 0.3, top + c * 0.3], [w, top + c], [w, bot - c], [w - c * 0.3, bot - c * 0.3], [w - c, bot], [-w + c, bot], [-w + c * 0.3, bot - c * 0.3], [-w, bot - c], [-w, top + c]]; };
    const hand = (x, y, g, r = R.rub, s = 1) => [E(r, x, y, 3.4 * s, 2.9 * s, { g, up: 0.05 })];
    const arm = (q, g, r = R.rub, r0 = 2.1, r1 = 1.9) => path(r, q, r0, r1, { g });
    // far arm
    const fa = h ? [[10, Y - 13], [19, Y - 16], [22, Y - 25], [20, Y - 33]] : l ? [[10, Y - 12], [19, Y - 10], [21, -5], [18, -2.6]] : z ? [[10, Y - 9], [17, Y - 5], [22, -3], [26, -2.6]] : [[10, Y - 13], [18, Y - 14 + b * 0.4], [21.4, Y - 7], [19.6, -3]];
    const fh = fa[fa.length - 1];
    o.push(...arm(fa, 'a1', R.rubd));
    if (h) for (const a of [-2.2, -1.57, -0.9]) o.push(C(R.rubd, fh[0], fh[1], 1.6, fh[0] + Co(a) * 5, fh[1] + S(a) * 5, 1, { g: 'a1h' })); else { o.push(...hand(fh[0], fh[1], 'a1h', R.rubd)); for (const d of [-2, 0, 2]) o.push(E(R.rubd, fh[0] + d - 0.6, fh[1] + 1.8, 1.2, 1, { g: 'a1f' + d, up: 0.06 })); }
    // ears and feet
    for (const [x, r] of [[13, R.rubd], [-13, R.rub]]) o.push(E(r, x, Y - 18, 3.8, 4.2, { g: 'er' + x }), E(R.scoby, x + (x > 0 ? 0.4 : -0.4), Y - 17.8, 2, 2.5, { g: 'er' + x, soft: 1, up: x > 0 ? -0.2 : -0.05 }));
    o.push(C(R.rubd, 5, Y - 1, 2.4, 6, -2, 2.2), E(R.rubd, 5.4, -1.6, 4.2, 1.9), C(R.rub, -5, Y - 1, 2.5, -6, -2, 2.3), E(R.rub, -7, -1.6, 4.4, 1.9));
    const p = [];
    // glass, then the brew inside it
    p.push(P(R.jar, jar(0, T, Y), 0.5, { g: 'gl', tex: x => -x * 0.024 }));
    const lv = T + 6; // where the brew stops
    p.push(P(R.brew, jar(1.5, lv - 1, Y - 1.3, 3).map(([x, y], i) => i < 4 || i > 10 ? [x, Math.min(Y - 6, lv + x * sl)] : [x, y]), 0.52, { g: 'gl', soft: 1, tex: (x, y) => { const q = noise(x * 0.17 + 30 + k * 0.12, y * 0.22 + 40, 7); return (q - 0.5) * 0.62 - x * 0.016 - Math.max(0, y - (Y - 6)) * 0.035; } }));
    // the culture: a pale pancake that floats on top and strings hanging off it
    for (const [x, n] of [[-6, 4], [1, 3], [6, 5]]) p.push(C(R.scoby, x, lv + 2 + x * sl, 0.9, x + k2, lv + 2 + n + x * sl, 0.5, { g: 'gl', soft: 1, up: -0.1 }));
    p.push(E(R.scoby, 0, lv + 0.6, 9.6, 1.9, { g: 'gl', soft: 1, a: Math.atan(sl), up: 0.1 }));
    // muzzle: a cloud that settled into a mouth
    p.push(E(R.brew, -2.4, Y - 6.8, 7.4, 4.8, { g: 'gl', soft: 1, up: 0.4 }));
    if (l) p.push(D('#4a1408', -3, Y - 6.4, 4, 2.8), D('#f4c870', -3, Y - 4.6, 2.4, 0.9)); else if (h) p.push(D('#4a1408', -3, Y - 6, 2, 2.2)); else if (z) p.push(D('#7a3a10', -3, Y - 6, 1.6, 0.9)); else p.push(D('#5a240c', -3.6, Y - 6 + k * 0.2, 2.8, 0.6), D('#5a240c', 0, Y - 6.9 + k * 0.2, 1.4, 0.6));
    for (const d of [-1.4, 1]) p.push(D('#9c5418', -3 + d, Y - 9.6, 0.5));
    // one eye, adrift
    const ex = -2.4 + (h ? 3 : l ? -2 : k * 1), ey = Y - 14.4 + (z ? 1 : k2 * 0.7);
    if (blink || z) p.push(E(R.scoby, ex, ey, 4.5, 4.2, { g: 'gl', up: 0.05 }), ...path(R.rubd, [[ex - 3.8, ey], [ex - 1.6, ey + 1.7], [ex + 1.6, ey + 1.7], [ex + 3.8, ey]], 0.65, 0.65, { g: 'gl', soft: 1, up: -0.35 }));
    else p.push(D('#7a3a10', ex, ey, 5.3, 5.1), E(R.face, ex, ey, 4.6, 4.4, { glow: 1, up: 0.1, soft: 1 }), D('#2c7c58', ex - 1.2, ey + 0.3, h ? 1.4 : 2.6, h ? 1.4 : 2.7), D('#6cd48c', ex - 1.2, ey + 1.2, h ? 0.8 : 1.6, h ? 0.5 : 1.2), D(INK, ex - 1.3, ey + 0.3, h ? 0.7 : 1.3, h ? 0.7 : 1.5), D(WHITE, ex - 2.3, ey - 1, 0.9));
    if (!z) p.push(C(R.rubd, ex - 4.6, ey - 5.4 + (l ? 0.4 : -0.4), 1, ex + 4, ey - (l ? 5 : 7.4) - k * 0.3, 1, { g: 'gl', up: -0.12, soft: 1 })); // the eyebrow of a free thinker
    for (const [x, q] of [[7.6, 0], [5.6, 0.45], [8.6, 0.7]]) { const f = (t + q) % 1; p.push(D('#fee8ac', x + S(f * 7) * 0.6, Y - 3 - f * 14, 0.9)); }
    // shine on the glass
    p.push(C(R.jar, -9.6, T + 5, 0.75, -9.6, Y - 9, 0.75, { g: 'gl', soft: 1, up: 0.5 }), D(WHITE, -9.6, Y - 6, 0.7, 0.9), C(R.jar, 10, T + 7, 0.5, 10, Y - 5, 0.5, { g: 'gl', soft: 1, up: 0.05 }));
    if (h) for (const q of [[[4, Y - 22], [6.4, Y - 18], [4.4, Y - 15], [8, Y - 11]], [[6.4, Y - 18], [10.4, Y - 17]]]) p.push(...path(R.jar, q, 0.55, 0.5, { g: 'gl', soft: 1, up: 0.6 }));
    // neck and cloth lid
    const hat = [], hy = T - 1, tl = x => x * 0.0;
    hat.push(P(R.cloth, [[-11.4, hy + 1], [-14.4, hy + 5 + k * 0.4], [-10, hy + 4], [-7.6, hy + 7], [-3.6, hy + 4.4], [0, hy + 7.4], [4, hy + 4.4], [7.6, hy + 6.8], [10.4, hy + 4], [14.4, hy + 4.4 - k * 0.4], [11.4, hy + 1]], 0.6, { g: 'sk', tex: (x, y) => ((Math.floor((x + 60) / 3) % 2) + (Math.floor((y - hy + 60) / 3) % 2)) * -0.24 + 0.16 - x * 0.008 + tl(x) }));
    hat.push(E(R.cloth, 0, hy - 1.4, 11.8, 6.4, { cut: hy + 1, g: 'hp', tex: (x, y) => ((Math.floor((x + 60) / 3) % 2) + (Math.floor((y - hy + 60) / 3) % 2)) * -0.24 + 0.2 }));
    hat.push(C(R.twine, -11.4, hy + 0.8, 1.05, 11.4, hy + 0.8, 1.05, { g: 'tw', tex: (x, y, i) => i & 1 ? 0.12 : -0.12 }));
    for (const [x, y] of [[-10.6, hy - 2.6], [-11.4, hy + 4.6]]) hat.push(...path(R.twine, [[-6.4, hy + 0.8], [x, y], [x + 3.4, y + (y < hy ? -0.6 : 1.6)]], 0.8, 0.7, { g: 'bw' + y }));
    hat.push(E(R.twine, -6.4, hy + 0.8, 1.5, 1.4));
    if (h || l) { for (const [x, y, r] of [[-7, 0, 2.4], [-2, -1.4, 3], [4, -1, 2.8], [8, 0.4, 2]]) p.push(E(R.sud, x, T - 1 + y, r, r * 0.8, { g: 'fo' })); } // it was under pressure
    p.push(...xf(hat, h ? { px: 10, py: hy, a: 0.34, dx: 2, dy: -3 } : l ? { px: 8, py: hy, a: 0.14, dy: -2 } : z ? { px: 0, py: hy, a: -0.2, dx: -1, dy: 0.6 } : { dy: k * 0.15 }));
    o.push(...p);
    // near arm: lecturing, slapping, flailing or done for the day
    const na = l ? [[-10, Y - 12], [-20, Y - 16], [-30, Y - 14]] : h ? [[-10, Y - 12], [-19, Y - 13], [-24, Y - 21], [-23, Y - 28]] : z ? [[-10, Y - 9], [-15, Y - 5], [-19, -2.8], [-23, -2.4]] : [[-10, Y - 12], [-17, Y - 7.4], [-22, Y - 12 + b * 0.4], [-21.4, Y - 19 + b]];
    const [mx, my] = na[na.length - 1];
    o.push(...arm(na, 'a2', R.rub, 2.2, 2.2));
    if (l) { o.push(E(R.rub, mx - 3, my, 5, 4.6, { g: 'pm', up: 0.06 }), E(R.scoby, mx - 3.8, my + 0.4, 2.8, 2.7, { soft: 1, g: 'pm', up: -0.05 })); for (const [i, a] of [[0, 2.2], [1, 2.75], [2, 3.3], [3, 3.9]]) o.push(C(R.rub, mx - 3 + Co(a) * 4, my + S(a) * 4 * -1, 1.6, mx - 3 + Co(a) * 8.4, my - S(a) * 8.4, 1.3, { g: 'fg' + i })); for (const [x, y] of [[-14, -9], [-16, 7], [-17, -1]]) o.push(E(R.brew, mx + x, my + y, 1.3, 1.1, { up: 0.2 })); }
    else if (h) for (const a of [-2.3, -1.6, -0.9]) o.push(C(R.rub, mx, my, 1.8, mx + Co(a) * 5, my + S(a) * 5, 1.1, { g: 'a2h' }));
    else { o.push(...hand(mx, my, 'a2h')); if (z) for (const d of [-2, 0, 2]) o.push(E(R.rub, mx + d - 1, my + 1.4, 1.3, 1, { g: 'a2f' + d, up: 0.08 })); else o.push(C(R.rub, mx - 1.6, my - 1.4, 1.4, mx - 5.6 + k * 0.9, my - 7, 1.1, { g: 'pt', up: 0.08 }), C(R.rub, mx + 1.4, my - 1.4, 1.2, mx + 5, my - 3, 1.1, { g: 'th', up: 0.08 }), D('#5e2e5c', mx - 0.6, my + 0.4, 0.5, 1.2)); }
    if (h) { const f = t * 4; for (const [x, y, r] of [[-11, T - 5 - f, 2], [-16, T - 1 + f, 1.5], [-8, T - 11 - f, 1.4]]) o.push(E(R.brew, x - f, y, r, r * 1.1, { up: 0.12 })); return xf(o, { px: 6, a: 0.17, dx: 0 }); }
    if (l) return xf(o, { px: -4, a: -0.12, dx: -1 });
    return o;
  },

  soapossum(t, act, blink) { // smells wonderful, plays dead, owes you a thank you note
    const z = act === 'sleep', l = hitting(act), h = act === 'hurt' ? 1 : 0, b = S(t * PI2) * 0.6, w = S(t * PI2) * 1.2, w2 = S(t * PI2 + 1) * 1.2, o = [];
    const fz = (x, y) => (noise(x * 0.9 + 50, y * 0.5 + 50, 3) - 0.5) * 0.34;
    // one lavender stalk from x, y along an angle
    const lav = (x, y, a, L, g, sw = 0) => {
      const q = [], at = f => { const n = a + sw * 0.07 * f; return [x + Co(n) * L * f, y + S(n) * L * f]; }, m = at(0.5), e = at(1);
      q.push(C(R.stem, x, y, 0.8, m[0], m[1], 0.7, { g: 's' + g }), C(R.stem, x + Co(a) * L * 0.2, y + S(a) * L * 0.2, 0.9, x + Co(a + 0.8) * L * 0.42, y + S(a + 0.8) * L * 0.42, 0.5, { g: 'sl' + g, up: 0.1 }));
      for (let i = 0; i < 4; i++) { const c = at(0.44 + i * 0.19), r = 2.3 - i * 0.36; q.push(E(R.lav, c[0] - S(a) * r * 0.6, c[1] + Co(a) * r * 0.6, r * 0.8, r * 0.8, { g: 'f' + g + i, up: -0.1 }), E(R.lav, c[0] + S(a) * r * 0.6, c[1] - Co(a) * r * 0.6, r * 0.8, r * 0.8, { g: 'f' + g + i, up: 0.12 })); }
      q.push(E(R.lav, e[0], e[1], 1, 1, { g: 'f' + g + 3, up: 0.25 }));
      return q;
    };
    const sud = (x, y, r) => [E(R.sud, x, y, r, r, { up: 0.02 }), ...(r > 1.5 ? [D(WHITE, x - r * 0.35, y - r * 0.4, 0.6)] : [])];
    // the soap: a rounded bar with a worn oval pressed in it
    const bar = (cx, cy, wd, ht, a) => xf([P(R.soap, [[-wd, -ht + 2.4], [-wd + 2.4, -ht], [wd - 2.4, -ht], [wd, -ht + 2.4], [wd, ht - 2.4], [wd - 2.4, ht], [-wd + 2.4, ht], [-wd, ht - 2.4]], 0.66, { g: 'sp', tex: (x, y) => -x * 0.018 - y * 0.03 }), E(R.soap, 0.2, 0.3, wd * 0.62, ht * 0.56, { soft: 1, up: -0.28, g: 'sp' }), E(R.soap, 0.6, 0.8, wd * 0.5, ht * 0.44, { soft: 1, up: -0.05, g: 'sp' }), C(R.soap, -wd + 1.4, -ht + 2.4, 0.6, -wd + 1.4, ht - 3.4, 0.6, { soft: 1, up: 0.5, g: 'sp' })], { px: 0, py: 0, a, dx: cx, dy: cy });
    // head pointing left, built around 0,0 and then placed
    const head = (hx, hy, a, dead) => {
      const q = [E(R.ear, 5.4, -5.4, 3.2, 3.6, { a: 0.3, g: 'e1' }), E(R.pink, 5.8, -6.6, 1.6, 1.3, { g: 'e1', soft: 1, up: -0.1 })];
      q.push(E(R.fur, 2.4, 0, 6.8, 6.2, { g: 'hd', tex: fz }), E(R.face, -1.4, 0.8, 6.2, 5.4, { g: 'hd', soft: 1 }), C(R.face, -4, 1.4, 4, -11.4, 3.4, 1.7, { g: 'hd', soft: 1 }));
      q.push(E(R.ear, 0.6, -7, 3.4, 3.6, { a: -0.2, g: 'e2' }), E(R.pink, 0, -8.2, 1.9, 1.5, { g: 'e2', soft: 1 }), D('#fcd2c6', -0.6, -9, 0.7, 0.5));
      if (l) q.push(P(R.gullet, [[-12, 4], [-2, 4], [-3, 10], [-10, 11.4]], 0.6, { g: 'mo' }), C(R.face, -2, 8.6, 1.9, -9.6, 11, 1.3, { g: 'jw' }), E(R.pink, -6, 8.2, 2.6, 1.1, { a: -0.3, soft: 1 }));
      if (l) { q.push(C(R.face, -4, 1.4, 3.6, -11.6, 2.8, 1.8, { g: 'hd2' })); for (const x of [-11.4, -9, -6.6, -4.2]) q.push(P(R.key, [[x - 1, 3.8], [x + 1, 3.8], [x, 6.6 + (x < -11 ? 1 : 0)]], 0.95, { g: 't' + x })); }
      q.push(E(R.pink, -12.6, 2.8, 1.8, 1.5, { up: 0.12 }), D(WHITE, -13.2, 2.2, 0.5));
      // eyes in dark patches
      if (dead !== 'x') q.push(E(R.fur, -3.8, -0.6, 2.9, 2.7, { soft: 1, up: -0.12, a: 0.3 }), E(R.fur, 2, -0.4, 2.8, 2.9, { soft: 1, up: -0.12 }));
      if (dead === 'x') for (const x of [-3.8, 2]) q.push(C(R.ear, x - 1.6, -2.2, 0.6, x + 1.6, 1, 0.6, { soft: 1, glow: 1, up: -0.6 }), C(R.ear, x + 1.6, -2.2, 0.6, x - 1.6, 1, 0.6, { soft: 1, glow: 1, up: -0.6 }));
      else if (dead === 'peek' || (dead && t > 0.5 && t < 0.8)) q.push(D('#efe8da', 2, 0, 1.7, 0.45), D(WHITE, -3.8, -0.4, 1.7, 1.2), D(INK, -3.4, -0.4, 0.9, 1.1));
      else if (dead || blink) q.push(D('#efe8da', -3.8, 0, 1.7, 0.45), D('#efe8da', 2, 0, 1.7, 0.45));
      else for (const x of [-3.9, 1.9]) q.push(D(INK, x, -0.4, 2, 2.2), D('#8a5ad0', x + 0.1, 0.7, 1.2, 0.8), D(WHITE, x - 0.7, -1.2, 0.95));
      if (dead) q.push(C(R.pink, -8.6, 4.4, 1.5, -10, 8.6, 1.5, { g: 'tg', up: 0.1 }), D('#8c4450', -9.2, 5.8, 0.4, 1.4)); else if (!l) q.push(D('#8a7c7c', -8.6, 5, 2.6, 0.5), D('#8a7c7c', -5.6, 4.6, 0.8, 0.5), D(WHITE, -9.6, 5.9, 0.6, 0.7));
      return xf(q, { px: 0, py: 0, a, dx: hx, dy: hy });
    };
    const paw = (x, y, x2, y2, g, r = R.fur, up = 0) => { const a = Math.atan2(y2 - y, x2 - x); return [C(r, x, y, 2.4, x2, y2, 1.7, { g, up }), ...[-0.7, 0, 0.7].map(d => C(R.pink, x2, y2, 1.1, x2 + Co(a + d) * 2.8, y2 + S(a + d) * 2.8, 0.7, { g: g + 'p', up }))]; };
    if (h || z) { // flat on its back, soap to the sky. An award-winning performance.
      const J = h ? -3 - S(t * Math.PI) * 2 : 0, f = h ? 1 : 0, br = z ? b * 0.25 : 0;
      o.push(...path(R.pink, h ? [[15, -6 + J], [21, -9 + J], [25, -15 + J], [23, -20 + J]] : [[15, -4], [21, -2], [26, -1.8], [30, -2.6]], 1.9, 0.9, { g: 'tl' }));
      for (const [i, x, a] of [[0, 12, 0.5], [1, 6, 0.95], [2, -1, 2.3]]) o.push(...lav(x, -5 + J, h ? a : a * 0.35 + (i === 2 ? 2 : 0), h ? 12 : 11, 'u' + i));
      o.push(...paw(12, -10 + J, 14 + f * 3, -19 + J + br, 'q1', R.furd), ...paw(-1, -11 + J, 1 - f * 2, -20 + J + br, 'q2', R.furd));
      o.push(C(R.fur, 11, -7.4 + J, 7, -2, -7.4 + J, 6.4, { g: 'bd', tex: fz }));
      o.push(...bar(5, -12.6 + J + br, 8, 4.4, 0.03));
      o.push(...paw(9, -9 + J, 8 + f * 2, -20.4 + J + br, 'q3'), ...paw(-4, -10 + J, -5 - f * 3, -19 + J + br, 'q4'));
      o.push(...head(-11, -6.6 + J, h ? 0.42 : 0.12, h ? 'x' : t > 0.5 && t < 0.8 ? 'peek' : 'z'));
      if (h) { const j = t * 4; for (const [x, y, r] of [[-20, -22, 2.4], [-14, -28, 1.6], [18, -26, 2], [3, -31, 1.4]]) o.push(...sud(x + (x < 0 ? -j : j), y - j, r)); for (const [x, y] of [[-7, -27], [12, -31], [22, -28]]) o.push(E(R.lav, x, y + j, 1.2, 0.9)); }
      else o.push(...lav(-3, -16.6 + br, 0.04, 11, 'bq'), ...sud(17, -1.8, 1.8), ...sud(-22, -1.5, 1.5)); // it even brought its own flowers
      return o;
    }
    const X = l ? -4 : 0;
    // tail first, bald and pink
    o.push(...path(R.pink, [[10 + X, -4], [17 + X * 0.5, -2.6], [22, -5], [23 + w * 0.4, -11], [19 + w * 0.6, -14], [16.6 + w * 0.6, -11.4]], 2, 0.9, { g: 'tl' }));
    // a hedge of lavender from neck to tail
    const back = l ? [[-1, -25, -1.35], [4, -21, -0.95], [8, -17, -0.7], [11, -12, -0.4]] : [[1, -22, -1.4], [6, -18, -1.02], [10, -13, -0.68], [12, -8, -0.36]];
    back.forEach(([x, y, a], i) => o.push(...lav(x + X, y + b * (1 - i * 0.25), a, [15, 16, 15, 12][i], 'b' + i, (i % 2 ? w : w2) * 1.2)));
    o.push(...paw(3 + X, -5, 1 + X - l * 2, -1.8, 'l1', R.furd));
    o.push(C(R.fur, 5 + X, -8 + b * 0.3, 7.8, 0 + X - l * 3, -16 + b * 0.6, 6, { g: 'bd', tex: fz }));
    o.push(...bar(-4.6 + X - l * 2, -8.8 + b * 0.4, 6.4, 7, l ? 0.35 : 0.16));
    o.push(E(R.fur, 8 + X, -4.6, 5, 4.6, { g: 'th', tex: fz, up: 0.03 }), E(R.pink, 3.4 + X, -1.4, 3.6, 1.5, { up: 0.04 })); for (const x of [0.6, 2.6]) o.push(D('#a8505c', x + X, -1.2, 0.45, 0.9));
    for (const [x, y, r] of [[-9.4, -2, 2], [-12.6, -1.3, 1.3], [-6.4, -1.4, 1.4]]) o.push(...sud(x + X, y, r));
    if (l) {
      o.push(...head(-12, -21, 0.06, 0));
      o.push(...paw(-4, -14, -14, -9, 'a1'), ...paw(-1, -13, -10, -5, 'a2'));
      for (const [x, y, r] of [[-29, -20, 3], [-34, -15, 2.1], [-33, -24, 1.7], [-28, -12, 1.5], [-39, -19, 1.3]]) o.push(...sud(x, y - w * 0.6, r));
    } else {
      o.push(...head(-5, -22 + b, 0.02, 0));
      o.push(...paw(2, -16 + b * 0.5, -6.6, -14.6 + b * 0.5, 'a1'));
    }
    return o;
  },

  gutterpup(t, act, blink) { // good boy, wrong shoe
    const z = act === 'sleep', l = hitting(act), h = act === 'hurt' ? 1 : 0, b = S(t * PI2) * 0.6, w = S(t * PI2 * 2) * 1.6, k = S(t * PI2 + 1), o = [];
    const wet = (x, y) => (noise(x * 0.8 + 50, y * 0.35 + 50, 4) - 0.5) * 0.34;
    // a red lace-up, toe to the left, built around 0,0
    const shoe = (x, y, a, s = 1) => xf([
      P(R.sole, [[-9.4, 2.2], [8, 2.2], [8, 4.8], [-8.6, 4.8]], 0.7, { g: 'so', tex: (q, r) => r > 3.6 ? -0.3 : 0 }), E(R.shoe, -5, 0.6, 4.8, 3.3, { g: 'up', cut: 9 }), P(R.shoe, [[-5, -2.6], [0, -5], [1.6, -6], [7.4, -5.6], [8, 2.6], [-6, 2.6]], 0.52, { g: 'up', tex: (q, r) => -r * 0.05 - q * 0.02 }),
      P(R.gullet, [[1.8, -6], [7.4, -5.8], [6.8, -3.6], [2.6, -3.8]], 0.3, { g: 'in' }), C(R.sole, -3.8, -2.4, 0.6, -1.8, -0.2, 0.6, { g: 'l1' }), C(R.sole, -1.4, -3.6, 0.6, 0.6, -1.4, 0.6, { g: 'l2' }), D('#fca27a', -7, -0.6, 1.1, 0.7),
    ], { px: 0, py: 0, a, sx: s, sy: s, dx: x, dy: y });
    const lace = (x, y, n = 1) => path(R.sole, [[x, y], [x - 1.6, y + 3], [x + 0.4 + k * 0.6, y + 6 * n]], 0.6, 0.55, { g: 'lc' });
    // the storm grate it grew up under, worn like a ruff
    const grate = (x, y, rx, ry, a) => { const q = [E(R.iron, 1.8, 0.6, rx, ry, { g: 'gt', up: -0.25 }), E(R.iron, 0, 0, rx, ry, { g: 'gt', tex: (u, v) => (hash(u, v, 5) - 0.5) * 0.3 }), E(R.iron, 0.3, 0.3, rx - 2, ry - 2, { g: 'gt', soft: 1, up: -0.14 })]; for (const d of [-2, -1, 0, 1, 2]) { const u = d * rx * 0.31, hh = (ry - 2.7) * Math.sqrt(Math.max(0, 1 - (u / (rx - 1.6)) ** 2)); q.push(C(R.glass, u, -hh + 0.8, 1.15, u, hh - 0.8, 1.15, { soft: 1, g: 'gt', up: -0.2 })); } q.push(C(R.iron, -rx + 1.6, 0, 1.3, rx - 1.6, 0, 1.3, { g: 'gt', soft: 1, up: 0.06 })); return xf(q, { px: 0, py: 0, a, dx: x, dy: y }); };
    const ear = (x, y, d, g, r, up) => path(r, [[x, y], [x + d * 4, y - 1 - up * 3], [x + d * 6.6, y + 4 - up * 8], [x + d * 6 + k * 0.4, y + 8.4 - up * 11]], 2.6, 2.5, { g });
    const head = (hx, hy, a) => {
      const q = [], up = h ? 1 : l ? 0.5 : 0;
      q.push(...ear(-5.4, -4.4, -0.8, 'e2', R.pupd, up));
      q.push(E(R.pup, 0, 0, 8.6, 7.6, { g: 'hd', tex: wet }));
      q.push(P(R.muz, [[-3.4, -7], [-1, -7.2], [-0.6, 0], [-5, 0]], 0.62, { g: 'hd', soft: 1 }), E(R.muz, -4.6, 3, 5.8, 4, { g: 'mz', up: 0.02 }));
      q.push(...ear(5.2, -4.8, 0.9, 'e1', R.pup, up));
      const ex = -6, e2 = 2.2, ey = -1.4;
      if (h) q.push(...wince(ex, ey, 1.9, 1), ...wince(e2, ey, 2, -1));
      else if (blink || z) q.push(D(INK, ex, ey + 0.8, 1.8, 0.55), D(INK, e2, ey + 0.8, 2, 0.55));
      else q.push(D('#101822', ex, ey, 2.2, 2.6), D('#101822', e2, ey, 2.5, 2.8), D('#e8a838', ex, ey + 0.9, 1.4, 1.1), D('#e8a838', e2, ey + 0.9, 1.6, 1.2), D(INK, ex - 0.2, ey + 0.3, 1, 1.3), D(INK, e2 - 0.2, ey + 0.3, 1.1, 1.4), D(WHITE, ex - 0.8, ey - 1, 0.8), D(WHITE, e2 - 0.8, ey - 1, 0.9));
      if (!z) q.push(E(R.muz, ex + 0.2, ey - 4 + (l ? 1 : 0), 1.3, 0.9, { soft: 1, a: l ? 0.5 : -0.4 }), E(R.muz, e2, ey - 4.2 + (l ? 1 : 0), 1.4, 0.9, { soft: 1, a: l ? -0.5 : 0.4 }));
      q.push(E(R.ear, -8.6, 0.8, 2.3, 1.7, { up: -0.05 }), D('#8a92a0', -9.2, 0.2, 0.7, 0.5));
      q.push(E(R.leaf, 2.6, -7.6, 3.4, 1.7, { a: -0.35, g: 'lf' }), C(R.leaf, 5, -8.4, 0.5, 7.4, -9.8, 0.5, { g: 'lf', up: -0.2 }), C(R.leaf, 0, -6.8, 0.4, 5, -8.4, 0.4, { g: 'lf', soft: 1, up: -0.3 })); // a leaf nobody has told it about
      return xf(q, { px: 0, py: 0, a, dx: hx, dy: hy });
    };
    const leg = (r, x, y, x2, y2, g, up = 0) => [C(r, x, y, 3, x2, y2 - 1.8, 2.3, { g, up, tex: wet }), E(r, x2 - 1, y2 - 1.6, 3.3, 1.9, { g, up: up + 0.08 }), D('#101822', x2 - 2.4, y2 - 0.9, 0.45, 0.8), D('#101822', x2 - 0.4, y2 - 0.9, 0.45, 0.8)];
    const drip = (x, y, f) => D('#86d0d8', x, y + f * 2.6, 0.7, 1);
    if (z) { // asleep on the evidence
      o.push(...path(R.pup, [[13, -5], [19, -3.4], [20, -1.8 - Math.abs(w) * 0.2]], 2.5, 1.4, { g: 'tl' }));
      o.push(C(R.pup, 9, -7.4 + b * 0.4, 7.4, -1, -7 + b * 0.3, 6.6, { g: 'bd', tex: wet }), E(R.pup, 11, -4.4, 5.6, 4.4, { g: 'hn', tex: wet }), E(R.pup, 6, -1.6, 4.4, 1.8, { g: 'pf', up: 0.06 }));
      o.push(...grate(-1.6, -9 + b * 0.3, 10, 9.4, 0.3));
      o.push(...shoe(-15, -4.8, 0));
      o.push(E(R.pup, 0, -1.6, 4, 1.8, { g: 'p2', up: 0.06 }), ...head(-9, -10.4 + b * 0.4, -0.12));
      return o;
    }
    const X = l ? -3 : 0;
    o.push(...path(R.pup, h ? [[13, -10], [16, -5], [13, -2]] : [[13 + X, -13 + b * 0.4], [18 + X + w * 0.4, -17], [19 + X + w, -22]], 2.5, 1.2, { g: 'tl' }));
    o.push(...leg(R.pupd, 10 + X, -8, 13 + X + l * 3, 0, 'l1', -0.05), ...leg(R.pupd, -2 + X, -8, l ? -10 : -1 - h * 2, l ? -3 : 0, 'l2', -0.05));
    o.push(C(R.pup, 9 + X, -11.6 + b * 0.4, 6.4, -2 + X, -12.4 + b * 0.5, 6.4, { g: 'bd', tex: wet }));
    for (const [x, f] of [[4, 0], [9, 0.5]]) o.push(P(R.pup, [[x - 1.6 + X, -6.6], [x + 1.8 + X, -6.6], [x + X, -4 + b * 0.4]], 0.3, { g: 'bd' }), drip(x + X, -4, (t + f) % 1)); // still wet
    o.push(...leg(R.pup, 9 + X, -7, 9 + X + l * 4, 0, 'l3'), ...leg(R.pup, -5 + X, -8, l ? -14 : -6 - h * 3, l ? -5 : 0, 'l4'));
    const hx = -8 + X - l * 3 + h * 3, hy = -20 + b + l;
    o.push(...grate(hx + 6, hy + 4, 11.4, 10.8, h ? 0.7 : 0.24));
    if (l) { // whips the shoe round by the heel
      o.push(...head(hx, hy, 0.1), ...lace(hx - 16, hy + 1, 1.2), ...shoe(hx - 18, hy - 0.4, 0.45, 1.08), P(R.sole, [[hx - 9, hy + 4.4], [hx - 7.2, hy + 4.4], [hx - 8.2, hy + 7]], 0.95), D('#101822', hx - 5, hy + 6, 2.6, 0.55, { a: -0.3 }));
      for (const [i, d] of [[0, 0], [1, 4]]) o.push(...path(R.water, [[-1.2, -13.6 - d], [-9, -14.6 - d * 1.2], [-15, -11.6 - d * 1.3]].map(([x, y]) => [hx - 11 + x, hy + y]), 0.4, 0.9, { g: 'ws' + i, glow: 1, up: 0.2 }));
    } else if (h) {
      o.push(...head(hx, hy, 0.16), D('#5a1420', hx - 6, hy + 5.4, 2.2, 1.7), D('#f08078', hx - 6, hy + 6.2, 1.3, 0.7));
      o.push(...shoe(-23 - t * 2, -26 + t * 6, 1.1 + t * 0.8));
      for (const [x, y] of [[-14, -33], [4, -36], [-19, -13]]) o.push(E(R.water, x, y - t * 2, 1, 1.5, { up: 0.15 }));
      return xf(o, { px: 9, a: 0.09 });
    } else {
      o.push(...lace(hx - 13, hy + 7), ...shoe(hx - 10.6, hy + 6.4 + k * 0.3, 0.16));
      o.push(...head(hx, hy, 0.03));
    }
    return o;
  },
};
export const BOX3 = { jukejaw: [112, 106], tabbytab: [84, 56], kombuchimp: [106, 56], soapossum: [84, 52], gutterpup: [92, 52] };
