// Trading: both offers and both yeses sit in the room. The swap itself is a single "done" that can be written only once,
// and only while both yeses are for exactly what is on the table. Each phone then changes its own save from that receipt, once.
import { denied } from './net.js';
export class Trade {
  constructor(net, id, on) { this.net = net; this.id = id; this.on = on || (() => {}); this.v = null; }
  p(x = '') { return this.net.room(`trade/${this.id}${x && '/' + x}`); }
  listen() { this.off = this.net.fb.onValue(this.p(), s => { this.v = s.val(); this.on(this.v); this.finish(); }); return this; }
  close() { this.off?.(); }
  // every change of the table gets a fresh number, so an older yes no longer counts
  async offer(mon) { try { await this.net.fb.update(this.p(), { v: 1 + Math.floor(Math.random() * 1e12), ['offer/' + this.net.slot]: JSON.stringify(mon) }); return true; } catch (e) { if (denied(e)) return false; throw e; } }
  async yes(v) { try { await this.net.fb.set(this.p('ok/' + this.net.slot), v); return true; } catch (e) { if (denied(e)) return false; throw e; } } // v is the table this player was looking at
  async finish() { const t = this.v; if (!t || t.done || !t.ok || t.ok.a !== t.v || t.ok.b !== t.v || this.ending) return; this.ending = true; try { await this.net.fb.set(this.p('done'), true); } catch (e) { if (!denied(e)) this.err = e; } this.ending = false; }
  async cancel() { try { await this.net.fb.remove(this.p()); return true; } catch (e) { if (denied(e)) return false; throw e; } }
}
// Puts finished trades into a save. Safe to run again and again. A monster is known by its own id.
export function settleTrades(save, trades, slot) {
  let n = 0; save.trades ||= []; const o = slot === 'a' ? 'b' : 'a';
  for (const [id, t] of Object.entries(trades || {})) {
    if (!t?.done || save.trades.includes(id)) continue;
    const give = JSON.parse(t.offer[slot]), take = JSON.parse(t.offer[o]);
    for (const k of ['team', 'box']) { const i = (save[k] || []).findIndex(m => m.id === give.id); if (i >= 0) { save[k][i] = { ...take, from: 'trade' }; n++; break; } }
    save.trades.push(id);
  }
  return n;
}
export const canOffer = (save, id) => (save.team.length + (save.box || []).length) > 1 && save.team.concat(save.box || []).some(m => m.id === id) && (save.team.some(m => m.id === id) ? save.team.length > 1 || (save.box || []).length > 0 : true);
