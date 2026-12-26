// Everything that opens over the game: the pack, the map, the shop, picking a stray, voting, trading and the end card.
import { text, textW, wrap, slab, box, bar, hpCol, sfx, music, clamp, CREAM, INK, GOLD, PAPER, DIM, icon } from './app.js';
import { kinSprite } from './kinart.js';
import { KIN, MOVES, ELEMENTS, ITEMS, GUYS, statsOf, xpFor, nameOf } from './data.js';
import { AREAS } from './areas.js';
import { person, PICK, CAST } from './people.js';
import { NOOR, PICKTEXT, CARD } from './words.js';
import { SPUD, CARD2 } from './words2.js';
import { T } from './ground.js';
import { makeCanvas } from './pix.js';
import { Trade, settleTrades, canOffer, soundMonster } from './trade.js';
import { lookOf, shown } from './walk.js';
import { glow } from './light.js';
import { cleanName } from './together.js';
import { openStranger } from './strangers.js';
import { TOP } from './battle.js';
import { canGrow, openGrow } from './grow.js';
import { openTalkLesson } from './talklesson.js';
import { CARD3, GROW } from './words3.js';
const dark = '#3a2a20', mid = '#8a6c4c', shade = (g, a, k = 0.62) => { g.fillStyle = `rgba(8,16,24,${k})`; g.fillRect(0, 0, a.W, a.H); };
const face = (g, m, x, y, w, h, o = {}) => { const k = KIN[m.kind], s = kinSprite(m.kind, { size: (k.big ? 0.4 : k.tall ? 0.42 : 0.62) * (o.size || 1), frame: o.frame || 0 }); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(s.img, Math.round(x + w / 2 - s.ax), Math.round(y + h - 2 - s.ay)); g.restore(); };
const label = (g, s, x, y, w, c, n = 2) => { const l = wrap(s, w).slice(0, n); l.forEach((q, i) => text(g, q, x, y + i * 10, c)); return l.length * 10; };

// --- the pack ---
export function openMenu(a, start = 'crew', o = {}) { // o: { pick, then } when a lesson opens it
  let tab = start, pick = o.pick || 0, t = 0, part = 0; const S = a.state, close = () => { a.over = null; }; a.store();
  a.over = { close, draw(g, dt) {
    t += dt; shade(g, a, 0.5); const w = a.W, x = 5, y = a.safeT + 5, h = a.H - a.safeB - y - 6; box(g, x, y, w - 10, h); const tabs = [['crew', 'Crew'], ['bag', 'Bag'], ['look', 'Look'], ['opts', 'More']], tw = Math.floor((w - 24 - 28) / 4);
    tabs.forEach(([k, l], i) => a.button('tab' + k, x + 6 + i * (tw + 2), y + 6, tw, 24, { label: l, color: tab === k ? 'teal' : 'cream' }, () => { tab = k; pick = 0; })); a.button('close', w - 37, y + 6, 26, 24, { icon: 'x', color: 'red' }, () => { sfx('back'); close(); });
    const X = x + 8, wi = w - 26; let Y0 = y + 36;
    if (!a.env.standalone && a.env.canFull && !a.env.isFull()) { a.button('fullbig', X, Y0, wi, 28, { label: 'Go full screen', icon: 'full', color: 'gold' }, () => a.env.toggleFull()); Y0 += 33; }
    else if (!a.env.standalone && a.env.ios && !a.env.canFull) { slab(g, X, Y0, wi, 30, '#dcc498', 2); wrap('For full screen: in Safari tap Share, then Add to Home Screen, and open it there.', wi - 12).slice(0, 2).forEach((l, i) => text(g, l, X + wi / 2, Y0 + 5 + i * 11, dark, { align: 0.5 })); Y0 += 35; }
    ({ crew, bag, look, opts })[tab](g, X, Y0, wi, y + h - 8);
    function crew(g, X, Y, W0, B) {
      const all = [...S.team, ...S.box]; if (!all.length) { label(g, 'Nobody yet. It\'s just you and the plant.', X, Y + 6, W0, dark); return; }
      const rh = 32, room = B - Y - 122, per = Math.max(3, Math.floor(room / (rh + 2))), page = Math.floor(pick / per); all.slice(page * per, page * per + per).forEach((m, j) => { const i = page * per + j, yy = Y + j * (rh + 2), sel = i === pick, max = statsOf(m).hp; slab(g, X, yy, W0, rh, sel ? '#c8894a' : '#dcc498', 2); slab(g, X + 1, yy + 1, W0 - 2, rh - 2, sel ? '#ffedc0' : '#efdcb4', 2); face(g, m, X + 2, yy + 1, 42, rh - 2, { frame: sel ? Math.floor(t * 7) % 8 : 0 }); text(g, nameOf(m), X + 48, yy + 5, dark); text(g, 'Lv ' + m.level, X + W0 - 6, yy + 5, mid, { align: 1 }); bar(g, X + 49, yy + 17, W0 - 100, 4, m.hp / max, hpCol(m.hp / max)); text(g, `${m.hp}/${max}`, X + W0 - 6, yy + 15, dark, { align: 1 }); const ripe = canGrow(m); text(g, ripe ? GROW.row : i === 0 ? 'goes first' : i >= S.team.length ? 'on the couch' : '', X + 48, yy + 23, ripe ? '#b8581c' : i ? mid : '#2f7a4c'); a.area('row' + i, X, yy, W0, rh, () => { pick = i; sfx('tap'); }); });
      if (all.length > per) a.button('more', X + W0 - 50, B - 124, 50, 14, { label: `${page + 1}/${Math.ceil(all.length / per)}`, color: 'cream' }, () => { pick = ((page + 1) * per) % all.length < all.length && (page + 1) * per < all.length ? (page + 1) * per : 0; });
      const m = all[pick] || all[0], d = KIN[m.kind], el = ELEMENTS[d.el]; const ripe = canGrow(m) && a.tale.S.tips.grow; let yy = B - (ripe ? 111 : 106); g.fillStyle = '#cfae7c'; g.fillRect(X, yy - 4, W0, 1); icon(g, d.el, X, yy, el.dark); text(g, `${el.name}. ${d.way}.`, X + 13, yy + 1, dark); yy += 12; for (const k of d.moves) { icon(g, MOVES[k].el, X, yy - 1, ELEMENTS[MOVES[k].el].dark); text(g, MOVES[k].name, X + 13, yy, dark); text(g, `${MOVES[k].pow} power`, X + W0, yy, mid, { align: 1 }); yy += 11; } if (!ripe) text(g, m.level < TOP ? `Next level in ${xpFor(m.level) - m.xp} experience` : 'As good as it gets, for now', X, yy + 1, mid);
      if (ripe) { const pop = o.then ? Math.round(Math.sin(t * 6)) : 0; a.button('change', X - pop, yy + 1 - pop, W0 + pop * 2, 18 + pop * 2, { label: `Change ${nameOf(m)}`, color: 'gold', main: 1 }, () => openGrow(a, m, o.then)); }
      const live = a.tale.room && a.together.here && !o.then, n = live ? 3 : 2, bw = Math.floor((W0 - 4 * (n - 1)) / n), by = B - 26, boxed = pick >= S.team.length;
      a.button('lead', X, by, bw, 24, { label: boxed ? 'Bring along' : 'Go first', color: 'teal', off: pick === 0, why: `${nameOf(m)} already goes first` }, () => { if (boxed) { const b = S.box.splice(pick - S.team.length, 1)[0]; if (S.team.length >= 3) S.box.push(S.team.pop()); S.team.push(b); pick = S.team.length - 1; } else { S.team.unshift(S.team.splice(pick, 1)[0]); pick = 0; } a.scenes.field.pal = null; });
      a.button('snack', X + bw + 4, by, bw, 24, { label: `Burrito ${S.items.burrito}`, color: 'cream', off: !S.items.burrito || m.hp >= statsOf(m).hp, why: S.items.burrito ? 'Not hungry' : 'You\'re out of burritos' }, () => { S.items.burrito--; m.hp = Math.min(statsOf(m).hp, m.hp + Math.round(statsOf(m).hp * 0.6)); sfx('eat'); });
      if (live) a.button('trade', X + (bw + 4) * 2, by, bw, 24, { label: 'Trade', color: 'plum' }, () => openTrade(a));
    }
    function bag(g, X, Y, W0, B) {
      text(g, `$${S.money}`, X, Y, '#2f7a4c', { size: 2 }); text(g, `${S.stones} rock${S.stones === 1 ? '' : 's'} for throwing`, X + W0, Y + 4, mid, { align: 1 }); let yy = Y + 24;
      for (const [k, d] of Object.entries(ITEMS)) { slab(g, X, yy, W0, 36, '#dcc498', 2); slab(g, X + 1, yy + 1, W0 - 2, 34, '#efdcb4', 2); thing(g, k, X + 18, yy + 18); text(g, d.name, X + 38, yy + 7, dark); text(g, 'x' + S.items[k], X + W0 - 8, yy + 7, dark, { align: 1 }); text(g, d.text, X + 38, yy + 20, mid); yy += 39; }
      yy += 4; label(g, 'Use them in a fight, or feed a burrito to someone in Crew. Find more around town, win them, or buy them.', X, yy, W0, mid, 4);
      const seen = Object.keys(S.seen).filter(k => KIN[k]); yy = B - 58; text(g, `Met so far: ${seen.length}`, X, yy, dark); seen.slice(0, 9).forEach((k, i) => face(g, { kind: k }, X + i * 21, yy + 12, 24, 30, { size: 0.62 }));
    }
    function look(g, X, Y, W0, B) { outfit(a, g, X, Y, W0, B, S, t, () => { a.env.keepMe?.(); a.together?.hello(); }); }
    function opts(g, X, Y, W0, B) {
      const c = [['snd', a.set.mute ? 'Sound is off' : 'Sound is on', () => a.setOpt('mute', !a.set.mute)], ['ren', `Name: ${S.name || 'none'}`, () => a.env.ask({ title: 'What do they call you?', hint: 'Your friend sees this name', value: S.name, max: 12, ok: v => { const n = cleanName(v); if (!n) return false; S.name = n; a.env.keepMe?.(); a.together?.hello(); a.store(); return true; } })], ['save', 'Save now', () => a.store(false)], ...(a.env.canFull && !a.env.standalone ? [['fs', a.env.isFull() ? 'Leave full screen' : 'Go full screen', () => a.env.toggleFull()]] : []), ...(a.voice?.net?.full && a.together.voiceOK ? [['talk', 'How to talk', () => { close(); openTalkLesson(a); }]] : []), ...(a.together?.pub && a.together.net.full ? [['them', `About ${a.together.name}`, () => { close(); openStranger(a); }]] : []), ['home', 'Front page', () => { a.store(); close(); a.go('start', null, 'dark'); }]];
      c.forEach(([id, l, f], i) => a.button('o' + id, X, Y + i * 31, W0, 27, { label: l, color: i === 4 || id === 'home' ? 'slate' : 'cream' }, f)); let yy = Y + c.length * 31 + 6; text(g, 'What beats what', X, yy, dark); yy += 12;
      const E = Object.entries(ELEMENTS).filter(([k]) => k !== 'plain'); E.forEach(([k, e], i) => { const cx = X + (i % 2) * (W0 / 2), cy = yy + (i >> 1) * 12; if (cy > B - 9) return; icon(g, k, cx, cy - 1, e.dark); text(g, e.name, cx + 12, cy, dark); e.beats.forEach((q, j) => icon(g, q, cx + 58 + j * 13, cy - 1, ELEMENTS[q].dark)); });
    }
  } };
}
export function thing(g, k, x, y) { // a little picture of an item
  const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x + a), Math.round(y + b), w, h); };
  if (k === 'burrito') { R('#4a3020', -11, -6, 22, 12); R('#c8ccd4', -10, -5, 12, 10); R('#eef0f4', -10, -5, 12, 2); R('#9aa0ac', -6, -2, 1, 7); R('#9aa0ac', -1, -4, 1, 8); R('#e8c48c', 2, -5, 8, 10); R('#f8e0b0', 2, -5, 8, 2); R('#6a8a34', 8, -2, 2, 2); R('#a84028', 8, 1, 2, 2); }
  if (k === 'spud') { R('#4a2c14', -10, -4, 20, 11); R('#a8683a', -9, -3, 18, 9); R('#c88a50', -9, -3, 18, 3); R('#fbe6a8', -6, -6, 12, 6); R('#f8c840', -5, -7, 9, 3); R('#5cb044', -2, -9, 2, 3); R('#c8402c', 3, -8, 3, 2); R('#ffffff', -4, -5, 4, 2); }
  if (k === 'coffee') { R('#3a2a20', -7, -10, 14, 20); R('#eee6d6', -6, -7, 12, 16); R('#ffffff', -6, -7, 3, 16); R('#7a4a2c', -6, -2, 12, 6); R('#c8a06c', -4, 0, 8, 2); R('#4a3428', -7, -9, 14, 3); R('#8a6a54', -7, -9, 14, 1); }
  if (k === 'tape') { for (let j = -9; j <= 9; j++) { const w = Math.round(Math.sqrt(81 - j * j)); R('#3a3e48', -w - 1, j, w * 2 + 2, 1); } for (let j = -8; j <= 8; j++) { const w = Math.round(Math.sqrt(64 - j * j)); R(j < -2 ? '#c4cad4' : '#98a0ac', -w, j, w * 2, 1); } for (let j = -4; j <= 4; j++) { const w = Math.round(Math.sqrt(16 - j * j)); R('#7a5a34', -w - 1, j, w * 2 + 2, 1); R('#efdcb4', -w + 1, j, Math.max(0, w * 2 - 2), 1); } R('#98a0ac', 5, 6, 8, 3); }
}
const NICE = { none: 'None', hs: 'Hair', robe: 'Bathrobe', tiedye: 'Tie-dye', thin: 'Comb-over', tail: 'Ponytail', band: 'Headband', cone: 'Traffic cone' }, nice = s => NICE[s] || s[0].toUpperCase() + s.slice(1);
export function outfit(a, g, X, Y, W0, B, P, t, changed) { // P holds coat and look. Used here and on the front page
  const L = P.look ||= {}, me = lookOf(P), rows = [['coat', 'Jacket', PICK.coat, P.coat || 'yellow', v => { P.coat = v; }], ['hood', 'Hood', [0, 1], L.hood || 0, v => { L.hood = v; }], ['hs', 'Hair', PICK.hs, L.hs || 'short', v => { L.hs = v; }], ['hair', 'Hair color', PICK.hair, L.hair || 'brown', v => { L.hair = v; }], ['skin', 'Skin', PICK.skin, L.skin ?? 0, v => { L.skin = v; }], ['hatk', 'Hat', PICK.hatk, L.hatk || 'none', v => { L.hatk = v; L.hat ||= 'red'; }], ['face', 'Face', [0, 1, 2, 3, 4, 5], (L.beard ? 1 : 0) + (L.mus ? 2 : 0) || (L.glasses ? 3 + L.glasses : 0) || 0, v => { L.beard = v === 1 || v === 3 ? 1 : 0; L.mus = v === 2 || v === 3 ? 1 : 0; L.glasses = v === 4 ? 1 : v === 5 ? 2 : 0; }]];
  const top = 62; slab(g, X, Y, W0, top, '#4a6a5c', 2); g.fillStyle = '#5c8070'; g.fillRect(X + 2, Y + top - 14, W0 - 4, 12); ['down', 'left', 'up'].forEach((d, i) => { const s = person(me, d, i === 1 ? Math.floor(t * 6) % 4 : 0), k = i ? 1 : 1; g.drawImage(s.img, Math.round(X + W0 * (0.25 + i * 0.25) - s.ax * k), Math.round(Y + top - 6 - s.ay)); });
  const rh = Math.min(26, Math.floor((B - Y - top - 6) / rows.length)); rows.forEach(([id, name, list, v, set], i) => { const y = Y + top + 5 + i * rh, at = Math.max(0, list.indexOf(v)), go = d => { set(list[(at + d + list.length) % list.length]); changed(); }; const lab = id === 'hood' ? (v ? 'Up' : 'Down') : id === 'skin' ? `${at + 1} of ${list.length}` : id === 'face' ? ['Clean', 'Beard', 'Moustache', 'The works', 'Glasses', 'Shades'][at] : nice(String(list[at])); a.button('l' + id, X, y, 26, rh - 3, { label: '-', color: 'slate' }, () => go(-1)); a.button('r' + id, X + W0 - 26, y, 26, rh - 3, { label: '+', color: 'slate' }, () => go(1)); text(g, `${name}: ${lab}`, X + W0 / 2, y + (rh - 3) / 2 - 4, dark, { align: 0.5 }); });
}

// --- the map ---
const maps = new Map();
export function openMap(a) {
  let t = 0; const S = a.state, A = AREAS[S.area], close = () => { a.over = null; };
  a.over = { close, draw(g, dt) {
    t += dt; shade(g, a, 0.6); const w = a.W, x = 5, y = a.safeT + 8, mw = w - 34, k = mw / (A.w * T), mh = Math.round(A.h * T * k), h = Math.min(a.H - a.safeB - y - 8, mh + 190); box(g, x, y, w - 10, h); text(g, A.name, x + 12, y + 10, dark, { size: 2 }); a.button('close', w - 37, y + 6, 26, 24, { icon: 'x', color: 'red' }, () => { sfx('back'); close(); });
    const mapKey = A.id + a.tale.done('lights') + a.tale.done('bridge') + a.tale.done('isle');
    if (!maps.has(mapKey)) { const c = makeCanvas(mw, mh), q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.fillStyle = '#2f7d98'; q.fillRect(0, 0, mw, mh); for (let j = 0; j < A.h * T; j += 96) for (let i = 0; i < A.w * T; i += 96) q.drawImage(A.paint(i, j, 96, 96), i * k, j * k, 96 * k + 1, 96 * k + 1); for (const o of A.things) if (o.solid && shown(o, z => a.tale.done(z))) q.drawImage(o.s.img, (o.x - o.s.ax) * k, (o.y - o.s.ay) * k, o.s.w * k, o.s.h * k); maps.set(mapKey, c); }
    const mx = x + 12, my = y + 34; g.fillStyle = INK; g.fillRect(mx - 1, my - 1, mw + 2, mh + 2); g.drawImage(maps.get(mapKey), mx, my); const dot = (px, py, c, big) => { const X = Math.round(mx + px * k), Y = Math.round(my + py * k), r = big ? 3 : 2; g.fillStyle = INK; g.fillRect(X - r - 1, Y - r - 1, r * 2 + 3, r * 2 + 3); g.fillStyle = c; g.fillRect(X - r, Y - r, r * 2 + 1, r * 2 + 1); };
    const PL = { block: [['stop', '#4fb8e0', 'Bus stop'], ['store', '#e8b23a', 'Snacks']], strip: [['stop', '#4fb8e0', 'Bus stop'], ['truck', '#e8b23a', 'Potatoes'], ['bardoor', '#ec78b0', 'Bar']], landing: [['stop', '#4fb8e0', 'Bus stop'], ['boatdoor', '#e8b23a', 'Merle'], ['winch', '#ec78b0', 'Bridge']] }[A.id] || []; PL.forEach(([s, c]) => dot(...A.spots[s], c)); const T2 = a.together, p = a.tale.room && T2.visible(); if (p) dot(p.x, p.y, '#5cd0b4', 1); if (Math.sin(t * 6) > -0.4) dot(S.x, S.y, '#ffffff', 1);
    let yy = my + mh + 8; const key = (c, s, X) => { g.fillStyle = INK; g.fillRect(X, yy, 7, 7); g.fillStyle = c; g.fillRect(X + 1, yy + 1, 5, 5); text(g, s, X + 11, yy, dark); }; key('#ffffff', 'You', mx); { let X = mx + 34; PL.forEach(([, c, s]) => { key(c, s, X); X += textW(s) + 17; }); } yy += 14; label(g, a.tale.goal() || '', mx, yy, mw, '#8a3a4c'); yy += 16;
    if (a.tale.room) { text(g, T2.here ? `${T2.name} is ${T2.area === S.area ? 'right here' : { flat: 'at home', block: 'on the block', strip: 'on Blister Street', bar: 'at the bar', cellar: 'in the cellar', landing: 'by the river', boathouse: 'in the boathouse', isle: 'on the island' }[T2.area] || 'around'}${T2.mode === '!' ? ', in a fight' : ''}` : `${T2.name} isn't on right now`, mx, yy, dark); yy += 14; if (T2.canGo() && T2.mode !== '!') a.button('goto', mx, yy, mw, 28, { label: `Go to ${T2.name}`, color: 'gold', main: 1 }, () => T2.go(T2.o.free)); }
  } };
}

// --- the corner store ---
export function openShop(a, who = 'noor') { // Noor's Snacks, or the potato truck
  const N = who === 'pilar' ? SPUD : NOOR, sells = who === 'pilar' ? ['spud', 'coffee', 'tape'] : ['burrito', 'coffee', 'tape'], hers = who === 'pilar' ? 'Pilar' : 'Noor';
  let t = 0, line = N.hi[(a.state.visits = (a.state.visits || 0) + 1) === 1 ? 0 : 1 + (a.state.visits % 2)]; const S = a.state, close = () => { a.over = null; a.store(); a.tell(N.bye[S.visits % 2], 2.6); };
  a.over = { close, draw(g, dt) {
    t += dt; shade(g, a, 0.55); const w = a.W, x = 5, y = a.safeT + 8, h = Math.min(a.H - a.safeB - y - 8, 330); box(g, x, y, w - 10, h); const s = person(CAST[who], 'down', 0); slab(g, x + 10, y + 12, 48, 50, '#2f939a', 2); g.save(); g.beginPath(); g.rect(x + 11, y + 13, 46, 48); g.clip(); g.drawImage(s.img, x + 34 - s.ax, y + 62 - s.ay); g.restore(); text(g, hers, x + 66, y + 13, '#1f6a74'); label(g, line, x + 66, y + 25, w - 90, dark, 4); a.button('close', w - 37, y + h - 34, 26, 26, { icon: 'x', color: 'red' }, () => { sfx('back'); close(); }); text(g, `You have $${S.money}`, x + 12, y + h - 26, '#2f7a4c');
    const buy = (k, cost, n, give) => () => { if (S.money < cost) { sfx('no'); line = N.poor; return; } if (n >= 9) { sfx('no'); line = N.full; return; } S.money -= cost; give(); sfx('cash'); line = { burrito: 'Bold.', coffee: 'It was hot once.', tape: 'What did you break?', spud: 'Two hands. Respect it.', rock: 'You know those are free outside, right?' }[k]; };
    const rows = [...sells.map(k => [k, ITEMS[k]]).map(([k, d]) => [k, d.name, d.text, d.cost, S.items[k], () => { S.items[k]++; }]), ['rock', 'A bag of rocks', 'Three. For bonking.', 4, S.stones, () => { S.stones += 3; }]]; rows.forEach(([k, n, d, c, have, give], i) => { const yy = y + 72 + i * 48; if (yy + 44 > y + h - 34) return; slab(g, x + 8, yy, w - 26, 44, '#dcc498', 2); slab(g, x + 9, yy + 1, w - 28, 42, '#efdcb4', 2); if (k === 'rock') { icon(g, 'stone', x + 20, yy + 16, '#7a6a5a'); icon(g, 'stone', x + 27, yy + 21, '#5e4f4c'); } else thing(g, k, x + 27, yy + 22); text(g, n, x + 48, yy + 6, dark); label(g, d, x + 48, yy + 18, w - 120, mid); a.button('buy' + k, w - 62, yy + 9, 40, 26, { label: '$' + c, color: S.money >= c ? 'gold' : 'cream' }, buy(k, c, have, give)); text(g, 'x' + have, w - 68, yy + 6, mid, { align: 1 }); });
  } };
}

// --- picking a stray ---
export function openPick(a, done) {
  let i = 0, t = 0; const K = ['kindlaze', 'penillon'];
  a.over = { close() {}, draw(g, dt) {
    t += dt; shade(g, a, 0.86); const w = a.W, k = K[i], d = KIN[k], el = ELEMENTS[d.el], y = a.safeT + 12; text(g, PICKTEXT.ask, w / 2, y, CREAM, { align: 0.5, size: 2, outline: INK }); const cy = y + 24, ph = 92; slab(g, 8, cy, w - 16, ph, INK); slab(g, 9, cy + 1, w - 18, ph - 2, '#3a3040'); glow(g, w / 2, cy + 50, 60, 0.9);
    K.forEach((q, j) => { const on = j === i, x = w / 2 + (j ? 44 : -44), s = kinSprite(q, { size: on ? 1.3 : 0.9, frame: Math.floor(t * (on ? 9 : 5) + j * 3) % 8, flip: !j, blink: (t + j) % 3.3 < 0.13 }); g.globalAlpha = on ? 1 : 0.5; g.drawImage(s.img, Math.round(x - s.ax), Math.round(cy + ph - 12 - s.ay)); g.globalAlpha = 1; a.area('tap' + j, 8 + j * (w / 2 - 8), cy, w / 2 - 8, ph, () => { i = j; sfx('tap'); }); });
    let Y = cy + ph + 8; icon(g, d.el, 14, Y + 3, el.col); text(g, d.name, 28, Y, CREAM, { size: 2, shadow: INK }); text(g, el.name, w - 14, Y + 4, el.col, { align: 1 }); Y += 22; for (const l of PICKTEXT[k]) Y += label(g, l, 14, Y, w - 28, '#e4dce8') + 2; Y += 3; text(g, d.way + '.', 14, Y, GOLD); Y += 14; for (const key of d.moves) { const m = MOVES[key]; if (Y > a.H - a.safeB - 92) break; icon(g, m.el, 14, Y - 1, ELEMENTS[m.el].col); text(g, m.name, 27, Y, CREAM); Y += 12; }
    const by = a.H - a.safeB - 78, bw = Math.floor((w - 22) / 2); K.forEach((q, j) => a.button('st' + j, 8 + j * (bw + 6), by, bw, 30, { label: KIN[q].name, color: j === i ? KIN[q].el : 'slate' }, () => { i = j; })); a.button('stgo', 8, by + 36, w - 16, 36, { label: `Come here, ${d.name}`, color: 'gold', main: 1 }, () => done(k));
  } };
}
export function openVote(a, q, opts, done) {
  let at = -1;
  const key = k => { // arrows pick one, Enter takes it. Enter alone does nothing, so racing through the talk before can't vote for you
    const n = opts.length, d = k === 'ArrowUp' || k === 'w' ? -1 : k === 'ArrowDown' || k === 's' ? 1 : 0;
    if (d) { at = at < 0 ? (d > 0 ? 0 : n - 1) : (at + d + n) % n; sfx('tap'); return true; }
    if (k !== 'Enter' && k !== ' ' && k !== 'e') return false;
    if (at >= 0) a.press('vote' + at);
    return true;
  };
  a.over = { close() {}, key, draw(g) { shade(g, a, 0.55); const w = a.W, y = a.viewH - 60, two = a.tale.full; box(g, 6, y, w - 12, 50); label(g, q, 18, y + 10, w - 36, dark); if (two) text(g, 'You both vote. A tie is a coin flip.', 18, y + 32, mid); a.panel(); opts.forEach((o, i) => a.button('vote' + i, 16, a.viewH + 18 + i * 42, w - 32, 36, { label: o, color: i ? 'slate' : 'gold', main: !i, sel: at === i, key: String(i + 1) }, () => done(i))); } };
}

// --- trading: each puts one on the table, both say yes, and the swap happens on both phones or not at all ---
export async function openTrade(a, asked) {
  const S = a.state, T2 = a.together, N = T2.net; let busy = false, t = 0, over = false; for (const m of [...S.team, ...S.box]) m.id ||= Math.random().toString(36).slice(2, 10);
  a.over = { quiet: 1, close: () => { a.over = null; }, draw: g => { shade(g, a, 0.6); text(g, 'Clearing the table...', a.W / 2, a.viewH / 2, CREAM, { align: 0.5 }); } }; const wait = a.over;
  let id = 0; try { const all = (await N.fb.get(N.room('trade'))).val() || {}; settleTrades(S, all, N.slot); while (all['x' + id]?.done) id++; } catch { a.over = null; return a.tell('No signal. Try again.'); } if (a.over !== wait) return;
  const tr = new Trade(N, 'x' + id, v => { if (v?.done && !over) { over = true; const n = settleTrades(S, { [tr.id]: v }, N.slot); if (n) { sfx('catch'); const it = JSON.parse(v.offer[N.other]); S.seen[it.kind] = S.caught[it.kind] = 1; a.scenes.field.pal = null; a.store(); } end(n ? 'Deal! Be nice to each other.' : 'Traded'); } });
  const end = msg => { tr.close(); a.over = null; if (msg) a.tell(msg, 3); }, all = () => [...S.team, ...S.box]; tr.listen(); if (!asked) N.ask('trade', 'wants to trade');
  a.over = { close: () => { tr.cancel().catch(() => {}); end(); }, draw(g, dt) {
    t += dt; shade(g, a, 0.6); const w = a.W, x = 5, y = a.safeT + 8, h = a.H - a.safeB - y - 8, v = tr.v, off = q => soundMonster(v?.offer?.[q]), me = off(N.slot), it = off(N.other), yes = q => !!v && v.ok?.[q] === v.v; box(g, x, y, w - 10, h); text(g, 'Trade', x + 12, y + 10, dark, { size: 2 }); a.button('close', w - 37, y + 6, 26, 24, { icon: 'x', color: 'red' }, () => { sfx('back'); a.over.close(); });
    const bw = Math.floor((w - 34) / 2), ch = Math.max(84, Math.min(130, h - 36 - 100 - 56)); [[me, 'You give', yes(N.slot)], [it, `${T2.name} gives`, yes(N.other)]].forEach(([m, l, ok], i) => { const X = x + 10 + i * (bw + 4), Y = y + 36; slab(g, X, Y, bw, ch, ok ? '#5c9a5c' : '#dcc498', 2); slab(g, X + 1, Y + 1, bw - 2, ch - 2, '#efdcb4', 2); if (ok) slab(g, X + 2, Y + 2, bw - 4, ch - 4, '#d8eec0', 2); text(g, l, X + bw / 2, Y + 5, mid, { align: 0.5 }); if (m) { face(g, m, X + 4, Y + 14, bw - 8, ch - 42, { frame: Math.floor(t * 6) % 8, size: 1.7 }); text(g, nameOf(m), X + bw / 2, Y + ch - 24, dark, { align: 0.5 }); text(g, `Lv ${m.level}${ok ? ', deal!' : ''}`, X + bw / 2, Y + ch - 13, ok ? '#2f7a4c' : mid, { align: 0.5 }); } else text(g, i ? 'thinking...' : 'pick below', X + bw / 2, Y + ch / 2 - 4, mid, { align: 0.5 }); });
    const L = all(); L.slice(0, 6).forEach((m, i) => { const X = x + 10 + (i % 3) * Math.floor((w - 30) / 3), Y = y + 44 + ch + (i / 3 | 0) * 48, cw = Math.floor((w - 36) / 3); a.button('of' + i, X, Y, cw, 44, { label: '', color: 'cream', sel: me?.id === m.id, off: !canOffer(S, m.id), why: 'You need at least one' }, async () => { if (busy) return; busy = true; try { await tr.offer(m); } catch { a.tell('No signal'); } busy = false; }); face(g, m, X + 3, Y + 2, cw - 6, 32); text(g, 'Lv ' + m.level, X + cw / 2, Y + 33, dark, { align: 0.5 }); });
    a.button('yes', x + 10, y + h - 44, w - 30, 34, { label: yes(N.slot) ? `Waiting for ${T2.name}` : 'Shake on it', color: me && it ? 'gold' : 'slate', off: !me || !it || yes(N.slot), why: 'You both put one down first', main: 1 }, async () => { if (busy) return; busy = true; try { await tr.yes(v.v); } catch { a.tell('No signal'); } busy = false; });
  } };
}

// --- the end of the chapter ---
export function openCard(a, n = 1) {
  const C = [CARD, CARD2, CARD3][n - 1]; let t = 0; if (n > 1) music('canoe'); const S = a.state, close = () => { a.over = null; a.store(); if (n > 1) music(AREAS[S.area].song); };
  a.over = { close, draw(g, dt) {
    t += dt; shade(g, a, Math.min(0.88, t)); if (t < 0.6) return; const w = a.W, y = a.safeT + Math.round(a.H * 0.14); text(g, C.title, w / 2, y, '#f0c878', { align: 0.5 }); text(g, C.sub, w / 2, y + 14, CREAM, { align: 0.5, size: 4, outline: '#5a2030' }); g.fillStyle = '#8a3a4c'; g.fillRect(w / 2 - 50, y + 52, 100, 1);
    const R = [['Time awake', `${Math.floor(S.time / 60)} min`], ['Fights', S.fights], ['In your crew', S.team.length + S.box.length], ['Cash on hand', '$' + S.money], n === 3 ? ['Machines down', a.tale.river.machines] : n === 2 ? ['The tab', 'torn up'] : ['Rent', 'square, sort of']]; R.forEach(([k, v], i) => { if (t < 1 + i * 0.35) return; text(g, k, w / 2 - 74, y + 66 + i * 15, DIM); text(g, String(v), w / 2 + 74, y + 66 + i * 15, CREAM, { align: 1 }); }); S.team.forEach((m, i) => { const s = kinSprite(m.kind, { size: 0.9, frame: Math.floor(t * 7 + i * 3) % 8 }); g.drawImage(s.img, Math.round(w / 2 + (i - (S.team.length - 1) / 2) * 56 - s.ax), Math.round(y + 200 - s.ay)); });
    if (t > 3) { label(g, C.next, w / 2 - textW(C.next) / 2, y + 216, w, GOLD); a.button('ok', 30, a.H - a.safeB - 62, w - 60, 36, { label: 'Keep wandering', color: 'gold', main: 1 }, close); }
  } };
}
