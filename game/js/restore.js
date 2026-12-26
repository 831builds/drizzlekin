// Restore points: a way back when a game breaks, or when you two want to play something again.
//
// Every slot keeps a short list of them on the phone:
//   chapter  the start of a chapter, kept for good
//   auto     the last few big moments of the story
//   back     the game you were in when you went back, so going back can be undone
//
// A game for two is one shared story, so both go back together. The room gets a new "era": a fresh set of story steps
// that starts out with only what had happened by then (see net.js). Each phone then puts back its own monsters and
// things from its point with the same name.
import { read, write, readPoints, writePoints, upgrade, beforeUpdate, VERSION } from './save.js';
import { AREAS } from './areas.js';
import { BUILD } from './together.js';

const KEEP_AUTO = 3;
const KEEP_BACK = 2;

// The story steps that make a point. The key is the step, so both phones have points with the same names.
export const MOMENTS = {
  wake: { kind: 'chapter', name: 'Start of chapter one' },
  landroach: { kind: 'auto', name: 'After the big roach' },
  lon: { kind: 'auto', name: 'Before the alley' },
  wired: { kind: 'auto', name: 'After the alley' },
  rent: { kind: 'chapter', name: 'Start of chapter two' },
  l_sable: { kind: 'auto', name: 'Two wins on the board' },
  lights: { kind: 'auto', name: 'Pilar\'s lights are up' },
  song: { kind: 'auto', name: 'You worked out the song' },
  juke: { kind: 'auto', name: 'The jukebox is fixed' },
  last: { kind: 'chapter', name: 'Start of chapter three' },
  plan: { kind: 'auto', name: 'You made a plan' },
  square: { kind: 'auto', name: 'Square with Merle' },
  bridge: { kind: 'auto', name: 'The bridge is up' },
  isle: { kind: 'auto', name: 'The island machine is down' },
  cansplit: { kind: 'auto', name: 'After the canoe' },
};

const copy = value => JSON.parse(JSON.stringify(value));
const played = point => point.state.time || 0;

// Chapters stay for good. Of the others, only the newest few.
export function trim(points) {
  const newest = (kind, n) => points.filter(p => p.kind === kind).sort((a, b) => b.at - a.at).slice(0, n);
  return [...points.filter(p => p.kind === 'chapter'), ...newest('auto', KEEP_AUTO), ...newest('back', KEEP_BACK)];
}

export function makePoint(state, key, kind, name) {
  return { key, kind, name, at: Date.now(), v: VERSION, state: { ...copy(state), battle: null } };
}

function addPoint(slot, point, box) {
  const others = readPoints(slot, box).filter(p => p.key !== point.key);
  return writePoints(slot, trim([...others, point]), box);
}

// Everything you can go back to, newest first.
export function pointsOf(slot, box) {
  const points = readPoints(slot, box);
  // Games that were already past chapter one when restore points came: the copy from before that update is their clean start.
  const old = points.some(p => p.key === 'rent') ? null : beforeUpdate(slot, box);
  if (old?.state.flags.rent && !old.state.flags.tab) {
    points.push({ key: 'rent', kind: 'chapter', name: MOMENTS.rent.name, at: old.at, v: old.v, state: old.state });
    writePoints(slot, trim(points), box);
  }
  return points.sort((a, b) => played(b) - played(a) || b.at - a.at);
}

export const placeOf = point => AREAS[point.state.area]?.name || 'Somewhere';

// The game from a point, ready to be the current one. Trades that were settled since then stay settled, or they'd happen twice.
function gameFrom(point, now) {
  const { state } = upgrade({ v: point.v, at: point.at, state: copy(point.state) });
  state.trades = [...new Set([...(state.trades || []), ...(now?.trades || [])])];
  state.battle = null;
  return state;
}

export class Restore {
  constructor(app) {
    this.app = app;
    this.due = null; // the step that wants a point as soon as things are quiet
  }

  get box() { return this.app.env.box; }

  // The clean starts also go online with the save, so a new phone has them too.
  chapters(slot) { return readPoints(slot, this.box).filter(p => p.kind === 'chapter'); }

  // A story step was just taken, by you or your friend.
  step(key) {
    if (MOMENTS[key]) this.due = key;
  }

  // Called while walking, when nothing else is going on. Then the prizes are in and nobody is in the middle of a talk.
  quiet() {
    if (!this.due) return;
    const { state, together } = this.app;
    const { kind, name } = MOMENTS[this.due];
    addPoint(state.slot, makePoint(together?.safe(state) || state, this.due, kind, name), this.box);
    this.due = null;
  }

  // --- alone ---
  goBack(slot, point) {
    const now = read(slot, this.box)?.state;
    this.keepNow(slot, now, 'undo');
    write({ ...gameFrom(point, now), slot }, this.box);
  }

  keepNow(slot, state, key) {
    if (state) addPoint(slot, makePoint(state, key, 'back', 'Before you went back'), this.box);
  }

  // --- together ---
  // Asks the other one first. done(text): what to tell the one who asked.
  ask(point, done) {
    const { together } = this.app;
    const { net } = together;
    if (!together.here) return done(`${together.name} has to be on for this. You two go back together.`);
    if ((net.mate?.v || 0) < BUILD) return done(`${together.name} needs to reload the page first.`);
    together.invite('back', `wants to go back to: ${point.name}, ${placeOf(point)}`, async yes => {
      if (!yes) return done(yes === null ? `${together.name} isn't on.` : `${together.name} can't right now, or said no.`);
      try {
        const ok = await net.newEra(point.key, Object.keys(point.state.flags).filter(k => point.state.flags[k]));
        done(ok ? null : 'That didn\'t go through. Try again.');
      } catch {
        done('The line dropped. Try that again.');
      }
    });
  }

  // The room is in a newer era than this game: put back this phone's own point. The room's story decides what has happened.
  catchUp(state) {
    const { net } = this.app.together;
    if (net.era.n <= (state.era || 0)) return state;
    this.keepNow(state.slot, state, 'undo' + net.era.n);

    const steps = Object.keys(net.story);
    const known = new Set(steps);
    const points = pointsOf(state.slot, this.box);
    const fits = p => Object.keys(p.state.flags).every(k => !p.state.flags[k] || known.has(k));
    const point = points.find(p => p.key === net.era.point) || points.find(fits);
    const back = point ? gameFrom(point, state) : copy(state);

    back.flags = Object.fromEntries(steps.map(k => [k, 1]));
    back.era = net.era.n;
    back.slot = state.slot;
    return back;
  }
}
