// The three places of chapter three: the Landing, the Boathouse and Gravel Island. Same format as areas.js; all positions are pixels.
import { Pix, hash, noise, dither, mix, hex } from './pix.js';
import { T, paintChunk } from './ground.js';
import * as F from './stuff.js';
import * as N from './stuff3.js';
import * as R from './stuff4.js';
import { kinSprite } from './kinart.js';
const { S, at: pick } = F;

// Things that change while you play without being story steps: which parts of the bridge are up. puzzles3.js sets them.
export const LIVE = { up1: false, up2: false, island: false, hooks: 0 };

const lazy = make => { let v; return () => v || (v = make()); };
const blank = () => ({ img: new Pix(1, 1).canvas(), w: 1, h: 1, ax: 0, ay: 0 });
const kit = () => { // put(sprite, x, y, solid, extra). lay: how far above its spot it is drawn
  const things = [];
  const put = (s, x, y, solid = null, extra = {}) => {
    const { lay = 0, ...rest } = extra, art = lay ? { ...s, ay: s.ay + lay } : s;
    const o = { s: art, x, y, solid: solid && [x + solid[0], y + solid[1], solid[2], solid[3]], ...rest };
    things.push(o);
    return o;
  };
  const wall = (x, y, w, h, more) => { const o = put(blank(), x, y, null, more); o.solid = [x, y, w, h]; };
  return { things, put, wall };
};
const lively = (o, f) => Object.defineProperty(o, 's', { get: f }); // a thing whose picture moves
const sorted = things => things.sort((a, b) => a.y - b.y);

// ================= THE LANDING =================
// . grass  , long grass  - dirt  = road  # planks  ~ river  f forest
const LAND = [
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~--~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~--~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~------~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~------~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~~~~-----------~~~~~~',
  '---------~~~~~~~~~~~~------------------~',
  '----------~~~~~~~~~~-------.....--------',
  ',..------------------......,,,......---.',
  ',,....----------------.....,,,,........,',
  'f,,......-----------.......,,,........,,',
  'ff,.......--------........-............f',
  '========----------------------..........',
  '========-----------------------.......,f',
  'ff,......------........,,...---......,,f',
  'f,,.......---....,,,.........-........,f',
  'ff,....,,.---...,,,,..................ff',
  'fff,,,.....--....,,......,,,.........fff',
  'ffff,,,....--..........,,,,,,.......ffff',
  'ffffff,,,..........,,,ffff,,,,...fffffff',
  'ffffffffffffffffffffffffffffffffffffffff',
];
const LW = 40, LH = LAND.length;
const landAt = (tx, ty) => LAND[ty]?.[tx] ?? 'f';
// The bridge: two sunk stretches over the river, at columns 29 and 30
const PART1 = [696, 168, 48, 72], PART2 = [696, 48, 48, 72];
const within = (r, tx, ty) => { const x = tx * T + 12, y = ty * T + 12; return x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]; };
const DOCK = [132, 120, 72, 168];
const landWater = (tx, ty) => {
  if (landAt(tx, ty) !== '~') return false;
  const x = tx * T + 12, y = ty * T + 12;
  if (x > DOCK[0] && x < DOCK[0] + DOCK[2] && y > DOCK[1] - 2) return false;
  if (within(PART1, tx, ty)) return !LIVE.up1;
  if (within(PART2, tx, ty)) return !LIVE.up2;
  return true;
};
const buildLanding = lazy(() => {
  const { things, put, wall } = kit();
  put(R.dock(72, 168), 168, 120, null, { flat: 1 });
  put(R.canoe(0), 252, 196, null, { when: 'before:square' });
  put(F.bucket(), 192, 146, [-10, -6, 18, 7], { id: 'riverfish' });
  put(R.boathouse(), 420, 324, [-98, -72, 196, 73], { over: 0 });
  put(blank(), 420, 325, null);
  put(R.span(72), 720, 168, null, { when: 'after:up1', flat: 1 });
  put(R.span(72), 720, 48, null, { when: 'after:up2', flat: 1 });
  // the winches: one on the bank, two on the rock
  put(R.winch(0), 664, 262, [-18, -8, 36, 10], { id: 'winch0', when: 'before:square' });
  put(R.winch(1), 664, 262, [-18, -8, 36, 10], { id: 'winch1', when: 'after:square' });
  put(R.winch(1), 650, 142, [-18, -8, 36, 10], { id: 'winch2' });
  put(R.winch(1), 756, 142, [-12, -8, 26, 10], { id: 'winch3' });
  put(R.post('ISLAND'), 782, 268, [-4, -4, 8, 6], { id: 'islandsign' });
  for (const [s, x, y] of [[0, 214, 300], [1, 250, 306], [2, 560, 268], [1, 596, 262], [0, 850, 262], [2, 916, 284], [1, 20, 262], [0, 76, 266], [2, 612, 172], [0, 782, 170]]) put(R.reeds(s), x, y);
  for (const [s, x, y] of [[1, 532, 282], [0, 836, 296], [2, 900, 318]]) put(R.boulder(s), x, y, [-15 - s * 4, -9, 30 + s * 8, 10]);
  // the truck's morning spot, and the bus
  put(N.spudTruck(), 552, 424, [-58, -22, 116, 23], { id: 'truck' });
  put(N.chalk(1), 628, 430, [-12, -6, 24, 8]);
  put(N.picnic(0), 640, 486, [-26, -11, 52, 12], { id: 'picnic3' });
  put(F.shelter(), 330, 490, [-40, -13, 92, 15], { id: 'stop', light: 1 });
  put(F.trashCan(), 270, 494, [-8, -5, 16, 7]);
  // the meadow, and four geese who aren't working today
  [[776, 452, 0], [812, 470, 1], [742, 474, 2], [784, 494, 3]].forEach(([x, y, k]) => {
    lively(put(R.goose(k), x, y, [-10, -6, 20, 8], { id: 'geese', when: k === 3 ? 'before:vest' : undefined }), () => R.goose(k));
    if (k === 3) lively(put(R.goose(0), x, y, [-10, -6, 20, 8], { id: 'geese', when: 'after:vest' }), () => R.goose(0));
  });
  // green things
  for (const [k, x, y] of [[0, 90, 372], [1, 44, 344], [2, 206, 396], [0, 910, 392], [1, 690, 384], [2, 876, 520], [0, 60, 494], [1, 130, 540], [2, 410, 548], [0, 520, 560], [1, 690, 566], [0, 440, 480]]) put(F.tree(k), x, y, [-5, -5, 10, 6], { tree: 1 });
  for (const [k, x, y] of [[0, 300, 372], [1, 270, 380], [0, 850, 420], [1, 474, 372], [0, 210, 520], [1, 600, 520], [0, 920, 460]]) put(F.shrub(k), x, y, [-13, -7, 26, 9]);
  for (const [x, y, s] of [[116, 350, 0], [156, 366, 3], [246, 432, 1], [370, 384, 5], [440, 404, 2], [706, 430, 4], [738, 404, 6], [860, 480, 7], [820, 424, 8], [590, 490, 0], [170, 480, 2], [480, 520, 3], [640, 340, 5], [560, 336, 1], [900, 356, 4]]) put(F.weeds(s), x, y);
  put(R.flyers(0), 226, 326, [-6, -5, 12, 6], { id: 'flyer1' }); put(R.flyers(1), 396, 494, [-6, -5, 12, 6], { id: 'flyer2' });
  put(F.bench(), 262, 356, [-20, -7, 40, 9], { id: 'bench3' });
  put(F.cone(), 180, 408, [-6, -4, 12, 5]);
  // the edge of the woods
  for (let x = 24; x < 960; x += 52) put(F.tree((x / 52 | 0) % 3), x + (hash(x, 2) - 0.5) * 20, 612 + hash(x, 3) * 8, null, { tree: 1 });
  wall(0, 596, 960, 20);
  things.push(...landing.extras());
  return sorted(things);
});
export const landing = {
  id: 'landing', name: 'The Landing', w: LW, h: LH, indoor: false, song: 'after',
  at: landAt, water: landWater,
  paint: (x, y, w, h) => paintChunk(landAt, x, y, w, h),
  solidGround: (tx, ty) => tx < 0 || tx >= LW || ty < 0 || ty >= LH || (landAt(tx, ty) === 'f' && ty > 18 && tx > 0) || (tx === 0 && ty !== 17 && ty !== 18 && ty > 12),
  get things() { return buildLanding(); },
  spots: { dock: [168, 226], canoe: [186, 200], stop: [330, 504], boatdoor: [420, 342], fromstrip: [40, 432], island: [720, 44], winch: [664, 280], fishing: [176, 158], meadow: [760, 440], wash: [664, 290], rock: [720, 144] },
  exits: [
    { rect: [-4, 402, 18, 60], to: 'strip', spot: 'fromriver', dir: 'left', id: 'tostrip2', when: 'after:last' },
    { rect: [404, 318, 32, 20], to: 'boathouse', spot: 'door', dir: 'up', id: 'toboathouse', push: -1 },
    { rect: [700, -2, 42, 24], to: 'isle', spot: 'bridge', dir: 'up', id: 'toisle', when: 'after:bridge' },
  ],
  fishAt: [18, -44], // where the bobber lands from there
  people: [], wilds: [],
  zones: { dock: [120, 110, 100, 180], bank: [600, 240, 160, 130], w1: [686, 246, 44, 26], w2: [632, 146, 40, 22], w3: [746, 146, 22, 22], far: [692, 0, 56, 44], meadow: [700, 410, 160, 110] },
};

// ================= THE BOATHOUSE =================
// Left: Merle's counter. Right, through the gap in the wall: the other half of the building.
const BW = 32, BH = 14, WX = BW * T, WY = BH * T, WALL = 60, SPLIT = 262, SILL = 322;
const boards = (x, y) => { // wet planks, worn pale down the middle
  const b = Math.floor(y / 11), off = hash(b, 3) * 90, k = Math.floor((x + off) / 74), e = y % 11;
  let v = 0.46 + (hash(b, k, 5) - 0.5) * 0.22 + (noise(x / 13, b * 3, 6) - 0.5) * 0.3 + (e === 0 ? 0.16 : e === 10 ? -0.44 : 0);
  if (Math.floor(x + off) % 74 === 0) v -= 0.4;
  const wet = Math.hypot((x - 130) / 52, (y - 236) / 26);
  let c = mix(pick(S.wood, v, x, y, 0.4), hex('#6a8078'), 0.24);
  if (wet < 1) c = mix(c, S.blue[2], 0.4 * (1 - wet) + 0.1);
  return c;
};
const carpet = (x, y) => { // the good carpet
  const u = (x - SPLIT) % 24, v = y % 24, d = Math.abs(u - 12) + Math.abs(v - 12);
  let q = 0.5 + (noise(x / 9, y / 7, 21) - 0.5) * 0.16 + (hash(x, y, 22) - 0.5) * 0.12;
  let c = pick(S.purple, q - 0.06, x, y, 0.4);
  if (d < 4) c = pick(S.gold, 0.4, x, y); else if (d > 10 && d < 12) c = pick(S.purple, q + 0.14, x, y);
  return c;
};
const wallAt = (x, y) => {
  if (y < 4) return S.dark[y === 3 ? 0 : 1];
  if (x < SPLIT) { const e = x % 12; return y > WALL - 6 ? S.white[y === WALL - 6 ? 5 : 3] : mix(pick(S.teal, 0.5 + (hash(Math.floor(x / 12), 7) - 0.5) * 0.2 + (e === 0 ? -0.34 : e === 1 ? 0.14 : 0), x, y, 0.4), hex('#e8dcc0'), 0.18); }
  if (y > WALL - 7) return S.wood[y === WALL - 7 ? 5 : 2];
  return pick(S.cream, 0.72 + (noise(x / 14, y / 12, 9) - 0.5) * 0.16 - (y < 10 ? 0.16 : 0) + ((x >> 3) & 1 ? 0.05 : 0), x, y);
};
const groundHouse = (x, y) => {
  if (y < WALL) return wallAt(x, y);
  if (y >= SILL) return y === SILL ? S.wood[5] : pick(S.wood, 0.34, x, y);
  if (x < 6 || x >= WX - 6) return S.wood[x === 5 || x === WX - 6 ? 4 : 1];
  if (x >= SPLIT - 6 && x < SPLIT + 6 && (y < 180 || y > 252)) return x === SPLIT - 6 ? S.white[2] : x > SPLIT + 3 ? S.white[1] : pick(S.white, 0.7, x, y);
  let c = x < SPLIT ? boards(x, y) : carpet(x, y);
  if (y < WALL + 9) c = mix(c, [18, 14, 40], 0.4 - (y - WALL) * 0.04);
  return c;
};
const paintHouse = (px, py, w, h) => {
  const p = new Pix(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = px + i, y = py + j; p.set(i, j, x < 0 || y < 0 || x >= WX || y >= WY ? [18, 14, 24] : groundHouse(x, y)); }
  return p.canvas();
};
// where the exhibits stand: [number, x, y]
export const SHOW = [[1, 336, 140], [2, 400, 140], [3, 464, 140], [4, 528, 140], [5, 592, 140], [6, 360, 262], [7, 440, 262], [8, 640, 262]];
const buildHouse = lazy(() => {
  const { things, put, wall } = kit();
  // Merle's side
  put(R.desk(112, 'wood'), 130, 142, [-56, -26, 112, 27], { id: 'merlesdesk' });
  lively(put(R.hooks(0), 130, WALL - 6, null), () => R.hooks(LIVE.hooks));
  put(R.wallCanoe(), 60, 38, null); put(F.boxes(1), 30, 100, [-14, -12, 28, 13], { id: 'lostfound' }); put(N.crateStack(1), 226, 104, [-14, -10, 28, 12]);
  put(F.bench(), 60, 290, [-20, -7, 40, 9]); put(F.trashCan(), 24, 210, [-8, -5, 16, 7]); put(N.mopBucket(), 224, 300, [-14, -8, 28, 9]);
  put(N.doorOut(), 130, 312, null);
  // the other half
  put(R.banner(), 500, 36, null);
  put(R.desk(64, 'purple'), 306, 236, [-32, -26, 64, 27], { id: 'ticket' });
  put(R.rack(), 288, 300, [-12, -8, 24, 10], { id: 'postcards' });
  for (const [k, x, y] of SHOW) put(R.exhibit(k), x, y, [-13, -9, 26, 11], { id: 'ex' + k });
  put(R.exhibit(9), 700, 130, [-13, -9, 26, 11], { id: 'ex9', when: 'before:slip' }); put(R.emptyCase(), 700, 130, [-13, -9, 26, 11], { id: 'ex9', when: 'after:slip' });
  put(R.ropes(60), 700, 158, null); put(R.ropes(44), 520, 270, [-24, -4, 48, 6]);
  put(F.couch('curb'), 560, 300, [-34, -14, 68, 15], { id: 'couch3' });
  for (const x of [432, 560, 640]) put(N.frame3(x % 3), x, 40, null);
  wall(SPLIT - 6, WALL, 12, 114); wall(SPLIT - 6, 252, 12, 80); wall(0, SILL - 4, 110, 20); wall(150, SILL - 4, WX, 20); wall(0, 0, 6, WY); wall(WX - 6, 0, 6, WY);
  return sorted(things);
});
export const boathouse = {
  id: 'boathouse', name: 'Canoe Return', w: BW, h: BH, indoor: true, song: 'flat',
  at: (tx, ty) => ty < 2 ? 'w' : 'f', water: () => false, paint: paintHouse,
  solidGround: (tx, ty) => ty < 2 || tx < 0 || tx >= BW || ty >= BH,
  get things() { return buildHouse(); },
  spots: { door: [130, 296], desk: [130, 160], gap: [262, 216], ticket: [330, 250] },
  exits: [{ rect: [114, 308, 32, 16], to: 'landing', spot: 'boatdoor', dir: 'down', id: 'outside', push: 1 }],
  people: [], wilds: [], zones: { desk: [70, 144, 120, 50], museum: [270, 66, 480, 250] },
};

// ================= GRAVEL ISLAND =================
const ISLE = [
  '~~~~~~~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~---~~~~~~~~~~~~~~',
  '~~~~~~-----------~~~~~~~~~',
  '~~~~~---.,,.-------~~~~~~~',
  '~~~~--.,,,,,..------~~~~~~',
  '~~~~-..,ff,,..-------~~~~~',
  '~~~~-..,,,...---------~~~~',
  '~~~~--......-----------~~~',
  '~~~~~--..--------------~~~',
  '~~~~~------------------~~~',
  '~~~~~----------------~~~~~',
  '~~~~---..-------------~~~~',
  '~~~---...,..-----------~~~',
  '~~~--..,,,..------------~~',
  '~~~~-...,..-----------~~~~',
  '~~~~~-----------------~~~~',
  '~~~~~~~------------~~~~~~~',
  '~~~~~~~~~------~~~~~~~~~~~',
  '~~~~~~~~~~~--~~~~~~~~~~~~~',
  '~~~~~~~~~~~--~~~~~~~~~~~~~',
  '~~~~~~~~~~~--~~~~~~~~~~~~~',
];
const IW = 26, IH = ISLE.length;
const isleAt = (tx, ty) => ISLE[ty]?.[tx] ?? '~';
const fade = c => { const v = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15; return [v * 0.82 + 26, v * 0.82 + 26, v * 0.86 + 30]; };
const paintIsle = (x, y, w, h) => {
  const c = paintChunk(isleAt, x, y, w, h);
  if (LIVE.island) return c;
  const g = c.getContext('2d'), im = g.getImageData(0, 0, w, h), d = im.data; // before the machine is off: no color anywhere
  for (let i = 0; i < d.length; i += 4) { const q = fade([d[i], d[i + 1], d[i + 2]]); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; }
  g.putImageData(im, 0, 0);
  return c;
};
const buildIsle = lazy(() => {
  const { things, put } = kit();
  const pale = (s, x, y, solid, extra = {}) => lively(put(s, x, y, solid, extra), () => LIVE.island ? s : R.gray(s)); // gets its color back
  put(R.span(100), 288, 432, null, { flat: 1 });
  put(R.machine(0), 330, 186, [-60, -22, 120, 24], { id: 'machine', when: 'before:isle' }); put(R.machine(1), 330, 186, [-60, -22, 120, 24], { id: 'machinex', when: 'after:isle' });
  put(R.speaker(0), 396, 210, [-5, -5, 10, 6], { id: 'speaker', when: 'before:freed' }); put(R.speaker(1), 384, 222, [-11, -8, 22, 9], { id: 'speakerx', when: 'after:freed' });
  put(R.cage(0), 446, 206, [-38, -12, 76, 14], { id: 'cage', when: 'before:isle' }); put(R.cage(1), 446, 206, [-38, -12, 76, 14], { id: 'cagex', when: 'after:isle' });
  put(R.hoseLine(70), 386, 168, null); put(R.hoseLine(80), 190, 190, null, { flat: 1 }); put(R.hoseLine(80), 118, 196, null, { flat: 1 });
  put(N.crateStack(0), 236, 172, [-27, -16, 54, 18], { id: 'jcrates' }); put(N.crateStack(1), 214, 208, [-14, -10, 28, 12], { id: 'jcrates' }); put(R.poundCrate(3), 500, 218, [-28, -14, 56, 16], { id: 'pcrates' }); put(R.poundCrate(1), 456, 240, [-13, -9, 26, 11], { id: 'pcrates' }); put(N.umbrellaStand(), 408, 140, [-9, -6, 18, 8]);
  for (const [k, x, y] of [[0, 204, 116], [1, 176, 152], [2, 246, 112], [0, 206, 330], [1, 172, 316]]) pale(F.tree(k), x, y, [-5, -5, 10, 6], { tree: 1 });
  for (const [k, x, y] of [[0, 140, 172], [1, 288, 116], [0, 146, 300], [1, 236, 340]]) pale(F.shrub(k), x, y, [-13, -7, 26, 9]);
  for (const [x, y, s] of [[168, 190, 0], [214, 150, 2], [260, 150, 4], [130, 310, 1], [190, 356, 3], [250, 300, 6], [330, 90, 5], [470, 300, 7], [420, 340, 2]]) pale(F.weeds(s), x, y);
  for (const [s, x, y] of [[1, 484, 170], [0, 520, 262], [2, 130, 232], [0, 380, 372], [1, 300, 74]]) pale(R.boulder(s), x, y, [-15 - s * 4, -9, 30 + s * 8, 10]);
  for (const [s, x, y] of [[0, 104, 180], [1, 90, 330], [2, 530, 200], [1, 510, 330], [0, 240, 420], [2, 340, 416]]) pale(R.reeds(s), x, y);
  put(R.canoe(0), 486, 380, [-44, -10, 88, 12], { id: 'canoe9', when: 'after:cansplit' });
  return sorted(things);
});
export const isle = {
  id: 'isle', name: 'Gravel Island', w: IW, h: IH, indoor: false, song: 'wired',
  at: isleAt, water: (tx, ty) => isleAt(tx, ty) === '~', paint: paintIsle, tone: () => LIVE.island ? 'c' : 'g',
  solidGround: (tx, ty) => isleAt(tx, ty) === 'f' || tx < 0 || ty < 0 || tx >= IW || ty >= IH,
  get things() { return buildIsle(); },
  spots: { bridge: [288, 470], machine: [330, 210], beach: [430, 350], mid: [288, 300] },
  exits: [{ rect: [264, 492, 48, 14], to: 'landing', spot: 'island', dir: 'down', id: 'tolanding' }],
  people: [], wilds: [], zones: { mill: [230, 186, 260, 90], beach: [380, 320, 130, 60] },
};
export const AREAS4 = { landing, boathouse, isle };

// --- who stands where, and what lives there ---
const GEESE = { size: 0.72 };
const penn = (x, y, when) => { const o = { x, y, solid: [x - 9, y - 6, 18, 8], id: 'penn', when }; lively(o, () => kinSprite('gooselender', { ...GEESE, frame: Math.floor(Date.now() / 200) % 8 })); return o; };
landing.people.push(
  { id: 'clip', x: 168, y: 238, dir: 'up', when: 'before:paidup' }, { id: 'okafor', x: 628, y: 292, dir: 'right', when: 'after:paidup' }, { id: 'walt3', x: 148, y: 164, dir: 'right', when: 'after:paidup' }, { id: 'pilar3', x: 594, y: 448, dir: 'left' },
);
const pickles = () => { const o = { x: 150, y: 188, solid: null, when: 'after:freed' }; lively(o, () => kinSprite('kettlecraw', { size: 0.62, frame: Math.floor(Date.now() / 150) % 8 })); return o; };
landing.extras = () => [pickles(), penn(150, 226, 'before:paidup'), penn(286, 452, 'after:paidup')];
landing.wilds.push(
  { id: 'v1', kind: 'honkadove', lv: 11, x: 660, y: 306, r: 8, show: 1, gray: 1, when: 'after:paidup&before:grays' }, { id: 'v2', kind: 'hayfeever', lv: 11, x: 606, y: 322, r: 8, show: 1, gray: 1, when: 'after:paidup&before:grays' },
  { id: 'v3', kind: 'gooselender', lv: 10, x: 860, y: 340, r: 20, field: 'flock', when: 'after:plan' }, { id: 'v4', kind: 'hayfeever', lv: 10, x: 452, y: 420, r: 22, field: 'flock', when: 'after:plan' }, { id: 'v5', kind: 'hayfeever', lv: 11, x: 800, y: 386, r: 20, field: 'flock', when: 'after:plan' },
  { id: 'v6', kind: 'kettlecraw', lv: 10, x: 76, y: 300, r: 18, field: 'bank', when: 'after:plan' }, { id: 'v7', kind: 'spokehog', lv: 11, x: 236, y: 470, r: 24, field: 'path', when: 'after:plan' }, { id: 'v8', kind: 'fogget', lv: 11, x: 520, y: 520, r: 20, field: 'flock', when: 'after:plan' },
);
boathouse.people.push({ id: 'merle', x: 130, y: 112, dir: 'down' }, { id: 'nadine', x: 306, y: 206, dir: 'down' }, { id: 'gus3', x: 610, y: 300, dir: 'left', when: 'after:merle' }, { id: 'mona3', x: 506, y: 298, dir: 'right', when: 'after:merle' });
isle.people.push({ id: 'skid3', x: 262, y: 206, dir: 'down', when: 'before:isle' });
isle.wilds.push(
  { id: 'w1', kind: 'fogget', lv: 12, x: 190, y: 250, r: 22, field: 'island', gray: 1, when: 'before:isle' }, { id: 'w2', kind: 'kettlecraw', lv: 12, x: 400, y: 290, r: 18, field: 'island', gray: 1, when: 'before:isle' },
  { id: 'w3', kind: 'hayfeever', lv: 13, x: 190, y: 250, r: 22, field: 'island', when: 'after:isle' }, { id: 'w4', kind: 'honkadove', lv: 13, x: 250, y: 380, r: 22, field: 'island', when: 'after:freed' }, { id: 'w5', kind: 'gooselender', lv: 13, x: 470, y: 270, r: 16, field: 'island', when: 'after:end3' },
);
