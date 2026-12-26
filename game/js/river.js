// Chapter three's story: what sets each part off, in the order of "Chapter three outline". The words are in words3.js.
// tale.js asks this first for anything that happens on the river, and falls back to its own rules when the answer is no.
import * as W3 from './words3.js';
import { makeKin, GROWS, KIN, nameOf, statsOf } from './data.js';
import { AREAS } from './areas.js';
import { LIVE } from './areas4.js';
import { sfx } from './app.js';
import { openReel, openTune, lookWinch } from './puzzles3.js';
import { openMenu } from './pack.js';
import { Museum } from './museum.js';

const gray = (kind, level, nick) => makeKin(kind, level, { drained: 1, ...(nick ? { nick } : {}) });

// open: one of you can do it alone, and it doesn't pull the other one in
export const FIGHTS3 = { // foes: gets true when both of you are in it
  billed: { field: 'dock', foes: () => [makeKin('gooselender', 8, { nick: 'Accounts' }), makeKin('gooselender', 7, { nick: 'Receivable' })], song: 'scrap', log: 'The geese open their notebooks' },
  grays: { field: 'bank', foes: () => [gray('honkadove', 11, 'Gray Honkadove'), gray('hayfeever', 11, 'Gray Hayfeever')], song: 'wired', log: 'They don\'t even blink' },
  paddle: { field: 'dock', foes: () => [makeKin('bassackward', 12), makeKin('kettlecraw', 11)], song: 'scrap', log: 'It has the paddle, and it\'s not sharing', open: true },
  guard: { field: 'flock', foes: () => [makeKin('sluggage', 13, { nick: 'Security', more: 8 }), makeKin('fogget', 11, { nick: 'Also Security' })], song: 'scrap', log: 'Out on the grass. Security takes this very seriously', open: true },
  isle: { field: 'island', foes: two => [makeKin('clatterleft', two ? 14 : 13), gray('fogget', two ? 12 : 11, 'Gray Fogget')], boss: true, song: 'wired', log: 'The spare parts have formed an opinion', calls: 'isle' },
  nine: { field: 'shallows', foes: two => [makeKin('canoodle', two ? 15 : 13), makeKin('fogget', two ? 12 : 10, { nick: 'Morning Mist' })], boss: true, song: 'juke', log: 'Number Nine would like to go again' },
  l_penn: { field: 'dock', foes: two => [makeKin('gooselender', two ? 16 : 15, { nick: 'Mr. Pennington', more: two ? 24 : 10 }), makeKin('gooselender', two ? 14 : 12, { nick: 'Accounts' })], song: 'landlord', log: 'Mr. Pennington loosens his tie. Slightly', open: true, cash: 60 },
};
// Fights that ask first, both of you: the talk before it, the note that it was seen, what the other one is asked, and the question
const ASK = {
  billed: ['', '', 'wants to deal with the collectors', () => 'The two geese are still on the dock. Go again?'],
  grays: ['grays', 'grays', 'wants to help somebody by the winch', again => again ? 'The two gray ones are still there. Go again?' : 'Somebody\'s in trouble by the winch. Go help?'],
  isle: ['mill', 'mill', 'wants to go up to the machine', again => again ? 'The machine is still running. Go again?' : 'There\'s the machine, and somebody\'s yelling at it. Go up there?'],
  nine: ['nine', 'nine', 'wants to see what\'s in the water', again => again ? 'The canoe is still doing laps. Go again?' : 'Something red is moving in the water. Go look?'],
};
export const ASKS3 = Object.fromEntries(Object.entries(ASK).map(([k, v]) => [k, v.slice(0, 3)]));

export class River {
  constructor(tale) { this.tale = tale; this.museum = new Museum(tale); this.asked = 0; }
  get S() { return this.tale.S; }
  get on() { return !!this.S && this.tale.done('last'); }
  done(k) { return this.tale.done(k); }

  // How many of Jay's machines are down. Reads the old steps, so every save has the right count
  get machines() { return (this.done('still') ? 1 : 0) + (this.done('juke') ? 1 : 0) + (this.done('isle') ? 1 : 0); }
  owes() { const l = [['paddle', 'the paddle'], ['vest', 'the life vest'], ['slip', 'the rental slip']].filter(([k]) => !this.done(k)).map(q => q[1]); return l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] || 'nothing'; }
  sync() { LIVE.island = this.done('isle'); LIVE.hooks = ['paddle', 'vest', 'slip'].reduce((n, k, i) => n | (this.done(k) ? 1 << i : 0), 0); }

  goal() {
    const d = k => this.done(k);
    if (!d('river')) return 'Find out about that canoe';
    if (!d('billed')) return 'Get past the collectors';
    if (!d('plan')) return 'See who\'s yelling, up the bank';
    if (!d('merle')) return 'Get the winch handle from Merle';
    if (!d('square')) return this.owes() === 'nothing' ? 'Take it all to Merle' : `Merle needs: ${[['paddle', 'paddle'], ['vest', 'vest'], ['slip', 'slip']].filter(([k]) => !d(k)).map(q => q[1]).join(', ')}`;
    if (!d('bridge')) return 'Raise the bridge to the island';
    if (!d('isle')) return 'Break the machine on the island';
    if (!d('nine')) return 'See what\'s in the water, by the beach';
    if (!d('cansplit')) return 'Decide about the canoe';
    if (!d('end3')) return 'Go back over the bridge';
    return d('l_penn') ? 'Next time: the Saturday Market' : 'Get the trophy back, if you like';
  }
  wants(id) { // who and what gets a gold mark
    const d = k => this.done(k);
    if (!d('paidup')) return false;
    return !!{
      merlesdesk: d('plan') && (!d('merle') || !d('square') && this.owes() === 'nothing'), riverfish: d('merle') && !d('paddle'), geese: d('merle') && !d('vest'), ticket: d('museum') && !d('slip'),
      winch1: d('square') && !d('bridge'), okafor: false, penn: d('end3') && !d('l_penn'), canoe9: false,
    }[id];
  }

  // --- what happens where, looked at while walking. True when something did ---
  events(G) {
    const T = this.tale, a = T.app, S = this.S, d = k => this.done(k);
    this.sync();
    if (!this.on) return false;
    const Z = AREAS[S.area].zones, at = k => { const z = Z[k]; return !!z && S.x > z[0] && S.x < z[0] + z[2] && S.y > z[1] && S.y < z[1] + z[3]; };
    const show = (scene, step) => { T.big(scene, () => T.step(step)); return true; };
    if (!d('river')) return S.area === 'landing' ? (T.step('river'), true) : this.offer(G);
    if (S.area === 'landing') return this.onBank(G, d, at, show);
    if (S.area === 'boathouse') return this.inHouse(G, d, at, show);
    if (S.area === 'isle') return this.onIsle(G, d, at, show);
    return false;
  }
  offer(G) { // the morning after, whenever you're ready for it
    if (this.asked || G.t < 1.5) return false;
    const T = this.tale, R = W3.RIVERASK;
    this.asked = 1;
    T.app.say('', [{ t: R.ask, pick: [[R.yes, () => T.big('dawn', () => T.step('river'))], [R.no, () => T.app.tell(R.wait, 5)]] }]);
    return true;
  }
  onBank(G, d, at, show) {
    const T = this.tale, S = this.S;
    if (!d('bill')) return G.t > 0.8 && (T.big('bill', () => T.step('bill').then(() => T.fight('billed'))), true);
    if (!d('billed')) { if (!at('dock')) T.backed = 0; return at('dock') && !T.backed && (T.ready('billed', ASK.billed[3](), true), true); }
    if (!d('paidup')) return show('paidup', 'paidup');
    if (!d('grays')) { if (!at('bank')) T.backed = 0; return at('bank') && !T.backed && (T.ready('grays', ASK.grays[3](S.tips.grays)), true); }
    if (!d('plan')) return show('doc', 'plan');
    if (!S.tips.grow) return this.lesson();
    if (d('cansplit') && !d('end3')) return G.t > 0.8 && show('total', 'end3');
    return false;
  }
  inHouse(G, d, at, show) {
    const T = this.tale;
    this.museum.tick(1 / 60, at('museum'));
    if (at('desk') && !d('plan')) { T.nag('Nobody at the counter. Somebody\'s yelling, up the bank.'); return true; }
    if (at('desk') && !d('merle')) return show('merle', 'merle');
    if (at('desk') && !d('square') && this.owes() === 'nothing') return show('square', 'square');
    if (at('museum') && !d('merle')) { G.nudge(-24, 0); T.nag('A sign says "See Merle first".'); return true; }
    if (at('museum') && !d('museum')) return show('museum', 'museum');
    if (at('museum') && !d('slip') && !this.S.tips.guideask) { this.museum.offerGuide(); return true; }
    return false;
  }
  onIsle(G, d, at, show) {
    const T = this.tale, S = this.S;
    if (!d('isle') && !this.hello && G.t > 1) { this.hello = 1; T.app.tell(W3.HELLO, 4); }
    if (!d('isle')) { if (!at('mill')) T.backed = 0; return at('mill') && !T.backed && (T.ready('isle', ASK.isle[3](S.tips.mill), true), true); }
    if (!d('freed')) return show('freed', 'freed');
    if (!d('nine')) { if (!at('beach')) T.backed = 0; return at('beach') && !T.backed && (T.ready('nine', ASK.nine[3](S.tips.nine), true), true); }
    if (!d('lap')) return show('lap', 'lap');
    if (!d('cansplit')) { T.ballot('canoe'); return true; }
    return false;
  }

  // --- the lesson about changing. Each of you gets it for your own monster ---
  lesson() {
    const T = this.tale, S = this.S, all = [...S.team, ...S.box], m = all.find(q => GROWS[q.kind]);
    S.tips.grow = 1;
    if (!m) { T.say(W3.GROW.none); return true; }
    T.say(W3.GROW.hi(nameOf(m)), () => {
      const need = GROWS[m.kind].at;
      if (m.level < need) { const was = statsOf(m).hp; m.level = need; m.xp = 0; m.hp += statsOf(m).hp - was; }
      m.hp = Math.max(1, m.hp);
      openMenu(T.app, 'crew', { pick: all.indexOf(m), then: name => T.say(W3.GROW.after(name)) });
    });
    return true;
  }

  // --- what a step does, on both phones ---
  apply(k, o) {
    const T = this.tale, a = T.app, S = this.S, now = !o.late;
    const E = {
      river: () => {
        S.camp = 'landing';
        if (S.area === 'landing') return;
        const [x, y] = AREAS.landing.spots.canoe, there = { area: 'landing', x: o.mine ? x : x - 24, y, dir: 'down' };
        if (T.T?.watch) { T.T.back = there; return; }
        const go = () => { Object.assign(S, there); a.scenes.field.jumped(); a.store(); };
        if (a.name !== 'field') return Object.assign(S, there);
        a.fade = { t: 0, d: 0.6, how: 'dark', swap: go };
      },
      vest: () => { if (now) { sfx('item'); a.tell('The life vest', 3); } }, slip: () => { if (now) { sfx('item'); a.tell('The canoe rental slip', 3); } }, square: () => { if (now) { sfx('item'); a.tell('The winch handle', 3); } },
      isle: () => { S.money += 20; }, can_back: () => { S.money += 40; if (now) { sfx('cash'); T.say(W3.CANOEVOTE.back); } }, can_keep: () => { if (now) { sfx('win'); T.say(W3.CANOEVOTE.keep); } },
      end3: () => { if (now) T.card = 3; },
    };
    E[k]?.();
    this.sync();
  }

  // --- people and things. True when it was one of the river's ---
  talk(id) {
    const T = this.tale, c = T.c();
    if (id === 'nadine' && this.done('museum') && !this.done('slip')) return this.museum.quiz(), true;
    if (id === 'clip' && this.S.area === 'landing') return true;
    if (id === 'pilar3') return T.shop('pilar', !this.S.tips.pil3 && W3.PILAR), this.S.tips.pil3 = 1, true;
    const l = W3.TALK3[id]; if (!l) return false;
    const lines = l(c); if (lines) T.say(lines);
    return true;
  }
  look(id, G) {
    const T = this.tale, a = T.app, S = this.S, d = k => this.done(k);
    if (id === 'merlesdesk') return this.talk('merle'), true;
    if (id === 'ticket') return this.talk('nadine'), true;
    if (id.startsWith('ex') && +id.slice(2)) return this.museum.read(+id.slice(2)), true;
    if (id.startsWith('winch')) return lookWinch(T, id), true;
    if (id === 'islandsign') return T.say(W3.WINCH.sign), true;
    if (id === 'truck' && S.area === 'landing') return this.talk('pilar3'), true;
    if (id === 'penn') { if (d('end3') && !d('l_penn')) return T.board('l_penn'), true; const l = W3.PENN(T.c()); return T.say(l || ['Mr. Pennington looks at you, and then at his watch. He isn\'t wearing a watch.']), true; }
    if (id === 'geese') {
      if (d('vest') || !d('merle')) return T.say(W3.TUNE.done.slice(0, 1).map(q => d('vest') ? q : 'Four geese on their day off. One of them is wearing a life vest.')), true;
      const play = () => openTune(a, ok => { if (ok) T.say(W3.TUNE.win, () => T.step('vest')); });
      if (S.tips.geese) return play(), true;
      S.tips.geese = 1; T.say(W3.TUNE.look, play); return true;
    }
    if (id === 'riverfish') {
      if (!d('merle') || d('paddle')) return G.fish(), true;
      if (S.tips.reeled) return T.fight('paddle'), true;
      const play = () => openReel(a, how => {
        if (how === null) return;
        if (how === 'got') { S.tips.reeled = 1; return T.fight('paddle'); }
        S.tips.reel = (S.tips.reel || 0) + 1;
        if (S.tips.reel === 2) T.say([{ who: 'Walt', t: W3.REEL.thick }]);
      });
      return play(), true;
    }
    return false;
  }
}
