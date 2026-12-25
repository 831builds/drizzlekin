// Puts the game together. The page (boot.js) and the tests both start it here.
import { Together } from './together.js';
import { Start } from './start.js';
import { Walk } from './walk.js';
import { Fight } from './fight.js';
import { Tale, newState } from './tale.js';
import { openTrade } from './pack.js';
import { read, clear, upgrade } from './save.js';
import { back } from './front.js';

export const oldPage = app => app.say('', [{ t: 'There\'s a newer version of the game. Nothing\'s lost, this page just needs a reload.', pick: [['Reload', () => { app.store(); app.env.reload?.(); }], ['Later', () => {}]] }]);
export function build(app, { store, link, connect, url }) {
  const env = app.env, me = store.get('me') || {}, inside = () => app.state && app.name !== 'start', keep = () => store.set('me', me), field = new Walk(app); let tale = null;
  const T = new Together(app, { connect, store, link, free: field.free, who: () => inside() && app.state.slot !== 'solo' ? app.state : me, story: (k, v) => tale.fromRoom(k, v), trade: () => openTrade(app, true), old: () => oldPage(app) }); tale = new Tale(app);
  env.keepMe = () => { const S = app.state; Object.assign(me, { name: S.name, coat: S.coat, look: S.look }); keep(); };
  const play = async how => { // open the right save: the solo one, or the newest of this phone's and the online one for the room
    const slot = how === 'solo' ? 'solo' : T.net.code; let d = read(slot, env.box); if (slot !== 'solo') d = await T.best(slot, d, upgrade);
    if (d?.newer) return oldPage(app); const fresh = newState(me, slot), S = d ? { ...fresh, ...d.state, items: { ...fresh.items, ...d.state.items } } : fresh; // anything a newer chapter adds starts at its first value
    Object.assign(S, { name: me.name, coat: me.coat || 'yellow', bg: me.bg || 'fish', look: me.look || {} }); app.state = S; Object.assign(tale, { card: false, busy: false, stepping: 0, backed: 0, tallying: false }); tale.catchUp(); T.hello(); env.fullscreen();
    if (S.battle) { const b = S.battle; S.battle = null; return tale.resume(b); } app.go('field', {});
  };
  app.scenes = { start: new Start(app, { me, keep, title: ['Last Call', 'Valley'], sub: 'Chapter one, early version', back, url, go: play, has: s => !!read(s, env.box), wipe: () => { clear('solo', env.box); if (app.state?.slot === 'solo') app.state = null; } }), field, fight: new Fight(app) };
  return tale;
}
