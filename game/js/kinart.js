// How each monster looks, as shapes. t is the breathing cycle (0 to 1). act: idle, hit (lunge), hurt, sleep. All faces look left.
import { paint, ramp, E, C, D, P, hash } from './pix.js';
import { DRAW2, BOX2 } from './art_kin.js';
import { DRAW3, BOX3 } from './art_kin3.js';
import { DRAW4, BOX4 } from './art_kin4.js';

const R = {
  bark: ramp('#2a1812', '#4a2c20', '#6d4430', '#8f6142', '#b38259', '#d3a87a'),
  ash: ramp('#1a161c', '#352e34', '#50464a', '#6e6260', '#928478', '#b8aa98'),
  white: ramp('#2c3444', '#8494ac', '#b4c2d2', '#d8e2ea', '#f2f6f8', '#ffffff'),
  spot: ramp('#101018', '#1c1e2a', '#2a2e3e', '#3e4458', '#5a6278'),
  wave: ramp('#12406a', '#1f6ca0', '#3496c8', '#5cc0e4', '#9ce4f4', '#e4fbff'),
  cream: ramp('#4a3226', '#a07c58', '#cdab7e', '#e8cfa3', '#f7e8c8', '#fff8e4'),
  coal: ramp('#1c1014', '#33201f', '#4d2f2a', '#6b4437', '#855a45'),
  fire: ramp('#7a2412', '#c8401c', '#ee6c22', '#fa9c34', '#ffc95a', '#fff0a8'),
  newt: ramp('#2a1a16', '#4a2e26', '#6e4632', '#926244', '#b4845c', '#d6ac80'),
  belly: ramp('#6a2a12', '#b8541c', '#dd7826', '#f29c3c', '#fcc266', '#ffe09a'),
  fern: ramp('#16381e', '#24602c', '#378a38', '#5cb044', '#92d05a', '#ccec8a'),
  night: ramp('#1a1430', '#2c2350', '#443775', '#62529c', '#8876c0', '#b4a4de'),
  canopyA: ramp('#0f2f3c', '#165266', '#1f7a8c', '#36a3ac', '#6cc9c4', '#b0ece0'),
  canopyB: ramp('#4a3a2c', '#b39a72', '#d6c296', '#eedfb8', '#faf1d8', '#ffffff'),
  slug: ramp('#5a3c0c', '#a8761a', '#d8a428', '#f0c840', '#fbe270', '#fff6b4'),
  stone: ramp('#2c2c34', '#4a4c56', '#6c6f78', '#91959a', '#b6b9b8', '#dcdcd4'),
  strap: ramp('#3a1c14', '#6e3422', '#99502e', '#bf7440', '#dd9c5c'),
  metal: ramp('#2e2a1c', '#6e6238', '#a8944e', '#d6c274', '#f6e8a8'),
  cone: ramp('#2c1a10', '#553018', '#7c4a22', '#a36a32', '#c68e4a', '#e4b874'),
  fog: ramp('#4a5e82', '#7f98bc', '#a4bcd8', '#c6d8ea', '#e2edf6', '#ffffff'),
  fogd: ramp('#3c4e74', '#6480aa', '#84a0c4', '#a4bcd8', '#c6d8ea'),
  copper: ramp('#4a1a10', '#8a3a1c', '#bb5c28', '#dd843c', '#f3b062', '#ffe0a0'),
  craw: ramp('#4c0f14', '#8c1f20', '#bd3428', '#e0553a', '#f28458', '#ffbe8c'),
  hog: ramp('#22242e', '#4a4038', '#75624e', '#a08a6a', '#c8b48c', '#ead9b4'),
  steel: ramp('#1e2432', '#4a5468', '#7c889c', '#aebac8', '#dce6ee', '#ffffff'),
  tire: ramp('#14141a', '#24242c', '#34363f', '#4a4c56', '#666a74'),
  bolt: ramp('#6a4a10', '#d8a020', '#f8d040', '#fff0a0', '#ffffff'),
  mud: ramp('#24180f', '#3e2b1b', '#5a4028', '#785839', '#96744e', '#b4946a'),
  moss: ramp('#1c3014', '#34531c', '#4f7628', '#719a38', '#9abc50', '#c8dc7c'),
  wood: ramp('#2e1a10', '#5c3820', '#865630', '#ac7844', '#cd9c62'),
};
const INK = '#1a1218', WHITE = '#ffffff';
const S = Math.sin, PI2 = Math.PI * 2;
const eye = (x, y, r, col = '#f8d858', blink = false, look = -0.25) => blink
  ? [C(R.coal, x - r, y + 0.3, 0.55, x + r, y + 0.5, 0.55, { glow: 1, up: -1 })]
  : [D(INK, x, y, r + 0.7, r + 0.9), D(col, x, y, r, r + 0.2), D(INK, x + look * r, y + 0.1, r * 0.55, r * 0.75), D(WHITE, x - r * 0.35, y - r * 0.45, r * 0.32, r * 0.32)];

const DRAW = {
  kindlaze(t, act, blink) { // a small, wiry sloth, dark as a burnt log, with embers showing through the cracks
    const b = S(t * PI2) * 0.8, l = act === 'hit' ? 1 : 0, g = S(t * PI2 * 2) * 0.5;
    const hx = -5 - l * 4, hy = -27 + b * 0.8 + l * 2, o = [];
    o.push(C(R.ash, 8, -18 + b, 3.6, 17, -11, 2.9), C(R.ash, 17, -11, 2.9, 15, -3, 2.6)); // far arm
    for (const d of [-1.6, 0.6, 2.8]) o.push(C(R.cream, 15 + d, -2, 0.9, 14.4 + d, 0, 0.5));
    o.push(E(R.ash, -5, -2.4, 4, 3), E(R.ash, 6, -2.4, 4, 3));
    o.push(C(R.ash, 4, -9 + b * 0.4, 8, -1, -17 + b * 0.7, 7, { tex: (x, y) => hash(x * 0.9, y * 0.5, 3) * 0.14 - 0.07 }));
    // cracks of ember along the back and chest
    for (const [x, y, x2, y2, r] of [[9, -17, 11, -12, 1.5], [11, -11, 9, -7, 1.4], [6.4, -12, 7, -8, 1.1], [5, -20, 7.4, -18, 1.3], [-3, -12, -2, -8, 1.3], [0.4, -10, 1, -7, 1]]) o.push(C(R.fire, x, y + b * 0.5, r, x2, y2 + b * 0.5, r * 0.7, { glow: 1, up: 0.05 + g * 0.3 }));
    // near arm, long, with three hooked claws. Before the head, so it never covers the chin
    const ex = l ? -16 : -16.5, ey = l ? -17 : -11, ax = l ? -24 : -15, ay = l ? -15 : -4 + b * 0.3;
    o.push(C(R.ash, -7, -17 + b * 0.7, 3.8, ex, ey, 3.1, { g: 'arm' }), C(R.ash, ex, ey, 3.1, ax, ay, 2.8, { g: 'arm' }), C(R.fire, ex + 3, ey - 1.6, 0.9, ex + 6, ey - 3.4, 0.7, { glow: 1, up: 0.1 }));
    for (const d of [-1.9, 0.2, 2.3]) o.push(C(R.cream, ax + (l ? -2 : d), ay + (l ? d : 1.8), 1, ax + (l ? -6 : d - 1), ay + (l ? d + 1.2 : 4.2), 0.55));
    const f = (x, y, h, k) => { const w = S(t * PI2 + k) * 1.2; return [C(R.fire, x, y, 2.4, x + 2.4 + w, y - h, 0.6, { glow: 1, up: 0.05, g: 'h' + k }), C(R.fire, x, y + 0.5, 1.3, x + 1.4 + w * 0.7, y - h * 0.55, 0.4, { glow: 1, up: 0.5, g: 'f' + k })]; };
    o.push(...f(hx + 6, hy - 4, 7, 2.6), ...f(hx + 3, hy - 6, 9, 0), ...f(hx - 1, hy - 7, 7, 1.4));
    o.push(E(R.ash, hx, hy, 9.6, 8.2));
    o.push(E(R.cream, hx - 2, hy + 1, 7.4, 6, { soft: 1 }));
    o.push(C(R.ash, hx - 5, hy + 0.2, 1.7, hx - 9, hy + 2.6, 1.1, { soft: 1 }), C(R.ash, hx + 1.6, hy + 0.2, 1.8, hx + 5.6, hy + 2.8, 1.1, { soft: 1 })); // the stripes
    if (blink || act === 'sleep') o.push(D('#f7e8c8', hx - 5.2, hy + 0.5, 1.5, 0.5), D('#f7e8c8', hx + 1.8, hy + 0.5, 1.5, 0.5));
    else o.push(D('#ffb63c', hx - 5.2, hy + 0.2, 1.7, 1.7), D(INK, hx - 5.6, hy + 0.3, 0.9, 1.2), D('#ffb63c', hx + 1.8, hy + 0.2, 1.8, 1.7), D(INK, hx + 1.4, hy + 0.3, 0.9, 1.2), D(WHITE, hx - 6, hy - 0.5, 0.5), D(WHITE, hx + 1, hy - 0.5, 0.5));
    o.push(D('#3a2a28', hx - 2.4, hy + 2.6, 1.7, 1.1));
    if (act === 'hit') o.push(D('#5a1c14', hx - 2.6, hy + 5, 2.2, 1.6), D('#ff9c40', hx - 2.6, hy + 5.6, 1.3, 0.9));
    else o.push(D('#6a4a3c', hx - 3, hy + 4.6, 1.4, 0.5), D('#6a4a3c', hx - 1.2, hy + 4.2, 0.8, 0.5));
    return o;
  },
  penillon(t, act, blink) { // a small white water dog with black spots and ears like butterfly wings
    const b = S(t * PI2) * 0.7, l = act === 'hit' ? 1 : 0, fl = S(t * PI2) * (l ? 2.6 : 1.3), o = [];
    const hx = -9 - l * 4, hy = -21 + b - l, ear = (x, y, d, k, far) => { // one wing: a big upper lobe, a small lower one
      const u = far ? -0.12 : 0, gx = 'ear' + k, w = fl * d;
      return [
        E(R.spot, x + 7.4 * d + w * 0.5, y - 8 - Math.abs(fl) * 0.4, 7.4, 9, { a: 0.5 * d, g: gx, up: u }), E(R.spot, x + 7.8 * d + w * 0.3, y + 1.4, 5.4, 5, { a: -0.3 * d, g: gx, up: u }),
        E(R.wave, x + 7.6 * d + w * 0.5, y - 8.4 - Math.abs(fl) * 0.4, 5, 6.6, { a: 0.5 * d, g: gx, soft: 1, up: u + 0.05 }), E(R.wave, x + 7.8 * d + w * 0.3, y + 1.4, 3.2, 3, { g: gx, soft: 1, up: u + 0.1 }),
        C(R.spot, x + 2 * d, y - 2, 0.7, x + 9 * d + w * 0.5, y - 13, 0.5, { g: gx, soft: 1 }), C(R.spot, x + 2 * d, y - 1, 0.6, x + 12 * d + w * 0.4, y - 6, 0.4, { g: gx, soft: 1 }),
        E(R.white, x + 11.4 * d + w * 0.5, y - 12.6, 1.1, 1.1, { g: gx, soft: 1 }), E(R.white, x + 11 * d + w * 0.3, y + 3, 0.9, 0.9, { g: gx, soft: 1 }),
      ];
    };
    // a tail that curls like a wave
    o.push(C(R.white, 11, -13 + b * 0.5, 3, 17, -19, 3.4, { g: 'tl' }), C(R.wave, 17, -19, 3.8, 19 + fl * 0.5, -26, 3.4, { g: 'tl2' }), C(R.wave, 19 + fl * 0.5, -26, 3.4, 14 + fl * 0.7, -30, 2.4, { g: 'tl2' }), C(R.wave, 14 + fl * 0.7, -30, 2.2, 12 + fl * 0.7, -27, 1.2, { g: 'tl2' }), E(R.white, 21 + fl * 0.5, -27, 1.2, 1.6, { soft: 1 }), E(R.white, 15 + fl * 0.7, -32, 1.6, 1.1, { soft: 1 }));
    o.push(...ear(hx - 3, hy - 4, -1, 0, true));
    o.push(C(R.white, 8, -7, 2.6, 9.4, -1.6, 2.1, { up: -0.12 }), C(R.white, -3, -7, 2.4, -2, -1.6, 2.1, { up: -0.12 }));
    o.push(C(R.white, 8, -12 + b * 0.5, 6.8, -5, -12.4 + b * 0.6, 6.6, { g: 'bd', tex: (x, y) => hash(x * 0.8, y * 0.5, 3) * 0.12 - 0.06 }));
    for (const [x, y, rx, ry] of [[7.6, -15.6, 3.6, 2.8], [1, -10.4, 2.2, 1.8], [12, -10, 2, 2.4], [2.4, -17, 1.6, 1.2]]) o.push(E(R.spot, x, y + b * 0.5, rx, ry, { soft: 1 }));
    o.push(E(R.white, -8.6, -12.6 + b * 0.6, 5.2, 6, { up: 0.04 }), E(R.white, -10, -9 + b * 0.5, 3, 3.6, { up: 0.06, g: 'fl' }), E(R.wave, -10.4, -12.4 + b * 0.6, 1.5, 2.1, { glow: 1, up: 0.1 }));
    o.push(C(R.white, 11, -6, 2.7, 12.4, -1.4, 2.3), C(R.white, -8, -6, 2.6, -9.4 - l * 3, -1.4 - l * 2, 2.3), E(R.spot, 12, -1.2, 2.4, 1.3, { soft: 1 }), E(R.wave, -10 - l * 3, -0.8 - l * 2, 2.3, 1, { soft: 1 }));
    o.push(E(R.white, hx, hy, 8, 7), C(R.white, hx - 4, hy + 2, 4, hx - 8.4, hy + 3, 2.6));
    o.push(E(R.spot, hx + 2.6, hy - 1.4, 3.8, 3.8, { soft: 1 }), E(R.white, hx - 1.6, hy - 5.4, 1.2, 2.2, { soft: 1 }));
    o.push(...ear(hx + 3, hy - 4, 1, 1, false));
    if (blink) o.push(D(INK, hx - 4.4, hy - 0.4, 1.7, 0.5), D('#d8e2ea', hx + 2, hy - 0.4, 1.7, 0.5));
    else o.push(D(INK, hx - 4.4, hy - 0.7, 1.7, 2.1), D('#5cc0e4', hx - 4.2, hy + 0.3, 1, 0.8), D(WHITE, hx - 4.9, hy - 1.6, 0.7), D('#8494ac', hx + 2, hy - 0.7, 2.2, 2.5), D(INK, hx + 2, hy - 0.7, 1.7, 2.1), D('#5cc0e4', hx + 2.2, hy + 0.3, 1, 0.8), D(WHITE, hx + 1.4, hy - 1.6, 0.7));
    o.push(D(INK, hx - 10.4, hy + 1.8, 1.6, 1.3), D('#6a7488', hx - 10.8, hy + 1.4, 0.5));
    if (l) o.push(D('#4a1c2c', hx - 7, hy + 5, 2.6, 1.7), D('#f08aa0', hx - 7.4, hy + 5.8, 1.5, 0.9)); else o.push(D('#5a6278', hx - 7.6, hy + 4.7, 1.6, 0.5));
    return o;
  },
  fernewt(t, act, blink) {
    const b = S(t * PI2) * 0.6, l = act === 'hit' ? 3 : 0, w = S(t * PI2) * 2, o = [];
    const hx = -13 - l, hy = -17 + b - (l ? 1 : 0);
    const frond = (x, y, ax, ay, n, k) => { // a fern leaf: a stem with little leaves
      const q = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, cx = x + ax * u + S(u * 2 + t * PI2 + k) * u * 1.1, cy = y + ay * u - S(u * Math.PI) * 2, r = 3.3 * (1 - u) + 0.8;
        q.push(E(R.fern, cx + r * 0.6, cy - r * 0.35, r, 1.1, { a: -0.9, up: 0.06, g: 'fr' + k }), E(R.fern, cx - r * 0.5, cy - r * 0.3, r, 1.1, { a: 0.7, up: -0.08, g: 'fr' + k }));
      }
      return q;
    };
    o.push(C(R.newt, 9, -9 + b * 0.5, 6, 19, -7, 3.8, { g: 'tail' }), C(R.newt, 19, -7, 3.8, 26, -11 - w * 0.4, 2.6, { g: 'tail' }), C(R.newt, 26, -11 - w * 0.4, 2.6, 28, -18 - w, 1, { g: 'tail' }));
    for (let i = 0; i < 5; i++) o.push(...frond(12 + i * 3.7, -13 - (i > 3 ? 4 : 0) + b * 0.3, 1.2, -6 + i * 0.6, 2, i));
    o.push(C(R.belly, 7, -5, 2.6, 10, -1.2, 2.2), C(R.belly, -4, -5, 2.6, -2, -1.2, 2.2)); // far legs
    o.push(C(R.newt, 7, -10 + b * 0.5, 8, -6, -11 + b * 0.5, 7.6, { g: 'body', tex: (x, y) => hash(x * 0.7, y * 0.7, 9) > 0.86 ? 0.2 : 0 }));
    o.push(E(R.belly, 0, -5.6 + b * 0.3, 11, 3.8, { soft: 1, up: -0.05 }));
    o.push(...frond(hx + 6, hy - 3, 9, -7, 4, 0.4), ...frond(hx + 4, hy - 5, 6, -11, 4, 1.1), ...frond(hx + 1, hy - 6, 1, -11, 4, 2));
    o.push(E(R.newt, hx, hy, 10.4, 8.4, { tex: (x, y) => hash(x * 0.7, y * 0.7, 5) > 0.9 && y < hy ? 0.2 : 0 }));
    o.push(E(R.belly, hx - 1.5, hy + 4.4, 8, 3.7, { soft: 1 }));
    o.push(...eye(hx - 5.5, hy - 1.6, 2.3, '#ffd84a', blink), ...eye(hx + 2.6, hy - 1.8, 2.5, '#ffd84a', blink));
    if (act === 'hit') o.push(D('#5a1c14', hx - 4, hy + 4.2, 3, 1.8), D('#e8768a', hx - 4, hy + 5, 1.7, 0.8));
    else o.push(D('#7a3014', hx - 4.5, hy + 3.4, 2.4, 0.5), D('#7a3014', hx - 1.4, hy + 2.8, 0.9, 0.5));
    o.push(D('#45321c', hx - 9, hy + 0.4, 0.5));
    o.push(C(R.belly, 10, -6, 3, 13, -1.4, 2.4), C(R.belly, -8, -6, 3, -10 - l, -1.4, 2.4));
    for (const x of [11, 13.2, 15.2, -12.2 - l, -10 - l, -7.8 - l]) o.push(E(R.belly, x, -0.4, 1.3, 1, { up: 0.15 }));
    return o;
  },
  brellow(t, act, blink) {
    const f = S(t * PI2), l = act === 'hit' ? 1 : 0, y = -9 + f * 1.6, o = [];
    const open = 21 + f * 1.8 - l * 5, cy = y - 15 + l * 3;
    o.push(C(R.strap, 1.5, y - 2, 1.5, 2, y + 6, 1.4, { g: 'hook' }), C(R.strap, 2, y + 6, 1.4, 5, y + 8.6, 1.4, { g: 'hook' }), C(R.strap, 5, y + 8.6, 1.4, 8, y + 6, 1.4, { g: 'hook' }), C(R.strap, 8, y + 6, 1.4, 8.2, y + 4, 1.3, { g: 'hook' }));
    o.push({ k: 'e', ramp: R.night, x: 0, y: cy + 0.5, rx: open - 2, ry: 4, up: -0.25 }); // dark underside
    for (const x of [-12, 12]) o.push(C(R.night, x * 0.35, y - 9, 1.2, x, cy, 0.8, { up: 0.1 }));
    o.push(E(R.night, 0, y - 6, 8.6, 8.4, { tex: (x, yy) => hash(x, yy * 0.6, 2) * 0.14 - 0.07 }));
    o.push(E(R.canopyB, -1.4, y - 3, 5, 4.6, { soft: 1, up: -0.1, tex: (x, yy) => hash(x, yy, 4) * 0.14 - 0.07 }));
    o.push(P(R.night, [[-8.6, y - 9], [-10.4, y - 17.5], [-3.4, y - 13]], 0.65), P(R.night, [[8, y - 9], [9.8, y - 17.5], [2.8, y - 13]], 0.4));
    o.push(P(R.belly, [[-7.6, y - 10.6], [-9, y - 15], [-5, y - 12.4]], 0.5), P(R.belly, [[7, y - 10.6], [8.4, y - 15], [4.4, y - 12.4]], 0.3));
    o.push(E(R.night, -0.6, y - 9, 8, 6.4));
    o.push(...eye(-4.6, y - 9, 2.6, '#ffe25e', blink), ...eye(3, y - 9, 2.7, '#ffe25e', blink));
    o.push(D('#f0a0a8', -1.2, y - 6.2, 1.1, 0.8));
    if (l) o.push(D('#3a0f24', -1.2, y - 3.9, 2.5, 1.8), D(WHITE, -2.8, y - 4.8, 0.6, 1), D(WHITE, 0.4, y - 4.8, 0.6, 1));
    else o.push(D(WHITE, -2.2, y - 4.4, 0.5, 0.8), D('#2c1a3c', -1, y - 5, 1.6, 0.45));
    o.push({ k: 'dome', x: 0, y: cy, rx: open, ry: 15 + f * 0.6, n: 7, sc: 3.4, lift: 2, ramps: [R.canopyA, R.canopyB], g: 'dome' });
    o.push(C(R.metal, 0, cy - 14.6 - f * 0.6, 1.4, 0, cy - 19 - f * 0.6, 0.7));
    o.push(E(R.night, -open + 1.5, cy + 2, 1.8, 1.5), E(R.night, open - 1.5, cy + 2, 1.8, 1.5)); // thumbs at the canopy tips
    return o;
  },
  sluggage(t, act, blink) {
    const b = S(t * PI2) * 0.5, l = act === 'hit' ? 1 : 0, o = [], st = S(t * PI2) * 1.2;
    const hx = -18 - l * 2, hy = -13 + b + l * 2;
    o.push(C(R.slug, 10, -5, 5, 24, -2, 1.6, { g: 'b' }), C(R.slug, -12, -5, 5.4, 12, -5, 5.6, { g: 'b', tex: (x, y) => hash(x * 0.5, y * 0.5, 8) > 0.88 ? -0.35 : 0 }));
    o.push(C(R.slug, hx + 7, -6, 5.6, hx + 1, hy, 5.2, { g: 'b' }));
    o.push(C(R.slug, hx + 3, hy - 3, 1.5, hx + 5 + st * 0.5, hy - 11, 1.2), C(R.slug, hx - 1.5, hy - 3, 1.5, hx - 3 + st * 0.4, hy - 11.5, 1.2));
    o.push(...eye(hx + 5 + st * 0.5, hy - 12.4, 1.9, WHITE, blink), ...eye(hx - 3 + st * 0.4, hy - 13, 2, WHITE, blink));
    o.push(D('#7a4a10', hx - 2.6, hy + 1.6, l ? 2.2 : 2, l ? 1.6 : 0.5), D('#c88a20', hx + 2.2, hy + 0.2, 1.4, 0.9));
    // the stone suitcase
    const x = 3, y = -9 + b, w = 13, h = 15, sk = 4;
    o.push(P(R.stone, [[x - w, y - h], [x - w + sk, y - h - 5], [x + w + sk, y - h - 5], [x + w, y - h]], 0.86, { g: 'case' }));
    o.push(P(R.stone, [[x + w, y - h], [x + w + sk, y - h - 5], [x + w + sk, y - 4], [x + w, y + 1]], 0.22, { g: 'case' }));
    o.push(P(R.stone, [[x - w, y - h], [x + w, y - h], [x + w, y + 1], [x - w, y + 1]], 0.55, { g: 'case', tex: (a, c) => hash(a * 0.6, c * 0.6, 7) * 0.3 - 0.15 }));
    for (const q of [-7, 6]) o.push(P(R.strap, [[x + q, y - h], [x + q + sk, y - h - 5], [x + q + sk + 3, y - h - 5], [x + q + 3, y - h]], 0.8, { g: 's' }), P(R.strap, [[x + q, y - h], [x + q + 3, y - h], [x + q + 3, y + 1], [x + q, y + 1]], 0.55, { g: 's' }), P(R.metal, [[x + q - 0.6, y - 8], [x + q + 3.6, y - 8], [x + q + 3.6, y - 4.6], [x + q - 0.6, y - 4.6]], 0.7));
    o.push(C(R.strap, x - 1, y - h - 4, 1.2, x + 1, y - h - 8, 1.2, { g: 'h' }), C(R.strap, x + 1, y - h - 8, 1.2, x + 7, y - h - 8, 1.2, { g: 'h' }), C(R.strap, x + 7, y - h - 8, 1.2, x + 8, y - h - 4, 1.2, { g: 'h' }));
    o.push(E(R.moss, x - w + 3, y - h - 2, 4.4, 2), E(R.moss, x + w - 1, y - h - 2.4, 3.6, 1.8), E(R.moss, x - w + 0.5, y - h + 1.6, 1.6, 2.4));
    o.push(D('#e0553a', x - 0.6, y - 9.6, 2.4, 2.4), D('#fff0d0', x - 0.6, y - 9.6, 1.2, 1.2)); // travel sticker
    return o;
  },
  pinecrank(t, act, blink) {
    const b = S(t * PI2) * 0.8, l = act === 'hit' ? 3 : 0, o = [];
    o.push(C(R.wood, 5, -7, 1.8, 8, -1.4, 1.6), C(R.wood, -4, -7, 1.8, -6, -1.4, 1.6), C(R.wood, 8, -1.4, 1.5, 11.6, -0.8, 1), C(R.wood, -6, -1.4, 1.5, -10, -0.8, 1));
    o.push(C(R.wood, 10, -18 + b, 1.7, 17, -12 - l, 1.3), C(R.wood, 17, -12 - l, 1.2, 20, -15 - l, 0.8), C(R.wood, 17, -12 - l, 1.2, 20.5, -11 - l, 0.8));
    const cx = 0 - l * 0.5, cy = -18 + b;
    for (const [a, r] of [[-1.2, 9], [-0.6, 11], [0, 12], [0.6, 11], [1.2, 9]]) o.push(C(R.fern, cx + 1, cy - 13, 1.5, cx + 1 + S(a + b * 0.05) * r, cy - 13 - Math.cos(a) * r, 0.6, { g: 'n' }));
    o.push(E(R.cone, cx, cy, 13.4, 15.6, { up: -0.25 }));
    for (let r = 6; r >= 0; r--) { // rows of scales, bottom first
      const y = cy - 12.5 + r * 4.3, half = 13.6 * Math.sqrt(Math.max(0.05, 1 - ((y - cy) / 16.4) ** 2)), n = Math.max(2, Math.round(half / 2.7));
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0 : (i + (r % 2 ? 0.5 : 0)) / (n - 0.5) * 2 - 0.95, x = cx + u * half;
        o.push(E(R.cone, x, y + 1.5, 3.5, 3.1, { up: 0.12 - Math.abs(u + 0.25) * 0.28, g: `s${r}-${i}` }), E(R.cone, x, y + 3.5, 1.4, 0.8, { up: 0.25, soft: 1 }));
      }
    }
    o.push(E(R.cream, cx - 3.5, cy + 1.5, 7.2, 5.6, { up: -0.12 }));
    o.push(...eye(cx - 7, cy + 0.6, 1.9, WHITE, blink), ...eye(cx - 0.6, cy + 0.6, 2, WHITE, blink));
    o.push(C(R.cone, cx - 11, cy - 3.6, 1.5, cx - 5, cy - 1.2, 1.5, { up: -0.3 }), C(R.cone, cx + 3.4, cy - 4, 1.5, cx - 2.4, cy - 1.2, 1.5, { up: -0.3 })); // brows
    if (l) o.push(D('#4a1810', cx - 4, cy + 5, 3.4, 2.2), D(WHITE, cx - 5.4, cy + 3.8, 1, 0.7), D(WHITE, cx - 2.6, cy + 3.8, 1, 0.7));
    else o.push(D('#5a3020', cx - 6.2, cy + 5, 0.9, 0.7), D('#5a3020', cx - 4, cy + 4.3, 1.8, 0.5), D('#5a3020', cx - 1.8, cy + 5, 0.9, 0.7));
    o.push(C(R.wood, -12.4 - l * 0.5, -11 + b, 1.8, -17 - l * 1.6, -20 - l, 1.4), C(R.wood, -17 - l * 1.6, -20 - l, 1.3, -19 - l * 1.6, -24 - l, 0.8), C(R.wood, -17 - l * 1.6, -20 - l, 1.3, -21 - l * 1.6, -20 - l, 0.8));
    return o;
  },
  fogget(t, act, blink) {
    const f = S(t * PI2), g = S(t * PI2 + 1.6), l = act === 'hit' ? 3 : 0, y = -7 + f * 1.8, o = [];
    o.push(E(R.fogd, 9 + g, y - 1, 6, 4), E(R.fogd, -6 - g, y + 1, 5, 3.4), E(R.fogd, 2, y + 3.4 + g * 0.5, 4, 2.6), E(R.fogd, 15 + f, y + 1.6, 3, 1.8));
    o.push(E(R.fog, 9, y - 9, 8, 7.6, { g: 'f', soft: 1 }), E(R.fog, -9 - l, y - 8, 7.4, 6.8, { g: 'f', soft: 1 }), E(R.fog, 0 - l * 0.6, y - 13, 11.6, 11, { g: 'f', soft: 1 }), E(R.fog, 0, y - 4, 12, 6, { g: 'f', soft: 1, up: -0.1 }), E(R.fog, 6 - l, y - 19, 6.4, 5.6, { g: 'f', soft: 1 }), E(R.fog, -5 - l, y - 20, 5.6, 5, { g: 'f', soft: 1 }));
    // a curl on top, like a thought that got away
    const q = [[0, -24], [1.5, -28], [5, -30.5], [8.6, -29], [8.4, -25.6], [5.4, -25.4]];
    for (let i = 0; i < q.length - 1; i++) o.push(C(R.fog, q[i][0] - l * 0.5 + g * i * 0.2, y + q[i][1], 1.9 - i * 0.2, q[i + 1][0] - l * 0.5 + g * (i + 1) * 0.2, y + q[i + 1][1], 1.7 - i * 0.2, { g: 'q', up: 0.05 }));
    const ex = -5 - l;
    if (blink) o.push(...eye(ex - 2.6, y - 13, 2.6, WHITE, true), ...eye(ex + 6, y - 13.6, 2, WHITE, true));
    else o.push(D('#2c3a5c', ex - 2.6, y - 13, 2.5, 3.3), D(WHITE, ex - 3.3, y - 14.3, 0.9, 1.1), D('#2c3a5c', ex + 6, y - 13.6, 1.9, 2.4), D(WHITE, ex + 5.4, y - 14.5, 0.7, 0.8));
    o.push(D('#8a9cc4', ex - 6, y - 8.8, 1.6, 0.9), D('#8a9cc4', ex + 9, y - 9.4, 1.6, 0.9));
    o.push(D('#3c4e74', ex + 1.6, y - 8.6, l ? 2.2 : 1.1, l ? 2.4 : 1.3));
    // the arm with a red string tied on, so it won't forget
    o.push(C(R.fog, -11 - l, y - 7, 2.8, -18 - l * 1.5, y - 8 - f - l, 2.4), E(R.craw, -15.4 - l * 1.3, y - 7.8 - f * 0.6 - l * 0.6, 1.1, 3), E(R.craw, -17 - l * 1.3, y - 11.6 - f * 0.6 - l * 0.6, 1.7, 1.1, { a: 0.6 }), E(R.craw, -13.6 - l * 1.3, y - 11.8 - f * 0.6 - l * 0.6, 1.7, 1.1, { a: -0.6 }));
    return o;
  },
  kettlecraw(t, act, blink) {
    const b = S(t * PI2) * 0.6, l = act === 'hit' ? 1 : 0, o = [], pf = (t * 1.5) % 1;
    o.push(E(R.fog, 24 + pf * 3, -28 - pf * 8, 1.6 + pf * 2, 1.4 + pf * 1.6, { up: 0.1 }));
    for (const x of [12, 7, 2]) o.push(C(R.craw, x, -5, 1.6, x + 5, -4.6, 1.2), C(R.craw, x + 5, -4.6, 1.2, x + 6, -0.8, 0.8));
    o.push(C(R.copper, 14, -14 + b, 3.6, 20, -19 + b, 2.6), C(R.copper, 20, -19 + b, 2.6, 22.6, -24 + b, 2)); // spout
    for (let i = 0; i < 6; i++) { const a = Math.PI * (1.12 + i * 0.127), a2 = a + Math.PI * 0.127; o.push(C(R.wood, 5 + Math.cos(a) * 12, -22 + b + S(a) * 12, 1.4, 5 + Math.cos(a2) * 12, -22 + b + S(a2) * 12, 1.4, { g: 'hd' })); }
    o.push(E(R.copper, 5, -13 + b * 0.6, 14, 11.6, { tex: (x, y) => Math.abs(y + 9.5) < 0.6 ? -0.25 : 0 }));
    o.push(E(R.copper, 5, -23 + b, 8, 2.6, { up: 0.05 }), E(R.metal, 5, -26 + b, 2, 1.9));
    o.push(E(R.coal, 9, -9 + b, 2.3, 1.7, { up: 0.1 }), D('#2a0f0c', 14, -7 + b, 1.2)); // dents
    const hx = -9 - l * 3, hy = -11 + b;
    o.push(C(R.craw, hx + 5, hy + 1, 6, hx, hy + 1, 5.6, { g: 'hd2' }), E(R.craw, hx - 4, hy + 2.6, 3.6, 3, { g: 'hd2' }));
    o.push(C(R.craw, hx - 6, hy + 1, 0.7, hx - 13, hy - 9 + b, 0.5), C(R.craw, hx - 5, hy, 0.7, hx - 8, hy - 13 - b, 0.5)); // feelers
    o.push(C(R.craw, hx - 3, hy - 3, 1.3, hx - 4, hy - 6.6, 1.2), C(R.craw, hx + 3, hy - 3, 1.3, hx + 3.6, hy - 7, 1.2), ...eye(hx - 4, hy - 8, 1.9, '#fff4d0', blink), ...eye(hx + 3.6, hy - 8.4, 1.9, '#fff4d0', blink));
    o.push(D('#5a0f14', hx - 4.4, hy + 3.6, l ? 2 : 1.6, l ? 1.6 : 0.5));
    const claw = (x, y, k, fl) => [E(R.craw, x, y, 6 * k, 4.6 * k, { a: -0.35, g: 'cl' + x }), C(R.craw, x - 3 * k, y - 2.4 * k, 2.3 * k, x - 9 * k, y - 5 * k - l * 2, 0.9, { g: 'cl' + x }), C(R.craw, x - 3 * k, y + 1.6 * k, 2.1 * k, x - 9 * k, y + 0.4 * k + l * 1.6, 0.8, { g: 'cl' + x, up: -0.05 })];
    o.push(C(R.craw, 0, -6, 2, -4, -3, 1.6), ...claw(1 - l * 2, -4 + b * 0.3, 0.75));
    o.push(C(R.craw, hx + 1, hy + 4, 2.2, hx - 6, hy + 5, 2), ...claw(hx - 9 - l * 4, hy + 3 - l * 3 + b * 0.5, 1.05));
    return o;
  },
  spokehog(t, act, blink) {
    const b = S(t * PI2) * 0.6, l = act === 'hit' ? 1 : 0, o = [], cx = 4, cy = -18 + b, spin = l ? 0.4 : S(t * PI2) * 0.04;
    o.push(E(R.hog, 9, -2, 4, 2.4), E(R.hog, -3, -2, 4, 2.4));
    const n = 9, a0 = -2.25 + spin, a1 = 1.15 + spin;
    for (let i = 0; i < 14; i++) { const a = a0 + (a1 - a0) * i / 14, c = a0 + (a1 - a0) * (i + 1) / 14; o.push(C(R.tire, cx + Math.cos(a) * 18, cy + S(a) * 17, 2.5, cx + Math.cos(c) * 18, cy + S(c) * 17, 2.5, { g: 'tire', tex: (x, y) => Math.floor(Math.atan2(y - cy, x - cx) * 12) % 2 ? 0.14 : -0.08 })); }
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n; o.push(C(R.steel, cx + Math.cos(a) * 8, cy + S(a) * 8, 1.2, cx + Math.cos(a) * 21.5, cy + S(a) * 20.5, 0.6, { up: 0.12 - i * 0.03 })); }
    o.push(E(R.hog, 3, -12 + b, 12, 11, { tex: (x, y) => hash(x * 0.8, y * 0.5, 6) * 0.16 - 0.08 }));
    for (let i = 0; i < 7; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / 7; o.push(C(R.steel, cx + Math.cos(a) * 5, cy + 4 + S(a) * 6, 1.5, cx + Math.cos(a) * 14, cy + 2 + S(a) * 12, 0.7, { up: 0.05 - i * 0.04 })); }
    const hx = -8 - l * 3, hy = -12 + b;
    o.push(E(R.hog, hx + 5, hy - 7, 2.8, 2.8), E(R.belly, hx + 4.8, hy - 6.8, 1.5, 1.5));
    o.push(E(R.cream, hx + 1, hy, 8, 7, { up: -0.05 }), C(R.cream, hx - 2, hy + 2, 4.2, hx - 9, hy + 3, 2));
    o.push(D(INK, hx - 11, hy + 2, 1.8, 1.6), D(WHITE, hx - 11.6, hy + 1.4, 0.5));
    o.push(...eye(hx - 3.6, hy - 1.4, 1.8, '#9fe0ff', blink), ...eye(hx + 3, hy - 1.4, 1.9, '#9fe0ff', blink));
    o.push(D('#8a5a3c', hx - 5.6, hy + 5, l ? 2 : 1.8, l ? 1.4 : 0.5));
    o.push(E(R.steel, hx + 0.4, hy - 6.6, 3.8, 3.2), E(R.bolt, hx - 1.2, hy - 6.6, 2.4, 2.5, { glow: 1, up: 0.2 })); // head lamp
    o.push(E(R.hog, -8 - l * 2, -2, 3.4, 2.2), E(R.hog, 4, -1.6, 3.8, 2.2));
    return o;
  },
  mudgeon(t, act, blink) {
    const b = S(t * PI2) * 1.1, l = act === 'hit' ? 1 : act === 'wind' ? -1 : 0, o = [];
    o.push(P(R.wood, [[16, -46 + b], [21, -62 + b], [27, -60 + b], [23, -42 + b]], 0.55, { tex: (x, y) => hash(x * 0.4, y * 0.2, 2) * 0.3 - 0.15 }), P(R.wood, [[25, -40 + b], [35, -51 + b], [38, -46 + b], [30, -35 + b]], 0.4)); // old planks stuck in its back
    o.push(E(R.stone, 25, -35 + b, 11, 9), E(R.stone, 31, -20 + b * 0.5, 9, 9), E(R.stone, 11, -47 + b, 10, 7.6));
    o.push(E(R.mud, 13, -5, 14, 6), E(R.mud, -13, -5, 14, 6));
    o.push(E(R.mud, 2, -25 + b * 0.6, 31, 24, { tex: (x, y) => hash(x * 0.35, y * 0.25, 4) * 0.2 - 0.1 }));
    o.push(E(R.mud, -1, -38 + b, 23, 15, { g: 'hd', soft: 1 }));
    for (const [x, y, r] of [[18, -14, 4], [23, -26, 3.2], [8, -8, 3], [-20, -12, 3.2]]) o.push(E(R.stone, x, y + b * 0.5, r + 1, r));
    // moss hair, brows and a big moss moustache
    for (const [x, y, rx, ry] of [[-15, -49, 7, 4], [-5, -52, 8, 4.6], [6, -53, 8, 4.4], [15, -50, 6, 3.6], [27, -42, 6, 3]]) o.push(E(R.moss, x, y + b, rx, ry, { tex: (a, c) => hash(a, c, 1) * 0.3 - 0.15 }));
    const hx = -5, hy = -37 + b;
    o.push(D('#1a100a', hx - 8, hy, 4.6, 3.4), D('#1a100a', hx + 7, hy, 4.8, 3.4));
    if (!blink) o.push(D('#ffcf4a', hx - 8.4, hy + 0.6, 2.4, 2), D(INK, hx - 9, hy + 0.7, 1, 1.4), D('#ffcf4a', hx + 6.4, hy + 0.6, 2.5, 2), D(INK, hx + 5.8, hy + 0.7, 1, 1.4));
    o.push(C(R.moss, hx - 15, hy - 5.4, 3, hx - 3.6, hy - 1.6, 2.8), C(R.moss, hx + 15, hy - 5.8, 3, hx + 3, hy - 1.6, 2.8));
    o.push(E(R.mud, hx - 1, hy + 5, 5.2, 4, { up: 0.12 }));
    o.push(D('#1c0e08', hx - 0.6, hy + 14, l > 0 ? 9 : 7.6, l > 0 ? 5 : 1.6));
    if (l > 0) o.push(E(R.stone, hx - 5, hy + 10.6, 1.6, 2), E(R.stone, hx + 3, hy + 10.6, 1.8, 2.2), E(R.stone, hx - 1, hy + 17, 1.6, 1.6));
    o.push(E(R.moss, hx - 8, hy + 9.6, 8, 3.6, { a: -0.3, tex: (a, c) => hash(a, c, 3) * 0.3 - 0.15 }), E(R.moss, hx + 6.4, hy + 9.6, 8, 3.6, { a: 0.3, tex: (a, c) => hash(a, c, 3) * 0.3 - 0.15 }));
    // fists of river rock
    const u = l < 0 ? -22 : l > 0 ? 4 : 0;
    o.push(C(R.mud, 25, -27 + b, 6.6, 33, -11 + u * 0.8, 6), E(R.stone, 34, -8 + u, 9, 8.4), E(R.stone, 28, -4 + u, 4, 3.8), E(R.stone, 37, -3 + u, 4, 3.6));
    o.push(C(R.mud, -25, -27 + b, 7, -33 - l * 2, -11 + u, 6.4), E(R.stone, -35 - l * 2, -8 + u, 10, 9), E(R.stone, -41 - l * 2, -3 + u, 4.2, 3.8), E(R.stone, -33 - l * 2, -2 + u, 4.4, 3.8), E(R.moss, -33 - l * 2, -16 + u, 6, 2.4));
    return o;
  },
};
Object.assign(DRAW, DRAW2, DRAW3, DRAW4);
export const BOX = { mudgeon: [96, 80], ...BOX2, ...BOX3, ...BOX4 };
const cache = new Map();
// A ready picture of a monster. frame 0 to 7, act as above, size 1 is the battle size.
export function kinSprite(kind, { frame = 0, act = 'idle', size = 1, flip = false, blink = false, tint = null } = {}) {
  const key = [kind, frame, act, size, flip, blink, tint ? tint.k : ''].join();
  if (cache.has(key)) return cache.get(key);
  if (cache.size > 500) cache.clear();
  const [bw, bh] = BOX[kind] || [66, 56];
  const w = Math.ceil(bw * size) + 4, h = Math.ceil(bh * size) + 4;
  const pix = paint(DRAW[kind](frame / 8, act, blink), { w, h, ox: w / 2, oy: h - 3 - 2 * size, s: size, flip, tint });
  const out = { img: pix.canvas(), w, h, ax: w / 2, ay: h - 3 - Math.round(2 * size), pix };
  cache.set(key, out);
  return out;
}
export const KIN_RAMPS = R;
