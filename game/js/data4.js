// Chapter three: the monsters by the river, what two of them grow into, and four battlefields. data.js takes these in.
export const MOVES4 = {
  // Dozember
  hearthswat: { name: 'Hearth Swat', el: 'ember', pow: 11, min: 1, max: 1, shape: 'one', text: 'Slow. You see it coming, and it still lands.' },
  heavynap: { name: 'Heavy Nap', el: 'plain', pow: 9, shape: 'ring', push: 1, rest: 1, text: 'Falls over on purpose. Pushes 1.' },
  longyawn: { name: 'Long Yawn', el: 'ember', pow: 13, min: 1, max: 4, shape: 'line', status: 'burn', rest: 2, text: 'A long line of heat. Burns.' },
  // Monsoonel
  wetpounce: { name: 'Wet Pounce', el: 'tide', pow: 11, min: 1, max: 1, shape: 'one', status: 'soak', text: 'All of him, all at once. Soaks.' },
  earsquall: { name: 'Ear Squall', el: 'plain', pow: 8, min: 1, max: 4, shape: 'line', push: 2, rest: 1, text: 'A line of wind. Pushes 2.' },
  biggershake: { name: 'The Bigger Shake', el: 'tide', pow: 12, shape: 'ring', status: 'soak', rest: 2, text: 'Hits all around. Soaks.' },
  // Gooselender
  firmpeck: { name: 'Firm Peck', el: 'plain', pow: 9, min: 1, max: 1, shape: 'one', push: 1, text: 'Nothing personal. Pushes 1.' },
  finalnotice: { name: 'Final Notice', el: 'tide', pow: 7, min: 2, max: 4, shape: 'one', arc: true, status: 'soak', text: 'Arrives damp. Soaks.' },
  interest: { name: 'Interest', el: 'plain', pow: 4, min: 1, max: 3, shape: 'one', arc: true, tire: 1, rest: 2, text: 'Target must rest its attacks.' },
  repossess: { name: 'Repossess', el: 'tide', pow: 9, min: 1, max: 3, shape: 'one', arc: true, drain: 0.6, rest: 2, text: 'Takes some for itself.' },
  // Hayfeever
  achoo: { name: 'Achoo', el: 'moss', pow: 8, min: 1, max: 3, shape: 'line', push: 1, rest: 1, text: 'A line of seeds. Pushes 1.' },
  itchyrub: { name: 'Itchy Rub', el: 'moss', pow: 8, min: 1, max: 1, shape: 'one', text: 'It just needs to scratch.' },
  pollenpuff: { name: 'Pollen Puff', el: 'haze', pow: 5, min: 2, max: 4, shape: 'burst', arc: true, tire: 1, rest: 2, text: 'Everyone near it has to stop and sneeze.' },
  baleroll: { name: 'Bale Roll', el: 'moss', pow: 9, min: 1, max: 4, shape: 'roll', push: 1, rest: 1, text: 'Rolls into a target. Pushes 1.' },
  // Clatterleft
  hosewhip: { name: 'Hose Whip', el: 'rust', pow: 9, min: 1, max: 2, shape: 'one', arc: true, text: 'Reaches 2 squares.' },
  leak: { name: 'Leak', el: 'grime', pow: 7, min: 1, max: 4, shape: 'line', rest: 1, text: 'Hits everyone in a line.' },
  loosebolts: { name: 'Loose Bolts', el: 'rust', pow: 8, shape: 'ring', push: 1, rest: 2, text: 'Everything flies off. Hits all around.' },
  fulldrain: { name: 'Full Drain', el: 'rust', pow: 15, min: 1, max: 5, shape: 'burst', arc: true, wind: true, rest: 3, text: 'Lands a turn later.' },
  // Canoodle
  oarslap: { name: 'Oar Slap', el: 'plain', pow: 9, min: 1, max: 2, shape: 'one', arc: true, push: 1, text: 'Reaches 2 squares. Pushes 1.' },
  broadside: { name: 'Broadside', el: 'tide', pow: 9, min: 1, max: 4, shape: 'roll', push: 1, rest: 1, text: 'Slides into a target, sideways.' },
  tippy: { name: 'Don\'t Stand Up', el: 'tide', pow: 9, shape: 'ring', push: 2, status: 'soak', rest: 2, text: 'Hits all around. Pushes 2.' },
  onemorelap: { name: 'One More Lap', el: 'tide', pow: 16, min: 1, max: 5, shape: 'burst', arc: true, wind: true, rest: 3, text: 'Lands a turn later.' },
};
export const KIN4 = {
  dozember: { name: 'Dozember', el: 'ember', hp: 45, atk: 13.5, def: 12.5, spd: 6, move: 3, walk: 'climb', moves: ['hearthswat', 'lobcoal', 'heavynap', 'longyawn'], way: 'Climbs any ledge', style: 'Slow, and very hard to argue with', note: 'A fireplace that learned to stand up. It regrets it. It would like to lie down in front of itself.' },
  monsoonel: { name: 'Monsoonel', el: 'tide', hp: 38, atk: 13, def: 11.5, spd: 13, move: 5, walk: 'swim', moves: ['wetpounce', 'puddlespit', 'earsquall', 'biggershake'], way: 'Swims easily', style: 'Fast, and it brings its own water', note: 'Still thinks it fits on your lap. It has never fit on your lap.' },
  gooselender: { name: 'Gooselender', el: 'tide', hp: 32, atk: 10.5, def: 10, spd: 12, move: 4, walk: 'fly', moves: ['firmpeck', 'finalnotice', 'interest', 'repossess'], way: 'Flies over everything', style: 'Patient. Takes a little each time', note: 'A goose with a visor and a system. Nobody has ever paid one back and felt good about it.' },
  hayfeever: { name: 'Hayfeever', el: 'moss', hp: 35, atk: 10.5, def: 10, spd: 7, move: 3, walk: 'foot', moves: ['itchyrub', 'achoo', 'pollenpuff', 'baleroll'], way: 'Walks, with stops', style: 'Sturdy. Sneezes in a straight line', note: 'A hay bale that is allergic to hay. It has considered other careers.' },
  clatterleft: { name: 'Clatterleft', el: 'rust', hp: 62, atk: 12.5, def: 10.5, spd: 7, move: 3, walk: 'foot', heavy: true, tall: true, big: true, moves: ['hosewhip', 'leak', 'loosebolts', 'fulldrain'], way: 'Rolls, on three good wheels', style: 'Big hits you can see coming', note: 'Spare parts from three machines and a shopping cart. None of them have met before.' },
  canoodle: { name: 'Canoodle', el: 'tide', hp: 82, atk: 13, def: 10.5, spd: 9, move: 3, walk: 'swim', heavy: true, tall: true, big: true, moves: ['oarslap', 'broadside', 'tippy', 'onemorelap'], way: 'Swims easily. It\'s a canoe', style: 'Hurt feelings, big swings', note: 'Rental number 9. Had one great night, and has been thinking about it since.' },
};
// What grows into what. A monster at this level gets a Change button in the pack.
export const GROWS = { kindlaze: { to: 'dozember', at: 12 }, penillon: { to: 'monsoonel', at: 12 } };
export const FIELDS4 = {
  dock: {
    name: 'The Dock', look: 'dock',
    rows: [
      'w0 w0 p1 p1 p1 w0 w0',
      'w0 w0 p1 b1 p1 w0 w0',
      'w0 p1 p1 p1 p1 p1 w0',
      'w0 w0 w0 p1 w0 w0 w0',
      'd0 r0 w0 p1 w0 d0 d0',
      'g0 d0 d0 d0 d0 d0 g0',
      'g1 g0 b0 d0 d0 r0 g1',
      't1 g1 g0 g0 g0 g1 g1',
    ], ally: [3, 6], foes: [[3, 1], [4, 2], [2, 2]],
  },
  bank: {
    name: 'The Bank', look: 'bank',
    rows: [
      'w0 w0 w0 w0 w0 w0 w0',
      'w0 d0 d0 w0 w0 d0 w0',
      'd0 d0 r0 d0 d0 d0 d0',
      'g0 g0 d0 d0 b0 g0 g0',
      'g1 g1 g0 d0 d0 g0 r0',
      'g2 g1 b0 d0 d0 g0 g0',
      'g1 g0 g0 d0 d0 g1 g1',
      't0 g0 g0 d0 d0 g1 t0',
    ], ally: [3, 6], foes: [[2, 2], [5, 2], [3, 3]],
  },
  flock: {
    name: 'The Meadow', look: 'flock',
    rows: [
      't0 g0 g0 g1 g1 g0 g0',
      'g0 b0 g0 g1 g2 g1 g0',
      'g0 g0 d0 g0 g1 g0 b0',
      'g1 g0 d0 d0 g0 g0 g0',
      'g1 g0 g0 d0 r0 g0 g0',
      'g0 b0 g0 d0 d0 g0 g1',
      'g0 g0 g0 g0 d0 g1 g1',
      'g0 g0 t0 g0 g0 g0 t0',
    ], ally: [3, 6], foes: [[3, 1], [5, 1], [1, 1]],
  },
  island: {
    name: 'Gravel Island', look: 'island',
    rows: [
      'w0 d0 d1 d1 d1 d0 w0',
      'd0 d0 d1 r1 d1 d0 d0',
      'd0 r0 d0 d0 d0 b0 d0',
      'w0 d0 d0 d0 d0 d0 d0',
      'w0 w0 d0 d0 d0 r0 d0',
      'd0 d0 d0 d0 d0 d0 w0',
      'd1 b0 d0 d0 d0 d0 w0',
      'd1 d1 d0 d0 d0 d0 d0',
    ], ally: [3, 6], foes: [[2, 1], [5, 1], [3, 2]],
  },
  shallows: {
    name: 'The Shallows', look: 'shallows',
    rows: [
      'w0 w0 w0 w0 w0 w0 w0',
      'w0 w0 d0 w0 w0 w0 w0',
      'w0 d1 d0 w0 w0 r0 w0',
      'd0 d0 d0 d0 w0 w0 w0',
      'd0 r0 d0 d0 d0 w0 d0',
      'd0 d0 d0 d0 d0 d0 d0',
      'd1 d1 b0 d0 d0 d0 d1',
      'd2 d1 d0 d0 d0 d1 d1',
    ], ally: [3, 6], foes: [[3, 1], [5, 3], [1, 1]],
  },
};
