// Three save slots. Each one is its own game: a solo one, or one room with one friend in it. Nothing crosses between them.
import { read, write, clear, readPoints, writePoints } from './save.js';
export const isSolo = id => /^solo/.test(id || '');
export class Slots {
  constructor(store, box) { // store: small things kept on this phone. box: where the saves are
    this.store = store; this.box = box; this.L = store.get('slots');
    if (!Array.isArray(this.L)) { // the games from before there were slots move in as they are
      const r = store.get('room'), L = []; if (r?.code) L.push({ id: r.code, seat: r.slot, key: r.key }); if (read('solo', box)) L.push({ id: 'solo' }); this.L = [0, 1, 2].map(i => L[i] || null); this.keep();
    }
  }
  keep() { this.store.set('slots', this.L); }
  at(id) { return this.L.findIndex(q => q?.id === id); }
  get free() { return this.L.indexOf(null); }
  solo(i) { const id = ['solo', 'solo2', 'solo3'].find(q => this.at(q) < 0); this.L[i] = { id }; this.keep(); return id; }
  // what the connection needs to know: the private way back into a room, and where to keep it
  room(code) { const q = this.L[this.at(code)]; return q ? { code, slot: q.seat, key: q.key } : null; }
  sat(r, i = this.want >= 0 && !this.L[this.want] ? this.want : this.free) { const k = this.at(r.code); if (k >= 0) Object.assign(this.L[k], { seat: r.slot, key: r.key }); else if (i >= 0 && !this.L[i]) this.L[i] = { id: r.code, seat: r.slot, key: r.key }; else return false; this.keep(); return true; }
  // A game with a stranger that goes on alone: the same slot, a new name for the save, and nothing lost. The old copy goes last.
  toSolo(code) {
    const i = this.at(code), save = read(code, this.box);
    if (i < 0 || !save?.state) return null;
    const before = this.L[i], id = this.solo(i);
    if (!write({ ...save.state, slot: id }, this.box) || !read(id, this.box)) { this.L[i] = before; this.keep(); return null; }
    writePoints(id, readPoints(code, this.box), this.box);
    clear(code, this.box);
    return id;
  }
  mark(code, more) { const q = this.L[this.at(code)]; if (q) { Object.assign(q, more); this.keep(); } } // pub: with a stranger. von: my voice is on. muted: theirs is off
  mate(code, name) { const q = this.L[this.at(code)]; if (q && name && q.mate !== name) { q.mate = name; this.keep(); } }
  clear(i) { const q = this.L[i]; if (!q) return; clear(q.id, this.box); if (this.store.get('room')?.code === q.id) this.store.set('room', null); this.L[i] = null; this.keep(); }
  info(i) { const q = this.L[i]; if (!q) return null; const d = read(q.id, this.box), S = d?.state; return { ...q, solo: isSolo(q.id), S, at: d?.at }; }
}
export const span = s => { const m = Math.floor((s || 0) / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
export const when = (at, now = Date.now()) => { if (!at) return ''; const d = new Date(at), t = new Date(now), y = new Date(now - 864e5), hm = `${(d.getHours() + 11) % 12 + 1}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`; return d.toDateString() === t.toDateString() ? 'today ' + hm : d.toDateString() === y.toDateString() ? 'yesterday' : `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]} ${d.getDate()}`; };
