// The rules of a fight. No drawing and no phone code in here: it takes a state and a command,
// changes the state, and answers with a list of events. Two phones running the same commands
// on the same state get the same fight, which is what co-op will need.
import { MOVES, KIN, FIELDS, elementEdge, statsOf, xpFor } from './data.js';

const GROUND = { g: 'grass', d: 'dirt', w: 'water', b: 'brush', t: 'tree', r: 'rock', p: 'plank' };
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

function rnd(s) { // small seeded generator kept in the state, so fights can be saved and replayed
  s.seed = (s.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function createBattle({ field, team, foes, seed = 1, wild = true, stones = 0, boss = false }) {
  const f = FIELDS[field];
  const tiles = f.rows.map(r => r.split(' ').map(c => ({ g: GROUND[c[0]], h: +c[1], fire: 0 })));
  const s = {
    field, w: tiles[0].length, hgt: tiles.length, tiles, units: [], seed: seed | 0, round: 1, order: [], turn: 0,
    moved: false, wild, boss, stones, over: null, need: null, caught: [], beaten: [], nextId: 1,
    // co-op: one team per player. The demo has one player, "p1".
    teams: { p1: team.map(m => ({ ...m })) },
  };
  const first = s.teams.p1.findIndex(m => m.hp > 0);
  addUnit(s, 'ally', 'p1', s.teams.p1[first], first, f.ally);
  foes.forEach((m, i) => addUnit(s, 'foe', null, { ...m }, -1, f.foes[i]));
  startRound(s);
  return s;
}
function addUnit(s, side, owner, mon, slot, [x, y]) {
  const u = { id: s.nextId++, side, owner, mon, slot, x, y, cd: [0, 0, 0, 0], burn: 0, soak: 0, root: 0, guard: false, mark: null };
  s.units.push(u);
  return u;
}
export const alive = u => u.mon.hp > 0 && !u.gone;
export const unitAt = (s, x, y) => s.units.find(u => alive(u) && u.x === x && u.y === y);
export const current = s => s.units.find(u => u.id === s.order[s.turn]);
export const inside = (s, x, y) => x >= 0 && y >= 0 && x < s.w && y < s.hgt;
const tileAt = (s, x, y) => s.tiles[y][x];
const solid = t => t.g === 'tree' || t.g === 'rock';
const flies = u => KIN[u.mon.kind].walk === 'fly';
export const movesOf = u => KIN[u.mon.kind].moves;

function startRound(s) {
  s.order = s.units.filter(alive).sort((a, b) => statsOf(b.mon).spd - statsOf(a.mon).spd || a.id - b.id).map(u => u.id);
  s.turn = 0; s.moved = false;
}

function stepCost(s, u, from, to) {
  const a = tileAt(s, from.x, from.y), b = tileAt(s, to.x, to.y), walk = KIN[u.mon.kind].walk;
  if (solid(b)) return Infinity;
  if (walk === 'fly') return 1;
  const up = b.h - a.h;
  if (up > (walk === 'climb' ? 9 : walk === 'hop' ? 2 : 1)) return Infinity;
  if (b.g === 'water' && walk !== 'swim') return 2;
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
  if (o.guard) { n *= 0.65; why.push('guard'); }
  return { n: Math.max(1, Math.round(n * roll)), why };
}
export const ready = (u, slot) => u.cd[slot] === 0;
export const bonkChance = o => { const r = o.mon.hp / statsOf(o.mon).hp; return r > 0.4 ? 0 : Math.min(0.95, 0.55 + (0.4 - r) * 1.25); };
export const bonkTargets = (s, u) => !s.wild || s.stones <= 0 ? [] :
  s.units.filter(o => alive(o) && o.side === 'foe' && dist(u, o) <= 4 && bonkChance(o) > 0);

function hurt(s, ev, o, n, src) {
  n = Math.min(n, o.mon.hp);
  o.mon.hp -= n;
  ev.push({ e: 'hurt', id: o.id, n, hp: o.mon.hp, ...src });
  if (o.mon.hp <= 0) {
    ev.push({ e: 'faint', id: o.id });
    o.mark = null;
    if (o.side === 'foe') { s.beaten.push({ kind: o.mon.kind, level: o.mon.level }); }
  }
}
function landOn(s, ev, u) { // what happens on arriving at a square
  const t = tileAt(s, u.x, u.y);
  if (flies(u)) return;
  if (t.fire > 0 && KIN[u.mon.kind].el !== 'ember') hurt(s, ev, u, 3, { by: 'fire' });
  if (t.g === 'water' || t.g === 'puddle') {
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
function strike(s, ev, u, slot, aim, cells) {
  const key = movesOf(u)[slot], m = MOVES[key], from = { x: u.x, y: u.y };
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
    if (!alive(o)) continue;
    if (m.status === 'burn' && KIN[o.mon.kind].el !== 'ember' && !['water', 'puddle'].includes(tileAt(s, o.x, o.y).g)) { o.burn = 2; ev.push({ e: 'status', id: o.id, k: 'burn' }); }
    if (m.status === 'soak') { o.soak = 2; o.burn = 0; ev.push({ e: 'status', id: o.id, k: 'soak' }); }
    if (m.status === 'root' && !KIN[o.mon.kind].heavy) { o.root = 1; ev.push({ e: 'status', id: o.id, k: 'root' }); }
    if (m.tire) { movesOf(o).forEach((k, i) => { if (MOVES[k].rest) o.cd[i] = Math.max(o.cd[i], 2); }); ev.push({ e: 'status', id: o.id, k: 'tire' }); }
    if (m.push && alive(o)) push(s, ev, m.shape === 'burst' ? aim : from, o, m.push);
  }
  if (m.drain && dealt && alive(u)) {
    const n = Math.min(Math.round(dealt * m.drain), statsOf(u.mon).hp - u.mon.hp);
    if (n > 0) { u.mon.hp += n; ev.push({ e: 'heal', id: u.id, n, hp: u.mon.hp }); }
  }
  if (m.tile) {
    const t = tileAt(s, aim.x, aim.y);
    if (m.tile === 'fire' && t.g !== 'water' && t.g !== 'puddle') { t.fire = 2; if (t.g === 'brush') t.g = 'grass'; ev.push({ e: 'tile', x: aim.x, y: aim.y }); }
    if (m.tile === 'puddle') { t.fire = 0; if (t.g === 'grass' || t.g === 'dirt') t.g = 'puddle'; ev.push({ e: 'tile', x: aim.x, y: aim.y }); }
    if (m.tile === 'brush' && (t.g === 'grass' || t.g === 'dirt')) { t.g = 'brush'; t.fire = 0; ev.push({ e: 'tile', x: aim.x, y: aim.y }); }
  }
  return hits;
}
function checkOver(s, ev) {
  if (s.over) return true;
  const foes = s.units.some(u => u.side === 'foe' && alive(u));
  const allies = s.units.some(u => u.side === 'ally' && alive(u));
  if (!foes) { s.over = 'win'; }
  else if (!allies) {
    const u = [...s.units].reverse().find(x => x.side === 'ally');
    if (s.teams.p1.some(m => m.hp > 0)) { s.need = { owner: 'p1', x: u.x, y: u.y }; ev.push({ e: 'need' }); return true; }
    s.over = 'lose';
  }
  if (s.over) ev.push({ e: 'over', result: s.over });
  return !!s.over;
}
function endTurn(s, ev) {
  const u = current(s);
  if (u && alive(u)) {
    if (u.burn > 0) { u.burn--; hurt(s, ev, u, 3, { by: 'burn' }); }
    if (alive(u) && tileAt(s, u.x, u.y).fire > 0 && !flies(u) && KIN[u.mon.kind].el !== 'ember' && !u.justFire) hurt(s, ev, u, 3, { by: 'fire' });
    if (u.soak > 0) u.soak--;
    if (u.root > 0) u.root--;
  }
  if (u) u.justFire = false;
  if (checkOver(s, ev)) return;
  nextTurn(s, ev);
}
function nextTurn(s, ev) {
  do {
    s.turn++;
    if (s.turn >= s.order.length) {
      s.round++;
      for (const row of s.tiles) for (const t of row) if (t.fire > 0) t.fire--;
      startRound(s);
      ev.push({ e: 'round', n: s.round });
      break;
    }
  } while (!current(s) || !alive(current(s)));
  beginTurn(s, ev);
}
function beginTurn(s, ev) {
  const u = current(s);
  s.moved = false; u.guard = false;
  u.cd = u.cd.map(c => Math.max(0, c - 1));
  ev.push({ e: 'turn', id: u.id });
  if (u.mark) {
    const { slot, aim, cells } = u.mark; u.mark = null;
    ev.push({ e: 'attack', id: u.id, slot, aim, cells, landed: true });
    const hits = strike(s, ev, u, slot, aim, cells);
    if (!hits) ev.push({ e: 'miss', x: aim.x, y: aim.y });
    checkOver(s, ev);
  }
}
// Commands: move {x,y} | attack {slot,x,y} | bonk {id} | swap {slot} | guard {}
export function apply(s, cmd) {
  const ev = [];
  if (s.over) return ev;
  if (s.need) {
    if (cmd.type !== 'swap') return ev;
    const m = s.teams.p1[cmd.slot];
    if (!m || m.hp <= 0) return ev;
    const u = addUnit(s, 'ally', 'p1', m, cmd.slot, [s.need.x, s.need.y]);
    s.need = null;
    ev.push({ e: 'enter', id: u.id });
    nextTurn(s, ev);
    return ev;
  }
  const u = current(s);
  if (cmd.type === 'move') {
    if (s.moved) return ev;
    const n = reachable(s, u).find(r => r.x === cmd.x && r.y === cmd.y);
    if (!n || !n.path.length) return ev;
    const from = { x: u.x, y: u.y };
    u.x = n.x; u.y = n.y; s.moved = true;
    ev.push({ e: 'move', id: u.id, from, path: n.path });
    if (tileAt(s, u.x, u.y).fire > 0) u.justFire = true;
    landOn(s, ev, u);
    if (!alive(u)) { if (!checkOver(s, ev)) nextTurn(s, ev); }
  } else if (cmd.type === 'attack') {
    const key = movesOf(u)[cmd.slot], m = MOVES[key];
    if (!m || !ready(u, cmd.slot) || !aims(s, u, cmd.slot).some(a => a.x === cmd.x && a.y === cmd.y)) return ev;
    const aim = { x: cmd.x, y: cmd.y }, cells = area(s, u, cmd.slot, aim);
    if (m.rest) u.cd[cmd.slot] = m.rest + 1;
    if (m.wind) { u.mark = { slot: cmd.slot, aim, cells }; ev.push({ e: 'windup', id: u.id, slot: cmd.slot, cells }); }
    else {
      ev.push({ e: 'attack', id: u.id, slot: cmd.slot, aim, cells });
      if (!strike(s, ev, u, cmd.slot, aim, cells) && !m.tile) ev.push({ e: 'miss', x: aim.x, y: aim.y });
    }
    endTurn(s, ev);
  } else if (cmd.type === 'bonk') {
    const o = bonkTargets(s, u).find(t => t.id === cmd.id);
    if (!o) return ev;
    s.stones--;
    const ok = rnd(s) < bonkChance(o);
    ev.push({ e: 'bonk', id: u.id, to: o.id, ok });
    if (ok) { o.gone = true; o.mark = null; s.caught.push({ ...o.mon }); s.beaten.push({ kind: o.mon.kind, level: o.mon.level }); }
    endTurn(s, ev);
  } else if (cmd.type === 'swap') {
    const m = s.teams.p1[cmd.slot];
    if (u.side !== 'ally' || !m || m.hp <= 0 || cmd.slot === u.slot) return ev;
    u.gone = true;
    const n = addUnit(s, 'ally', 'p1', m, cmd.slot, [u.x, u.y]);
    ev.push({ e: 'swap', out: u.id, id: n.id });
    s.order[s.turn] = n.id;
    endTurn(s, ev);
  } else if (cmd.type === 'guard') {
    u.guard = true;
    ev.push({ e: 'guard', id: u.id });
    endTurn(s, ev);
  }
  return ev;
}

// What a wild monster does. Medium: it picks a good plan, but not always the best one.
export function think(s) {
  const u = current(s), plans = [], foes = s.units.filter(o => alive(o) && o.side !== u.side);
  const best = KIN[u.mon.kind], spots = s.moved ? [{ x: u.x, y: u.y, path: [] }] : reachable(s, u);
  const likesFar = ['pinecrank', 'fogget'].includes(u.mon.kind), likesWater = best.walk === 'swim';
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
export function rewards(s, team) {
  const out = [];
  const gain = s.beaten.reduce((n, b) => n + 6 + b.level * 3 + (KIN[b.kind].big ? 20 : 0), 0);
  const fought = new Set(s.units.filter(u => u.side === 'ally').map(u => u.slot));
  team.forEach((m, i) => {
    if (m.hp <= 0) return;
    const g = fought.has(i) ? gain : Math.round(gain / 2);
    m.xp += g;
    let ups = 0;
    while (m.xp >= xpFor(m.level) && m.level < 12) {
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
