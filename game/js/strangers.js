// Playing with somebody you don't know: the warnings, the panel to mute, block or leave, and keeping your game without them.
import { text, wrap, box, sfx, LINE } from './app.js';
import { niceName } from './names.js';
import { PICK } from './people.js';
import { KIN } from './data.js';
import { cleanName } from './together.js';
import { openTalkLesson } from './talklesson.js';

const DARK = '#3a2a20', SOFT = '#8a6c4c';

export const WORDS = {
  warn: name => [
    'You\'ll play with a stranger. The game is for adults: lots of swearing and drug jokes.',
    `They'll see you as ${name}. Don't share your real name, your number or where you live.`,
    'Voice is off until you both turn it on. You can mute, block or leave at any time and keep your game.',
  ],
  badName: 'Pick another name first. Strangers will see it.',
  busy: 'No connection. The game\'s free server may be full right now. Try again in a few minutes. Playing alone always works.',
  none: 'Nobody is waiting right now. Open a game yourself and they can find you.',
  gone: 'Somebody else got there first. Pick another one.',
  open: 'Your game is open',
  waiting: 'Waiting for a second player',
  voice: 'Turn voice on? It works once you both do. This is a stranger, so don\'t share your real name, your number or where you live.',
  asksVoice: name => `${name} wants to use voice. Tap the mic button to decide.`,
  hint: 'Tap the mic button to mute, block or leave',
  left: name => `${name} left for good. The game is yours now, and you keep everything.`,
  leftEarly: name => `${name} left before it got started.`,
  absent: name => `This part needs both of you, and ${name} isn't here.`,
};
// What a stranger's phone may ask, in our words and not in theirs
export const ASKS = { boss: 'wants you in a big fight', trade: 'wants to trade', back: 'wants to go back to an earlier save' };

// The other player's card, with anything this game doesn't know left out. A broken card must never stop the game.
export function cleanMate(mate, stranger) {
  if (!mate || typeof mate !== 'object') return null;
  const name = cleanName(mate.name);
  const known = (list, v, or) => list.includes(v) ? v : or;
  const look = mate.look && typeof mate.look === 'object' ? mate.look : {};
  const small = v => Number.isInteger(v) && v >= 0 && v < 10 ? v : 0;
  return {
    ...mate,
    name: stranger && !niceName(name) ? 'Somebody' : name,
    bg: known(['fish', 'guitar'], mate.bg, 'fish'),
    coat: known(PICK.coat, mate.coat, 'teal'),
    look: {
      ...(look.hair === undefined ? {} : { hair: known(PICK.hair, look.hair, 'brown') }),
      ...(look.hs === undefined ? {} : { hs: known(PICK.hs, look.hs, 'short') }),
      ...(look.hatk === undefined ? {} : { hatk: known(PICK.hatk, look.hatk, 'none') }),
      ...(look.hat === undefined ? {} : { hat: known(PICK.coat, look.hat, 'red') }),
      ...Object.fromEntries(['skin', 'hood', 'beard', 'mus', 'glasses'].filter(k => look[k] !== undefined).map(k => [k, small(look[k])])),
    },
    kin: Object.hasOwn(KIN, mate.kin) ? mate.kin : '',
  };
}

// --- going on without them ---
// The game for two becomes a game for one, in the same slot, with everything still in it.
export function playOnAlone(app, message) {
  const T = app.together, S = app.state, slots = T.o.slots;
  const code = S.slot;
  const inFight = app.name === 'fight';
  Object.assign(S, T.back || {});
  S.battle = null;
  app.over = app.talk = null;
  app.voice?.release();
  app.voice?.drop();
  app.store();
  const id = slots.toSolo(code);
  if (!id) return app.tell('This phone couldn\'t save. Free up some space and try again.', 4);

  if (inFight) { const { F } = app.scenes.fight; F.on = {}; F.close?.(); }
  T.leave();
  T.rest();
  S.slot = id;
  Object.assign(app.tale, { busy: false, choosing: false, joining: false, stepping: 0, backed: 0 });
  app.store();
  if (inFight) app.go('field', {}, 'dark'); else app.scenes.field.refresh?.();
  if (message) app.tell(message, 5);
}

// Leaving for good, told to the other phone first so it can carry on alone too.
export async function leaveForGood(app) {
  const T = app.together;
  await Promise.race([T.bye(), new Promise(r => setTimeout(r, 2500))]);
  if (!app.state || !T.me) return;
  if (app.tale.done('wake')) return playOnAlone(app, 'You\'re playing alone now. Your game is all here.');
  const { slots } = T.o, at = slots.at(app.state.slot); // nothing had happened yet, so there's nothing to keep
  app.over = app.talk = null;
  T.leave();
  slots.clear(at);
  app.go('start', null, 'dark');
}

export async function blockThem(app) {
  const T = app.together;
  await Promise.race([T.open.block(T.net.seats?.[T.net.other]), new Promise(r => setTimeout(r, 2500))]);
  return leaveForGood(app);
}

// They left for good. Looked at while walking, when nothing else is going on.
export function afterBye(app) {
  const T = app.together, { name } = T;
  if (app.tale.done('wake')) return playOnAlone(app, WORDS.left(name));
  app.say('', [{ t: WORDS.leftEarly(name), pick: [
    ['Wait for someone else', () => reopen(app)],
    ['Play alone', () => playOnAlone(app)],
  ] }]);
}

// A fresh open game in the same slot, with you still standing in the apartment.
export async function reopen(app) {
  const T = app.together, S = app.state, { slots } = T.o;
  const at = slots.at(S.slot);
  app.tale.busy = true;
  slots.clear(at);
  const ok = await T.host(at);
  app.tale.busy = false;
  if (ok) { S.slot = T.net.code; S.flags = {}; app.store(); T.hello(); return; }
  const id = slots.solo(at);
  T.leave();
  S.slot = id;
  app.store();
  app.tell('That didn\'t work, so you\'re playing alone. You can open a game from the front page.', 5);
}

// --- the panel behind the mic button ---
export function openStranger(app) {
  const T = app.together, V = app.voice;
  const close = () => { app.over = null; };
  const sure = (question, yes, then) => {
    close();
    app.say('', [{ t: question, pick: [[yes, then], ['Never mind', null]] }]);
  };
  const setVoice = on => { T.setVoice(on); sfx('tap'); };
  const askVoice = () => {
    if (T.voiceOn) return setVoice(false);
    sure(WORDS.voice, 'Turn it on', () => setVoice(true));
  };

  app.over = { close, stranger: 1, draw(g) {
    const { name } = T, w = app.W;
    g.fillStyle = 'rgba(8,16,24,.6)';
    g.fillRect(0, 0, w, app.H);
    const state = T.voiceOn && T.theirVoice ? 'Voice is on. Hold the mic button to talk.'
      : T.voiceOn ? `Voice waits for ${name} to turn it on too.`
        : T.theirVoice ? `${name} has voice on. You don't.` : 'Voice is off for both of you.';
    const rows = wrap(state, w - 48);
    const buttons = [
      ['svoice', T.voiceOn ? 'Turn my voice off' : 'Turn my voice on', 'teal', askVoice],
      ['smute', T.muted ? 'Unmute' : 'Mute voice and emotes', 'slate', () => T.setMuted(!T.muted)],
      ...(V?.ready && T.voiceOn && T.theirVoice ? [['slesson', 'How to talk', 'slate', () => { close(); openTalkLesson(app); }]] : []),
      ['sleave', 'Leave for good', 'slate', () => sure(app.tale.done('wake') ? `Leave ${name} for good? You both keep your game and play on alone.` : `Leave ${name}'s game?`, 'Leave', () => leaveForGood(app))],
      ['sblock', 'Block and leave', 'red', () => sure(`Block ${name}? You leave, and you won't be matched again.`, 'Block', () => blockThem(app))],
    ];
    const h = 44 + rows.length * LINE + buttons.length * 32 + 4;
    const y = Math.max(app.safeT + 24, Math.round((app.H - app.safeB - h) / 2));
    box(g, 12, y, w - 24, h);
    text(g, `Playing with ${name}`, 24, y + 11, DARK);
    app.button('close', w - 44, y + 6, 26, 22, { icon: 'x', color: 'red' }, () => { sfx('back'); close(); });
    rows.forEach((r, i) => text(g, r, 24, y + 32 + i * LINE, SOFT));
    buttons.forEach(([id, label, color, fn], i) => app.button(id, 22, y + 40 + rows.length * LINE + i * 32, w - 44, 28, { label, color }, fn));
  } };
}

// While you wait: a sign over the controls that says so, with the way out
export function waitingSign(app, g) {
  const T = app.together, w = 176, x = Math.round((app.W - w) / 2) + 12, y = app.viewH - 62;
  box(g, x, y, w, 58);
  text(g, WORDS.open, x + w / 2, y + 7, DARK, { align: 0.5 });
  text(g, T.net.online ? WORDS.waiting : 'Reconnecting...', x + w / 2, y + 18, SOFT, { align: 0.5 });
  app.button('stopwait', x + 10, y + 31, w - 20, 21, { label: 'Stop waiting, play alone', color: 'teal' }, () => playOnAlone(app, 'Closed. This one\'s just yours now.'));
}
