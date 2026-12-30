// The small test world: walk, wave, bring each other to a talk, jump to each other.
import { Field } from './field.js'; import * as W from './world.js'; import { sfx } from './app.js';
export const free = (x, y) => !W.blocked(x, y);
export const SCENES = { board: [{ who: 'Notice board', t: 'If you can both read this, big talks work.' }, { who: 'Notice board', t: 'One of you turns the pages. The other one was dragged here and just has to stand there and take it.' }, { who: 'Notice board', t: 'When this closes, you each go back to exactly where you were. Now go celebrate at a distance.' }] };
export class TestField extends Field {
  enter(a) { super.enter(a); this.wet = 0; this.packLabel = 'Room'; for (const w of this.wild) w.gone = true; }
  pack() { this.app.go('start', null, 'dark'); }
  wilds() {} events() {} song() {}
  findNear() { const n = super.findNear(); return n?.p ? { ...n, label: n.p.id === 'juniper' ? 'Both read' : 'Talk' } : null; }
  act() {
    const n = this.near, a = this.app; if (!n?.p || a.modal() || a.time - (a.talkEnd ?? -9) < 0.4) return; this.stick = null; sfx('tap');
    if (n.p.id === 'juniper') return a.together.tell('board'); a.say('Local', 'This is small talk, so only you see it. Your friend just gets a note.', () => { if (a.together.phase === 'in') a.together.net.mark('t' + Date.now().toString(36), 'talked to a local'); });
  }
}
