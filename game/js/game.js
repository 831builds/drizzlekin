// Puts the game together. The page (boot.js) and the tests both start it here.
import { Together } from './together.js';
import { Start } from './start.js';
import { Walk } from './walk.js';
import { Fight } from './fight.js';
import { Tale, newState } from './tale.js';
import { openTrade } from './pack.js';
import { read, upgrade } from './save.js';
import { Slots, isSolo } from './slots.js';
import { back } from './front.js';
import { Voice } from './voice.js';
import { face } from './faces.js';
import { kinSprite } from './kinart.js';
import { makeCanvas } from './pix.js';

const heads = new Map();
const kinFace = (kind, open) => { const k = kind + open; if (!heads.has(k)) { const s = kinSprite(kind, { act: open ? 'hit' : 'idle', flip: true }), z = Math.min(1, 62 / s.h), w = Math.round(s.w * z), h = Math.round(s.h * z), c = makeCanvas(44, 44), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s.img, Math.round(22 - w * 0.56), h > 44 ? 0 : 44 - h, w, h); heads.set(k, { img: c, w: 44, h: 44 }); } return heads.get(k); };

export const oldPage = app => app.say('', [{ t: 'There\'s a newer version of the game. Nothing\'s lost, this page just needs a reload.', pick: [['Reload', () => { app.store(); app.env.reload?.(); }], ['Later', () => {}]] }]);
export function build(app, { store, link, connect, url }) {
  app.env.face = (l, open) => { try { return l.face.kin ? kinFace(l.face.kin, open) : face(l.face.look, l.mood, open); } catch { return null; } };
  const env = app.env, me = store.get('me') || {}, inside = () => app.state && app.name !== 'start', keep = () => store.set('me', me), field = new Walk(app), slots = new Slots(store, env.box); let tale = null, front = null;
  const T = new Together(app, { connect, store, link, free: field.free, slots, ready: l => front.link(l), who: () => inside() ? app.state : me, story: (k, v) => tale.fromRoom(k, v), trade: () => openTrade(app, true), old: () => oldPage(app) }); tale = new Tale(app); new Voice(app, env.voiceIO);
  env.keepMe = () => { const S = app.state; Object.assign(me, { name: S.name, coat: S.coat, look: S.look }); keep(); };
  const play = async slot => { // open this slot's game. For a room that's the newest of this phone's save and the online one
    if (isSolo(slot)) T.leave(); else if (T.net?.code !== slot) return; let d = read(slot, env.box); if (!isSolo(slot)) d = await T.best(slot, d, upgrade);
    if (d?.newer) return oldPage(app); const fresh = newState(me, slot), S = d ? { ...fresh, ...d.state, items: { ...fresh.items, ...d.state.items } } : fresh; // anything a newer chapter adds starts at its first value
    Object.assign(S, { name: me.name, coat: me.coat || 'yellow', bg: me.bg || 'fish', look: me.look || {} }); app.state = S; Object.assign(tale, { card: false, busy: false, choosing: false, joining: false, stepping: 0, backed: 0, tallying: false }); tale.catchUp(); T.hello(); env.fullscreen();
    if (S.battle) { const b = S.battle; S.battle = null; return tale.resume(b); } app.go('field', {});
  };
front = new Start(app, { me, keep, slots, title: ['Last Call', 'Valley'], sub: 'Chapter one, early version', back, url, go: play });
  app.scenes = { start: front, field, fight: new Fight(app) };
  return tale;
}
