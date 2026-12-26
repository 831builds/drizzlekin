// The page: full screen, touches that never reload or zoom, the back button, and staying awake.
import { App } from './app.js';
import { hush, unlock } from './audio.js';
import { online } from './online.js';
import { store } from './save.js';
import { build } from './game.js';

const cv = document.getElementById('game'), root = document.documentElement, ua = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua), touch = matchMedia('(pointer: coarse)').matches;
const standalone = navigator.standalone === true || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches);
const canFull = !!(root.requestFullscreen || root.webkitRequestFullscreen) && !(ios && /iPhone|iPod/.test(ua)), isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const enter = () => { try { const r = (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' }); r?.then?.(() => screen.orientation?.lock?.('portrait').catch(() => {})).catch(() => {}); } catch { /* not allowed here */ } };
const env = {
  ios, android, touch, standalone, canFull, isFull, fullscreen: () => { if (canFull && touch && !isFull() && !standalone) enter(); },
  toggleFull: () => { if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else enter(); },
};
// typing: a real box from the phone, so its keyboard comes up
env.ask = o => {
  document.querySelector('.ask')?.remove(); const d = document.createElement('form'); d.className = 'ask'; d.innerHTML = '<label></label><input autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"><small></small><div><button type="button">Cancel</button><button type="submit">OK</button></div>';
  const [l, i, h] = [d.querySelector('label'), d.querySelector('input'), d.querySelector('small')]; l.textContent = o.title; h.textContent = o.hint || ''; i.value = o.value || ''; i.maxLength = o.max || 40; i.setAttribute('aria-label', o.title);
  d.onsubmit = e => { e.preventDefault(); if (o.ok(i.value)) { i.blur(); d.remove(); size(); } else { d.classList.remove('no'); void d.offsetWidth; d.classList.add('no'); } }; d.querySelector('button').onclick = () => { i.blur(); d.remove(); size(); };
  document.body.appendChild(d); i.focus(); i.select();
};
env.share = async url => { try { if (touch && navigator.share) { await navigator.share({ title: document.title, url }); return 'shared'; } } catch (e) { if (e?.name === 'AbortError') return 'shared'; } try { await navigator.clipboard.writeText(url); return 'copied'; } catch { return 'no'; } };
// When a page isn't allowed to copy, like inside a frame on another site, the link goes in a box you can copy from by hand.
env.showLink = url => {
  document.querySelector('.ask')?.remove();
  const form = document.createElement('form');
  form.className = 'ask';
  form.innerHTML = '<label>Your private link</label><textarea readonly rows="3" aria-label="Your private link"></textarea><small>Hold it to copy, then send it to your friend only.</small><div><button type="submit">Done</button></div>';
  const field = form.querySelector('textarea'), pick = () => { field.focus(); field.select(); field.setSelectionRange(0, url.length); };
  field.value = url;
  field.onclick = pick;
  form.onsubmit = e => { e.preventDefault(); field.blur(); form.remove(); size(); };
  document.body.appendChild(form);
  pick();
};
env.reload = () => location.reload();
const app = new App(cv, env);
const link = { get: () => location.hash, set: h => { try { history.replaceState(history.state, '', ios && !standalone ? '#k=' + h : location.pathname + (location.hash === '#check' ? '#check' : '')); } catch { /* fine */ } } }; // on iPhone the address keeps the way back in, so a Home Screen icon finds the seat
build(app, { store, link, connect: online, url: () => location.origin + location.pathname });
const askLeave = yes => { app.over = null; app.say('', [{ t: 'Leaving already? It\'s all saved.', pick: [['Head out', yes], ['Stay', () => {}]] }]); };
const probe = document.getElementById('safe');
function size() {
  const w = innerWidth, h = innerHeight, d = Math.min(window.devicePixelRatio || 1, 4), cs = getComputedStyle(probe);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  app.resize(Math.round(w * d), Math.round(h * d), parseFloat(cs.paddingTop) * d || 0, parseFloat(cs.paddingBottom) * d || 0);
  app.dpr = d; document.body.classList.toggle('turn', touch && w > h * 1.15 && h < 560);
}
addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 250)); window.visualViewport?.addEventListener('resize', size); document.addEventListener('fullscreenchange', () => setTimeout(size, 60));
size();

// touches: the game takes them all, so the page can't scroll, zoom, reload or select
const pos = e => [e.clientX * app.dpr, e.clientY * app.dpr];
const listen = el => {
  el.addEventListener('pointerdown', e => { if (e.button > 0) return; try { el.setPointerCapture(e.pointerId); } catch { /* fine */ } app.down(e.pointerId, ...pos(e)); awake(); guard(); });
  el.addEventListener('pointermove', e => app.move(e.pointerId, ...pos(e)));
  el.addEventListener('pointerup', e => { app.move(e.pointerId, ...pos(e)); app.up(e.pointerId); unlock(); });
  el.addEventListener('pointercancel', e => app.up(e.pointerId, true));
};
listen(cv);
for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(n, e => { if (e.cancelable && !e.target.closest?.('.ask')) e.preventDefault(); }, { passive: false });
document.addEventListener('wheel', e => e.preventDefault(), { passive: false });
addEventListener('keydown', e => { if (e.target.closest?.('.ask')) return; if (e.metaKey || e.ctrlKey || e.altKey) return; if (/^Arrow|^ $|^Enter$/.test(e.key)) e.preventDefault(); if (!e.repeat) app.key(e.key.length === 1 ? e.key.toLowerCase() : e.key, true); });
addEventListener('keyup', e => e.target.closest?.('.ask') || app.key(e.key.length === 1 ? e.key.toLowerCase() : e.key, false));
addEventListener('blur', () => { app.keys.clear(); app.ptr.clear(); });

// the back button asks first
let guarded = false, leaving = false;
function guard() { if (!guarded) { guarded = true; try { history.pushState({ game: 1 }, ''); } catch { /* fine */ } } }
addEventListener('popstate', () => { if (leaving) return; guarded = false; if (app.name === 'start' && !app.over) { leaving = true; history.back(); setTimeout(() => { leaving = false; }, 400); return; } app.store(); askLeave(() => { leaving = true; app.over = null; if (isFull()) document.exitFullscreen?.(); history.go(-1); setTimeout(() => { leaving = false; app.go('start', null, null); }, 500); }); guard(); });

// save when hidden; keep the screen on while playing
let lock = null;
async function awake() { if (lock || document.hidden || !navigator.wakeLock) return; try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch { lock = null; } }
document.addEventListener('visibilitychange', () => { if (document.hidden) { app.voice?.release(); app.store(); hush(true); app.ptr.clear(); app.keys.clear(); } else { hush(false); if (app.touched) awake(); size(); } });
addEventListener('pagehide', () => app.store());

app.go('start', null, null);
let last = performance.now();
const loop = t => { requestAnimationFrame(loop); const dt = Math.max(0, (t - last) / 1000); last = t; try { app.frame(dt); } catch (e) { if (!window.__err) { window.__err = e; console.error(e); } } };
requestAnimationFrame(loop);
document.getElementById('wait')?.remove();
if (/who=/.test(location.search)) window.game = app; // the test pages look inside
if (/check$/.test(location.hash)) import('./check.js').then(m => m.check(app, listen)); // lets a tester look inside
