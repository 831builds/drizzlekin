// Talking portraits: head and shoulders, 44 by 44, turned a little toward the words on the right.
// face(look, mood, open) takes the same look as person() in people.js. See CAST3 at the end for the new people.
import { paint, ramp, mix, dither, clamp, hash, noise, E, C, P, Pix } from './pix.js';
import { COATS, CAST } from './people.js';

// One new cloth color. person() reads this table too, so it can draw a gray suit without being changed.
COATS.slate ||= ramp('#181a24', '#3c404e', '#565c6c', '#747b8b', '#969dab', '#c2c8d0');

// Same colors as people.js, which keeps these to itself.
const SKIN = [
  ramp('#5a2c20', '#bc7a58', '#dc9c74', '#f2bd94', '#fcd8b8', '#ffeeda'), ramp('#2a140e', '#5e3522', '#7c4c30', '#9c6844', '#ba8860', '#d8ac84'),
  ramp('#40211a', '#90583a', '#b47850', '#d09a6e', '#e6b88e', '#f6d8b4'), ramp('#1a0d0c', '#46281e', '#5e392a', '#7a4e38', '#976a4e', '#b68c6e'), ramp('#6a3430', '#cc8c78', '#e8ae98', '#f8cbb6', '#ffe2d2', '#fff4ec'),
];
const HAIR = {
  brown: ramp('#22120c', '#40241a', '#5c3826', '#7c5038', '#a07050'), grey: ramp('#3a3c44', '#70747c', '#989ca2', '#bcc0c2', '#e0e2e0'), black: ramp('#0a0a12', '#191924', '#292a3a', '#3e4056', '#5e6280'),
  rust: ramp('#3c150a', '#7c3214', '#ac5020', '#d47838', '#f0a464'), blond: ramp('#5a3c14', '#a87a2c', '#d0a444', '#ecc868', '#fae8a0'), white: ramp('#54586a', '#a4a8b4', '#ccd0d6', '#e8eaec', '#ffffff'), green: ramp('#0e3020', '#1c6a3a', '#2e9a4c', '#62c868', '#a8ec94'),
};
const PACK = ramp('#3a1c14', '#6e3422', '#99502e', '#bf7440', '#dd9c5c'), WOOD = ramp('#2e1a10', '#5c3820', '#865630', '#ac7844', '#cd9c62', '#e8c48c'), PAPER = ramp('#4a4a54', '#b0b0a8', '#d2d0c4', '#ebe8da', '#fbf9f0', '#ffffff');
const STEEL = ramp('#1e2432', '#4a5468', '#7c889c', '#aebac8', '#dce6ee'), CONE = ramp('#5a1c08', '#c04a10', '#ec6c18', '#fc9438', '#ffbe78', '#ffe6c0'), GOLD = ramp('#54390f', '#a87c2c', '#cfa044', '#e8c468', '#fff0b0');
const INK = [30, 20, 28], WHITE = [250, 246, 238], SHADE = [206, 206, 212], TOOTH = [250, 244, 224], GUMS = [58, 18, 28], TONGUE = [206, 88, 92];
const FLAN = [ramp('#33100f', '#701c1c', '#9a2c26', '#c04438', '#dc6c54', '#f2a08a'), ramp('#100c16', '#241a2a', '#38283a', '#503a4c', '#6c5262', '#8a7080')];
const DYE = [COATS.pink, COATS.yellow, ramp('#0e3a2a', '#1c7a4c', '#2ea85e', '#5ccc78', '#9ee6a0', '#d8fad0'), ramp('#10264e', '#2050a0', '#3478d0', '#5ca4ec', '#9cccfa', '#daf0ff'), COATS.plum];
const IRIS = { brown: [[52, 28, 20], [122, 70, 38]], hazel: [[56, 44, 20], [138, 112, 48]], blue: [[24, 48, 84], [74, 134, 190]], green: [[22, 58, 40], [72, 140, 92]], gray: [[44, 52, 66], [118, 132, 150]], dark: [[24, 14, 16], [70, 42, 34]] };

// Noses, seen a little from the left. Digits are steps of the skin ramp, n is a nostril.
const NOSE = {
  straight: ['..42..', '..43..', '..43..', '..443.', '..5431', '.34431', '..n2n.'],
  button: ['..3...', '..43..', '.3543.', '.34431', '..n.n.'],
  bulb: ['..43....', '..432...', '..443...', '.34431..', '.345543.', '34555431', '34554431', '.3443321', '..n11n1.'],
  hook: ['..42...', '..443..', '..5443.', '..55441', '..44431', '..34431', '.344321', '.2n3321', '...n1..'],
  broad: ['..42....', '..43....', '..43....', '..443...', '.345431.', '34555431', '34444432', '.nn12nn.'],
  long: ['..42..', '..43..', '..43..', '..443.', '..4431', '..5431', '.45431', '.34321', '..n1n.'],
  point: ['..42....', '..43....', '..443...', '..4443..', '.3445431', '..344321', '..nn11..'],
  broken: ['..42...', '..443..', '...4431', '...3321', '..4431.', '.345431', '.344431', '..n1n1.'],
  snub: ['..42..', '..43..', '..4541', '.34541', '.n3n21'],
};
// Eyes by mood: near one (5 wide), far one (4 wide). k lash, w white, v shaded white, i iris, o pupil, g glint, d crease, l lid.
const EYE = {
  calm: [['.kkkk', 'kwgoi', '.vioi', '..dd.'], ['kkkk', 'wgoi', 'vioi', '.dd.']],
  heavy: [['.llll', 'kkkkk', '.vooi', '..dd.'], ['llll', 'kkkk', 'vooi', '.dd.']],
  narrow: [['.....', 'kkkkk', '.wgoi', '..kd.'], ['....', 'kkkk', 'wgoi', '.kd.']],
  wide: [['.kkkk', 'kwwww', 'kwgow', '.vwwv', '..dd.'], ['kkkk', 'wwww', 'wgow', 'vwwv', '.dd.']],
  happy: [['.kkk.', 'kk.kk', 'k...k', '.ddd.'], ['kkk.', 'k.kk', 'k..k', 'ddd.']],
  angry: [['kk...', 'kwkk.', '.vgokk', '..iod', '..dd.'], ['..kk', 'kkwk', 'gowv', 'iod.', '.dd.']],
  surprised: [['.kkk.', 'kwwwk', 'wwgow', 'wwoow', 'vwwwv', '.ddd.'], ['kkk.', 'wwwk', 'wgow', 'woow', 'vwwv', '.dd.']],
  sad: [['...kk', '.kkwk', 'kvgoi', '.vioi', '.ddd.'], ['kk..', 'wkk.', 'goik', 'ioiv', '.ddd']],
  smug: [['lllll', 'kkkkk', '.vvgo', '..ddd'], ['llll', 'kkkk', 'vvgo', '.ddd']],
};
const EYEDY = { happy: 1, angry: 0, surprised: -1, sad: 0 };
// Mouths by mood: closed, then open. m line, t tooth, k dark, r tongue, s shade, h light, p lip.
const MOUTH = {
  calm: [['.........', '.mmmmmmm.', '..ppppp..', '...sss...'], ['..mmmmm..', '.mtttttm.', '.mkkkkkm.', '..mrrrm..', '...sss...']],
  happy: [['m.......m', 'mmmmmmmmm', '.mtttttm.', '..mmmmm..', '...sss...'], ['mmmmmmmmm', 'mtttttttm', 'mkkkkkkkm', '.mkrrrkm.', '..mmmmm..']],
  angry: [['..mmmmm..', '.mtttttm.', 'mmtttttmm', 'm.mmmmm.m'], ['.mmmmmmm.', 'mtttttttm', 'mkkkkkkkm', 'mkkrrrkkm', 'mktttttkm', '.mmmmmmm.']],
  surprised: [['...mmm...', '..mkkkm..', '..mkkkm..', '...mmm...'], ['..mmmm...', '.mkkkkm..', '.mkkkkm..', '.mkkkkm..', '.mkrrkm..', '..mmmm...']],
  sad: [['...mmm...', '.mm...mm.', 'm..sss..m', '.........'], ['...mmm...', '..mkkkm..', '.mkkkkkm.', 'mmkrrrkmm', '..mmmmm..']],
  smug: [['.......mm', '......mm.', '.mmmmmm..', '..ppp....', '...ss....'], ['......mmm', '.mmmmmttm', '.mttttkm.', '..mkkkm..', '...mm....']],
};
// Eyebrows: near [outer, middle, inner], far [inner, middle, outer], as heights.
const BROW = { calm: [15.6, 14.6, 15.2, 15.2, 14.6, 15.6], happy: [14.6, 12.8, 13.8, 13.8, 12.8, 14.6], angry: [13, 14.8, 17.2, 17.2, 14.8, 13], surprised: [12.6, 10.6, 11.4, 11.4, 10.6, 12.6], sad: [16.4, 14.6, 12.4, 12.4, 14.6, 16.4], smug: [15.4, 15.6, 16.4, 13, 11.4, 12.6] };
const MOODS = Object.keys(BROW);

// What makes each face its own. Anything left out is average.
// fw, jw, jl: wider face, wider jaw, longer jaw. nose, eye, iris, brow (thickness), bags, age (0 to 3), ear, teeth, lip, and small marks.
const FACES = {
  lon: { fw: 1, jw: 2, jl: 0.6, jowl: 1, nose: 'bulb', red: 1, eye: 'narrow', iris: 'blue', brow: 2.6, bags: 2, age: 2, ear: 1, teeth: 'gold' },
  randy: { fw: -1, jw: -0.6, jl: 1.4, nose: 'long', eye: 'heavy', iris: 'hazel', brow: 2, bags: 2, age: 1, ear: 1, teeth: 'crooked' },
  bev: { fw: -1.4, jw: -1.6, jl: 0, nose: 'point', eye: 'calm', iris: 'blue', brow: 1, age: 3, lip: [206, 54, 92], teeth: 'big', pearl: 1, blush: 1 },
  noor: { fw: -0.4, jw: -1, jl: 0.4, nose: 'straight', eye: 'heavy', iris: 'dark', brow: 2.2, bags: 1, stud: 1, lip: [156, 74, 72], lash: 1 },
  dez: { fw: 0, jw: 0.8, jl: 1, nose: 'broad', eye: 'narrow', iris: 'brown', brow: 2, hoop: 1, age: 1, cleft: 1 },
  walt: { fw: -0.4, jw: -0.4, jl: 0, nose: 'hook', red: 1, eye: 'narrow', iris: 'blue', brow: 3, age: 3, ear: 1, teeth: 'miss', sun: 1 },
  tess: { fw: -0.8, jw: -1.4, jl: -0.2, nose: 'snub', eye: 'wide', iris: 'brown', brow: 1.6, teeth: 'gap', sweat: 1, lip: [150, 74, 70], lash: 1 },
  gus: { fw: 1, jw: 2.2, jl: 0.6, nose: 'broken', eye: 'narrow', iris: 'green', brow: 3, ear: 1, teeth: 'gap', age: 1, scar: 1 },
  mona: { fw: -0.8, jw: -0.6, jl: 1.2, nose: 'long', eye: 'heavy', iris: 'hazel', brow: 1.4, mole: 1, lip: [170, 62, 62], lash: 1 },
  fern: { fw: 1, jw: 0.6, jl: -0.4, nose: 'button', eye: 'calm', iris: 'green', brow: 1.6, age: 2, freck: 1, blush: 1, gem: 1, teeth: 'gap' },
  skid: { fw: -1.8, jw: -2, jl: 1, nose: 'point', eye: 'wide', iris: 'gray', brow: 1.6, bags: 2, teeth: 'miss', gaunt: 1 },
  pollen: { fw: -0.2, jw: -1, jl: 0.2, nose: 'straight', red: 2, eye: 'heavy', iris: 'blue', brow: 1.4, bags: 1, freck: 1, ear: 1, teeth: 'big', weepy: 1 },
  fish: { fw: 0.4, jw: 0.8, jl: 0.2, nose: 'broken', eye: 'narrow', iris: 'blue', brow: 2.2, sun: 1, stub: 1, teeth: 'crooked' },
  guitar: { fw: -0.8, jw: -0.6, jl: 1, nose: 'long', eye: 'heavy', iris: 'brown', brow: 2, bags: 1, teeth: 'gap', ring: 1 },
};
const known = new Map(Object.keys(CAST).filter(k => FACES[k]).map(k => [JSON.stringify(CAST[k]), FACES[k]]));

// A stranger's face comes from skin and hair, so changing a jacket or a hat never changes the person inside it.
function stranger(L, seed = 0) {
  let n = seed * 97 + (L.skin || 0) * 7; for (const c of (L.hair || 'brown') + (L.hs || 'short')) n = (n * 31 + c.charCodeAt(0)) | 0;
  const r = i => hash(n, i, 71), of = (i, a) => a[Math.floor(r(i) * a.length)];
  return { fw: r(1) * 2.4 - 1.2, jw: r(2) * 3 - 1.4, jl: r(3) * 1.8 - 0.4, nose: of(4, Object.keys(NOSE)), eye: of(5, ['calm', 'calm', 'heavy', 'narrow', 'wide']), iris: of(6, L.skin === 1 || L.skin === 3 ? ['brown', 'dark', 'hazel'] : Object.keys(IRIS)), brow: 1.4 + r(7) * 1.4, bags: of(8, [0, 0, 1, 2]), age: L.hair === 'grey' || L.hair === 'white' ? 2 : of(9, [0, 0, 1]), ear: of(10, [0, 1]), teeth: of(11, ['', 'gap', 'crooked', 'big', 'gold', 'miss']), [of(12, ['freck', 'mole', 'scar', 'ring', 'stub', 'cleft', 'sun', 'none'])]: 1 };
}
const traits = L => typeof L.face === 'object' && L.face ? L.face : FACES[L.face] || known.get(JSON.stringify(L)) || stranger(L, +L.face || 0);

const cache = new Map();
// look.face is optional: a name from FACES ('fish', 'guitar'), a number to roll another face, or a set of traits.
export function face(look, mood = 'calm', open = false) {
  if (!BROW[mood]) mood = 'calm';
  const k = JSON.stringify(look) + mood + (open ? 1 : 0);
  let r = cache.get(k);
  if (!r) { if (cache.size > 300) cache.clear(); r = draw(look, mood, !!open); cache.set(k, r); }
  return r;
}

function draw(L, mood, open) {
  const F = traits(L), o = [], W = 44, H = 44;
  const sk = SKIN[L.skin || 0] || SKIN[0], hr = HAIR[L.hair || 'brown'] || HAIR.brown, coat = COATS[L.coat] || COATS.teal, hc = COATS[L.hat] || COATS.red;
  const hs = L.hs || 'short', hood = !!L.hood, hatk = hood ? null : L.hatk && L.hatk !== 'none' ? L.hatk : !L.hatk && L.hat ? 'bucket' : null, cover = hatk && hatk !== 'band' && hatk !== 'visor';
  const b = L.build || 'mid', broad = b === 'broad', slim = b === 'slim', dy = (mood === 'sad' ? 1 : mood === 'surprised' ? -1 : 0) + (L.tall ? -1 : 0) + 1, jaw = open ? mood === 'angry' || mood === 'surprised' ? 1.6 : 1 : mood === 'surprised' ? 0.6 : 0;
  const fw = F.fw || 0, jw = F.jw || 0, jl = (F.jl || 0) + jaw, hy = 18 + dy, lift = mood === 'surprised' ? -1.4 : mood === 'angry' ? 0.6 : 0;

  body(o, L, F, { sk, hr, coat, broad, slim, hs, hood });
  // neck
  const nr = broad ? 6.4 : slim ? 4 : 4.9;
  o.push(C(sk, 20, hy + 11, nr, 20, broad ? 34.6 : 35.4, nr + 0.2, { up: -0.12, g: 'nk', tex: (x, y) => (y < hy + 17 + jl + (x - 22) * 0.12 ? -0.26 : 0) - (x > 22 ? 0.08 : 0) }));
  if (F.jowl) o.push(E(sk, 23, hy + 14.4 + jl * 0.5, 8.6, 3.6, { g: 'jw', up: -0.1 }));
  const dark = L.skin === 3, skin = { g: 'f' }, bump = (x, y, a, b, r) => Math.max(0, 1 - ((x - a) * (x - a) + (y - b) * (y - b)) / (r * r));
  const skull = { k: 'e', x: 21.4, y: hy + 1.6, rx: 13.4 + fw * 0.6, ry: 17 + jl * 0.6 }, bottom = hy + 10 + jl;
  // the whole head is lit as one round thing, with cheeks, eye sockets and a chin pushed in and out of it
  const glow = (x, y) => lit(skull, x, y) + 0.07 + Math.max(0, y - hy - 4) * 0.012 + 0.12 * bump(x, y, 17.4, hy + 6, 4.2) + 0.07 * bump(x, y, 30, hy + 6.4, 3) - (dark ? 0 : 0.13) * bump(x, y, 19.4, hy + 1.4, 4) - (dark ? 0 : 0.1) * bump(x, y, 28.4, hy + 1.4, 3.4) - 0.12 * bump(x, y, 28.4, hy + 7.4, 2.4) + 0.1 * bump(x, y, 24, bottom + 1.6, 3) - (F.gaunt ? 0.26 : 0.05) * bump(x, y, 17, bottom - 1, 3.4) - (x > 29.4 + fw ? 0.08 : 0);
  const hairy = { g: 'hr', tex: strands };
  behind(o, L, hs, hr, hy, cover, hood, hairy);
  if (hood) o.push(E(coat, 19.4, hy + 0.4, 15.4 + fw * 0.3, 16, { g: 'hd', tex: (x, y) => (Math.sin(x * 0.5 - y * 0.42) > 0.88 ? -0.16 : 0) }), C(coat, 8, hy + 12, 4, 30, hy + 17, 4, { g: 'hd', up: -0.05 }), E(coat, 23.4, hy + 1.6, 12 + fw, 13.8, { g: 'hd2', up: -0.42, soft: 1 }), E(sk, 23.2, hy + 2, 10.6 + fw, 12.4, { g: 'f', soft: 1 }));
  // skull, then the front of the face over it
  const bare = hs === 'bald' || hs === 'thin' || hs === 'mohawk' || L.shaved;
  if (!hood) o.push(E(sk, 20.4, hy - 1, 11.4 + fw * 0.5, 11, skin));
  if (!hood && !bare && hs !== 'curls') o.push(E(hr, 18.8, hy - 1.6, 11.9 + fw * 0.4, 11.6, hairy), C(hr, 13, hy + 1, 4, 12.4, hy + 6, 2, hairy));
  if (!hood && (hs === 'mohawk' || L.shaved)) o.push(E(hr.map((c, i) => mix(c, sk[i], i ? 0.5 : 0)), 18.4, hy - 1.4, 11.2, 11, { g: 'bz', tex: (x, y) => (hash(Math.round(x), Math.round(y), 3) - 0.5) * 0.3 }));
  if (!hood && hs === 'thin') o.push(E(hr, 13.4, hy + 2, 4.4, 5.6, hairy));
  if (hs === 'curls' && !hood) curls(o, hr, hy, 0);
  o.push(E(sk, 23 + fw * 0.2, hy + 1.2, 9.4 + fw, 10.6, skin), C(sk, 22.6, hy + 7, 8.2 + (fw + jw) * 0.5, 23.6, hy + 10.4 + jl, 5.4 + jw * 0.8, skin));
  if (F.jowl) o.push(E(sk, 17.4, hy + 9.4, 4.6, 4.2, { ...skin, jw: 1, up: 0.05 }), E(sk, 28.8, hy + 9.8, 3.4, 3.4, { ...skin, jw: 1, up: -0.04 }));
  o.push(E(sk, 24.4, hy + 11.6 + jl, 3.4 + jw * 0.3, 2.4, { ...skin, up: 0.08 })); // chin
  o.push(E(sk, 17.6, hy + 6.2, 3.6, 3, { ...skin, up: 0.05 })); // near cheek
  for (const q of o) if (q.g === 'f') { const u = q.up || 0, k = q.jw ? 0.6 : 0; q.up = 0; q.tex = (x, y, px, py) => (glow(x, y) - lit(q, x, y)) * (1 - k) + u * k - dither(px, py) * 0.05; }
  if (!hood) { const er = 2.5 + (F.ear || 0) * 0.7; o.push(E(sk, 12.2 - fw * 0.3, hy + 4, er * 0.9, er + 0.7, { g: 'ear' }), E(sk, 12.6 - fw * 0.3, hy + 4.2, er * 0.42, er * 0.6, { g: 'ear', soft: 1, up: -0.45 })); }
  fringe(o, L, hs, hr, hy, cover, hood, hairy, fw);
  if (L.beard === 1 || L.beard === true) {
    const B = { g: 'bd', tex: (x, y) => strands(x, y) - (y > hy + 14 ? 0.06 : 0), top: hy + 6.4 };
    o.push(C(hr, 14 - fw * 0.4, hy + 4, 1.6, 15.4, hy + 9, 3, { ...B }), C(hr, 32 + fw * 0.7, hy + 6, 0.9, 30.4, hy + 10, 2, { ...B }), E(hr, 23, hy + 12 + jl, 9 + (fw + jw) * 0.4, 7, { ...B, top: hy + 8 }), C(hr, 20, hy + 14 + jl, 4, 23.6, hy + 18 + jl, 2, B), C(hr, 26, hy + 14 + jl, 3.6, 24.4, hy + 19 + jl, 1.4, B));
  }
  if (hatk) hat(o, L, hatk, hc, hy + lift - (cover ? 1.4 : 0), fw);
  if (L.goggles) goggles(o, hy);
  thing(o, L, sk, coat, broad);

  const pix = paint(o, { w: W, h: H + 3, ox: 0, oy: 0 }), out = new Pix(W, H);
  out.d.set(pix.d.subarray(0, W * H * 4));
  cloth(out);
  marks(out, L, F, { sk, hr, coat, hy, dy, jl, fw, jw, mood, open, hood, hatk, cover, bare });
  return { img: out.canvas(), w: W, h: H, ax: W / 2, ay: H, pix: out };
}

function lit(p, x, y) { // the same light as paint() in pix.js
  let dx = x - p.x, dy = y - p.y, a = p.rx, b = p.ry;
  if (p.k === 'c') { const vx = p.x2 - p.x, vy = p.y2 - p.y, t = clamp((dx * vx + dy * vy) / (vx * vx + vy * vy || 1), 0, 1); dx -= vx * t; dy -= vy * t; a = b = p.r + (p.r2 - p.r) * t; }
  const nx = dx / a, ny = dy / b, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  return Math.max(0, nx * -0.48 + ny * -0.68 + nz * 0.56) * 0.85 + 0.12 + (ny > 0.55 ? 0.05 : 0);
}
const strands = (x, y) => (noise(x * 0.95 + y * 0.22, y * 0.16 + x * 0.05, 5) - 0.5) * 0.62;

function curls(o, hr, hy, front) {
  const L = front ? [[13.4, -6.6, 3.6], [18, -9, 3.8], [23.4, -9.4, 3.8], [28.4, -7.8, 3.4], [31.4, -4.2, 2.4]] : [[8, 7.6, 4], [6.6, 2.4, 4.6], [7, -3.4, 4.8], [10.4, -8.6, 5], [16.4, -11.4, 5], [23, -12, 4.8], [29, -9.8, 4.4], [32.4, -5, 3.4], [14, -3, 7], [10.6, 11, 3.2]];
  for (const [x, y, r] of L) o.push(E(hr, x, hy + y, r, r, { g: 'c' + x, tex: (a, b) => (Math.sin(Math.hypot(a - x - 1, b - hy - y - 1) * 2.6) > 0.35 ? 0.12 : -0.12) }));
}
function behind(o, L, hs, hr, hy, cover, hood, H) {
  if (hood) return;
  if (hs === 'long') {
    if (L.locs) { for (const [x, y, e] of [[31, 2, 38], [5.6, 2, 34], [13.4, 2, 41], [9.4, 1, 39]]) o.push(C(hr, x, hy + y - 2, 2, x - 1 + (x > 20 ? 3 : 0), e, 1.7, { g: 'q' + x, tex: (a, b) => (Math.floor(b + x) % 3 ? 0.08 : -0.12) })); }
    else o.push(C(hr, 12.6, hy, 7.4, 10.6, 38.6, 5, H), C(hr, 29.6, hy, 4.6, 32.4, 37, 2.8, { ...H, up: -0.14 }));
  }
  if (hs === 'tail') o.push(C(hr, 9, hy - 5, 3.4, 3.6, hy + 2, 3.8, H), C(hr, 3.6, hy + 2, 3.8, 5.4, hy + 13, 1.4, H));
  if (hs === 'shag') o.push(C(hr, 11, hy + 2, 6, 8.6, hy + 14, 2.6, H), C(hr, 9, hy, 4, 3.8, hy + 6.4, 1, H), C(hr, 9, hy + 8, 3, 4.6, hy + 14.6, 0.9, H), C(hr, 13, hy + 10, 3, 12.6, hy + 18, 1, H), C(hr, 30, hy + 2, 3, 32.6, hy + 12, 1.2, { ...H, up: -0.14 }));
  if (hs === 'bun' && !cover) o.push(E(hr, 14.6, hy - 13, 5.4, 4.8, { ...H, g: 'bun' }));
  if (hs === 'mohawk' && !cover) for (let i = 0; i < 9; i++) { const a = -2.72 + i * 0.235, l = 17.6 + Math.sin(i * 0.42) * 1.6; o.push(C(hr, 20 + Math.cos(a) * 8, hy + Math.sin(a) * 8, 3, 20 + Math.cos(a - 0.1) * l, Math.max(1.4, hy + Math.sin(a - 0.1) * l), 1, { g: 'mo' + i % 2, tex: strands })); }
}
function fringe(o, L, hs, hr, hy, cover, hood, H, fw) {
  if (hood) { o.push(C(hr, 16, hy - 6, 2.4, 22, hy - 9.4, 2.4, H), C(hr, 22, hy - 9, 2.4, 29.4, hy - 6.8, 1.6, H)); return; }
  const side = 13.4 - fw * 0.4;
  if (L.part) { // combed from a line you could rule a page with
    o.push(C(hr, 15.4, hy - 8.4, 3, 12.6, hy - 2, 2.4, H), C(hr, side + 0.8, hy - 1, 1.6, side + 0.8, hy + 3, 0.9, H), C(hr, 17.6, hy - 10.4, 3, 28, hy - 9.6, 3.2, { ...H, g: 'pt' }), C(hr, 28, hy - 9.4, 3, 32, hy - 5, 1.6, { ...H, g: 'pt' })); return;
  }
  if (L.pomp) { o.push(C(hr, 14, hy - 7, 4, 13, hy - 1, 2.4, H), C(hr, side + 0.6, hy - 1, 1.9, side + 1, hy + 6, 1.2, H), C(hr, 14, hy - 10, 5, 25, hy - 13, 5, { ...H, g: 'pm' }), C(hr, 25, hy - 13, 5, 32, hy - 10, 3.6, { ...H, g: 'pm' })); return; }
  if (L.shaved) { o.push(C(hr, 18.6, hy - 11, 2.6, 27, hy - 11, 4, { ...H, g: 'sw' }), C(hr, 27, hy - 10.6, 4, 33.4, hy - 3, 3, { ...H, g: 'sw' }), C(hr, 33.4, hy - 3, 3, 34, hy + 9, 1, { ...H, g: 'sw' }), C(hr, 24, hy - 9, 2.6, 28.4, hy - 4.4, 0.8, { ...H, g: 'sw' })); return; }
  if (L.crop) { o.push(E(hr, 21, hy - 8.8, 10.6, 3.6, { ...H, a: -0.04 }), C(hr, side + 0.4, hy - 4, 2, side + 0.6, hy + 2, 0.9, H)); for (const x of [15, 19, 23, 27]) o.push(C(hr, x, hy - 10, 2, x + 1.4, hy - 13.4, 0.8, H)); return; }
  if (L.flat) { o.push(P(hr, [[11, hy - 4], [10.6, hy - 14.6], [31.4, hy - 14.6], [32, hy - 6.4], [28, hy - 8], [17, hy - 7.6], [14.6, hy - 2]], 0.62, { g: 'hr', tex: (x, y) => strands(x, y) + (y < hy - 12.6 ? 0.2 : 0) - (x - 20) * 0.014 }), C(hr, side + 0.4, hy - 4, 1.8, side + 0.6, hy + 2, 0.9, H)); return; }
  if (hs === 'short') o.push(C(hr, 16, hy - 8.4, 3, 13.4, hy - 2, 2, H), C(hr, 20, hy - 9.6, 3, 28.6, hy - 8, 2.8, H), C(hr, 28.6, hy - 8, 2.6, 32, hy - 4.6, 1.2, H), C(hr, 21, hy - 9, 2, 25, hy - 5.6, 0.8, H), C(hr, side + 0.6, hy - 1, 1.7, side + 1, hy + 4, 0.8, H));
  if (hs === 'shag') o.push(C(hr, 17, hy - 9, 3.4, 13.6, hy + 2, 1.6, H), C(hr, 19, hy - 9, 3.4, 19.4, hy - 4.6, 0.9, H), C(hr, 23, hy - 9.4, 3, 24.6, hy - 4.4, 0.8, H), C(hr, 27, hy - 9, 3, 30.4, hy - 4, 0.9, H), C(hr, 30, hy - 8, 2.4, 33.4, hy + 1, 1, H), C(hr, 15, hy, 2, 12.6, hy + 9, 1, H), ...(cover ? [] : [C(hr, 20, hy - 11, 3, 25.6, hy - 14.6, 0.8, H), C(hr, 13, hy - 9, 3, 8, hy - 13, 0.8, H)]));
  if (hs === 'long' && L.locs) { for (const [a, c, d, e] of [[16, -10, 11, 6], [18, -10, 13.6, 7], [22, -11, 27, -7], [26, -10, 32.4, -2]]) o.push(C(hr, a, hy + c, 2.2, d, hy + e, 1.7, { g: 'z' + a, tex: (x, y) => (Math.floor(y + a) % 3 ? 0.08 : -0.12) })); return; }
  if (hs === 'long') o.push(C(hr, 23, hy - 10, 3, 14, hy - 3, 2.8, H), C(hr, 14, hy - 3, 2.8, 12.6, hy + 12, 2.4, H), C(hr, 23, hy - 10, 2.8, 31.6, hy - 4, 2.2, H), C(hr, 31.8, hy - 4, 2, 32.8, hy + 9, 1.2, H));
  if (hs === 'bun' || hs === 'tail' || hs === 'braid') o.push(C(hr, 14, hy - 4, 2.8, 20, hy - 9.6, 3, H), C(hr, 20, hy - 9.6, 3, 30.6, hy - 6.4, 2, H), C(hr, side + 0.8, hy - 1, 1.4, side + 1.2, hy + 4.4, 0.6, H));
  if (hs === 'curls') { curls(o, hr, hy, 1); o.push(E(hr, 13, hy - 1.6, 2.4, 2.8, { g: 'cz' })); }
  if (hs === 'braid') { // silver rope over the near shoulder
    for (let i = 0; i < 7; i++) o.push(E(hr, 9.4 + (i % 2 ? 1.1 : -1.1) + i * 0.2, hy + 6 + i * 3.1, 3.3 - i * 0.12, 2.6, { a: i % 2 ? -0.6 : 0.6, g: 'b' + i, tex: strands }));
  }
}

function body(o, L, F, { sk, hr, coat, broad, slim, hs, hood }) {
  const g = broad ? 2.4 : slim ? -2 : 0, y = broad ? 39.4 : slim ? 41 : 40.2, fold = { tex: (x, y) => (Math.sin(x * 0.62 + y * 0.5) > 0.86 ? -0.15 : 0) }, wear = L.wear, dye = L.coat === 'tiedye', robe = L.coat === 'robe', pon = !!L.poncho;
  const sh = (r, up = 0, g2 = 't') => [C(r, 8 - g, y + 5, 5.6, 16, y - 0.4, 3.4, { g: g2, up, ...fold }), C(r, 34.6 + g, y + 5, 5.2, 26, y - 0.4, 3.4, { g: g2, up: up - 0.06, ...fold }), P(r, [[10, y + 1], [16, y - 3.4], [26, y - 3.4], [33, y + 1], [34, 48], [9, 48]], 0.6 + up, { g: g2, tex: (x, y) => -(x - 20) * 0.012 + fold.tex(x, y) })];
  const tee = COATS[L.tee || (L.coat === 'cream' ? 'denim' : 'cream')], vee = (c, d) => P(c, [[14.6, 35], [27.6, 35], [22.6, 36 + d]], 0.4, { up: -0.05 });
  if (pon) { o.push(...sh(coat, 0, 'po'), C(coat, 13, 37.6, 3.4, 29, 38, 3.2, { up: 0.1, g: 'cl' })); return; }
  if (wear === 'tank') { o.push(...sh(sk, 0.02, 'nk'), E(sk, 6.4, 42.4, 6, 7, { g: 'ar' }), E(sk, 37, 42.4, 5.6, 7, { g: 'as', up: -0.06 }), P(coat, [[11, 48], [12.4, 41], [15.6, 37], [17.6, 41.6], [27, 41.6], [28.4, 37], [31, 41], [32, 48]], 0.56, { tex: (x, y) => -(x - 21) * 0.014 })); return; }
  if (robe) { o.push(...sh(coat), vee(sk, 12), C(COATS.cream, 13.6, 36.4, 2.1, 21.4, 47, 1.9, { g: 'lp' }), C(COATS.cream, 29, 36.4, 1.9, 23.6, 47, 1.9, { g: 'lp', up: -0.08 })); return; }
  if (hood || dye) { o.push(...sh(coat), C(coat, 14.4, 37.4, 1.7, 21, 40, 1.5, { up: 0.12, g: 'cl' }), C(coat, 21, 40, 1.5, 28.2, 37.6, 1.5, { up: 0.08, g: 'cl' })); if (hood) o.push(C(COATS.cream, 18.6, 40, 0.8, 18.2, 46, 0.8), C(COATS.cream, 25.4, 40, 0.8, 26, 46, 0.8)); return; }
  if (wear === 'suit') {
    o.push(...sh(coat), P(PAPER, [[14, 35], [28.4, 35], [23, 48], [21, 48]], 0.62), P(COATS.plum, [[20.8, 40], [23.6, 40], [24.4, 48], [20.6, 48]], 0.42, { tex: (x, y) => (Math.floor(x + y) % 4 ? 0 : 0.3) }), E(COATS.plum, 22.2, 39.8, 1.7, 1.4), C(PAPER, 15.4, 36.4, 1.4, 20.4, 39.4, 0.9, { up: 0.1 }), C(PAPER, 28, 36.4, 1.3, 24.2, 39.4, 0.9), P(coat, [[13, 35.6], [10.8, 40.4], [14, 41.4], [12.8, 43], [20.4, 48], [15.2, 38.4]], 0.72, { g: 'lp' }), P(coat, [[29.8, 35.6], [32.4, 40.4], [29.4, 41.4], [30.6, 43], [24.4, 48], [28.4, 38.4]], 0.5, { g: 'lp' })); return;
  }
  if (wear === 'vest') { o.push(...sh(tee, 0, 'tee'), vee(sk, 4), C(tee, 15, 36.6, 1.6, 21.6, 40.4, 1.1, { up: 0.1 }), C(tee, 28, 36.6, 1.5, 23.4, 40.4, 1.1), P(coat, [[8.6, 48], [10, 41.4], [13.4, 37.4], [20.6, 48]], 0.6), P(coat, [[33.4, 48], [32.6, 41.4], [29.6, 37.4], [24.6, 48]], 0.44)); return; }
  if (wear === 'bowl') { o.push(...sh(coat), P(tee, [[12.4, 48], [12.8, 38], [17, 36], [19, 48]], 0.6, { g: 't' }), P(tee, [[31, 48], [30, 38], [26.6, 36], [26.4, 48]], 0.5, { g: 't' }), vee(sk, 7), P(tee, [[13.4, 35.6], [11, 40], [16.6, 42], [21.6, 41.6], [15.8, 37]], 0.72, { g: 'cl' }), P(tee, [[29, 35.6], [32, 40], [28, 42], [23.6, 41.6], [28, 37]], 0.55, { g: 'cl' })); return; }
  // an open jacket over a shirt
  o.push(P(tee, [[13, 36], [29, 36], [30, 48], [13, 48]], 0.55, { g: 'tee', tex: (x, y) => -(x - 21) * 0.012 }), C(tee, 15.4, 37, 1.3, 21.4, 40, 1.2, { up: 0.1 }), C(tee, 21.4, 40, 1.2, 27.4, 37, 1.2, { up: 0.04 }));
  if (!L.apron) o.push(C(coat, 8 - g, y + 5, 5.6, 14, y - 0.2, 3.4, { g: 't', ...fold }), P(coat, [[10, 40], [14, 36.8], [17.4, 48], [8, 48]], 0.58, { g: 't', ...fold }), C(coat, 34.6 + g, y + 5, 5.2, 28.6, y - 0.2, 3.2, { g: 't', up: -0.06, ...fold }), P(coat, [[33, 40], [29, 36.8], [26.4, 48], [36, 48]], 0.46, { g: 't', ...fold }), C(coat, 13.4, 36.6, 2, 16.2, 45, 1.7, { up: 0.12, g: 'lp' }), C(coat, 29.4, 36.6, 1.9, 27.4, 45, 1.6, { up: 0.02, g: 'lp' }));
  else { const a = COATS[L.apron] || COATS.cream; o.push(...sh(coat), C(coat, 14.4, 37.4, 1.6, 21, 40, 1.4, { up: 0.14, g: 'cl' }), C(coat, 21, 40, 1.4, 28, 37.6, 1.4, { up: 0.1, g: 'cl' }), C(a, 13.8, 37, 1.3, 14.6, 44, 1.3), C(a, 29.2, 37, 1.2, 28.6, 44, 1.2), P(a, [[13, 42.6], [30, 42.6], [30.6, 48], [12.4, 48]], 0.66)); }
  if (L.pack) o.push(C(PACK, 11.4, 38, 1.7, 10.6, 47, 1.7, { up: 0.1 }));
}

function hat(o, L, k, r, hy, fw) {
  const rib = { tex: x => (Math.floor(x) % 3 ? 0.07 : -0.2) };
  if (k === 'beanie') o.push(E(r, 20, hy - 5, 12.4 + fw * 0.3, 11.6, { ...rib, g: 'kn', cut: hy - 4 }), C(r, 14, hy - 10.6, 6, 6.4, hy - 9.4, 3.2, { ...rib, g: 'kn' }), C(r, 9.6, hy - 3.4, 2.5, 32, hy - 5, 2.4, { g: 'cf', tex: x => (Math.floor(x) % 3 ? 0.14 : -0.16) }));
  else if (k === 'cap') o.push(E(r, 19, hy - 5, 12.6 + fw * 0.3, 11.4, { cut: hy - 3.6, tex: (x, y) => (Math.abs(x - 15 - (y - hy) * 0.2) < 0.5 ? -0.24 : 0) }), E(r, 18.4, hy - 16, 1.8, 1), P(COATS.cream, [[20.6, hy - 13], [28, hy - 12], [30, hy - 6.6], [21.6, hy - 6.8]], 0.68, { g: 'pn' }), C(r, 22, hy - 5, 1.9, 40, hy - 4, 1.5, { up: -0.06, g: 'bl' }), C(r, 23, hy - 6, 0.7, 39, hy - 5.4, 0.6, { up: 0.24, soft: 1, g: 'bl' }));
  else if (k === 'bucket') o.push(P(r, [[11, hy - 14], [29, hy - 14], [32.4, hy - 6], [8.4, hy - 6]], 0.6, { tex: (x, y) => -(x - 20) * 0.024 - (y > hy - 8 ? 0.22 : 0) + (Math.floor(y - hy) % 3 === 0 ? -0.05 : 0) }), E(r, 20, hy - 14, 9, 2.2, { soft: 1, up: 0.1 }), P(r, [[8.4, hy - 6.6], [32.4, hy - 6.6], [38.4, hy - 2.6], [31, hy - 3], [21, hy - 4], [10, hy - 1.8], [2.6, hy - 0.6]], 0.55, { g: 'br', tex: (x, y) => -(x - 20) * 0.014 + (Math.floor(y - hy + x * 0.05) % 2 ? 0.08 : -0.08) }));
  else if (k === 'cowboy') o.push(C(r, 10, hy - 6, 3, 30, hy - 6.4, 3, { g: 'cb' }), C(r, 10, hy - 6, 3, 2.6, hy - 10.4, 1.3, { g: 'cb' }), C(r, 30, hy - 6.4, 3, 41, hy - 9.4, 1.3, { g: 'cb' }), C(r, 14.6, hy - 9, 5.4, 15, hy - 14.4, 3.8, { g: 'cr' }), C(r, 25, hy - 9, 5.8, 24.6, hy - 14, 3.8, { g: 'cr' }), C(r, 20, hy - 16.6, 1.5, 19.4, hy - 11, 1, { g: 'cr', soft: 1, up: -0.34 }), P(PACK, [[9.2, hy - 10], [31, hy - 10], [31.4, hy - 7.4], [9, hy - 7.4]], 0.45), P(GOLD, [[24, hy - 10], [27, hy - 10], [27, hy - 7.4], [24, hy - 7.4]], 0.7));
  else if (k === 'cone') o.push(P(CONE, [[12.4, hy - 6.6], [29, hy - 6.6], [23.6, hy - 18.4], [18.6, hy - 18.4]], 0.58, { g: 'cn', tex: x => -(x - 21) * 0.045 }), P(PAPER, [[14, hy - 9.6], [27.6, hy - 9.6], [25.8, hy - 13.6], [16.2, hy - 13.6]], 0.7, { g: 'cn', tex: x => -(x - 21) * 0.045 }), P(CONE, [[8, hy - 7.2], [31, hy - 7.6], [35.4, hy - 3.8], [5.4, hy - 3]], 0.5, { tex: (x, y) => (y < hy - 6 ? 0.2 : 0) - (x - 20) * 0.012 }));
  else if (k === 'visor') o.push(C(r, 9.6, hy - 4.6, 1.9, 30, hy - 7, 2.2, { up: 0.08 }), C(r, 21, hy - 6.2, 2, 39.4, hy - 4.6, 1.4, { up: -0.02, g: 'vb' }), C(r, 24, hy - 7.2, 0.7, 38, hy - 5.8, 0.6, { up: 0.24, soft: 1, g: 'vb' }));
  else if (k === 'band') { o.push(C(r, 9, hy - 3.4, 1.8, 20, hy - 6.8, 1.8, { up: 0.1, g: 'bn' }), C(r, 20, hy - 6.8, 1.8, 32, hy - 5.6, 1.6, { up: 0.04, g: 'bn' }), C(r, 7.6, hy - 2.4, 1.6, 3.4, hy + 2.4, 1), C(r, 7.6, hy - 2.4, 1.6, 5.6, hy + 6, 0.9)); }
}
function goggles(o, hy) {
  o.push(C(PACK, 9.4, hy - 6, 1.4, 32, hy - 8.4, 1.3));
  for (const [x, r] of [[20, 4], [29, 3.6]]) o.push(E(STEEL, x, hy - 9, r, r - 0.2, { g: 'gg' + x }), E(COATS.teal, x, hy - 9, r - 1.4, r - 1.6, { g: 'gg' + x, soft: 1, up: -0.1 }));
}

function thing(o, L, sk, coat, broad) {
  const k = L.hold, hand = (x, y, r = 2.7) => o.push(E(sk, x, y, r, r - 0.3, { g: 'hh' }), E(sk, x - 1.6, y + 1.8, r * 0.8, r * 0.7, { g: 'hh' }));
  if (k === 'coffee') { o.push(C(PAPER, 38, 33.6, 3.6, 38, 41, 2.9, { up: 0.06 }), P(PACK, [[34.6, 36], [41.4, 36], [41, 40], [35, 40]], 0.6, { tex: x => (Math.floor(x) % 2 ? 0.1 : -0.1) }), E(PACK, 38, 31, 4, 1.4)); hand(35.6, 41.6); }
  if (k === 'clipboard') { o.push(P(WOOD, [[31.4, 32], [42, 30.6], [43, 48], [32.6, 48]], 0.5), P(PAPER, [[33, 34], [41, 33], [42, 48], [34, 48]], 0.72, { tex: (x, y) => (Math.floor(y + (x - 33) * 0.13) % 3 === 0 && x > 34.6 && x < 40 ? -0.5 : 0) }), P(STEEL, [[34.6, 30.4], [39, 29.8], [39.4, 33], [35, 33.6]], 0.66)); hand(33, 42.4, 2.4); }
  if (k === 'phone') { o.push(P(COATS.black, [[35.4, 30.6], [40.8, 31.6], [39.4, 43], [34, 42]], 0.5)); hand(36, 42, 2.8); }
  if (k === 'slingshot') { o.push(C(WOOD, 38, 44, 1.5, 38, 38, 1.5, { g: 'ss', up: 0.1 }), C(WOOD, 38, 38, 1.4, 34.8, 32, 1.2, { g: 'ss', up: 0.1 }), C(WOOD, 38, 38, 1.4, 41, 32, 1.2, { g: 'ss' }), C(COATS.pink, 34.6, 33, 0.7, 38, 35.6, 0.8), C(COATS.pink, 41, 33, 0.7, 38, 35.6, 0.8)); hand(37, 43, 2.6); }
  if (k === 'drum') { o.push(C(WOOD, 34, 45, 7, 34, 50, 6), E(COATS.red, 34, 42.6, 8, 3), E(COATS.cream, 34, 41.6, 6.8, 2.2, { up: 0.2 })); hand(36, 40, 2.4); }
  if (k === 'knit') { o.push(C(STEEL, 30, 45, 0.8, 41, 31, 0.7, { up: 0.2 }), C(STEEL, 41, 45, 0.8, 32.6, 32, 0.7, { up: 0.2 }), P(COATS.pink, [[30, 39.6], [42, 39.6], [42, 48], [30, 48]], 0.62, { tex: (x, y) => ((Math.floor(x) + Math.floor(y)) % 2 ? 0.12 : -0.14) })); hand(31, 42.6, 3); }
  if (k === 'mic') { o.push(C(COATS.black, 37, 46, 1.7, 36, 38, 1.7), E(STEEL, 35.6, 34.6, 3.1, 3.2, { tex: (x, y) => ((Math.floor(x) + Math.floor(y)) % 2 ? 0.16 : -0.16) })); hand(37, 42.6, 2.8); }
  if (k === 'book') { o.push(P(PAPER, [[31, 34.4], [41.6, 33.6], [42.4, 48], [31.6, 48]], 0.66, { tex: (x, y) => (Math.floor(x) % 2 ? -0.16 : 0) }), P(COATS.plum, [[30, 35.4], [38.6, 34.6], [39.6, 48], [30.6, 48]], 0.55)); hand(38, 43, 2.5); }
  if (k === 'cue') { o.push(C(WOOD, 38.4, 46, 1.4, 38, 12, 0.9, { up: 0.14 }), C(PAPER, 38, 12, 1, 38, 10, 1), C(COATS.denim, 38, 9, 1, 38, 8.6, 1)); hand(37.6, 40.6, 2.9); }
  if (k === 'dart') { o.push(C(STEEL, 36, 38, 1, 41, 35, 0.7, { up: 0.1 }), P(COATS[L.flight] || COATS.red, [[31, 37.6], [34.4, 36.6], [36, 38.4], [34, 40.4], [31.4, 42]], 0.62)); hand(37, 41, 2.6); }
}

function cloth(p) { // stand-in colors become big checks or a swirl
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const i = (y * p.w + x) * 4, d = p.d; if (!d[i + 3] || d[i] !== 255 || d[i + 1] !== 7 && d[i + 1] !== 9 || d[i + 2] > 5) continue;
    const v = d[i + 2];
    if (d[i + 1] === 7) { const a = (x + 1) % 7 < 3, b = (y + 2) % 7 < 3, t = (x + 1) % 7 === 5 || (y + 2) % 7 === 5; p.set(x, y, a && b ? FLAN[1][v] : a || b ? mix(FLAN[0][v], FLAN[1][v], (x + y) % 2 ? 0.75 : 0.35) : t && v ? mix(FLAN[0][v], GOLD[3], 0.4) : FLAN[0][v ? Math.min(5, v + 1) : 0]); continue; }
    const dx = x - 13, dy = y - 46, a = Math.atan2(dy, dx) / Math.PI / 2 + Math.hypot(dx, dy) * 0.052; p.set(x, y, DYE[Math.floor(((a * 2 % 1) + 1) % 1 * 5)][v ? Math.min(5, v + 1) : 0]);
  }
}

function marks(p, L, F, { sk, hr, coat, hy, dy, jl, fw, jw, mood, open, hood, hatk, cover, bare }) {
  const Y = y => Math.round(y + dy), at = (x, y, c, a) => p.set(x, Y(y), c, a), tint = (x, y, c, t) => { const j = Y(y); if (p.has(x, j)) p.set(x, j, mix(p.get(x, j), c, t)); };
  const own = new Set(sk.map(c => c.join())), dab = (x, y, c) => { const j = Y(y); if (p.has(x, j) && own.has(p.get(x, j).join())) p.set(x, j, c); };
  const inJaw = (x, y) => { const vx = 1, vy = 3.4 + jl, t = clamp(((x - 22.6) * vx + (y - hy - 7) * vy) / (vx * vx + vy * vy), 0, 1), r = 8.2 + (fw + jw) * 0.5 + (5.4 + jw * 0.8 - 8.2 - (fw + jw) * 0.5) * t; return Math.hypot(x - 22.6 - vx * t, y - hy - 7 - vy * t) < r; };
  const rose = L.skin === 1 || L.skin === 3 ? [168, 62, 50] : [232, 96, 88], beard = L.beard === 1 || L.beard === true, near = 17, far = 27, shades = L.glasses === 2, slip = shades && mood === 'surprised';
  const put = (rows, x, y, pal) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = pal[r[i]]; if (c) at(x + i, y + j, c); } });

  // age, sun, freckles and the rest, under the features
  if (F.sun) for (const [x, y] of [[16, 23], [17, 23], [18, 24], [19, 23], [28, 23], [29, 24], [30, 23], [25, 22]]) tint(x, y, rose, 0.35);
  if (F.blush || mood === 'happy') for (const [x, y] of [[15, 24], [16, 24], [17, 24], [18, 24], [16, 25], [17, 25], [29, 24], [30, 24], [31, 24], [30, 25]]) tint(x, y, rose, (x + y) % 2 ? 0.42 : 0.22);
  if (mood === 'angry') for (let x = 16; x < 31; x++) for (let y = 21; y < 26; y++) if ((x + y) % 2) tint(x, y, rose, 0.2);
  if (F.freck) for (const [x, y] of [[16, 23], [18, 24], [20, 23], [17, 25], [19, 25], [28, 24], [30, 23], [30, 25]]) dab(x, y, mix(sk[2], sk[1], 0.4));
  if (F.age > 1) { for (const [x, y] of [[21, 25], [20, 26], [20, 27]]) dab(x, y, sk[2]); dab(14, 20, sk[2]); dab(15, 22, sk[2]); if (!cover) for (const x of [18, 19, 20, 21, 25, 26, 27]) dab(x, 12, sk[2]); }
  if (F.age > 2) { dab(15, 19, sk[2]); dab(14, 22, sk[2]); for (const [x, y] of [[17, 26], [18, 27], [18, 28], [30, 26], [30, 27]]) dab(x, y, sk[2]); }
  if (F.bags || L.mood === 'tired') for (const [x, y] of F.bags > 1 ? [[17, 22], [18, 23], [19, 23], [20, 22], [27, 23], [28, 23], [29, 22]] : [[18, 22], [19, 22], [28, 22]]) dab(x, y, mix(sk[2], [96, 60, 110], 0.14));
  if (L.beard === 2 || F.stub) for (let y = 25; y < 35; y++) for (let x = 13; x < 33; x++) { const j = Y(y) + (y > 31 ? Math.round(jl) : 0), i = (j * 44 + x) * 4; if (!p.has(x, j)) continue; if (!inJaw(x + 0.5, j + 0.5)) continue; const u = (x - 23) / 9.5, v = (y - 25) / 9.5; if (u * u + (v - 0.1) * (v - 0.1) > 1.2 || (v < 0.55 && Math.abs(u) < 0.62 && !(y > 25 && y < 27 && Math.abs(u) < 0.45)) || y < 26 && Math.abs(u) < 0.7) continue; const q = [p.d[i], p.d[i + 1], p.d[i + 2]]; if (!sk.some(c => c[0] === q[0] && c[1] === q[1]) || q[0] === sk[0][0]) continue; p.set(x, j, mix(q, hr[1], (F.stub && L.beard !== 2 ? 0.1 : 0.3) + ((x * 3 + y * 5) % 4 === 0 ? 0.3 : 0) + ((x + y) % 2 ? 0.16 : 0))); }
  if (F.cleft) { dab(25, 32 + jl, sk[1]); dab(25, 33 + jl, sk[2]); }
  if (F.mole) dab(20, 27, sk[0]);
  if (L.ink) for (const [x, y, c] of [[13, 33, 1], [14, 32, 2], [15, 33, 1], [16, 34, 1], [15, 35, 2], [17, 35, 1], [18, 34, 2], [14, 35, 3], [17, 33, 3], [13, 31, 2], [13, 36, 1], [16, 36, 2]]) dab(x, y, mix(sk[2], HAIR.green[c], 0.75));

  if (L.hs === 'thin' && !hood && !cover) for (const [x0, x1, y0, top] of [[11, 31, 14, 9.4], [12, 30, 11, 6.8], [15, 27, 8, 5]]) for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0), y = Math.round(y0 + (top - y0) * Math.sin(Math.min(1, t * 1.5) * 1.57) + (t > 0.67 ? (t - 0.67) * 5 : 0)); at(x, y - 1, hr[x < 19 ? 3 : 2]); if (t < 0.45) at(x, y, hr[1]); }
  if (L.hs === 'thin' && !hood && !cover) { at(32, 11, hr[1]); at(33, 10, hr[1]); at(34, 10, hr[2]); at(29, 5, hr[1]); at(30, 4, hr[2]); }

  // eyes
  const ir = IRIS[F.iris] || IRIS.brown, white = F.weepy ? [252, 222, 216] : WHITE, pal = { k: INK, w: white, v: F.weepy ? [232, 178, 176] : SHADE, i: ir[1], o: ir[0], g: mix(ir[1], WHITE, 0.15), d: mood === 'happy' && (L.skin === 1 || L.skin === 3) ? sk[4] : mix(sk[1], sk[2], 0.4), l: sk[2] };
  const base = L.mood === 'tired' || L.mood === 'flat' ? 'heavy' : L.mood === 'wild' ? 'wide' : F.eye || 'calm', em = mood === 'calm' ? base : mood, set = EYE[em], ey = 18 + (EYEDY[em] || 0) + (em === 'wide' ? -1 : 0);
  if (!shades || slip) { put(set[0], near, ey, pal); put(set[1], far, ey, pal); if (F.lash) { at(near - 1, ey + (em === 'happy' ? 2 : 0), INK); at(far + 4, ey + (em === 'happy' ? 2 : 0), INK); } if (F.weepy && mood !== 'happy') { at(18, 22, [186, 220, 240]); at(18, 23, [186, 220, 240]); } if (mood === 'sad') { at(17, 22, [186, 224, 244]); } }

  // nose
  const N = NOSE[F.nose] || NOSE.straight, red = F.red || 0, npal = { n: sk[0] }; for (let i = 1; i < 6; i++) { const c = i === 1 ? mix(sk[1], sk[0], 0.38) : i === 2 ? mix(sk[2], sk[1], 0.35) : sk[i]; npal[i] = red ? mix(c, rose, red * 0.17) : c; }
  put(N, 22, 27 - N.length, npal);
  if (red) for (const [x, y] of [[24, 24], [25, 24], [25, 23]]) tint(x, y, rose, 0.2 * red);
  if (F.stud) at(24, 25, [255, 244, 190]);

  // mouth
  const M = MOUTH[mood][open ? 1 : 0], my = 28 + (mood === 'angry' && open ? 0 : 0), line = beard ? hr[0] : mix(sk[0], [120, 30, 36], 0.2), lip = F.lip || (beard ? hr[1] : mix(sk[2], rose, 0.35)); let tn = 0;
  const slimmer = jw < -0.7 ? 1 : 0;
  M.forEach((r, j) => { for (let i = 0; i < 9; i++) { if (slimmer && i === 3) continue; const c = r[i], x = 20 + i - (slimmer && i > 3 ? 1 : 0), y = my + j; if (c === '.' || !p.has(x, Y(y))) continue; if (c === 's') { if (!beard) at(x, y, sk[2]); continue; } let q = { m: line, k: GUMS, r: TONGUE, p: lip, t: TOOTH }[c]; if (c === 'm' && F.lip && (j === 0 || j === M.length - 1 || open)) q = mix(F.lip, sk[0], 0.25); if (c === 't') { tn = i; if (F.teeth === 'gap' && i === 4) q = GUMS; if (F.teeth === 'miss' && (i === 5 || i === 6)) q = GUMS; if (F.teeth === 'gold' && i === 6) q = GOLD[3]; if (F.teeth === 'crooked' && i % 2) q = [214, 204, 176]; if (mood === 'angry' && !open && (i + (F.teeth === 'crooked' ? j : 0)) % 2) q = mix(q, sk[0], 0.45); } at(x, y, q); } });
  if (F.teeth === 'crooked' && open && MOUTH[mood][1][2][3] === 'k') at(23, my + 2, [232, 222, 194]);
  if (F.teeth === 'big' && open && MOUTH[mood][1][2][3] === 'k') for (const x of [23, 24]) at(x, my + 2, TOOTH);
  if (F.ring) at(26, my + 3, [226, 230, 238]);

  if (L.mus) {
    const thin = L.mus === 2, up = mood === 'happy' ? -1 : mood === 'smug' ? 0 : mood === 'sad' || mood === 'angry' ? 1 : 0, rows = thin ? ['..21.12..', '.1.....1.'] : ['...33.32...', '.443333321.', '44333223221', '332.....211', '2.........1'];
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { const e = Math.abs(i - (r.length - 1) / 2) > 3 ? up : 0; at((thin ? 20 : 19) + i, 26 + j + e + (thin ? 1 : 0), hr[clamp(+r[i], 1, 4)]); } });
  }
  brows(p, L, F, { sk, hr, mood, at, base });
  if (L.glasses === 1) specs(at, tint, F.low ? 2 : 0, F.low);
  if (shades) shade(at, slip ? 4 : 0);

  if (F.scar) { at(20, 13, sk[4]); at(20, 14, sk[4]); at(20, 15, sk[4]); at(19, 16, sk[4]); at(18, 23, sk[4]); at(18, 24, sk[1]); }
  if (F.paint) for (const [x, y, c] of [[16, 24, 0], [17, 24, 0], [16, 25, 0], [18, 25, 0], [30, 13, 1], [30, 14, 1], [29, 26, 2]]) at(x, y, [[92, 190, 206], [246, 200, 60], [232, 110, 120]][c]);
  if (F.sweat) { at(15, 14, [196, 232, 246]); at(15, 15, [150, 206, 236]); at(14, 15, [220, 244, 252]); }
  if (!hood) { const ex = Math.round(12 - fw * 0.3); if (F.hoop) for (const [x, y] of [[0, 26], [-1, 27], [1, 27], [-1, 28], [1, 28], [0, 29]]) at(ex + x, y, GOLD[y > 27 ? 2 : 4]); if (F.pearl) { at(ex, 26, [255, 255, 255]); at(ex + 1, 26, [214, 210, 224]); at(ex, 27, [198, 192, 212]); } if (F.gem) { at(ex, 26, GOLD[3]); at(ex, 27, [150, 226, 214]); at(ex, 28, [92, 190, 190]); at(ex + 1, 28, [60, 140, 150]); } }
  extras(p, L, F, coat);
}

function brows(p, L, F, { sk, hr, mood, at, base }) {
  const B = BROW[mood], th = Math.round(F.brow || 1.8), q = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * (2 * b - (a + c) / 2) + t * t * c, flat = mood === 'calm' && base === 'heavy' ? 0.6 : 0, light = L.hair === 'white' || L.hair === 'grey' || L.hair === 'blond';
  const run = (x0, n, y0, y1, y2) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), y = Math.round(q(y0, y1, y2, t) + flat), m = th > 2 && i > 0 && i < n - 1 ? 3 : th > 1 && (i > 0 && i < n - 1 || th > 2) ? 2 : 1; for (let j = 0; j < m; j++) at(x0 + i, y - j, j === m - 1 && m > 1 ? hr[light ? 2 : 2] : light ? mix(hr[0], hr[1], 0.35) : hr[1]); } };
  run(15, 8, B[0], B[1], B[2]); run(26, 6, B[3], B[4], B[5]);
  if (mood === 'angry') { at(24, 16, sk[1]); at(24, 17, sk[1]); }
}
function specs(at, tint, d, low) {
  const fr = low ? [120, 40, 58] : [58, 46, 66], gl = [214, 236, 246];
  for (const [x0, w] of [[15, 9], [26, 7]]) { const h = low ? 5 : 7, y0 = 17 + d; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const e = i === 0 || j === 0 || i === w - 1 || j === h - 1, c = (i === 0 || i === w - 1) && (j === 0 || j === h - 1); if (c) continue; if (e) at(x0 + i, y0 + j, fr); else tint(x0 + i, y0 + j, gl, i + j < 4 ? 0.45 : 0.1); } }
  at(24, 19 + d, fr); at(25, 19 + d, fr); at(14, 19 + d, fr); at(13, 19 + d, fr);
}
function shade(at, d) {
  const a = [22, 18, 30], c = [52, 46, 78], e = [168, 176, 220], f = [92, 88, 136];
  for (const [x0, w] of [[15, 9], [26, 7]]) for (let i = 0; i < w; i++) for (let j = 0; j < 6; j++) { if ((i === 0 || i === w - 1) && j > 3 || j === 5 && (i < 2 || i > w - 3)) continue; at(x0 + i, 17 + j + d, j === 0 || i === 0 || i === w - 1 || j === 5 ? a : i - j === 1 ? e : i - j === 2 || i - j === 0 ? f : j > 2 ? a : c); }
  at(24, 18 + d, a); at(25, 18 + d, a); at(24, 17 + d, a); at(25, 17 + d, a); for (const x of [14, 13]) at(x, 18 + d, a);
}
function extras(p, L, F, coat) { // small things on the clothes
  const on = (x, y, r) => { if (!p.has(x, y)) return false; const q = p.get(x, y); return r.some(c => c[0] === q[0] && c[1] === q[1] && c[2] === q[2]); };
  if (L.wear === 'sequin') for (let y = 34; y < 44; y++) for (let x = 1; x < 43; x++) if (on(x, y, coat.slice(1))) { const h = hash(x >> 1, y >> 1, 9); const v = hash(x, y, 12); if (v > 0.8) p.set(x, y, [255, 255, 255]); else if (v > 0.45) p.set(x, y, coat[h > 0.5 ? 5 : 4]); else if (v < 0.16) p.set(x, y, coat[1]); }
  if (L.burn) for (const [x, y, r] of [[8, 41, 2.2], [35, 42, 1.8], [12, 39, 1.2]]) for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { const d = Math.hypot(i, j); if (d <= r && on(x + i, y + j, coat)) p.set(x + i, y + j, d < r - 1 ? [40, 26, 26] : mix(coat[1], [70, 34, 22], 0.6)); }
  if (L.splash) for (const [x, y, c] of [[16, 43, 0], [17, 43, 0], [16, 42, 0], [21, 43, 1], [22, 43, 1], [26, 42, 2], [27, 43, 2], [26, 43, 2], [10, 41, 1], [33, 41, 0], [14, 40, 2]]) p.set(x, y, [[92, 190, 206], [246, 200, 60], [232, 110, 120]][c]);
  if (L.hold === 'phone') for (let y = 32; y < 39; y++) for (let x = 36; x < 40; x++) if (y > 32 || x < 39) p.set(x - (y > 36 ? 1 : 0), y, y % 3 ? [150, 232, 240] : [92, 170, 200]);
  if (L.hold === 'coffee') for (const [x, y] of [[37, 28], [38, 27], [38, 26], [37, 25], [40, 27], [40, 26]]) p.set(x, y, [236, 236, 240], 170);
  if (L.wear === 'suit' && !F.nopin) { p.set(12, 42, GOLD[4]); p.set(12, 43, GOLD[2]); }
  if (L.wear === 'bowl') { for (const x of [10, 11, 12]) p.set(x, 43, COATS.red[3]); }
  if (L.poncho) for (let x = 3; x < 41; x++) { const y = 42 + [0, 0, 1, 1][x % 4]; if (p.has(x, y) && on(x, y, coat.slice(1))) p.set(x, y, coat[5]); }
}

// New people for chapter two. Only the options person() knows change the walking picture; the rest are for the portrait.
// Extra options: wear (suit, vest, bowl, sequin, tank), hs 'braid', part, pomp, crop, flat, shaved, locs, goggles, ink, burn, splash, flight, face.
export const CAST3 = {
  marge: { coat: 'teal', tee: 'cream', skin: 0, hair: 'grey', hs: 'braid', wear: 'bowl', legs: 'black', build: 'mid', face: { fw: 0.2, jw: 0.8, jl: 0.6, nose: 'hook', eye: 'narrow', iris: 'gray', brow: 2, bags: 1, age: 3, lip: [178, 58, 56], hoop: 1, lash: 1 } },
  clip: { coat: 'slate', tee: 'cream', skin: 4, hair: 'brown', hs: 'short', part: 1, wear: 'suit', legs: 'black', build: 'slim', hold: 'clipboard', face: { fw: -1, jw: -1.6, jl: 1.4, nose: 'long', eye: 'heavy', iris: 'gray', brow: 1, bags: 2, age: 1, teeth: 'big' } },
  deb: { coat: 'black', tee: 'black', skin: 2, hair: 'rust', hs: 'short', flat: 1, wear: 'tank', legs: 'jeans', build: 'broad', tall: 1, hold: 'knit', face: { fw: 1.4, jw: 2.6, jl: 0.8, nose: 'broken', eye: 'calm', iris: 'green', brow: 2, ear: 1, lip: [186, 84, 76], pearl: 1, cleft: 1 } },
  hollis: { coat: 'pink', tee: 'black', skin: 2, hair: 'black', hs: 'shag', pomp: 1, wear: 'sequin', legs: 'black', mus: 2, hold: 'mic', face: { fw: -0.2, jw: 0.4, jl: 0.8, nose: 'hook', eye: 'calm', iris: 'hazel', brow: 2.6, age: 2, teeth: 'gold', blush: 1 } },
  pilar: { coat: 'yellow', tee: 'yellow', skin: 2, hair: 'brown', hs: 'curls', hatk: 'band', hat: 'red', apron: 'cream', splash: 1, legs: 'jeans', face: { fw: 1.2, jw: 1, jl: -0.4, nose: 'broad', eye: 'calm', iris: 'dark', brow: 2.4, age: 1, paint: 1, hoop: 1, lip: [182, 70, 70], lash: 1, teeth: 'big' } },
  odette: { coat: 'olive', tee: 'black', skin: 3, hair: 'white', hs: 'short', crop: 1, goggles: 1, burn: 1, legs: 'black', hold: 'cue', face: { fw: -0.2, jw: 0, jl: 0.6, nose: 'broad', eye: 'narrow', iris: 'hazel', brow: 1.6, scar: 1, age: 1, lip: [132, 58, 62] } },
  imani: { coat: 'denim', tee: 'red', skin: 1, hair: 'black', hs: 'long', locs: 1, glasses: 1, build: 'broad', legs: 'khaki', hold: 'book', face: { fw: 0.8, jw: 0.8, jl: 0, nose: 'button', eye: 'heavy', iris: 'dark', brow: 1.8, age: 2, low: 1, mole: 1, lip: [150, 64, 62] } },
  wren: { coat: 'cream', tee: 'olive', skin: 4, hair: 'green', hs: 'short', shaved: 1, ink: 1, apron: 'olive', build: 'slim', legs: 'jeans', face: { fw: -0.8, jw: -1.4, jl: 0, nose: 'snub', eye: 'wide', iris: 'green', brow: 2, ring: 1, freck: 1, lip: [172, 70, 92], hoop: 1 } },
  ron: { coat: 'plum', tee: 'cream', skin: 0, hair: 'blond', hs: 'thin', mus: 1, wear: 'vest', legs: 'khaki', build: 'slim', tall: 1, hold: 'dart', flight: 'red', face: { fw: -1.4, jw: -1, jl: 2, nose: 'long', eye: 'heavy', iris: 'blue', brow: 2, bags: 2, age: 2, ear: 1 } },
  don: { coat: 'plum', tee: 'yellow', skin: 1, hair: 'grey', hs: 'bald', beard: 2, wear: 'vest', legs: 'khaki', build: 'broad', hold: 'dart', flight: 'teal', face: { fw: 1.6, jw: 2, jl: -0.6, jowl: 1, nose: 'bulb', eye: 'narrow', iris: 'dark', brow: 3, age: 2, ear: 1, teeth: 'gap' } },
  okafor: { coat: 'cream', tee: 'teal', skin: 3, hair: 'black', hs: 'curls', glasses: 1, legs: 'khaki', build: 'mid', hold: 'clipboard', face: { fw: 0.4, jw: 0.2, jl: 0.2, nose: 'broad', eye: 'wide', iris: 'dark', brow: 1.8, age: 1, lip: [150, 66, 64], lash: 1, teeth: 'gap' } },
  merle: { coat: 'olive', tee: 'cream', skin: 0, hair: 'grey', hs: 'thin', beard: 1, hatk: 'bucket', hat: 'cream', legs: 'khaki', build: 'broad', wear: 'vest', face: { fw: 1, jw: 1.2, jl: 0.4, nose: 'bulb', eye: 'calm', iris: 'blue', brow: 2.8, age: 3, bags: 1, ear: 1, sun: 1 } },
  nadine: { coat: 'plum', tee: 'black', skin: 4, hair: 'black', hs: 'bun', glasses: 1, legs: 'black', build: 'slim', tall: 1, wear: 'suit', face: { fw: -0.8, jw: -0.6, jl: 1, nose: 'point', eye: 'wide', iris: 'green', brow: 1.4, age: 1, lip: [168, 52, 70], pearl: 1, lash: 1 } },
};
Object.assign(CAST, CAST3);
for (const k of ['gus', 'mona', 'sable', 'walt', 'pilar', 'skid']) CAST[k + '3'] = CAST[k]; // the same people, by the river // so they can walk around too
export { MOODS, FACES };
