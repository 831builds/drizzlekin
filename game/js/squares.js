// What a square does, in plain words, for the monster that would stand on it. The numbers come from battle.js.
import { KIN } from './data.js';
import { nameOf } from './data.js';
export function squareInfo(s, u, { x, y }) { // u: whose view it is, or null while you wait. Returns { title, lines, plain }
  const t = s.tiles[y][x], k = u && KIN[u.mon.kind], n = u ? nameOf(u.mon) : '', fly = k?.walk === 'fly', L = []; let title = '';
  if (s.units.some(q => q.mark && q.mon.hp > 0 && !q.gone && q.mark.cells.some(c => c.x === x && c.y === y))) { title = 'Danger'; L.push('A big hit lands here next. Don\'t be on it.'); }
  if (t.g === 'tree') return { title: 'Blocked', lines: ['Nobody can stand here. It stops straight shots too. Attacks that arc fly over.'] };
  if (t.g === 'rock') return { title: 'Blocked, low', lines: ['Nobody can stand here. You can shoot over it from high ground. Attacks that arc fly over too.'] };
  if (t.fire > 0) { title ||= 'Fire'; L.push(fly || k?.el === 'ember' ? `Burns whoever stops here, but not ${n}.` : 'Burns whoever stops here for 3, and again at the end of a turn. It goes out soon.'); }
  if (t.g === 'water') { title ||= 'Water'; L.push(k?.walk === 'swim' ? `${n} swims, so it's easy going.` : fly ? `${n} flies over it. No effect.` : 'Slow to walk into, and it soaks you. Soaked: Storm hits harder, Ember hits softer.'); L.push('Puts out burns.'); }
  if (t.g === 'puddle') { title ||= 'Puddle'; L.push('Puts out burns. Nobody can catch fire here.'); }
  if (t.g === 'spill') { title ||= 'Spill'; L.push(k?.walk === 'climb' || fly ? `Slows walkers down, but not ${n}.` : 'Slow to walk into. Takes 2 steps.'); L.push('Nobody can catch fire here.'); }
  if (t.g === 'brush') { title ||= 'Cover'; L.push('Straight shots from far away hurt 30% less here. Close hits and arcs don\'t care.'); if (k?.walk === 'wheel') L.push(`${n}'s wheels hate it. Takes 3 steps.`); }
  if (t.h > 0) { title ||= t.h > 1 ? 'High ground, top' : 'High ground'; L.push('Hit 20% harder at anything lower, and most long shots reach 1 farther.', fly ? '' : `Getting shoved off hurts, up to ${t.h * 4}.`); }
  if (!title) return { title: 'Plain ground', lines: ['Nothing special here.'], plain: true };
  return { title, lines: L.filter(Boolean) };
}
