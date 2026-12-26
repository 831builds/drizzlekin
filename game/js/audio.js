// Music and sounds, written and played by code. The tunes are original to this game.
import { SONGS2, VOICES2, BEATS2, renderSong2, SFX2 } from './tunes.js';
import { SONGS3, VOICES3, BEATS3, SFX3 } from './tunes3.js';
Object.assign(SONGS2, SONGS3); Object.assign(VOICES2, VOICES3); Object.assign(BEATS2, BEATS3);
const RATE = 24000;
const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const freq = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
const chord = c => { const m = /^([A-G][#b]?)(m?)$/.exec(c), r = SEMI[m[1]]; return [r, r + (m[2] ? 3 : 4), r + 7]; };
const hz = (semi, oct) => 440 * 2 ** ((semi + (oct + 1) * 12 - 69) / 12);

// Melodies: note.length in eighths, "-" is a rest. One chord per bar.
const SONGS = {
  town: { bpm: 92, swing: 0.12, lead: 'flute', beat: 'soft', arp: 'pluck', pad: 0.5,
    chords: 'F C Dm Bb F Am Bb C Dm Am Bb F Gm C F C',
    tune: 'A4.3 C5.1 F5.2 E5.2 | D5.1 C5.3 G4.4 | A4.2 D5.1 E5.1 F5.3 E5.1 | D5.4 -.1 Bb4.1 C5.1 D5.1 | C5.3 A4.1 C5.2 F5.2 | E5.1 G5.1 E5.2 C5.4 | D5.2 F5.2 Bb4.2 D5.2 | C5.6 -.2 | F5.3 E5.1 D5.2 A4.2 | C5.1 E5.1 C5.1 A4.3 -.2 | Bb4.2 D5.2 G5.3 F5.1 | F5.1 E5.1 C5.2 A4.4 | G4.2 Bb4.2 D5.3 C5.1 | E5.2 D5.1 C5.1 Bb4.2 G4.2 | A4.3 G4.1 F4.4 | -.2 C5.1 D5.1 E5.2 G5.2' },
  route: { bpm: 122, swing: 0, lead: 'horn', beat: 'walk', arp: 'pluck', pad: 0.4,
    chords: 'D D C G D D Em A Bm G D A C G D A',
    tune: 'D5.2 F#5.1 A5.3 G5.1 F#5.1 | E5.2 D5.2 A4.4 | C5.2 E5.1 G5.3 F#5.1 E5.1 | D5.2 B4.2 D5.4 | F#5.2 A5.1 D6.3 C6.1 A5.1 | B5.2 A5.1 F#5.1 A5.4 | G5.2 E5.1 B5.3 A5.1 G5.1 | F#5.1 E5.1 C#5.2 E5.4 | D5.1 F#5.1 B5.2 A5.2 F#5.2 | G5.3 F#5.1 E5.2 D5.2 | F#5.1 A5.1 A5.2 F#5.2 D5.2 | E5.6 -.2 | E5.1 G5.1 C6.2 B5.2 G5.2 | A5.1 B5.3 D5.4 | F#5.2 E5.1 D5.1 A4.2 D5.2 | E5.2 A4.2 C#5.2 E5.2' },
  battle: { bpm: 152, swing: 0, lead: 'reed', beat: 'drive', arp: 'stab', pad: 0.3,
    chords: 'Am Am F G Am Am Dm E F G C Am Dm Dm E E',
    tune: 'A4.1 -.1 E5.1 D5.1 -.1 C5.1 B4.1 C5.1 | A4.2 -.1 C5.1 E5.2 D#5.1 E5.1 | F5.1 -.1 C5.1 F5.1 A5.2 G5.1 F5.1 | G5.2 D5.2 B4.2 D5.2 | A4.1 -.1 E5.1 D5.1 -.1 C5.1 B4.1 C5.1 | E5.2 -.1 A5.1 G#5.2 A5.1 B5.1 | C6.2 A5.1 F5.1 D5.2 F5.2 | E5.3 D5.1 B4.2 G#4.2 | A4.1 C5.1 F5.2 E5.1 C5.3 | B4.1 D5.1 G5.2 F5.1 D5.3 | E5.1 G5.1 C6.2 B5.1 G5.3 | A5.2 E5.2 C5.2 E5.2 | D5.1 F5.1 A5.1 D6.1 C6.2 A5.2 | Bb5.2 A5.1 F5.1 D5.4 | E5.1 E5.1 -.1 G#5.1 B5.2 G#5.2 | E5.4 -.2 G#4.1 B4.1' },
  boss: { bpm: 134, swing: 0, lead: 'horn', beat: 'heavy', arp: 'stab', pad: 0.6,
    chords: 'Em F Em D Em F G B Em F Em D C D Em B',
    tune: 'E4.3 F4.1 E4.2 B3.2 | C5.2 A4.1 F4.1 A4.4 | E4.3 F4.1 G4.2 B4.2 | A4.2 F#4.2 D4.4 | B4.3 C5.1 B4.2 E5.2 | F5.2 E5.1 C5.1 A4.4 | G4.1 B4.1 D5.2 G5.2 F#5.2 | D#5.4 B4.4 | E5.1 E5.1 -.1 F5.1 E5.2 B4.2 | C5.2 F5.2 A5.3 F5.1 | G5.1 G5.1 -.1 F#5.1 E5.2 B4.2 | D5.2 A4.2 F#4.4 | E5.2 G5.2 C6.3 B5.1 | A5.2 F#5.2 D5.4 | G5.1 F#5.1 E5.2 B4.4 | D#5.2 F#5.2 B4.2 A4.2' },
  ridge: { bpm: 80, swing: 0.08, lead: 'flute', beat: 'soft', arp: 'bell', pad: 0.7,
    chords: 'C G Am F C Em F G Am Em F C Dm G C G',
    tune: 'G4.2 C5.2 E5.3 D5.1 | D5.2 B4.2 G4.4 | A4.1 C5.1 E5.2 A5.3 G5.1 | F5.2 E5.1 D5.1 C5.4 | E5.2 G5.2 C6.3 B5.1 | G5.2 E5.2 B4.4 | A4.2 C5.1 F5.3 E5.1 D5.1 | D5.4 G4.2 B4.2 | C5.3 E5.1 A5.2 G5.2 | G5.1 E5.3 B4.4 | C5.2 A4.2 F5.3 E5.1 | E5.1 D5.1 C5.2 G4.4 | F4.2 A4.2 D5.3 C5.1 | B4.2 D5.2 G5.2 F5.2 | E5.3 D5.1 C5.4 | -.2 G4.2 B4.2 D5.2' },
  title: { bpm: 72, swing: 0, lead: 'bell', beat: 'none', arp: 'bell', pad: 0.9,
    chords: 'Dm Bb F C Dm Bb Gm A',
    tune: 'A4.2 D5.2 F5.4 | F5.1 E5.1 D5.2 Bb4.4 | A4.2 C5.2 F5.3 G5.1 | E5.4 C5.4 | D5.2 F5.2 A5.4 | G5.1 F5.1 D5.2 F5.4 | Bb4.2 D5.2 G5.3 F5.1 | E5.4 C#5.4' },
};

const VOICES = { // wave(phase 0 to 1, time, note length) for each instrument
  flute: { a: 0.04, d: 0.1, s: 0.8, r: 0.12, v: 0.2, vib: 0.006, w: p => Math.sin(p * 6.2832) * 0.8 + Math.sin(p * 12.566) * 0.16 + Math.sin(p * 18.85) * 0.07 },
  horn: { a: 0.02, d: 0.14, s: 0.7, r: 0.09, v: 0.15, vib: 0.005, w: (p, t) => { const k = 0.9 + 1.4 * Math.exp(-t * 7); return Math.sin(p * 6.2832 + k * Math.sin(p * 6.2832)); } },
  reed: { a: 0.006, d: 0.08, s: 0.65, r: 0.05, v: 0.12, vib: 0.007, w: (p, t) => { const d = 0.36 + 0.1 * Math.sin(t * 5); let s = 0; for (let n = 1; n < 8; n++) s += Math.sin(n * Math.PI * d) / n * Math.cos(6.2832 * n * p); return s * 1.1; } },
  bell: { a: 0.003, d: 0.7, s: 0, r: 0.3, v: 0.17, vib: 0, w: (p, t) => Math.sin(p * 6.2832 + 1.6 * Math.exp(-t * 5) * Math.sin(p * 6.2832 * 3)) },
  pluck: { a: 0.003, d: 0.22, s: 0, r: 0.05, v: 0.075, vib: 0, w: (p, t) => Math.sin(p * 6.2832 + 2.2 * Math.exp(-t * 16) * Math.sin(p * 6.2832 * 2)) },
  stab: { a: 0.003, d: 0.13, s: 0.1, r: 0.03, v: 0.06, vib: 0, w: p => (p < 0.5 ? 1 : -1) * 0.5 + Math.sin(p * 6.2832) * 0.4 },
  bass: { a: 0.005, d: 0.25, s: 0.6, r: 0.04, v: 0.22, vib: 0, w: p => { const t = p < 0.5 ? 4 * p - 1 : 3 - 4 * p; return Math.tanh(t * 1.5) * 0.9; } },
  pad: { a: 0.25, d: 0.3, s: 0.8, r: 0.3, v: 0.032, vib: 0.004, w: p => Math.sin(p * 6.2832) + 0.5 * Math.sin(p * 12.566 + 1) + 0.24 * Math.sin(p * 25.13) },
};
function note(buf, start, len, f, name, gain = 1) { // adds one note; the tail wraps round so the loop has no gap
  const V = VOICES[name], N = buf.length, n = Math.floor((len + V.r) * RATE), s0 = Math.floor(start * RATE);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let e = t < V.a ? t / V.a : V.s + (1 - V.s) * Math.exp(-(t - V.a) / V.d * 2.4);
    if (t > len) e *= Math.max(0, 1 - (t - len) / V.r);
    ph += f / RATE * (1 + V.vib * Math.sin(t * 34) * Math.min(1, t * 3));
    ph -= Math.floor(ph);
    buf[(s0 + i) % N] += V.w(ph, t) * e * V.v * gain;
  }
}
function drum(buf, start, kind, gain = 1) {
  const N = buf.length, s0 = Math.floor(start * RATE), len = { k: 0.2, s: 0.16, h: 0.04, o: 0.14, r: 0.05 }[kind], n = Math.floor(len * RATE);
  let seed = 12345 + s0, lp = 0, ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE; seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const w = seed / 0x3fffffff - 1; let v = 0;
    if (kind === 'k') { ph += (45 + 130 * Math.exp(-t * 34)) / RATE; v = Math.sin(ph * 6.2832) * Math.exp(-t * 15) * 0.42; }
    if (kind === 's') { lp += (w - lp) * 0.55; v = (lp * 0.7 + Math.sin(t * 6.2832 * 185) * 0.35 * Math.exp(-t * 26)) * Math.exp(-t * 21) * 0.3; }
    if (kind === 'h' || kind === 'o') { lp += (w - lp) * 0.6; v = (w - lp) * Math.exp(-t * (kind === 'h' ? 90 : 26)) * 0.1; }
    if (kind === 'r') { lp += (w - lp) * 0.3; v = lp * Math.exp(-t * 70) * 0.16; }
    buf[(s0 + i) % N] += v * gain;
  }
}
const BEATS = { // sixteen steps a bar
  none: {}, soft: { k: 'x.......x.......', r: '....x.......x..x', h: '..x...x...x...x.' }, walk: { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
  drive: { k: 'x..x..x.x..x..x.', s: '....x.......x..x', h: 'xxx.xxx.xxx.xxx.', o: '...x...x...x...x' }, heavy: { k: 'x..x....x.xx....', s: '....x.......x...', o: 'x...x...x...x...', r: '..x...x...x...xx' },
};
export function* renderSong(name) { // yields between parts so the game never stops for long
  const S = SONGS[name], bars = S.chords.split(' '), e = 30 / S.bpm, bar = e * 8;
  const buf = new Float32Array(Math.round(bar * bars.length * RATE)), sw = i => (i % 2 ? S.swing * e : 0);
  const tune = S.tune.split('|').map(b => b.trim().split(/\s+/));
  for (let b = 0; b < tune.length; b++) {
    let p = 0;
    for (const tok of tune[b]) { const m = /^(.+)\.(\d+)$/.exec(tok), L = +m[2]; if (m[1] !== '-') { note(buf, b * bar + p * e + sw(p), L * e * 0.94, freq(m[1]), S.lead); if (L > 2) note(buf, b * bar + p * e + sw(p), L * e * 0.9, freq(m[1]) / 2, 'pad', 0.9); } p += L; }
    if (p !== 8) throw new Error(`${name} bar ${b + 1} has ${p} eighths`);
    if (b % 2) yield;
  }
  for (let b = 0; b < bars.length; b++) {
    const c = chord(bars[b]), t0 = b * bar, fast = S.beat === 'drive' || S.beat === 'heavy';
    const root = c[0] > 7 ? 1 : 2;
    (fast ? [0, 0, 2, 0, 0, 2, 0, 1] : S.beat === 'walk' ? [0, -1, 2, -1, 0, -1, 2, 1] : [0, -1, -1, 0, 2, -1, -1, -1]).forEach((k, i, q) => { if (k < 0) return; let L = 1; while (q[i + L] === -1) L++; note(buf, t0 + i * e + sw(i), L * e * 0.86, hz(c[k], root), 'bass', fast ? 0.9 : 1); });
    const pat = S.arp === 'stab' ? [-1, 0, -1, 1, -1, 2, -1, 1] : [0, 1, 2, 1, 3, 2, 1, 2];
    pat.forEach((k, i) => { if (k >= 0) note(buf, t0 + i * e + sw(i), e * 0.8, hz(c[k % 3] + (k > 2 ? 12 : 0), S.arp === 'bell' ? 5 : 4), S.arp, S.arp === 'bell' ? 0.24 : 0.9); });
    c.forEach((k, i) => note(buf, t0, bar * 0.97, hz(k, i === 2 ? 3 : 4), 'pad', S.pad * 1.5));
    for (const [d, row] of Object.entries(BEATS[S.beat])) for (let i = 0; i < 16; i++) if (row[i] === 'x') drum(buf, t0 + i * e / 2 + (i % 4 > 1 ? S.swing * e : 0), d, d === 's' && i === 15 ? 0.4 : 1);
    if (fast && b % 8 === 7) for (let i = 8; i < 16; i += 2) drum(buf, t0 + i * e / 2, 's', 0.4 + i * 0.03);
    if (b % 2) yield;
  }
  // a short echo, like an old console's, then a soft limit
  const D = Math.floor(e * 1.5 * RATE), N = buf.length, wet = new Float32Array(N); let lp = 0;
  for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { const j = (i - D + N) % N; lp += (buf[j] * 0.26 + wet[j] * 0.34 - lp) * 0.45; wet[i] = lp; }
  for (let i = 0; i < N; i++) buf[i] = Math.tanh((buf[i] + wet[i]) * 1.15) * 0.8;
  return buf;
}
export const SONG_NAMES = Object.keys(SONGS);
export const SONG_RATE = RATE;

let ctx = null, master = null, musicGain = null, playing = null, want = null, muted = false;
const ready = {}, jobs = {};
export function unlock() {
  const A = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!A) return;
  if (!ctx) {
    try { ctx = new A(); } catch { return; }
    master = ctx.createGain(); master.gain.value = level(); master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.62; musicGain.connect(master);
    if (want) music(want);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
let ducked = false; const level = () => muted || ducked ? 0 : 0.8;
export function setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(level(), ctx.currentTime, 0.03); }
export function duck(on) { if (ducked === on) return; ducked = on; if (master) master.gain.setTargetAtTime(level(), ctx.currentTime, on ? 0.03 : 0.12); } // the game goes silent while somebody talks
export const voiceCtx = () => { unlock(); return ctx; };
export function hush(h) { if (!ctx) return; if (h) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); }
export function music(name) {
  want = name;
  if (!ctx || (playing && playing.name === name)) return;
  if (playing) { const p = playing; p.g.gain.setTargetAtTime(0, ctx.currentTime, 0.18); setTimeout(() => { try { p.src.stop(); } catch { /* already stopped */ } }, 900); playing = null; }
  if (!name) return;
  if (ready[name]) return start(name);
  music2(name);
}
function music2(name) {
  if (jobs[name]) return;
  const job = jobs[name] = SONGS2[name] ? renderSong2(name) : renderSong(name);
  const step = () => {
    const t = performance.now(); let r;
    do r = job.next(); while (!r.done && performance.now() - t < 6);
    if (!r.done) return void setTimeout(step, 8);
    const b = ctx.createBuffer(1, r.value.length, RATE); b.getChannelData(0).set(r.value); ready[name] = b;
    delete jobs[name];
    if (want === name) start(name);
  };
  step();
}
function start(name) {
  if (playing && playing.name === name) return;
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = ready[name]; src.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, 0.25);
  src.connect(g); g.connect(musicGain); src.start(); playing = { name, src, g };
}
function beep(f0, f1, len, type, vol, at = 0) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.02);
}
let nb = null;
function hiss(len, f0, f1, vol, at = 0, q = 1) {
  if (!nb) { nb = ctx.createBuffer(1, RATE, RATE); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = nb; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + len + 0.02);
}
const SFX = {
  emote: () => { beep(620, 980, 0.07, 'triangle', 0.16); beep(980, 1240, 0.06, 'triangle', 0.1, 0.07); },
  tap: () => beep(520, 660, 0.05, 'triangle', 0.16), back: () => beep(440, 300, 0.07, 'triangle', 0.14), talk: () => beep(300 + Math.random() * 80, 280, 0.03, 'square', 0.03),
  step: () => hiss(0.05, 900, 500, 0.05), no: () => { beep(200, 160, 0.09, 'square', 0.07); beep(150, 120, 0.12, 'square', 0.07, 0.08); },
  hit: () => { hiss(0.13, 1400, 260, 0.5); beep(190, 60, 0.14, 'square', 0.14); }, strong: () => { hiss(0.2, 2400, 200, 0.6); beep(260, 45, 0.24, 'sawtooth', 0.18); beep(900, 300, 0.08, 'square', 0.08); },
  ember: () => { hiss(0.32, 500, 2600, 0.35); beep(130, 260, 0.25, 'sawtooth', 0.06); }, moss: () => { hiss(0.12, 3200, 1500, 0.28); hiss(0.14, 2400, 900, 0.24, 0.08); }, storm: () => { hiss(0.4, 5200, 900, 0.32); beep(1500, 200, 0.16, 'sawtooth', 0.06, 0.05); }, stone: () => { hiss(0.22, 320, 90, 0.7); beep(90, 45, 0.26, 'triangle', 0.3); }, plain: () => hiss(0.18, 700, 2200, 0.3),
  push: () => hiss(0.16, 400, 1200, 0.25), splash: () => { hiss(0.28, 1600, 500, 0.4); beep(420, 900, 0.1, 'sine', 0.1, 0.06); }, heal: () => [523, 659, 784].forEach((f, i) => beep(f, f * 1.01, 0.18, 'sine', 0.14, i * 0.07)),
  faint: () => { beep(420, 70, 0.55, 'triangle', 0.22); hiss(0.3, 700, 120, 0.2, 0.25); }, throw: () => hiss(0.22, 600, 2400, 0.22), bonk: () => { beep(720, 240, 0.12, 'square', 0.16); beep(1100, 900, 0.06, 'triangle', 0.18); hiss(0.05, 2000, 900, 0.4); }, spin: () => [660, 880, 740, 990].forEach((f, i) => beep(f, f, 0.08, 'sine', 0.08, i * 0.09)),
  catch: () => [392, 523, 587, 784, 1047].forEach((f, i) => beep(f, f, i === 4 ? 0.4 : 0.12, 'triangle', 0.2, i * 0.1)), win: () => [[587, 0], [740, 0.12], [880, 0.24], [784, 0.42], [988, 0.54], [1175, 0.7]].forEach(([f, t], i) => { beep(f, f, i === 5 ? 0.6 : 0.16, 'square', 0.07, t); beep(f / 2, f / 2, i === 5 ? 0.6 : 0.16, 'triangle', 0.16, t); }),
  level: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, f, 0.1, 'square', 0.07, i * 0.06)), alert: () => { beep(880, 880, 0.06, 'square', 0.1); beep(1320, 1320, 0.12, 'square', 0.1, 0.07); }, bell: () => [523, 1318, 1760, 2637].forEach((f, i) => beep(f, f * 0.998, 2.2 - i * 0.4, 'sine', 0.2 - i * 0.04)), umbrella: () => { hiss(0.12, 500, 1800, 0.3); beep(180, 360, 0.1, 'triangle', 0.2); }, save: () => beep(990, 1320, 0.07, 'sine', 0.05),
};
Object.assign(SFX, SFX2((...v) => beep(...v), (...v) => hiss(...v)), SFX3((...v) => beep(...v), (...v) => hiss(...v)));
export function warm(name) { if (ctx && !ready[name]) music2(name); } // get a song ready before it's needed
export function tone(f, len = 0.25, type = 'triangle', v = 0.22) { globalThis.__heard?.('tone'); if (!ctx || muted || ctx.state !== 'running') return; try { beep(f, f, len, type, v); beep(f * 2, f * 2, len * 0.5, 'sine', v * 0.25); } catch { /* sound is optional */ } }
export function sfx(name) { globalThis.__heard?.(name); if (!ctx || muted || ctx.state !== 'running') return; try { SFX[name]?.(); } catch { /* sound is optional */ } }
