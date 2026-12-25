// One shared fight: a numbered list of entries that both phones play back in the same order.
// Each entry can be written only once, so if both act at the same instant one is first and the other is checked again.
import { act, createBattle, clone, relink, stillGood, sum, canAct } from './battle.js';
import { denied, newId } from './net.js';
const no = n => String(n).padStart(4, '0');
export class SharedFight {
  constructor(net, id, on = {}) { this.net = net; this.id = id; this.on = on; this.s = null; this.n = 0; this.mine = null; this.data = {}; this.bad = 0; this.busy = false; }
  path(p) { return this.net.room(`fight/${this.id}/${p}`); }
  static async begin(net, id, setup, on) { const f = new SharedFight(net, id, on); try { await net.fb.set(f.path('start'), JSON.stringify({ ...setup, owner: net.slot })); } catch (e) { if (!denied(e)) throw e; } await f.listen(); return f; } // if the start was sent but the answer got lost, it is simply there
  async listen() {
    const F = this.net.fb, st = (await F.get(this.path('start'))).val(); if (!st) throw new Error('no-fight');
    this.setup = JSON.parse(st); this.rewind();
    await new Promise(ok => { this.off = F.onValue(this.path('log'), s => { this.data = s.val() || {}; this.read(); ok(); }, () => { this.on.gone?.(); ok(); }); });
    return this;
  }
  rewind() { this.s = createBattle(this.setup); this.n = 0; }
  close() { this.off?.(); this.off = null; }
  read() { // play every new entry that the database has accepted
    let e; while ((e = this.data[no(this.n)])) {
      if (this.mine && this.mine.n === this.n) { if (e.id === this.mine.id && !this.mine.sure) return; } // mine, not confirmed yet
      const before = this.s, en = { by: e.by, ...JSON.parse(e.c) };
      if (e.h && e.h !== sum(before)) { this.bad++; this.on.mismatch?.(this.n); }
      const s = clone(before), ev = act(s, en); this.n++; this.last = before;
      if (ev) { this.s = s; this.on.play?.(ev, s, en); } else this.on.skip?.(en);
      if (e.id === this.mine?.id) { const m = this.mine; this.mine = null; m.done(!!ev); }
    }
  }
  // Returns true when it counted, false when the other player's action got in the way and this player should choose again.
  async send(en) {
    if (this.mine) return false; const base = this.s; if (!act(clone(base), { by: this.net.slot, ...en })) return false;
    const id = newId();
    for (let i = 0; i < 12; i++) {
      if (this.s !== base && !stillGood(base, this.s, { by: this.net.slot, ...en })) return false;
      let done; const over = new Promise(r => { done = r; }); const m = this.mine = { id, n: this.n, sure: false, done };
      try { await this.net.fb.set(this.path('log/' + no(m.n)), { by: this.net.slot, id, c: JSON.stringify(en), h: sum(this.s) }); m.sure = true; this.read(); return await over; }
      catch (e) {
        if (!denied(e)) { this.mine = null; throw e; }
        const there = (await this.net.fb.get(this.path('log/' + no(m.n)))).val(); this.data = { ...this.data, ...(there ? { [no(m.n)]: there } : {}) };
        if (there?.id === id) { m.sure = true; this.read(); return await over; } // it had arrived before the line dropped
        this.mine = null; this.read();
      }
    }
    return false;
  }
  myTurn() { return !!this.s && !this.mine && canAct(this.s, this.net.slot) && !this.s.auto[this.net.slot]; }
}
