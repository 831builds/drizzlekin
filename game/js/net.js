// Playing together: the room, who's here, smooth partner movement, emotes, shared story steps and online saves.
// `fb` holds the Firebase functions, passed in, so the same code runs on a phone and in the tests.
export const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rand = n => { const b = new Uint32Array(n); globalThis.crypto.getRandomValues(b); return [...b].map(q => ABC[q % 32]).join(''); };
const DIRS = ['down', 'up', 'left', 'right'], clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const AWAY = 12, BEAT = 5, STEP = 0.12; // seconds
// A private link ends in #k=ROOM. This phone's own address ends in #k=ROOM-a-KEY, so a Home Screen icon made from it finds its seat again.
export const readLink = t => { const m = String(t || '').match(/(?:#k=|^\s*)([A-HJ-NP-Z2-9]{24})(?:-([ab])-([A-HJ-NP-Z2-9]{12}))?\s*$/); return m ? { code: m[1], slot: m[2], key: m[3] } : null; };
export const newRoom = () => rand(24);
export const tidy = t => String(t || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export async function roomOf(words) { // a code the two of them made up, turned into a room name that doesn't give the code away
  const w = tidy(words); if ([...w].length < 6) return null;
  const h = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode('drizzle room 1|' + w))); return [...h.slice(0, 24)].map(q => ABC[q % 32]).join('');
}

// A partner's position arrives in lumps. This plays it back a little late, so it looks smooth.
export class Track {
  constructor() { this.q = []; this.off = null; this.wait = 0.2; this.jit = 0; this.last = null; this.clock = null; }
  push(p, now) { // p: { x, y, d, w, a, t } with t in the sender's seconds
    const off = now - p.t;
    this.off = this.off === null ? off : Math.min(off, this.off + 0.002); // quickest trip seen, slowly forgotten
    this.jit = Math.max(off - this.off, this.jit * 0.96); this.wait += (clamp(STEP + this.jit + 0.03, 0.15, 0.9) - this.wait) * 0.2;
    const l = this.q[this.q.length - 1]; if (l && p.t <= l.t) { if (p.t < l.t - 5) this.q = []; else return; }
    if (l && !l.w && p.w && p.t - l.t > STEP * 1.5) this.q.push({ ...l, t: p.t - STEP }); // was standing still until just now
    this.q.push(p); if (this.q.length > 24) this.q.shift();
  }
  view(now) {
    const q = this.q; if (!q.length) return null; const aim = now - this.off - this.wait, dt = now - (this.at ?? now); this.at = now; // the playback clock runs a touch faster or slower to catch up, and never jumps
    this.clock = this.clock === null || Math.abs(aim - this.clock) > 1.5 ? aim : this.clock + dt * (1 + clamp((aim - this.clock) * 1.2, -0.3, 0.3)); const t = this.clock;
    while (q.length > 2 && q[1].t <= t) q.shift();
    const a = q[0], b = q[1]; let x = a.x, y = a.y, s = a, w = 0;
    if (b && t > a.t) { const k = clamp((t - a.t) / Math.max(0.001, b.t - a.t), 0, 1), far = a.a !== b.a || Math.hypot(b.x - a.x, b.y - a.y) > 90; s = k < 1 && !far ? a : b;
      if (far) { x = b.x; y = b.y; } else { x += (b.x - a.x) * k; y += (b.y - a.y) * k; } w = a.w && k < 1 || b.w && k >= 1 ? 1 : 0; if (k >= 1 && b.w && t - b.t > 0.35) w = 0; if (k < 1 && b.w && !a.w) w = 1; }
    else w = t >= a.t - 0.01 && a.w ? 1 : 0;
    const l = this.last, D = l ? Math.hypot(x - l.x, y - l.y) : 0, top = Math.max(150 * dt, 2); // after a gap, hurry to the right spot instead of blinking there
    if (l && l.a === s.a && D > top && D < 140) { x = l.x + (x - l.x) * top / D; y = l.y + (y - l.y) * top / D; w = 1; }
    return this.last = { x, y, d: (b && w ? b : s).d, w, a: s.a };
  }
}
export const pack = p => [Math.round(p.x), Math.round(p.y), DIRS.indexOf(p.d), p.w ? 1 : 0, p.a || 'home', Math.round(p.t * 1000)].join();
export const unpack = s => { const v = String(s).split(','); return v.length === 6 && [0, 1, 5].every(i => Number.isFinite(+v[i])) ? { x: +v[0], y: +v[1], d: DIRS[+v[2]] || 'down', w: +v[3], a: v[4], t: +v[5] / 1000 } : null; };

export class Net {
  constructor(fb, o = {}) { this.fb = fb; this.store = o.store || { room: () => null, sat() {} }; this.now = o.now || (() => performance.now() / 1000); this.on = {}; this.code = null; this.slot = null; this.online = false; this.offs = []; this.story = {}; this.era = { n: 0, tag: '', point: '' }; this.wild = {}; this.stat = { sent: 0, dropped: 0, ping: null, resets: 0 }; }
  say(k, ...v) { this.on[k]?.(...v); }
  get other() { return this.slot === 'a' ? 'b' : 'a'; }
  serverNow() { return Date.now() + (this.skew || 0); }
  r(path) { return this.fb.ref(this.db, path); }
  room(p) { return this.r(`rooms/${this.code}/${p}`); }
  async start(cfg, emu) {
    const F = this.fb, app = F.initializeApp(cfg); this.db = F.getDatabase(app); this.auth = F.getAuth(app);
    if (emu) { F.connectDatabaseEmulator(this.db, emu.host, emu.port); F.connectAuthEmulator(this.auth, emu.auth, { disableWarnings: true }); }
    if (this.auth.authStateReady) await this.auth.authStateReady(); // a phone that has played before keeps its guest pass
    if (!this.auth.currentUser) await F.signInAnonymously(this.auth);
    this.uid = this.auth.currentUser.uid;
    F.onValue(this.r('.info/serverTimeOffset'), s => { this.skew = s.val() || 0; });
    F.onValue(this.r('.info/connected'), s => { const on = s.val() === true; if (on !== this.online) { this.online = on; this.out = 0; this.beatOut = null; this.say('link', on); } if (on && this.code) this.arrive(); });
  }
  // --- the room. Two phones sit down in it, and after that it is full for everyone else. ---
  async knock(id) { for (let i = 0; ; i++) { try { await this.fb.set(this.r('knock/' + this.uid), { c: id, at: this.fb.serverTimestamp() }); return; } catch (e) { if (!denied(e) || i > 3) throw e; await new Promise(r => setTimeout(r, 1200)); } } } // one try every three seconds
  async open(id, mine) { // sits down by itself: the seat this phone had, or a free one
    await this.knock(id); const seats = async () => (await this.fb.get(this.r(`rooms/${id}/seat`))).val() || {}; let s = await seats();
    const had = ['a', 'b'].find(k => s[k] === this.uid); if (had) return this.sit(id, had);
    mine ||= this.store.room(id); if (mine && mine.code === id && mine.key) { try { await this.fb.set(this.r(`claims/${id}/${mine.slot}/${this.uid}`), mine.key); if (await this.take(id, mine.slot)) return this.sit(id, mine.slot, mine.key); } catch (e) { if (!denied(e)) throw e; } }
    for (let i = 0; i < 3; i++) { const k = ['a', 'b'].find(q => !s[q]); if (!k) break; if (await this.take(id, k)) return this.sit(id, k); s = await seats(); }
    throw new Error('full');
  }
  async take(id, slot) { try { await this.fb.update(this.r(`rooms/${id}`), { ['seat/' + slot]: this.uid, ['on/' + slot]: this.fb.serverTimestamp() }); return true; } catch (e) { if (denied(e)) return false; throw e; } }
  async freeSeat() { try { await this.fb.set(this.room('seat/' + this.other), null); return true; } catch (e) { if (denied(e)) return false; throw e; } } // for a partner with a new phone; only while the old one is off
  async sit(code, slot, key) {
    this.leave(); this.code = code; this.slot = slot;
    const old = this.store.room(code); this.key = key || (old?.code === code && old.slot === slot && old.key) || rand(12); this.store.sat({ code, slot, key: this.key }); // the private way back in, for this phone only
    await this.fb.set(this.r(`keys/${code}/${slot}`), this.key); this.track = new Track(); this.seen = null; this.state = 'none'; this.mate = null; this.emoSeen = null; const o = this.other, F = this.fb;
    const w = (p, f) => this.offs.push(F.onValue(this.room(p), s => f(s.val()), () => this.say('kicked')));
    w('seat', v => { const had = this.full; this.seats = v; this.full = !!v?.[o]; if (v?.[slot] !== this.uid) return this.say('kicked'); if (this.full && !had) this.say('mate', 'seated'); });
    w('me/' + o, v => { try { this.mate = v && JSON.parse(v); } catch { this.mate = null; } this.say('mate', 'info'); });
    w('on/' + o, v => { if (v === null) return; this.gone = v === 0; this.seen = this.now() - (this.seen === null ? Math.max(0, (this.serverNow() - v) / 1000) : 0); this.check(); });
    w('at/' + o, v => { const p = v && unpack(v); if (p) { this.track.push(p, this.now()); this.say('move', p); } });
    w('emo/' + o, v => { const [c, n] = String(v || '').split(','), first = this.emoSeen === null; if (v && n !== this.emoSeen) { this.emoSeen = n; if (!first || this.serverNow() - +n < 4000) this.say('emote', +c); } else if (!v) this.emoSeen = ''; });
    w('story', v => { const old = this.story, era = this.era.n; this.story = this.ofEra(v || {}); if (this.era.n !== era) this.say('era', this.era.n); this.storyIn = true; for (const k2 in this.story) if (!old[k2] || !this.told?.has(k2)) { (this.told ||= new Set()).add(k2); this.say('story', k2, this.story[k2]); } });
    w('wild', v => { this.wild = v || {}; this.say('wild', this.wild); });
    w('talk', v => { this.talk = v; this.say('talk', v); }); w('ack/' + o, v => { this.acked = v; this.say('ack', v); }); w('vote', v => { this.votes = this.ofEra(v || {}, true); this.say('vote', this.votes); });
    w('ask/' + o, v => { let q = null; try { q = JSON.parse(v); } catch { /* none */ } if (q && q.id !== this.askSeen) { this.askSeen = q.id; if (this.serverNow() - q.t < 30000) this.say('ask', q); } }); w('ans/' + o, v => { const [id, y] = String(v || '').split(','); if (id && id === this.asked) { this.asked = null; this.say('answer', id, y === '1'); } });
    if (this.online) await this.arrive(); return { code, slot };
  }
  // Marks a room as one that strangers may join. From then on the database lets a second player in only from the list (open.js).
  async goPublic() { await this.fb.set(this.room('pub'), true); }
  leave() { this.offs.forEach(f => f()); this.offs = []; if (this.code) { try { this.fb.set(this.room('on/' + this.slot), 0).catch(() => {}); } catch { /* gone */ } } this.code = this.slot = null; this.story = {}; this.era = { n: 0, tag: '', point: '' }; this.storyIn = false; this.told = null; this.full = false; this.wild = {}; this.votes = {}; this.mate = null; this.asked = null; this.seats = null; this.sentPos = null; this.state = 'none'; this.track = null; }
  async arrive() { // also after every lost connection
    const F = this.fb, on = this.room('on/' + this.slot);
    try { await F.onDisconnect(on).set(0); this.beatOut = null; this.nextBeat = 0; this.dirty = true; if (this.info) await F.set(this.room('me/' + this.slot), JSON.stringify(this.info)); this.tick(); } catch { /* the next connection tries again */ }
  }
  hello(info) { this.info = info; if (this.code && this.online) this.fb.set(this.room('me/' + this.slot), JSON.stringify(info)).catch(() => {}); }
  // --- every frame ---
  tick(pos) {
    const t = this.now(), F = this.fb; if (!this.code) return;
    if (this.online && t >= (this.nextBeat || 0) && !this.beatOut) {
      this.nextBeat = t + BEAT; const b = this.beatOut = { t };
      F.set(this.room('on/' + this.slot), F.serverTimestamp()).then(() => { this.stat.ping = Math.round((this.now() - b.t) * 1000); if (this.beatOut === b) this.beatOut = null; }, () => { if (this.beatOut === b) this.beatOut = null; });
    }
    if (this.beatOut && t - this.beatOut.t > 7) { this.beatOut = null; this.stat.resets++; this.online = false; this.say('link', false); F.goOffline(this.db); F.goOnline(this.db); } // the line went quiet: open a new one
    if (this.online) this.nextTry = t + 6; else if (t > (this.nextTry || 0)) { this.nextTry = t + 6; F.goOffline(this.db); F.goOnline(this.db); } // keep trying at an even pace, or a long gap means a long wait
    this.check(); if (pos) this.sendPos(pos, t);
  }
  sendPos(p, t) {
    const l = this.sentPos, turn = !l || l.d !== p.d || !!l.w !== !!p.w || l.a !== p.a, moved = l && (l.x !== Math.round(p.x) || l.y !== Math.round(p.y));
    if (!(turn || moved || this.dirty) || (!turn && t - (this.sentAt || 0) < STEP)) return;
    if (!this.online || (this.out || 0) >= (turn ? 5 : 3)) { this.dirty = true; this.stat.dropped++; return; } // never queue old steps on a slow line
    this.dirty = false; this.sentAt = t; this.sentPos = { ...p, x: Math.round(p.x), y: Math.round(p.y) }; this.out = (this.out || 0) + 1; this.stat.sent++; const done = () => { this.out = Math.max(0, this.out - 1); };
    this.fb.set(this.room('at/' + this.slot), pack({ ...p, t })).then(done, done);
  }
  check() { const s = this.seen === null ? 'none' : this.gone || this.now() - this.seen > AWAY ? 'away' : 'here'; if (s !== this.state) { this.state = s; this.say('mate', s); } }
  partner() { return this.track && this.state !== 'none' ? this.track.view(this.now()) : null; }
  emote(i) { if (this.code && this.online) this.fb.set(this.room('emo/' + this.slot), i + ',' + Math.round(this.serverNow())).catch(() => {}); }
  // --- shared story: each step is written once, by whoever gets there first. Resolves to true for the one who did it. ---
  // Steps can't be taken back, so going back to a restore point starts a new "era" instead: a fresh set of steps under
  // a tag of its own. The step go_1 says what the first new era is called and which point it came from, go_2 the second.
  ofEra(all, votes = false) {
    if (!votes) {
      const latest = Math.max(0, ...Object.keys(all).filter(k => /^go_\d+$/.test(k)).map(k => +k.slice(3)));
      const [tag, point] = latest ? all['go_' + latest].v.split('|') : ['', ''];
      this.era = { n: latest, tag, point };
    }
    const mine = Object.entries(all).filter(([k]) => this.era.tag ? k.startsWith(this.era.tag + '~') : !/~|^go_/.test(k));
    return Object.fromEntries(mine.map(([k, v]) => [this.era.tag ? k.slice(this.era.tag.length + 1) : k, v]));
  }
  inEra(name) { return this.era.tag ? `${this.era.tag}~${name}` : name; }
  // All in one write, so a dropped line can't leave half a story behind. False when the other phone was first.
  async newEra(point, steps) {
    const tag = rand(4), stamp = { by: this.slot, at: this.fb.serverTimestamp() };
    const write = { [`story/go_${this.era.n + 1}`]: { ...stamp, v: `${tag}|${point}` } };
    for (const step of steps) write[`story/${tag}~${step}`] = stamp;
    try { await this.fb.update(this.r(`rooms/${this.code}`), write); return true; } catch (e) { if (denied(e)) return false; throw e; }
  }
  async mark(step, v) { try { await this.fb.set(this.room('story/' + this.inEra(step)), { by: this.slot, at: this.fb.serverTimestamp(), ...(v === undefined ? {} : { v: String(v) }) }); return true; } catch (e) { if (denied(e)) return false; throw e; } }
  // --- the same wild monsters for both: whoever touches one first starts its fight, the other one joins it ---
  async claimWild(id, fight, n = (this.wild[id]?.n || 0) + 1) { try { await this.fb.set(this.room('wild/' + id), { by: this.slot, n, f: fight, t: this.serverNow() }); return true; } catch (e) { if (denied(e)) return false; throw e; } }
  // --- talks both see. The one who started it leads, the other phone follows line by line. ---
  async lead(id, i, p = '') { try { await this.fb.set(this.room('talk'), { by: this.slot, id, i, p }); return true; } catch (e) { if (denied(e)) return false; throw e; } }
  async endTalk() { try { await this.fb.set(this.room('talk'), null); } catch { /* already gone */ } }
  ack(id) { return this.fb.set(this.room('ack/' + this.slot), id + '~' + rand(4)).catch(() => {}); }
  async vote(q, n) { try { await this.fb.set(this.room(`vote/${this.inEra(q)}/${this.slot}`), n); } catch (e) { if (!denied(e)) throw e; } }
  // --- "want to join?" ---
  ask(kind, what) { const id = newId(); this.asked = id; this.fb.set(this.room('ask/' + this.slot), JSON.stringify({ id, kind, what, t: Math.round(this.serverNow()) })).catch(() => {}); return id; }
  answer(id, yes) { return this.fb.set(this.room('ans/' + this.slot), id + ',' + (yes ? 1 : 0)).catch(() => {}); }
  // --- saves ---
  async save(text) { await this.fb.set(this.r(`saves/${this.code}/${this.slot}`), { at: this.fb.serverTimestamp(), d: text }); return true; }
  async load() { return (await this.fb.get(this.r(`saves/${this.code}/${this.slot}`))).val(); }
}
// Both votes in: the choice, or a coin flip that lands the same way on both phones.
export const settle = (q, v) => { if (v?.a === undefined || v?.b === undefined) return null; if (v.a === v.b) return { pick: v.a, tie: false }; let h = 7; for (const c of q) h = Math.imul(h ^ c.charCodeAt(0), 2654435761); return { pick: (h >>> 13) & 1 ? v.a : v.b, tie: true }; };
export const denied = e => /permission.denied/i.test(e?.code || '') || /permission.denied/i.test(e?.message || '');
export const newId = () => rand(8);
