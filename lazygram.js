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
// The other courses (COURSES below): doors for es (el / la) and el (ο / η / το); the timeline and who from the course's
// own tense tables (es-verbs.js …), Hebrew with its genders (הוא אוכל / היא אוכלת / הם אוכלים) and its past by person;
// eh (English for Hebrew speakers): he / she / they with the English forms built from the word, glossed in Hebrew.
// Their who cards never show two right places (a form of two persons: one of them shown, both named after the answer).
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_LAZYGRAM = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const KNOWN_AT = 0.65;     // a word known this well gets grammar cards (the lower of its lagoon confidence and its meaning)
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

  // ---- the other courses: their doors, times and persons, from the course's own tense tables (es-verbs.js, he-verbs.js …).
  // A person place: i (its form's place in the course's verb table), codes (the persons it stands for: a form is right for
  // a place when one of its persons has that form in any of the course's sets: "אוכל" is הוא now), who (its looks:
  // [picture, pronoun, its gloss], one at random per card, as German er / sie / es), also (more pronouns of the same form,
  // only named after the answer: "come = él · ella · usted"). sets: now (n) and, where the past has its own persons, past (p).
  // t: where the timeline's three forms are (yesterday, now, tomorrow; he / she / it); say: the pronoun said with them.
  const pl = function (i, codes, who, also) { return { i: i, codes: codes, who: who, also: also || [] }; };
  const COURSES = {
    es: { len: 14, doors: [['el', 'der'], ['la', 'die']], times: ['ayer', 'ahora', 'mañana'], t: [8, 2, 12], say: 'él',
      sets: { n: [pl(0, ['I'], [['p_ich', 'yo', 'I']]), pl(1, ['you'], [['p_du', 'tú', 'you']]),
        pl(2, ['he', 'she', 'polite'], [['p_er', 'él', 'he'], ['p_sie', 'ella', 'she'], ['p_formal', 'usted', 'you (polite)']]),
        pl(3, ['we'], [['p_wir', 'nosotros', 'we']]), pl(4, ['youpl'], [['p_ihr', 'vosotros', 'you all']]),
        pl(5, ['they'], [['p_sie_pl', 'ellos', 'they']], ['ellas', 'ustedes'])] } },
    el: { len: 14, doors: [['ο', 'der'], ['η', 'die'], ['το', 'das']], times: ['χθες', 'τώρα', 'αύριο'], t: [8, 2, 12], say: 'αυτός',
      sets: { n: [pl(0, ['I'], [['p_ich', 'εγώ', 'I']]), pl(1, ['you'], [['p_du', 'εσύ', 'you']]),
        pl(2, ['he', 'she', 'it'], [['p_er', 'αυτός', 'he'], ['p_sie', 'αυτή', 'she'], ['p_es', 'αυτό', 'it']]),
        pl(3, ['we'], [['p_wir', 'εμείς', 'we']]), pl(4, ['youpl', 'polite'], [['p_ihr', 'εσείς', 'you all'], ['p_formal', 'εσείς', 'you (polite)']]),
        pl(5, ['they'], [['p_sie_pl', 'αυτοί', 'they']], ['αυτές'])] } },
    ru: { len: 13, times: ['вчера', 'сейчас', 'завтра'], t: [6, 2, 11], say: 'он',
      sets: { n: [pl(0, ['I'], [['p_ich', 'я', 'I']]), pl(1, ['you'], [['p_du', 'ты', 'you']]),
        pl(2, ['he', 'she'], [['p_er', 'он', 'he'], ['p_sie', 'она', 'she']]),
        pl(3, ['we'], [['p_wir', 'мы', 'we']]), pl(4, ['youpl', 'polite'], [['p_ihr', 'вы', 'you all'], ['p_formal', 'Вы', 'you (polite)']]),
        pl(5, ['they'], [['p_sie_pl', 'они', 'they']])],
      p: [pl(6, ['he'], [['p_er', 'он', 'he']]), pl(7, ['she'], [['p_sie', 'она', 'she']]), pl(8, ['they', 'we', 'youpl'], [['p_sie_pl', 'они', 'they']], ['мы', 'вы'])] } },
    pl: { len: 13, times: ['wczoraj', 'teraz', 'jutro'], t: [6, 2, 11], say: 'on',
      sets: { n: [pl(0, ['I'], [['p_ich', 'ja', 'I']]), pl(1, ['you'], [['p_du', 'ty', 'you']]),
        pl(2, ['he', 'she'], [['p_er', 'on', 'he'], ['p_sie', 'ona', 'she']]),
        pl(3, ['we'], [['p_wir', 'my', 'we']]), pl(4, ['youpl'], [['p_ihr', 'wy', 'you all']]),
        pl(5, ['they'], [['p_sie_pl', 'oni', 'they']])],
      p: [pl(6, ['he'], [['p_er', 'on', 'he']]), pl(7, ['she'], [['p_sie', 'ona', 'she']]), pl(8, ['they'], [['p_sie_pl', 'oni', 'they']])] } },
    // Hebrew: now he / she / they (the table has no "they" picture of girls only: הן is left out), the past by person.
    // In writing the past of אתה and את is one form (אכלת): one place, את named after the answer.
    he: { len: 16, rtl: true, times: ['אתמול', 'עכשיו', 'מחר'], t: [7, 0, 13], say: 'הוא',
      sets: { n: [pl(0, ['he'], [['p_er', 'הוא', 'he']]), pl(1, ['she'], [['p_sie', 'היא', 'she']]), pl(2, ['they'], [['p_sie_pl', 'הם', 'they']])],
        p: [pl(4, ['I'], [['p_ich', 'אני', 'I']]), pl(5, ['you'], [['p_du', 'אתה', 'you']], ['את']), pl(7, ['he'], [['p_er', 'הוא', 'he']]),
          pl(8, ['she'], [['p_sie', 'היא', 'she']]), pl(9, ['we'], [['p_wir', 'אנחנו', 'we']])] } },
    // English for Hebrew speakers: no English tense tables; the forms are built from the word ("to eat": eats, eat, ate,
    // will eat, enForms below) for the Hebrew course's verbs only, and the gloss is the Hebrew (הוא אוכל) from its table.
    eh: { len: 16, en: true, times: ['yesterday', 'now', 'tomorrow'], say: 'he', heT: [7, 0, 13],
      sets: { n: [pl(0, ['he'], [['p_er', 'he', 'הוא']]), pl(1, ['she'], [['p_sie', 'she', 'היא']]), pl(2, ['they'], [['p_sie_pl', 'they', 'הם']])] } }
  };
  // a person's place in the English forms (enForms: I, you, he, we, you all, they)
  const EN_AT = { I: 0, you: 1, he: 2, she: 2, it: 2, polite: 1, we: 3, youpl: 4, they: 5 };
  // Does the course have grammar cards? (German: its own data; the English course for German speakers: none yet)
  function has(lang) { return !lang || lang === 'de' || !!COURSES[lang]; }
  // A course's verb: { sets: { n: [a form per place], p: … }, now, past, future, timeOk } or null.
  // eh: the forms built from the English word; heb: the Hebrew glosses (now per place, the three times of הוא).
  function courseVerb(spec, w, f) {
    if (!Array.isArray(f) || f.length !== spec.len || !f.every(function (x) { return typeof x === 'string' && x; })) return null;
    const v = { sets: {} };
    if (spec.en) {
      const e = enForms(w.de);
      if (!e || !e.t[0] || !/^to [a-z]/.test(String(w.de))) return null;
      // "to wash oneself": he washes himself, she washes herself, they wash themselves
      v.sets.n = [own(e.p[2], 'he'), own(e.p[2], 'she'), own(e.p[5], 'they')];
      v.past = own(e.t[0], 'he'); v.now = own(e.t[1], 'he'); v.future = own(e.t[2], 'he');
      v.heb = { n: [f[0], f[1], f[2]], t: spec.heT.map(function (i) { return 'הוא ' + f[i]; }) };
    } else {
      Object.keys(spec.sets).forEach(function (k) { v.sets[k] = spec.sets[k].map(function (p) { return f[p.i]; }); });
      v.past = f[spec.t[0]]; v.now = f[spec.t[1]]; v.future = f[spec.t[2]];
    }
    v.timeOk = v.past !== v.now && v.future !== v.now && v.past !== v.future;
    return v;
  }
  // The places of a set a form is right for: its own, and any whose persons have that form in another set
  function rightPlaces(spec, v, set, form) {
    const codes = {};
    Object.keys(spec.sets).forEach(function (k) { spec.sets[k].forEach(function (p, q) { if (v.sets[k][q] === form) p.codes.forEach(function (c) { codes[c] = true; }); }); });
    const out = [];
    spec.sets[set].forEach(function (p, q) { if (v.sets[set][q] === form || p.codes.some(function (c) { return codes[c]; })) out.push(q); });
    return out;
  }

  // The data for the cards, worked out once: { plural: { id: 'Äpfel' }, verbs: { id: { p: [6 forms], past, future } } }
  // lang: the course (none: German). Another course: no plurals; its verbs from its own tables (eh: the Hebrew ones).
  function tables(words, grammar, verbs, lang) {
    const byId = {}, plural = {}, bad = {}, vb = {};
    if (lang && lang !== 'de') {
      const spec = COURSES[lang] || null;
      (words || []).forEach(function (w) { byId[w.id] = w; });
      if (spec) Object.keys(verbs || {}).forEach(function (id) { const v = byId[id] && courseVerb(spec, byId[id], verbs[id]); if (v) vb[id] = v; });
      return { plural: plural, verbs: vb, lang: lang, spec: spec };
    }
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
  function tenseForm(v, t) { return t === 'now' ? (v.sets ? v.now : v.p[2]) : t === 'past' ? v.past : v.future; }
  // The persons a present form fits (spielt: er and ihr; spielen: wir and sie)
  function personsOf(v, form) { const out = []; v.p.forEach(function (x, i) { if (x === form) out.push(i); }); return out; }

  // A word's grammar items. pic: it has a single picture of its own (the doors and one-or-many cards need one).
  function itemsOf(id, w, tb, pic) {
    const out = [];
    if (!w || w.fn) return out;
    const spec = tb.spec;
    if (pic && (spec ? doorOf(spec, w.art) >= 0 : ARTS[w.art])) out.push('art:' + id);
    if (pic && tb.plural[id]) out.push('pl:' + id);
    const v = tb.verbs[id];
    if (v && spec) {
      if (v.timeOk) TENSES.forEach(function (t) { out.push('tense:' + id + ':' + t); });
      // one item per different form of a set (שותה is הוא and היא: one item), and only when some place is wrong for it
      Object.keys(spec.sets).forEach(function (k) {
        v.sets[k].forEach(function (f, q) {
          if (v.sets[k].indexOf(f) === q && rightPlaces(spec, v, k, f).length < v.sets[k].length) out.push('person:' + id + ':' + k + q);
        });
      });
    } else if (v) {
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
    const out = { kind: k.kind, key: key, id: k.id }, spec = tb.spec;
    if (spec && spec.rtl) out.rtl = true;
    if (k.kind === 'art' && spec) {   // the course's own doors (el / la; ο / η / το), coloured as der / die / das
      if (doorOf(spec, w.art) < 0) return null;
      out.art = w.art; out.bare = w.de; out.full = w.art + ' ' + w.de;
      out.doors = spec.doors.map(function (d) { return d[0]; }); out.doorCls = spec.doors.map(function (d) { return d[1]; });
      return out;
    }
    if (k.kind === 'art') {
      if (!ARTS[w.art]) return null;
      out.art = w.art; out.bare = w.de; out.full = w.art + ' ' + w.de;
      return out;
    }
    if (spec && (k.kind === 'tense' || k.kind === 'person')) return courseCard(out, k, w, tb.verbs[k.id], spec);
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

  function doorOf(spec, art) { return (spec.doors || []).map(function (d) { return d[0]; }).indexOf(art); }
  // A timeline or who card of another course (see card): the timeline as German's (times: the course's words for
  // yesterday / now / tomorrow); who: p is the place in its set, oks every place the form is right for, who the looks of
  // each place, one: exactly one right place is ever shown (choices)
  function courseCard(out, k, w, v, spec) {
    if (!v) return null;
    if (k.kind === 'tense') {
      const t = TENSES.indexOf(k.x);
      if (t < 0 || !v.timeOk) return null;
      out.forms = TENSES.map(function (x) { return tenseForm(v, x); });
      out.form = out.forms[t]; out.ans = t; out.say = spec.say + ' ' + out.form; out.times = spec.times.slice();
      courseEnglish(out, w, v, spec, null);
      return out;
    }
    const m = String(k.x).match(/^([a-z])(\d+)$/), set = m && spec.sets[m[1]], q = m ? +m[2] : -1;
    if (!set || !set[q] || !v.sets[m[1]]) return null;
    out.set = m[1]; out.p = q; out.forms = v.sets[m[1]].slice(); out.form = out.forms[q];
    out.oks = rightPlaces(spec, v, m[1], out.form);
    out.one = true;
    out.who = set.map(function (p) { return p.who.map(function (o) { return o.slice(); }); });
    out.also = [];
    out.oks.forEach(function (r) { set[r].also.forEach(function (a) { if (out.also.indexOf(a) < 0) out.also.push(a); }); });
    out.say = set[q].who[0][1] + ' ' + out.form;
    courseEnglish(out, w, v, spec, set);
    return out;
  }
  // The gloss of a course's verb phrase. English courses for Hebrew speakers: the Hebrew (הוא אוכל). Else the English
  // built from the meaning as for German: enP6 the six English persons (the past set: the past), enP per place.
  function courseEnglish(out, w, v, spec, set) {
    if (spec.en) { out.mean = ''; out.enP = set ? v.heb.n.slice() : null; out.enT = v.heb.t.slice(); return; }
    out.mean = String((w.en || [])[0] || '').replace(/\s*\([^)]*\)/g, '').trim();
    const f = out.mean ? enForms(out.mean) : null;
    out.enT = f ? f.t.map(function (x) { return x && own(x, 'he'); }) : null;
    if (!set) return;
    if (out.set === 'p') {   // the past: one English form (were for you / we / they)
      const past = f && f.t[0];
      out.enP6 = past ? [0, 1, 2, 3, 4, 5].map(function (i) { return /^was( |$)/.test(past) && i !== 0 && i !== 2 ? past.replace(/^was/, 'were') : past; }) : null;
    } else out.enP6 = f ? f.p : null;
    out.enP = out.enP6 ? set.map(function (p) { return own(out.enP6[EN_AT[p.codes[0]]], p.who[0][2]); }) : null;
  }
  // "oneself" / "one's" in an English phrase, for the person: he washes himself, we wash ourselves
  const OWN = { I: ['myself', 'my'], you: ['yourself', 'your'], 'you (polite)': ['yourself', 'your'], he: ['himself', 'his'], she: ['herself', 'her'],
    it: ['itself', 'its'], we: ['ourselves', 'our'], 'you all': ['yourselves', 'your'], they: ['themselves', 'their'] };
  function own(s, who) {
    const x = OWN[who];
    return x && s ? String(s).replace(/\boneself\b/g, x[0]).replace(/\bone's\b/g, x[1]) : s;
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
    if (cd.kind === 'person' && cd.one) {   // another course: the places the form is wrong for, never a second right one
      all = cd.forms.length; right = cd.p;
      wrong = shuf(cd.forms.map(function (f, i) { return i; }).filter(function (i) { return cd.oks.indexOf(i) < 0; }));
      const firsts = [], rest = [], had = {};
      wrong.forEach(function (i) { if (had[cd.forms[i]]) rest.push(i); else { had[cd.forms[i]] = true; firsts.push(i); } });
      wrong = firsts.concat(rest);
      return sorted([right].concat(wrong.slice(0, optCount(conf, all) - 1)));
    } else if (cd.kind === 'person') {
      all = cd.forms.length; right = cd.p;
      wrong = shuf(cd.forms.map(function (f, i) { return i; }).filter(function (i) { return cd.forms[i] !== cd.form; }));
      const firsts = [], rest = [], had = {};   // one of each wrong form first
      wrong.forEach(function (i) { if (had[cd.forms[i]]) rest.push(i); else { had[cd.forms[i]] = true; firsts.push(i); } });
      wrong = firsts.concat(rest);
    } else if (cd.kind === 'tense') {
      all = 3; right = cd.ans; wrong = shuf([0, 1, 2].filter(function (i) { return i !== right; }));
    } else if (cd.kind === 'art') {
      const doors = cd.doors || ['der', 'die', 'das'];
      all = doors.length; right = doors.indexOf(cd.art); wrong = shuf(doors.map(function (d, i) { return i; }).filter(function (i) { return i !== right; }));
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
  // A person with a verb at a time, in English, for a tense form just answered: ('to fry / roast', 'we', 'present') →
  // "we fry / roast"; ('to eat', 'he / she / it', 'past') → "he / she / it ate"; future: "we will fry". who: the person
  // in English as the game shows it (a note in brackets, "they (m.)", is kept); the first one before a slash picks the
  // form. Two meanings at most (most: fewer); one it cannot build is left out; none at all: null (the meaning stays as it was).
  function enSay(meaning, who, tense, most) {
    const w = String(who || '').replace(/\s+/g, ' ').trim(), first = w.replace(/\s*\([^)]*\)/g, '').split(/\s*\/\s*/)[0].trim();
    const at = EN_GLOSS[first], t = ['past', 'present', 'future'].indexOf(tense);
    if (!w || at === undefined || t < 0) return null;
    const parts = String(meaning || '').replace(/\s*\([^)]*\)/g, '').split(/\s*[\/,;·]\s*/).filter(Boolean).slice(0, most || 2);
    const verbs = [];
    parts.forEach(function (m, k) {
      const f = enForms(k && !/^to /.test(m) && !EN_MODAL[m.toLowerCase()] ? 'to ' + m : m);   // "to fry / roast": roast is "to roast"
      if (!f) return;
      let v = t === 1 ? f.p[at] : f.t[t];
      if (v && t === 0 && /^was( |$)/.test(v) && at !== 0 && at !== 2) v = v.replace(/^was/, 'were');   // we were, they were
      v = v && own(v, first);
      if (v && verbs.indexOf(v) < 0) verbs.push(v);
    });
    // "we will fry / roast", not "will fry / will roast"
    if (verbs.length > 1 && verbs.every(function (v) { return /^will /.test(v); })) verbs[1] = verbs[1].slice(5);
    return verbs.length ? w + ' ' + verbs.join(' / ') : null;
  }
  // The label after a who card: the person chosen (j) with the form, and its English: "er trinkt · he drinks".
  // de, en: the person on the picture (er / sie / es: he / she / it; sie / Sie: they / the polite you); none: the usual one.
  const EN_PRON = ['I', 'you', 'he', 'we', 'you all', 'they'];
  const EN_GLOSS = { I: 0, you: 1, 'you (polite)': 1, he: 2, she: 2, it: 2, we: 3, 'you all': 4, they: 5 };
  function whoLine(cd, j, de, en) {
    if (cd.one) {   // another course: the place's pronoun (or the look shown: ella, usted) and its gloss
      const o = cd.who[j][0], d = (de || o[1]) + ' ' + cd.forms[j], g = String(en || o[2]);
      let e = cd.enP && cd.enP[j];
      if (cd.enP6 && EN_GLOSS[g] !== undefined) e = own(cd.enP6[EN_GLOSS[g]], g);   // usted: "you eat", not "you eats"
      if (e) return d + ' · ' + g.replace(/\s*\(.*\)$/, '') + ' ' + e;
      return d + ' · ' + cd.id + ' = ' + (cd.mean || '?');
    }
    de = (de || PERSONS[j]) + ' ' + cd.forms[j];
    const pron = String(en || EN_PRON[j]).replace(/\s*\(.*\)$/, '');   // "you (polite)": you
    if (cd.enP && cd.enP[j]) return de + ' · ' + pron + ' ' + cd.enP[j];
    return de + ' · ' + cd.id + ' = ' + (cd.mean || '?');
  }
  // The persons a form fits, for an ambiguous one: "spielt = er · ihr" (one person: '')
  // Another course: every pronoun of the right places and the ones named only here ("come = él · ella · usted",
  // "אכלת = אתה · את"; one pronoun only: '')
  function whoAll(cd) {
    if (cd.one) {
      const names = [];
      cd.oks.forEach(function (q) { cd.who[q].forEach(function (o) { if (names.indexOf(o[1]) < 0) names.push(o[1]); }); });
      (cd.also || []).forEach(function (a) { if (names.indexOf(a) < 0) names.push(a); });
      return names.length > 1 ? cd.form + ' = ' + names.join(' · ') : '';
    }
    return cd.oks && cd.oks.length > 1 ? cd.form + ' = ' + cd.oks.map(function (i) { return PERSONS[i]; }).join(' · ') : ''; }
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

  return { MANY: MANY, KNOWN_AT: KNOWN_AT, COURSES: COURSES, has: has, SHARE: SHARE, FIRST_RIGHT: FIRST_RIGHT, FIRST_WRONG: FIRST_WRONG, PERSONS: PERSONS, TENSES: TENSES, SPACE: SPACE,
    tables: tables, itemsOf: itemsOf, parse: parse, card: card, clean: clean, confOf: confOf, answer: answer, pick: pick, eligible: eligible,
    tenseForm: tenseForm, personsOf: personsOf, optCount: optCount, choices: choices, enForms: enForms, enSay: enSay, whoLine: whoLine, whoAll: whoAll, timeLine: timeLine };
});
