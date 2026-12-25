// Saving. For now a save lives on this phone. An online store can be added behind the same two functions.
const who = new URLSearchParams(globalThis.location?.search || '').get('who'), mem = {}, pretend = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } }; // ?who= is only for testing two players in one browser
const KEY = 'drizzlekin.main.v1', OLD = KEY + '.before', SET = 'drizzlekin.settings';
export const store = { get: k => { try { return JSON.parse(box().getItem('drizzlekin.main.' + k)); } catch { return null; } }, set: (k, v) => { try { box().setItem('drizzlekin.main.' + k, JSON.stringify(v)); } catch { /* private window */ } } };
const box = () => { try { return who ? pretend : globalThis.localStorage || null; } catch { return null; } };
export function write(state) {
  try {
    const s = box(), next = JSON.stringify({ v: 1, at: Date.now(), state });
    const now = s.getItem(KEY); if (now) s.setItem(OLD, now); // keep the save before this one, in case this one gets cut off
    s.setItem(KEY, next); return true;
  } catch { return false; }
}
export function read() {
  for (const k of [KEY, OLD]) { try { const d = JSON.parse(box().getItem(k)); if (d && d.v === 1 && d.state && Array.isArray(d.state.team)) return d.state; } catch { /* try the older one */ } }
  return null;
}
export function clear() { try { box().removeItem(KEY); box().removeItem(OLD); } catch { /* nothing to clear */ } }
export function settings() { try { return JSON.parse(box().getItem(SET)) || {}; } catch { return {}; } }
export function saveSettings(s) { try { box().setItem(SET, JSON.stringify(s)); } catch { /* fine without */ } }
