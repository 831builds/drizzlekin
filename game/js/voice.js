// Hold to talk. While the button is held, the microphone is open and the voice goes to the other phone in small pieces
// through the room the two of you share, a third of a second each. That works on any connection the game itself works on.
// Every piece is written once, played once and then removed. Nothing is kept. Only the two seats of a room can read or write it.
import { text, textW, slab, INK, CREAM, GOLD } from './app.js';
import { duck, voiceCtx } from './audio.js';
import { newId } from './net.js';
import { unblock } from './talklesson.js';
import { openStranger } from './strangers.js';

// --- the sound itself: 16 thousand steps a second, 4 bits each. Our own small packing, so any phone can play what any other phone sends ---
export const RATE = 16000, PIECE = 5120; // one piece is 0.32 s
const STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], NEXT = [-1, -1, -1, -1, 2, 4, 6, 8];
const one = (st, n) => { const s = STEP[st.i]; let d = s >> 3; if (n & 4) d += s; if (n & 2) d += s >> 1; if (n & 1) d += s >> 2; st.p = Math.max(-32768, Math.min(32767, st.p + (n & 8 ? -d : d))); st.i = Math.max(0, Math.min(88, st.i + NEXT[n & 7])); return st.p; };
export function encode(f, st = { p: 0, i: 0 }) { // numbers from -1 to 1 in, text out
  const b = new Uint8Array(3 + Math.ceil(f.length / 2)); b[0] = st.p & 255; b[1] = (st.p >> 8) & 255; b[2] = st.i;
  for (let k = 0; k < f.length; k++) { const v = Math.max(-1, Math.min(1, f[k])) * 32767, s = STEP[st.i]; let d = v - st.p, n = 0; if (d < 0) { n = 8; d = -d; } if (d >= s) { n |= 4; d -= s; } if (d >= s >> 1) { n |= 2; d -= s >> 1; } if (d >= s >> 2) n |= 1; one(st, n); b[3 + (k >> 1)] |= n << (k & 1 ? 4 : 0); }
  let t = ''; for (const c of b) t += String.fromCharCode(c); return btoa(t);
}
export function decode(t) { const s = atob(t), a = s.charCodeAt(0) | s.charCodeAt(1) << 8, st = { p: a > 32767 ? a - 65536 : a, i: Math.min(88, s.charCodeAt(2)) }, o = new Float32Array((s.length - 3) * 2); for (let k = 0; k < o.length; k++) o[k] = one(st, (s.charCodeAt(3 + (k >> 1)) >> (k & 1 ? 4 : 0)) & 15) / 32768; return o; }
export class Squeeze { // from whatever the phone records at down to our own rate
  constructor(from) { this.k = from / RATE; this.at = 0; this.sum = 0; this.n = 0; }
  push(f, out) { for (const v of f) { this.sum += v; this.n++; this.at++; if (this.at >= this.k) { this.at -= this.k; out.push(this.sum / this.n); this.sum = this.n = 0; } } }
}

// --- the phone's microphone and speaker. The tests bring their own ---
const TAP = 'registerProcessor("tap", class extends AudioWorkletProcessor { process(i) { const c = i[0] && i[0][0]; if (c) this.port.postMessage(c.slice(0)); return true; } });';
export const phoneIO = {
  can: () => !!(globalThis.navigator?.mediaDevices?.getUserMedia && globalThis.AudioContext),
  async open(on) { // answers a function that closes the microphone again
    const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }), stop = () => s.getTracks().forEach(t => t.stop());
    try {
      const c = voiceCtx(); if (c.state !== 'running') await c.resume(); const src = c.createMediaStreamSource(s), q = new Squeeze(c.sampleRate), end = c.createGain(); end.gain.value = 0; end.connect(c.destination); let node;
      if (c.audioWorklet) { if (!c.tapped) { const u = URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' })); await c.audioWorklet.addModule(u); c.tapped = true; } node = new AudioWorkletNode(c, 'tap'); node.port.onmessage = e => on(e.data, q); }
      else { node = c.createScriptProcessor(2048, 1, 1); node.onaudioprocess = e => on(e.inputBuffer.getChannelData(0), q); }
      src.connect(node); node.connect(end); return () => { try { src.disconnect(); node.disconnect(); end.disconnect(); if (node.port) node.port.onmessage = null; } catch { /* already gone */ } stop(); };
    } catch (e) { stop(); throw e; }
  },
  play(f, when) { const c = voiceCtx(); if (c.state !== 'running') c.resume().catch(() => {}); const b = c.createBuffer(1, f.length, RATE); b.getChannelData(0).set(f); const s = c.createBufferSource(), g = c.createGain(); g.gain.value = 1.5; s.buffer = b; s.connect(g); g.connect(c.destination); const at = Math.max(c.currentTime + 0.02, when); s.start(at); return at + f.length / RATE; },
  now: () => voiceCtx()?.currentTime || 0,
  async blocked() { try { return (await navigator.permissions.query({ name: 'microphone' })).state === 'denied'; } catch { return false; } },
};

const LIMIT = 30, LAG = 0.35; // seconds one press can last, and how far behind the other one is heard
export class Voice {
  constructor(app, io = phoneIO) { this.app = app; this.io = io; this.sid = ''; this.state = 'off'; this.theirs = null; this.level = 0; this.tried = 0; app.voice = this; }
  get T() { return this.app.together; }
  get net() { return this.T?.phase === 'in' ? this.T.net : null; }
  get ready() { return !!this.net && !!this.T.me && this.T.here; }
  get talking() { return this.state === 'on'; }
  path(sid, n) { return this.net.room(`fight/v${sid}x${n}/start`); }

  // --- my side ---
  async press() {
    if (this.T?.pub && !this.T.voiceOK) return openStranger(this.app); // with a stranger the button opens their panel until you both want to talk
    if (this.state !== 'off') return; if (!this.ready) return this.app.tell(this.net ? `${this.T.name} isn't on right now` : 'Voice is for playing together'); if (!this.io.can()) return this.app.tell('This browser has no microphone to use');
    const me = this.run = {}; this.state = 'opening'; this.opened = this.app.time; const buf = []; let st = { p: 0, i: 0 }, n = 0, sid = '', close = null, over = false; const net = this.net, sent = [];
    const send = (f, last) => { const k = n++, p = net.room(`fight/v${sid}x${k}/start`); sent.push(k); net.fb.set(p, (last ? '!' : '.') + encode(f, st)).catch(() => {}); };
    const finish = () => { if (over) return; over = true; try { close?.(); } catch { /* closed */ } if (sid) { send(buf.splice(0), true); setTimeout(() => { for (const k of sent) net.fb.remove(net.room(`fight/v${sid}x${k}`)).catch(() => {}); }, 9000); } if (this.run === me) { this.run = null; this.state = 'off'; this.sid = ''; this.level = 0; this.T.hello(); this.mute(); } };
    me.finish = finish;
    try { close = await this.io.open((f, q) => { if (over || !sid) return; q ? q.push(f, buf) : buf.push(...f); let m = 0; for (let i = 0; i < f.length; i += 8) m = Math.max(m, Math.abs(f[i])); this.level = Math.max(m, this.level * 0.8); while (buf.length >= PIECE) send(buf.splice(0, PIECE)); }); }
    catch (e) { over = true; if (this.run === me) { this.run = null; this.state = 'off'; } this.mute(); return this.no(e); }
    this.app.state && (this.app.state.tips.mic = 1); this.allowed = true; if (this.run !== me || me.let) { over = true; close(); if (this.run === me) { this.run = null; this.state = 'off'; } if (this.app.time - this.opened > 1) this.app.tell('Mic\'s on. Hold it to talk.', 3); return; } // let go while the phone was still asking
    sid = this.sid = newId().slice(0, 8); this.state = 'on'; this.since = this.app.time; this.T.hello(); this.mute();
  }
  release() { const r = this.run; if (!r) return; r.let = true; if (this.state === 'on') r.finish(); }
  async no(e) { // the microphone was refused, or something else has it
    this.tried++; const n = e?.name || ''; if (!/NotAllowed|Security|Permission/i.test(n)) return this.app.tell(/NotFound|Overconstrained/.test(n) ? 'No microphone found' : 'Another app is using the mic', 3);
    const shut = await this.io.blocked(), env = this.app.env; if (this.app.over?.lesson) return this.app.over.refused(shut || this.tried > 2); if (!shut && this.tried < 2) return this.app.tell('Mic was turned down. Hold the button to try again.', 4); if (this.app.talk || this.app.over || this.app.name !== 'field') return this.app.tell('The mic is blocked. Hold the button while walking for help.', 4);
    this.app.say('', [{ t: 'The mic is blocked for this page. Here\'s how to turn it back on.' }, ...unblock(env).map(t => ({ t })), { t: 'Try the mic again?', pick: [['Try again', () => this.again()], ['Not now', null]] }]);
  }
  async again() { try { const c = await this.io.open(() => {}); c(); this.tried = 0; this.allowed = true; this.app.tell('Mic\'s on. Hold the button to talk.', 3); return true; } catch { this.app.tell('Still blocked. Reload the page after you change it.', 4); } }

  // --- their side ---
  hear(sid) { // called whenever the other one's card in the room changes
    if (!sid) { if (this.theirs) this.theirs.done = true; return; } if (this.theirs?.sid === sid || this.heard === sid) return; this.drop(); this.heard = sid;
    const net = this.net, h = this.theirs = { sid, n: 0, got: {}, offs: {}, at: 0, last: this.app.time, started: false }; const watch = k => { if (h.offs[k] || h.dead) return; h.offs[k] = net.fb.onValue(net.room(`fight/v${sid}x${k}/start`), s => { const v = s.val(); if (!v || h.got[k] !== undefined) return; h.got[k] = v; h.last = this.app.time; next(); }, () => {}); };
    const next = () => { while (h.got[h.n]) { const v = h.got[h.n], k = h.n++; h.got[k] = null; h.offs[k]?.(); if (v.length > 6) { try { const f = decode(v.slice(1)); let m = 0; for (let i = 0; i < f.length; i += 16) m = Math.max(m, Math.abs(f[i])); h.level = m; const now = this.io.now(); if (h.at < now) h.at = now + LAG; h.at = this.io.play(f, h.at); } catch { /* a broken piece is skipped */ } } if (v[0] === '!') { h.end = true; return; } watch(k + 3); } };
    for (let k = 0; k < 3; k++) watch(k); this.mute();
  }
  drop() { const h = this.theirs; if (!h) return; h.dead = true; for (const k in h.offs) h.offs[k]?.(); this.theirs = null; this.mute(); }
  mute() { duck(this.state === 'on' || !!this.theirs); } // the game goes quiet on both phones while anyone talks

  tick() { // every frame
    const a = this.app, held = a.held('mic'); if (this.run && !held && !this.run.let) this.release(); if (this.state === 'on' && (a.time - this.since > LIMIT || !this.ready)) { this.release(); a.ptr.forEach(p => { if (p.hot === 'mic') p.hot = null; }); }
    const h = this.theirs; if (h) { const t = this.io.now(); if ((h.end && t > h.at + 0.1) || (h.done && a.time - h.last > 2.5) || a.time - h.last > 6 || !this.T?.here) this.drop(); }
  }
  // --- on the screen ---
  button(x, y, w = 30, h = 30) { // held, so it answers to the finger going down
    this.at = [x, y, w, h];
    const a = this.app, g = a.g, on = this.state === 'on', op = this.state === 'opening'; if (!this.net?.full) return; g.globalAlpha = this.ready || this.T.pub ? 1 : 0.45;
    slab(g, x, y, w, h, INK, 3); slab(g, x + 1, y + 1, w - 2, h - 3 + (on ? 1 : 0), on ? '#b8322a' : op ? '#8a6a1c' : '#2f6a4c', 3); if (!on) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + 4, y + 2, w - 8, 1); } mic(g, x + (w >> 1), y + (h >> 1) - 1, CREAM); if (!this.T.voiceOK) for (let i = 0; i < 13; i++) { g.fillStyle = '#ee5a48'; g.fillRect(x + (w >> 1) - 6 + i, y + (h >> 1) - 7 + i, 2, 1); } g.globalAlpha = 1;
    if (on) { const k = Math.min(1, this.level * 2.4), r = 2 + Math.round(k * 4); g.strokeStyle = GOLD; g.lineWidth = 1; g.strokeRect(x - r + 0.5, y - r + 0.5, w + r * 2 - 1, h + r * 2 - 1); }
    a.area('mic', x - 2, y - 2, w + 4, h + 4, () => {}, { press: () => this.press() });
  }
  over(g, who, x, y) { if (who === 'me' ? this.state !== 'on' : !this.theirs) return; const a = this.app, X = Math.round(x), Y = Math.round(Math.max(a.safeT + 14, y - 2)), k = Math.floor(a.time * 6) % 3; slab(g, X - 9, Y - 13, 18, 14, INK, 3); slab(g, X - 8, Y - 12, 16, 12, who === 'me' ? '#b8322a' : '#2f6a4c', 3); mic(g, X - 3, Y - 6, CREAM); g.fillStyle = CREAM; for (let i = 0; i <= k; i++) g.fillRect(X + 1 + i * 2, Y - 8 - i, 1, 4 + i * 2); }
  banner(g) { // who's talking, on every screen
    const a = this.app, s = this.state === 'opening' && a.time - this.opened > 0.4 ? 'Opening the mic...' : this.state === 'on' ? 'You\'re on. Talk!' : this.theirs ? `${this.T.name} is talking` : ''; if (!s) return; const w = textW(s) + 24, x = Math.round((a.W - w) / 2), y = a.safeT + 4; slab(g, x, y, w, 16, INK, 3); slab(g, x + 1, y + 1, w - 2, 14, this.state === 'on' ? '#8a2420' : '#24503c', 3); mic(g, x + 9, y + 7, CREAM); text(g, s, x + 18, y + 5, CREAM);
  }
}
function mic(g, x, y, c) { g.fillStyle = c; g.fillRect(x - 1, y - 5, 3, 7); g.fillRect(x - 2, y - 4, 5, 5); g.fillRect(x - 4, y - 1, 1, 3); g.fillRect(x + 4, y - 1, 1, 3); g.fillRect(x - 3, y + 2, 1, 1); g.fillRect(x + 3, y + 2, 1, 1); g.fillRect(x - 2, y + 3, 5, 1); g.fillRect(x, y + 4, 1, 2); g.fillRect(x - 2, y + 6, 5, 1); }
