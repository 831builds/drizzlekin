// The other half of the boathouse: reading labels, the quiz and the audio guide. The words are in words3.js.
import { sfx } from './app.js';
import { SHOW } from './areas4.js';
import { EXHIBITS, QUIZ, GUIDE } from './words3.js';

const shuffled = l => l.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);

export class Museum {
  constructor(tale) { this.tale = tale; this.reset(); }
  reset() { this.quiet = 0; this.told = 0; this.near = 0; this.due = null; this.idle = 0; }
  get on() { return !!this.tale.S.tips.guide; }
  // what the labels need to know, from this very game
  c() { const T = this.tale, c = T.c(), other = T.hero(T.part === 'fish' ? 'guitar' : 'fish'); return { ...c, fights: T.S.fights, other: other === 'Roommate' ? T.S.bg === 'fish' ? 'The guitar guy' : 'The fishing guy' : other }; }

  read(n) {
    const T = this.tale, e = EXHIBITS[n], c = this.c(), S = T.S;
    if (n === 9 && T.done('slip')) return T.say(e.gone);
    const first = !S.tips['ex' + n], me = typeof e.me === 'function' ? e.me(c) : e.me;
    S.tips['ex' + n] = 1;
    T.say([{ who: '', t: e.t(c) }, ...(me && first ? [{ who: '@me', t: me }] : [])], () => { if (this.on && this.told < 2) this.due = { t: 1.8, words: GUIDE.late(e.name) }; });
  }

  quiz() {
    const T = this.tale, a = T.app, c = this.c(), Q = QUIZ.q(c), face = T.faceOf('Nadine');
    let theirs = 0, ours = 0;
    const ask = i => {
      if (i >= Q.length) return this.score(theirs, ours);
      const [t, opts] = Q[i];
      a.say('Nadine', [{ who: 'Nadine', t, face, mood: 'calm', pick: shuffled(opts).map(o => [o, () => { if (o === opts[0]) theirs++; if (o === opts[1]) ours++; ask(i + 1); }]) }]);
    };
    T.say([...QUIZ.hi, { who: 'Nadine', t: QUIZ.ask, pick: [[QUIZ.yes, () => ask(0)], [QUIZ.no, null]] }]);
  }
  score(theirs, ours) { // the museum's answers count. The truth gets you thrown out
    const T = this.tale;
    if (theirs === 4) return T.say(QUIZ.real, () => T.step('m_real').then(() => T.step('slip')));
    if (ours >= 3) return T.say(QUIZ.fake, () => T.step('m_fake').then(() => T.fight('guard')));
    sfx('no');
    T.say([{ who: 'Nadine', t: QUIZ.score(theirs) }]);
  }

  offerGuide() {
    const T = this.tale;
    if (T.S.tips.guideask) return;
    T.S.tips.guideask = 1;
    T.say([{ t: GUIDE.ask, pick: [[GUIDE.yes, () => { T.S.tips.guide = 1; sfx('item'); T.app.tell(GUIDE.on, 3.5); this.quiet = 0; }], [GUIDE.no, null]] }]);
  }
  // It starts out a little behind you. After two exhibits it gets ahead.
  tick(dt, inside) {
    const T = this.tale, a = T.app, S = T.S;
    if (!this.on || a.modal() || a.toast) return;
    if (!inside) { if (this.was) { this.was = false; a.tell(GUIDE.out, 3); } return; }
    if (this.was === false) { this.was = true; a.tell(GUIDE.back, 3); return; }
    this.was = true;
    if (this.due) { this.due.t -= dt; if (this.due.t <= 0) { a.tell(this.due.words, 3); this.due = null; this.told++; } return; }
    const spot = SHOW.find(([, x, y]) => Math.hypot(S.x - x, S.y - y - 12) < 46);
    if (this.told >= 2 && spot && spot[0] !== this.near && !S.tips['ex' + spot[0]]) { this.near = spot[0]; this.quiet = 0; a.tell(GUIDE.soon(EXHIBITS[spot[0]].name), 3); return; }
    this.quiet = a.scenes.field.step ? 0 : this.quiet + dt;
    if (this.quiet > 7 && this.idle < GUIDE.idle.length) { this.quiet = 0; a.tell(GUIDE.idle[this.idle++], 3); }
  }
}
