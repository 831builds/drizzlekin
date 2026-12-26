// How hold to talk works, shown once on each phone the first time two of you are together. Also in the pack, under More.
import { text, wrap, box, slab, INK, GOLD, LINE } from './app.js';

const DARK = '#3a2a20', SOFT = '#8a6c4c';

// Words. n: your friend's name
export const TALKING = {
  title: 'Talk to each other',
  hold: n => [`Hold the green mic button to talk to ${n}. Let go when you're done.`, `The game goes quiet on both phones while you talk. ${n} hears you about a second later.`],
  allow: () => ['Your phone will ask to use the microphone. Tap Allow.', 'It only listens while you hold the button.'],
  try: n => `Try it. Hold the green button and say hi to ${n}.`,
  asking: 'Your phone is asking to use the microphone. Tap Allow.',
  allowed: 'The microphone is on. Now hold the button and say something.',
  on: n => `You're on! ${n} can hear you. Let go when you're done.`,
  sent: n => `That's it. ${n} heard you.`,
  hearing: n => `${n} is talking to you.`,
  no: 'The microphone was turned down. Hold the button and your phone asks again.',
  away: n => `${n} isn't here right now. You can try it later.`,
  blocked: 'The microphone is blocked for this page. To turn it back on:',
};
// How to unblock the microphone, on the phone this is running on
export const unblock = env => env.ios
  ? [env.standalone ? 'Open the phone\'s Settings, then Apps, then Safari, then Microphone, and pick Ask.' : 'Tap the button beside the address, then Website Settings, then Microphone, and pick Ask.', 'Then close the game and open it again.']
  : ['Tap the icon to the left of the address, then Permissions, then Microphone, and allow it.', 'No address bar? Hold the game\'s icon on your Home Screen, tap App info, then Permissions, then Microphone.'];

export function openTalkLesson(a) {
  const v = a.voice, name = a.together.name;
  let page = 0, t = 0, state = '';                 // state: what the try-it page has seen so far
  const seen = () => { if (!a.set.talk) a.setOpt('talk', 1); };
  const close = () => { seen(); v.release(); a.over = null; };
  const next = () => { page++; t = 0; };

  const words = () => {
    if (page === 0) return TALKING.hold(name);
    if (page === 1) return TALKING.allow();
    if (v.talking) { state = 'sent'; return [TALKING.on(name)]; }
    if (v.theirs) return [TALKING.hearing(name), ...(state === 'sent' ? [] : ['Your turn. Hold the green button and answer.'])];
    if (state === 'blocked') return [TALKING.blocked, ...unblock(a.env)];
    if (v.state === 'opening' && a.time - v.opened > 0.3) return [TALKING.asking];
    if (state === 'sent') return [TALKING.sent(name)];
    if (!a.together.here) return [TALKING.away(name)];
    if (state === 'no') return [TALKING.no];
    if (v.allowed) return [TALKING.allowed];
    return [TALKING.try(name)];
  };

  v.allowed = false;
  a.over = { close, lesson: 1, page: () => page, state: () => state,
    refused: shut => { state = shut ? 'blocked' : 'no'; },
    draw(g, dt) {
      t += dt;
      const [mx, my, mw, mh] = v.at || [a.W - 112, a.viewH + a.panelH / 2, 30, 30];
      // everything goes dark except the button
      g.fillStyle = 'rgba(8,16,24,.66)';
      g.fillRect(0, 0, a.W, my - 5); g.fillRect(0, my + mh + 5, a.W, a.H - my - mh - 5);
      g.fillRect(0, my - 5, mx - 5, mh + 10); g.fillRect(mx + mw + 5, my - 5, a.W - mx - mw - 5, mh + 10);
      if (page === 2) v.button(mx, my, mw, mh);
      const r = 5 + Math.round(Math.sin(t * 5) * 1.5);
      g.strokeStyle = GOLD; g.lineWidth = 2; g.strokeRect(mx - r, my - r, mw + r * 2, mh + r * 2);
      const ay = my - 20 + Math.round(Math.sin(t * 5) * 2), ax = mx + mw / 2;
      if (!v.talking) { g.fillStyle = INK; g.beginPath(); g.moveTo(ax - 9, ay - 2); g.lineTo(ax + 9, ay - 2); g.lineTo(ax, ay + 10); g.fill(); g.fillStyle = GOLD; g.beginPath(); g.moveTo(ax - 6, ay); g.lineTo(ax + 6, ay); g.lineTo(ax, ay + 7); g.fill(); }

      const rows = words().map(q => wrap(q, a.W - 40)), h = 40 + rows.reduce((n, q) => n + q.length * LINE + 5, 0) + 40, y = Math.max(a.safeT + 30, a.viewH - h - 10);
      box(g, 8, y, a.W - 16, h);
      text(g, TALKING.title, a.W / 2, y + 10, DARK, { align: 0.5 });
      let Y = y + 28;
      for (const q of rows) { for (const l of q) { text(g, l, 20, Y, DARK); Y += LINE; } Y += 5; }
      const by = y + h - 36, last = page === 2, done = last && (state === 'sent' || !a.together.here) && !v.talking;
      for (let i = 0; i < 3; i++) slab(g, a.W / 2 - 14 + i * 10, by - 9, 6, 4, i === page ? DARK : SOFT, 1);
      if (last && state === 'blocked') { a.button('micagain', 16, by, a.W / 2 - 22, 28, { label: 'Try again', color: 'teal' }, () => { state = ''; v.again().then(ok => { if (!ok && a.over?.lesson) state = 'blocked'; }); }); a.button('close', a.W / 2 + 6, by, a.W / 2 - 22, 28, { label: 'Later', color: 'slate' }, close); return; }
      if (last) return a.button(done ? 'talkdone' : 'close', a.W / 2 - 45, by, 90, 28, { label: done ? 'Got it' : 'Skip', color: done ? 'gold' : 'slate', main: 1 }, close);
      a.button('talknext', 16, by, a.W / 2 + 14, 28, { label: 'Next', color: 'teal', main: 1 }, next);
      a.button('close', a.W / 2 + 36, by, a.W / 2 - 52, 28, { label: 'Skip', color: 'slate' }, close);
    } };
}
