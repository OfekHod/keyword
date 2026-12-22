// KeyWord: the path (the owner's idea). A course's words in stations along lines (A1.1, A1.2, A2.1, A2.2: stations-<c>.js),
// the player at one station. The train moves on when the station has 6 friends (all of them, a station of fewer) and every
// word of it was met. Pure logic: runs in Node too (test.js). The game keeps { at, start, intro } in data.lad.path.
(function (root) {
  const NEED = 6;   // (the owner) friends a station needs
  // lines → one list of stations: { i, id, name, sub ('A1.1'), lvl ('A1'), line (its index), ids }
  function make(lines) {
    const st = [], of = {};
    (lines || []).forEach(function (L, li) {
      L.stations.forEach(function (s) {
        const x = { i: st.length, id: s.id, name: s.name, sub: L.name, lvl: L.lvl, line: li, ids: s.ids.slice() };
        st.push(x);
        x.ids.forEach(function (id) { if (!(id in of)) of[id] = x.i; });
      });
    });
    return { st: st, of: of, lines: (lines || []).map(function (L) { return L.name; }) };
  }
  // where a new game starts (the level check: 0 beginner, 1 A1, 2 A2 and above): the first station of A1.1, A1.2 or A2.1
  function place(P, level) {
    const want = level >= 2 ? 2 : level >= 1 ? 1 : 0;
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
  function passed(P, i, met, fr) { const p = prog(P, i, met, fr); return p.tot > 0 && p.fr >= p.need && p.met >= p.tot; }
  // the station the train is at now: from at, past every station passed (the last station stays)
  function advance(P, at, met, fr) {
    let i = Math.max(0, Math.min(at | 0, P.st.length - 1));
    while (i < P.st.length - 1 && passed(P, i, met, fr)) i++;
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
  const api = { NEED: NEED, make: make, place: place, prog: prog, passed: passed, advance: advance, newOrder: newOrder, rank: rank, here: here, stationOrder: stationOrder };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_PATH = api;
})(typeof self !== 'undefined' ? self : this);
