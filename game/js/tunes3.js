// Chapter two's music and effects: every tune here was written from scratch for this game. Same song format as tunes.js (read its top note first).
// To use: Object.assign(SONGS2, SONGS3); Object.assign(VOICES2, VOICES3); Object.assign(BEATS2, BEATS3); and for effects Object.assign(SFX, SFX3(beep, hiss)).
//
// The jukebox only knows one song. Its hook (two knocks, a hop up, a tumble) is played angrily in juke, heard small and slow from the corner
// in the middle of bar, and comes back as a headache in canoe. That is on purpose.

// THE JUKEBOX'S ONE SONG, cut once as a clean eight bar record in C. Notes are written as in any tune; a 16 step bar is a bar of eight eighths.
const RECORD = {
  chords: 'C C F C C7 F7 D7_G7 C',
  tune: `E5.1' E5.1 G5.1> C5.2 D5.1 D#5.s E5.s C5.1 | A4.1' -.1 G4.1 A4.2 C5.1 -.2 | F5.1' F5.1 A5.1> C5.2 D5.1 F5.1 D5.1 | E5.1' -.1 C5.1 E5.2\\ -.3
    | G5.1 Bb5.1> G5.1 E5.2 C5.1 Bb4.1 C5.1 | A4.1 C5.1 Eb5.1 F5.2> Eb5.1 C5.1 A4.1 | F#5.1 A5.1> F#5.1 D5.1 G5.2 F5.1 D5.1 | C5.1' -.1 C5.1' G4.1 C5.1>' -.3`,
  low: `C2.1 C3.1' G2.1 C2.1 -.1 G2.1 A2.1 B2.1 | C2.1 C3.1' G2.1 C2.1 -.1 E2.1 G2.1 E2.1 | F2.1 F3.1' C3.1 F2.1 -.1 A2.1 C3.1 D3.1 | C2.1 C3.1' G2.1 C2.1 G2.1 Bb2.1 B2.1 -.1
    | C2.1 C3.1' Bb2.1 G2.1 -.1 E2.1 G2.1 Bb2.1 | F2.1 F3.1' Eb3.1 C3.1 -.1 A2.1 C3.1 Eb3.1 | D2.1 D3.1' F#2.1 A2.1 G2.1 G3.1' B2.1 D3.1 | C2.1 -.1 C2.1 G2.1 C2.1 -.1 G2.1 B2.1`,
  // the second player: a piano that heckles in the gaps
  heckle: `-.4 E4+Bb4.2? -.2 | -.6 E4+Bb4.1' E4+C5.1' | -.4 Eb4+A4.2? -.2 | -.5 G4.1' Bb4.1' B4.1' | E4+Bb4.1' -.2 E4+Bb4.1' -.2 E4+Bb4.1' -.1 | Eb4+A4.1' -.2 Eb4+A4.1' -.2 Eb4+A4.1' -.1 | F#4+C5.3 -.1 F4+B4.3 -.1 | -.5 E4+G4.1' F4+A4.1' E4+G4.1'`,
  // later rounds: the same tune an octave down through a torn speaker
  growl: `E4.1' E4.1 G4.1 C4.2 D4.1 D#4.s E4.s C4.1 | A3.1' -.1 G3.1 A3.2 C4.1 G3.1 Bb3.1 | F4.1' F4.1 A4.1 C4.2 D4.1 F4.1 D4.1 | E4.1' -.1 C4.1 E4.2 G3.1 Bb3.1 B3.1
    | G4.1 Bb4.1 G4.1 E4.2 C4.1 Bb3.1 C4.1 | A3.1 C4.1 Eb4.1 F4.2 Eb4.1 C4.1 A3.1 | F#4.1 A4.1 F#4.1 D4.1 G4.2 F4.1 D4.1 | C4.1' -.1 C4.1' G3.1 C4.1' G3.1 Bb3.1 B3.1`,
  stab: '..D...D...D...D.',
};
const HOP = { k: 'x.....x.x.....o.', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.', l: 'o.....o.....o...' };
const HOP2 = { k: 'x.....x.x...x...', s: '....X..o....X.oo', h: 'xox.xox.xox.xox.', l: 'x.....o.....o...' };
const RAGE = { k: 'x...x...x...x...', s: '..o.X.o...o.X.oo', h: 'x.x.x.x.x.x.x.x.', l: 'x.....x.....x...', y: 'o...............' };

const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const AT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const lift = (s, by) => s.replace(/([A-G])([#b]?)(\d?)/g, (_, n, a, o) => { const m = AT[n] + (a === '#' ? 1 : a ? -1 : 0) + by; return NAMES[(m + 24) % 12] + (o && +o + Math.floor(m / 12)); });
const long = k => (k > 1 ? k >> 1 : '') + (k & 1 ? 's' : ''); // sixteen steps a bar, written as eighths
// Drops the needle on the record. slow: how many of the song's tiny steps one eighth of the record takes (6 is lazy, 3 is frantic).
// grooves: which stretches to play, [from, to] in eighths of the record. A groove that doesn't start where the last one ended is a skip, and scratches.
// up: half steps, since a record that spins faster also goes sharp.
function spin(slow, up, grooves, beat, second) {
  const total = grooves.reduce((n, [a, b]) => n + (b - a) * slow, 0), bars = total / 16;
  if (bars % 1) throw new Error(`juke: ${total} steps don't fill whole bars`);
  const cut = put => { let at = 0, was = null; for (const [a, b] of grooves) { put(a, b, h => at + Math.ceil((Math.min(h, b) - a) * slow), was !== null && was !== a); at += (b - a) * slow; was = b; } };
  const tune = text => {
    const notes = []; let p = 0;
    for (const tok of text.replace(/\|/g, ' ').trim().split(/\s+/)) { const [, n, l, h, m] = /^([^.]+)\.(\d*)(s?)(.*)$/.exec(tok), len = +(l || 0) + (h ? 0.5 : 0); if (n !== '-') notes.push([p, len, n, m]); p += len; }
    const rows = Array.from({ length: bars }, () => []); let done = 0;
    const lay = (n, to, mark) => { let first = true; while (done < to) { const end = Math.min(to, (done >> 4) * 16 + 16); rows[done >> 4].push(`${first || n === '-' ? n : '_'}.${long(end - done)}${first ? mark : ''}`); done = end; first = false; } };
    cut((a, b, at) => { for (const [t, len, n, m] of notes) if (t >= a && t < b) { lay('-', at(t), ''); lay(lift(n, up), at(t + len), m); } });
    lay('-', total, '');
    return rows.map(r => r.join(' ')).join(' | ');
  };
  const grid = (get, skip) => { const out = Array(total).fill('.'); cut((a, b, at, jump) => { for (let h = a; h < b; h += 0.5) { const c = get(h); if (c !== '.') out[at(h)] = c; } if (skip) out[at(a)] = jump ? 'X' : '.'; }); return out.join('').match(/.{16}/g).join('|'); };
  const words = RECORD.chords.split(' ').map(w => w.split('_')), steps = [];
  cut((a, b, at) => { for (let h = a; h < b; h += 0.5) for (let i = at(h); i < at(h + 0.5); i++) { const w = words[Math.floor(h / 8)]; steps[i] = w[Math.floor((h % 8) / 8 * w.length)].replace(/^[A-G]/, r => lift(r, up)); } });
  const chords = Array.from({ length: bars }, (_, i) => { const w = steps.slice(i * 16, i * 16 + 16); return w.every(c => c === w[0]) ? w[0] : w.join('_'); }).join(' ');
  const drums = Object.fromEntries(Object.entries(beat).map(([d, row]) => [d, grid(h => row[(h * 2) % 16])]));
  const scratch = grid(() => '.', 1).replace(/X/g, '1');
  return { drums, part: { chords, tune: tune(RECORD.tune), tune2: tune(RECORD[second]), tune3: tune(RECORD.low), comp: [['chop', grid(h => RECORD.stab[(h * 2) % 16]), 1], ['scratch', scratch, 1.1]] } };
}
const again = (n, a, b) => Array(n).fill([a, b]);
const J1 = spin(6, 0, [[0, 24], ...again(3, 16, 19), [19, 32], [32, 43], ...again(2, 40, 43), [43, 60]], HOP, 'heckle');
const J2 = spin(5, 1, [[0, 27], ...again(2, 24, 27), [24, 40], ...again(3, 37, 40), [40, 64], ...again(2, 0, 5), [0, 4]], HOP2, 'heckle');
const J3 = spin(4, 2, [[0, 8], ...again(2, 5, 8), [8, 24], ...again(4, 16, 19), [24, 48], ...again(3, 45, 48), [48, 61], [0, 8], ...again(2, 4, 8), ...again(4, 6, 8)], RAGE, 'growl');
const J4 = spin(3, 3, [[0, 19], ...again(2, 16, 19), [24, 32], ...again(3, 0, 3), ...again(6, 0, 1)], RAGE, 'growl');

export const SONGS3 = {
  strip: { bpm: 90, swing: 0.33, echo: 0.8, late: 0.014, lead: 'mute', lead2: 'clean', low: 'upright', beat: 'amble', fill: 'amblefill', mix: { tune: 1, tune2: 0.8, comp: 1.25, low: 1.05, drums: 1.15 },
    form: 'A B A2',
    parts: {
      A: { chords: 'F6 D9 G9 C7 F6 Abdim Gm7_C7 F6',
        tune: `-.2 C5.1 C#5.1 D5.3/ A4.1 | _.2 F#4.1 A4.1 C5.2 B4.2\\ | -.2 D5.1 D#5.1 E5.3/ B4.1 | _.2 G4.1 Bb4.1 E5.2 D5.2\\ | -.1 F5.3~ D5.1 C5.1 A4.1 C5.1 | Ab4.1 B4.1 D5.1 F5.3> D5.2 | D5.2 Bb4.1 G4.1 -.1 E4.1 G4.1 Bb4.1 | A4.4~ -.4`,
        tune2: `-.8 | -.8 | -.8 | -.8 | -.8 | -.8 | -.8 | -.3 C4+A4.1' -.1 D4+A4.1' C4+G4.2`,
        bass: '1---3---5---6---|1---5---3---n---|8---6---5---3---|1---3---5---n---', comp: [['keys', '......D-....D-..|..D-......D-....', 0.8], ['chop', '....x.......x...', 0.4]] },
      B: { chords: 'Bb9 Bdim F/C D7 G9 G9 C7 C7', lead: 'clean', lead2: 'mute', beat: 'amble2', fill: 'amblestop', mix: { tune: 1.2, tune2: 0.8, comp: 1 },
        tune: `Bb4.2 D5.1 F5.1 -.1 Ab5.2 F5.1 | Ab5.3~ F5.1 D5.2 B4.2 | C5.2 A4.1 F4.1 -.1 C5.2 D5.1 | C5.3~ A4.1 F#4.3 -.1 | -.1 B4.1 D5.1 F5.1 A5.2 G5.1 F5.1 | D5.1' -.1 B4.1' -.1 G4.2 A4.1 B4.1 | C5.1 E5.1 G5.3~ E5.1 Bb4.2 | G4.1 A4.1 Bb4.1 B4.1 C5.3 -.1`,
        tune2: `-.8 | -.8 | -.8 | -.5 D5.1 C5.1 A4.1 | -.8 | -.8 | -.8 | -.8`,
        bass: '1---3---5---7---|1---3---5---n---', comp: [['keys', '..D-......D-....', 0.75], ['swell', 'D---------------', 0.6]] },
      A2: { chords: 'F6 D9 G9 C7 F6 Abdim Gm7_C7 F6_C7', beat: 'amble2',
        tune: `-.2 C5.1 C#5.1 D5.3/ A4.1 | _.2 F#4.1 A4.1 C5.1 E5.1 D5.2\\ | -.2 D5.1 D#5.1 E5.3/ B4.1 | _.2 G4.1 Bb4.1 G5.2 E5.2\\ | F5.1 A5.3~ F5.1 D5.1 C5.2 | B4.1 D5.1 F5.1 Ab5.3> F5.2 | D5.1 F5.1 D5.1 Bb4.1 -.1 G4.1 E4.1 G4.1 | F4.4~ -.4`,
        tune2: `-.8 | -.8 | -.8 | -.8 | C4+A4.8 | D4+B4.8 | Bb3+F4.4 Bb3+E4.4 | -.3 C5.1 A4.1 C5.1 Bb4.1 G4.1`,
        bass: '1---3---5---6---|1---5---3---n---|8---6---5---3---|1---3---5---n---', comp: [['keys', '......D-....D-..|..D-......D-..D-', 0.8], ['chop', '....x.......x...', 0.4]] },
    } },

  bar: { bpm: 78, swing: 0.26, echo: 0.7, late: 0.018, loud: 0.92, lead: 'wobble', lead2: 'keys', low: 'upright', beat: 'brushes', fill: 'brushfill', mix: { tune: 0.8, tune2: 0.6, comp: 0.85, low: 1, drums: 1 },
    form: 'A B A2',
    parts: {
      A: { chords: 'Eb Gm7 Ab Abm6 Eb/Bb C7 Fm7_Bb7 Eb',
        tune: `-.2 Bb4.3 G4.1 Ab4.1 Bb4.1 | D5.4~ -.1 C5.1 Bb4.2 | C5.3 Eb5.1 C5.2 Ab4.2 | F4.5~ -.3 | -.2 G4.2 Bb4.1 Eb5.2 D5.1 | Bb4.3 C5.1 E4.4~ | Ab4.2 C5.1 Eb5.1 D5.2 Ab4.1 F4.1 | G4.5~ -.3`,
        tune2: `-.8 | -.8 | -.8 | -.4 Ab4.1 B4.1 Eb5.2? | -.8 | -.8 | -.8 | -.4 Bb4.1 C5.1 G4.2?`,
        bass: '1-------5---....|1-------3---n...', comp: [['keys', 'D-------..D-----', 0.8]] },
      B: { chords: 'Ab Eb C7 Fm7 Abm6 Eb/G F7 Bb7', lead: 'tin', lead2: 'wobble', beat: 'brushes2', mix: { tune: 0.8, tune2: 0.42, comp: 0.72 },
        tune: `C5.2 C5.2 Eb5.2 Ab4.2 | _.1 Bb4.1 C5.1 Bb4.1 G4.3 -.1 | Bb4.2 Bb4.2 C5.2 E4.2 | _.1 F4.1 G4.1 Ab4.1 C5.3~ -.1 | B4.2 B4.2 Eb5.2 Ab4.2 | _.1 Ab4.1 Bb4.1 C5.1 Eb5.3~ -.1 | C5.2 A4.1 Eb4.1 F4.2 A4.2 | D5.3 C5.1 Ab4.2 F4.2`,
        tune2: `C4+Eb4.8 | Bb3+Eb4.8 | C4+E4.8 | C4+Eb4.8 | B3+Eb4.8 | Bb3+Eb4.8 | A3+Eb4.8 | Ab3+D4.8`,
        bass: '1-------5---1---|1-------5---n...', comp: [['strum', 'D-------..D---U-', 0.62]] },
      A2: { chords: 'Eb Gm7 Ab Abm6 Eb/Bb C7 Fm7_Bb7 Eb_Bb7', beat: 'brushes2',
        tune: `-.2 Bb4.3 G4.1 Ab4.1 Bb4.1 | D5.3~ F5.1 D5.2 Bb4.2 | C5.3 Eb5.1 C5.2 Ab4.2 | B4.3 Ab4.1 F4.3~ -.1 | -.2 G4.2 Bb4.1 Eb5.1 G5.2 | E5.3 C5.1 Bb4.4~ | Ab4.1 C5.1 Eb5.2 D5.1 C5.1 Ab4.2 | Eb4.5~ -.3`,
        tune2: `-.8 | -.8 | -.8 | -.8 | -.8 | -.4 G4.1 E4.1 C4.2? | -.8 | -.4 G4.1 Bb4.1 D5.2?`,
        bass: '1-------5---3---|1-------3---n...', comp: [['keys', 'D-------..D---..', 0.8], ['strum', '....D-......D-..', 0.4]] },
    } },

  // Each round is quicker and a half step sharper (about 125, 150, 188 then 250 beats a minute), then the needle drags and it starts over. bpm only sets the size of the tiny steps.
  juke: { bpm: 375, swing: 0, echo: 0.4, late: 0, lead: 'jaw', lead2: 'keys', lead3: 'slap', low: 'slap', bass: '................', beat: 'none', mix: { tune: 1.05, tune2: 0.72, tune3: 1, comp: 0.95, drums: 0.76 },
    form: 'R1 R2 R3 R4 DRAG',
    parts: {
      R1: { ...J1.part, beat: 'juke1' },
      R2: { ...J2.part, beat: 'juke2' },
      R3: { ...J3.part, beat: 'juke3', lead2: 'fuzz', mix: { tune2: 0.5 } },
      R4: { ...J4.part, beat: 'juke4', lead2: 'fuzz', mix: { tune2: 0.5 } },
      DRAG: { chords: 'C7 C7 G7', beat: 'jukedrag', lead2: 'fuzz',
        tune: `G5.1 F#5.1 F5.1 E5.1s D#5.1s D5.2 | C#5.2 C5.2s B4.3s | A#4.4\\ -.4`,
        tune2: `G4.1 F#4.1 F4.1 E4.1s D#4.1s D4.2 | C#4.2 C4.2s B3.3s | A#3.4\\ -.4`,
        tune3: `C2.8 | _.8 | G2.4\\ -.4`, comp: [['scratch', '1...............|................|..........1.....', 1.1]] },
    } },

  canoe: { bpm: 66, swing: 0.1, echo: 1, late: 0.02, loud: 0.8, lead: 'clean', lead2: 'whistle', low: 'upright', beat: 'paddle', mix: { tune: 1.2, tune2: 0.4, comp: 0.7, low: 0.8, drums: 2.4 },
    form: 'A',
    parts: {
      A: { chords: 'Fmaj7 Dm9 Bbmaj7 Csus',
        tune: `A4.2 A4.1 C5.1 F4.3~ -.1 | -.1 G4.1 A4.1 E4.4~ -.1 | D5.3/ C5.1 A4.2 F4.2 | G4.6~ -.2`,
        tune2: `-.8 | -.8 | -.8 | -.2 C5.5/~ -.1`,
        bass: '1-------5-------|1---------------|1-------5-------|1-----------....', comp: [['strum', 'D---------U-----|D---------------|D---------U-----|D-----------....', 0.75], ['swell', 'D---------------|D---------------|D---------------|D-----------....', 0.6]] },
    } },
};
export const TUNE_NAMES3 = Object.keys(SONGS3);

export const VOICES3 = {
  mute: { kind: 'pipe', v: 0.13, h: [0.55, 0.75, 0.9, 1, 0.75, 0.5, 0.34, 0.2, 0.12], a: 0.03, d: 0.18, s: 0.82, r: 0.07, vib: 0.008, rate: 5.1, trem: 0.06, scoop: 0.7, air: 0.1, drive: 1.3, lo: 58, hi: 74, max: 2 }, // a horn with a hat over it
  keys: { kind: 'pipe', v: 0.16, h: [1, 0.62, 0.42, 0.32, 0.22, 0.15, 0.09, 0.05], h2: [1, 0.34, 0.14, 0.06], a: 0.004, d: 0.95, s: 0.12, r: 0.12, dull: 5, vib: 0.0012, rate: 4, air: 0.012, twin: 1.0052, drive: 1.2, lo: 55, hi: 73, max: 4 }, // the bar's tired upright
  wobble: { kind: 'pipe', v: 0.14, h: [1, 0.55, 0.36, 0.44, 0.06, 0.2, 0.02, 0.12], a: 0.04, d: 0.25, s: 0.9, r: 0.1, vib: 0.011, rate: 4.3, trem: 0.3, scoop: 0.3, air: 0.05, twin: 1.006, drive: 1.3, lo: 55, hi: 72, max: 3 },
  tin: { kind: 'pipe', v: 0.1, h: [0.22, 0.6, 1, 0.55, 0.5, 0.26, 0.14], a: 0.012, d: 0.3, s: 0.6, r: 0.08, vib: 0.009, rate: 3.1, trem: 0.12, air: 0.09, twin: 1.004, drive: 1.6, lo: 60, hi: 78, max: 2 }, // a small speaker across the room
  jaw: { kind: 'pipe', v: 0.15, h: [1, 0.9, 0.74, 0.6, 0.48, 0.34, 0.26, 0.18, 0.12, 0.07], a: 0.007, d: 0.14, s: 0.72, r: 0.035, vib: 0.009, rate: 7.4, trem: 0.16, scoop: 0.4, air: 0.05, twin: 1.009, drive: 2.6, lo: 58, hi: 76, max: 2 },
  scratch: { kind: 'pipe', v: 0.1, h: [0.4, 0.2, 0.6, 0.3, 0.7, 0.4, 0.5], a: 0.004, d: 0.05, s: 0.6, r: 0.07, vib: 0.35, rate: 9, scoop: 12, air: 2.4, drive: 2, lo: 70, hi: 80, max: 1 },
};

export const BASS3 = {}; // the basslines are all written out in the songs

export const BEATS3 = {
  amble: { k: 'x.......o.......|x.......o.....o.', h: 'x...x.o.x...x.o.', c: '....o.......o...', b: '................|..............o.' },
  amble2: { k: 'x.......o.......|x.....o.x.......', h: 'x...x.o.x...x.o.', c: '....o.......o...', b: '....x..o....x...|....x.......x.oo', w: 'x.......x.......' },
  amblefill: { k: 'x.......x.......', h: 'x...x...x.......', b: '....x...x.o.x.ox', d: '..............o.' },
  amblestop: { k: 'x...............', h: 'x...x...........', g: '......x...x...x.', b: '....x...........' },
  brushes: { k: 'x.........o.....', w: 'x.......x.......', b: '....x.......x...|....x..o....x...' },
  brushes2: { k: 'x.........o.....|x.....o...o.....', w: 'x.......x.......', b: '....x..o....x...|....x.......x..o', h: '..o...o...o...o.' },
  brushfill: { k: 'x...............', w: 'x...............', b: '....x...o.o.x...', h: '........x.....o.' },
  juke1: J1.drums, juke2: J2.drums, juke3: J3.drums, juke4: J4.drums,
  jukedrag: { k: 'X...............|....x...........|x...............', s: 'X...............|................|................', y: 'x...............|................|................', v: '................|................|x...............' },
  paddle: { w: 'x...............|........x.......|x...............|................', p: '..........o...x.|......x.........|............o...|......o...x.....', b: '................|................|................|................' },
};

// EFFECTS, made only from audio.js's beep(from Hz, to Hz, seconds, wave, loudness, start) and hiss(seconds, from Hz, to Hz, loudness, start, narrowness)
export function SFX3(beep, hiss) {
  const vary = x => 1 + (Math.random() - 0.5) * x;
  return {
    // a sign that can't decide: two sputters, then a hum that sags
    neon: () => { [[0, 0.05], [0.09, 0.03], [0.2, 0.62]].forEach(([t, l], i) => { beep(120, 119, l, 'sawtooth', 0.075, t); beep(240.7, 240, l, 'square', 0.03, t); beep(961, 955, l * 0.8, 'sawtooth', 0.014, t); hiss(0.018, 3900 * vary(0.2), 2600, 0.3 - i * 0.05, t, 2.5); }); hiss(0.4, 3000, 2700, 0.035, 0.2, 6); },
    // glug, glug, glug, each a little higher as the glass fills, and a head of foam
    pour: () => { let t = 0; for (let i = 0; i < 8; i++) { const f = (230 + i * 34) * vary(0.1); beep(f, f * 1.75, 0.07, 'sine', 0.2 - i * 0.008, t); beep(f * 2.3, f * 3.1, 0.04, 'sine', 0.05, t + 0.02); t += 0.1 * vary(0.25); } hiss(0.95, 900, 2300, 0.12, 0, 2.2); hiss(0.45, 3600, 3000, 0.06, 0.78, 0.9); },
    dart: () => { hiss(0.12, 1100, 3000, 0.16, 0, 2.5); beep(225, 88, 0.07, 'triangle', 0.36, 0.13); hiss(0.03, 1900, 800, 0.5, 0.13, 1.1); [0, 0.032, 0.064, 0.096].forEach((d, i) => beep(148, 146, 0.03, 'triangle', 0.11 - i * 0.024, 0.17 + d)); },
    // one stroke down, one across, and a squeak nobody asked for
    chalk: () => { for (let i = 0; i < 7; i++) hiss(0.03, 2500 * vary(0.25), 2100, 0.32 + (i % 2) * 0.1, i * 0.021, 1.8); for (let i = 0; i < 10; i++) hiss(0.03, (2700 + i * 70) * vary(0.2), 2500, 0.38, 0.23 + i * 0.02, 1.8); beep(2050, 2480, 0.06, 'sine', 0.045, 0.37); hiss(0.02, 1500, 900, 0.3, 0, 1); hiss(0.02, 1500, 900, 0.3, 0.23, 1); },
    // the big handle creaks, slams over, and the building takes a breath
    breaker: () => { beep(150, 205, 0.13, 'sawtooth', 0.035); hiss(0.05, 1300, 900, 0.18, 0.02, 3); beep(175, 40, 0.3, 'triangle', 0.42, 0.17); beep(92, 38, 0.2, 'square', 0.09, 0.17); hiss(0.09, 1900, 320, 0.75, 0.17, 0.8); beep(870, 850, 0.11, 'triangle', 0.09, 0.175); beep(1310, 1290, 0.07, 'triangle', 0.06, 0.18); hiss(0.05, 4200, 2600, 0.24, 0.24, 1.5); beep(38, 60, 0.95, 'sawtooth', 0.12, 0.32); beep(76, 120, 0.95, 'triangle', 0.13, 0.32); beep(152, 240, 0.9, 'square', 0.022, 0.36); },
    // back, forth, back, and a bump as it lands in the wrong groove
    needle: () => { [[0, 0.09, 700, 3100], [0.1, 0.07, 2900, 800], [0.18, 0.17, 600, 3900]].forEach(([t, l, a, b]) => { hiss(l, a, b, 0.48, t, 2.6); beep(a * 0.42, b * 0.42, l, 'sawtooth', 0.055, t); }); beep(120, 62, 0.08, 'triangle', 0.3, 0.38); hiss(0.02, 2600, 1500, 0.25, 0.38, 1.2); hiss(0.016, 3300, 2500, 0.14, 0.52, 2); hiss(0.016, 3300, 2500, 0.09, 0.66, 2); },
    // in the slot, down the chute, into the pile
    coindrop: () => { hiss(0.025, 3400, 2200, 0.22, 0, 2.5); beep(2380, 2350, 0.06, 'triangle', 0.1); [0.09, 0.15, 0.2, 0.245].forEach((t, i) => { const f = (1980 - i * 190) * vary(0.05); beep(f, f * 0.98, 0.045, 'triangle', 0.1, t); hiss(0.014, 2300, 1500, 0.12, t, 2); }); beep(330, 190, 0.06, 'triangle', 0.22, 0.33); beep(2790, 2765, 0.2, 'triangle', 0.1, 0.34); beep(4140, 4110, 0.12, 'sine', 0.04, 0.34); beep(2210, 2200, 0.13, 'triangle', 0.06, 0.41); },
  };
}
