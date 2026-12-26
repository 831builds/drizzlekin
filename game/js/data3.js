// Chapter two: five new monsters, their attacks and three battlefields. data.js takes these in.
export const MOVES3 = {
  // Tabby Tab
  papercut: { name: 'Paper Cut', el: 'grime', pow: 8, min: 1, max: 1, shape: 'one', text: 'Small. You feel it all week.' },
  receiptroll: { name: 'Receipt Roll', el: 'grime', pow: 7, min: 1, max: 4, shape: 'roll', push: 1, rest: 1, text: 'Unrolls into a target. Pushes 1.' },
  knockoff: { name: 'Knock It Off', el: 'plain', pow: 6, min: 1, max: 1, shape: 'one', push: 2, text: 'Looks right at you. Pushes 2.' },
  pastdue: { name: 'Past Due', el: 'grime', pow: 9, shape: 'ring', rest: 2, text: 'It all comes due. Hits all around.' },
  // Kombuchimp
  longarm: { name: 'Long Arm', el: 'plain', pow: 7, min: 1, max: 2, shape: 'one', arc: true, text: 'Reaches 2 squares.' },
  fizz: { name: 'Shake And Fizz', el: 'haze', pow: 6, min: 1, max: 3, shape: 'line', status: 'soak', rest: 1, text: 'A line of fizz. Soaks.' },
  theory: { name: 'A Theory', el: 'haze', pow: 4, min: 1, max: 3, shape: 'one', arc: true, tire: 1, rest: 2, text: 'Target must rest its attacks.' },
  lidoff: { name: 'Lid Off', el: 'haze', pow: 10, min: 2, max: 4, shape: 'burst', arc: true, rest: 2, text: 'Do not breathe in. Hits an area.' },
  // Soapossum
  bathday: { name: 'Bath Day', el: 'moss', pow: 7, min: 1, max: 1, shape: 'one', push: 1, text: 'Soap first. Pushes 1.' },
  suds: { name: 'Suds', el: 'tide', pow: 6, min: 2, max: 4, shape: 'one', arc: true, status: 'soak', tile: 'puddle', text: 'Soaks. Leaves a puddle.' },
  slipslide: { name: 'Slip And Slide', el: 'plain', pow: 6, min: 1, max: 3, shape: 'line', push: 2, rest: 1, text: 'A slick line. Pushes 2.' },
  playdead: { name: 'Lavender Nap', el: 'moss', pow: 8, shape: 'ring', drain: 0.7, rest: 2, text: 'Hits all around. Heals it.' },
  // Gutterpup
  drainbite: { name: 'Drain Bite', el: 'grime', pow: 9, min: 1, max: 1, shape: 'one', text: 'Mostly gums.' },
  shoetoss: { name: 'Shoe Toss', el: 'plain', pow: 6, min: 2, max: 4, shape: 'one', arc: true, text: 'It wants the shoe back after.' },
  fetch: { name: 'Fetch', el: 'grime', pow: 8, min: 1, max: 4, shape: 'roll', push: 1, rest: 1, text: 'Runs into a target. Pushes 1.' },
  guttershake: { name: 'Gutter Shake', el: 'tide', pow: 8, shape: 'ring', status: 'soak', rest: 2, text: 'Hits all around. Soaks.' },
  // Jukejaw
  coinslot: { name: 'Exact Change', el: 'noise', pow: 8, min: 1, max: 1, shape: 'one', push: 1, text: 'Bites. Pushes 1.' },
  skipline: { name: 'Skip Skip Skip', el: 'noise', pow: 6, min: 1, max: 4, shape: 'line', rest: 1, text: 'Hits everyone in a line.' },
  samesong: { name: 'This One Again', el: 'noise', pow: 4, min: 1, max: 4, shape: 'one', arc: true, tire: 1, rest: 2, text: 'Target must rest its attacks.' },
  chorus: { name: 'The Chorus', el: 'noise', pow: 14, min: 1, max: 5, shape: 'burst', arc: true, wind: true, rest: 3, text: 'Lands a turn later.' },
};
export const KIN3 = {
  tabbytab: { name: 'Tabby Tab', el: 'grime', hp: 25, atk: 10, def: 8.5, spd: 13, move: 5, walk: 'hop', moves: ['papercut', 'receiptroll', 'knockoff', 'pastdue'], way: 'Hops 2 steps up', style: 'Quick and spiteful', note: 'A cat made of bar receipts nobody paid. Purrs when you tip.' },
  kombuchimp: { name: 'Kombuchimp', el: 'haze', hp: 28, atk: 10, def: 9, spd: 8, move: 3, walk: 'climb', moves: ['longarm', 'fizz', 'theory', 'lidoff'], way: 'Climbs any ledge', style: 'Reaches far, talks a lot', note: 'A jar of home brew that got ideas. None of them are good, all of them are long.' },
  soapossum: { name: 'Soapossum', el: 'moss', hp: 32, atk: 9, def: 10.5, spd: 6, move: 3, walk: 'swim', moves: ['bathday', 'suds', 'slipslide', 'playdead'], way: 'Swims easily', style: 'Slippery, heals itself', note: 'Smells of lavender. Drops dead at the first sign of trouble, then checks if you\'re looking.' },
  gutterpup: { name: 'Gutterpup', el: 'grime', hp: 27, atk: 10.5, def: 9, spd: 12, move: 4, walk: 'swim', moves: ['drainbite', 'shoetoss', 'fetch', 'guttershake'], way: 'Swims easily', style: 'Eager and grubby', note: 'Lives in a storm drain. Thinks every shoe is a present, and that they\'re all from you.' },
  jukejaw: { name: 'Jukejaw', el: 'noise', hp: 74, atk: 12.5, def: 10, spd: 7, move: 2, walk: 'foot', heavy: true, tall: true, big: true, moves: ['coinslot', 'skipline', 'samesong', 'chorus'], way: 'Walks, and the glasses rattle', style: 'Vain. Big hits you can see coming', note: 'Has played one song since the carpet was new, and thinks you came for the song.' },
};
export const FIELDS3 = {
  bar: {
    name: 'The Last Call', look: 'bar',
    rows: [
      't0 f1 f2 f2 f2 f2 t0',
      'f0 f0 b0 f0 r0 f0 f0',
      'f0 f0 f0 f0 f0 s0 s0',
      'b0 f0 p0 p0 p0 s0 f0',
      'f0 f0 p0 p0 p0 f0 b0',
      'f1 f1 f0 f0 f0 f0 f0',
      'f1 f1 f0 f0 f0 b0 f0',
      't0 f0 f0 f0 f0 f0 t0',
    ], ally: [3, 6], foes: [[3, 1], [5, 1], [1, 2]],
  },
  cellar: {
    name: 'The Cellar', look: 'cellar',
    rows: [
      't0 f1 f0 f0 f1 f2 t0',
      'f0 f0 f0 f0 f0 f1 f0',
      'r0 f0 w0 w0 f0 f0 b0',
      'f0 f0 w0 w0 w0 f0 f0',
      'f0 b0 f0 w0 f0 f0 r0',
      'f1 f0 f0 f0 f0 b0 f0',
      'f2 f1 f0 f0 f0 f0 f0',
      't0 f0 f0 b0 f0 f0 r0',
    ], ally: [3, 6], foes: [[3, 1], [1, 1], [5, 3]],
  },
  lotb: {
    name: 'The Gravel Lot', look: 'lotb',
    rows: [
      'd0 g0 g1 g1 g0 b0 t0',
      'd0 d0 g0 g1 d0 d0 d0',
      'b0 d0 d0 d0 d0 r0 g0',
      'd0 d0 t0 t0 d0 d0 g1',
      'd0 r0 d0 d0 d0 d0 g1',
      'g1 d0 d0 b0 d0 d0 b0',
      'g2 g1 d0 d0 d0 g0 d0',
      'g1 b0 d0 d0 d0 d0 t0',
    ], ally: [3, 6], foes: [[3, 1], [5, 1], [1, 2]],
  },
};
