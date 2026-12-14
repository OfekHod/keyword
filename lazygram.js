// KeyWord: the grammar cards of the Lazy Lagoon (German). Pure logic, no DOM: it runs in Node tests too.
// Patterns learned by feel, with the same swipe as the word cards:
// - art:<word>            der / die / das: the noun's picture through the door of its colour (der blue, die red, das green)
// - pl:<word>             one or many: "der Apfel" / "die Äpfel" to the single picture or to a little pile of it
// - tense:<verb>:<when>   yesterday / now / tomorrow: "hat gespielt", "spielt", "wird spielen" to the timeline
// - person:<verb>:<who>   who is doing it: "spielst" to the person (every person with that same form is right)
// Each of these is an item of its own with its own confidence, kept in an engine state of its own (lazy.gram) and run by
// the lagoon's rules (first answer: right 30%, wrong 0%; then +35% of the gap, a miss halves, fading over days).
// A grammar card never moves the word's own confidence. Only words the player knows (55% or more) get them.
// The data: articles from the words; plurals from the grammar sentences (grammar.js, "plural" items: one form per
// noun, a noun with two different forms is left out); the verb forms from the tense tables (verbs.js: the six persons
// of the present, the past and the future of er). Nothing is made up.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_LAZYGRAM = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const KNOWN_AT = 0.55;     // a word known this well gets grammar cards (its lagoon confidence, as the listening cards)
  const SHARE = 0.25;        // a lagoon card is a grammar card one time in four when one fits, never two in a row (about 1 in 5)
  const FIRST_RIGHT = 0.3, FIRST_WRONG = 0;   // an item's first answer ever
  const WEIGHT_FLOOR = 0.05, NEW_W = 0.5;     // the pick: (1 - confidence)^2 + WEIGHT_FLOOR; an item never answered NEW_W
  const SPACE = 3;           // the last 3 grammar cards' words wait (when others are there)
  const PERSONS = ['ich', 'du', 'er', 'wir', 'ihr', 'sie'];
  const TENSES = ['past', 'now', 'future'];
  const ARTS = { der: 1, die: 1, das: 1 };
  // Nouns with a real "many" picture of their own (pics/g/pl_<word>.webp, drawn for the grammar cards); the others show
  // their single picture three times, a little pile
  const MANY = ['Wolke', 'Bauer', 'Uhr', 'Dorf', 'Frau', 'Mann', 'Flugzeug', 'Dach', 'Familie', 'Schwester', 'Geschenk'];

  // The data for the cards, worked out once: { plural: { id: 'Äpfel' }, verbs: { id: { p: [6 forms], past, future } } }
  function tables(words, grammar, verbs) {
    const byId = {}, plural = {}, bad = {}, vb = {};
    (words || []).forEach(function (w) { byId[w.id] = w; });
    (grammar || []).forEach(function (g) {
      if (!g || g[2] !== 'plural' || !Array.isArray(g[3]) || g[3].length !== 1) return;
      const m = String(g[1]).match(/^(der|die|das) (\S.*)$/), w = m && byId[m[2]];
      const f = String(g[3][0]);
      if (!w || w.art !== m[1] || !/^[A-ZÄÖÜ]/.test(f)) return;
      if (plural[w.id] && plural[w.id] !== f) bad[w.id] = true;   // two forms for one noun: not sure, left out
      plural[w.id] = f;
    });
    Object.keys(bad).forEach(function (id) { delete plural[id]; });
    Object.keys(plural).forEach(function (id) { if (plural[id] === byId[id].de) delete plural[id]; });   // the same as one (das Zimmer): no card
    Object.keys(verbs || {}).forEach(function (id) {
      const f = verbs[id];
      if (!byId[id] || !Array.isArray(f) || !Array.isArray(f[0]) || f[0].length !== 6) return;
      if (!f[0].every(function (x) { return typeof x === 'string' && x; }) || typeof f[1] !== 'string' || typeof f[2] !== 'string') return;
      const v = { p: f[0].slice(), past: f[1], future: f[2] };
      // the three times must look different, or the timeline card is left out
      vb[id] = v;
      v.timeOk = v.past !== v.p[2] && v.future !== v.p[2] && v.past !== v.future;
    });
    return { plural: plural, verbs: vb };
  }

  // A verb's form at a time: yesterday the past (Perfekt "hat gespielt", or the simple past of a few: "war", "konnte"),
  // now the present of er ("spielt"), tomorrow the future ("wird spielen")
  function tenseForm(v, t) { return t === 'now' ? v.p[2] : t === 'past' ? v.past : v.future; }
  // The persons a present form fits (spielt: er and ihr; spielen: wir and sie)
  function personsOf(v, form) { const out = []; v.p.forEach(function (x, i) { if (x === form) out.push(i); }); return out; }

  // A word's grammar items. pic: it has a single picture of its own (the doors and one-or-many cards need one).
  function itemsOf(id, w, tb, pic) {
    const out = [];
    if (!w || w.fn) return out;
    if (pic && ARTS[w.art]) out.push('art:' + id);
    if (pic && tb.plural[id]) out.push('pl:' + id);
    const v = tb.verbs[id];
    if (v) {
      if (v.timeOk) TENSES.forEach(function (t) { out.push('tense:' + id + ':' + t); });
      // one item per different form: spielt is er (ihr is right too), spielen is wir (sie is right too)
      v.p.forEach(function (f, i) { if (v.p.indexOf(f) === i) out.push('person:' + id + ':' + PERSONS[i]); });
    }
    return out;
  }
  // 'tense:spielen:past' → { kind: 'tense', id: 'spielen', x: 'past' }
  function parse(key) {
    const s = String(key), a = s.indexOf(':'), kind = s.slice(0, a), rest = s.slice(a + 1);
    if (kind === 'tense' || kind === 'person') { const b = rest.lastIndexOf(':'); return { kind: kind, id: rest.slice(0, b), x: rest.slice(b + 1) }; }
    return { kind: kind, id: rest, x: '' };
  }
  // What one card shows and takes. w: the word. Returns null when the data does not hold it.
  // art: { art, bare, full }; pl: { one, many }; tense: { form, ans (0 yesterday, 1 now, 2 tomorrow), say };
  // person: { form, p, oks (every right person), say }
  function card(key, w, tb) {
    const k = parse(key);
    if (!w || w.id !== k.id) return null;
    const out = { kind: k.kind, key: key, id: k.id };
    if (k.kind === 'art') {
      if (!ARTS[w.art]) return null;
      out.art = w.art; out.bare = w.de; out.full = w.art + ' ' + w.de;
      return out;
    }
    if (k.kind === 'pl') {
      const p = tb.plural[k.id];
      if (!p || !ARTS[w.art]) return null;
      out.one = w.art + ' ' + w.de; out.many = 'die ' + p;
      if (MANY.indexOf(k.id) >= 0) out.manyPic = 'pics/g/pl_' + k.id + '.webp';
      return out;
    }
    const v = tb.verbs[k.id];
    if (!v) return null;
    if (k.kind === 'tense') {
      const t = TENSES.indexOf(k.x);
      if (t < 0 || !v.timeOk) return null;
      out.form = tenseForm(v, k.x); out.ans = t; out.say = 'er ' + out.form;
      out.forms = TENSES.map(function (x) { return tenseForm(v, x); });
      return out;
    }
    if (k.kind === 'person') {
      const p = PERSONS.indexOf(k.x);
      if (p < 0) return null;
      out.p = p; out.form = v.p[p]; out.oks = personsOf(v, out.form); out.say = PERSONS[p] + ' ' + out.form; out.forms = v.p.slice();
      return out;
    }
    return null;
  }

  // The saved grammar state, cleaned (an old save without it: a new one)
  function emptyGram() { return { v: 1, q: 0, introduced: [], shown: {}, cards: {}, recent: [], group: null, lastTopic: '', proof: {}, ever: {} }; }
  function clean(g) {
    if (!g || typeof g !== 'object' || Array.isArray(g) || !g.cards || typeof g.cards !== 'object') return emptyGram();
    const base = emptyGram();
    Object.keys(base).forEach(function (k) { if (g[k] === undefined) g[k] = base[k]; });
    if (!Array.isArray(g.introduced)) g.introduced = [];
    g.introduced = g.introduced.filter(function (k) { return typeof k === 'string'; });
    return g;
  }
  function gcard(g, key) { return g.cards[key + '|d2e']; }
  // An item's confidence now (faded), or null before its first answer. lp: the lagoon's engine rules (lazyvocab lagoonParams)
  function confOf(E, g, key, lp) { const c = gcard(g, key); return c ? E.conf(c, lp) : null; }
  // One answer to a grammar item: { before, after }
  function answer(E, g, key, ok, lp) {
    let c = gcard(g, key);
    const before = c ? E.conf(c, lp) : null;
    if (g.introduced.indexOf(key) < 0) g.introduced.push(key);
    if (!c) {
      c = g.cards[key + '|d2e'] = { c: 0, last: 0, right: 0, wrong: 0, t: 0 };
      E.nudge(g, key, 'd2e', 0, lp, ok ? FIRST_RIGHT : FIRST_WRONG);
      c[ok ? 'right' : 'wrong'] = 1;
    } else E.answer(g, key, 'd2e', ok ? 'correct' : 'wrong', lp);
    return { before: before, after: gcard(g, key).c };
  }
  // The next grammar item among keys, at random by weight: a weak one weighs more, one never answered NEW_W.
  // recent: the keys of the last grammar cards (newest last): their words wait while there are others.
  function pick(E, g, keys, lp, recent, rng) {
    rng = rng || Math.random;
    if (!keys.length) return null;
    const near = {};
    (recent || []).slice(-SPACE).forEach(function (k) { near[parse(k).id] = true; });
    let list = keys.filter(function (k) { return !near[parse(k).id]; });
    if (!list.length) list = keys;
    const ws = list.map(function (k) { const v = confOf(E, g, k, lp); return v === null ? NEW_W : Math.pow(Math.max(0, 1 - v), 2) + WEIGHT_FLOOR; });
    const total = ws.reduce(function (a, x) { return a + x; }, 0);
    let r = rng() * total;
    for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r < 0) return list[i]; }
    return list[list.length - 1];
  }
  // Does a word get grammar cards? known: its lagoon confidence (a word only in the main vocabulary: its meaning side), or null
  function eligible(known) { return typeof known === 'number' && known >= KNOWN_AT - 1e-9; }

  return { MANY: MANY, KNOWN_AT: KNOWN_AT, SHARE: SHARE, FIRST_RIGHT: FIRST_RIGHT, FIRST_WRONG: FIRST_WRONG, PERSONS: PERSONS, TENSES: TENSES, SPACE: SPACE,
    tables: tables, itemsOf: itemsOf, parse: parse, card: card, clean: clean, confOf: confOf, answer: answer, pick: pick, eligible: eligible,
    tenseForm: tenseForm, personsOf: personsOf };
});
