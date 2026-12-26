// The list of open games, for people who don't have a friend around.
//
// open/<guest id> holds one line per host: the room, a name, when they began to wait and a sign of life. That is all a
// stranger can see. The room itself stays shut to everybody but its two seats. The database checks the same things this
// file does: a public room can be joined only while its line is on the list and fresh, and only until the story begins.
import { BUILD } from './together.js';
import { niceName } from './names.js';

const FRESH = 75;       // seconds without a sign of life, and a line is no longer shown
const PULSE = 25;       // how often a waiting host gives one
const MOST = 20;        // lines asked for at a time
const OLD = 600;        // after this many seconds anybody may clear a dead line away

export class OpenGames {
  constructor(together) {
    this.together = together;
    this.allowed = false;  // the database knows about public games
    this.games = null;     // what's on the list right now, or null while it's loading
    this.stopWatching = null;
    this.listedSince = 0;
    this.nextPulse = 0;
  }

  get net() { return this.together.net; }
  get blocked() { return this.together.o.store.get('blocked') || []; }

  line(uid) { return this.net.r('open/' + uid); }
  query() {
    const F = this.net.fb;
    return F.query(this.net.r('open'), F.orderByChild('at'), F.limitToLast(MOST));
  }

  // Before the new rules are in the database this is refused, and the front page doesn't offer public games.
  async probe() {
    try { await this.net.fb.get(this.query()); this.allowed = true; } catch { this.allowed = false; }
  }

  // --- looking for a game ---
  watch() {
    if (this.stopWatching || !this.net) return;
    this.games = null;
    this.stopWatching = this.net.fb.onValue(this.query(), s => this.read(s.val() || {}), () => { this.games = []; });
  }
  unwatch() {
    this.stopWatching?.();
    this.stopWatching = null;
  }
  read(lines) {
    const { net } = this;
    this.games = Object.entries(lines)
      .filter(([uid, g]) => uid !== net.uid && g.v === BUILD && !this.blocked.includes(uid))
      .map(([uid, g]) => ({ uid, code: g.c, name: niceName(g.n) ? g.n : 'Somebody', since: g.t, at: g.at }))
      .sort((a, b) => a.since - b.since);
    for (const [uid, g] of Object.entries(lines)) {
      if (net.serverNow() - g.at > (OLD + 5) * 1000) net.fb.set(this.line(uid), null).catch(() => {});
    }
  }
  // The ones somebody is really waiting in, longest wait first
  get list() { return (this.games || []).filter(g => this.net.serverNow() - g.at < FRESH * 1000); }
  waited(g) {
    const minutes = Math.floor((this.net.serverNow() - g.since) / 60000);
    return minutes < 1 ? 'just opened' : `waiting ${minutes} min`;
  }

  // --- having one open ---
  tick() {
    const { net, together } = this;
    if (!together.waiting) return this.takeOff();
    if (!net.online || net.now() < this.nextPulse) return;
    this.nextPulse = net.now() + PULSE;
    this.pulse().catch(() => {});
  }
  async pulse() {
    const { net } = this;
    const F = net.fb;
    const code = net.code;
    const name = this.together.me?.name;
    const mine = this.line(net.uid);
    this.listedSince ||= net.serverNow();
    await F.onDisconnect(mine).remove(); // again each time, because a dropped line uses it up
    if (net.code !== code || !this.together.waiting) return;
    await F.set(mine, { c: code, n: niceName(name) ? name : 'Somebody', t: Math.round(this.listedSince), at: F.serverTimestamp(), v: BUILD });
  }
  takeOff() {
    if (!this.listedSince) return;
    this.listedSince = 0;
    this.nextPulse = 0;
    this.net.fb.set(this.line(this.net.uid), null).catch(() => {});
  }

  // --- keeping somebody away ---
  async block(uid) {
    if (!uid) return;
    this.together.o.store.set('blocked', [...new Set([...this.blocked, uid])].slice(-200));
    await this.net.fb.set(this.net.r(`blocks/${this.net.uid}/${uid}`), true).catch(() => {});
  }
}
