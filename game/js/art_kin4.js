// The river's monsters, as shapes. Same rules as art_kin.js: t is the breathing cycle, all face left, feet at 0.
// Acts: idle, hit (attack also works), hurt, sleep. The two bosses also have wind.
import { ramp, E, C, D, P, hash, noise } from './pix.js';

const R = {
  ash: ramp('#1a161c', '#352e34', '#50464a', '#6e6260', '#928478', '#b8aa98'),
  ashd: ramp('#141016', '#282228', '#3c3438', '#544a4a', '#6e6460'),
  cream: ramp('#4a3226', '#a07c58', '#cdab7e', '#e8cfa3', '#f7e8c8', '#fff8e4'),
  fire: ramp('#7a2412', '#c8401c', '#ee6c22', '#fa9c34', '#ffc95a', '#fff0a8'),
  smoke: ramp('#2a2632', '#4a4452', '#686070', '#8a8290', '#b0a8b0', '#d6d0d0'),
  iron: ramp('#16141c', '#2c2a34', '#44424e', '#60606e', '#8a8c9a', '#c0c4cc'),
  white: ramp('#2c3444', '#8494ac', '#b4c2d2', '#d8e2ea', '#f2f6f8', '#ffffff'),
  spot: ramp('#101018', '#1c1e2a', '#2a2e3e', '#3e4458', '#5a6278'),
  wave: ramp('#12406a', '#1f6ca0', '#3496c8', '#5cc0e4', '#9ce4f4', '#e4fbff'),
  deep: ramp('#0e2048', '#1c3c78', '#2c5ca4', '#4684c8', '#7cb4e4', '#c4e4f8'),
  goose: ramp('#3a3440', '#9a94a0', '#c4bebe', '#e2dcd4', '#f6f2e8', '#ffffff'),
  wing: ramp('#2e2a34', '#5e5864', '#847c82', '#a89ea0', '#cac0bc', '#e8e0d8'),
  bill: ramp('#5a2408', '#c05c14', '#e8861c', '#f8ac38', '#fcd070', '#fff0b8'),
  visor: ramp('#0a3020', '#146040', '#1f8c58', '#3cb878', '#84e0a8', '#d4fce0'),
  tie: ramp('#3a0a14', '#841c2c', '#b83038', '#dc5450', '#f49080'),
  gold: ramp('#4a300c', '#94681a', '#c89a2c', '#ecc84c', '#fcec98', '#ffffff'),
  hay: ramp('#4a300c', '#9c7020', '#c89a34', '#e4bc50', '#f6dc84', '#fff6c4'),
  hayd: ramp('#3a240a', '#74501a', '#9a7228', '#b88e3a', '#d4ac58'),
  puff: ramp('#6c7484', '#b4bcc4', '#d8dce0', '#f0f2f2', '#ffffff', '#ffffff'),
  stem: ramp('#16301a', '#2c5a2c', '#468038', '#6ea84a', '#a2d06c'),
  nose: ramp('#5a1418', '#b8343c', '#e45c58', '#f88c80', '#ffc8bc'),
  rust: ramp('#2a120e', '#5e2c1a', '#8e4a24', '#ba6e34', '#dc9c58', '#f8d49a'),
  steel: ramp('#1e2432', '#4a5468', '#7c889c', '#aebac8', '#dce6ee', '#ffffff'),
  tape: ramp('#34363e', '#6c707c', '#9498a2', '#b8bcc2', '#dcdee0', '#ffffff'),
  hose: ramp('#0e2a14', '#1f5a28', '#348a3c', '#58b454', '#94dc7c'),
  zap: ramp('#4a0c58', '#9c28b0', '#d048d8', '#f484ec', '#ffc8f8', '#ffffff'),
  brel: ramp('#1a1430', '#38285c', '#583c88', '#7c58b0', '#a884d4'),
  tire: ramp('#14141a', '#24242c', '#34363f', '#4a4c56', '#666a74'),
  hull: ramp('#3a0c10', '#8a1f20', '#bc3428', '#e0553a', '#f48a5c', '#ffc49a'),
  hulld: ramp('#2a080c', '#5e1418', '#842420', '#a83a2c', '#c85c40'),
  rib: ramp('#3a2010', '#7a4a22', '#a87034', '#d09a50', '#ecc480', '#fff0c0'),
  vest: ramp('#5a2a04', '#c86810', '#f08c1c', '#ffb23c', '#ffd880', '#fff4c8'),
  gum: ramp('#3a0a1c', '#701c34', '#a4384c', '#d06470'),
};
const INK = '#1a1218', WHITE = '#ffffff', PI2 = Math.PI * 2, S = Math.sin, Co = Math.cos;
const path = (r, q, r0, r1, o = {}) => q.slice(1).map((b, i) => { const n = q.length - 1, a = q[i]; return C(r, a[0], a[1], r0 + (r1 - r0) * i / n, b[0], b[1], r0 + (r1 - r0) * (i + 1) / n, o); });
const hitting = act => act === 'hit' || act === 'attack' ? 1 : 0;
const shut = (x, y, r) => D(INK, x, y + 0.6, r, 0.6);
const eye = (x, y, r, col, look = -0.3) => [D(INK, x, y, r + 0.7, r + 0.9), D(col, x, y, r, r + 0.2), D(INK, x + look * r, y + 0.1, r * 0.55, r * 0.78), D(WHITE, x - r * 0.4, y - r * 0.5, r * 0.34, r * 0.34)];
const squint = (x, y, r, d) => [C([[26, 18, 24], [26, 18, 24]], x - r * d, y - r * 0.8, 0.7, x + r * d, y, 0.7, { soft: 1, glow: 1 }), C([[26, 18, 24], [26, 18, 24]], x + r * d, y, 0.7, x - r * d, y + r * 0.8, 0.7, { soft: 1, glow: 1 })];
const fur = (k, a = 0.16) => (x, y) => (noise(x * 0.9 + 40, y * 0.4 + 40, k) - 0.5) * a * 2;

export const DRAW4 = {
  dozember(t, act, blink) { // Kindlaze, grown: a fireplace that learned to nap standing up
    const b = S(t * PI2), l = hitting(act), h = act === 'hurt' ? 1 : 0, z = act === 'sleep', g = S(t * PI2 * 2) * 0.5, o = [];
    const hx = -8 - l * 5 + h * 3, hy = -43 + b + (z ? 5 : 0) + l * 3;
    // smoke off the shoulders, always drifting
    for (const [x, y, r, k] of [[12, -50, 5.4, 0], [19, -57, 4.2, 2], [14, -63, 3.2, 4]]) o.push(E(R.smoke, x + S(t * PI2 + k) * 1.8, y + b, r, r * 0.86, { g: 'sm' + k, up: 0.05 }));
    // far arm, knuckles on the ground
    o.push(C(R.ashd, 14, -33 + b, 6, 25, -18, 5, { g: 'fa' }), C(R.ashd, 25, -18, 5, 23, -4, 4.6, { g: 'fa' }));
    for (const d of [-3, 0, 3]) o.push(C(R.cream, 22 + d, -3, 1.4, 20.6 + d, 0.4, 0.7));
    // legs and a body like a hearth
    o.push(E(R.ashd, -7, -3.4, 7, 4.4), E(R.ashd, 11, -3.4, 7, 4.4));
    o.push(C(R.ash, 4, -14 + b * 0.4, 16, 1, -30 + b * 0.8, 13, { g: 'bd', tex: fur(3, 0.2) }));
    // the grate: an iron arch with a fire going behind it
    o.push(E(R.iron, -3, -15 + b * 0.4, 9.8, 11.4, { cut: -6 }), E(R.fire, -3, -14.6 + b * 0.4, 7.4, 9, { glow: 1, up: 0.02 + g * 0.2, cut: -7.4, tex: (x, y) => (noise(x * 0.34, y * 0.3 + t * 3, 5) - 0.5) * 1.1 + (y + 14) * 0.05 }));
    for (const x of [-7.4, -3, 1.4]) o.push(C(R.iron, x, -22.6 + b * 0.4 + Math.abs(x + 3) * 0.3, 0.8, x, -7, 0.8, { g: 'gr' }));
    o.push(C(R.iron, -12, -6.4, 1.5, 6, -6.4, 1.5, { g: 'gr2' }));
    // cracks of ember through the coat
    for (const [x, y, x2, y2, r] of [[14, -30, 17, -24, 1.8], [16, -20, 13, -13, 1.6], [9, -37, 13, -35, 1.5], [-12, -31, -9, -28, 1.2]]) o.push(C(R.fire, x, y + b * 0.6, r, x2, y2 + b * 0.6, r * 0.6, { glow: 1, up: 0.05 + g * 0.3 }));
    // the near arm: long enough to do it from here. Before the head, so the shoulder stays under the chin
    const ax = l ? -36 : h ? -20 : -21, ay = l ? -23 : -5 + b * 0.3, ex2 = l ? -24 : -23, ey2 = l ? -27 : -20;
    o.push(C(R.ash, -10, -33 + b * 0.8, 6.6, ex2, ey2, 5.4, { g: 'arm', tex: fur(8) }), C(R.ash, ex2, ey2, 5.4, ax, ay, 5, { g: 'arm', tex: fur(8) }), C(R.fire, ex2 + 4, ey2 - 3, 1.3, ex2 + 9, ey2 - 6.4, 0.9, { glow: 1, up: 0.1 }));
    for (const d of [-3.4, 0, 3.4]) o.push(C(R.cream, ax + (l ? -3 : d), ay + (l ? d : 2.4), 1.6, ax + (l ? -10 : d - 1.6), ay + (l ? d + 2.4 : 5.4), 0.8));
    // a mane of slow flame
    for (const [x, y, hh, k] of [[13, -1, 9, 2.6], [9, -7, 13, 0.4], [3, -10, 15, 1.6], [-4, -10, 12, 3], [-9, -7, 8, 4.4]]) { const w = S(t * PI2 + k) * 1.8, u = z ? 0.4 : l ? 1.25 : 1; o.push(C(R.fire, hx + x, hy + y, 4, hx + x + 3.4 + w, hy + y - hh * u, 0.8, { glow: 1, up: 0.05, g: 'h' + k }), C(R.fire, hx + x, hy + y + 0.8, 2.1, hx + x + 2 + w * 0.7, hy + y - hh * 0.55 * u, 0.5, { glow: 1, up: 0.5, g: 'f' + k })); }
    o.push(E(R.ash, hx, hy, 13.4, 11, { g: 'hd', tex: fur(5) }), E(R.cream, hx - 2.8, hy + 1.6, 10.2, 8, { soft: 1 }));
    o.push(C(R.ash, hx - 7, hy + 0.2, 2.3, hx - 12, hy + 3.6, 1.5, { soft: 1 }), C(R.ash, hx + 2.2, hy + 0.2, 2.4, hx + 7.6, hy + 3.8, 1.5, { soft: 1 }));
    const ex = hx - 7.2, e2 = hx + 2.4, ey = hy + 0.2;
    if (h) o.push(...squint(ex, ey, 2.2, 1), ...squint(e2, ey, 2.2, -1)); else if (blink || z) o.push(D('#f7e8c8', ex, ey + 0.6, 2.1, 0.6), D('#f7e8c8', e2, ey + 0.6, 2.1, 0.6));
    else for (const x of [ex, e2]) o.push(D('#ffb63c', x, ey + 0.5, 2.3, 1.7), D(INK, x - 0.5, ey + 0.6, 1.2, 1.3), D(WHITE, x - 1, ey, 0.6), C(R.ash, x - 2.6, ey - 1.1, 0.9, x + 2.6, ey - 0.9, 0.9, { soft: 1, g: 'lid' + x })); // never fully open
    o.push(D('#3a2a28', hx - 3.4, hy + 3.6, 2.3, 1.5)); if (l || h) o.push(D('#5a1c14', hx - 3.8, hy + 7, 3.4, 2.4), D('#ff9c40', hx - 3.8, hy + 7.9, 2.1, 1.2)); else o.push(D('#6a4a3c', hx - 4, hy + 6.4, 2.2, 0.55));
    return o;
  },
  monsoonel(t, act, blink) { // Penillon, grown: a tall wet dog wearing two weather systems
    const b = S(t * PI2) * 0.9, l = hitting(act), h = act === 'hurt' ? 1 : 0, z = act === 'sleep', fl = S(t * PI2) * (l ? 4 : 2) + (h ? 5 : 0), o = [], Y = z ? 9 : 0;
    const hx = -17 - l * 5 + h * 3, hy = -41 + b - l + Y;
    const ear = (x, y, d, k, up) => { const g = 'ear' + k, w = fl * d; return [ // a wing the size of a sail
      E(R.spot, x + 12 * d + w * 0.6, y - 13 - Math.abs(fl) * 0.5, 11.4, 15, { a: 0.55 * d, g, up }), E(R.spot, x + 12.6 * d + w * 0.3, y + 3.4, 8.6, 9, { a: -0.34 * d, g, up }), C(R.spot, x + 15 * d, y + 9, 3.2, x + 17 * d + w * 0.6, y + 17, 1, { g, up }),
      E(R.deep, x + 12.2 * d + w * 0.6, y - 13.4 - Math.abs(fl) * 0.5, 8.8, 12.2, { a: 0.55 * d, g, soft: 1, up: up + 0.05, tex: (q, r) => (noise(q * 0.3, r * 0.3 + t * 2, 6) - 0.5) * 0.5 }), E(R.wave, x + 12.8 * d + w * 0.3, y + 3.4, 6, 6.2, { g, soft: 1, up: up + 0.08 }), E(R.wave, x + 10 * d + w * 0.5, y - 9, 4.6, 6.4, { a: 0.55 * d, g, soft: 1, up: up + 0.12 }),
      C(R.spot, x + 2 * d, y - 2, 1, x + 15 * d + w * 0.6, y - 23, 0.6, { g, soft: 1 }), C(R.spot, x + 2 * d, y - 1, 0.9, x + 21 * d + w * 0.5, y - 12, 0.5, { g, soft: 1 }), C(R.spot, x + 3 * d, y + 1, 0.8, x + 17 * d + w * 0.3, y + 8, 0.5, { g, soft: 1 }),
      E(R.white, x + 18 * d + w * 0.6, y - 21, 1.7, 1.9, { g, soft: 1 }), E(R.white, x + 21 * d + w * 0.5, y - 14, 1.3, 1.4, { g, soft: 1 }), E(R.white, x + 17.4 * d + w * 0.3, y + 6.6, 1.2, 1.2, { g, soft: 1 })]; };
    // tail: a wave on its way over
    o.push(...path(R.wave, [[17, -25 + Y], [26, -30 + Y], [30, -41 + fl * 0.5 + Y], [25, -49 + fl * 0.8 + Y], [18, -47 + fl * 0.9 + Y], [18, -42 + fl * 0.9 + Y]], 4.4, 1.6, { g: 'tl' }), ...path(R.deep, [[20, -26 + Y], [28.6, -33 + Y], [31, -42 + fl * 0.5 + Y]], 1.8, 0.8, { g: 'tl', soft: 1 }), E(R.white, 27, -51 + fl * 0.8 + Y, 3.4, 2.2, { soft: 1 }), E(R.white, 20, -51 + fl * 0.8 + Y, 2.2, 1.6, { soft: 1 }), E(R.white, 32.6, -45 + fl * 0.5 + Y, 1.6, 2.4, { soft: 1 }));
    o.push(...ear(hx - 2, hy - 5, -1, 0, -0.12));
    const leg = (x, x2, y2, g, up = 0) => z ? [E(R.white, x - 3, -2.4, 5, 2.6, { g, up })] : [C(R.white, x, -17, 4, x2, y2 - 2, 2.9, { g, up }), E(R.wave, x2 - 1, y2 - 1.6, 3.8, 1.9, { g, up }), E(R.white, x2 + 1.2, y2 - 9, 1.8, 3.6, { g, up, a: -0.3 })];
    o.push(...leg(15, 17 + l * 3, 0, 'l1', -0.14), ...leg(-5, -4 - l * 7, -l * 5, 'l2', -0.14));
    o.push(C(R.white, 13, -22 + b * 0.5 + Y, 9.4, -7, -24 + b * 0.7 + Y, 10, { g: 'bd', tex: fur(3, 0.12) }));
    for (const [x, y, rx, ry] of [[12, -28, 5.4, 3.8], [3, -18, 3.6, 2.6], [19, -19, 2.8, 3.6], [2, -31, 2.6, 1.8]]) o.push(E(R.spot, x, y + b * 0.5 + Y, rx, ry, { soft: 1 }));
    // a ruff of foam
    for (const [x, y, r] of [[-9, -33, 6], [-15, -28, 6.4], [-16, -21, 5.4], [-11, -17, 4.4], [-5, -29, 5]]) o.push(E(R.white, x - l * 2, y + b * 0.7 + Y, r, r * 0.9, { g: 'rf', up: 0.05 }));
    o.push(E(R.wave, -15 - l * 2, -23 + b * 0.7 + Y, 2, 3.2, { glow: 1, up: 0.1 }));
    o.push(...leg(18, 20 + l * 4, 0, 'l3'), ...leg(-11, -13 - l * 9, -l * 7, 'l4'));
    o.push(E(R.white, hx, hy, 10.6, 9.2, { g: 'hd' }), C(R.white, hx - 5, hy + 2.6, 5.4, hx - 12.4, hy + 4.2, 3.6, { g: 'hd' }), E(R.spot, hx + 3.6, hy - 1.6, 5, 5, { soft: 1 }), E(R.white, hx - 2, hy - 7.4, 1.6, 3, { soft: 1 }));
    for (const [x, y] of [[2, -9], [-1, -11.4], [-4, -9.4]]) o.push(E(R.wave, hx + x, hy + y + b * 0.3, 2.2, 3, { g: 'tf', a: -0.4 })); // a wet forelock
    o.push(...ear(hx + 4, hy - 5, 1, 1, 0));
    const ex = hx - 5.8, e2 = hx + 2.8, ey = hy - 0.8;
    if (h) o.push(...squint(ex, ey, 2, 1), D('#8494ac', e2, ey, 3, 3), ...squint(e2, ey, 2, -1)); else if (blink || z) o.push(shut(ex, ey, 2), D('#d8e2ea', e2, ey + 0.4, 2.2, 0.6));
    else o.push(D(INK, ex, ey, 2, 2.6), D('#5cc0e4', ex + 0.2, ey + 1.2, 1.2, 1), D(WHITE, ex - 0.7, ey - 1, 0.8), D('#8494ac', e2, ey, 2.7, 3.2), D(INK, e2, ey, 2.1, 2.7), D('#5cc0e4', e2 + 0.2, ey + 1.2, 1.3, 1), D(WHITE, e2 - 0.7, ey - 1, 0.8));
    o.push(D(INK, hx - 15.4, hy + 2.6, 2.1, 1.7), D('#6a7488', hx - 16, hy + 2, 0.7));
    if (l || h) o.push(D('#4a1c2c', hx - 10, hy + 7, 3.6, 2.4), D('#f08aa0', hx - 10.6, hy + 8, 2.1, 1.2)); else o.push(D('#5a6278', hx - 11, hy + 6.6, 2.4, 0.55));
    return o;
  },
  gooselender(t, act, blink) { // a goose with a green visor, a tie and all day
    const b = S(t * PI2) * 0.7, l = hitting(act), h = act === 'hurt' ? 1 : 0, z = act === 'sleep', o = [], k = S(t * PI2 + 1);
    const hx = z ? 2 : l ? -25 : -11 + h * 4, hy = z ? -21 : l ? -27 : -41 + b + h * 3;
    o.push(...path(R.wing, [[14, -17], [21, -21 + b], [25, -20 + b]], 4.6, 1.2, { g: 'tl' }), C(R.goose, 14, -14, 4, 22, -16 + b, 1.4, { g: 'tl2' }));
    if (!z) for (const [x, d] of [[6, -0.1], [-1, 0]]) o.push(C(R.bill, x, -9, 1.5, x - (d ? 0 : l * 4), -1.6, 1.3, { g: 'lg' + x, up: d }), P(R.bill, [[x - 6.4 - (d ? 0 : l * 4), 0], [x - 1 - (d ? 0 : l * 4), -2.6], [x + 2 - (d ? 0 : l * 4), 0]], 0.5 + d, { g: 'ft' + x }));
    o.push(E(R.goose, 4, -15 + b * 0.4 + (z ? 7 : 0), 14.4, 10, { g: 'bd', a: -0.1, tex: (x, y) => (noise(x * 0.5, y * 0.8, 3) - 0.5) * 0.12 }));
    // the neck, then the wing over it
    o.push(...(z ? path(R.goose, [[-6, -14], [-9, -21], [-4, -25], [1, -21]], 5, 4, { g: 'nk' }) : path(R.goose, [[-5, -19 + b * 0.4], [-11 - l * 3, -26 + b * 0.5], [l ? -18 : -9 + h * 2, l ? -29 : -33 + b * 0.8], [hx + 2, hy + 2]], 5.4, 3.6, { g: 'nk' })));
    const u = l ? -7 : h ? -5 : 0, wy = -17 + b * 0.5 + (z ? 7 : 0);
    o.push(E(R.wing, 7, wy + u * 0.6, 11.4, 6.4, { a: 0.16 - u * 0.05, g: 'wg' })); for (const [x, y, q] of [[15, 1.6, 0.4], [13, 4, 0.3], [9.4, 5.6, 0.2]]) o.push(C(R.wing, x - 7, wy + y - 3 + u * 0.4, 2.6, x + 5, wy + y + u, 1.3, { g: 'wf' + x }));
    o.push(C(R.goose, 0, wy - 3.4 + u * 0.4, 0.7, 12, wy - 2 + u * 0.7, 0.6, { g: 'wg', soft: 1 }));
    if (!z) { const nx = l ? -16 : -11, ny = l ? -25 : -25 + b * 0.6; o.push(P(R.tie, [[nx - 2.4, ny], [nx + 1.8, ny], [nx + 0.4, ny + 3], [nx - 1.2, ny + 3]], 0.7, { g: 'ti' }), P(R.tie, [[nx - 1.2, ny + 3], [nx + 0.4, ny + 3], [nx + 2 + k * 0.4, ny + 11], [nx - 0.6 + k * 0.4, ny + 13.6], [nx - 3 + k * 0.4, ny + 11]], 0.55, { g: 'ti', tex: (x, y) => (Math.floor((x + y) / 2.4) & 1) * 0.3 })); }
    // head, bill, glasses, visor
    o.push(E(R.goose, hx, hy, 5.8, 5, { g: 'hd' })); const op = l || h ? 1 : 0;
    if (op) o.push(P(R.bill, [[hx - 4, hy + 2], [hx - 12, hy + 6], [hx - 3.4, hy + 4.6]], 0.34, { g: 'b2' })); o.push(C(R.bill, hx - 5, hy + 0.8, 2.6, hx - 12, hy + 1.8 - op, 1.3, { g: 'bl' }), D('#5a2408', hx - 9.4, hy + 0.6 - op * 0.6, 0.8, 0.5));
    if (h) o.push(...squint(hx - 2, hy - 0.6, 1.6, 1)); else if (blink || z) o.push(shut(hx - 2, hy - 0.8, 1.6)); else o.push(D(INK, hx - 2, hy - 0.6, 1.5, 1.7), D(WHITE, hx - 2.5, hy - 1.2, 0.6));
    if (!z) { for (let i = 0; i < 10; i++) { const a = i / 10 * PI2; o.push(D('#ecc84c', hx - 2 + Co(a) * 3.1, hy - 0.5 + S(a) * 3.1, 0.55, 0.55)); } o.push(D('#ecc84c', hx + 3, hy - 0.9, 2.2, 0.45)); }
    o.push(C(R.visor, hx + 4.4, hy - 3.8, 1.2, hx - 4.4, hy - 4.4, 1.3, { g: 'vs' }), P(R.visor, [[hx - 3, hy - 5.4], [hx - 11, hy - 4.6], [hx - 11.4, hy - 3.2], [hx - 3, hy - 3.2]], 0.72, { g: 'vs' }));
    return o;
  },
  hayfeever(t, act, blink) { // a hay bale with an allergy to itself
    const b = S(t * PI2) * 0.7, l = hitting(act), h = act === 'hurt' ? 1 : 0, z = act === 'sleep', o = [], sw = act === 'idle' && t > 0.6 ? (t - 0.6) * 1.6 : 0; // always about to
    const x0 = -l * 5 + h * 2, y0 = -15 + b * 0.4;
    for (const [x, y, k] of [[11, -26, 0], [5, -31, 1], [-3, -30, 2]]) { const w = S(t * PI2 + k) * 1.4; o.push(C(R.stem, x0 + x * 0.8, -20, 0.9, x0 + x + w, y, 0.8, { g: 'st' + k })); for (let i = 0; i < (l ? 5 : 9); i++) { const a = i * 0.7 + k; o.push(E(R.puff, x0 + x + w + Co(a) * 2.8, y - 2 + S(a) * 2.6, 1.7, 1.7, { g: 'pf' + k, up: 0.1 })); } }
    if (l) for (let i = 0; i < 9; i++) o.push(E(R.puff, x0 - 22 - hash(i, 1, 4) * 9, -24 + hash(i, 2, 4) * 20, 1.3, 1.3, { up: 0.2 }));
    for (const [x, u] of [[9, -0.15], [-7, 0]]) o.push(C(R.hayd, x + x0 * 0.6, -6, 3, x + x0 * 0.6 - 0.6, -1.8, 2.8, { g: 'l' + x, up: u }));
    const straw = (x, y) => (hash(Math.floor(x * 0.55 + y * 0.12), Math.floor(y * 1.25), 7) - 0.5) * 0.5;
    o.push(C(R.hay, x0 + 7, y0, 13, x0 - 4, y0 - 0.6, 12.4 + sw * 2, { g: 'bd', tex: straw }));
    for (const x of [8, -1]) o.push(...path(R.rust, [[x0 + x + 1.4, y0 - 12.6], [x0 + x - 1.4, y0 - 5], [x0 + x - 1.6, y0 + 4], [x0 + x + 1, y0 + 11.6]], 0.8, 0.8, { g: 'tw' + x, soft: 1 }));
    for (let i = 0; i < 15; i++) { const a = -0.3 - i * 0.33, r = 12.6; o.push(C(R.hay, x0 + 4 + Co(a) * (r + 2), y0 + S(a) * r, 0.8, x0 + 4 + Co(a) * (r + 7), y0 + S(a) * (r + 4), 0.35, { g: 'sp' + i, up: hash(i, 3, 2) * 0.2 - 0.1 })); }
    const fx = x0 - 11, fy = y0 - 1 - sw * 2.4;
    o.push(E(R.hay, fx + 2, fy + 1, 7.6, 7.4, { soft: 1, up: 0.12 }));
    if (l || h || sw > 0.3) o.push(...squint(fx - 3, fy - 2.4, 1.8, 1), ...squint(fx + 4.6, fy - 2.4, 1.8, -1)); else if (blink || z) o.push(shut(fx - 3, fy - 2.4, 1.8), shut(fx + 4.6, fy - 2.4, 1.8));
    else for (const x of [fx - 3, fx + 4.6]) o.push(D('#d87468', x, fy - 2.2, 2.7, 2.6), D('#fff4ec', x, fy - 2.4, 2, 1.8), D(INK, x - 0.4, fy - 2.2, 1, 1.2), D('#8cd4f0', x + 0.4, fy + 0.6, 0.8, 1.2)); // red, wet eyes
    o.push(E(R.nose, fx - 1.4, fy + 2.2, 3.5, 2.9, { up: 0.05, g: 'ns' })); if (!l) o.push(D('#a8e0d8', fx - 1 + S(t * PI2) * 0.3, fy + 5.6 + t * 1.6, 0.8, 1.6));
    if (l) o.push(D('#5a1c20', fx - 1, fy + 7, 3.4, 2.8), D('#f08a80', fx - 1, fy + 8, 2, 1.4)); else o.push(D('#6a4420', fx + 0.6, fy + 6.6 - sw, 1.8, 0.6 + sw * 2));
    return o;
  },
  clatterleft(t, act, blink) { // what was left of the machine, taped into something that's angry about it
    const l = hitting(act), h = act === 'hurt' ? 1 : 0, u = act === 'wind' ? 1 : 0, z = act === 'sleep', j = S(t * PI2 * 3) * 0.6, b = S(t * PI2) * 0.8, o = [], X = -l * 5 + h * 3;
    const bat = (x, y, s, g, k) => [P(R.iron, [[x - 6 * s, y - 5 * s], [x + 6 * s, y - 5 * s], [x + 6 * s, y + 5 * s], [x - 6 * s, y + 5 * s]], 0.42, { g }), P(R.tie, [[x - 6 * s, y - 1.6 * s], [x + 6 * s, y - 1.6 * s], [x + 6 * s, y + 1.6 * s], [x - 6 * s, y + 1.6 * s]], 0.6, { g }), E(R.steel, x - 3.4 * s, y - 6 * s, 1.5 * s, 1.5 * s, { g: g + 1 }), E(R.gold, x + 3.4 * s, y - 6 * s, 1.5 * s, 1.5 * s, { g: g + 1 }), ...(k ? [D('#ffc8f8', x, y, 1.4, 1.4)] : [])];
    // the umbrella it wears, open, with a tear in it
    const ux = 4 + X + b * 0.5, uy = -66 + b - u * 4; o.push(C(R.steel, ux, uy + 2, 1.1, 5 + X, -42, 1.1, { g: 'po' }), { k: 'dome', x: ux, y: uy, rx: 21, ry: 13, n: 6, sc: 3.4, ramps: [R.brel, R.tie], ramp: R.brel, g: 'um' }, C(R.steel, ux, uy - 13, 0.9, ux, uy - 16, 0.7));
    // hoses: one back, one that is an arm
    const wob = q => S(t * PI2 + q) * 2; o.push(...path(R.hose, [[16 + X, -34], [30 + X + wob(0), -40], [36 + X, -27 + wob(1)], [30 + X, -13], [36 + X, -3]], 2.6, 2.4, { g: 'h1' }), E(R.steel, 36 + X, -2.4, 3.4, 2.2));
    // the cart: a basket of wire, a bad wheel, mostly tape
    for (const [x, d] of [[14, -0.1], [-11, 0]]) o.push(C(R.steel, x + X * 0.5, -14, 1.3, x + X * 0.3, -6, 1.3, { up: d, g: 'cl' + x }), E(R.tire, x + X * 0.3 + (x < 0 ? -2 : 0), -4.4, 4.6, 4.4, { g: 'wh' + x }), E(R.steel, x + X * 0.3 + (x < 0 ? -2 : 0), -4.4, 1.7, 1.7, { g: 'wh' + x, soft: 1 }));
    const mesh = (x, y) => { const q = ((x - y * 0.14) % 4.4 + 44) % 4.4, r = ((y % 4.4) + 44) % 4.4; return q < 1.3 || r < 1.3 ? 0.34 : -0.4; };
    o.push(P(R.rust, [[-20 + X, -36 + j], [22 + X, -38 + j], [17 + X * 0.6, -13], [-14 + X * 0.6, -13]], 0.5, { g: 'ck', tex: mesh }), C(R.steel, -21 + X, -36 + j, 1.9, 23 + X, -38 + j, 1.9, { g: 'rm' }), C(R.steel, -14.6 + X * 0.6, -13, 1.6, 17.6 + X * 0.6, -13, 1.6, { g: 'rm2' }));
    o.push(...bat(11 + X, -42 + j, 1, 'b1', u), ...bat(-5 + X, -23, 1.1, 'b2', 0), P(R.tape, [[-13 + X, -26], [4 + X, -28], [4.4 + X, -24], [-12.6 + X, -22]], 0.7, { g: 'tp' }), P(R.tape, [[9 + X, -34], [15 + X, -20], [12 + X, -18.6], [6 + X, -32.6]], 0.6, { g: 'tq' }));
    // its head: the jug, full, with a face somebody drew on it and it kept
    const hx = -12 + X * 1.4, hy = -46 + b + j * 0.5 + h * 2, f = u ? 0.5 : 0.1;
    o.push(E(R.steel, hx, hy, 12.4, 11.4, { g: 'jg', up: -0.12 }), E(R.zap, hx, hy + 0.8, 10.4, 9.4, { g: 'jg', soft: 1, glow: 1, up: f - 0.1, tex: (x, y) => (noise(x * 0.3 + 9, y * 0.3 + t * 2.4, 8) - 0.5) * 0.7 }), C(R.steel, hx - 3.4, hy - 11, 4, hx + 3.4, hy - 11.4, 4, { g: 'nk' }), C(R.tape, hx - 5, hy - 13.6, 2.1, hx + 5, hy - 14, 2.1, { g: 'cp' }), C(R.white, hx - 8, hy - 5.4, 0.8, hx - 6, hy - 7.6, 0.7, { soft: 1, glow: 1, up: 0.4, g: 'gl' }));
    if (h) o.push(...squint(hx - 5, hy - 0.6, 2.2, 1), ...squint(hx + 4, hy - 0.6, 2.2, -1)); else if (blink || z) o.push(shut(hx - 5, hy - 0.8, 2.2), shut(hx + 4, hy - 0.8, 2.2)); else o.push(D(INK, hx - 5, hy - 0.8, 2.4, 3), D('#fff0a8', hx - 5.3, hy - 1, 1, 1.4), D(INK, hx + 4, hy - 1.2, 2.9, 3.6), D('#fff0a8', hx + 3.6, hy - 1.4, 1.3, 1.7), C([[26, 18, 24], [26, 18, 24]], hx - 8, hy - 5, 0.7, hx - 3, hy - 3.6, 0.7, { soft: 1, glow: 1 }), C([[26, 18, 24], [26, 18, 24]], hx + 1.4, hy - 4.4, 0.7, hx + 7, hy - 6.4, 0.7, { soft: 1, glow: 1 }));
    const mw = l || u ? 3.2 : 1.3; o.push(D(INK, hx - 1, hy + 5.4, 6, mw)); for (const x of [-4.6, -1.6, 1.4]) o.push(P(R.white, [[hx + x, hy + 5.4 - mw * 0.8], [hx + x + 2, hy + 5.4 - mw * 0.8], [hx + x + 1, hy + 5.4 + mw * 0.3]], 0.9));
    // the arm: a nozzle on a hose
    const q = l ? [[-18 + X, -32], [-30 + X, -38], [-42 + X, -31], [-46 + X, -25]] : u ? [[-18 + X, -32], [-32, -40 + wob(2)], [-38, -56], [-30, -66]] : [[-18 + X, -32], [-31 + wob(2), -30], [-34, -18 + wob(1) * 0.4], [-29, -9]];
    o.push(...path(R.hose, q, 3, 2.7, { g: 'h2' })); const [nx, ny] = q[3], [px, py] = q[2], n = Math.hypot(nx - px, ny - py), dx = (nx - px) / n, dy = (ny - py) / n; o.push(C(R.gold, nx, ny, 3.2, nx + dx * 5, ny + dy * 5, 4, { g: 'nz' }), E(R.zap, nx + dx * 7, ny + dy * 7, l ? 4.4 : u ? 3.6 : 1.8, l ? 4.4 : u ? 3.6 : 1.8, { glow: 1, up: 0.2, g: 'zz' }));
    if (u || l) for (let i = 0; i < 5; i++) o.push(D('#ffc8f8', nx + dx * 9 + (hash(i, 1, 5) - 0.5) * 14, ny + dy * 9 + (hash(i, 2, 5) - 0.5) * 12, 1, 1));
    return o;
  },
  canoodle(t, act, blink) { // a rental canoe, awake. It would like to go again
    const l = hitting(act), h = act === 'hurt' ? 1 : 0, u = act === 'wind' ? 1 : 0, z = act === 'sleep', b = S(t * PI2), o = [], ry = b * 1.2 - u * 4 + (z ? 6 : 0), X = -l * 6 + h * 4;
    // the far paddle, held like an oar
    const pad = (x, y, a, g, up) => { const c = Co(a), s = S(a), at = (q, w) => [x + q * c - w * s, y + q * s + w * c]; return [C(R.rib, ...at(-20, 0), 1.3, ...at(14, 0), 1.3, { g, up }), P(R.vest, [at(13, -3.6), at(17, -5), at(27, -4.4), at(29, 0), at(27, 4.4), at(17, 5), at(13, 3.6)], 0.6 + up, { g: g + 'b' }), C(R.rib, ...at(-22, -3), 1.4, ...at(-22, 3), 1.4, { g, up })]; };
    o.push(...pad(20 + X * 0.4, -31 + ry, u ? -1.2 : 0.9 + b * 0.05, 'p1', -0.16));
    // the hull: a long curve, the stern low on the right, the bow up on the left like a neck
    const spine = [[46, -30 + b], [43, -19 + b * 0.6], [32, -11], [16, -8.6], [0, -10], [-14 + X * 0.4, -16], [-23 + X * 0.7, -28 + ry * 0.6], [-27 + X, -42 + ry], [-26 + X, -54 + ry]];
    const plank = (x, y) => (Math.abs(((x * 0.12 + y) % 5 + 50) % 5) < 0.8 ? -0.16 : 0) + (noise(x * 0.3, y * 0.3, 4) - 0.5) * 0.14, W = [3, 6.4, 9.4, 11, 11.4, 11.6, 11.8, 11.4, 9];
    for (let i = 0; i < spine.length - 1; i++) o.push(C(R.hull, spine[i][0], spine[i][1], W[i], spine[i + 1][0], spine[i + 1][1], W[i + 1], { g: 'hu', tex: plank }));
    // the open top along its back, ribs and all, and the gunwale around it
    const inn = [[41, -30 + b], [38, -22 + b * 0.6], [28, -18], [14, -17], [2, -19], [-8 + X * 0.4, -25], [-15 + X * 0.7, -35 + ry * 0.6], [-18 + X, -45 + ry]];
    o.push(...path(R.hulld, inn, 3, 4.6, { g: 'in', soft: 1, up: -0.2 })); inn.slice(1, -1).forEach(([x, y], i) => o.push(C(R.rib, x - 2.4, y + 2.4, 0.9, x + 2.4, y - 3, 0.9, { g: 'rb' + i, soft: 1 }))); o.push(...path(R.rib, [[43, -34 + b], [36, -25 + b * 0.6], [27, -22.4], [14, -21.4], [3, -23.6], [-5 + X * 0.4, -29.6], [-10.4 + X * 0.7, -38 + ry * 0.6], [-13 + X, -47 + ry]], 1.3, 1.3, { g: 'gw' }));
    // CANOE RETURN, 9, painted on the side
    o.push(E(R.goose, 20, -9.4, 5.6, 4.6, { soft: 1, g: 'no' }), D('#8a1f20', 19.8, -10.8, 2, 1.8), D('#f2ece0', 19.8, -10.8, 0.9, 0.7), C(R.hull, 21.4, -10, 0.9, 20.2, -6.6, 0.8, { soft: 1, up: -0.4 }));
    // face on the bow
    const hx = -29 + X, hy = -52 + ry, op = l ? 1 : u ? 0.8 : h ? 0.6 : 0;
    o.push(E(R.hull, hx + 1, hy - 4, 11.6, 12.4, { g: 'hu', tex: plank }), P(R.rib, [[hx - 1, hy - 24], [hx + 6, hy - 15], [hx + 3, hy - 9], [hx - 5, hy - 11]], 0.62, { g: 'pr' }), C(R.rib, hx - 1, hy - 23, 1.5, hx - 6, hy - 10, 1.5, { g: 'pr' }));
    const ex = hx - 5.4, e2 = hx + 5, ey = hy - 6; if (h) o.push(...squint(ex, ey, 2.8, 1), ...squint(e2, ey, 2.8, -1)); else if (blink || z) o.push(shut(ex, ey, 3), shut(e2, ey, 3)); else o.push(...eye(ex, ey, 3.2, '#fff4d0', u ? 0 : -0.3), ...eye(e2, ey, 3.7, '#fff4d0', u ? 0 : -0.3));
    o.push(E(R.gum, hx - 3, hy + 5 + op * 2, 9.4, 1.6 + op * 5.6, { g: 'mo', up: -0.3 })); if (op) o.push(E(R.nose, hx - 3, hy + 8.6 + op * 2, 5, 2.2, { g: 'tg' })); for (const x of [-9, -5, -1, 3]) o.push(P(R.goose, [[hx + x, hy + 3.8 - op * 2], [hx + x + 2.8, hy + 3.8 - op * 2], [hx + x + 2.8, hy + 6 - op * 1.4], [hx + x, hy + 6 - op * 1.4]], 0.85, { g: 'te' + x }));
    // a rope it has decided is a scarf
    o.push(...path(R.gold, [[-38 + X, -34 + ry * 0.8], [-29 + X, -30 + ry * 0.7], [-17 + X * 0.8, -33 + ry * 0.7]], 2, 2, { g: 'rp' }), ...path(R.gold, [[-33 + X, -31 + ry * 0.7], [-37 + X + b, -24], [-35 + X + b * 2, -17]], 1.8, 1.1, { g: 'rq' }));
    o.push(...pad(-8 + X * 0.6, -24 + ry * 0.4, l ? 2.8 : u ? -2 : 1.9 + b * 0.05, 'p2', 0));
    // the water it brought
    for (const [x, w] of [[-20, 9], [2, 12], [27, 11]]) o.push(E(R.wave, x + S(t * PI2 + x) * 1.6, -1.2, w, 2, { g: 'w' + x, glow: 1, up: 0.1 })); if (l || u) for (let i = 0; i < 7; i++) o.push(E(R.wave, hash(i, 1, 9) * 80 - 40, -6 - hash(i, 2, 9) * 20, 1.4, 1.8, { up: 0.2 }));
    return o;
  },
};
export const BOX4 = { dozember: [96, 78], monsoonel: [104, 82], gooselender: [72, 58], hayfeever: [68, 46], clatterleft: [108, 88], canoodle: [128, 86] };
