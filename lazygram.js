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
      english(out, w, v);
      return out;
    }
    if (k.kind === 'person') {
      const p = PERSONS.indexOf(k.x);
      if (p < 0) return null;
      out.p = p; out.form = v.p[p]; out.oks = personsOf(v, out.form); out.say = PERSONS[p] + ' ' + out.form; out.forms = v.p.slice();
      english(out, w, v);
      return out;
    }
    return null;
  }

  // ---- how many choices a card shows: they grow with the item's own confidence (never answered: 0).
  // Below 30% two, then three (to 60%), four (to 85%), then every one (6 persons; the timeline and the doors have 3).
  function optCount(conf, all) {
    const c = typeof conf === 'number' ? conf : 0;
    const n = c < 0.3 ? 2 : c < 0.6 ? 3 : c <= 0.85 ? 4 : all;
    return Math.max(1, Math.min(n, all));
  }
  // The choices a card shows (indices: persons 0-5, times 0-2, doors der/die/das 0-2), in their usual order.
  // With fewer than all, exactly one is right and the wrong ones look different from the answer (a person whose form is
  // another: never a second right person); different wrong forms first (not wir and sie both "spielen").
  function choices(cd, conf, rng) {
    rng = rng || Math.random;
    const shuf = function (a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    const sorted = function (a) { return a.sort(function (x, y) { return x - y; }); };
    let all, right, wrong;
    if (cd.kind === 'person') {
      all = cd.forms.length; right = cd.p;
      wrong = shuf(cd.forms.map(function (f, i) { return i; }).filter(function (i) { return cd.forms[i] !== cd.form; }));
      const firsts = [], rest = [], had = {};   // one of each wrong form first
      wrong.forEach(function (i) { if (had[cd.forms[i]]) rest.push(i); else { had[cd.forms[i]] = true; firsts.push(i); } });
      wrong = firsts.concat(rest);
    } else if (cd.kind === 'tense') {
      all = 3; right = cd.ans; wrong = shuf([0, 1, 2].filter(function (i) { return i !== right; }));
    } else if (cd.kind === 'art') {
      all = 3; right = ['der', 'die', 'das'].indexOf(cd.art); wrong = shuf([0, 1, 2].filter(function (i) { return i !== right; }));
    } else return null;
    const n = optCount(conf, all);
    if (n >= all) return [0, 1, 2, 3, 4, 5].slice(0, all);
    return sorted([right].concat(wrong.slice(0, n - 1)));
  }

  // ---- the English of a verb phrase, for the label after a who or timeline card: "er trinkt · he drinks".
  // Built from the word's first English meaning ("to drink"): the person + the verb, -s for he / she / it, the past from
  // a list of the irregular verbs (else -ed, spelled right), "will" for tomorrow. Anything it cannot build surely: null,
  // and the label says what the verb means instead ("trinken = to drink").
  const EN_PAST = {};
  ('arise:arose be:was bear:bore beat:beat become:became begin:began bend:bent bet:bet bind:bound bite:bit bleed:bled blow:blew break:broke ' +
    'bring:brought build:built burn:burned buy:bought catch:caught choose:chose come:came cost:cost creep:crept cut:cut deal:dealt dig:dug ' +
    'do:did draw:drew dream:dreamed drink:drank drive:drove eat:ate fall:fell feed:fed feel:felt fight:fought find:found fly:flew forbid:forbade ' +
    'forget:forgot forgive:forgave freeze:froze get:got give:gave go:went grow:grew hang:hung have:had hear:heard hide:hid hit:hit hold:held ' +
    'hurt:hurt keep:kept know:knew lay:laid lead:led leave:left lend:lent let:let lie:lay light:lit lose:lost make:made mean:meant meet:met ' +
    'overcome:overcame pay:paid put:put quit:quit read:read ride:rode ring:rang rise:rose run:ran say:said see:saw seek:sought sell:sold ' +
    'send:sent set:set shake:shook shine:shone shoot:shot show:showed shut:shut sing:sang sink:sank sit:sat sleep:slept smell:smelled ' +
    'speak:spoke spell:spelled spend:spent stand:stood steal:stole stick:stuck strike:struck swear:swore sweep:swept swim:swam swing:swung ' +
    'take:took teach:taught tear:tore tell:told think:thought throw:threw undertake:undertook understand:understood wake:woke wear:wore weep:wept ' +
    'win:won wind:wound write:wrote learn:learned ' +
    // regular, but the last letter doubles (or not) against the simple rule
    'transfer:transferred prefer:preferred refer:referred control:controlled permit:permitted admit:admitted regret:regretted occur:occurred ' +
    'commit:committed travel:traveled visit:visited open:opened listen:listened happen:happened offer:offered order:ordered answer:answered ' +
    'enter:entered deliver:delivered wonder:wondered cover:covered').split(' ').forEach(function (x) { const a = x.split(':'); EN_PAST[a[0]] = a[1]; });
  // modal verbs: [now, yesterday, tomorrow] (null: no sure English; the label explains the verb instead)
  const EN_MODAL = { can: ['can', 'could', 'will be able to'], must: ['must', 'had to', 'will have to'], may: ['may', null, null], should: ['should', null, null], 'would like': ['would like', null, null] };
  const DANGLING = /\s(for|at|of|with|to|about|from|into)$/;   // "to look at": "he looks at" says nothing, the label explains it
  function en3(v) {   // he works, watches, goes, studies, plays
    if (/(s|x|z|ch|sh|o)$/.test(v)) return v + 'es';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
    return v + 's';
  }
  function enPast(v) {
    if (EN_PAST[v]) return EN_PAST[v];
    if (/e$/.test(v)) return v + 'd';                       // lived, hoped
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ied';   // studied, tried
    if (/^[^aeiouy]*[aeiou][^aeiouwxy]$/.test(v)) return v + v.slice(-1) + 'ed';   // one syllable, one vowel, one consonant: stopped, planned
    if (/^[a-z]+$/.test(v)) return v + 'ed';               // worked, played, visited
    return null;
  }
  // The meaning as a verb: { p: [the 6 persons' English verb], t: [yesterday, now, tomorrow] (he / she / it) }, or null.
  // A part it cannot build is null too.
  function enForms(meaning) {
    const m = String(meaning || '').replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    const lo = m.toLowerCase();
    if (EN_MODAL[lo]) { const x = EN_MODAL[lo]; return { p: [lo, lo, lo, lo, lo, lo], t: [x[1], x[0], x[2]] }; }
    if (!/^to [a-z]/.test(m) || DANGLING.test(m) || !/^[A-Za-z' -]+$/.test(m)) return null;
    const words = m.slice(3).split(' '), head = words[0], tail = words.length > 1 ? ' ' + words.slice(1).join(' ') : '';
    if (!/^[a-z]+$/.test(head)) return null;
    if (head === 'be') return { p: ['am', 'are', 'is', 'are', 'are', 'are'].map(function (x) { return x + tail; }), t: ['was' + tail, 'is' + tail, 'will be' + tail] };
    const s3 = head === 'have' ? 'has' : en3(head), past = enPast(head);
    const p = [head, head, s3, head, head, head].map(function (x) { return x + tail; });
    return { p: p, t: [past ? past + tail : null, s3 + tail, 'will ' + head + tail] };
  }
  // The card keeps what the labels need: the meaning, as written, and its English forms
  // verbs whose English would mislead with a person ("er tut leid" is not "he is sorry"): the label explains them
  const EN_SKIP = { leidtun: 1, stimmen: 1 };
  function english(out, w, v) {
    out.mean = String((w.en || [])[0] || '').replace(/\s*\([^)]*\)/g, '').trim();
    const f = out.mean && !EN_SKIP[w.id] ? enForms(out.mean) : null;
    out.enP = f ? f.p : null; out.enT = f ? f.t : null;
  }
  // The label after a who card: the person chosen (j) with the form, and its English: "er trinkt · he drinks".
  // de, en: the person on the picture (er / sie / es: he / she / it; sie / Sie: they / the polite you); none: the usual one.
  const EN_PRON = ['I', 'you', 'he', 'we', 'you all', 'they'];
  function whoLine(cd, j, de, en) {
    de = (de || PERSONS[j]) + ' ' + cd.forms[j];
    const pron = String(en || EN_PRON[j]).replace(/\s*\(.*\)$/, '');   // "you (polite)": you
    if (cd.enP && cd.enP[j]) return de + ' · ' + pron + ' ' + cd.enP[j];
    return de + ' · ' + cd.id + ' = ' + (cd.mean || '?');
  }
  // The persons a form fits, for an ambiguous one: "spielt = er · ihr" (one person: '')
  function whoAll(cd) { return cd.oks && cd.oks.length > 1 ? cd.form + ' = ' + cd.oks.map(function (i) { return PERSONS[i]; }).join(' · ') : ''; }
  // The label after a timeline card: "hat gearbeitet · worked", or "hat gearbeitet · past of arbeiten (to work)"
  function timeLine(cd) {
    const t = cd.ans, e = cd.enT && cd.enT[t];
    if (e) return cd.form + ' · ' + e;
    return cd.form + ' · ' + ['past', 'present', 'future'][t] + ' of ' + cd.id + (cd.mean ? ' (' + cd.mean + ')' : '');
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
    tenseForm: tenseForm, personsOf: personsOf, optCount: optCount, choices: choices, enForms: enForms, whoLine: whoLine, whoAll: whoAll, timeLine: timeLine };
});
