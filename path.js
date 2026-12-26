// KeyWord: the path (the owner's idea). A course's words in stations along lines (A1.1, A1.2, A2.1, A2.2, Spanish on to B2.2: stations-<c>.js),
// the player at one station. A station has three steps, in order (the owner): Bond Lane (meet its words, the first 12: FIRST, and
// make 5 friends of them), its sentences and questions, its story. All done: the train moves on. Pure logic: runs in Node too (test.js). The game keeps { at, start, intro } in data.lad.path.
(function (root) {
  const NEED = 5;   // (the owner) friends a station needs
  const FIRST = 12;   // (the owner) words a station needs met: a station of about 30 words lets the train on after its first 12; the others come later
  const STEPS = ['friends', 'mystery', 'tales'];   // the ride of each step (rides.js)
  const LITE = { words: 3, friends: 2 };   // (the owner) the tutorial, the first station: what one short ride of each step brings, so no step is asked twice
  // lines → one list of stations: { i, id, name, sub ('A1.1'), lvl ('A1'), line (its index), ids }
  function make(lines) {
    const st = [], of = {};
    (lines || []).forEach(function (L, li) {
      L.stations.forEach(function (s) {
        const x = { i: st.length, id: s.id, name: s.name, goal: s.goal || s.name, sub: L.name, lvl: L.lvl, line: li, ids: s.ids.slice() };
        st.push(x);
        x.ids.forEach(function (id) { if (!(id in of)) of[id] = x.i; });
      });
    });
    return { st: st, of: of, mix: (lines && lines.mix) || 0, was: [].concat.apply([], (lines && lines.was || []).slice(0, 1)), olds: (lines && lines.was) || [], lines: (lines || []).map(function (L) { return L.name; }) };
  }
  // where a new game starts (the level check: 0 beginner, 1 A1, 2 A2 and above): the first station of A1.1, A1.2 or A2.1;
  // 3 B1, 4 B2: of B1.1 or B2.1, where the course's lines go that far (Spanish), else as A2
  function place(P, level) {
    const last = P.st.length ? P.st[P.st.length - 1].line : 0, want = level >= 4 && last >= 6 ? 6 : level >= 3 && last >= 4 ? 4 : level >= 2 ? 2 : level >= 1 ? 1 : 0;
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
  // its steps: [{ k: the ride, a: done so far, b: of how many, done }]. more(i): what the words cannot say: { ok: passed before
  // the steps were (all done), talk, tale: ridden here, noTalk, noTale: the station has none (yet): no such step, lite: the tutorial's station, its first two steps smaller (LITE), bond: its Bond Lane ridden to its end (the owner: a friend of any station counts) }
  function steps(P, i, met, fr, more) {
    const p = prog(P, i, met, fr), m = (more && more(i)) || { noTalk: true, noTale: true }, ok = !!m.ok, out = [];
    const add = function (k, a, b) { out.push({ k: k, a: ok ? b : Math.min(a, b), b: b, done: ok || a >= b }); };
    if (!p.tot) return out;
    // Bond Lane, both its halves: met: [the words met, of how many], fr: [the friends, of how many]; a, b: the half it is at (words first)
    const M = Math.min(m.lite ? LITE.words : FIRST, p.tot), F = m.lite ? Math.min(LITE.friends, p.need) : p.need, bond = ok || (m.lite && m.bond);
    const mt = [bond ? M : Math.min(p.met, M), M], fr2 = [bond ? F : m.lite ? 0 : Math.min(p.fr, F), F];
    if (mt[0] < M) add('friends', mt[0], M); else add('friends', fr2[0], F);
    out[0].met = mt; out[0].fr = fr2;
    if (!m.noTalk) add('mystery', m.talk ? 1 : 0, 1);
    if (!m.noTale) add('tales', m.tale ? 1 : 0, 1);
    return out;
  }
  function passed(P, i, met, fr, more) { const s = steps(P, i, met, fr, more); return s.length > 0 && s.every(function (x) { return x.done; }); }
  // a game from before these stations: one it knows well enough (most of its words met, some friends) counts as passed
  function known(P, i, met, fr) { const p = prog(P, i, met, fr); return p.tot > 0 && p.fr >= Math.min(3, p.need) && p.met >= Math.ceil(Math.min(FIRST, p.tot) * .75); }
  // (the owner) the stations made fewer and bigger: a game that was at a station of before (was: their ids in their order, stations-<c>.js):
  // where its train goes on: the first station of its line it has not finished (ok), from the line it started in; { at, start }
  function moved(P, was, id, start, ok) {
    const now = {}; P.st.forEach(function (s, i) { now[s.id] = i; });
    const to = function (k) { for (; k >= 0 && k < was.length; k++) if (was[k] in now) return now[was[k]]; return P.st.length - 1; };
    const k = was.indexOf(id), s0 = Math.max(0, start | 0), here = k < 0 ? 0 : to(k), from = Math.min(here, to(s0)); let line = P.st[here].line;
    for (let q = k; q >= s0; q--) if (was[q] in now) { line = Math.min(line, P.st[now[was[q]]].line); break; }   // (a station that is no more: the line of the one before it, if that is an earlier one)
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
  const api = { NEED: NEED, FIRST: FIRST, moved: moved, LITE: LITE, STEPS: STEPS, steps: steps, known: known, make: make, place: place, prog: prog, passed: passed, advance: advance, newOrder: newOrder, rank: rank, here: here, stationOrder: stationOrder };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_PATH = api;
})(typeof self !== 'undefined' ? self : this);
