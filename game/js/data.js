// Monsters, attacks, elements and battlefields. Everything here is original to this game.

import { MOVES3, KIN3, FIELDS3 } from './data3.js';
import { MOVES4, KIN4, FIELDS4, GROWS } from './data4.js';
export { GROWS };

// Nine elements and Plain. Each is strong against two others and weak against two.
export const ELEMENTS = {
  ember: { name: 'Ember', beats: ['moss', 'grime'], col: '#f0803c', dark: '#7a2f1c', why: 'Ember burns Moss and Grime' },
  tide: { name: 'Tide', beats: ['ember', 'stone'], col: '#4fb8e0', dark: '#1f5a7c', why: 'Tide puts out Ember and wears down Stone' },
  storm: { name: 'Storm', beats: ['tide', 'noise'], col: '#7f9cf0', dark: '#34407c', why: 'Storm shocks Tide and drowns out Noise' },
  moss: { name: 'Moss', beats: ['tide', 'stone'], col: '#7cb84a', dark: '#2f5a2c', why: 'Moss drinks Tide and cracks Stone' },
  stone: { name: 'Stone', beats: ['storm', 'rust'], col: '#c2a878', dark: '#5c4a35', why: 'Stone grounds Storm and flattens Rust' },
  rust: { name: 'Rust', beats: ['moss', 'grime'], col: '#d0784c', dark: '#6a3420', why: 'Rust cuts Moss and scrapes Grime' },
  grime: { name: 'Grime', beats: ['noise', 'haze'], col: '#a8a044', dark: '#525018', why: 'Grime gums up Noise and stinks up Haze' },
  haze: { name: 'Haze', beats: ['ember', 'storm'], col: '#c0a8dc', dark: '#5c4678', why: 'Haze smothers Ember and swallows Storm' },
  noise: { name: 'Noise', beats: ['rust', 'haze'], col: '#ec78b0', dark: '#7c2c58', why: 'Noise shakes Rust apart and blows Haze away' },
  plain: { name: 'Plain', beats: [], col: '#d8d2c4', dark: '#6a6458', why: '' },
};
export const elementEdge = (a, d) => ELEMENTS[a].beats.includes(d) ? 1.4 : ELEMENTS[d].beats.includes(a) ? 0.75 : 1;

// Things you can carry. use: battle, walk or both.
export const ITEMS = {
  burrito: { name: 'Gas station burrito', short: 'Burrito', cost: 6, text: 'Heals a lot. Might backfire.' },
  coffee: { name: 'Cold coffee', short: 'Coffee', cost: 5, text: 'Wakes up a worn-out monster.' },
  tape: { name: 'Duct tape', short: 'Tape', cost: 4, text: 'Fixes burns, tangles and tired attacks.' },
  spud: { name: 'Loaded potato', short: 'Potato', cost: 7, text: 'Heals your whole side.' }, // only at the potato truck
};
// The two roommates. Each one has a trick that works once per fight.
export const GUYS = {
  fish: { name: 'The fishing guy', trick: 'Reel', tip: 'Pull a monster 2 squares closer', lines: ['From a surf town in California. Came up for the big university.', 'Still paying for it. Still not sure what it was in.'], perk: 'Good at fishing. Once a fight, reel a monster in.' },
  guitar: { name: 'The guitar guy', trick: 'Riff', tip: 'Your side hits harder this round', lines: ['Community college. Four majors, one guitar.', 'Knows a hundred songs, up to the chorus.'], perk: 'Once a fight, play a riff. Your side hits harder.' },
};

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
  puddlespit: { name: 'Puddle Spit', el: 'tide', pow: 6, min: 2, max: 4, shape: 'one', arc: true, status: 'soak', tile: 'puddle', text: 'Soaks. Leaves a puddle.' },
  earflutter: { name: 'Ear Flutter', el: 'plain', pow: 6, min: 1, max: 3, shape: 'line', push: 2, rest: 1, text: 'A line of wind. Pushes 2.' },
  bigshake: { name: 'Big Shake', el: 'tide', pow: 9, shape: 'ring', status: 'soak', rest: 2, text: 'Shakes off. Hits all around.' },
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
  damptouch: { name: 'Damp Touch', el: 'haze', pow: 6, min: 1, max: 1, shape: 'one', status: 'soak', text: 'Cold hands. Soaks.' },
  whisper: { name: 'Lost Whisper', el: 'haze', pow: 5, min: 2, max: 3, shape: 'one', arc: true, text: 'What was it saying?' },
  forgetme: { name: 'Forget It', el: 'haze', pow: 3, min: 1, max: 3, shape: 'one', arc: true, tire: 1, rest: 2, text: 'Target must rest its attacks.' },
  lowcloud: { name: 'Low Cloud', el: 'haze', pow: 8, shape: 'ring', status: 'soak', rest: 2, text: 'Hits all around. Soaks.' },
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
  // Sublet
  crumbnip: { name: 'Crumb Nip', el: 'plain', pow: 6, min: 1, max: 1, shape: 'one', text: 'Tiny mouth, big plans.' },
  stalechip: { name: 'Stale Chip', el: 'grime', pow: 5, min: 2, max: 3, shape: 'one', arc: true, text: 'Thrown over things.' },
  lightson: { name: 'Lights On', el: 'plain', pow: 7, min: 1, max: 4, shape: 'roll', rest: 1, text: 'Bolts in a line into a target.' },
  underfoot: { name: 'Under Foot', el: 'grime', pow: 5, min: 1, max: 1, shape: 'one', status: 'root', rest: 2, text: 'Holds the target in place.' },
  // Landroach
  shove: { name: 'Eviction', el: 'plain', pow: 8, min: 1, max: 1, shape: 'one', push: 2, text: 'Pushes 2 squares.' },
  latefee: { name: 'Late Fee', el: 'grime', pow: 6, min: 1, max: 4, shape: 'line', rest: 1, text: 'Hits everyone in a line.' },
  houserules: { name: 'House Rules', el: 'plain', pow: 3, min: 1, max: 3, shape: 'one', arc: true, tire: 1, rest: 2, text: 'Target must rest its attacks.' },
  inspection: { name: 'Inspection', el: 'grime', pow: 13, min: 1, max: 4, shape: 'burst', arc: true, wind: true, rest: 3, text: 'Lands a turn later.' },
  // Cartwheeze
  badwheel: { name: 'Bad Wheel', el: 'rust', pow: 8, min: 1, max: 4, shape: 'roll', push: 1, rest: 1, text: 'Rolls into a target. Pulls left.' },
  ankleshot: { name: 'Ankle Shot', el: 'rust', pow: 8, min: 1, max: 1, shape: 'one', text: 'Right in the ankle.' },
  rattle: { name: 'Rattle', el: 'noise', pow: 6, shape: 'ring', push: 1, rest: 2, text: 'Hits all around. Pushes 1.' },
  spareparts: { name: 'Spare Parts', el: 'rust', pow: 6, min: 2, max: 4, shape: 'one', arc: true, text: 'Throws whatever is in the basket.' },
  // Honkadove
  honk: { name: 'Honk', el: 'noise', pow: 6, min: 1, max: 3, shape: 'line', push: 1, rest: 1, text: 'A line of noise. Pushes 1.' },
  rudepeck: { name: 'Rude Peck', el: 'plain', pow: 7, min: 1, max: 1, shape: 'one', text: 'No reason for it.' },
  caralarm: { name: 'Car Alarm', el: 'noise', pow: 8, min: 2, max: 4, shape: 'burst', arc: true, rest: 2, text: 'Hits an area.' },
  dropping: { name: 'Direct Hit', el: 'grime', pow: 5, min: 1, max: 4, shape: 'one', arc: true, text: 'From above. You know what it is.' },
  // Bassackward
  tailfirst: { name: 'Tail First', el: 'tide', pow: 8, min: 1, max: 1, shape: 'one', text: 'Hits before it looks.' },
  spitback: { name: 'Spit Back', el: 'tide', pow: 6, min: 2, max: 4, shape: 'one', arc: true, status: 'soak', tile: 'puddle', text: 'Soaks. Leaves a puddle.' },
  moonwalk: { name: 'Back It Up', el: 'plain', pow: 7, min: 1, max: 3, shape: 'roll', push: 1, rest: 1, text: 'Backs into a target.' },
  bigflop: { name: 'Big Flop', el: 'tide', pow: 9, shape: 'ring', status: 'soak', rest: 2, text: 'Hits all around. Soaks.' },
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
    name: 'Penillon', el: 'tide', hp: 30, atk: 10.5, def: 9.5, spd: 11, move: 4, walk: 'swim',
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
    name: 'Fogget', el: 'haze', hp: 24, atk: 10, def: 8, spd: 11, move: 4, walk: 'fly',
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
  sublet: {
    name: 'Sublet', el: 'grime', hp: 17, atk: 7.5, def: 8, spd: 10, move: 3, walk: 'climb',
    moves: ['crumbnip', 'stalechip', 'lightson', 'underfoot'],
    way: 'Climbs anything', style: 'Small and everywhere', note: 'Pays nothing, eats everything, and has eleven cousins looking for a place.',
  },
  landroach: {
    name: 'Landroach', el: 'grime', hp: 40, atk: 8.5, def: 9.5, spd: 6, move: 2, walk: 'climb', heavy: true, tall: true,
    moves: ['shove', 'latefee', 'houserules', 'inspection'],
    way: 'Climbs anything', style: 'Bossy. Big hits you can see coming', note: 'Says he has a lease. Ate the lease.',
  },
  cartwheeze: {
    name: 'Cartwheeze', el: 'rust', hp: 28, atk: 9.5, def: 10, spd: 12, move: 5, walk: 'wheel',
    moves: ['ankleshot', 'badwheel', 'spareparts', 'rattle'],
    way: 'Very fast on flat ground', style: 'Hit and run', note: 'A shopping cart that got away. One wheel has never once agreed with the others.',
  },
  honkadove: {
    name: 'Honkadove', el: 'noise', hp: 24, atk: 10, def: 8, spd: 13, move: 4, walk: 'fly',
    moves: ['rudepeck', 'dropping', 'honk', 'caralarm'],
    way: 'Flies over everything', style: 'Loud and light', note: 'Grew up on top of a parked car and learned the only song it knew.',
  },
  bassackward: {
    name: 'Bassackward', el: 'tide', hp: 31, atk: 10, def: 10, spd: 7, move: 3, walk: 'swim',
    moves: ['tailfirst', 'spitback', 'moonwalk', 'bigflop'],
    way: 'Swims easily', style: 'Sturdy and confused', note: 'Swims backwards. Has seen everywhere it has been, and nowhere it is going.',
  },
  mudgeon: {
    name: 'Mudgeon', el: 'stone', hp: 56, atk: 9.5, def: 9.5, spd: 5, move: 2, walk: 'foot', big: true, heavy: true,
    moves: ['grumpstomp', 'tossrubble', 'mudwave', 'bridgeshaker'],
    way: 'Walks, and the bridge feels it', style: 'Big hits you can see coming', note: 'Slept under the covered bridge for ninety years. Somebody rang something.',
  },
};
Object.assign(MOVES, MOVES3, MOVES4); Object.assign(KIN, KIN3, KIN4);
export const STARTERS = ['kindlaze', 'penillon'];
export const WILD = ['sluggage', 'cartwheeze', 'honkadove', 'bassackward', 'kettlecraw'];
export const nameOf = m => m.nick || KIN[m.kind].name;

export const newKinId = () => Math.random().toString(36).slice(2, 10);
export function makeKin(kind, level = 4, more = {}) {
  const m = { kind, level, xp: 0, hp: 0, id: newKinId(), ...more };
  m.hp = statsOf(m).hp;
  return m;
}
export function statsOf(m) {
  const k = KIN[m.kind], n = m.level - 1;
  return { hp: Math.round(k.hp * 1.15 + n * 2.6) + (m.more || 0), atk: k.atk + n * 0.7, def: k.def + n * 0.6, spd: k.spd + n * 0.25, move: k.move };
}
export const xpFor = level => 10 + level * 5;

// Battlefields: 7 wide, 8 tall. First letter is the ground, second is the height (0 to 2).
// g grass, d dirt, w water, b brush (cover), t tree (tall, solid), r rock (low, solid), p planks, f floor, a asphalt, s spill (slows)
// What cover, tall and low things look like depends on the look: a pizza box, a fridge and a trash can in the kitchen.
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
  kitchen: {
    name: 'The Kitchen', look: 'kitchen',
    rows: [
      't0 f2 f2 f2 f2 f1 t0',
      'f0 f0 f0 f0 f1 f0 f0',
      'f0 b0 f0 s0 s0 f0 r0',
      'f0 f0 f0 s0 s0 b0 f0',
      'r0 f0 f0 f0 f0 f0 f0',
      'f1 f0 b0 f0 f0 f1 f2',
      'f2 f0 f0 f0 f0 f0 f2',
      'f2 f1 f0 f0 f0 f0 t0',
    ], ally: [3, 6], foes: [[2, 1], [5, 1], [4, 0]],
  },
  lot: {
    name: 'The Vacant Lot', look: 'lot',
    rows: [
      't0 g0 b0 g1 g1 g0 b0',
      'g0 g0 g0 g1 g2 g1 g0',
      'b0 d0 d0 g0 g1 r0 g0',
      'g0 d0 d0 d0 g0 g0 g0',
      'g1 g0 r0 d0 d0 b0 g0',
      'g2 g1 g0 g0 d0 d0 g0',
      'g1 g1 b0 g0 g0 d0 r0',
      'g0 g0 g0 g0 g0 b0 t0',
    ], ally: [3, 6], foes: [[3, 1], [5, 1]],
  },
  street: {
    name: 'The Street', look: 'street',
    rows: [
      'f1 f1 f1 r1 f1 f1 f1',
      'a0 a0 a0 a0 a0 a0 a0',
      't0 a0 a0 b0 a0 a0 a0',
      'a0 a0 s0 a0 a0 a0 r0',
      'a0 b0 a0 a0 a0 t0 a0',
      'a0 a0 a0 a0 s0 a0 a0',
      'f1 f1 a0 f1 f1 a0 f1',
      'f1 f1 f1 b1 f1 f1 f1',
    ], ally: [3, 6], foes: [[3, 1], [5, 1]],
  },
  canal: {
    name: 'The Canal', look: 'canal',
    rows: [
      'g1 g1 g1 g0 g1 g1 g1',
      'f1 f1 f0 f0 f1 f1 r1',
      'w0 w0 f0 w0 w0 w0 w0',
      'w0 w0 w0 w0 r0 w0 w0',
      'w0 f0 w0 w0 w0 f0 w0',
      'f0 f0 f0 b0 f0 f0 f0',
      'f1 r0 f0 f0 f0 f1 f1',
      'g2 g1 g0 g0 g0 g1 g2',
    ], ally: [3, 6], foes: [[3, 2], [5, 2]],
  },
  alley: {
    name: 'The Alley', look: 'alley',
    rows: [
      't0 a0 a0 a0 a0 a0 t0',
      'f1 a0 b0 a0 a0 a0 f1',
      'f2 a0 a0 a0 a0 r0 f1',
      'f1 a0 a0 s0 a0 a0 a0',
      'r0 a0 s0 s0 a0 b0 a0',
      'a0 a0 a0 a0 a0 a0 f1',
      'a0 b0 a0 a0 r0 a0 f2',
      'f1 a0 a0 a0 a0 a0 f1',
    ], ally: [3, 6], foes: [[3, 1], [1, 1], [5, 1]],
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
Object.assign(FIELDS, FIELDS3, FIELDS4);
