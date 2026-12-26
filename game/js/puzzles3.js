// Chapter three's things to figure out: the paddle on the line, the geese's tune and the winch bridge.
// Each one says its rule first, shows what your last try did, and helps after two misses.
import { text, textW, wrap, slab, box, bar, sfx, clamp, CREAM, INK, GOLD } from './app.js';
import { tone } from './audio.js';
import { kinSprite } from './kinart.js';
import { nameOf } from './data.js';
import { AREAS4, LIVE } from './areas4.js';
import { REEL, TUNE, WINCH } from './words3.js';

const DARK = '#3a2a20', SOFT = '#8a6c4c', RED = '#c8402c', GREEN = '#2f7a4c';
const shade = (g, a, k = 0.6) => { g.fillStyle = `rgba(8,16,24,${k})`; g.fillRect(0, 0, a.W, a.H); };
const inside = (z, p) => !!p && p.x > z[0] && p.x < z[0] + z[2] && p.y > z[1] && p.y < z[1] + z[3];

// A paper panel with a title, the rule under it and a way out. Returns where the free part starts.
function panel(a, g, h, title, rule, close) {
  const x = 5, w = a.W - 10, y = Math.max(a.safeT + 5, Math.round((a.H - a.safeB - h) / 2));
  shade(g, a);
  box(g, x, y, w, h);
  const T = wrap(title, w - 50);
  T.forEach((l, i) => text(g, l, x + 10, y + 11 + i * 12, '#8a3a4c'));
  const R = wrap(rule, w - 24), top = y + 16 + T.length * 12;
  R.forEach((l, i) => text(g, l, x + 10, top + i * 11, DARK));
  a.button('close', x + w - 32, y + 6, 26, 24, { icon: 'x', color: 'red' }, () => { sfx('back'); close(); });
  return { x, y, w, top: top + R.length * 11 + 6 };
}

// --- the paddle: hold to reel, let go while the line is red ---
export function openReel(a, then) {
  const S = a.state, tries = S.tips.reel || 0;
  const strength = (S.bg === 'fish' ? 0.62 : 0.46) * (tries >= 2 ? 1.8 : 1); // seconds in the red before it snaps
  let near = 0.12, strain = 0, clock = 0, turn = 1.5, state = 'calm', over = '', overT = 0, note = '';
  const close = () => { a.over = null; then(null); };
  const held = () => a.held('reel') || a.keys.has(' ') || a.keys.has('Enter');
  const finish = (how, words) => { over = how; note = words; overT = 1.1; sfx(how === 'got' ? 'catch' : 'no'); };

  const tick = dt => {
    if (over) { overT -= dt; if (overT <= 0) { a.over = null; then(over); } return; }
    clock += dt;
    if (clock > turn) { // calm, then a warning, then red, and round again
      clock = 0;
      state = { calm: 'warn', warn: 'red', red: 'calm' }[state];
      turn = { calm: 1 + Math.random() * 1.3, warn: 0.45, red: 0.8 + Math.random() * 0.6 }[state];
      if (state === 'red') sfx('bite');
    }
    if (held()) {
      near += dt * (state === 'red' ? 0.05 : 0.155);
      if (state === 'red') strain += dt / strength;
      if (Math.floor(clock * 7) !== Math.floor((clock - dt) * 7)) sfx('reel');
    } else {
      near -= dt * (state === 'red' ? 0.03 : 0.045);
      strain = Math.max(0, strain - dt * 0.9);
    }
    if (strain >= 1) return finish('snap', REEL.snap[Math.min(tries, 1)]);
    if (near <= 0) return finish('lost', REEL.lost);
    if (near >= 1) return finish('got', REEL.got);
  };

  a.over = { close, state: () => ({ state, near, strain, over }), draw(g, dt) {
    tick(dt);
    const { x, y, w, top } = panel(a, g, 266, REEL.title, REEL.rule, close);
    // the water, the line, and how far out the paddle is
    const wx = x + 10, ww = w - 20, wh = 84, line = state === 'red' ? RED : state === 'warn' ? GOLD : CREAM;
    slab(g, wx, top, ww, wh, '#1f5a7c', 2);
    for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#3a86ac' : '#2c6c90'; g.fillRect(wx + 4 + ((i * 41 + clock * 9) % (ww - 26)), top + 34 + i * 5, 18, 1); }
    const px = wx + 22 + (1 - near) * (ww - 62), py = top + 50 + Math.sin(clock * 9) * (state === 'red' ? 4 : 1);
    const sag = state === 'calm' && !held() ? 9 : 0;
    g.fillStyle = line;
    for (let i = 0; i <= 40; i++) { const k = i / 40; g.fillRect(Math.round(wx + 8 + (px - wx - 8) * k), Math.round(top + 12 + (py - top - 12) * k + Math.sin(k * 3.14) * sag), state === 'red' ? 2 : 1, 1); }
    g.fillStyle = INK; g.fillRect(px - 1, py - 2, 30, 5); g.fillRect(px + 17, py - 6, 14, 13);
    g.fillStyle = '#d09a50'; g.fillRect(px, py - 1, 18, 3); g.fillStyle = '#ffb23c'; g.fillRect(px + 18, py - 5, 12, 11);
    // what the line is doing, in words and in color
    const words = over ? note : state === 'red' ? 'LET GO!' : state === 'warn' ? 'Getting tight...' : 'Reel it in';
    const L = wrap(words, w - 24);
    L.forEach((l, i) => text(g, l, a.W / 2, top + wh + 8 + i * 11, state === 'red' && !over ? RED : over === 'got' ? GREEN : DARK, { align: 0.5 }));
    const by = top + wh + 34;
    text(g, 'Paddle', x + 12, by, SOFT); bar(g, x + 52, by + 2, w - 66, 5, clamp(near, 0, 1), '#4fb8e0');
    text(g, 'Strain', x + 12, by + 13, SOFT); bar(g, x + 52, by + 15, w - 66, 5, clamp(strain, 0, 1), RED);
    a.button('reel', x + 10, y + 266 - 50, w - 20, 42, { label: held() ? 'Reeling' : 'Hold to reel', color: state === 'red' ? 'red' : 'gold', main: 1, quiet: 1 }, () => {});
    a.hot[a.hot.length - 1].press = () => {}; // counts from the moment it's pressed, not when it's let go
  } };
}

// --- the geese: they honk a tune, you play it back ---
const NOTES = [392, 494, 587, 784], TINTS = ['#ec78b0', '#ffd25a', '#5cd0c8', '#a884e4'];
export function openTune(a, then) {
  const S = a.state;
  let round = 0, tune = [], at = -1, wait = 0.9, got = 0, misses = S.tips.tune || 0, note = TUNE.watch, lit = [0, 0, 0, 0], done = 0, playing = true;
  const slow = () => misses ? 0.72 : 0.5;
  const more = () => { while (tune.length < round + 3) { const n = Math.floor(Math.random() * 4); if (n !== tune.at(-1)) tune.push(n); } };
  more();
  const close = () => { a.over = null; then(false); };
  const sing = n => { lit[n] = 0.34; tone(NOTES[n], 0.3, 'sawtooth', 0.12); tone(NOTES[n] / 2, 0.26, 'triangle', 0.16); };
  const replay = () => { playing = true; at = -1; wait = 0.9; got = 0; };

  const tap = n => {
    if (playing || done) return;
    sing(n);
    if (n !== tune[got]) { misses++; S.tips.tune = misses; note = TUNE.wrong(misses); sfx('no'); return replay(); }
    if (++got < tune.length) return;
    if (round === 2) { done = 1.2; note = TUNE.right.split('.')[0] + '.'; sfx('win'); return; }
    round++; more(); note = TUNE.right; replay();
  };

  a.over = { close, tune: () => tune, ready: () => !playing && !done, tap, draw(g, dt) {
    if (done) { done -= dt; if (done <= 0) { a.over = null; return then(true); } }
    if (playing) { wait -= dt; if (wait <= 0) { at++; if (at >= tune.length) { playing = false; if (!misses || round) note = TUNE.yours; } else { sing(tune[at]); wait = slow(); } } }
    const { x, y, w, top } = panel(a, g, 250, TUNE.title, TUNE.rule, close);
    const gw = Math.floor((w - 24) / 4), gh = 104;
    for (let n = 0; n < 4; n++) {
      const X = x + 10 + n * (gw + 1), on = lit[n] > 0;
      lit[n] -= dt;
      a.area('goose' + n, X, top, gw, gh, () => {});
      a.hot[a.hot.length - 1].press = () => tap(n);
      slab(g, X, top, gw, gh, INK, 2);
      slab(g, X + 1, top + 1, gw - 2, gh - 2, on ? TINTS[n] : '#4a6a4c', 2);
      const s = kinSprite('gooselender', { size: 0.7, act: on ? 'hurt' : 'idle', frame: Math.floor((a.time || 0) * 5 + n * 2) % 8, flip: n > 1 });
      g.save(); g.beginPath(); g.rect(X + 1, top + 1, gw - 2, gh - 2); g.clip();
      g.drawImage(s.img, Math.round(X + gw / 2 - s.ax), Math.round(top + gh - 26 - s.ay - (on ? 5 : 0)));
      g.restore();
      slab(g, X + 5, top + gh - 20, gw - 10, 14, TINTS[n], 2);
      if (misses > 1 && tune.includes(n)) text(g, tune.map((q, i) => q === n ? i + 1 : 0).filter(Boolean).join(' '), X + gw / 2, top + 6, on ? INK : CREAM, { align: 0.5 }); // which notes this goose has
    }
    let Y = top + gh + 8;
    for (const l of wrap(note, w - 24)) { text(g, l, a.W / 2, Y, playing ? SOFT : DARK, { align: 0.5 }); Y += 11; }
    for (let i = 0; i < tune.length; i++) { // one dot for each note, filled as you get them right
      const X = a.W / 2 - tune.length * 6 + i * 12, full = playing ? i <= at : i < got || done;
      slab(g, X, y + 250 - 30, 9, 9, INK, 2);
      slab(g, X + 1, y + 250 - 29, 7, 7, full ? (playing ? GOLD : '#5c9a5c') : '#cfae7c', 2);
    }
    text(g, `Round ${round + 1} of 3`, a.W / 2, y + 250 - 16, SOFT, { align: 0.5 });
  } };
}

// --- the winch bridge: whoever stands in a ring holds up a stretch of it ---
// Winch 1 is on the bank and lifts part one. On the rock, winch 2 lifts part one too, and winch 3 lifts part two.
const Z = AREAS4.landing.zones, LIFTS = { w1: 'up1', w2: 'up1', w3: 'up2' };
const SPANS = { up1: [690, 166, 60, 76], up2: [690, 44, 60, 78] };
const ringOf = p => Object.keys(LIFTS).find(k => inside(Z[k], p));
export const pals = {}; // playing alone: which of your monsters holds which winch

export function bridge(G, dt) {
  const a = G.app, T = a.tale, S = a.state;
  if (T.done('bridge')) { LIVE.up1 = LIVE.up2 = true; return; }
  const was = { ...LIVE };
  LIVE.up1 = LIVE.up2 = false;
  if (!T.done('square')) return;
  const mate = T.full && a.together.here && a.together.area === 'landing' && !a.together.mode ? a.together.p : null;
  if (mate) delete pals.at;
  const mine = S.area === 'landing' ? ringOf(S) : '', theirs = mate ? ringOf(mate) : '';
  for (const k of [mine, theirs, pals.at]) if (k) LIVE[LIFTS[k]] = true;
  if (S.area !== 'landing') return;
  for (const part of ['up1', 'up2']) {
    if (LIVE[part] && !was[part]) sfx('breaker');
    if (LIVE[part] || !inside(SPANS[part], S)) continue;
    // it sank under you: back to the side you came from
    sfx('plop');
    [S.x, S.y] = part === 'up1' ? AREAS4.landing.spots.wash : AREAS4.landing.spots.rock;
    G.jumped();
    a.tell(WINCH.splash, 3);
  }
  G.winchT = mine ? (G.winchT || 0) + dt : 0;
  if (inside(Z.far, S)) T.step('bridge').then(ok => { if (ok) { sfx('win'); a.tell(WINCH.done, 4); } });
}
export function lookWinch(T, id) { // pressing Look on one. Alone, a monster can hold it
  const a = T.app, S = T.S;
  if (id === 'winch0' || !T.done('square')) return T.say(WINCH.nohandle);
  if (T.done('bridge')) return T.say(WINCH.done);
  if (T.full && a.together.here) return T.say(id === 'winch1' ? WINCH.hint.one(a.together.name) : id === 'winch2' ? WINCH.hint.two : WINCH.hint.three);
  const pal = S.team.find(m => m.hp > 0);
  if (!pal) return T.say(WINCH.need);
  const n = nameOf(pal);
  a.say('', [{ t: WINCH.ask(n), pick: [['Hold this', () => { const swam = pals.at && pals.at !== 'w' + id.at(-1); pals.at = 'w' + id.at(-1); pals.name = n; sfx('item'); a.tell(swam ? WINCH.swim(n) : WINCH.pal(n), 3); }], ['Never mind', null]] }]);
}
export function bridgeRings(g, cx, cy, t, T) {
  if (T.S.area !== 'landing' || !T.done('square') || T.done('bridge')) return;
  for (const k in LIFTS) {
    const z = Z[k], x = z[0] + z[2] / 2 - cx, y = z[1] + z[3] / 2 - cy, held = LIVE[LIFTS[k]], r = 13 + Math.sin(t * 4) * 1.5;
    for (const [c, w] of [[INK, 4], [held ? '#74cc5c' : GOLD, 2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r * 0.55, 0, 0, 7); g.stroke(); }
    if (pals.at === k && !T.app.together?.here) { const s = kinSprite(T.S.team.find(m => m.hp > 0)?.kind || 'penillon', { size: 0.55, frame: Math.floor(t * 8) % 8 }); g.drawImage(s.img, Math.round(x - s.ax), Math.round(y + 4 - s.ay)); }
  }
}
export function bridgeHud(g, a) { // what your part in it is, right now
  const T = a.tale, S = a.state;
  if (S.area !== 'landing' || a.modal() || !T.done('square') || T.done('bridge') || !(inside(Z.bank, S) || S.y < 240 && S.x > 590)) return;
  const at = ringOf(S), two = T.full && a.together.here, rock = S.y < 175 && S.y > 110;
  const words = at ? WINCH.hold : !two ? pals.at ? WINCH.pal(pals.name) : WINCH.hint.solo : rock ? (inside([620, 100, 160, 75], a.together.p) ? WINCH.hint.three : WINCH.hint.two) : LIVE.up1 ? WINCH.pal(a.together.name) : WINCH.hint.one(a.together.name);
  const L = wrap(words, a.W - 40), w = Math.max(...L.map(q => textW(q))) + 18, h = L.length * 11 + 8, y = a.viewH - h - 8;
  slab(g, (a.W - w) / 2, y, w, h, INK, 2);
  L.forEach((q, i) => text(g, q, a.W / 2, y + 5 + i * 11, CREAM, { align: 0.5 }));
}
