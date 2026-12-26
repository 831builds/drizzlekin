// Saving. One save for playing alone, and one for each room. A room's save also goes online (see together.js).
const who = new URLSearchParams(globalThis.location?.search || '').get('who'), mem = {}, pretend = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } }; // ?who= is only for testing two players in one browser
const KEY = 'lastcall.save.', SET = 'lastcall.settings';
const mine = () => { try { return who ? pretend : globalThis.localStorage || null; } catch { return null; } };
export const store = { get: k => { try { return JSON.parse(mine().getItem('drizzlekin.main.' + k)); } catch { return null; } }, set: (k, v) => { try { mine().setItem('drizzlekin.main.' + k, JSON.stringify(v)); } catch { /* private window */ } } };
// Every release that changes what a save looks like gets the next number and one step here. A step takes the old game and gives
// back the new one with everything still in it. Never remove a step, and never drop a save because its number is old.
export const VERSION = 3;
export const STEPS = { 1: S => ({ ...S, box: S.box || [], items: S.items || {}, found: S.found || {} }), 2: S => ({ ...S, items: { spud: 0, ...S.items }, hints: S.hints || {} }) }; // STEPS[n] turns version n into n + 1
export const upgrade = d => { // a save of any age in, one for this build out. Null when there is nothing in it, { newer: true } when this page is the old one
  if (!d || typeof d !== 'object' || !d.state || !Array.isArray(d.state.team) || !d.state.flags) return null; let v = d.v || 1, S = d.state; if (v > VERSION) return { newer: true, at: d.at, v };
  for (; v < VERSION; v++) S = STEPS[v](S); return { v, at: d.at, state: S };
};
export const wrapUp = S => ({ v: VERSION, at: Date.now(), state: S });
export function write(state, s = mine()) {
  try {
    const k = KEY + (state.slot || 'solo'), now = s.getItem(k); if (now) { const v = JSON.parse(now).v; if (v > VERSION) return false; s.setItem(k + (v < VERSION ? '.v' + v : '.before'), now); } // keep the save before this one, and for good the last one from before an update
    s.setItem(k, JSON.stringify(wrapUp(state))); return true;
  } catch { return false; }
}
export function read(slot = 'solo', s = mine()) { for (const k of ['', '.before', ...Array.from({ length: VERSION - 1 }, (_, i) => '.v' + (VERSION - 1 - i))]) { try { const d = upgrade(JSON.parse(s.getItem(KEY + slot + k))); if (d) return d; } catch { /* try the older one */ } } return null; }

// --- restore points (restore.js decides which ones there are). Kept beside the save, never inside it. ---
export function readPoints(slot, s = mine()) {
  try {
    const list = JSON.parse(s.getItem(KEY + slot + '.points'));
    return Array.isArray(list) ? list.filter(p => upgrade(p) && !upgrade(p).newer) : [];
  } catch {
    return [];
  }
}
export function writePoints(slot, points, s = mine()) {
  try {
    s.setItem(KEY + slot + '.points', JSON.stringify(points));
    return true;
  } catch {
    return false; // the phone is full or blocks saving. The game itself is saved apart from this
  }
}
// The copy from before chapter two came out, as it was then
export function beforeUpdate(slot, s = mine()) {
  try {
    const old = JSON.parse(s.getItem(KEY + slot + '.v2'));
    return old?.state?.flags ? old : null;
  } catch {
    return null;
  }
}

export function clear(slot = 'solo', s = mine()) { try { for (const k of ['', '.before', '.points', ...Array.from({ length: VERSION }, (_, i) => '.v' + i)]) s.removeItem(KEY + slot + k); } catch { /* nothing to clear */ } }
export function settings() { try { return JSON.parse(mine().getItem(SET)) || {}; } catch { return {}; } }
export function saveSettings(s) { try { mine().setItem(SET, JSON.stringify(s)); } catch { /* fine without */ } }
