// Chapter one's music and effects: every tune here was written from scratch for this game, and code plays all of it.
//
// HOW A SONG IS WRITTEN (the same idea as SONGS in audio.js, with more to play with)
//   bpm        quarter notes a minute          swing    how late the second eighth of a beat comes, 0 to 0.33 of an eighth
//   form       the parts in order, 'A A2 B'    parts    each part is a set of the fields below; a field left out of a part comes from the song
//   chords     one word per bar, 'G Em7 C_D7 G/B': _ splits a bar into halves, / names another bass note
//   tune       the melody, bars split by |, notes as note.length. Lengths are eighths and a bar adds up to 8.
//                E5.3  three eighths     E5.s  a sixteenth     E5.1s  an eighth and a half     B4+D5.2  two notes at once
//                -.2   a rest            _.2   keep holding the last note, over a bar line too
//              Marks after the length: ~ wide shake, / slide up into it, \ fall off the end, > louder, ' cut short, ? quieter
//   tune2, tune3   more melody lines        lead, lead2, lead3   which voice plays each
//   bass       sixteen steps a bar, | between bars that take turns: 1 root, 3 third, 5 fifth, 6 sixth, 7 flat seventh, 8 octave,
//              n a half step under the next bar's root, - keep holding, . silence. A name from BASS2 also works.
//   low        which voice plays the bass
//   comp       a list of [voice, pattern, loudness]. Sixteen steps a bar, | as above: D strum down, U strum up, x muted scratch,
//              1 to 5 a single note of the chord, counted from the lowest, - keep holding, . silence
//   beat       a name from BEATS2           fill     a name from BEATS2 that takes over in the part's last bar
//   mix        loudness of each layer: tune, tune2, tune3, low, comp, drums      echo   how much echo      late  how lazy the snare is, in seconds
//   loud       1 is the same loudness as every other song (each is levelled by itself); 0.8 would sit it back
export const TUNE_RATE = 24000;
const R = TUNE_RATE, TAU = 6.283185307;
const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const KINDS = { '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 9: [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], add9: [0, 4, 7, 14], sus: [0, 5, 7], dim: [0, 3, 6, 9], aug: [0, 4, 8] };
const midi = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); if (!m) throw new Error('bad note ' + n); return SEMI[m[1]] + (+m[2] + 1) * 12; };
const hz = m => 440 * 2 ** ((m - 69) / 12);

// The two roommates' tune is a six note stumble: up on the sixth, down a step, a hiccup, then a scramble that stops on the wrong step.
// It is the hook of block, and turns up slowed down in front, minor in flat and scrap, broken in wired and settled in after. The landlord has a tune of his own.
export const SONGS2 = {
  front: { bpm: 84, swing: 0.12, echo: 0.9, late: 0.012, lead: 'surf', lead2: 'organ', low: 'upright', beat: 'dusk', fill: 'duskfill', mix: { tune: 1.3, tune2: 0.62, comp: 0.72, drums: 0.88 },
    form: 'A B A2',
    parts: {
      A: { chords: 'Em9 A7 Cmaj7 B7 Em7 A7 C_B7 Em',
        tune: `-.1 B4.1 E5.3/ D5.1 B4.2 | C#5.3 B4.1 A4.1 G4.1 E4.2 | -.1 G4.1 B4.2 E5.2 D5.1 B4.1 | D#5.4~ -.1 B4.1 A4.1 F#4.1 | G4.1 B4.1 E5.3 F#5.1 G5.2 | E5.3 C#5.1 B4.1 A4.1 G4.2 | E4.1 G4.1 C5.2 B4.1 A4.1 F#4.1 D#4.1 | E4.5~ -.3`,
        bass: '1-----5-8---5-..|1-----5-7---5-n.', comp: [['strum', 'D-----..x-D-x.U.|D-----..x-D-..U-', 0.8]] },
      B: { chords: 'G D/F# C G Am7 Cm6 G_E7 Am7_B7', beat: 'dusk2', lead: 'organ', lead2: 'surf',
        tune: `E5.3 D5.1 -.1 G4.1 A#4.s B4.s A4.1 | _.4 -.2 D4.1 F#4.1 | A5.3 G5.1 -.1 C5.1 D#5.s E5.s D5.1 | _.2 B4.4 G4.2 | C5.2 E5.2 G5.3 E5.1 | D#5.3~ C5.1 A4.2 G4.2 | B4.2 D5.2 E5.2 G#4.2 | C5.2 A4.2 B4.2 D#5.2`,
        tune2: `-.8 | -.3 A4.1 D5.1 F#5.1 A5.2~ | -.8 | -.4 D5.1 B4.1 G4.2 | -.4 E4.1 G4.1 A4.1 C5.1 | -.8 | -.8 | -.4 F#4.s F#4.s A4.s A4.s B4.s B4.s D#5.s D#5.s`,
        mix: { tune: 0.8, tune2: 0.8, comp: 0.8 },
        bass: '1---..5-8---5-n.', comp: [['strum', 'D---x-U-x-D-x-U-', 0.75], ['swell', 'D---------------', 0.7]] },
      A2: { chords: 'Em9 A7 Cmaj7 B7 Em7 A7 C_B7 B7', beat: 'dusk2',
        tune: `-.1 B4.1 E5.3/ D5.1 B4.2 | C#5.3 B4.1 A4.1 G4.1 E4.2 | -.1 G4.1 B4.2 G5.2 F#5.1 E5.1 | D#5.4~ -.1 B4.1 C5.1 D#5.1 | E5.1 G5.1 B5.3\\ F#5.1 G5.2 | E5.3 C#5.1 B4.1 A4.1 G4.2 | E5.1 G5.1 C5.2 B4.1 A4.1 F#4.1 A4.1 | B4.5~ -.3`,
        tune2: `-.8 | E4.4 G4.4 | -.8 | F#4.4 A4.4 | G4.8 | G4.4 E4.4 | E4.4 D#4.4 | D#4.2 F#4.2 A4.4`,
        bass: '1-----5-8---5-..|1-----5-7---5-n.', comp: [['strum', 'D---x-U-x-D-x-U-', 0.8]] },
    } },

  flat: { bpm: 96, swing: 0.28, echo: 0.6, late: 0.016, lead: 'organ', lead2: 'twang', low: 'upright', beat: 'drip', fill: 'dripfill', mix: { tune: 0.82, tune2: 0.75, comp: 0.8, low: 1.05 },
    form: 'A B A2',
    parts: {
      A: { chords: 'Dm9 G9 Dm9 G9 Bbmaj7 A7 Dm7 A7',
        tune: `B4.3/ A4.1 -.1 D4.1 F4.1 G4.1 | E4.3~ -.5 | B4.3/ A4.1 -.1 D5.1 C5.1 A4.1 | B4.3~ -.5 | D5.3/ C5.1 -.1 A4.1 F4.2 | G4.2 F4.1 E4.1 C#4.3 -.1 | D4.1 F4.1 A4.1 C5.2 A4.1 F4.1 D4.1 | E4.3\\ -.5`,
        tune2: `-.8 | -.4 D4.1 F4.1 G4.1 B4.1 | _.1 -.7 | -.4 A4.1 G4.1 F4.1 D4.1 | -.8 | -.8 | -.8 | -.3 A3.s C4.s C#4.1 E4.1 G4.1 A#4.1`,
        bass: '1-----..5---6-..|1-----..5---n-..', comp: [['chop', '....x.......x...', 0.7]] },
      B: { chords: 'F C/E Bb F Gm7 C7 F_A7 Dm7_A7', lead: 'clean', lead2: 'organ', beat: 'drip2', mix: { tune: 1.15, tune2: 0.5, comp: 0.8, low: 1 },
        tune: `-.1 C5.1 A4.1 C5.1 D5.2 F5.1 D5.1 | C5.3 G4.3 A4.1 Bb4.1 | D5.2 Bb4.1 D5.1 F5.3 D5.1 | C5.4~ -.2 A4.1 C5.1 | Bb4.2 D5.1 F5.2 D5.1 Bb4.2 | E5.2 C5.1 D5.1 Bb4.1 G4.1 E4.2 | A4.2 F4.1 A4.1 C#5.2 E5.1 G5.1 | F5.2 D5.2 C#5.3~ -.1`,
        tune2: `-.8 | -.8 | -.8 | -.2 F4+A4.1' -.1 F4+C5.2 -.2 | -.8 | -.8 | F4+A4.4 G4+A4.4 | F4+A4.4 E4+G4.4`,
        bass: '1---..5-8---5-n.', comp: [['strum', 'D...x.U.D-..x.U.', 0.7]] },
      A2: { chords: 'Dm9 G9 Dm9 G9 Bbmaj7 C7 F6 A7', beat: 'drip2',
        tune: `B4.3/ A4.1 -.1 D4.1 F4.1 G4.1 | E4.3~ -.5 | B4.3/ A4.1 -.1 D5.1 C5.1 E5.1 | D5.3~ -.5 | D5.3/ F5.1 -.1 D5.1 A4.2 | E5.3 D5.1 C5.1 Bb4.1 G4.2 | A4.3 C5.1 -.1 D5.1 F4.1 A4.1 | G4.3~ -.5`,
        tune2: `-.8 | -.4 D4.1 F4.1 G4.1 B4.1 | _.1 -.7 | -.4 A4.1 B4.1 D5.1 F5.1\\ | -.8 | -.8 | -.8 | -.3 E5.1 D#5.1 C#5.1 A4.1 E4.1`,
        bass: '1-----..5---6-..|1-----..5---n-..', comp: [['chop', '....x.......x.x.', 0.7], ['strum', 'D.......D-..x...', 0.55]] },
    } },

  block: { bpm: 108, swing: 0.2, echo: 0.6, late: 0.01, lead: 'twang', lead2: 'organ', low: 'slap', beat: 'stroll', fill: 'strollfill', mix: { tune: 1.15, tune2: 0.62, comp: 0.72, drums: 0.85 },
    form: 'A A2 B C',
    parts: {
      A: { chords: 'G G C9 G Em7 A7 C_D7 G',
        tune: `E5.3/ D5.1 -.1 G4.1 A#4.s B4.s A4.1 | _.2 -.6 | A5.3/ G5.1 -.1 C5.1 D#5.s E5.s D5.1 | _.1 B4.1 D5.1 B4.1 G4.2 -.2 | G5.2 F#5.1 D5.1 -.1 E5.1 G5.1 E5.1 | C#5.3~ B4.1 A4.1 C#5.1 E5.1 G5.1 | E5.2 D5.1 C5.1 -.1 A4.1 C5.1 F#4.1 | G4.3 -.5`,
        tune2: `-.8 | -.3 B4+D5.1' -.1 D5+G5.2 -.1 | -.8 | -.6 F4+B4.1' G4+B4.1' | -.8 | -.8 | -.8 | -.3 F4+B4.1' -.1 G4+B4.1' G4+B4.1' -.1`,
        bass: '1--.5-.65-.1..n.|1--.5-.68-.5..n.', comp: [['strum', '....D...x...D.U.', 0.7], ['chop', 'x.x...x.x.x...x.', 0.45]] },
      A2: { chords: 'G G C9 G C Cm6 G_E7 A7_D7', beat: 'stroll2',
        tune: `E5.3/ D5.1 -.1 G4.1 A#4.s B4.s A4.1 | _.2 -.3 D4.1 G4.1 A4.1 | A5.3/ G5.1 -.1 C5.1 D#5.s E5.s D5.1 | _.1 B4.1 D5.1 G5.1 D5.2 -.2 | E5.2 G5.1 E5.1 -.1 C5.1 E5.1 G5.1 | A5.3~ G5.1 D#5.2 C5.2 | D5.1 B4.1 -.1 D5.1 E5.2 G#4.1 B4.1 | C#5.1 A4.1 E4.1 G4.1 F#4.3 -.1`,
        tune2: `-.8 | -.3 B4+D5.1' -.4 | -.8 | -.6 D5+F5.1' D5+G5.1' | E4+G4.8 | Eb4+A4.8 | -.8 | -.4 C5.1 A4.1 C5.1 D5.1`,
        bass: '1--.5-.65-.1..n.|1--.5-.68-.5..n.', comp: [['strum', 'D.x.D.xUx.D.D.xU', 0.75], ['chop', 'x.x...x.x.x...x.', 0.35]] },
      B: { chords: 'C G/B Am7 G C G/B A7 D7', lead: 'organ', lead2: 'twang', beat: 'stroll2', fill: 'stop', mix: { tune: 0.72, tune2: 0.7, comp: 0.75 },
        tune: `E5.2/ G5.4 A5.1 G5.1 | D5.4~ -.2 B4.1 D5.1 | C5.2 E5.4 D5.1 C5.1 | B4.4~ -.2 G4.1 B4.1 | C5.2 E5.2 G5.2 B5.2 | A5.3 G5.1 D5.3 -.1 | C#5.1 E5.1 G5.1 A5.2 G5.1 E5.2 | F#5.4\\ -.4`,
        tune2: `-.8 | -.3 G4.s A4.s B4.1 D5.1 -.2 | -.8 | -.3 D4.s E4.s G4.1 B4.1 -.2 | -.8 | -.5 B4.s A4.s G4.1 D4.1 | -.8 | -.4 A3.s A3.s C4.s C4.s D4.s D4.s F#4.s F#4.s`,
        bass: '1--.1-.55-.58-n.', comp: [['strum', 'D..Ux.D.D..Ux.DU', 0.8]] },
      C: { chords: 'G7 G7 C7 G7 Eb7 D7 Am7 D7', lead: 'whistle', lead2: 'fuzz', beat: 'corner', fill: 'strollfill', mix: { tune: 0.95, tune2: 0.6, comp: 1.1, low: 1.05, drums: 0.9 },
        tune: `G5.1' -.1 G5.1 A5.1 -.1 F5.1 D5.1 F5.1 | G5.3~ -.5 | E5.1' -.1 E5.1 G5.1 -.1 Bb5.1 A5.1 G5.1 | D5.3~ -.5 | G5.2 F5.1 D#5.1 -.1 A#4.1 C#5.1 D#5.1 | D5.4~ -.4 | C5.1 E5.1 G5.2 _.1 E5.1 C5.1 E5.1 | D5.2 C5.1 A4.1 F#4.1 A4.1 C5.1 D5.1`,
        tune2: `-.8 | -.4 G3.s A#3.s C4.s C#4.s D4.1 F4.1' | -.8 | -.4 D4.s C#4.s C4.s A#3.s G3.1 F3.1' | -.8 | -.4 F#3.s A3.s C4.s D4.s F#4.1 A4.1' | -.8 | -.8`,
        bass: '1.1.....1.7.8...|1.1...5.6-7.8.n.', comp: [['chop', 'x...x.x.x...x.xx', 0.5], ['organ', '....D.......D.D.', 0.28]] },
    } },

  scrap: { bpm: 146, swing: 0, echo: 0.5, late: 0, lead: 'surf', lead2: 'fuzz', low: 'pick', beat: 'garage', fill: 'garagefill', mix: { tune: 1.35, tune2: 0.62, comp: 0.8, low: 1, drums: 0.72 },
    form: 'A A2 B C',
    parts: {
      A: { chords: 'Am Am Dm6 Am Am F E7 E7',
        tune: `F#5.2> E5.1 -.1 A4.1 C5.1 D5.1 B4.1 | _.2 E4.1 G4.1 A4.3 -.1 | B5.2> A5.1 -.1 D5.1 F5.1 G5.1 E5.1 | _.2 C5.1 D5.1 D#5.1 E5.2 -.1 | F#5.2> E5.1 -.1 A4.1 C5.1 D5.1 B4.1 | A5.2 G5.1 F5.1 -.1 C5.1 F5.1 A5.1 | G#5.2 F5.1 E5.1 -.1 D5.1 B4.1 G#4.1 | E4.s E4.s G#4.s G#4.s B4.s B4.s D5.s D5.s E5.s E5.s G#5.s G#5.s B5.2\\`,
        bass: '1.1.1.8.1.1.7.8.|1.1.1.8.1.5.7.n.', comp: [['garage', 'D-..x.D-..U.D.x.|D-..x.D-..U.D.UU', 0.8]] },
      A2: { chords: 'Am Am Dm6 Am F G Am E7', beat: 'garage2',
        tune: `F#5.2> E5.1 -.1 A4.1 C5.1 D5.1 B4.1 | _.2 E4.1 G4.1 A4.1 C5.1 E5.1 -.1 | B5.2> A5.1 -.1 D5.1 F5.1 G5.1 E5.1 | _.2 C5.1 A4.1 D#5.1 D5.2 -.1 | C5.s C5.s F5.s F5.s A5.2 G5.1 F5.2 C5.1 | D5.s D5.s G5.s G5.s B5.2 A5.1 G5.2 D5.1 | C6.2> B5.1 A5.1 -.1 E5.1 C5.1 A4.1 | B4.2 D5.2 G#5.3~ -.1`,
        tune2: `-.8 | -.8 | -.8 | -.8 | A3+C4.8 | B3+D4.8 | C4+E4.8 | B3+E4.4 G#3+D4.4`,
        bass: '1.1.1.8.1.1.7.8.|1.1.1.8.1.5.7.n.', comp: [['garage', 'D-..x.D-..U.D.x.|D-..x.D-..U.D.UU', 0.8]] },
      B: { chords: 'C G Dm7 Am F C Bb E7', lead: 'organ', lead2: 'surf', beat: 'garage2', mix: { tune: 0.95, tune2: 0.75, comp: 0.72, drums: 0.72 },
        tune: `G5.3 E5.1 -.1 C5.1 D5.1 E5.1 | D5.3 B4.2 G4.1 A4.1 B4.1 | F5.3 D5.1 -.1 A4.1 C5.1 D5.1 | E5.5~ -.1 C5.1 E5.1 | A5.3 F5.1 -.1 C5.1 F5.1 A5.1 | G5.2 E5.1 G5.2 E5.1 C5.2 | Bb5.3 A5.1 F5.1 D5.1 F5.2 | E5.2 G#5.2 B5.3\\ -.1`,
        tune2: `-.8 | -.4 B3.s B3.s D4.s D4.s G4.s G4.s B4.s B4.s | -.8 | -.5 E4.s E4.s A4.s A4.s C5.s C5.s | -.8 | -.4 C4.s C4.s E4.s E4.s G4.s G4.s C5.s C5.s | -.8 | -.8`,
        bass: '1.1.5.5.1.1.5.n.', comp: [['garage', 'D-U-x-U-D-U-x-UU', 0.8]] },
      C: { chords: 'Am Am F F Am Am Bb E7', lead: 'fuzz', lead2: 'organ', beat: 'floor', mix: { tune: 1.1, tune2: 0.8, comp: 0.7, drums: 0.66 },
        tune: `A3.1 A3.1 C4.1 A3.1 -.1 D4.1 D#4.1 A3.1 | A3.1 A3.1 C4.1 A3.1 -.1 G3.1 E3.2 | F3.1 F3.1 A3.1 F3.1 -.1 C4.1 D4.1 F3.1 | F3.1 F3.1 A3.1 C4.1 -.1 D4.1 D#4.1 E4.1 | A3.1 A3.1 C4.1 A3.1 -.1 D4.1 D#4.1 A3.1 | A3.1 A3.1 C4.1 A3.1 -.1 G3.1 E3.2 | A#3.2 D4.1 F4.2 D4.1 A#3.2 | E4.2 D4.2 B3.2 G#3.2`,
        tune2: `-.8 | -.3 C5+E5.1' -.1 C5+E5.1' D5+F#5.1' -.1 | -.8 | -.3 A4+C5.1' -.1 A4+C5.1' C5+F5.1' -.1 | -.8 | -.3 E5+A5.1' -.1 E5+A5.1' D5+F#5.1' -.1 | D5+F5.6 -.2 | -.2 B4+D5.2 D5+G#5.2 G#5+B5.2`,
        bass: '1.1.1.1.1.1.1.1.', comp: [['chop', 'x.xxx.xxx.xxx.xx', 0.6]] },
    } },

  landlord: { bpm: 128, swing: 0, echo: 0.7, late: 0, lead: 'grand', lead2: 'kazoo', low: 'tuba', beat: 'pomp', fill: 'pompfill', mix: { tune: 0.95, tune2: 0.6, comp: 0.75, low: 1.05, drums: 0.8 },
    form: 'A B A2 C',
    parts: {
      A: { chords: 'Cm G7 Cm D7_G7 Ab Eb D7_G7 Cm',
        tune: `G4.1s Ab4.s G4.1' Eb5.3> D5.2 | C5.s D5.s B4.1' G4.2 F4.1s G4.s D4.2 | Eb4.1s F4.s G4.1' C5.3> Eb5.2 | D5.1 C5.1 A4.1 F#4.1 G4.3 -.1 | C5.1s Db5.s C5.1' Ab5.3> G5.2 | F5.s G5.s Eb5.1' Bb4.2 G4.1s Bb4.s Eb5.2 | D5.1 F#5.1 A5.1 C6.1 B5.2 Ab5.2 | G5.1 F5.s Eb5.s D5.1 B4.1 C5.2' -.2`,
        bass: '1.....5.1...5...|1.....5.1...n...', comp: [['strum', '....D.......D.U.', 0.7], ['chop', '....x.x.....xxxx', 0.5]] },
      B: { chords: 'Fm Cm Fm Cm Db Cm D7 G7', lead: 'twang', lead2: 'kazoo', beat: 'sneak', mix: { tune: 0.9, tune2: 0.62, comp: 0.6, low: 0.95 },
        tune: `F4.s Ab4.s C5.s Ab4.s F4.1' -.1 C5.s Db5.s C5.1' -.2 | Eb4.s G4.s C5.s G4.s Eb4.1' -.1 G4.s Ab4.s G4.1' -.2 | F4.s Ab4.s C5.s F5.s Ab5.1' -.1 G5.s F5.s C5.1' -.2 | D5.s Eb5.s D5.s C5.s B4.1' -.1 C5.1' -.3 | -.8 | -.8 | F#4.s A4.s C5.s D5.s F#5.1' -.1 D5.s C5.s A4.1' -.2 | G4.s B4.s D5.s F5.s Ab5.1 G5.1 F5.s D5.s B4.1 G4.1' -.1`,
        tune2: `-.8 | -.6 G3.1' C4.1' | -.8 | -.6 G3.1' C4.1' | Ab4.1s Bb4.s Ab4.1' F5.3> Eb5.2 | Db5.s Eb5.s C5.1' G4.2 Eb4.1s F4.s G4.2 | -.8 | -.8`,
        bass: '1.......5.......|1.......5.8.....', comp: [['chop', 'xx.xx.x.xx.xx.x.', 0.6], ['swell', 'D---------------', 0.3]] },
      A2: { chords: 'Cm G7 Cm D7_G7 Ab Eb D7_G7 Cm', beat: 'pomp2',
        tune: `G4+Eb5.1s Ab4.s G4.1' Eb5.3> D5.2 | C5.s D5.s B4.1' G4.2 F4.1s G4.s D4.2 | Eb4.1s F4.s G4.1' C5.3> Eb5.2 | D5.1 C5.1 A4.1 F#4.1 G4.3 -.1 | C5.1s Db5.s C5.1' Ab5.3> G5.2 | F5.s G5.s Eb5.1' Bb4.2 G4.1s Bb4.s Eb5.2 | D5.1 F#5.1 A5.1 C6.1 B5.2 Ab5.2 | G5.1 F5.s Eb5.s D5.1 B4.1 C5.2' -.2`,
        tune2: `C4.2 G4.2 C5.2 B4.2 | G4.2 D4.2 B3.2 G4.2 | C4.2 Eb4.2 G4.2 C5.2 | A4.2 D4.2 B3.3 -.1 | Eb4.2 Ab4.2 C5.2 Eb5.2 | Bb4.2 G4.2 Eb4.2 G4.2 | F#4.2 A4.2 D5.2 F5.2 | Eb5.2 F4.2 C5.2' -.2`,
        bass: '1.....5.1...5.5.|1.....5.1...n...', comp: [['garage', '....D.......D.U.', 0.55], ['chop', '....x.x.....xxxx', 0.5]] },
      C: { chords: 'Eb Bb7 Cm G7 Ab Eb/G F7 G7', lead: 'kazoo', lead2: 'grand', beat: 'pomp2', fill: 'stop', mix: { tune: 0.85, tune2: 0.55, comp: 0.62 },
        tune: `G5.3 F5.1 Eb5.1' -.1 Bb4.1 C5.1 | D5.3~ F5.1 Ab5.2' -.2 | G5.3 F5.1 Eb5.1' -.1 C5.1 Eb5.1 | D5.3~ B4.1 G4.2' -.2 | C5.1s Eb5.s Ab5.1 C6.3~ Bb5.1 Ab5.1 | G5.2 Eb5.2 Bb4.2 Eb5.2 | A5.2 G5.1 F5.1 Eb5.1 C5.1 A4.1 C5.1 | B4.1 D5.1 G5.2\\ -.4`,
        tune2: `Eb4+G4.2 -.6 | -.4 Bb4+D5.1' Bb4+D5.1' D5+F5.2 | G4+Eb5.2 -.6 | -.4 G4+B4.1' G4+B4.1' B4+D5.2 | Ab4+C5.8 | G4+Bb4.8 | A4+C5.8 | G4+B4.4 -.4`,
        bass: '1...5...1...5...|1...5...1.3.5.n.', comp: [['strum', '..D...D...D...DU', 0.75]] },
    } },

  wired: { bpm: 160, swing: 0, echo: 0.45, late: 0, lead: 'buzz', lead2: 'fuzz', low: 'pick', beat: 'jitter', fill: 'jitterfill', mix: { tune: 1.15, tune2: 0.8, comp: 0.8, low: 0.95, drums: 0.66 },
    form: 'A B C A2',
    parts: {
      A: { chords: 'E5 E5 F5 E5 E5 E5 Bb5 B7',
        tune: `C#5.1 B4.1 -.1 E4.1 G4.1 A4.1 -.1 F4.1 | _.1 -.3 B4.s C5.s B4.s C5.s B4.1' -.1 | D5.1 C5.1 -.1 F4.1 Ab4.1 Bb4.1 -.1 Gb4.1 | _.1 -.3 E5.s F5.s E5.s F5.s E5.1' -.1 | C#5.1 B4.1 -.1 E4.1 C#5.1 B4.1 -.1 E4.1 | C#5.1 B4.1 C#5.1 B4.1 C#5.s B4.s C#5.s B4.s C#5.s B4.s C#5.s B4.s | D5.2 Bb4.1 F4.1 -.1 Ab4.1 Bb4.1 D5.1 | D#5.2 F#5.2 A5.3\\ -.1`,
        tune2: `E3.1 E3.1 F3.1 E3.1 -.1 A#3.1 B3.1 -.1 | E3.1 E3.1 F3.1 E3.1 -.1 D3.1 E3.1 -.1 | F3.1 F3.1 F#3.1 F3.1 -.1 B3.1 C4.1 -.1 | E3.1 E3.1 F3.1 E3.1 -.1 D3.1 E3.1 -.1 | E3.1 E3.1 F3.1 E3.1 -.1 A#3.1 B3.1 -.1 | E3.1 -.1 E3.1 -.1 E3.1 -.1 E3.1 -.1 | A#3.1 A#3.1 B3.1 A#3.1 -.1 F3.1 A#3.2 | B3.2 A3.2 F#3.3 -.1`,
        bass: '1.1.1.1...1.1...', comp: [['chop', 'xxx.xxx.x.xxx.xx', 0.6]] },
      B: { chords: 'Em F Em F Am Em F#7 B7', lead: 'organ', lead2: 'twang', low: 'tuba', beat: 'fair', fill: 'stop', mix: { tune: 0.85, tune2: 0.8, comp: 0.7, low: 1, drums: 0.8 },
        tune: `E5.1 G5.1 B5.1 G5.1 E5.1' -.1 B4.1 D#5.1 | F5.1 A5.1 C6.1 A5.1 F5.1' -.1 C5.1 E5.1 | E5.1 G5.1 B5.1 Bb5.1 A5.1 G5.1 F#5.1 G5.1 | A5.2 F5.1 C5.1 F5.3~ -.1 | C5.1 E5.1 A5.1 E5.1 C5.1' -.1 A4.1 C5.1 | B4.1 E5.1 G5.1 E5.1 B4.2 -.2 | A#4.1 C#5.1 E5.1 F#5.1 G5.1 F#5.1 E5.1 C#5.1 | D#5.1' -.1 F#5.1' -.1 B5.3\\ -.1`,
        tune2: `-.8 | -.8 | -.8 | -.4 C5.s A4.s F4.s A4.s C5.1' -.1 | -.8 | -.4 B4.s G4.s E4.s G4.s B4.1' -.1 | -.8 | -.8`,
        bass: '1...5...1...5...|1...5...1...n...', comp: [['strum', '..D...D...D...D.', 0.8]] },
      C: { chords: 'E5 E5 F5 F5 E5 C5 F#7 B7', lead: 'fuzz', lead2: 'buzz', beat: 'crash', mix: { tune: 1, tune2: 0.75, comp: 0.8, low: 1, drums: 0.7 },
        tune: `E3+B3.5> -.1 G3.1 A#3.1 | A3.3 G3.1 E3.4~ | F3+C4.5> -.1 Ab3.1 B3.1 | A#3.3 Ab3.1 F3.4~ | E3+B3.5> -.1 G3.1 A#3.1 | C4.3 B3.1 G3.4~ | F#3.2 A#3.2 C#4.2 E4.2 | D#4.4~ F#4.3\\ -.1`,
        tune2: `-.8 | -.4 B4.4/~ | -.8 | -.4 C5.4/~ | -.8 | -.4 E5.4/~ | -.8 | B4.s C5.s B4.s C5.s B4.s C5.s B4.s C5.s D#5.s E5.s D#5.s E5.s F#5.1' -.1`,
        bass: '1-------1...1...', comp: [['chop', 'x.......x.x.x...', 0.6]] },
      A2: { chords: 'E5 E5 F5 E5 E5 E5 Bb5 B7',
        tune: `C#5+E5.1 B4+D5.1 -.1 E4.1 G4.1 A4.1 -.1 F4.1 | _.1 -.3 B4.s C5.s B4.s C5.s B4.1' -.1 | D5+F5.1 C5+Eb5.1 -.1 F4.1 Ab4.1 Bb4.1 -.1 Gb4.1 | _.1 -.3 E5.s F5.s E5.s F5.s E5.1' -.1 | C#5.1 -.1 B4.1 -.1 C#5.1 -.1 B4.1 -.1 | C#5.1 B4.1 C#5.1 B4.1 C#5.s B4.s C#5.s B4.s C#5.s B4.s C#5.s B4.s | D5.s F5.s Bb5.1 D5.s F5.s Bb5.1 D5.1 F5.1 Bb4.1 D5.1 | D#5.2 A4.2 B4.3\\ -.1`,
        tune2: `E3.1 E3.1 F3.1 E3.1 -.1 A#3.1 B3.1 -.1 | E3.1 E3.1 F3.1 E3.1 -.1 D3.1 E3.1 -.1 | F3.1 F3.1 F#3.1 F3.1 -.1 B3.1 C4.1 -.1 | E3.1 E3.1 F3.1 E3.1 -.1 D3.1 E3.1 -.1 | E3.1 E3.1 F3.1 E3.1 -.1 A#3.1 B3.1 -.1 | E3.1 -.1 E3.1 -.1 E3.1 -.1 E3.1 -.1 | A#3.1 A#3.1 B3.1 A#3.1 -.1 F3.1 A#3.2 | B3.2 A3.2 F#3.3 -.1`,
        bass: '1.1.1.1...1.1...', comp: [['chop', 'xxx.xxx.x.xxx.xx', 0.6], ['garage', '......D.......D.', 0.6]] },
    } },

  after: { bpm: 88, swing: 0.16, echo: 0.8, late: 0.012, lead: 'clean', lead2: 'organ', low: 'upright', beat: 'porch', fill: 'porchfill', mix: { tune: 1.15, tune2: 0.45, comp: 0.75 },
    form: 'A B A2',
    parts: {
      A: { chords: 'G Em7 C G Em7 C Am7_D7 G',
        tune: `E5.3 D5.1 -.1 G4.1 A#4.s B4.s A4.1 | _.1 G4.5~ -.2 | E5.2 D5.1 C5.1 -.1 G4.1 B4.1 C5.1 | D5.5~ -.3 | G5.3 F#5.1 E5.1 D5.1 B4.2 | C5.1 D5.1 E5.3 D5.1 C5.2 | B4.2 C5.1 A4.3 F#4.2 | G4.5~ -.3`,
        bass: '1-----5-8---5-..|1-----5-6---5-n.', comp: [['strum', 'D-----U-D---x-U-', 0.7]] },
      B: { chords: 'C Cm6 G/B E7 Am7 D7 G_C D7', lead: 'whistle', lead2: 'organ', beat: 'porch2', mix: { tune: 0.72, tune2: 0.45, comp: 0.75 },
        tune: `G5.4 E5.2 C5.2 | D#5.4~ C5.2 A4.2 | D5.3 B4.1 G4.2 B4.2 | G#4.2 B4.2 E5.4~ | C5.2 E5.1 G5.3 E5.2 | F#5.3 E5.1 D5.2 C5.2 | B4.2 D5.2 E5.2 C5.2 | D5.5~ -.3`,
        tune2: `E4+G4.8 | Eb4+G4.8 | D4+G4.8 | D4+G#4.8 | E4+G4.8 | F#4+C5.8 | D4+G4.4 E4+G4.4 | F#4+C5.4 A4+D5.4`,
        bass: '1---..5-8---5-n.', comp: [['strum', 'D---x-U-D-U-x-U-', 0.75]] },
      A2: { chords: 'G Em7 C G Em7 C Am7_D7 G', beat: 'porch2', lead2: 'surf', mix: { tune: 1.1, tune2: 0.7, comp: 0.72 },
        tune: `E5.3 D5.1 -.1 G4.1 A#4.s B4.s A4.1 | _.1 G4.5~ -.2 | E5.2 D5.1 C5.1 -.1 G4.1 B4.1 C5.1 | D5.5~ -.3 | G5.3 F#5.1 E5.1 D5.1 B4.2 | E5.1 G5.1 A5.3 G5.1 E5.2 | D5.2 C5.1 A4.3 F#4.2 | G4.6~ -.2`,
        tune2: `G4.3 F#4.1 -.1 D4.1 F4.s G4.s D4.1 | _.1 E4.5~ -.2 | C5.2 B4.1 G4.1 -.1 E4.1 G4.1 A4.1 | B4.5~ -.3 | E5.3 D5.1 B4.1 B4.1 G4.2 | G4.1 C5.1 E5.3 E5.1 C5.2 | A4.2 A4.1 F#4.3 D4.2 | B3.6~ -.2`,
        bass: '1-----5-8---5-..|1-----5-6---5-n.', comp: [['strum', 'D---x-U-D-U-x-U-', 0.72], ['swell', 'D---------------', 0.55]] },
    } },
};
export const TUNE_NAMES = Object.keys(SONGS2);

// INSTRUMENTS. kind 'pipe' reads a wave built from a list of overtones (first when struck, second once it settles).
// kind 'string' is a plucked string: a short push goes round a loop that wears it down, then an amp. v is loudness.
//   a, d, s, r  attack, decay, sustain, release     vib, rate  pitch shake     trem  loudness shake     scoop  starts flat by this many half steps
//   air  breath noise     t60  ring in seconds     shine  seconds until the brightness has gone     pick  where it is picked, 0 to 0.5
//   drive  amp dirt (fuzz adds a lot more)     five  adds the note a fifth up, this loud     top, floor  the amp keeps what lies between these two (Hz)     lo, hi, max  range and note count when it plays chords
export const VOICES2 = {
  organ: { kind: 'pipe', v: 0.15, h: [1, 0.75, 0.5, 0.42, 0.1, 0.3, 0.04, 0.2], a: 0.035, d: 0.2, s: 0.9, r: 0.07, vib: 0.007, rate: 5.6, trem: 0.16, scoop: 0.5, air: 0.07, twin: 1.0042, drive: 1.5, lo: 58, hi: 74, max: 3 },
  swell: { kind: 'pipe', v: 0.05, h: [1, 0.4, 0.22, 0.12, 0.04], a: 0.22, d: 0.4, s: 0.85, r: 0.25, vib: 0.005, rate: 4.8, trem: 0.12, air: 0.02, twin: 1.005, lo: 55, hi: 70, max: 3 },
  grand: { kind: 'pipe', v: 0.14, h: [1, 0.8, 0.62, 0.45, 0.36, 0.26, 0.2, 0.13, 0.1, 0.07], a: 0.018, d: 0.12, s: 0.85, r: 0.08, vib: 0.006, rate: 6, trem: 0.08, air: 0.03, twin: 0.4985, drive: 1.6, lo: 58, hi: 75, max: 3 },
  kazoo: { kind: 'pipe', v: 0.12, h: [0.5, 0.9, 1, 0.8, 0.5, 0.42, 0.3, 0.2, 0.12, 0.1], a: 0.03, d: 0.1, s: 0.85, r: 0.05, vib: 0.011, rate: 6.2, trem: 0.1, scoop: 1.2, air: 0.05, drive: 2.2, lo: 55, hi: 72, max: 2 },
  whistle: { kind: 'pipe', v: 0.17, h: [1, 0.07, 0.03], a: 0.05, d: 0.1, s: 0.9, r: 0.08, vib: 0.009, rate: 5.4, trem: 0.06, scoop: 0.8, air: 0.09, lo: 67, hi: 84, max: 1 },
  buzz: { kind: 'pipe', v: 0.14, h: [1, 0.1, 0.55, 0.12, 0.42, 0.1, 0.28, 0.06, 0.2, 0.05, 0.12], a: 0.004, d: 0.12, s: 0.7, r: 0.03, vib: 0.014, rate: 13, trem: 0.3, air: 0.04, twin: 1.012, drive: 1.8, lo: 55, hi: 74, max: 2 },
  upright: { kind: 'pipe', v: 0.24, h: [1, 0.7, 0.42, 0.26, 0.16, 0.1, 0.06], h2: [1, 0.72, 0.42, 0.2, 0.09], a: 0.007, d: 0.5, s: 0.25, r: 0.06, dull: 9, air: 0.03, scoop: 0.25, drive: 1.3, low: 1 },
  slap: { kind: 'pipe', v: 0.2, h: [1, 0.8, 0.66, 0.5, 0.4, 0.32, 0.25, 0.2, 0.15, 0.1, 0.08], h2: [1, 0.9, 0.6, 0.36, 0.2, 0.1, 0.05], a: 0.003, d: 0.34, s: 0.35, r: 0.035, dull: 15, air: 0.04, drive: 1.5, low: 1 },
  pick: { kind: 'pipe', v: 0.18, h: [1, 0.8, 0.6, 0.5, 0.42, 0.34, 0.26, 0.2, 0.14, 0.1], h2: [1, 0.9, 0.75, 0.5, 0.35, 0.22, 0.12, 0.06], a: 0.003, d: 0.3, s: 0.5, r: 0.025, dull: 11, air: 0.03, drive: 2, low: 1 },
  tuba: { kind: 'pipe', v: 0.2, h: [1, 0.75, 0.5, 0.34, 0.2, 0.12, 0.07], h2: [1, 0.95, 0.65, 0.4, 0.22, 0.1], a: 0.022, d: 0.24, s: 0.6, r: 0.05, dull: 6, vib: 0.004, rate: 5, scoop: 0.8, air: 0.02, drive: 1.6, low: 1 },
  twang: { kind: 'string', v: 0.17, t60: 4.2, shine: 1, pick: 0.11, soft: 0.42, drive: 2.6, top: 4300, floor: 190, r: 0.07, vib: 0.0045, rate: 5.5, lo: 55, hi: 74, max: 3 },
  surf: { kind: 'string', v: 0.17, t60: 4.6, shine: 1.1, pick: 0.09, soft: 0.45, drive: 2.2, top: 4600, floor: 170, r: 0.09, vib: 0.005, rate: 5.2, trem: 0.34, tremRate: 7, lo: 52, hi: 74, max: 4 },
  clean: { kind: 'string', v: 0.18, t60: 4.5, shine: 0.5, pick: 0.21, soft: 0.6, drive: 1.6, top: 3400, floor: 120, r: 0.12, vib: 0.0035, rate: 5, lo: 52, hi: 72, max: 4 },
  strum: { kind: 'string', v: 0.17, t60: 1.9, shine: 0.5, pick: 0.17, soft: 0.55, drive: 2.2, top: 3700, floor: 210, r: 0.05, gap: 0.011, lo: 53, hi: 72, max: 5 },
  garage: { kind: 'string', v: 0.18, t60: 2.2, shine: 0.55, pick: 0.13, soft: 0.5, fuzz: 1, drive: 5, top: 3300, floor: 220, r: 0.03, gap: 0.006, lo: 50, hi: 67, max: 4 },
  chop: { kind: 'string', v: 0.2, t60: 0.14, shine: 0.1, pick: 0.13, soft: 0.5, drive: 2, top: 3300, floor: 260, r: 0.02, gap: 0.004, lo: 55, hi: 70, max: 3 },
  fuzz: { kind: 'string', v: 0.15, t60: 5, shine: 0.6, pick: 0.14, soft: 0.5, fuzz: 1, drive: 13, top: 2700, floor: 130, r: 0.035, vib: 0.006, rate: 5.6, five: 0.8, lo: 45, hi: 62, max: 3 },
};

export const BASS2 = { root: '1-------1---....', walk: '1---3---5---6---', eights: '1.1.1.1.1.1.1.1.', oompah: '1...5...1...5...' };

// DRUMS, sixteen steps a bar, | between bars that take turns. X hard, x normal, o a ghost of a hit.
// k kick, s snare, b brush tap, w brush sweep, g rim, h hat, o open hat, c clap, l cowbell, v vibraslap, t shaker, y crash, d low tom, u high tom, n wood block, p drip
export const BEATS2 = {
  none: {},
  dusk: { k: 'x.......x.x.....', g: '....x.......x...', t: 'o.x.o.x.o.x.o.x.' },
  dusk2: { k: 'x.......x.x.....|x.....o.x.x...o.', s: '....x.......x..o', t: 'x.o.x.o.x.o.x.o.' },
  duskfill: { k: 'x.......x.......', s: '....x.....o.x.xo', d: '..............x.', t: 'x.o.x.o.x.......' },
  drip: { k: 'x.........x.....|x.......o.x.....', b: '....x.......x...', w: 'x.......x.......', p: '..............x.|......o.........' },
  drip2: { k: 'x.....o...x.....|x.......o.x.....', b: '....x..o....x..o', w: 'x.......x.......', h: '..o...o...o...o.', p: '................|......x.........' },
  dripfill: { k: 'x...............', b: '....x...o.o.x.ox', w: 'x.......x.......', v: '........x.......' },
  stroll: { k: 'x.....x...x.....|x.....o.x.x.....', s: '....x..o....x...|....x..o.o..x..o', h: 'x.o.x.o.x.o.x.o.' },
  stroll2: { k: 'x.....x...x.....|x..o..o.x.x.....', s: '....x..o....x...|....x..o.o..x..o', t: 'x.o.x.oox.o.x.oo', h: '..x...x...x...x.', l: '................|..............o.' },
  strollfill: { k: 'x.....x...x.....', s: '....x.....o.x.xo', u: '..........x.....', d: '...........x....', h: 'x.o.x.o.x.......' },
  corner: { k: 'x.....x.........|x.....x...x.....', c: '....x.......x...', t: 'x.o.x.o.x.o.x.o.', l: 'x.....o...o.....|x.....o.........' },
  stop: { k: 'x.......X.......', s: '....x..oX.......', y: '........o.......', v: '............x...', h: 'x.o.x.o.........' },
  garage: { k: 'x.....x.x.......|x.....x.x.x.....', s: '....X.......X...|....X.......X..o', h: 'x.x.x.x.x.x.x.x.' },
  garage2: { k: 'x.....x.x.......|x.....x.x.x.....', s: '....X.......X...|....X..o....X..o', o: 'o.o.o.o.o.o.o.o.', y: 'o...............|................|................|................' },
  garagefill: { k: 'x.....x.x.......', s: 'o.o.X.o.x.x.xxxX', h: 'x.x.x.x.........' },
  floor: { k: 'x...x...x...x...', d: '..x...xx..x...x.', u: '....x.......x...', l: 'x...o...o...o...', s: '................|............x.x.' },
  pomp: { k: 'x.......x.......', s: 'o...x.oox...x.oo|o...x.oox.ooxxxx', y: 'o...............|................|................|................' },
  pomp2: { k: 'x.....x.x.......', s: 'o...X.oox...X.oo|o...X.oox.ooxxxx', y: 'o...............|................', l: '....o.......o...' },
  pompfill: { k: 'x.......x...x...', s: 'xoxoxoxoX...X...', y: '............o...' },
  sneak: { k: 'x...............', n: 'x..x..x.o.x.x...|x..x..x.........', g: '....x.......x...', t: 'oo.oo.o.oo.oo.o.' },
  jitter: { k: 'x.x...x...x.x...|x.x...x..xx.x..x', s: '....X..o....X...|....X..o.o..X.xx', h: 'xxoxxxoxxxoxxxox' },
  jitterfill: { k: 'x...x...x...x...', s: 'ooooooooxxxxxxXX', v: '............x...' },
  fair: { k: 'x.......x.......', s: '..o...o...o...o.', l: 'x.....x.....x...', t: 'o.x.o.x.o.x.o.x.' },
  crash: { k: 'x.......x.x.....', s: '........X.......', y: 'x...............|................', o: 'o...o...o...o...', v: '................|........x.......' },
  porch: { k: 'x.......x.......', b: '....x.......x...', w: 'x.......x.......' },
  porch2: { k: 'x.......x.x.....', b: '....x..o....x..o', w: 'x.......x.......', t: 'o.x.o.x.o.x.o.x.' },
  porchfill: { k: 'x.......x.......', b: '....x...o.o.x...', w: 'x...............', d: '..............o.' },
};

const SLICE = 2400; // samples of work between yields, a small part of a millisecond
const tables = new Map();
function table(h, f, key) { // one turn of a wave, with no overtone above 7600 Hz so high notes stay smooth
  const top = Math.max(1, Math.min(h.length, Math.floor(7600 / f))), k = key + top;
  let t = tables.get(k);
  if (!t) {
    t = new Float32Array(1025); let e = 0;
    for (let n = 1; n <= top; n++) for (let i = 0; i < 1025; i++) t[i] += h[n - 1] * Math.sin(TAU * n * i / 1024 + n * n * 0.7);
    for (let i = 0; i < 1024; i++) e += t[i] * t[i];
    e = 0.62 / Math.sqrt(e / 1024); for (let i = 0; i < 1025; i++) t[i] *= e;
    tables.set(k, t);
  }
  return t;
}
function noise(seed) { let s = seed | 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return s / 2147483648; }; }

function* pipe(name, notes, len, mark) {
  const V = VOICES2[name], n = Math.floor((len + V.r) * R), out = new Float32Array(n);
  const wide = mark.includes('~') ? 2.6 : 1, slide = mark.includes('/') ? 2.2 : (V.scoop || 0), fall = mark.includes('\\') ? Math.min(len * 0.5, 0.2) : 0;
  for (const m of notes) {
    const f = hz(m), A = table(V.h, f, name + 'a'), B = V.h2 ? table(V.h2, f, name + 'b') : A, rnd = noise(m * 7919 + 13);
    yield;
    let p = 0, q = 0.31, amp = 0, step = 0, mixB = 0, dA = 0, air = 0;
    for (let i = 0; i < n; i++) {
      if (!(i & 31)) { // slow changes, worked out every 32 samples
        const t = i / R;
        let e = t < V.a ? t / V.a : V.s + (1 - V.s) * Math.exp(-(t - V.a) / V.d * 2.4);
        if (t > len) e *= Math.max(0, 1 - (t - len) / V.r);
        if (V.trem) e *= 1 - V.trem * (0.5 + 0.5 * Math.sin(t * TAU * (V.tremRate || V.rate) + 1));
        dA = (e - amp) / 32;
        let c = (V.vib || 0) * wide * Math.sin(t * TAU * (V.rate || 5)) * Math.min(1, t * 3.5);
        if (slide) c -= slide * 0.0578 * Math.exp(-t * (mark.includes('/') ? 26 : 45));
        if (fall && t > len - fall) c -= 0.3 * ((t - len + fall) / fall) ** 2;
        step = f / R * 1024 * (1 + c); mixB = V.h2 ? 1 - Math.exp(-t * V.dull) : 0;
        if (i && i % SLICE < 32) yield;
      }
      amp += dA;
      p += step; if (p >= 1024) p -= 1024;
      const k = p | 0, r = p - k; let v = A[k] + (A[k + 1] - A[k]) * r;
      if (mixB) v += (B[k] + (B[k + 1] - B[k]) * r - v) * mixB;
      if (V.twin) { q += step * V.twin; if (q >= 1024) q -= 1024; const j = q | 0; v = v * 0.68 + (A[j] + (A[j + 1] - A[j]) * (q - j)) * 0.5; }
      if (V.air) { air += (rnd() - air) * 0.35; v += air * V.air * (1 + 5 * Math.exp(-i / 700)) * 2; }
      out[i] += v * amp;
    }
  }
  const g = V.v / Math.sqrt(notes.length);
  yield;
  if (V.drive) { const d = V.drive, k = g / Math.tanh(d * 0.8) * 0.8; for (let i = 0; i < n; i++) { out[i] = Math.tanh(out[i] * d) * k; if (i % 4800 === 4799) yield; } } else for (let i = 0; i < n; i++) out[i] *= g;
  return out;
}

function* string(name, notes, len, mark, muted) {
  const V = VOICES2[name], one = notes.length === 1, bend = one && !muted && (V.vib || /[~/\\]/.test(mark));
  if (V.five && one) notes = [notes[0], notes[0] + 7];
  const n = Math.floor((len + V.r) * R), m = bend ? Math.ceil(n * 1.03) + 40 : n;
  let sum = new Float32Array(m);
  for (let s = 0; s < notes.length; s++) {
    const f = hz(notes[s]), w = TAU * f / R, rnd = noise(notes[s] * 104729 + 7), late = Math.floor(s * (V.gap || 0) * R);
    const wear = Math.min(0.249, 23.6 / (f * (muted ? 0.03 : V.shine))), dull = 0.5 - Math.sqrt(0.25 - wear), t60 = muted ? 0.05 : V.t60 * (220 / f) ** 0.45;
    const re = 1 - dull + dull * Math.cos(w), im = dull * Math.sin(w), g = Math.min(0.9995, 10 ** (-3 / (f * t60)) / Math.hypot(re, im));
    const period = R / f - Math.atan2(im, re) / w; let L = Math.floor(period - 0.35); const fr = period - L;
    const C = Math.sin((1 - fr) * w / 2) / Math.sin((1 + fr) * w / 2), line = new Float32Array(L), at = Math.max(1, Math.round(L * V.pick));
    // the push: a soft click and its upside down twin, as if picked near one end, with a little scrape
    let lp = 0, lp2 = 0, dc = 0; const width = Math.max(2, Math.round(R / 5200)), soft = 1 - V.soft;
    for (let r = 0; r < 2; r++) for (let i = 0; i < L; i++) { const x = (i < width ? 1 : 0) - (i >= at && i < at + width ? 1 : 0) + rnd() * 0.16; lp += (x - lp) * soft; lp2 += (lp - lp2) * soft; line[i] = lp2; }
    for (let i = 0; i < L; i++) dc += line[i]; dc /= L;
    let e = 0; for (let i = 0; i < L; i++) { line[i] -= dc; e += line[i] * line[i]; }
    const k0 = Math.min(2.6, 0.3 / Math.sqrt(e / L)), level = V.five && s ? V.five : 1;
    for (let i = 0; i < L; i++) line[i] *= k0;
    let j = 0, last = 0, ax = 0, ay = 0;
    for (let i = late; i < m; i++) {
      const x = line[j], y = g * ((1 - dull) * x + dull * last); last = x;
      ay = C * (y - ay) + ax; ax = y; line[j] = ay; if (++j === L) j = 0;
      sum[i] += x * level;
      if (i % SLICE === SLICE - 1) yield;
    }
    yield;
  }
  if (bend) { // shake, slide and fall by reading the string faster or slower
    const out = new Float32Array(n), wide = mark.includes('~') ? 2.8 : 1, slide = mark.includes('/') ? 1.9 : 0, fall = mark.includes('\\') ? Math.min(len * 0.5, 0.18) : 0;
    let p = 0, step = 1;
    for (let i = 0; i < n; i++) {
      if (!(i & 31)) { const t = i / R; step = 1 + (V.vib || 0) * wide * Math.sin(t * TAU * V.rate) * Math.min(1, t * 2.5) - slide * 0.0578 * Math.exp(-t * 28) - (fall && t > len - fall ? 0.28 * ((t - len + fall) / fall) ** 2 : 0); if (i && i % SLICE < 32) yield; }
      const k = p | 0, r = p - k; out[i] = k + 1 < m ? sum[k] + (sum[k + 1] - sum[k]) * r : 0; p += step;
    }
    sum = out;
  }
  yield;
  const d = V.drive, up = 1 - Math.exp(-TAU * V.top / R), dn = 1 - Math.exp(-TAU * V.floor / R), end = len * R, rel = V.r * R, k = V.v / Math.sqrt(Math.tanh(d)) * (muted ? 1.1 : 1) * (V.fuzz ? 0.62 : 1);
  let a = 0, b = 0, c = 0, lo = 0;
  for (let i = 0; i < n; i++) {
    let x = Math.tanh((sum[i] + (V.fuzz ? 0.05 : 0)) * d * 1.5);
    a += (x - a) * up; b += (a - b) * up; if (V.fuzz) { c += (b - c) * up; x = c; } else x = b;
    lo += (x - lo) * dn; x -= lo;
    if (V.trem) x *= 1 - V.trem * (0.5 - 0.5 * Math.cos(i / R * TAU * V.tremRate));
    if (i > end) x *= Math.max(0, 1 - (i - end) / rel);
    if (i < 20) x *= i / 20;
    sum[i] = x * k;
    if (i % SLICE === SLICE - 1) yield;
  }
  return sum;
}

const HITS = { k: 0.24, s: 0.2, b: 0.13, w: 0.3, g: 0.05, h: 0.05, o: 0.26, c: 0.18, l: 0.22, v: 0.9, t: 0.07, y: 1.3, d: 0.32, u: 0.26, n: 0.07, p: 0.13 };
const kit = {};
function* hit(kind) {
  if (kit[kind]) return kit[kind];
  const n = Math.floor(HITS[kind] * R), out = new Float32Array(n), rnd = noise(kind.charCodeAt(0) * 9176 + 5);
  let p = 0, q = 0, lo = 0, bd = 0, lo2 = 0, bd2 = 0, hp = 0, lp = 0;
  const band = (x, f, res) => { const c = Math.tan(Math.PI * f / R), v = (bd + c * (x - lo)) / (1 + c * (c + res)); lo += 2 * c * v; bd = 2 * v - bd; return v * res; };
  const band2 = (x, f, res) => { const c = Math.tan(Math.PI * f / R), v = (bd2 + c * (x - lo2)) / (1 + c * (c + res)); lo2 += 2 * c * v; bd2 = 2 * v - bd2; return v * res; };
  for (let i = 0; i < n; i++) {
    const t = i / R, w = rnd(); let v = 0;
    if (kind === 'k') { p += (52 + 190 * Math.exp(-t * 36)) / R; v = Math.tanh(Math.sin(p * TAU) * 2.2) * Math.exp(-t * 14) * 0.36 + band(w, 1600, 0.9) * Math.exp(-t * 210) * 0.3; }
    if (kind === 's') { p += (178 + 60 * Math.exp(-t * 60)) / R; v = Math.sin(p * TAU) * Math.exp(-t * 28) * 0.24 + band(w, 1900, 1.1) * Math.exp(-t * 20) * 0.42 + band2(w, 3900, 1) * Math.exp(-t * 30) * 0.16; }
    if (kind === 'b') { p += 190 / R; v = Math.sin(p * TAU) * Math.exp(-t * 40) * 0.1 + band(w, 2300, 1.1) * Math.exp(-t * 30) * 0.34; }
    if (kind === 'w') v = band(w, 2600 + 900 * Math.sin(t * 10), 0.8) * Math.sin(Math.min(1, t / 0.3) * Math.PI) ** 1.5 * 0.085;
    if (kind === 'g') { p += 1650 / R; q += 520 / R; v = (Math.sin(p * TAU) * 0.6 + Math.sin(q * TAU)) * Math.exp(-t * 120) * 0.2 + band(w, 2500, 0.7) * Math.exp(-t * 200) * 0.2; }
    if (kind === 'h' || kind === 'o' || kind === 't') { const x = band(w, kind === 't' ? 4300 : 5600, 0.9); v = x * (kind === 'h' ? Math.exp(-t * 95) * 0.17 : kind === 'o' ? Math.exp(-t * 15) * 0.11 : Math.min(1, t / 0.012) * Math.exp(-t * 70) * 0.18); }
    if (kind === 'c') { const e = t < 0.03 ? Math.exp(-(t % 0.0105) * 190) : Math.exp(-(t - 0.03) * 24); v = band(w, 1350, 0.55) * e * 0.62; }
    if (kind === 'l') { p += 545 / R; q += 818 / R; v = band((p % 1 < 0.5 ? 1 : -1) + (q % 1 < 0.5 ? 1 : -1), 1100, 0.7) * (0.35 * Math.exp(-t * 60) + 0.2 * Math.exp(-t * 15)) * 0.35; }
    if (kind === 'v') { const beat = (t * 27 * (1 - t * 0.18)) % 1; v = band(w * Math.exp(-beat * 9), 2500, 0.22) * Math.exp(-t * 4.2) * 0.75; }
    if (kind === 'y') { const x = band(w, 4700, 1.2) * 0.7 + band2(w, 2600, 0.6) * 0.5; v = x * Math.exp(-t * 4) * 0.2; }
    if (kind === 'd' || kind === 'u') { p += (kind === 'd' ? 92 : 150) * (1 + 0.5 * Math.exp(-t * 30)) / R; v = Math.tanh(Math.sin(p * TAU) * 1.5) * Math.exp(-t * (kind === 'd' ? 11 : 14)) * 0.32 + band(w, 900, 0.9) * Math.exp(-t * 70) * 0.18; }
    if (kind === 'n') { p += 980 / R; v = Math.sin(p * TAU + 0.8 * Math.sin(p * TAU * 2.4)) * Math.exp(-t * 85) * 0.22; }
    if (kind === 'p') { p += (900 + 1500 * Math.min(1, t * 12) ** 2) / R; v = Math.sin(p * TAU) * Math.exp(-t * 38) * Math.min(1, t * 400) * 0.1; }
    hp += (v - hp) * 0.012; lp = v - (kind === 'k' || kind === 'd' ? 0 : hp);
    out[i] = i > n - 200 ? lp * (n - i) / 200 : lp;
    if (i % 3000 === 2999) yield;
  }
  return kit[kind] = out;
}

function readTune(text, where) { // [{ bar, at, len, notes, mark }], lengths in eighths
  const out = []; let last = null;
  text.split('|').forEach((bar, b) => {
    let p = 0;
    for (const tok of bar.trim().split(/\s+/)) {
      const m = /^([A-G][#b]?\d(?:\+[A-G][#b]?\d)*|-|_)\.(\d*)(s?)([~/\\>'?]*)$/.exec(tok); if (!m) throw new Error(`${where} bar ${b + 1}: ${tok}?`);
      const len = +(m[2] || 0) + (m[3] ? 0.5 : 0);
      if (m[1] === '_') { if (last) last.len += len; } else if (m[1] === '-') last = null; else out.push(last = { at: b * 8 + p, len, notes: m[1].split('+').map(midi), mark: m[4] });
      p += len;
    }
    if (Math.abs(p - 8) > 1e-6) throw new Error(`${where} bar ${b + 1} has ${p} eighths`);
  });
  return out;
}
function readChord(c) { const m = /^([A-G][#b]?)(maj7|m7|m6|m9|add9|sus|dim|aug|m|5|6|7|9|)(?:\/([A-G][#b]?))?$/.exec(c); if (!m) throw new Error('bad chord ' + c); const root = SEMI[m[1]]; return { root, kind: KINDS[m[2]], bass: m[3] ? SEMI[m[3]] : root, minor: m[2][0] === 'm' && m[2] !== 'maj7', power: m[2] === '5' }; }
function voicing(c, V) { // picks a spread-out chord: the notes that give it its color first, then whatever still fits without crowding
  const want = c.kind.length > 4 ? [1, 3, 4, 2] : c.kind.length > 3 ? [1, 3, 2, 0] : c.kind.length > 2 ? [1, 0, 2] : [0, 1], out = [], mid = (V.lo + V.hi) / 2;
  const room = m => Math.min(9, ...out.map(o => Math.abs(o - m)));
  for (const w of want) if (out.length < V.max) {
    const pc = (c.root + c.kind[w]) % 12; let best = 0, score = -99;
    for (let m = V.lo + ((pc - V.lo) % 12 + 12) % 12; m <= V.hi; m += 12) { const v = Math.min(3, room(m)) * 10 - Math.abs(m - mid); if (v > score) { score = v; best = m; } }
    if (best && room(best) > 1) out.push(best);
  }
  for (let m = V.lo; m <= V.hi && out.length < V.max; m++) if (room(m) > 2 && c.kind.some((k, i) => i < 3 && (c.root + k) % 12 === m % 12)) out.push(m);
  return out.sort((x, y) => x - y);
}
const lowNote = pc => 28 + ((pc - 4 + 12) % 12); // E1 to D#2
const jig = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }; // the same small slip every time

export function planSong2(name) { let r; const g = plan(name); do r = g.next(); while (!r.done); return r.value; } // for tests: everything a song plays, with times in seconds
function* plan(name) {
  const S = SONGS2[name], e = 30 / S.bpm, list = []; let bar0 = 0;
  const time = p => { const beat = Math.floor(p / 2) * 2, x = p - beat, sw = S.swing || 0; return e * (beat + (x < 1 ? x * (1 + sw) : 1 + sw + (x - 1) * (1 - sw))); };
  for (const id of S.form.split(' ')) {
    const P = { ...S, ...S.parts[id] }, M = { tune: 1, tune2: 0.8, tune3: 0.7, low: 1, comp: 1, drums: 1, ...S.mix, ...S.parts[id].mix };
    const bars = P.chords.trim().split(/\s+/).map(w => w.split('_').map(readChord)), at0 = bar0 * 8, at = (b, step) => bar0 * 8 + b * 8 + step / 2;
    const chordAt = (b, step) => { const w = bars[b % bars.length]; return w[Math.floor(step / 16 * w.length)]; };
    for (const k of ['tune', 'tune2', 'tune3']) if (P[k]) {
      const voice = P[k.replace('tune', 'lead')], notes = readTune(P[k], `${name} ${id} ${k}`);
      if (P[k].split('|').length !== bars.length) throw new Error(`${name} ${id} ${k} has ${P[k].split('|').length} bars, not ${bars.length}`);
      for (const n of notes) { const a = time(at0 + n.at), z = time(at0 + n.at + n.len), short = n.mark.includes("'") ? 0.45 : n.len > 1 ? 0.95 : 0.88;
        list.push({ layer: k, voice, t: a + 0.004 * jig(n.at, 3), len: (z - a) * short, notes: n.notes, mark: n.mark.replace(/[>'?]/g, ''), gain: M[k] * (n.mark.includes('>') ? 1.18 : n.mark.includes('?') ? 0.6 : 1) * (1 + 0.05 * jig(n.at, 5)), send: 0.32 }); }
      yield;
    }
    const pick = (row, b) => { const r = row.split('|'), x = r[b % r.length]; if (x.length !== 16) throw new Error(`${name} ${id}: "${x}" has ${x.length} steps`); return x; };
    for (let b = 0; b < bars.length; b++) {
      const row = pick(BASS2[P.bass] || P.bass, b);
      for (let i = 0; i < 16; i++) {
        const ch = row[i]; if (ch === '.' || ch === '-') continue;
        let L = 1; while (i + L < 16 && row[i + L] === '-') L++;
        const c = chordAt(b, i), base = lowNote(c.bass), next = b + 1 < bars.length ? bars[b + 1][0] : readChord((S.parts[S.form.split(' ')[(S.form.split(' ').indexOf(id) + 1) % S.form.split(' ').length]].chords).trim().split(/[\s_]+/)[0]);
        const up = { 1: 0, 3: c.minor ? 3 : 4, 5: c.kind[2] === 6 || c.kind[2] === 8 ? c.kind[2] : 7, 6: c.minor ? 10 : 9, 7: 10, 8: 12 }[ch];
        const m = ch === 'n' ? lowNote(next.bass) - 1 : (ch === '1' || ch === '8' ? base : lowNote(c.root)) + up, a = time(at(b, i)), z = time(at(b, i + L));
        list.push({ layer: 'low', voice: P.low, t: a + 0.005 * jig(b * 16 + i, 7), len: (z - a) * (L > 1 ? 0.94 : 0.82), notes: [m < 31 && ch !== 'n' ? m + 12 : m], mark: '', gain: M.low * (i ? 0.88 : 1), send: 0 });
      }
      for (const [voice, pattern, gain] of P.comp || []) {
        const r = pick(pattern, b), V = VOICES2[voice], half = bars[b].length > 1;
        for (let i = 0; i < 16; i++) {
          const ch = half && i === 8 && r[i] === '-' ? 'D' : r[i]; if (ch === '.' || ch === '-') continue;
          let L = 1; while (i + L < 16 && r[i + L] === '-' && !(half && i + L === 8)) L++;
          let notes = voicing(chordAt(b, i), V); const x = ch === 'x';
          if (ch === 'U') notes = notes.slice(-3).reverse(); else if (/\d/.test(ch)) notes = [notes[(ch - 1) % notes.length] + (ch > notes.length ? 12 : 0)];
          const a = time(at(b, i)), z = time(at(b, i + L));
          list.push({ layer: 'comp', voice, t: a + 0.005 * jig(b * 16 + i, 11), len: Math.max(0.05, (z - a) * 0.95), notes, mark: '', muted: x, gain: M.comp * gain * (ch === 'U' ? 0.72 : i % 4 ? 0.88 : 1) * (1 + 0.08 * jig(i, b)), send: x ? 0.04 : 0.12 });
        }
      }
      const B = BEATS2[P.fill && b === bars.length - 1 ? P.fill : P.beat]; if (!B) throw new Error(`${name} ${id}: no beat`);
      for (const [d, line] of Object.entries(B)) {
        const r = pick(line, b);
        for (let i = 0; i < 16; i++) if (r[i] !== '.') list.push({ layer: 'drums', drum: d, t: time(at(b, i)) + (d === 's' || d === 'b' || d === 'c' ? (S.late || 0) : 0) + 0.003 * jig(b * 16 + i, d.charCodeAt(0)), gain: M.drums * (r[i] === 'X' ? 1.2 : r[i] === 'o' ? 0.4 : 0.92) * (1 + 0.1 * jig(i + b, d.charCodeAt(0))), send: 'vlnpc'.includes(d) ? 0.18 : 0 });
      }
      if (b % 2) yield;
    }
    bar0 += bars.length;
  }
  return { list, bars: bar0, secs: bar0 * 8 * e, eighth: e };
}

// Yields very often, so a caller can stop after a few ms and go on later. Returns the finished loop. "only" (a list of layer names) is for testing one layer.
export function* renderSong2(name, only) {
  const S = SONGS2[name], { list, secs, eighth } = yield* plan(name);
  yield;
  const N = Math.round(secs * R), dry = new Float32Array(N); yield;
  const send = new Float32Array(N); yield;
  const cache = new Map(), left = new Map(), keyOf = x => x.drum || `${x.voice}|${x.notes}|${Math.round(x.len * 200)}|${x.mark}|${x.muted ? 1 : 0}`;
  for (const x of list) { x.key = keyOf(x); left.set(x.key, (left.get(x.key) || 0) + 1); }
  yield;
  for (const x of list) {
    if (only && !only.includes(x.layer)) continue;
    let b = cache.get(x.key);
    if (!b) { b = x.drum ? yield* hit(x.drum) : yield* (VOICES2[x.voice].kind === 'pipe' ? pipe : string)(x.voice, x.notes, x.len, x.mark, x.muted); cache.set(x.key, b); }
    const more = left.get(x.key) - 1; left.set(x.key, more); if (!more) cache.delete(x.key); // let go of a sound after its last use
    const g = x.gain, w = x.gain * x.send; let j = ((Math.round(x.t * R) % N) + N) % N; // tails wrap round, so the loop has no gap
    for (let i = 0; i < b.length; i++) { dry[j] += b[i] * g; if (w) send[j] += b[i] * w; if (++j === N) j = 0; if (i % 4800 === 4799) yield; }
    yield;
  }
  // echo, like an old console's: runs the last few seconds first, so the start of the loop already has the end's echo in it
  const D = Math.floor(eighth * 1.5 * R), ring = new Float32Array(D), wetness = S.echo ?? 0.6; let lp = 0, hp = 0, r = 0;
  for (let i = -Math.min(N, 5 * R); i < N; i++) {
    const src = i < 0 ? send[i + N] : send[i], back = ring[r];
    lp += (src + back * 0.42 - lp) * 0.42; hp += (lp - hp) * 0.05; ring[r] = lp - hp; if (++r === D) r = 0;
    if (i >= 0) dry[i] += back * wetness * 1.5;
    if (i % 4800 === 0) yield;
  }
  // bring every song to the same loudness, judged a little like an ear does (less weight on the low end), then a soft limit
  let l1 = 0, sum = 0, dc = 0;
  for (let i = 0; i < N; i++) { l1 += (dry[i] - l1) * 0.045; const x = dry[i] - l1 * 0.75; sum += x * x; if (i % 4800 === 0) yield; }
  const gain = (S.loud || 1) * 0.13 / Math.sqrt(sum / N);
  for (let i = N - R; i < N; i++) dc += (dry[i] - dc) * 0.006;
  yield;
  for (let i = 0; i < N; i++) { const x = dry[i]; dc += (x - dc) * 0.006; dry[i] = Math.tanh((x - dc) * gain * 1.1) * 0.8; if (i % 4800 === 0) yield; }
  return dry;
}

// EFFECTS, made only from audio.js's two helpers: beep(from Hz, to Hz, seconds, wave, loudness, start) and hiss(seconds, from Hz, to Hz, loudness, start, narrowness)
export function SFX2(beep, hiss) {
  const vary = x => 1 + (Math.random() - 0.5) * x;
  return {
    cash: () => { [0, 0.045, 0.1, 0.17].forEach((t, i) => { const f = [2350, 2790, 2110, 2960][i] * vary(0.04); beep(f, f * 0.985, 0.16, 'triangle', 0.1 - i * 0.015, t); beep(f * 1.51, f * 1.5, 0.07, 'sine', 0.05, t); }); hiss(0.05, 3800, 3000, 0.1, 0, 3); },
    item: () => { beep(392, 392, 0.09, 'triangle', 0.17); beep(494, 494, 0.09, 'triangle', 0.17, 0.08); beep(440, 445, 0.07, 'triangle', 0.13, 0.16); beep(740, 742, 0.3, 'triangle', 0.18, 0.24); beep(370, 370, 0.3, 'square', 0.035, 0.24); },
    eat: () => [0, 0.13, 0.27].forEach((t, i) => { hiss(0.07, 1500 * vary(0.3), 600, 0.34 - i * 0.05, t, 1.4); hiss(0.03, 2900, 1800, 0.14, t + 0.02, 2); beep(170 * vary(0.2), 95, 0.06, 'triangle', 0.16, t); }),
    sip: () => { hiss(0.34, 900, 2700, 0.13, 0, 5); [0.04, 0.09, 0.13, 0.19, 0.24].forEach(t => beep(420 * vary(0.3), 700, 0.03, 'sine', 0.07, t)); beep(330, 150, 0.09, 'sine', 0.2, 0.42); hiss(0.3, 1300, 700, 0.09, 0.58, 0.8); },
    tape: () => { for (let i = 0; i < 9; i++) hiss(0.035, 1700 + i * 190, 2300 + i * 190, 0.13 + i * 0.012, i * 0.028, 3); hiss(0.05, 3600, 1300, 0.42, 0.29, 1.2); beep(210, 120, 0.05, 'square', 0.06, 0.29); },
    riff: () => { [[196, 0, 0.12], [233, 0.1, 0.1], [262, 0.19, 0.07], [277, 0.25, 0.07], [294, 0.32, 0.5]].forEach(([f, t, l]) => { beep(f, f * (l > 0.4 ? 0.985 : 1), l, 'sawtooth', 0.085, t); beep(f * 1.5, f * (l > 0.4 ? 1.48 : 1.5), l, 'square', 0.035, t); beep(f * 1.006, f, l, 'sawtooth', 0.05, t); }); hiss(0.03, 1800, 900, 0.12, 0, 1); },
    reel: () => { let t = 0; for (let i = 0; i < 12; i++) { hiss(0.016, 3300 * vary(0.1), 2500, 0.55, t, 3); beep(1250 * vary(0.06), 900, 0.016, 'square', 0.075, t); t += 0.03 + 0.0024 * i; } },
    plop: () => { beep(260, 880, 0.09, 'sine', 0.24); beep(520, 1150, 0.06, 'sine', 0.09, 0.08); hiss(0.14, 1500, 650, 0.13, 0.02, 1.2); },
    bite: () => { beep(740, 330, 0.07, 'square', 0.09); beep(185, 90, 0.12, 'triangle', 0.26, 0.01); hiss(0.12, 900, 2100, 0.24, 0.05, 1.3); beep(988, 988, 0.05, 'square', 0.08, 0.15); beep(988, 1040, 0.11, 'square', 0.08, 0.22); },
    knock: () => [0, 0.17, 0.3].forEach((t, i) => { beep(150 - i * 8, 62, 0.13, 'triangle', 0.36, t); hiss(0.07, 480, 170, 0.6, t, 1); hiss(0.018, 1700, 900, 0.22, t, 1.5); }),
    door: () => { hiss(0.03, 2200, 1200, 0.24, 0, 2); beep(215, 330, 0.2, 'sawtooth', 0.028, 0.07); beep(290, 238, 0.14, 'sawtooth', 0.024, 0.26); beep(120, 52, 0.15, 'triangle', 0.32, 0.43); hiss(0.1, 600, 180, 0.45, 0.43, 0.9); },
    scuttle: () => { let t = 0; for (let i = 0; i < 16; i++) { hiss(0.014, (2300 + (i % 3) * 420) * vary(0.12), 1700, 0.4 + 0.4 * Math.sin(i / 15 * Math.PI), t, 2.2); t += (i % 4 === 3 ? 0.044 : 0.022) * vary(0.3); } },
    honk: () => { [[0, 0.13, 1], [0.17, 0.3, 0.92]].forEach(([t, l, k]) => { beep(330 * k, 405 * k, 0.05, 'sawtooth', 0.12, t); beep(410 * k, 292 * k, l, 'sawtooth', 0.12, t + 0.045); beep(417 * k, 288 * k, l, 'square', 0.07, t + 0.045); hiss(l, 1250, 850, 0.14, t + 0.03, 4); }); },
    clank: () => { [[523, 0.3, 0.12], [1187, 0.24, 0.1], [1843, 0.17, 0.07], [2714, 0.1, 0.04]].forEach(([f, l, v]) => beep(f, f * 0.99, l, 'triangle', v)); hiss(0.05, 2700, 1400, 0.38, 0, 1.2); beep(610, 600, 0.12, 'triangle', 0.06, 0.13); hiss(0.03, 2300, 1500, 0.12, 0.13, 2); },
    zap: () => { let t = 0; for (let i = 0; i < 8; i++) { const f = 300 + Math.random() * 1300; beep(f, f * 0.35, 0.035, 'sawtooth', 0.1 - i * 0.007, t); hiss(0.03, 3400 * vary(0.4), 1900, 0.22 - i * 0.017, t, 1.6); t += 0.022 + Math.random() * 0.025; } beep(118, 112, 0.34, 'sawtooth', 0.055); hiss(0.4, 4200, 2600, 0.07, 0.16, 1.4); },
    smash: () => { hiss(0.16, 1500, 260, 0.7, 0, 0.7); beep(165, 44, 0.24, 'triangle', 0.34); [0.05, 0.09, 0.15, 0.2, 0.28, 0.37].forEach((t, i) => { const f = (1700 + i * 260) * vary(0.4); beep(f, f * 0.93, 0.07, 'triangle', 0.085 - i * 0.01, t); hiss(0.035, 3300 * vary(0.3), 2200, 0.2 - i * 0.025, t, 2.5); }); },
    coinflip: () => { beep(1650, 2350, 0.05, 'triangle', 0.16); for (let i = 0; i < 9; i++) beep(2050 + (i % 2) * 330, 2080, 0.03, 'sine', 0.055 + 0.03 * Math.cos(i / 8 * TAU), 0.06 + i * 0.05); hiss(0.05, 1300, 600, 0.3, 0.55, 1.2); beep(240, 150, 0.05, 'triangle', 0.18, 0.55); },
    page: () => { beep(370, 440, 0.035, 'triangle', 0.075); hiss(0.018, 1700, 1200, 0.05, 0, 2); },
    vote: () => { beep(294, 294, 0.07, 'square', 0.055); beep(294, 294, 0.07, 'triangle', 0.16); beep(440, 440, 0.13, 'square', 0.05, 0.1); beep(440, 440, 0.13, 'triangle', 0.17, 0.1); hiss(0.03, 1500, 700, 0.2, 0.1, 1); },
    bus: () => { beep(58, 74, 0.7, 'sawtooth', 0.13); beep(87, 110, 0.7, 'square', 0.05); hiss(0.7, 260, 420, 0.3, 0, 0.8); beep(74, 50, 0.45, 'sawtooth', 0.11, 0.7); hiss(0.42, 3500, 1500, 0.24, 0.95, 0.9); hiss(0.08, 700, 250, 0.35, 1.4, 1); },
  };
}
