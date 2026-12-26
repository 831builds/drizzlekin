// Everyone who walks around on two legs: the two players in any outfit, and the townspeople.
import { Pix, paint, ramp, clamp, hash, E, C, P } from './pix.js';

export const COATS = {
  yellow: ramp('#5a3a0c', '#b07c14', '#dca41e', '#f8cc38', '#ffe676', '#fff8c4'),
  teal: ramp('#0e2f3a', '#17606c', '#218a92', '#3cb4b0', '#7ad8c8', '#c0f2e2'),
  plum: ramp('#2e1636', '#5c2c64', '#824488', '#aa66aa', '#cc92c8', '#eec8e6'),
  red: ramp('#3e1014', '#8a2424', '#b83a30', '#dc5c44', '#f28c6c', '#ffc4a4'),
  olive: ramp('#22280f', '#4a5420', '#6a7630', '#8c9846', '#b0b866', '#d6da96'),
  denim: ramp('#141e34', '#2a3e62', '#3e5a86', '#587aa8', '#80a0c8', '#b6cce4'),
  black: ramp('#0a0a12', '#1c1c28', '#2c2d3c', '#404254', '#5c5f74', '#84889c'),
  cream: ramp('#4c4030', '#a4926c', '#cbb98e', '#e6d8b2', '#f7eed2', '#fffcf0'),
  pink: ramp('#521a38', '#a83c6c', '#d8608c', '#f28cac', '#fcb8c8', '#ffe2e6'),
  robe: ramp('#2c0f1c', '#64203a', '#8a3450', '#ab5068', '#c87a88', '#e4aeb0'),
};
// These three are painted as stand-in colors, then recolored pixel by pixel into cloth with a pattern.
const mark = n => [0, 1, 2, 3, 4, 5].map(i => [255, n, i]);
COATS.flannel = mark(7); COATS.tiedye = mark(9);
const FLAN = [ramp('#33100f', '#701c1c', '#9a2c26', '#c04438', '#dc6c54', '#f2a08a'), ramp('#100c16', '#241a2a', '#38283a', '#503a4c', '#6c5262', '#8a7080'), ramp('#54390f', '#a87c2c', '#cfa044', '#e8c468', '#f8e098', '#fff4c8')];
const DYE = [COATS.pink, COATS.yellow, ramp('#0e3a2a', '#1c7a4c', '#2ea85e', '#5ccc78', '#9ee6a0', '#d8fad0'), ramp('#10264e', '#2050a0', '#3478d0', '#5ca4ec', '#9cccfa', '#daf0ff'), COATS.plum];
const SKIN = [
  ramp('#5a2c20', '#bc7a58', '#dc9c74', '#f2bd94', '#fcd8b8', '#ffeeda'), ramp('#2a140e', '#5e3522', '#7c4c30', '#9c6844', '#ba8860', '#d8ac84'),
  ramp('#40211a', '#90583a', '#b47850', '#d09a6e', '#e6b88e', '#f6d8b4'), ramp('#1a0d0c', '#46281e', '#5e392a', '#7a4e38', '#976a4e', '#b68c6e'), ramp('#6a3430', '#cc8c78', '#e8ae98', '#f8cbb6', '#ffe2d2', '#fff4ec'),
];
const HAIR = {
  brown: ramp('#22120c', '#40241a', '#5c3826', '#7c5038', '#a07050'), grey: ramp('#3a3c44', '#70747c', '#989ca2', '#bcc0c2', '#e0e2e0'), black: ramp('#0a0a12', '#191924', '#292a3a', '#3e4056', '#5e6280'),
  rust: ramp('#3c150a', '#7c3214', '#ac5020', '#d47838', '#f0a464'), blond: ramp('#5a3c14', '#a87a2c', '#d0a444', '#ecc868', '#fae8a0'), white: ramp('#54586a', '#a4a8b4', '#ccd0d6', '#e8eaec', '#ffffff'), green: ramp('#0e3020', '#1c6a3a', '#2e9a4c', '#62c868', '#a8ec94'),
};
const LEGS = { jeans: ramp('#141a2c', '#26324e', '#384a6c', '#50668a', '#7288aa'), khaki: ramp('#3a2e1c', '#7a6644', '#9c865c', '#bca67a', '#d8c69c'), black: ramp('#0c0c14', '#1e1e2a', '#2e2f3e', '#424456', '#5c6074'), rust: ramp('#30140e', '#6a3020', '#8c462c', '#ae623e', '#cc865c') };
const BOOT = ramp('#16100e', '#34241e', '#4e382c', '#6c5040', '#8e6e58'), SNEAK = ramp('#34343e', '#9a9aa4', '#c4c6cc', '#e6e8ea', '#ffffff'), SLIP = ramp('#3a2414', '#7c5430', '#a07444', '#c49a64', '#e4c08c');
const PACK = ramp('#3a1c14', '#6e3422', '#99502e', '#bf7440', '#dd9c5c'), WOOD = ramp('#2e1a10', '#5c3820', '#865630', '#ac7844', '#cd9c62', '#e8c48c'), PAPER = ramp('#4a4a54', '#b0b0a8', '#d2d0c4', '#ebe8da', '#fbf9f0', '#ffffff');
const STEEL = ramp('#1e2432', '#4a5468', '#7c889c', '#aebac8', '#dce6ee'), STRAW = ramp('#4a300c', '#94681a', '#c08a2c', '#dcb04c', '#f4d480'), CONE = ramp('#5a1c08', '#c04a10', '#ec6c18', '#fc9438', '#ffbe78', '#ffe6c0'), GUM = ramp('#3a1418', '#7a2c30', '#a84440', '#cc6858', '#e89880');
const INK = [30, 20, 28], EYEW = [246, 240, 228];
function dress(o, dot, L, { w, sh, hip, hy, side, back, sk, hr, coat, tee, hold }) {
  const front = !side && !back, R = Math.round, wear = L.wear, X = side ? -4 : 0;
  const sleeve = p => p.ramp === coat && p.k === 'c' && (/^a(-?1)?$/.test(p.g || '') || (side && p.up === -0.2));
  if (wear === 'vest') for (const p of o) if (sleeve(p)) p.ramp = tee;
  if (wear === 'tank') for (const p of o) if (sleeve(p)) { p.ramp = sk; p.r *= 1.25; p.r2 *= 1.2; }
  if (wear === 'sequin') for (const p of o) if (p.ramp === coat) p.tex = (x, y) => (hash(R(x * 1.3), R(y * 1.3), 9) > 0.62 ? 0.42 : -0.08);
  if (wear === 'suit' && !back) for (let i = 0; i < 7; i++) dot(X, R(sh + 2 + i), COATS.plum[i ? 2 : 4]);
  if (wear === 'bowl' && front) o.push(C(tee, X - 2.6, sh + 0.8, 1.1, X - 1, sh + 3, 0.8, { up: 0.2 }), C(tee, X + 2.6, sh + 0.8, 1.1, X + 1, sh + 3, 0.8, { up: 0.1 }));
  if (L.hs === 'braid') for (let i = 0; i < 5; i++) o.push(E(hr, (front ? -5 : side ? 4.6 : 0) + (i % 2 ? 0.6 : -0.6), hy + 3.4 + i * 2.1, 1.9 - i * 0.12, 1.6, { g: 'br' + i }));
  if (L.pomp) o.push(E(hr, side ? -2 : 0.6, hy - 6.6, 5.6, 2.9, { g: 'pm' }));
  if (L.goggles && !back) for (const x of side ? [-3.6] : [-2.6, 2.6]) o.push(E(STEEL, x, hy - 4.6, 2.2, 1.9, { g: 'g' + x }), E(COATS.teal, x, hy - 4.6, 1.3, 1.1, { g: 'g' + x, soft: 1 }));
  if (back || !['knit', 'mic', 'book', 'cue', 'dart'].includes(hold)) return;
  const x = side ? -w - 2.6 : -w + 1, y = side ? hip - 3 : hip - 2.6;
  if (hold === 'knit') o.push(C(STEEL, x - 2.6, y - 4, 0.6, x + 2, y + 1, 0.6), C(STEEL, x + 2.6, y - 4, 0.6, x - 1.6, y + 1, 0.6), P(COATS.pink, [[x - 2.4, y], [x + 2.4, y], [x + 2.8, y + 6], [x - 2, y + 6]], 0.6, { tex: (a, b) => ((Math.floor(a) + Math.floor(b)) % 2 ? 0.14 : -0.14) }));
  if (hold === 'mic') o.push(C(COATS.black, x, y + 1, 0.9, x, y - 3, 0.9), E(STEEL, x, y - 4.6, 1.8, 1.8));
  if (hold === 'book') o.push(P(PAPER, [[x - 2, y - 5], [x + 3.6, y - 5], [x + 3.6, y + 1], [x - 2, y + 1]], 0.7), P(COATS.plum, [[x - 2.8, y - 5.4], [x + 2.4, y - 5.4], [x + 2.4, y + 1.2], [x - 2.8, y + 1.2]], 0.55));
  if (hold === 'cue') o.push(C(WOOD, x - 0.6, -2, 1, x - 0.6, hy - 6, 0.7, { up: 0.12 }), C(PAPER, x - 0.6, hy - 6, 0.7, x - 0.6, hy - 7, 0.7));
  if (hold === 'dart') o.push(C(STEEL, x, y - 1, 0.7, x - 3.6, y - 2, 0.5), P(COATS[L.flight] || COATS.red, [[x + 0.4, y - 1], [x + 3, y - 3], [x + 3, y + 0.6]], 0.7));
  o.push(E(sk, x, y + 0.6, 1.5, 1.4, { up: 0.05 }));
}
const cache = new Map();

// look: { coat, skin, hair, hs, hood, hat, hatk, pack, beard, mus, glasses, apron, build, tall, poncho, hold }
// extras: tee (color of the shirt under an open jacket), legs ('jeans', 'khaki', 'black', 'rust', 'shorts'), beard 2 (a thin one),
// apron may also be a color name. dir: down up left right. f: walking frame 0 to 3 (0 and 2 stand)
export function person(look, dir = 'down', f = 0) {
  const k = JSON.stringify(look) + dir + f;
  let r = cache.get(k);
  if (!r) { if (cache.size > 900) cache.clear(); r = draw(look, dir, f); cache.set(k, r); }
  return r;
}

function draw(L, dir, f) {
  const o = [], dots = []; // dots: single pixels put on top, [x, y, color], x mirrored for 'right'
  const st = f === 1 ? 1 : f === 3 ? -1 : 0, bob = st ? 1 : 0, side = dir === 'left' || dir === 'right', back = dir === 'up', front = !side && !back;
  const coat = COATS[L.coat] || COATS.teal, sk = SKIN[L.skin || 0] || SKIN[0], hr = HAIR[L.hair || 'brown'] || HAIR.brown, hs = L.hs || 'short', hatk = L.hatk && L.hatk !== 'none' ? L.hatk : !L.hatk && L.hat ? 'bucket' : null, hc = COATS[L.hat] || COATS.red;
  const b = L.build || 'mid', w = b === 'slim' ? 4.8 : b === 'broad' ? 7 : 5.7, tl = L.tall ? 2 : 0, robe = L.coat === 'robe', dye = L.coat === 'tiedye', hood = !!L.hood, pon = !!L.poncho, open = !hood && !robe && !dye && !pon;
  const hip = -10 - tl - bob * 0.5, sh = -20.5 - tl * 1.5 - bob, hy = Math.round(-26.5 - tl * 1.5 - bob + 0.01), tee = COATS[L.tee || (L.coat === 'cream' ? 'denim' : 'cream')], hold = L.hold && L.hold !== 'none' ? L.hold : null;
  const cover = hatk && hatk !== 'band' && hatk !== 'visor', dot = (x, y, c) => dots.push([x, y, c]);
  const shorts = L.legs === 'shorts', lg = robe ? sk : shorts ? COATS.denim : LEGS[L.legs] || LEGS.jeans, foot = robe ? SLIP : shorts ? SNEAK : L.shoes === 'sneak' ? SNEAK : BOOT;
  const leg = (x, y0, x1, y1, up) => { if (shorts) o.push(C(sk, x, y0, 1.7, x1, y1, 1.5, { up })); o.push(C(lg, x, y0, 2.3, shorts ? x + (x1 - x) * 0.35 : x1, shorts ? y0 + (y1 - y0) * 0.35 : y1, shorts ? 2.4 : robe ? 1.6 : 1.9, { up, g: 'l' + up })); };
  const fold = (x, y) => (Math.sin(y * 1.5 + x * 0.7) > 0.86 ? -0.16 : 0);

  if (side) { // drawn facing left
    const s2 = st * 3.1;
    // far leg, far arm, near leg
    leg(0.6, hip + 1, 0.4 + s2, -3 - (st < 0 ? 0.6 : 0), -0.16); o.push(E(foot, -0.8 + s2, -1.5 - (st < 0 ? 0.6 : 0), 3, 1.7, { up: -0.1 }));
    if (!pon) o.push(C(dye ? sk : coat, 0.4, sh + 2.4, 1.8, -1 + st * 2.6, hip + 0.4, 1.5, { up: -0.2 }));
    leg(0.4, hip + 1, 0.2 - s2, -3 - (st > 0 ? 0.6 : 0), 0); o.push(E(foot, -1 - s2, -1.5 - (st > 0 ? 0.6 : 0), 3, 1.7));
    if (L.pack) o.push(C(PACK, w * 0.62 + 1.6, sh + 3.4, 2.9, w * 0.62 + 2, hip - 1, 3.2), E(PACK, w * 0.62 + 3.4, hip - 1.4, 1.8, 1.9, { up: 0.12 }));
    const d = w * 0.7;
    if (b === 'broad') o.push(E(open ? tee : coat, -1.6, hip - 1.6, d + 1, 4.6, { g: 't' }));
    if (open) o.push(C(tee, -1, sh + 2.4, d * 0.86, -0.7, hip, d * 0.86, { g: 't' }), C(coat, 0.7, sh + 2, d * 0.92, 0.7, hip + 1, d * 0.95, { tex: fold }));
    else if (robe) o.push(C(coat, 0, sh + 2.4, d, 0.2, hip - 2, d + 0.4, { tex: fold, g: 't' }), P(coat, [[-d - 0.4, hip - 1], [d + 0.4, hip - 1], [d + 1.4 + Math.abs(st), -3], [-d - 1.4 - Math.abs(st), -3]], 0.5, { g: 't', tex: (x, y) => -x * 0.05 + fold(x, y) - (y > -4.2 ? 0.15 : 0) }), P(COATS.black, [[-d - 1.4, hip - 1.4], [d + 0.8, hip - 1.4], [d + 1, hip + 0.4], [-d - 1.4, hip + 0.4]], 0.9), C(COATS.cream, -d * 0.8, sh + 2.6, 0.7, -d + 0.2, hip - 2, 0.7, { soft: 1 }), C(COATS.cream, -d + 0.4, hip + 1.4, 0.6, -d - 0.4, -4, 0.6, { soft: 1 }));
    else if (!pon) o.push(C(coat, 0, sh + 2.4, d, 0.2, hip + (hood ? 1.6 : 0.6), d + (hood ? 0.6 : 0), { tex: fold, g: 't' }));
    if (L.apron) { const a = COATS[L.apron] || COATS.cream; o.push(P(a, [[-d * 0.55, sh + 3.6], [-d - 0.4, sh + 4], [-d - 0.5, hip - 2], [-d - 1.2, hip + 5], [-1, hip + 5], [0.4, hip - 2], [-d * 0.4, hip - 3]], 0.62, { g: 'ap' }), C(a, 0, hip - 2, 0.7, d, hip - 2.4, 0.7)); }
    o.push(E(sk, -0.4, hy + 6, 2.3, 2.2, { up: -0.2 })); // neck
    head(o, dot, { L, sk, hr, hs, hatk, hc, hy, cover, hood, coat, dir: 'side' });
    if (hold === 'drum') drum(o, -w - 1.4, hip - 1.4, 0.92);
    if (pon) o.push(P(coat, [[-2.6, sh], [2.6, sh], [6.6, hip + 1], [4, hip + 3.2], [1.6, hip + 1.6], [-1.4, hip + 3.4], [-4, hip + 1.8], [-6.2, hip + 2]], 0.5, { g: 'po', tex: (x, y) => (x + y * 0.2 < -1 ? 0.18 : x > 3 ? -0.16 : 0) + (Math.sin(x * 1.9 + y * 0.15) > 0.7 ? -0.14 : 0) }));
    // near arm
    const hx = hold ? -w - 2.2 : 0.4 - st * 3, hh = hold === 'coffee' || hold === 'phone' ? hip - 4.6 : hold === 'slingshot' ? hip - 5.6 : hold ? hip - 3 : hip + 1.4 - Math.abs(st) * 0.5;
    const item = () => { if (hold && hold !== 'drum') thing(o, hold, hx - 0.6, hh, st, 'side', dot); };
    if (pon) { if (hold) o.push(E(sk, hx, hh, 1.6, 1.5)); item(); }
    else {
      item();
      const ex = hold ? -0.6 : 1.4 - st * 0.8, ey = hold ? hip - 2.4 : (sh + hip) / 2 + 1.4;
      if (dye) o.push(C(coat, 0.8, sh + 2.6, 2.3, (0.8 + ex) / 2, (sh + 2.6 + ey) / 2, 2.1, { g: 'a' }), C(sk, (0.8 + ex) / 2, (sh + 3 + ey) / 2, 1.4, ex, ey, 1.4, { g: 'a' }), C(sk, ex, ey, 1.4, hx, hh, 1.2, { g: 'a' }));
      else o.push(C(coat, 0.8, sh + 2.6, 2.2, ex, ey, 1.9, { g: 'a', tex: fold }), C(coat, ex, ey, 1.9, hx + (hold ? 1.6 : 0), hh - (hold ? 0 : 1), 1.7, { g: 'a' }));
      o.push(E(sk, hx, hh + 0.2, 1.5, 1.5, { up: 0.05 }));
    }
  } else {
    // legs and feet
    const a = st > 0 ? 1.8 : 0, c = st < 0 ? 1.8 : 0, lx = Math.max(2.4, w * 0.44);
    if (hold === 'broom' && back) thing(o, hold, w + 2.4, hip - 2, st, 'back', dot);
    leg(-lx, hip + 0.6, -lx - 0.2, -3 - a, 0); leg(lx, hip + 0.6, lx + 0.2, -3 - c, -0.04);
    o.push(E(foot, -lx - 0.4, -1.5 - a, 2.6, 1.8 - a * 0.15), E(foot, lx + 0.4, -1.5 - c, 2.6, 1.8 - c * 0.15));
    const ax = w + 0.7, arm = (s, up) => { // s: -1 is the arm on the left of the picture
      const m = s * st, busy = hold && !back && (s < 0 || hold === 'drum'), up2 = hold === 'slingshot' ? -5.5 : hold === 'coffee' || hold === 'phone' ? -4 : -2.6;
      const hx = busy ? s * (hold === 'drum' ? 2.8 : hold === 'broom' ? w + 2 : hold === 'slingshot' ? w + 1.6 : w - 1.2) : s * (ax + 0.6), hh = busy ? hip + up2 : hip + 0.8 + m * 1.1, ex = s * (ax + (busy ? 0.9 : 0.4)), ey = busy ? hip - 1.8 : (sh + hip) / 2 + 1;
      if (busy && hold !== 'drum') thing(o, hold, hx, hh, st, 'front', dot);
      if (dye) o.push(C(coat, s * (w - 0.8), sh + 2.4, 2.1, s * (w + 0.4), sh + 5, 2, { up }), C(sk, s * (ax - 0.2), sh + 5.6, 1.3, ex, ey, 1.3, { g: 'a' + s, up }), C(sk, ex, ey, 1.3, hx, hh, 1.2, { g: 'a' + s, up }));
      else o.push(C(coat, s * (w - 0.8), sh + 2.5, 2.1, ex, ey, 1.8, { g: 'a' + s, up, tex: fold }), C(coat, ex, ey, 1.8, hx + (busy ? -s * 0.4 : 0), hh - (busy ? 0 : 1), 1.6, { g: 'a' + s, up }));
      o.push(E(sk, hx, hh + 0.3, 1.5, 1.5, { up: 0.05 + up }));
    };
    if (hs === 'long' && front && !hood) o.push(C(hr, -4.6, hy + 2, 2, -5, hy + 9.4, 1.6, { up: -0.1 }), C(hr, 4.6, hy + 2, 2, 5, hy + 9.4, 1.6, { up: -0.15 }));
    if (!pon && (back || !hold)) arm(-1, 0); if (!pon) arm(1, -0.1);
    if (front) o.push(E(sk, 0, hy + 6.4, 2.4, 2, { up: -0.2 })); // neck
    // torso
    const belly = b === 'broad' ? 0.7 : 0;
    const bodice = (y1, e = 0) => { const v = w + e; return P(coat, [[-w + 1.6, sh], [w - 1.6, sh], [w - 0.2, sh + 1.8], [v, y1 - 1], [v - 1, y1], [-v + 1, y1], [-v, y1 - 1], [-w + 0.2, sh + 1.8]], 0.52, { g: 't', tex: (x, y) => -x / w * 0.24 + (y < sh + 1.6 ? 0.14 : 0) - (y > y1 - 1.3 ? 0.17 : 0) + (Math.sin(y * 1.1 + Math.abs(x) * 0.9 + 1) > 0.8 ? -0.13 : 0) }); };
    if (robe) {
      o.push(P(coat, [[-w, hip - 3], [w, hip - 3], [w + 1.4, -3.4], [w * 0.3, -2.6], [-w * 0.3, -3], [-w - 1.4, -3.4]], 0.52, { g: 't', tex: (x, y) => -x * 0.035 + (Math.sin(x * 1.3) > 0.7 && y > hip + 1 ? -0.17 : 0) - (y > -4.6 ? 0.12 : 0) }), bodice(hip - 1));
      if (front) o.push(P(sk, [[-2, sh + 0.4], [2, sh + 0.4], [0.2, sh + 5.4]], 0.55), C(COATS.cream, -2.2, sh + 0.6, 0.8, 1.4, hip - 1.4, 0.7, { soft: 1 }), C(COATS.cream, 2.2, sh + 0.6, 0.8, 0.8, sh + 4.6, 0.7, { soft: 1 }), C(COATS.cream, 1.8, hip + 1, 0.6, 2.4, -4, 0.6, { soft: 1 }));
      o.push(P(COATS.black, [[-w - 0.4, hip - 1.8], [w + 0.4, hip - 1.8], [w + 0.5, hip], [-w - 0.5, hip]], 0.95, { g: 'sash' })); if (front) o.push(C(COATS.black, -1.8, hip - 0.4, 0.9, -2.8, hip + 4, 0.8, { up: 0.4 }));
    } else if (pon) {
      o.push(P(coat, [[-3.4, sh], [3.4, sh], [w + 3.4, hip], [w + 1.6, hip + 2.6], [2.8, hip + 1.6], [0, hip + 4], [-2.8, hip + 1.6], [-w - 1.6, hip + 2.6], [-w - 3.4, hip]], 0.5, { g: 'po', tex: (x, y) => (x < -w * 0.4 && y < hip - 4 ? 0.2 : x > w * 0.7 ? -0.18 : 0) + (Math.sin(x * 1.5) > 0.75 && y > sh + 4 ? -0.16 : 0) + (Math.abs(y - (hip - 1.6 + 2 * Math.abs(Math.sin(x * 0.9)))) < 0.7 ? 0.42 : 0) }), C(coat, -2.6, sh + 0.6, 1.3, 2.6, sh + 0.6, 1.3, { up: 0.1 }));
      if (hold && front) { thing(o, hold, -w - 1.6, hip - 2, st, 'front', dot); o.push(E(sk, -w - 1.6, hip - 1.8, 1.6, 1.5)); }
    } else if (open && front) {
      const q = w * 0.41, x0 = w - q + 0.1;
      o.push(C(tee, 0, sh + 3, w * 0.7, 0, hip - 2 + belly, w * 0.68 + belly, { g: 't' }), P(sk, [[-1.8, sh], [1.8, sh], [0, sh + 2.2]], 0.35));
      o.push(C(coat, -x0, sh + 2.6, q, -x0 - 0.2 - belly * 0.6, hip + 0.9, q, { tex: fold, g: 'j1' }), C(coat, x0, sh + 2.6, q, x0 + 0.2 + belly * 0.6, hip + 0.9, q, { tex: fold, g: 'j2', up: -0.08 }));
      o.push(C(coat, -2.7, sh + 0.6, 1.2, -2.2, sh + 3.6, 0.8, { up: 0.16 }), C(coat, 2.7, sh + 0.6, 1.2, 2.2, sh + 3.6, 0.8, { up: 0.1 })); // lapels
    } else {
      o.push(bodice(hip + (hood ? 3.6 : dye ? 2 : 3), hood ? 0.8 : belly));
      if (hood && front) for (let i = 0; i < 8; i++) dot(0, Math.round(sh + 3 + i), coat[1]);
      if (hood && front) for (const y of [4, 8]) dot(1, Math.round(sh + y), coat[5]);
      if (open) o.push(C(coat, -2.4, sh + 0.9, 1.1, 2.4, sh + 0.9, 1.1, { up: 0.12 }));
    }
    if (L.apron) {
      const z = COATS[L.apron] || COATS.cream;
      if (front) o.push(P(z, [[-w * 0.5, sh + 3.4], [w * 0.5, sh + 3.4], [w * 0.62, hip - 2.4], [w * 0.86, hip - 1.6], [w * 0.9, hip + 5], [-w * 0.9, hip + 5], [-w * 0.86, hip - 1.6], [-w * 0.62, hip - 2.4]], 0.66, { g: 'ap', tex: (x, y) => (Math.abs(y - hip - 0.4) < 0.5 && Math.abs(x) < w * 0.5 ? -0.3 : x > w * 0.5 ? -0.14 : 0) }), C(z, -w * 0.42, sh + 3.4, 0.65, -2, sh + 0.2, 0.65), C(z, w * 0.42, sh + 3.4, 0.65, 2, sh + 0.2, 0.65));
      else o.push(C(z, -w, hip - 2, 0.7, w, hip - 2, 0.7), C(z, -1.4, hip - 1.6, 0.8, -2, hip + 1.6, 0.6), C(z, 1.4, hip - 1.6, 0.8, 2, hip + 1.6, 0.6));
    }
    if (L.pack) {
      if (back) o.push(C(PACK, 0, sh + 4, w * 0.74, 0, hip - 2.4, w * 0.8), C(PACK, -w * 0.5, hip - 1.8, 1.4, w * 0.5, hip - 1.8, 1.4, { up: 0.16 }), P(STRAW, [[-1, hip - 3.6], [1, hip - 3.6], [1, hip - 1.4], [-1, hip - 1.4]], 0.8));
      else o.push(C(PACK, -w * 0.62, sh + 1.8, 0.9, -w * 0.72, hip - 3.6, 0.8, { up: 0.1 }), C(PACK, w * 0.62, sh + 1.8, 0.9, w * 0.72, hip - 3.6, 0.8));
    }
    if (hold === 'drum') { if (front) { o.push(C(PACK, w * 0.6, sh + 1.4, 0.8, -w * 0.4, hip - 4, 0.8)); drum(o, 0, hip - 0.8, 1.1); } else { drum(o, -w - 1, hip - 0.8, 0.7); o.push(C(PACK, -w * 0.6, sh + 1.4, 0.8, w * 0.5, hip - 3, 0.8)); } }
    if (!pon && front && hold) { arm(-1, 0); if (hold === 'drum') arm(1, -0.05); }
    head(o, dot, { L, sk, hr, hs, hatk, hc, hy, cover, hood, coat, dir: back ? 'back' : 'front' });
  }

  if (L.wear || L.pomp || L.goggles || hs === 'braid' || hold) dress(o, dot, L, { w, sh, hip, hy, side, back, sk, hr, coat, tee, hold });
  const W = 40, H = 48, ox = W / 2, oy = H - 3, right = dir === 'right';
  if (right) for (const p of o) { p.x = -p.x; if (p.x2 !== undefined) p.x2 = -p.x2; if (p.a) p.a = -p.a; if (p.pts) p.pts = p.pts.map(([x, y]) => [-x, y]); if (p.tex) { const g = p.tex; p.tex = (x, y, u, v) => g(-x, y, u, v); } }
  const pix = paint(o, { w: W, h: H, ox, oy });
  for (const [x, y, c] of dots) pix.set(ox + (right ? -1 - x : x), oy + y, c);
  cloth(pix, ox, oy + (sh + hip) / 2);
  return { img: pix.canvas(), w: W, h: H, ax: ox, ay: oy, pix };
}

function cloth(p, cx, cy) { // turn stand-in colors into checks or a swirl
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const i = (y * p.w + x) * 4, d = p.d;
    if (!d[i + 3] || d[i] !== 255 || d[i + 1] !== 7 && d[i + 1] !== 9 || d[i + 2] > 5) continue;
    const v = d[i + 2]; let r;
    if (d[i + 1] === 7) { const a = ((x - cx) % 4 + 4) % 4 < 2, b = ((y - Math.round(cy)) % 4 + 4) % 4 < 2; r = a && b ? FLAN[1] : a || b ? FLAN[0] : FLAN[0]; const n = a && b ? v : a || b ? Math.max(1, v - 1) : Math.min(5, v + 1); p.set(x, y, r[v ? n : 0]); continue; }
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, a = Math.atan2(dy, dx) / Math.PI / 2 + Math.hypot(dx, dy) * 0.085;
    p.set(x, y, DYE[Math.floor(((a % 1) + 1) % 1 * 5)][v ? Math.min(5, v + 1) : 0]);
  }
}

function head(o, dot, { L, sk, hr, hs, hatk, hc, hy, cover, hood, coat, dir }) {
  const S = dir === 'side', B = dir === 'back', F = dir === 'front', bald = hs === 'bald', thin = hs === 'thin', g = 'hr', H = { g, tex: (x, y) => (hash(Math.round(x), Math.round(y / 3), 5) - 0.5) * 0.3 };
  const hair = (...a) => o.push(...a);
  if (hood) {
    if (S) o.push(E(coat, 0.8, hy, 6.9, 7), E(sk, -2, hy + 0.7, 4.2, 5.2, { soft: 1 }), E(hr, -2.8, hy - 3.6, 3, 1.6, { soft: 1 }));
    else { o.push(E(coat, 0, hy, 7, 7.1)); if (F) o.push(E(sk, 0, hy + 0.8, 5.1, 5.2, { soft: 1 }), E(hr, 0.3, hy - 3.2, 4.2, 1.7, { soft: 1 })); else o.push(C(coat, 0, hy - 5, 0.6, 0, hy + 5, 0.6, { up: -0.2, soft: 1 })); }
  } else if (S) {
    // behind
    if (hs === 'long') hair(C(hr, 2.4, hy - 1, 4, 3.6, hy + 8.6, 2.4, H));
    if (hs === 'tail') hair(C(hr, 5, hy - 2.4, 1.9, 8.6, hy + 1, 2.1, H), C(hr, 8.6, hy + 1, 2.1, 8.4, hy + 6, 1, H));
    if (hs === 'shag') hair(C(hr, 3, hy, 3.6, 4.4, hy + 5.6, 1.8, H), C(hr, 1.4, hy + 3, 2, 1.6, hy + 7, 1.2, H));
    if (hs === 'bun' && !cover) hair(E(hr, 4.6, hy - 6.8, 2.9, 2.7, { up: 0.04 }));
    o.push(E(sk, -0.4, hy - 0.2, 5.3, 5.7, { g: 'f' }), E(sk, -2, hy + 2.6, 3.6, 3.4, { g: 'f', soft: 1, up: 0.14 }), E(sk, -5.6, hy + 1.4, 1.1, 1, { g: 'f', soft: 1, up: 0.05 })); // skull, jaw, nose
    if (!bald) {
      if (hs === 'curls') { for (const [x, y, r] of [[4.4, 3.4, 2.4], [5.6, 0, 2.8], [5, -3.6, 2.8], [2, -6, 2.8], [-1.6, -6, 2.5], [-3.8, -4.4, 1.9], [2, -1.6, 3.6], [2.4, 2.4, 2]]) hair(E(hr, x, hy + y, r, r, { g: 'c' + x })); }
      else if (hs === 'mohawk') { hair(E(hr, 1.8, hy - 1, 4.4, 4.6, { g, up: -0.16 })); if (!cover) for (const [a, l] of [[-2.25, 8.6], [-1.9, 9.8], [-1.5, 10.4], [-1.1, 10.2], [-0.7, 9.4], [-0.3, 8.6], [0.1, 7.6]]) hair(C(hr, Math.cos(a) * 5, hy + Math.sin(a) * 5, 2.2, Math.cos(a) * l, hy + Math.sin(a) * l, 1.1, { g: 'mo', up: 0.06 })); }
      else {
        if (thin) hair(E(hr, 2.6, hy + 1, 3.2, 3, H), E(hr, 1.2, hy - 5.3, 3.8, 0.9, { a: 0.2 }));
        else if (hs === 'short') hair(E(hr, 2, hy - 1.8, 4.2, 4.7, H), E(hr, -0.6, hy - 4.7, 4.8, 1.9, { ...H, a: -0.08 }), C(hr, 0.4, hy - 1, 1.1, 0.4, hy + 1.4, 0.7, H));
        else hair(E(hr, 1.8, hy - 1.4, 4.9, 5.2, H), E(hr, -0.8, hy - 4.2, 4.9, 2.4, H), C(hr, 0.2, hy - 1, 1.2, 0.2, hy + 1.6, 0.8, H));
        if (hs === 'shag') hair(C(hr, -3, hy - 4.4, 1.8, -5.6, hy - 2.2, 0.9, H), C(hr, 3.6, hy - 4, 2, 7.2, hy - 3.6, 0.9, H), C(hr, 4.6, hy, 2, 7.4, hy + 2, 0.9, H), C(hr, 0, hy - 5.6, 1.8, 2.6, hy - 7.4, 0.8, H));
      }
    }
    dot(1, hy + 1, sk[2]); dot(1, hy + 2, sk[1]); // ear
    if (thin || bald || hs === 'mohawk') dot(0, hy + 1, sk[4]);
  } else if (B) {
    o.push(E(sk, 0, hy, 5.5, 5.9), C(sk, 0, hy + 5, 2.2, 0, hy + 6.6, 2.2, { up: -0.15 }));
    if (hs === 'long') hair(C(hr, 0, hy - 0.4, 6.3, 0, hy + 8.4, 4.6, H));
    else if (hs === 'curls') for (const [x, y, r] of [[-4.6, 2.6, 2.8], [4.6, 2.6, 2.8], [0, 3.4, 3.4], [-5.4, -1.6, 2.8], [5.4, -1.6, 2.8], [-3, -5, 3], [3, -5, 3], [0, -1.6, 4.4], [0, -6, 2.6]]) hair(E(hr, x, hy + y, r, r, { g: 'c' + x + y }));
    else if (hs === 'mohawk') { hair(E(hr, 0, hy - 0.4, 5.6, 5.4, { g, up: -0.2 }), C(hr, 0, hy - (cover ? 3 : 9), 1.4, 0, hy + 5, 1.8, { up: 0.1 })); }
    else if (thin) hair(E(hr, 0, hy + 1.6, 5.9, 3.7, H), C(hr, -4, hy - 4, 0.8, 4, hy - 4.6, 0.8, H));
    else if (!bald) hair(E(hr, 0, hy - 0.8, 6.1, 5.9, H), E(hr, 0, hy + 3.4, 4.4, 2.6, H));
    if (hs === 'shag') hair(E(hr, 0, hy + 4.6, 5, 2.6, H), ...[-4, -1.4, 1.4, 4].map(x => C(hr, x, hy + 3, 2.2, x * 1.3, hy + 7.6, 1, H)), C(hr, 4.6, hy - 1.4, 1.8, 7, hy + 0.4, 0.8, H), C(hr, -4.6, hy + 0.4, 1.8, -7, hy + 2, 0.8, H), C(hr, 0.4, hy - 5.6, 1.6, -1.8, hy - 7.6, 0.8, H));
    if (hs === 'bun' && !cover) hair(E(hr, 0, hy - 6, 3.3, 2.9, { up: 0.05 }));
    if (hs === 'tail') hair(C(hr, 0, hy - 1, 2.3, 0.6, hy + 7.6, 1.5, { up: 0.12 }), E(COATS.red, 0, hy - 1.6, 1.8, 0.9));
    if (bald) o.push(E(sk, -1.6, hy - 3, 1.6, 1, { up: 0.2, soft: 1 }));
  } else {
    if (hs === 'tail') hair(C(hr, 4.4, hy - 3.4, 2, 7.6, hy + 1, 1.8, { ...H, up: -0.08 }), C(hr, 7.6, hy + 1, 1.8, 7.4, hy + 4.6, 0.9, { ...H, up: -0.08 }));
    if (hs === 'bun' && !cover) hair(E(hr, 0, hy - 6.8, 3.2, 2.8, { up: 0.04 }));
    if (hs === 'mohawk') { if (!cover) hair(E(hr, 0, hy - 1.6, 5.7, 4.6, { g: 'sv', up: -0.2 }), C(hr, 0, hy - 9.4, 1.5, 0, hy - 5, 2.4, { up: 0.1 })); }
    else if (hs === 'curls') for (const [x, y, r] of [[-5.4, 3, 2.5], [5.4, 3, 2.5], [-6, -0.6, 2.7], [6, -0.6, 2.7], [-4.4, -4.4, 3], [4.4, -4.4, 3], [0, -6, 3.2]]) hair(E(hr, x, hy + y, r, r, { g: 'c' + x + y }));
    else if (hs === 'short') hair(E(hr, 0, hy - 1.6, 5.9, 5.3, H));
    else if (!bald && !thin) hair(E(hr, 0, hy - 0.8, 6.2, 6, H));
    if (thin) hair(E(hr, 0, hy + 0.6, 5.9, 2.8, H));
    if (hs === 'shag') hair(C(hr, -5, hy + 1, 1.9, -5.8, hy + 5.6, 1, H), C(hr, 5, hy + 1, 1.9, 5.8, hy + 5.6, 1, H), C(hr, -5, hy, 1.7, -7.4, hy + 1.8, 0.8, H), C(hr, 5, hy - 1, 1.7, 7.4, hy + 0.6, 0.8, H), C(hr, 0.6, hy - 5.6, 1.7, 2.8, hy - 7.6, 0.8, H));
    o.push(E(sk, 0, hy + (bald || thin || hs === 'mohawk' ? -0.2 : 0.6), 5.2, bald || thin || hs === 'mohawk' ? 5.9 : 5.2, { g: 'f', soft: 1 }), E(sk, 0, hy + 2.6, 4.1, 3.5, { g: 'f', soft: 1, up: 0.14 }), E(sk, -5.3, hy + 0.8, 1, 1.4, { soft: 1 }), E(sk, 5.3, hy + 0.8, 1, 1.4, { soft: 1, up: -0.15 }));
    // fringe
    if (hs === 'short') hair(E(hr, 1.4, hy - 4.8, 4.4, 1.7, { ...H, a: 0.18 }), E(hr, -3.4, hy - 4.4, 2.2, 1.5, { ...H, a: -0.5 }), C(hr, -1, hy - 6, 1.3, 1.6, hy - 3.6, 0.8, H));
    if (hs === 'shag') hair(E(hr, -1.6, hy - 4.2, 4.2, 1.8, { ...H, a: 0.12 }), E(hr, 3, hy - 4, 2.6, 1.6, { ...H, a: 0.4 }));
    if (hs === 'shag') hair(C(hr, -3.4, hy - 3, 1.3, -4.6, hy - 0.4, 0.7, H), C(hr, 0.4, hy - 3, 1.2, 1, hy - 1.6, 0.7, H));
    if (hs === 'long') hair(C(hr, -0.6, hy - 5, 1.6, -4.6, hy - 1, 1.6, H), C(hr, 0.6, hy - 5, 1.6, 4.6, hy - 1, 1.6, H), C(hr, -4.9, hy - 1, 1.4, -5.2, hy + 5, 1.3, H), C(hr, 4.9, hy - 1, 1.4, 5.2, hy + 5, 1.3, H));
    if (hs === 'bun' || hs === 'tail') hair(C(hr, -4.4, hy - 2.8, 1.5, 0, hy - 4.8, 1.7, H), C(hr, 4.4, hy - 2.8, 1.5, 0, hy - 4.8, 1.7, H));
    if (hs === 'curls') hair(E(hr, -2.4, hy - 3.8, 2.4, 1.8, { g: 'k1' }), E(hr, 1.8, hy - 4, 2.6, 1.9, { g: 'k2' }));
    if (thin && !cover) for (const y of [0, 1.6]) hair(C(hr, -5, hy - 2.6 - y, 0.6, 4, hy - 4.8 - y * 0.7, 0.55, { g: 'co' + y, soft: 1 }));
  }
  // beards
  if (L.beard && !B) {
    if (L.beard === 2) { for (const [x, y] of S ? [[-4, 5], [-3, 5], [-2, 5], [-1, 4], [0, 3], [-3, 6], [-5, 5], [-4, 6]] : [[-5, 2], [-5, 3], [-4, 4], [-3, 5], [-2, 5], [-1, 5], [0, 5], [1, 5], [2, 5], [3, 4], [4, 3], [4, 2], [-2, 3], [-1, 3], [0, 3], [1, 3]]) dot(x, hy + y, hr[y > 4 ? 1 : 2]); }
    else if (S) o.push(E(hr, -2.4, hy + 4.4, 3.8, 3.4, { ...H, g: 'bd' }), C(hr, 0.2, hy + 1, 1.2, -1, hy + 4, 1.8, { ...H, g: 'bd' }));
    else o.push(E(hr, 0, hy + 5, 4.4, 3.7, { ...H, g: 'bd', top: hy + 2.2 }), C(hr, -4.6, hy + 1, 0.9, -3.6, hy + 4, 1.4, { ...H, g: 'bd' }), C(hr, 4.6, hy + 1, 0.9, 3.6, hy + 4, 1.4, { ...H, g: 'bd' }));
  }
  if (hatk && !hood) hat(o, hatk, hc, hy, dir);
  if (B) return;
  // the face, pixel by pixel
  const brow = hs === 'bald' || bald ? hr[1] : hr[1], lid = sk[1], lip = L.skin === 3 ? [122, 54, 52] : L.skin === 1 ? [112, 46, 40] : GUM[3], tired = L.mood === 'tired', dead = L.mood === 'flat', wild = L.mood === 'wild';
  const eyes = S ? [[-5, -4]] : [[-3, -4], [2, 3]]; // dark column, light column
  for (const [d, l] of eyes) {
    if (L.glasses === 2) continue;
    if (!cover) { dot(d, hy - 2 - (wild ? 1 : 0), brow); dot(l, hy - 2 - (wild ? 1 : 0), brow); }
    if (tired) { dot(d, hy - 1, lid); dot(l, hy - 1, lid); dot(d, hy, INK); dot(l, hy, EYEW); dot(d, hy + 1, sk[2]); dot(l, hy + 1, sk[2]); }
    else if (dead) { dot(d, hy - 1, INK); dot(l, hy - 1, INK); dot(d, hy, INK); dot(l, hy, EYEW); }
    else { dot(d, hy - 1, INK); dot(l, hy - 1, EYEW); dot(d, hy, INK); dot(l, hy, EYEW); if (wild && !S) dot(d < 0 ? -2 : 1, hy - 1, EYEW); if (wild && !S) dot(d < 0 ? -2 : 1, hy, EYEW); }
  }
  if (S) { dot(-6, hy + 2, sk[2]); dot(-5, hy + 2, sk[3]); if (!L.mus) { dot(-5, hy + 4, lip); dot(-4, hy + 4, lip); if (!dead && !tired) dot(-3, hy + 3, lip); } }
  else { dot(-1, hy, sk[4]); dot(-1, hy + 1, sk[4]); dot(0, hy + 1, sk[2]); dot(-1, hy + 2, sk[2]); dot(0, hy + 2, sk[2]); if (!L.mus) { dot(-1, hy + 4, lip); dot(0, hy + 4, lip); if (dead || tired) dot(-2, hy + 4, lip); else if (L.beard !== 1) { dot(1, hy + 4, lip); dot(2, hy + 3, lip); } } }
  if (L.mus) for (const [x, y, n] of S ? [[-6, 3, 3], [-5, 3, 3], [-4, 3, 2], [-3, 4, 2], [-5, 4, 1], [-4, 4, 1], [-3, 5, 1]] : [[-2, 3, 3], [-1, 3, 3], [0, 3, 2], [1, 3, 2], [-3, 4, 2], [-2, 4, 2], [1, 4, 1], [2, 4, 1], [-4, 4, 1], [3, 4, 1]]) dot(x, hy + y, hr[n]);
  if (L.glasses === 1) {
    const fr = [70, 58, 74], gl = [206, 228, 236];
    if (S) for (const [x, y, c] of [[-6, -2, fr], [-5, -2, fr], [-4, -2, fr], [-3, -1, fr], [-3, 0, fr], [-2, -1, fr], [-1, -1, fr], [0, -1, fr], [-5, 1, fr], [-4, 1, fr], [-6, 1, fr], [-4, -1, gl], [-4, 0, gl]]) dot(x, hy + y, c);
    else for (const s of [0, 1]) { const m = x => (s ? -1 - x : x); for (const [x, y, c] of [[-5, -1, fr], [-5, 0, fr], [-4, -2, fr], [-3, -2, fr], [-4, 1, fr], [-3, 1, fr], [-2, -1, fr], [-2, 0, fr], [-1, -1, fr], [-4, -1, gl], [-4, 0, gl]]) dot(m(x), hy + y, c); }
  }
  if (L.glasses === 2) {
    const a = [22, 18, 30], c = [58, 52, 84], e = [150, 160, 206];
    if (S) for (const [x, y, q] of [[-6, -1, a], [-5, -1, e], [-4, -1, c], [-3, -1, a], [-6, 0, a], [-5, 0, c], [-4, 0, a], [-3, 0, a], [-5, 1, a], [-4, 1, a], [-2, -1, a], [-1, -1, a], [0, -1, a]]) dot(x, hy + y, q);
    else for (const [x, y, q] of [[-5, -1, a], [-4, -1, e], [-3, -1, c], [-2, -1, a], [-1, -1, a], [0, -1, a], [1, -1, a], [2, -1, e], [3, -1, c], [4, -1, a], [-5, 0, a], [-4, 0, c], [-3, 0, a], [-2, 0, a], [1, 0, a], [2, 0, c], [3, 0, a], [4, 0, a], [-4, 1, a], [-3, 1, a], [2, 1, a], [3, 1, a]]) dot(x, hy + y, q);
  }
}

function hat(o, k, r, hy, dir) {
  const S = dir === 'side', B = dir === 'back', b = { g: 'hb' };
  if (k === 'beanie') { // knitted, a size too long, slumped at the back
    const rib = { tex: x => (Math.floor(x + 40) % 2 ? 0.08 : -0.1) };
    o.push(C(r, S ? 0.4 : 0, hy - 4.4, 5.9, S ? 3.4 : 1.6, hy - 6.4, S ? 4.2 : 4, { ...rib, g: 'kn' }), C(r, S ? 3.4 : 1.6, hy - 6.4, 4, S ? 7.4 : 4.6, hy - 6.6, 1.9, { ...rib, g: 'kn' }), P(r, [[-5.9, hy - 4.8], [6.1, hy - 4.8], [6.3, hy - 2], [-6.1, hy - 2]], 0.42, { tex: x => (Math.floor(x + 40) % 2 ? 0.16 : -0.12) - x * 0.02 }));
  }
  else if (k === 'cap') {
    o.push(E(r, S ? 0.6 : 0, hy - 2.6, 6.4, 6, { cut: hy - 1.6 }));
    if (S) o.push(C(r, -4.6, hy - 2.6, 1.3, -10.4, hy - 1.8, 0.8, { up: -0.05 }), E(r, 0.6, hy - 8.4, 1, 0.8));
    else if (!B) o.push(E(COATS.cream, 0, hy - 5.4, 2, 1.5, { soft: 1 }), E(r, 0, hy - 2.2, 6.2, 1.7, { up: -0.12 }), C(r, -3.6, hy - 2.6, 0.6, 3.4, hy - 2.6, 0.6, { up: 0.25, soft: 1 }));
    else o.push(E(HAIR.black, 0, hy - 2.4, 1.8, 1.1, { soft: 1 }), E(r, 0, hy - 8.4, 1, 0.8));
  } else if (k === 'bucket') o.push(P(r, [[-6, hy - 4], [6, hy - 4], [9, hy - 0.8], [6, hy - 0.2], [0, hy + (B ? 0.8 : -0.8)], [-6, hy - 0.2], [-9, hy - 0.8]], 0.55, { ...b, tex: (x, y) => -x * 0.03 + (y < hy - 2.4 ? 0.1 : -0.1) }), P(r, [[-4.8, hy - 9], [4.8, hy - 9], [6.2, hy - 3.4], [-6.2, hy - 3.4]], 0.6, { tex: (x, y) => -x * 0.05 - (y > hy - 4.8 ? 0.22 : 0) }), E(r, 0, hy - 8.8, 4.8, 1.5, { soft: 1, up: 0.1 }));
  else if (k === 'cowboy') {
    if (S) o.push(C(r, -9.4, hy - 2, 1.1, -3, hy - 2.8, 1.9, b), C(r, -3, hy - 2.8, 1.9, 5, hy - 2.8, 1.9, b), C(r, 5, hy - 2.8, 1.9, 10.4, hy - 3.6, 1.1, b), C(r, -1.6, hy - 5, 4, -1.4, hy - 8.6, 2.6, { g: 'cr' }), C(r, 2.6, hy - 5, 4, 2, hy - 9.4, 2.8, { g: 'cr' }), P(PACK, [[-5.6, hy - 5.4], [6.6, hy - 5.4], [6.7, hy - 3.8], [-5.7, hy - 3.8]], 0.4));
    else o.push(C(r, -11, hy - 5.6, 1, -6.4, hy - 2.6, 1.8, b), C(r, -6.4, hy - 2.6, 1.8, 6.4, hy - 2.6, 1.8, b), C(r, 6.4, hy - 2.6, 1.8, 11, hy - 5.6, 1, b), C(r, -2.6, hy - 5, 3.4, -2.2, hy - 9, 2.4, { g: 'cr' }), C(r, 2.6, hy - 5, 3.4, 2.2, hy - 9, 2.4, { g: 'cr' }), C(r, 0, hy - 10, 1.2, 0, hy - 7.6, 0.9, { up: -0.3, soft: 1, g: 'cr' }), P(PACK, [[-6, hy - 5.4], [6, hy - 5.4], [6.2, hy - 3.8], [-6.2, hy - 3.8]], 0.4));
  } else if (k === 'cone') o.push(P(CONE, [[-7, hy - 4.6], [7, hy - 4.6], [8.4, hy - 1.8], [-8.4, hy - 1.8]], 0.45, { tex: (x, y) => (y < hy - 3.6 ? 0.2 : 0) - x * 0.015 }), P(CONE, [[-4.8, hy - 4.4], [4.8, hy - 4.4], [1.4, Math.max(hy - 14.4, -42.4)], [-1.4, Math.max(hy - 14.4, -42.4)]], 0.6, { tex: (x, y) => -x * 0.09 }), P(PAPER, [[-4.2, hy - 6.4], [4.2, hy - 6.4], [3.3, hy - 8.8], [-3.3, hy - 8.8]], 0.75, { g: 'st', tex: x => -x * 0.07 }), P(PAPER, [[-2.8, hy - 10.4], [2.8, hy - 10.4], [2.2, hy - 12], [-2.2, hy - 12]], 0.75, { g: 'st', tex: x => -x * 0.07 }));
  else if (k === 'visor') {
    if (S) o.push(C(r, -5.2, hy - 3, 1.4, 5.8, hy - 2.4, 1.2, { up: 0.05 }), C(r, -5, hy - 2.8, 1.4, -10.4, hy - 1.6, 0.8));
    else if (B) o.push(C(r, -5.6, hy - 2.4, 1.2, 5.6, hy - 2.4, 1.2, { up: 0.05 }));
    else o.push(C(r, -5.4, hy - 3.6, 1.3, 5.4, hy - 3.6, 1.3, { up: 0.1 }), E(r, 0, hy - 2.4, 6.8, 1.6, { up: -0.1 }));
  } else if (k === 'band') {
    o.push(C(r, S ? -4.8 : -5.6, hy - 3.2, 1.1, S ? 6 : 5.6, hy - (S ? 2.6 : 3.2), 1.1, { up: 0.12 }));
    if (S) o.push(C(r, 6.2, hy - 2.4, 1.2, 8.6, hy + 1.6, 0.7)); if (B) o.push(C(r, 0.4, hy - 3, 1.2, -1.6, hy + 2, 0.7), C(r, 0.4, hy - 3, 1.2, 2, hy + 1.4, 0.7));
  }
}

function drum(o, x, y, s) { // a hand drum with rope lacing
  o.push(C(WOOD, x, y + 0.4 * s, 4 * s, x, y + 5.6 * s, 2.3 * s, { g: 'dm', tex: (a, b) => (Math.abs(((a - x + b * 0.6 + 60) % 3) - 1.5) < 0.5 && b < y + 3.4 ? 0.3 : 0) }), E(COATS.red, x, y - 1.7 * s, 4.7 * s, 2 * s, { g: 'dm' }), E(COATS.cream, x, y - 2.3 * s, 4 * s, 1.5 * s, { g: 'dm', up: 0.2 }));
}
function thing(o, k, x, y, st, dir, dot) {
  if (k === 'coffee') o.push(C(PAPER, x, y - 3, 1.8, x, y + 0.4, 1.5, { up: 0.1 }), P(BOOT, [[x - 1.7, y - 2.4], [x + 1.7, y - 2.4], [x + 1.6, y - 0.6], [x - 1.6, y - 0.6]], 0.7), E(BOOT, x, y - 4.4, 2, 0.8));
  else if (k === 'phone') { o.push(P(COATS.black, [[x - 1.6, y - 5], [x + 1.4, y - 5], [x + 1.4, y + 0.4], [x - 1.6, y + 0.4]], 0.4)); for (let j = 0; j < 3; j++) for (let i = 0; i < (dir === 'side' ? 1 : 2); i++) dot(Math.round(x - 1 + i + (dir === 'side' ? 1 : 0)), Math.round(y - 4 + j), [150, 232, 240]); }
  else if (k === 'clipboard') { const n = dir === 'side' ? 2 : 0; o.push(P(WOOD, [[x - 3.4 + n, y - 7], [x + 3.4 - n * 0.6, y - 7.4], [x + 3.8 - n * 0.6, y + 1.6], [x - 3 + n, y + 2]], 0.5), P(PAPER, [[x - 2.6 + n, y - 5.8], [x + 2.6 - n * 0.6, y - 6.1], [x + 2.9 - n * 0.6, y + 0.6], [x - 2.2 + n, y + 0.9]], 0.75, { tex: (a, b) => (Math.floor(b - y + 40) % 2 && a > x - 1.8 && a < x + 1.8 ? -0.42 : 0) }), P(STEEL, [[x - 1.2, y - 8.2], [x + 1.2, y - 8.3], [x + 1.2, y - 6.4], [x - 1.2, y - 6.3]], 0.7)); }
  else if (k === 'broom') { const q = st * 0.6; o.push(C(WOOD, x + q, y - 11, 0.9, x - q, -5.4, 0.9, { up: 0.1 }), P(STRAW, [[x - q - 1.4, -5.6], [x - q + 1.4, -5.6], [x - q + 3.2, 0], [x - q - 3.2, 0]], 0.6, { tex: a => (Math.floor(a + 60) % 2 ? 0.16 : -0.16) }), C(COATS.red, x - q - 1.4, -5, 0.6, x - q + 1.4, -5, 0.6)); }
  else if (k === 'slingshot') o.push(C(WOOD, x, y + 1.4, 1, x, y - 2.4, 1, { g: 'ss', up: 0.1 }), C(WOOD, x, y - 2.4, 1, x - 2.4, y - 6.4, 0.9, { g: 'ss', up: 0.1 }), C(WOOD, x, y - 2.4, 1, x + 2.4, y - 6.4, 0.9, { g: 'ss', up: 0.1 }), C(GUM, x - 2.4, y - 6, 0.6, x + 0.2, y - 4, 0.6, { up: 0.2 }), C(GUM, x + 2.4, y - 6, 0.6, x + 0.2, y - 4, 0.6, { up: 0.2 }));
}

// What a player may choose, best looking first.
export const PICK = {
  coat: ['yellow', 'teal', 'denim', 'flannel', 'olive', 'red', 'plum', 'black', 'pink', 'cream', 'tiedye', 'robe'],
  hs: ['short', 'shag', 'long', 'tail', 'bun', 'curls', 'mohawk', 'thin', 'bald'],
  hair: ['brown', 'black', 'blond', 'rust', 'grey', 'white', 'green'],
  skin: [4, 0, 2, 1, 3],
  hatk: ['none', 'beanie', 'cap', 'bucket', 'cowboy', 'band', 'visor', 'cone'],
};
export const CAST = {
  boone: { coat: 'flannel', tee: 'cream', skin: 4, hair: 'rust', hs: 'shag', hatk: 'cap', hat: 'yellow', mus: 1, build: 'broad', tall: 1, legs: 'jeans', face: { fw: 1.2, jw: 1.8, jl: 0.8, nose: 'broad', red: 1, eye: 'wide', iris: 'blue', brow: 2.4, freck: 1, sun: 1, teeth: 'miss', ear: 1 } },
  sable: { coat: 'black', tee: 'cream', skin: 0, hair: 'black', hs: 'bun', glasses: 2, build: 'slim', tall: 1, legs: 'black', face: { fw: -1.2, jw: -1, jl: 1.4, nose: 'point', eye: 'heavy', iris: 'gray', brow: 1.2, lip: [150, 40, 60], hoop: 1, lash: 1 } },
  otis: { coat: 'olive', tee: 'red', skin: 3, hair: 'white', hs: 'short', beard: 1, hatk: 'beanie', hat: 'teal', legs: 'khaki', build: 'slim', hold: 'coffee', face: { fw: 0, jw: -0.2, jl: 1, nose: 'hook', eye: 'calm', iris: 'dark', brow: 2.6, age: 3, bags: 2, ear: 1, teeth: 'gap' } },
  lon: { coat: 'robe', skin: 0, hair: 'grey', hs: 'thin', hatk: 'cowboy', hat: 'cream', mus: 1, build: 'broad', hold: 'coffee' },
  randy: { coat: 'olive', tee: 'olive', skin: 2, hair: 'brown', hs: 'short', hatk: 'cap', hat: 'olive', legs: 'khaki', beard: 2, hold: 'clipboard', mood: 'tired' },
  bev: { coat: 'pink', tee: 'yellow', skin: 4, hair: 'white', hs: 'curls', hatk: 'visor', hat: 'teal', glasses: 2, build: 'slim', legs: 'khaki', shoes: 'sneak', hold: 'slingshot' },
  noor: { coat: 'black', tee: 'black', skin: 2, hair: 'black', hs: 'bun', apron: 'teal', mood: 'flat', legs: 'black' },
  dez: { coat: 'denim', tee: 'black', skin: 1, hair: 'black', hs: 'long', hatk: 'band', hat: 'red', legs: 'black' },
  walt: { coat: 'yellow', tee: 'denim', skin: 0, hair: 'white', hs: 'short', beard: 1, hatk: 'bucket', hat: 'olive', build: 'slim', legs: 'rust' },
  tess: { coat: 'teal', tee: 'pink', skin: 3, hair: 'black', hs: 'tail', hatk: 'band', hat: 'yellow', build: 'slim', legs: 'shorts' },
  gus: { coat: 'red', tee: 'cream', skin: 0, hair: 'rust', hs: 'bald', beard: 1, build: 'broad' },
  mona: { coat: 'red', tee: 'cream', skin: 1, hair: 'blond', hs: 'shag', build: 'mid', tall: 1, hold: 'phone' },
  fern: { coat: 'tiedye', skin: 2, hair: 'grey', hs: 'curls', legs: 'rust', hold: 'drum' },
  skid: { coat: 'black', poncho: 1, skin: 0, hair: 'brown', hs: 'short', hatk: 'beanie', hat: 'red', beard: 2, build: 'slim', legs: 'black', mood: 'wild' },
  pollen: { coat: 'flannel', skin: 4, hair: 'rust', hs: 'thin', glasses: 1, legs: 'khaki', mood: 'tired' },
};
