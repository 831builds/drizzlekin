// Only for testing, at the address ending in #check. Puts a named, see-through button over everything that can be tapped,
// so a test browser can press it. The press goes through the same path as a finger on the game.
export function check(app, listen) {
  window.game = app;
  const all = new Map(), note = document.body.appendChild(document.createElement('p'));
  note.style.cssText = 'position:fixed;left:0;top:0;margin:0;font:1px sans-serif;opacity:.01;pointer-events:none';
  const put = (id, x, y, w, h) => {
    let b = all.get(id);
    if (!b) { b = document.body.appendChild(document.createElement('button')); b.textContent = id; b.style.cssText = 'position:fixed;opacity:.01;padding:0;border:0;font-size:1px;touch-action:none;overflow:hidden'; listen(b); all.set(id, b); }
    const s = app.scale / app.dpr; b.style.left = (x * s + app.offX / app.dpr) + 'px'; b.style.top = y * s + 'px'; b.style.width = w * s + 'px'; b.style.height = h * s + 'px'; b.seen = 1;
  };
  setInterval(() => {
    for (const b of all.values()) b.seen = 0;
    const s = app.scene, b = app.name === 'fight' ? s.b : null, S = app.state;
    if (b && !app.modal()) for (let y = 0; y < b.hgt; y++) for (let x = 0; x < b.w; x++) put(`square ${x},${y}`, s.sx(x) + 8, s.sy(x, y) + 6, 14, 10);
    for (const h of app.hot) put(h.id, h.x, h.y, h.w, h.h);
    for (const [k, v] of all) if (!v.seen && !app.ptr.size) { v.remove(); all.delete(k); }
    note.textContent = JSON.stringify({ at: app.name, x: S && +(S.x / 24).toFixed(1), y: S && +(S.y / 24).toFixed(1), near: s?.near?.label, talk: app.talk?.L[app.talk.i]?.t, over: !!app.over, error: window.__err?.message, team: S?.team?.map(m => `${m.kind} ${m.level} ${m.hp}`),
      fight: b && { turn: b.turn, busy: !!s.busy, me: s.me && [s.me.x, s.me.y], all: b.units.map(u => `${u.owner || u.side} ${u.mon?.kind} ${u.mon?.hp} at ${u.x},${u.y}`) } });
  }, 400);
}
