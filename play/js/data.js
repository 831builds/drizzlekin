// Monsters, attacks, elements and battlefields. Everything here is original to this game.

// Each element is strong against the next one in the loop.
export const ELEMENTS = {
  ember: { name: 'Ember', beats: 'moss', col: '#f0803c', dark: '#7a2f1c', why: 'Ember dries out Moss' },
  moss: { name: 'Moss', beats: 'stone', col: '#7cb84a', dark: '#2f5a2c', why: 'Moss cracks Stone' },
  stone: { name: 'Stone', beats: 'storm', col: '#c2a878', dark: '#5c4a35', why: 'Stone grounds Storm' },
  storm: { name: 'Storm', beats: 'ember', col: '#6fa8dc', dark: '#2c4a7c', why: 'Storm puts out Ember' },
  plain: { name: 'Plain', beats: null, col: '#d8d2c4', dark: '#6a6458', why: '' },
};
export const elementEdge = (a, d) => ELEMENTS[a].beats === d ? 1.4 : ELEMENTS[d].beats === a ? 0.75 : 1;

// shape: one (a single target), line (every square in a straight line), burst (a square and its neighbors),
// ring (all squares around the user), roll (run in a straight line until something is hit)
// arc: true flies over rocks and trees. rest: turns before it can be used again.
export const MOVES = {
  // Kindlaze
  cinderswat: { name: 'Cinder Swat', el: 'ember', pow: 8, min: 1, max: 1, shape: 'one', text: 'A slow, hot slap.' },
  lobcoal: { name: 'Lob Coal', el: 'ember', pow: 5, min: 2, max: 4, shape: 'one', arc: true, tile: 'fire', text: 'Arcs over. Leaves a fire.' },
  drowsyshove: { name: 'Drowsy Shove', el: 'plain', pow: 7, min: 1, max: 1, shape: 'one', push: 2, rest: 1, text: 'Pushes 2 squares.' },
  furnaceyawn: { name: 'Furnace Yawn', el: 'ember', pow: 11, min: 1, max: 3, shape: 'line', status: 'burn', rest: 2, text: 'A line of heat. Burns.' },
  // Penillon
  muddypounce: { name: 'Muddy Pounce', el: 'plain', pow: 9, min: 1, max: 1, shape: 'one', text: 'Paws first, no element.' },
  puddlespit: { name: 'Puddle Spit', el: 'storm', pow: 6, min: 2, max: 4, shape: 'one', arc: true, status: 'soak', tile: 'puddle', text: 'Soaks. Leaves a puddle.' },
  earflutter: { name: 'Ear Flutter', el: 'plain', pow: 6, min: 1, max: 3, shape: 'line', push: 2, rest: 1, text: 'A line of wind. Pushes 2.' },
  bigshake: { name: 'Big Shake', el: 'storm', pow: 9, shape: 'ring', status: 'soak', rest: 2, text: 'Shakes off. Hits all around.' },
  // Fernewt
  tailslap: { name: 'Tail Slap', el: 'plain', pow: 8, min: 1, max: 1, shape: 'one', text: 'A wet slap, no element.' },
  ferndart: { name: 'Fern Dart', el: 'moss', pow: 6, min: 2, max: 4, shape: 'one', text: 'Needs a clear path.' },
  tangle: { name: 'Tangle', el: 'moss', pow: 4, min: 1, max: 3, shape: 'one', arc: true, status: 'root', tile: 'brush', rest: 2, text: 'Holds a target in place.' },
  sproutburst: { name: 'Sprout Burst', el: 'moss', pow: 8, shape: 'ring', drain: 0.6, rest: 2, text: 'Hits all around you. Heals you.' },
  // Brellow
  ribpoke: { name: 'Rib Poke', el: 'plain', pow: 8, min: 1, max: 1, shape: 'one', text: 'Pointy end first, no element.' },
  raintoss: { name: 'Rain Toss', el: 'storm', pow: 5, min: 2, max: 4, shape: 'one', arc: true, status: 'soak', tile: 'puddle', text: 'Soaks. Leaves a puddle.' },
  gustflap: { name: 'Gust Flap', el: 'plain', pow: 5, min: 1, max: 3, shape: 'line', push: 2, rest: 1, text: 'A line of wind. Pushes 2.' },
  cloudburst: { name: 'Cloudburst', el: 'storm', pow: 9, min: 2, max: 4, shape: 'burst', arc: true, rest: 2, text: 'A small storm. Hits an area.' },
  // Sluggage
  bagdrop: { name: 'Bag Drop', el: 'stone', pow: 8, min: 1, max: 1, shape: 'one', text: 'Heavier than it looks.' },
  slimeline: { name: 'Slime Line', el: 'moss', pow: 4, min: 1, max: 3, shape: 'line', status: 'root', rest: 2, text: 'A sticky line. Holds.' },
  pebblespit: { name: 'Pebble Spit', el: 'stone', pow: 5, min: 2, max: 3, shape: 'one', text: 'Needs a clear path.' },
  unpack: { name: 'Unpack', el: 'stone', pow: 8, shape: 'ring', push: 1, rest: 2, text: 'Everything flies out at once.' },
  // Pinecrank
  grumpbutt: { name: 'Grump Butt', el: 'moss', pow: 7, min: 1, max: 1, shape: 'one', push: 1, text: 'Pushes 1 square.' },
  seedspray: { name: 'Seed Spray', el: 'moss', pow: 5, min: 2, max: 4, shape: 'burst', arc: true, rest: 1, text: 'Hits an area.' },
  scolding: { name: 'Scolding', el: 'plain', pow: 5, min: 1, max: 3, shape: 'one', push: 1, text: 'Very loud. Pushes 1.' },
  conecannon: { name: 'Cone Cannon', el: 'moss', pow: 10, min: 2, max: 5, shape: 'one', rest: 2, text: 'A long shot. Needs a clear path.' },
  // Fogget
  damptouch: { name: 'Damp Touch', el: 'storm', pow: 6, min: 1, max: 1, shape: 'one', status: 'soak', text: 'Cold hands. Soaks.' },
  whisper: { name: 'Lost Whisper', el: 'storm', pow: 5, min: 2, max: 3, shape: 'one', arc: true, text: 'What was it saying?' },
  forgetme: { name: 'Forget It', el: 'plain', pow: 3, min: 1, max: 3, shape: 'one', arc: true, tire: 1, rest: 2, text: 'Target must rest its attacks.' },
  lowcloud: { name: 'Low Cloud', el: 'storm', pow: 8, shape: 'ring', status: 'soak', rest: 2, text: 'Hits all around. Soaks.' },
  // Kettlecraw
  potpinch: { name: 'Pot Pinch', el: 'ember', pow: 8, min: 1, max: 1, shape: 'one', text: 'Hot claws.' },
  steamjet: { name: 'Steam Jet', el: 'ember', pow: 6, min: 1, max: 3, shape: 'line', rest: 1, text: 'A line of steam.' },
  hotsplash: { name: 'Hot Splash', el: 'ember', pow: 4, min: 2, max: 3, shape: 'one', arc: true, tile: 'fire', text: 'Leaves a fire.' },
  boilover: { name: 'Boil Over', el: 'ember', pow: 9, shape: 'ring', status: 'burn', rest: 2, text: 'Hits all around. Burns.' },
  // Spokehog
  quillzap: { name: 'Quill Zap', el: 'storm', pow: 7, min: 1, max: 1, shape: 'one', text: 'A sharp little shock.' },
  freewheel: { name: 'Freewheel', el: 'storm', pow: 8, min: 1, max: 4, shape: 'roll', push: 1, rest: 1, text: 'Rolls in a line into a target.' },
  headlight: { name: 'Headlight', el: 'plain', pow: 5, min: 2, max: 4, shape: 'line', text: 'A bright line.' },
  bellring: { name: 'Ding Ding', el: 'storm', pow: 7, shape: 'ring', push: 1, rest: 2, text: 'On your left! Hits all around.' },
  // Mudgeon
  grumpstomp: { name: 'Grump Stomp', el: 'stone', pow: 7, shape: 'ring', push: 1, text: 'Hits all around. Pushes 1.' },
  tossrubble: { name: 'Toss Rubble', el: 'stone', pow: 6, min: 2, max: 5, shape: 'one', arc: true, text: 'Over anything in the way.' },
  mudwave: { name: 'Mud Wave', el: 'stone', pow: 6, min: 1, max: 4, shape: 'line', push: 1, rest: 1, text: 'A line of mud. Pushes 1.' },
  bridgeshaker: { name: 'Bridge Shaker', el: 'stone', pow: 15, min: 1, max: 5, shape: 'burst', arc: true, wind: true, rest: 3, text: 'Lands a turn later.' },
};

// walk: how it gets around. foot | climb (ignores steps up) | hop (jumps 2 up) | swim (water costs 1) | fly (ignores ground) | wheel (fast, 1 step up, slow in brush)
export const KIN = {
  kindlaze: {
    name: 'Kindlaze', el: 'ember', hp: 34, atk: 11, def: 10, spd: 6, move: 3, walk: 'climb',
    moves: ['cinderswat', 'lobcoal', 'drowsyshove', 'furnaceyawn'],
    way: 'Climbs any ledge', style: 'Slow and strong', note: 'A little sloth with coals where its worries should be. Naps in fireplaces.',
  },
  penillon: {
    name: 'Penillon', el: 'storm', hp: 30, atk: 10.5, def: 9.5, spd: 11, move: 4, walk: 'swim',
    moves: ['muddypounce', 'puddlespit', 'earflutter', 'bigshake'],
    way: 'Swims easily', style: 'Quick and splashy', note: 'A small water dog with ears like butterfly wings. Never met a puddle it did not like.',
  },
  fernewt: {
    name: 'Fernewt', el: 'moss', hp: 32, atk: 10, def: 10, spd: 9, move: 4, walk: 'swim',
    moves: ['tailslap', 'ferndart', 'tangle', 'sproutburst'],
    way: 'Swims easily', style: 'Steady, heals itself', note: 'Its fern gills uncurl when it trusts you. Loves a slow puddle.',
  },
  brellow: {
    name: 'Brellow', el: 'storm', hp: 28, atk: 11, def: 9, spd: 12, move: 4, walk: 'fly',
    moves: ['ribpoke', 'raintoss', 'gustflap', 'cloudburst'],
    way: 'Flies over everything', style: 'Quick but light', note: 'Opens in the rain, folds up in the sun. Lives on the coat rack at the bike shop.',
  },
  sluggage: {
    name: 'Sluggage', el: 'stone', hp: 33, atk: 8, def: 11, spd: 3, move: 2, walk: 'climb',
    moves: ['bagdrop', 'slimeline', 'pebblespit', 'unpack'],
    way: 'Sticks to any ledge', style: 'Tough and very slow', note: 'Moved out years ago and is still on the way.',
  },
  pinecrank: {
    name: 'Pinecrank', el: 'moss', hp: 27, atk: 10, def: 9, spd: 8, move: 3, walk: 'hop',
    moves: ['grumpbutt', 'seedspray', 'scolding', 'conecannon'],
    way: 'Hops 2 steps up', style: 'Keeps its distance', note: 'Fell off a very tall tree once. Has not stopped complaining.',
  },
  fogget: {
    name: 'Fogget', el: 'storm', hp: 24, atk: 10, def: 8, spd: 11, move: 4, walk: 'fly',
    moves: ['damptouch', 'whisper', 'forgetme', 'lowcloud'],
    way: 'Drifts over everything', style: 'Annoying, wears you down', note: 'Came to tell you something. It was important. Probably.',
  },
  kettlecraw: {
    name: 'Kettlecraw', el: 'ember', hp: 27, atk: 9, def: 10, spd: 7, move: 3, walk: 'swim',
    moves: ['potpinch', 'steamjet', 'hotsplash', 'boilover'],
    way: 'Swims easily', style: 'Fights from the water', note: 'Found an old kettle in the creek and moved right in. Whistles when angry.',
  },
  spokehog: {
    name: 'Spokehog', el: 'storm', hp: 26, atk: 10, def: 9, spd: 14, move: 5, walk: 'wheel',
    moves: ['quillzap', 'freewheel', 'headlight', 'bellring'],
    way: 'Very fast on flat ground', style: 'Hit and run', note: 'Rolls along the bike path at night. The light is real. The brakes are not.',
  },
  mudgeon: {
    name: 'Mudgeon', el: 'stone', hp: 56, atk: 9.5, def: 9.5, spd: 5, move: 2, walk: 'foot', big: true, heavy: true,
    moves: ['grumpstomp', 'tossrubble', 'mudwave', 'bridgeshaker'],
    way: 'Walks, and the bridge feels it', style: 'Big hits you can see coming', note: 'Slept under the covered bridge for ninety years. Somebody rang something.',
  },
};
export const STARTERS = ['kindlaze', 'penillon', 'fernewt'];
export const WILD = ['sluggage', 'pinecrank', 'fogget', 'kettlecraw', 'spokehog'];

export function makeKin(kind, level = 4) {
  const m = { kind, level, xp: 0, hp: 0 };
  m.hp = statsOf(m).hp;
  return m;
}
export function statsOf(m) {
  const k = KIN[m.kind], n = m.level - 1;
  return { hp: Math.round(k.hp * 1.15 + n * 2.6) + (m.more || 0), atk: k.atk + n * 0.7, def: k.def + n * 0.6, spd: k.spd + n * 0.25, move: k.move };
}
export const xpFor = level => 10 + level * 5;

// Battlefields: 7 wide, 8 tall. First letter is the ground, second is the height (0 to 2).
// g grass, d dirt, w water, b brush (cover), t tree, r rock, p planks
export const FIELDS = {
  creek: {
    name: 'Kettle Ford', look: 'creek',
    rows: [
      't0 g0 g1 g1 g0 g0 t0',
      'g0 b0 g1 r1 g0 b0 g0',
      'g0 g0 g0 g0 g0 g0 g0',
      'w0 w0 d0 w0 w0 w0 w0',
      'w0 w0 w0 w0 d0 w0 w0',
      'g0 g0 d0 g0 g0 g1 g1',
      'g0 r0 g0 g0 b0 g1 g2',
      't0 g0 g0 g0 g0 g0 g1',
    ], ally: [3, 6], foes: [[3, 1], [5, 2]],
  },
  meadow: {
    name: 'Slow Meadow', look: 'meadow',
    rows: [
      'g0 g0 g1 g1 g1 g0 t0',
      'b0 g0 g1 g2 g1 g0 g0',
      'g0 g0 g0 g1 g0 b0 g0',
      'g0 r0 g0 g0 g0 g0 g0',
      'g1 g1 g0 g0 b0 r0 g0',
      'g1 g1 g0 b0 g0 g1 g1',
      'g0 g0 g0 g0 g0 g1 g1',
      't0 g0 g0 g0 g0 g0 t0',
    ], ally: [3, 6], foes: [[3, 0], [5, 1]],
  },
  firs: {
    name: 'Leaning Firs', look: 'forest',
    rows: [
      't1 g2 g2 g1 g0 t0 g0',
      'g1 g2 b2 g1 g0 g0 g0',
      'g1 g1 g1 d0 d0 b0 g0',
      'g0 t0 d0 d0 g0 r0 g1',
      'g0 b0 d0 g0 g0 g1 g1',
      'g0 g0 d0 r0 g1 g2 g1',
      'b0 g0 d0 g0 g1 b1 g0',
      'g0 t0 g0 g0 g0 g0 t0',
    ], ally: [2, 6], foes: [[3, 1], [1, 1]],
  },
  path: {
    name: 'The Bike Path', look: 'path',
    rows: [
      'g1 g1 g0 d0 d0 g0 t0',
      'g1 b1 g0 d0 d0 g0 g0',
      'g0 g0 r0 d0 d0 b0 g0',
      'g0 g0 g0 d0 d0 g0 g1',
      'w0 g0 g0 d0 d0 r0 g1',
      'w0 w0 b0 d0 d0 g0 g0',
      'w0 g0 g0 d0 d0 g0 g0',
      't0 g0 g0 d0 d0 g0 b0',
    ], ally: [3, 6], foes: [[4, 1], [2, 1]],
  },
  bridge: {
    name: 'The Covered Bridge', look: 'bridge',
    rows: [
      'g1 g0 p1 p1 p1 g0 g1',
      'w0 w0 p1 p1 p1 w0 w0',
      'w0 p1 p1 p1 p1 p1 w0',
      'w0 r1 p1 p1 p1 r1 w0',
      'w0 p1 p1 p1 p1 p1 w0',
      'w0 w0 p1 r1 p1 w0 w0',
      'g0 b0 p1 p1 p1 b0 g0',
      'g1 g0 d0 d0 d0 g0 g1',
    ], ally: [3, 7], foes: [[3, 1]],
  },
};
