// Brings in Firebase and the settings that were pasted into firebase-settings.txt.
const V = '13.5.1', at = n => `https://www.gstatic.com/firebasejs/${V}/firebase-${n}.js`;
export function parseSettings(t) { // reads the block however it was pasted: with or without the code around it
  const o = {}, s = String(t || '').split('\n').filter(l => !/^\s*(#|\/\/)/.test(l)).join('\n');
  for (const k of ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'storageBucket', 'messagingSenderId', 'appId']) { const m = s.match(new RegExp(`["'“”‘’]?${k}["'“”‘’]?\\s*[:=]\\s*["'“”‘’]([^"'“”‘’\\s]+)["'“”‘’]`)); if (m) o[k] = m[1]; }
  if (!o.apiKey || !o.projectId) return null;
  o.databaseURL ||= `https://${o.projectId}-default-rtdb.firebaseio.com`; o.databaseURL = o.databaseURL.replace(/\/+$/, '');
  return /^https:\/\/[\w.-]+\.(firebaseio\.com|firebasedatabase\.app)$/.test(o.databaseURL) ? o : null;
}
const who = () => new URLSearchParams(globalThis.location?.search || '').get('who'); // only for testing: two players side by side in one browser
export async function online() {
  const r = await fetch((/\/play\//.test(location.pathname) ? '' : '../play/') + 'firebase-settings.txt?t=' + Date.now(), { cache: 'no-store' }), cfg = r.ok ? parseSettings(await r.text()) : null; if (!cfg) return null;
  const [A, U, D] = await Promise.all([import(at('app')), import(at('auth')), import(at('database'))]);
  return { cfg, fb: { ...D, signInAnonymously: U.signInAnonymously, initializeApp: A.initializeApp, getAuth: app => U.initializeAuth(app, { persistence: who() ? [U.inMemoryPersistence] : [U.indexedDBLocalPersistence, U.browserLocalPersistence] }) } };
}
