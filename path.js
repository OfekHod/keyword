// KeyWord: the path (the owner's idea). A course's words in stations along lines (the Essentials, A1.1, A1.2, A2.1, A2.2, Spanish on to B2.2: stations-<c>.js),
// the player at one station. A station has three steps, in order (the owner): Match (the matching game, two rounds of 16 of its words: they are
// met), Build (its sentences and questions by choosing, then its talk or story) and Write (typing: the one way to a friend). Match and Build
// done: the train moves on. Write can be skipped: it waits at the station, done it is golden. Pure logic: runs in Node too (test.js). The game keeps { at, start, intro } in data.lad.path.
(function (root) {
  const NEED = 5;   // the friends of a station a new word kept back waits for (app.js pathOrder)
  const FIRST = 12;   // of a station of about 30 words: so many met make it one known well (known)
  const STEPS = ['match', 'mystery', 'friends'];   // Match, Build, Write (rides.js: the ride of each; Match is no ride, matchlab.js)
  const ROUNDS = 2;   // Match: 16 words a round, a station has about 30
  const SPLIT = { A1: 5, A2: 5 };
  const LITE = { words: 8 };   // (the owner) the tutorial, the first station: one short round of Match, so no step is asked twice
  // lines → one list of stations: { i, id, name, sub ('A1.1'), lvl ('A1'), line (its index), ids }
  function make(lines) {
    const st = [], of = {};
    (lines || []).forEach(function (L, li) {
      L.stations.forEach(function (s) {
        const x = { i: st.length, id: s.id, name: s.name, goal: s.goal || s.name, sub: L.name, lvl: L.lvl, line: li, ids: s.ids.slice() }; if (s.game) x.game = s.game; if (s.add) x.add = s.add;
        st.push(x);
        x.ids.forEach(function (id) { if (!(id in of)) of[id] = x.i; });
      });
    });
    // (the owner: "split to A1.1-5 and A2.1-5, so there are less per part and more are collapsed") as the player sees them: each station's part
    // (its index, pn its name). Only shown so: where a level starts and the train goes on is by the lines themselves
    const parts = [], by = []; st.forEach(function (x) { const k = SPLIT[x.lvl] && /\.\d$/.test(x.sub) ? x.lvl : x.sub, g = by[by.length - 1]; if (g && g.k === k) g.l.push(x); else by.push({ k: k, l: [x] }); });
    by.forEach(function (g) { const n = SPLIT[g.k] && g.l.length >= 2 * SPLIT[g.k] ? SPLIT[g.k] : 1, q = Math.floor(g.l.length / n), e = g.l.length % n; let j = 0; for (let p = 0; p < n; p++) { const name = n > 1 ? g.k + '.' + (p + 1) : g.l[0].sub; parts.push(name); for (let m = q + (p < e ? 1 : 0); m > 0; m--, j++) { g.l[j].part = parts.length - 1; g.l[j].pn = name; } } });
    return { parts: parts, st: st, of: of, mix: (lines && lines.mix) || 0, was: [].concat.apply([], (lines && lines.was || []).slice(0, 1)), olds: (lines && lines.was) || [], from: (lines && lines.from) || {}, lines: (lines || []).map(function (L) { return L.name; }) };
  }
  // where a new game starts (the level check: 0 beginner, 1 A1, 2 A2 and above): the first station of the Essentials, A1.2 or A2.1;
  // 3 B1, 4 B2: of B1.1 or B2.1, where the course's lines go that far (Spanish), else as A2
  function place(P, level) {
    const last = P.st.length ? P.st[P.st.length - 1].line : 0, e = P.lines[0] === 'Essentials' ? 1 : 0,   // (the Essentials come before A1.1)
      want = level >= 4 && last >= 6 + e ? 6 + e : level >= 3 && last >= 4 + e ? 4 + e : level >= 1 ? Math.min(level, 2) + e : 0;
    for (let i = 0; i < P.st.length; i++) if (P.st[i].line >= want) return i;
    return 0;
  }
  // a station's progress: { met, fr, tot, need }. met(id), fr(id): the player's own tests
  function prog(P, i, met, fr) {
    const s = P.st[i];
    if (!s) return { met: 0, fr: 0, tot: 0, need: NEED };
    let m = 0, f = 0;
    s.ids.forEach(function (id) { if (fr(id)) { f++; m++; } else if (met(id)) m++; });
    return { met: m, fr: f, tot: s.ids.length, need: Math.min(NEED, s.ids.length) };
  }
  // its steps: [{ k: the step, a: done so far, b: of how many, done, ride: what is ridden next in it, opt: the train does not wait for it }].
  // more(i): what the words cannot say: { ok: passed before the steps were (Match and Build done), match: its rounds played, talk, tale: ridden here, noTalk,
  // left(): its words not met that Match can bring, noTale: the station has none (yet), lite: the tutorial's station (one round), bond: Write ridden to its end }
  function steps(P, i, met, fr, more) {
    const p = prog(P, i, met, fr), m = (more && more(i)) || { noTalk: true, noTale: true }, ok = !!m.ok, out = [];
    const add = function (k, a, b, x) { out.push(Object.assign({ k: k, a: ok ? b : Math.min(a, b), b: b, done: ok || a >= b }, x)); };
    if (!p.tot) return out;
    const n = m.match || 0;
    const all = p.met >= p.tot || n > 0 && !!m.left && !m.left(); add('match', all || m.lite && n ? 1 : 0, 1);   // (the owner: a station is finished when all its words are met) met in Match, or elsewhere (left: how many of them Match can still bring)
    const parts = [].concat(m.noTalk ? [] : [['mystery', m.talk | 0]], m.noTale ? [] : [['tales', m.tale | 0]]);   // (talk, tale: how often ridden; the talk comes right after the sentences, each time)
    if (parts.length) add('mystery', parts.filter(function (x) { return x[1]; }).length, parts.length, { ride: parts.length > 1 && parts[0][1] > parts[1][1] ? 'tales' : parts[0][0] });
    out.push({ k: 'friends', a: m.bond ? 1 : 0, b: 1, done: !!m.bond, opt: true });   // (never by having passed)
    // (the owner: "only match should be available at the start, build only after meeting all the station, write only after doing the build") lock: not yet
    const met1 = out[0].done, built = ok || !parts.length || parts.some(function (x) { return x[1]; });
    out.forEach(function (x) { x.lock = !x.done && (x.k === 'mystery' ? !met1 : x.k === 'friends' && !(met1 && built)); });
    return out;
  }
  function passed(P, i, met, fr, more) { const s = steps(P, i, met, fr, more); return s.length > 0 && s.every(function (x) { return x.done || x.opt; }); }
  // a game from before these stations: one it knows well enough (most of its words met, some friends) counts as passed
  function known(P, i, met, fr) { const p = prog(P, i, met, fr); return p.tot > 0 && p.fr >= Math.min(3, p.need) && p.met >= Math.ceil(Math.min(FIRST, p.tot) * .75); }
  // (the owner) the stations made fewer and bigger: a game that was at a station of before (was: their ids in their order, stations-<c>.js):
  // where its train goes on: the first station of its line it has not finished (ok), from the line it started in; { at, start }
  function moved(P, was, id, start, ok) {
    const now = {}; P.st.forEach(function (s, i) { now[s.id] = i; });
    const to = function (k) { for (; k >= 0 && k < was.length; k++) if (was[k] in now) return now[was[k]]; return P.st.length - 1; };
    const k = was.indexOf(id), s0 = Math.max(0, start | 0), here = k < 0 ? 0 : to(k), from = k < 0 ? 0 : to(s0); let line = P.st[here].line;
    for (let q = k; q >= s0; q--) if (was[q] in now) { line = Math.min(line, P.st[now[was[q]]].line); break; }   // (a station that is no more: the line of the one before it, if that is an earlier one)
    let far = P.st[from].line; for (let q = s0; q < k; q++) if (was[q] in now) far = Math.max(far, P.st[now[was[q]]].line);   // (its station went up to the Essentials: a train past A1.1 already, or that started further on, never goes back there)
    if (far > line + 1 || P.st[from].line > line) line = far;
    let i = P.st[from].line === line ? from : P.st.findIndex(function (s) { return s.line === line; });
    while (i < P.st.length - 1 && ok[P.st[i].id]) i++;
    return { at: i, start: from };
  }
  // the station the train is at now: from at, past every station passed (the last station stays)
  function advance(P, at, met, fr, more) {
    let i = Math.max(0, Math.min(at | 0, P.st.length - 1));
    while (i < P.st.length - 1 && passed(P, i, met, fr, more)) i++;
    return i;
  }
  // the stations to take new words from, in turn: this one; then (struggling) the earlier ones nearest first, then the next
  // ones; else the next ones, then the earlier ones
  function stationOrder(P, at, back) {
    const out = [at], prev = [], next = [];
    for (let i = at - 1; i >= 0; i--) prev.push(i);
    for (let i = at + 1; i < P.st.length; i++) next.push(i);
    return back ? out.concat(prev, next) : out.concat(next, prev);
  }
  // new words in the order they come: ok(id) a word that may come in (not met, not in the bank …); at most max of them
  function newOrder(P, at, back, ok, max) {
    const out = [];
    const order = stationOrder(P, at, back);
    for (let k = 0; k < order.length && out.length < (max || Infinity); k++) {
      const ids = P.st[order[k]].ids;
      for (let j = 0; j < ids.length && out.length < (max || Infinity); j++) if (ok(ids[j])) out.push(ids[j]);
    }
    return out;
  }
  // how far a word is from the station (lower: nearer; this station 0, the one before 1, …, a later one 1000 + its
  // distance; a word of no station 1e6): the easy word's order (the owner: this station, then the earlier ones, then the next)
  function rank(P, at, id) {
    const i = P.of[id];
    if (i === undefined) return 1e6;
    return i === at ? 0 : i < at ? at - i : 1000 + (i - at);
  }
  // is this word one of the station's (or of a later one): Bond Lane's focus (the rest: earlier stations)
  function here(P, at, id) { const i = P.of[id]; return i === undefined || i >= at; }
  const api = { NEED: NEED, FIRST: FIRST, ROUNDS: ROUNDS, moved: moved, LITE: LITE, STEPS: STEPS, steps: steps, known: known, make: make, place: place, prog: prog, passed: passed, advance: advance, newOrder: newOrder, rank: rank, here: here, stationOrder: stationOrder };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_PATH = api;
})(typeof self !== 'undefined' ? self : this);
