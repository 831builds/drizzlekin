// The apartment and town monsters, as shapes. Same rules as kinart.js: t is the breathing cycle, all face left, feet at 0.
import { ramp, E, C, D, P, hash } from './pix.js';

const R = {
  roach: ramp('#2a0f0a', '#5c2415', '#8c3f1c', '#b8622a', '#db9046', '#f6c884'),
  shell: ramp('#1e0a0a', '#421613', '#6a2618', '#923c20', '#bc6030', '#e69a58'),
  amber: ramp('#43200f', '#96582a', '#c4823c', '#e0a858', '#f2cc88', '#fdeabf'),
  boss: ramp('#200d0c', '#481c18', '#6e2f20', '#94492a', '#b96d3c', '#dea068'),
  bossd: ramp('#160a0c', '#30131a', '#4c1f20', '#6c2e26', '#8e4830', '#b87048'),
  shirt: ramp('#3c3a44', '#8a8478', '#b4ac98', '#d6cfb8', '#ede8d6', '#fbf9ee'),
  stain: ramp('#5a4420', '#a08444', '#bc9c54', '#cfb26c', '#dec88c'),
  tie: ramp('#3a0e20', '#7c1c34', '#ac2e3e', '#d24c48', '#ec7c60'),
  wood: ramp('#2e1a10', '#5c3820', '#865630', '#ac7844', '#cd9c62', '#e8c48c'),
  cloth: ramp('#4a1020', '#96202e', '#c83a38', '#e6604c', '#f69474'),
  bindle: ramp('#142044', '#26407c', '#3a62ac', '#5a8cd0', '#94bcec'),
  cream: ramp('#4a3226', '#a07c58', '#cdab7e', '#e8cfa3', '#f7e8c8', '#fff8e4'),
  brass: ramp('#4a300c', '#94681a', '#c89a2c', '#ecc84c', '#fcec98', '#ffffff'),
  belt: ramp('#120c12', '#241a20', '#3a2a2e', '#56403e', '#76594c'),
  paper: ramp('#4a4a54', '#b0b0a8', '#d2d0c4', '#ebe8da', '#fbf9f0', '#ffffff'),
  wire: ramp('#1e2230', '#525a6c', '#7e8898', '#aab4c0', '#d6dee4', '#ffffff'),
  rust: ramp('#32120c', '#6c2c16', '#9c481e', '#c86c2c', '#e69a4c', '#f8c888'),
  cage: ramp('#0e0c16', '#16141f', '#201c2a', '#2c2636', '#3c3244'),
  flap: ramp('#0e2f3a', '#155a68', '#1e848c', '#38aeaa', '#74d4c4', '#c0f2e2'),
  grip: ramp('#4c1010', '#9a2420', '#cc3e2c', '#ea6a44', '#fa9e70', '#ffd0ac'),
  lamp: ramp('#7a4a08', '#e09a18', '#f8c838', '#ffe980', '#fffbd8', '#ffffff'),
  tire: ramp('#101016', '#22222a', '#343640', '#4c4e5a', '#6e707c'),
  bag: ramp('#4e5a74', '#9aa8c0', '#c0ccdc', '#dee6ee', '#f4f8fa', '#ffffff'),
  dove: ramp('#22242e', '#4a5062', '#6a7286', '#8c94a6', '#b2b8c4', '#dadee2'),
  doved: ramp('#16181f', '#2c303e', '#434a5c', '#5e667a', '#808898'),
  teal: ramp('#0c3038', '#14605f', '#1f9088', '#44bca4', '#8ce2c2', '#d6fae6'),
  pink: ramp('#4a1a3c', '#8c3a6a', '#c05c8c', '#e288a8', '#f6b8c6', '#ffe4e6'),
  cone: ramp('#5a1c08', '#b8440c', '#ee6a14', '#fc9234', '#ffbe74', '#ffe6c0'),
  beak: ramp('#2a2430', '#544c58', '#7c727a', '#a89c9c', '#d2c8c0'),
  foot: ramp('#4c1622', '#a03a48', '#d05e64', '#ec8c88', '#fabcb0'),
  bass: ramp('#102818', '#1e4c2a', '#30703a', '#4c964a', '#7cbc60', '#bce08c'),
  bassd: ramp('#0c1e18', '#143828', '#1e5034', '#2e6a3e', '#48884a'),
  belly: ramp('#4a4428', '#a89c68', '#d0c48c', '#ece2b4', '#faf4d8', '#ffffff'),
  fin: ramp('#2a2c10', '#5a6020', '#88902c', '#b4b844', '#dcdc78', '#f6f4b8'),
  gum: ramp('#48141c', '#8c3438', '#b85650', '#dc8070', '#f4ae98'),
};
const INK = '#1a1218', WHITE = '#ffffff', PI2 = Math.PI * 2, S = Math.sin, Co = Math.cos;
const path = (r, q, r0, r1, o = {}) => q.slice(1).map((b, i) => { const n = q.length - 1, a = q[i]; return C(r, a[0], a[1], r0 + (r1 - r0) * i / n, b[0], b[1], r0 + (r1 - r0) * (i + 1) / n, o); });

export const DRAW2 = {
  sublet(t, act, blink) { // half as tall as the rest, twice the nerve
    const z = act === 'sleep', l = act === 'hit' ? 1 : 0, b = S(t * PI2) * 0.6, w = S(t * PI2) * 1.8, w2 = S(t * PI2 + 1.1) * 1.8, o = [];
    const X = -l * 6, hx = -4 + X, hy = -16 + b + (z ? 3 : 0) - l;
    const bx = 14 + X, by = -22 + b + w * 0.25 + (z ? 5 : 0);
    // wing cases, folded like a shabby tailcoat
    o.push(C(R.shell, 3 + X, -12 + b * 0.6, 5.4, 10 + X * 0.8, -3.6, 2.6, { g: 'wc' }), C(R.shell, 5.6 + X, -14 + b * 0.6, 0.7, 12 + X * 0.8, -3.4, 0.6, { g: 'wc', up: 0.45 }));
    o.push(E(R.roach, 0 + X, -7.4 + b * 0.5, 5.8, 6, { g: 'bd' }));
    for (const [y, r] of [[-8.6, 4], [-5.6, 4.2], [-3, 3.2]]) o.push(E(R.amber, -1.6 + X, y + b * 0.5, r, 1.7, { g: 'be' + y, up: 0.05 }));
    // feet
    o.push(C(R.roach, 3 + X, -3, 1.5, 4 + X, -1, 1.3), E(R.roach, 2.8 + X, -0.9, 2.6, 1.3), C(R.roach, -3 + X, -3, 1.5, -3.6 + X - l, -1, 1.3), E(R.roach, -5 + X - l, -0.9, 2.6, 1.3));
    // the stick and its bundle, over the shoulder
    o.push(C(R.wood, -9.6 + X, -7.4 + b, 1.1, bx, by, 1.1, { up: 0.15 }));
    o.push(E(R.bindle, bx + 1.4, by + 4.4, 5.8, 5.2, { g: 'bn' }), P(R.bindle, [[bx + 1, by], [bx - 3, by - 4.4], [bx + 1.6, by - 2.4]], 0.75, { g: 'bn1' }), P(R.bindle, [[bx, by], [bx + 5.6, by - 3.6], [bx + 3.4, by + 1]], 0.45, { g: 'bn2' }));
    for (const [x, y] of [[-1.4, 3.4], [2.6, 2.6], [5, 5.4], [1.4, 6.6]]) o.push(D('#fff0d8', bx + x, by + y, 1.1));
    // round collar plate behind the head, pale at the rim
    o.push(E(R.amber, hx + 2.6, hy + 0.8, 8.2, 6.8, { a: 0.25, up: -0.1 }), E(R.shell, hx + 2.2, hy + 1, 7.2, 6, { a: 0.25, soft: 1 }));
    // feelers: one forward, one back
    const fy = hy - 5;
    o.push(...path(R.roach, [[hx + 1.6, fy], [hx + 5, fy - 6], [hx + 10 + w2 * 0.4, fy - 9 + (z ? 3 : 0)], [hx + 16 + w2, fy - 8 + w2 * 0.6 + (z ? 7 : 0)]], 0.95, 0.75, { g: 'f1' }));
    o.push(...path(R.roach, [[hx - 3, fy], [hx - 5, fy - 7], [hx - 9 - w * 0.4, fy - 10.6 + (z ? 3 : 0)], [hx - 15 - w, fy - 9 - w * 0.6 + (z ? 7 : 0)]], 0.95, 0.75, { g: 'f2' }));
    o.push(E(R.roach, hx - 1.4, hy + 0.4, 7.4, 6.4, { up: 0.05 }));
    const ex = hx - 5.2, e2 = hx + 2, ey = hy - 1.6;
    if (blink || z) o.push(D(INK, ex, ey + 1.4, 2.2, 0.7), D(INK, e2, ey + 1.4, 2.4, 0.7));
    else for (const [x, r] of [[ex, 2.5], [e2, 2.9]]) o.push(D('#5c2415', x, ey, r + 0.7, r + 1), D('#fff6e0', x, ey, r, r + 0.4), D(INK, x - 0.5, ey + 0.4, r * 0.66, r * 0.84), D(WHITE, x - 1.1, ey - 0.7, 0.8));
    if (l) o.push(D('#4a1018', hx - 2.6, hy + 4.2, 2.8, 1.8), D('#f08078', hx - 2.8, hy + 5, 1.5, 0.8), D(WHITE, hx - 3.6, hy + 3, 0.8, 0.7));
    else { o.push(D(INK, hx - 3, hy + 3.4, 2.2, 0.55), D(INK, hx - 0.2, hy + 2.5, 0.7, 0.55)); if (!z) o.push(D(WHITE, hx - 3.5, hy + 4.3, 0.7, 0.6)); } // a crooked grin and one tooth
    // near arms: one on the stick, one on the hip (or jabbing)
    o.push(...path(R.roach, [[-3.4 + X, -9 + b], [-7.4 + X, -5.6 + b], [-9.4 + X, -7 + b]], 1.3, 1.1, { g: 'a1' }), E(R.amber, -9.8 + X, -7.4 + b, 1.8, 1.7));
    if (l) o.push(...path(R.roach, [[-1 + X, -6], [-8 + X, -3], [-14 + X, -5]], 1.4, 1.1, { g: 'a2' }), E(R.amber, -15 + X, -5.2, 1.7, 1.5));
    else o.push(...path(R.roach, [[4 + X, -9 + b], [8.4 + X, -6.4 + b], [4 + X, -4.4 + b * 0.5]], 1.3, 1.1, { g: 'a2', up: 0.08 }));
    return o;
  },

  landroach(t, act, blink) { // the boss of every pipe in the building
    const z = act === 'sleep', l = act === 'hit' ? 1 : 0, u = act === 'wind' ? 1 : 0, b = S(t * PI2) * 0.9, k = S(t * PI2 + 0.8), o = [];
    const X = 2 - l * 5 + u * 2, hx = -6 + X - l * 3, hy = -50 + b + (z ? 3 : 0) + l * 2 - u * 1.5, by = b * 0.6;
    // a bug's arm: a thick upper part, a thin lower one with spines, a pale claw hand
    const arm = (r, p, g, th = 2.6) => { const [a, c, d] = p, mx = c[0] + (d[0] - c[0]) * 0.45, my = c[1] + (d[1] - c[1]) * 0.45, L = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1, nx = -(d[1] - c[1]) / L, ny = (d[0] - c[0]) / L, s = nx * (c[0] - a[0]) + ny * (c[1] - a[1]) > 0 ? 1 : -1;
      return [C(r, a[0], a[1], th, c[0], c[1], th * 0.62, { g }), C(r, mx, my, 0.9, mx + nx * 3.4 * s, my + ny * 3.4 * s, 0.4, { g: g + 's' }), C(r, c[0], c[1], th * 0.62, d[0], d[1], th * 0.5, { g: g + 'b', up: 0.06 })]; };
    // wing cases hang behind him like a long coat, shiny, with veins
    o.push(C(R.bossd, 12 + X, -36 + by, 11, 23 + X * 0.5, -8, 5.4, { g: 'w1' }), C(R.boss, 7 + X, -36 + by, 12, 16 + X * 0.5, -8, 6, { g: 'w2' }));
    for (const [x, x2] of [[13.4, 19], [18, 23.6]]) o.push(C(R.bossd, x + X, -42 + by, 0.7, x2 + X * 0.5, -6, 0.6, { g: 'w2', up: -0.1, soft: 1 }));
    o.push(C(R.boss, 16.4 + X, -36 + by, 1.1, 19.4 + X * 0.6, -20, 0.8, { g: 'w2', up: 0.5, soft: 1 })); // shine
    o.push(...arm(R.bossd, [[-9 + X, -24 + by], [-19 + X, -13 + by], [-26 + X, -10 + by + k * 0.5]], 'fa', 2.2), E(R.amber, -27.4 + X, -10 + by + k * 0.5, 2.6, 1.3, { up: -0.05 }), C(R.amber, -28 + X, -10.6 + by + k * 0.5, 0.8, -28.6 + X, -13 + by + k * 0.5, 0.6)); // far arm, palm up: rent is due
    // legs and tired slippers
    o.push(C(R.boss, 8 + X * 0.4, -9, 4, 10, -3, 2.4), C(R.boss, -6 + X * 0.4, -9, 4, -7 - l * 3, -3, 2.4));
    o.push(E(R.flap, 8, -1.9, 6.6, 2.7), E(R.flap, -9.6 - l * 3, -1.9, 6.8, 2.7), D('#f4e8c8', -13.4 - l * 3, -2.6, 1.4, 0.9), D('#f4e8c8', 4, -2.6, 1.4, 0.9));
    // bare belly in rings, then the undershirt that doesn't reach
    for (const [y, r] of [[-11.6, 12.6], [-15.4, 14.6], [-19, 15]]) o.push(E(R.amber, -1 + X * 0.8, y + by * 0.6, r, 4.4, { g: 'bl' + y, up: -0.06 }));
    o.push(E(R.shirt, 0 + X, -29 + by, 14.4, 14, { g: 'sh', cut: -18 + by, tex: x => Math.floor(x - X + 60) % 3 === 0 ? -0.1 : 0 }));
    o.push(E(R.stain, 7 + X, -23.4 + by, 3.4, 2.4, { soft: 1 }), E(R.stain, 9.4 + X, -29 + by, 1.6, 1.4, { soft: 1 }), E(R.stain, -10 + X, -22 + by, 1.7, 1.5, { soft: 1 }));
    // belt, buckle
    o.push(P(R.belt, [[-14.6 + X * 0.8, -12.6 + by * 0.5], [13 + X * 0.8, -12.6 + by * 0.5], [11.6 + X * 0.8, -8.4 + by * 0.5], [-13 + X * 0.8, -8.4 + by * 0.5]], 0.6, { g: 'bt' }), P(R.brass, [[-8.6 + X * 0.8, -13], [-3 + X * 0.8, -13], [-3 + X * 0.8, -8], [-8.6 + X * 0.8, -8]], 0.6, { g: 'bk' }), D('#3a2a2e', -5.8 + X * 0.8, -10.4, 1.4, 1.2));
    // the necktie over the undershirt
    const tx = -5 + X, sw = k * 0.8 - l * 4;
    o.push(P(R.tie, [[tx - 2, -37 + by], [tx + 2, -37 + by], [tx + 4.4 + sw, -21 + by], [tx + 0.4 + sw, -16 + by], [tx - 3.8 + sw, -21 + by]], 0.55, { g: 'ti', tex: (x, y) => Math.floor((x + y * 0.8 + 90) / 2.6) % 2 ? 0.28 : -0.12 }));
    // a big ring of keys on his hip
    const kx = 5 + X * 0.8, ky = -11.6 + by * 0.5;
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI2, c = (i + 1) / 9 * PI2; o.push(C(R.brass, kx + Co(a) * 3.6, ky + 2.6 + S(a) * 3.6, 0.85, kx + Co(c) * 3.6, ky + 2.6 + S(c) * 3.6, 0.85, { g: 'kr', up: 0.08 })); }
    for (const [i, a] of [[0, 0.8], [1, 0.05], [2, -0.75]]) { const q = a + k * 0.12, x0 = kx + S(a) * 3.4, y0 = ky + 5.6 + Co(a) * 0.8, x1 = x0 + S(q) * 4.6, y1 = y0 + Co(q) * 4.4; o.push(C(i % 2 ? R.wire : R.brass, x0, y0, 1.7, x1, y1, 0.9, { g: 'ky' + i, up: 0.1 }), C(i % 2 ? R.wire : R.brass, x1, y1, 0.8, x1 + 1.5, y1 - 0.6, 0.7, { g: 'ky' + i, up: 0.1 })); }
    // right arms: one on the hip, one with a scolding finger
    o.push(...arm(R.boss, [[12 + X, -27 + by], [23 + X, -24 + by], [14 + X, -15 + by]], 'r2'), E(R.amber, 13 + X, -14 + by, 2.2, 1.9));
    const ry = u ? -4 : k * 0.8;
    // the great round neck shield, pale at the rim: the thing that says roach
    o.push(E(R.amber, hx + 5.4, hy + 3, 16, 13, { a: 0.3, up: -0.04, g: 'ns' }), E(R.shell, hx + 4.8, hy + 3.6, 14, 11, { a: 0.3, g: 'ns', soft: 1 }));
    o.push(...arm(R.boss, [[12 + X, -34 + by], [26 + X, -32 + by], [28 + X, -45 + by + ry]], 'r1', 3), E(R.amber, 28 + X, -46.6 + by + ry, 2.6, 2.4), C(R.amber, 27.4 + X, -48 + by + ry, 1.1, 26.4 + X, -52.6 + by + ry, 0.9));
    // head: a smooth, tall egg, wide at the jaw
    o.push(E(R.boss, hx, hy, 11.4, 11, { g: 'hd', up: 0.05 }), E(R.boss, hx - 1, hy + 6, 11.6, 6, { g: 'hd', soft: 1, up: 0.03 }));
    o.push(E(R.tie, -5 + X, -37.4 + by + (z ? 2 : 0), 3.2, 2.5, { up: 0.12 })); // the knot, under his chins
    o.push(E(R.boss, hx - 3.4, hy + 7.4, 7.6, 3.8, { up: 0.16, soft: 1 }));
    const ex = hx - 6.8, e2 = hx + 3.2, ey = hy - 0.4;
    if (blink || z) for (const x of [ex, e2]) o.push(E(R.boss, x, ey, 4.4, 3.8, { up: 0.14 }), D(INK, x, ey + 2, 3.8, 0.7));
    else for (const x of [ex, e2]) o.push(D(INK, x, ey, 4.7, 4.3), D('#fff2cc', x, ey + 0.2, 3.9, 3.4), D(INK, x - 1.2, ey + 1.3, 1.5, 1.7), E(R.boss, x, ey - 1, 4.7, 3.4, { cut: ey + (u ? -1.2 : -0.2), up: 0.16, soft: 1 }), D(INK, x, ey + (u ? -0.9 : 0.1), 4.3, 0.55), D(WHITE, x - 1.8, ey + 1.2, 0.5));
    o.push(E(R.gum, ex, ey + 4.6, 2.6, 0.7, { up: -0.1, soft: 1 }), E(R.gum, e2, ey + 4.6, 2.6, 0.7, { up: -0.1, soft: 1 })); // bags under them
    if (l || u) o.push(D('#3a0c14', hx - 4.6, hy + 8, 5, 2.8), D(WHITE, hx - 7, hy + 6.3, 1, 0.9), D(WHITE, hx - 2.6, hy + 6.3, 1, 0.9), D('#e87870', hx - 4.6, hy + 9.6, 2.6, 0.9));
    else o.push(D(INK, hx - 4.6, hy + 7.6, 4.8, 0.7), D(INK, hx - 9, hy + 8.4, 0.8, 0.6), D(INK, hx, hy + 6.9, 1, 0.6));
    if (!u) for (const d of [0, 3.4]) o.push(C(R.amber, hx - 7 + d, hy + 10.4, 1, hx - 8 + d, hy + 13 + k * 0.4, 0.7)); // little mouth feelers
    // two long feelers rooted by one ear and combed over the shiny top
    for (const [i, d] of [[1, 3.2], [0, 0]]) o.push(...path(R.shell, [[hx + 10.4, hy - 3 - d * 0.6], [hx + 6.4, hy - 8.6 - d * 0.8], [hx - 1, hy - 10.8 - d], [hx - 8, hy - 8.6 - d * 1.2], [hx - 13, hy - 6 - d * 1.6 + k * 0.5], [hx - 18 - i, hy - 7.6 - d * 2 - k * (1 + i)], [hx - 21 - i * 1.4, hy - 11.6 - d * 1.8 - k * (1.4 + i)]], 1.05, 0.8, { g: 'cb' + i, up: 0.1 }));
    o.push(C(R.cream, hx - 9.4, hy + 8.4, 0.62, hx - 15.4, hy + 12 + k * 0.6, 0.55, { g: 'tp', up: 0.5, glow: 1 })); // toothpick
    // left arms: thumb in the belt, and the clipboard
    o.push(...arm(R.boss, [[-11 + X, -26 + by], [-20 + X, -21 + by], [-12.4 + X, -13 + by]], 'l2'), E(R.amber, -12 + X, -12.4 + by, 2.3, 2));
    const cx = u ? -20 + X : l ? -31 + X : -25.4 + X, cy = u ? -67 + b : l ? -25 : -26.4 + by, ca = u ? -0.35 : l ? -0.5 : -0.16;
    const pt = (x, y) => [cx + x * Co(ca) - y * S(ca), cy + x * S(ca) + y * Co(ca)], q = (x0, y0, x1, y1) => [pt(x0, y0), pt(x1, y0), pt(x1, y1), pt(x0, y1)];
    o.push(...arm(R.boss, u ? [[-10 + X, -33 + by], [-29 + X, -39 + by], [cx + 1, cy + 9]] : [[-10 + X, -33 + by], [-15 + X, -20.6 + by], [cx + 4, cy + 8]], 'l1', 3));
    o.push(P(R.wood, q(-7, -9, 7, 10), 0.5, { g: 'cp' }), P(R.paper, q(-5.4, -6.4, 5.4, 8.4), 0.72, { g: 'cp2' }), P(R.wire, q(-3, -10.4, 3, -6.6), 0.6, { g: 'cp3' }));
    for (const [y, x1] of [[-4, 3.6], [-1.4, 2], [1.2, 3.8], [3.8, 0.6]]) { const a = pt(-4, y), c = pt(x1, y); o.push(C(R.bossd, a[0], a[1], 0.55, c[0], c[1], 0.55, { glow: 1, up: 0.05, soft: 1 })); }
    { const a = pt(1.6, 6), c = pt(4, 5); o.push(C(R.cloth, a[0], a[1], 0.8, c[0], c[1], 0.8, { glow: 1, up: -0.1, soft: 1 })); }
    { const a = pt(4.6, 9), c = pt(0.6, 9.8); o.push(E(R.amber, a[0], a[1], 2.4, 2.2), E(R.amber, c[0], c[1], 1.6, 1.8)); }
    return o;
  },

  cartwheeze(t, act, blink) { // charges handle first, like a bull that was once full of groceries
    const z = act === 'sleep', l = act === 'hit' ? 1 : 0, b = S(t * PI2) * 0.7 + (z ? 2 : 0), k = S(t * PI2 + 0.7), r = S(t * PI2 * 2) * 0.35, o = [];
    const X = -l * 5, dip = l * 3;
    // corners: face panel A B C D (top left, top right, bottom right, bottom left), tail end F G
    const A = [-21 + X, -32 + b + dip], B = [-3 + X, -34 + b + dip * 0.6], Cc = [-4 + X, -13 + b * 0.6], Dd = [-17 + X, -12 + b * 0.6 + dip * 0.4], F = [26 + X, -27 + b * 0.7 - l * 2], Gg = [22 + X, -14 + b * 0.5 - l * 2];
    const at = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    const wire = (p, q, rr, ra = R.wire, e = {}) => o.push(C(ra, p[0], p[1], rr, q[0], q[1], rr, e));
    const wheel = (x, y, q, a = 0, g = 0) => { o.push(E(R.tire, x, y, q * (a ? 0.72 : 0.94), q, { a, g: 'wh' + g }), E(R.wire, x - (a ? 0.4 : 0), y, q * (a ? 0.34 : 0.46), q * 0.5, { a, soft: 1 })); };
    // far wheels and frame
    wheel(18 + X, -3.2, 3, 0, 1); wheel(1 + X, -3.2, 3, 0, 2);
    wire([1 + X, -10], [1 + X, -5], 1.2, R.rust, { up: -0.15 }); wire([18 + X, -11], [18 + X, -5], 1.2, R.rust, { up: -0.15 });
    // the dark inside
    o.push(P(R.cage, [B, F, Gg, Cc], 0.55, { g: 'in' }), P(R.cage, [A, B, Cc, Dd], 0.35, { g: 'in' }));
    // things nobody paid for
    o.push(E(R.cloth, 9 + X, -17 + b * 0.6, 4.6, 3.8, { up: -0.1 }), E(R.fin, 16.4 + X, -17 + b * 0.6, 3.8, 3.4, { up: -0.15 }));
    // headlight eyes, inside the wires
    const e1 = [-14.6 + X, -23 + b + dip * 0.8], e2 = [-6.2 + X, -23.4 + b + dip * 0.6];
    if (blink || z) o.push(D('#e09a18', e1[0], e1[1] + 1, 2.8, 0.8), D('#e09a18', e2[0], e2[1] + 1, 2.6, 0.8));
    else for (const [p, q] of [[e1, 3.7], [e2, 3.5]]) o.push(D('#8a5410', p[0], p[1], q + 0.9, q + 0.9), E(R.lamp, p[0], p[1], q, q, { glow: 1, up: 0.12 }), D(INK, p[0] - 1.1, p[1] + 0.5, 1.1, 1.7));
    // side wires
    for (const u of [0.17, 0.34, 0.51, 0.68, 0.85]) wire(at(B, F, u), at(Cc, Gg, u), 0.75, u > 0.6 ? R.rust : R.wire, { g: 'sw' });
    for (const u of [0.36, 0.7]) wire(at(B, Cc, u), at(F, Gg, u), 0.75, R.wire, { g: 'sw', up: -0.05 });
    // face wires: a grin bent into the lower ones
    wire([-10.4 + X, -20 + b + dip * 0.7], at(Dd, Cc, 0.5), 0.8, R.wire, { g: 'fw' });
    const m0 = at(A, Dd, 0.72), m1 = at(B, Cc, 0.7);
    o.push(P(R.cage, [[m0[0] + 1, m0[1] - 0.5], [m1[0] - 1, m1[1] - 0.8], [m1[0] - 2.5, m1[1] + 3.4 + l], [m0[0] + 3, m0[1] + 3.6 + l]], 0.1, { g: 'mo' }));
    for (const u of [0.18, 0.4, 0.62, 0.84]) { const p = at(m0, m1, u); o.push(P(R.wire, [[p[0] - 1.3, p[1] - 0.6], [p[0] + 1.3, p[1] - 0.6], [p[0], p[1] + 2.8 + l]], 0.85, { g: 'th' + u })); }
    // rims, thicker, with rust
    wire(B, F, 1.35, R.wire, { g: 'rm' }); wire(F, Gg, 1.2, R.rust, { g: 'rm' }); wire(Cc, Gg, 1.3, R.rust, { g: 'rm' }); wire(Dd, Cc, 1.3, R.rust, { g: 'rm' }); wire(B, Cc, 1.2, R.wire, { g: 'rm' }); wire(A, Dd, 1.2, R.wire, { g: 'rm' });
    wire(at(B, F, 0.42), at(B, F, 0.62), 1.35, R.rust, { g: 'rm', soft: 1 }); wire(at(B, Cc, 0.5), at(B, Cc, 0.8), 1.2, R.rust, { g: 'rm', soft: 1 }); wire(at(A, Dd, 0.62), at(A, Dd, 0.9), 1.2, R.rust, { g: 'rm', soft: 1 });
    // chassis and near wheels
    wire([-9 + X, -8.4], [21 + X, -9.4], 1.4, R.rust, { g: 'ch' }); wire(Cc, [-7 + X, -8.4], 1.4, R.rust, { g: 'ch' }); wire(Gg, [21 + X, -9.4], 1.3, R.rust, { g: 'ch' });
    wire([20 + X, -9], [21 + X, -5], 1.3, R.wire); wheel(21.4 + X, -3.6, 3.6, 0, 3);
    wire([-9 + X, -8.4], [-19 + X, -8.6 + r], 1.6, R.wire, { g: 'sp' }); o.push(E(R.tire, -22.4 + X, -4.4 + r * 0.6, 3.1, 5.4, { a: 0.75 + r * 0.3, g: 'wx' }), E(R.wire, -23.2 + X, -4.6 + r * 0.6, 1.7, 3.4, { a: 0.75 + r * 0.3, soft: 1 }), D('#22222a', -23.2 + X, -4.6 + r * 0.6, 0.8)); // the wheel that never agreed
    // brow: the child seat flap, slammed down in a scowl
    const f0 = [A[0] - 1.6, A[1] - 1], f1 = [B[0] + 1.4, B[1] - 1.4], f2 = [B[0] + 0.8, B[1] + 5], fm = [-10.6 + X, -21.4 + b + dip * 0.8], f3 = [A[0] - 1, A[1] + 4];
    o.push(P(R.flap, [f0, f1, f2, fm, f3], 0.62, { g: 'fl', y0: A[1] - 2, y1: A[1] + 9, grad: -0.35 }));
    // horns: the push bar, bent back
    const hy = A[1] - 2.6;
    o.push(...path(R.wire, [[-4 + X, hy - 0.6], [1 + X, hy - 5], [9 + X, hy - 6.4], [16 + X, hy - 11 - k * 0.4]], 1.9, 1, { g: 'h2', up: 0.05 }));
    o.push(...path(R.wire, [[-20 + X, hy], [-22 + X, hy - 6], [-16 + X, hy - 11.6], [-7 + X, hy - 15.4 - k * 0.4]], 1.9, 1, { g: 'h1', up: 0.05 }));
    o.push(C(R.grip, -19 + X, hy, 2.3, -4 + X, hy - 0.9, 2.3, { g: 'gr' }), C(R.wire, -20.6 + X, hy + 0.1, 2.3, -19.6 + X, hy, 2.3, { g: 'gc' }), C(R.wire, -3.6 + X, hy - 0.9, 2.3, -2.6 + X, hy - 0.9, 2.3, { g: 'gd' }));
    // a plastic bag for a scarf
    const nx = -5 + X, ny = -11.4 + b * 0.6, fl = l ? 2 : 0, wv = q => S(q * 0.32 - t * PI2) * (0.6 + q * 0.055);
    o.push(E(R.bag, nx - 5.4, ny, 6.4, 2.4, { a: -0.08, g: 'bg' }));
    const top = [], bot = [];
    for (let q = 0; q <= 34; q += 3.4) { const w = 1.8 + Math.min(q, 14) * 0.13 - Math.max(0, q - 26) * 0.1, m = ny + 1 + wv(q) - fl * q * 0.06 - q * 0.05; top.push([nx + q, m - w]); bot.unshift([nx + q - (q > 32 ? 3 : 0), m + w]); }
    o.push(P(R.bag, [...top, ...bot], 0.62, { g: 'bg2', tex: (x, y) => S((x - nx) * 0.62 - t * PI2 + 0.9 + y * 0.25) * 0.26 }));
    for (const q of [13, 18]) o.push(D('#e6604c', nx + q, ny + 1 + wv(q) - fl * q * 0.06 - q * 0.05, 1.2, 1.6)); // a print too faded to read
    o.push(E(R.bag, nx + 0.4, ny, 2.6, 2.8, { up: 0.08 }), E(R.bag, nx + 2.2, ny + 4.6 + k * 0.5, 1.7, 3.6, { a: -0.35, up: -0.05 }));
    return o;
  },

  honkadove(t, act, blink) { // the loudest thing on the block
    const z = act === 'sleep', l = act === 'hit' ? 1 : 0, f = S(t * PI2), sw = (S(t * PI2 - 0.6) + 1) / 2, o = [];
    const y = (z ? 2 : -7) - f * 1.6, X = 2 - l * 5, hx = -9 + X - l * 3, hy = y - 32 + l * 3 + (z ? 4 : 0);
    // feather fan. ang: 0 straight back, negative up
    const wing = (x, yy, ang, n, len, g, up) => {
      const q = [];
      for (let i = n - 1; i >= 0; i--) { const a = ang + i * 0.24, L = len * (1 - i * i * 0.022), e = i % 2 ? 0 : -0.14; q.push(C(R.dove, x + Co(a) * 4, yy + S(a) * 4, 3, x + Co(a) * L * 0.8, yy + S(a) * L * 0.8, 2.3, { g: g + i, up: up + e }), C(R.doved, x + Co(a) * L * 0.8, yy + S(a) * L * 0.8, 2.3, x + Co(a) * L, yy + S(a) * L, 1.2, { g: g + i, up: up + e })); }
      for (let i = n - 1; i >= 0; i--) { const a = ang + 0.08 + i * 0.24; q.push(C(R.dove, x + Co(a) * 3, yy + S(a) * 3, 3, x + Co(a) * len * 0.44, yy + S(a) * len * 0.44, 2, { g: g + 'c' + i, up: up + 0.14 })); }
      return q;
    };
    const wa = z ? 0 : -1.2 + f * 0.62;
    if (!z) o.push(...wing(1 + X, y - 19, wa - 0.35, 4, 23, 'fw', -0.14));
    // tail, one feather short
    for (const [a, L] of [[0.62, 15], [0.36, 17], [-0.1, 16]]) o.push(C(R.doved, 8 + X, y - 9, 2.6, 8 + X + Co(a - (z ? 0.3 : 0) + f * 0.06) * L, y - 9 + S(a - (z ? 0.3 : 0) + f * 0.06) * L, 2.2, { g: 't' + a, up: 0.05 }));
    // dangling feet
    const fy = z ? -2.4 : y + 1;
    for (const [x, d] of [[5, 0.8], [-1, -0.6]]) { const q = S(t * PI2 + d) * 1.2; o.push(C(R.foot, x + X, y - 4, 1.4, x + X + q, fy, 1.1, { g: 'ft' + x })); for (const s of [-3, 0, 3]) o.push(C(R.foot, x + X + q, fy, 1, x + X + q + s, fy + 2.4 - Math.abs(s) * 0.2, 0.8, { g: 'ft' + x })); }
    // round scruffy body
    o.push(C(R.dove, 6 + X, y - 10, 7, -3 + X, y - 12, 9, { g: 'bd', tex: (x, q) => hash(x * 0.6, q * 0.5, 4) * 0.14 - 0.07 }));
    o.push(E(R.dove, -2 + X, y - 6.4, 7.6, 3.6, { soft: 1, up: 0.12 }));
    for (const [x, q, a] of [[3, y - 3.4, 1.2], [9, y - 4.6, 0.8], [-6, y - 4.6, 1.7]]) o.push(C(R.dove, x + X, q, 1.8, x + X + Co(a) * 3.4, q + S(a) * 3.4, 0.7)); // loose fluff
    // a puffed neck with a street puddle shine: teal up top, pink below
    for (const [x, q, a] of [[3, y - 25, -0.6], [5, y - 20, -0.2], [2, y - 29, -0.8]]) o.push(C(R.teal, x + X, q, 2, x + X + Co(a) * 4, q + S(a) * 4, 0.7, { up: -0.08 })); // hackles
    o.push(C(R.teal, -3.6 + X, y - 19, 9.4, hx + 1, hy + 4, 5.6, { g: 'nk' }));
    o.push(E(R.pink, -4 + X, y - 15.6, 9.2, 4.6, { a: 0.15, soft: 1 }), E(R.pink, -0.6 + X, y - 22, 5.6, 2, { a: 0.35, soft: 1, up: 0.06 }), E(R.teal, -2 + X, y - 18.6, 7.4, 1.3, { a: 0.2, soft: 1, up: 0.12 }));
    // small round head, one cowlick
    o.push(C(R.dove, hx + 2, hy - 4, 1.7, hx + 5 + f * 0.6, hy - 8.4, 0.8, { g: 'tu' }), C(R.dove, hx + 4, hy - 2.4, 1.7, hx + 8 + f * 0.6, hy - 5.4, 0.8, { g: 'tv' }));
    o.push(E(R.dove, hx, hy, 6.4, 5.8, { up: 0.06 }));
    // beak with its orange ring
    if (l) o.push(P(R.gum, [[hx - 4, hy - 1], [hx - 12, hy - 1], [hx - 10, hy + 5], [hx - 4, hy + 4.4]], 0.1, { g: 'bm' }), C(R.beak, hx - 4.6, hy - 0.6, 2.2, hx - 14, hy - 4.6, 1, { g: 'bk', up: 0.1 }), C(R.beak, hx - 4.6, hy + 4, 1.8, hx - 12, hy + 7, 0.9, { g: 'bl' }), C(R.cone, hx - 9, hy - 5, 1.3, hx - 8, hy - 0.4, 1.3, { g: 'rg', up: 0.12 }));
    else o.push(C(R.beak, hx - 4.6, hy + 1.4, 2.5, hx - 13, hy + 2.8, 1, { g: 'bk', up: 0.1 }), C(R.cone, hx - 8.8, hy - 0.8, 1.3, hx - 9, hy + 4.4, 1.3, { g: 'rg', up: 0.12 }));
    o.push(E(R.paper, hx - 5, hy - 0.8, 2, 1.4, { up: 0.1 })); // the pale bump
    // one orange eye and one eyebrow with opinions
    const ex = hx - 0.6, ey = hy - 0.6;
    if (blink || z) o.push(D(INK, ex, ey + 0.6, 2.2, 0.7));
    else o.push(D(INK, ex, ey, 2.9, 2.9), D('#ff9a2c', ex, ey, 2.2, 2.2), D(INK, ex - 0.5, ey + 0.1, 1.1, 1.2), D(WHITE, ex - 1, ey - 0.8, 0.5));
    o.push(D(INK, ex - 0.2, ey - 2.9 - (l ? 0 : sw * 0.5), 4.3, 1.25, { a: -0.42 }));
    // the speaker in its throat
    const g = l ? 1.3 : z ? 0.62 : 0.78 + sw * 0.26, sx = -11 + X - g * 1.6 - l * 2, sy = y - 17 + (l ? 1 : 0), rr = 7 * g;
    o.push(E(R.pink, sx, sy, rr + 1, rr + 1, { g: 'sac', up: -0.05 }));
    for (const [m, c] of [[0.86, '#2c2430'], [0.68, '#f4d8c8'], [0.5, '#2c2430'], [0.3, '#e8885c']]) o.push(D(c, sx - rr * 0.08, sy, rr * m, rr * m));
    if (l) for (const [i, d] of [[0, 3.4], [1, 7]]) for (const a of [-0.55, 0, 0.55]) { const r = rr + d, w = 0.17; o.push(C(R.lamp, sx - Co(a - w) * r, sy + S(a - w) * r, 0.85, sx - Co(a + w) * r, sy + S(a + w) * r, 0.85, { glow: 1, up: 0.1, g: 'so' + i + a })); }
    // near wing
    if (z) o.push(...wing(-1 + X, y - 13, -0.12, 4, 19, 'nw', 0.04)); else o.push(...wing(5 + X, y - 16, wa, 5, 25, 'nw', 0.04));
    o.push(E(R.dove, (z ? 1 : 6) + X, y - 15 + (z ? 2 : 0), 4.4, 3.8, { a: -0.5, up: 0.1 }));
    return o;
  },

  bassackward(t, act, blink) { // leads with its tail, worries about the rest
    const z = act === 'sleep', l = act === 'hit' ? 1 : 0, b = S(t * PI2) * 0.8, k = S(t * PI2 + 0.9), o = [];
    const X = 2 - l * 4, y = -21.5 + b + (z ? 4 : 0), hx = 9 + X, hy = y - 2;
    // tail fan, on the left, toward trouble
    const wg = k * 2.4 + l * 2, tx = -17 + X - l * 3, ty = y - 4 - l * 2;
    const ray = [[-2.05, 15], [-2.5, 16.4], [-2.95, 14], [-3.42, 14], [-3.9, 15.6], [-4.3, 13]].map(([a, L]) => [tx + Co(a) * L, ty + S(a) * L + wg * 0.5]);
    for (let i = 0; i < 5; i++) { const p = ray[i], q = ray[i + 1]; o.push(P(R.fin, [[tx + 2, ty], p, [(p[0] + q[0]) / 2 * 0.86 + tx * 0.14, (p[1] + q[1]) / 2 * 0.86 + ty * 0.14], q], i > 1 ? 0.3 : 0.46, { g: 'tw' })); }
    ray.forEach((q, i) => o.push(C(i > 2 ? R.bassd : R.bass, tx + 2, ty, 1.7, q[0], q[1], 0.8, { g: 'tw', soft: 1, up: 0.08 })));
    // spiny back fin
    const sp = [[-8, -9, -13, -20], [-2, -11, -5, -25], [4, -12, 3, -26], [10, -12, 11, -24], [15, -11, 18, -20]];
    for (let i = 0; i < 4; i++) { const [a, c, d, e] = sp[i], [a2, c2, d2, e2] = sp[i + 1]; o.push(P(R.fin, [[a + X, y + c + 4], [d + X, y + e + k * 0.5], [(d + d2) / 2 + X, y + (e + e2) / 2 + 3.4 + k * 0.5], [d2 + X, y + e2 + k * 0.5], [a2 + X, y + c2 + 4]], 0.5 - i * 0.05, { g: 'df' })); }
    for (const [a, c, d, e] of sp) o.push(C(R.bass, a + X, y + c + 3, 1.2, d + X, y + e - 0.6 + k * 0.5, 0.7, { g: 'dr', up: 0.05 }));
    // fin-legs, stubby, toes pointing the way it isn't going
    const st = l ? 2 : 0;
    o.push(C(R.bassd, 7 + X, -9, 4, 9 + X, -3, 2.8), E(R.fin, 11.4 + X, -1.8, 5.4, 2.2, { up: -0.14 }));
    // body
    o.push(C(R.bass, tx + 1, ty, 3.6, -7 + X, y - 1, 9.6, { g: 'bd' }), C(R.bass, -7 + X, y - 1, 10, 7 + X, y - 1, 13, { g: 'bd', tex: (x, q) => ((Math.floor((x - X) / 2.4) + Math.floor((q - b) / 2)) % 2 ? 0.035 : -0.035) }));
    o.push(C(R.belly, -10 + X, y + 6, 2.6, 2 + X, y + 6.6, 6.4, { g: 'be', soft: 1 }));
    // broken dark stripe down the side
    for (const [x, q, r] of [[-15, -3.4, 2], [-10, -2.6, 2.7], [-4, -1.4, 3.1], [2, -0.8, 2.6]]) o.push(E(R.bassd, x + X, y + q, r, r * 0.8, { soft: 1 }));
    // near leg
    o.push(C(R.bass, -4 + X, -8, 4.4, -4 + X - st, -3, 3), E(R.fin, -1.4 + X - st, -1.9, 6, 2.4)); for (const d of [0.4, 2.6]) o.push(D('#5a6020', d + X - st, -1.2, 0.5, 1));
    // head, turned back toward us
    o.push(E(R.bass, hx + 1, hy, 13, 12, { g: 'hd', soft: 1 }));
    o.push(C(R.bassd, hx - 8, hy - 7, 0.9, hx - 9.6, hy + 1, 0.9, { soft: 1, g: 'gl' }), C(R.bassd, hx - 9.6, hy + 1, 0.9, hx - 7, hy + 8, 0.9, { soft: 1, g: 'gl' }));
    // underbite: the lower jaw sticks out like a drawer
    const jo = l ? 2.4 : 0;
    o.push(P(R.gum, [[hx - 5, hy + 3], [hx + 14, hy + 1.6], [hx + 15, hy + 6 + jo], [hx - 3, hy + 7 + jo]], 0.1, { g: 'mo' }));
    o.push(C(R.belly, hx - 2.6, hy + 8.4 + jo, 4.2, hx + 13, hy + 7.4 + jo, 4.4, { g: 'jw' }), C(R.bass, hx - 3, hy + 11 + jo, 2.8, hx + 12, hy + 10.6 + jo, 2.9, { g: 'jw', soft: 1, up: -0.1 }));
    for (const [x, h] of [[-1.6, 3.4], [3.4, 2.6], [8, 2.6], [13.6, 4]]) o.push(P(R.paper, [[hx + x - 1.5, hy + 5.6 + jo], [hx + x + 1.5, hy + 5.4 + jo], [hx + x + 0.2, hy + 5 + jo - h]], 0.9, { g: 'to' + x }));
    o.push(C(R.bass, hx - 5, hy + 2.6, 1.7, hx + 13, hy + 0.4, 1.9, { g: 'ul', up: 0.08 })); // upper lip
    for (const [x, h] of [[-1.6, 3.4], [13.6, 4]]) o.push(P(R.paper, [[hx + x - 1.4, hy + 5.6 + jo], [hx + x + 1.4, hy + 5.4 + jo], [hx + x + 0.2, hy + 5 + jo - h]], 0.9, { g: 'tp' + x }));
    // eyes: one big and worried, looking back past us at whatever is coming
    const e1 = [hx - 1.6, hy - 5.4], e2 = [hx + 9.4, hy - 6.6];
    o.push(E(R.bass, e2[0], e2[1], 4.6, 4.6, { up: 0.05 }), E(R.bass, e1[0], e1[1], 6.2, 6, { up: 0.08 }));
    if (blink || z) o.push(D(INK, e1[0], e1[1] + 1, 4, 0.7), D(INK, e2[0], e2[1] + 1, 2.8, 0.7));
    else o.push(D(INK, e1[0], e1[1], 5.1, 5), D('#fff6dc', e1[0], e1[1], 4.4, 4.3), D('#e0a838', e1[0] - 1.4, e1[1] + 0.4, 2.4, 2.5), D(INK, e1[0] - 1.8, e1[1] + 0.4, 1.4, 1.7), D(WHITE, e1[0] - 2.6, e1[1] - 0.8, 0.7), D(INK, e2[0], e2[1], 3.6, 3.7), D('#fff6dc', e2[0], e2[1], 2.9, 3), D(INK, e2[0] - 1.1, e2[1] + 0.3, 1.2, 1.5), D(WHITE, e2[0] - 1.6, e2[1] - 0.5, 0.5));
    o.push(C(R.bassd, e1[0] - 5, e1[1] - 4.4, 1.2, e1[0] + 2.4, e1[1] - 8 - k * 0.4, 1.2, { up: -0.1 }), C(R.bassd, e2[0] + 4, e2[1] - 3.2, 1, e2[0] - 1.4, e2[1] - 6.6 - k * 0.4, 1, { up: -0.1 })); // worry
    if (!z) o.push(E(R.bag, hx - 11, hy - 9 + ((t * 2) % 1) * 3, 1.1, 1.8, { glow: 1, up: 0 })); // a bead of sweat
    // side fin feeling the way behind it
    const fx = -3 + X, fy = y + 3;
    for (const [i, a] of [[0, 2.72], [1, 3.02], [2, 3.34]]) o.push(C(R.fin, fx, fy, 2.4, fx + Co(a) * (10 + l * 3), fy + S(a) * 11 + k * 1.1, 1.5, { g: 'pf' + i, up: 0.08 }));
    return o;
  },
};
export const BOX2 = { landroach: [92, 86], honkadove: [76, 66], cartwheeze: [80, 58], bassackward: [78, 60] };
