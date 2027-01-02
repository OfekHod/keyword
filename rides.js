// KeyWord rides: a session is made of rides the player picks. After the greeting, "Where to today?" shows three tickets;
// a ticket opens, "All aboard" stamps it, and the ride plays the game's own cards, rounds or games under a slim train bar.
// At the end the train pulls in (the destination): what the ride brought, what opened; 1.5 s after it has all played, on by itself.
// The screens, their CSS (rides.css), timings and sounds are the owner's prototype (flow/index.html) as it is.
// The rides themselves are the game's own mechanics: the ladder's cards with a beat of their own (ladder.js rideStart),
// the warm-up and blend-in group rounds, a verb's tense part, a story, the swipe game, the shop game, the case.
// LOGIC (also for node test.js): the kinds of ride, the three tickets (the slot rule), what has opened.
(function (root) {
  'use strict';
  // the kinds, in the order of the prototype's list of all rides
  // (the owner) 'friends', Bond Lane, is one ride since Stranger Express joined it: it meets the words, then makes friends (ladder.js rides.bond)
  const KINDS = ['shuttle', 'friends', 'circle', 'time', 'tales', 'swipe', 'market', 'detective', 'mystery'];
  const WORD = ['friends'], GAMES = ['tales', 'swipe', 'market', 'detective'];
  const LADDER = ['friends', 'mystery', 'time'], GROUP = ['shuttle', 'circle'];
  const START = ['friends', 'swipe'];   // open from the start
  const TALK = ['tales', 'mystery'];   // the talk ticket: a story or Small Talk Express (sentences and questions), by turns
  // a ride whose feature the course does not have never opens (features.js); null: every course has it
  const FEATURE = { shuttle: 'words', friends: 'words', circle: 'groups', time: 'tenses', tales: null, swipe: 'lagoon', market: null, detective: 'suspect', mystery: 'sentences' };
  // (mystery: Small Talk Express, the old Mystery Ride's id kept for the saves; its call at the end only where the course has one: KW_CALL.has)
  // Where the game's own celebration views go (the owner decides; each is one switch):
  //   friendPop:   'ride': the gentle pop on the ride, as a friend is made; 'off': none
  //   circleCard:  'friendship': the circle card ("Circle n · Words come and go. Friends stay.") opens Friendship Line as
  //                the prototype's opening screen (B2: Circle n, the slogan, the almost-friends, the "Make 3 new friends"
  //                ticket); 'card': it opens Friendship Line as the game's own note card; 'ride': mid-play as a circle starts
  //   circleDone:  'destination': the circle-done screen at the destination of the ride that closed the circle;
  //                'ride': mid-play, as before
  const PLACE = { friendPop: 'ride', circleCard: 'friendship', circleDone: 'destination' };

  const LOGIC = {
    KINDS: KINDS, WORD: WORD, GAMES: GAMES, LADDER: LADDER, GROUP: GROUP, PLACE: PLACE, FEATURE: FEATURE, TALK: TALK,
    fresh: function () {
      const u = {};
      START.forEach(function (k) { u[k] = { at: 0 }; });
      return { unlocked: u, taken: {}, total: 0, lastWord: '', ride: null, held: [], pend: [], today: [], day: '', ob: 0, obT: 1, j: 1 };
    },
    // a save from before Stranger Express and Bond Lane were one ride (st.j): its places moved over, once
    join: function (st) {
      if (st.j) return st;
      st.j = 1;
      if (st.ob != null) st.ob = [0, 1, 2, 2, 3, 4][Math.max(0, Math.min(5, st.ob))];
      if (st.obK === 'stranger') st.obK = 'friends';
      const t = st.taken || {}; if (t.stranger) { t.friends = (t.friends || 0) + t.stranger; delete t.stranger; }
      if (st.unlocked) { delete st.unlocked.stranger; if (!st.unlocked.friends) st.unlocked.friends = { at: 0 }; }
      if (st.shown) st.shown['friends:'] = 1;
      if (st.lastWord) st.lastWord = 'friends';
      if (st.ride && st.ride.kind === 'stranger') { if (st.ride.phase === 'go') st.ride.kind = 'friends'; else st.ride = null; }
      delete st.stepSeen; delete st.tutN;
      return st;
    },
    // (the owner) a new game's first rides, one after the other: Bond Lane, then Speed Dating.
    // st.ob: how many of them are done (a save from before it: none, the game as it was). Each opens once the one before it
    // was ridden, and is the one suggested (its ticket glows after 5 s, here and as the connection). Then the usual rules.
    // (the owner) then Small Talk Express, its 4th (st.obT: a game begun since; one that had done the three goes on as it was)
    ONBOARD: ['friends', 'swipe', 'mystery', 'tales'],   // (the owner) the last: a story, always (app.js storyCan: forced then)
    // [path] (the owner) a course with stations: the tutorial is its first station, ridden like every other one: the ride asked for is
    // the station's own next step (st.obK, kept by obSync below), as often as the step needs it; over when the station is done
    obNext: function (st) { if (st.obP) return st.ob < LOGIC.ONBOARD.length ? st.obK || 'friends' : null; const k = st.ob != null && st.ob < LOGIC.ONBOARD.length ? LOGIC.ONBOARD[st.ob] : null; return (k === 'mystery' || k === 'tales') && !st.obT ? null : k; },
    obLocked: function (st, k) { const i = LOGIC.ONBOARD.indexOf(k); if (st.obP) return i >= 0 && LOGIC.obNext(st) !== null && k !== LOGIC.obNext(st); return LOGIC.obNext(st) !== null && i > st.ob; },
    // a kind opens (once; a circle or a verb with a new one once the last was ridden). true: it opened now
    unlock: function (st, kind, arg, now) {
      const u = st.unlocked[kind];
      if (u && (arg === undefined || u.arg === arg || (u.arg && !(st.taken[kind + ':' + u.arg] > 0)))) return false;
      st.unlocked[kind] = { at: now || Date.now(), arg: arg };
      if (st.today.indexOf(kind) < 0) st.today.push(kind);
      return true;
    },
    taken: function (st, k) { const u = st.unlocked[k]; return (st.taken[k + (u && u.arg ? ':' + u.arg : '')] || 0); },
    isNew: function (st, k) { const u = st.unlocked[k]; return !!u && u.at > 0 && !LOGIC.taken(st, k); },
    // The three tickets. open: the kinds that have opened and can be ridden now.
    // slot 1: the word ride (Bond Lane); slot 2: the newest ride opened and not yet taken;
    // slot 3: a game or a story. A slot with nothing for it: the rides taken least (in the list's order).
    tickets: function (st, open) {
      const has = function (k) { return open.indexOf(k) >= 0; }, out = [null, null, null];
      const used = function (k) { return out.indexOf(k) >= 0; }, at = function (k) { return (st.unlocked[k] || {}).at || 0; };
      const tk = function (k) { return LOGIC.taken(st, k); }, ord = function (a, b) { return KINDS.indexOf(a) - KINDS.indexOf(b); };
      out[0] = WORD.filter(has)[0] || null;
      out[1] = open.filter(function (k) { return !used(k) && !tk(k); }).sort(function (a, b) { return at(b) - at(a) || ord(a, b); })[0] || null;
      out[2] = GAMES.filter(function (k) { return has(k) && !used(k); }).sort(function (a, b) { return (tk(a) ? 1 : 0) - (tk(b) ? 1 : 0) || at(b) - at(a) || tk(a) - tk(b) || ord(a, b); })[0] || null;
      const rest = open.filter(function (k) { return !used(k); }).sort(function (a, b) { return (WORD.indexOf(b) >= 0) - (WORD.indexOf(a) >= 0) || tk(a) - tk(b) || ord(a, b); });
      for (let i = 0; i < 3; i++) if (!out[i] && rest.length) { const k = rest.shift(); if (!used(k)) out[i] = k; }
      return out.filter(Boolean);
    },
    // a ride done: counted
    took: function (st, kind, arg) {
      st.taken[kind] = (st.taken[kind] || 0) + 1;
      if (arg) st.taken[kind + ':' + arg] = (st.taken[kind + ':' + arg] || 0) + 1;
      st.total = (st.total || 0) + 1;
      if (WORD.indexOf(kind) >= 0) st.lastWord = kind;
      if (TALK.indexOf(kind) >= 0) st.lastTalk = kind;
      if (!st.obP && LOGIC.obNext(st) === kind) st.ob++;
      delete st.conn;   // (a connection declined is the special for the next picker only)
    },
    // Today's special: its turn, one step on after every ride (st.rot)
    SPECIAL: ['circle', 'time', 'market', 'detective'],
    // (the owner) the talk ticket: the one of the two open, both open: the one not ridden last (a connection declined: it)
    talk: function (st, open) {
      const c = TALK.filter(function (k) { return open.indexOf(k) >= 0; });
      if (st.conn && c.indexOf(st.conn) >= 0) return st.conn;
      if (c.length < 2) return c[0] || null;
      return st.lastTalk === 'tales' ? 'mystery' : 'tales';
    },
    // [path] (the owner) the Time Travellers among the side trips: every verb unlocked, TIMES at most; the one already open first
    TIMES: 3,
    times: function (cur, parts) { return (cur ? [cur] : []).concat((parts || []).filter(function (p) { return p !== cur; })).slice(0, LOGIC.TIMES); },
    // The connection offered at a destination: a line that opened on the ride (a circle first, else a verb's tenses), or null
    connection: function (unl) { return ['circle', 'time'].filter(function (k) { return (unl || []).indexOf(k) >= 0; })[0] || null; },
    // the connections offered at a destination: the lines that opened on the ride, and (open(k): it can be ridden now)
    // the ride that always follows (the owner): a story, Small Talk → Bond Lane; Bond Lane → Speed Dating
    SWIPE_MAX: 20,   // more words in play not yet friends than this: no Speed Dating connection
    FOLLOW: { tales: ['friends'], mystery: ['friends'], friends: ['swipe'] },
    connections: function (unl, from, open, st) {
      if (st && LOGIC.obNext(st)) return [];   // (the owner) a new game's first rides: no connection, the tickets (the next one comes alive there)
      const out = ['circle', 'time'].filter(function (k) { return (unl || []).indexOf(k) >= 0 && open(k); });
      (LOGIC.FOLLOW[from] || []).forEach(function (k) { if (open(k) && out.indexOf(k) < 0) out.push(k); });
      return out;
    },
    // "Not now": the line stays open and is the next picker's special (its turn set to it)
    decline: function (st, kind) { st.conn = kind; const i = LOGIC.SPECIAL.indexOf(kind); if (i >= 0) st.rot = i; },
    // the special ticket. ex: the rides open besides the three regular ones; warm: the warm-up is on offer.
    // A connection declined first, then the warm-up, then the newest ride not yet taken, then the next in turn.
    special: function (st, ex, warm) {
      if (st.conn && ex.indexOf(st.conn) >= 0) return st.conn;
      if (warm) return 'shuttle';
      const at = function (k) { return (st.unlocked[k] || {}).at || 0; }, key = function (k) { return k + ':' + ((st.unlocked[k] || {}).arg || ''); };
      st.feat = st.feat || {};   // (the owner) a ride just opened goes first once; then it waits its turn like the others
      let spec = ex.filter(function (k) { return LOGIC.isNew(st, k) && !st.feat[key(k)]; }).sort(function (x, y) { return at(y) - at(x); })[0];
      if (spec) st.feat[key(spec)] = 1;
      const rot = st.rot || 0;
      for (let q = 0; q < LOGIC.SPECIAL.length && !spec; q++) { const k = LOGIC.SPECIAL[(rot + q) % LOGIC.SPECIAL.length]; if (ex.indexOf(k) >= 0) spec = k; }
      return spec || null;
    },
    // the Blend-in ride (its words and the ladder's state S): at its start, its words met already and the card clock;
    // at its end, what it brought: its words met on it (not before) and the cards it played
    circleStart: function (ws, S) { return { met0: ws.filter(function (w) { return !!S.words[w]; }), n0: S.n || 0 }; },
    circleSum: function (ws, S, r) { const m0 = r.met0 || []; return { met: ws.filter(function (w) { return !!S.words[w] && m0.indexOf(w) < 0; }), n: Math.max(0, (S.n || 0) - (r.n0 != null ? r.n0 : (S.n || 0))) }; },
    // a new day: what opened today starts again
    day: function (st, today) { if (st.day !== today) { st.day = today; st.today = []; } }
  };
  if (typeof module !== 'undefined') module.exports = LOGIC;
  if (typeof document === 'undefined') return;

  // ================================================================ the page
  const CO = root.KW_COURSE || { id: 'de', name: 'German' };
  const KEY = 'keyword.rides.' + CO.id;
  // one friend (Bond Lane's first ride): the words for one, not "1 friends"
  const ONE = { 'Turn {n} words into friends': 'Turn {n} word into a friend', 'Make {n} new friends': 'Make {n} new friend', 'up to {n} new friends': 'up to {n} new friend', '{n} friends': '{n} friend', 'of {n} friends': 'of {n} friend', '{a} of {b} friends': '{a} of {b} friend' };
  const T = function (s, v) { if (v && ONE[s] && (('b' in v) ? +v.b : +v.n) === 1) s = ONE[s]; return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = function () { return root.KW_APP; };   // app.js: the game's own parts (KW_APP)
  const has = function (f) { return !f || !root.KW_FEATURES || root.KW_FEATURES.has(CO.id, f); };
  let st = null;
  function store() {
    if (st) return st;
    try { st = JSON.parse(localStorage.getItem(KEY)); } catch (e) { st = null; }
    if (!st || !st.unlocked) st = LOGIC.fresh();
    ['held', 'pend', 'today'].forEach(function (k) { if (!Array.isArray(st[k])) st[k] = []; });
    if (!st.taken) st.taken = {};
    LOGIC.join(st);
    return st;
  }
  function keep() { if (root.KW_TAB && !root.KW_TAB.ok()) return; try { localStorage.setItem(KEY, JSON.stringify(st)); if (root.KW_TAB) root.KW_TAB.mark(); } catch (e) { /* storage full or off */ } }
  const on = function () { return !root.KW_RIDES_OFF && !!A(); };
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  const rtl = function () { return document.body.classList.contains('ui-rtl'); };
  const todayStr = function () { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const hour = function () { return new Date().getHours(); };
  const tod = function () { const h = hour(); return h < 5 ? 2 : h < 12 ? 0 : h < 18 ? 1 : 2; };
  const name = function () { const d = A().data(); return (d && d.me && d.me.name) || ''; };
  const streak = function () { try { const d = JSON.parse(localStorage.getItem('keyword.days.' + CO.id)); return (d && d.run) || 1; } catch (e) { return 1; } };

  // ---- sound: soft Web Audio, starts on the first tap (the prototype's AU); quiet when the game is muted
  const AU = {
    a: null, m: null, on: false,
    ctx() {
      if (!this.on || document.hidden || (A() && A().data().muted)) return null;   // (the page put away: no sound, none kept for its return)
      const S = window.KW_SND; if (!S) return null;
      if (!this.a || this.a !== S.ctx() || this.g !== S.gen()) { this.a = S.ctx(); this.g = S.gen(); if (!this.a) return null; this.m = this.a.createGain(); this.m.gain.value = .85; const cp = this.a.createDynamicsCompressor(); this.m.connect(cp); cp.connect(S.out(this.a)); }
      if (!S.live()) return null;   // (sound.js) now or not at all: a stopped clock kept them all for one burst later (an iPhone 'interrupted' while a word plays, too)
      return this.a;
    },
    cut() { const m = this.m, a = this.a; if (!m || !a) return; m.gain.setTargetAtTime(0, a.currentTime, .05); setTimeout(() => m.disconnect(), 500); this.a = null; },   // what still sounds, or waits to: faded out
    tone(hz, len, vol, type, at) {
      const a = this.ctx(); if (!a) return; if (HUR) at = (at || 0) / HUR.r;
      const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.value = hz;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .06, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + (len || .3));
      o.connect(g); g.connect(this.m); o.start(t); o.stop(t + (len || .3) + .05);
    },
    sweep(h0, h1, len, vol, type, at) {
      const a = this.ctx(); if (!a) return; if (HUR) { if (!HUR.out) return; at = (at || 0) / HUR.r; len /= 1.6; }   // (a hurried scene: its one whoosh, not each rush of air)
      const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine';
      o.frequency.setValueAtTime(h0, t); o.frequency.exponentialRampToValueAtTime(h1, t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len);
      o.connect(g); g.connect(this.m); o.start(t); o.stop(t + len + .05);
    },
    noise(len, vol, ft, f0, f1, at, q) {
      const a = this.ctx(); if (!a) return; if (HUR) { if (!HUR.out) return; at = (at || 0) / HUR.r; len /= 1.6; } const t = a.currentTime + (at || 0);
      const n = a.createBuffer(1, Math.max(1, Math.ceil(a.sampleRate * len)), a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = n; f.type = ft || 'bandpass'; if (q) f.Q.value = q;
      f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + len * .85);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, len * .3)); g.gain.exponentialRampToValueAtTime(.0008, t + len);
      s.connect(f); f.connect(g); g.connect(this.m); s.start(t); s.stop(t + len + .02);
    },
    whoosh() {
      const a = this.ctx(); if (!a) return;
      const t = a.currentTime, n = a.createBuffer(1, a.sampleRate * .8, a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = n; f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(3200, t + .6);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .28); g.gain.exponentialRampToValueAtTime(.001, t + .75);
      s.connect(f); f.connect(g); g.connect(this.m); s.start(t); s.stop(t + .8);
      const o = a.createOscillator(), h = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(880, t + .5);
      h.gain.setValueAtTime(0, t); h.gain.linearRampToValueAtTime(.035, t + .25); h.gain.exponentialRampToValueAtTime(.001, t + .6); o.connect(h); h.connect(this.m); o.start(t); o.stop(t + .65);
    },
    chord(list, len, vol, gap) { list.forEach((hz, i) => this.tone(hz, len, vol, 'sine', i * (gap || 0))); }
  };
  addEventListener('pointerdown', () => { AU.on = true; AU.ctx(); }, true);
  addEventListener('keydown', () => { AU.on = true; AU.ctx(); }, true);
  ['touchend', 'click'].forEach(function (ev) { addEventListener(ev, () => { AU.on = true; AU.ctx(); }, true); });   // (a phone counts a lifted finger, not a press, as the tap that may start sound)
  addEventListener('visibilitychange', () => { if (!document.hidden && AU.a && AU.a.state !== 'running') { try { AU.a.resume(); } catch (e) {} } });
  const tap = () => AU.tone(392, .1, .07, 'triangle');

  // ---- timers that die with the screen
  let TM = [];
  const fast = function () { return RM || !!root.KW_RIDES_FAST; };
  // (HUR: a train scene hurried by a tap: its timers run on the scene's own faster clock, hurry())
  let HUR = null;
  const later = (ms, f, out) => {
    const d = fast() ? Math.min(ms, Math.max(60, ms * .4)) : ms, x = { f: f, out: !!out }; TM.push(x);
    if (HUR) { x.left = d + HUR.base; return x; }
    x.due = performance.now() + d;
    x.id = setTimeout(() => { TM = TM.filter(y => y !== x); f(); }, d);
    return x;
  };
  const clearAll = () => { TM.forEach(x => clearTimeout(x.id)); TM = []; };
  // (the owner) a tap while a train comes in or leaves: the scene is not cut, it runs on faster, everything in its order (its timers, its
  // animations and its sounds on one clock), up to its last part (later's out: the train off, the party), which is still seen, at twice
  // its speed. Under two seconds in all, whatever the scene and wherever it was tapped.
  function hurry(el) {
    if (HUR || !TM.length || !el.isConnected || el.classList.contains('kr-out')) return;
    const now = performance.now(), h = HUR = { r: 1, t: now, base: 0, out: !TM.some(x => x.out) && el.dataset.out === '1' };
    TM.forEach(x => { clearTimeout(x.id); x.left = Math.max(0, x.due - now); });
    AU.cut(); AU.whoosh();
    const step = t => {
      if (HUR !== h) return;
      if (!el.isConnected || el.classList.contains('kr-out')) { HUR = null; return; }
      const dt = Math.max(0, t - h.t), mark = TM.filter(x => x.out)[0]; h.t = t;
      const goal = h.out ? 2.2 : mark ? Math.max(4, Math.min(20, mark.left / 300)) : 5;
      h.r += (goal - h.r) * Math.min(1, dt / 80);   // (it gathers speed, and eases again: no jerk)
      const go = dt * h.r;
      for (;;) {
        const x = TM.reduce((a, b) => b.left <= go && (!a || b.left < a.left) ? b : a, null); if (!x) break;
        TM = TM.filter(y => y !== x); h.base = x.left; if (x.out) { h.out = true; h.r = Math.min(h.r, 4); }
        x.f();
        if (HUR !== h) return;   // (the scene is over: the next one has its own clock)
        if (x.out) break;
      }
      TM.forEach(x => { x.left -= x.left > go ? go : x.left; }); h.base = 0;
      if (!TM.length) { HUR = null; return; }
      if (el.getAnimations) el.getAnimations({ subtree: true }).forEach(a => { if (a.effect && a.effect.getTiming().iterations !== Infinity && Math.abs(a.playbackRate / h.r - 1) > .12) a.playbackRate = h.r; });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  // el: a scene that a tap may hurry (not the tap that brought it)
  function canHurry(el) {
    if (el.classList.contains('kr-hury')) return;
    el.classList.add('kr-hury');
    setTimeout(() => el.addEventListener('click', e => { if (!e.target.closest('button')) hurry(el); }), 250);
  }
  // (the page is made to lay itself out only when the animation is still on: else putting the class on starts it)
  const restartAnim = (el, cls) => { if (!el) return; if (el.classList.contains(cls)) { el.classList.remove(cls); void el.offsetWidth; } el.classList.add(cls); };
  const sp = (list) => list.map(([c, x, y]) => '<i class="kr-sp" style="background:' + c + ';--x:' + x + 'px;--y:' + y + 'px"></i>').join('');
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  // ---- a word: its picture (or its first letters), its text
  function face(id) {
    return A().face(id);   // (app.js faceHTML: its picture, else its letter badge)
  }

  // ================================================================ the kinds: names and texts
  const CAT = {
    shuttle: { ic: '☀️', col: '#ffd43b', bg: '#2e2810', rt: 'dots' },
    friends: { ic: '🤝', col: '#9775fa', bg: '#231d36', rt: 'dots', len: 16, meet: '#69db7c' },   // Bond Lane: a soft purple (the friends' colour); its first stops, where words are met, green
    circle: { ic: '🍎', col: '#ff8787', bg: '#2e1a1d', rt: 'homes' },
    time: { ic: '⏳', col: '#3bc9db', bg: '#10292e', rt: 'dots', len: 8 },   // 8 stations: its matching board, then 7 tense cards (ladder.js timeDeck)
    tales: { ic: '📖', col: '#b197fc', bg: '#231d38', rt: 'game' },
    swipe: { ic: '💘', col: '#f783ac', bg: '#2e1a26', rt: 'dots', len: 10 },
    market: { ic: '🛒', col: '#ff922b', bg: '#2e1f10', rt: 'game' },
    detective: { ic: '🔍', col: '#ced4da', bg: '#25282c', rt: 'game' },
    mystery: { ic: '💬', col: '#e599f7', bg: '#2a1d33', rt: 'dots', talk: true, len: 7 }   // Small Talk Express (the owner: 7 cards, the call after the 3rd; R() sets the real length): its paper toned lilac (rides.css .kr-talk)
  };
  // a kind's texts (arg: its circle, verb part or story)
  function R(kind, arg) {
    const c = CAT[kind], l = CO.name || 'German', o = Object.assign({ kind: kind, arg: arg }, c);
    const lr = A().data().lad.ride, sr = store().ride, live = lr && lr.kind === kind && sr && sr.kind === kind && sr.phase === 'go' ? lr : null;   // this ride under way: its own sizes (set when it began), never the sizes a new one would get
    if (kind === 'shuttle') {
      const n = Math.max(3, (A().warmPick() || []).length || 6);
      Object.assign(o, { len: n, name: T(['Morning Shuttle', 'Afternoon Shuttle', 'Evening Shuttle'][tod()]), hint: T('Warm up with words you know'), goal: T('{n} words', { n: n }), stub: [n, T('words')],   // (the owner) never a number of cards
     
        long: T('Short and optional. A few words you know, to get the fingers going.'), blurb: T('Its name follows the clock: Morning, Afternoon or Evening Shuttle.'), first: T('A QUICK WARM-UP'), kd: T('a few of your words') });
    } else if (kind === 'friends') {   // Bond Lane: its first cards meet new words, the others make friends of the words met
      const z = size('friends'), mem = isMem(arg), mixed = arg === 'all' || mem, n = mixed ? 0 : live ? live.show0 && live.m ? live.show0 : 0 : meetNow() ? Math.min(z.show, newLeft()) : 0, len = (live && live.len) || z.len;
      Object.assign(o, { len: len, name: T('Bond Lane'), hint: n ? T('Meet {n} new words, then make friends', { n: n }) : T('Make friends with the words you met'), goal: n ? T('{n} new words', { n: n }) : T('new friends'),
        stub: n ? [n, T('new words')] : [len, T('stops')],   // (the owner) no goal of friends: the words
        long: T('Meet new words. The ones you know well become friends.'), blurb: T('First you meet {n} new words, then you practice the words you have met.', { n: n || 3 }), first: T('NEW WORDS, NEW FRIENDS'), kd: T('words you have met') });
      if (mem) Object.assign(o, { name: T('Memory stop'), hint: T('Refresh older words'), first: T('MEMORY STOP'), long: T('Refresh older words'), blurb: T('Refresh older words') });
      else if (mixed) Object.assign(o, { name: T('All my words'), hint: T('A mix of all the words you’ve met'), first: T('ALL MY WORDS'), long: T('A mix of all the words you’ve met'), blurb: T('A mix of all the words you’ve met') });
    } else if (kind === 'circle') {
      const g = arg ? T(A().groupName(arg)) : '', n = arg ? Math.min(5, A().blendWords(arg).length) : 5;
      const gs = g.split(' · ')[0];   // (the topic's own name: "Pronouns · I, you, he …" → "Pronouns")
      Object.assign(o, { name: g ? T('{g} Line', { g: gs }) : T('Circle Line'), hint: T('Learn the {g} words together', { g: gs.replace(/\s+words$/i, '') }), goal: T('a quick round'), short: T('{n} at home', { n: n }), stub: [arg ? A().blendWords(arg).length : 5, T('words')],
        long: T('Sit with the {g} circle until its words feel at home.', { g: g }), blurb: T('The group round, with its own big green bar. Blend in and the circle is yours.'),
        first: (g ? T('{g} Line', { g: gs }) : T('Circle Line')).toUpperCase(), kd: T('the {g} circle', { g: g }), homes: arg ? A().blendWords(arg).slice(0, 5) : [] });
    } else if (kind === 'time') {
      const v = arg ? A().partName(arg) : '';
      Object.assign(o, { name: T('Time Traveller · {v}', { v: v }), hint: T('Use {v} in past, present and future', { v: v }), goal: T('past, present, future'), stub: [3, T('tenses')],
        long: T('One verb through its tenses, in short sentences.'), blurb: T('One verb through past, present and future: match its forms, then pick and type them.'),
        first: T('TENSES · {v} THROUGH TIME', { v: v.toUpperCase() }), kd: T('only its tenses') });
    } else if (kind === 'tales' && arg === 'talk') {   // [talk] a station's last step where it has one: two people talk, the player is one of them (live.js)
      Object.assign(o, { ic: '🎭', name: T('Real Talk'), hint: T('Talk to someone, out loud'), goal: T('1 talk'), stub: [1, T('talk')],
        long: T('One short talk.'), blurb: T('Two people talk, and you are one of them. Say your lines out loud.'), first: T('A TALK · YOU ARE IN IT'), kd: T('a talk') });
    } else if (kind === 'tales') {
      const s = (arg && /^b:/.test(arg) && A().bookTitle(arg.slice(2))) || A().storyTitle() || '';
      Object.assign(o, { name: T('Night Train Tales'), hint: T('Read a short story with your words'), goal: T('1 story'), stub: [1, T('story')],
        long: T('One short story.'), blurb: T('New words pop up right inside the story, the moment you need them.'), first: s ? T('A STORY · {s}', { s: s.toUpperCase() }) : T('A STORY'), kd: T('a story') });
    } else if (kind === 'swipe') {
      const n = swipesNow() || 10;
      Object.assign(o, { len: n, name: T('Speed Dating'), hint: T('Swipe {n} words to their pictures', { n: n }), goal: T('{n} swipes', { n: n }), stub: [n, T('swipes')],
        long: T('{n} quick meetings.', { n: n }), blurb: T('A word sits down across from you. Swipe right if you know it, left if not yet.'), first: T('A GAME · {n} QUICK SWIPES', { n: n }), kd: T('know it or not yet?') });
    } else if (kind === 'market') {
      Object.assign(o, { name: T('Station Market'), hint: T('Serve customers in {l}', { l: T(l) }), goal: T('1 shift'), stub: [1, T('shift')],
        long: T('One shift at the station market.'), blurb: T('Customers ask in {l}. Find what they want and serve them.', { l: T(l) }), first: T('A GAME · STATION MARKET'), kd: T('the shop game') });
    } else if (kind === 'detective') {
      Object.assign(o, { name: T('Platform Detective'), hint: T('Listen and solve {n} cases', { n: 3 }), goal: T('3 cases'), stub: [ROUNDS.detective, T('cases')],
        long: T('Three cases to crack.'), blurb: T('Ask around the platforms in {l}. Someone took the key.', { l: T(l) }), first: T('A GAME · THREE CASES'), kd: T('the cases') });
    } else if (kind === 'mystery') {   // Small Talk Express
      const call = callOk(), a = A(), z = size('mystery'), n = live && live.len ? live.len : a.L.talkLen ? a.L.talkLen(a.data().lad, a.course(), z) : z.len;   // a short pool: a short ride (ladder.js talkLen)
      Object.assign(o, { len: n, name: T('Small Talk Express'), hint: T('Build sentences and answer questions'), goal: T('{n} sentences', { n: n }), stub: [n, T('sentences')], call: call,
        long: T('Sentences and questions, made of words you have met.'), blurb: T('Put sentences in order, read them, answer questions. No new words on this train.'),
        first: T('SENTENCES & QUESTIONS'), kd: T('sentences & questions') });
    }
    return o;
  }

  // (the owner) a ride's sizes now: its first time (never taken) the smaller ones (ladder.js rides.<kind>.first)
  function firstRide(k) { return !LOGIC.taken(store(), k); }
  function size(k) { const Z = A().data().lad.p.rides || {}, p = Z[k === 'friends' ? 'bond' : k] || Z[k] || {}, t = tutSize(k); return t ? Object.assign({}, p, p.first, t) : firstRide(k) && p.first ? Object.assign({}, p, p.first) : p; }
  // [path] the tutorial (the first station): each step short (path.js LITE), Write its first sizes. null: the usual ones
  function tutSize(k) {
    const s = store(); if (!s.obP || LOGIC.obNext(s) !== k || k !== 'friends') return null;
    return {};   // (its first sizes, and no word of another station)
  }
  // (the owner) Write: five words are swiped before it, or as many as the station has that are no friends yet; none: no swipes (no stations: five)
  function newLeft() { const P = root.KW_PATHV, n = P && P.writeN ? P.writeN() : -1; return n < 0 ? 99 : n; }
  function meetNow() { return newLeft() > 0; }
  function isMem(arg) { return typeof arg === 'string' && arg.indexOf('mem:') === 0; }   // (a memory stop: 'mem:' and its station)
  function isMix(arg) { return arg === 'all' || isMem(arg); }
  function startLadder(S, kind, st, arg) {
    if (isMix(arg)) { root.KW_PATHV.all(isMem(arg) ? arg.slice(4) : undefined); return A().L.rideStart(S, kind, A().course(), false, undefined, { meet: false }); }   // (All my words)
    if (kind === 'mystery' && firstRide(kind)) try { localStorage.removeItem('kw.ordTap.' + CO.id); } catch (e) { /* storage off */ }   // (the owner) the first Small Talk always shows how: "Tap the words in order" (app.js ordCoachSoon), also to one who began again
    if (arg === 'cls') { const n = root.KW_PATHV.clsOnly((store().clsRide || {}).ids || []); return A().L.rideStart(S, kind, A().course(), false, undefined, { meet: n > 0, fresh: n }); }   // (the Class tab's Write)
    const again = kind === 'friends' && st ? root.KW_PATHV.only(st) : -1;   // (a station's Bond Lane ridden again, from the map)
    return A().L.rideStart(S, kind, A().course(), tutSize(kind) || firstRide(kind), st, kind === 'friends' ? { meet: again < 0 ? meetNow() : again > 0, fresh: again < 0 ? newLeft() : again } : undefined);
  }
  // the tutorial's step now (st.obK); its station done: the tutorial is over
  function obSync(s) {
    const P = root.KW_PATHV;
    if (s.ob == null || s.ob >= LOGIC.ONBOARD.length || !s.obT || !P || !P.on || !P.on()) return;
    if (!s.obP && !s.total && P.unseen) P.unseen();
    if (P.tut) P.tut();
    const x = P.steps().filter(function (q) { return !q.done; })[0];
    s.obP = 1;
    if (x) s.obK = x.ride || x.k; else s.ob = LOGIC.ONBOARD.length;
    keep();
  }
  function swipesNow() { return firstRide('swipe') ? 8 : 0; }   // Speed Dating: 8 swipes the first time, then the swipe card's 10
  // ================================================================ what has opened, what can be ridden now
  function avail(k) {
    const a = A(), u = store().unlocked[k];
    if (!u || !has(FEATURE[k]) || LOGIC.obLocked(store(), k)) return false;
    if (k === 'shuttle') return backPick && (a.warmPick() || []).length >= 3;   // the warm-up: only the first ride after a welcome back
    if (k === 'circle') return !!u.arg && a.blendWords(u.arg).length >= 3 && !a.groupDone(u.arg);
    if (k === 'time') return !!u.arg && !a.partOpened(u.arg);
    if (k === 'tales') return a.storyOk() || talkHere();
    if (k === 'swipe') return a.swipeOk();
    if (k === 'market') return a.shopOk();
    if (k === 'detective') return a.susOk();
    if (k === 'mystery') return talkOk() || LOGIC.obNext(store()) === 'mystery';   // (the owner) a new game's 4th ride: always (a round that cannot be made is a word card)
    return true;
  }
  // Small Talk Express: enough words met, and enough sentences and questions of them (ladder.js talkReady); the call at its end
  const talkOk = function () { const a = A(); return !!(a.L.talkReady && a.L.talkReady(a.data().lad, a.course())); };
  const callOk = function () { return !!(root.KW_CALL && root.KW_CALL.has && root.KW_CALL.has()); };
  // [talk] the station's next step is its talk
  function talkHere() { const P = root.KW_PATHV, h = P && P.here && P.here(), x = h && talkAt(h.id) && P.steps().filter(function (q) { return !q.done; })[0]; return !!x && x.ride === 'tales'; }
  const swipeCan = function () { const s = store(); return !!s.unlocked.swipe && has(FEATURE.swipe) && A().swipeOk(); };
  function open() { return KINDS.filter(avail); }
  // what opens now (at the destination: unlocks wait for it). Returns the kinds that opened.
  function unlockCheck() {
    const s = store(), a = A(), now = Date.now(), out = [];
    const add = function (k, arg) { if (has(FEATURE[k]) && LOGIC.unlock(s, k, arg, now)) out.push(k); };
    s.cq = s.cq || [];
    s.pend.splice(0).forEach(function (p) {
      if (p.kind === 'circle' && p.arg && s.unlocked.circle && s.unlocked.circle.arg && s.unlocked.circle.arg !== p.arg && !(s.taken['circle:' + s.unlocked.circle.arg] > 0)) { if (s.cq.indexOf(p.arg) < 0) s.cq.push(p.arg); return; }   // another topic's line is open: this one waits its turn
      add(p.kind, p.arg);
    });
    if (s.cq.length && (!s.unlocked.circle || s.taken['circle:' + s.unlocked.circle.arg] > 0 || !avail('circle'))) {   // the open line ridden (or gone): the next topic in the queue opens
      while (s.cq.length) { const g = s.cq.shift(); if (a.blendWords(g).length >= 3 && !a.groupDone(g)) { add('circle', g); break; } }
    }
    if (a.storyOk() || talkHere()) add('tales');
    if (a.shopOk()) add('market');
    if (a.susOk()) add('detective');
    if (talkOk() || LOGIC.obNext(s) === 'mystery') add('mystery');
    const part = has('tenses') && !(MAIN === 'passport' && root.KW_PATHV && root.KW_PATHV.view()) ? a.tenseCand() : null;   // (a course with the passport: its Verbs tab, nothing to open)
    if (part) add('time', part);
    keep();
    return out;
  }

  // ================================================================ the overlay (below the game's header) and its screens
  let ov = null, keysOn = false;
  function ovEl(full) {
    if (!ov) {
      ov = document.createElement('div');
      ov.className = 'kr-ov';
      document.body.appendChild(ov);
    }
    const h = document.querySelector('header');
    ov.style.setProperty('--kr-top', h && !full ? Math.round(h.getBoundingClientRect().bottom) + 'px' : '0px');
    ov.classList.toggle('kr-full', !!full);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (!keysOn) { keysOn = true; addEventListener('keydown', keys, true); }
    document.body.classList.add('kr-ov-on');
    return ov;
  }
  // keys stay on the ride's screen: Enter is its main button; nothing goes to the card behind
  function keys(e) {
    if (!ov || !ov.isConnected) return;
    e.stopPropagation();
    if (e.key === 'Enter') { e.preventDefault(); const b = $$('.kr-scr:not(.kr-out) #kr-go, .kr-scr:not(.kr-out) .kr-btn, .kr-scr:not(.kr-out) .km-card .main, .kr-scr:not(.kr-out) .pp-op:not(.shut) .pp-pa.now', ov).filter(function (x) { return x.offsetParent && getComputedStyle(x).opacity > .3; })[0], h = $('.kr-scr.kr-hury:not(.kr-out)', ov); if (b) b.click(); else if (h) hurry(h); }
  }
  function closeOv() {
    clearAll(); HUR = null;
    if (ov) { ov.remove(); ov = null; }
    document.body.classList.remove('kr-ov-on');
    if (keysOn) { keysOn = false; removeEventListener('keydown', keys, true); }
  }
  function show(html, full) {
    clearAll(); HUR = null;
    const box = ovEl(full);
    $$('.kr-scr', box).forEach(o => { o.classList.remove('kr-in'); o.classList.add('kr-out'); setTimeout(() => o.remove(), 360); });
    const el = document.createElement('div'); el.className = 'kr-scr kr-in'; el.innerHTML = html;
    box.appendChild(el);
    return el;
  }
  root.kwRideScreen = function () { return ov && ov.isConnected ? (ov.querySelector('.kr-scr:not(.kr-out)') || {}).dataset.s || '' : ''; };   // for tests

  // ---- 1 · Welcome back (rounds.js's welcome note, shown as the prototype's welcome)
  let backPick = false;   // a welcome back was just shown: its first pick may offer the warm-up
  // [the station] the welcome is a station (the owner): a canopy with its clock over the sky, a departures board of the rides open
  const STATION = '<svg class="kr-stn" viewBox="0 0 360 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
    '<path d="M0 62 L180 30 L360 62 L360 72 L0 72 Z" fill="#141821"/><rect x="0" y="72" width="360" height="4" fill="#232a38"/>' +
    '<rect x="40" y="76" width="6" height="84" fill="#1a1f2b"/><rect x="314" y="76" width="6" height="84" fill="#1a1f2b"/><rect x="177" y="76" width="6" height="84" fill="#1a1f2b"/>' +
    '<circle cx="180" cy="98" r="13" fill="#f4efe3" stroke="#232a38" stroke-width="3"/><path d="M180 98 V89 M180 98 L186 101" stroke="#1d2230" stroke-width="2" stroke-linecap="round"/>' +
    '<rect x="0" y="146" width="360" height="14" fill="#11151d"/><rect x="0" y="146" width="360" height="2" fill="#e9c46a" opacity=".55"/></svg>';
  function depBoard() {   // the next departures: the rides open now (at most 3), each on its platform
    const ks = open().filter(function (k) { return k !== 'shuttle'; }).slice(0, 3);
    if (!ks.length) return '';
    return '<div class="kr-board kr-r" style="animation-delay:2.6s"><div class="kr-bh"><span>' + esc(T('DEPARTURES')) + '</span><span>' + esc(T('PLATFORM')) + '</span></div>' +
      ks.map(function (k, i) { const r = R(k, (store().unlocked[k] || {}).arg); return '<div class="kr-br"><i style="background:' + r.col + '"></i><b>' + esc(r.name) + '</b><em>' + (i + 1) + '</em></div>'; }).join('') + '</div>';
  }
  // [the platform] the welcome is a station platform (the owner's option B): the lamps come on, the train pulls in under a
  // hanging sign with the greeting, then the view pans down to the tickets by itself (no button; a tap moves on at once)
  let fromWb = false;   // the welcome panned down: the picker comes up from below
  function welcome() {
    A().blank();
    const s = store(), t3 = tod(), nm = name();
    backPick = true;
    if (avail('shuttle') || (A().warmPick() || []).length >= 3) { if (LOGIC.unlock(s, 'shuttle', undefined, Date.now())) keep(); }
    if (!SCENES) { pick(); return; }
    const greet = T(['Good morning', 'Good afternoon', 'Good evening'][t3]) + (nm ? ', ' + nm : '');
    const k = streak();
    // (the owner) the high-speed train of the rides (hsScene): it shoots in and stops at the platform, its windows lighting
    // up one by one, waiting; the greeting's line under it stays 2 s more before the tickets
    const el = show(hsScene(T('WELCOME BACK'), greet, [], '#69db7c', 'kr-wb').replace(/<\/div>$/, '<div class="kr-np-line">' + (k >= 2 ? '<span class="kr-streak kr-r" style="animation-delay:1.4s"><span class="kr-fw"><i>🔥</i></span><span class="kr-rl"><span><em>' + (k - 1) + '</em><em>' + k + '</em></span></span> ' + esc(T('days in a row')) + '<i class="kr-pl">+1</i></span>'
        : esc(T('Your words missed you. A train is waiting.'))) + '</div>' + '</div>'));
    el.dataset.s = 'welcome';
    const P = hsParts(el);
    P.seats.forEach(x => x.classList.add('kr-wait'));
    later(300, () => { P.hs.classList.add('kr-in'); P.streaks.classList.add('kr-on-in'); hsIn(); });
    later(1500, () => P.seats.forEach((x, q) => setTimeout(() => x.classList.add('kr-on'), q * 45)));
    [[659.25, 1.8], [783.99, 2.05], [1046.5, 2.3]].forEach(([f, t]) => { AU.tone(f, 1.3, .06, 'sine', t); AU.tone(f * 2.01, .6, .013, 'sine', t); });
    let gone = false;
    const onward = () => {
      if (gone) return; gone = true; clearAll();
      $('.kr-np', el).classList.add('kr-np-pan');
      AU.noise(.7, .06, 'bandpass', 500, 1800);
      later(620, () => { fromWb = true; pick(); });
    };
    el.addEventListener('click', onward);
    later(5000, onward);
    sceneGuard('welcome', 15000, () => { fromWb = true; pick(); });
  }

  // ---- 2 · Pick a ride: three paper tickets (the owner's picker B): cream paper, a perforated stub with its notches, the
  // ride's name in a serif, a thin band of the ride's colour the only colour. Calm: no glow, no shine.
  let session = 0;   // rides taken since the page opened
  const plain = function (s) { return String(s).replace(/^[^\p{L}\p{N}]+/u, ''); };   // a text without its leading emoji (the paper look has none)
  // spec: the ticket's caption (true: Today's special; a text: that)
  function ticketHTML(r, i, isNew, delay, off, spec) {
    return '<button class="kr-jc' + (r.talk ? ' kr-talk' : '') + (isNew ? ' kr-isnew' : '') + (off ? ' kr-off' : '') + (spec ? ' kr-spec' : '') + '"' + (off ? ' disabled' : '') + ' data-i="' + i + '" data-id="' + r.kind + '" data-arg="' + esc(r.arg || '') + '" style="--c:' + r.col + ';animation-delay:' + delay.toFixed(2) + 's">' +
      '<span class="kr-tx">' + (spec ? '<small>' + esc(typeof spec === 'string' ? spec : T('TODAY’S SPECIAL')) + '</small>' : '') + '<b>' + esc(r.name) + '</b><span>' + esc(off ? (typeof off === 'string' ? off : T('Opens after your first ride')) : r.hint) + '</span></span>' +
      '<span class="kr-stub">' + (isNew ? '<em class="kr-new">' + esc(T('NEW')) + '</em>' : '') + '<b>' + esc(r.stub[0]) + '</b><small>' + esc(r.stub[1]) + '</small></span>' +
      '<i class="kr-nt1" aria-hidden="true"></i><i class="kr-nt2" aria-hidden="true"></i></button>';
  }
  function obFix(s) {   // the onboarding's rides that cannot be had in this course: skipped
    obSync(s); if (s.obP) return;
    if (LOGIC.obNext(s) === 'swipe' && !swipeCan()) s.ob++;   // (no swipe game to play: on to Bond Lane)
    if (LOGIC.obNext(s) === 'mystery' && !has(FEATURE.mystery)) s.ob++;   // (no Small Talk in this course: onboarding done)
    if (LOGIC.obNext(s) === 'tales' && !A().storyOk()) s.ob++;   // (no story at all in this course: onboarding done)
  }
  let picked = [];
  function pick() {
    const s = store(), a = A();
    a.blank();
    if (root.KW_PATHV && root.KW_PATHV.introDue()) { root.KW_PATHV.introDone(); obFix(s); }
    LOGIC.day(s, todayStr());
    if (s.tutNote) { goalScene(true, dayNow(), pick); return; }   // (the owner) the tutorial over: its own screen first, with its two buttons (left with the page before one was tapped: again)
    if (s.tutMv) {   // (the owner) then the next station: its last one's big finish and the next stop
      s.tutMv = 0; keep(); const mv = root.KW_PATHMAP && root.KW_PATHV ? root.KW_PATHV.advance() : null;
      if (mv && !s.mapSeen) { s.mapSeen = { id: root.KW_PATHV.view().st[mv.from].id, n: 9 }; keep(); }   // (the map: the train rides on from there)
      const g0 = root.KW_PATHV && root.KW_PATHV.view(); if (g0 && g0.st.length) { s.giftAt = g0.st[mv ? mv.from : g0.at].id; keep(); }   // (the owner: "also a reward at the end") its stamp's game, a present (mapPick gift)
      if (mv && SCENES && root.KW_PATHMAP.next(mv, pick)) return;
    }
    // four tickets (the owner's call): Stranger Express, Bond Lane and Speed Dating always (grayed until they can open), then
    // one "Today's special" that takes turns through all the other rides: a ride just opened first (NEW), the warm-up on the
    // first pick after a welcome back, else the next open one in SPECIAL's order from where the turn stands (s.rot: one step
    // on after every ride). A new game: Stranger Express only, the others grayed.
    // (the owner) five tickets: those three, the talk ticket (a story or Small Talk Express, by turns), and Today's special
    // for the rest. A new game's first rides (LOGIC.ONBOARD): the three only, each opening after the one before it.
    obFix(s);
    if (LOGIC.obNext(s) === 'mystery' && !(s.unlocked.mystery)) unlockCheck();
    if (LOGIC.obNext(s) === 'tales' && !(s.unlocked.tales)) unlockCheck();
    if (!s.unlocked.market && !LOGIC.obNext(s) && A().shopOk()) LOGIC.unlock(s, 'market', undefined, Date.now());   // (always among the side trips: open as soon as it can be played)
    // (the owner: "much less friction to the first word") the tutorial on the path: no page at all, neither before its first ride nor between
    // two: the train scene of its station's next step, and the ride
    // (the owner, since the passport: "make me click from the menu each step") with the passport the tutorial is ridden from there: its first stamp,
    // the next step shining with a box under it that says what comes (mapPick tut)
    if (LOGIC.obNext(s) && s.obP && !s.left) { if (MAIN === 'passport' && root.KW_PASSPORT && root.KW_PATHV.view()) { s.left = 1; keep(); } else { const C = stationCard(s); if (C) { leg(C.r); return; } } }
    const op = open(), REG = ['friends', 'swipe'], ob = s.left ? null : LOGIC.obNext(s), TP = !!(ob && s.obP);   // TP: the tutorial on the path (reached only where its station has no card)
    const ex = op.filter(function (k) { return REG.indexOf(k) < 0 && TALK.indexOf(k) < 0 && k !== 'shuttle'; });
    const talk = LOGIC.talk(s, op);
    const SC = ob && !TP ? null : stationCard(s);
    const spec = ob ? null : LOGIC.special(s, SC ? ex.filter(function (k) { return k !== 'time' && k !== 'market'; }) : ex, backPick && op.indexOf('shuttle') >= 0);   // (a connection declined at the destination: it, first)
    const rec = TP ? null : ob && op.indexOf(ob) >= 0 ? ob : ob ? 'friends' : null;   // the ticket suggested (a new game's first rides)
    const offWhy = function (k) {
      if (LOGIC.obLocked(s, k)) return k === 'swipe' ? T('Opens after Bond Lane') : T('Opens after Speed Dating');
      return T('Opens after a few more words');
    };
    const MAP = !!(root.KW_STATIONMAP && !ob && root.KW_PATHV && root.KW_PATHV.view()), side = [];   // [path] (the owner) a course with stations: the main screen is the map, these rides its side trips
    let cards = '', n = 0;
    s.seenT = s.seenT || {}; let seenNow = false;
    picked = [];
    const add = function (k, off, sp, arg) {   // arg: this one of its kind (a Time Traveller's verb)
      if (!off && rec && k !== rec) off = T('Opens after the first rides');   // (the owner) a new game's first rides: only the path's ticket, every other one gray
      const sk = arg ? k + ':' + arg : k, fresh = !off && !s.seenT[sk]; if (fresh && !MAP) { s.seenT[sk] = 1; seenNow = true; }   // (a grayed ticket: no NEW; it gets its NEW once it opens)   // a ticket seen for the first time (even grayed, even on a new game): NEW, once (the owner)
      if (!off) picked.push(R(k, arg || (s.unlocked[k] || {}).arg));
      const r = off ? R(k) : picked[picked.length - 1]; side.push({ key: sk, fresh: fresh, kind: k, name: r.name, hint: r.hint, off: typeof off === 'string' ? off : off ? T('Opens after your first ride') : '', isNew: !off && (fresh || (!arg && !s.first && LOGIC.isNew(s, k))), at: off ? -1 : picked.length - 1 });
      cards += ticketHTML(off ? R(k) : picked[picked.length - 1], off ? 9 : picked.length - 1, !off && (fresh || (!arg && !s.first && LOGIC.isNew(s, k))), FOLD_AT + (n++) * FOLD_STEP, off || false, sp);
    };
    // [path] (the owner) a course with stations, the first rides done: no choosing. The map shows the station and its steps, a tap rides the
    // next one (mapPick); beside it only the side trips (Speed Dating and the market always, a story, each Time Traveller unlocked, Today's
    // special). Never Small Talk Express: it is a step of every station (the owner)
    if (!TP) REG.forEach(function (k) { if (!has(FEATURE[k]) || (SC && k !== 'swipe')) return; if (op.indexOf(k) >= 0 || MAP && k === 'swipe' && A().swipeOk()) add(k);   // (the owner: the side trips always there, always to be played, from the tutorial on)
       else add(k, offWhy(k)); });
    if (SC) picked.push(SC.r);
    if (TP) { /* (its station's own ride only) */ }
    else if ((ob === 'mystery' || ob === 'tales') && op.indexOf(ob) >= 0) { add(ob); stationRide(picked[picked.length - 1]); }   // (the owner) a new game's 4th ride, and its 5th: a story
    else if (SC) {
      if (op.indexOf('market') >= 0 || MAP && A().shopOk()) add('market'); else add('market', T('Opens after a few more words'));   // (the owner) the market always, under Speed Dating
      if (!(MAP && MAIN === 'passport' && a.books) && op.indexOf('tales') >= 0 && a.storyOk() && (SC.r.kind !== 'tales' || SC.r.arg === 'talk') && a.storyTitle()) add('tales');   // (the station's next step a story: no second one)
      if (has(FEATURE.time) && !(MAP && MAIN === 'passport')) LOGIC.times(op.indexOf('time') >= 0 ? s.unlocked.time.arg : '', A().tenseParts()).forEach(function (p) { add('time', false, false, p); });
    }
    else if (talk && !ob) add(talk); else add(has(FEATURE.mystery) ? 'mystery' : 'tales', LOGIC.obLocked(s, 'mystery') ? T('Opens after Speed Dating') : T('Opens after a few more words'));
    if (spec) add(spec, false, true);
    if (seenNow) keep();
    // (the owner: "add them as POCs") the word games without a keyboard (matchlab.js): no rides, they open over the passport
    if (MAP && root.KW_LAB) { const ok = root.KW_LAB.ready(); root.KW_LAB.KINDS.forEach(function (x) { side.push({ key: 'lab-' + x.k, lab: x.k, kind: 'lab-' + x.k, fresh: false, name: T(x.name), hint: T(x.hint), off: ok[x.k] ? '' : T('Opens after a few more words'), isNew: false, at: -1 }); }); }
    if (MAP) { mapPick(s, SC, side); return; }
    const r2 = session > 0, nm = name(), news = picked.filter(r => LOGIC.isNew(s, r.kind)).length;
    const greet = T(['Good morning', 'Good afternoon', 'Good evening'][tod()]);
    const locked = KINDS.some(k => !s.unlocked[k] && has(FEATURE[k]));
    const el = show('<div class="kr-pk">' +
      '<div class="kr-r"><div class="kr-hi">' + esc(r2 && !TP ? (nm ? T('One more, {name}?', { name: nm }) : T('One more?')) : greet + (nm ? ', ' + nm : '')) + '</div><div class="kr-q1">' + esc(TP ? T('Your first lesson') : r2 ? T('Where to now?') : T('Where to today?')) + '</div></div>' +
      '<div class="kr-list' + (n > 4 ? ' kr-five' : '') + '">' + cards + '</div>' +
      '<div style="flex:1;min-height:8px"></div>' +
      (TP ? '' : '<div class="kr-pkhint kr-r" style="animation-delay:.8s">' + esc(plain(locked ? T('🔒 More rides open as you go') : T('🚂 Every ride is open'))) + '</div>') +
      '</div>');
    el.dataset.s = 'pick';
    if (fromWb) { fromWb = false; el.classList.add('kr-np-up'); }   // (from the welcome's platform, panned down)
    [[500, 523.25], [640, 659.25], [780, 783.99], [920, 987.77]].forEach(([ms, hz]) => later(ms, () => AU.tone(hz, .3, .035)));
    if (news) later(750, () => [0, 1].forEach(k => { AU.noise(.04, .05, 'highpass', 3000, 0, k * .14); AU.tone(1174.66 * (k ? 1.26 : 1), .5, .035, 'sine', .05 + k * .14); }));
    // (the owner) the tickets fold down one after another, top to bottom, in 1.5 s, each with a soft paper flap
    for (let i = 0; i < n; i++) later(Math.round((FOLD_AT + i * FOLD_STEP) * 1000) + 40, () => paperFlap(i));
    // (the owner) the tutorial: its "Journey N done" note first, then the ticket comes alive and glows (no tap before it)
    const tutNow = !!(rec && s.tutStep && !(rec === 'friends' && !s.tkCoach && !s.total)), NOTE = tutNow ? 2200 : 0;
    const unl = unlockShow(el, s, !!ob, NOTE), UA = UNL_AT + NOTE;
    const glowAt = unl ? UA + unl * UNL_GAP + 3300 : FOLD_END + 500 + NOTE;   // (the owner) half a second after the tickets are down (after its coming alive)
    if (rec) glow(el, '.kr-list .kr-jc[data-id="' + rec + '"]:not(.kr-off)', glowAt);
    if (rec === 'friends' && !s.tkCoach && !s.total) tkCoach(el, s, unl ? UNL_AT + 1350 : FOLD_END + 300);
    else if (rec && s.tutStep) { s.tutStep = 0; keep(); tutStepNote(el, s, rec, FOLD_END + 200); }
    // (the owner) until the ticket to look at has had its moment (its coming alive, else the glow's first swell), only it takes a tap
    const only = unl ? $$('.kr-list .kr-jc.kr-unl', el) : rec ? $$('.kr-list .kr-jc[data-id="' + rec + '"]:not(.kr-off)', el) : [];
    const freeAt = Date.now() + (unl ? UA + (unl - 1) * UNL_GAP + 1350 : glowAt + 900), holdAt = Date.now() + (tutNow ? FOLD_END + NOTE : 0);
    $$('.kr-jc:not(.kr-off)', el).forEach(b => b.onclick = () => {
      if (only.length && only.indexOf(b) < 0 && Date.now() < freeAt) return;
      if (Date.now() < holdAt) return;   // (the tutorial's note first)
      openRide(el, picked[+b.dataset.i], +b.dataset.i);
    });
  }
  // [path] (the owner: "make the stations map the main screen") the map (stationmap.js), as it was left, then what the last ride changed on it: the
  // station's friends, the step done, the train on to the next stop or station
  const ALL_FROM = 20;   // (the owner) All my words: from so many words met on
  // (the owner) the main screen and how a ride begins, each with the one before it kept ready: MAIN 'passport' (passport.js) or 'map'
  // (stationmap.js); INTRO 'plain' (plainIntro: its name and its stops lighting up) or 'train' (the ticket, the doors, the words boarding)
  // SCENES (the owner: "skip for now the station transitions, keep only the first new one", which is plainIntro): the train's scenes between
  // things (a ride's arrival, a station complete, welcome back), each kept ready: true brings them back
  const MAIN = 'passport', INTRO = 'plain', SCENES = false;
  const mainScreen = function () { return MAIN === 'passport' && root.KW_PASSPORT || root.KW_STATIONMAP; };
  function mapPick(s, SC, side) {
    const P = root.KW_PATHV, a = A(), stepsDone = function (i) { return P.steps(i).filter(function (x) { return x.done; }).length; }, stepsOf = function (i) { return P.steps(i).filter(function (x) { return x.done; }).map(function (x) { return x.k; }); }; let V = P.view(); const ST = V.st, here = ST[V.at], done = stepsDone(V.at);
    const el = show(''); el.dataset.s = 'pick'; fromWb = false;
    const was = s.mapWas || null, foc = was && was.ride ? ST.findIndex(function (x) { return x.id === was.id; }) : -1;
    const fresh = side.filter(function (t) { return t.at >= 0 && !(s.shown && s.shown[t.kind + ':' + (picked[t.at].arg || '')]); });
    if (fresh.length) { const first = !s.shown; s.shown = s.shown || {}; fresh.forEach(function (t) { s.shown[t.kind + ':' + (picked[t.at].arg || '')] = 1; }); if (first && s.ob == null) fresh.length = 0; }
    // what the ride of a step at station i is: the train's next one as ever, any other one ridden again (its own words, sentences or talk)
    const ride = function (i, k) {
      const x = P.steps(i).filter(function (q) { return q.k === k; })[0], r = R(x && x.ride || k, undefined);
      return k === 'friends' ? Object.assign(r, { st: ST[i].id }) : stationRide(r, ST[i]);
    };
    // (the owner) Match, the first step: the matching game with the station's words (matchlab.js), over the passport; played to its end it counts as a ride does
    const match = function (i) {
      const ob = LOGIC.obNext(s) === 'match'; note(i, true);
      const on = P.match(i, function (n, end) {
        if (!end) { pick(); return; }
        const sum = { kind: 'match', st: ST[i].id, ob: ob }; if (ob) { obFix(s); s.tutDone = (s.tutDone || 0) + 1; } session++; keep(); afterRide(sum, pick);
      });
      if (!on) pick();
    };
    const note = function (i, on) { const p = P.prog(i); s.mapWas = { id: ST[i].id, f: p.fr, m: p.met - p.fr, l: stepsOf(i), ride: on ? 1 : 0 }; keep(); };
    const open1 = function () { return !!el.querySelector('.pp-op'); };   // (a stamp open on the page)
    const tut = !!(s.obP && LOGIC.obNext(s));   // (the tutorial: only its stamp's steps, each with its box)
    if (!s.easyOut) {   // (the owner: easy words out, basic words in their places) once: a game opened before those came in stays open
      s.easyOut = 1; ST.forEach(function (x, i) { const w = x.add ? P.words(i) : []; if (w.some(function (y) { return y.s === 'n'; }) && w.every(function (y) { return y.s !== 'n' || x.add.indexOf(y.id) >= 0; })) { s.gifts = s.gifts || {}; s.gifts[x.id] = 1; } }); keep();
    }
    s.stamps = s.stamps || {};   // (the stations opened in the passport: in colour from then on)
    mainScreen().show(el, {
      opened: function (i) { return !!s.stamps[ST[i].id]; }, open: function (i) { if (!s.stamps[ST[i].id]) { s.stamps[ST[i].id] = 1; keep(); } }, say: function (id) { a.sayIt(id); }, face: function (id) { return a.face(id); }, lang: { de: 'de', he: 'he', es: 'es' }[CO.id] || '',
      V: V, P: P, AU: AU, later: function (ms, f) { later(ms, f); }, trips: side, tut: tut, under: function () { return document.documentElement.classList.contains('kw-dawn') || !!document.querySelector('.kw-intro-full, .kw-level, .course-pick, #land-bg:not(.off)'); }, gift: s.giftAt ? ST.findIndex(function (x) { return x.id === s.giftAt; }) : -1, gifted: function () { (s.gifts = s.gifts || {})[s.giftAt] = 1; delete s.giftAt; keep(); }, seen: s.mapSeen || null, was: was, focus: foc, land: !!(root.KW_PATHMAP && root.KW_PATHMAP.on()), wait: root.KW_PATHMAP && root.KW_PATHMAP.on() ? 720 : 420,
      pic: function (i) { const p = root.KW_STATION_PICS && root.KW_STATION_PICS.of(ST[i].id, CO.id); return p && p[0] ? '<img src="' + esc(p[0]) + '" alt="" loading="lazy" decoding="async" draggable="false" onerror="this.remove()">' : ''; },
      info: function (i, k) { const r = ride(i, k); return { name: r.name, hint: r.hint }; },
      ride: function (i, k) { if (k === 'match') { match(i); return; } const r = ride(i, k); if (!s.unlocked[r.kind]) s.unlocked[r.kind] = { at: 0 }; note(i, true); openRide(el, r, -1); },
      skip: function () { s.ob = LOGIC.ONBOARD.length; s.tutN = s.tutDone; s.mapWas = null; keep(); afterRide({ kind: 'friends', tut: true }, pick); },   // (the owner: Write can be skipped) the tutorial's last step left for later: its end all the same
      trip: function (j, met) { if (side[j].lab) { root.KW_LAB.open(side[j].lab, function (n) { if (n) { if (tut) pick(); else met(); } }); return; } const k = side[j].kind; if (!s.unlocked[k]) s.unlocked[k] = { at: 0 }; note(V.at, false); openRide(el, picked[side[j].at], -1); },
      // (the owner) a stamp's game: gray until all its words are met; opened in front of the player it breathes until it is played
      game: P.game ? function (i) { const g = P.game(i), id = ST[i].id; return g && { k: g.k, name: R(g.k).name, fresh: !!(s.gmNew && s.gmNew[id]), gift: !!(s.gifts && s.gifts[id]) }; } : null,
      gameOpened: function (i) { (s.gmNew = s.gmNew || {})[ST[i].id] = 1; keep(); },
      gameGo: function (i) { const g = P.game(i), id = ST[i].id; if (s.gmNew) delete s.gmNew[id]; const p = P.prog(i); s.mapWas = { id: id, f: p.fr, m: p.met - p.fr, ride: open1(i) ? 1 : 0, g: 1 }; if (!s.unlocked[g.k]) s.unlocked[g.k] = { at: 0 }; keep(); openRide(el, R(g.k, 'st:' + id), -1); },
      // (the owner) the Verbs tab: a verb's tense, any of them at any time, is a Time Traveller ride; back from it, the verb open and its tense lit
      verbs: P.verbs && P.verbsOn() ? function () { return P.verbs(); } : null, forms: function (id) { return P.verbForms(id); }, verbSay: function (id, p) { P.verbSay(id, p); },
      cls: P.cls ? function () { return P.cls(); } : null,   // (the owner) the Class tab: the class book (classbook.js); at: where it was left
      clsWrite: function (ids, key, at) { s.clsRide = { ids: ids, key: key }; s.mapWas = { c: at }; keep(); openRide(el, R('friends', 'cls'), -1); },
      goal: function (at) { const D = dayNow(); if (D && goalOn() && !tut && s.goalK !== D.k && D.n >= D.goal) { s.mapWas = at ? { c: at } : null; keep(); goalStep(D, pick); } },   // (the day's goal reached without a ride)
      // (the owner) the Library tab: every story of the course, any of them at any time
      books: a.booksOn && a.booksOn() ? function () { return a.books(); } : null, cover: function (id) { const u = root.KW_STORY_PICS ? root.KW_STORY_PICS.of(CO.id, id, 0) : ''; return u ? '<img src="' + esc(u) + '" alt="" draggable="false">' : ''; },
      book: function (b) { s.mapWas = { b: b.id, r: b.read ? 1 : 0 }; if (!s.unlocked.tales) s.unlocked.tales = { at: 0 }; keep(); openRide(el, R('tales', 'b:' + b.id), -1); },
      verb: function (v, p) { s.mapWas = { v: v.id, d: v.d.slice(), p: p }; keep(); openRide(el, R('time', v.id + '#' + p), -1); },
      fresh: P.fresh ? P.fresh() : 0, explore: function (done) { P.explore(done); }, just: function () { return P.just ? P.just() : []; },   // (Explore, in the Words tab)
      go: function (i) {   // "Start here": the station is the one it is at from now on; the map itself brings the train there, no page drawn anew (the owner: it jumped)
        if (!P.go(i)) return false;
        V = P.view(); SC = stationCard(s); s.mapWas = null; s.mapSeen = { id: ST[i].id, n: stepsDone(i), l: stepsOf(i) }; keep(); return true;
      },
      all: root.KW_LAB ? function (met) { root.KW_LAB.open('match', function (n, end) { if (end) met(); }); } : null, allMore: function () { return Math.max(0, ALL_FROM - P.metN()); },   // (always there, gray until so many are met: the owner)
        // (the owner: "just equivalent to clicking on the matching")
      sidesSeen: function () { side.forEach(function (t) { if (!t.off) s.seenT[t.key] = 1; }); keep(); },   // (their NEW: until the side trips were opened once)
      again: function () { pick(); },
      unlocked: fresh.length ? function () { unlockSound(.6); } : null
    });
    s.mapSeen = { id: here.id, n: done, l: stepsOf(V.at) }; s.mapWas = null; keep();
  }
  const ASK_MS = 3000;   // (the owner) no tap for 3 s: the button to press breathes with a golden ring (.kr-ask; the start's pages the same, intro.js askArm)
  // (the owner) a new game's first ticket page: a purple note under Bond Lane, its arrow up at it, says what a ticket
  // is (a journey with its own destination) and what this one brings. Once per game; a tap anywhere lets it go. After it
  // a new ticket needs no words: it is one more journey
  function tkCoach(el, s, at) {
    later(at, function () {
      const b = el.isConnected && el.querySelector('.kr-list .kr-jc[data-id="friends"]:not(.kr-off)');
      if (!b || el.dataset.s !== 'pick') return;
      s.tkCoach = 1; keep();
      const r = b.getBoundingClientRect(), e = el.getBoundingClientRect(), n = (picked.filter(function (x) { return x.kind === 'friends'; })[0] || {}).stub;
      const c = document.createElement('div'); c.className = 'kr-tkc';
      c.style.top = Math.round(r.bottom - e.top + 6) + 'px';
      c.style.left = Math.round(r.left - e.left + 14) + 'px'; c.style.right = Math.round(e.right - r.right + 14) + 'px';
      const tn = tutTotal(s);
      c.innerHTML = '<i class="kr-tkc-ar" aria-hidden="true"></i><div class="kr-tkc-bx"><b>' + esc(T('Every ticket is a journey')) + '</b><span>' +
        esc(T('Each one has its own destination. This one: meet {n} new words. Strangers today, friends soon.', { n: (n && n[0]) || 3 })) + '</span>' +
        '<div class="kr-tp-goal">' + esc(T('Today’s goal: finish the tutorial')) + '</div>' + tutPips(0, tn, -1) + '</div>';
      el.appendChild(c);
      AU.tone(987.77, .25, .025, 'sine'); AU.tone(1318.5, .3, .02, 'sine', .08);
      const off = function () { c.classList.add('kr-tkc-out'); setTimeout(function () { c.remove(); }, 300); };
      el.addEventListener('pointerdown', off, { once: true });
    });
  }
  // (the owner) the tutorial's goal, in the purple notes: its journeys as small train cars, one filled for each ride done
  function tutCan(s, k) { return k === 'swipe' ? has(FEATURE.swipe) : k === 'mystery' ? has(FEATURE.mystery) && !!s.obT : k === 'tales' ? !!s.obT : true; }   // (what the course has; one skipped after all: the count follows, sum.tut)
  function tutTotal(s) {
    if (!s.tutN) { s.tutN = LOGIC.ONBOARD.filter(function (k) { return tutCan(s, k); }).length; keep(); }
    return Math.max(s.tutN, (s.tutDone || 0) + (LOGIC.obNext(s) ? 1 : 0));
  }
  function tutPips(done, tot, fresh) {
    let h = '<div class="kr-tp" aria-hidden="true">';
    for (let i = 0; i < tot; i++) h += (i ? '<u></u>' : '') + '<i class="' + (i < done ? 'on' : '') + (i === fresh ? ' new' : '') + '"><b>✓</b></i>';
    return h + '</div><div class="kr-tp-n">' + esc(T('{a} of {b} journeys', { a: done, b: tot })) + '</div>';
  }
  // after each tutorial ride (not the last): on the tickets, a note under the next one: its car fills with a little fanfare
  function tutStepNote(el, s, rec, at) {
    later(at, function () {
      const b = el.isConnected && el.querySelector('.kr-list .kr-jc[data-id="' + rec + '"]:not(.kr-off)');
      if (!b || el.dataset.s !== 'pick') return;
      const done = s.tutDone || 0, tot = tutTotal(s), left = tot - done;
      const r = b.getBoundingClientRect(), e = el.getBoundingClientRect();
      const c = document.createElement('div'); c.className = 'kr-tkc kr-tkc-step';
      c.style.top = Math.round(r.bottom - e.top + 6) + 'px';
      c.style.left = Math.round(r.left - e.left + 14) + 'px'; c.style.right = Math.round(e.right - r.right + 14) + 'px';
      c.innerHTML = '<i class="kr-tkc-ar" aria-hidden="true"></i><div class="kr-tkc-bx">' + tutPips(done, tot, done - 1) +
        '<b>' + esc(left === 1 ? T('One more to go!') : T('Journey {a} done!', { a: done })) + '</b><span>' + esc(T('Next stop: {r}', { r: R(rec).name })) + '</span></div>';
      if (r.bottom + 190 > innerHeight && b.scrollIntoView) b.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' });
      el.appendChild(c);
      AU.tone(987.77, .25, .025, 'sine'); AU.tone(1318.5, .3, .02, 'sine', .08);
      later(450, function () { AU.noise(.05, .05, 'highpass', 3000); [783.99, 987.77, 1174.66, 1567.98].forEach(function (hz, i) { AU.tone(hz, .45, .04, 'sine', i * .07); }); });
      const off = function () { c.classList.add('kr-tkc-out'); setTimeout(function () { c.remove(); }, 300); };
      later(900, function () { el.addEventListener('pointerdown', off, { once: true }); });
    });
  }
  const FOLD_AT = .1, FOLD_STEP = .25, FOLD_LEN = .45, FOLD_END = Math.round((FOLD_AT + 4 * FOLD_STEP + FOLD_LEN) * 1000);   // s; five tickets down by 1.55 s
  function paperFlap(i) {   // a sheet of paper flipped down: a short dry rustle falling in pitch, then the light tap of it landing
    if (RM) return;
    const v = 1 - i * .06;
    AU.noise(.16, .05 * v, 'bandpass', 3200 - i * 120, 900, 0, 1.1);
    AU.noise(.05, .04 * v, 'highpass', 4200, 0, .03);
    AU.noise(.07, .05 * v, 'lowpass', 520, 260, .27);
  }
  // (the owner) a ticket open for the first time (a new game's Stranger Express too): it stands gray, and half a second after
  // the tickets are in, it comes alive: its colour washes in with a shine across, it swells a little and settles, its NEW
  // stamp lands, and a small unlock sound plays (a click, a rising chime, a sparkle). Several at once: one after the other.
  // s.shown: the tickets that had theirs (a save from before it: those open now count as shown, nothing replays)
  const UNL_AT = 2050, UNL_GAP = 700;   // (the owner: half a second after the tickets have folded down, 1.55 s)   // (the owner) ms: the tickets in and settled first, then each comes alive in turn
  function unlockShow(el, s, loud, wait) {
    const UA = UNL_AT + (wait || 0);
    const key = function (b) { const k = b.dataset.id, u = s.unlocked[k] || {}; return k + ':' + (b.dataset.arg || u.arg || ''); };
    const bs = $$('.kr-list .kr-jc:not(.kr-off)', el);
    if (!s.shown) { s.shown = {}; if (s.ob == null) { bs.forEach(function (b) { s.shown[key(b)] = 1; }); keep(); return 0; } }
    const fresh = bs.filter(function (b) { return !s.shown[key(b)]; });
    if (!fresh.length) return 0;
    fresh.forEach(function (b) { s.shown[key(b)] = 1; b.classList.add('kr-unl'); });
    keep();
    // (the owner) the others stand gray too, so the new one is the one thing that lights up; a second after the last has
    // come alive they come back, one after another, quickly (a bring back, not a reveal)
    const rest = bs.filter(function (b) { return fresh.indexOf(b) < 0; });
    rest.forEach(function (b) { b.classList.add('kr-dim'); });
    later(UA - 250, function () { const b = fresh[0]; if (b.isConnected && b.scrollIntoView) { const r = b.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 0) b.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); } });   // (out of sight: brought into it)
    later(UA + (fresh.length - 1) * UNL_GAP + 1350 + 1000, function () {
      rest.forEach(function (b, i) {
        later(i * 130, function () {
          if (!b.isConnected) return;
          b.style.animationDelay = '0s'; b.classList.remove('kr-dim'); b.classList.add('kr-back');
          AU.tone(880 + i * 110, .14, .012, 'sine');
          later(600, function () { b.style.animation = 'none'; b.classList.remove('kr-back'); });   // (its entrance never plays again)
        });
      });
    });
    fresh.forEach(function (b, i) {
      later(UA + i * UNL_GAP, function () {
        if (!b.isConnected) return;
        b.style.animationDelay = '0s';
        b.classList.remove('kr-unl'); b.classList.add('kr-unl-go');
        sparkles(b);
        unlockSound(loud ? 1 : 0.6);
        later(1500, function () { b.style.animation = 'none'; b.classList.remove('kr-unl-go'); });   // (its entrance never plays again)
      });
    });
    return fresh.length;
  }
  // a few small sparkles round the ticket as it comes alive: each pops, twinkles and fades, one after the other (not a burst)
  function sparkles(b) {
    if (RM) return;
    const at = [[6, 18], [22, -10], [47, 104], [63, -8], [86, 96], [96, 20], [36, 50], [74, 40]];
    at.forEach(function (p, i) {
      const k = document.createElement('i');
      k.className = 'kr-spk' + (i % 3 === 2 ? ' kr-spk-s' : '');
      k.textContent = '✦';
      k.setAttribute('aria-hidden', 'true');
      k.style.left = p[0] + '%'; k.style.top = p[1] + '%';
      k.style.animationDelay = (0.28 + i * 0.09).toFixed(2) + 's';
      b.appendChild(k);
      later(2000, function () { k.remove(); });
    });
  }
  function unlockSound(v) {
    AU.noise(.035, .07 * v, 'highpass', 2600);   // the click of a lock
    AU.tone(196, .09, .05 * v, 'triangle');
    [659.25, 783.99, 987.77, 1318.51].forEach(function (h, k) { AU.tone(h, .45, .05 * v, 'sine', .06 + k * .075); });   // up
    AU.tone(1975.53, .6, .018 * v, 'sine', .4); AU.tone(2637.02, .5, .01 * v, 'triangle', .46);   // a sparkle on top
    [3135.96, 2793.83, 3520, 2959.96, 3951.07].forEach(function (h, k) { AU.tone(h, .32, .007 * v, 'sine', .55 + k * .09); });   // the sparkles twinkling
  }
  // (the owner) the ticket suggested on a new game's first rides: no tap for 5 s, and a glow goes round it (a tap anywhere: none)
  function glow(el, sel, at) {
    let tapped = false;
    el.addEventListener('pointerdown', function () { tapped = true; }, { once: true });
    later(at || 5000, function () { const b = !tapped && el.isConnected && el.dataset.s !== 'ticket' && el.querySelector(sel); if (b) b.classList.add('kr-hl'); });
  }
  function routeNodes(r, f) {   // f: the route drawn for a 314 px wide ticket, stretched to the ticket's own width
    const x0 = 16, x1 = 298, out = [];
    const add = (k, x, ic, lb, sub) => out.push({ k, x, ic: ic || '', lb, sub });
    add('b', x0, '🚉', T('Board'), T('now'));
    if (r.rt === 'homes') (r.homes.length ? r.homes : [0, 1, 2, 3, 4]).forEach((id, i) => add('s', 52 + i * 52, typeof id === 'string' ? face(id) : r.ic));
    else if (r.rt === 'game') add('g', 157, r.ic);
    else if (r.call) { const n = r.len; for (let i = 0; i < n - 1; i++) add('d', 40 + i * (200 / (n - 2))); add('q', 264, '📞'); }   // Small Talk Express: its cards, then the call, its last stop before the flag
    else { const n = r.len; for (let i = 0; i < n; i++) add('d', 40 + i * (234 / (n - 1))); }
    add('f', x1, '🏁', r.short || r.goal, T('arrived'));
    return out.map(n => { const dl = .35 + (n.x - x0) / (x1 - x0) * 1.15;
      return '<div class="kr-rn kr-rn-' + n.k + '" style="left:' + (16 + (n.x - 16) * f).toFixed(1) + 'px;animation-delay:' + dl.toFixed(2) + 's"><span>' + n.ic + '</span></div>' +
        (n.k === 'b' || n.k === 'f' ? '<div class="kr-rlb ' + (n.k === 'b' ? 'kr-l' : 'kr-rt') + '" style="left:' + (16 + (n.x - 16) * f).toFixed(1) + 'px;animation-delay:' + (dl + .12).toFixed(2) + 's"><b>' + esc(n.lb) + '</b><small>' + esc(n.sub) + '</small></div>' : ''); }).join('');
  }
  // [the platform] a ticket opened (the owner's option B): a train window with the city going by, the ticket with only its
  // name, its goal and its route (the train running it, stop by stop), then by itself the conductor punches it, and the doors
  // close under their "Mind the gap" sign: the ride (no way back: the owner)
  function routeStops(r) { return r.rt === 'homes' ? (r.homes.length || 5) : r.rt === 'game' ? 1 : Math.max(2, Math.min(12, r.len || 8)); }
  const RUN = 2100;   // ms: the train's run along the route
  // Small Talk Express: its first sentence's recording fetched while the train pulls out, so it is heard as its card comes
  function ahead(r) { if (r.kind === 'mystery') later(400, () => A().sentAhead(['mystery', tutSize('mystery') || firstRide('mystery'), r.st])); }
  // (the owner) the tutorial's rides one after another: the train scene with no page under it. The first of them straight from the start's own train
  function leg(r) {
    const el = show('<div class="kr-pk"></div>'); fromWb = false; el.dataset.s = 'ticket';
    if (r.kind === 'friends' && INTRO === 'train') { setTimeout(function () { if (el.isConnected) go(r.kind, r.arg, r.st); }, 0); return; }   // (its words get on the train: a train scene of its own, showcase)
    openRide(el, r, -1, true);
  }
  // (the owner: "for now let's switch to the new intro") a ride's start: a sheet comes up with what it is, plainly, and its stops light up one
  // after another; then the ride. A tap: at once
  const TENSE = ['Now', 'Past', 'Future'], tenseOf = function (arg) { return T(TENSE[+String(arg).split('#')[1] || 0]); };   // (the passport's names of a verb's three tenses)
  function rideName(r) { return !(root.KW_PATHV && root.KW_PATHV.view && root.KW_PATHV.view()) ? r.name : isMix(r.arg) ? T('All my words') : /^b:/.test(r.arg || '') ? A().bookTitle(r.arg.slice(2)) : r.kind === 'friends' ? T('Write') : r.kind === 'mystery' ? T('Build') : r.kind === 'tales' && r.arg === 'talk' ? T('Have a talk') : r.kind === 'time' && r.arg ? tenseOf(r.arg) : r.name; }
  // (the owner: "a title above when I play") the ride's name over its stops, its station first
  function rideTitle() {
    const q = store().ride; if (!q) return '';
    const P = root.KW_PATHV, V = P && P.view && P.view(), own = V && !isMix(q.arg) && q.arg !== 'cls' && (q.kind === 'friends' || q.kind === 'mystery' || (q.kind === 'tales' && (q.arg === 'talk' || q.st)) || gameOf(q.arg)), st = own && (V.st.filter(function (x) { return x.id === (q.st || gameOf(q.arg)); })[0] || V.st[V.at]);
    if (V && q.kind === 'time' && q.arg) return '<b dir="auto">' + esc(A().partName(q.arg)) + '</b><i> · </i><span>' + esc(tenseOf(q.arg)) + '</span>';
    return (st || q.arg === 'cls' ? '<b>' + esc(st ? st.name : T('Class')) + '</b><i> · </i>' : '') + '<span>' + esc(rideName(R(q.kind, q.arg))) + '</span>';
  }
  const wayHTML = function () { return '<div class="kr-tt">' + rideTitle() + '</div><button type="button" class="kr-lv" aria-label="' + esc(T('Leave the ride')) + '">✕</button>'; };
  const wayOn = function (el) { $('.kr-lv', el).addEventListener('click', function (e) { e.stopPropagation(); leave(); }); };
  // (the owner: "a button to go back to the menu") a ride left at any card: back at the stamps, its station open. What its words learned
  // stays; the step stays to do. In the tutorial too: its next step waits at its station (s.left, until a ride is taken again)
  function leave() {
    const s = store(), a = A();
    if (!s.ride || s.ride.phase !== 'go') return;
    if (s.obP && LOGIC.obNext(s)) s.left = 1;
    tap(); calling = false; gameShown = false;
    a.quit(); drop(false); pick();
  }
  function plainIntro(el, r) {
    if ($('.kr-pln', el)) return;
    clearAll(); tap(); ahead(r);
    const P = root.KW_PATHV, V = P && P.view && P.view(), st = V && !isMix(r.arg) && (V.st.filter(function (x) { return x.id === (r.st || gameOf(r.arg)); })[0] || (r.kind === 'friends' || r.kind === 'mystery' ? V.st[V.at] : null));
    const vb = V && r.kind === 'time' && r.arg, nm = vb ? A().partName(r.arg) : rideName(r);
    const n = Math.max(3, Math.min(16, r.rt === 'game' ? 5 : r.rt === 'homes' ? r.homes.length || 5 : r.len || 8)), T0 = 340, GAP = Math.round(900 / n), d = document.createElement('div');
    d.className = 'kr-pln'; d.innerHTML = '<b>' + esc(nm) + '</b><span>' + esc(st ? st.name : vb ? tenseOf(r.arg) : isMix(r.arg) ? T('A mix of all the words you’ve met') : r.hint || r.goal || '') + '</span><div style="--n:' + Math.min(8, n) + '">' + '<i></i>'.repeat(n) + '</div>';
    el.appendChild(d); el.dataset.s = 'board'; canHurry(el); AU.whoosh();
    $$('i', d).forEach(function (e, k) { later(T0 + k * GAP, function () { e.classList.add('on'); AU.tone(523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36][Math.round(k * 15 / Math.max(1, n - 1))] / 24), .22, .03); }); });
    later(T0 + 900 + 380, function () { go(r.kind, r.arg, r.st); }, true);
  }
  function openRide(el, r, idx, quick) {
    if (INTRO === 'plain') { plainIntro(el, r); return; }
    if ($('.kr-np-ov', el)) return;
    clearAll(); tap(); ahead(r);
    $$('.kr-tkc', el).forEach(c => { c.classList.add('kr-tkc-out'); setTimeout(() => c.remove(), 300); });   // (a note that came while the finger was already down: it goes with the tickets, never over the ride)
    const cards = $$('.kr-jc', el); cards.forEach((c, i) => c.classList.add(i === idx ? 'kr-pk' : 'kr-away'));
    // (the owner) the boarding point, one station for each thing the ride asks (3 friends: 3 stations), then where the train
    // pulls in: neither end counted as one of them
    const n = routeStops(r), stops = Array.from({ length: n + 2 }, (_, i) => { const x = i * 100 / (n + 1); return '<i style="left:' + x.toFixed(1) + '%;animation-delay:' + (.3 + RUN / 1000 * x / 100).toFixed(2) + 's"></i>'; }).join('');
    const xp = document.createElement('div'); xp.className = 'kr-np-ov' + (r.talk ? ' kr-talk' : ''); xp.style.cssText = '--c:' + r.col + ';--cb:' + r.bg;
    xp.innerHTML = '<div class="kr-np-view"><svg class="kr-np-city" viewBox="0 0 700 140" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><path d="M0 140V80h40V50h30v40h26V30h34v60h20V70h44V40h30v100zM280 140V60h36V20h28v60h30V50h40v90zM450 140V70h30V36h40v54h26V60h44V30h30v110z" fill="#171b33"/><g fill="#ffd98a" opacity=".7"><rect x="50" y="60" width="4" height="4"/><rect x="108" y="44" width="4" height="4"/><rect x="296" y="72" width="4" height="4"/><rect x="330" y="34" width="4" height="4"/><rect x="470" y="50" width="4" height="4"/><rect x="560" y="74" width="4" height="4"/><rect x="640" y="48" width="4" height="4"/></g></svg>' +
      '<i class="kr-np-pole"></i><i class="kr-np-pole" style="animation-delay:.22s"></i><i class="kr-np-frame"></i></div>' +
      '<div class="kr-np-tk"><b class="kr-np-nm">' + esc(r.name) + '</b><span class="kr-np-goal">' + esc(r.short || r.goal) + '</span>' +
      '<div class="kr-np-route"><i class="kr-np-rl"></i>' + stops + '<i class="kr-np-dot"></i></div>' +
      '<i class="kr-np-hole"></i>' + [[-40, 60, '#e6eedb'], [30, 70, '#f3e2de'], [-10, 90, '#fff'], [50, 40, '#ffd98a'], [-60, 30, '#fff'], [10, 110, '#e2e7f3']].map(([x, y, f]) => '<i class="kr-np-chad" style="--x:' + x + 'px;--y:' + y + 'px;background:' + f + '"></i>').join('') +
      '<span class="kr-np-ok">' + esc(T('CHECKED')) + '</span></div>' +
      '<svg class="kr-np-punch" viewBox="0 0 110 90" aria-hidden="true"><path d="M20 20h60l14 14v8H20z" fill="#c9ced8" stroke="#6e7482" stroke-width="2"/><path d="M20 48h74v8l-14 14H20z" fill="#aeb4c0" stroke="#6e7482" stroke-width="2"/><rect x="0" y="36" width="30" height="18" rx="6" fill="#8b4b2f"/><circle cx="70" cy="45" r="6" fill="#555b6b"/></svg>';
    el.appendChild(xp);
    el.dataset.s = 'ticket'; canHurry(el);
    // the ride out of the window: the rails' beat under it, a little rising run of notes as the train passes its stops
    AU.noise(2.4, .05, 'lowpass', 260);
    for (let i = 0; i < 10; i++) { const t = .25 + i * .22; AU.noise(.05, .2, 'lowpass', 450, 0, t); AU.sweep(78, 60, .07, .14, 'sine', t); AU.noise(.05, .15, 'lowpass', 450, 0, t + .09); }
    for (let i = 0; i < n; i++) AU.tone(1046.5 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][i] / 12), .16, .016, 'sine', .32 + RUN / 1000 * (n === 1 ? .5 : i / (n - 1)));
    let punched = false;
    later(RUN + 600, () => {
      punched = true; xp.classList.add('kr-np-punched'); el.dataset.s = 'board';
      // the conductor's punch: its swing in, a sharp metal clip and the jaw's thunk, the chad's flick, then a bright little chord
      AU.noise(.1, .05, 'highpass', 2000, 0, .1); AU.tone(2600, .03, .1, 'square', .31); AU.noise(.04, .35, 'bandpass', 3200, 0, .31, 3); AU.sweep(140, 70, .14, .35, 'sine', .32);
      AU.tone(4200, .2, .018, 'sine', .36); AU.noise(.06, .18, 'bandpass', 2400, 0, .7, 2); [[880, .5], [1174.66, .58], [1760, .66]].forEach(([f, t]) => AU.tone(f, .45, .035, 'sine', t));
      later(quick ? 950 : 1200, () => depart(el, r, quick));
    });
  }
  // the doors close under their sign, the train leaves: the ride (from a ticket, or a connection taken)
  function depart(el, r, quick) {   // quick: the tutorial's, a second shorter
    if ($('.kr-np-doors', el)) return;
    clearAll();
    const d = document.createElement('div'); d.className = 'kr-np-doors'; d.style.cssText = '--c:' + r.col;
    d.innerHTML = '<i class="kr-np-dl"><b></b></i><i class="kr-np-dr"><b></b></i><div class="kr-np-led"><span>' + esc(T('Mind the gap')) + '</span></div>';
    el.appendChild(d);
    el.dataset.s = 'board'; canHurry(el);
    // the door's warning: a two-note chime, the doors' slide and their thud together; then the train's pull away, its wheels
    AU.noise(.5, .07, 'bandpass', 900, 300); AU.tone(1318.5, .5, .055, 'sine', .05); AU.tone(1046.5, .7, .055, 'sine', .38);
    AU.noise(.12, .28, 'lowpass', 300, 0, .6); AU.sweep(70, 45, .2, .3, 'sine', .6);
    AU.noise(1.2, .1, 'bandpass', 300, 2000, 1); [1.1, 1.45, 1.7, 1.9].forEach(t => { AU.noise(.05, .2, 'lowpass', 450, 0, t); AU.sweep(78, 60, .07, .14, 'sine', t); });
    later(quick ? 1250 : 2150, () => { el.dataset.out = '1'; d.classList.add('kr-np-away'); }, true);   // (the owner) a second longer under the sign, to take it in
    later(quick ? 1800 : 2700, () => go(r.kind, r.arg, r.st));
  }
  function board(el, r, btn) {   // a connection taken: straight to the doors
    if (btn.classList.contains('kr-press')) return;
    btn.classList.add('kr-press');
    if (INTRO === 'plain') { plainIntro(el, r); return; }
    tap(); ahead(r); depart(el, r);
  }

  // ================================================================ a ride: its start, its cards, its end
  // A game ride: its game ROUNDS[kind] times (the owner: Platform Detective, 3 cases), then its destination. r.played: the
  // rounds over (its end reached: gameOver; or its card left: a skip, a close); r.open: a round on (a reload mid-round plays
  // it again; one that had reached its end never: a reload there goes on to the destination, not into the game again)
  const ROUNDS = { detective: 3 };
  let gameShown = false;   // a game ride: its game was opened on this page
  function go(kind, arg, st) {   // st: the station whose own sentences or story this ride is
    backPick = false;   // (the warm-up was on offer for this pick only)
    const s = store(), a = A(), S = a.data().lad;
    if (S.ride) a.L.rideEnd(S);
    s.ride = { kind: kind, arg: arg, phase: 'go', at: Date.now() };
    if (st) s.ride.st = st;
    s.held = [];
    s.first = 0; delete s.left;
    if (LOGIC.isNew(s, kind)) s.unlocked[kind].seen = true;
    keep();
    gameShown = false;
    if (LADDER.indexOf(kind) >= 0) {
      startLadder(S, kind, st, arg);
      a.save();
      if (kind === 'friends') {
        if (root.KW_ROUNDS_CARD) root.KW_ROUNDS_CARD();   // (the circle's card, "Make 3 new friends": taken, not shown: the ride has no goal of friends)
        if (isMix(arg)) { a.mixDeck(() => { closeOv(); a.next(); }); return; }   // (the owner) "Do you still know it?", five words met
        if (S.ride.half === 1) { a.deck(() => { if (INTRO === 'train') showcase(S.ride.show.slice()); else { closeOv(); a.next(); } }); return; }   // its swipe deck first (app.js deck: its new words), then the departure
      }
      closeOv(); a.next(); return;
    }
    closeOv();
    if (kind === 'shuttle') { if (!a.warmGo(a.warmPick())) return drop(true); a.next(); return; }
    if (kind === 'circle') {   // the Blend-in ride: the words met before it and the cards so far (its destination counts from them), then its words shown first
      Object.assign(s.ride, LOGIC.circleStart(a.blendWords(arg), a.data().lad)); keep();
      a.blendGo(arg); circleIntro(arg); return;
    }
    game();
  }
  // (the owner) the game at the end of a stamp's row: its ride's arg is 'st:<station>'
  function gameOf(arg) { return /^st:/.test(arg || '') ? arg.slice(3) : ''; }
  function stAt(id) { const V = root.KW_PATHV && root.KW_PATHV.view(); return V ? V.st.findIndex(function (x) { return x.id === id; }) : -1; }
  function game() {
    const s = store(), a = A(), r = s.ride, k = r.kind, n = r.played || 0;
    gameShown = true;
    r.open = true; keep();
    const gs = gameOf(r.arg), gt = gs && k === 'tales' && root.KW_PATHV.game(stAt(gs));   // (a stamp's own game: its words)
    const ok = gt ? a.story(gt.arg) : gs ? (k === 'market' ? a.shop(gs) : k === 'detective' ? a.suspect(n, gs) : a.swipe(gs)) : k === 'tales' && /^b:/.test(r.arg || '') ? a.story(r.arg.slice(2)) : k === 'tales' ? a.story(r.st && root.KW_PATHV.story ? root.KW_PATHV.story(r.st) : '') : k === 'market' ? a.shop() : k === 'detective' ? a.suspect(n) : k === 'swipe' ? a.swipe() : false;
    bar();
    if (!ok) { if (n) { r.open = false; keep(); gameShown = false; arrive(); } else drop(true); }   // (no next case: the ride ends with what it had)
  }
  // app.js: the game ride's round reached its end (the last swipe, the shift over, the case solved, the story read); won: a case solved
  // Speed Dating's numbers told after its destination is drawn (its game's end waits for its last word to be said): the
  // ride's summary and the pouch take them (app.js host.end, after KW_GAME_LAST)
  let livePouch = null;
  function gameNums() {
    const r = store().ride, g = root.KW_GAME_LAST;
    if (!r || r.phase !== 'arrived' || r.kind !== 'swipe' || !r.sum || !g || g.key !== 'lazy' || g.right <= (r.sum.right || 0)) return;
    r.sum.right = g.right; r.sum.swipes = g.swipes || r.sum.swipes; keep();
    const lp = livePouch; if (!lp || !lp.el.isConnected) return;
    lp.set(g.right);
  }
  function gameOver(won) {
    const r = store().ride;
    if (!on() || !r || r.phase !== 'go' || GAMES.indexOf(r.kind) < 0 || !r.open) return;
    r.open = false; r.played = (r.played || 0) + 1;
    if (won) r.won = (r.won || 0) + 1;
    keep();
  }
  // a ride left: none going (again: the picker)
  function drop(again) {
    const s = store(), a = A();
    if (a.data().lad.ride) a.L.rideEnd(a.data().lad);
    if (s.ride && GROUP.indexOf(s.ride.kind) >= 0 && s.ride.phase === 'go') a.groupStop();
    s.ride = null; s.held = [];
    keep(); a.save();
    bar(true);
    if (again) pick();
  }

  // ---- 3a · Stranger Express: the five strangers first (picture, word, said aloud; not what they mean)
  // ---- the high-speed train on the night platform (the owner's mock): Stranger Express's departure (every word of its
  // swipe deck boards, then it shoots off) and every ride's arrival (its words step off). One size for 4 to 10 words: 10
  // seats at its front, the rest of the long train off the screen. hsScene: its html; hsParts: its parts once drawn.
  const HS_SEATS = 10;
  // (the owner: in-between scenes must never get stuck) a scene still on the screen this long after it began, with nothing
  // else shown since, goes on by itself. Not a screen timer (show() clears those): its own.
  function sceneGuard(name, ms, go) {
    const o = ov, at = o && o.querySelector('.kr-scr:not(.kr-out)');
    setTimeout(() => { if (ov && ov === o && at && at.isConnected && !at.classList.contains('kr-out') && root.kwRideScreen() === name) go(); }, ms);
  }
  // the station around it (the owner: a station looks like its topic, the whole screen a place): the hall behind the track with
  // three lit arched windows, each showing one of the station's drawings (stationpics.js; a course with no path: the ride's
  // own words'), its name on the cornice, the platform's floor in perspective, a bench, a suitcase and a plant in front.
  // Four skies: dawn (5 to 8), day, dusk (17 to 20), night.
  const skyOf = function () { const h = hour(); return h < 5 ? 2 : h < 8 ? 0 : h < 17 ? 1 : h < 20 ? 3 : 2; };
  function hall(ids) {
    const V = root.KW_PATHV && root.KW_PATHV.view && root.KW_PATHV.view(), rd = store().ride || {}, st = V && !isMix(rd.arg) && (V.st.filter(function (x) { return x.id === (rd.st || gameOf(rd.arg)); })[0] || V.st[V.at]), P = root.KW_STATION_PICS;   // (a station ridden again: its own hall; All my words: none's)
    let pics = st && P ? P.hall(st.id, CO.id) : [];
    if (!pics.length) {
      const a = A(), S = a.data().lad, pool = (ids || []).concat(Object.keys(S && S.words || {}).reverse());
      for (let i = 0; i < pool.length && i < 60 && pics.length < 3; i++) { const w = a.word(pool[i]); if (w && w.pic && pics.indexOf(w.pic) < 0) pics.push(w.pic); }
    }
    if (P) ['cafe', 'book', 'flower'].forEach(function (f) { if (pics.length < 3 && pics.indexOf(P.src(f)) < 0) pics.push(P.src(f)); });   // (a new game: no words yet)
    return { name: st ? st.name : '', pics: pics.slice(0, 3) };
  }
  // the ride's hall pictures fetched while it is played, so they are there as the train comes in
  const liveId = function (src) { const m = /pics\/st\/s-(.+)-(0|s1|s2)\.webp$/.exec(src || ''); return m ? m[1] + (m[2] === '0' ? '' : '-' + m[2]) : root.KW_LIVE && root.KW_LIVE.has(src) ? src : ''; };   // its layers: pics/live/<this>; a talk's scene (live.js) by its own address
  let hallGot = '';
  function hallLoad(ids) { const h = hall(ids), k = h.pics.join(); if (!k || k === hallGot) return; hallGot = k; h.pics.forEach(function (p) { const i = new Image(), m = liveId(p); i.src = p; if (m && root.KW_ALIVE) root.KW_ALIVE.load(m).catch(function () { }); }); }
  const HALL_ORDER = [1, 0, 2];   // the station's own picture in the middle window
  function hallHTML(h) {
    return '<div class="kr-hall" aria-hidden="true"><i class="kr-hall-top">' + (h.name ? '<b>' + esc(T(h.name)) + '</b>' : '') + '</i><div class="kr-hall-w">' +
      HALL_ORDER.map(function (q) { const p = h.pics[q]; return '<span>' + (p ? '<img src="' + esc(p) + '" alt="" onerror="this.remove()">' : '') + '<i></i></span>'; }).join('') + '</div></div>';
  }
  const FLOOR = (function () {   // the platform's slabs, their lines running to one point far behind the train
    let d = ''; for (let x = -900; x <= 1300; x += 100) d += 'M200 -190L' + x + ' 300';
    [16, 40, 76, 128, 200, 296].forEach(function (y) { d += 'M-20 ' + y + 'H420'; });
    return '<svg class="kr-floor" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg>';
  })();
  const FRONT = '<svg class="kr-front kr-front-l" viewBox="0 0 150 92" aria-hidden="true"><path d="M6 40h118M6 54h118" stroke="#8a5a3c" stroke-width="9" stroke-linecap="round"/><path d="M6 37h118M6 51h118" stroke="#c58a5e" stroke-width="2.5" stroke-linecap="round" opacity=".7"/><path d="M4 70h124" stroke="#a06c48" stroke-width="11" stroke-linecap="round"/><path d="M18 32v56M112 32v56" stroke="#2c313d" stroke-width="6" stroke-linecap="round"/></svg>' +
    '<svg class="kr-front kr-front-r" viewBox="0 0 120 100" aria-hidden="true"><g class="kr-leaf"><path d="M20 50c-12-16-14-30-10-40 10 8 15 20 16 34 2-20 8-34 20-42 3 14-2 30-13 44 8-9 18-13 28-12-4 11-16 18-30 20z" fill="#3f9a63"/><path d="M26 44c2-20 8-34 20-42M26 50C16 36 11 22 10 10" stroke="#6fc98e" stroke-width="1.6" fill="none"/></g><path d="M12 54h36l-5 40H17z" fill="#c9764a"/><path d="M12 54h36l-1 8H13z" fill="#e09a6c"/><rect x="62" y="42" width="46" height="50" rx="8" fill="#d9536f"/><path d="M62 58h46M62 76h46" stroke="#b63a57" stroke-width="3"/><path d="M76 42V30h18v12" stroke="#e8edf6" stroke-width="4" fill="none" stroke-linejoin="round"/><rect x="64" y="44" width="6" height="46" rx="3" fill="#f08aa0" opacity=".8"/><circle cx="72" cy="95" r="4" fill="#20242e"/><circle cx="98" cy="95" r="4" fill="#20242e"/></svg>';
  const aliveCard = (i, o) => { const m = i && root.KW_ALIVE && liveId(i.getAttribute('src')); if (m) root.KW_ALIVE.card(i, m, o); };   // a station's picture, alive
  function hsScene(small, big, words, col, cls, ids) {
    const t3 = skyOf();
    const stars = t3 === 2 ? [[8, 6, 0], [22, 14, .6], [40, 5, 1.2], [58, 12, .3], [70, 22, 1.8], [86, 9, .9], [14, 26, 2], [48, 24, 1.4], [92, 30, .5]].map(([l, t, d]) => '<i class="kr-np-star" style="left:' + l + '%;top:' + t + '%;animation-delay:' + d + 's"></i>').join('') : '';
    const lamps = [0, .35, .7].map(d => '<span class="kr-np-lamp"><i></i><b style="animation-delay:' + (.2 + d).toFixed(2) + 's"></b></span>').join('');
    let wins = '';
    for (let k = 0; k < 34; k++) wins += '<i class="kr-hs-w' + (k < HS_SEATS ? ' kr-hs-seat' : '') + '" style="left:' + (76 + k * 30 + (k >= HS_SEATS ? 26 + Math.floor((k - HS_SEATS) / 8) * 26 : 0)) + 'px"></i>';
    const doors = [380, 646, 912].map(x => '<i class="kr-hs-door" style="left:' + x + 'px"></i>').join('');
    // the train as big as its words let it be: every one of their seats on the screen
    const n = Math.max(4, Math.min(HS_SEATS, words.length || HS_SEATS)), z = Math.max(1, Math.min(1.4, (Math.min(innerWidth, 560) - 14) / (92 + n * 30)));
    return '<div class="kr-np kr-hsx kr-np-t' + t3 + (cls ? ' ' + cls : '') + '" style="--c:' + col + ';--hz:' + z.toFixed(3) + '">' + stars + '<i class="kr-np-orb"></i>' + hallHTML(hall(ids)) + '<i class="kr-np-roof"></i><div class="kr-np-lamps">' + lamps + '</div>' +
      '<div class="kr-np-sign"><div class="kr-np-wires"><i></i><i></i></div><div class="kr-np-board"><small>' + esc(small) + '</small><b>' + esc(big) + '</b></div></div>' +
      '<div class="kr-hsz"><div class="kr-hs"><i class="kr-hs-refl"></i><i class="kr-hs-beam"></i><i class="kr-hs-body"></i><i class="kr-hs-gloss"></i><i class="kr-hs-band"></i><i class="kr-hs-nose"></i>' + wins + doors + '<i class="kr-hs-head"></i><i class="kr-hs-skirt"></i></div></div>' +
      '<div class="kr-np-plat">' + FLOOR + '<i class="kr-pools"></i></div>' + FRONT + '<i class="kr-hs-gust"></i><i class="kr-hs-streaks"></i>' +
      '<div class="kr-hs-chips">' + words.slice(0, HS_SEATS).map(w => '<span' + (w.s ? ' class="kr-hs-new"' : '') + '>' + esc(w.t) + '</span>').join('') + '</div></div>';
  }
  function hsParts(el) {
    if (root.KW_ALIVE) { root.KW_ALIVE.scene($('.kr-np', el)); $$('.kr-hall-w img', el).forEach(i => aliveCard(i, { py: .5 })); }   // (the owner: the scenes live, alive.js)
    return { np: $('.kr-np', el), hs: $('.kr-hs', el), sign: $('.kr-np-sign', el), board: $('.kr-np-board', el), streaks: $('.kr-hs-streaks', el), gust: $('.kr-hs-gust', el),
      chips: $$('.kr-hs-chips span', el), seats: $$('.kr-hs-seat', el) };
  }
  // the sounds of a fast train: a rush of air falling (in) or rising (out) under an electric whine
  const hsIn = () => { AU.noise(1.4, .11, 'bandpass', 2600, 260); AU.sweep(900, 260, 1.3, .035); AU.noise(.9, .05, 'highpass', 5000, 2000, .85); };
  const hsOut = () => { AU.sweep(140, 900, 1.1, .03); AU.noise(1.5, .12, 'bandpass', 250, 3200); AU.noise(.7, .07, 'lowpass', 300, 120, 1); };
  const hsDoors = at => { AU.tone(988, .14, .035, 'square', at); AU.tone(988, .14, .035, 'square', at + .2); AU.noise(.4, .05, 'highpass', 3000, 1200, at + .35); };
  const hsChime = () => [[659.25, 0], [783.99, .2], [1046.5, .4]].forEach(([f, t]) => { AU.tone(f, 1.1, .045, 'sine', t); AU.tone(f * 2.01, .5, .01, 'sine', t); });
  const hsNote = j => 523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][j % 10] / 12);
  // a word's box hops into its seat (inn) or out of it onto the platform
  function hsHop(c, seat, inn) {
    if (!c.animate || !seat) { c.style.opacity = inn ? '0' : '1'; return; }
    const a = c.getBoundingClientRect(), b = seat.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const at = 'translate(' + dx + 'px,' + dy + 'px) scale(.18)', mid = 'translate(' + dx * .5 + 'px,' + (dy * .5 - 46) + 'px) scale(.8)';
    c.style.animation = 'none'; c.style.opacity = '1';
    c.animate(inn ? [{ transform: 'none', opacity: 1 }, { transform: mid, opacity: 1, offset: .5 }, { transform: at, opacity: 0 }]
      : [{ transform: at, opacity: 0 }, { transform: mid, opacity: 1, offset: .45 }, { transform: 'scale(1.1)', opacity: 1, offset: .8 }, { transform: 'none', opacity: 1 }],
      { duration: inn ? 440 : 520, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' });
  }

  // The departure (the owner, in place of a word-by-word intro and "Start the ride"): every word swiped pops up on the
  // platform (the strangers, met on the ride, in green); the train shoots in; they board one by one, their windows
  // lighting up; the sign turns to "Next stop", the doors, the horn; it shoots off; the platform pans up, and half a
  // second after, the ride's first card. Nothing to tap: it plays by itself (a tap hurries it).
  function showcase(ids) {
    const r = R('friends'), a = A(), S = a.data().lad;
    const news = ids.filter(id => a.word(id));
    let all = ((S.ride && S.ride.aboard) || []).filter(id => a.word(id));
    if (news.some(id => all.indexOf(id) < 0)) all = news;
    all = all.slice(0, HS_SEATS);
    if (!all.length) { closeOv(); a.next(); return; }
    const n = all.length;
    let el;
    try {
      el = show(hsScene('🤝 ' + T('Bond Lane').toUpperCase(), n === 1 ? T('1 word aboard') : T('{n} words aboard', { n: n }), all.map(id => ({ t: a.word(id).text, s: news.indexOf(id) >= 0 })), r.col, '', all));
      el.dataset.s = 'showcase'; canHurry(el);
    } catch (e) { closeOv(); a.next(); return; }   // (a scene that cannot be drawn: straight on to the ride)
    sceneGuard('showcase', 30000, () => { closeOv(); if (S.ride && S.ride.kind === 'friends') a.next(); });
    const P = hsParts(el), POP = n > 7 ? 200 : 300, t1 = 700;
    P.chips.forEach((c, j) => later(t1 + j * POP, () => { c.classList.add('kr-hs-popin'); AU.tone(hsNote(j), .32, .04); AU.noise(.1, .01, 'highpass', 5000); }));
    const t2 = t1 + n * POP + 700;
    later(t2, () => { P.hs.classList.add('kr-in'); P.streaks.classList.add('kr-on-in'); hsIn(); hsChime(); });
    const t3 = t2 + 1700, STEP = n > 7 ? 160 : 230;
    P.chips.forEach((c, j) => later(t3 + j * STEP, () => {
      c.classList.remove('kr-hs-popin'); hsHop(c, P.seats[j], true);
      later(400, () => { if (P.seats[j]) P.seats[j].classList.add('kr-lit'); AU.tone(hsNote(j) * 2, .4, .04); });
    }));
    const t4 = t3 + n * STEP + 600;
    later(t4, () => {
      P.board.classList.add('kr-flip');
      later(320, () => { P.board.innerHTML = '<small>' + esc(T('NEXT STOP')) + '</small><b>' + esc(T('Your first word')) + '</b>'; });
      hsDoors(.1);
    });
    later(t4 + 1100, () => { AU.tone(880, .35, .04); AU.tone(1108.7, .35, .025); });   // a short, high horn
    const t5 = t4 + 1500;
    later(t5, () => {
      el.dataset.out = '1'; P.hs.classList.remove('kr-in'); P.hs.classList.add('kr-go'); hsOut();
      later(350, () => { P.gust.classList.add('kr-on'); P.streaks.classList.remove('kr-on-in'); void P.streaks.offsetWidth; P.streaks.classList.add('kr-on-out');
        $$('.kr-np-lamp b', el).forEach((b, q) => setTimeout(() => b.classList.add('kr-dip'), q * 60)); });
    }, true);
    const t6 = t5 + 1300;
    later(t6, () => { P.np.classList.add('kr-np-pan'); AU.noise(.6, .04, 'bandpass', 500, 1800); });
    later(t6 + 650, () => {
      const q = !!HUR; closeOv();
      setTimeout(() => { if (!ov && S.ride && S.ride.kind === 'friends') a.next(); }, fast() ? 60 : q ? 160 : 500);   // (a screen's own timers die with it)
    });
  }

  // ---- 3b · the Blend-in ride (its {g} Line): the circle's words first, one by one as Stranger Express shows its strangers
  // (picture, word, said aloud) but with what each means; then all of them on one screen, and the ride leaves by itself
  function circleIntro(gid) {
    const r = R('circle', gid), a = A();
    const ids = a.blendWords(gid).filter(id => a.word(id));
    if (!ids.length) { closeOv(); a.next(); return; }
    const n = ids.length, gn = T(a.groupName(gid)).split(' · ')[0].replace(/\s+words$/i, '');
    const el = show('<div class="kr-sc-w kr-ci" style="--c:' + r.col + ';--cb:' + r.bg + '">' +
      '<div class="kr-sc-top kr-r">' + r.ic + ' ' + esc(r.first) + '</div><div class="kr-sc-q kr-r" style="animation-delay:.1s">' + esc(T('Meet the {g} words and blend in', { g: gn })) + '</div>' +
      '<div class="kr-sc-stage"></div><div class="kr-dots5">' + '<i></i>'.repeat(n) + '</div>' +
      '<button class="kr-nextb"><i></i><span>' + esc(T('Next ›')) + '</span></button></div>');
    el.dataset.s = 'circleintro';
    let k = -1; const stageEl = $('.kr-sc-stage', el), nb = $('.kr-nextb', el), fill = $('.kr-nextb i', el), lab = $('.kr-nextb span', el);
    const DUR = 3200;
    const showWord = () => {
      k++; clearAll();
      const oldW = $('.kr-wd', stageEl); if (oldW) { oldW.classList.remove('kr-in'); oldW.classList.add('kr-out'); setTimeout(() => oldW.remove(), 320); }
      $$('.kr-dots5 i', el).forEach((d, i) => { d.className = i === k ? 'kr-on' : i < k ? 'kr-dn' : ''; });
      if (k >= n) { done(); return; }
      const id = ids[k], w = a.word(id);
      const d = document.createElement('div'); d.className = 'kr-wd kr-in'; d.style.cssText = 'position:absolute;inset:0;justify-content:center';
      const spk = sp([['#ffd34d', -90, -50], ['#fff', 84, -60], [r.col, -80, 60], ['#ff7fb8', 90, 50], ['#748ffc', 0, -100]]);
      d.innerHTML = '<div class="kr-wn">' + esc(T('WORD {i} OF {n}', { i: k + 1, n: n })) + '</div>' +
        (w.pic ? '<div class="kr-wpic">' + spk + '<span>' + face(id) + '</span></div>' : '<div class="kr-wpic kr-nopic">' + spk + '</div>') +
        '<div class="kr-wword">' + esc(w.text) + '</div><div class="kr-wmean kr-ci-mean">' + esc(w.en) + '</div>';
      setTimeout(() => stageEl.appendChild(d), oldW ? 160 : 0);
      later(oldW ? 160 : 0, () => { const b = 523.25 * Math.pow(2, [0, 2, 4, 7, 9][k % 5] / 12); AU.tone(b, .5, .05); AU.tone(b * 2, .35, .018, 'triangle', .08); AU.noise(.25, .012, 'highpass', 5000, 0, .05); });
      later((oldW ? 160 : 0) + 500, () => a.say(id));
      lab.textContent = k === n - 1 ? T('Got them ›') : T('Next ›');
      fill.style.setProperty('--du', DUR + 'ms'); restartAnim(fill, 'kr-run');
      if (!root.KW_INTRO_HOLD) later(DUR, showWord);   // (tests: KW_INTRO_HOLD keeps a word on for its screenshot)
    };
    const done = () => {
      fill.classList.remove('kr-run');
      const sm = document.createElement('div'); sm.className = 'kr-wd kr-in'; sm.style.cssText = 'position:absolute;inset:0;justify-content:center';
      sm.innerHTML = '<div class="kr-wn">' + esc(T('ALL {n} WORDS', { n: n })) + '</div><div class="kr-ci-all">' + ids.map((id, i) => { const w = a.word(id); return '<span style="animation-delay:' + (.1 + i * .07).toFixed(2) + 's"><em>' + face(id) + '</em><b>' + esc(w.text) + '</b><small>' + esc(w.en) + '</small></span>'; }).join('') + '</div>';
      setTimeout(() => stageEl.appendChild(sm), 160);
      ids.forEach((w, i) => later(200 + i * 80, () => AU.tone(523.25 * Math.pow(2, [0, 4, 7, 12, 16][i % 5] / 12), .3, .035)));
      // (the owner: no "Start the ride") the ride leaves by itself, all the words read; a tap anywhere: at once
      nb.style.visibility = 'hidden';   // (its place stays: nothing moves)
      let gone = false; const go = () => { if (gone) return; gone = true; AU.whoosh(); closeOv(); A().next(); };
      later(500, () => { el.onclick = () => { tap(); go(); }; });   // (not by the tap that brought them)
      if (!root.KW_INTRO_HOLD) later(2600 + n * 160, go);
    };
    nb.onclick = () => { tap(); showWord(); };
    later(450, showWord);
    // a swipe moves between the words too (as on Stranger Express)
    let sx = null, sy = 0;
    stageEl.style.touchAction = 'pan-y';
    stageEl.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
    stageEl.addEventListener('pointerup', e => {
      if (sx === null) return;
      let dx = e.clientX - sx; const dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2 || k < 0 || k >= n) return;
      if (document.documentElement.dir === 'rtl') dx = -dx;
      if (dx < 0) { tap(); showWord(); }
      else if (k > 0) { tap(); k -= 2; showWord(); }
    });
    stageEl.addEventListener('pointercancel', () => { sx = null; });
  }


  // ================================================================ the train bar (under the header, while the cards play)
  let barEl = null, barSig = '', rolled = false, lastRes = 0;
  // The train's line and marker move by transform (the GPU's), not by width and left: the line is drawn at its full length and
  // scaled, so it needs the track's width, kept here by a watcher (never asked of the page while drawing).
  const trackW = { w: 0, f: 0, end: false, el: null };
  const trackRO = window.ResizeObserver ? new ResizeObserver(function (es) { const e = es[es.length - 1]; trackW.w = e.contentRect.width; fillTo(); }) : null;
  function fillTo() {
    const tr = trackW.el; if (!tr || !barEl || !barEl.contains(tr)) return;
    const fill = $('.kr-fill', tr), mk = $('.kr-mk', tr), f = trackW.f, w = trackW.w;
    mk.style.transform = 'translateX(calc((100cqw - 44px) * ' + f.toFixed(4) + '))';
    if (!w) { fill.style.transform = ''; fill.style.width = trackW.end ? 'calc(100% - 8px)' : 'calc((100% - 44px) * ' + f.toFixed(4) + ')'; return; }   // (no watcher, or not laid out yet: as before)
    fill.style.width = '';
    fill.style.transform = 'scaleX(' + (trackW.end ? 1 : Math.max(0, (w - 44) * f / Math.max(1, w - 8))).toFixed(4) + ')';
  }
  // (the owner) Bond Lane: a new friend takes its place on the line, on the stop it was made at, once its picture has glided up
  // there (app.js friendPop → seatTake); no picture came (6 s): it sits down by itself. seatEl: the stop it flies to
  let seatGot = {}, seatOn = {};
  function seatTake(id) { if (seatGot[id]) return; const x = seatEl(id); if (x) x.parentNode.classList.add('kr-land'); seatGot[id] = 1; clearTimeout(seatOn[id]); if (barEl) { barSig = ''; bar(); } }
  function seatEl(id) {
    const S = A() && A().data().lad, r = S && S.ride;
    if (!barEl || !barEl.isConnected || barEl.dataset.k !== 'friends' || !r || r.friends.indexOf(id) < 0) return null;
    return $$('.kr-d>i', barEl)[(r.frAt || {})[id]] || null;
  }
  function bar(off) {
    const s = store(), a = A();
    const S = a && a.data().lad, r = S && S.ride;
    if (!off && on() && s.ride && s.ride.phase === 'go' && s.ride.kind === 'circle' && a.data().group && !(ov && ov.isConnected)) { circleBar(); return; }
    // a ride with no stops of its own (a story, a case, the warm-up): its name and the way out alone
    if (!off && on() && !r && s.ride && s.ride.phase === 'go' && !(ov && ov.isConnected) && (s.ride.kind === 'detective' || s.ride.kind === 'shuttle' || s.ride.kind === 'time' || (s.ride.kind === 'tales' && s.ride.arg !== 'talk'))) {
      if (barEl && barEl.dataset.k === '+' + s.ride.kind) return;
      if (barEl) barEl.remove();
      barEl = document.createElement('div'); barEl.className = 'kr-jb kr-only'; barEl.dataset.k = '+' + s.ride.kind; barEl.style.cssText = '--c:' + CAT[s.ride.kind].col; barEl.innerHTML = wayHTML(); wayOn(barEl); barSig = '';
      const main = document.querySelector('main'); if (main) main.insertBefore(barEl, main.firstChild);
      return;
    }
    if (off || !on() || !r || !s.ride || s.ride.phase !== 'go' || (ov && ov.isConnected)) {
      if (barEl) { barEl.remove(); barEl = null; barSig = ''; }
      return;
    }
    const kind = r.kind, c = CAT[kind], T0 = r.len || (kind === 'friends' ? size(kind).len : 0);
    const line = '<div class="kr-base"></div><div class="kr-fill"></div>' + Array.from({ length: T0 }, function (x, i) { return '<div class="kr-d' + (i < (r.m || 0) ? ' kr-sh-w' : '') + '" style="left:calc(8px + (100% - 44px) * ' + (i / (T0 - 1)).toFixed(4) + ')' + (i < (r.m || 0) ? ';--c:' + c.meet : '') + '"><i></i></div>'; }).join('') + '<div class="kr-mk"></div><div class="kr-flag"><span><em>🏁</em></span></div>';   // the ride's stops, one a card (every ride with a length)
    if (!barEl || barEl.dataset.k !== kind) {
      if (barEl) barEl.remove();
      barEl = document.createElement('div');
      barEl.className = 'kr-jb kr-rideW';
      barEl.dataset.k = kind;
      barEl.style.cssText = '--c:' + c.col + ';--cb:' + c.bg;
      const rr = R(kind, s.ride.arg);
      barEl.innerHTML = wayHTML() + '<div class="kr-jl" hidden><span class="kr-ji">' + c.ic + '</span>' +   // (the owner: the line alone says it; no counts over it)
        '<span class="kr-cnt"><b>0</b> <span>' + esc(T('of {n}', { n: T0 })) + '</span></span><span class="kr-kd">· ' + esc(rr.kd) + '</span>' + '<span class="kr-lft"></span></div>' +
        '<div class="kr-track">' + line + '</div>';
      wayOn(barEl);
      const main = document.querySelector('main');
      if (main) main.insertBefore(barEl, main.firstChild); else document.body.appendChild(barEl);
      rolled = false; lastRes = r.res.length;
      setTimeout(function () { try { hallLoad(r.seen); } catch (e) { /* only pictures */ } }, 4000);
      barSig = '';
      Object.keys(seatOn).forEach(function (k) { clearTimeout(seatOn[k]); }); seatOn = {}; seatGot = {};
      r.friends.forEach(function (id) { seatGot[id] = 1; });   // (there already, a game opened again: seated)
    }
    const sig = [r.n, r.res.length, r.met.length, r.friends.length, !!S.chainOn].join();
    if (sig === barSig) return;
    barSig = sig;
    const W = barEl, res = r.res, n = Math.min(r.n, res.length + 1);
    const just = res.length > lastRes ? res.length - 1 : null;
    lastRes = res.length;
    const stops = function (end) {   // its stops passed (right, or missed), the train at the next one; end: at the flag
      const ds = $$('.kr-d', W), done = Math.min(res.length, T0 + 5);
      ds.forEach((d, i) => { d.classList.remove('kr-done', 'kr-miss', 'kr-just', 'kr-cur'); if (i < done) d.classList.add(res[i] ? 'kr-done' : 'kr-miss'); else if (i === done) d.classList.add('kr-cur'); if (i === just) d.classList.add('kr-just'); });
      const f = Math.min(done, T0 - 1) / (T0 - 1);
      const tk = $('.kr-track', W);
      if (trackW.el !== tk) { if (trackRO) { trackRO.disconnect(); trackRO.observe(tk); } trackW.el = tk; trackW.w = 0; }
      trackW.f = end ? 1 : f; trackW.end = end || done >= T0; fillTo();
      $('.kr-mk', W).classList.toggle('kr-gone', end || done >= T0);
      return done;
    };
    if (kind === 'friends') {   // its first stops green (words met), from its other half on purple; each friend made on the stop it was made at
      W.classList.toggle('kr-bondW', !(r.half === 1));
      if (r.half === 1) W.style.setProperty('--c', c.meet); else W.style.setProperty('--c', c.col);
      const ds = $$('.kr-d', W);
      r.friends.forEach(function (id) {
        if (!seatGot[id]) { if (!seatOn[id]) seatOn[id] = setTimeout(function () { seatTake(id); }, 6000); return; }
        const d = ds[(r.frAt || {})[id]]; if (d && !d.classList.contains('kr-fr')) { d.classList.add('kr-fr'); d.insertAdjacentHTML('beforeend', '<b>' + face(id) + '</b>'); }
      });
    }
    const done = stops(false);
    const cb = $('.kr-cnt b, .kr-cnt2 b', W); if (cb) { cb.textContent = Math.min(done, T0); if (just != null && just < T0) restartAnim(cb, 'kr-bump'); }
    const roll = a.L.rideRoll(S), left = T0 - done, lf = $('.kr-lft', W), fl = $('.kr-flag', W);
    lf.classList.toggle('kr-roll', roll); fl.classList.toggle('kr-roll', roll);
    lf.textContent = roll ? T('on a roll ⚡') + (done > T0 ? ' +' + (done - T0) : '') : left <= 0 ? T('arrived') : left <= 5 ? T('{n} to the flag', { n: left }) : T('{n} to go', { n: left });
    lf.classList.toggle('kr-near', !roll && left > 0 && left <= 5);
    $('em', fl).textContent = roll ? '⚡' : '🏁';
    fl.classList.toggle('kr-near', left > 0 && left <= 3);
    if (roll && !rolled) { rolled = true; AU.chord([783.99, 987.77, 1174.66, 1567.98], .5, .035, .05); }
    if (just != null && just < T0 + 5) {
      if (res[just]) { burst(Math.min(just, T0 - 1), just < (r.m || 0) ? c.meet : c.col); const fq = 392 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23, 24, 26, 28, 29, 31, 33][Math.min(just, 19)] / 12); AU.tone(fq, .35, .06); AU.tone(fq * 1.5, .4, .03, 'sine', .06); }
      else AU.tone(293.66, .35, .035, 'triangle');
    }
  }
  // the Blend-in ride: the train line of 10 stations (no percentage bar: app.js hides its own on this ride), passed as its round
  // gets done (app.js groupP: 0..1, never going back): station floor(p × 10); the 10th, the flag, when the round is done (the
  // round's end is the ride's arrival: gate())
  const CB = 10; let cbShown = -1;
  function circleBar() {
    const a = A(), c = CAT.circle;
    if (!barEl || barEl.dataset.k !== 'circle') {
      if (barEl) barEl.remove();
      barEl = document.createElement('div');
      barEl.className = 'kr-jb kr-rideW';
      barEl.dataset.k = 'circle';
      barEl.style.cssText = '--c:' + c.col + ';--cb:' + c.bg;
      let dots = ''; for (let i = 0; i < CB; i++) dots += '<div class="kr-d" style="left:calc(8px + (100% - 44px) * ' + (i / (CB - 1)).toFixed(4) + ')"><i></i></div>';
      barEl.innerHTML = wayHTML() + '<div class="kr-jl" hidden><span class="kr-ji">' + c.ic + '</span><span class="kr-lft"></span></div>' +
        '<div class="kr-track"><div class="kr-base"></div><div class="kr-fill"></div>' + dots + '<div class="kr-mk"></div><div class="kr-flag"><span><em>🏁</em></span></div></div>';
      const main = document.querySelector('main');
      if (main) main.insertBefore(barEl, main.firstChild); else document.body.appendChild(barEl);
      wayOn(barEl); barSig = ''; cbShown = -1;
    }
    const p = a.groupP ? a.groupP() : 0, st = a.data().group ? Math.min(CB - 1, Math.floor(p * CB + 1e-9)) : CB;
    const sig = 'c' + st;
    if (sig === barSig) return;
    barSig = sig;
    const W = barEl, just = cbShown >= 0 && st > cbShown;
    $$('.kr-d', W).forEach((d, i) => { d.classList.remove('kr-done', 'kr-miss', 'kr-just', 'kr-cur'); if (i < st) d.classList.add('kr-done'); else if (i === st) d.classList.add('kr-cur'); if (just && i === st - 1) d.classList.add('kr-just'); });
    const tk = $('.kr-track', W);
    if (trackW.el !== tk) { if (trackRO) { trackRO.disconnect(); trackRO.observe(tk); } trackW.el = tk; trackW.w = 0; }
    trackW.f = Math.min(st, CB - 1) / (CB - 1); trackW.end = st >= CB; fillTo();
    $('.kr-mk', W).classList.toggle('kr-gone', st >= CB);
    $('.kr-flag', W).classList.toggle('kr-near', st > 0 && st >= CB - 3 && st < CB);
    if (just) { burst(st - 1, c.col, CB); const fq = 392 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][Math.min(st - 1, 9)] / 12); AU.tone(fq, .35, .06); AU.tone(fq * 1.5, .4, .03, 'sine', .06); }
    cbShown = st;
  }
  root.kwCircleBar = function () { return barEl && barEl.dataset.k === 'circle' ? { st: cbShown, dots: $$('.kr-d', barEl).length, done: $$('.kr-d.kr-done', barEl).length } : null; };   // for tests
  function burst(i, col, n) {
    const T0 = n || (A().data().lad.ride || {}).len || 20, x = 'calc(8px + (100% - 44px) * ' + (i / (T0 - 1)).toFixed(4) + ')';
    const b = document.createElement('div'); b.className = 'kr-burst'; b.style.left = x;
    b.innerHTML = '<u></u>' + [[0, -20, col], [15, -14, '#ffd34d'], [20, 0, '#fff'], [15, 14, col], [0, 20, '#ffd34d'], [-15, 14, '#fff'], [-20, 0, col], [-15, -14, '#ffd34d']].map(([x2, y, c]) => '<b style="--x:' + x2 + 'px;--y:' + y + 'px;background:' + c + '"></b>').join('');
    const p = document.createElement('span'); p.className = 'kr-plus1'; p.style.left = x; p.innerHTML = '<b>+1</b>';
    const tr = $('.kr-track', barEl); if (!tr) return; tr.appendChild(b); tr.appendChild(p); setTimeout(() => { b.remove(); p.remove(); }, 1000);
  }
  // a pop over the cards, flying to where it counts (pointer-events none: the card under it goes on)
  function popLayer() { const p = document.createElement('div'); p.className = 'kr-pop'; document.body.appendChild(p); return p; }
  function aim(node, target, dy) {
    const tg = target && target.getBoundingClientRect();
    if (!tg) return;
    node.style.setProperty('--fx', (tg.left + tg.width / 2 - innerWidth / 2) + 'px');
    node.style.setProperty('--fy', (tg.top + tg.height / 2 - dy) + 'px');
  }
  // a new friend on the ride: the gentle pop that flies into FRIENDS (feat/look may bring its own: KW_FRIEND_POP)
  function friendPop(id, instant) {
    if (root.KW_FRIEND_POP) { root.KW_FRIEND_POP({ id: id, instant: instant }); return; }
    const w = A().word(id); if (!w) return;
    const lay = popLayer(), bd = document.createElement('div'); bd.className = 'kr-nfbd';
    const nf = document.createElement('div'); nf.className = 'kr-nf';
    aim(nf, document.querySelector('header .s-friends, header .stat-friends, #stats'), 204);
    nf.innerHTML = '<div class="kr-md">' + face(id) + sp([['#ffd34d', -64, -40], ['#9775fa', 66, -34], ['#3cc8b6', -58, 46], ['#ff7fb8', 60, 44], ['#fff', 0, -70]]) + '</div><div class="kr-tg">' + esc(instant ? T('⚡ Instant friend!') : T('🤝 New friend!')) + '</div><div class="kr-wd2">' + esc(w.text) + '</div>';
    lay.appendChild(bd); lay.appendChild(nf);
    [523.25, 659.25, 783.99, 1046.5].forEach((h, i) => AU.tone(h, .45, .055, 'sine', i * .06)); AU.tone(2093, .5, .02, 'triangle', .26);
    setTimeout(() => { nf.classList.add('kr-out'); bd.classList.add('kr-out'); AU.tone(1318.5, .25, .03); }, fast() ? 450 : 1050);
    setTimeout(() => { lay.remove(); AU.tone(1567.98, .4, .04); AU.tone(2093, .3, .02, 'sine', .05); }, fast() ? 650 : 1540);
  }

  // ---- arrival: the flash over the cards, then the destination (its steps one by one, each a turn of app.js next())
  function arrive() {
    const s = store(), a = A(), S = a.data().lad, r = s.ride;
    const lr = S.ride ? a.L.rideEnd(S) : null;
    const k = r.kind, c = CAT[k];
    const sum = { kind: k, arg: r.arg, at: r.at, st: r.st, end: Date.now() };
    if (r.st && k !== 'friends' && root.KW_PATHV && root.KW_PATHV.said) root.KW_PATHV.said(r.st, k);   // [path] the station's step ridden to its end
    if (lr) { sum.met = lr.met; sum.friends = lr.friends; sum.seen = (lr.seen || []).length; sum.n = lr.n; sum.res = lr.res.filter(Boolean).length; sum.extra = 0; sum.len = lr.len; sum.goal = lr.goal; sum.called = !!lr.called; sum.click = lr.click || 0; sum.talk = lr.talk || 0; sum.tf = lr.tf || 0; sum.tl = lr.tl || null; sum.answered = !!r.answered; }
    if (k === 'circle') {   // its words met on this ride (not met before it), and its cards
      sum.homes = a.blendWords(r.arg).slice(0, 5);
      Object.assign(sum, LOGIC.circleSum(a.blendWords(r.arg), S, r));
    }
    if (k === 'shuttle') sum.warm = (a.data().warm && a.data().warm.ids || []).length;
    if (k === 'detective') sum.cases = r.won || 0;
    if (k === 'market') sum.items = (root.KW_GAME_LAST && root.KW_GAME_LAST.key === 'shop' && root.KW_GAME_LAST.items) || 0;
    if (k === 'swipe') { const g = root.KW_GAME_LAST && root.KW_GAME_LAST.key === 'lazy' ? root.KW_GAME_LAST : null; sum.right = g ? g.right : 0; sum.swipes = g && g.swipes ? g.swipes : 10; }
    if (k === 'tales' && r.arg !== 'talk' && a.storyMet) sum.met = a.storyMet();   // a story: the words it brought in as met (app.js storyRead)
    if (!sum.friends) sum.friends = s.held.map(function (o) { return o.id; });
    sum.circ = root.KW_CIRCLE ? root.KW_CIRCLE() : null;
    sum.ob = LOGIC.obNext(s) === k;   // one of a new game's first (shorter) rides
    sum.obi = sum.ob ? LOGIC.ONBOARD.indexOf(k) : -1;
    if (k === 'time' && r.arg && root.KW_PATHV && root.KW_PATHV.rode) root.KW_PATHV.rode(r.arg);   // (the Verbs tab: this tense of the verb lit)
    if (k === 'friends' && lr && isMem(r.arg) && root.KW_PATHV) root.KW_PATHV.mem.ridden(r.arg.slice(4));
    if (k === 'friends' && lr && r.arg === 'cls' && root.KW_PATHV) { root.KW_PATHV.clsMark((s.clsRide || {}).key, 'w'); delete s.clsRide; }
    else if (k === 'friends' && lr && !isMix(r.arg) && root.KW_PATHV && root.KW_PATHV.bonded && root.KW_PATHV.here && root.KW_PATHV.here()) root.KW_PATHV.bonded(r.st, true);   // [path] (the owner) one Bond Lane a station
    LOGIC.took(s, k, r.arg);
    if (sum.ob) { obFix(s); sum.tut = !LOGIC.obNext(s); s.tutDone = (s.tutDone || 0) + 1; if (!sum.tut) s.tutStep = 1; else s.tutN = s.tutDone; }   // (the owner) the tutorial's progress: a step's reward on the tickets (tutStep)   // (the owner) the tutorial's last ride: its celebration after it (afterRide)
    s.rot = (s.rot || 0) + 1;   // Today's special: the next in turn
    session++;
    r.phase = 'arrived'; r.sum = sum;
    const rw = (lr ? (lr.aboard || []).concat(lr.seen || []) : null) || [];
    sum.words = rw.filter((id, i) => rw.indexOf(id) === i && a.word(id)).slice(0, HS_SEATS);   // who sits in its train (dest)
    keep(); a.save();
    bar(true);
    a.blank();
    destStep();
  }
  let partyWait = false;
  function destStep() {
    const s = store(), a = A(), r = s.ride;
    if (partyWait) { a.blank(); return true; }   // the friend cards still on: the card under them waits (a next() meanwhile changes nothing)
    if (s.held.length) { s.held.splice(0).forEach(function (o) { if (o && o.id && a.blendOffer) a.blendOffer(o.id); }); keep(); }   // (each new friend's circle may open its Blend-in ride, as its card used to on closing)   // the owner's call: no friend cards at the end of a ride (the destination lists the friends made; a circle closed still gets its screen)
    if (!r.unl) { r.unl = unlockCheck(); keep(); }
    if (r.sum && r.sum.ob) obFix(s);
    dest(r.sum, r.unl);
    return true;
  }

  // ---- 6 · the ride's end (the owner: made anew, less details, more satisfaction, more flow): one shot at the station, about
  // six seconds, nothing to read but one line. The train shoots in, its doors open, the ride's words get off as their faces;
  // the ones it was all about (new friends; words met) come last, each with a gold ring and a note higher than the one before,
  // and the station's sign counts them: 1, 2, 3 new friends. All jump, confetti, the train shoots off, and the journey goes on
  // by itself. No ticket, date, minutes, bag or tiles. A tap goes on at once.
  // endLine: what the sign counts: { n, t(v): its words, hi: the faces it is about }
  function endLine(sum) {
    const a = A(), k = sum.kind, ids = l => (l || []).filter((x, i, m) => a.word(x) && m.indexOf(x) === i), fr = ids(sum.friends), met = ids(sum.met);
    const of = (n, one, many, hi) => ({ n: n || 0, t: v => v === 1 ? one : many, hi: hi || [] });
    if (k === 'circle') { const h = ids(sum.homes); return of(h.length, T('feel at home'), T('feel at home'), h); }
    if (k === 'friends' && met.length && fr.length) {   // (the owner) Bond Lane's end: the words met, and how many became friends
      const L = of(fr.length, '', '', fr), w = met.length + ' ' + (met.length === 1 ? T('word met') : T('words met'));
      L.head = w; L.t = v => (v === 1 ? T('new friend') : T('new friends')); L.met = met.filter(x => fr.indexOf(x) < 0); return L;
    }
    if (fr.length) return of(fr.length, T('new friend'), T('new friends'), fr);
    if (k === 'friends' && met.length) return of(met.length, T('word met'), T('words met'), met);
    if (k === 'friends') return of(sum.n || sum.seen, T('moment together'), T('moments together'));
    if (k === 'mystery') return of(sum.talk, T('sentences and questions'), T('sentences and questions'));
    if (k === 'time') return of(sum.tf, T('tense form right'), T('tense forms right'));
    if (k === 'shuttle') return of(sum.warm, T('word warmed up'), T('words warmed up'));
    if (k === 'swipe') return of(sum.right, T('match'), T('matches'));
    if (k === 'market') return of(sum.items, T('item served'), T('items served'));
    if (k === 'detective') return of(sum.cases, T('case cracked'), T('cases cracked'));
    if (met.length) return of(met.length, T('word met'), T('words met'), met);
    if (sum.arg === 'talk') return of(1, T('talk done'), T('talk done'));
    return of(1, T('story read'), T('story read'));
  }
  function dest(sum, unl) {
    const s = store(), a = A(), id = sum.kind, rr = R(id, sum.arg), ob = !!sum.ob;
    if (id === 'swipe') { const g = root.KW_GAME_LAST && root.KW_GAME_LAST.key === 'lazy' ? root.KW_GAME_LAST : null; if (g && g.right > (sum.right || 0)) { sum.right = g.right; keep(); } }   // (the ride can arrive before the game has told its numbers)
    // (the owner) Speed Dating brings more words: not offered while more than 20 words in play are not friends yet
    const notFr = function () { try { const S = A().data().lad, L = root.KW_LADDER; return Object.keys(S.words).filter(function (w) { return S.words[w].from !== 'known' && !L.isFriend(S, w); }).length; } catch (e) { return 0; } };
    if (!ob && LOGIC.obNext(s) === 'swipe' && !swipeCan()) s.ob++;
    const cn = ob || (root.KW_PATHV && root.KW_PATHV.here && root.KW_PATHV.here()) ? [] : LOGIC.connections(unl, id, function (k) { return avail(k) && (k !== 'swipe' || notFr() <= LOGIC.SWIPE_MAX); }, s);
    const obc = !!LOGIC.obNext(s);   // a new game's first rides: the connection glows after 5 s   // the lines that opened on this ride (and Bond Lane after Stranger Express): offered before the picker
    let onward = false;
    const goOn = () => {
      if (onward) return; onward = true;
      if (ov) ov.classList.remove('kr-see');
      s.ride = null; keep(); a.renderStats(); afterRide(sum, function () { if (cn.length) connect(cn, obc); else pickNext(); });
    };
    root.kwDestGo = goOn;   // for tests: on at once
    if (!SCENES) { goOn(); return; }   // (the passport counts it all up itself)
    const L0 = endLine(sum), hi = L0.hi.slice(0, HS_SEATS), rest = (L0.met || sum.words || []).filter(w => a.word(w) && hi.indexOf(w) < 0).slice(0, hi.length > 5 ? 0 : hi.length ? 5 : HS_SEATS);   // (two rows at most: the others behind, the ones it was about in front, bigger)
    const who = rest.concat(hi), n = who.length;
    // a ticket that opened and has no connection screen of its own to say so: one gold line on the platform
    const U = ob ? [] : (unl || []).filter(k => cn.indexOf(k) < 0).slice(0, 2).map(function (k) { const x = R(k, (s.unlocked[k] || {}).arg); return x.ic + ' ' + T('NEW RIDE') + ' · ' + (k === 'circle' ? T('{g} Line', { g: T(a.groupName(s.unlocked.circle.arg)).split(' · ')[0] }) : k === 'time' ? T('{v} through time', { v: a.partName(s.unlocked.time.arg) }) : x.name); });
    let el;
    try {
      el = show(hsScene(rr.ic + ' ' + String(rr.name || '').toUpperCase(), T('Arrived'), who.map(w => ({ t: a.word(w).text })), rr.col, 'kr-up kr-end' + (n > 5 || rest.length && hi.length ? ' kr-end-low' : ''), sum.words)
        .replace(/<div class="kr-hs-chips">[\s\S]*$/, '') + '<div class="kr-end-rows">' + [rest, hi].map((l, q) => l.length ? '<div class="kr-end-row' + (l.length > 5 || !q && hi.length ? ' kr-end-n' : '') + '">' + l.map(w => '<div class="kr-end-w' + (q ? ' kr-end-hi' : '') + '"><span class="kr-end-f">' + face(w) + '</span><small dir="auto">' + esc(a.word(w).text) + '</small></div>').join('') + '</div>' : '').join('') + '</div>' +
        (U.length ? '<div class="kr-end-new">' + U.map(u => '<span>🎟️ ' + esc(u) + '</span>').join('') + '</div>' : '') + '</div>');
    } catch (e) { goOn(); return; }   // (a scene that cannot be drawn: straight on)
    el.dataset.s = 'dest'; el.classList.add('kr-end-scr');
    if (ov) { ov.classList.add('kr-see'); setTimeout(() => { if (ov) ov.classList.remove('kr-see'); }, 700); }   // (it rises over the ride's last card)
    const sgn = v => (L0.head ? esc(L0.head) + ' · ' : '') + '<span class="kr-end-c">' + v + '</span> ' + esc(L0.t(v));   // the sign's line
    const still = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches), P = hsParts(el), W = $$('.kr-end-w', el), big = $('b', P.board);
    const fit = () => { big.style.fontSize = ''; const o = big.scrollWidth / Math.max(1, big.clientWidth - 6); if (o > 1) big.style.fontSize = Math.max(13, Math.floor(parseFloat(getComputedStyle(big).fontSize) / o)) + 'px'; };   // (a long line, or two big numbers: always inside the sign)
    P.sign.classList.add('kr-later');
    P.seats.slice(0, n).forEach(x => x.classList.add('kr-lit', 'kr-still'));
    if (root.KW_RIDES_FAST) { later(300, goOn); return; }   // (tests)
    if (still) {   // (less motion asked for: the same end, already there, seen for 2.5 s)
      P.sign.classList.remove('kr-later'); P.hs.classList.add('kr-in'); W.forEach((w, i) => { w.style.opacity = '1'; if (i >= rest.length) w.classList.add('kr-on'); });
      if (L0.n) { big.innerHTML = sgn(L0.n); fit(); }
      P.np.classList.add('kr-end-win'); if (U.length) $('.kr-end-new', el).classList.add('kr-on');
      el.addEventListener('click', goOn); setTimeout(() => { if (el.isConnected) goOn(); }, 2500); return;
    }
    canHurry(el);
    let shown = -1;
    const count = v => {   // the sign turns over to the count, then each one bumps it
      if (v === shown || v < 1) return;
      const put = () => { big.innerHTML = sgn(shown); fit(); };
      if (shown < 0) { restartAnim(P.board, 'kr-flip'); later(330, put); shown = v; } else { shown = v; put(); restartAnim(P.board, 'kr-end-bump'); }
    };
    later(400, () => { P.hs.classList.add('kr-in'); P.streaks.classList.add('kr-on-in'); hsIn(); });
    later(1300, () => { P.sign.classList.remove('kr-later'); hsChime(); });
    later(1750, () => hsDoors(0));
    let t = 2050;
    const S1 = rest.length > 5 ? 105 : 150, S2 = hi.length > 5 ? 190 : 330;
    who.forEach((w, j) => {
      const h = j >= rest.length, q = j - rest.length;
      later(t, () => {
        hsHop(W[j], P.seats[j], false); P.seats[j].classList.remove('kr-lit', 'kr-still');
        if (!h) AU.tone(hsNote(j), .22, .028, 'sine', .3);
      });
      const v = hi.length === L0.n ? q + 1 : Math.round(L0.n * (q + 1) / hi.length);
      if (h && !q) later(t + 90, () => count(v));   // (the sign turns over as the first one lands)
      if (h) later(t + 400, () => {   // it lands: its ring, its note, the sign
        W[j].classList.add('kr-on'); count(v);
        const f = 523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][q % 10] / 12);
        AU.tone(f, .6, .06); AU.tone(f * 2, .4, .025, 'triangle', .02); AU.tone(f * 3, .25, .008, 'sine', .04);
      });
      t += h ? S2 : S1;
    });
    if (!hi.length && L0.n) {   // nobody to point at (a market, a warm-up): the sign counts by itself
      const st = Math.min(10, L0.n), g = 80;
      for (let i = 1; i <= st; i++) later(t + 150 + i * g, () => { count(Math.round(L0.n * i / st)); AU.tone(523.25 * Math.pow(2, i / 12), .18, .035); });
      t += 150 + st * g;
    }
    // all together: a jump, confetti, the sign gold, the chord
    const tc = t + 420;
    later(tc, () => {
      el.dataset.out = '1'; P.np.classList.add('kr-end-win');
      W.forEach((w, i) => { w.style.setProperty('--i', i); });
      const CC = ['#ffd34d', rr.col, '#ff7fb8', '#748ffc', '#fff', '#ffa94d'], r = (i, m) => ((Math.sin(i * 12.9898 + m * 78.233) * 43758.5453) % 1 + 1) % 1;
      P.np.insertAdjacentHTML('beforeend', Array.from({ length: 36 }, (_, i) => { const L = i % 2, p = 40 + r(i, 1) * 200; return '<i class="kr-end-cf" style="' + (L ? 'left' : 'right') + ':-8px;background:' + CC[i % CC.length] + ';--dx:' + Math.round(L ? p : -p) + 'px;--up:' + Math.round(-120 - r(i, 2) * 240) + 'px;--rt:' + Math.round(360 + r(i, 3) * 720) + 'deg;animation-delay:' + (r(i, 4) * .18).toFixed(2) + 's' + (i % 3 ? '' : ';border-radius:50%') + '"></i>'; }).join(''));
      [130.81, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((h, i) => AU.tone(h, i ? .9 : 1.1, i ? .045 : .07, i ? 'sine' : 'triangle', Math.max(0, i - 1) * .06));
      AU.noise(.35, .035, 'highpass', 3000, 7000);
    }, true);
    if (U.length) later(tc + 350, () => { $('.kr-end-new', el).classList.add('kr-on'); AU.tone(1174.66, .5, .04, 'sine', .08); AU.tone(1567.98, .5, .03, 'sine', .18); });
    // and the train is off: the next scene comes in behind it
    const te = tc + (U.length ? 2100 : 1250);
    later(te, () => { P.hs.classList.remove('kr-in'); void P.hs.offsetWidth; P.hs.classList.add('kr-go'); P.streaks.classList.remove('kr-on-in'); P.streaks.classList.add('kr-on-out'); P.gust.classList.add('kr-on'); hsOut(); });
    later(te + 800, goOn);
    livePouch = { el: el, set: v => { if (v > L0.n) { L0.n = v; if (shown > 0) count(v); } } };   // (Speed Dating: its numbers may come after this screen has begun, gameNums)
    sceneGuard('dest', te + 6000, goOn);
  }

  // ---- 6a · (the owner) the day's goal. The first day: the tutorial (its last ride over: always celebrated, with the friends
  // it brought, however many); from the next day: 30 words a day, met or made a friend (a day starts at 4 a.m., app.js KW_DAY). Its own scene
  // right after the ride's end (never during a ride), once a day; then the journey goes on by itself.
  function dayNow() { return root.KW_DAY ? root.KW_DAY() : null; }
  function goalOn() { const s = store(), D = dayNow(); return !!D && (s.ob == null || (!!s.tutK && s.tutK !== D.k)); }
  // [path] (the owner) the station on the tickets page: a plain row under the heading (not a ticket), its piece of the line,
  // its line, its name and its friends as 6 small dots; a tap on it opens the map (pathmap.js)
  // the ride of the station's own step: Small Talk with its sentences only, its own story (go: r.st)
  function stationRide(r, at) {   // at: another station (ridden again from the map)
    const P = root.KW_PATHV, h = at || (P && P.here && P.here());
    if (!h || !r) return r;
    if (r.kind !== 'mystery' && r.kind !== 'tales') return r;
    if (r.kind === 'tales' && talkAt(h.id)) Object.assign(r, R('tales', 'talk'));
    r.st = h.id;
    if (r.kind === 'mystery') { const L = root.KW_LINES && root.KW_LINES[CO.id]; let n = L ? L.S.concat(L.Q).filter(function (x) { return x[x.length - 2] === h.id; }).length : 0; const f = firstRide('mystery') ? size('mystery').len : 0; if (f && f < n) n = f; if (n) { r.len = n; r.call = false; r.stub = [n, T('sentences')]; r.goal = r.short = T('{n} sentences', { n: n }); } }
    return r;
  }
  function talkAt(id) { const P = root.KW_PATHV; return !!(P && P.talk && P.talk(id)); }
  // the ride of the station's next step (the map's purple stop; the tutorial's rides). null: no path, or its end
  function stationCard(s) {
    const P = root.KW_PATHV, V = P && P.steps && P.view(), st = V && V.st[V.at];
    if (!st) return null;
    const l = P.steps().filter(function (q) { return q.k !== 'match'; }), x = l.filter(function (q) { return !q.done; })[0] || l[l.length - 1];   // (Match is no ride: mapPick)
    if (!x) return null;
    let k = x.ride || x.k; const u = s.unlocked;
    if (!u[k]) u[k] = { at: 0 };
    if (k === 'mystery' && !has(FEATURE[k])) k = 'friends';   // (what cannot be ridden now: on with the words)
    return { r: stationRide(R(k, k === 'mystery' || k === 'tales' || k === 'friends' ? undefined : u[k].arg)) };
  }
  function afterRide(sum, go) {
    const s = store(), D = dayNow(), P0 = root.KW_PATHV;
    // (the owner: Build) the sentences done: the station's talk, or its story, follows by itself, the same step
    if (sum && sum.st && sum.kind === 'mystery' && P0 && P0.view()) {
      const i = P0.view().st.findIndex(function (x) { return x.id === sum.st; }), b = i < 0 ? null : P0.steps(i).filter(function (x) { return x.k === 'mystery'; })[0];
      if (b && b.ride === 'tales') { if (!s.unlocked.tales) s.unlocked.tales = { at: 0 }; keep(); leg(stationRide(R('tales'), { id: sum.st })); return; }
    }
    if (sum && sum.tut && !s.tutK) { s.tutK = D ? D.k : '-'; s.goalK = s.tutK; s.tutNote = 1; if (s.obP) s.tutMv = 1; keep();   // (the owner) the tutorial's end: its own screen first, with two buttons; then [path] its station's big finish and the next stop (pick)
      go(); return;
    }
    // [path] (the owner) the station passed: its own scene (the map: the next stop), then the day's goal, its own scene too
    if (!(sum && sum.ob) && root.KW_PATHV && root.KW_PATHMAP) { const mv = root.KW_PATHV.advance(); if (mv && SCENES && root.KW_PATHMAP.next(mv, () => goalStep(D, go))) return; }
    goalStep(D, go);
  }
  function goalStep(D, go) {
    const s = store();
    if (D && goalOn() && s.goalK !== D.k && D.n >= D.goal) { s.goalK = D.k; keep(); goalScene(false, D, go); return; }
    go();
  }
  function goalScene(tut, D, go) {   // tut: the tutorial over (the owner: it too ends with the two buttons, never a note over the tickets that a tap falls through)
    const hr = root.KW_PATHV && root.KW_PATHV.here ? root.KW_PATHV.here() : null, pathG = !!D && D.goal === 30;   // (the goal of a course with stations)
    const a = A(), fr = D ? D.friends.filter(function (id) { return a.word(id); }) : [], n = fr.length;
    const met = D ? D.met.filter(function (id) { return a.word(id) && fr.indexOf(id) < 0; }) : [];
    const all = fr.concat(met), MAXC = tut ? 8 : 12, more = all.length > MAXC ? all.length - MAXC + 1 : 0, shown = more ? all.slice(0, MAXC - 1) : all;
    const h = (tut || pathG) && !n && met.length ? (met.length === 1 ? T('1 word met today') : T('{n} words met today', { n: met.length })) : tut ? (n === 1 ? T('Your first day: 1 new friend') : T('Your first day: {n} new friends', { n: n })) : (n === 1 ? T('1 new friend today') : T('{n} new friends today', { n: n }));
    // (the owner) the day's words as on the words' page: each in its circle, both languages under it, friends gold and first, met purple; a tap says it
    const t0 = 1.3, lang = { de: 'de', he: 'he', es: 'es' }[CO.id] || '', circle = function (id, i, d) { return root.KW_PASSPORT.wordBtn(Object.assign(a.tile(id), { s: fr.indexOf(id) >= 0 ? 'f' : 'm' }), lang, ' gl', face(id)).replace('<button ', '<button style="--d:' + d.toFixed(2) + 's" '); };
    const grid = shown.map(function (id, i) { return circle(id, i, t0 + i * .09); }).join('') +
      (more ? '<button type="button" class="pp-wd gl kr-gl-all" style="--d:' + (t0 + shown.length * .09).toFixed(2) + 's"><i>+' + more + '</i><b>' + esc(T('more')) + '</b></button>' : '');
    const tEnd = t0 + Math.min(12, all.length) * .09 + .3;
    const el = show('<div class="kr-gl">' +
      '<div class="kr-gl-stamp"><span>' + esc(tut ? T('TUTORIAL COMPLETE') : T('TODAY’S GOAL')) + ' ✓</span></div>' +
      (tut ? '' : '<div class="kr-tw-tp kr-gl-g3"><div class="kr-tp kr-tp-o" aria-hidden="true">' + Array.from({ length: 6 }, (x, i) => '<i class="on new" style="--d:' + (.9 + i * .14).toFixed(2) + 's"><b>✓</b></i>').join('') + '</div><div class="kr-tp-n">' + esc(T(pathG ? '{a} of {b} words' : '{a} of {b} new friends', { a: D.goal, b: D.goal })) + '</div></div>') +
      '<div class="kr-gl-h kr-r" style="animation-delay:.75s">' + esc(h) + '</div>' +
      (all.length && n ? '<div class="kr-gl-lab kr-r" style="animation-delay:' + (t0 - .15).toFixed(2) + 's">' + esc(all.length === 1 ? T('1 word met today') : T('{n} words met today', { n: all.length })) + '</div>' : '') + (all.length ? '<div class="pp-wg kr-gl-wg' + (all.length < 4 ? ' few' : '') + '" style="--n:' + Math.min(4, all.length) + '">' + grid + '</div>' : '') +
      '<div class="kr-gl-sp"></div>' +
      (tut && store().tutMv ? '<div class="kr-gl-y kr-r" style="animation-delay:' + tEnd.toFixed(2) + 's">🎁 ' + esc(T('A reward is waiting in your passport.')) + '</div>' : '<div class="kr-gl-y kr-r" style="animation-delay:' + tEnd.toFixed(2) + 's">' + esc(!tut ? T(pathG ? '30 words a day is about one lesson a day.' : '6 friends a day is about 2,000 words a year.') : hr ? T('Next lesson: {g}', { g: hr.goal }) : T('Every journey is open now.')) + '</div>') +
      '<div class="kr-gl-end kr-r" style="animation-delay:' + (tEnd + .35).toFixed(2) + 's">' + esc(tut ? T(pathG ? 'From tomorrow: 30 words a day.' : 'From tomorrow, your daily goal: 6 new friends a day.') : T('Your words will be waiting.')) + '</div>' +
      '<div class="kr-gl-bt kr-r' + (tut && store().tutMv ? ' kr-gl-gift' : '') + '" style="animation-delay:' + (tEnd + .7).toFixed(2) + 's"><button type="button" class="kr-gl-day">🌙 ' + esc(T('Call it a day')) + '</button><button type="button" class="kr-gl-more">' + (tut && store().tutMv ? '🎁 ' + esc(T('Get my reward')) : '🚂 ' + esc(T('Keep exploring'))) + '</button></div>' +
      '</div>');
    el.dataset.s = 'goal';
    later(250, function () { AU.noise(.2, .03, 'bandpass', 3200, 900); });
    later(520, function () { AU.tone(110, .22, .12, 'triangle'); AU.noise(.09, .08, 'lowpass', 700, 180); [783.99, 987.77, 1174.66, 1567.98].forEach(function (hz, i) { AU.tone(hz, .7, .04, 'sine', .05 + i * .08); }); });
    fr.slice(0, 8).forEach(function (id, i) { later(t0 * 1000 + 60 + i * 90, function () { AU.tone(i % 2 ? 1174.66 : 987.77, .4, .045); }); });
    const wg = el.querySelector('.kr-gl-wg');
    if (wg) wg.onclick = function (e) {
      const b = e.target.closest('.pp-wd'); if (!b) return;
      if (b.classList.contains('kr-gl-all')) { b.remove(); wg.insertAdjacentHTML('beforeend', all.slice(shown.length).map(function (id, i) { return circle(id, i, Math.min(1.2, i * .05)); }).join('')); AU.tone(587.33, .2, .04, 'sine'); return; }
      const c = b.firstChild; c.classList.remove('pp-hit'); void c.offsetWidth; c.classList.add('pp-hit'); a.sayIt(b.dataset.id);
    };
    let gone = false;
    const seen = function () { if (tut) { const s = store(); s.tutNote = 0; keep(); } };
    const on = function () { if (gone || !el.isConnected) return; gone = true; seen(); AU.noise(.4, .04, 'bandpass', 400, 2400); go(); };
    root.kwGoalGo = on;   // for tests
    // (the owner) the day's goal: the player's choice, two buttons (an exception to "no buttons"): call it a day (gold: the
    // night scene, see you tomorrow) or keep exploring (purple: the tickets)
    el.querySelector('button.kr-gl-more').onclick = on;
    el.querySelector('.kr-gl-day').onclick = function () { if (gone) return; gone = true; seen(); AU.tone(659.25, .5, .04, 'sine'); AU.tone(523.25, .7, .035, 'sine', .15); night(); };
  }
  root.kwGoalScene = function (tut) { goalScene(!!tut, dayNow(), pickNext); };   // for tests

  // ---- 6b · a connection: a line that opened on the ride (Blend-in, Time Traveller), offered straight from the destination.
  // Its ticket pulls in along the platform like a train; "Take the connection" boards it at once, "Not now" goes to the
  // picker, where the line is Today's special (LOGIC.decline).
  function connect(kinds, hl) {
    if (typeof kinds === 'string') kinds = [kinds];
    const s = store(), a = A(), one = kinds.length === 1;
    a.blank();
    const tk = kinds.map(function (kind) {
      const arg = (s.unlocked[kind] || {}).arg, r = R(kind, arg);
      const intro = kind === 'circle' ? T('Meet the {g} words and blend in', { g: T(a.groupName(arg)).split(' · ')[0].replace(/\s+words$/i, '') })
        : kind === 'time' ? T('{v} — now, before, and later', { v: a.partName(arg) }) : kind === 'swipe' ? T('Quick swipes, new words') : T('Your new words become friends');
      const cap = kind === 'circle' ? T('NEW LINE') : kind === 'time' ? T('TIME TRAVELLER') : T('NEXT TRAIN');
      return { kind: kind, r: r, intro: intro, cap: cap };
    });
    const r0 = tk[0].r, plat = KINDS.indexOf(kinds[0]) % 6 + 1, news = kinds.some(function (k) { return k !== 'friends'; });
    const sub = one ? (news ? T('A new line opened on your ride. Change here?') : kinds[0] === 'swipe' ? T('Ready for a quick round?') : T('Ready for a few new words?')) : T('Pick your connection.');
    const el = show('<div class="kr-cn kr-cn-t' + skyOf() + (one ? '' : ' kr-cn-n') + '" style="--c:' + r0.col + '">' + '<div class="kr-cn-fl" aria-hidden="true">' + FLOOR + '</div>' +
      '<div class="kr-cn-lbl kr-r">🚉 ' + esc(T('CONNECTION')) + '</div>' +
      '<div class="kr-q1 kr-r" style="animation-delay:.08s">' + esc(one ? T('Connection available') : T('Connections available')) + '</div>' +
      '<div class="kr-cn-sub kr-r" style="animation-delay:.16s">' + esc(sub) + '</div>' +
      '<div class="kr-co-sp"></div>' +
      '<div class="kr-cn-dep kr-r" style="animation-delay:.3s"><i></i><span>' + esc(one ? T('Platform {n} · departs now', { n: plat }) : T('Departing now')) + '</span></div>' +
      '<div class="kr-cn-trk"><div class="kr-cn-car" aria-hidden="true"><i class="kr-cn-cw kr-cn-cw1"></i><i class="kr-cn-cw kr-cn-cw2"></i><div class="kr-cn-dr"><i class="kr-cn-in"></i><i class="kr-cn-dl"><b></b></i><i class="kr-cn-dd"><b></b></i></div><i class="kr-cn-bd"></i></div><i class="kr-cn-spill" aria-hidden="true"></i><svg class="kr-cn-clk" viewBox="0 0 32 46" aria-hidden="true"><path d="M16 0V12" stroke="#3a4152" stroke-width="3"/><circle cx="16" cy="29" r="14" fill="#f4efe3" stroke="#3a4152" stroke-width="3"/><path d="M16 29V20M16 29L22 32" stroke="#1d2230" stroke-width="2" stroke-linecap="round"/></svg>' +
      tk.map(function (t, i) { return '<div class="kr-cn-tk" data-i="' + i + '" style="--c:' + t.r.col + ';animation-delay:' + (1.55 + i * 0.3).toFixed(2) + 's">' + ticketHTML(Object.assign({}, t.r, { hint: t.intro }), 0, t.kind !== 'friends', 0, false, t.cap) + '</div>'; }).join('') +
      '</div>' +
      '<div class="kr-co-sp"></div>' +
      (one ? '<button class="kr-btn kr-r" style="animation-delay:2s" id="kr-go">' + esc(T('Take the connection')) + '</button>' : '') +
      '<button class="kr-btn2 kr-r" style="animation-delay:' + (one ? 2.1 : 1.9 + kinds.length * 0.3).toFixed(2) + 's" id="kr-no">' + esc(T('To the main station')) + '</button>' +
      '</div>');
    el.dataset.s = 'conn';
    // the train pulling in: its wheels on the rail joints, slower and slower, the brakes, then the station's chime
    [450, 560, 680, 820, 990, 1200].forEach((ms, i) => later(ms, () => AU.noise(.08, .07 - i * .008, 'lowpass', 700, 220)));
    later(1250, () => AU.noise(.55, .022, 'highpass', 3200, 7000));
    later(1350, () => hsDoors(0));   // (its doors slide open: .kr-cn-dr)
    later(1500, () => { AU.tone(783.99, .8, .045); AU.tone(659.25, .9, .045, 'sine', .32); AU.tone(523.25, 1.1, .04, 'sine', .64); });
    const busy = () => !!el.querySelector('.kr-press');
    const take = (i, b) => { if (busy()) return; board(el, tk[i].r, b); };
    $$('.kr-cn-tk', el).forEach(function (n) { const i = +n.dataset.i; n.querySelector('.kr-jc').onclick = (e) => take(i, e.currentTarget); });
    if (one) $('#kr-go', el).onclick = (e) => take(0, e.currentTarget);
    if (hl) glow(el, '.kr-cn-tk .kr-jc');
    $('#kr-no', el).onclick = (e) => {
      if (busy()) return;
      tap(); e.currentTarget.classList.add('kr-press');
      const nw = kinds.filter(function (k) { return k !== 'friends'; })[0];
      if (nw) LOGIC.decline(s, nw);   // a new line declined: the next picker's special
      keep();
      later(200, pickNext);
    };
  }

  // ---- done for today
  function night() {
    const s = store(), nm = name(), k = streak();
    const stars = [[14, 12, 0], [78, 9, .6], [62, 22, 1.2], [24, 30, .3], [88, 38, 1.6], [8, 56, .9], [70, 72, .4], [30, 82, 1.4], [50, 6, 2]].map(([l, t, d]) => '<i class="kr-st" style="left:' + l + '%;top:' + t + '%;animation-delay:' + d + 's"></i>').join('');
    const wait = s.today.filter(kk => s.unlocked[kk] && !LOGIC.taken(s, kk)).slice(0, 4);
    const el = show('<div class="kr-nt">' + stars +
      '<div style="font-size:66px;line-height:1;animation:kr-moonIn 1.4s .3s cubic-bezier(.2,.8,.2,1) both;filter:drop-shadow(0 0 24px rgba(255,236,170,.45))">🌙</div>' +
      '<div style="font-size:28px;font-weight:800;margin-top:20px;animation:kr-ttlIn 1.2s .8s ease both">' + esc(nm ? T('See you tomorrow, {name}', { name: nm }) : T('See you tomorrow')) + '</div>' +
      '<div class="kr-r" style="animation-delay:1.4s;margin-top:12px;color:#a3aab4;font-size:15px">' + esc(k < 2 ? T('🔥 Your first day · tomorrow makes 2') : T('🔥 {a} days in a row · tomorrow makes {b}', { a: k, b: k + 1 })) + '</div>' +
      '<div class="kr-r" style="animation-delay:1.8s;margin-top:4px;color:#7d8594;font-size:14px">' + esc(T('Your words rest tonight. Your friends stay.')) + '</div>' +
      (wait.length ? '<div class="kr-r" style="animation-delay:2.2s;margin-top:28px;display:flex;flex-direction:column;align-items:center;gap:8px"><div style="font-size:11px;font-weight:800;letter-spacing:.14em;color:#c9a94a">' + esc(T('OPENED TODAY · WAITING FOR YOU')) + '</div><div style="display:flex;gap:10px">' +
        wait.map((kk, i) => '<span style="width:46px;height:46px;border-radius:13px;background:rgba(242,201,76,.08);border:1px solid rgba(242,201,76,.35);display:flex;align-items:center;justify-content:center;font-size:22px;animation:kr-glimmer 3.2s ' + (i * .5) + 's ease-in-out infinite">' + CAT[kk].ic + '</span>').join('') + '</div></div>' : '') +
      '<button class="kr-link kr-r" style="animation-delay:2.6s;margin-top:40px;font-size:14px" id="kr-again">' + esc(plain(T('🚂 One more ride'))) + '</button>' +
      '</div>', true);
    el.dataset.s = 'night';
    [783.99, 659.25, 523.25, 392].forEach((hz, i) => AU.tone(hz, 1.1, .04, 'sine', i * .22));
    $('#kr-again', el).onclick = () => { tap(); s.night = ''; keep(); pickNext(); };
  }

  // ================================================================ app.js asks
  // next(), first: a ride's screen up, or the welcome back: the rides take the turn
  function pre() {
    if (!on()) return false;
    if (ov && ov.isConnected) { A().blank(); return true; }
    const s = store();
    if (s.first && !s.ride) {   // a new game: straight to its first station (the owner: no welcome before the first word)
      if (root.KW_QUIET || document.querySelector('.kw-intro-full, .kw-level, .course-pick')) return false;
      if (root.KW_ROUNDS_TAKE) root.KW_ROUNDS_TAKE('welcome');   // (no "welcome back" on a new game)
      if (root.KW_PATHV && root.KW_PATHV.unseen && !s.total) root.KW_PATHV.unseen();   // (the card made ready for it: never seen, not met)
      if (A().stats) A().stats();   // (and the header says so)
      backPick = false; pick(); return true;
    }
    if (s.ride) return false;   // a ride going (or at its destination): the welcome back waits for its end (the game goes on where it was)
    const wb = root.KW_ROUNDS_TAKE ? root.KW_ROUNDS_TAKE('welcome') : null;
    if (wb) { drop(false); welcome(); return true; }
    return false;
  }
  // the ride's end (New ride, One more ride): the picker, or first the welcome back that waited for it
  function pickNext() {
    const wb = root.KW_ROUNDS_TAKE ? root.KW_ROUNDS_TAKE('welcome') : null;
    if (wb) welcome(); else pick();
  }
  let calling = false;   // Small Talk Express's call is on
  // next(), before a card of the ladder: no ride: the picker; a ride's end: the destination; a game ride: its game
  function gate() {
    if (!on()) return false;
    const a = A(), s = store(), S = a.data().lad;
    if (!s.ride && (root.KW_QUIET || document.querySelector('.kw-intro-full, .kw-level, .course-pick'))) return false;   // the language, the first-time intro and the level check come first (a new game, Start over)
    const r = s.ride;
    if (!r) {
      if (S.ride) a.L.rideEnd(S);
      if (s.night === todayStr() && !root.KW_RIDES_AUTO) { night(); return true; }
      pick();
      if (root.KW_RIDES_AUTO) auto();
      return true;
    }
    if (r.phase === 'arrived') {
      if (root.KW_RIDES_AUTO) { s.ride = null; s.held = []; keep(); return gate(); }
      return destStep();
    }
    if (LADDER.indexOf(r.kind) >= 0) {
      if (S.ride && S.ride.kind === 'stranger') { Object.assign(S.ride, { kind: 'friends', half: 1, m: S.ride.len, len: S.ride.len + 8, goal: 0 }); a.save(); }   // (a ride of before, under way: it goes on as the joined one)
      if (!S.ride) { startLadder(S, r.kind, r.st, r.arg); a.save(); }   // (a game saved before its ride: its cards again)
      if (calling) { a.blank(); return true; }   // Small Talk Express: its call on, the ride goes on after it
      if (callOk() && a.L.rideCall(S)) {   // (the owner) Small Talk Express: after its 3rd card the phone rings, then the ride goes on (or its destination)
        a.save(); bar(true); a.blank(); calling = true;
        setTimeout(function () {
          root.KW_CALL.ring(function (how) { calling = false; const rr = store().ride; if (rr) { rr.answered = how === 'done'; keep(); } A().next(); });
        }, fast() ? 200 : 900);
        return true;
      }
      if (a.L.rideDone(S)) { arrive(); return true; }
      bar();
      return false;
    }
    if (GROUP.indexOf(r.kind) >= 0) { if (a.data().group) return false; arrive(); return true; }
    if (gameShown && r.open && r.arg === 'talk') { gameShown = false; drop(true); return true; }   // [talk] closed before its end: the step stays to do
    if (gameShown && r.open) { r.open = false; r.played = (r.played || 0) + 1; keep(); }   // its card left before its end (skipped, closed)
    gameShown = false;
    if ((r.played || 0) < (ROUNDS[r.kind] || 1)) { a.blank(); game(); return true; }   // the next round (or the first; a reload mid-round: that round again)
    arrive();
    return true;
  }
  // for tests and the layout drivers (KW_RIDES_AUTO = a kind, or true: the first ticket): a ride at once, no screens
  function auto() {
    const k = typeof root.KW_RIDES_AUTO === 'string' && avail(root.KW_RIDES_AUTO) ? root.KW_RIDES_AUTO : (picked[0] || {}).kind || 'friends';
    const s = store();
    closeOv();
    go(k, (s.unlocked[k] || {}).arg);
    if (ov && ov.isConnected) { closeOv(); A().next(); }
  }
  // a new friend (rounds.js → app.js KW_FRIEND_PARTY): the gentle pop
  function friendMade(o) {
    if (!on() || o.tense) return false;
    const s = store();
    if (s.ride && s.ride.phase !== 'go') return true;   // a friend made by a ride's last card, heard after it ended: it is on the arrival screen's new friends already, no card over it
    if (!s.ride || s.ride.phase !== 'go') return false;
    if (s.held.some(function (x) { return x.id === o.id; })) return true;
    s.held.push({ id: o.id, made: o.made, goal: o.goal, n: o.n, pre: o.pre });
    keep();
    // (a friend of the first round, made before the circles start (o.pre), gets its pop too)
    if (PLACE.friendPop === 'ride') setTimeout(function () { friendPop(o.id); }, 600);
    return true;
  }
  // a ride that opens (app.js: a circle's blend offer, a verb's tenses): it waits for the destination
  function unlock(kind, arg) {
    if (!on() || !has(FEATURE[kind])) return false;
    const s = store();
    const u = s.unlocked[kind];
    if (u && u.arg === arg) return true;
    if (!s.pend.some(function (p) { return p.kind === kind && p.arg === arg; })) s.pend.push({ kind: kind, arg: arg });
    keep();
    return true;
  }
  // Time Traveller: its verb's part (its warm-up first, app.js next())
  function tensePart() {
    const s = store(), a = A();
    if (!s.ride || s.ride.kind !== 'time' || s.ride.phase !== 'go' || !s.ride.arg || a.partOpened(s.ride.arg) || a.partRest(s.ride.arg)) return null;
    return s.ride.arg;
  }

  // the welcome back, now (app.js KW_WELCOME_NOW): over the picker or the night screen, as pre() does at the next turn (a ride
  // going, or at its destination: never; it waits for the ride's end, pickNext)
  function welcomeNow() {
    if (!on() || store().ride || (ov && ov.isConnected && (ov.querySelector('.kr-scr:not(.kr-out)') || {dataset:{}}).dataset.s === 'welcome')) return false;
    const wb = root.KW_ROUNDS_TAKE ? root.KW_ROUNDS_TAKE('welcome') : null;
    if (!wb) return false;
    drop(false); welcome(); return true;
  }
  // a new game (its level chosen, app.js): the next turn is the picker, its first station or Stranger Express only
  function firstStart() {
    if (!on()) return;
    const s = store();
    s.ride = null; s.held = []; s.first = 1; s.ob = 0; s.obT = 1; ['mapSeen', 'mapWas', 'stamps', 'left', 'giftAt', 'gifts', 'gmNew'].forEach(function (k) { delete s[k]; }); keep();   // (the passport drawn under the start, at the level it guessed: never seen)
    closeOv();
    try { localStorage.removeItem('keyword.welcome.' + CO.id); localStorage.setItem('keyword.active.' + CO.id, String(Date.now())); } catch (e) { /* storage off */ }   // (no "welcome back" from an old visit)
    if (root.KW_ROUNDS_TAKE) root.KW_ROUNDS_TAKE('welcome');
  }
  root.KW_RIDES = {
    welcomeNow: welcomeNow, firstStart: firstStart,
    firstNow: function () { if (!on() || !store().first || store().ride || (ov && ov.isConnected)) return false; return pre(); },   // intro.js: the start done, the new game's welcome now
    leave: leave, title: rideTitle, on: on, pre: pre, gate: gate, bar: bar, gameOver: gameOver, gameNums: gameNums, ROUNDS: ROUNDS, friendMade: friendMade, unlock: unlock, tensePart: tensePart, PLACE: PLACE, LOGIC: LOGIC,
    seatEl: seatEl, seatTake: seatTake,
    riding: function () { const s = store(); return on() && !!s.ride && s.ride.phase === 'go' ? s.ride.kind : ''; },
    swipes: function () { return swipesNow(); },   // the 10 of the swipe card; (the owner) Speed Dating's first time 8
    state: function () { return store(); },
    goalOn: function () { return goalOn(); },
    tutOver: function () { const s = store(); return !s.first && !LOGIC.obNext(s); }   // the tutorial's rides are over (rounds.js: the days in a row and the welcome back from then on)
  };
  // for tests: a ride now (kind: its name, or the ticket's number on the picker), or the screens
  root.kwRideGo = function (k) { if (typeof k === 'number') k = (picked[k] || {}).kind; if (!k) return false; const s = store(); if (!s.unlocked[k]) LOGIC.unlock(s, k, undefined, Date.now()); closeOv(); go(k, (s.unlocked[k] || {}).arg); return true; };
  root.KW_RIDES_OB = function () { return LOGIC.obNext(store()); };   // app.js: the story forced on the onboarding's 5th ride
  root.kwRidePick = function () { pick(); return picked.map(function (r) { return r.kind; }); };
  root.kwRideWelcome = function () { welcome(); };
  root.kwRideShowcase = function (ids) { showcase(ids); };   // for tests: the departure
  root.kwRideNight = function () { night(); };
  root.kwRideConnect = function (k) { const ks = [].concat(k).filter(avail); if (!ks.length) return false; connect(ks); return true; };
  root.kwRideEnd = function () { const s = store(); if (!s.ride || s.ride.phase !== 'go') return false; arrive(); return true; };
})(typeof self !== 'undefined' ? self : this);
