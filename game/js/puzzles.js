// Chapter two's things to figure out: the string of lights, the breaker box, the jukebox song, darts and the singing contest.
import { text, textW, wrap, slab, box, bar, sfx, music, clamp, hash, CREAM, INK, GOLD, DIM, PAPER } from './app.js';
import { glow } from './light.js';
import { tone } from './audio.js';
import { AREAS } from './areas.js';
import { nameOf } from './data.js';
import { SWITCH, LIGHTS, SONG, POLE, DARTS, SING, CLUES, GIVE } from './words2.js';
const dark = '#3a2a20', mid = '#8a6c4c', shade = (g, a, k = 0.6) => { g.fillStyle = `rgba(8,16,24,${k})`; g.fillRect(0, 0, a.W, a.H); };
const inZ = (z, p) => !!p && p.x > z[0] && p.x < z[0] + z[2] && p.y > z[1] && p.y < z[1] + z[3];
const pickOf = l => l[Math.floor(Math.random() * l.length)];
const frame = (a, g, h, title, sub, close) => { const x = 5, w = a.W - 10, y = Math.max(a.safeT + 5, Math.round((a.H - a.safeB - h) / 2)); shade(g, a); box(g, x, y, w, h); text(g, title, x + 10, y + 10, dark, { size: 2 }); if (sub) wrap(sub, w - 24 - (sub.length > 60 ? 0 : 26)).slice(0, 3).forEach((l, i) => text(g, l, x + 10, y + 30 + i * 11, mid)); a.button('close', x + w - 32, y + 6, 26, 24, { icon: 'x', color: 'red' }, () => { sfx('back'); close(); }); return { x, y, w, h }; };

// --- Pilar's string of lights: two poles, and somebody has to stand still at both ---
export function poles(G, dt) {
  const a = G.app, T = a.tale, T2 = a.together, S = a.state, Z = AREAS.strip.zones; if (!T.done('tab') || !T.done('pals') || T.done('lights') || a.modal() || a.fade || T.busy) { G.hold = 0; return; }
  const at = inZ(Z.poleL, S) ? 'L' : inZ(Z.poleR, S) ? 'R' : ''; if (!at) { G.hold = 0; G.sent = 0; return; } const other = at === 'L' ? Z.poleR : Z.poleL, still = G.step === 0;
  if (T.full && T2.here) { const m = T2.area === 'strip' && !T2.mode && inZ(other, T2.p) && !T2.p.w; G.poleT = m ? POLE.both : POLE.one(T2.name); if (!m || !still) { G.hold = Math.max(0, (G.hold || 0) - dt * 2); return; } }
  else { const pal = S.team.find(q => q.hp > 0) || S.team[0]; if (!G.sent) { if (!still) return; G.sent = 2; return a.say('', [{ t: POLE.alone(nameOf(pal)), pick: [['Up you go', () => { G.sent = 1; sfx('item'); }], ['Not yet', null]] }]); } if (G.sent !== 1) return; G.poleT = POLE.both; if (!still) { G.hold = Math.max(0, (G.hold || 0) - dt * 2); return; } }
  const old = G.hold || 0; G.hold = old + dt; if (Math.floor(G.hold * 3) !== Math.floor(old * 3)) sfx('neon'); if (G.hold >= 3) { G.hold = 0; T.step('lights').then(ok => { if (ok) T.say(GIVE.pilar); }); }
}
function sign(g, a, words, foot = 0) { // a dark line of text at the bottom of the view, over nothing you need
  const L = wrap(words, a.W - 40), w = Math.max(...L.map(q => textW(q))) + 18, h = L.length * 11 + 8 + foot, y = a.viewH - h - 8;
  slab(g, (a.W - w) / 2, y, w, h, INK, 2);
  L.forEach((q, i) => text(g, q, a.W / 2, y + 5 + i * 11, CREAM, { align: 0.5 }));
  return { w, h, y };
}
// Where to stand: a ring by each pole, until the lights are up
export function poleRings(g, cx, cy, t, T) {
  if (T.S.area !== 'strip' || !T.done('pals') || T.done('lights')) return;
  for (const z of [AREAS.strip.zones.poleL, AREAS.strip.zones.poleR]) {
    const x = z[0] + z[2] / 2 - cx, y = z[1] + z[3] / 2 - cy, r = 15 + Math.sin(t * 4) * 1.5;
    for (const [c, w] of [[INK, 4], [GOLD, 2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r * 0.55, 0, 0, 7); g.stroke(); }
  }
}
export function poleHud(g, a) { const G = a.scenes.field, S = a.state; if (S.area !== 'strip' || a.modal() || !G.poleT || a.tale.done('lights') || !(inZ(AREAS.strip.zones.poleL, S) || inZ(AREAS.strip.zones.poleR, S))) return; const { w, h, y } = sign(g, a, G.poleT, 6); bar(g, (a.W - w) / 2 + 8, y + h - 7, w - 16, 3, clamp((G.hold || 0) / 3, 0, 1), GOLD); }

// --- the breaker box. Each switch flips a few lights. Whoever is upstairs can see them, whoever is down here can't ---
const WIRES = [[1, 2], [1, 3, 4], [1, 2, 3], [0, 1], [3, 4]]; // 1, 2 and 4 light everything
const ALL = 31, litBy = m => WIRES.reduce((v, w, i) => m >> i & 1 ? w.reduce((q, b) => q ^ 1 << b, v) : v, 0);
export const switches = a => (a.state.sw || 0) ^ (a.tale.full ? a.together.net.mate?.sw || 0 : 0); // both of you may have a hand in the box
export const lit = a => a.tale.done('breaker') ? ALL : litBy(switches(a));
const SPOT = [[382, 104, 56], [166, 268, 58], [40, 76, 44], [398, 236, 48], [372, 148, 50]]; // stage, pool, darts, jukebox, dance floor
export function barLights(g, cx, cy, vw, vh, t, T) {
  if (T.done('breaker')) { if (T.done('juke')) SPOT.forEach(([x, y, r], i) => { if (i === 4 || i === 0) glow(g, x - cx + Math.sin(t * 1.3 + i) * 12, y - cy, r * 0.8, 0.35, ['236,72,150', '', '', '', '70,214,214'][i]); }); return; }
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#7c78a4'; g.fillRect(0, 0, vw, vh); g.globalCompositeOperation = 'source-over'; const v = lit(T.app);
  SPOT.forEach(([x, y, r], i) => { if (v >> i & 1) { glow(g, x - cx, y - cy, r * 1.5, 0.75 + Math.sin(t * 30 + i) * 0.04, i === 1 ? '190,255,150' : i % 2 ? '255,190,110' : '255,120,200'); if (T.full) text(g, LIGHTS[i], x - cx, y - cy - 20, GOLD, { align: 0.5, outline: INK }); } });
  for (const [x, y] of [[92, 118], [172, 118], [252, 118], [50, 176], [50, 244]]) glow(g, x - cx, y - cy, 26, 0.4 + Math.sin(t * 9 + x) * 0.06); // Marge has candles
}
const changedBy = i => LIGHTS.filter((_, k) => WIRES[i].includes(k));
const listed = names => names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];

export function openBreaker(a) {
  const S = a.state, T = a.tale, T2 = a.together;
  const known = S.wires ||= {}; // the switches you've tried: what each one changes stays written under it
  let note = '', shout = '', flips = 0, done = false;
  const close = () => { a.over = null; };
  const eyesUpstairs = () => T.full && T2.here && T2.area === 'bar';
  const lightsOn = () => LIGHTS.filter((_, k) => lit(a) >> k & 1);

  const flip = i => {
    S.sw = (S.sw || 0) ^ 1 << i;
    known[i] = 1;
    flips++;
    sfx('breaker');
    T2.hello();
    note = SWITCH.changed(i + 1, listed(changedBy(i)));
    if (lit(a) === ALL && !done) {
      done = true;
      shout = SWITCH.all;
      setTimeout(() => { if (a.over === panel) close(); T.step('breaker'); }, 1300);
    }
  };

  const drawSwitch = (g, i, x, y, w) => {
    const up = switches(a) >> i & 1, handle = up ? y + 5 : y + 34;
    a.area('sw' + i, x, y - 4, w, 88, () => { if (!done) flip(i); });
    slab(g, x + 2, y, w - 4, 66, '#1c2630', 2);
    slab(g, x + 5, handle, w - 10, 26, up ? '#b07c1c' : '#2c3844', 2);
    slab(g, x + 6, handle + 1, w - 12, 22, up ? '#ffd25a' : '#8494a4', 2);
    g.fillStyle = up ? '#fff0b0' : '#a8b6c4';
    g.fillRect(x + 8, handle + 3, w - 16, 2);
    text(g, String(i + 1), x + w / 2, y + 71, CREAM, { align: 0.5 });
    // five little dots, one for each light: gold for the ones this switch changes
    for (let k = 0; k < 5; k++) {
      g.fillStyle = INK;
      g.fillRect(x + w / 2 - 13 + k * 5, y + 82, 5, 5);
      g.fillStyle = !known[i] ? '#4a5866' : WIRES[i].includes(k) ? GOLD : '#2c3844';
      g.fillRect(x + w / 2 - 12 + k * 5, y + 83, 3, 3);
    }
  };

  const panel = a.over = { close, draw(g) {
    const { x, y, w } = frame(a, g, 258, SWITCH.title, SWITCH.rule, close);
    const wide = Math.floor((w - 36) / 5), top = y + 72;
    slab(g, x + 8, top - 6, w - 16, 100, '#3c4a58', 2);
    slab(g, x + 9, top - 5, w - 18, 98, '#5c6c7c', 2);
    for (let i = 0; i < 5; i++) drawSwitch(g, i, x + 10 + i * (wide + 4), top, wide);

    let Y = top + 100;
    const say = (s, c) => { for (const l of wrap(s, w - 24)) { text(g, l, a.W / 2, Y, c, { align: 0.5 }); Y += 11; } Y += 3; };
    if (note) say(note, '#8a3a4c');
    if (shout) say(shout, '#1f6a74');
    else if (eyesUpstairs()) say(SWITCH.mate(T2.name), '#1f6a74');
    else say(lightsOn().length ? SWITCH.some(listed(lightsOn())) : SWITCH.none, '#1f6a74');
    if (!done && flips >= 5) say(flips >= 10 ? SWITCH.answer : SWITCH.hint, dark);
  } };
}
// For the one upstairs: what they're looking at, and that it's their job to say it
export function lightsHud(g, a) {
  const T = a.tale;
  if (a.state.area !== 'bar' || !T.full || a.modal() || !a.together.here || a.together.area !== 'cellar') return;
  if (!T.done('lights') || !T.done('cellar') || T.done('breaker')) return;
  const on = LIGHTS.filter((_, k) => lit(a) >> k & 1);
  sign(g, a, SWITCH.upstairs(a.together.name, on.length ? listed(on) : 'none'));
}

// --- the jukebox: four pictures in the right order ---
const PIC = {
  umbrella: ['.......#........', '....#######.....', '..###########...', '.#############..', '###############.', '##.###.#.###.##.', '#...#..#..#...#.', '.......#........', '.......#........', '.......#........', '.......#........', '....#..#........', '....####........', '................'],
  moon: ['.....#####......', '...######.......', '..#####.........', '.#####..........', '.####...........', '.####.......#...', '.####...........', '.####...........', '.#####........#.', '..######....##..', '...###########..', '.....#######....', '................', '................'],
  fish: ['................', '................', '.....######.....', '...##########..#', '..############.#', '.##.############', '.###############', '..#############.', '..############.#', '...##########..#', '.....######.....', '................', '................', '................'],
  boot: ['...######.......', '...######.......', '...######.......', '...#####........', '...#####........', '...#####........', '...######.......', '...#########....', '...###########..', '..############..', '..############..', '..#.##.##.##.#..', '................', '................'],
};
const KEYS = Object.keys(PIC), COL = { umbrella: '#e05a9a', moon: '#f8d468', fish: '#5cc4e0', boot: '#d08a4c' }, RIGHT = ['umbrella', 'moon', 'fish', 'boot'];
const pic = (g, k, x, y, c = COL[k], z = 2) => { PIC[k].forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') { g.fillStyle = INK; g.fillRect(x + i * z + 1, y + j * z + 1, z, z); } }); PIC[k].forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') { g.fillStyle = c; g.fillRect(x + i * z, y + j * z, z, z); } }); };
export function openSong(a) {
  const T = a.tale, close = () => { a.over = null; }; let got = [], note = '', no = 0, win = 0; sfx('neon');
  a.over = { close, draw(g, dt) {
    const know = CLUES.filter(q => T.done(q.k)), K = know.map(q => wrap(q.t, a.W - 40)), kh = K.reduce((s, l) => s + l.length * 11 + 2, 0), { x, y, w } = frame(a, g, Math.min(a.H - a.safeB - a.safeT - 10, 208 + kh), SONG.title, SONG.sub, close), cw = Math.floor((w - 20 - 12) / 4);
    for (let i = 0; i < 4; i++) { const X = x + 10 + i * (cw + 4); slab(g, X, y + 44, cw, 40, '#241232', 2); slab(g, X + 1, y + 45, cw - 2, 38, win ? '#7a4e94' : '#3a2450', 2); if (got[i]) pic(g, got[i], X + Math.round((cw - 32) / 2), y + 50); else text(g, String(i + 1), X + cw / 2, y + 60, '#7a5e94', { align: 0.5 }); }
    if (win) { win += dt; if (win > 1.1) { close(); T.step('song').then(ok => { T.say(SONG.yes); }); } return; }
    KEYS.forEach((k, i) => { const X = x + 10 + i * (cw + 4), used = got.includes(k); a.button('s_' + k, X, y + 92, cw, 40, { label: '', color: 'cream', off: used }, () => { got.push(k); tone([392, 440, 523, 587][got.length - 1], 0.2); if (got.length === 4) { if (got.every((q, j) => q === RIGHT[j])) { win = 0.01; [523, 659, 784, 1047].forEach((f, j) => setTimeout(() => tone(f, 0.3), 150 + j * 130)); } else { note = SONG.no[no++ % SONG.no.length]; sfx('needle'); setTimeout(() => { got = []; }, 700); } } }); pic(g, k, X + Math.round((cw - 32) / 2), y + 98, used ? '#a89878' : COL[k]); });
    a.button('s_clear', x + 10, y + 138, w - 20, 22, { label: 'Start over', color: 'slate', off: !got.length || got.length > 3 }, () => { got = []; sfx('back'); });
    let Y = y + 166; if (note) { wrap(note, w - 24).slice(0, 2).forEach((s, i) => text(g, s, a.W / 2, Y + i * 11, '#8a3a4c', { align: 0.5 })); } Y += 26; if (!know.length) wrap('Somebody in here must know how it goes.', w - 24).forEach((s, i) => text(g, s, x + 12, Y - (note ? 0 : 22) + i * 11, mid)); K.forEach(l => { l.forEach((s, i) => text(g, s, x + 12, Y + i * 11, dark)); Y += l.length * 11 + 2; });
  } };
}

// --- darts: the cross swings around, you say when ---
export function openDarts(a, then) {
  let n = 0, sum = 0, t = Math.random() * 6, wait = 0, over = 0; const hits = [], R = 52, close = () => { a.over = null; if (!over) then(null); };
  const cross = () => { const v = 1.5 + n * 0.28; return [Math.sin(t * v) * 46, Math.sin(t * v * 1.37 + 1) * 40]; };
  const throwIt = () => { if (wait > 0 || n > 2) return; const [x, y] = cross(), d = Math.hypot(x, y), p = d < 7 ? 50 : d < 18 ? 40 : d < 30 ? 25 : d < R ? 10 : 0; hits.push([x, y, p]); sum += p; n++; wait = 0.7; sfx('dart'); };
  a.over = { close, throwIt, cross, draw(g, dt) {
    if (wait > 0) wait -= dt; else if (n < 3) t += dt; const { x, y, w } = frame(a, g, 232, 'Three darts', '', close), cx = a.W / 2, cy = y + 92, ring = (r, c) => { g.fillStyle = c; for (let j = -r; j <= r; j++) { const q = Math.floor(Math.sqrt(r * r - j * j)); g.fillRect(Math.round(cx - q), Math.round(cy + j), q * 2 + 1, 1); } };
    ring(R + 5, INK); ring(R + 3, '#4a3020'); ring(R, '#2c2a30'); ring(R - 1, '#e8dcb8'); ring(30, '#a83428'); ring(28, '#e8dcb8'); ring(18, '#2f7a4c'); ring(16, '#e8dcb8'); ring(7, INK); ring(6, '#c8402c'); g.fillStyle = 'rgba(40,30,30,.35)'; for (let i = 0; i < 6; i++) { const an = i * Math.PI / 6; for (let r = 8; r < R; r++) { g.fillRect(Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r), 1, 1); g.fillRect(Math.round(cx - Math.cos(an) * r), Math.round(cy - Math.sin(an) * r), 1, 1); } }
    for (const [hx, hy, p] of hits) { const X = Math.round(cx + hx), Y = Math.round(cy + hy); g.fillStyle = INK; g.fillRect(X - 2, Y - 2, 5, 5); g.fillStyle = '#5cc4bc'; g.fillRect(X - 1, Y - 1, 3, 3); g.fillRect(X + 2, Y - 4, 3, 3); text(g, String(p), X + 6, Y - 10, p ? '#fff' : '#f0a090', { outline: INK }); }
    if (n < 3 && wait <= 0) { const [hx, hy] = cross(), X = Math.round(cx + hx), Y = Math.round(cy + hy); for (const [c, o] of [[INK, 1], [GOLD, 0]]) { g.fillStyle = c; g.fillRect(X - 9 + o, Y + o, 6, 1); g.fillRect(X + 4 + o, Y + o, 6, 1); g.fillRect(X + o, Y - 9 + o, 1, 6); g.fillRect(X + o, Y + 4 + o, 1, 6); } }
    text(g, `${sum} of 90`, x + 12, y + 158, sum >= 90 ? '#2f7a4c' : dark, { size: 2 }); text(g, n < 3 ? `${3 - n} dart${n === 2 ? '' : 's'} left` : '', x + w - 12, y + 162, mid, { align: 1 });
    if (n < 3) a.button('throw', x + 10, y + 184, w - 20, 38, { label: 'Throw', color: 'gold', main: 1, quiet: 1 }, throwIt); else if (wait <= 0 && !over) { over = 1; a.over = null; then(sum); }
  } };
}

// --- the contest: tap each note when it crosses the line ---
const HZ = { C5: 523, D5: 587, D_5: 622, E5: 659, F5: 698, G5: 784, A5: 880, A4: 440, G4: 392 };
const LINES = [['C5', 0, 1], ['E5', 1.5, 1], ['G5', 2, 2], ['E5', 3, 1], ['C5', 4, 0], ['D5', 5, 1], ['E5', 6, 1], ['F5', 8, 2], ['A5', 9, 2], ['F5', 10, 1], ['D5', 11, 0], ['C5', 12, 0], ['D5', 13, 1], ['F5', 14, 2], ['E5', 16, 1], ['C5', 17, 0], ['E5', 18, 1], ['G5', 19, 2], ['A5', 20, 2], ['G5', 21, 1], ['E5', 22, 0], ['D5', 24, 0], ['E5', 25, 1], ['D5', 26, 0], ['G4', 27, 0], ['C5', 28, 1], ['E5', 29, 1], ['C5', 30, 0]];
const BEAT = 0.42, BASS = [131, 175, 147, 131];
export function openSing(a, then) {
  let t = -2.2, good = 0, flash = [0, 0, 0], word = '', wordT = 0, bass = -1, over = false; const notes = [0, 1].flatMap(r => LINES.map(([k, b, l]) => ({ f: HZ[k], at: (b + r * 32) * BEAT, l, hit: 0 }))), end = 64 * BEAT + 0.6; music(null);
  const finish = p => { if (over) return; over = true; a.over = null; music(AREAS[a.state.area].song); then(p); }, tap = l => { flash[l] = 0.18; const n = notes.find(q => !q.hit && q.l === l && Math.abs(q.at - t) < 0.24); if (!n) return; const d = Math.abs(n.at - t); n.hit = 1; good += d < 0.11 ? 1 : 0.7; tone(n.f, 0.34); word = d < 0.11 ? 'Yes!' : 'Close'; wordT = 0.4; };
  a.over = { close: () => finish(null), tap, notes, now: () => t, draw(g, dt) {
    t += dt; wordT -= dt; const b = Math.floor(t / BEAT); if (b !== bass && t > -1.8 && t < end) { bass = b; const c = BASS[((b >> 3) % 4 + 4) % 4]; tone(b % 2 ? c * 1.5 : c, 0.2, 'triangle', 0.16); }
    shade(g, a, 0.82); const w = a.W, y0 = a.safeT + 40, y1 = a.viewH - 4, lw = Math.floor((w - 40) / 3), C = ['#ec78b0', '#ffd25a', '#5cd0c8']; text(g, 'Contest night', w / 2, a.safeT + 10, CREAM, { align: 0.5, size: 2, outline: INK }); const line = SING.lines[Math.floor(Math.max(0, t) / BEAT / 8) % 4]; text(g, t < 0 ? 'Get ready...' : line, w / 2, a.safeT + 29, GOLD, { align: 0.5 });
    for (let i = 0; i < 3; i++) { const X = 16 + i * (lw + 4); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(X, y0, lw, y1 - y0); if (flash[i] > 0) { flash[i] -= dt; g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(X, y0, lw, y1 - y0); } g.fillStyle = C[i]; g.fillRect(X, y1 - 18, lw, 2); g.fillRect(X, y1 - 10, lw, 1); }
    for (const n of notes) { const k = (n.at - t) / 1.7; if (n.hit || k > 1 || k < -0.12) continue; const X = 16 + n.l * (lw + 4) + 4, Y = y1 - 21 - k * (y1 - y0 - 20); if (Y < y0) continue; g.globalAlpha = k < 0 ? 0.4 : 1; slab(g, X, Y, lw - 8, 11, INK, 2); slab(g, X + 1, Y + 1, lw - 10, 9, C[n.l], 2); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(X + 4, Y + 2, lw - 16, 1); g.globalAlpha = 1; }
    if (wordT > 0) text(g, word, w / 2, y1 - 48, CREAM, { align: 0.5, size: 2, outline: INK }); a.panel(); for (let i = 0; i < 3; i++) { const id = 'n' + i, X = 10 + i * ((w - 14) / 3), bw = (w - 26) / 3, Y = a.viewH + 26, hh = a.panelH - a.safeB - 62, col = ['noise', 'gold', 'teal'][i]; a.button(id, X, Y, bw, hh, { label: 'la', color: col, quiet: 1 }, () => {}); const h = a.hot[a.hot.length - 1]; h.press = () => tap(i); }
    text(g, `${Math.round(good / notes.length * 100)}%`, w / 2, a.viewH + 10, CREAM, { align: 0.5 }); a.button('singx', w / 2 - 34, a.H - a.safeB - 28, 68, 20, { label: 'Walk off', color: 'slate' }, () => finish(null)); if (t > end) finish(good / notes.length);
  } };
}
