// The rules of a fight. No drawing and no phone code in here: it takes a state and a command,
// changes the state, and answers with a list of events. Two phones running the same commands
// on the same state get the same fight, which is what co-op will need.
import { MOVES, KIN, FIELDS, elementEdge, statsOf, xpFor } from './data.js';

const GROUND = { g: 'grass', d: 'dirt', w: 'water', b: 'brush', t: 'tree', r: 'rock', p: 'plank', f: 'floor', a: 'road', s: 'spill' };
const WET = ['water', 'puddle', 'spill'], DRY = ['grass', 'dirt', 'floor', 'road'];
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

function rnd(s) { // small seeded generator kept in the state, so fights can be saved and replayed
  s.seed = (s.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// A round: every player acts once, in any order and at the same time. Then the foes act, quickest first.
export function createBattle({ field, team, foes, seed = 1, wild = true, stones = 0, boss = false, owner = 'a', bag, perk, combo }) {
  const f = FIELDS[field];
  const tiles = f.rows.map(r => r.split(' ').map(c => ({ g: GROUND[c[0]], h: +c[1], fire: 0 })));
  const s = {
    field, w: tiles[0].length, hgt: tiles.length, tiles, units: [], seed: seed | 0, round: 0, phase: 'team', acted: {}, who: [], auto: {}, need: {}, stones: {}, bag: {}, perk: {}, used: {},
    wild, boss, over: null, caught: [], beaten: [], nextId: 1, teams: {},
  };
  if (combo) s.combo = 1; // team-ups are on: learned in chapter two, so a fight from before that plays out as it always did
  foes.forEach((m, i) => addUnit(s, 'foe', null, { ...m }, -1, f.foes[i] || freeNear(s, f.foes[0])));
  enter(s, [], { by: owner, team, stones, bag, perk });
  startRound(s, []);
  return s;
}
function enter(s, ev, { by, team, stones = 0, bag = {}, perk = null }) { // a player comes in, at the start or later
  s.who.push(by); s.teams[by] = team.map(m => ({ ...m })); s.stones[by] = stones; s.bag[by] = { burrito: 0, coffee: 0, tape: 0, ...bag }; s.perk[by] = perk;
  const i = s.teams[by].findIndex(m => m.hp > 0), at = freeNear(s, FIELDS[s.field].ally); if (i < 0 || !at) return;
  const u = addUnit(s, 'ally', by, s.teams[by][i], i, at); ev.push({ e: 'enter', id: u.id, by });
}
function freeNear(s, [x, y]) { let best = null, bd = 1e9; for (let j = 0; j < s.hgt; j++) for (let i = 0; i < s.w; i++) { const d = Math.abs(i - x) + Math.abs(j - y) + (Math.abs(i - x) > 2 ? 0.1 : 0); if (d < bd && !solid(s.tiles[j][i]) && s.tiles[j][i].g !== 'water' && !unitAt(s, i, j)) { bd = d; best = [i, j]; } } return best; }
function addUnit(s, side, owner, mon, slot, [x, y]) {
  const u = { id: s.nextId++, side, owner, mon, slot, x, y, cd: [0, 0, 0, 0], burn: 0, soak: 0, root: 0, guard: false, pump: 0, mark: null };
  s.units.push(u);
  return u;
}
export const alive = u => u.mon.hp > 0 && !u.gone;
export const unitAt = (s, x, y) => s.units.find(u => alive(u) && u.x === x && u.y === y);
export const unitOf = (s, by) => s.units.find(u => u.owner === by && alive(u));
export const canAct = (s, by) => !s.over && s.phase === 'team' && s.who.includes(by) && !s.acted[by] && !!(unitOf(s, by) || s.need[by]);
export const waitingFor = s => s.who.filter(by => canAct(s, by));
export const inside = (s, x, y) => x >= 0 && y >= 0 && x < s.w && y < s.hgt;
const tileAt = (s, x, y) => s.tiles[y][x];
const solid = t => t.g === 'tree' || t.g === 'rock';
const flies = u => KIN[u.mon.kind].walk === 'fly';
export const movesOf = u => KIN[u.mon.kind].moves;

function stepCost(s, u, from, to) {
  const a = tileAt(s, from.x, from.y), b = tileAt(s, to.x, to.y), walk = KIN[u.mon.kind].walk;
  if (solid(b)) return Infinity;
  if (walk === 'fly') return 1;
  const up = b.h - a.h;
  if (up > (walk === 'climb' ? 9 : walk === 'hop' ? 2 : 1)) return Infinity;
  if ((b.g === 'water' && walk !== 'swim') || (b.g === 'spill' && walk !== 'climb')) return 2;
  if (b.g === 'brush' && walk === 'wheel') return 3;
  return 1;
}
// Every square this unit can walk to, with the path. Foes block the way, friends don't.
export function reachable(s, u) {
  const out = new Map(), k = (x, y) => y * s.w + x;
  const range = u.root > 0 ? 0 : statsOf(u.mon).move;
  const open = [{ x: u.x, y: u.y, c: 0, path: [] }];
  out.set(k(u.x, u.y), open[0]);
  while (open.length) {
    open.sort((a, b) => a.c - b.c);
    const n = open.shift();
    for (const [dx, dy] of DIRS) {
      const x = n.x + dx, y = n.y + dy;
      if (!inside(s, x, y)) continue;
      const o = unitAt(s, x, y);
      if (o && o.side !== u.side) continue;
      const c = n.c + stepCost(s, u, n, { x, y });
      if (c > range || (out.has(k(x, y)) && out.get(k(x, y)).c <= c)) continue;
      const nn = { x, y, c, path: [...n.path, { x, y }] };
      out.set(k(x, y), nn); open.push(nn);
    }
  }
  return [...out.values()].filter(n => { const o = unitAt(s, n.x, n.y); return !o || o === u; });
}

function clearPath(s, a, b) { // trees and rocks block straight shots, unless you stand well above them
  const n = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) * 2;
  const ha = tileAt(s, a.x, a.y).h, hb = tileAt(s, b.x, b.y).h;
  for (let i = 1; i < n; i++) {
    const x = Math.round(a.x + (b.x - a.x) * i / n), y = Math.round(a.y + (b.y - a.y) * i / n);
    if ((x === a.x && y === a.y) || (x === b.x && y === b.y)) continue;
    const t = tileAt(s, x, y);
    if (solid(t) && t.h + (t.g === 'tree' ? 2 : 1) > Math.max(ha, hb)) return false;
    if (!solid(t) && t.h > Math.max(ha, hb)) return false;
  }
  return true;
}
// All squares you could aim this attack at, from where the unit stands.
export function aims(s, u, slot, from = u) {
  const m = MOVES[movesOf(u)[slot]], out = [];
  if (m.shape === 'ring') return [{ x: from.x, y: from.y }];
  const bonus = !m.wind && m.max > 1 && m.shape === 'one' && tileAt(s, from.x, from.y).h > 0 ? 1 : 0; // high ground reaches farther
  for (let y = 0; y < s.hgt; y++) for (let x = 0; x < s.w; x++) {
    const d = Math.abs(x - from.x) + Math.abs(y - from.y);
    if (!d || d > m.max + bonus || d < m.min) continue;
    const t = tileAt(s, x, y);
    if (solid(t)) continue;
    if (m.shape === 'line' || m.shape === 'roll') {
      if (x !== from.x && y !== from.y) continue;
      if (!lineCells(s, from, { x, y }, m, u).some(c => c.x === x && c.y === y)) continue;
    } else if (!m.arc && m.max > 1 && !clearPath(s, from, { x, y })) continue;
    else if (m.max === 1 && Math.abs(t.h - tileAt(s, from.x, from.y).h) > 1 && !flies(u)) continue;
    out.push({ x, y });
  }
  return out;
}
function lineCells(s, from, to, m, u) {
  const dx = Math.sign(to.x - from.x), dy = Math.sign(to.y - from.y), out = [], h0 = tileAt(s, from.x, from.y).h;
  let ph = h0;
  for (let i = 1; i <= m.max; i++) {
    const x = from.x + dx * i, y = from.y + dy * i;
    if (!inside(s, x, y)) break;
    const t = tileAt(s, x, y);
    if (solid(t) || t.h > h0 + 1) break;
    if (m.shape === 'roll') {
      if (t.h > ph + 1) break;
      ph = t.h; out.push({ x, y });
      const o = unitAt(s, x, y);
      if (o && o !== u) break;
      continue;
    }
    out.push({ x, y });
  }
  return out;
}
// The squares an attack touches when aimed at (x, y).
export function area(s, u, slot, aim, from = u) {
  const m = MOVES[movesOf(u)[slot]];
  if (m.shape === 'one') return [{ x: aim.x, y: aim.y }];
  if (m.shape === 'line' || m.shape === 'roll') return lineCells(s, from, aim, m, u);
  const out = [];
  for (let y = aim.y - 1; y <= aim.y + 1; y++) for (let x = aim.x - 1; x <= aim.x + 1; x++) {
    if (!inside(s, x, y) || solid(tileAt(s, x, y))) continue;
    if (m.shape === 'ring' && x === aim.x && y === aim.y) continue;
    if (m.shape === 'burst' && !m.wind && Math.abs(x - aim.x) + Math.abs(y - aim.y) > 1) continue;
    out.push({ x, y });
  }
  return out;
}
export function targets(s, u, slot, aim, from = u) {
  return area(s, u, slot, aim, from).map(c => unitAt(s, c.x, c.y)).filter(o => o && o.side !== u.side);
}
export function damage(s, u, slot, o, from = u, roll = 1) {
  const m = MOVES[movesOf(u)[slot]], A = statsOf(u.mon), D = statsOf(o.mon);
  const why = [];
  let n = m.pow * A.atk / D.def;
  const e = elementEdge(m.el, KIN[o.mon.kind].el);
  if (e > 1) why.push('strong'); if (e < 1) why.push('weak');
  n *= e;
  const dh = tileAt(s, from.x, from.y).h - tileAt(s, o.x, o.y).h;
  if (dh > 0) { n *= 1.2; why.push('high'); }
  if (dh < 0) { n *= 0.9; why.push('low'); }
  const far = dist(from, o) > 1;
  if (far && !m.arc && tileAt(s, o.x, o.y).g === 'brush') { n *= 0.7; why.push('cover'); }
  if (o.soak > 0) { if (m.el === 'storm') { n *= 1.3; why.push('soaked'); } if (m.el === 'ember') n *= 0.8; }
  if (u.pump > 0) { n *= 1.25; why.push('riff'); }
  if (teamUp(s, u, o)) { n *= 1.4; why.unshift('team'); }
  if (o.guard) { n *= 0.65; why.push('guard'); }
  return { n: Math.max(1, Math.round(n * roll)), why };
}
// Team-ups. A hit that soaks, burns, tangles, tires or shoves leaves the target open. The next hit from a different monster lands harder and closes it.
const who = u => u.owner + ':' + u.slot;
export const opens = k => !!(MOVES[k].status || MOVES[k].push || MOVES[k].tire);
export const teamUp = (s, u, o) => !!s.combo && !!o.open && u.side === 'ally' && o.side === 'foe' && o.open.k !== who(u);
export const canTag = (s, u) => !!s.combo && s.units.some(o => alive(o) && o.side === 'foe' && o.open?.k === who(u)); // you set it up yourself: swap, and the next one still gets to act
function openUp(s, ev, u, o) { if (!s.combo || u.side !== 'ally' || o.side !== 'foe' || !alive(o)) return; o.open = { k: who(u), r: s.round }; ev.push({ e: 'open', id: o.id }); }
// Why this attack can't touch that monster from here, in a few words. Empty when it can. The same rules as the attack itself.
export function whyNot(s, u, slot, o) {
  const m = MOVES[movesOf(u)[slot]], A = aims(s, u, slot); if (A.some(a => targets(s, u, slot, a).includes(o))) return '';
  const d = dist(u, o), dh = tileAt(s, o.x, o.y).h - tileAt(s, u.x, u.y).h, far = m.max + (m.shape === 'burst' ? 1 : 0) + (!m.wind && m.max > 1 && m.shape === 'one' && tileAt(s, u.x, u.y).h > 0 ? 1 : 0);
  if (m.shape === 'ring') return 'Too far. It only hits right around you.';
  if (d > far) return m.max === 1 ? 'Too far. You have to be next to it.' : `Too far. This reaches ${far}.`;
  if (m.shape === 'line' || m.shape === 'roll') return o.x !== u.x && o.y !== u.y ? 'Not in a straight line.' : 'Blocked. Something\'s in the way.';
  if (d < m.min) return `Too close. Be at least ${m.min} squares away.`;
  if (m.max === 1) return dh > 0 ? 'Too high up to reach.' : 'Too far down to reach.';
  return 'Blocked. Something\'s in the way.';
}
export const ready = (u, slot) => u.cd[slot] === 0;
export const bonkChance = o => { const r = o.mon.hp / statsOf(o.mon).hp; return r > 0.4 ? 0 : Math.min(0.95, 0.55 + (0.4 - r) * 1.25); };
export const bonkTargets = (s, u) => !s.wild || !(s.stones[u.owner] > 0) ? [] :
  s.units.filter(o => alive(o) && o.side === 'foe' && dist(u, o) <= 4 && bonkChance(o) > 0);

function hurt(s, ev, o, n, src) {
  n = Math.min(n, o.mon.hp);
  o.mon.hp -= n;
  ev.push({ e: 'hurt', id: o.id, n, hp: o.mon.hp, ...src });
  if (o.mon.hp <= 0) {
    ev.push({ e: 'faint', id: o.id });
    o.mark = null;
    if (o.side === 'foe') { s.beaten.push({ kind: o.mon.kind, level: o.mon.level, by: s.hit, ...(o.mon.wired ? { wired: 1 } : {}) }); }
  }
}
function landOn(s, ev, u) { // what happens on arriving at a square
  const t = tileAt(s, u.x, u.y);
  if (flies(u)) return;
  if (t.fire > 0 && KIN[u.mon.kind].el !== 'ember') hurt(s, ev, u, 3, { by: 'fire' });
  if (t.g === 'water' || t.g === 'puddle' || t.g === 'spill') {
    if (u.burn) { u.burn = 0; ev.push({ e: 'status', id: u.id, k: 'burnout' }); }
    if (t.g === 'water' && !u.soak && KIN[u.mon.kind].walk !== 'swim') { u.soak = 2; ev.push({ e: 'status', id: u.id, k: 'soak' }); }
  }
}
function push(s, ev, from, o, n) {
  if (KIN[o.mon.kind].heavy) n = Math.min(n, 1);
  let dx = o.x - from.x, dy = o.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) { dx = Math.sign(dx); dy = 0; } else { dx = 0; dy = Math.sign(dy); }
  const start = { x: o.x, y: o.y }, h0 = tileAt(s, o.x, o.y).h;
  let bump = false;
  for (let i = 0; i < n; i++) {
    const x = o.x + dx, y = o.y + dy;
    if (!inside(s, x, y)) break;
    const t = tileAt(s, x, y);
    if (solid(t) || unitAt(s, x, y) || t.h > tileAt(s, o.x, o.y).h) { bump = true; break; }
    o.x = x; o.y = y;
  }
  const drop = h0 - tileAt(s, o.x, o.y).h;
  const moved = o.x !== start.x || o.y !== start.y;
  if (moved) ev.push({ e: 'push', id: o.id, from: start, x: o.x, y: o.y });
  if (moved && drop > 0 && !flies(o)) hurt(s, ev, o, drop * 4, { by: 'fall' });
  else if (bump) hurt(s, ev, o, 2, { by: 'bump' });
  if (moved && alive(o)) landOn(s, ev, o);
}
export const reelTargets = (s, u) => s.units.filter(o => alive(o) && o.side !== u.side && dist(u, o) > 1 && dist(u, o) <= 5);
function pull(s, ev, u, o, n) { // like a push, the other way
  if (KIN[o.mon.kind].heavy) n = 1; const start = { x: o.x, y: o.y }, h0 = tileAt(s, o.x, o.y).h;
  for (let i = 0; i < n && dist(u, o) > 1; i++) {
    const dx = u.x - o.x, dy = u.y - o.y, tries = Math.abs(dx) >= Math.abs(dy) ? [[Math.sign(dx), 0], [0, Math.sign(dy)]] : [[0, Math.sign(dy)], [Math.sign(dx), 0]];
    const t = tries.find(([a, b]) => (a || b) && inside(s, o.x + a, o.y + b) && !solid(tileAt(s, o.x + a, o.y + b)) && !unitAt(s, o.x + a, o.y + b) && tileAt(s, o.x + a, o.y + b).h <= tileAt(s, o.x, o.y).h + 1); if (!t) break; o.x += t[0]; o.y += t[1];
  }
  if (o.x === start.x && o.y === start.y) return; ev.push({ e: 'push', id: o.id, from: start, x: o.x, y: o.y });
  const drop = h0 - tileAt(s, o.x, o.y).h; if (drop > 0 && !flies(o)) hurt(s, ev, o, drop * 4, { by: 'fall' }); if (alive(o)) landOn(s, ev, o);
  if (o.mark) { o.mark = null; ev.push({ e: 'status', id: o.id, k: 'broke' }); } // yanked out of what it was winding up for
}
function strike(s, ev, u, slot, aim, cells) {
  const key = movesOf(u)[slot], m = MOVES[key], from = { x: u.x, y: u.y };
  if (u.owner) s.hit = u.owner; // whoever hit last gets to brag about it later
  let hits = 0, dealt = 0;
  const list = cells.map(c => unitAt(s, c.x, c.y)).filter(o => o && o.side !== u.side);
  if (m.shape === 'roll') {
    const hit = list[0], last = hit ? cells[cells.length - 2] : cells[cells.length - 1];
    if (last && !unitAt(s, last.x, last.y)) { u.x = last.x; u.y = last.y; ev.push({ e: 'roll', id: u.id, from, x: u.x, y: u.y }); }
  }
  const aimed = list.map(o => ({ o, d: damage(s, u, slot, o, m.shape === 'roll' ? from : u, 0.93 + rnd(s) * 0.14) }));
  for (const { o, d } of aimed) {
    hits++; dealt += Math.min(d.n, o.mon.hp);
    hurt(s, ev, o, d.n, { why: d.why, el: m.el });
    if (!alive(o)) continue; if (d.why.includes('team')) delete o.open;
    if (m.status === 'burn' && KIN[o.mon.kind].el !== 'ember' && !WET.includes(tileAt(s, o.x, o.y).g)) { o.burn = 2; ev.push({ e: 'status', id: o.id, k: 'burn' }); }
    if (m.status === 'soak') { o.soak = 2; o.burn = 0; ev.push({ e: 'status', id: o.id, k: 'soak' }); }
    if (m.status === 'root' && !KIN[o.mon.kind].heavy) { o.root = 1; ev.push({ e: 'status', id: o.id, k: 'root' }); }
    if (m.tire) { movesOf(o).forEach((k, i) => { if (MOVES[k].rest) o.cd[i] = Math.max(o.cd[i], 2); }); ev.push({ e: 'status', id: o.id, k: 'tire' }); }
    if (m.push && alive(o)) push(s, ev, m.shape === 'burst' ? aim : from, o, m.push);
    if (opens(key) && !d.why.includes('team')) openUp(s, ev, u, o);
  }
  if (m.drain && dealt && alive(u)) {
    const n = Math.min(Math.round(dealt * m.drain), statsOf(u.mon).hp - u.mon.hp);
    if (n > 0) { u.mon.hp += n; ev.push({ e: 'heal', id: u.id, n, hp: u.mon.hp }); }
  }
  if (m.tile) {
    const t = tileAt(s, aim.x, aim.y);
    if (m.tile === 'fire' && !WET.includes(t.g)) { t.fire = 2; if (t.g === 'brush') t.g = 'grass'; ev.push({ e: 'tile', x: aim.x, y: aim.y }); }
    if (m.tile === 'puddle') { t.fire = 0; if (DRY.includes(t.g)) t.g = 'puddle'; ev.push({ e: 'tile', x: aim.x, y: aim.y }); }
    if (m.tile === 'brush' && DRY.includes(t.g)) { t.g = 'brush'; t.fire = 0; ev.push({ e: 'tile', x: aim.x, y: aim.y }); }
  }
  return hits;
}
function checkOver(s, ev) {
  if (s.over) return true;
  if (!s.units.some(u => u.side === 'foe' && alive(u))) s.over = 'win';
  else {
    for (const by of s.who) if (!unitOf(s, by) && !s.need[by] && s.teams[by].some(m => m.hp > 0)) { const u = s.units.findLast(x => x.owner === by); s.need[by] = { x: u.x, y: u.y }; ev.push({ e: 'need', by }); }
    if (!s.who.some(by => unitOf(s, by) || s.need[by])) s.over = 'lose';
  }
  if (s.over) ev.push({ e: 'over', result: s.over });
  return !!s.over;
}
function begin(s, ev, u) { // the start of a monster's own turn
  u.guard = false; u.moved = false; u.cd = u.cd.map(c => Math.max(0, c - 1));
  if (u.mark) {
    const { slot, aim, cells } = u.mark; u.mark = null;
    ev.push({ e: 'attack', id: u.id, slot, aim, cells, landed: true });
    if (!strike(s, ev, u, slot, aim, cells)) ev.push({ e: 'miss', x: aim.x, y: aim.y });
  }
}
function end(s, ev, u) {
  if (alive(u)) {
    if (u.burn > 0) { u.burn--; hurt(s, ev, u, 3, { by: 'burn' }); }
    if (alive(u) && tileAt(s, u.x, u.y).fire > 0 && !flies(u) && KIN[u.mon.kind].el !== 'ember' && !u.justFire) hurt(s, ev, u, 3, { by: 'fire' });
    if (u.soak > 0) u.soak--;
    if (u.root > 0) u.root--;
    if (u.pump > 0) u.pump--;
  }
  u.justFire = false;
}
function startRound(s, ev) {
  s.round++; if (s.combo) for (const u of s.units) if (u.open && s.round > u.open.r + 1) delete u.open; // a setup lasts this round and the next
  s.phase = 'team'; s.acted = {};
  if (s.round > 1) { for (const row of s.tiles) for (const t of row) if (t.fire > 0) t.fire--; ev.push({ e: 'round', n: s.round }); }
  for (const u of s.units.filter(q => q.side === 'ally' && alive(q))) begin(s, ev, u);
  checkOver(s, ev);
}
function foes(s, ev) { // the whole foe side, worked out the same way on both phones
  s.phase = 'foe'; const list = s.units.filter(u => u.side === 'foe' && alive(u)).sort((a, b) => statsOf(b.mon).spd - statsOf(a.mon).spd || a.id - b.id);
  for (const u of list) {
    if (s.over || !alive(u) || !s.units.some(q => q.side === 'ally' && alive(q))) break;
    ev.push({ e: 'turn', id: u.id }); begin(s, ev, u); if (checkOver(s, ev)) break;
    for (const c of alive(u) ? think(s, u) : []) if (alive(u) && !s.over) one(s, ev, u, c);
    end(s, ev, u); if (checkOver(s, ev)) break;
  }
  if (!s.over) startRound(s, ev);
}
function auto(s, ev, by) { // the game plays for someone who dropped out
  if (s.need[by]) send(s, ev, by, s.teams[by].findIndex(m => m.hp > 0));
  const u = unitOf(s, by); s.acted[by] = true; if (!u) return;
  for (const c of think(s, u)) if (alive(u) && !s.over) one(s, ev, u, c); end(s, ev, u); checkOver(s, ev);
}
function send(s, ev, by, slot) {
  const m = s.teams[by][slot], n = s.need[by]; if (!n || !m || m.hp <= 0) return false; const at = freeNear(s, [n.x, n.y]); if (!at) return false;
  delete s.need[by]; const u = addUnit(s, 'ally', by, m, slot, at); ev.push({ e: 'enter', id: u.id, by }); return true;
}
function next(s, ev) { // when everyone here has acted, the game plays for the missing, then the foes go
  if (s.over || s.phase !== 'team') return;
  const wait = waitingFor(s); if (wait.some(by => !s.auto[by])) return;
  if (wait.length && !s.who.some(by => !s.auto[by])) return; // never run on with nobody there
  for (const by of wait) if (!s.over) auto(s, ev, by);
  if (!s.over) foes(s, ev);
}
// One entry of a fight. Returns the list of events, or null when it isn't allowed, and then nothing has changed.
//   { by, c: [move?, attack | bonk | swap | guard] }   or [{type:'send', slot}] after a faint, which can be followed by an action
//   { by, join: { team, stones } }   { by, auto: 'b', on: true }   { by, leave: true }
export function act(s, en) {
  if (s.over) return null; const ev = [], { by } = en;
  if (en.join) {
    if (s.who.includes(by) || s.who.length > 1 || !en.join.team?.some(m => m.hp > 0)) return null;
    for (const u of s.units) if (u.side === 'foe') { const add = Math.round(statsOf(u.mon).hp * 0.35); u.mon.more = (u.mon.more || 0) + add; if (alive(u)) u.mon.hp += add; } // two against them, so they get tougher
    enter(s, ev, { by, ...en.join }); return ev;
  }
  if (!s.who.includes(by)) return null;
  if (en.auto) { if (!s.who.includes(en.auto) || !!s.auto[en.auto] === !!en.on) return null; if (en.on) s.auto[en.auto] = true; else delete s.auto[en.auto]; ev.push({ e: 'auto', by: en.auto, on: !!en.on }); next(s, ev); return ev; }
  if (en.leave) { const u = unitOf(s, by); if (s.boss) return null; if (u) u.gone = true; s.who = s.who.filter(q => q !== by); delete s.need[by]; delete s.auto[by]; ev.push({ e: 'leave', by, id: u?.id }); if (!s.who.length) { s.over = 'left'; ev.push({ e: 'over', result: 'left' }); } else next(s, ev); return ev; }
  if (!canAct(s, by) || s.auto[by] || !Array.isArray(en.c) || !en.c.length) return null;
  const back = structuredClone(s), undo = () => { for (const k in s) delete s[k]; Object.assign(s, relink(back)); return null; };
  let ended = false;
  for (const c of en.c) {
    if (ended) return undo();
    if (c.type === 'send') { if (!send(s, ev, by, c.slot)) return undo(); continue; }
    const u = unitOf(s, by); if (!u) return undo(); // it can only have fainted on its own way
    const r = one(s, ev, u, c); if (!r) return undo(); if (r === 'end' || !alive(u) || !s.units.some(q => q.side === 'foe' && alive(q))) ended = true;
  }
  if (!ended) return undo();
  const u = s.units.findLast(q => q.owner === by); if (u && !s.over) end(s, ev, u);
  s.acted[by] = true; if (!checkOver(s, ev)) next(s, ev);
  return ev;
}
// One command of one monster: move {x,y} | attack {slot,x,y} | bonk {id} | swap {slot} | guard {}. Returns 'go', 'end' or false.
function one(s, ev, u, cmd) {
  if (cmd.type === 'move') {
    if (u.moved) return false;
    const n = reachable(s, u).find(r => r.x === cmd.x && r.y === cmd.y);
    if (!n || !n.path.length) return false;
    const from = { x: u.x, y: u.y };
    u.x = n.x; u.y = n.y; u.moved = true;
    ev.push({ e: 'move', id: u.id, from, path: n.path });
    if (tileAt(s, u.x, u.y).fire > 0) u.justFire = true;
    landOn(s, ev, u); return 'go';
  }
  if (cmd.type === 'attack') {
    const key = movesOf(u)[cmd.slot], m = MOVES[key];
    if (!m || !ready(u, cmd.slot) || !aims(s, u, cmd.slot).some(a => a.x === cmd.x && a.y === cmd.y)) return false;
    const aim = { x: cmd.x, y: cmd.y }, cells = area(s, u, cmd.slot, aim);
    if (m.rest) u.cd[cmd.slot] = m.rest + 1;
    if (m.wind) { u.mark = { slot: cmd.slot, aim, cells }; ev.push({ e: 'windup', id: u.id, slot: cmd.slot, cells }); }
    else {
      ev.push({ e: 'attack', id: u.id, slot: cmd.slot, aim, cells });
      if (!strike(s, ev, u, cmd.slot, aim, cells) && !m.tile) ev.push({ e: 'miss', x: aim.x, y: aim.y });
    }
    return 'end';
  }
  if (cmd.type === 'bonk') {
    const o = bonkTargets(s, u).find(t => t.id === cmd.id); if (!o) return false;
    s.stones[u.owner]--;
    const ok = rnd(s) < bonkChance(o);
    ev.push({ e: 'bonk', id: u.id, to: o.id, ok });
    if (ok) { o.gone = true; o.mark = null; const { more, nick, ...mon } = o.mon; s.caught.push({ by: u.owner, mon: { ...mon, hp: Math.min(mon.hp, statsOf(mon).hp) } }); s.beaten.push({ kind: mon.kind, level: mon.level }); }
    return 'end';
  }
  if (cmd.type === 'swap') {
    const m = s.teams[u.owner]?.[cmd.slot]; if (!m || m.hp <= 0 || cmd.slot === u.slot) return false;
    const tag = canTag(s, u); u.gone = true; const n = addUnit(s, 'ally', u.owner, m, cmd.slot, [u.x, u.y]);
    ev.push({ e: 'swap', out: u.id, id: n.id, ...(tag ? { tag: 1 } : {}) }); return tag ? 'go' : 'end';
  }
  if (cmd.type === 'item') { // something from the pocket. It takes the turn.
    const b = s.bag[u.owner], k = cmd.kind; if (!b || !(b[k] > 0)) return false;
    if (k === 'burrito') { const max = statsOf(u.mon).hp, n = Math.min(max - u.mon.hp, Math.round(max * 0.6)); if (n <= 0) return false; b[k]--; u.mon.hp += n; ev.push({ e: 'item', id: u.id, k }, { e: 'heal', id: u.id, n, hp: u.mon.hp }); if (rnd(s) < 0.2) { u.root = Math.max(u.root, 2); ev.push({ e: 'status', id: u.id, k: 'gut' }); } return 'end'; }
    if (k === 'coffee') { const m = s.teams[u.owner][cmd.slot]; if (!m || m.hp > 0) return false; b[k]--; m.hp = Math.round(statsOf(m).hp * 0.5); ev.push({ e: 'item', id: u.id, k, slot: cmd.slot }); return 'end'; }
    if (k === 'spud') { const hurtOnes = s.units.filter(o => o.side === 'ally' && alive(o) && o.mon.hp < statsOf(o.mon).hp); if (!hurtOnes.length) return false; b[k]--; ev.push({ e: 'item', id: u.id, k }); for (const o of hurtOnes) { const max = statsOf(o.mon).hp, n = Math.min(max - o.mon.hp, Math.round(max * 0.45)); o.mon.hp += n; ev.push({ e: 'heal', id: o.id, n, hp: o.mon.hp }); } return 'end'; }
    if (k === 'tape') { if (!(u.burn || u.root || u.soak || u.cd.some(c => c > 0))) return false; b[k]--; u.burn = u.root = u.soak = 0; u.cd = [0, 0, 0, 0]; ev.push({ e: 'item', id: u.id, k }, { e: 'status', id: u.id, k: 'fixed' }); return 'end'; }
    return false;
  }
  if (cmd.type === 'trick') { // each roommate has one, once a fight, and it doesn't take the turn
    const p = s.perk[u.owner]; if (!p || s.used[u.owner]) return false;
    if (p === 'guitar') { for (const o of s.units) if (o.side === 'ally' && alive(o)) o.pump = 1; s.used[u.owner] = 1; ev.push({ e: 'riff', id: u.id }); return 'go'; }
    const o = reelTargets(s, u).find(t => t.id === cmd.id); if (!o) return false; s.used[u.owner] = 1; ev.push({ e: 'reel', id: u.id, to: o.id }); pull(s, ev, u, o, 2); openUp(s, ev, u, o); return 'go';
  }
  if (cmd.type === 'guard') { u.guard = true; ev.push({ e: 'guard', id: u.id }); return 'end'; }
  return false;
}
// The other player got in first. Does this plan still do what it was meant to do? If not, that player gets to choose again.
export function stillGood(before, after, en) {
  if (!en.c) return !!act(clone(after), en);
  const a = clone(before), b = clone(after), x = act(a, en), y = act(b, en); if (!x || !y) return false;
  const hits = ev => { const first = ev.findIndex(e => e.e === 'turn'); return new Set(ev.slice(0, first < 0 ? undefined : first).filter(e => e.e === 'hurt' && !e.by).map(e => e.id)); }, h = hits(x), k = hits(y);
  return !h.size || [...h].some(id => k.has(id));
}
// What a step would do, on a copy: for showing a move before the turn is sent. Returns { s, ev } or null.
export function tryStep(s, by, c) { const q = clone(s), ev = []; if (c.type === 'send') return send(q, ev, by, c.slot) ? { s: q, ev } : null; const u = unitOf(q, by); return u && one(q, ev, u, c) ? { s: q, ev } : null; }
export const clone = s => relink(structuredClone(s));
export function sum(s) { let h = 2166136261; for (const c of JSON.stringify(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); } // a short fingerprint, to be sure both phones agree

// What a wild monster does. Medium: it picks a good plan, but not always the best one.
export function think(s, u) {
  if (!s.units.some(o => alive(o) && o.side !== u.side)) return [{ type: 'guard' }];
  const plans = [], foes = s.units.filter(o => alive(o) && o.side !== u.side);
  const best = KIN[u.mon.kind], spots = u.moved ? [{ x: u.x, y: u.y, path: [] }] : reachable(s, u);
  const likesFar = ['pinecrank', 'fogget', 'honkadove'].includes(u.mon.kind), likesWater = best.walk === 'swim';
  for (const p of spots) {
    const t = tileAt(s, p.x, p.y);
    let place = t.h * 0.8 + (t.g === 'brush' ? 1 : 0) - (t.fire && best.el !== 'ember' && best.walk !== 'fly' ? 5 : 0);
    if (t.g === 'water') place += likesWater ? 1.6 : best.walk === 'fly' ? 0 : -1.5;
    for (const o of foes) if (o.mark && o.mark.cells.some(c => c.x === p.x && c.y === p.y)) place -= 6;
    const near = Math.min(...foes.map(o => dist(p, o)));
    place += likesFar ? -Math.abs(near - 3) * 0.7 : -near * 0.55;
    movesOf(u).forEach((k, slot) => {
      if (!ready(u, slot)) return;
      const m = MOVES[k];
      for (const a of aims(s, u, slot, p)) {
        const hit = targets(s, u, slot, a, p);
        if (!hit.length) continue;
        let v = 0;
        for (const o of hit) {
          const d = damage(s, u, slot, o, p).n;
          v += Math.min(d, o.mon.hp) + (d >= o.mon.hp ? 8 : 0);
          if (m.status) v += 1.5; if (m.tire) v += 1.5; if (m.push) v += 0.8;
        }
        if (m.wind) v = v * 0.55 + (s.round % 2 ? 3 : 0);
        plans.push({ v: v + place, p, cmd: { type: 'attack', slot, x: a.x, y: a.y } });
      }
    });
    plans.push({ v: place - 3, p, cmd: { type: 'guard' } });
  }
  plans.sort((a, b) => b.v - a.v);
  const good = plans.filter(q => q.v > plans[0].v - 2.5 && q.cmd.type === plans[0].cmd.type).slice(0, 4);
  const pick = rnd(s) < 0.7 ? plans[0] : good[Math.floor(rnd(s) * good.length)];
  const out = [];
  if (pick.p.x !== u.x || pick.p.y !== u.y) out.push({ type: 'move', x: pick.p.x, y: pick.p.y });
  out.push(pick.cmd);
  return out;
}

// After a win: share out experience. Returns lines to show.
export const TOP = 20; // as high as a level goes for now
export function rewards(s, team, by = 'a') {
  const out = [];
  const gain = s.beaten.reduce((n, b) => n + 6 + b.level * 3 + (KIN[b.kind].big || KIN[b.kind].tall || b.wired ? 20 : 0), 0);
  const fought = new Set(s.units.filter(u => u.owner === by).map(u => u.slot));
  team.forEach((m, i) => {
    if (m.hp <= 0) return;
    const g = fought.has(i) ? gain : Math.round(gain / 2);
    m.xp += g;
    let ups = 0;
    while (m.xp >= xpFor(m.level) && m.level < TOP) {
      const before = statsOf(m).hp;
      m.xp -= xpFor(m.level); m.level++; ups++;
      m.hp += statsOf(m).hp - before;
    }
    out.push({ i, gain: g, ups, level: m.level });
  });
  return out;
}
// After a saved copy is loaded: a team member and its piece on the board must be the same thing again.
export function relink(s) { for (const u of s.units) if (u.side === 'ally' && u.slot >= 0) u.mon = s.teams[u.owner][u.slot]; return s; }
