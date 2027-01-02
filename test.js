// Run with: node test.js
const E = require('./engine.js');
const ALLW = require('./a1.js');
// The grading tests use the words with both cards; the function words have their own checks.
const WORDS = ALLW.filter(function (w) { return !w.fn; });
WORDS.skipped = ALLW.skipped;
const P = Object.assign({}, E.DEFAULTS);
const byId = {};
WORDS.forEach(function (w) { byId[w.id] = w; });

let failed = 0;
function check(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failed++;
  console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : '  got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)));
}
function g(id, dir, typed) { return E.grade(byId[id], dir, typed, WORDS).grade; }

// word list sanity
const ids = WORDS.map(function (w) { return w.id; });
check('unique word ids', new Set(ids).size, ids.length);

// German answers
check('müde exact', g('müde', 'e2d', 'müde'), 'correct');
check('muede digraph', g('müde', 'e2d', 'muede'), 'correct');
check('mude plain vowel', g('müde', 'e2d', 'mude'), 'correct');
check('mde one letter missing', g('müde', 'e2d', 'mde'), 'almost');
check('noun without article is almost', g('Wetter', 'e2d', 'Wetter'), 'almost');
check('noun in lower case is almost', g('Wetter', 'e2d', 'das wetter'), 'almost');
check('adjective needs no article', g('wichtig', 'e2d', 'wichtig'), 'correct');
check('capitalised adjective is almost', g('wichtig', 'e2d', 'Wichtig'), 'almost');
check('English answers ignore capitals', g('Wetter', 'd2e', 'Weather'), 'correct');
check('weter', g('Wetter', 'e2d', 'weter'), 'almost');
check('das Wetter with article', g('Wetter', 'e2d', 'das Wetter'), 'correct');
check('der Wetter wrong article', g('Wetter', 'e2d', 'der Wetter'), 'almost');
check('Gewiter', g('Gewitter', 'e2d', 'Gewiter'), 'almost');
check('two mistakes in a normal word', g('Wetter', 'e2d', 'wetr'), 'wrong');
check('two mistakes in a long word', g('Jahrhundert', 'e2d', 'jarhundet'), 'almost');
check('suess', g('süß', 'e2d', 'suess'), 'correct');
check('sus single s', g('süß', 'e2d', 'sus'), 'almost');
check('Leid for Lied is another word', g('Lied', 'e2d', 'Leid'), 'wrong');
check('noch for nach is another word', g('nach', 'e2d', 'noch'), 'wrong');
check('manchen for machen', g('machen', 'e2d', 'manche'), 'wrong');
check('vor for von, short word', g('von', 'e2d', 'vor'), 'wrong');
check('swapped letters', g('Wolke', 'e2d', 'Wokle'), 'almost');
check('empty answer', g('Wolke', 'e2d', '   '), 'wrong');
check('alternative German answer', g('tun', 'e2d', 'machen'), 'correct');

// English answers
check('to think', g('denken', 'd2e', 'to think'), 'correct');
check('think without to', g('denken', 'd2e', 'Think'), 'correct');
check('second meaning', g('nach', 'd2e', 'to'), 'correct');
check('hint in parentheses not needed', g('ihr', 'd2e', 'you'), 'correct');
check('recieve', g('bekommen', 'd2e', 'recieve'), 'almost');
check('unrelated English', g('bekommen', 'd2e', 'banana'), 'wrong');
check('the weather', g('Wetter', 'd2e', 'the weather'), 'correct');

// ---- a fast answer: more time for longer words
(function () {
  const D = E.DEFAULTS, f = function (t, art) { return E.fastLimit(D, t, art); };
  check('up to four letters: the base', [f('day'), f('work'), f('kalt')], [2, 2, 2]);
  check('half a second for each further letter', [f('water'), f('friend'), f('airplane'), f('telefonieren')], [2.5, 3, 4, 6]);
  check('spaces do not count, an umlaut is one letter', [f('how many'), f('gefährlich')], [3.5, 5]);
  check('an article adds half a second', [f('Tag', true), f('Flugzeug', true), f('Jahrhundert', true)], [2.5, 4.5, 6]);
  check('switched off with the base at 0', E.fastLimit(Object.assign({}, D, { fastSeconds: 0 }), 'airplane'), 0);
})();

// A form that is also another tense through a person the table leaves out.
(function () {
  const HV = require('./he-verbs.js'), SV = require('./es-verbs.js');
  check('Hebrew גרה is she lives and she lived (both in the table now)', [HV['לגור'][1], HV['לגור'][8]], ['גרה', 'גרה']);
  check('Hebrew past and future of היא and את', [HV['לכתוב'][6], HV['לכתוב'][8], HV['לכתוב'][12], HV['לכתוב'][14], HV['לקנות'][8], HV['לקנות'][12]], ['כתבת', 'כתבה', 'תכתבי', 'תכתוב', 'קנתה', 'תקני']);
  check('Hebrew she lived is חיתה (not the present חיה)', HV['לחיות'][8], 'חיתה');
  check('Spanish: hablamos stands in the present and the past of the table', [SV.hablar[3], SV.hablar[9]], ['hablamos', 'hablamos']);
  check('Spanish: comemos and comimos differ', [SV.comer[3], SV.comer[9]], ['comemos', 'comimos']);
  check('Spanish past and future, four persons', [SV.tener.slice(6), SV.levantarse ? SV.levantarse.slice(6, 10) : 'none'],
    [['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tendré', 'tendrás', 'tendrá', 'tendremos'], ['me levanté', 'te levantaste', 'se levantó', 'nos levantamos']]);
  check('Hebrew past and future, six persons', HV['לכתוב'].slice(4), ['כתבתי', 'כתבת', 'כתבת', 'כתב', 'כתבה', 'כתבנו', 'אכתוב', 'תכתוב', 'תכתבי', 'יכתוב', 'תכתוב', 'נכתוב']);
  check('every table is full: Hebrew 16 forms, Spanish 14', [Object.values(HV).every(function (f) { return f.length === 16; }), Object.values(SV).every(function (f) { return f.length === 14; })], [true, true]);
  check('German has none', E.tenseTwins('de', 'machen', ['mache']), {});
})();

// ---- the Hebrew course: the word list, and the grading of a Hebrew answer
(function () {
  const H = require('./hebrew.js'), HW = require('./he-words.js'), HG = require('./he-groups.js'), heCheck = require('./he-check.js');
  const baseGrade = E.grade;
  H.install(E);
  const by = {};
  HW.forEach(function (w) { by[w.id] = w; });
  const hg = function (id, typed) { return E.grade(by[id], 'e2d', typed, HW).grade; };
  check('Hebrew list: no problems', heCheck(HW, HG), []);
  check('Hebrew list: about A2 size, with the textbook words', HW.length >= 1200 && HW.length <= 2200, true);
  check('Hebrew list: 30 groups or more', HG.length >= 30, true);
  check('Hebrew: nikud is stripped', H.strip('שָׁלוֹם'), 'שלום');
  check('Hebrew: a maqaf becomes a space', H.strip('בֵּית־סֵפֶר'), 'בית ספר');
  check('Hebrew: the word is shown as typed, without nikud', E.display(by['שולחן']), 'שולחן');
  H.points = true;
  check('Hebrew: with vowel points on, the same letters with nikud', E.display(by['שולחן']), 'שׁוּלְחָן');
  check('Hebrew: vowel points on a word with holam', E.display(by['מאוד']), 'מְאוֹד');
  check('Hebrew: vowel points never change the letters', HW.every(function (w) { return H.strip(E.display(w)) === w.de; }), true);
  H.points = false;
  check('Hebrew: every word has its pointed everyday spelling (run node he-points-make.js after changing he-words.js)', HW.filter(function (w) { return !require('./he-points.js')[w.id]; }).map(function (w) { return w.id; }), []);
  check('Hebrew: right word', hg('שלום', 'שלום'), 'correct');
  check('Hebrew: typed with nikud counts the same', hg('שלום', 'שָׁלוֹם'), 'correct');
  check('Hebrew: regular letter for a final one', hg('שלום', 'שלומ'), 'correct');
  check('Hebrew: final letter for a regular one', hg('ילד', 'ילד'), 'correct');
  check('Hebrew: final letter inside the word', hg('כלב', 'ךלב'), 'correct');
  check('Hebrew: quotes, geresh and extra spaces are ignored', hg('בית ספר', '  בית   ספר" '), 'correct');
  check('Hebrew: maqaf typed between the words', hg('בית ספר', 'בית־ספר'), 'correct');
  check('Hebrew: the everyday spelling', hg('שולחן', 'שולחן'), 'correct');
  check('Hebrew: the spelling of the pointed word', hg('שולחן', 'שלחן'), 'correct');
  check('Hebrew: a typo is an almost', hg('שולחן', 'שולחמ'), 'almost');
  check('Hebrew: no typo allowed in a three-letter word', hg('כלב', 'כלד'), 'wrong');
  check('Hebrew: another word is wrong', hg('שלום', 'תודה'), 'wrong');
  check('Hebrew: empty answer', E.grade(by['שלום'], 'e2d', '  ', HW).empty, true);
  check('Hebrew: transliteration counts', hg('שלום', 'shalom'), 'correct');
  check('Hebrew: transliteration, capitals and a doubled vowel', hg('שלום', 'Shaloom'), 'correct');
  check('Hebrew: transliteration, kh for ch', hg('לחם', 'lekhem'), 'correct');
  check('Hebrew: transliteration, h for ch', hg('לחם', 'lehem'), 'correct');
  check('Hebrew: transliteration, ts for tz and no apostrophe', hg('צהריים', 'tsohorayim'), 'correct');
  check('Hebrew: transliteration, two words as one', hg('בית ספר', 'beit-sefer'), 'correct');
  check('Hebrew: transliteration with a typo is an almost', hg('שולחן', 'shulchin'), 'almost');
  check('Hebrew: wrong transliteration', hg('שלום', 'toda'), 'wrong');
  check('Hebrew: a right transliteration shows the Hebrew word', E.grade(by['שלום'], 'e2d', 'shalom', HW).target, 'שלום');
  H.acceptTransliteration = false;
  check('Hebrew: the switch turns transliteration off', hg('שלום', 'shalom'), 'wrong');
  H.acceptTransliteration = true;
  check('Hebrew: two words written alike, each is right for itself', [hg('אם', 'אם'), hg('אם~em', 'אם')], ['correct', 'correct']);
  check('Hebrew: a slip that is exactly another word is a confusion', E.grade(by['אם~em'], 'e2d', 'im', HW).grade, 'wrong');
  check('Hebrew → English: meaning', E.grade(by['שלום'], 'd2e', 'hello', HW).grade, 'correct');
  check('Hebrew → English: wrong meaning', E.grade(by['שלום'], 'd2e', 'table', HW).grade, 'wrong');
  check('Hebrew: difficulty comes from the word', [E.difficulty({ de: 'x', en: ['x'], diff: 3 }), HW.every(function (w) { return E.difficulty(w) === w.diff; })], [3, true]);
  check('German grading is untouched by the Hebrew course', [g('Haus', 'e2d', 'das Haus'), g('Haus', 'e2d', 'Haus'), g('Haus', 'd2e', 'house')], ['correct', 'almost', 'correct']);
  check('German words are shown as before', E.display(byId['Haus']), 'das Haus');
})();

// ---- a finished group practised again: each card once, shuffled, the bar by cards answered
(function () {
  let seed = 7;
  const rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const cards = [];
  ['a', 'b', 'c', 'd'].forEach(function (id) { cards.push({ id: id, dir: 'd2e', v: 1 }, { id: id, dir: 'e2d', v: 1 }); });
  cards.push({ id: 'e', dir: 'd2e', v: 1 });   // a function word: one way only
  const run = E.againRun(cards, rnd), key = function (c) { return c.id + '|' + c.dir; };
  check('again: every card of the group once, nothing else', [run.n, run.done, run.q.map(key).sort().join(' ')], [9, 0, cards.map(key).sort().join(' ')]);
  check('again: never the same word twice in a row', run.q.some(function (c, i) { return i && c.id === run.q[i - 1].id; }), false);
  check('again: the cards are copies (the group\'s own list untouched)', [run.q[0].v, cards.length], [undefined, 9]);
  let n = 0, firsts = {};
  for (let k = 0; k < 40; k++) { seed = k + 1; firsts[key(E.againRun(cards, rnd).q[0])] = 1; }
  check('again: the order is shuffled (many different first cards)', Object.keys(firsts).length >= 5, true);
  const shares = [];
  for (let c = E.againNext(run); c; c = E.againNext(run)) { n++; E.againAnswered(run); shares.push(Math.round(E.againShare(run) * 100)); }
  check('again: taken one by one, the bar fills by cards answered and the run ends', [n, shares[0], shares[8], E.againOver(run), E.againNext(run)], [9, 11, 100, true, null]);
  E.againAnswered(run);
  check('again: never past full, and an empty run is over', [E.againShare(run), E.againOver(E.againRun([], rnd)), E.againShare(null)], [1, true, 0]);
  const one = E.againRun([{ id: 'x', dir: 'd2e' }, { id: 'x', dir: 'e2d' }], rnd);
  check('again: a single word keeps both its cards (back to back is all there is)', one.q.length, 2);
})();

// ---- the group bar: every step forward is seen, but it never runs far ahead of the real share
(function () {
  const r3 = function (x) { return Math.round(x * 1000) / 1000; };
  check('bar: drawn as it is the first time', E.barShow(null, 0.3), 0.3);
  check('bar: a big step is the real share', r3(E.barShow({ show: 0.3, real: 0.3 }, 0.4)), 0.4);
  check('bar: a tiny step still moves it a visible bit', r3(E.barShow({ show: 0.3, real: 0.3 }, 0.302)), 0.325);
  check('bar: tiny steps never take it more than 4% ahead', r3(E.barShow({ show: 0.34, real: 0.302 }, 0.304)), 0.344);
  check('bar: no step, it holds (a lost bit goes quietly, never below the real share nor 4% above it)',
    [r3(E.barShow({ show: 0.325, real: 0.302 }, 0.302)), r3(E.barShow({ show: 0.325, real: 0.302 }, 0.28)), r3(E.barShow({ show: 0.2, real: 0.2 }, 0.1))], [0.325, 0.32, 0.14]);
  check('bar: full only when the group is', [E.barShow({ show: 0.98, real: 0.975 }, 0.98), E.barShow({ show: 0.9, real: 0.9 }, 1)], [0.99, 1]);
})();

// Picture cards: the things in each picture found among each course's words by their main English meaning.
(function () {
  const fs = require('fs'), PIC = require('./pics.js'), ST = require('./starter.js');
  const lists = { de: require('./a2.js'), he: require('./he-words.js'), es: require('./es-words.js') };
  const all = {};
  PIC.pics.forEach(function (p) { p.tags.forEach(function (t) { all[t] = true; }); });
  const maps = {};
  Object.keys(lists).forEach(function (c) {
    maps[c] = PIC.map(lists[c]);
    console.log('     pictures, ' + c + ': ' + Object.keys(maps[c]).length + ' of ' + Object.keys(all).length + ' things have a word');
  });
  check('pictures: every course finds a word for at least 100 things', Object.keys(lists).filter(function (c) { return Object.keys(maps[c]).length < 100; }), []);
  ['de', 'he'].forEach(function (c) {   // the travel words of step 2 are in the pictures
    const step = ST[c][1].words, want = ['water', 'coffee', 'bread', 'hotel', 'station', 'toilet', 'street'];
    check('pictures, ' + c + ': step 2 words in pictures', want.map(function (t) { return (maps[c][t] || []).filter(function (id) { return step.indexOf(id) >= 0; }).length > 0; }), want.map(function () { return true; }));
  });
  check('pictures, de: a noun is not a verb (train is Zug, not trainieren; rain is Regen)', [maps.de.train, maps.de.rain], [['Zug'], ['Regen']]);
  check('pictures, de: der Star is no star in the sky', maps.de.star, undefined);
  check('pictures: every picture is there, at most 90 KB', PIC.pics.filter(function (p) { const f = 'pics/' + p.f + '.webp'; return !fs.existsSync(f) || fs.statSync(f).size > 90 * 1024; }).map(function (p) { return p.f; }), []);
  // single-word pictures: a thing to a noun, a doing to a verb
  const one = { de: PIC.singleMap(lists.de), he: PIC.singleMap(lists.he) };
  check('single pictures, de: coffee, ticket, swim, run', [one.de.coffee, one.de.ticket, one.de.swim, one.de.run], [['Kaffee'], ['Fahrkarte', 'Ticket'], ['schwimmen'], ['laufen']]);
  check('single pictures, he: coffee, ticket, swim, run', [one.he.coffee, one.he.ticket, one.he.swim, one.he.run], [['קפה'], ['כרטיס'], ['לשחות'], ['לרוץ']]);
  check('single pictures: every picture is there, at most 60 KB', PIC.singles.filter(function (p) { const f = 'pics/s/' + p.f + '.webp'; return !fs.existsSync(f) || fs.statSync(f).size > 60 * 1024; }).map(function (p) { return p.f; }), []);
})();
// English for German speakers (en-words.js): the German course turned around.
(function () {
  const EN = require('./en-words.js'), ST = require('./starter.js'), by = {};
  EN.forEach(function (w) { by[w.id] = w; });
  const de = ALLW.filter(function (w) { return !w.fn; });
  check('english course: every German word but the grammar words, same ids', [EN.length, EN.every(function (w) { return !!byId[w.id] || ALLW.some(function (x) { return x.id === w.id; }); })], [de.length, true]);
  check('english course: over 1400 words', EN.length > 1400, true);
  check('english course: the word is English, its meaning German with its article', [by.Uhr.de, by.Uhr.en[0], by.arbeiten.de], ['clock', 'die Uhr', 'to work']);
  check('english course: British spelling first, American also right', [by.Nachbar.de, E.grade(by.Nachbar, 'e2d', 'neighbor', EN).grade], ['neighbour', 'correct']);
  const eg = function (id, dir, typed) { return E.grade(by[id], dir, typed, EN).grade; };
  check('english course: "to" may be left out, capitals do not matter', [eg('arbeiten', 'e2d', 'work'), eg('arbeiten', 'e2d', 'to work'), eg('Montag', 'e2d', 'monday')], ['correct', 'correct', 'correct']);
  check('english course: another meaning counts, a typo is almost', [eg('Uhr', 'e2d', 'watch'), eg('Uhr', 'e2d', 'clok'), eg('Uhr', 'e2d', 'house')], ['correct', 'almost', 'wrong']);
  check('english course: a, an, the optional', [eg('übermorgen', 'e2d', 'the day after tomorrow'), eg('Apfel', 'e2d', 'an apple')], ['correct', 'correct']);
  check('english course: the German meaning with or without its article, umlauts optional', [eg('Uhr', 'd2e', 'Uhr'), eg('Uhr', 'd2e', 'die uhr'), eg('müde', 'd2e', 'mude'), eg('Straße', 'd2e', 'Strasse')], ['correct', 'correct', 'correct', 'correct']);
  check('english course: the other German word for the same English word: try again', eg('Zahl', 'd2e', 'die Nummer'), 'retry');
  check('english course: the beginner steps are the German ones, with English sentences', [ST.en.length, ST.en[0].words.join(), ST.en[2].sents[0][0], ST.en.every(function (g) { return g.words.every(function (id) { return !!by[id]; }); })], [10, ST.de[0].words.join(), 'I would like water', true]);
  const PIC = require('./pics.js');
  check('english course: pictures find their words by the English word', [PIC.map(EN).train, PIC.singleMap(EN).coffee], [['Zug'], ['Kaffee']]);
})();

// ---- the two-word cards of the Lazy Lagoon (lazyvocab.js decoys): another REAL word of the course, a look-alike or one of the topic
(function () {
  const L = require('./lazyvocab.js'), PX = require('./pics.js');
  const W = require('./a2.js'), by = {};
  W.forEach(function (w) { by[w.id] = w; });
  const lazyIds = Object.keys(PX.lazyMap(W));
  let seed = 11;
  const rng = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const means = function (w) { return w.en.map(E.normEn); };
  let made = 0, notReal = 0, same = 0, sameMeaning = 0, look = 0, topic = 0, none = 0, bothCards = 0, bothLook = 0, broadTopic = 0;
  const real = {};
  W.forEach(function (w) { real[E.display(w)] = true; });
  lazyIds.forEach(function (id) {
    const w = by[id], c = L.decoys(E, w, W);
    for (let k = 0; k < 6; k++) {
      const d = L.decoy(c, rng);
      if (!d) { none++; continue; }
      made++;
      if (!real[E.display(d.w)] || W.indexOf(d.w) < 0) notReal++;
      if (d.w === w || d.w.de.toLowerCase() === w.de.toLowerCase()) same++;
      if (means(d.w).some(function (m) { return means(w).indexOf(m) >= 0; })) sameMeaning++;
      if (d.kind === 'look') look++; else topic++;
      if (d.kind === 'topic' && c.broad && c.look.length) broadTopic++;
      if (c.look.length && c.topic.length && !c.broad) { bothCards++; if (d.kind === 'look') bothLook++; }
    }
  });
  check('two-word cards: a real course word, never the word, never one of its meanings, nearly every lagoon word has one',
    [made > lazyIds.length * 6 * 0.95, notReal, same, sameMeaning, broadTopic], [true, 0, 0, 0, 0]);
  check('two-word cards: both kinds good → about half look-alikes (' + bothLook + ' of ' + bothCards + ')', [bothCards > 1000, Math.abs(bothLook / bothCards - 0.5) < 0.05], [true, true]);
  const pick = function (id, kind) { const c = L.decoys(E, by[id], W); return (c[kind] || []).map(function (x) { return x.de; }); };
  check('look-alikes truly close: Lied → Leid, schön → schon; Apfel (no close one) → a fruit',
    [pick('Lied', 'look'), pick('schön', 'look'), pick('Apfel', 'look').length, pick('Apfel', 'topic').indexOf('Birne') >= 0],
    [['Leid'], ['schon'], 0, true]);
  check('never a related meaning: einladen and die Einladung (invite / invitation) are not each other\'s other word',
    [pick('einladen', 'look').indexOf('Einladung'), pick('Einladung', 'topic').indexOf('einladen')], [-1, -1]);
  check('edits: a swap of two neighbours counts once', [L.edits('lied', 'leid'), L.edits('schule', 'schnee'), L.edits('abc', 'abc')], [1, 2, 0]);
  // fallback: only one kind good → that one; a broad topic gives way to a good look-alike; none → a one-word card
  const fake = function (look, topic, broad) { return { look: look, topic: topic, broad: broad }; };
  const kinds = function (c) { const o = {}; for (let k = 0; k < 40; k++) { const d = L.decoy(c, rng); o[d ? d.kind : 'none'] = 1; } return Object.keys(o).sort().join(); };
  check('two-word fallback: one kind → that one, broad topic only without a look-alike, none → one word',
    [kinds(fake([W[0]], [], false)), kinds(fake([], [W[1]], false)), kinds(fake([W[0]], [W[1]], true)), kinds(fake([], [W[1]], true)), kinds(fake([], [], false)), kinds(fake([W[0]], [W[1]], false))],
    ['look', 'topic', 'look', 'topic', 'none', 'look,topic']);
  check('two-word cards: a function word gets none', [L.decoy(L.decoys(E, W.filter(function (w) { return w.fn; })[0], W), rng)], [null]);
  // several(): the 4-way cards' and the 4-way word checks' other words: look-alikes first, then the topic, each once, as ok allows
  const sv = function (c, n, ok) { return L.several(c, n, ok, rng).map(function (x) { return x.de; }); };
  const A = W[0], B = W[1], C = W[2], D = W[3];
  check('4-way others: look-alikes first, then the topic, no word twice, at most n, ok() can refuse (and sees the ones taken)',
    [sv(fake([A], [B, C, D], false), 3).length, sv(fake([A], [B], false), 3)[0], sv(fake([A], [B], false), 3).length, sv(fake([A, B], [A, B], false), 4).length,
      sv(fake([A], [B, C], false), 3, function (x) { return x !== B; }), sv(fake([], [A, B, C], false), 3, function (x, taken) { return taken.length < 1; }).length, sv(null, 3).length],
    [3, A.de, 2, 2, [A.de, C.de], 1, 0]);
  // the real lists: Lied's 4-way others start with its look-alike Leid, none of them means what Lied means
  const lied = L.several(L.decoys(E, by.Lied, W), 3, null, rng);
  check('4-way others of Lied: Leid first, three of them, never a word of its meaning', [lied[0].de, lied.length, lied.some(function (x) { return means(x).some(function (m) { return means(by.Lied).indexOf(m) >= 0; }); })], [ 'Leid', 3, false]);
})();

// ---- the Lazy Lagoon's cards by the combo (games/lazy.js kindOf): two words from 4, from 8 4-way and two-word take turns
(function () {
  const was = global.window;
  global.window = {};
  require('./games/lazy.js');
  const G = global.window.KW_GAMES.lazy;
  global.window = was;
  const w = { decoy: { text: 'x' } }, w0 = {}, four = [{}, {}, {}];
  const k = function (c, s) { return G.kindOf(c, s); };
  check('lagoon cards: combo 3 one word, 4 two words, 7 two words, 8 4-way, 9 two words, 10 4-way',
    [k({ w: w, four: four }, 3), k({ w: w, four: four }, 4), k({ w: w, four: four }, 7), k({ w: w, four: four }, 8), k({ w: w, four: four }, 9), k({ w: w, four: four }, 10)],
    ['one', 'two', 'two', 'four', 'two', 'four']);
  check('lagoon cards: no other word → 4-way from 8 at every combo; no 3 other pictures → two words; a word check stays a word check',
    [k({ w: w0, four: four }, 9), k({ w: w0, four: four }, 5), k({ w: w, four: [{}, {}] }, 8), k({ w: w, check: { right: 'a' }, four: four }, 8), G.TWO_AT, G.FOUR_AT],
    ['four', 'one', 'two', 'check', 4, 8]);
  check('heard cards: two pictures, or four where the combo has a 4-way card; on a two-word slot two pictures; a word check never heard',
    [k({ w: w, listen: true }, 2), k({ w: w, four: four, listen: true }, 5), k({ w: w, four: four, listen: true }, 8), k({ w: w, four: four, listen: true }, 9), k({ w: w0, four: four, listen: true }, 9), k({ w: w, check: { right: 'a' }, listen: true }, 0), k({ w: w0, listen: true }, 6)],
    ['listen', 'listen', 'listen4', 'listen', 'listen4', 'check', 'listen']);
  check('heard kinds (a heard one or many too); a heard right swipe earns a few more points',
    [G.heard('listen'), G.heard('listen4'), G.heard('gplear'), G.heard('four'), G.heard('two'), G.EAR_BONUS > 0], [true, true, true, false, false, true]);
  // a grammar card with two choices only (a weak item: "gestern / morgen") is laid out as a word card: one above, one below
  check('lagoon grammar cards: two choices (timeline, doors, persons) up / down as a word card; three or more keep their rows; one or many is a word card anyway',
    [G.duoOf('gtense', [0, 2]), G.duoOf('gart', [1, 2]), G.duoOf('gperson', [0, 3]), G.duoOf('gtense', [0, 1, 2]), G.duoOf('gart', undefined), G.duoOf('gperson', [0, 1, 2, 3]), G.duoOf('gpl', [0, 1]), G.duoOf('two', [0, 1])],
    [true, true, true, false, false, false, false, false]);
  check('lagoon grammar cards: the timeline and the doors with all three choices two above, one below (a phone); two, the persons and the others not',
    [G.trioOf('gtense', [0, 1, 2]), G.trioOf('gart', [0, 1, 2]), G.trioOf('gtense', undefined), G.trioOf('gtense', [0, 2]), G.trioOf('gperson', [0, 1, 2]), G.trioOf('gpl', [0, 1, 2])],
    [true, true, true, false, false, false]);
  // the keys on a PC: an arrow picks the target that way from the word (or from the one with the focus ring); Tab's order
  const P = G.pickDir, two = [{ x: 0, y: -200 }, { x: 0, y: 200 }], side = [{ x: -380, y: 0 }, { x: 380, y: 0 }];
  check('lagoon keys: up / down on a phone card, left / right nothing; on a wide card left / right, up nothing',
    [P(two, 'up', -1), P(two, 'down', -1), P(two, 'left', -1), P(two, 'right', -1), P(side, 'left', -1), P(side, 'right', -1), P(side, 'up', -1)], [0, 1, -1, -1, 0, 1, -1]);
  const g4 = [{ x: -110, y: -200 }, { x: 110, y: -200 }, { x: -110, y: 200 }, { x: 110, y: 200 }];
  check('lagoon keys: 2x2 from the word: up the upper left, down the lower left; from the ring: its neighbour that way, else from the word',
    [P(g4, 'up', -1), P(g4, 'down', -1), P(g4, 'right', 0), P(g4, 'down', 1), P(g4, 'left', 3), P(g4, 'up', 3), P(g4, 'up', 0), P(g4, 'right', 1)], [0, 2, 1, 3, 2, 1, 0, 1]);
  const ring = [{ x: 0, y: -250 }, { x: 330, y: 0 }, { x: -330, y: 0 }, { x: 0, y: 250 }];   // the wide 4-way card: above, right, left, below
  check('lagoon keys: the wide 4-way card, each arrow its own picture; a door row: up the middle door, left and right its sides when they are round the word',
    [P(ring, 'up', -1), P(ring, 'right', -1), P(ring, 'left', -1), P(ring, 'down', -1), P([{ x: -150, y: -220 }, { x: 0, y: -220 }, { x: 150, y: -220 }], 'up', -1), P([{ x: -300, y: 0 }, { x: 0, y: -260 }, { x: 300, y: 0 }], 'left', -1), P([], 'up', -1), P(two, 'sideways', -1)],
    [0, 1, 2, 3, 1, 0, -1, -1]);
  check('lagoon keys: the timeline below: down the middle, left yesterday, right tomorrow; 6 persons: up the middle one above',
    [P([{ x: -230, y: 210 }, { x: 0, y: 210 }, { x: 230, y: 210 }], 'down', -1), P([{ x: -230, y: 210 }, { x: 0, y: 210 }, { x: 230, y: 210 }], 'left', -1), P([{ x: -230, y: 210 }, { x: 0, y: 210 }, { x: 230, y: 210 }], 'right', -1),
      P([{ x: -120, y: -200 }, { x: 0, y: -200 }, { x: 120, y: -200 }, { x: -120, y: 200 }, { x: 0, y: 200 }, { x: 120, y: 200 }], 'up', -1)], [1, 0, 2, 1]);
  check('lagoon Tab order: line by line left to right; round the word clockwise from the left',
    [G.tabOrder(g4, false), G.tabOrder(two, false), G.tabOrder(ring, true), G.tabOrder(side, true), G.tabOrder([{ x: 0, y: -260 }, { x: -300, y: 4 }, { x: 300, y: 0 }], true)],
    [[0, 1, 2, 3], [0, 1], [2, 0, 1, 3], [0, 1], [1, 0, 2]]);
})();

// ---- the sticker book (stickers.js): a sticker per word of a map country, collected for good
(function () {
  const SK = require('./stickers.js');
  const known = function (id) { return id === 'Hund'; }, checked = { Katze: true };
  check('stickers: collected when a friend (or more) in the cards, or its lagoon word check passed; else not',
    [SK.qualifies('Hund', known, checked), SK.qualifies('Katze', known, checked), SK.qualifies('Maus', known, checked), SK.qualifies('Maus', null, null)], [true, true, false, false]);
  // an old save (from before the book): the first sweep fills it from what is known, quietly; later ones get the "new" dot
  const ids = ['Hund', 'Katze', 'Maus'], old = SK.clean(undefined, true), fresh = SK.clean(undefined, false);
  check('stickers: an old save is marked for a quiet back-fill, a new game is not', [!!old.back, !!fresh.back, SK.total(fresh)], [true, false, 0]);
  const first = SK.sweep(old, ids, known, checked, '2026-12-14');
  check('stickers: the back-fill takes the known and the checked words, with no dot, once', [first, old.got, SK.freshN(old), !!old.back], [['Hund', 'Katze'], { Hund: '2026-12-14', Katze: '2026-12-14' }, 0, false]);
  const later = SK.sweep(old, ids, function (id) { return id === 'Hund' || id === 'Maus'; }, checked, '2026-12-15');
  check('stickers: a word known well later comes in with a dot (no showcase); the ones in already stay as they were', [later, old.got.Maus, old.fresh, old.got.Hund], [['Maus'], '2026-12-15', { Maus: 1 }, '2026-12-14']);
  SK.sweep(old, ids, function () { return false; }, {}, '2026-12-16');
  check('stickers: kept for good (a word forgotten later keeps its sticker)', SK.total(old), 3);
  check('stickers: the dot goes once the book was looked at', (SK.seen(old), SK.freshN(old)), 0);
  // persistence: what is saved comes back the same; anything broken is cleaned
  check('stickers: saved and loaded, the same', SK.clean(JSON.parse(JSON.stringify(old))), old);
  check('stickers: a broken save is cleaned (days cut to the date, unknown days kept as collected, dots only for collected ones)',
    SK.clean({ got: { a: '2026-01-02T10:00', b: 5, c: null, d: {} }, fresh: { a: 1, zz: 1 }, back: 'yes' }), { v: 1, got: { a: '2026-01-02', b: '' }, fresh: { a: 1 } });
  check('stickers: junk instead of a collection: an empty one', [SK.clean('junk'), SK.clean([1, 2])], [{ v: 1, got: {}, fresh: {}, back: false }, { v: 1, got: {}, fresh: {}, back: false }]);
  // the lagoon's path: a new sticker once, no dot (it is shown at the end of the round)
  const st = SK.clean(null);
  check('stickers: a passed word check adds its sticker once, without a dot', [SK.add(st, 'Hund', '2026-12-14', false), SK.add(st, 'Hund', '2026-12-15', false), st.got.Hund, SK.freshN(st)], [true, false, '2026-12-14', 0]);
  // per country: its words' stickers, collected of them, full (gold frame) only with every one
  const W = require('./a2.js'), by = {};
  W.forEach(function (w) { if (w.topic) (by[w.topic] = by[w.topic] || []).push(w.id); });
  const t = Object.keys(by).find(function (k) { return by[k].length >= 6; }), page = by[t], book = SK.clean(null);
  page.slice(0, 3).forEach(function (id) { SK.add(book, id, '2026-12-14'); });
  SK.add(book, 'not-in-this-country', '2026-12-14');
  check('stickers: a country counts only its own words (' + t + ')', SK.count(book, page), { n: page.length, got: 3, full: false });
  page.forEach(function (id) { SK.add(book, id, '2026-12-14'); });
  check('stickers: every word of the country collected: the page is full (gold frame)', SK.count(book, page), { n: page.length, got: page.length, full: true });
  check('stickers: one missing is not full; a country with no words is never full', [SK.count(book, page.concat(['x'])).full, SK.count(book, []).full], [false, false]);
  check('stickers: the day is the local date, padded', SK.day(new Date(2026, 0, 5)), '2026-01-05');
  // a page's order: collected first (the new ones first of those), then the empty slots; each group as listed
  const ws = [{ id: 'a' }, { id: 'b', got: true }, { id: 'c', got: true, fresh: true }, { id: 'd' }, { id: 'e', got: true }, { id: 'f', got: true, fresh: true }];
  check('stickers: a page shows the new stickers, then the other collected ones, then the empty slots', SK.order(ws).map(function (w) { return w.id; }), ['c', 'f', 'b', 'e', 'a', 'd']);
  check('stickers: the order leaves the list itself as it was; no words: none', [ws.map(function (w) { return w.id; }).join(''), SK.order(undefined)], ['abcdef', []]);
})();

// ---- the lagoon's grammar cards (lazygram.js): doors, one or many, the timeline, who is doing it
(function () {
  const LG = require('./lazygram.js'), LZ = require('./lazyvocab.js'), PX = require('./pics.js');
  const W = require('./a2.js'), GR = require('./grammar.js').GRAMMAR, VB = require('./verbs.js').VERBS;
  const by = {};
  W.forEach(function (w) { by[w.id] = w; });
  const pc = function (v) { return v === null ? null : Math.round(v * 1000) / 10; };
  const tb = LG.tables(W, GR, VB), lm = PX.lazyMap(W), single = function (id) { return !!(lm[id] && lm[id].single); };
  // eligibility: 55% of the word's own lagoon confidence (as the listening cards), never a word not swiped yet
  check('grammar cards: only words at 65% or more', [LG.eligible(0.649), LG.eligible(0.65), LG.eligible(0.9), LG.eligible(null), LG.KNOWN_AT], [false, true, true, false, 0.65]);
  // the items of a word, each with its own key
  check('grammar items: a noun with a picture and a plural, a noun with no plural, a verb (one person item per different form)',
    [LG.itemsOf('Mann', by.Mann, tb, true), LG.itemsOf('Hund', by.Hund, tb, true), LG.itemsOf('Hund', by.Hund, tb, false), LG.itemsOf('arbeiten', by.arbeiten, tb, false)],
    [['art:Mann', 'pl:Mann'], ['art:Hund'], [], ['tense:arbeiten:past', 'tense:arbeiten:now', 'tense:arbeiten:future', 'person:arbeiten:ich', 'person:arbeiten:du', 'person:arbeiten:er', 'person:arbeiten:wir']]);
  check('grammar keys parse back', [LG.parse('tense:arbeiten:past'), LG.parse('pl:Mann'), LG.parse('person:leidtun:wir').id], [{ kind: 'tense', id: 'arbeiten', x: 'past' }, { kind: 'pl', id: 'Mann', x: '' }, 'leidtun']);
  const cd = function (k) { return LG.card(k, by[LG.parse(k).id], tb); };
  check('grammar cards: der Mann / die Männer; arbeiten yesterday / now / tomorrow',
    [cd('art:Mann').full, cd('pl:Mann').one, cd('pl:Mann').many, cd('tense:arbeiten:past').forms, cd('tense:arbeiten:future').ans, cd('tense:arbeiten:past').say],
    ['der Mann', 'der Mann', 'die Männer', ['hat gearbeitet', 'arbeitet', 'wird arbeiten'], 2, 'er hat gearbeitet']);
  // ambiguous forms: every right person is accepted
  check('who: arbeitet is er and ihr, arbeiten wir and sie, kann ich and er, arbeitest only du',
    [cd('person:arbeiten:er').oks, cd('person:arbeiten:wir').oks, cd('person:können:ich').oks, cd('person:arbeiten:du').oks, cd('person:arbeiten:er').form],
    [[2, 4], [3, 5], [0, 2], [1], 'arbeitet']);
  let amb = 0, miss = 0;
  Object.keys(tb.verbs).forEach(function (v) {
    LG.itemsOf(v, by[v], tb, false).filter(function (k) { return /^person/.test(k); }).forEach(function (k) {
      const c = cd(k);
      VB[v][0].forEach(function (f, i) { if (f === c.form && c.oks.indexOf(i) < 0) miss++; });
      if (c.oks.length > 1) amb++;
    });
  });
  check('who: over every verb, no person with the same form is ever left out (' + amb + ' ambiguous forms, all accepted)', [miss, amb > 200], [0, true]);
  // grammar items have their own small ladder (0..4): right one up, wrong one down; how sure it is: step / 4
  const z = LZ.clean();
  const a1 = LG.answer(z.gram, 'art:Mann', true), a2 = LG.answer(z.gram, 'art:Mann', true), p1 = LG.answer(z.gram, 'pl:Mann', false), p2 = LG.answer(z.gram, 'pl:Mann', true);
  check('grammar steps: its own per item (first right step 1, then up one; first wrong step 0)', [a1.before, a1.after, a2.after, p1.after, p2.after], [null, 0.25, 0.5, 0, 0.25]);
  const a3 = LG.answer(z.gram, 'art:Mann', false);
  check('grammar miss: one step down, the other item stays', [a3.after, LG.confOf(z.gram, 'pl:Mann')], [0.25, 0.25]);
  const kept = LZ.clean(JSON.parse(JSON.stringify(z)));
  check('grammar state: a save keeps it, an old save (engine cards) loads empty', [LG.confOf(kept.gram, 'art:Mann'), Object.keys(LZ.clean({ gram: { v: 1, cards: { 'art:Mann|d2e': { c: 0.5 } } } }).gram).length, LZ.clean({ gram: 'junk' }).gram], [0.25, 0, {}]);
  // the pick leans to weak items; the last cards' words wait
  const g = { 'art:Hund': { step: 4, n: 5 }, 'art:Katze': { step: 0, n: 2 } };
  let sd = 5, weak = 0;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 1000; i++) if (LG.pick(g, ['art:Hund', 'art:Katze'], [], rng) === 'art:Katze') weak++;
  check('grammar pick: a weak item far more often than a strong one, a recent word waits', [weak > 900, LG.pick(g, ['art:Hund', 'art:Katze'], ['pl:Katze'], rng)], [true, 'art:Hund']);
  // data sanity: every plural and verb form used is in the data, word for word
  const gramPl = {};
  GR.forEach(function (x) { if (x[2] === 'plural') (gramPl[x[1]] = gramPl[x[1]] || []).push(x[3][0]); });
  const plBad = Object.keys(tb.plural).filter(function (id) { const k = by[id].art + ' ' + id; return !gramPl[k] || gramPl[k].some(function (f) { return f !== tb.plural[id]; }); });
  const plPic = Object.keys(tb.plural).filter(single);
  let formBad = 0, timeBad = 0, nItems = 0;
  Object.keys(tb.verbs).forEach(function (v) {
    LG.itemsOf(v, by[v], tb, false).forEach(function (k) {
      nItems++;
      const c = cd(k);
      if (c.kind === 'person' && VB[v][0][c.p] !== c.form) formBad++;
      if (c.kind === 'tense') {
        if ([VB[v][1], VB[v][0][2], VB[v][2]][c.ans] !== c.form) formBad++;
        if (new Set(c.forms).size !== 3) timeBad++;
      }
    });
  });
  const nouns = W.filter(function (w) { return !w.fn && /^(der|die|das)$/.test(w.art) && single(w.id); }).length;
  check('grammar data: plurals from the grammar sentences (one form each), every verb form from the tense tables, three different times',
    [plBad, formBad, timeBad, Object.keys(tb.plural).length >= 30, plPic.length >= 20, Object.keys(tb.verbs).length >= 250, nouns > 400, cd('pl:Nacht').many, cd('pl:Dorf').many], [[], 0, 0, true, true, true, true, 'die Nächte', 'die Dörfer']);
  const fs = require('fs'), gp = function (f) { return fs.existsSync(__dirname + '/' + f); };
  const gpics = ['p_ich', 'p_du', 'p_er', 'p_sie', 'p_es', 'p_wir', 'p_ihr', 'p_sie_pl', 'p_formal', 't_gestern', 't_jetzt', 't_morgen'].filter(function (f) { return !gp('pics/g/' + f + '.webp'); });
  check('grammar pictures: every person and time picture is there; every real "many" picture belongs to a noun with a plural and a picture',
    [gpics, LG.MANY.filter(function (id) { const c = cd('pl:' + id); return !c || !gp(c.manyPic) || !single(id); })], [[], []]);
  console.log('     (German: ' + nouns + ' nouns with a picture for the doors, ' + plPic.length + ' with a plural and a picture, ' + Object.keys(tb.verbs).length + ' verbs, ' + nItems + ' verb items)');
  // the choices grow with the item's own confidence: 2 below 30%, 3 to 60%, 4 to 85%, then all (6 persons; 3 times, 3 doors)
  check('grammar choices: how many by confidence (never answered: as 0)',
    [null, 0, 0.29, 0.3, 0.59, 0.6, 0.85, 0.86, 1].map(function (c) { return LG.optCount(c, 6); }).concat([null, 0.29, 0.3, 0.9].map(function (c) { return LG.optCount(c, 3); })),
    [2, 2, 2, 3, 3, 4, 4, 6, 6, 2, 2, 3, 3]);
  // exactly one right person among those shown (fewer than all); the wrong ones have another form; all six once it is known
  let oneBad = 0, sizeBad = 0, allBad = 0, nCards = 0, distinctBad = 0;
  Object.keys(tb.verbs).forEach(function (v) {
    LG.itemsOf(v, by[v], tb, false).filter(function (k) { return /^person/.test(k); }).forEach(function (k) {
      const c = cd(k), wrongForms = new Set(c.forms.filter(function (f) { return f !== c.form; })).size;
      [0, 0.4, 0.7].forEach(function (conf, q) {
        for (let r = 0; r < 4; r++) {
          nCards++;
          const sh = LG.choices(c, conf, rng), want = Math.min([2, 3, 4][q], 1 + c.forms.filter(function (f) { return f !== c.form; }).length);
          if (sh.filter(function (i) { return c.forms[i] === c.form; }).length !== 1 || sh.indexOf(c.p) < 0) oneBad++;
          if (sh.length !== want || sh.some(function (i, j) { return j && sh[j - 1] >= i; })) sizeBad++;
          const wf = sh.filter(function (i) { return i !== c.p; }).map(function (i) { return c.forms[i]; });
          if (new Set(wf).size < Math.min(wf.length, wrongForms)) distinctBad++;   // different wrong forms first
        }
      });
      if (JSON.stringify(LG.choices(c, 0.9, rng)) !== '[0,1,2,3,4,5]') allBad++;
    });
  });
  check('grammar choices: who, over every verb (' + nCards + ' cards): one right person shown, 2 / 3 / 4 in order, different wrong forms, all 6 at 90%',
    [oneBad, sizeBad, distinctBad, allBad], [0, 0, 0, 0]);
  const tc = cd('tense:arbeiten:future'), ac = cd('art:Mann');
  const t2 = LG.choices(tc, 0.1, rng), d2 = LG.choices(ac, null, rng);
  check('grammar choices: the timeline and the doors show 2 (the right one and one other) below 30%, then all 3',
    [t2.length, t2.indexOf(2) >= 0, LG.choices(tc, 0.3, rng), d2.length, d2.indexOf(0) >= 0, LG.choices(ac, 0.5, rng), LG.choices(cd('pl:Mann'), 0, rng)], [2, true, [0, 1, 2], 2, true, [0, 1, 2], null]);
  // the label after a match: the phrase with its English, or what the verb means; never made-up English
  check('grammar phrase: who and timeline, with the English built from the meaning',
    [LG.whoLine(cd('person:trinken:er'), 2), LG.whoLine(cd('person:trinken:er'), 2, 'sie', 'she'), LG.whoLine(cd('person:trinken:wir'), 5, 'Sie', 'you (polite)'), LG.whoLine(cd('person:sein:ich'), 0),
      LG.whoLine(cd('person:studieren:er'), 2), LG.whoLine(cd('person:können:ich'), 4), LG.whoAll(cd('person:spielen:er')), LG.whoAll(cd('person:spielen:du')),
      LG.timeLine(cd('tense:arbeiten:past')), LG.timeLine(cd('tense:trinken:past')), LG.timeLine(cd('tense:planen:past')), LG.timeLine(cd('tense:können:future')), LG.timeLine(cd('tense:sehen:now'))],
    ['er trinkt · he drinks', 'sie trinkt · she drinks', 'Sie trinken · you drink', 'ich bin · I am', 'er studiert · he studies', 'ihr könnt · you all can', 'spielt = er · ihr', '',
      'hat gearbeitet · worked', 'hat getrunken · drank', 'hat geplant · planned', 'wird können · will be able to', 'sieht · sees']);
  check('grammar phrase: what it cannot build surely, it explains',
    [LG.whoLine(cd('person:ansehen:er'), 2), LG.whoLine(cd('person:leidtun:ich'), 0), LG.timeLine(cd('tense:dürfen:past')), LG.timeLine(cd('tense:ansehen:past'))],
    ['er sieht an · ansehen = to look at', 'ich tue leid · leidtun = to be sorry', 'durfte · past of dürfen (may)', 'hat angesehen · past of ansehen (to look at)']);
  // a tense form answered: the person and the verb in English, at its time ("wir braten" → "we fry / roast")
  const ES_ = LG.enSay, P6 = ['I', 'you', 'he / she / it', 'we', 'you all', 'they'];
  check('tense form English: every person at every time (to fry / roast)',
    ['present', 'past', 'future'].map(function (t) { return P6.map(function (p) { return ES_('to fry / roast', p, t); }); }),
    [['I fry / roast', 'you fry / roast', 'he / she / it fries / roasts', 'we fry / roast', 'you all fry / roast', 'they fry / roast'],
      ['I fried / roasted', 'you fried / roasted', 'he / she / it fried / roasted', 'we fried / roasted', 'you all fried / roasted', 'they fried / roasted'],
      ['I will fry / roast', 'you will fry / roast', 'he / she / it will fry / roast', 'we will fry / roast', 'you all will fry / roast', 'they will fry / roast']]);
  check('tense form English: irregular verbs, be, have, modals, -s and -es, oneself',
    [ES_('to eat', 'he / she / it', 'past'), ES_('to go', 'we', 'past'), ES_('to write', 'I', 'past'), ES_('to be', 'we', 'past'), ES_('to be', 'I', 'past'), ES_('to be', 'you all', 'present'),
      ES_('to have', 'he / she / it', 'present'), ES_('can', 'I', 'past'), ES_('must', 'they', 'future'), ES_('to watch', 'he / she', 'present'), ES_('to study', 'she', 'present'),
      ES_('to stop', 'we', 'past'), ES_('to wash oneself', 'we', 'present'), ES_('to seek, search', 'you all', 'present'), ES_('to seek / search', 'he / she / it', 'present', 1)],
    ['he / she / it ate', 'we went', 'I wrote', 'we were', 'I was', 'you all are', 'he / she / it has', 'I could', 'they will have to', 'he / she watches', 'she studies',
      'we stopped', 'we wash ourselves', 'you all seek / search', 'he / she / it seeks']);
  check('tense form English: Hebrew persons keep their note; what it cannot build is null',
    [ES_('to eat', 'they (m.)', 'present'), ES_('to eat', 'you (f.)', 'past'), ES_('to look at', 'we', 'present'), ES_('may', 'I', 'past'), ES_('to eat', 'nobody', 'present'), ES_('to eat', 'we', 'later'), ES_('to look at / to watch', 'I', 'present')],
    ['they (m.) eat', 'you (f.) ate', null, null, null, null, 'I watch']);
  let phraseBad = [], fallbacks = 0, lines = 0;
  const EN = /^(I|you|he|she|it|we|you all|they) [a-z][A-Za-z' ]*$/, TEN = /^[a-z][A-Za-z' ]*$/;
  Object.keys(tb.verbs).forEach(function (v) {
    const c = cd('person:' + v + ':ich');
    [0, 1, 2, 3, 4, 5].forEach(function (j) {
      lines++;
      const l = LG.whoLine(c, j), cut = l.indexOf(' · '), de = l.slice(0, cut), en = l.slice(cut + 3);
      if (de !== LG.PERSONS[j] + ' ' + VB[v][0][j]) phraseBad.push(l);
      else if (en === v + ' = ' + c.mean) fallbacks++;
      else if (!EN.test(en) || (j === 2 && !/^he (is|has|can|must|may|should|would like|[a-z]+s)( |$)/.test(en))) phraseBad.push(l);
    });
    if (!tb.verbs[v].timeOk) return;
    ['past', 'now', 'future'].forEach(function (x, t) {
      lines++;
      const tcd = cd('tense:' + v + ':' + x), l = LG.timeLine(tcd), en = l.slice(l.indexOf(' · ') + 3);
      if (l.indexOf(tcd.form + ' · ') !== 0) phraseBad.push(l);
      else if (en === ['past', 'present', 'future'][t] + ' of ' + v + ' (' + tcd.mean + ')') fallbacks++;
      else if (!TEN.test(en) || (t === 2 && !/^will /.test(en))) phraseBad.push(l);
    });
  });
  check('grammar phrase: every verb (' + lines + ' labels) gives a phrase of person + verb or the explanation (' + fallbacks + ' explained)', [phraseBad.slice(0, 5), fallbacks <= 45], [[], true]);
  // the game: a grammar card is what its grammar says, at any combo
  const was = global.window;
  global.window = {};
  delete require.cache[require.resolve('./games/lazy.js')];
  require('./games/lazy.js');
  const G = global.window.KW_GAMES.lazy;
  global.window = was;
  const gk = function (kind, listen, st) { return G.kindOf({ w: { decoy: { text: 'x' } }, four: [{}, {}, {}], gram: { kind: kind, listen: listen } }, st); };
  check('lagoon grammar cards: doors, one or many (and heard), timeline, who; the combo does not change them',
    [gk('art', false, 0), gk('pl', false, 5), gk('pl', true, 8), gk('tense', false, 9), gk('person', false, 4), G.DOORS, G.PERS], ['gart', 'gpl', 'gplear', 'gtense', 'gperson', ['der', 'die', 'das'], LG.PERSONS]);
})();

// ---- the lagoon's grammar cards in the other courses (lazygram.js COURSES): es, he, eh
(function () {
  const LG = require('./lazygram.js'), HV = require('./he-verbs.js');
  const C = {
    es: [require('./es-words.js'), require('./es-verbs.js')],
    he: [require('./he-words.js'), HV], eh: [require('./eh-words.js'), HV]
  };
  let sd = 11;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const kinds = {};
  const T = {};
  Object.keys(C).forEach(function (L) {
    const W = C[L][0], V = C[L][1], tb = LG.tables(W, [], V, L), by = {}, k = {};
    W.forEach(function (w) { by[w.id] = w; });
    T[L] = { tb: tb, by: by, cd: function (key) { return LG.card(key, by[LG.parse(key).id], tb); } };
    let none = 0, oneBad = 0, sizeBad = 0, formBad = 0, n = 0, timeBad = 0;
    W.forEach(function (w) {
      LG.itemsOf(w.id, w, tb, true).forEach(function (key) {
        const c = T[L].cd(key);
        k[c ? c.kind : 'none'] = (k[c ? c.kind : 'none'] || 0) + 1;
        if (!c) { none++; return; }
        if (c.kind === 'tense' && new Set(c.forms).size !== 3) timeBad++;
        if (c.kind === 'person' && L !== 'eh') {   // the form is the table's, word for word
          const spec = LG.COURSES[L], f = V[c.id][spec.sets[c.set][c.p].i];
          if (f !== c.form) formBad++;
        }
        if (c.kind === 'art' || c.kind === 'tense' || c.kind === 'person') {
          [null, 0.1, 0.4, 0.7, 0.95].forEach(function (conf) {
            for (let r = 0; r < 3; r++) {
              n++;
              const sh = LG.choices(c, conf, rng), all = c.kind === 'person' ? c.forms.length : c.kind === 'art' ? c.doors.length : 3;
              const rights = sh.filter(function (i) { return c.kind === 'person' ? c.oks.indexOf(i) >= 0 : c.kind === 'art' ? c.doors[i] === c.art : i === c.ans; });
              if (rights.length !== 1 || sh.indexOf(c.kind === 'art' ? c.doors.indexOf(c.art) : c.kind === 'tense' ? c.ans : c.p) < 0) oneBad++;
              const wrongs = c.kind === 'person' ? all - c.oks.length : all - 1;
              if (sh.length !== Math.min(LG.optCount(conf, all), 1 + wrongs) || sh.length < 2) sizeBad++;
            }
          });
        }
      });
    });
    kinds[L] = Object.keys(k).sort().join(' ');
    check('lagoon grammar ' + L + ': every item makes a card, forms from the tables, three different times, exactly one right choice shown, 2 / 3 / 4 / all as German (' + n + ' cards)',
      [none, formBad, timeBad, oneBad, sizeBad], [0, 0, 0, 0, 0]);
  });
  check('lagoon grammar: which card kinds each course gets (doors where the course has articles)', kinds,
    { es: 'art person tense', he: 'person tense', eh: 'person tense' });
  check('lagoon grammar: German stays as it was, the English course for German speakers has none', [LG.has('de'), LG.has('es'), LG.has('eh'), LG.has('en')], [true, true, true, false]);
  // doors: es el / la (two: always two doors)
  const es = T.es, he = T.he, eh = T.eh;
  const esArt = es.cd('art:' + Object.keys(es.by).find(function (id) { return es.by[id].art === 'la' && !es.by[id].fn; }));
  check('lagoon doors: Spanish la / el, two doors at any confidence',
    [esArt.doors, esArt.doorCls, LG.choices(esArt, 0.95, rng).length, LG.choices(esArt, null, rng).length,
      LG.itemsOf('los', { id: 'x', art: 'los', de: 'x' }, es.tb, true)],
    [['el', 'la'], ['der', 'die'], 2, 2, []]);
  // Hebrew: the present by gender and number, the past by person; RTL
  const h0 = he.cd('person:לאכול:n0'), h1 = he.cd('person:לאכול:n1'), h2 = he.cd('person:לאכול:n2');
  check('lagoon who, Hebrew: הוא אוכל / היא אוכלת / הם אוכלים, one right each, right to left, the phrase in English',
    [h0.form, h1.form, h2.form, h0.oks, h1.oks, h2.oks, h0.rtl, h0.who.map(function (o) { return o[0][1]; }), LG.whoLine(h1, 1), LG.whoLine(h2, 2), h0.say, LG.whoAll(h0)],
    ['אוכל', 'אוכלת', 'אוכלים', [0], [1], [2], true, ['הוא', 'היא', 'הם'], 'היא אוכלת · she eats', 'הם אוכלים · they eat', 'הוא אוכל', '']);
  // שותה is הוא and היא: one item, the other never shown with it, both named after; the past of אתה and את is one form
  const sh = he.cd('person:לשתות:n0'), hp = he.cd('person:לאכול:p1');
  const shShown = [0.1, 0.5, 0.95].map(function (c) { return LG.choices(sh, c, rng); });
  check('lagoon who, Hebrew: שותה (he and she) shows one of them only and names both; אכלת = אתה · את',
    [LG.itemsOf('לשתות', he.by['לשתות'], he.tb, false).filter(function (k) { return /^person:[^:]+:n/.test(k); }), sh.oks, shShown.every(function (s) { return s.indexOf(1) < 0 && s.indexOf(0) >= 0; }), LG.whoAll(sh),
      hp.form, LG.whoAll(hp), LG.whoLine(hp, 1), LG.whoLine(he.cd('person:לאכול:p2'), 2)],
    [['person:לשתות:n0', 'person:לשתות:n2'], [0, 1], true, 'שותה = הוא · היא', 'אכלת', 'אכלת = אתה · את', 'אתה אכלת · you ate', 'הוא אכל · he ate']);
  check('lagoon timeline, Hebrew: אכל / אוכל / יאכל said with הוא; ישן / ישן (the same past and present): no timeline',
    [he.cd('tense:לאכול:past').forms, he.cd('tense:לאכול:future').say, he.cd('tense:לאכול:past').times, LG.timeLine(he.cd('tense:לאכול:past')), LG.itemsOf('לישון', he.by['לישון'], he.tb, false).filter(function (k) { return /^tense/.test(k); })],
    [['אכל', 'אוכל', 'יאכל'], 'הוא יאכל', ['אתמול', 'עכשיו', 'מחר'], 'אכל · ate', []]);
  // Spanish usted / él: one place, named after the answer; usted gets the English of "you"
  const ec = es.cd('person:respirar:n2');
  check('lagoon who, Spanish: respira is él / ella / usted (one place), its English per look',
    [ec.form, ec.oks, LG.whoAll(ec), LG.whoLine(ec, 2), LG.whoLine(ec, 2, 'ella', 'she'), LG.whoLine(ec, 2, 'usted', 'you (polite)'), LG.whoAll(es.cd('person:respirar:n5')), LG.whoAll(es.cd('person:respirar:n0'))],
    ['respira', [2], 'respira = él · ella · usted', 'él respira · he breathes', 'ella respira · she breathes', 'usted respira · you breathe', 'respiran = ellos · ellas · ustedes', '']);
  // eh: he / she / they with the English forms, glossed in Hebrew; eats is he and she
  const e0 = eh.cd('person:לאכול:n0'), e2 = eh.cd('person:לאכול:n2'), ew = eh.cd('person:להתרחץ:n1');
  check('lagoon who, English for Hebrew speakers: he eats / they eat, the gloss in Hebrew, eats never shown twice',
    [e0.form, e0.oks, e2.form, LG.whoLine(e0, 0), LG.whoLine(e2, 2), LG.whoAll(e0), [0.1, 0.5, 0.95].every(function (c) { const s = LG.choices(e0, c, rng); return s.indexOf(1) < 0 && s.length === 2; }),
      ew.form, LG.timeLine(eh.cd('tense:לאכול:past')), eh.cd('tense:לאכול:future').form],
    ['eats', [0, 1], 'eat', 'he eats · הוא אוכל', 'they eat · הם אוכלים', 'eats = he · she', true, 'washes herself', 'ate · הוא אכל', 'will eat']);
})();

// An ordering card done: each word of the sentence finds the game's word for its meaning (höre → hören, Tage → Tag).
(function () {
  const WS = require('./words.js'), VB = require('./verbs.js').VERBS, all = {};
  const list = Array.isArray(WS) ? WS : (WS.WORDS || global.WORDS || []);
  list.forEach(function (w) { const k = w.de.toLowerCase(); if (!(k in all)) all[k] = w.id; });
  const cands = function (ids) { return ids.map(function (id) { const f = VB[id]; return { id: id, de: id, forms: f ? [].concat(f[0], f[1], f[2]) : [] }; }); };
  const tw = function (tok, ids) { return E.tokenWord(tok, cands(ids), all); };
  check('sentence words to game words: a form, a plural, the word itself, a verb form unlike its base, unknown, not a longer word',
    [tw('höre', ['hören', 'nichts']), tw('Tage', ['verbringen', 'Tag', 'Meer']), tw('nichts', ['hören', 'nichts']), tw('weiß', ['wer', 'wissen']), tw('xyzq', ['hören']), E.tokenWord('sie', [{ id: 'sieben', de: 'sieben' }], {})],
    ['hören', 'Tag', 'nichts', 'wissen', null, null]);
  // a heard ordering card's English tiles: punctuation off, contractions one tile, the first word small unless I or a name
  check('English tiles: punctuation off, the first word small',
    E.enTiles('Soon it will be too late.'), ['soon', 'it', 'will', 'be', 'too', 'late']);
  check('English tiles: contractions and hyphens stay one tile, quotes and dashes go',
    E.enTiles('"Don\'t worry – it\'s a well-known place," she said.'), ['don\'t', 'worry', 'it\'s', 'a', 'well-known', 'place', 'she', 'said']);
  check('English tiles: I and a name keep their capital; nothing: none',
    [E.enTiles("I'm tired."), E.enTiles('I am here!'), E.enTiles('Anna is at home.', { Anna: true }), E.enTiles('Where is Tom?', { Tom: true }), E.enTiles(''), E.enTiles('...')],
    [["I'm", 'tired'], ['I', 'am', 'here'], ['Anna', 'is', 'at', 'home'], ['where', 'is', 'Tom'], [], []]);
  check('English tiles: a time keeps its colon, a question mark and three dots go',
    E.enTiles('Is it 3:30 already...?'), ['is', 'it', '3:30', 'already']);
})();

// English for Hebrew speakers (eh-words.js): the Hebrew course turned around; its sentences, its Hebrew interface.
(function () {
  const fs = require('fs'), EH = require('./eh-words.js'), HEW = require('./he-words.js'), ST = require('./starter.js'), by = {};
  EH.forEach(function (w) { by[w.id] = w; });
  // [notes] every Hebrew word, same ids; a word alike but for gender (שנים עשר: twelve) is in the one kept (שתים עשרה), its Hebrew a meaning there
  const M = EH.merged || {}, heIds = HEW.filter(function (w) { return !M[w.id]; }).map(function (w) { return w.id; }).join('|');
  check('hebrew speakers: every Hebrew word, same ids (the merged ones in the word kept)', [EH.length + Object.keys(M).length, EH.map(function (w) { return w.id; }).join('|') === heIds,
    Object.keys(M).filter(function (id) { const k = by[M[id]], h = HEW.find(function (x) { return x.id === id; }); return !k || k.en.indexOf(h.de) < 0; })], [HEW.length, true, []]);
  check('hebrew speakers [notes]: twelve is typed "twelve", either Hebrew is right; a note shows beside the word, never typed',
    [by['שתים עשרה'].de, !!by['שנים עשר'], M['שנים עשר'], E.grade(by['שתים עשרה'], 'd2e', 'שנים עשר', EH).grade, E.grade(by['שתים עשרה'], 'd2e', 'שתים עשרה', EH).grade,
      by['אתה'].de, by['אתה'].note, by['אתם'].note, by['אביב'].de, by['אביב'].note, by['למזוג'].full],
    ['twelve', false, 'שתים עשרה', 'correct', 'correct', 'you', 'singular', 'plural', 'spring', 'season', 'to pour (a drink)']);
  check('hebrew speakers: every word has English, and Hebrew without nikud as its meaning', EH.filter(function (w) {
    return !/[a-z]/i.test(w.de) || !w.en.length || !w.en.every(function (m) { return /[א-ת]/.test(m) && !/[\u0591-\u05C7]/.test(m); }) || w.ml !== 'he';
  }).map(function (w) { return w.id; }), []);
  const h0 = HEW.find(function (w) { return w.id === 'שולחן'; }) || HEW[0];
  check('hebrew speakers: the word is the first English meaning, the meaning the Hebrew word', [by[h0.id].de, by[h0.id].en[0], by['לעבוד'].de], [h0.en[0], h0.de, 'to work']);
  const heBy = {};
  HEW.forEach(function (w) { heBy[w.id] = w; });
  check('hebrew speakers: same difficulty, topics and groups (the level is the English word\'s: en-levels.js)', [EH.every(function (w) { return w.diff === heBy[w.id].diff && w.topic === heBy[w.id].topic; }), EH.groups.length > 90], [true, true]);
  const eg = function (id, dir, typed) { return E.grade(by[id], dir, typed, EH).grade; };
  check('hebrew speakers: English typed: "to" and capitals optional, a typo is almost', [eg('לעבוד', 'e2d', 'work'), eg('לעבוד', 'e2d', 'To Work'), eg('שולחן', 'e2d', 'tabel'), eg('שולחן', 'e2d', 'chair')], ['correct', 'correct', 'almost', 'wrong']);
  check('hebrew speakers: Hebrew typed: nikud and final letters do not matter', [eg('שולחן', 'd2e', 'שולחן'), eg('שולחן', 'd2e', 'שֻׁלְחָן'), eg('שולחן', 'd2e', 'שולחנ'), eg('שולחן', 'd2e', 'כיסא')], ['correct', 'correct', 'correct', 'wrong']);
  check('hebrew speakers: British and American spelling both right', [by['צבע'] && by['צבע'].de, by['צבע'] && E.grade(by['צבע'], 'e2d', 'color', EH).grade, by['שכן'] && E.grade(by['שכן'], 'e2d', 'neighbor', EH).grade], ['colour', 'correct', 'correct']);
  const audio = EH.audio, fileOk = Object.keys(audio).every(function (id) { return /^audio-[a-z]+(-en)?\/[a-z0-9-]+$/.test(audio[id]); });
  check('hebrew speakers: English recordings for most words, from the English recordings', [Object.keys(audio).length > 1500, fileOk], [true, true]);
  check('hebrew speakers: the beginner steps are the Hebrew ones, with English sentences', [ST.eh.length, ST.eh[0].words.join(), ST.eh[2].sents[0][0], ST.eh.every(function (g) { return g.words.every(function (id) { return !!by[id]; }); })], [10, ST.he[0].words.join(), 'I want water', true]);
  const SE = require('./eh-sentences.js');
  check('hebrew speakers: ordering sentences in English with Hebrew, of words of the course', [SE.length > 4000, SE.every(function (t) { return /[a-z]/i.test(t[0]) && /[א-ת]/.test(t[1]) && !/[a-z]/i.test(t[1]) && t[2].length && t[2].every(function (id) { return !!by[id]; }); })], [true, true]);
  const PIC = require('./pics.js');
  check('hebrew speakers: pictures find their words by the English word', [PIC.singleMap(EH).coffee], [['קפה']]);
  // the Hebrew interface: every text the German one has (ui-de.js and the sticker book's)
  const ctx = { self: {} }; ctx.self.self = ctx.self;
  ['ui-de.js', 'ui-he.js'].forEach(function (f) { require('vm').runInNewContext(fs.readFileSync(f, 'utf8'), ctx.self); });
  const DE = Object.assign({}, ctx.self.KW_UI_DE), HE = ctx.self.KW_UI_HE;
  const st = fs.readFileSync('stickers.js', 'utf8').match(/Object\.assign\(root\.KW_UI_DE, (\{[\s\S]*?\})\);/);
  if (st) Object.assign(DE, require('vm').runInNewContext('(' + st[1] + ')'));
  check('hebrew interface: every German text is there in Hebrew (missing listed)', Object.keys(DE).filter(function (k) { return !(k in HE); }), []);
  check('hebrew interface: the same {names} in each text', Object.keys(HE).filter(function (k) {
    const v = function (s) { return (String(s).match(/\{[a-z]\}/g) || []).sort().join(); };
    return v(HE[k]) !== v(DE[k] !== undefined ? DE[k] : k) && v(HE[k]) !== v(k);
  }), []);
  ctx.self.KW_UI_LANG = 'he'; ctx.self.KW_COURSE = { id: 'eh' };
  check('hebrew interface: KW_T in Hebrew, with the names of the languages', [ctx.self.KW_T('{n} words', { n: 3 }), ctx.self.KW_T('In German'), ctx.self.KW_T('Body · group 2')], ['3 מילים', 'באנגלית', 'גוף · קבוצה 2']);
})();

// ---- the ladder's half-word steps: the start of the word given, then its end (E.halfHint)
(function () {
  const A = require('./a1.js'), by = {};
  A.forEach(function (w) { by[w.id] = w; });
  // the end half: rounded up, never the whole word; the article stands in front and is never part of it
  check('half hint: end of a noun, its article in front', E.halfHint(by['Bahnhof'], 'e2d', 'end'), { pre: 'der ', post: 'nhof' });
  check('half hint: the end of a phrase never starts after its space (the typed part ends with a letter)', E.halfHint({ en: ['to be on the way'] }, 'd2e', 'end'), { pre: 'to ', post: ' the way' });
  check('half hint: end of an odd word is rounded up', E.halfHint(by['Mittwoch'], 'e2d', 'end').post, 'woch');
  check('half hint: the start, as before', E.halfHint(by['Bahnhof'], 'e2d', 'start'), { pre: 'der Bahn', post: '' });
  check('half hint: a Hint press adds one letter in front of the end', E.halfHint(by['Bahnhof'], 'e2d', 'end', 1).post, 'hnhof');
  check('half hint: a one-letter meaning (I) gives nothing of itself, it is typed', E.halfHint(by['ich'], 'd2e', 'start'), { pre: '', post: '' });
  check('half hint: never the whole word', [E.halfHint(by['Bahnhof'], 'e2d', 'end', 20).post, E.halfHint({ de: 'ab' }, 'e2d', 'end').post, E.halfHint({ de: 'a' }, 'e2d', 'end').post], ['ahnhof', 'b', '']);
  check('half hint: English "to" stays in front', E.halfHint(by['arbeiten'], 'd2e', 'end'), { pre: 'to ', post: 'rk' });
  // grading: the answer is the article, what was typed and the end
  const gr = function (w, dir, typedPart) { const h = E.halfHint(w, dir, 'end'); return E.grade(w, dir, h.pre + typedPart + h.post, A).grade; };
  check('half hint: typed start + end is right', gr(by['Bahnhof'], 'e2d', 'Bah'), 'correct');
  check('half hint: a slip in the typed start is almost', gr(by['Mittwoch'], 'e2d', 'Mitw'), 'almost');
  check('half hint: a wrong start is wrong', gr(by['Bahnhof'], 'e2d', 'Fl'), 'wrong');
  check('half hint: typed start + end, English side', [gr(by['Bahnhof'], 'd2e', 'sta'), gr(by['arbeiten'], 'd2e', 'wo')], ['correct', 'correct']);
  // Hebrew: the end of the word is its left part on screen; the halves are letters of the typed spelling
  const HW = require('./he-words.js'), hw = HW.find(function (w) { return w.id === 'שולחן'; });
  const hh = E.halfHint(hw, 'e2d', 'end');
  check('half hint: Hebrew end, rounded up', [hh.pre, hh.post], ['', 'לחן']);
  check('half hint: Hebrew start + end is right', E.grade(hw, 'e2d', 'שו' + hh.post, HW).grade, 'correct');
})();
// The note cards (rounds.js): a round is done when the friends made in it reach its goal; the game's own notes come before it, in turn.
(function () {
  const R = require('./rounds.js');
  check('rounds: done at the goal, not before, not without a round', [R.due({ base: [], goal: 5 }, 5), R.due({ base: [], goal: 5 }, 6), R.due({ base: [], goal: 5 }, 4), R.due(null, 9), R.due({ goal: 5 }, 9)], [true, true, false, false, false]);
  check('circles: days in a row (a first day, the same day again, the next day, after a gap)',
    [R.days(null, 'Tue', 'Mon'), R.days({ last: 'Tue', run: 3 }, 'Tue', 'Mon'), R.days({ last: 'Mon', run: 3 }, 'Tue', 'Mon'), R.days({ last: 'Sat', run: 3 }, 'Tue', 'Mon')],
    [{ last: 'Tue', run: 1 }, { last: 'Tue', run: 3 }, { last: 'Tue', run: 4 }, { last: 'Tue', run: 1 }]);
  check('circles: welcome back after an hour away or on a new day, not on a first visit or a short pause',
    [R.away(0, 5e6, 3600000, true), R.away(1e6, 1e6 + 600000, 3600000, false), R.away(1e6, 1e6 + 3700000, 3600000, false), R.away(1e6, 1e6 + 1000, 3600000, true)], [false, false, true, true]);
  const q = [{ t: 'step done' }, { t: 'next step' }], round = function () { return { t: 'round' }; };
  check('rounds: the queued notes first, then the round, then nothing', [R.take(q, round).t, R.take(q, round).t, R.take(q, round).t, R.take(q, function () { return null; }), R.take([], null)], ['step done', 'next step', 'round', null, null]);
  // a new A1 game: the warm-up's 5 friends are named on its end card; the round's end card names only the friends made after it
  const r = { base: [], goal: 10 }, warm = ['Haus', 'Freund', 'Familie', 'heute', 'essen'];
  R.seen(r, warm.concat(['gestern']), warm);   // the warm-up's end card (gestern: named there, not a friend yet)
  const now = warm.concat(['Mann', 'Frau', 'gestern', 'spät', 'bald']), got = R.gained(r, now);
  check('rounds: a group end card\'s friends count for the goal, but the round\'s end card does not name them again',
    [got.length, R.due(r, got.length), R.named(r, got), r.seen], [10, true, ['Mann', 'Frau', 'gestern', 'spät', 'bald'], warm]);
  check('rounds: friends there at the start do not count; an old round without seen names all; a card named twice is kept once',
    [R.gained({ base: ['Haus'] }, ['Haus', 'Mann']), R.named({ base: [] }, ['Mann']), R.seen({ seen: ['Haus'] }, ['Haus', 'Mann'], ['Haus', 'Mann'])], [['Mann'], ['Mann'], ['Haus', 'Mann']]);
})();

// Question and answer cards (qa.js): the bank, which pairs may come, the form each comes in, how a round is made.
(function () {
  const QA = require('./qa.js'), S = { start: 0.15, seenAt: 0.35, readAt: 0.6, listenAt: 0.72, writeAt: 0.84 }, all = {};   // the old sentence numbers qa.js still reads
  require('./a2.js').forEach(function (w) { all[w.id] = w; });
  const P = QA.PAIRS;
  check('qa: unique questions', new Set(P.map(function (p) { return p.key; })).size, P.length);
  check('qa: every listed word is a word of the German course', P.filter(function (p) { return !p.qids.concat(p.aids).every(function (id) { return all[id]; }); }).map(function (p) { return p.key; }), []);
  check('qa: every answer has key words (gaps), and ends like a sentence', P.filter(function (p) { return !p.gaps.length || !/[.!?]$/.test(p.a) || /[\[\]]/.test(p.a); }).map(function (p) { return p.key; }), []);
  check('qa: every level 1-5 has pairs, and the answers grow longer with the level', [1, 2, 3, 4, 5].map(function (l) { return P.some(function (p) { return p.lvl === l; }); }).concat(
    P.filter(function (p) { return p.lvl === 1; }).reduce(function (n, p) { return n + p.toks.length; }, 0) / P.filter(function (p) { return p.lvl === 1; }).length <
    P.filter(function (p) { return p.lvl === 5; }).reduce(function (n, p) { return n + p.toks.length; }, 0) / P.filter(function (p) { return p.lvl === 5; }).length), [true, true, true, true, true, true]);
  const bf = QA.byKey['Wo ist der Bahnhof?'];
  check('qa: a pair parsed (answer, gaps, template)', [bf.a, QA.gapWords(bf), QA.template(bf).map(function (t) { return t.gap ? '_' + t.w + '_' + (t.post || '') : t.w; }).join(' ')],
    ['Der Bahnhof ist dort.', ['Bahnhof', 'dort'], 'Der _Bahnhof_ ist _dort_.']);
  const dc = QA.decoys(bf, 2, function () { return 0.5; });
  check('qa: two tiles that do not belong, not words of the answer', [dc.length, dc.some(function (w) { return /^(der|bahnhof|ist|dort)$/i.test(w); })], [2, false]);

  // the share of the question in play; the level open
  const set = function (ids) { const o = {}; ids.forEach(function (i) { o[i] = true; }); return function (id) { return !!o[id]; }; };
  check('qa: share of the question in play', [QA.share(bf, set(['wo', 'Bahnhof'])), QA.share(bf, set(['wo'])), QA.share(bf, set([]))], [1, 0.5, 0]);
  check('qa: levels open with friends, or half of them after good answers on the level below',
    [QA.level(0, {}), QA.level(40, {}), QA.level(20, { 1: 3 }), QA.level(20, { 1: 2 }), QA.level(100, {}), QA.level(1000, {}), QA.level(50, { 1: 3, 2: 3 })], [1, 2, 2, 1, 3, 5, 3]);
  // eligible: the answer all friends, most of the question in play, the level open
  const friends = ['Bahnhof', 'dort', 'heißen', 'kommen'], play = friends.concat(['wo', 'wie', 'woher']);
  const el = QA.eligible({ inPlay: set(play), friend: set(friends), level: 1, flagged: {} }).map(function (x) { return x.p.key; });
  check('qa: eligible: answers of friends only, questions mostly in play', el.sort(), ['Wie heißt du?', 'Wo ist der Bahnhof?', 'Woher kommst du?']);
  check('qa: eligible: half the question in play is enough, less is not', [
    QA.eligible({ inPlay: set(['Bahnhof']), friend: set(friends), level: 1 }).map(function (x) { return x.p.key + ' ' + x.share; }),
    QA.eligible({ inPlay: set([]), friend: set(friends), level: 1 }).length], [['Wo ist der Bahnhof? 0.5'], 0]);
  check('qa: eligible: a reported pair, or a level not open yet, does not come', [
    QA.eligible({ inPlay: set(play), friend: set(friends), level: 1, flagged: { 'Wo ist der Bahnhof?': true } }).length,
    QA.eligible({ inPlay: function () { return true; }, friend: function () { return true; }, level: 1 }).every(function (x) { return x.p.lvl === 1; }),
    QA.eligible({ inPlay: function () { return true; }, friend: function () { return true; }, level: 5 }).length], [2, true, P.length]);
  // early (a new game's first rounds): the level-1 pairs come before their words are friends; the other levels keep their rules
  const none = set([]), l1 = P.filter(function (p) { return p.lvl === 1; }).length;
  const ea = QA.eligible({ inPlay: set(['wo', 'Bahnhof']), friend: none, level: 2, early: true });
  check('qa: eligible early: every level-1 pair, none of level 2 without its friends; the share kept for the order',
    [ea.length, ea.every(function (x) { return x.p.lvl === 1; }), ea.filter(function (x) { return x.share === 1; }).map(function (x) { return x.p.key; }), QA.eligible({ inPlay: none, friend: none, level: 1 }).length],
    [l1, true, ['Wo ist der Bahnhof?'], 0]);
  const er = QA.round(ea.map(function (x) { return { p: x.p, share: x.share, v: S.start, fresh: true, seen: 0, late: 0 }; }), 3, 0, S, function () { return 0.5; });
  check('qa: early round: three fresh level-1 pairs as tiles, the one with its question in play among them',
    [er.length, er.some(function (x) { return x.p.key === 'Wo ist der Bahnhof?'; }), er.map(function (x) { return QA.form(x.v, { typed: true, mastered: false }, S); })], [3, true, ['tiles', 'tiles', 'tiles']]);

  // the ladder: tiles → pick → type, from the pair's confidence (the sentences' numbers)
  const f = function (v, typed, mastered) { return QA.form(v, { typed: typed, mastered: mastered }, S); };
  check('qa: forms by confidence', [f(0.15, true, true), f(0.4, true, true), f(0.65, true, true), f(0.65, false, true), f(0.9, true, false), f(0.9, true, true)],
    ['tiles', 'pick', 'type', 'pick', 'type', 'type']);
  // a round: one known, one being learned, one new (the most of the question in play first); easiest card first
  const mk = function (key, v, fresh, sh, seen) { return { p: QA.byKey[key], v: v, fresh: fresh, share: sh, seen: seen || 0, late: 0 }; };
  const pool = [mk('Wie heißt du?', 0.7, false, 1), mk('Woher kommst du?', 0.3, false, 1), mk('Wo wohnst du?', 0.15, true, 0.5),
    mk('Wo ist der Bahnhof?', 0.15, true, 1), mk('Wann beginnt der Kurs?', 0.15, true, 1)];
  const r1 = QA.round(pool.slice(), 3, 0, S, function () { return 0; });
  check('qa: a round mixes known, learned and new (most words in play, then the easiest level)', r1.map(function (x) { return x.p.key; }), ['Wo ist der Bahnhof?', 'Woher kommst du?', 'Wie heißt du?']);
  const r2 = QA.round(pool.map(function (x) { return Object.assign({}, x, { seen: x.p.key === 'Wo ist der Bahnhof?' ? 9 : 0 }); }), 3, 10, S, function () { return 0; });
  check('qa: a pair of the last rounds waits', r2.map(function (x) { return x.p.key; }).indexOf('Wo ist der Bahnhof?'), -1);
  check('qa: rounds take turns with the sentences; either fills in for the other', [QA.roundKind('', true, true), QA.roundKind('qa', true, true), QA.roundKind('sent', true, true), QA.roundKind('qa', true, false), QA.roundKind('sent', false, true), QA.roundKind('', false, false)],
    ['qa', 'sent', 'qa', 'qa', 'sent', '']);
  // good answers open the next level sooner: pairs at the typed forms count, per level
  check('qa: good answers per level', QA.goodByLevel({ 'Wie heißt du?': 0.7, 'Woher kommst du?': 0.65, 'Wo wohnst du?': 0.4, 'Wann beginnt der Kurs?': 0.9, nope: 1 }, S), { 1: 2, 2: 1 });
})();
// [he-qa] The Hebrew course's question and answer cards (he-qa.js): valid data of its own words, in the place of the German ones,
// and the ladder brings them as question rounds.
(function () {
  const HQ = require('./he-qa.js'), HW = require('./he-words.js'), F = require('./features.js'), L = require('./ladder.js'), fs = require('fs'), byId = {};
  HW.forEach(function (w) { byId[w.id] = w; });
  delete require.cache[require.resolve('./qa.js')];
  const QA = require('./qa.js').use(HQ);   // a copy of its own: the German tests above keep theirs
  delete require.cache[require.resolve('./qa.js')];
  const P = QA.PAIRS, lv = [1, 2, 3, 4, 5].map(function (l) { return P.filter(function (p) { return p.lvl === l; }).length; });
  check('he-qa: about 70 pairs, every level 1-5 has some', [P.length >= 60 && P.length <= 90, lv.every(function (n) { return n >= 8; })], [true, true]);
  check('he-qa: in the place of the German pairs', [require('./qa.js').PAIRS[0].key === 'Wie heißt du?', QA.byKey['איפה את גרה?'] && QA.byKey['איפה את גרה?'].a], [true, 'אני גרה בירושלים.']);
  check('he-qa: unique questions', new Set(P.map(function (p) { return p.key; })).size, P.length);
  check('he-qa: every listed word is a word of the Hebrew course', P.filter(function (p) { return !p.qids.concat(p.aids).every(function (id) { return byId[id]; }); }).map(function (p) { return p.key; }), []);
  check('he-qa: Hebrew letters without nikud, a question ends with ?, an answer like a sentence with gaps',
    P.filter(function (p) { return /[֑-ׇa-z]/i.test(p.q + p.a) || !/\?$/.test(p.q) || !/[.!?]$/.test(p.a) || !p.gaps.length || /[\[\]]/.test(p.a); }).map(function (p) { return p.key; }), []);
  check('he-qa: English for both sides', P.filter(function (p) { return !/^[A-Z].*[.?!]$/.test(p.qen) || !/^[A-Z].*[.?!]$/.test(p.aen); }).map(function (p) { return p.key; }), []);
  const fin = /[כמנפצ](?=[\s.,!?]|$)|[ךםןףץ](?=[א-ת])/;   // a final letter where it belongs, and only there
  check('he-qa: final letters in their place', P.filter(function (p) { return fin.test(p.q) || fin.test(p.a); }).map(function (p) { return p.key; }), []);
  const hb = P.find(function (p) { return p.key === 'איפה אמא שלך עובדת?'; });
  check('he-qa: a pair parsed (gaps with their prefix, template)', [QA.gapWords(hb), QA.template(hb).map(function (t) { return t.gap ? '_' + t.w + '_' + (t.post || '') : t.w; }).join(' ')],
    [['עובדת', 'בבנק'], 'היא _עובדת_ _בבנק_.']);
  const fnv = function (x) { let h = 0x811c9dc5; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  check('he-qa: every question and answer is recorded (audio-sent/he-)', P.reduce(function (a, p) { return a.concat([p.q, p.a]); }, []).filter(function (x) { return !fs.existsSync('audio-sent/he-' + fnv(x) + '.mp3'); }), []);
  check('he-qa: two Hebrew tiles that do not belong', QA.decoys(hb, 2, function () { return 0.5; }).filter(function (w) { return /^[א-ת]+$/.test(w) && QA.gapWords(hb).indexOf(w) < 0; }).length, 2);
  // the course: the Hebrew course has questions (features.js), and the ladder's S slot brings a round of them
  check('he-qa: features: the Hebrew course has questions', [F.has('he', 'questions'), F.gaps().some(function (g) { return g.course === 'he' && g.feature === 'questions'; })], [true, false]);
  const questions = P.map(function (p) { return { key: p.key, lvl: p.lvl, qids: p.qids, aids: p.aids, long: false }; });
  {   // a friend: the meaning known AND the word written in full once (a right guess of a new word alone is not enough)
    const F0 = L.newState();
    F0.words.x = { at: 0 }; F0.items['x|d2e'] = { id: 'x', dir: 'd2e', step: 5 }; F0.items['x|e2d'] = { id: 'x', dir: 'e2d', step: 4 };
    const a = L.isFriend(F0, 'x'); F0.items['x|e2d'].step = 5;
    check('friend: meaning known and written in full once', [a, L.isFriend(F0, 'x'), L.friends(F0)], [false, true, 1]);
    // a word the level assumes known (from 'known': not counted) is the player's own once its card is answered, and a ride
    // counts it as its friend then (never before: not in the ride's friends at its start)
    F0.words.k = { at: 0, from: 'known' }; F0.items['k|d2e'] = { id: 'k', dir: 'd2e', step: 6, due: 0 }; F0.items['k|e2d'] = { id: 'k', dir: 'e2d', step: 6, due: 0 };
    L.rideStart(F0, 'friends');
    const base = F0.ride.base.indexOf('k') >= 0;
    L.answer(F0, { type: 'word', key: 'k|d2e', id: 'k', dir: 'd2e' }, 'right');
    check('friend: a level\'s known word counts once answered', [base, F0.words.k.from, F0.ride.friends.indexOf('k') >= 0], [false, 'level', true]);
    // (the owner) the bar and the ride's end count the same friends: "1 of 1" is the end, of whatever station the friend is
    F0.words.k.from = 'known'; L.rideStart(F0, 'friends', {}, { goal: 1 });
    L.next(F0, { words: [], pathRank: function (id) { return id === 'k' ? 1000 : 0; } }, function () { return .5; });
    const d0 = L.rideDone(F0); L.answer(F0, { type: 'word', key: 'k|d2e', id: 'k', dir: 'd2e' }, 'right');
    check('rides: the tutorial\'s Bond Lane ends with its friend, of any station', [d0, L.rideDone(F0)], [false, true]);
  }
  (function () {   // (the owner) Bond Lane: the words a level assumes known after 8 cards only, and every friend once before one comes again
    const T = L.newState(), W = [], kn = ['k1', 'k2', 'k3', 'k4'], put = function (id, from, d, e) { T.words[id] = { at: 0, from: from }; T.items[id + '|d2e'] = { id: id, dir: 'd2e', step: d, due: 0, asks: 0, right: 0, wrong: 0, miss: 0, almost: 0 }; T.items[id + '|e2d'] = { id: id, dir: 'e2d', step: e, due: 0, asks: 0, right: 0, wrong: 0, miss: 0, almost: 0 }; W.push({ id: id, de: id, en: [id] }); };
    ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'].forEach(function (id) { put(id, 'new', 1, 1); }); kn.forEach(function (id) { put(id, 'known', 6, 6); });
    L.rideStart(T, 'friends', {}, { goal: 99 });
    const got = [];
    for (let i = 0; i < 40; i++) { const c = L.next(T, { words: W }, function () { return .5; }); if (kn.indexOf(c.id) >= 0) got.push([c.id, T.ride.n]); L.answer(T, c, kn.indexOf(c.id) >= 0 ? 'right' : 'wrong'); }
    check('rides: Bond Lane: the words assumed known: after 8 cards, each once before one comes again', [got[0][1] > 8, got.slice(0, 4).map(function (x) { return x[0]; }).sort().join()], [true, 'k1,k2,k3,k4']);
    // (the owner) an easy word once a ride, the next ride another one; the tutorial keeps 4 words to practise
    const ride = function () { L.rideStart(T, 'friends', {}, { goal: 99, len: 12 }); const o = []; for (let i = 0; i < 12; i++) { const c = L.next(T, { words: W }, function () { return .5; }); if (kn.indexOf(c.id) >= 0) o.push(c.id); L.answer(T, c, 'right'); } return o; };
    ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'].forEach(function (id) { put(id, 'new', 1, 1); }); kn.forEach(function (id) { put(id, 'level', 6, 6); }); T.park = {}; T.recent = [];
    const r1 = ride(), r2 = ride(), once = function (r) { return r.every(function (x, i) { return r.indexOf(x) === i; }); };
    check('rides: Bond Lane: an easy word once a ride, another one first the next time', [once(r1) && r1.length > 0, once(r2), r1[0] !== r2[0]], [true, true, true]);
    const N = L.newState(), nw = 'abcdefghij'.split('').map(function (x) { return { id: 'n' + x }; });
    nw.slice(0, 3).forEach(function (w) { N.words[w.id] = { at: 0, from: 'intro' }; ['d2e', 'e2d'].forEach(function (d) { N.items[w.id + '|' + d] = { id: w.id, dir: d, step: 1, due: 0, asks: 0, right: 0, wrong: 0, miss: 0, almost: 0 }; }); });
    L.rideStart(N, 'friends', {}, { goal: 2, len: 6 }); N.ride.own = true;
    const tk = []; for (let i = 0; i < 6; i++) { const c = L.next(N, { words: nw }, function () { return .5; }); tk.push(c.type); if (c.type === 'word') L.answer(N, c, 'wrong'); else L.answer(N, c, 'met'); }
    check('rides: the tutorial\'s Bond Lane: 4 words to practise, no new one as its last card', [tk[0], tk.filter(function (x) { return x === 'intro'; }).length, tk[5]], ['intro', 1, 'word']);
  })();
  const S = L.newState(), ids = {};
  P.forEach(function (p) { p.qids.concat(p.aids).forEach(function (id) { ids[id] = true; }); });
  Object.keys(ids).forEach(function (id) { ['d2e', 'e2d'].forEach(function (d) { S.words[id] = { at: 0, from: 'test' }; S.items[id + '|' + d] = { id: id, dir: d, step: 5, due: 1e9, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 }; }); });
  S.beat = 'S'; S.at = 0; S.started = true; S.queue = [];
  let sd = 3;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const c = L.next(S, { words: HW.map(function (w) { return { id: w.id }; }), sentences: [], questions: questions, grammar: [], singles: {}, scenes: [], lagoon: {} }, rng);
  const round = [c].concat(S.queue);
  check('he-qa: the ladder brings a round of three Hebrew questions', [c.type, round.length, round.every(function (x) { return !!QA.byKey[x.key]; })], ['question', 3, true]);
})();
// [en-qa] The English courses' questions and answers (en-qa.js): the same rules (qa.js), their own pairs (KW_QA.use).
(function () {
  const QA = require('./qa.js'), X = require('./en-qa.js'), fs = require('fs'), german = QA.LIST.slice();
  const ids = { en: {}, eh: {} };
  require('./en-words.js').forEach(function (w) { ids.en[w.id] = true; });
  require('./eh-words.js').forEach(function (w) { ids.eh[w.id] = true; });
  const key = function (s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  ['en', 'eh'].forEach(function (c) {
    const P = QA.use(X[c]).PAIRS;
    check('en-qa ' + c + ': about 70 pairs, unique questions, every level 1-5', [P.length >= 60, new Set(P.map(function (p) { return p.key; })).size === P.length, [1, 2, 3, 4, 5].every(function (l) { return P.some(function (p) { return p.lvl === l; }); })], [true, true, true]);
    check('en-qa ' + c + ': every listed word is a word of the course', P.filter(function (p) { return !p.qids.concat(p.aids).every(function (id) { return ids[c][id]; }); }).map(function (p) { return p.key; }), []);
    check('en-qa ' + c + ': every answer has key words (gaps), ends like a sentence, and has words to learn', P.filter(function (p) { return !p.gaps.length || !/[.!?]$/.test(p.a) || /[\[\]]/.test(p.a) || !p.aids.length; }).map(function (p) { return p.key; }), []);
    check('en-qa ' + c + ': the meanings are in the right language', P.filter(function (p) { const he = /[\u05d0-\u05ea]/; return c === 'eh' ? !he.test(p.qen) || !he.test(p.aen) : he.test(p.qen + p.aen) || p.qen === p.q || p.aen === p.a; }).map(function (p) { return p.key; }), []);
    check('en-qa ' + c + ': a gap word is a plain English word (typed and picked)', P.filter(function (p) { return QA.gapWords(p).some(function (w) { return !/^[A-Za-z]+$/.test(w); }); }).map(function (p) { return p.key; }), []);
    check('en-qa ' + c + ': the byKey and the template follow', [QA.byKey['What is your name?'] === P[0], QA.gapWords(QA.byKey['Where is the station?']), !!QA.byKey['Wie heißt du?']], [true, ['station', 'there'], false]);
    check('en-qa ' + c + ': every question and answer is recorded (audio-sent/en-)', P.reduce(function (m, p) { [p.q, p.a].forEach(function (t) { if (!fs.existsSync('audio-sent/en-' + key(t) + '.mp3')) m.push(t); }); return m; }, []), []);
  });
  check('en-qa: both courses ask the same English', X.en.map(function (t) { return t[1] + t[4]; }), X.eh.map(function (t) { return t[1] + t[4]; }));
  QA.use(german);
  check('en-qa: the German pairs back in place', [QA.PAIRS.length, !!QA.byKey['Wie heißt du?'], QA.LIST.length], [german.length, true, german.length]);
})();
// ---- ladder.js: the game's one set of rules (what comes next, its type and its form)
(function () {
  const L = require('./ladder.js');
  let sd = 11;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const words = ['Haus', 'Freund', 'Familie', 'heute', 'essen', 'Apfel', 'Buch', 'rot', 'drei', 'warm', 'Tisch', 'Stadt'].map(function (id) { return { id: id }; });
  const course = { words: words, sentences: [], questions: [], singles: { Apfel: 'apfel.webp' }, lagoon: {}, scenes: [] };
  const item = function (S, id, d) { return S.items[id + '|' + d]; };

  check('ladder: today\'s confidence to a step (tiles, half start, half end, typed, friend, mastered; none: new)',
    [0.05, 0.15, 0.2, 0.3, 0.6, 0.9, undefined].map(L.fromConfidence), [1, 2, 3, 4, 5, 6, 0]);

  // a word's steps: right one up (a never-missed card skips the helped steps by cleanJump), a miss one down
  let S = L.newState();
  let c = L.next(S, course, rng);
  check('ladder: the first card of a new game introduces the first word', [c.type, c.id], ['intro', 'Haus']);
  L.answer(S, c, 'wrong');
  check('ladder: an intro not known puts both sides on step 1', [item(S, 'Haus', 'd2e').step, item(S, 'Haus', 'e2d').step], [1, 1]);
  const it = item(S, 'Haus', 'e2d');
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'right');
  check('ladder: a new word guessed wrong (its answer shown) climbs one step at a time', it.step, 2);
  it.step = 1; it.wrong = 0; delete it.shown;
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'right');
  check('ladder: a never-missed card climbs the helped steps fast (1 → 4) and waits its gap', [it.step, it.due - S.n], [4, S.p.gaps[4]]);
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'wrong');
  check('ladder: the foreign side below friend: one miss keeps its step, comes back after missGap cards', [it.step, it.due - S.n], [4, S.p.missGap]);
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'wrong');
  check('ladder: the foreign side below friend: 2 misses in a row are one step down', [it.step, it.due - S.n], [3, S.p.missGap]);
  { const d = item(S, 'Haus', 'd2e'), st = d.step, m = d.miss; d.step = 4; d.miss = 0; L.answer(S, { type: 'word', key: 'Haus|d2e' }, 'wrong'); check('ladder: the meaning side: a miss is one step down', d.step, 3); d.step = st; d.miss = m; }
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'right');
  check('ladder: once missed, one step at a time', it.step, 4);
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'almost');
  check('ladder: from step 4 one "almost" does not climb', it.step, 4);
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'almost');
  check('ladder: ... two in a row would climb, but not to friend so soon after the answer was shown (friendGap)', [it.step, it.due - S.n], [4, S.p.friendGap]);
  S.n += S.p.friendGap;
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'right');
  check('ladder: ... a right answer once that is behind it: friend', it.step, 5);
  it.step = 4; delete it.shown;
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'almost');
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'almost');
  check('ladder: ... two "almost" in a row count as a right answer (but a second try is a help: friend only later)', it.step, 4);
  it.step = 6;
  L.answer(S, { type: 'word', key: 'Haus|e2d' }, 'wrong');
  check('ladder: a mastered word missed drops to typing (missTop), never two steps at once below it', it.step, 4);
  const d = item(S, 'Haus', 'd2e');
  d.step = 1;
  L.answer(S, { type: 'word', key: 'Haus|d2e' }, 'wrong');
  check('ladder: never below step 1', d.step, 1);
  L.answer(S, { type: 'word', key: 'Haus|d2e' }, 'wrong');
  L.answer(S, { type: 'word', key: 'Haus|d2e' }, 'wrong');
  check('ladder: three misses in a row rest the word for parkCards cards', (S.park.Haus || 0) - S.n, S.p.parkCards);

  // knownAtSight; the picture form only for words with a picture
  S = L.newState();
  c = L.next(S, course, rng);
  L.answer(S, c, 'right');
  check('ladder: an intro guessed right: the meaning a friend, the German familiar', [item(S, 'Haus', 'd2e').step, item(S, 'Haus', 'e2d').step], [5, 4]);
  check('ladder: the d2e step 1 is a picture card only when the word has one',
    [L.DEFAULTS.forms.d2e[1], L.DEFAULTS.noPicture], ['picture', 'halfStart']);

  // the tier: from typed answers only
  S = L.newState();
  check('ladder: fewer than tierMin typed answers: normal', L.tierOf(S), 'normal');
  S.hist = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  check('ladder: all typed answers right: strong', L.tierOf(S), 'strong');
  S.hist = [0, 0, 0, 1, 0, 0.5, 0, 1, 0, 0];
  check('ladder: mostly missed: struggling', L.tierOf(S), 'struggling');
  const s2 = L.newState(), h0 = s2.hist.length;
  s2.items['x|d2e'] = { id: 'x', dir: 'd2e', step: 1, due: 0, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 };
  s2.words.x = { at: 0 };
  L.answer(s2, { type: 'word', key: 'x|d2e' }, 'right');
  check('ladder: a helped card (below tierFrom) does not count for the tier', s2.hist.length, h0);

  // the beat, the lagoon card and new words held back by maxLow
  S = L.newState({ maxLow: 3 });
  const kinds = {};
  let maxLowSeen = 0, groupMax = 0;
  for (let i = 0; i < 120; i++) {
    c = L.next(S, course, rng);
    kinds[c.type] = (kinds[c.type] || 0) + 1;
    if (c.type === 'intro') maxLowSeen = Math.max(maxLowSeen, L.lowCount(S));
    L.answer(S, c, c.type === 'lagoon' || c.type === 'intro' ? 'skip' : c.check ? 'wrong' : 'right');   // (new words not known at sight, nor at their test)
    groupMax = Math.max(groupMax, Object.keys(L.learnGroup(S)).length);
  }
  check('ladder: 120 cards all right: word cards, new words and a Lazy Lagoon card each beat (13 slots: about 7 beats)', [kinds.word > 40, kinds.intro >= 8, kinds.lagoon >= 6], [true, true, true]);
  check('ladder: a full learning group does not hold new words back, and it never grows past maxLow', [maxLowSeen >= 3, groupMax <= 3], [true, true]);
  // a new word into a full group: the group's strongest word steps out, first in line to come back
  const S3 = L.newState();
  for (let i = 0; i < 12; i++) { S3.words['w' + i] = { at: i }; S3.items['w' + i + '|d2e'] = { id: 'w' + i, dir: 'd2e', step: i === 2 ? 4 : 2, due: 0 }; S3.items['w' + i + '|e2d'] = { id: 'w' + i, dir: 'e2d', step: 1, due: 0 }; }
  S3.n = 50; S3.started = true; S3.beat = 'NWWW'; S3.at = 0;
  const nc = L.next(S3, { words: [{ id: 'neu' }], sentences: [], questions: [], grammar: [], singles: {}, scenes: [] }, rng);
  check('ladder: an N slot with a full group still brings a new word', nc.type, 'intro');
  L.answer(S3, nc, 'wrong');
  const lg3 = L.learningIds(S3), g3 = L.learnGroup(S3);
  check('ladder: the new word is in the group; the strongest (w2) steps out, first in line', [!!g3.neu, !!g3.w2, lg3.indexOf('w2'), Object.keys(g3).length], [true, false, L.maxLowOf(S3), L.maxLowOf(S3)]);

  // the two groups (W: learning, F: friends), R cars, the day's new words and the choice card
  (function () {
    const big = { words: [], sentences: [], questions: [], singles: {}, lagoon: {}, scenes: [] };
    for (let i = 0; i < 300; i++) big.words.push({ id: 'g' + i });
    const put = function (S, id, st, at) { S.words[id] = { at: at, from: 'intro' }; ['d2e', 'e2d'].forEach(function (d) { S.items[id + '|' + d] = { id: id, dir: d, step: st, due: 0, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 }; }); };
    // a pile of 40 learning words: the W cars only come from the first maxLow (the learning group); the rest wait
    let S = L.newState();
    for (let i = 0; i < 40; i++) put(S, 'g' + i, 2, i);
    for (let i = 40; i < 80; i++) put(S, 'g' + i, 5, i);
    S.newAt = 80;
    const g0 = L.learnGroup(S);
    (function () {   // (the owner) a friend's meaning is asked by ear, also after one miss and in a lighter round; a second miss: in writing
      const T = L.newState(), ws = [{ id: 'fr', text: 'fr' }], C = { words: ws, sentences: [], questions: [], singles: {}, lagoon: {}, scenes: [] };
      L.meet(T, ws, 'test'); const d = T.items['fr|d2e'], e = T.items['fr|e2d'], f = function () { return L.cardOf(T, 'fr', 'd2e', C); }, out = [];
      d.step = 5; e.step = 5; out.push(f().form); L.answer(T, f(), 'wrong'); out.push(d.step + f().form); L.answer(T, f(), 'wrong'); out.push(d.step + f().form);
      d.step = 4; delete d.shown; out.push(f().form); L.answer(T, f(), 'right'); out.push(f().form);
      check('ladder: a friend is asked by ear, also after one miss; after two in writing, until right again', out, ['known', '4listen', '3halfEnd', 'typed', 'listen']);
    })();
    check('ladder: the learning group is the first maxLow learning words, in the order they came in', Object.keys(g0).length === L.maxLowOf(S) && !!g0.g0 && !g0['g' + L.maxLowOf(S)], true);
    let wOut = 0, fOut = 0, rIn = 0, fBack = [], lastF = {}, lanes = {};
    for (let i = 0; i < 200; i++) {
      const lg = L.learnGroup(S), fg = L.friendGroup(S);
      c = L.next(S, big, rng);
      if (c.lane) lanes[c.lane] = (lanes[c.lane] || 0) + 1;
      if (c.lane === 'W' && !lg[c.id]) wOut++;
      if (c.lane === 'F') { if (!fg[c.id] && S.fTurn % 2 === 1) fOut++; if (lastF[c.id]) fBack.push(S.n - lastF[c.id]); lastF[c.id] = S.n; }
      if (c.lane === 'R' && (lg[c.id] || fg[c.id])) rIn++;
      L.answer(S, c, c.type === 'lagoon' || c.type === 'intro' ? 'skip' : c.type === 'choice' ? 'strengthen' : 'right');   // (new words not known at sight: no qualifying cards, no runs)
    }
    check('ladder: W cars only from the learning group, F cars (the longest-unseen turn) only from the friend group, R cars from neither', [wOut, fOut, rIn], [0, 0, 0]);
    // friend cards in turn (the owner): Bond Lane the newest friend, then the weakest; elsewhere the longest unseen, then the weakest
    (function () {
      const F = L.newState();
      for (let i = 0; i < 20; i++) { put(F, 'g' + i, 6, i); F.words['g' + i].fr = i; ['d2e', 'e2d'].forEach(function (d) { const it = F.items['g' + i + '|' + d]; it.seen = 100 + i; it.right = 5; it.wrong = 0; }); }
      F.items['g3|e2d'].wrong = 4;   // the weakest
      F.ride = { kind: 'friends', n: 0, len: 12, base: [], friends: [], met: [], show: [], seen: [], res: [] };
      F.fTurn = 0;
      const a = L.friendCard(F), b = L.friendCard(F);
      check('ladder: Bond Lane friend cards: the newest friend, then the weakest', [a && a.id, b && b.id], ['g19', 'g3']);
      F.ride.kind = 'stranger'; F.fTurn = 0;
      const c1 = L.friendCard(F), c2 = L.friendCard(F);
      check('ladder: Stranger Express friend cards: the longest unseen, then the weakest', [c1 && c1.id, c2 && c2.id], ['g0', 'g3']);
    })();
    // Bond Lane's focus set (the owner): half the closest to a friend, half the easiest of the rest (course.ease); an easy
    // word steps two at a time for every player; every 10 cards the easiest word met comes, no new word
    (function () {
      const B = L.newState();
      for (let i = 0; i < 10; i++) put(B, 'g' + i, i < 3 ? 3 : 2, i);
      const ez = { g9: 0, g8: 0.1, g7: 1 };
      const co = { words: [], sentences: [], questions: [], grammar: [], singles: {}, scenes: [], lagoon: {}, ease: function (id) { return id in ez ? ez[id] : 5; }, easy: function () { return { id: 'new1' }; } };
      L.rideStart(B, 'friends');
      B.ride.n = 10;
      const c = L.next(B, co, function () { return 0.5; });
      const g = L.learnGroup(B);
      check('ladder: Bond Lane focus set: the closest and the easiest (g0 close, g9 g8 easy, g6 neither)', [!!g.g0, !!g.g9, !!g.g8, !!g.g6], [true, true, true, false]);
      check('ladder: Bond Lane every 10 cards: the easiest word met, not a new word', [c && c.type, c && c.id, !B.words.new1], ['word', 'g9', true]);
      B.hist = [0, 0, 0, 0, 0, 0, 0, 0]; B.items['g9|e2d'].wrong = 1; B.items['g6|e2d'].wrong = 1;
      L.answer(B, { type: 'word', key: 'g9|e2d', id: 'g9', dir: 'e2d' }, 'right');
      L.answer(B, { type: 'word', key: 'g6|e2d', id: 'g6', dir: 'e2d' }, 'right');
      check('ladder: Bond Lane easy word: two steps at a time even struggling (another word: one)', [B.tier, B.items['g9|e2d'].step, B.items['g6|e2d'].step], ['struggling', 4, 3]);
    })();
    check('ladder: every lane is used', [lanes.W > 0, lanes.F > 0, lanes.R > 0], [true, true, true]);
    fBack.sort(function (a, b) { return a - b; });
    check('ladder: a friend got right on a word card does not come again that day', [Object.keys(lastF).length > 5, fBack.length], [true, 0]);
    check('the library: between Verbs and Words, a ride of its own story', [/\['Lessons'\]\.concat\(VB \? \['Verbs'\] : \[\], CL \? \['Class'\] : \[\], BK \? \['Library'\] : \[\], \['Words'\]\)/.test(require('fs').readFileSync(__dirname + '/passport.js', 'utf8')), /R\('tales', 'b:' \+ b\.id\)/.test(require('fs').readFileSync(__dirname + '/rides.js', 'utf8'))], [true, true]);
    check('the day\'s goal: its words in the words\' page\'s circles', [/KW_PASSPORT\.wordBtn\(Object\.assign\(a\.tile\(id\)/.test(require('fs').readFileSync(__dirname + '/rides.js', 'utf8')), /wordHTML = \(w, c\) => wordBtn\(/.test(require('fs').readFileSync(__dirname + '/passport.js', 'utf8'))], [true, true]);
    (function () {   // (the owner: "I asked a clue for a word and it became my friend") a clue makes no friend, whatever the card, the steps or where the word is from
      let n = 0, bad = [];
      ['known', 'test', 'intro'].forEach(function (from) { [1, 3, 4, 5, 6].forEach(function (d) { [1, 3, 4, 5, 6].forEach(function (e) { ['d2e', 'e2d'].forEach(function (dir) { ['almost', 'right'].forEach(function (res) { ['plain', 'back', 'check', 'both', 'read', 'single'].forEach(function (mode) { [0, 1].forEach(function (two) { [0, 1].forEach(function (ride) {
        const S = L.newState(); L.meet(S, [{ id: 'x' }], from); S.n = 100; S.items['x|d2e'].step = d; S.items['x|e2d'].step = e;
        if (L.isFriend(S, 'x') && from !== 'known') return;
        if (ride) L.rideStart(S, 'friends', { words: [] }, false, undefined, { meet: false });
        const c = { type: 'word', id: 'x', key: 'x|' + (/plain|back/.test(mode) ? dir : 'e2d'), dir: dir, form: 'typed', step: dir === 'd2e' ? d : e };
        if (mode === 'back') c.back = true; if (/check|read|single/.test(mode)) c.check = true; if (mode === 'both') c.both = true; if (mode === 'read') c.read = true; if (mode === 'single') c.single = true;
        if (two) { c.two = {}; c.two[dir] = { r: 'almost', ok: false, hint: true }; if (!/plain|back/.test(mode)) c.two[dir === 'd2e' ? 'e2d' : 'd2e'] = { r: 'right', ok: true }; } else c.hinted = true;
        L.answer(S, c, res); n++;
        if (L.isFriend(S, 'x') || (S.ride && S.ride.friends.length)) bad.push([from, d, e, dir, res, mode, two, ride].join(' '));
      }); }); }); }); }); }); }); });
      check('a clue: never a friend by it, nor told as one (' + n + ' ways a word is answered)', bad.slice(0, 5), []);
      const S = L.newState(); L.meet(S, [{ id: 'x' }], 'test'); S.dayT = 100; S.n = 100; S.items['x|d2e'].step = S.items['x|e2d'].step = 5; S.words.x.rest = { n: 4, until: 100 };
      L.answer(S, { type: 'word', id: 'x', key: 'x|e2d', dir: 'e2d', form: 'known', both: true, hinted: true }, 'almost');
      check('a clue on a friend: still one, back the next day', [L.isFriend(S, 'x'), S.words.x.rest.until - S.dayT], [true, 1]);
    })();
    (function () {   // (the owner: "I'm almost never asked English and write the German") a friend takes turns; All my words: both sides alike, from the language you know first
      const K = { words: [{ id: 'f' }, { id: 'w' }], sentences: [], questions: [], singles: {}, lagoon: {}, scenes: [] }, S = L.newState(), got = []; L.meet(S, K.words, 'test'); S.n = 100;
      ['f|d2e', 'f|e2d'].forEach(function (k) { S.items[k].step = 5; }); ['w|d2e', 'w|e2d'].forEach(function (k) { S.items[k].step = 3; }); S.words.f.en = 0;
      const ask = function (res) { const c = L.cardOf(S, 'f', 'd2e', K); got.push(c.both ? 'ear' : c.dir); L.answer(S, c, res || 'right'); };
      ask(); ask(); ask(); L.answer(S, { type: 'word', id: 'f', key: 'f|d2e', dir: 'd2e', step: 5 }, 'right'); ask();
      check('a friend: by ear, then from the language you know, in turn (a story or a game takes no turn)', got, ['ear', 'e2d', 'ear', 'e2d']);
      L.answer(S, { type: 'word', id: 'f', key: 'f|d2e', dir: 'd2e', step: 5, form: 'typed' }, 'right'); ask();
      check('a friend: its meaning asked in writing (nothing to be heard): from the language you know next', got[4], 'e2d');
      S.only = { all: 1, ids: { w: 1 }, fresh: 0 }; L.rideStart(S, 'friends', K, false, undefined, { meet: false }); const c = L.next(S, K, function () { return .5; });
      check('All my words: a word no friend yet, both sides alike: from the language you know', [c.id, c.dir], ['w', 'e2d']);
    })();
    (function () {   // (the owner) friends rest, longer each time: 1, 3, 7, 16, 60 days; word cards only
      const mk = function (n, learn) { const S = L.newState(), ws = []; S.dayT = 100; for (let i = 0; i < n + learn; i++) ws.push({ id: 'r' + i }); L.meet(S, ws, 'test'); ws.forEach(function (w, i) { ['d2e', 'e2d'].forEach(function (d) { S.items[w.id + '|' + d].step = i < n ? 5 : 2; }); }); S.n = 100; return S; };
      const card = function (id, o) { return Object.assign({ type: 'word', id: id, key: id + '|e2d', dir: 'e2d', form: 'known', both: true }, o); }, left = function (S) { const r = S.words.r0.rest; return r ? r.until - S.dayT : 0; };
      const S = mk(1, 0), got = [];
      for (let i = 0; i < 6; i++) { L.answer(S, card('r0'), 'right'); got.push(left(S)); S.dayT += left(S); }
      check('rest: right again and again: 1, 3, 7, 16, 60, 60 days', got, [1, 3, 7, 16, 60, 60]);
      L.answer(S, card('r0'), 'almost'); check('rest: with a slip: as long as the last time', left(S), 60);
      L.answer(S, card('r0'), 'right'); check('rest: right again while it rests: its day stays', [left(S), L.resting(S, 'r0')], [60, true]);
      S.dayT += 40; L.away(S, 40); check('rest: 40 days away: still a friend, still resting', [L.isFriend(S, 'r0'), L.resting(S, 'r0')], [true, true]);
      L.answer(S, { type: 'word', id: 'r0', key: 'r0|d2e', dir: 'd2e', step: 5 }, 'wrong'); check('rest: missed in a story: awake at once, from the start', [left(S), !!S.words.r0.rest], [0, false]);
      const T = mk(1, 0); L.answer(T, { type: 'word', id: 'r0', key: 'r0|d2e', dir: 'd2e', step: 5 }, 'right'); check('rest: right in a story or a game: no rest from it', !!T.words.r0.rest, false);
      const ride = function (S, all, rank) {
        const C = { words: [], sentences: [], questions: [], singles: {}, lagoon: {}, scenes: [] }, out = []; if (rank) C.pathRank = rank;
        if (all) { const ids = {}; Object.keys(S.words).forEach(function (id) { ids[id] = 1; }); S.only = { all: 1, ids: ids, fresh: 0 }; }
        L.rideStart(S, 'friends', C, false, undefined, { meet: false });
        for (let g = 0; g < 40 && !L.rideDone(S); g++) { const was = {}; Object.keys(S.words).forEach(function (id) { was[id] = L.resting(S, id); }); const c = L.next(S, C, rng); if (c.type === 'none') break; if (c.type === 'word') out.push([c.id, was[c.id]]); L.answer(S, c, 'right'); }
        return out;
      };
      const A = mk(40, 20), a1 = ride(A, true), a2 = ride(A, true), ids1 = a1.map(function (x) { return x[0]; });
      check('rest: All my words, twice a day: no resting friend, none of the first ride\'s friends on the second', [a1.concat(a2).some(function (x) { return x[1]; }), a2.some(function (x) { return +x[0].slice(1) < 40 && ids1.indexOf(x[0]) >= 0; })], [false, false]);
      const B = mk(12, 0); ride(B, true); const b2 = ride(B, true); check('rest: all of them resting: All my words goes on all the same', b2.length > 8, true);
      const D = mk(30, 20); for (let i = 0; i < 30; i++) D.words['r' + i].rest = { n: 2, until: i === 7 || i === 8 ? 99 : 110 };
      const d1 = ride(D, false, function (id) { return +id.slice(1) >= 35 ? 0 : 1; }).map(function (x) { return x[0]; });
      check('rest: a station\'s ride: the friends whose day has come come back on it, no resting one', [d1.indexOf('r7') >= 0, d1.indexOf('r8') >= 0, d1.some(function (x) { const n = +x.slice(1); return n < 30 && n !== 7 && n !== 8; })], [true, true, false]);
      L.next(mk(1, 1), { words: [], sentences: [], questions: [], singles: {}, lagoon: {}, scenes: [], pathRank: null }, rng);
    })();
    check('ladder: the friend group holds at most its size', (S.fg || []).length <= S.p.friendGroup[S.tier], true);
    // a side right at the top step rests; both did: the word leaves the friend group
    S = L.newState();
    for (let i = 0; i < 20; i++) put(S, 'g' + i, 6, i);
    S.newAt = 300;
    const f1 = Object.keys(L.friendGroup(S))[0];
    L.answer(S, { type: 'word', key: f1 + '|d2e' }, 'right');
    check('ladder: a friend side right at the top step rests (the other side still comes)', Object.keys(L.friendGroup(S)).indexOf(f1) >= 0, true);
    S.n += 5; S.items[f1 + '|d2e'].seen = S.items[f1 + '|e2d'].seen = S.n;   // (shown just now, as next() does)
    L.answer(S, { type: 'word', key: f1 + '|e2d' }, 'right');
    check('ladder: both sides right at the top step: the word leaves the friend group', Object.keys(L.friendGroup(S)).indexOf(f1), -1);
    // a run of new words: a new word known at sight brings the next at once; 2 not known in a row end it; no daily cap
    {
      const s = L.newState({ maxLow: 50 }), seq = [];
      let c = L.next(s, big, rng), guard = 0;
      while (c.type !== 'intro' && guard++ < 200) { L.answer(s, c, c.type === 'lagoon' ? 'skip' : 'right'); c = L.next(s, big, rng); }
      const res = ['right', 'right', 'skip', 'right', 'skip', 'skip'];
      const qual = [];
      res.forEach(function (r) {
        seq.push(c.type); L.answer(s, c, r); c = L.next(s, big, rng);
        while (c.type === 'word' && c.dir === 'e2d' && c.step === 4 && guard++ < 400) { qual.push(c.id); L.answer(s, c, 'right'); c = L.next(s, big, rng); }   // a known word's German typed (its qualifying card)
      });
      check('ladder: new words in a run: known brings the next, one miss goes on, 2 misses in a row end it', [seq.join(','), c.type !== 'intro' || !s.chainOn], ['intro,intro,intro,intro,intro,intro', true]);
      check('ladder: a new word known at sight: its test soon after, then its German from English; both right and it is a friend', [qual.length, new Set(qual).size, qual.every(function (id) { return L.isFriend(s, id); })], [6, 3, true]);
      const t = L.newState({ maxLow: 50 });
      let k = 0, n = 0;
      while (n++ < 400) { const d = L.next(t, big, rng); if (d.type === 'intro') k++; L.answer(t, d, d.type === 'lagoon' ? 'skip' : d.type === 'choice' ? 'strengthen' : 'right'); }
      check('ladder: no daily cap on new words (a strong player keeps meeting them)', k > 30, true);
    }
  })();

  // the Swipe game (the lagoon): a bank of 20 words not in play, past the next 6 new words; a word that gets 2 right in a
  // row has its next card as its word check; passed: in play at meaning step 4, writing step 1, into the learning group,
  // and the bank takes the next word; a wrong swipe or a missed check: back to 0, it stays
  (function () {
    const ws = [], lagC = { words: ws, lagoon: {}, singles: {} };
    for (let i = 0; i < 200; i++) { ws.push({ id: 'w' + i }); lagC.lagoon['w' + i] = 1; }
    const ids = function (from, to) { const o = []; for (let i = from; i < to; i++) o.push('w' + i); return o; };
    let S = L.newState();
    S.wanted = ['w9'];
    lagC.known = { w7: true };
    const b0 = L.lagoonBank(S, lagC);
    check('ladder: lagoon: the bank: 20 words, past the next 6 new words, never a known or a looked-up one',
      [b0.length, b0[0], b0.indexOf('w7'), b0.indexOf('w9'), b0[19]], [20, 'w6', -1, -1, 'w27']);
    S.wanted = [];
    check('ladder: lagoon: a bank word never comes as a new word (nextNewWord skips the bank)',
      [L.nextNewWord(S, lagC).id, (L.meet(S, ids(0, 6).map(function (id) { return { id: id }; })), L.nextNewWord(S, lagC).id)], ['w0', 'w7']);
    L.meet(S, [{ id: 'w7' }]);
    check('ladder: lagoon: the next new word after the bank', L.nextNewWord(S, lagC).id, 'w9');
    lagC.known.w10 = true;
    const b1 = L.lagoonBank(S, lagC);
    check('ladder: lagoon: a word said known leaves the bank, the next takes its place (past the regular game\'s next 6: w9, w10, w28..w31)', [b1.length, b1.indexOf('w10'), b1.indexOf('w32') >= 0], [20, -1, true]);
    const sw = function (id, ok, chk) { return L.lagoonSwipe(S, lagC, { type: 'swipe', id: id, bank: true, check: !!chk }, ok); };
    for (let i = 0; i < 10; i++) sw('w11', true);
    check('ladder: lagoon: right swipes alone never bring a word in (only its word check)', [L.inBank(S, 'w11'), L.inPlay(S, 'w11'), L.lagoonReady(S, 'w11')], [true, false, true]);
    sw('w12', true); sw('w12', false);
    check('ladder: lagoon: a wrong swipe starts again', [S.bank.w12.ok, L.lagoonReady(S, 'w12')], [0, false]);
    sw('w12', true); sw('w12', true);
    check('ladder: lagoon: 2 right in a row: its word check next', L.lagoonReady(S, 'w12'), true);
    check('ladder: lagoon: its word check missed: back to 0, it stays in the bank', [sw('w12', false, true), S.bank.w12.ok, L.inBank(S, 'w12'), L.inPlay(S, 'w12')], [undefined, 0, true, false]);
    sw('w12', true); sw('w12', true);
    const had = L.lagoonBank(S, lagC).slice();
    check('ladder: lagoon: its word check passed: it joins at free typing on both sides (step 4 and 4), leaves the bank, the bank takes the next',
      [sw('w12', true, true), item(S, 'w12', 'd2e').step, item(S, 'w12', 'e2d').step, L.inBank(S, 'w12'), Object.keys(S.bank).length,
        Object.keys(S.bank).filter(function (id) { return had.indexOf(id) < 0; }).length], ['joined', 4, 4, false, 20, 1]);

    // a round: 10 swipes, 2 own words once each, 4 bank words twice each; no own words: 5 bank words twice each
    const round = function (s) { return L.lagoonRound(s, lagC, rng, 10); };
    const shape = function (r, s) {
      const n = {};
      r.forEach(function (c) { n[c.id] = (n[c.id] || 0) + 1; });
      const bank = Object.keys(n).filter(function (id) { return !L.inPlay(s, id); }), own = Object.keys(n).filter(function (id) { return L.inPlay(s, id); });
      return [r.length, bank.length, r.slice(0, 5).every(function (c, i, a) { return a.findIndex(function (x) { return x.id === c.id; }) === i; }) && bank.every(function (id) { return n[id] <= 3; }), own.length, own.every(function (id) { return n[id] === 1; })];   // (its first 5 swipes: 5 words; the last ones on the closest, lagoonFocus)
    };
    lagC.known = {};
    let s = L.newState();
    check('ladder: lagoon: no own word: a round of 10, 5 bank words (its first 5 swipes, then the closest again)', shape(round(s), s), [10, 5, true, 0, true]);
    s = L.newState();
    L.meet(s, ids(0, 4).map(function (id) { return { id: id }; }));
    item(s, 'w0', 'd2e').step = 2; item(s, 'w3', 'd2e').step = 2;
    const r1 = round(s);
    check('ladder: lagoon: a round (Speed Dating, its own vocabulary): 5 bank words, no own word', [shape(r1, s), r1.filter(function (c) { return !c.bank; }).length], [[10, 5, true, 0, true], 0]);
    // the bank words of a round: the ones closest to their word check first, then the least recently swiped
    s.bank.w20.ok = 1; s.bank.w10.last = 5; s.bank.w11.last = 3;
    const pickedNow = round(s).filter(function (c) { return c.bank; }).map(function (c) { return c.id; }).filter(function (id, i, a) { return a.indexOf(id) === i; });
    check('ladder: lagoon: the round\'s bank words: progress first, then the least recently swiped', [pickedNow[0], pickedNow.indexOf('w10'), pickedNow.indexOf('w11')], ['w20', -1, -1]);
    // played: right, right, then its check within the round (spacing allows); 30 rounds: never a word again within 3 swipes
    s = L.newState();
    L.meet(s, ids(0, 2).map(function (id) { return { id: id }; }));
    const seq = [], log = [];
    let joined = 0, maxDistinct = 0, maxTimes = 0;
    for (let k = 0; k < 30; k++) {
      const r = round(s), flow = { n: 0, last: false, checks: 0, done: {} }, n = {};
      let line = '';
      r.forEach(function (c, i) {
        L.lagoonCheckNow(s, c, flow);
        seq.push(c.id);
        n[c.id] = (n[c.id] || 0) + 1;
        line += (c.check ? 'C' : c.bank ? 'b' : 'o');
        const ok = (k * 10 + i) % 7 !== 3;   // now and then a wrong one
        if (L.lagoonSwipe(s, lagC, c, ok) === 'joined') joined++;
      });
      log.push(line);
      maxDistinct = Math.max(maxDistinct, Object.keys(n).filter(function (id) { return !L.inPlay(s, id) || s.words[id].from === 'lagoon'; }).length);
      Object.keys(n).forEach(function (id) { maxTimes = Math.max(maxTimes, n[id]); });
    }
    check('ladder: lagoon: no word again within 3 swipes in a round\'s first swipes (30 rounds played, across rounds), never twice running after them (the focus words)',
      seq.every(function (id, i) { return seq.slice(Math.max(0, i - (i % 10 < s.p.lagoonFocusAt ? 3 : 1)), i).indexOf(id) < 0; }), true);
    check('ladder: lagoon: rounds played: at most 5 bank words a round, a word at most 3 times, words join, the bank stays at 20',
      [maxDistinct <= 5, maxTimes <= 3, joined >= 5, Object.keys(s.bank).length], [true, true, true, 20]);
    check('ladder: lagoon: the checks: never a round\'s first card, never two running, at most 3 a round',
      log.every(function (l) { return l[0] !== 'C' && !/CC/.test(l) && (l.match(/C/g) || []).length <= 3; }), true);
    // a word one right swipe from ready: right, then its check, in the same round
    s = L.newState();
    L.lagoonBank(s, lagC);
    s.bank.w6.ok = 1;
    const r2 = round(s), fl = { n: 0, last: false, checks: 0, done: {} }, path = [];
    r2.forEach(function (c) { L.lagoonCheckNow(s, c, fl); const res = L.lagoonSwipe(s, lagC, c, true); if (c.id === 'w6') { path.push(c.check ? 'check' : 'right'); if (res) path.push(res); } });
    check('ladder: lagoon: a word one right from ready: right, then its check in the same round: it joins', path.join(' '), 'right check joined');
    // with only own words (no bank left): no word again within 3 swipes either
    const s6 = L.newState({}), o6 = { words: [], lagoon: {}, singles: {} };
    ['a', 'b', 'c', 'd', 'e', 'f'].forEach(function (id) { o6.lagoon[id] = 1; s6.words[id] = { at: 0 }; ['d2e', 'e2d'].forEach(function (d) { s6.items[id + '|' + d] = { id: id, dir: d, step: 1, due: 0, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 }; }); });
    const seq6 = [];
    for (let r = 0; r < 30; r++) L.lagoonRound(s6, o6, Math.random, 10).forEach(function (c) { seq6.push(c.id); });
    check('ladder: lagoon: no word again within 3 swipes (own words only, 300 swipes, across rounds)', [seq6.length, seq6.every(function (id, i) { return seq6.slice(Math.max(0, i - 3), i).indexOf(id) < 0; })], [300, true]);
    // many words ready for their check: at most lagoonChecks, not first, never two running
    const S3 = L.newState();
    L.lagoonBank(S3, lagC);
    Object.keys(S3.bank).forEach(function (id) { S3.bank[id].ok = 2; });
    const r3 = L.lagoonRound(S3, lagC, rng);
    const kinds = r3.map(function (c) { return c.check ? 'c' : 'P'; }).join('');
    check('ladder: lagoon: every bank word waiting for its check: a round of 10 with 3 checks, not first, never two running', [r3.length, (kinds.match(/c/g) || []).length, kinds[0], /cc/.test(kinds)], [10, 3, 'P', false]);
    // Speed Dating played all right (the owner): one round of 10 swipes, the checks as they come: 2 or 3 new words in; the
    // round's last swipes (from lagoonFocusAt) go to at most lagoonFocus words
    [function () {}, function (s) { s.bank.w6.ok = 1; s.bank.w8.ok = 1; }, function (s) { Object.keys(s.bank).slice(0, 3).forEach(function (id) { s.bank[id].ok = 2; }); }].forEach(function (prep, k) {
      const sp = L.newState();
      L.lagoonBank(sp, lagC);
      prep(sp);
      const rp = L.lagoonRound(sp, lagC, rng, 10), fp = { n: 0, last: false, checks: 0, done: {} };
      let jp = 0;
      rp.forEach(function (c) { L.lagoonCheckNow(sp, c, fp); if (L.lagoonSwipe(sp, lagC, c, true) === 'joined') jp++; });
      const tailIds = rp.slice(sp.p.lagoonFocusAt).map(function (c) { return c.id; }).filter(function (id, i, a) { return a.indexOf(id) === i; });
      check('ladder: lagoon: Speed Dating all right, one round of 10 swipes (bank ' + ['fresh', 'two words one right', 'three ready'][k] + '): 2 or 3 new words, the last swipes on at most 3 words, never one twice running',
        [rp.length, jp >= 2 && jp <= 3, tailIds.length <= 3, rp.every(function (c, i) { return !i || rp[i - 1].id !== c.id; })], [10, true, true, true]);
    });
    // an old save: its words on their way in (S.lag) go into the bank first, a word waiting for its check ready for it
    const So = L.newState();
    So.lag = { w50: { ok: 4, games: [1, 2, 3], check: true }, w51: { ok: 1, games: [1], check: false }, w2: { ok: 3, games: [1], check: false } };
    So.bank = undefined;
    L.fix(So);
    L.meet(So, [{ id: 'w2' }]);
    const bo = L.lagoonBank(So, lagC);
    check('ladder: lagoon: an old save: its S.lag into the bank (progress kept, a word in play not), then the bank fills up',
      [bo.length, bo.slice(0, 2).join(), So.bank.w50.ok, So.bank.w51.ok, L.lagoonReady(So, 'w50'), L.inBank(So, 'w2'), So.lag], [20, 'w50,w51', 2, 1, true, false, undefined]);
  })();
  const S2 = L.newState(), c2 = { words: [{ id: 'Buch' }], lagoon: { Buch: 1 }, singles: {} };
  for (let i = 0; i < 20; i++) { S2.words['w' + i] = { at: i }; S2.items['w' + i + '|d2e'] = { id: 'w' + i, dir: 'd2e', step: 2, due: 0 }; }
  S2.bank = { Buch: { ok: 2, last: 0, n: 2 } };
  L.lagoonSwipe(S2, c2, { type: 'swipe', id: 'Buch', bank: true, check: true }, true);
  const lg = L.learningIds(S2);
  check('ladder: lagoon: a word that joins comes into the learning group; its strongest (of equals the newest, w7) steps out, first in line', [!!L.learnGroup(S2).Buch, lg.indexOf('w7'), Object.keys(L.learnGroup(S2)).length], [true, L.maxLowOf(S2), L.maxLowOf(S2)]);
  S = L.newState();
  L.meet(S, [{ id: 'Tisch' }]);
  L.lagoonSwipe(S, course, { type: 'swipe', id: 'Tisch', heard: true }, true);
  L.lagoonSwipe(S, course, { type: 'swipe', id: 'Tisch', heard: true }, false);
  check('ladder: a heard swipe lifts the meaning to step 2, a wrong one changes nothing', item(S, 'Tisch', 'd2e').step, 2);
  check('ladder: the lagoon\'s grammar cards need every word at lagoonGrammarFrom', [L.lagoonGrammarOk(S, ['Tisch']), (item(S, 'Tisch', 'd2e').step = 3, item(S, 'Tisch', 'e2d').step = 3, L.lagoonGrammarOk(S, ['Tisch']))], [false, true]);

  // groups: the same ladder, only the group's words, done when every card reaches groupDone (or was let go)
  S = L.newState();
  L.startGroup(S, ['Apfel', 'Buch']);
  const seen = {};
  let n = 0;
  while (S.group && n < 60) { c = L.next(S, course, rng); n++; if (!S.group) break; if (c.id) seen[c.id] = true; L.answer(S, c, 'right'); }
  check('ladder: a group round asks only its words and ends when they reach familiar', [Object.keys(seen).sort(), S.group, L.groupProgress(S, ['Apfel', 'Buch'])], [['Apfel', 'Buch'], null, 1]);
  S = L.newState();
  L.startGroup(S, ['Apfel', 'Buch']);
  n = 0;
  let nones = 0;
  while (S.group && n < 60) { c = L.next(S, course, rng); n++; if (c.type === 'none') nones++; L.answer(S, c, 'wrong'); }
  check('ladder: a group that is all misses still ends (a card is let go after groupLetGo asks or when its word rests)', [S.group, n < 20, nones], [null, true, 0]);
  // the welcome back warm-up: words in play, their meaning side only, each a step up from where it was; no swipe card after it
  S = L.newState();
  L.meet(S, [{ id: 'Apfel' }, { id: 'Buch' }]);
  item(S, 'Apfel', 'd2e').step = 4; item(S, 'Buch', 'd2e').step = 1;
  L.startGroup(S, ['Apfel', 'Buch'], S.p.warmDone, true, { base: { Apfel: 4, Buch: 1 }, dirs: ['d2e'], calm: true });
  const wk = [];
  n = 0;
  while (S.group && n < 30) { c = L.next(S, course, rng); n++; if (!S.group) break; wk.push(c.id + '|' + c.dir); L.answer(S, c, 'right'); }
  check('ladder: the welcome warm-up: the meaning side only, a step up each (at least warmDone), then nothing (no lagoon)',
    [wk.length >= 2 && wk.every(function (k) { return /\|d2e$/.test(k); }), item(S, 'Apfel', 'd2e').step >= 5, item(S, 'Buch', 'd2e').step >= 2, S.group, c && c.type === 'lagoon'], [true, true, true, null, false]);
  // blending in, quick (app.js): the meaning side only, a side let go after 2 asks: about one card a word
  S = L.newState();
  L.meet(S, [{ id: 'Apfel' }, { id: 'Buch' }]);
  L.startGroup(S, ['Apfel', 'Buch'], S.p.warmDone, false, { dirs: ['d2e'], letGo: 2 });
  const qk = [];
  n = 0;
  while (S.group && n < 30) { c = L.next(S, course, rng); n++; if (!S.group) break; qk.push(c.id + '|' + c.dir); L.answer(S, c, 'right'); }
  check('ladder: a quick blend-in round: the meaning sides only, a card or two a word', [qk.every(function (k) { return /\|d2e$/.test(k); }), qk.length <= 4, S.group], [true, true, null]);
  S = L.newState();
  L.meet(S, [{ id: 'Apfel' }, { id: 'Buch' }]);
  L.startGroup(S, ['Apfel', 'Buch'], S.p.warmDone, false, { dirs: ['d2e'], letGo: 2 });
  n = 0;
  while (S.group && n < 30) { c = L.next(S, course, rng); n++; if (!S.group) break; L.answer(S, c, 'wrong'); }
  check('ladder: a quick blend-in round of misses ends after 2 asks a word', n <= 5, true);
  // blending in: every group round light (warmDone), every side asked at least once, never a form above groupForm
  S = L.newState();
  L.meet(S, [{ id: 'Apfel' }, { id: 'Buch' }]);
  ['Apfel', 'Buch'].forEach(function (id) { item(S, id, 'd2e').step = 5; item(S, id, 'e2d').step = 4; });
  L.startGroup(S, ['Apfel', 'Buch'], S.p.warmDone);
  const once = {}, lightForms = {};
  let lights = 0;
  n = 0;
  while (S.group && n < 30) { c = L.next(S, course, rng); n++; if (!S.group) break; once[c.key] = (once[c.key] || 0) + 1; lightForms[c.form] = 1; if (c.light) lights++; L.answer(S, c, 'right'); }
  check('blend in: words already past the light level: every side asked once, in a light form, and their steps kept',
    [Object.keys(once).sort(), Object.keys(once).every(function (k) { return once[k] === 1; }), lights, Object.keys(lightForms).every(function (f) { return ['picture', 'tiles', 'halfStart'].indexOf(f) >= 0; }), item(S, 'Apfel', 'd2e').step, item(S, 'Buch', 'e2d').step, S.group],
    [['Apfel|d2e', 'Apfel|e2d', 'Buch|d2e', 'Buch|e2d'], true, 4, true, 5, 4, null]);
  S = L.newState();
  L.meet(S, [{ id: 'Apfel' }, { id: 'Buch' }]);
  L.startGroup(S, ['Apfel', 'Buch'], S.p.warmDone);
  const seenF = {};
  n = 0;
  while (S.group && n < 30) { c = L.next(S, course, rng); n++; if (!S.group) break; seenF[c.form] = 1; L.answer(S, c, 'right'); }
  check('blend in: new words climb to warmDone in light forms only (pictures, word parts; no typing)',
    [Object.keys(seenF).every(function (f) { return ['picture', 'tiles', 'halfStart'].indexOf(f) >= 0; }), ['Apfel', 'Buch'].every(function (id) { return item(S, id, 'd2e').step >= S.p.warmDone && item(S, id, 'e2d').step >= S.p.warmDone; }), S.group],
    [true, true, null]);
  S = L.newState();
  L.meet(S, [{ id: 'Apfel' }]);
  item(S, 'Apfel', 'd2e').step = 5; item(S, 'Apfel', 'e2d').step = 5;
  L.startGroup(S, ['Apfel'], S.p.warmDone);
  const asks = {};
  n = 0;
  while (S.group && n < 30) { c = L.next(S, course, rng); n++; if (!S.group) break; asks[c.key] = (asks[c.key] || 0) + 1; L.answer(S, c, 'wrong'); }
  check('blend in: a side missed is asked again until it is let go (groupLetGo), and the round still ends',
    [Object.keys(asks).every(function (k) { return asks[k] <= S.p.groupLetGo; }), asks['Apfel|e2d'] >= 1, S.group, n < 12], [true, true, null, true]);   // (a friend: both its sides on the one card)
  const g0 = { asks: {}, done: 2 }, it0 = { id: 'Apfel', dir: 'd2e', step: 5 };
  check('blend in: the done rule (groupOpen): not asked yet is open; asked once at its top is done; below it, open until groupLetGo asks',
    [L.groupOpen(L.newState(), g0, it0, 2), (g0.asks['Apfel|d2e'] = 1, L.groupOpen(L.newState(), g0, it0, 2)), (it0.step = 1, L.groupOpen(L.newState(), g0, it0, 2)), (g0.asks['Apfel|d2e'] = 3, L.groupOpen(L.newState(), g0, it0, 2))],
    [true, false, true, false]);

  // support: a sentence climbs only as far as its words
  S = L.newState();
  L.meet(S, [{ id: 'rot' }, { id: 'drei' }]);
  check('ladder: words at step 1: a sentence of them only in the order forms', L.support(S, ['rot', 'drei'], S.p.sentNeed), 1);
  ['rot', 'drei'].forEach(function (id) { item(S, id, 'd2e').step = 5; item(S, id, 'e2d').step = 5; });
  check('ladder: words at step 5: up to one word of it typed, never the whole sentence', [L.support(S, ['rot', 'drei'], S.p.sentNeed), S.p.sentForms, S.p.qaForms], [2, ['orderHeard', 'orderSeen', 'gap'], ['tiles', 'pick', 'type']]);
})();


// ---- the ladder as the game's one scheduler: days away, tenses, the course order, rounds of three kinds, an old save moved over
(function () {
  const L = require('./ladder.js');
  let sd = 7;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const put = function (S, id, d, step, due) { S.words[id] = S.words[id] || { at: 0, from: 'test' }; S.items[id + '|' + d] = { id: id, dir: d, step: step, due: due, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 }; };
  // days away: a side holds holdDays[step] days; away longer it is due now; away more than 3 times longer it steps down one (never below 1)
  const S = L.newState();
  S.n = 50;
  put(S, 'a', 'd2e', 1, 60); put(S, 'b', 'd2e', 4, 70); put(S, 'c', 'd2e', 6, 90); put(S, 'd', 'd2e', 2, 80);
  check('away: under a day changes nothing', [L.away(S, 0.5), S.items['a|d2e'].due], [0, 60]);
  const n3 = L.away(S, 3);
  check('away 3 days: steps 1, 2 (hold 1 day) and 4 (hold 4) … ', [n3, S.items['a|d2e'].due, S.items['d|d2e'].due, S.items['b|d2e'].due, S.items['c|d2e'].due], [2, 50, 50, 70, 90]);
  check('away 3 days: step 2 held 1 day, away 3 times that: still step 2 (not more than 3 times); step 1 never goes lower', [S.items['d|d2e'].step, S.items['a|d2e'].step], [2, 1]);
  const T = L.newState();
  put(T, 'b', 'd2e', 4, 70); put(T, 'c', 'd2e', 6, 300); put(T, 'd', 'd2e', 2, 80);
  L.away(T, 13);
  check('away 13 days: a familiar side (hold 4) steps down to 3, a step-2 side to 1, a mastered side (hold 30) waits', [T.items['b|d2e'].step, T.items['d|d2e'].step, T.items['c|d2e'].step, T.items['c|d2e'].due], [3, 1, 6, 300]);
  check('away: the hold days and the factor', [L.DEFAULTS.holdDays, L.DEFAULTS.awayDown], [[0, 1, 1, 2, 4, 10, 30], 3]);

  // tenses: each form of an opened part is a card of its own, at step 1, a few cards apart; a form there keeps its step
  const V = L.newState();
  V.n = 10;
  L.addTense(V, ['gehen@0', 'gehen@1', 'gehen@2']);
  V.items['gehen@0|tense'].step = 3;
  L.addTense(V, ['gehen@0', 'gehen@3']);
  check('tense: forms on the ladder, spread out', ['gehen@0', 'gehen@1', 'gehen@2', 'gehen@3'].map(function (k) { return [L.tenseStep(V, k), V.items[k + '|tense'].due]; }), [[3, 11], [1, 13], [1, 15], [1, 11]]);
  const vc = { words: [], sentences: [], questions: [], singles: {}, scenes: [], lagoon: {} };
  V.n = 20;
  const tc = L.next(V, vc, rng);
  check('tense: a due form comes as a tense card', [tc.type, tc.form, /^gehen@/.test(tc.id)], ['tense', 'tense', true]);
  const step = L.tenseStep(V, tc.id);
  L.answer(V, tc, 'right');
  check('tense: right climbs like a word card', L.tenseStep(V, tc.id) > step, true);
  // a verb's forms take one place of the learning group: with 10 learning words and a verb of 6 forms, all due, the
  // W cards are mostly words (about one in groupCap a form), not the forms whenever due
  const VG = L.newState();
  VG.n = 100;
  for (let i = 0; i < 10; i++) { VG.words['w' + i] = { at: i }; ['d2e', 'e2d'].forEach(function (d) { VG.items['w' + i + '|' + d] = { id: 'w' + i, dir: d, step: 1 + (i % 4), st0: 1 + (i % 4), due: 0, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 }; }); }
  L.addTense(VG, ['sein@0', 'sein@1', 'sein@2', 'sein@3', 'sein@4', 'sein@5']);
  L.addTense(VG, ['haben@0', 'haben@1', 'haben@2']);
  const ug = L.learnGroup(VG);
  check('tense: the newest verb takes one place of the learning group, the older one waits', [!!ug['@haben'], !!ug['@sein'], Object.keys(ug).length], [true, false, L.maxLowOf(VG)]);
  let forms = 0, cards = 0;
  for (let i = 0; i < 60; i++) {
    VG.beat = 'W'; VG.at = 0; VG.started = true;
    const c = L.next(VG, vc, rng);
    if (c.type === 'tense' || c.type === 'word') { cards++; if (c.type === 'tense') forms++; }
    L.answer(VG, c, 'right');
    Object.keys(VG.items).forEach(function (k) { const it = VG.items[k]; it.due = Math.min(it.due, VG.n); it.step = it.st0 || 2; });   // everything due again, nobody climbs (the words at mixed steps, as in play)
  }
  check('tense: forms are a small share of the W cards (one place of the group)', [cards >= 50, forms <= cards / 4, forms >= 1], [true, true, true]);
  L.rest(V, 'gehen');
  check('tense: a skipped warm-up rests its verb (parkCards)', [L.parked(V, 'gehen'), V.park.gehen - V.n], [true, L.DEFAULTS.parkCards]);
  // meeting words on a board: in play at step 1, due soon; cardOf serves one side now
  const M = L.newState();
  L.meet(M, [{ id: 'x' }, { id: 'y', oneWay: true }], 'group');
  check('meet: both sides at step 1 (a one-way word one side)', [M.items['x|d2e'].step, M.items['x|e2d'].step, !!M.items['y|e2d'], M.words.x.from], [1, 1, false, 'group']);
  const oc = L.cardOf(M, 'x', 'e2d', vc);
  check('cardOf: that side now, served', [oc.type, oc.key, oc.form, M.n], ['word', 'x|e2d', 'tiles', 1]);

  // the course order: by difficulty, from the level asked; a verb with tenses among the first 8; look-alikes together
  const ws = [];
  for (let i = 0; i < 40; i++) ws.push({ id: 'w' + i, diff: i % 4, topic: 't' + (i % 5) });
  ws[39].vb = true;   // a hard verb with tenses
  ws.push({ id: 'Lied', diff: 1, topic: 'm' }, { id: 'Leid', diff: 1, topic: 'f' });
  const look = function (a, b) { return (a.id === 'Lied' && b.id === 'Leid') || (a.id === 'Leid' && b.id === 'Lied'); };
  const o0 = L.courseOrder(ws, { level: 0, rng: rng, lookalike: look }), o2 = L.courseOrder(ws, { level: 2, rng: rng, lookalike: look });
  const dv = {};
  ws.forEach(function (w) { dv[w.id] = w.diff; });
  check('course order: all words once', [o0.length, new Set(o0).size], [42, 42]);
  check('course order: a beginner starts at the easiest words', o0.slice(0, 7).every(function (id) { return dv[id] === 0; }), true);
  check('course order: level 2 starts at the harder words, the easy ones come last', [o2.slice(0, 7).filter(function (id) { return id !== 'w39'; }).every(function (id) { return dv[id] >= 2; }), dv[o2[o2.length - 1]] < 2], [true, true]);
  check('course order: a verb with tenses is among the first 8', [o0.indexOf('w39') < 8, o2.indexOf('w39') < 8], [true, true]);
  check('course order: look-alikes come one right after the other', Math.abs(o0.indexOf('Lied') - o0.indexOf('Leid')), 1);

  // the S slot: questions, sentences and grammar gap sentences take turns (one that cannot be made: the next)
  const R = L.newState(), rw = ['a', 'b', 'c', 'd', 'e', 'f'];
  rw.forEach(function (id) { put(R, id, 'd2e', 5, 1e9); put(R, id, 'e2d', 5, 1e9); });
  const rc = { words: rw.map(function (id) { return { id: id }; }), questions: [],
    sentences: [{ key: 's1', ids: ['a', 'b'] }, { key: 's2', ids: ['c'] }, { key: 's3', ids: ['d', 'e'] }, { key: 's4', ids: ['f'] }],
    grammar: [{ key: 'g1', ids: ['a'] }, { key: 'g2', ids: ['b'] }, { key: 'g3', ids: ['c'] }, { key: 'g4', ids: ['d'] }], singles: {}, scenes: [], lagoon: {} };
  const kinds = [];
  for (let k = 0; k < 2; k++) {
    R.beat = 'S'; R.at = 0; R.started = true; R.queue = [];
    const c = L.next(R, rc, rng);
    kinds.push(c.type + '/' + c.form + '/' + (1 + R.queue.length));
    L.answer(R, c, 'right');
  }
  check('rounds: sentences and grammar take turns (no question fits), three cards each', kinds, ['sentence/orderHeard/3', 'grammar/gap/3']);
  const gk = Object.keys(R.grams)[0], g0 = R.grams[gk];
  check('rounds: a grammar gap sentence is a record of its own, spaced by right answers in a row', [g0.step, g0.r, g0.due - R.rounds >= 0], [0, 1, true]);

  // an old save (engine.js) moved over: each side to its step by today's confidence, the lagoon's own words, sentences and questions
  const now = 1.8e12, DAY = 864e5;
  const old = { introduced: ['Haus', 'Hund', 'neu', 'hidden'], shown: { Haus: true, Hund: true, neu: true },
    cards: { 'Haus|d2e': { c: 0.9, t: now, h: 30 }, 'Haus|e2d': { c: 0.6, t: now, h: 10 }, 'Hund|d2e': { c: 0.8, t: now - 20 * DAY, h: 10 }, 'Hund|e2d': { c: 0.1, t: now, h: 1 }, 'neu|d2e': { c: 0.2, t: now, h: 1 }, 'hidden|d2e': { c: 0.9, t: now, h: 9 } } };
  const ms = L.migrate(old, null, null, { now: now, lagoon: { See: 0.65, Berg: 0.35, Tal: 0.1, Haus: 0.9 }, oneWay: { See: true },
    sents: { 'Ich bin hier.': L.fromSentConf(0.75), 'Wo bist du?': L.fromSentConf(0.2) }, qas: { 'Wie heißt du?': L.fromSentConf(0.9, true) } });
  const st = function (id, d) { return ms.items[id + '|' + d] ? ms.items[id + '|' + d].step : null; };
  check('migrate: sides by confidence (90% mastered, 60% friend, 80% faded 20 days at half-life 10 → 20%: half end, 10% tiles)',
    [st('Haus', 'd2e'), st('Haus', 'e2d'), st('Hund', 'd2e'), st('Hund', 'e2d'), st('neu', 'd2e'), st('neu', 'e2d')], [6, 5, 3, 1, 3, null]);
  check('migrate: a word never shown stays out; the lagoon\'s words from 30% come in at step 1 (60%: meaning at 2), one way for a function word',
    [!!ms.words.hidden, st('See', 'd2e'), st('See', 'e2d'), st('Berg', 'd2e'), st('Berg', 'e2d'), !!ms.words.Tal, ms.words.See.from, ms.words.Haus.from], [false, 2, null, 1, 1, false, 'lagoon', 'saved']);
  check('migrate: everything due at once, the weakest first', [ms.items['Hund|e2d'].due < ms.items['Haus|d2e'].due, ms.items['Haus|d2e'].due <= 0], [true, true]);
  check('migrate: sentences and questions to their forms', [ms.sents['Ich bin hier.'].step, ms.sents['Wo bist du?'].step, ms.qas['Wie heißt du?'].step], [3, 0, 3]);
  check('migrate: old sentence numbers to forms', [0.1, 0.4, 0.65, 0.8, 0.9].map(function (v) { return L.fromSentConf(v); }).concat([0.1, 0.5, 0.7, 0.9].map(function (v) { return L.fromSentConf(v, true); })), [0, 1, 2, 3, 4, 0, 1, 2, 3]);
  // the moved game plays on: a card comes, the state saves and loads (fix fills what an older ladder lacks)
  const back = L.fix(JSON.parse(JSON.stringify(ms)));
  const mc = L.next(back, { words: [{ id: 'Haus' }, { id: 'Hund' }, { id: 'neu' }, { id: 'Neu2' }], sentences: [], questions: [], singles: {}, scenes: [], lagoon: {} }, rng);
  check('migrate: the saved ladder loads and plays (a due card first)', [mc.type, !!back.grams, back.p.gaps.length], ['word', true, 7]);
  check('fix: a broken save is a new game', [Object.keys(L.fix(null).items).length, Object.keys(L.fix({ items: 'x' }).words).length], [0, 0]);
})();

// ---- the lagoon's store and the round's word list (lazyvocab.js): only the grammar steps and the rounds are kept now
(function () {
  const LZ = require('./lazyvocab.js');
  const c = LZ.clean({ lagoon: { cards: { 'Haus|d2e': { c: 0.5 } } }, gram: { 'art:Haus': { step: 9, n: 2 }, bad: 3 }, rounds: 4 });
  check('lagoon store: an old bank goes (the ladder has its words), grammar steps kept (at most 4), rounds kept', [Object.keys(c), c.gram, c.rounds], [['gram', 'rounds'], { 'art:Haus': { step: 4, n: 2 } }, 4]);
  check('lagoon helpers kept for the game', ['tilesPlan', 'decoys', 'earWanted', 'earOk', 'kindOf'].every(function (k) { return typeof LZ[k] === 'function'; }), true);
})();

// "Who took the key?" (suspect.js): the case maker's promises in every course, its sentences, and the first cases of a new game.
(function () {
  const fs = require('fs'), S = require('./suspect.js'), ST = require('./starter.js');
  const base = function (c) { return ['man', 'woman', 'tall', 'short'].map(function (k) { return S.IDS[c][k]; }); };   // (the very basics of a case)
  const L = { de: require('./a2.js'), es: require('./es-words.js'), he: require('./he-words.js'), en: require('./en-words.js'), eh: require('./eh-words.js') };
  const clash = function (a, b) { return a.a === b.a || (a.a === 'age' && b.a === 'hair') || (a.a === 'hair' && b.a === 'age'); };
  Object.keys(L).forEach(function (c) {
    const by = {};
    L[c].forEach(function (w) { by[w.id] = w; });
    check('suspect, ' + c + ': every word a clue may use is in the course', Object.keys(S.IDS[c]).filter(function (k) { return S.IDS[c][k] && !by[S.IDS[c][k]]; }), []);
    // 1500 cases: 500 a tier, with every word usable and with a random half of the words
    const r = S.rng(c.charCodeAt(0) * 31 + c.charCodeAt(1)), bad = {}, sizes = [{}, {}, {}];
    const note = function (k, cs) { if (!bad[k]) bad[k] = cs ? cs.clues.map(function (o) { return o.text; }).join(' ') : 'none'; };
    for (let i = 0; i < 1500; i++) {
      const tier = i % 3, half = {}, some = i % 2 === 1;
      Object.keys(S.IDS[c]).forEach(function (k) { half[S.IDS[c][k]] = r() < 0.5; });
      half[S.IDS[c].man] = true;
      const ok = function (id) { return !some || !!half[id]; };
      const cs = S.make(c, { tier: tier, rnd: r, usable: ok });
      if (!cs) { if (!some) note('no case with every word usable', null); continue; }
      const fit = cs.people.filter(function (p) { return cs.clues.every(function (o) { return S.holds(p, o); }); });
      if (fit.length !== 1 || fit[0] !== cs.people[cs.ans]) note('not exactly one suspect fits', cs);
      if (cs.clues.some(function (o) { return cs.people.every(function (p) { return S.holds(p, o); }); })) note('a clue rules nobody out', cs);
      if (cs.clues[0].a !== 'sex') note('the first clue is not the sex', cs);
      if (cs.people.some(function (p) { return (p.sex === 'f' && p.beard) || ((p.hair === 'grey') !== (p.age === 'old')); })) note('an impossible suspect', cs);
      if (cs.clues.some(function (o, j) { return cs.clues.some(function (x, k) { return k !== j && clash(o, x); }); })) note('two clues about the same thing', cs);
      if (cs.clues.some(function (o) { return o.ids.some(function (id) { return !ok(id) || !by[id]; }); })) note('a clue word not usable', cs);
      if (cs.clues.some(function (o) { return o.neg; }) && tier < 2) note('a negation below the strong tier', cs);
      if (cs.clues.filter(function (o) { return o.a === 'item'; }).length > 1) note('two clues about the thing held', cs);
      if (!S.verify(cs.people, cs.clues, cs.ans)) note('a clue not needed', cs);
      cs.people.forEach(function (p, j) { if (j !== cs.ans) { const f = S.feedback(cs, j); if (!f || S.holds(p, cs.clues[f.clue]) || cs.clues.slice(0, f.clue).some(function (o) { return !S.holds(p, o); })) note('feedback not the first clue failed', cs); } });
      if (!some) { const t = sizes[tier], k = cs.people.length + '/' + cs.clues.length; t[k] = (t[k] || 0) + 1; }
    }
    check('suspect, ' + c + ': 1500 cases keep every promise', bad, {});
    const shapes = sizes.map(function (t) { return Object.keys(t).sort(); });
    check('suspect, ' + c + ': struggling 3 suspects 2 clues, normal and strong 4 and 3 (never more than 4)', shapes, [['3/2'], ['4/3'], ['4/3']]);
    // the first cases of a new game: right after beginner step 1, the A1 warm-up and the A2 warm-up
    const first = function (words) {
      const ok = function (id) { return words.indexOf(id) >= 0; }, out = {};
      for (let i = 0; i < 40; i++) { const cs = S.make(c, { tier: 0, rnd: r, usable: ok }); out[cs ? cs.people.length + '/' + cs.clues.length : 'none'] = true; }
      return Object.keys(out).sort();
    };
    check('suspect, ' + c + ': a case right after step 1, the A1 warm-up and the A2 warm-up (3 suspects, 2 clues)',
      [first(ST[c][0].words), first(base(c).concat(ST[c].warm[0].words)), first(base(c).concat(ST[c].warm[0].words, ST[c].warm[1].words))], [['3/2'], ['3/2'], ['3/2']]);
    const cs1 = S.make(c, { tier: 0, rnd: S.rng(5), usable: function (id) { return ST[c][0].words.indexOf(id) >= 0; } });
    check('suspect, ' + c + ': the step 1 case is two men, one tall and one short, and a woman (or the other way round)',
      cs1.people.map(function (p) { return p.sex === cs1.people[cs1.ans].sex ? p.height : 'other'; }).sort(), ['other', 'short', 'tall']);
    check('suspect, ' + c + ': step 1 is 8 words; I, you, he, she, a man, a woman, tall, short; hello, yes and no in step 10',
      [ST[c][0].words.length, ST[c][0].words.slice(4).join(), ST[c][9].words.length], [8, [S.IDS[c].man, S.IDS[c].woman, S.IDS[c].tall, S.IDS[c].short].join(), 8]);
check('suspect, ' + c + ': no level assumes easy words known (the owner: no pool of them)', [ST[c].known, ST[c].warm.map(function (g) { return g.words.length; })], [undefined, [5, 5]]);
  });
  // the sentences: each language's forms as a native speaker says them
  const say = function (c, a, v, neg, sex, fact) { return S.text(S.LANG[c], { a: a, v: v, neg: neg }, sex, fact); };
  check('suspect, de: sentences', [say('de', 'sex', 'f'), say('de', 'sex', 'm', false, 'm', true), say('de', 'glasses', true, true, 'f'), say('de', 'hat', true, true, 'm'), say('de', 'item', 'coffee', true, 'f'), say('de', 'item', 'water', false, 'm'), say('de', 'hair', 'black', false, 'f'), say('de', 'curly', true, true, 'm')],
    ['Die Täterin ist eine Frau.', 'Er ist ein Mann.', 'Sie trägt keine Brille.', 'Er trägt keinen Hut.', 'Sie hat keinen Kaffee.', 'Er hat Wasser.', 'Sie hat schwarze Haare.', 'Er hat glatte Haare.']);
  check('suspect, es: sentences agree with her and him', [say('es', 'sex', 'm'), say('es', 'height', 'tall', false, 'f'), say('es', 'hair', 'red', false, 'f'), say('es', 'item', 'book', true, 'm'), say('es', 'jacket', true, true, 'f'), say('es', 'curly', true, false, 'm')],
    ['El ladrón es un hombre.', 'Es alta.', 'Es pelirroja.', 'No tiene ningún libro.', 'No lleva chaqueta.', 'Tiene el pelo rizado.']);
  check('suspect, he: sentences agree with her and him', [say('he', 'sex', 'f'), say('he', 'height', 'short', false, 'f'), say('he', 'glasses', true, false, 'm'), say('he', 'jacket', true, true, 'f'), say('he', 'hat', true, false, 'm'), say('he', 'hair', 'black', false, 'f')],
    ['הגנבת היא אישה.', 'היא נמוכה.', 'יש לו משקפיים.', 'היא לא לובשת מעיל.', 'הוא חובש כובע.', 'יש לה שיער שחור.']);
  check('suspect, en: sentences', [say('en', 'sex', 'm'), say('en', 'glasses', true, true, 'f'), say('en', 'item', 'apple', false, 'm'), say('en', 'item', 'water', true, 'f'), say('en', 'hat', true, false, 'f')],
    ['The thief is a man.', 'She doesn\'t wear glasses.', 'He has an apple.', 'She doesn\'t have any water.', 'She is wearing a hat.']);
  ['de', 'es', 'he', 'en'].forEach(function (l) {
    const all = S.sentences(l);
    check('suspect, ' + l + ': every sentence whole (a capital or ¡ first, a stop last, no gap left)', all.filter(function (x) { return /[{}]|undefined|  |^\s|\s$/.test(x) || !/[.!]$/.test(x) || (l !== 'he' && !/^[¡A-ZÄÖÜÉÓ\u0391-\u03A9\u0386-\u038F\u0410-\u042FŁŚŻŹ]/.test(x)); }), []);
    check('suspect, ' + l + ': at most 110 sentences to record', all.length <= 110, true);
  });
  // a clue's words as a listening answer: wrong when a wrong pick fails it, else right once solved
  const cs = S.make('de', { tier: 1, rnd: S.rng(11) }), w = cs.people.findIndex(function (p, i) { return i !== cs.ans; }), f = S.feedback(cs, w);
  const res = S.results(cs, [w], true), bad = cs.clues.filter(function (o) { return !S.holds(cs.people[w], o); }).reduce(function (a, o) { return a.concat(o.ids); }, []);
  check('suspect: the words of a clue that rules out a wrong pick are wrong, the others right', res.every(function (x) { return x.ok === (bad.indexOf(x.id) < 0); }) && res.some(function (x) { return !x.ok; }) && f.clue >= 0, true);
  check('suspect: a case left unsolved: every clue word wrong', S.results(cs, [], false).every(function (x) { return !x.ok; }), true);
  // Platform Detective (rides): a ride's 3 cases differ (other clues, other suspects); a new A1 player (a man, a woman, tall,
  // short known) still gets all sorts of looks at the easiest tier, over 20 rides
  ['de', 'he', 'es'].forEach(function (c) {
    const known = base(c), r = S.rng(77 + c.charCodeAt(0)), kinds = {}, bad = [];
    for (let k = 0; k < 20; k++) {
      const before = [], cases = [];
      for (let i = 0; i < 3; i++) {
        const x = S.rideCase(c, { tier: 0, rnd: r, usable: function (id) { return known.indexOf(id) >= 0; }, weight: function () { return 4; } }, before);
        if (!x) { bad.push('no case ' + k + '/' + i); break; }
        before.push(x.clues.map(function (o) { return { a: o.a, v: o.v, neg: o.neg }; }));
        cases.push(x);
        x.clues.slice(1).forEach(function (o) { kinds[o.a] = true; });
      }
      const sigs = cases.map(function (x) { return S.sig(x.clues); }), looks = cases.map(function (x) { return JSON.stringify(x.people.map(function (p) { return [p.sex, p.height, p.hair, p.item, p.hat, p.glasses]; })); });
      if (new Set(sigs).size !== cases.length) bad.push('same clues ' + sigs.join(' | '));
      if (new Set(looks).size !== cases.length) bad.push('same suspects ' + k);
      const ks = cases.map(function (x) { return x.clues.slice(1).map(function (o) { return o.a; }); });
      if (new Set(ks.map(String)).size !== cases.length) bad.push('the same kind of clue twice in a ride ' + ks.join(' | '));
      if (cases.some(function (x) { return x.people.length !== 3 || x.clues.length !== 2; })) bad.push('not 3 suspects, 2 clues at the easiest tier');
    }
    check('suspect, ' + c + ': a ride\'s 3 cases differ (clues and suspects), the easiest 2 clues', bad, []);
    check('suspect, ' + c + ': 20 easiest rides ask about 5 or more kinds of look', Object.keys(kinds).length >= 5 || Object.keys(kinds), true);
  });
  // the ladder: the card between beats takes turns, the Lazy Lagoon, then a case (when the app says one can be made, not
  // struggling; else the lagoon again)
  const LD = require('./ladder.js'), breaks = function (can, hist, shop) {
    const S = LD.newState(), out = [];
    S.beat = 'W'; S.at = 1; S.started = true; S.hist = hist || [];
    for (let i = 0; i < 4; i++) { S.at = S.beat.length; out.push(LD.next(S, { words: [{ id: 'a' }], suspect: function () { return can; }, shop: function () { return !!shop; } }, function () { return 0.5; }).type); S.at = S.beat.length; }
    return out;
  };
  check('between beats by turns: delivery (Market Pier), the swipe card, a case; no delivery or no case to make, or struggling: the swipe card',
    [breaks(true, null, true), breaks(true), breaks(false), breaks(true, [0, 0, 0, 0]), LD.DEFAULTS.roundKinds],
    [['shop', 'lagoon', 'suspect', 'shop'], ['lagoon', 'lagoon', 'suspect', 'lagoon'], ['lagoon', 'lagoon', 'lagoon', 'lagoon'], ['lagoon', 'lagoon', 'lagoon', 'lagoon'], ['qa', 'sent', 'gram']]);
  // Key Lineup (games/lineup.js): a run of 5 cases can always be made, for a fresh A1 player of German (the words A1 assumes
  // known) and a fresh Hebrew beginner after step 1, with easy words to top up or none at all; the first case only of theirs
  const lineup = function (c, mine, easy) {
    const shapes = {}, bad = {};
    for (let i = 0; i < 300; i++) {
      const runs = S.run(c, { usable: function (id) { return mine.indexOf(id) >= 0; }, easy: easy, rnd: S.rng(1000 + i) });
      if (!runs) { bad.none = true; continue; }
      shapes[runs.map(function (cs) { return cs.people.length + '/' + cs.clues.length + (cs.clues.some(function (o) { return o.neg; }) ? 'n' : ''); }).join(' ')] = true;
      if (runs.some(function (cs) { return !S.verify(cs.people, cs.clues, cs.ans); })) bad.verify = true;
      if (runs[0].clues.some(function (o) { return o.ids.some(function (id) { return mine.indexOf(id) < 0; }); })) bad.first = true;
    }
    return [Object.keys(shapes), bad];
  };
  const a1 = function (c) { const by = {}; L[c].forEach(function (w) { if (!/^[BC]|A2/.test(w.lvl || '')) by[w.id] = true; }); return function (id) { return !!by[id]; }; };
  const want = [['3/2 3/2 4/3 4/3 4/3n'], {}];
  check('lineup: a 5-case run for a fresh A1 de player (easy A1 words, or none)', [lineup('de', base('de'), a1('de')), lineup('de', base('de'), null)], [want, want]);
  check('lineup: a 5-case run for a fresh he beginner after step 1 (easy words, or none)', [lineup('he', ST.he[0].words, a1('he')), lineup('he', ST.he[0].words, null)], [want, want]);
  // the recordings: every sentence of every language has its clip
  const key = function (s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  const missing = [];
  ['de', 'es', 'he', 'en'].forEach(function (l) { S.sentences(l).forEach(function (x) { const f = 'audio-sent/' + (l === 'de' ? '' : l + '-') + key(x) + '.mp3'; if (!fs.existsSync(f)) missing.push(l + ': ' + x); }); });
  check('suspect: every sentence is recorded (audio-sent/)', missing.slice(0, 5), []);
})();

// ---- the P slot: a scene and a hearing card take turns; single pictures only in the E slot's ease break
(function () {
  const L = require('./ladder.js');
  let sd = 7;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const P = 'PPPPPPPPPP', S = L.newState({ beats: { struggling: P, normal: P, strong: P }, lagoonEvery: 0, picGap: 3 });
  const ids = ['Haus', 'Tisch', 'Apfel', 'Buch', 'rot', 'essen', 'heute', 'Stadt'];
  L.meet(S, ids.map(function (id) { return { id: id }; }), 'test');
  const course = { words: ids.map(function (id) { return { id: id }; }), questions: [], grammar: [], lagoon: {}, singles: { Apfel: 'apfel' },
    sentences: [{ key: 'Das Haus ist rot.', ids: ['Haus', 'rot'] }, { key: 'Ich esse heute.', ids: ['essen', 'heute'] },
      { key: 'Zu lang.', ids: ['Stadt', 'Buch'], long: true }, { key: 'Neu hier.', ids: ['neu', 'hier'] }, { key: 'ss:x:0', ids: [], heard: true }],
    scenes: [{ f: 's1', ids: ['Tisch', 'Buch'] }, { f: 's2', ids: ['Apfel', 'Stadt'] }] };
  const types = [], keys = {};
  for (let i = 0; i < 8; i++) { const c = L.next(S, course, rng); types.push(c.type); if (c.type === 'hear') keys[c.key] = true; L.answer(S, c, 'right'); }
  check('hear: the P slot alternates a scene and a hearing card, never a single picture', types.join(' '), 'scene hear scene hear scene hear scene hear');
  check('hear: only short recorded sentences whose words are all in play', Object.keys(keys).sort(), ['Das Haus ist rot.', 'Ich esse heute.']);
})();

// ---- the English courses' levels (en-levels.js): every English word A1 or A2, the A2 words out of the A1 mode
(function () {
  const LV = require('./en-levels.js'), F = require('./features.js');
  const C = { en: require('./en-words.js'), eh: require('./eh-words.js') };
  Object.keys(C).forEach(function (c) {
    const list = C[c], n = { A1: 0, A2: 0 };
    list.forEach(function (w) { n[w.lvl] = (n[w.lvl] || 0) + 1; });
    check('levels ' + c + ': every English word is listed in en-levels.js, A1 or A2', list.filter(function (w) { const k = w.full || w.de; return LV[k] !== 'A1' && LV[k] !== 'A2'; }).map(function (w) { return w.de; }), []);   // full: with its note (en-words.js)
    check('levels ' + c + ': each word has the level of its English word', list.filter(function (w) { return w.lvl !== LV[w.full || w.de]; }).length, 0);
    check('levels ' + c + ': an A2 word is in the A2 mode and out of the A1 mode, an A1 word the other way round', list.filter(function (w) { return !!w.a2 !== (w.lvl === 'A2') || !!w.a2new !== (w.lvl === 'A2'); }).length, 0);
    check('levels ' + c + ': a good share of each level (500 words at least)', [n.A1 >= 500, n.A2 >= 500], [true, true]);
    check('levels ' + c + ': has levels, class words not applicable', [F.has(c, 'levels'), F.has(c, 'classWords'), !!F.FEATURES.classWords.na[c]], [true, false, true]);
  });
  const lv = function (list, de) { const w = list.filter(function (x) { return x.de === de; })[0]; return w && w.lvl; };
  check('levels: everyday words A1, harder ones A2 (house, Tuesday, thunderstorm, scissors)',
    [lv(C.en, 'house'), lv(C.en, 'Tuesday'), lv(C.en, 'thunderstorm'), lv(C.eh, 'house'), lv(C.eh, 'scissors')], ['A1', 'A1', 'A2', 'A1', 'A2']);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  check('levels: every month is A1 in both courses (March: not the verb "to march")', [C.en, C.eh].map(function (list) { return months.filter(function (m) { return lv(list, m) !== 'A1'; }); }), [[], []]);
  check('levels: "to be" + an A1 word and the basic phrasal verbs are A1 (to be called, to turn on)', [lv(C.en, 'to be called'), lv(C.en, 'to turn on'), lv(C.eh, 'to be born'), lv(C.eh, 'to turn on')], ['A1', 'A1', 'A1', 'A1']);
  check('levels: German keeps its own levels', require('./a2.js').filter(function (w) { return w.a2new; }).length > 300, true);
})();

// ---- [levels] the Spanish course's levels (es-levels.js, made by tools/es-levels-make.js from en-levels.js): every word A1, A2, B1 or B2
(function () {
  const F = require('./features.js'), EL = require('./es-levels.js'), W = EL.list, LV = require('./en-levels.js');
  const by = {}, n = { A1: 0, A2: 0, B1: 0, B2: 0 };
  W.forEach(function (w) { by[w.id] = w; n[w.lvl] = (n[w.lvl] || 0) + 1; });
  check('es levels: every Spanish word has a level, A1, A2, B1 or B2 (listed in es-levels.js)', W.filter(function (w) { return !w.lvlSet || ['A1', 'A2', 'B1', 'B2'].indexOf(w.lvl) < 0; }).map(function (w) { return w.id; }), []);
  check('es levels: every word listed is a word of the course', Object.keys(EL.levels).filter(function (id) { return !by[id]; }), []);
  check('es levels: an A2 word is in the A2 mode and out of the A1 mode, an A1 word the other way round', W.filter(function (w) { return !!w.a2 !== (w.lvl === 'A2') || !!w.a2new !== (w.lvl !== 'A1'); }).length, 0);
  check('es levels: a good share of each level (A1 ' + n.A1 + ', A2 ' + n.A2 + ', B1 ' + n.B1 + ', B2 ' + n.B2 + ')', [n.A1 >= 600, n.A2 >= 400, n.B1 >= 500, n.B2 >= 500, n.A1 + n.A2 + n.B1 + n.B2 === W.length], [true, true, true, true, true]);
  check('es levels: a B1 or B2 word is written as one (es-words.js b blocks), and none has an A1 English meaning', [W.filter(function (w) { return /^B/.test(w.lvl) && !w.cefr; }).length, W.filter(function (w) { return /^B/.test(w.lvl) && LV[w.en[0]] === 'A1'; }).map(function (w) { return w.id; })], [0, []]);
  check('es levels: a word whose English is A1 in en-levels.js is A1 (but for the few overrides)', W.filter(function (w) { return !w.cefr && LV[w.en[0]] === 'A1' && w.lvl !== 'A1'; }).map(function (w) { return w.id; }).length <= 9, true);   // (some sit at an A2 station, where the sentences have them: evento, proyecto …)
  check('es levels: everyday words A1, harder ones A2 (casa, martes, me llamo; tormenta, tijeras)',
    ['casa', 'martes', 'me llamo', 'tormenta', 'tijeras'].map(function (id) { return by[id] && by[id].lvl; }), ['A1', 'A1', 'A1', 'A2', 'A2']);
  const st = require('./starter.js').es;
  check('es levels: the A1 warm-up is A1 words, the A2 warm-up has A2 words', [st.warm[0].words.every(function (id) { return by[id] && by[id].lvl === 'A1'; }), st.warm[1].words.some(function (id) { return by[id] && by[id].lvl === 'A2'; })], [true, true]);
  check('es levels: Spanish has levels, class words not applicable (features.js)', [F.has('es', 'levels'), F.has('es', 'classWords'), !!F.FEATURES.classWords.na.es], [true, false, true]);
  const html = require('fs').readFileSync('index.html', 'utf8'), at = function (f) { return html.indexOf('src="' + f); };
  check('es levels: index.html loads es-levels.js after es-words.js, before app.js', [at('es-levels.js') > at('es-words.js'), at('es-words.js') > 0, at('es-levels.js') < at('app.js')], [true, true, true]);
  check('es levels: es-check.js finds no problem', require('./es-check.js')(W, require('./es-groups.js')), []);
  // the courses with no levels yet: Beginner only (intro.js LOGIC.start; app.js KW_START.set and KW_LEVEL_ASK gray out A1 and A2)
  const S = require('./intro.js');
  let s = S.begin();
  'kkkkkkkkkk'.split('').forEach(function (a) { if (!s.end) s = S.step(s, a === 'k'); });
  check('levels: a course without levels starts at Beginner, a course with levels where it found',
    [['el', 'pl', 'ru'].map(function (c) { return F.has(c, 'levels'); }), S.start(s, false), S.start(s, true)], [[false, false, false], 0, 2]);
  (function () {   // (the owner) English for Hebrew speakers: the check starts at A2, its rules as for every course
    const run = function (t) { let x = S.begin('eh'); t.split('').forEach(function (c) { x = S.step(x, c === 'k', 2); }); return S.level(x, 2); };
    check('level check: Hebrew speakers start at A2, the others at A1; all new: Beginner, all known: A2', [S.begin('eh').lv, S.begin('de').lv, S.begin().lv, S.step(S.begin('eh'), false, 2).lv, run('nnnnnnnnnn'), run('kkkkkkkkkk')], [2, 1, 1, 1, 0, 2]);
  })();
  const app = require('fs').readFileSync('app.js', 'utf8');
  check('levels: no levels: KW_START.set starts at Beginner, the old level question grays out A1 and A2',
    [/startFresh\(LEVELS \? Math\.max\(0, Math\.min\(LVS\.length, \+lv \|\| 0\)\) : 0, res\)/.test(app), /if \(!LEVELS && o\[2\] > 0\) \{ b\.disabled = true;/.test(app)], [true, true]);
})();

// ---- the Hebrew course's grammar gap sentences (he-grammar.js)
(function () {
  const HG = require('./he-grammar.js'), HW = require('./he-words.js'), HV = require('./he-verbs.js'), F = require('./features.js');
  const byId = {};
  HW.forEach(function (w) { byId[w.id] = w; });
  const items = HG.ITEMS.map(HG.item), bad = [];
  const toks = function (s) { return s.replace(/[.,?!]/g, '').split(/\s+/); };
  const seen = {};
  items.forEach(function (it, i) {
    const t = toks(it.de), j = t.indexOf(it.gaps[0]), why = [];
    if (j < 0 || t.slice(j, j + it.gaps.length).join(' ') !== it.gaps.join(' ')) why.push('the missing words are not whole words of the sentence');
    if (HG.KINDS.indexOf(it.kind) < 0) why.push('kind ' + it.kind);
    if (!it.ids.length || it.ids.some(function (id) { return !byId[id]; })) why.push('a word id not in he-words.js');
    if (!/^[a-z' ]+$/.test(it.tr) || it.alt.some(function (a) { return !/^[א-ת ]+$/.test(a[0]) || !/^[a-z' ]+$/.test(a[1]); })) why.push('transliteration or other answer');
    if (/[\u0591-\u05C7]/.test(it.de) || !/^[א-ת ,]+[.?!]$/.test(it.de)) why.push('not plain everyday Hebrew with an end mark');
    if (it.kind === 'present') {
      const pres = (HV[it.base] || []).slice(0, 4);
      if (pres.indexOf(it.gaps[0]) < 0 || it.alt.some(function (a) { return pres.indexOf(a[0]) < 0; })) why.push('not a present form of ' + it.base);
    }
    if (it.kind === 'object' && !(it.gaps.length === 2 && it.gaps[0] === 'את' && it.gaps[1] === 'ה' + it.base)) why.push('object: את ה' + it.base);
    if ((it.kind === 'possessive' || it.kind === 'preposition') && !/^[א-ת]+ \+ [א-ת]+$/.test(it.base)) why.push('base "של + אני"');
    if (seen[it.de]) why.push('the same sentence twice');
    seen[it.de] = true;
    if (why.length) bad.push(i + ' ' + it.de + ': ' + why.join(', '));
  });
  check('Hebrew grammar: every item is whole, tagged with course words, its kind and its forms right', bad, []);
  const kinds = {};
  items.forEach(function (it) { kinds[it.kind] = (kinds[it.kind] || 0) + 1; });
  check('Hebrew grammar: 150 to 300 items, at least 15 of every kind', [items.length >= 150 && items.length <= 300, HG.KINDS.every(function (k) { return kinds[k] >= 15; })], [true, true]);
  const find = function (de, gap) { return items.filter(function (it) { return it.de === de && it.gaps.join(' ') === gap; })[0]; };
  const eat = find('אני אוכל ביצה אחת בבוקר.', 'אוכל'), you = find('יש לך בית יפה!', 'לך'), obj = find('אני לא רואה את המפתח.', 'את המפתח'), adj = find('הילד הקטן כבר ישן.', 'הקטן');
  check('Hebrew grammar: the test items are there', [!!eat, !!you, !!obj, !!adj], [true, true, true, true]);
  if (!eat || !you || !obj || !adj) return;
  check('Hebrew grammar: the missing word, the other gender with אני, the whole sentence, nikud and final letters free',
    [HG.grade(eat, 'אוכל'), HG.grade(eat, 'אוכלת'), HG.grade(eat, 'אני אוכל ביצה אחת בבוקר'), HG.grade(eat, 'אוֹכֵל'), HG.grade(you, 'לכ'), HG.grade(you, ' לך. '), HG.grade(obj, 'את  המפתח')],
    [true, true, true, true, true, true, true]);
  check('Hebrew grammar: as it sounds in Latin letters, written the usual ways',
    [HG.grade(eat, 'ochel'), HG.grade(eat, 'okhel'), HG.grade(eat, 'Ochelet'), HG.grade(obj, 'et hamafteach'), HG.grade(adj, 'hakatan')], [true, true, true, true, true]);
  check('Hebrew grammar: another form, a missing ה or את, an empty answer are not right',
    [HG.grade(eat, 'אוכלים'), HG.grade(adj, 'קטן'), HG.grade(obj, 'המפתח'), HG.grade(obj, 'את מפתח'), HG.grade(you, 'לי'), HG.grade(eat, '  '), HG.grade(eat, 'ochlim')], [false, false, false, false, false, false, false]);
  check('Hebrew grammar: spoken, the missing words within the sentence', [HG.grade(obj, 'אני לא רואה את המפתח', true), HG.grade(obj, 'רואה מפתח', true)], [true, false]);
  check('Hebrew grammar: every kind has its rule board', HG.KINDS.filter(function (k) { return !/<h4>/.test(HG.hint({ kind: k })); }), []);
  check('Hebrew grammar: the Hebrew course has grammar rounds now', [F.has('he', 'grammar'), F.gaps().some(function (g) { return g.course === 'he' && g.feature === 'grammar'; })], [true, false]);
})();

// ---- [en-hear] the English courses (en, eh): every sentence recorded; the hearing card's words by ear (hear-en.js)
(function () {
  const fs = require('fs'), vm = require('vm'), ctx = { console: console };
  ctx.self = ctx; ctx.window = ctx; vm.createContext(ctx);
  ['words.js', 'a1.js', 'a2.js', 'audio.js', 'audio-en.js', 'sentences.js', 'engine.js', 'hebrew.js', 'he-points.js', 'he-words.js', 'audio-he.js', 'audio-en-words.js', 'en-words.js', 'eh-words.js', 'eh-sentences.js']
    .forEach(function (f) { vm.runInContext(fs.readFileSync(__dirname + '/' + f, 'utf8'), ctx, { filename: f }); });
  const key = function (s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  const missing = [];
  ['SENTENCES_EN', 'SENTENCES_EH'].forEach(function (n) { (ctx[n] || []).forEach(function (t) { const f = __dirname + '/audio-sent/en-' + key(t[0]) + '.mp3'; if (!fs.existsSync(f) || fs.statSync(f).size < 2000) missing.push(n + ': ' + t[0]); }); });
  check('en-hear: both English courses have sentences, each one recorded (audio-sent/en-*)', [ctx.SENTENCES_EN.length > 4000, ctx.SENTENCES_EH.length > 4000, missing.slice(0, 5)], [true, true, []]);
  const like = function (a, b) { let p = 0; while (p < a.length && a[p] === b[p]) p++; return p - Math.abs(a.length - b.length) * 0.3; };
  const H = require('./hear-en.js')(E, like), w = function (de, art) { return { de: de, art: art }; };
  check('en-hear: a word said bare (no the, to, a; no note in brackets)', [w('cat', 'the'), w('go', 'to'), w('let (someone) know', 'to'), w('apple', 'an')].map(H.bare), ['cat', 'go', 'let know', 'apple']);
  check('en-hear: right words are heard in the sentence (regular forms too; not went for go; never a little word)',
    [H.right(w('walk', 'to'), 'She walked home.'), H.right(w('try', 'to'), 'He tries again.'), H.right(w('go', 'to'), 'We went home.'), H.right(w('get up', 'to'), 'He gets up early.'), H.right(w('the'), 'The cat.')],
    [true, true, false, true, false]);
  check('en-hear: a wrong word never sounds like one of the sentence (here, two, went for go, walked)',
    [H.wrong(w('here'), 'I hear you.', ['hear']), H.wrong(w('two'), 'I go to school.', ['go']), H.wrong(w('go', 'to'), 'We went home.', ['home']), H.wrong(w('walk', 'to'), 'She walked home.', ['home']), H.wrong(w('horse', 'the'), 'I hear you.', ['hear'])],
    [false, false, false, false, true]);
  // [en-hear review] eh: of two Hebrew words with one English meaning, the one in the Hebrew sentence (letter: מכתב not אות; cold: קר not קור)
  const ehIds = function (en) { const t = ctx.SENTENCES_EH.filter(function (x) { return x[0] === en; })[0]; return t ? t[2] : []; };
  check('en-hear: eh sentence words in the sense of their Hebrew', [ehIds('I have to look for the letter.').indexOf('מכתב') >= 0, ehIds('I have to look for the letter.').indexOf('אות') >= 0,
    ehIds('Yesterday it was very cold.').indexOf('קר') >= 0, ehIds('It is dark in the village.').indexOf('חשוך') >= 0, ehIds('He is a free man.').indexOf('איש') >= 0], [true, false, true, true, true]);
  check('en-hear: two wrong words are never forms of one word (close, closed; become, became)', [H.kin('close', 'closed'), H.kin('became', 'become'), H.kin('clock', 'close')], [true, true, false]);
  // the ladder: a sentence with too few words heard in it (hear: false) is no hearing card
  const L = require('./ladder.js');
  let sd = 11;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const S = L.newState({ beats: { struggling: 'PPPP', normal: 'PPPP', strong: 'PPPP' }, lagoonEvery: 0, picGap: 3 }), ids = ['cat', 'dog', 'red', 'go'];
  L.meet(S, ids.map(function (id) { return { id: id }; }), 'test');
  const course = { words: ids.map(function (id) { return { id: id }; }), questions: [], grammar: [], lagoon: {}, singles: {}, hear: true, scenes: [{ f: 's1', ids: ['cat', 'dog'] }],
    sentences: [{ key: 'The cat is red.', ids: ['cat', 'red'], hear: true }, { key: 'The dog went.', ids: ['dog', 'go'], hear: false }] };
  const keys = {};
  for (let i = 0; i < 8; i++) { const c = L.next(S, course, rng); if (c.type === 'hear') keys[c.key] = true; L.answer(S, c, 'right'); }
  check('en-hear: the ladder makes no hearing card of a sentence marked hear: false', Object.keys(keys), ['The cat is red.']);
})();

// ---- [en-grammar] the English courses' gap sentences (en-grammar.js): en with German meanings, eh with Hebrew ones
(function () {
  const fs = require('fs'), G = require('./en-grammar.js'), F = require('./features.js');
  const EN = {}, EH = {};
  require('./en-words.js').forEach(function (w) { EN[w.id] = w; });
  require('./eh-words.js').forEach(function (w) { EH[w.id] = w; });
  const KINDS = ['present', 'continuous', 'past', 'plural', 'article', 'preposition', 'question'];
  const key = function (text) { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  // the gaps as app.js cuts them (gapText): each at its first place after the one before, as a whole word
  const gapped = function (s, gaps) {
    let at = 0, out = '', n = 0;
    gaps.forEach(function (tok) {
      const m = new RegExp('(^|[^A-Za-z])' + tok + '(?![A-Za-z])').exec(s.slice(at));
      if (!m) return;
      const start = at + m.index + m[1].length;
      out += s.slice(at, start) + '___';
      at = start + tok.length;
      n++;
    });
    return n === gaps.length ? out + s.slice(at) : null;
  };
  const bad = [], seen = {}, kinds = {};
  G.items.forEach(function (g) {
    const s = g[0];
    kinds[g[2]] = (kinds[g[2]] || 0) + 1;
    if (seen[s]) bad.push('twice: ' + s);
    seen[s] = true;
    if (KINDS.indexOf(g[2]) < 0) bad.push('kind: ' + s);
    if (!gapped(s, g[3])) bad.push('gap not found: ' + s);
    if (!/[.?!]$/.test(s) || !/^[A-Z]/.test(s)) bad.push('punctuation: ' + s);
    if (!/^[^\u0590-\u05FF]+$/.test(g[4]) || !/[\u05D0-\u05EA]/.test(g[5]) || /[A-Za-z]{2}/.test(g[5].replace(/\d+/g, ''))) bad.push('meanings: ' + s);
    if (!g[6].length || !g[6].every(function (id) { return EN[id]; })) bad.push('en ids: ' + s);
    if (!g[7].length || !g[7].every(function (id) { return EH[id]; })) bad.push('eh ids: ' + s);
    if (!fs.existsSync('audio-sent/en-' + key(s) + '.mp3')) bad.push('no recording: ' + s);
  });
  check('en-grammar: 150 to 300 gap sentences, every kind, gaps found in order, word ids of both courses, a recording each (' + G.items.length + ')',
    [G.items.length >= 150 && G.items.length <= 300, KINDS.every(function (k) { return kinds[k] >= 15; }), bad], [true, true, []]);
  check('en-grammar: both courses get the same sentences, each with its own meaning and ids',
    [G.en.length, G.eh.length, G.en[0].slice(0, 4), G.en[0][4], G.eh[0][4], G.en[0][5], G.eh[0][5]],
    [G.items.length, G.items.length, G.items[0].slice(0, 4), G.items[0][4], G.items[0][5], G.items[0][6], G.items[0][7]]);
  const T = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  const it = { base: 'work', kind: 'present' };
  check('en-grammar: what a card asks; the question words, articles and in, on, at show no base',
    [G.api.what(it, T), G.api.what({ base: '', kind: 'question' }, T), G.api.what({ base: 'a, an, the', kind: 'article' }, T)], ['(work) · present simple', 'question word', 'a, an or the']);
  check('en-grammar: a rule board for every kind, in German and in Hebrew',
    KINDS.filter(function (k) { return !/<h4>/.test(G.api.hint({ kind: k }, 'de')) || !/[\u05D0-\u05EA]/.test(G.api.hint({ kind: k }, 'he')); }), []);
  check('en-grammar: features: both English courses have grammar', [F.has('en', 'grammar'), F.has('eh', 'grammar'), F.has('he', 'grammar')], [true, true, true]);   // [merge] Hebrew has its own now (he-grammar.js)
})();

// ---- [en-tenses] the tense tables of the English courses (en-verbs.js): every verb of en and eh, its 13 forms sound
(function () {
  const V = require('./en-verbs.js'), T = V.table, EN = require('./en-words.js'), EH = require('./eh-words.js'), F = require('./features.js');
  const isVerb = function (w) { return /^to /.test(w.de) || /^(can|must|may|should)$/.test(w.de); };
  const lost = EN.concat(EH).filter(function (w) { const k = w.full || w.de; return isVerb(w) && !T[k] && !V.skip[k]; }).map(function (w) { return w.de; });   // full: with its note
  check('English tenses: every verb of the en and eh lists has a table or is left out with a reason', lost, []);
  check('English tenses: the ones left out say why', Object.keys(V.skip).filter(function (k) { return !(V.skip[k].length > 5) || T[k]; }), []);
  check('English tenses: every table is 13 plain forms', Object.keys(T).filter(function (k) { const f = T[k]; return f.length !== 13 || !f.every(function (x) { return typeof x === 'string' && /^[a-z][a-zA-Z' ]*[a-zA-Z]$/.test(x) && x.indexOf('  ') < 0; }); }), []);
  const one = function (k, a, b) { return T[k].slice(a, b); };
  check('English tenses: the present says I, you, we and they alike (but be), he with -s', Object.keys(T).filter(function (k) {
    const f = T[k]; if (/^to be\b/.test(k)) return f[0].split(' ')[0] !== 'am' || f[1].split(' ')[0] !== 'are' || f[2].split(' ')[0] !== 'is';
    return !(f[1] === f[0].replace(/\bmyself\b/, 'yourself').replace(/\bmy\b/, 'your') && f[2] !== f[0] || k === 'can' || k === 'must'); }), []);
  check('English tenses: the perfect is have / has with the participle', Object.keys(T).filter(function (k) { const f = T[k]; return !/^have /.test(f[9]) || !/^have /.test(f[10]) || !/^has /.test(f[11]) || !/^have /.test(f[12]); }), []);
  check('English tenses: irregular verbs', [one('to go', 5, 6), one('to go', 11, 12), one('to show', 11, 12), one('to transfer (money)', 5, 6), one('to lie', 5, 6), one('to lie (tell a lie)', 5, 6), one('to lie down', 12, 13), one('to hang', 5, 6), one('to forbid', 11, 12), one('to swim', 11, 12)],
    [['went'], ['has gone'], ['has shown'], ['transferred'], ['lay'], ['lied'], ['have lain down'], ['hung'], ['has forbidden'], ['has swum']]);
  check('English tenses: be, have, can and must', [T['to be'].join(' '), T['to have'].slice(2, 6).join(' '), T.can.slice(4, 10).join(' '), T.must[11]],
    ['am are is are are was were was were have been have been has been have been', 'has have have had', 'can could could could could have been able to', 'has had to']);
  check('English tenses: a reflexive verb changes with the person', [T['to wash oneself'][2], T['to wash oneself'][3], T["to comb one's hair"][9]], ['washes himself', 'wash ourselves', 'have combed my hair']);
  check('English tenses: each course gets its tables under its own word ids', [Object.keys(V.byWord(EN)).length >= 280, Object.keys(V.byWord(EH)).length >= 270, V.byWord(EN).arbeiten[2], V.byWord(EH)['לאכול'][5]], [true, true, 'works', 'ate']);
  check('English tenses: British and American spellings count the same', ['gotten', 'organized', 'learnt', 'traveled', 'works'].map(V.spell), ['got', 'organised', 'learned', 'travelled', 'works']);
  check('English tenses: both English courses have tense cards', [F.has('en', 'tenses'), F.has('eh', 'tenses')], [true, true]);
  const fs = require('fs'), app = fs.readFileSync('./app.js', 'utf8'), m = app.match(/: ENV \? \[([\s\S]*?)\]\]\r?\n/);
  check('English tenses: app.js has 13 English slots, one per form', m ? (m[1].match(/\['(I|you|he|we|they)'/g) || []).length : 0, 13);
  const key = function (t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  const who = ['I', 'you', 'he', 'we', 'they', 'I', 'you', 'he', 'we', 'I', 'you', 'he', 'we'], missing = [];
  Object.keys(T).forEach(function (k) { T[k].forEach(function (f, i) { const t = who[i] + ' ' + f; if (!fs.existsSync('audio-verb/en-' + key(t) + '.mp3')) missing.push(t); }); });
  check('English tenses: every form is recorded (audio-verb/en-…)', missing.slice(0, 5), []);
})();

// ---- features.js: the one table of who has what
(function () {
  const F = require('./features.js');
  check('features: the full courses are German, Hebrew and both English courses', F.FULL.slice().sort(), ['de', 'eh', 'en', 'he']);
  check('features: every course listed in a feature is a known course', Object.keys(F.FEATURES).filter(function (k) { return F.FEATURES[k].courses.some(function (c) { return F.COURSES.indexOf(c) < 0; }); }), []);
  check('features: a core feature is everyone\'s; German and Spanish have sentences, a course not listed has none', [F.has('es', 'lagoon'), F.has('de', 'sentences') && F.has('es', 'sentences'), F.has('el', 'sentences')], [true, true, false]);
  const g = F.gaps();
  console.log('     (features: ' + g.length + ' gaps left in the full courses: node tools/features-table.js)');
})();

// ---- [he-levels] the Hebrew course's levels (he-levels.js): every word A1 or A2, the class book's words A1, and the A1 / A2 choice
(function () {
  const F = require('./features.js'), HL = require('./he-levels.js'), W = HL.list, BOOK = require('./he-book.js').KW_BOOK.he;
  const ST = require('./starter.js'), CORE = require('./core.js'), fs = require('fs'), by = {};
  W.forEach(function (w) { by[w.id] = w; });
  const ids = function (ws) { return ws.map(function (w) { return w.id; }); };
  check('he levels: every Hebrew word is placed in A1 or A2', ids(W.filter(function (w) { return !w.lvlSet || (w.lvl !== 'A1' && w.lvl !== 'A2'); })), []);
  const listed = {}, twice = [], unknown = [], inBook = [], book = {};
  BOOK.forEach(function (id) { book[id] = true; });
  ['A1', 'A2'].forEach(function (l) { Object.keys(HL[l]).forEach(function (t) { HL[l][t].forEach(function (id) {
    if (listed[id]) twice.push(id);
    if (!by[id]) unknown.push(id);
    if (book[id]) inBook.push(id);
    listed[id] = l;
  }); }); });
  check('he levels: each word listed once, every listed word is a word of the course, the book\'s words not listed again', [twice, unknown, inBook], [[], [], []]);
  check('he levels: the class book\'s words are A1', BOOK.filter(function (id) { return by[id] && by[id].lvl !== 'A1'; }), []);
  const a1 = W.filter(function (w) { return w.lvl === 'A1'; }).length, a2 = W.length - a1;
  check('he levels: A1 about two thirds of the course, A2 the rest (A1 ' + a1 + ', A2 ' + a2 + ')', [a1 >= 1150 && a1 <= 1400, a2 >= 500 && a2 <= 750, a1 + a2 === W.length], [true, true, true]);
  // the modes as app.js builds them (rebuildWords): A1 leaves out a2new, A2 takes every word with a2
  const m1 = W.filter(function (w) { return !w.a2new; }), m2 = W.filter(function (w) { return w.a2; });
  check('he levels: the A1 mode holds the A1 words, the A2 mode the whole course', [m1.length, m2.length, m1.every(function (w) { return w.lvl === 'A1'; })], [a1, W.length, true]);
  const low = function (list) { return (list || []).filter(function (id) { return by[id] && by[id].lvl !== 'A1'; }); };
  check('he levels: the first words, the first three steps and the A1 warm-up are A1 words',
    [low(CORE.he.first), low([].concat.apply([], ST.he.slice(0, 3).map(function (g) { return g.words; }))), low(ST.he.warm[0].words)], [[], [], []]);
  check('he levels: the Hebrew course has levels and no class words (features.js)', [F.has('he', 'levels'), F.has('he', 'classWords'), F.has('de', 'levels')], [true, false, true]);
  const html = fs.readFileSync('index.html', 'utf8'), at = function (f) { return html.indexOf('src="' + f); };
  check('he levels: index.html loads he-levels.js after he-words.js and he-book.js, before app.js', [at('he-levels.js') > at('he-book.js'), at('he-book.js') > at('he-words.js'), at('he-levels.js') < at('app.js')], [true, true, true]);
  const cs = fs.readFileSync('course.js', 'utf8'), app = fs.readFileSync('app.js', 'utf8');
  check('he levels: the mode button stays for a course with levels (course.js), and its modes follow features.js (app.js)',
    [/has\(course\.id, 'levels'\)\)\) hide\(\$\('toggleClassMode'\)/.test(cs), /const LEVELS = has\('levels'\), CLASSW = has\('classWords'\)/.test(app), /const MODES = CLASSW \? LVS\.concat\(\['class'\]\) : LVS/.test(app)], [true, true, true]);
})();

// ---- the Hebrew course's hearing card: its own sentence bank (he-sentences.js), recorded; [he-sent] its sentence rounds too
(function () {
  const fs = require('fs'), L = require('./ladder.js'), HW = require('./he-words.js'), HS = require('./he-sentences.js');
  const r = require('./he-sent-check.js').check(HS, HW);
  check('hear he: the sentences are valid (node he-sent-check.js)', r.errors.slice(0, 5), []);
  check('hear he: a bank of some size', HS.length >= 800, true);
  const key = function (s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  const missing = HS.filter(function (x) { const f = 'audio-sent/he-' + key(x[0]) + '.mp3'; return !fs.existsSync(f) || fs.statSync(f).size < 2000; }).map(function (x) { return x[0]; });
  check('hear he: every sentence is recorded (audio-sent/he-<key>.mp3)', missing.slice(0, 5), []);
  // a beginner who met some of the first words gets hearing cards in the P slot
  let sd = 11;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const S = L.newState({ beats: { struggling: 'PPPPPPPPPP', normal: 'PPPPPPPPPP', strong: 'PPPPPPPPPP' }, lagoonEvery: 0, picGap: 3 });   // [he-sent] P only: the S slot has sentence rounds now
  const ids = {};
  HS.slice(0, 40).forEach(function (x) { x[2].forEach(function (id) { ids[id] = true; }); });
  L.meet(S, Object.keys(ids).map(function (id) { return { id: id }; }), 'test');
  const course = { words: HW.map(function (w) { return { id: w.id }; }), questions: [], grammar: [], lagoon: {}, singles: {}, scenes: [],
    sentences: HS.map(function (x) { return { key: x[0], ids: x[2] }; }) };
  const types = {}, heard = {};
  for (let i = 0; i < 12; i++) { const c = L.next(S, course, rng); types[c.type] = (types[c.type] || 0) + 1; if (c.type === 'hear') heard[c.key] = true; L.answer(S, c, 'right'); }
  check('hear he: the P slot gives Hebrew hearing cards, all different', [types.hear >= 5, Object.keys(heard).length === types.hear], [true, true]);
})();

// ---- [he-sent] the Hebrew course's sentence rounds: its sentences (he-sentences.js) in every form, a typed Hebrew sentence graded
(function () {
  const fs = require('fs'), L = require('./ladder.js'), F = require('./features.js'), HB = require('./hebrew.js'), HS = require('./he-sentences.js');
  check('he sent: features.js gives the Hebrew course sentence rounds; no full course lacks a feature', [F.has('he', 'sentences'), F.has('he', 'hearing'), F.gaps()], [true, true, []]);
  const cs = fs.readFileSync('course.js', 'utf8'), app = fs.readFileSync('app.js', 'utf8'), lad = fs.readFileSync('ladder.js', 'utf8');
  check('he sent: course.js makes SENTENCES_HE the Hebrew course\'s SENTENCES; no sentence is for the hearing card only',
    [/root\.SENTENCES = \(course\.id === 'he' && root\.SENTENCES_HE\)/.test(cs), /hearOnly/.test(app + lad)], [true, false]);
  // every form: the sentences' words all friends, the sentences' records at each step
  let sd = 5;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const S = L.newState({ beats: { struggling: 'S', normal: 'S', strong: 'S' }, lagoonEvery: 0 });
  const some = HS.slice(0, 60), ids = {};
  some.forEach(function (x) { x[2].forEach(function (id) { ids[id] = true; }); });
  Object.keys(ids).forEach(function (id) { ['d2e', 'e2d'].forEach(function (d) { S.words[id] = { at: 0, from: 'test' }; S.items[id + '|' + d] = { id: id, dir: d, step: 6, due: 1e9, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 }; }); });
  some.forEach(function (x, i) { S.sents[x[0]] = { step: i % 5, due: 0, n: 1 }; });
  const course = { words: Object.keys(ids).map(function (id) { return { id: id }; }), questions: [], grammar: [], lagoon: {}, singles: {}, scenes: [],
    sentences: some.map(function (x) { return { key: x[0], ids: x[2] }; }) };
  const forms = {};
  for (let i = 0; i < 60; i++) { const c = L.next(S, course, rng); if (c && c.type === 'sentence') forms[c.form] = true; if (c) L.answer(S, c, 'almost'); }
  check('he sent: the Hebrew sentences come in every form (order heard and seen, one word typed), never typed whole, an old save too', Object.keys(forms).sort(), ['gap', 'orderHeard', 'orderSeen']);
  // a Hebrew sentence typed (the write form): nikud, punctuation and final letters aside; a slip close enough; a wrong word wrong
  const g = function (t, y) { return HB.gradeSentence(t, y); };
  check('he sent: a typed Hebrew sentence: right with or without punctuation and nikud, final letters either way',
    [g('יש לי אחות אחת.', 'יש לי אחות אחת'), g('יש לי אחות אחת.', 'יֵשׁ לִי אָחוֹת אַחַת!'), g('אני רואה את הים מהחלון.', 'אני רואה את הימ מהחלונ'), g('שלום, מה שלומך?', 'שלומ מה שלומכ'), g('אני רואה את הים מהחלון.', 'אני  רואה את־הים מהחלון')],
    ['correct', 'correct', 'correct', 'correct', 'correct']);
  check('he sent: small slips are close enough (a letter in a long word, full or short spelling, the article, words run together)',
    [g('אני רואה את הים מהחלון.', 'אני רוה את הים מהחלון'), g('השולחן גדול.', 'השלחן גדול'), g('אני רואה את הים מהחלון.', 'אני רואה את ים מהחלון'), g('יש לי אחות אחת.', 'ישלי אחות אחת'), g('אני רואה את הים מהחלון.', 'אני רואה הים מהחלון')],
    ['almost', 'almost', 'almost', 'almost', 'almost']);
  check('he sent: a wrong word, a word missing or added, "not" added, another order, Latin letters: wrong',
    [g('יש לי אחות אחת.', 'יש לו אחות אחת'), g('אני רואה את הים מהחלון.', 'אני רואה את הספר מהחלון'), g('יש לי אחות אחת.', 'יש לי אחות'), g('יש לי אחות אחת.', 'אין לי אחות אחת'),
      g('הוא בבית.', 'היא בבית'), g('אני רואה את הים מהחלון.', 'מהחלון אני רואה את הים'), g('יש לי אחות אחת.', 'yesh li achot achat'), g('יש לי אחות אחת.', '')],
    ['wrong', 'wrong', 'wrong', 'wrong', 'wrong', 'wrong', 'wrong', 'wrong']);
  // [he-sent review] a slip that makes another course word is wrong; a ו or י at a word's end is no spelling variant; sound-alike letters and stray marks
  const HW = require('./he-words.js'), lex = {};
  HW.forEach(function (w) { HB.spellings(w).forEach(function (s) { const k = HB.fold(s); if (!lex[k]) lex[k] = w.id; }); });
  const gl = function (t, y) { return HB.gradeSentence(t, y, lex); };
  check('he sent: another course word by a slip (girl/boy, sister/one, house/daughter), a ו or י added at the end (my father): wrong',
    [gl('הילדה גדולה.', 'הילד גדולה'), gl('יש לי אחות אחת.', 'יש לי אחת אחת'), gl('הבית גדול.', 'הבת גדול'), gl('יש לי אב.', 'יש לי אבי')], ['wrong', 'wrong', 'wrong', 'wrong']);
  check('he sent: a sound-alike letter, an agreement ending, direction marks and stray punctuation: right or close',
    [gl('יש שמש.', 'יס שמש'), gl('הילדה גדולה.', 'הילדה גדול'), gl('יש לי אחות אחת.', '\u200Fיש לי אחות אחת\u200F'), gl('יש לי אחות אחת.', 'יש – לי אחות (אחת)…')], ['almost', 'almost', 'correct', 'correct']);
  check('he sent: one slip in three words: two in five are too many, two in six are not',
    [g('אני רואה את הים מהחלון.', 'אני רוה הים מהחלון'), g('אני רואה את הים מהחלון שלי.', 'אני רוה את ים מהחלון שלי')], ['wrong', 'almost']);
})();

// Stories (story.js, stories.js): the checker's promises in every course, the ladder's story slot, a word looked up, the
// story chosen, and its questions by tier.
(function () {
  const LD = require('./ladder.js'), ST = require('./story.js'), STS = require('./stories.js'), cp = require('child_process');
  let ok = true;
  try { cp.execFileSync(process.execPath, ['story-check.js'], { stdio: 'pipe' }); } catch (e) { ok = String(e.stdout || e.message).split('\n').filter(function (x) { return /^FAIL/.test(x); }).slice(0, 4); }
  check('story: every story of every course passes story-check.js', ok, true);
  const fsS = require('fs'), keyS = function (t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  const ALLST = require('./stories.js'), noClip = [];
  Object.keys(ALLST).forEach(function (c) { ALLST[c].forEach(function (st) { [st.t[0], st.q[0]].concat(st.s.map(function (x) { return x[0]; })).forEach(function (t) {
    if (!fsS.existsSync('audio-sent/' + (c === 'de' ? '' : (c === 'eh' ? 'en' : c) + '-') + keyS(t) + '.mp3')) noClip.push(c + ' ' + st.id + ': ' + t); }); }); });
  check('story: every title, sentence and question is recorded (python tools/story_audio.py)', noClip.slice(0, 4), []);
  // a picture for every sentence and question of every story (storypics.js), and the right answer's meaning for all
  const SP = require('./storypics.js'), noPic = [], noAe = [];
  Object.keys(ALLST).forEach(function (c) { ALLST[c].forEach(function (st) {
    if (!st.ae) noAe.push(c + ' ' + st.id);
    st.s.map(function (x, i) { return i; }).concat('q').forEach(function (i) { const f = SP.of(c, st.id, i); if (!f || !fsS.existsSync(f)) noPic.push(c + ' ' + st.id + ' ' + i); });
  }); });
  check('story: every sentence and question of every story has its picture (tools/pics/own_story.js)', noPic.slice(0, 4), []);
  check('story: the right answer has its meaning', noAe, []);
  check('story: index.html loads storypics.js', /storypics\.js/.test(fsS.readFileSync('index.html', 'utf8')), true);
  check('story: the courses with stories', Object.keys(require('./stories.js')).sort(), ['de', 'eh', 'en', 'es', 'he']);
  // the tier: the last 4 typed answers (a hint half): 4 strong, 3 or 3.5 normal, 2.5 or less struggling
  const tier = function (h) { const S = LD.newState(); S.hist = h; return LD.tierOf(S); };
  check('story: the tier from the last 4 typed answers', [tier([1, 1, 1]), tier([0, 0, 1, 1, 1, 1]), tier([1, 1, 1, 0]), tier([1, 1, 1, 0.5]), tier([1, 1, 0.5, 0]), tier([1, 0, 0, 0])],
    ['normal', 'strong', 'normal', 'normal', 'struggling', 'struggling']);
  check('story: a struggling beat has one S slot', LD.DEFAULTS.beats.struggling.split('S').length - 1, 1);
  // a story ends every beat (storyEvery), then the game between beats; no story to read: the game alone; the S slot
  // is never a story (struggling: a word card)
  const beatEnd = function (can, turn) {
    const S = LD.newState();
    S.beat = 'W'; S.at = 1; S.started = true; S.breakTurn = turn || 0;
    const C = { words: [{ id: 'a' }], story: function () { return can; }, suspect: function () { return true; }, shop: function () { return true; } };
    const a = LD.next(S, C, function () { return 0.5; }).type;
    return [a, S.queue.map(function (c) { return c.type; })];
  };
  const sSlot = function (turn, hist) {
    const S = LD.newState();
    S.beat = 'S'; S.at = 0; S.started = true; S.roundTurn = turn; S.hist = hist || []; S.tier = LD.tierOf(S);
    return LD.next(S, { words: [{ id: 'a' }], story: function () { return true; } }, function () { return 0.5; }).type;
  };
  check('story: every beat ends with a story, then its game (by turns: delivery, swipe, suspect); no story: the game alone; the S slot never a story',
    [beatEnd(true), beatEnd(true, 1), beatEnd(true, 2), beatEnd(true, 3), beatEnd(false), sSlot('') !== 'story', sSlot('gram', [0, 0, 0, 0]) !== 'story'],
    [['story', ['shop']], ['story', ['lagoon']], ['story', ['suspect']], ['story', ['shop']], ['shop', []], true, true]);
  // a word looked up: in play, a step down and due at once; not in play, first in line of the new words
  const S = LD.newState();
  S.words.a = true; S.items['a|d2e'] = { id: 'a', dir: 'd2e', step: 3, due: 50 }; S.n = 10;
  const course = { words: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] };
  check('story: a tap on a word in play: a step down, due next', [LD.lookedUp(S, 'a'), S.items['a|d2e'].step, S.items['a|d2e'].due], ['soon', 2, 11]);
  check('story: a tap on a word not in play: the next new word', [LD.lookedUp(S, 'c'), LD.lookedUp(S, 'c'), S.wanted, LD.nextNewWord(S, course).id], ['wanted', 'wanted', ['c'], 'c']);
  // which story: readable (30% of its words met), not read, at or below the player's level, the nearest level, then the most words met
  const list = [{ id: 'x', lvl: 1 }, { id: 'y', lvl: 1 }, { id: 'z', lvl: 2 }, { id: 'b', lvl: 0 }, { id: 'c', lvl: 0 }];
  const share = { x: 0.5, y: 0.8, z: 0.9, b: 0.1, c: 0.3 };
  const pick = function (lv, read) { const r = ST.pick(list, { level: lv, read: function (id) { return (read || []).indexOf(id) >= 0; }, share: function (st) { return share[st.id]; } }); return r ? r.id : null; };
  check('story: the pick: readable only, never above the level, the nearest level, then the most words met',
    [pick(1), pick(1, ['y']), pick(2), pick(2, ['z']), pick(0), pick(0, ['c']), pick(1, ['x', 'y']), pick(2, ['x', 'y', 'z', 'b', 'c'])], ['y', 'x', 'z', 'y', 'c', null, 'c', null]);
  // the story the new words lead to: not read, at or below the level (the nearest), the fewest new words to readable, the shorter
  const tl = [{ id: 'long', lvl: 0, n: 40 }, { id: 'short', lvl: 0, n: 10 }, { id: 'a1', lvl: 1, n: 30 }, { id: 'a2', lvl: 2, n: 5 }];
  const tg = function (lv, read, met) { const r = ST.target(tl, { level: lv, read: function (id) { return (read || []).indexOf(id) >= 0; },
    ids: function (st) { const o = []; for (let i = 0; i < st.n; i++) o.push(st.id + i); return o; }, met: function (id) { return (met || []).indexOf(id) >= 0; } }); return r ? r.id : null; };
  check('story: the story first: the nearest level at or below, the fewest new words to readable, never above the level',
    [tg(0), tg(0, ['short']), tg(0, [], ['long0', 'long1', 'long2', 'long3', 'long4', 'long5', 'long6', 'long7', 'long8', 'long9', 'long10', 'long11']), tg(1), tg(2), tg(0, ['short', 'long'])], ['short', 'long', 'long', 'a1', 'a2', null]);
  const pickT = function (lv) { const l2 = [{ id: 'p', lvl: 2 }, { id: 'q', lvl: 0 }, { id: 'r', lvl: 1 }]; return ST.pick(l2, { level: lv, read: function () { return false; }, share: function () { return 0.5; } }).id; };
  check('story: the pick: a tie goes to the level nearest the player\'s', [pickT(0), pickT(1), pickT(2)], ['q', 'r', 'p']);
  // the questions by tier
  const story = { s: [['A b c d.', ''], ['E f g.', '']], q: ['Q?', ''], a: ['1', '2', '3', '4'], k: '1' };
  const ws = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(function (id, i) { return { id: id, w: id, si: i < 4 ? 0 : 1, ti: i < 4 ? i : i - 4 }; });
  const plan = function (tier, step) {
    return ST.plan(story, { tier: tier, ws: ws, step: function () { return step; }, skip: function () { return false; }, rng: function () { return 0.3; } })
      .map(function (q) { return q.kind + ':' + q.form + (q.n ? q.n : ''); });
  };
  check('story: the questions of a struggling, normal and strong player', [plan('struggling', 3), plan('normal', 3), plan('strong', 3)],
    [['mean:pick3', 'story:pick2'], ['mean:pick4', 'mean:pick4', 'story:pick2'], ['mean:typed4', 'gap:typed', 'story:pick2']]);
  // 3 questions on the story, each picked of 2: its own question and two "What happened in the story?" (story.js gists),
  // in every course, for every story and tier: one line of it (not the first, two different ones), one of another story
  const comp = function (c, st, tier, seed) {
    return ST.plan(st, { tier: tier, ws: [], step: function () { return 0; }, skip: function () { return false; }, list: STS[c], seed: seed, course: c })
      .filter(function (q) { return q.kind === 'story' || q.kind === 'gist'; });
  };
  const compBad = [];
  Object.keys(STS).forEach(function (c) {
    STS[c].forEach(function (st) {
      ['struggling', 'normal', 'strong'].forEach(function (tier) {
        const qs = comp(c, st, tier, 1);
        const opts = qs.map(function (q) { return q.kind === 'story' ? st.a.slice(0, q.n).map(function (t, k) { return { t: t, ok: k === 0 }; }) : ST.gistLines(st, STS[c], q); });
        const gs = qs.filter(function (q) { return q.kind === 'gist'; });
        const fine = qs.length === 3 && qs[0].kind === 'story' && gs.length === 2 && qs.every(function (q) { return q.form === 'pick' && q.n === 2; }) &&
          opts.every(function (o) { return o.length === 2 && o.filter(function (x) { return x.ok; }).length === 1 && o[0].t !== o[1].t && o.every(function (x) { return x.t; }); }) &&
          gs[0].si !== gs[1].si && gs.every(function (g) { return g.si > 0 && g.from !== st.id && !st.s.some(function (s) { return s[0] === STS[c].find(function (x) { return x.id === g.from; }).s[g.fi][0]; }); });
        if (!fine) compBad.push(c + ' ' + st.id + ' ' + tier);
      });
    });
  });
  check('story: every course\'s plan: 3 questions on the story, each of 2 options, exactly one right (failing listed)', compBad.slice(0, 6), []);
  const g1 = JSON.stringify(ST.gists(STS.de[12], STS.de, { seed: 3, course: 'de' }));
  check('story: the gist questions: the same story and seed, the same questions', JSON.stringify(ST.gists(STS.de[12], STS.de, { seed: 3, course: 'de' })), g1);
  check('story: the gist questions: a line of another story has no name in it (Tom, Lina, a city)', Object.keys(STS).filter(function (c) {
    return STS[c].some(function (st) { return ST.gists(st, STS[c], { course: c }).some(function (g) { const o = STS[c].find(function (x) { return x.id === g.from; }); return /\b(Tom|Lina|Berlin|Hamburg)\b|רון|נועה/.test(o.s[g.fi][0]); }); });
  }), []);
  check('story: app.js asks the 3 questions on the story at the end, the gist with its prompt in the player\'s language',
    [/q\.kind === 'story' \|\| q\.kind === 'gist'; \}\);/.test(require('fs').readFileSync('./app.js', 'utf8')), /T\('What happened in the story\?'\)/.test(require('fs').readFileSync('./app.js', 'utf8'))], [true, true]);
  check('story: a word just met is always picked, never typed', plan('strong', 1).filter(function (x) { return /^mean|^gap/.test(x); }).every(function (x) { return /pick/.test(x); }), true);
  // a sentence's meaning put in order: its words as tiles, no punctuation, a sentence's first word small unless the story
  // writes it with a capital elsewhere (a name, a German noun, I)
  const mst = { t: ['', 'Lena and Tom'], s: [['', 'The man is tall. Lena is short!'], ['', 'I am small, you are big.'], ['', 'Der Mann hat Geld. Geld ist gut.']], q: ['', 'Who is Lena?'] };
  const caps = ST.meanCaps(mst);
  check('story: a meaning\'s tiles', mst.s.map(function (s) { return ST.meanTiles(s[1], caps).join(' '); }).concat(ST.meanTiles('גבר ואישה.', caps).join(' ')),
    ['the man is tall Lena is short', 'I am small you are big', 'der Mann hat Geld Geld ist gut', 'גבר ואישה']);
  // (the owner) the tiles joined where a reader would pause: punctuation, before "and", never after "a" / "the"; hand cuts too
  check('story: a meaning cut where it makes sense', [ST.meanCuts('Tom is tall, and Lina is tall too.', {}, 4, 'en').join(' | '), ST.meanCuts('Is it in the hotel? On the street? In the toilet? No.', {}, 4, 'en').join(' | '),
    ST.meanCuts('I have four legs and a black nose.', {}, 4, 'en').join(' | '), ST.meanCuts('Ich habe vier Beine und eine schwarze Nase.', {}, 4, 'de').join(' | ')],
    ['tom is tall | and Lina | is tall too', 'is it in the hotel | on the street | in the toilet | no', 'I have four legs | and a black nose', 'ich habe | vier Beine | und eine schwarze Nase']);
  check('story: a meaning\'s cut keeps every tile in order', Object.keys(STS).filter(function (c) {
    return STS[c].some(function (st) { const cp2 = ST.meanCaps(st); return st.s.some(function (s) { return ST.meanCuts(s[1], cp2, 4, c === 'en' ? 'de' : c === 'eh' ? 'he' : 'en').join(' ') !== ST.meanTiles(s[1], cp2).join(' '); }); });
  }), []);
  // [talk] (the owner) Small Talk Express: the foreign sentence in runs of words, how many by how the player goes (app.js talkTiles)
  (function () {
    const tl = function (t) { const w = t.split(/\s+/).map(function (x) { return x.replace(/[.,!?]/g, ''); }); w[0] = w[0].toLowerCase(); return w; };
    const s1 = 'Ich habe heute keine Zeit, weil ich arbeiten muss.', s2 = 'Mein Bruder wohnt seit zwei Jahren in einer kleinen Wohnung in Berlin.';
    const r5 = ST.meanCuts(s2, null, 5, 'de', { exact: true, min: 4, lean: 4, tiles: tl(s2) });
    check('talk: struggling 2 runs (a new clause starts one), normal 3-4, strong 4-5, no run of more than 4 words',
      [ST.meanCuts(s1, null, 2, 'de', { exact: true, min: 2, tiles: tl(s1) }).join(' | '), ST.meanCuts(s2, null, 4, 'de', { exact: true, min: 3, tiles: tl(s2) }).join(' | '),
        r5.length, r5.every(function (x) { return x.split(' ').length <= 4; }), r5.join(' ').split(' ').join(' ') === tl(s2).join(' ')],
      ['ich habe heute keine Zeit | weil ich arbeiten muss', 'mein Bruder wohnt | seit zwei Jahren | in einer kleinen Wohnung | in Berlin', 5, true, true]);
    check('talk: a short answer a word a tile; the caller\'s words not the text\'s: none', [ST.meanCuts('Ich trinke Kaffee.', null, 5, 'de', { exact: true, tiles: tl('Ich trinke Kaffee.') }).join(' | '),
      ST.meanCuts('Ich trinke Kaffee.', null, 1, 'de', { exact: true, tiles: ['ich', 'Kaffee'] })], ['ich | trinke | Kaffee', null]);
  })();
  check('story: every sentence of every story has a meaning of 1-16 tiles', Object.keys(STS).filter(function (c) {
    return STS[c].some(function (st) { const cp2 = ST.meanCaps(st); return st.s.some(function (s) { const n = ST.meanTiles(s[1], cp2).length; return n < 1 || n > 16; }); });
  }), []);
})();

// ---- a verb made a friend opens up (app.js tenseUpCard): which tense part its card offers (ladder.js tenseUnlock)
(function () {
  const L = require('./ladder.js'), fs = require('fs'), app = fs.readFileSync('./app.js', 'utf8');
  const P = function (s) { return s.split('').map(function (c) { return { open: c !== '-', done: c === 'd' }; }); };   // per part: '-' closed, 'o' open, 'd' open and done
  check('tense unlock: a fresh verb offers its first part', L.tenseUnlock(P('---')), 0);
  check('tense unlock: the next part once the one before is done', [L.tenseUnlock(P('d--')), L.tenseUnlock(P('dd-'))], [1, 2]);
  check('tense unlock: none while a part is still being learned, or all are open', [L.tenseUnlock(P('o--')), L.tenseUnlock(P('do-')), L.tenseUnlock(P('ddd')), L.tenseUnlock(P('ddo'))], [-1, -1, -1, -1]);
  check('tense unlock: a part offered on a card before is not offered again', [L.tenseUnlock(P('---'), [true]), L.tenseUnlock(P('d--'), [true, false]), L.tenseUnlock(P('d--'), [false, true])], [-1, 1, -1]);
  check('tense unlock: the card (kwTenseUp) comes in the celebrations\' turn, and its part is held from opening unannounced (app.js)',
    [/partyQ\.push\(\{ id: v, tense: p \}\)/.test(app), /if \(tuHold === v \+ '#' \+ p\) break;/.test(app)], [true, true]);
})();

// ---- blending in: no light break while a group round is on (ladder.js next): the queued story, Market Pier, swipe card
// or case waits, the round's own cards come; once the round is over the break comes
(function () {
  const L = require('./ladder.js'), words = [{ id: 'a', de: 'a', en: ['a'] }, { id: 'b', de: 'b', en: ['b'] }];
  const C = { words: words, story: function () { return true; }, suspect: function () { return true; }, shop: function () { return true; } }, rng = function () { return 0.5; };
  const S = L.newState();
  L.meet(S, words, 'group');
  S.queue = [{ type: 'story' }, { type: 'shop', why: 'beat' }, { type: 'lagoon', why: 'circle' }, { type: 'suspect' }];
  L.startGroup(S, ['a', 'b'], S.p.warmDone, false);
  const seen = [];
  for (let i = 0; i < 6 && S.group; i++) { const c = L.next(S, C, rng); seen.push(c.type); if (c.key) L.answer(S, c, 'right'); }
  check('blending in: no break offered while a group round is on (only its words); the breaks wait in the queue',
    [S.group, seen.length > 0 && seen.every(function (t) { return t === 'word' || t === 'intro'; }), S.queue.map(function (c) { return c.type; })],
    [null, true, ['story', 'shop', 'lagoon', 'suspect']]);
  check('blending in: once the round is over the waiting break comes', L.next(S, C, rng).type, 'story');
  // the beat's end in a group round brings no break either (the group's card comes; the beat ends after the round)
  const S2 = L.newState();
  L.meet(S2, words, 'group');
  S2.beat = 'W'; S2.at = 1; S2.started = true;
  L.startGroup(S2, ['a', 'b'], S2.p.warmDone, false);
  check('blending in: a beat ending during a group round: the round\'s card, no story or game', [L.next(S2, C, rng).type, S2.queue.length], ['word', 0]);
})();

// ---- the level check at the start of a new game (intro.js): when it stops, how it jumps, the level it gives
(function () {
  const S = require('./intro.js');
  const run = function (answers, top) {   // 'k' known, 'n' new: the cards shown until the check ends, its levels and its result (top: the course's highest level)
    top = top || 4;
    let s = S.begin();
    const lv = [];
    for (let i = 0; i < answers.length && !s.end; i++) { lv.push(s.lv); s = S.step(s, answers[i] === 'k', top); }
    return { cards: lv.length, lv: lv.join(''), end: s.end, level: S.level(s, top), title: S.title(s, top) };
  };
  check('level check: always exactly 10 cards', [run('nnnnnnnnnnnn').cards, run('kkkkkkkkkkkk').cards, run('knnknnknnknnkn').cards, run('nnnnnnnnnnnn').end], [10, 10, 10, true]);
  check('level check: never ends before the 10th card', [run('nnnnnnnnn').end, run('kkkkkkkkk').end], [false, false]);
  check('level check: starts at A1; up a level with every known word until the first new one', [run('kkkkkkkkkk').lv, run('kkkkkkkkkk', 2).lv], ['1234444444', '1222222222']);
  check('level check: after the first new word, 2 known in a row a level up, a new one a level down', [run('knkkknkknk').lv, run('nnkkkk').lv], ['1211221121', '100011']);
  check('level check: the owner\'s examples (all known: B2; A2 to B1: B1; a beginner)', [run('kkkkkkkkkk').level, run('kkknknkkkn').level, run('nnnnnnnnnn').level], [4, 3, 0]);
  check('level check: nearly all known: the top level; the harder half missed: one under it', [run('kkknkkkkkk').level, run('kkknknkkkn').level], [4, 3]);
  // (the owner: "a bit too harsh": an A2 to B1 player with a few words missed was called a beginner)
  check('level check: a few easy words missed never hide the harder ones known (5 of 6 A2 words: A2)', [run('kkkkkknnnn', 2).level, run('kkkkknknnn', 2).level, run('kknkknknkn', 2).level], [2, 2, 2]);
  check('level check: a first word known by chance is still a beginner', [run('kknnnnnnnn', 2).level, run('knnnnnnnnn', 2).level, run('nknnknnnnn', 2).level], [0, 0, 0]);
  check('level check: 6 of 10 known is never a beginner', (function () { let bad = 0; for (let m = 0; m < 1024; m++) { let a = ''; for (let i = 0; i < 10; i++) a += m >> i & 1 ? 'k' : 'n'; if (a.split('k').length > 6 && !run(a, 2).level) bad++; } return bad; })(), 0);
  check('level check: never above the course\'s top level', [run('kkkkkkkkkk', 2).level, run('kkkkkkkkkk', 3).level], [2, 3]);
  check('level check: its titles (fresh, the basics, a lot, impressive)', [run('nnnnnnnnnn').title, run('knnnnnnnnn').title, run('knnkknnkkn').title, run('kknknknknn').title, run('kkknknkkkn').title, run('kkkkkkkkkk', 2).title], [0, 0, 1, 2, 3, 3]);
  // the words of each level: the first words, A1, A2, then B1 and B2 where the course has them (a level of 100 words)
  const W = function (id, lvl, diff, x) { return Object.assign({ id: id, de: id, art: '', en: ['x'], lvl: lvl, diff: diff }, x || {}); };
  const words = [];
  for (let i = 0; i < 8; i++) { words.push(W('core' + i, 'A1', 0)); words.push(W('easy' + i, 'A1', 1)); words.push(W('mid' + i, 'A2', 2, { a2new: true })); words.push(W('hard' + i, 'B1', 3)); words.push(W('top' + i, 'B2', 3)); }
  words.push(W('ein Satz', 'A1', 0), W('ab', 'A1', 0), W('und', 'A1', 1, { fn: true }));
  const rng = function () { return 0.5; };
  const PK = [0, 1, 2].map(function (t) { return Array.from({ length: 10 }, function (x, i) { return 'p' + t + i; }); }), PW = words.concat([].concat.apply([], PK).map(function (id) { return W(id, 'A2', 3); }));
  (function () {   // check-words.js: every word is one of the course's, once
    const CW = require('./check-words.js'), V = require('./tools/stations/content.js').V, out = [];
    Object.keys(CW).forEach(function (c) { const has = {}, seen = {}; V[c].forEach(function (w) { has[w.id] = 1; }); CW[c].forEach(function (t, i) { if (t.length < 15) out.push(c + i + ' short'); t.forEach(function (id) { if (!has[id] || seen[id]) out.push(c + ':' + id); seen[id] = 1; }); }); });
    check('level check words: the hand-picked words are the course\'s own, each once, enough for every level', [out, CW.de.length, CW.he.length, CW.es.length], [[], 3, 3, 5]);
  })();
  check('level check words: a course\'s own hand-picked words, where it has them for every level', [S.tiers(PW, { levels: true, rng: rng, pick: PK }).map(function (t) { return t.map(function (w) { return w.id; }).sort().join() === PK[+t[0].id[1]].join(); }), S.tiers(words, { levels: true, rng: rng, pick: PK })[0].length], [[true, true, true], 8]);
  const T4 = S.tiers(words, { levels: true, top: 4, rng: rng }), pre = function (t) { return T4[t].map(function (w) { return w.id.replace(/\d+$/, ''); }).filter(function (x, i, a) { return a.indexOf(x) === i; }).join(); };
  check('level check words: the first words, A1, A2, B1, B2; no phrases, short words or function words', [T4.length, pre(0), pre(1), pre(2), pre(3), pre(4), T4[0].length], [5, 'core', 'easy', 'mid', 'hard', 'top', 8]);
  const T2 = S.tiers(words, { levels: true, rng: rng });
  check('level check words: a course with few B words: up to A2 (its B words with A2)', [T2.length, T2[2].length], [3, 10]);
  check('level check words: a course without levels goes by difficulty', S.tiers(words, { levels: false, rng: rng }).map(function (t) { return t.length; }), [8, 8, 8, 10]);
  check('level check: the next word, from the nearest level that still has one', [S.next([[1], [2], [3], [4]], [0, 0, 0, 0], 1).w, S.next([[1], [], [3], []], [0, 0, 0, 0], 1).w, S.next([[1], [], [], []], [0, 0, 0, 0], 3).w, S.next([[1], [], [], []], [1, 0, 0, 0], 0)], [2, 3, 1, null]);
})();

// ---- rides (rides.js LOGIC, ladder.js rideStart …): the three tickets, Stranger Express, Friendship Line, Small Talk Express
(function () {
  const RL = require('./rides.js'), L = require('./ladder.js');
  // the slot rule: a word ride first (in turn), the newest ride not taken yet, a game or a story
  let st = RL.fresh();
  check('rides: the first picker: Bond Lane, Speed Dating', RL.tickets(st, ['friends', 'swipe']), ['friends', 'swipe']);
  check('rides: a ride opens once, NEW until it is taken', [RL.unlock(st, 'mystery', undefined, 5), RL.unlock(st, 'mystery', undefined, 6), RL.isNew(st, 'mystery'), RL.isNew(st, 'friends')], [true, false, true, false]);
  RL.unlock(st, 'tales', undefined, 7);
  check('rides: slot 2 the newest ride opened and not taken, slot 3 a game or a story (the new one first)', RL.tickets(st, ['friends', 'tales', 'swipe', 'mystery']), ['friends', 'tales', 'swipe']);
  RL.took(st, 'tales');
  check('rides: ... once taken, the next newest', RL.tickets(st, ['friends', 'tales', 'swipe', 'mystery']), ['friends', 'mystery', 'swipe']);
  check('rides: fewer rides open: the tickets there are', [RL.tickets(RL.fresh(), ['friends']), RL.tickets(RL.fresh(), ['friends', 'swipe'])], [['friends'], ['friends', 'swipe']]);
  check('rides: a circle opens again with a new circle once the last one was ridden', [RL.unlock(st, 'circle', 'fruit', 9), RL.unlock(st, 'circle', 'days', 10), (RL.took(st, 'circle', 'fruit'), RL.unlock(st, 'circle', 'days', 11)), st.unlocked.circle.arg], [true, false, true, 'days']);
  (function () {   // a connection at the destination (Blend-in first, else Time Traveller); declined, it is the next picker's special
    const c = RL.fresh();
    [RL.unlock(c, 'tales', undefined, 20), RL.unlock(c, 'circle', 'fruit', 30), RL.unlock(c, 'time', 'gehen', 30)];
    const ex = ['circle', 'time', 'tales'], before = RL.special(c, ex, false);
    RL.decline(c, 'time');
    const after = [RL.special(c, ex, false), RL.special(c, ex, true), c.unlocked.time.arg];
    RL.took(c, 'friends');
    check('rides: a connection: circle first, else time; declined, it is the next special (over the warm-up), once; a new line first only once',
      [RL.connection(['tales', 'time', 'circle']), RL.connection(['time']), RL.connection(['tales']), before, after, RL.special(c, ex, false)],
      ['circle', 'time', null, 'circle', ['time', 'time', 'gehen'], 'time']);
  })();
  (function () {   // (the owner) the word games without a keyboard (matchlab.js): a word's parts put together are the word, and every text in both languages
    const fs = require('fs'), M = require('./matchlab.js'), join = function (p) { return p.map(function (x) { return (x.g ? ' ' : '') + x.s; }).join(''); };
    check('word games: the parts of a word make the word again', ['בית ספר', 'להתחיל', 'קצר', 'Frühling', 'buenas noches', "צ'יפס", 'אב'].filter(function (w) { return [0, 2, 3].some(function (n) { return join(M.split(w, n)) !== w; }); }), []);
    (function () { const W = [['viel', ['vi', 'el']], ['wieder', ['wie', 'der']], ['Winter', ['Win', 'ter']], ['hier', ['hi', 'er']], ['wir', ['w', 'ir']], ['vielleicht', ['viel', 'leicht']], ['Wetter', ['Wet', 'ter']], ['leben', ['le', 'ben']], ['lesen', ['le', 'sen']]], real = {}, bad = [];
      W.forEach(function (o) { o[1].concat(M.split(o[0], 3).map(function (y) { return y.s; })).forEach(function (y) { real[y] = 1; }); });
      for (let i = 0; i < 300; i++) [2, 3].forEach(function (k) { const p = M.split('wie viel', k); M.near({}, p, 2, i % 2, W).forEach(function (y) { if (!real[y] || p.some(function (q) { return q.s.indexOf(y) === 0 || y.indexOf(q.s) === 0; })) bad.push(y); }); });
      check('word games: the extra parts are real ones, none the start of a right one (wie viel: no "vie")', bad.slice(0, 5), []); })();
    (function () { const W = [], at = {}, G = []; for (let i = 0; i < 300; i++) W.push({ id: 'w' + i, f: i >= 100 }); for (let g = 1; g <= 16; g++) { const o = M.pick(W, 8, function (k) { return at[k] || 0; }); o.forEach(function (x) { at[x.id] = g; }); G.push(o); }
      const ids = G.reduce(function (a, o) { return a.concat(o.map(function (x) { return x.id; })); }, []);
      check('word games: no word comes again before all the others were played; six not friends yet and two friends', [new Set(ids).size, G.every(function (o) { return o.filter(function (x) { return x.f; }).length === 2; }), M.pick(W.slice(97), 8, function () { return 0; }).length, M.pick(W.slice(0, 20), 8, function () { return 0; }).length], [128, true, 8, 8]); })();
    check('word games: a noun is put together with its article first, all of them to choose from; no other word', [['das Meer', 'Meer'], ['la mesa', 'mesa'], ['los padres', 'padres'], ['schnell', 'schnell'], ['die', 'die'], ['der Mann und die Frau', 'Mann und die Frau'], ['the sea', 'sea']].map(function (x) { const a = M.artOf({ d: x[0], t: x[1] }); return a ? a[0] + ':' + a[1].join('/') : 0; }), ['das:der/die/das', 'la:el/la', 'los:los/las', 0, 0, 'der:der/die/das', 0]);
    check('word games: the last two pairs at once start the next part only once; the extra parts only from words with parts', [/if \(n === M\) \{ if \(!off\) \{ off = true; flip\(\); \} \}/.test(fs.readFileSync('matchlab.js', 'utf8')), /o\.id !== x\.id && o\.cut/.test(fs.readFileSync('matchlab.js', 'utf8'))], [true, true]);
    check('word games: a look-alike part is another one', ['קצ', 'Früh', 'che'].filter(function (x) { const y = M.alike(x, [x]); return !y || y === x; }), []);
    const src = fs.readFileSync('matchlab.js', 'utf8'), T = {}; M.KINDS.forEach(function (k) { T[k.name] = T[k.hint] = 1; });
    (src.match(/sub\('[^']+'|(?:end\([^,;]+, '[^']+')|, [01], '[A-Z][^']+'\]/g) || []).forEach(function (x) { T[/'([^']+)'/.exec(x)[1]] = 1; });
    ['ui-de.js', 'ui-he.js'].forEach(function (f) { const u = fs.readFileSync(f, 'utf8'); check('word games: every text in ' + f, Object.keys(T).filter(function (t) { return u.indexOf("'" + t + "':") < 0; }), []); });
    (function () {   // (the owner: "even with 0 stations it's there, so you can always play it") no game gray, the button there from the tutorial on, the new words met at its end
      const ap = fs.readFileSync('app.js', 'utf8'), rd = fs.readFileSync('rides.js', 'utf8'), lab = ap.slice(ap.indexOf('function labOf()'), ap.indexOf('function groupOpenCards'));
      check('side trips: always there and always to be played, the words that filled one up met at its end', [/trips: side,/.test(rd), /L\.can\(NEED\[k\]\)/.test(src), /L\.round\(NEED\[k\]\)/.test(src), /fresh = .*L\.done\(\)/.test(src), /exploreIds\(\)/.test(lab) && /metByGame\(/.test(lab), /if \(host\.opts && host\.opts\.fill\) metByGame\(host\.opts\.fill\)/.test(ap), /\|\| MAP && A\(\)\.shopOk\(\)\) add\('market'\)/.test(rd)], [true, true, true, true, true, true, true]);
    })();
    (function () {   // (the owner) "a word I made a mistake with comes first in the next games, up to 8, until I get it through all the stages"; no end scene; a word said when touched, not when matched; a speaker matched right shows its word
      const ap = fs.readFileSync('app.js', 'utf8');
      check('match: struggled words first, at most half the game, off the list once through every stage without a mistake', [/H = !FX && L\.hard \? L\.hard\(8\)/.test(src), /if \(DEEP && L\.learnt\) L\.learnt\(DEEP\)/.test(src), /hardL\(\)\.push\(id\)/.test(ap), /if \(!slip\[clsId\(k\)\]\)/.test(ap)], [true, true, true, true]);
      check('match: no scene at its end; said as the finger is on it; the speaker turns into the word when right', [/nothing typed/.test(src), (src.match(/heard\(/g) || []).length > 1, /if \(ear\) written\(/.test(src)], [false, true, true]);
      check('match: a long word gets smaller, never cut', /overflowWrap = 'normal'/.test(src), true);
    })();
    check('word games: they write nothing of the player', /\.save\(|lad\.words\s*\[|data\(\)\.\w+\s*=[^=]/.test(src), false);
  })();
  (function () {   // (the owner) the Class tab: the class book (classbook.js, class-he.js, tools/book/build.js)
    const fs = require('fs'), B = require('./classbook.js'), D = require('./class-he.js'), M = B.make(D), L = require('./ladder.js'), ids = {}, V = {}, any = function () { return true; }, none = function () { return false; };
    require('./he-words.js').forEach(function (w) { ids[w.id] = 1; }); (fs.readFileSync('he-verbs.js', 'utf8').match(/"([^"]+)": \[/g) || []).forEach(function (x) { V[x.slice(1, x.indexOf('":'))] = 1; });
    check('class: every word of the book is a word of the game, a verb\'s form one of its table', D.W.filter(function (k) { const p = k.split('#'); return !ids[p[0]] || p.length > 1 && (!V[p[0]] || !(+p[1] >= 0 && +p[1] < 16)); }), []);
    const F = B.make({ W: 'a b c d e f g h'.split(' ').concat(Array.from({ length: 80 }, function (_, i) { return 'w' + i; })), P: { 10: '0 1 2', 11: '3 4 5 6 7', 12: Array.from({ length: 24 }, function (_, i) { return 8 + i; }).join(' '), 13: Array.from({ length: 20 }, function (_, i) { return 40 + i; }).join(' ') }, L: [[1, 10, 13]], S: [] });
    (function () { const p = F.pack(11, any, none), q = F.pack(11, any, function (i) { return i[0] !== 'w'; }), r = F.pack(99, any, none);
      check('class: thirty words, the class\'s page first, then a page back, a page on', [p.ids.length, p.ids.slice(0, 8).join(''), p.from, p.to], [30, 'defghabc', 10, 12]);
      check('class: friends are no words to learn, the pages widen for it; a page not there: the nearest', [q.ids.length, q.ids.some(function (i) { return i[0] !== 'w'; }), q.to, r.from <= 13 && r.to === 13], [30, false, 13, true]); })();
    check('class: a pack of every page: no word twice, thirty of them', M.pages.filter(function (p) { const x = M.pack(p, any, none).ids, u = {}; x.forEach(function (k) { u[B.idOf(k)] = 1; }); return x.length !== 30 || Object.keys(u).length !== 30; }), []);
    check('class: a lesson\'s parts hold all its words, each enough for Match the words', M.lessons.map(function (i) { const l = M.lesson(i, any); return [l.parts.reduce(function (n, p) { return n + p.length; }, 0) === l.all.length, l.parts.every(function (p) { return p.length >= 16 || l.parts.length < 2; })]; }).filter(function (x) { return !x[0] || !x[1]; }), []);
    check('class: after class: the right form is in the sentence and among no wrong ones', D.S.filter(function (s) { const w = s[0].split(/\s+/)[s[1]]; return !w || s[3].length < 2 || s[3].some(function (o) { return w.replace(/[.,!?;:"”]+$/, '') === o; }); }).map(function (s) { return s[0]; }), []);
    (function () { const f = M.forms(6, 129, function () { return 0; }), c = {}; f.forEach(function (x) { c[x.id] = (c[x.id] || 0) + 1; }); check('class: six sentences, three forms each, no word more than twice', [f.length, f.every(function (x) { return x.o.length === 2 && x.w[x.at] === x.a + x.f + x.z; }), Object.keys(c).every(function (k) { return c[k] < 3; })], [6, true, true]); })();
    (function () {   // (the owner) Match, Build, Write: "we will not add them as friends from the matching game: just met words, friends will come only from the bond lane"
      const S = L.newState({}); S.dayT = 100; L.explore(S, [{ id: 'm' }]); const out = L.matched(S, ['m', 'n', 'o'], ['m', 'n']), again = L.matched(S, ['m', 'o'], ['o']);
      check('match: every word of a round is met, none a friend; the ones taken further a step on', [out, again, ['m', 'n', 'o'].map(function (i) { return !!S.words[i] && !L.isFriend(S, i); }), ['m', 'n', 'o'].map(function (i) { return !!S.words[i].deep; }), S.words.n.test], [['n', 'o'], [], [true, true, true], [true, true, true], 1]);
      const n0 = Object.keys(S.items).length; L.stepOut(S, ['m', 'n']); const gone = [!S.words.m, !S.words.n, Object.keys(S.items).length < n0]; L.stepIn(S);
      check('write: words met step out for its swipes, and are back as they were when it ends', [gone, !!S.words.m && !!S.words.n, Object.keys(S.items).length === n0, S.held], [[true, true, true], true, true, undefined]); })();
    check('a new version also comes on the stations\' screen, not only at a next card', [/newVersion = url; menuNew\(\); return true/.test(fs.readFileSync('app.js', 'utf8')), /busy: function \(\) \{ return !!\(live/.test(fs.readFileSync('passport.js', 'utf8'))], [true, true]);
    const pp = fs.readFileSync('passport.js', 'utf8'), cb = fs.readFileSync('classbook.js', 'utf8'), ap = fs.readFileSync('app.js', 'utf8');
    check('class: the tab is there from the start, in the tutorial too', /cls: P\.cls \? function/.test(fs.readFileSync('rides.js', 'utf8')), true);
    check('class: a whole book says so, a part of one does not', [B.make(Object.assign({}, D, { full: 1 })).full, M.full], [true, !!D.full]);
    (function () { const bs = function (x) { return x.length < 4; }, z = M.lesson('b', any, bs); check('class: the basic words are in no lesson but in the Basics, each once; the parts add up', [M.lessons.every(function (i) { const l = M.lesson(i, any, bs), p = [].concat.apply([], l.parts); return p.length === l.all.length && !p.some(function (k) { return bs(B.idOf(k)); }); }), z.all.length > 0 && z.all.every(function (k) { return bs(B.idOf(k)); }), new Set(z.all.map(B.idOf)).size === z.all.length, [].concat.apply([], z.parts).length === z.all.length], [true, true, true, true]); })();
    check('keys: the speaker\'s key says a word that is heard and written', /germanVisible\(\) \|\| mode === 'question' && current\.listen\)/.test(fs.readFileSync('app.js', 'utf8')), true);
    check('class: gray where the course has no book, and never opened', [/if \(!D \|\| ENV \|\| !D\.W\.length\) return 'soon'/.test(ap), /if \(SOON && w === CP\) w \+= /.test(pp), /classList\.contains\('soon'\)\) soon\(b\)/.test(pp)], [true, true, true]);
    const T = { 'Your class book, coming later': 1, 'Our page': 1, 'Lessons': 1, 'Class': 1, 'from {w}': 1, 'new friend': 1, 'Which form fits?': 1, 'Choose the word that fits the sentence': 1 }; (cb.match(/[^.\w]T\('[^']+'/g) || []).forEach(function (x) { T[/'([^']+)'/.exec(x)[1]] = 1; });
    ['ui-de.js', 'ui-he.js'].forEach(function (f) { const u = fs.readFileSync(f, 'utf8'); check('class: every text in ' + f, Object.keys(T).filter(function (t) { return u.indexOf("'" + t + "':") < 0; }), []); });
  })();
  check('rides: side trips: every Time Traveller unlocked, the open one first and once, 3 at most',
    [RL.times('b#0', ['a#0', 'b#0', 'c#1', 'd#0']), RL.times('', ['a#0']), RL.times('', [])], [['b#0', 'a#0', 'c#1'], ['a#0'], []]);
  (function () {   // (the owner) a new game's first rides: Stranger Express, then Speed Dating, then Bond Lane; then the usual
    const c = RL.fresh(), op = function () { return true; };
    const locks = function () { return ['friends', 'swipe', 'mystery'].map(function (k) { return RL.obLocked(c, k); }); };
    const steps = [[RL.obNext(c), locks(), RL.connections([], 'friends', op, c)]];
    RL.took(c, 'friends'); steps.push([RL.obNext(c), locks(), RL.connections(['circle'], 'friends', op, c)]);
    RL.took(c, 'friends'); steps.push(RL.obNext(c));   // (not the one next: no step on)
    RL.took(c, 'swipe'); steps.push([RL.obNext(c), locks(), RL.connections([], 'swipe', op, c)]);
    RL.took(c, 'mystery'); steps.push([RL.obNext(c), locks(), RL.connections([], 'mystery', op, c)]);
    RL.took(c, 'tales'); steps.push([RL.obNext(c), locks(), RL.connections([], 'mystery', op, c), RL.connections([], 'friends', op, c)]);
    check('rides: onboarding: one ride after the other, no connection meanwhile (the tickets), then the usual rules', steps, [
      ['friends', [false, true, true], []], ['swipe', [false, false, true], []], 'swipe',
      ['mystery', [false, false, false], []], ['tales', [false, false, false], []], [null, [false, false, false], ['friends'], ['swipe']]]);
    const p = Object.assign(RL.fresh(), { obP: 1, obK: 'friends' }), pw = [[RL.obNext(p), RL.obLocked(p, 'friends'), RL.obLocked(p, 'swipe')]];
    RL.took(p, 'friends'); pw.push([RL.obNext(p), p.ob]);   // (rides.js obSync says which is next)
    p.obK = 'mystery'; pw.push([RL.obNext(p), RL.obLocked(p, 'friends'), RL.connections([], 'friends', op, p)]); p.ob = RL.ONBOARD.length; pw.push([RL.obNext(p), RL.obLocked(p, 'swipe')]);
    check('rides: onboarding on the path: the first station\'s own step, as often as it needs, every other ride waits; then all open', pw, [['friends', false, true], ['friends', 0], ['mystery', true, []], [null, false]]);
    // (the owner) Stranger Express and Bond Lane one ride: a save from before goes on where it was
    const J = function (o) { return RL.join(Object.assign({ unlocked: { stranger: { at: 0 }, friends: { at: 0 }, swipe: { at: 0 } }, taken: {}, obT: 1 }, o)); };
    check('rides: a save from before the two were one ride: its place in the first rides, its rides taken, a ride under way', [[0, 1, 2, 3, 4, 5].map(function (n) { return RL.obNext(J({ ob: n })); }), RL.obNext(J({ ob: 0, obP: 1, obK: 'stranger' })), RL.obNext(J({ ob: 5, obP: 1 })),
      J({ taken: { stranger: 2, friends: 1 } }).taken, J({ ride: { kind: 'stranger', phase: 'go' } }).ride.kind, J({}).unlocked.stranger === undefined, J({}).ob === undefined],
      [['friends', 'swipe', 'mystery', 'mystery', 'tales', null], 'friends', null, { friends: 3 }, 'friends', true, true]);
    const old = { unlocked: {}, taken: {} };
    check('rides: onboarding: a save from before it has none', [RL.obNext(old), RL.obLocked(old, 'friends')], [null, false]);
  })();
  (function () {   // (the owner) the talk ticket: a story or Small Talk Express, by turns; a declined one first
    const c = RL.fresh();
    const a = [RL.talk(c, ['tales']), RL.talk(c, ['stranger']), RL.talk(c, ['tales', 'mystery'])];
    RL.took(c, 'tales'); a.push(RL.talk(c, ['tales', 'mystery']));
    RL.took(c, 'mystery'); a.push(RL.talk(c, ['tales', 'mystery']));
    c.conn = 'mystery'; a.push(RL.talk(c, ['tales', 'mystery']));
    check('rides: the talk ticket by turns', a, ['tales', null, 'tales', 'mystery', 'tales', 'mystery']);
    check('rides: Today\'s special never a story or Small Talk', RL.SPECIAL.filter(function (k) { return RL.TALK.indexOf(k) >= 0; }), []);
  })();
  (function () {   // what each station looks like (stationpics.js): three drawings each, every file there, no station left out or left over
    const fs = require('fs'), SP = require('./stationpics.js'), ids = [], bad = [];
    const was = ['de', 'he', 'es'].reduce(function (a, c) { return a.concat.apply(a, require('./stations-' + c + '.js').was || []); }, []);
    ['./stations-de.js', './stations-he.js', './stations-es.js'].forEach(function (f) { require(f).forEach(function (l) { l.stations.forEach(function (s) { if (ids.indexOf(s.id) < 0) { ids.push(s.id); } }); }); });
    const own = {}; ['de', 'he', 'es'].forEach(function (c) { require('./stations-' + c + '.js').forEach(function (l) { l.stations.forEach(function (s) { (own[s.id] = own[s.id] || []).push(c); }); }); });   // a course's own stations, with that course's own pictures
    ids.forEach(function (id) { own[id].forEach(function (c) { const p = SP.of(id, c); if (p.length !== 3 || p.some(function (f) { return !fs.existsSync(f); })) bad.push(c + ' ' + id); }); });
    check('stations: each has its three drawings', bad.concat(SP.ids.filter(function (id) { return ids.indexOf(id) < 0 && was.indexOf(id) < 0; })), []);   // (was: a mixed course's stations of before: their scenes' stills)
    const lay = {}, noLay = [];   // the hall's windows, and their layers (pics/live, alive.js): each there, none left over
    ids.forEach(function (id) { own[id].forEach(function (c) { SP.hall(id, c).forEach(function (f) { if (!fs.existsSync(f)) noLay.push(f); const m = /pics\/st\/s-(.+)-(0|s1|s2)\.webp$/.exec(f); if (m) lay[m[1] + (m[2] === '0' ? '' : '-' + m[2])] = 1; }); }); });
    lay.platform = 1; Object.keys(lay).forEach(function (k) { if (!fs.existsSync('pics/live/' + k + '.webp') || !fs.existsSync('pics/live/' + k + '.json')) noLay.push(k); });
    check('stations: the living pictures have their layers (node tools/stations/live.mjs <id> <id>-s1 <id>-s2)', noLay, []);
    (function () {   // pics/st: only what a story, a station or a living scene's still shows; a drawing nothing uses goes
      const use = {}, add = function (f) { use[String(f).split('/').pop()] = 1; }, SPS = require('./storypics.js'), ALL = require('./stories.js');
      ['de', 'he', 'es', 'en', 'eh'].forEach(function (c) { const L = /^(de|he|es)$/.test(c) ? require('./station-lines-' + c + '.js') : {}; (ALL[c] || []).concat(L.T || []).forEach(function (s) { s.s.forEach(function (x, i) { add(SPS.of(c, s.id, i)); }); add(SPS.of(c, s.id, 'q')); });
        if (!L.S) return; L.S.forEach(function (x) { add(x[4] + '.webp'); }); L.Q.forEach(function (x) { add(x[8] + '.webp'); }); require('./scenes-' + c + '.js').scenes.forEach(function (s) { add(s.still); }); require('./talks.js')[c].talks.forEach(function (t) { t.lines.forEach(function (l) { if (l.p !== undefined) add('t-' + c + '-' + t.id + '-' + l.p + '.webp'); }); });
        require('./stations-' + c + '.js').forEach(function (l) { l.stations.forEach(function (s) { SP.of(s.id, c).concat(SP.hall(s.id, c), [SP.still(s.id, c)]).forEach(add); }); }); });
      check('stations: no drawing left over in pics/st', fs.readdirSync('pics/st').filter(function (f) { return !use[f]; }), []);
    })();
    check('stations: no layers left over in pics/live', fs.readdirSync('pics/live').filter(function (f) { return !lay[f.replace(/\.(webp|json)$/, '')]; }), []);
    check('no half-merged file: no conflict marks in the page, its scripts and styles', fs.readdirSync('.').filter(function (f) { return /\.(html|js|css|txt|md)$/.test(f) && /^(<{7} |>{7} )/m.test(fs.readFileSync(f, 'utf8')); }), []);
    check('stations: a new game\'s windows have their drawings', ['cafe', 'book', 'flower'].filter(function (f) { return !fs.existsSync(SP.src(f)); }), []);
    const src = fs.readFileSync('app.js', 'utf8');
    check('faces: a word with no picture gets its letter badge, one place for all', [/face: faceHTML/.test(src), /return A\(\)\.face\(id\)/.test(fs.readFileSync('rides.js', 'utf8'))], [true, true]);
  })();
  (function () {   // the game's own drawings (ownpics.js, pics/o): every file there, none left over, and the words that must not be mixed up
    const fs = require('fs'), O = require('./ownpics.js'), use = {};
    O.names.forEach(function (n) { use[O.src(n)] = use[O.face(n)] = 1; });
    check('own drawings: every file there', Object.keys(use).filter(function (f) { return !fs.existsSync(f); }), []);
    check('own drawings: none left over', fs.readdirSync('pics/o').filter(function (f) { return !use['pics/o/' + f]; }), []);
    check('own drawings: the right one', [O.of('May', 'Mai'), O.of('may', 'dürfen'), O.of('March', 'März'), O.of('Sunday', 'Sonntag'), O.of('Sunday', 'יום ראשון', true), O.of('Monday', 'lunes'), O.of('second (time)', 'segundo'), O.of('second (order)', 'segundo'), O.of('second', 'שנייה'),
      O.of('letter', 'der Brief'), O.of('letter', 'der Buchstabe'), O.of('you', 'ihr'), O.of('you (informal, one person)', 'tú'), O.of('you (plural)', 'ihr'), O.of('your (informal, one owner)', 'tu'), O.of('light (colour)', 'claro'), O.of('in (time from now)', 'בעוד'), O.of('cousin (f.)', 'בת דוד'), O.of('seven (masculine)', 'שבעה'), O.of('table', 'Tisch')],
      ['m5', 'allowed', 'm3', 'w7', 'w1', 'w1', 'sec', 'second', 'sec', 'letter', 'word', 'p_youall', 'p_you', 'p_youall', 'o_you', 'lightcolor', 'future', 'cousin_f', 'n7', null]);
    check('own drawings: the word itself settles a double meaning', [O.of('can', 'lata'), O.of('can', 'können'), O.of('back', 'גב'), O.of('back', 'zurück'), O.of('floor', 'der Stock'), O.of('floor', 'רצפה'), O.of('light', 'קל'), O.of('light', 'אור'), O.of('cold', 'הצטננות'), O.src(O.of('can', 'können'))], ['tin', 's/strong', 's/l_back', 'backwards', 'storey', 'floorpic', 'easy', 's/light_bulb', 's/l_flu', 'pics/s/strong.webp']);
    check('first start: its pictures are there', ['0', '1', '2', 'back'].filter(function (n) { return !fs.existsSync('pics/start/' + n + '.webp'); }), []);
    check('own drawings: only to look at, never asked by', /KW_OWN_PICS/.test(fs.readFileSync('pics.js', 'utf8')), false);
  })();
  (function () {   // every talk's place has its room's colours (live.js ROOM): without them the talk could not start
    const fs = require('fs'), src = fs.readFileSync('live.js', 'utf8'), i = src.indexOf('const ROOM = {'), rooms = src.slice(i, src.indexOf('};', i)), ctx = {}; ctx.self = ctx.window = ctx;
    require('vm').runInNewContext(fs.readFileSync('talks.js', 'utf8'), ctx); const out = [];
    Object.keys(ctx.KW_TALKS).forEach(function (c) { const t = ctx.KW_TALKS[c].talks || ctx.KW_TALKS[c]; (Array.isArray(t) ? t : Object.values(t)).forEach(function (x) { if (x && x.place && !new RegExp('\\b' + x.place.split('-')[0] + ': \\[').test(rooms)) out.push(c + ' ' + x.id); }); });
    check('talks: every place has its room (missing listed)', out, []);
  })();
  (function () {   // every text of the rides in German and in Hebrew (ui-de.js, ui-he.js)
    const fs = require('fs'), src = fs.readFileSync('rides.js', 'utf8') + fs.readFileSync('pathmap.js', 'utf8') + fs.readFileSync('stationmap.js', 'utf8') + fs.readFileSync('passport.js', 'utf8'), ctx = { self: {} }, keys = {};   // (and the path's map, the passport)
    ctx.self.self = ctx.self;
    ['ui-de.js', 'ui-he.js'].forEach(function (f) { require('vm').runInNewContext(fs.readFileSync(f, 'utf8'), ctx.self); });
    const re = /\bT\('((?:[^'\\]|\\.)*)'/g; let m;
    while ((m = re.exec(src))) keys[m[1].replace(/\\'/g, "'")] = true;
    ['Morning Shuttle', 'Afternoon Shuttle', 'Evening Shuttle'].forEach(function (k) { keys[k] = true; });
    check('rides: every text in German and in Hebrew (missing listed)', Object.keys(keys).filter(function (k) { return !(k in ctx.self.KW_UI_DE) || !(k in ctx.self.KW_UI_HE); }), []);
  })();
  (function () {   // the Blend-in ride's destination: its words met on the ride (not before it) and its cards played
    const ws = ['a', 'b', 'c', 'd'], S = { words: { a: {} }, n: 40 }, r = RL.circleStart(ws, S);
    S.words.b = {}; S.words.c = {}; S.n = 52;
    const sm = RL.circleSum(ws, S, r);
    check('rides: Blend-in ride: words met = its words new on the ride, cards = the cards played on it', [r.met0, sm.met, sm.n, RL.circleSum(ws, S, {}).n], [['a'], ['b', 'c'], 12, 0]);
  })();
  (function () {   // (the owner) Bond Lane: the next friend's seat fills with every right answer (ladder.js seatFill)
    const course = { words: ['a', 'b', 'c'].map(function (id) { return { id: id }; }) }, S = L.newState(), out = [];
    ['a', 'b', 'c'].forEach(function (id, i) { S.words[id] = { at: i }; ['d2e', 'e2d'].forEach(function (d) { S.items[id + '|' + d] = { id: id, dir: d, step: id === 'a' ? 4 : 2, due: 0 }; }); });
    L.rideStart(S, 'friends', course);
    const go = function (id, d, res) { L.answer(S, { type: 'word', id: id, key: id + '|' + d, dir: d, form: 'typed' }, res); out.push(S.ride.seat || 0); };
    go('b', 'd2e', 'right'); go('c', 'd2e', 'right'); go('b', 'd2e', 'wrong'); go('a', 'd2e', 'right'); go('a', 'e2d', 'right');
    check('ladder: Bond Lane: a right answer fills the seat, a miss takes nothing, near a friend it is nearly full, a friend: the next seat empty',
      [out[0] > 0, out[1] > out[0], out[2] === out[1], out[3] > .6 && out[3] < 1, out[4], S.ride.friends.join()], [true, true, true, true, 0, 'a']);
  })();
  (function () {   // two tabs (tabs.js): an older copy never writes over a newer save
    let v = null; const mk = function () { return require('./tabs.js').make(function () { return v; }, function (x) { v = x; }); };
    const A = mk(), B = mk(), r = [];
    A.mark(); r.push(A.ok(), B.ok());
    const C = mk(); r.push(C.ok()); A.mark(); r.push(A.ok(), C.ok());
    v = null; r.push(A.ok(), mk().ok());   // Start over in another tab
    const off = require('./tabs.js').make(function () { throw new Error('off'); }, function () { throw new Error('off'); }); off.mark(); r.push(off.ok());
    check('tabs: the last tab to save goes on, an older one is stale; no storage: never stale', r, [true, false, true, true, false, false, true, true]);
  })();
  (function () {   // [path] (the owner) the stations: every word once, in German and in Hebrew; a station's four steps, the train moves on after the last
    const EZ = {}; ['de', 'he', 'es'].forEach(function (c) { EZ[c] = require('./easy.js').of(c); });   // (the owner) the super easy words: at no station
    const PA = require('./path.js'), SD = require('./stations-de.js'), WS = require('./a2.js'), P = PA.make(SD), seen = {};
    const HP0 = function () { return PA.make(require('./stations-he.js')); }; let dup = 0; P.st.forEach(function (st) { st.ids.forEach(function (id) { if (seen[id]) dup++; seen[id] = 1; }); });
    const all = WS.filter(function (w) { return w.lvl === 'A1' || w.lvl === 'A2'; });
    check('path: German stations hold every A1/A2 word once, four lines', [all.filter(function (w) { return !seen[w.id] === !EZ.de[w.id]; }).length, dup, P.lines.join()], [0, 0, 'Essentials,A1.1,A1.2,A2.1,A2.2']);
    check('path: (the owner) the super easy words are at no station, and every station has its game for good', [P.st.concat(HP0().st).every(function (s) { return !!s.game; }), ['Computer', 'Hotel'].filter(function (w) { return !EZ.de[w]; }), ['kommen', 'Land', 'Bank'].filter(function (w) { return EZ.de[w]; })], [true, [], []]);
    (function () {   // a game of before: what it knew of an easy word is out of the ladder, the rest stays
      const LD = require('./ladder.js'), S = LD.newState(); LD.meet(S, [{ id: 'Computer' }, { id: 'kommen' }], 'test'); S.wanted = ['Hotel', 'Haus']; const w = LD.take(S, EZ.de), CW = require('./check-words.js');
      check('easy words: a saved game lets them go and keeps them aside; the level check asks none', [Object.keys(S.words), Object.keys(S.items).filter(function (k) { return /^Computer/.test(k); }), S.wanted, Object.keys(w.words), Object.keys(EZ).map(function (c) { return [].concat.apply([], CW[c]).filter(function (x) { return EZ[c][x]; }).join(); })], [['kommen'], [], ['Haus'], ['Computer'], ['', '', '']]);
    })();
    check('path: a level starts at its line (beginner the Essentials, A1 A1.2, A2 and above A2.1)', [0, 1, 2, 3, 4].map(function (l) { return P.st[PA.place(P, l)].sub; }), ['Essentials', 'A1.2', 'A2.1', 'A2.1', 'A2.1']);
    const HP = PA.make(require('./stations-he.js')), HW = require('./he-words.js'), hs = {}; let hd = 0; HP.st.forEach(function (st) { st.ids.forEach(function (id) { if (hs[id]) hd++; hs[id] = 1; }); });
    check('path: Hebrew stations hold every word once, four lines', [HW.filter(function (w) { return !hs[w.id] === !EZ.he[w.id]; }).length, Object.keys(hs).length + Object.keys(EZ.he).length - HW.length, hd, HP.lines.join()], [0, 0, 0, 'Essentials,A1.1,A1.2,A2.1,A2.2']);
    const EP = PA.make(require('./stations-es.js')), EW = (require('./es-levels.js'), require('./es-words.js')), es = {}; let ed = 0; EP.st.forEach(function (st) { st.ids.forEach(function (id) { if (es[id]) ed++; es[id] = 1; }); });
    check('path: Spanish starts B1 and B2 at their own lines', [0, 1, 2, 3, 4].map(function (l) { return EP.st[PA.place(EP, l)].sub; }), ['Essentials', 'A1.2', 'A2.1', 'B1.1', 'B2.1']);
    check('path: Spanish stations hold every word once, eight lines', [EW.filter(function (w) { return !es[w.id] === !EZ.es[w.id]; }).length, Object.keys(es).length + Object.keys(EZ.es).length - EW.length, ed, EP.lines.join()], [0, 0, 0, 'Essentials,A1.1,A1.2,A2.1,A2.2,B1.1,B1.2,B2.1,B2.2']);
    check('path: the first 60 stations are the same in every course', [HP, EP].map(function (x) { return x.st.slice(0, 60).map(function (s) { return s.id; }).join(); }), [0, 1].map(function () { return P.st.slice(0, 60).map(function (s) { return s.id; }).join(); }));
    check('path: shown in parts: the Essentials, then A1 and A2 in five each, B1 and B2 as they are', [P, HP, EP].map(function (x) { const n = x.parts.map(function (q, i) { return x.st.filter(function (s) { return s.part === i; }).length; }); return [x.parts.slice(0, 11).join(' '), x.parts.length, Math.max.apply(null, n.slice(1, 11)) - Math.min.apply(null, n.slice(1, 11)) < 9 && n.every(Boolean), x.st.every(function (s, i) { return !i || s.part >= x.st[i - 1].part; })].join('|'); }), ['', '', 'es'].map(function (c) { return 'Essentials A1.1 A1.2 A1.3 A1.4 A1.5 A2.1 A2.2 A2.3 A2.4 A2.5|' + (c ? 11 + EP.lines.filter(function (l) { return /^B/.test(l); }).length : 11) + '|true|true'; }));
    check('path: every station has a goal and a short name', P.st.concat(HP.st, EP.st).filter(function (x) { return !x.goal || !x.name || x.name.length > 20; }).map(function (x) { return x.id; }), []);
    const s0 = P.st[0], met = {}, fr = {};
    const M = function (id) { return !!met[id]; }, F = function (id) { return !!fr[id]; };
    s0.ids.slice(0, 3).forEach(function (id) { fr[id] = 1; });
    s0.ids.slice(3, 6).forEach(function (id) { met[id] = 1; });
    const BL = function (x) { return function (i) { return Object.assign({ noTalk: true, noTale: true, match: i === 0 ? 2 : 0 }, x); }; };
    check('path: the train stays until every word of its station is met (or none is left that Match can bring); then on (no sentences or story here)', [PA.advance(P, 0, M, F), PA.advance(P, 0, M, F, BL()), PA.advance(P, 0, function (id) { return P.of[id] === 0; }, F, BL()), PA.advance(P, 0, M, F, BL({ left: function () { return 0; } }))], [0, 0, 1, 1]);
    s0.ids.forEach(function (id) { met[id] = 1; });
    (function () {   // (the owner) fewer and bigger stations: about 30 words, goal words and others; a game of before keeps what it finished
      const n = P.st.map(function (s) { return s.ids.length; }), half = {}, was = P.was, mv = function (id, start, k) { const ok = {}; was.slice(was.indexOf(start), k === undefined ? was.indexOf(id) : k).forEach(function (x) { ok[x] = 1; }); const m = PA.moved(P, was, id, was.indexOf(start), ok); return [P.st[m.at].sub, P.st[m.start].id, P.st.slice(m.start, m.at).every(function (s) { return ok[s.id] || s.line < P.st[m.at].line; }), !ok[P.st[m.at].id]]; };
      Object.keys(P.from).forEach(function (k) { half[k] = half[P.from[k]] = 1; });
      check('path: German: 60 stations of 20 to 33 words', [P.st.length, Math.min.apply(null, P.st.filter(function (s) { return !half[s.id]; }).map(function (s) { return s.ids.length; })) >= 20, Math.max.apply(null, n) <= 33, was.length], [60, true, true, 138]);
      // (the owner) the first station of a level where a game can start: 8 words, all met in one round of Match, so Build opens with every word met; the rest of its words right after it
      check('path: a level starts with a station of 8 words, its other words in the next one', [P, HP, EP].map(function (x) { return [0, 1, 2, 3, 4].map(function (l) { const i = PA.place(x, l), s = x.st[i]; return s.ids.length + (x.from[x.st[i + 1].id] === s.id ? '+' : '-'); }).join(' ') + (x.st.every(function (s, i) { return !x.from[s.id] || x.st[i - 1].id === x.from[s.id]; }) ? '' : ' apart'); }), ['8+ 8+ 8+ 8+ 8+', '8+ 8+ 8+ 8+ 8+', '8+ 8+ 8+ 8+ 8+']);
      check('path: a game of before: on at the first station of its line it has not finished, never before its start', [mv('hello', 'hello'), mv('want', 'hello'), mv('fit', 'relatives'), mv('car', 'relatives')], [['Essentials', 'hello', true, true], ['Essentials', 'hello', true, true], ['A2.1', 'relatives', true, true], ['A2.2', 'relatives', true, true]]);
    })();
    (function () {   // (the owner) "make sure the stations have variety": in every course at most 12 of a station's 30 words are of its theme, theme and other words take turns, never two of one group in a row, no more than 3 of any other group; its lines say at least 12 of the other words; Hebrew and Spanish and German share A2's first ten
      const G = require('./tools/stations/groups.js'), MX = require('./tools/stations/mix.js'), SL = { de: 'de', he: 'he', es: 'es' };
      const LIST = { months: 1, 'numbers-1': 1, 'numbers-3': 1 };   // (a station that teaches a whole list: 14)
      Object.keys(SL).forEach(function (c) {
        const bad = [], D = require('./station-lines-' + c + '.js'), said = {}; D.S.forEach(function (x) { (said[x[3]] = said[x[3]] || []).push.apply(said[x[3]], x[2]); }); D.Q.forEach(function (x) { (said[x[7]] = said[x[7]] || []).push.apply(said[x[7]], x[3].concat(x[6])); });
        const all = {}; MX.stations(c).forEach(function (s) { all[s.id] = s.ids; });   // (with its easy words: its lines say them)
        MX.final(c).forEach(function (s) {
          const T = MX.topic(c, s), near = MX.alikes(c, s), anew = MX.anew(c, s), g = {}, topic = s.ids.filter(T).length; let row = 0;   // (sorted anew: about half its topic, mix.js ANEW)
          s.ids.forEach(function (w, i) { const k = G.group(c, w); if (k && !T(w) && !(anew && G.onTopic(c, s.id, w))) g[k] = (g[k] || 0) + 1; if (i && near(s.ids[i - 1], w)) row++; });
          const most = Math.max.apply(null, [0].concat(Object.keys(g).map(function (k) { return g[k]; }))), o = all[s.id].filter(function (w) { return s.goal.indexOf(w) < 0 && (said[s.id] || []).indexOf(w) >= 0; }).length;
          const small = MX.FROM[s.id] ? 14 : Object.keys(MX.FROM).some(function (k) { return MX.FROM[k] === s.id; }) ? 8 : 20; if (s.ids.length < small || s.ids.length > (small === 8 ? 8 : 33)) bad.push(s.id + ': ' + s.ids.length + ' words'); if (topic > (anew ? s.ids.length / 2 + 3 : LIST[s.id] ? 14 : s.id === 'relatives' ? 13 : 12)) bad.push(s.id + ': ' + topic + ' of its theme'); if (most > (anew ? 5 : c === 'he' && s.id === 'wedding' ? 4 : 3)) bad.push(s.id + ': ' + most + ' of one other group'); if (row > (anew ? 4 : c === 'es' && /^(numbers-3|match)$/.test(s.id) ? 2 : 0)) bad.push(s.id + ': ' + row + ' times two alike in a row'); if (o < (anew ? Math.min(12, Math.ceil(all[s.id].filter(function (w) { return s.goal.indexOf(w) < 0; }).length * .7)) : 12)) bad.push(s.id + ': only ' + o + ' other words in its lines');
        });
        check('variety ' + c + ': a station\'s words: its theme (a third, sorted anew about half) and words from everywhere, taking turns, and in its sentences', bad, []);
      });
      check('path: A2 has the same 30 stations in every course (Hebrew: its own ones after them)', [P, HP, EP].map(function (x) { return x.st.filter(function (s) { return /^A2/.test(s.sub); }).slice(0, 30).map(function (s) { return s.id; }).join(); }), [0, 1, 2].map(function () { return 'relatives,relatives-2,cook,date,shop-2,housework,table,sweet,match,wedding,travel,people-2,snack,clothes-2,hurt,town-2,move,fix,computer,messages,car,holiday-2,events,story-1,news,art,argue,exam,apply,plans'; }));
      // a game of the order before this one: what its train had passed stays finished, and it goes on at the first station it has not finished, never before its start
      [[P, 'de'], [HP, 'he'], [EP, 'es']].forEach(function (y) {
        const X = y[0], at = {}, bad = []; X.st.forEach(function (s, i) { at[s.id] = i; });   // (the Essentials brought two new ones, invite and how-are-you; Hebrew its family too)
        if (X.olds.length !== 6) bad.push('orders kept: ' + X.olds.length);
        const late = X.olds[X.olds.length - 1]; X.st.forEach(function (s) { if (late.indexOf(s.id) < 0 && !X.from[s.id] && !({ de: /^(clothes-2|hurt|messages|art|plans)$/, he: /^(snack|car|holiday-2)$/, es: /^(people-2|town-2|fix|car|holiday-2|events)$/ })[y[1]].test(s.id)) bad.push('new: ' + s.id); });
        X.olds.slice(1).forEach(function (was) { was.forEach(function (id, k) { [0, was.indexOf('phone'), was.indexOf('relatives')].forEach(function (from) { if (k < from || at[id] === undefined) return; const ok = {};   // (a station that is gone, Spanish: its words live at others now)
          was.slice(from, k).forEach(function (x) { ok[x] = 1; Object.keys(X.from).forEach(function (n) { if (X.from[n] === x) ok[n] = 1; }); }); const m = PA.moved(X, was, id, from, ok); if (!X.st[m.at] || ok[X.st[m.at].id] || X.st[m.at].line < X.st[at[id]].line || !X.st.slice(m.start, m.at).every(function (s) { return ok[s.id] || s.line < X.st[m.at].line; })) bad.push(id + ' from ' + from + ' -> ' + (X.st[m.at] || {}).id); if (m.at < at[was[from]] || was.slice(from, k).some(function (x) { return at[x] !== undefined && X.st[at[x]].line > X.st[m.at].line + 1; })) bad.push(id + ' back from ' + from + ' -> ' + X.st[m.at].id); }); }); });
        check('path ' + y[1] + ': a game of the order before keeps every finished station and goes on where it was', bad, []);
      });
    })();
    const more = { match: 2, bond: false, talk: 0, tale: 0, left: function () { return 0; } }, MO = function (i) { return i ? {} : more; }, k = function () { return PA.steps(P, 0, M, F, MO).map(function (x) { return x.k + (x.done ? '+' : '-'); }).join(' '); }, r = [k(), PA.advance(P, 0, M, F, MO)];
    more.talk = 1; r.push(k()); more.tale = 1; r.push(k(), PA.advance(P, 0, M, F, MO)); more.bond = true; r.push(k());
    check('path: Match, then Build (sentences, then the talk): on to the next station; Write stays open and can be skipped', r, ['match+ mystery- friends-', 0, 'match+ mystery- friends-', 'match+ mystery+ friends-', 1, 'match+ mystery+ friends+']);
    (function () {   // (the owner) the tutorial's station: one short ride a step, none asked twice, however many words it has
      const big = P.st.findIndex(function (s) { return s.ids.length >= 20; }), ids = P.st[big].ids, on = function (n) { return function (id) { const k = ids.indexOf(id); return k >= 0 && k < n; }; };
      const say = function (m, f, x) { return PA.steps(P, big, on(m), on(f), function () { return Object.assign({ lite: true }, x); }).map(function (s) { return s.a + '/' + s.b + (s.done ? '+' : ''); }).join(' '); };
      check('path: the tutorial\'s station: each step done after one ride, whatever the words met', [say(0, 0), say(4, 1), say(16, 0, { match: 1 }), say(16, 0, { match: 1, talk: 1, tale: 1 }), PA.passed(P, big, on(16), on(0), function () { return { lite: true, match: 1, talk: 1, tale: 1 }; })],
        ['0/1 0/2 0/1', '0/1 0/2 0/1', '1/1+ 0/2 0/1', '1/1+ 2/2+ 0/1', true]);
      check('path: every other station: Match until every word is met, none if they are met already', [say(16, 0, { lite: false, match: 1 }), say(99, 0, { lite: false, match: 1 }), say(99, 0, { lite: false })], ['0/1 0/2 0/1', '1/1+ 0/2 0/1', '1/1+ 0/2 0/1']);
      const lk = function (m, x) { return PA.steps(P, big, on(m), on(0), function () { return x || {}; }).map(function (s) { return s.lock ? 'x' : s.done ? '+' : '-'; }).join(''); };
      check('path: (the owner) Build opens once every word is met, Write after Build; one passed before, or a step done before, stays open', [lk(0), lk(5, { match: 3 }), lk(99, { match: 2 }), lk(99, { match: 2, talk: 1 }), lk(99, { match: 2, talk: 1, tale: 1 }), lk(5, { match: 3, left: function () { return 0; } }), lk(3, { ok: true }), lk(3, { match: 1, bond: true }), lk(99, { noTalk: true, noTale: true })], ['-xx', '-xx', '+-x', '+--', '++-', '+-x', '++-', '-x+', '+-']);
      check('path: a station finished before stays finished, its gold is for writing', PA.steps(P, big, on(3), on(0), function () { return { ok: true }; }).map(function (x) { return x.k + (x.done ? '+' : '-'); }).join(' '), 'match+ mystery+ friends-');
    })();
    check('path: a station passed for good stays passed', PA.passed(P, 3, M, F, function () { return { ok: true }; }), true);
    const nx = PA.newOrder(P, 1, false, function (id) { return !met[id]; }, 3), bk = PA.newOrder(P, 2, true, function (id) { return !met[id] && P.of[id] !== 2; }, 1);
    check('path: new words: the station\'s first; struggling, a station done: the earlier ones first', [nx.every(function (id) { return P.of[id] === 1; }), P.of[bk[0]]], [true, 1]);
    check('path: the easy word: this station, then the one before, then the next', [PA.rank(P, 5, P.st[5].ids[0]), PA.rank(P, 5, P.st[4].ids[0]), PA.rank(P, 5, P.st[6].ids[0]) > 999], [0, 1, true]);
  })();
  (function () {   // [path] (the owner) every station has its own sentences, questions and story, every one of them a picture and a recording
    const fs = require('fs'), pics = {}, snd = {}, key = function (t) { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
    fs.readdirSync('pics/st').forEach(function (f) { pics[f] = 1; }); fs.readdirSync('audio-sent').forEach(function (f) { snd[f] = 1; });
    const LT = JSON.parse(fs.readFileSync('tools/live/landing/texts.json', 'utf8')).lines, LV = JSON.parse(fs.readFileSync('tools/live/landing/voice.json', 'utf8')), LJ = fs.readFileSync('landing.js', 'utf8');
    check('landing: every line recorded, its words timed, landing.js made from the texts as they are', Object.keys(LT).reduce(function (o, c) { return o.concat(Object.keys(LT[c]).filter(function (i) { const v = LV[c][i]; return !v || v.w.length !== LT[c][i][1].split(' ').length || !fs.existsSync('audio-land/' + c + '-' + i + '.mp3') || LJ.indexOf(JSON.stringify(LT[c][i])) < 0; }).map(function (i) { return c + ' ' + i; })); }, []), []);
    const TK = require('./talks.js'), XC = {}, alive = {};   // XC: the sentences and questions that are no talk's, living scenes with no still of their own (scenes-<c>.js)
    ['de', 'he', 'es'].forEach(function (c) { if (!fs.existsSync('scenes-' + c + '.js')) return; XC[c] = require('./scenes-' + c + '.js'); XC[c].scenes.forEach(function (s) { s.lines.forEach(function (l) { const k = 't-' + c + '-' + s.id + '-' + l.p; (alive[k] = alive[k] || []).push(l.t); }); }); });
    const tens = function (c) { return [].concat.apply([], require('./stations-' + c + '.js').filter(function (l) { return /^(Essentials|A2\.1|B1\.1|B2\.1)$/.test(l.name); }).map(function (l) { return l.stations.slice(0, 10); })); };   // (the owner) the first ten stations of each level a player can start at: Beginner, A1, A2, and in Spanish B1 and B2
    ['de', 'he', 'es'].forEach(function (c) {
      const XS = XC[c] || null, D = require('./station-lines-' + c + '.js'), st = require('./stations-' + c + '.js').reduce(function (a, l) { return a.concat(l.stations); }, []), V = {}, n = {}, bad = [], noPic = [], mute = [], own = {}; TK[c].talks.forEach(function (t) { own[t.id] = 1; });
      (c === 'de' ? require('./a2.js') : require('./' + c + '-words.js')).forEach(function (w) { V[w.id] = 1; });
      const say = function (t) { if (!snd[(TK[c].v[t] || (XS && XS.v[t]) ? 't-' + c + '-' : c === 'de' ? '' : 'he-') + key(t) + '.mp3']) mute.push(t); }, pic = function (f, i) { f = i === undefined ? f : /^[st]-/.test(i) ? i : 's-' + f + '-' + i; if (!pics[f + '.webp'] && !alive[f]) noPic.push(f); };   // (a talk's texts: their own recordings)
      D.S.forEach(function (x) { n[x[3]] = (n[x[3]] || 0) + 1; say(x[0]); pic(x[3], x[4]); if (!x[1] || !x[2].length || x[2].some(function (id) { return !V[id]; })) bad.push(x[0]); });
      D.Q.forEach(function (x) { n[x[7]] = (n[x[7]] || 0) + 1; say(x[1]); say(x[4].replace(/[\[\]]/g, '')); pic(x[7], x[8]); if (!x[2] || !x[5] || !/\[/.test(x[4]) || x[3].concat(x[6]).some(function (id) { return !V[id]; })) bad.push(x[1]); });
      const tale = {}; D.T.forEach(function (t) { tale[t.st] = 1; [t.t[0], t.q[0]].concat(t.s.map(function (x) { return x[0]; })).forEach(say); t.s.forEach(function (x, i) { pic(t.id + '-s' + i); if (!x[1]) bad.push(x[0]); }); pic(t.id + '-q'); if (t.a.length < 3 || !t.ae) bad.push(t.id); });
      check('stations ' + c + ': each has its lines (4 or more) and its talk or story' + (c === 'es' ? ' (the first ten of each level)' : ''), (c === 'es' ? tens(c) : st).filter(function (x) { return !(n[x.id] >= 4) || !(own[x.id] || tale[x.id]); }).map(function (x) { return x.id; }), []);
      check('stations ' + c + ': every text has its meaning and known words', bad, []);
      if (XS) {   // (the owner) every station has sentences and questions, each a living scene in which its people say it
        const ns = {}, nq = {}, off = [], said = {}; TK[c].talks.forEach(function (t) { t.lines.forEach(function (l) { if (l.p !== undefined) said['t-' + c + '-' + t.id + '-' + l.p] = 1; }); }); const fs2 = require('./stationpics.js'), lv = fs.readFileSync('live.js', 'utf8'), has = function (p, t) { return alive[p] && alive[p].indexOf(t) >= 0; };
        D.S.forEach(function (x) { ns[x[3]] = (ns[x[3]] || 0) + 1; if (!said[x[4]] && !has(x[4], x[0])) off.push(x[0]); });
        D.Q.forEach(function (x) { nq[x[7]] = (nq[x[7]] || 0) + 1; if (!said[x[8]] && !(has(x[8], x[1]) && has(x[8], x[4].replace(/[\[\]]/g, '')))) off.push(x[1]); });
        check('stations ' + c + ': every one has 2 sentences and a question or more', st.filter(function (x) { return !(ns[x.id] >= 2 && nq[x.id] >= 1); }).map(function (x) { return x.id; }), []);
        XS.scenes.forEach(function (s) {
          if (lv.indexOf("'" + s.place + "'") < 0 && !new RegExp("\\b" + s.place.replace('-' + c, '') + '\\b').test(lv)) off.push(s.id + ' ' + s.place); if (!fs.existsSync(s.still)) off.push(s.still);
          s.lines.forEach(function (l) { const v = XS.v[l.t] || TK[c].v[l.t]; if (!v || !(v[0] > .3) || !v[2].length || Math.abs(v[1].length / 50 - v[0]) > .3 || !l.a || !l.m) off.push(l.t); });
        });
        st.forEach(function (x) { fs2.of(x.id, c).concat(fs2.hall(x.id, c)).forEach(function (p) { if (!fs.existsSync(p)) off.push(p); }); });
        check('stations ' + c + ': each of them a living scene, said by the one who says it there, with the station\'s pictures', off, []);
      }
      const T = TK[c], odd = [], cards = {}; D.S.forEach(function (x) { cards[x[4]] = [x[0]]; }); D.Q.forEach(function (x) { cards[x[8]] = [x[1], x[4].replace(/[\[\]]/g, '')]; });
      check('talks ' + c + ': the first ten stations of each level have one, all in their order', [tens(c).filter(function (x) { return !own[x.id]; }).map(function (x) { return x.id; }), T.talks.map(function (t) { return t.id; })], [[], st.filter(function (x) { return own[x.id]; }).map(function (x) { return x.id; })]);
      T.talks.forEach(function (t) { t.lines.forEach(function (l) { const v = T.v[l.t]; if (!v || !(v[0] > .3) || !v[2].length || Math.abs(v[1].length / 50 - v[0]) > .3) odd.push(l.t); say(l.t); if (!l.en || (l.w === 1 && !l.cue)) odd.push(l.t); if (l.p !== undefined && (cards['t-' + c + '-' + t.id + '-' + l.p] || []).indexOf(l.t) < 0) odd.push(t.id + ' ' + l.p); }); if (!t.lines.some(function (l) { return l.w === 1; }) || !t.done) odd.push(t.id); });
      check('talks ' + c + ': every line said, with its meaning, yours with what to say, its card the same', odd, []);
      check('stations ' + c + ': every text has its picture, and its recording', [noPic, mute], [[], []]);
    });
  })();
  check('rides: the defaults of the celebrations (one switch each)', RL.PLACE, { friendPop: 'ride', circleCard: 'friendship', circleDone: 'destination' });

  const words = []; for (let i = 0; i < 80; i++) words.push({ id: 'w' + i });
  const course = { words: words, sentences: [], questions: [], singles: {}, lagoon: {}, scenes: [] };
  let sd = 7;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  // Stranger Express: its beat has at least 5 new-word slots; the 5 strangers shown first are the first met
  let S = L.newState();
  (function () {   // (the owner) the tutorial's first card is a new word's intro card, whatever waits (a word to check, a card in the queue)
    const F = L.newState(), W = [{ id: 'k', de: 'k', en: ['k'] }, { id: 'n1', de: 'n1', en: ['n1'] }, { id: 'n2', de: 'n2', en: ['n2'] }, { id: 'n3', de: 'n3', en: ['n3'] }], c0 = { words: W, sentences: [], questions: [], grammar: [] };
    L.meet(F, [{ id: 'k' }], 'test'); L.rideStart(F, 'stranger', c0, { len: 6, show: 3 }); F.ride.check = ['k']; F.queue = [{ type: 'word', id: 'k', key: 'k|e2d', dir: 'e2d', step: 1, form: 'typed' }];
    const c = L.next(F, c0, function () { return .5; }); check('tutorial: its very first card is a new word (the arrow to the keys comes on it)', [c.type, c.id], ['intro', 'n1']);
  })();
  (function () {   // (the owner) Bond Lane is the two rides one after the other: the same cards by the same rules, one line of stops, no goal of friends
    const play = function (join, miss, first, meet, near) {
      let q = 7; const rng = function () { q = (q * 16807) % 2147483647; return q / 2147483647; };
      const S = L.newState(), o = { n: [], half: [], met: 0, fr: 0 }; L.meet(S, words.slice(0, 6), 'test'); if (near) Object.keys(S.items).forEach(function (k) { S.items[k].step = 4; });
      const run = function (r) { let g = 0; while (!L.rideDone(S) && g++ < 60) { const c = L.next(S, course, rng); o.n.push(c.type + ':' + (c.id || (c.ids || []).join('+')) + ':' + (c.dir || '')); o.half.push(r.half || 0); L.answer(S, c, miss && o.n.length % miss === 0 ? 'wrong' : c.type === 'intro' ? 'met' : 'right'); } o.met += r.met.length; o.fr += r.friends.length; o.len = r.len; L.rideEnd(S); };
      if (join) run(L.rideStart(S, 'friends', course, first, undefined, { meet: meet })); else { run(L.rideStart(S, 'stranger', course, first)); run(L.rideStart(S, 'friends', course, { goal: 99, len: first ? 6 : 8 })); }
      return o;
    };
    const A = play(true, 4), B = play(true, 4, true), C = play(true, 4, false, false), D = play(true, 0, false, false, true);
    check('rides: Bond Lane, one ride: 16 stops, 5 words met in the first 13 (no swipe deck); the first time 12, in the first 6; the words met already: 16 with no meeting part',
      [A, B, C].map(function (o) { return [o.n.length, o.half.filter(function (h) { return h === 1; }).length, o.met >= 3 || o.met]; }).concat([[C.half.join('') === '0'.repeat(16)]]), [[16, 13, true], [12, 6, true], [16, 0, C.met >= 3 || C.met], [true]]);
    check('rides: Bond Lane never ends before its last stop, however many friends', [D.n.length, D.fr > 3 || D.fr], [16, true]);
    check('rides: the tutorial\'s Bond Lane, its first half card for card Stranger Express\'s', play(false, 4, true).n.slice(0, 6), B.n.slice(0, 6));
  })();
  (function () {   // (the owner) All my words: the words met and no other, of all the stations, no new one; the weak and the friends in turn, no word left waiting
    let q = 5; const rng = function () { q = (q * 16807) % 2147483647; return q / 2147483647; }, S = L.newState(), C = Object.assign({}, course, { _byId: null, pathRank: function () { return 0; }, pathHere: function () { return true; }, pathAt: function () { return true; }, older: function () { return null; } });
    L.meet(S, words.slice(0, 26), 'test'); words.slice(0, 26).forEach(function (w, i) { ['d2e', 'e2d'].forEach(function (d) { const it = S.items[w.id + '|' + d]; if (it) { it.step = i < 13 ? 6 : 2; it.right = 1; } }); });
    const ids = {}, all = { n: 0, intro: 0, out: 0, fr: {}, weak: {}, rides: [] }; words.slice(0, 26).forEach(function (w) { ids[w.id] = 1; }); const was = {}; Object.keys(ids).forEach(function (id) { was[id] = L.isFriend(S, id); });
    for (let k = 0; k < 2; k++) { S.only = { all: 1, ids: ids, fresh: 0 }; L.rideStart(S, 'friends', C, false, undefined, { meet: false }); let n = 0;
      while (!L.rideDone(S) && n < 60) { const c = L.next(S, C, rng); n++; if (c.type === 'intro') all.intro++; (c.id ? [c.id] : c.ids || []).forEach(function (id) { if (!ids[id]) all.out++; (was[id] ? all.fr : all.weak)[id] = 1; }); L.answer(S, c, 'right'); } all.rides.push(n); L.rideEnd(S); }
    check('rides: All my words: 16 stops, words met only, none new; over two rides most of the friends and of the weak ones came', [all.rides, all.intro, all.out, Object.keys(all.fr).length >= 9, Object.keys(all.weak).length >= 9, !!S.only], [[16, 16], 0, 0, true, true, false]);
  })();
  (function () {   // (the owner) Bond Lane: always 16 stops, Build once, and an earlier station's words not left behind
    let q = 11; const rng = function () { q = (q * 16807) % 2147483647; return q / 2147483647; };
    const co = function (S) { return Object.assign({}, course, { _byId: null, build: function (l, n) { return l.slice(0, n); }, pathRank: function (id) { return /^o/.test(id) ? 1 : 0; }, pathHere: function (id) { return !/^o/.test(id); }, pathAt: function (id) { return !/^o/.test(id); },
      words: words.concat([0, 1, 2, 3, 4, 5].map(function (i) { return { id: 'o' + i }; })), older: function () { const id = ['o0', 'o1', 'o2', 'o3', 'o4', 'o5'].filter(function (x) { return !S.words[x] && S.ride.show.indexOf(x) < 0; })[0]; return id ? { id: id } : null; } }); };
    const play = function (meet, seq) {
      const S = L.newState(), C = co(S), o = { n: 0, build: 0, old: 0, mix: '' }; L.meet(S, words.slice(0, 8), 'test'); Object.keys(S.items).forEach(function (k) { S.items[k].step = 3; S.items[k].right = 1; });
      const r = L.rideStart(S, 'friends', C, false, undefined, { meet: meet }); if (seq) L.deckJoin(S, C, seq.split('').map(function (c, i) { return { id: 'w' + (20 + i), know: c === 'k' }; }));
      while (!L.rideDone(S) && o.n < 60) { const c = L.next(S, C, rng); o.n++; if (c.type === 'build') o.build++; if (c.type === 'intro' && /^o/.test(c.id)) o.old++; if (c.id) o.mix += /^o/.test(c.id) ? 'o' : 's'; L.answer(S, c, c.type === 'intro' ? 'met' : 'right'); }
      o.four = !/o..?o|oo/.test(o.mix); o.half = r.m || 0; o.show = r.show.filter(function (id) { return S.words[id]; }).length; return o;
    };
    const a = play(true), b = play(false), c = play(true, 'kknnn'), d = play(true, 'kkkkk'), e5 = play(true, 'nnnnn');
    check('rides: Bond Lane is 16 stops, however many words were swiped right, and the ones swiped left all come', [a.n, b.n, c.n, d.n, e5.n, c.show, d.show, e5.show, c.half, d.half, e5.half], [16, 16, 16, 16, 16, 3, 0, 5, 10, 6, 13]);
    check('rides: Build once a ride, not once in each half', [a.build, b.build, c.build, d.build, e5.build].every(function (x) { return x <= 1; }) && b.build === 1, true);
    check('rides: a word an earlier station left behind comes on each ride', [a.old, b.old].every(function (n) { return n >= 1; }), true);
    // (the owner) of any 4 cards 3 are the station's words, the first time and again
    check('rides: Bond Lane, 3 of every 4 cards the station\'s own words', [a.four, b.four, c.four, d.four, e5.four, /o/.test(a.mix), /o/.test(b.mix)], [true, true, true, true, true, true, true]);
    const S = L.newState(), C = co(S); L.meet(S, words.slice(0, 8), 'test'); L.rideStart(S, 'friends', C, false, undefined, { meet: false }); L.next(S, C, rng);
    S.words.o5 = { at: 0, from: 'intro', test: 1 }; ['d2e', 'e2d'].forEach(function (x) { S.items['o5|' + x] = { id: 'o5', dir: x, step: 1, due: 0, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 }; });
    const x = L.next(S, C, rng); L.answer(S, x, 'right'); const y = L.next(S, C, rng);
    check('rides: a word of an earlier station met and never asked is asked on the next Bond Lane; asked once, the usual rules', [x.type, x.id, y.id === 'o5'], ['word', 'o5', false]);
  })();
  (function () {   // (the owner: "no leftovers by design") Bond Lane's five swiped words: all on the ride, each asked on it, none twice running; a word never swiped only once there is room
    let q = 3; const rng = function () { q = (q * 16807) % 2147483647; return q / 2147483647; }, bad = [], extra = {}, W = []; for (let i = 0; i < 40; i++) W.push({ id: 'f' + i });
    ['nnnnn', 'nnnnk', 'nnnkk', 'knnkk', 'kkknk', 'kkkkk', 'nkn', 'kk'].forEach(function (seq) { [1, .8, .4].forEach(function (right) {
      const S = L.newState(), C = { words: W, sentences: [], questions: [], singles: {}, lagoon: {}, scenes: [], _byId: null, pathRank: function () { return 0; }, pathHere: function () { return true; }, pathAt: function () { return true; }, older: function () { return null; }, pathNew: function (S) { return W.slice(5).filter(function (w) { return !S.words[w.id]; })[0] || null; } };
      L.meet(S, W.slice(30), 'test'); L.rideStart(S, 'friends', C, false, undefined, { meet: true, fresh: seq.length }); L.deckJoin(S, C, seq.split('').map(function (c, i) { return { id: 'f' + i, know: c === 'k' }; }));
      const asks = {}; let n = 0, last = '', ex = 0;
      while (!L.rideDone(S) && n < 60) { const c = L.next(S, C, rng), k = +String(c.id || 'f99').slice(1); n++; if (c.id && c.id === last && c.type !== 'intro') bad.push(seq + ': twice ' + c.id); last = c.id || '';
        if (c.type !== 'intro' && c.id) asks[c.id] = 1; if (c.type === 'intro' && k >= seq.length && k < 30) { ex++; if (S.ride.half === 1) bad.push(seq + ': never swiped, in the first half'); }
        L.answer(S, c, c.type === 'intro' ? 'met' : rng() < right ? 'right' : 'wrong'); }
      if (n !== 16) bad.push(seq + ': stops ' + n); seq.split('').forEach(function (c, i) { if (!asks['f' + i]) bad.push(seq + ' ' + right + ': never asked f' + i); }); extra[seq] = Math.max(extra[seq] || 0, ex);
    }); });
    check('rides: Bond Lane: the five swiped all on the ride and asked, 16 stops', bad, []);
    check('rides: Bond Lane: five new words leave no room for one more', extra.nnnnn, 0);
  })();
  (function () {   // (the owner) "Do you still know it?" before All my words: five words, weak and friends in turn; the forgotten ones come most, a known one once
    let q = 9; const rng = function () { q = (q * 16807) % 2147483647; return q / 2147483647; }, S = L.newState(), C = Object.assign({}, course, { _byId: null }), ids = {};
    L.meet(S, words.slice(0, 26), 'test'); words.slice(0, 26).forEach(function (w, i) { ids[w.id] = 1; ['d2e', 'e2d'].forEach(function (d) { const it = S.items[w.id + '|' + d]; if (it) { it.step = i < 13 ? 6 : 2; it.right = 1; } }); });
    const five = L.mixDeck(S, Object.keys(ids), 5), fr = five.map(function (id) { return L.isFriend(S, id); }); S.only = { all: 1, ids: ids, fresh: 0 }; L.rideStart(S, 'friends', C, false, undefined, { meet: false });
    L.mixJoin(S, five.map(function (id, i) { return { id: id, know: i > 1 }; })); const n = {}, way = {}; let g = 0, out = 0; const low = five.map(function (id) { return [L.isFriend(S, id), S.items[id + '|e2d'].step, S.items[id + '|d2e'].step].join(); });
    while (!L.rideDone(S) && g < 60) { const c = L.next(S, C, rng); g++; (c.id ? [c.id] : c.ids || []).forEach(function (id) { n[id] = (n[id] || 0) + 1; way[id] = way[id] || c.form || c.type; if (!ids[id]) out++; }); L.answer(S, c, g % 3 ? 'right' : 'wrong'); }
    check('rides: All my words: swiped as forgotten, a friend too: back to its word parts, asked that way first; the known ones stay', [low, five.slice(0, 2).every(function (id) { return way[id] === 'tiles' || way[id] === 'build'; })], [['false,1,1', 'false,1,1', 'false,2,2', 'true,6,6', 'false,2,2'], true]);
    check('rides: All my words, its swipe: 16 stops, five words (weak, friend by turns); the forgotten twice or more, the known once', [g, out, fr, five.slice(0, 2).every(function (id) { return n[id] >= 2; }), five.slice(2).map(function (id) { return n[id]; })], [16, 0, [false, true, false, true, false], true, [1, 1, 1]]);
  })();
  (function () {   // (the owner) Explore: words of the level swiped with no ride: all met; a new one's meaning comes before anything is asked, a known one is tested, neither is in the "Do you still know it?" swipe before that
    const S = L.newState(), C = Object.assign({}, course, { _byId: null }), ids = words.slice(0, 6).map(function (w) { return w.id; });
    L.meet(S, words.slice(0, 1), 'test'); const took = L.explore(S, ids.map(function (id, i) { return { id: id, know: i % 2 === 1 }; }));
    check('explore: only the words not met are taken in, all met from then on', [took, ids.every(function (id) { return !!S.words[id]; })], [ids.slice(1), true]);
    check('explore: new: its meaning first; known: its test', ids.slice(1).map(function (id) { return S.words[id].xp ? 'new' : S.words[id].test ? 'test' : ''; }), ['test', 'new', 'test', 'new', 'test']);
    check('explore: none of them in the swipe of the words met', L.mixDeck(S, ids, 5).filter(function (id) { return id !== ids[0]; }), []);
    let g = 0; const first = {}, rng = Math.random; while (g++ < 80) { const c = L.next(S, C, rng); if (c.id && !first[c.id]) first[c.id] = c.type; L.answer(S, c, c.type === 'intro' ? 'met' : 'right'); }
    check('explore: a new one comes first with its meaning, never asked before it', [first[ids[2]], first[ids[4]], !!S.words[ids[2]].xp], ['intro', 'intro', false]);
    check('explore: a known one comes first asked', first[ids[1]], 'word');
  })();
  { const PJ = require('fs').readFileSync(__dirname + '/passport.js', 'utf8'), RJ = require('fs').readFileSync(__dirname + '/rides.js', 'utf8'), AJ = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
    check('passport: the tutorial is ridden from it: no step guides, its reward at the end', [/if \(MAIN === 'passport' && root\.KW_PASSPORT && root\.KW_PATHV\.view\(\)\) \{ s\.left = 1; keep\(\); \}/.test(RJ), !/Step \{a\} of/.test(PJ), /s\.giftAt = /.test(RJ) && /async function gift/.test(PJ)], [true, true, true]);
    (function () {   // a test read instead of heard (card.read): right, almost a friend, asked from the other language next; with a hint or missed, never
      const LL = require('./ladder.js'), run = function (res, more) {
        const S = LL.newState(); LL.meet(S, [{ id: 'x' }], 't'); S.words.x.test = 1; S.n = 50;
        LL.answer(S, Object.assign({ type: 'word', id: 'x', key: 'x|e2d', dir: 'd2e', form: 'known', check: true, read: true }, more), res);
        return [S.items['x|d2e'].step, S.items['x|e2d'].step, LL.isFriend(S, 'x'), (S.qual || []).length];
      };
      check('"Can\'t listen": a word\'s test read instead of heard', [run('right'), run('almost', { hinted: true }), run('wrong')], [[5, 4, false, 1], [4, 4, false, 0], [3, 3, false, 0]]);
      check('"Can\'t listen": such a card shows the foreign word, never the known one', /if \(noEar\(\) && !voice && asksBoth\(c\)\) \{ c\.dir = 'd2e';/.test(AJ), true);
    })();
    check('"Can\'t listen": 10 minutes, every card asked by ear in writing meanwhile (a word, a sentence, its words picked, a story\'s gap, Speed Dating, the witness, the talk), the ladder untouched', [/NOEAR_MS = 600000/.test(AJ), /canHearW\(word\) \{ return !data\.muted && !noEar\(\)/.test(AJ), /sentHear\(\) \{ return !data\.muted && !noEar\(\)/.test(AJ), /data\.muted \|\| noEar\(\)\) return null/.test(AJ), /!canHearNow\(\) \|\| noEar\(\)/.test(AJ), /g\.listen = !noEar\(\)/.test(AJ), /quiet: function \(\) \{ return !!data\.muted \|\| noEar\(\)/.test(AJ), /KW_NOEAR\(\)/.test(require('fs').readFileSync(__dirname + '/live.js', 'utf8')), /noEar/i.test(require('fs').readFileSync(__dirname + '/ladder.js', 'utf8'))], [true, true, true, true, true, true, true, true, false]);
    check('the day\'s end: its words as the header counts them (a sentence\'s too), and its button found, never the "+3 more" chip', [/met: inp\.concat\(more\), more: more/.test(AJ), /querySelector\('button\.kr-gl-more'\)\.onclick = on/.test(RJ)], [true, true]);
    {   // (the owner: "Which form? Otherwise it's confusing")
      const FO = require('./whichform.js'), cp = function (f) { return require(f).map(function (w) { return Object.assign({}, w, { en: w.en.slice() }); }); }, H = cp('./he-words.js'), S = cp('./es-words.js'), by = function (l, id) { return l.find(function (w) { return w.id === id; }); };
      FO.apply('he', H); FO.apply('es', S);
      const line = function (id) { const w = by(H, id); return FO.clean(w).join(' / ') + ' | ' + (w.form || ''); };
      check('which form: a clear meaning and a plain gray line', [line('לה'), line('לך'), line('אתה'), line('את'), line('חבר'), by(S, 'usted').form], ['to her / her | '.replace(' / her', ''), 'to you | to a man', 'you | to a man', 'you | to a woman', 'friend / boyfriend | a boy or man', 'to one person, polite']);
      check('which form: every one named is a word of its course', Object.keys(FO.OWN).map(function (c) { const L = c === 'he' ? H : c === 'es' ? S : [].concat(require('./words.js').WORDS || require('./words.js'), require('./a2.js')), k = {}; L.forEach(function (w) { k[w.id] = 1; }); return Object.keys(FO.OWN[c]).filter(function (x) { return !k[x]; }).join(' '); }), ['', '', '']);
      check('which form: no grammar names on a card', H.concat(S).filter(function (w) { return /dative|accusative|\bm\.|\bf\.|\bsg\.|\bpl\./.test(w.form || ''); }).map(function (w) { return w.id + ': ' + w.form; }), []);
    }
    check('passport: calm rows: only the picture in its ring and the name; the count and the play button where the train is; a game only once open; no row of another height', [/const row = i => .*ring\(i\) \+ o\.pic\(i\).*\(i === tr \? count\(i\) : ''\).*\(i === tr \? go : square\(i\)\)/.test(PJ), /const square = i => \{ const g = game\(i\); return !g \|\| !full\(i\) \? ''/.test(PJ), /pp-gu|pp-tk|pp-at|pp-ro\b/.test(PJ), /\.pp-rw\{[^}]*min-height:88px/.test(PJ)], [true, true, false, true]);
    check('passport: a station open has all its words in a list that folds out under its steps', /pp-wf" aria-expanded="false"/.test(PJ) && /\+ list\(P\.words\(i\)\)/.test(PJ) && !/pp-sw/.test(PJ), true);
    check('passport: only the level the player is at is open, a tap opens another', /V\.lines\.map\(\(n, l\) => \(lineOf\(l\)\.length \? lvl\(n, l\)/.test(PJ) && /\[at, tr, o\.was/.test(PJ) && /level\(h\.parentNode/.test(PJ), true);
    check('passport: a step done has the repeat icon', /x\.done \? AGAIN : ''/.test(PJ), true);
    check('passport: a stamp\'s game: open once all its words are met (or given), its words only', [/c\.m >= c\.t \|\| !!\(g && g\.gift\)/.test(PJ), /function stationItems\(st, n, things\) \{/.test(AJ)], [true, true]); }
  { const RJ = require('fs').readFileSync(__dirname + '/rides.js', 'utf8');   // (the owner) a tap on a train scene hurries it, never cuts it
    check('rides: a tap hurries the plain start, the ticket, the doors, the departure and the arrival; each but the ticket has its last part marked', [(RJ.match(/canHurry\(el\);/g) || []).length, (RJ.match(/\}, true\);/g) || []).length >= 3, (RJ.match(/el\.dataset\.out = '1'/g) || []).length], [5, true, 3]); }
  const r = L.rideStart(S, 'stranger', course);
  check('rides: Stranger Express: 8 slots, 3 of them new words (the owner)', [S.beat.length, S.beat.split('').filter(function (c) { return c === 'N'; }).length], [8, 3]);
  check('rides: Stranger Express shows 3 strangers first, and they are the first met', [r.show.length, r.show.join()], [3, 'w0,w1,w2']);
  (function () {   // (the owner) a ride's first time: its smaller sizes
    const F = L.newState(), f = L.rideStart(F, 'stranger', course, true), B = L.newState(), b = L.rideStart(B, 'friends', course, true), M = L.newState(), m = L.rideStart(M, 'mystery', course, true);
    check('rides: the first time: Stranger Express 6 cards (3 new words), Bond Lane 2 friends or 6 cards, Small Talk Express 4 cards', [f.len, F.beat, f.show0, b.goal, b.len, m.len], [6, 'NWNWNW', 3, 2, 6, 4]);
    { const R = L.newState(), g = L.rideStart(R, 'friends', course); const at = function (n, f) { g.n = n; g.friends = ['a', 'b', 'c'].slice(0, f); return L.rideDone(R); };
      check('rides: Bond Lane ends at 3 friends or 8 cards, whichever comes first (as long as Stranger Express)', [at(7, 2), at(8, 0), at(3, 3), R.p.rides.stranger.len === R.p.rides.friends.len], [false, true, true, true]); }
      { // (the owner) a new word got right brings the next one at once, up to 3 in a row; a missed one does not
        const run = function (res) { const B = L.newState(); L.meet(B, words.slice(0, 12), 'test'); L.rideStart(B, 'friends', course, { goal: 99, len: 40 }); B.ride.more = 1; const out = []; for (let k = 0; k < 6; k++) { const c = L.next(B, course, rng); out.push(c.type === 'intro' ? 'N' : '-'); L.answer(B, c, c.type === 'intro' ? res : 'wrong'); } return out.join(''); };
        check('rides: Bond Lane: a new word got right brings the next, up to 3 in a row, then the words met', [run('right'), run('wrong')], ['NNN---', 'N-----']);
        const line = function (k, n, st) { return Array.from({ length: n }, function (x, j) { return Object.assign({ key: k + st + j, st: st, lvl: 1 }, k === 'q' ? { aids: ['w' + j], qids: ['w' + j] } : { ids: ['w' + j] }); }); };
        const talk = function (first) { const M = L.newState(), co = { words: words, sentences: line('s', 4, 'x'), questions: line('q', 3, 'x'), singles: {}, lagoon: {}, scenes: [] }; L.meet(M, words.slice(0, 8), 'test'); L.rideStart(M, 'mystery', co, first, 'x'); let out = ''; for (let k = 0; k < 12 && !L.rideDone(M); k++) { const c = L.next(M, co, rng); out += c.type.charAt(0); L.answer(M, c, 'right'); } return out; };
        check('rides: the tutorial\'s Small Talk: 4 stops, its sentences first, then its questions (the owner); the next ones: all of the station\'s', [talk(true), talk(false).length], ['ssqq', 7]);
      }
  })();
  let types = {}, guard = 0;
  while (!L.rideDone(S) && guard++ < 60) { const c = L.next(S, course, rng); types[c.type] = 1; L.answer(S, c, 'wrong'); }
  check('rides: Stranger Express, nothing known: 8 cards, its strangers met, no break card', [S.ride.n, S.ride.met.slice(0, 3).join(), Object.keys(types).some(function (k) { return L.isBreak({ type: k }); })], [8, 'w0,w1,w2', false]);
  // all right: the run of new words is still on at card 20, so the ride runs on (+5 at most)
  S = L.newState(); L.rideStart(S, 'stranger', course); guard = 0;
  let rolled = false;
  while (!L.rideDone(S) && guard++ < 60) { if (L.rideRoll(S)) rolled = true; const c = L.next(S, course, rng); L.answer(S, c, 'right'); }
  check('rides: Stranger Express, all known: it ends at card 8 (no rolling on); at least 3 strangers met', [rolled, S.ride.n === 8, S.ride.met.length >= 3], [false, true, true]);
  const end = L.rideEnd(S);
  check('rides: the end of a ride: what it was, and no ride on', [end.kind, S.ride, S.beat], ['stranger', null, '']);
  (function () {   // Stranger Express's swipe deck (intro.js LOGIC.deckStep, the owner's rule; ladder.js deckJoin)
    const IL = require('./intro.js');
    const run = function (base, seq, at) { let s = IL.deckBegin(base, 0, 3, at, 10); const o = []; seq.split('').forEach(function (c) { s = IL.deckStep(s, c === 'k'); o.push(s.lv + '' + s.d); }); return o.join(' ') + (s.end ? ' END' : ''); };
    check('deck: at the base, 1 known goes up; above it, 1 new comes back (to its hardest); 2 known in a row after a new one go up again', run(1, 'kknkkk'), '21 22 13 13 21 22');
    check('deck: it ends after its cards, whatever was swiped: five, or the number asked for (the owner)', ['nnnnn', 'kkkkk', 'nnnn'].map(function (q) { let s = IL.deckBegin(1, 0, 3); q.split('').forEach(function (c) { s = IL.deckStep(s, c === 'k'); }); return s.end; }).concat([IL.deckStep(IL.deckBegin(1, 0, 3, null, 1), true).end, IL.DECK]), [true, true, false, true, 5]);
    check('deck: at the base, down only after 3 new in a row; below it, 1 known comes back', run(1, 'nnnk'), '11 11 03 11');
    check('deck: 1 new in 3: it stays at the base (a visit up once), its words easier and harder', run(1, 'knnknn'), '21 13 12 13 12 11');
    check('deck: never more than 1 level above the base, nor below the course\'s first level', [run(1, 'kkkk'), run(0, 'nnk')], ['21 22 23 23', '01 01 02']);
    check('deck: 10 cards at most', [run(1, 'kkkkkkkkk').indexOf('END') < 0, /END$/.test(run(1, 'kkkkkkkkkk'))], [true, true]);
    check('deck: it starts where the last one ended; one level above the base there still cannot go higher', run(1, 'k', { base: 1, lv: 2, d: 2 }), '23');
    check('deck: a start out of the base\'s range (or another base): at the base, its easiest', [IL.deckBegin(1, 0, 3, { base: 1, lv: 3, d: 2 }).lv, IL.deckBegin(2, 0, 3, { base: 1, lv: 2, d: 3 }).d], [1, 1]);
    const W = [[[], [], [], []], [[], [{ id: 'e1' }], [], [{ id: 'h1' }]]];
    check('deck: its next word: its own difficulty, else the nearest one in the level (harder first)', [IL.deckNext(W, { lv: 1, d: 1, lo: 0, hi: 1 }, {}).w.id, IL.deckNext(W, { lv: 1, d: 2, lo: 0, hi: 1 }, {}).w.id, IL.deckNext(W, { lv: 1, d: 1, lo: 0, hi: 1 }, { e1: 1 }).w.id], ['e1', 'h1', 'h1']);
    const ws = []; for (let i = 0; i < 20; i++) ws.push({ id: 'd' + i });
    const C = { words: ws, sentences: [], questions: [], singles: {}, lagoon: {}, scenes: [] };
    const join = function (seq) {
      const S = L.newState(); L.rideStart(S, 'stranger', C);
      const show = L.deckJoin(S, C, seq.split('').map(function (c, i) { return { id: 'd' + i, know: c === 'k' }; }));
      const at4 = Object.keys(S.words).filter(function (id) { return S.words[id].from === 'deck' && S.items[id + '|d2e'].step === 4 && S.items[id + '|e2d'].step === 4; });
      return [show.join(), at4.join(), S.ride.click];
    };
    check('deck: the strangers are the last 3 swiped left; every word swiped right is met, typed on both sides (step 4)', join('nknnkknknk'), ['d3,d6,d8', 'd1,d4,d5,d7,d9', 5]);
    (function () {   // (the owner) the ride's end counts every word it brought: the ones swiped right too; its 3 strangers always come
      let sd2 = 11; const rng2 = function () { sd2 = (sd2 * 16807) % 2147483647; return sd2 / 2147483647; };
      const ws2 = []; for (let i = 0; i < 400; i++) ws2.push({ id: 'd' + i });
      const C2 = { words: ws2, sentences: [], questions: [], singles: {}, lagoon: {}, scenes: [] };   // (its own, not a copy: a course keeps the index of its words)
      let off = 0, gone = 0, left = 0;
      for (let g = 0; g < 25; g++) {
        const S = L.newState();
        for (let k = 0; k < 6; k++) {
          const was = Object.assign({}, S.words); L.rideStart(S, 'stranger', C2);
          const free = ws2.filter(function (w) { return !S.words[w.id]; }), seq = []; let s = IL.deckBegin(0, 0, 0, null, S.ride.show0);
          while (!s.end && seq.length < 10) { const know = rng2() < 0.6; s = IL.deckStep(s, know); seq.push({ id: free[seq.length].id, know: know }); }
          L.deckJoin(S, C2, seq, []);
          let guard = 0;
          while (!L.rideDone(S) && guard++ < 60) { const c = L.next(S, C2, rng2); if (c.type === 'intro') { L.answer(S, c, 'met'); if (rng2() < 0.4) L.knowIt(S, c.id); } else L.answer(S, c, rng2() < 0.8 ? 'right' : 'wrong'); }
          const r = L.rideEnd(S);
          if (Object.keys(S.words).filter(function (id) { return !was[id]; }).length !== r.met.length) off++;
          if (r.show.some(function (id) { return !S.words[id]; })) gone++;
          if (r.aboard.some(function (id) { return !S.words[id]; })) left++;
        }
      }
      check('stranger: 150 rides: its end counts every word met on it; every stranger shown comes; every word aboard is met', [off, gone, left], [0, 0, 0]);
      { const A = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
        check('swiped left at the start: introduced whenever it first comes, never asked again', /r\.half === 1 \|\| swipedNew\(ladCard\.id\)/.test(A) && /own\.slice\(0, 12\)\.filter\(function \(id\) \{ return !S\.words\[id\] && swipedNew\(id\); \}\)/.test(A) && /data\.start && data\.start\.newIds \|\| \[\]\)\.forEach\(function \(id\) \{ if \(!pathOn\(\) \|\| !S\.words\[id\]\) asked\[id\] = 1/.test(A), true); }
      check('deck: as many cards as the ride takes words, no more (app.js deckRun)', /n: N - pre\.length, used/.test(require('fs').readFileSync(__dirname + '/app.js', 'utf8')), true);
    })();
    check('deck: fewer than 3 swiped left: only those are strangers, every word swiped right is tested', join('kkkknkkknk'), ['d4,d8', 'd0,d1,d2,d3,d5,d6,d7,d9', 8]);
    check('deck: nothing new: no strangers', join('kkkkkkkkkk')[0], '');
    (function () {   // (the owner: der Weg, swiped right, came with its translation) a word swiped right is never introduced: its test, once, each of them; none never swiped is introduced in the first half
      let sd3 = 5; const rng3 = function () { sd3 = (sd3 * 16807) % 2147483647; return sd3 / 2147483647; }, bad = [];
      ['kkkkkkkkkk', 'kkkknkkknk', 'kkkkkkkkkn', 'nkkkkkkkkk', 'kkkknkkknn', 'kk', 'k', 'kn', 'nk', 'knkn'].forEach(function (seq) { [1, .6].forEach(function (right) {
        const S = L.newState(); L.meet(S, ws.slice(12, 20), 'test'); L.rideStart(S, 'friends', C, false, undefined, { meet: true }); S.ride.show0 = Math.min(3, seq.length);
        const q = seq.split('').map(function (c, i) { return { id: 'd' + i, know: c === 'k' }; }); L.deckJoin(S, C, q);
        const know = {}, tests = {}; q.forEach(function (x) { know[x.id] = x.know; }); let n = 0, lefts = 0;
        while (!L.rideDone(S) && n < 60) { const c = L.next(S, C, rng3), h1 = S.ride.half === 1; n++;
          if (c.type === 'intro') { if (know[c.id]) bad.push(seq + ': introduced ' + c.id); else if (know[c.id] === false) lefts++; else if (h1) bad.push(seq + ': never swiped ' + c.id); }
          if (c.check && know[c.id]) tests[c.id] = (tests[c.id] || 0) + 1;
          L.answer(S, c, c.type === 'intro' ? 'met' : rng3() < right ? 'right' : 'wrong'); }
        q.forEach(function (x) { if (x.know && tests[x.id] !== 1) bad.push(seq + ': tests of ' + x.id + ' ' + tests[x.id]); });
        if (lefts !== q.filter(function (x) { return !x.know; }).length) bad.push(seq + ': swiped left, introduced ' + lefts); if (n !== 16) bad.push(seq + ': stops ' + n);
      }); });
      check('deck: a word swiped right is tested, never introduced; 16 stops whatever was swiped', bad, []);
    })();
    // the first Stranger Express (the owner): the level check's "new to me" words are its strangers; the deck only completes them
    const joinPre = function (pre, seq, met) {
      const S = L.newState(); L.rideStart(S, 'stranger', C, true);
      (met || []).forEach(function (id) { S.words[id] = { at: 0, from: 'intro' }; });
      const p = L.deckPre(S, pre, S.ride.show0);
      const show = L.deckJoin(S, C, seq.split('').map(function (c, i) { return { id: 'd' + (10 + i), know: c === 'k' }; }), pre);
      return [p.join(), show.join(), S.ride.aboard.join()];
    };
    check('deck pre: 3 from the level check: they are the strangers, no deck (all aboard)', joinPre(['d0', 'd1', 'd2', 'd3'], ''), ['d0,d1,d2', 'd0,d1,d2', 'd0,d1,d2']);
    check('deck pre: 2 from the level check: the deck adds the 3rd (its last left swipe)', joinPre(['d0', 'd1'], 'kn'), ['d0,d1', 'd0,d1,d11', 'd0,d1,d10,d11']);
    check('deck pre: a word met since, or twice, is not one of them; a deck with no left swipe adds none', joinPre(['d0', 'd0', 'd1'], 'kk', ['d1']), ['d0', 'd0', 'd0,d10,d11']);
    check('deck pre: none: the deck as before', joinPre([], 'nknn')[1], 'd10,d12,d13');
    (function () {   // (the owner) the test of a word said to be known: heard and written, its meaning not known: a new word after all; a slip: neither
      const go = function (res, de, en) {
        const S = L.newState(); L.rideStart(S, 'stranger', C); L.deckJoin(S, C, 'kknnn'.split('').map(function (c, i) { return { id: 'd' + i, know: c === 'k' }; }));
        const c = L.next(S, C, function () { return 0.5; }); if (de) c.two = { e2d: { r: 'almost', ok: de === 1 }, d2e: { r: 'almost', ok: en === 1 } }; L.answer(S, c, res);
        return [S.items['d0|d2e'].step, S.items['d0|e2d'].step, L.isFriend(S, 'd0')].join();
      };
      check('the test: right, or one mistake a side: almost a friend; one side missed: that side one step before almost friends; both: from the start', [go('right', 1, 1), go('almost'), go('wrong', 1, 2), go('wrong', 2, 1), go('wrong', 2, 2), go('skip')], ['5,4,false', '5,4,false', '3,4,false', '5,3,false', '1,1,false', '1,1,false']);
      const hint = function (de, en) {   // (the owner) right with a hint: almost a friend, never a friend
        const S = L.newState(); L.rideStart(S, 'stranger', C); L.deckJoin(S, C, 'kknnn'.split('').map(function (c, i) { return { id: 'd' + i, know: c === 'k' }; }));
        const c = L.next(S, C, function () { return 0.5; }), side = { ok: { r: 'right', ok: true }, hint: { r: 'almost', ok: false, hint: true }, no: { r: 'wrong', ok: false } };
        c.two = { e2d: side[de], d2e: side[en] }; L.answer(S, c, 'almost');
        return [S.items['d0|d2e'].step, S.items['d0|e2d'].step, L.isFriend(S, 'd0')].join();
      };
      check('the test with a hint: that side stays almost friends, no friend made', [hint('hint', 'ok'), hint('ok', 'hint'), hint('hint', 'hint'), hint('hint', 'no'), hint('ok', 'ok')], ['5,4,false', '4,4,false', '4,4,false', '3,4,false', '5,4,false']);
      let made = 0;
      ['stranger', 'friends'].forEach(function (kind) { ['d2e', 'e2d'].forEach(function (dir) { for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) for (const wait of [1, 5, 30]) {
        if (a === 5 && b === 5) continue;
        const S = L.newState(); L.meet(S, [{ id: 'd0' }], 'test'); L.rideStart(S, kind, C); S.ride.easy = ['d0']; S.tier = 'strong';
        S.items['d0|d2e'].step = a; S.items['d0|e2d'].step = b;
        for (let k = 0; k < 6; k++) { S.n += wait; L.answer(S, { type: 'word', id: 'd0', key: 'd0|' + dir, dir: dir, hinted: true }, 'almost'); if (L.isFriend(S, 'd0')) { made++; break; } }
      } }); });
      check('no answer with a hint ever makes a friend, from any step, however often', made, 0);
      const T = L.newState(), W = [{ id: 'n1' }, { id: 'n2' }], K = { words: W, sentences: [], questions: [], singles: {}, lagoon: {}, scenes: [] };
      let x = L.next(T, K, function () { return .5; }); const id = x.id; L.answer(T, x, 'met'); const y = L.cardOf(T, id, 'd2e', K); L.answer(T, y, 'right'); const almost = !L.isFriend(T, id), b = L.cardOf(T, id, 'e2d', K); L.answer(T, Object.assign(b, { back: true }), 'right'); const z = L.cardOf(T, id, 'd2e', K);
      check('a new word: the first time it is asked, its test, then written from the language you know; a friend then: always both sides', [x.type, y.form, y.dir, !!y.check, almost, b.form, b.dir, L.isFriend(T, id), z.form, z.dir, !!z.both, !!z.check], ['intro', 'known', 'e2d', true, true, 'typed', 'e2d', true, 'known', 'e2d', true, false]);
      // (the owner) no word becomes a friend by ear alone: 3 cards after its test it is asked from the language you know
      const back = function (res, two, hinted) {
        const S = L.newState(); L.rideStart(S, 'stranger', C); L.deckJoin(S, C, 'knnn'.split('').map(function (c, i) { return { id: 'd' + i, know: c === 'k' }; }));
        const r5 = function () { return .5; }; let c = L.next(S, C, r5); L.answer(S, c, 'right'); let gap = 0;
        for (; gap < 9; gap++) { c = L.next(S, C, r5); if (c.back) break; L.answer(S, c, c.type === 'intro' ? 'met' : 'wrong'); }
        const was = L.isFriend(S, 'd0'); if (two) c.two = { e2d: two }; if (hinted) c.hinted = true; L.answer(S, c, res);
        return [gap, c.id, c.dir, c.form, was, L.isFriend(S, 'd0')].join();
      };
      check('the test right, then 3 other cards, then from the language you know: right, or one mistake: a friend; more, a hint or a miss: not yet',
        [back('right'), back('almost', { r: 'almost', ok: true }), back('almost', { r: 'almost', ok: false }), back('almost', { r: 'almost', ok: false, hint: true }, true), back('wrong', { r: 'wrong', ok: false })],
        [true, true, false, false, false].map(function (f) { return '3,d0,e2d,typed,false,' + f; }));
    })();
    (function () {   // (the owner) every word swiped right: checked first (its foreign word written); right the first time, a friend
      const rng = function () { return 0.5; };   // (its own: the shared one's turns stay as they were for the tests after it)
      const S = L.newState(); L.rideStart(S, 'stranger', C); const len0 = S.ride.len;
      L.deckJoin(S, C, 'kknkn'.split('').map(function (c, i) { return { id: 'd' + i, know: c === 'k' }; }));
      const c1 = L.next(S, C, rng); L.answer(S, c1, 'right');
      const c2 = L.next(S, C, rng); L.answer(S, c2, 'wrong');
      const c3 = L.next(S, C, rng);
      check('stranger: the words swiped right tested first (heard and written, then its meaning): right almost a friend, wrong one to learn; the ride longer by them',
        [c1.check, c1.dir, c1.form, c1.id, L.isFriend(S, 'd0'), c2.id, L.isFriend(S, 'd1'), c3.type, S.ride.len - len0, S.ride.friends.indexOf('d0') >= 0], [true, 'e2d', 'known', 'd0', false, 'd1', false, 'word', 3, false]);
      L.answer(S, c3, 'met'); L.knowIt(S, c3.id);
      let q = null; for (let k = 0; k < 6 && !q; k++) { const c = L.next(S, C, rng); if (c.id === c3.id) q = c; else L.answer(S, c, c.type === 'intro' ? 'met' : 'right'); }
      let okQ = !!q && q.dir === 'e2d' && !!q.check, q2 = null; if (q) L.answer(S, q, 'right');
      for (let k = 0; k < 8 && !q2; k++) { const c = L.next(S, C, rng); if (c.id === c3.id) q2 = c; else L.answer(S, c, c.type === 'intro' ? 'met' : 'right'); }
      okQ = okQ && !!q2 && !!q2.back; if (q2) L.answer(S, q2, 'right');
      check('stranger: I know it on an intro: no practice, its test a couple of cards later, then from the language you know; right, a friend', [okQ, L.isFriend(S, c3.id)], [true, true]);
    })();
    const S = L.newState(); L.rideStart(S, 'stranger', C); L.deckJoin(S, C, [{ id: 'd0', know: false }]);
    const c = L.next(S, C, rng), r0 = S.ride.res.length;
    L.answer(S, c, 'met');
    check('deck: a stranger met on its intro card: its first step on both sides, a done dot, no run of new words', [c.type, c.id, S.items['d0|d2e'].step, S.items['d0|e2d'].step, S.ride.res.length - r0, S.ride.res[r0], !!S.chainOn], ['intro', 'd0', 1, 1, 1, 1, false]);
  })();
  // Time Traveller: 8 stations, all about its verb's tenses: its matching board, then 7 tense cards of that verb (no word card)
  (function () {
    const T = L.newState(); L.rideStart(T, 'time', course);
    // German heißen: present ×6, past and future of ich, du, er, wir; the past part opened (its forms on the ladder)
    const slots = []; for (let i = 0; i < 14; i++) slots.push({ i: i, t: i < 6 ? 0 : i < 10 ? 1 : 2, pick: [4, 5].indexOf(i) < 0, when: true });
    L.addTense(T, [6, 7, 8, 9].map(function (i) { return 'heißen@' + i; }));
    L.timeWarm(T, true);
    T.tIntro = { 'heißen#1': 1 };   // (a later ride of its tense: its intro cards were on the first)
    T.ride.deck = L.timeDeck(T, 'heißen', slots, 1, rng);
    const seen = [], kinds = {}; let g2 = 0;
    while (!L.rideDone(T) && g2++ < 30) { const c = L.next(T, course, rng); seen.push(c); kinds[c.type] = (kinds[c.type] || 0) + 1; L.answer(T, c, 'right'); }
    check('rides: Time Traveller: 8 stations (its board + 7 cards), then done', [T.ride.len, T.ride.n, T.ride.res.length, seen.length, L.rideDone(T)], [8, 8, 8, 7, true]);
    check('rides: Time Traveller: every card a tense card of its verb (which time, pick, typed), no word card',
      [seen.every(function (c) { return ['twhen', 'tpick', 'tense'].indexOf(c.type) >= 0 && /^heißen@\d+$/.test(c.id) && c.tf; }), kinds.twhen >= 2, kinds.tpick >= 3, kinds.tense],
      [true, true, true, 2]);
    check('rides: Time Traveller: the typed forms are of the tense it opened; its pouch counts the forms right',
      [seen.filter(function (c) { return c.type === 'tense'; }).every(function (c) { const i = +c.id.split('@')[1]; return i >= 6 && i < 10; }), T.ride.tf], [true, 7]);
    const U = L.newState(); L.rideStart(U, 'time', course); L.timeWarm(U, false); L.timeWarm(U, true);
    check('rides: Time Traveller: its board counts once (a miss stays a miss)', [U.ride.n, U.ride.res], [1, [0]]);
    // (the owner) the first ride of a verb's tense: its intro cards first (one per form it asks), then its board, then fewer
    // guessing cards: still 8 stations; a later ride of the same tense: no intro cards
    const slotsP = slots.map(function (x) { return Object.assign({ who: ['ich', 'du', 'er', 'wir', 'ihr', 'sie'][x.i < 6 ? x.i : (x.i - 6) % 4] }, x); });
    const V = L.newState(); L.rideStart(V, 'time', course);
    V.ride.deck = L.timeDeck(V, 'heißen', slotsP, 1, rng);
    const order = [], intro = [], guess = []; let g3 = 0;
    while (V.ride.deck.length && V.ride.deck[0].type === 'tintro' && g3++ < 9) { const c = L.next(V, course, rng); order.push(c.type); intro.push(c.id); L.answer(V, c, 'met'); }
    L.timeWarm(V, true); order.push('board');
    while (!L.rideDone(V) && g3++ < 30) { const c = L.next(V, course, rng); order.push(c.type); guess.push(c.id); L.answer(V, c, 'right'); }
    const ti = intro.map(function (id) { return +id.split('@')[1]; });
    check('rides: Time Traveller first time: intro cards first, then the board, then guessing cards; 8 stations in all, 8 dots',
      [order.slice(0, 4).join(), intro.length, V.ride.n, V.ride.res.length, L.rideDone(V), order.length], ['tintro,tintro,tintro,board', 3, 8, 8, true, 8]);
    check('rides: Time Traveller first time: one intro per form, of its tense and the same person in the others; the guessing cards ask those forms only',
      [new Set(intro).size, ti.some(function (i) { return i >= 6 && i < 10; }), ti.some(function (i) { return i < 6; }), ti.some(function (i) { return i >= 10; }), guess.every(function (id) { return intro.indexOf(id) >= 0; }), guess.every(function (id) { return /^heißen@\d+$/.test(id); })],
      [3, true, true, true, true, true]);
    check('rides: Time Traveller first time: the person met is recorded (per verb, any tense)', [Object.keys(V.tIntro || {}).filter(function (k) { return /^heißen@/.test(k); }).length >= 1, !!(V.tIntro || {})['heißen#1']], [true, false]);
    const met1 = Object.keys(V.tIntro).map(function (k) { return k.split('@')[1]; });
    L.rideStart(V, 'time', course);
    const plan2 = L.timePlan(V, 'heißen', slotsP, 1, rng), again = L.timeDeck(V, 'heißen', slotsP, 1, rng, plan2);
    const in2 = again.filter(function (c) { return c.type === 'tintro'; });
    check('rides: Time Traveller: a later ride meets a new person (its intros), then guessing cards of the persons met only; 8 stations',
      [in2.length, in2.every(function (c) { return met1.indexOf(c.tp.split('@')[1]) < 0; }), again.length,
        again.filter(function (c) { return c.type !== 'tintro'; }).every(function (c) { const x = slotsP[+c.id.split('@')[1]]; return met1.indexOf(x.who) >= 0 || x.who === plan2.who; })],
      [3, true, 7, true]);
    check('rides: Time Traveller: its board holds the new forms and one person met before (at most 6), no other',
      [plan2.board.length <= 6, plan2.intro.every(function (x) { return plan2.board.indexOf(x.i) >= 0; }), plan2.board.every(function (i) { return slotsP[i].who === plan2.who || met1.indexOf(slotsP[i].who) >= 0; }), plan2.board.length > plan2.intro.length], [true, true, true, true]);
    const P1 = L.timePlan(L.newState(), 'heißen', slotsP, 1, rng);
    check('rides: Time Traveller first ride: the board is the 3 forms just met only', [P1.board.length, P1.intro.map(function (x) { return x.t; }).join()], [3, '0,1,2']);
    const W = L.newState(); W.tIntro = {}; ['ich', 'du', 'er', 'wir', 'ihr', 'sie'].forEach(function (w) { W.tIntro['heißen@' + w] = 1; });
    const PA = L.timePlan(W, 'heißen', slotsP, 1, rng);
    check('rides: Time Traveller: every person met: no intros, a board of two of them, the full deck', [PA.who, PA.intro.length, PA.board.length >= 4, L.timeDeck(W, 'heißen', slotsP, 1, rng, PA).length], [null, 0, true, 7]);
  })();
  // Friendship Line: the tier beats one after another, no break cards between them; it ends at 3 new friends
  S = L.newState();
  for (let i = 0; i < 12; i++) { const c = L.next(S, course, rng); L.answer(S, c, i % 3 ? 'right' : 'wrong'); }
  S.queue.push({ type: 'lagoon', why: 'warm' });
  L.rideStart(S, 'friends', course); types = {}; guard = 0;
  while (!L.rideDone(S) && guard++ < 300) { const c = L.next(S, course, rng); types[c.type] = 1; L.answer(S, c, 'right'); }
  check('rides: Friendship Line ends at 3 new friends, with no break card (story, swipe, shop, case)', [S.ride.friends.length >= 3, Object.keys(types).filter(function (k) { return L.isBreak({ type: k }); })], [true, []]);
  // Bond Lane: the words met only: no new word, no tense form, no round (it runs on its own beat)
  S = L.newState();
  for (let i = 0; i < 12; i++) { const c = L.next(S, course, rng); L.answer(S, c, i % 3 ? 'right' : 'wrong'); }
  const metB = Object.keys(S.words).length;
  L.rideStart(S, 'friends', course); types = {}; guard = 0;
  while (!L.rideDone(S) && guard++ < 300) { const c = L.next(S, course, rng); types[c.type] = 1; L.answer(S, c, i2(guard)); }
  function i2(g) { return g % 4 ? 'right' : 'wrong'; }
  const fillB = Object.keys(S.words).length - metB, poolB = Object.keys(S.words).filter(function (id) { return !L.isFriend(S, id); }).length;
  check('rides: Bond Lane: no tense or round card; new words only to fill a small pool (4, 6 or 8 not friends yet, by tier)', [fillB >= 0 && (fillB === 0 || poolB <= 8 + 3), ['tense', 'question', 'sentence', 'grammar', 'story'].filter(function (k) { return types[k]; })], [true, []]);
  // Stranger Express: its word cards in turn the most overdue and the weakest (ladder.js dueCard)
  check('rides: Stranger Express alternates overdue and weakest', [/const weak = meetsOn\(S\) && S\.n % 2 === 1/.test(require('fs').readFileSync(__dirname + '/ladder.js', 'utf8'))], [true]);
  // Bond Lane's focus set: 5/6/7 words by tier, the closest to a friend first
  {
    const B = L.newState(), ws = course.words.slice(0, 12);
    L.meet(B, ws, 'test');
    ws.forEach(function (w, i) { ['d2e', 'e2d'].forEach(function (d) { const it = B.items[w.id + '|' + d]; if (it) it.step = i % 5; }); });   // steps 0..4, in turn
    L.rideStart(B, 'friends', course); B.tier = 'normal';
    const g = Object.keys(L.learnGroup(B)), top = ws.filter(function (w, i) { return i % 5 === 4; }).map(function (w) { return w.id; });
    check('rides: Bond Lane focus set: 6 words (normal), the ones closest to a friend in it', [g.length, top.every(function (id) { return g.indexOf(id) >= 0; })], [6, true]);
    B.tier = 'strong'; const g7 = Object.keys(L.learnGroup(B)).length; B.tier = 'struggling'; const g5 = Object.keys(L.learnGroup(B)).length;
    check('rides: Bond Lane focus set: 5 struggling, 7 strong', [g5, g7], [5, 7]);
  }
  // (the owner) the Build card: three words on one card, once a ride: Bond Lane's 4th card, Stranger Express's last
  {
    const Z = require('./lazyvocab.js'), cc = Object.assign({}, course, { build: function (ids, n) { return ids.slice(0, n); } });
    const ride = function (kind, first, res, steps) {
      const B = L.newState(), out = [];
      if (kind === 'friends') { L.meet(B, words.slice(0, 12), 'test'); words.slice(0, 12).forEach(function (w, i) { ['d2e', 'e2d'].forEach(function (d) { B.items[w.id + '|' + d].step = steps || 1 + i % 4; }); }); }
      L.rideStart(B, kind, cc, first);
      let g = 0, prev = '';
      while (!L.rideDone(B) && g++ < 30) {
        const c = L.next(B, cc, rng);
        if (c.type === 'build') { out.push(B.ride.n); ride.b = { ids: c.ids.slice(), prev: prev, met: B.ride.met.slice(), was: c.ids.map(function (id) { return L.isFriend(B, id); }) }; c.clean = c.ids.slice(0, 2); const st = function () { return c.ids.map(function (id) { return B.items[id + '|e2d'].step + B.items[id + '|d2e'].step; }); }, s0 = st(); L.answer(B, c, 'almost'); ride.up = st().map(function (x, i) { return x - s0[i]; }); ride.fr = c.ids.some(function (id) { return L.isFriend(B, id); }); }
        else { prev = c.id; L.answer(B, c, res); }
      }
      return out.join();
    };
    check('build: Bond Lane: its 4th card, once; never on its first time', [ride('friends', false, 'wrong'), ride('friends', true, 'wrong')], ['4', '']);
    ride('friends', false, 'wrong', 3);
    check('build: three words, none of the card just before, none a friend; built clean: one step up, a slip: none; never a friend by it', [ride.b.ids.length, ride.b.ids.indexOf(ride.b.prev) < 0, ride.b.was.some(Boolean), ride.up, ride.fr], [3, true, false, [1, 1, 0], false]);
    ride('friends', false, 'wrong', 4);
    check('build: a word one step from a friend stays there', [ride.up, ride.fr], [[0, 0, 0], false]);
    check('build: Bond Lane: words never got right: no build card', ride('friends', false, 'wrong', 1), '');
    {   // (the owner: "exactly the same as the last time") ride after ride on the same words
      const B = L.newState(), sets = [], ws = words.slice(0, 14), put = function () { ws.forEach(function (w, i) { ['d2e', 'e2d'].forEach(function (d) { B.items[w.id + '|' + d].step = i < 10 ? 2 + i % 3 : 5; }); }); };
      L.meet(B, ws, 'test');
      for (let k = 0; k < 6; k++) {
        put(); L.rideStart(B, 'friends', cc, false); let g = 0;
        while (!L.rideDone(B) && g++ < 30) { const c = L.next(B, cc, rng); if (c.type === 'build') { sets.push(c.ids.slice()); c.clean = []; L.answer(B, c, 'almost'); } else L.answer(B, c, 'wrong'); }
      }
      check('build: never a word of the last time, and every word before one comes again', [sets.length, sets.some(function (s, i) { return i && s.some(function (id) { return sets[i - 1].indexOf(id) >= 0; }); }), new Set([].concat.apply([], sets.slice(0, 3))).size], [6, false, 9]);
    }
    check('build: Stranger Express: its last card, of the words met on it; not on the first time', [ride('stranger', false, 'wrong'), ride.b.ids.every(function (id) { return ride.b.met.indexOf(id) >= 0; }), ride('stranger', true, 'wrong')], ['8', true, '']);
    check('build: Stranger Express: words that became friends on it too (a good player)', ride('stranger', false, 'right'), '8');
    check('build: any word in two pieces', [['Wohnung', 'de'], ['Hund', 'de'], ['Tee', 'de'], ['ins Bett gehen', 'de'], ['\u05db\u05dc\u05d1', 'he']].map(function (x) { const p = Z.twoParts(x[0], x[1]); return p.a + (p.gap ? '_' : '|') + p.b; }).join(' ') + Z.twoParts('a', 'en'), 'Woh|nung Hu|nd Te|e ins Bett_gehen \u05db\u05dc|\u05d1null');
  }
  // Small Talk Express (kind 'mystery'): sentences and questions of the words met; no new word, no intro, no tense form;
  // the phone rings once, after its last card (before the destination)
  (function () {
    const tw = []; for (let i = 0; i < 30; i++) tw.push({ id: 't' + i });
    const sents = [], qs = [];
    for (let i = 0; i < 10; i++) sents.push({ key: 's' + i, ids: ['t' + i, 't' + (i + 1)] });
    for (let i = 0; i < 6; i++) qs.push({ key: 'q' + i, lvl: 1, aids: ['t' + i], qids: ['t' + (i + 2)] });
    qs.push({ key: 'qx', lvl: 1, aids: ['zz'], qids: ['zy'] });   // its words never met: never on the ride
    const tc = { words: tw, sentences: sents, questions: qs, singles: {}, lagoon: {}, scenes: [] };
    let T = L.newState();
    check('rides: Small Talk Express: not ready with no words met', L.talkReady(T, tc), false);
    for (let i = 0; i < 40 && Object.keys(T.words).length < 12; i++) { const c = L.next(T, tc, rng); L.answer(T, c, 'right'); }
    for (let i = 0; i < 30; i++) { const c = L.next(T, tc, rng); L.answer(T, c, 'right'); }   // (its words a little further on, as after Bond Lane)
    const met = Object.keys(T.words).sort().join();
    const pool = L.talkPool(T, tc);
    check('rides: Small Talk Express: ready with 8+ words met and their sentences and questions', [pool.words >= 8, pool.sent >= 3, pool.qa >= 3, L.talkReady(T, tc)], [true, true, true, true]);
    L.rideStart(T, 'mystery', tc);
    const ty = {}, keys = []; let rings = [], g = 0;
    while (!L.rideDone(T) && g++ < 60) { const c = L.next(T, tc, rng); ty[c.type] = (ty[c.type] || 0) + 1; if (c.key) keys.push(c.key); L.answer(T, c, g % 5 ? 'right' : 'wrong'); if (L.rideCall(T)) rings.push(T.ride.n); }
    if (L.rideCall(T)) rings.push(T.ride.n);
    check('rides: Small Talk Express: no new word met, no intro, tense or grammar card; mostly sentences and questions',
      [Object.keys(T.words).sort().join() === met, T.ride.met.length, ['intro', 'tense', 'grammar', 'story', 'picture', 'scene', 'lagoon'].filter(function (k) { return ty[k]; }), ty.sentence > 0, ty.question > 0, (ty.sentence + ty.question) * 2 >= T.ride.n, keys.indexOf('qx') < 0],
      [true, 0, [], true, true, true, true]);
    check('rides: Small Talk Express: one word card, in the middle (the owner), the weakest side then', [ty.word, keys.findIndex(function (k) { return /\|/.test(k); })], [1, 3]);
    check('rides: Small Talk Express: 7 cards or a round more, the phone rings once after the 3rd (the owner), its sentences counted', [T.ride.n >= 7 && T.ride.n < 10, rings.length, rings[0], T.ride.talk === ty.sentence + ty.question], [true, 1, 3, true]);
  })();
  // Small Talk Express with a part of the words met: a sentence or question with 30% of its words met (in play or looked up)
  // comes at its first form only (put in order, its meaning shown); its words shown count as met (wanted); 2 open the ride,
  // a short ride then; a story's line first
  (function () {
    const tw = []; for (let i = 0; i < 20; i++) tw.push({ id: 'u' + i });
    const sents = [{ key: 'p1', ids: ['u0', 'u1', 'u2'] }, { key: 'p2', ids: ['u3', 'u4', 'u5', 'u6'] }, { key: 'p3', ids: ['u7', 'u8', 'u9'] },
      { key: 'st:x:0', ids: ['u1', 'u10'], story: true, top: 1, hear: false }];
    const qs = [{ key: 'pq', lvl: 1, qids: ['u11', 'u12'], aids: ['u13'] }];
    const tc = { words: tw, sentences: sents, questions: qs, singles: {}, lagoon: {}, scenes: [], front: { u1: 1, u10: 1 } };
    const T = L.newState();
    L.meet(T, [{ id: 'u7' }]);
    check('rides: Small Talk Express: one sentence of a part met: not open', [L.talkPool(T, tc).n, L.talkReady(T, tc)], [1, false]);
    L.lookedUp(T, 'u3'); L.lookedUp(T, 'u10');
    check('rides: Small Talk Express: a word looked up counts as met: 2 sentences, open, a short ride (25% met: not yet)', [L.talkPool(T, tc).n, L.talkReady(T, tc), L.talkLen(T, tc)], [2, true, 6]);
    L.rideStart(T, 'mystery', tc);
    const e = L.next(T, tc, function () { return 0.5; });   // (the owner) the ride's sentence heard and put in order comes before it
    L.answer(T, e, 'right');
    const c = L.next(T, tc, function () { return 0.5; });
    check('rides: Small Talk Express: after the one heard, the story\'s line first, put in order with its meaning shown, its words shown met (wanted)',
      [c.key, c.part, c.form, T.wanted.indexOf('u1') >= 0, T.ride.len], ['st:x:0', true, 'orderSeen', true, 6]);
  })();
})();

// ---- [ear] Small Talk Express: one sentence of every ride heard and put in order (ladder.js earPick)
(function () {
  const L = require('./ladder.js'), rng = function () { return 0.5; };
  const words = 'a b c d e f g h'.split(' ').map(function (id) { return { id: id }; });
  const qs = []; for (let i = 0; i < 8; i++) qs.push({ key: 'q' + i, lvl: 1, aids: ['a'], qids: ['b'] });
  const sn = function (o) { return Object.keys(o).map(function (k) { return { key: k, ids: o[k].split(' ') }; }); };
  const ride = function (known, sents, at, first) {
    const S = L.newState();
    L.meet(S, known.map(function (id) { return { id: id }; }));
    const co = { words: words, sentences: sents, questions: qs, singles: {}, lagoon: {}, scenes: [], pathAt: at ? function (id) { return id === at; } : null };
    L.rideStart(S, 'mystery', co, first);
    const ear = []; let g = 0;
    while (!L.rideDone(S) && g++ < 30) { const c = L.next(S, co, rng); if (c.type === 'sentence' && c.form === 'orderHeard' && !ear.length) ear.push(c.key, !!c.fresh, c.ids.every(function (id) { return S.words[id] || S.wanted.indexOf(id) >= 0; })); L.answer(S, c, 'right'); }
    return ear;
  };
  const all = sn({ known: 'a b', most: 'a b c', less: 'a d e', none: 'f g', here: 'g h' });
  check('small talk: heard and built: a new word in it, the most others known, its words met then', ride(['a', 'b'], all), ['most', true, true]);
  check('small talk: ... one of the station first, even with none of its words known', ride(['a', 'b'], all, 'h'), ['here', true, true]);
  check('small talk: ... none known in any: still one', ride(['a', 'b'], sn({ none: 'f g' })), ['none', true, true]);
  check('small talk: ... all known in all: still one', ride(['a', 'b'], sn({ known: 'a b' })), ['known', false, true]);
  check('small talk: ... a new word of another level only when there is no other', [ride(['a', 'b'], sn({ far: 'a b zz', known: 'a b' }))[0], ride(['a', 'b'], sn({ far: 'a b zz' }))[0]], ['known', 'far']);
  check('small talk: ... the first ride (one round only) too', ride(['a', 'b'], all, null, true), ['most', true, true]);
})();

// ---- [notes] what is typed (answer-check.js): no typed answer of any course holds brackets (a note is shown, never typed)
(function () {
  const A = require('./answer-check.js');
  check('typed answers: no brackets in any course (' + A.COURSES.join(' ') + ')', A.COURSES.filter(function (c) { return A.check(c).bracket.length; }).map(function (c) { return c + ': ' + A.check(c).bracket.slice(0, 3).join('; '); }), []);
  check('typed answers: no slash, "e.g.", "+", "…" or ";" in what is typed', A.COURSES.filter(function (c) { return A.check(c).marks.length; }), []);
  const EN = require('./en-words.js'), byEn = {};
  EN.forEach(function (w) { byEn[w.id] = w; });
  check('typed answers: the English course types "angry", its note "at someone" beside it', [byEn['böse'].de, byEn['böse'].note, byEn['bevor'].de, byEn['bevor'].note, byEn['Bescheid sagen'].de],
    ['angry', 'at someone', 'before', '+ sentence', 'to let someone know']);
})();

// ---- [card sides] a card's direction decides its answer box, its keys and its lines (app.js answerSide), for every course,
// every form of the ladder, short words too (רב: a heard card once spelled its 2 Hebrew letters on the English keys)
(function () {
  const fs = require('fs'), app = fs.readFileSync('./app.js', 'utf8'), cs = fs.readFileSync('./course.js', 'utf8'), L = require('./ladder.js');
  const grab = function (name) {   // a function of app.js, by name, its braces matched
    const at = app.indexOf('function ' + name + '(');
    let i = app.indexOf('{', at), d = 0;
    for (; i < app.length; i++) { if (app[i] === '{') d++; else if (app[i] === '}' && --d === 0) break; }
    return app.slice(at, i + 1);
  };
  const COURSES = eval('(' + cs.match(/const COURSES = (\{[\s\S]*?\n {2}\});/)[1] + ')');
  // a short word of each course: the foreign side, and its meaning
  const SAMPLE = { de: ['ja', 'yes'], es: ['sí', 'yes'], he: ['רב', 'rabbi'], el: ['ναι', 'yes'], ru: ['да', 'yes'], pl: ['tak', 'yes'], en: ['yes', 'ja'], eh: ['father', 'אב'] };
  const P0 = L.DEFAULTS || L.PARAMS || {}, FORMS = (P0.forms) || { e2d: ['intro', 'tiles', 'halfStart', 'halfEnd', 'typed'], d2e: ['intro', 'picture', 'halfStart', 'halfEnd', 'typed', 'listen', 'listen'] };
  const bad = [];
  Object.keys(COURSES).forEach(function (k) {
    const CO = COURSES[k];
    const side = new Function('CO', 'const HE = !!CO.he, FL = CO.id || "de", EL = FL === "el", RU = FL === "ru", SCRIPT = HE || EL || RU, FLC = CO.lang || FL, ML = CO.ml || (FL === "en" ? "de" : "en"), MHE = ML === "he";\n' +
      grab('nonLatinLang') + '\n' + grab('nonLatinText') + '\n' + grab('answerSide') + '\nreturn { answerSide: answerSide, nonLatinText: nonLatinText, FLC: FLC, ML: ML };')(CO);
    ['e2d', 'd2e'].forEach(function (dir) {
      FORMS[dir].forEach(function (form) {
        if (form === 'intro') return;
        const s = side.answerSide(dir === 'e2d'), want = SAMPLE[k][dir === 'e2d' ? 0 : 1], heard = SAMPLE[k][0];
        const tag = k + ' ' + dir + ' ' + form + ': ';
        if (s.lang !== (dir === 'e2d' ? side.FLC : side.ML)) bad.push(tag + 'box ' + s.lang);
        if (side.nonLatinText(want) !== s.script) bad.push(tag + 'the answer "' + want + '" not in the box\'s script');
        if (s.ownKeys !== null && s.ownKeys !== side.nonLatinText(want)) bad.push(tag + 'keys');
        if (form === 'listen' && side.nonLatinText(heard) !== side.nonLatinText(want) && side.nonLatinText(heard) === s.script) bad.push(tag + 'the heard word typed');
      });
    });
  });
  check('card sides: every course, form and direction: box language, keys and answer script agree', bad, []);
  const box = grab('showAnswerBox');
  check('card sides: the box takes its language before anything paints (kbLayout, setPrefix, paintMarks)',
    [box.indexOf('input.lang = side.lang') > 0, box.indexOf('input.lang = side.lang') < box.indexOf('kbLayout('), box.indexOf('input.lang = side.lang') < box.indexOf('setPrefix('), /input\.lang = (?!side\.lang)/.test(box)], [true, true, true, false]);
  (function () {   // (the owner) what a word means in its sentence is the meaning a story shows: עברנו לדירה חדשה is "to move"
    const ST = require('./story.js'), STS = require('./stories.js'), lo = function (x) { return String(x).toLowerCase(); };
    const at = function (c, id, si, form, en) { return ST.mainMeaning(ST.wordHere({ id: 'x', en: en }, STS[c].filter(function (s) { return s.id === id; })[0], si, form, lo)); };
    check('story: a word\'s meaning is the one of its sentence: found in the translation, or named by the story (HERE), else the main one', [
      at('he', 'a2-dira', 0, 'עברנו', ['to pass', 'to cross', 'to move (house)']), at('he', 'b9', 1, 'עולה', ['to go up', 'to cost']),
      at('de', 'b2', 2, 'Sie', ['she', 'they']), at('de', 'b1', 0, 'x', ['zzz', 'qqq'])], ['to move', 'to cost', 'she', 'zzz']);
    const bad = [];
    Object.keys(STS).forEach(function (c) { STS[c].forEach(function (s) { Object.keys(s.h || {}).forEach(function (k) {
      const m = /^(\d+):(.*)$/.exec(k), f = lo(m ? m[2] : k);
      if (!s.s.some(function (x, i) { return (!m || i === +m[1]) && ST.tokens(x[0]).some(function (t) { return lo(t.w) === f; }); })) bad.push(c + ' ' + s.id + ' ' + k);
    }); }); });
    check('story: every meaning named (HERE) is of a word of its story', bad, []);
  })();
  check('story: a word\'s meaning is taken as on its card: any of its meanings, a verb with its "to" or without (abWants, meaningForms)', [/meaningForms\(wordAt\(q\)\)/.test(grab('abWants')), /meaningForms\(w\)/.test(grab('answerTargets')), new Function(grab('meaningForms') + '; return meaningForms({ en: ["to pass", "to move (house)"] });')()], [true, true, ['to pass', 'pass', 'to move', 'move']]);
  check('a new friend (the owner): only then the keys go down, its picture\'s circle flies up into its seat; no picture in sight: a small circle, never a pop-up or a screen of its own',
    [/friendGlide\(\{ id: o\.id/.test(grab('friendPop')), /kbFriend\(\)/.test(grab('friendGlide')), /frSeat\(o\.id\)/.test(grab('friendGlide')), /kbFriend\(\)/.test(grab('rankTab')), /kw-nf|fpKeep/.test(fs.readFileSync('app.js', 'utf8'))], [true, true, true, true, false]);
  check('a word\'s right answer: the keys stay (kbStays: not a sentence, a story, a scene)', [/!on && !friend && kbStays\(current\)/.test(grab('kbFold')), /!c\.sent && !c\.story/.test(grab('kbStays'))], [true, true]);
  check('a friend\'s label: its picture only once the answer is out (frOut), a star before', [/frLabel\(tab, cw, frOut\(\)\)/.test(grab('rankTab')), /!current\.kbOn/.test(grab('frOut'))], [true, true]);
  check('typed sentence: every line of a long one on the card, the hint row up beside its name (ab-tight)', [/ab-tight2/.test(grab('abPaint')), /is-sent/.test(grab('abPaint'))], [true, true]);
check('a word tapped: every wait that ends in going on asks looking() first (the owner: 5 s from the last word, 1 s after a tap elsewhere)', [/LOOK_MS = 5000, LOOK_END = 1000/.test(fs.readFileSync('app.js', 'utf8')), ['autoNext', 'typedNext', 'shownNext', 'abRight', 'storyAutoOn', 'storyOrdPlace', 'storyAskDone'].filter(function (f) { return !/looking\(/.test(grab(f)); }), /afterLook\(/.test(grab('saidNext')), /lookOpen\(\)/.test(grab('wordTip'))], [true, [], true, true]);
check('which is its English, picked wrong: the right one turns green by itself a second later', /\}, 1000\);/.test(grab('orderEnglish')), true);
check('order card: its words, its two answers and its verdict share one place, there from the start (ordRoom), so the picture never moves', [/ordRoom\(tiles, opts/.test(grab('showOrder')), /ordRoom\(tiles/.test(grab('qaPick')), /sceneFit|insertBefore/.test(grab('orderEnglish') + grab('orderCheck') + grab('qaPickDone')), /ordSwap\(/.test(grab('orderEnglish')) && /ordSwap\(/.test(grab('orderCheck'))], [true, true, false, true]);
  check('sentence: its recording fetched ahead (the ride\'s first while the train pulls out), the same card served as looked up', [/aheadRng\(\)/.test(grab('next')), /sentAhead\(\)/.test(grab('roundAnswered')), /ahead\(r\)/.test(fs.readFileSync('rides.js', 'utf8').split('function openRide')[1].slice(0, 300)), /JSON\.parse\(JSON\.stringify\(data\.lad\)\)/.test(grab('sentAhead'))], [true, true, true, true]);
  check('story: a word asked both ways: the keys stay for its second side only (kbOn never left on), down through the next sentence', [/kbOn = true; kbFold\(t\); cur\.kbOn = false;/.test(grab('storyAskHeard')), /kbOn = false/.test(grab('sceneSink'))], [true, true]);
  check('sentence, question said and then typed: its box and keys only after the voice', [/\(choosing\(\) \? qaPick : qaTyped\)\(sentGap/.test(grab('showSentence')), /boxHeard\(/.test(grab('qaTyped')), /afterSpeech\(said\)/.test(grab('boxHeard'))], [true, true, true]);
  check('station finished: its fireworks and fanfare are over before its scene goes, one recording on a phone', [/station: true/.test(fs.readFileSync('pathmap.js', 'utf8')), /KW_FIREWORKS_OFF\(\)/.test(fs.readFileSync('pathmap.js', 'utf8')), /fwClip\(FW_STATION, STATION_NOTES/.test(fs.readFileSync('app.js', 'utf8'))], [true, true, true]);
  check('card sides: the lines keep answers in the box\'s script, a heard card\'s the meaning only (abWants)', [/inBoxScript\(t\) && heard\.indexOf\(t\) < 0/.test(grab('abWants'))], [true]);
  // (the owner) a heard card takes the meaning only: the heard word typed is wrong (no switch to the meaning asked after it),
  // and nothing leads the keys or the lines to it. Every course: the foreign word typed on the meaning side is no answer.
  const sub = grab('submit'), tg = grab('answerTargets');
  check('heard card: the heard word typed is not taken (submit grades the meaning only; the keys lean to the meaning only)',
    [/E\.grade\(word, 'e2d'/.test(sub), /heard-right/.test(sub), /current\.listen && current\.dir === 'd2e'\) return en;/.test(tg), /en\.concat\(de\)/.test(tg)], [false, false, true, false]);
  const FW = { de: { de: 'Tisch', art: 'der', en: ['table'] }, es: { de: 'mesa', art: 'la', en: ['table'] }, pl: { de: 'stół', art: '', en: ['table'] },
    ru: { de: 'стол', art: '', en: ['table'] }, el: { de: 'τραπέζι', art: 'το', en: ['table'] }, he: { de: 'שולחן', art: '', en: ['table'] },
    en: { de: 'table', art: '', ml: 'de', en: ['Tisch'] }, eh: { de: 'table', art: '', ml: 'he', en: ['שולחן'] } };
  check('heard card, every course: the foreign word typed is wrong, the meaning right',
    Object.keys(FW).map(function (k) { const w = Object.assign({ id: 'x' + k }, FW[k]); return k + ' ' + E.grade(w, 'd2e', (w.art ? w.art + ' ' : '') + w.de, [w]).grade + ' ' + E.grade(w, 'd2e', w.de, [w]).grade + ' ' + E.grade(w, 'd2e', w.en[0], [w]).grade; }),
    Object.keys(FW).map(function (k) { return k + ' wrong wrong correct'; }));

  // (the owner) a hint is given where the player is: the right letters typed stay, the wrong ones after them go, and the
  // letter comes right there, never in front of the given end (hintSpot / hintHere, with the page stubbed)
  const mk = new Function('st', 'const HOLE = "\\u2007", HEB = { unfinal: function (s) { return s.replace(/ם/g, "מ").replace(/ן/g, "נ").replace(/ץ/g, "צ").replace(/ף/g, "פ").replace(/ך/g, "כ"); } };\n' +
    'const box = { value: st.typed, focus: function () {}, setSelectionRange: function () {} }, $ = function () { return box; };\n' +
    'const lo = function (s) { return HEB.unfinal(String(s).toLowerCase()); }, guideOn = function () { return true; }, answerTargets = function () { return st.targets; }, hintTargets = answerTargets;\n' +
    'const current = st.current, paintMarks = function () {}, setPrefix = function (p, e) { current.gPre = p; current.gPost = e; };\n' +
    grab('hintSpot').replace(/^/, 'const HINT_POINT = /[\\u0591-\\u05C7]/;\n') + '\n' + grab('hintHere') + '\nreturn function (n, post, dry) { const r = hintHere(n, post, dry); return [r, box.value, current.gPre]; };');
  const hh = function (typed, targets, cur, post, dry) { return mk({ typed: typed, targets: targets, current: cur })(1, post, dry); };
  check('hint at the spot: a wrong letter after right ones goes, the next letter is given there (not at the end)',
    hh('der Bx', ['der Bahnhof'], { word: { art: 'der' }, dir: 'e2d', gPre: 'der ', gPost: 'nhof' }, 'nhof'), [true, 'der B', 'der Ba']);
  check('hint at the spot: nothing typed: the first letter after the article',
    hh('', ['der Bahnhof'], { word: { art: 'der' }, dir: 'e2d', gPre: 'der ', gPost: 'nhof' }, 'nhof'), [true, '', 'der B']);
  check('hint at the spot: all right so far: the next letter, up to the given end and no further',
    [hh('der Ba', ['der Bahnhof'], { word: { art: 'der' }, dir: 'e2d', gPre: 'der ', gPost: 'nhof' }, 'nhof'), hh('der Bah', ['der Bahnhof'], { word: { art: 'der' }, dir: 'e2d', gPre: 'der Bah', gPost: 'nhof' }, 'nhof', true)],
    [[true, 'der Ba', 'der Bah'], [false, 'der Bah', 'der Bah']]);
  check('hint at the spot: English, a space is no letter (the next letter after the gap), and never into the given end',
    [hh('to be', ['to be on the way'], { word: {}, dir: 'd2e', gPre: 'to ', gPost: ' the way' }, ' the way'), hh('to be on', ['to be on the way'], { word: {}, dir: 'd2e', gPre: 'to ', gPost: ' the way' }, ' the way')],
    [[true, 'to be', 'to be o'], [false, 'to be on', 'to ']]);
  check('hint at the spot: Hebrew, a wrong letter before the given end goes (nothing more to give there)',
    hh('שוצ', ['שולחן'], { word: {}, dir: 'e2d', gPre: '', gPost: 'לחן' }, 'לחן'), [true, 'שו', '']);
  check('hint at the spot: Hebrew, one letter more at the spot',
    hh('ש', ['שולחן'], { word: {}, dir: 'e2d', gPre: '', gPost: 'חן' }, 'חן'), [true, 'ש', 'שו']);
})();

// ---- a word tapped: what no card knows (gloss.js), and an English word of the talk (align.js, align-more.js)
(function () {
  const G = require('./gloss.js'), A = require('./align.js'), M = require('./align-more.js'), html = require('fs').readFileSync('index.html', 'utf8');
  const bad = []; Object.keys(G).forEach(function (c) { Object.keys(G[c]).forEach(function (k) { if (!G[c][k] || k !== k.trim() || k !== k.toLowerCase() && !/^[A-Z]/.test(k) || /[=;]/.test(k + G[c][k])) bad.push(c + ' ' + k); }); });
  check('gloss: every form has a meaning, and "schau" its own', [bad, G.de.schau, G.he['היה'], G.es.era], [[], 'look!', 'was', 'was']);
  check('align: every rule has an English and a foreign phrase', Object.keys(M).map(function (c) { return A.rules(M[c]).filter(function (r) { return !r[0] || !r[1].length || r[1].some(function (x) { return !x || /[=;]/.test(x); }); }); }), [[], [], []]);
  const w = ['Schau', 'das', 'ist', 'meine', 'Familie'], m = [['look!'], ['that', 'the'], ['to be'], ['my'], ['family']];
  check('align: Look, this is my family!', A.hints('Look, this is my family!', w, function (i) { return m[i]; }, A.rules(M.de)), w);
  (function () {   // (the owner: "every word that I see in the foreign language will be automatically added to the met words")
    const F = require('./forms.js'), off = [];
    ['de', 'es', 'he'].forEach(function (c) { const ids = {}; require('./stations-' + c + '.js').forEach(function (l) { l.stations.forEach(function (s) { s.ids.forEach(function (id) { ids[id] = 1; }); }); }); const ez = require('./easy.js').of(c); F[c].split(';').forEach(function (x) { const id = x.slice(x.indexOf('=') + 1); if (id !== '-' && !ids[id] && !ez[id]) off.push(c + ' ' + x); }); });
    check('forms: each stands for a word of its course (buena: bueno)', [off, /(^|;)buena=bueno(;|$)/.test(F.es), /(^|;)טובה=טוב(;|$)/.test(F.he)], [[], true, true]);
    const LD = require('./ladder.js'), S = LD.newState(), w = function (id, from, step) { S.words[id] = { at: 0, from: from }; LD.DIRS.forEach(function (d) { S.items[id + '|' + d] = { id: id, dir: d, step: step, due: 1e9 }; }); };
    w('a', 'known', 6); w('b', 'group', 2); S.park.a = 1e9;
    check('ladder: a word the level assumed known, seen in a line: met once, among the easy words that come, no friend yet; another word as it was',
      [LD.seeKnown(S, 'a'), LD.seeKnown(S, 'a'), LD.seeKnown(S, 'b'), LD.seeKnown(S, 'none'), S.words.a.seen, S.words.a.from, S.park.a === undefined, S.items['a|d2e'].due < 100, S.words.b.seen === undefined], [true, false, false, false, 1, 'known', true, true, true]);
    check('align: a word of what to say with no partner in the line shows the course\'s own word (invite: invitar)', A.hints('Invite him for Sunday', ['Ven', 'el', 'domingo'], function (i) { return [['come'], ['the'], ['Sunday']][i]; }, [], function (e) { return /^invite/i.test(e) ? { id: 'invitar' } : null; }).slice(0, 4).map(function (x) { return x.id || x; }), ['invitar', '', 'domingo', 'domingo']);
  })();
  check('gloss, align: loaded before app.js', ['gloss.js', 'forms.js', 'align.js', 'align-more.js'].map(function (f) { const i = html.indexOf('src="' + f); return i > 0 && i < html.indexOf('src="app.js'); }), [true, true, true, true]);
})();
// ---- [alike] a word that looks like its meaning in the player's language comes lower (alike.js): very close 2 levels, fairly 1
(function () {
  const A = require('./alike.js'), fs = require('fs');
  const fresh = function (f) { delete require.cache[require.resolve(f)]; };
  ['./es-words.js', './es-levels.js'].forEach(fresh);
  const ES = require('./es-levels.js').list;
  ['./words.js', './a1.js', './a2.js'].forEach(fresh);
  const DE = require('./a2.js');
  const find = function (W, de) { return W.filter(function (w) { return w.de === de; })[0]; };
  const lv = function (w) { return w.diff === 0 ? '0' : w.lvl; };
  const es = ['candidato', 'túnel', 'financiero', 'finanzas', 'embarazada', 'éxito', 'sensible', 'restaurante'].map(function (x) { return find(ES, x); });
  const de = ['Hotel', 'Schwester', 'Rock', 'Kind', 'See', 'Arm'].map(function (x) { return find(DE, x); });
  const was = es.concat(de).map(lv);
  const dES = A.apply('es', ES), dDE = A.apply('de', DE);
  check('alike: Spanish look-alikes drop (candidato and túnel B1 to A1, financiero B1 to A2, finanzas B2 to A2, restaurante A1 to the first words)',
    [was[0], lv(es[0]), was[1], lv(es[1]), was[2], lv(es[2]), was[3], lv(es[3]), was[7], lv(es[7])], ['B1', 'A1', 'B1', 'A1', 'B1', 'A2', 'B2', 'A2', 'A1', '0']);
  check('alike: false friends keep their level (embarazada, éxito, sensible; German Rock, Kind, See)',
    [lv(es[4]), lv(es[5]), lv(es[6]), lv(de[2]), lv(de[3]), lv(de[4])], [was[4], was[5], was[6], was[10], was[11], was[12]]);
  check('alike: German look-alikes drop (Hotel, Schwester and Arm A1 to the first words)', [lv(de[0]), lv(de[1]), lv(de[5])], ['0', '0', '0']);
  check('alike: many words move, none higher (es ' + dES[1] + '+' + dES[2] + ', de ' + dDE[1] + '+' + dDE[2] + ')', [dES[1] + dES[2] > 500, dDE[1] + dDE[2] > 150, ES.concat(DE).every(function (w) { return !w.lvlWas || ['A1', 'A2', 'B1', 'B2'].indexOf(w.lvl) <= ['A1', 'A2', 'B1', 'B2'].indexOf(w.lvlWas); })], [true, true, true]);
  check('alike: the English word as learned (en, eh) and the Hebrew transliteration (he) are compared',
    [A.score('en', { de: 'hotel', en: ['das Hotel'], ens: ['hotel'] }) === 0, A.score('en', { de: 'about', en: ['circa'], ens: ['about', 'circa'] }) === 1, A.score('he', { tr: 'falafel', en: ['falafel'] }) === 0, A.score('eh', { de: 'internet', mt: 'internet' }) === 0], [true, true, true, true]);
  check('alike: no course without levels moves', [A.apply('el', [{ de: 'τούνελ', en: ['tunnel'], lvl: 'A2' }])[1], A.apply('pl', [{ de: 'tunel', en: ['tunnel'] }])[1]], [0, 0]);
  const html = fs.readFileSync('index.html', 'utf8'), app = fs.readFileSync('app.js', 'utf8'), at = function (f) { return html.indexOf('src="' + f); };
  check('alike: index.html loads alike.js before app.js; app.js applies it for a course with levels before the level pools',
    [at('alike.js') > 0 && at('alike.js') < at('app.js'), app.indexOf('KW_ALIKE.apply') > 0 && app.indexOf('KW_ALIKE.apply') < app.indexOf('const LVS =')], [true, true]);
  ['./es-words.js', './es-levels.js', './words.js', './a1.js', './a2.js'].forEach(fresh);
})();

// ---- (the owner: das Café, stuck at é) every letter of a word or sentence to type has its key, or a plain key that writes it (app.js LOAN)
(function () {
  const app = require('fs').readFileSync('app.js', 'utf8'), row = /keys: ES \? (\[[^\]]*\]) : PL \? Array\.from\("([^"]*)"\) : (\[[^\]]*\])/.exec(app), loan = new Function('return ' + /const LOAN = MARK_BASE \|\| HE \? \{\} : (\{[^}]*\});/.exec(app)[1])();
  const az = Array.from('abcdefghijklmnopqrstuvwxyz'), top = { es: new Function('return ' + row[1])(), pl: Array.from(row[2]), de: new Function('return ' + row[3])() }, bad = [];
  const see = function (c, t) { Array.from(String(t || '').toLowerCase()).forEach(function (ch) { if (/[\p{L}\p{M}]/u.test(ch) && az.indexOf(ch) < 0 && top[c].indexOf(ch) < 0 && !(c === 'de' && loan[ch])) bad.push(c + ' ' + t); }); };
  [['de', './a2.js'], ['de', './en-words.js'], ['de', './eh-words.js'], ['es', './es-words.js']].forEach(function (x) { const m = require(x[1]); (m.WORDS || m).forEach(function (w) { see(x[0], w.de); }); });
  ['de', 'es'].forEach(function (c) { const D = require('./station-lines-' + c + '.js'); D.S.forEach(function (s) { see(c, s[0]); }); D.Q.forEach(function (q) { see(c, q[4]); }); });
  check('keys: every letter to type has its key', bad, []);
  check('keys: e writes the é of das Café, lit and taken everywhere a letter is judged', [loan['é'], (app.match(/loanFor\(/g) || []).length], ['e', 4]);
})();
// ---- (the owner) Greek, Russian and Polish taken out: grey flags, no content left, and the English recordings the other courses took from them kept
(function () {
  const fs = require('fs'), cs = fs.readFileSync('course.js', 'utf8'), ix = fs.readFileSync('index.html', 'utf8'), OUT = ['el', 'ru', 'pl'];
  const off = new Function('return ' + /const OFF = (\{[^}]*\});/.exec(cs)[1])();
  check('taken out: the three flags are off, still in the row, and no course', [Object.keys(off), OUT.every(function (c) { return new RegExp("ORDER = \\[[^\\]]*'" + c + "'").test(cs); }), OUT.some(function (c) { return new RegExp("\\{ id: '" + c + "'").test(cs) || new RegExp('src="(audio-|map-)?' + c + '[-.]').test(ix); }), /if \(OFF\[c\]\) \{ b\.disabled = true;/.test(cs)], [OUT, true, false, true]);
  const left = []; ['audio-sent', 'audio-verb', 'pics/st'].forEach(function (d) { fs.readdirSync(d).forEach(function (f) { if (/^(t-)?(el|ru|pl)-/.test(f)) left.push(d + '/' + f); }); });
  check('taken out: nothing of them left', left.slice(0, 4), []);
  const w = {}; require('vm').runInNewContext(fs.readFileSync('audio-en-words.js', 'utf8'), { self: w });
  check('taken out: every English recording kept from them is there', [w.AUDIO_EN_MORE.length > 200, w.AUDIO_EN_MORE.filter(function (f) { return !fs.existsSync('audio-en/' + f + '.mp3'); })], [true, []]);
  // (the owner: a German square "doesn't speak" at times) der Bart, der Hut and three more had no recording: the browser's or an online voice spoke them, late or not at all
  [['de', './a2.js', 'audio.js', 'AUDIO', 'audio/'], ['he', './he-words.js', 'audio-he.js', 'AUDIO_HE', 'audio-he/'], ['es', './es-words.js', 'audio-es.js', 'AUDIO_ES', 'audio-es/']].forEach(function (c) {
    const W = require(c[1]), o = {}; require('vm').runInNewContext(fs.readFileSync(c[2], 'utf8'), { self: o }); const R = o[c[3]] || {};
    check('every word of ' + c[0] + ' has its recording', [W.length > 1400, W.filter(function (x) { return !R[x.id] || !fs.existsSync(c[4] + R[x.id] + '.mp3'); }).map(function (x) { return x.id; })], [true, []]);
  });
  const eh = require('./eh-words.js').audio;
  check('english for Hebrew speakers: no word without a recording', require('./eh-words.js').filter(function (x) { return !eh[x.id]; }).map(function (x) { return x.de; }), []);
  check('english for Hebrew speakers: every word\'s recording is there', Object.keys(eh).filter(function (k) { return !fs.existsSync(eh[k] + '.mp3'); }), []);
})();
// ---- [wask] the word asked on a sentence: does its meaning stand in the translation? (story.js stands)
(function () {
  const STY = require('./story.js'), w = function (en) { return { en: en }; };
  check('wask: a meaning found in the translation', [STY.stands(w(['the artist']), 'The artist is looking for work.'), STY.stands(w(['artist']), 'The artist is looking for work.'), STY.stands(w(['to go']), 'We went home.'), STY.stands(w(['to pretty (up)', 'pretty']), 'A pretty song.'),
    STY.stands(w(['to stand']), 'I get up at seven.'), STY.stands(w(['die Wolke']), 'Die Wolken am Himmel sind dunkel.')].join(), 'true,true,true,true,false,true');
  const app = require('fs').readFileSync(__dirname + '/app.js', 'utf8');
  check('wask: on sentences and on questions', String(/waskOrder\(/.test(app) && /waskQuestion\(p, item, k\)/.test(app)), 'true');
  // the sentence just built glides to the card's top, its word marked there as a question's is (waskInner); the next card starts clean
  const css = require('fs').readFileSync(__dirname + '/index.html', 'utf8'), set = /function setCard\(cls\)[\s\S]*?classList\.remove\(('heard-right'[^)]*)\)/.exec(app);
  check('wask: the built sentence at the top, marked as a question', [/k\.from \? waskLift\(k\)/.test(app), (app.match(/waskInner\(/g) || []).length, /'w-sen', 'w-long', 'w-left', 'w-right'/.test(set ? set[1] : ''), /\.w-ask\.w-blank \{ color: transparent/.test(css), /ord-line\.w-gone \{ display: none/.test(css)].join(), 'true,3,true,true,true');
})();

// ---- [listen] the listening stories (comprehensible-input/): each one in the list is there with its poster, and none is left out of it
(function () {
  const fs = require('fs'), d = __dirname + '/comprehensible-input/', h = fs.readFileSync(d + 'index.html', 'utf8'), ids = (h.slice(h.indexOf('STORIES = {'), h.indexOf('const $list')).match(/\['[a-z0-9-]+'/g) || []).map(function (x) { return x.slice(2, -1); }).sort();
  check('listen: the list and the folders are the same', ids, fs.readdirSync(d).filter(function (f) { return !/\./.test(f); }).sort());
  const cj = fs.readFileSync(__dirname + '/course.js', 'utf8'), pj = fs.readFileSync(__dirname + '/tools/listen/play.js', 'utf8');
  check('listen: the button into the game knows where each course keeps its game', ['de', 'he', 'es'].filter(function (c) { const m = new RegExp("    " + c + ": \\{[^\\n]*?store: '([^']*)'").exec(cj); return !m || pj.indexOf("'" + c + "': '" + m[1] + "'") < 0; }), []);
  check('listen: the talking flows: no stop inside a sentence (over .6 s)', fs.readdirSync(__dirname + '/tools/listen/out').map(function (x) { return 'out/' + x; }).concat(['tom', 'pendiente', 'twins']).filter(function (x) {
    let v = JSON.parse(fs.readFileSync(__dirname + '/tools/listen/' + x + '/voice.json', 'utf8')); v = v.voice || v;
    const K = v.beat, h = function (t) { for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return K[i - 1][1] + (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]) * (K[i][1] - K[i - 1][1]); return t - K[K.length - 1][0] + K[K.length - 1][1]; };
    return v.lines.some(function (l) { let r = 0, m = 0; for (let k = Math.floor(h(l.a) * 50); k < h(l.b) * 50; k++) { if (v.env.charCodeAt(k) - 48 <= 3) r++; else { m = Math.max(m, r); r = 0; } } return m > 30; });
  }), []);
  check('listen: each with its page and poster', ids.filter(function (x) { return !fs.existsSync(d + x + '/index.html') || !fs.existsSync(d + x + '.webp'); }), []);
})();

check('orders: German only (its rules on a Hebrew or Spanish sentence stopped the card: their verbs are kept another way)', String(/return \[want\]\.concat\(FLC !== 'de' \|\| /.test(require('fs').readFileSync(__dirname + '/app.js', 'utf8'))), 'true');
// ---- [orders] another German order that is right too (story.js orders): only one that is good German
(function () {
  const STY = require('./story.js'), V = require('./verbs.js').VERBS, o = function (de) { const w = de.replace(/[.,!]/g, '').split(' '); if (!/^(Sie|[A-Z]\w+s)$/.test(w[0])) w[0] = w[0].charAt(0).toLowerCase() + w[0].slice(1); return STY.orders(w, V, de).map(function (x) { return x.join(' '); }).join('|'); };
  check('orders: a time or place word moved, the verb second', ['Heute wird es schnell dunkel.', 'Es wird heute schnell dunkel.', 'Heute Abend sehen wir einen Film.', 'Dann sehen wir uns am Wochenende.', 'Meine Freundin ist heute müde.', 'Zuerst hört man den Donner, dann kommt der Regen.'].map(o),
    ['es wird heute schnell dunkel', 'heute wird es schnell dunkel', 'wir sehen heute Abend einen Film', 'wir sehen uns dann am Wochenende', 'heute ist meine Freundin müde', 'man hört zuerst den Donner dann kommt der Regen']);
  check('orders: none where it would be wrong', ['Sie telefoniert sehr oft.', 'Morgen fahre ich früh.', 'Ich bezahle, dann gehen wir.', 'Der erste Winter hier war schwer.', 'Heute ist Mittwoch, morgen ist Donnerstag.', 'Morgen ist mein erster Tag bei der Arbeit.', 'Das macht sie jetzt.', 'Es kommen heute viele Leute.'].map(o).filter(Boolean), []);
})();

// ---- [fresh] courses that begin again for everyone, once (index.html KW_FRESH): theirs go, the others' stay
(function () {
  const h = require('fs').readFileSync('index.html', 'utf8'), i = h.indexOf('window.KW_FRESH = '), src = h.slice(i, h.indexOf('})();', i) + 5);
  const V = /v: (\d+)/.exec(src)[1];
  const store = function (o) { const S = { getItem: function (k) { return k in o ? o[k] : null; }, setItem: function (k, v) { o[k] = String(v); }, removeItem: function (k) { delete o[k]; }, key: function (n) { return Object.keys(o)[n]; } }; Object.defineProperty(S, 'length', { get: function () { return Object.keys(o).length; } }); return S; };
  const run = function (o) { const w = {}; new Function('window', 'localStorage', 'sessionStorage', src.replace(/KW_FRESH\.(v|of)/g, 'window.KW_FRESH.$1'))(w, store(o), store(o['keyword.es.v1'] ? { 'keyword.card.keyword.es.v1': '1' } : {})); return o; };
  const rest = { 'keyword.v1': 'D', 'keyword.rides.de': 'd', 'keyword.days.de': 'd', 'keyword.eh.v1': 'E', 'keyword.rides.eh': 'e', 'keyword.el.v1': 'G', 'kw.call.de': '1', kwMajor: '2' };
  const gone = {}; ['es', 'he'].forEach(function (c) { ['keyword.' + c + '.v1', 'keyword.rides.' + c, 'keyword.round.' + c, 'keyword.round.' + c + '.early', 'keyword.days.' + c, 'keyword.active.' + c, 'keyword.welcome.' + c, 'keyword.intro.' + c, 'keyword.tab.' + c, 'kw.call.' + c, 'kw.storyTap.' + c, 'kw.ordTap.' + c].forEach(function (k) { gone[k] = 'S' + c; }); });
  const after = Object.assign({}, rest, { 'keyword.tab.es': 'fresh' + V, 'keyword.tab.he': 'fresh' + V, kwFresh: V });
  const same = function (a, b) { const f = function (o) { return Object.keys(o).filter(function (k) { return !/^kwOver/.test(k); }).sort().map(function (k) { return k + '=' + o[k]; }).join(); }; check('fresh: ' + b[0], f(a), f(b[1])); };
  same(run(Object.assign({ 'keyword.course': 'es', 'keyword.reset': '3' }, rest, gone)), ['a Spanish player: Spanish and Hebrew gone, every other course as it was, the language asked again', after]);
  same(run(Object.assign({ 'keyword.course': 'de', 'keyword.reset': '3' }, rest, gone)), ['a German player stays in German', Object.assign({ 'keyword.course': 'de', 'keyword.reset': '3' }, after)]);
  same(run(Object.assign({ 'keyword.course': 'es', kwFresh: V, 'kwOld.es': 'x', 'kwOld.he': 'x' }, gone)), ['only once: the new game is never touched, and the copies of the first day go', Object.assign({ 'keyword.course': 'es', kwFresh: V }, gone)]);
  same(run(Object.assign({ 'keyword.course': 'he', 'keyword.reset': '3', kwFresh: String(V - 1) }, rest, gone)), ['raised again: Spanish and Hebrew gone again, German as it was', after]);
  same(run({}), ['a first visit: only the mark', { kwFresh: V }]);
})();
const soonChecks = [];   // (the checks that take a moment: waited for at the end)
// ---- [keep] the second copy and the backup code (keep.js); Start over erases one language only (index.html KW_OWNKEY)
(function () {
  const K = require('./keep.js'), h = require('fs').readFileSync('index.html', 'utf8'), W = {}; new Function('window', /window\.KW_OWNKEY = .*;/.exec(h)[0])(W);
  const store = function (o) { const S = { getItem: function (k) { return k in o ? o[k] : null; }, setItem: function (k, v) { if (S.full && String(v).length > S.full) throw Error('full'); o[k] = String(v); }, removeItem: function (k) { delete o[k]; }, key: function (n) { return Object.keys(o)[n]; } }; Object.defineProperty(S, 'length', { get: function () { return Object.keys(o).length; } }); return S; };
  const game = function (n, f) { const S = { words: { leicht: { from: 'known' } }, items: {} }; for (let i = 0; i < n; i++) { S.words['w' + i] = { at: 0 }; ['d2e', 'e2d'].forEach(function (d) { S.items['w' + i + '|' + d] = { step: i < f ? 5 : 2 }; }); } return JSON.stringify({ lad: S }); };
  const keys = ['keyword.v1', 'keyword.rides.de', 'keyword.round.de.early', 'keyword.lab.de', 'kw.ordTap.de', 'kw.call.de', 'keyword.card.keyword.v1', 'keyword.he.v1', 'keyword.rides.he', 'keyword.es.v1', 'keyword.course', 'kw.swipeHand', 'kwMajor'];
  check('keep: the keys of one language, the same rule in index.html', ['de', 'he'].map(function (c) { return keys.filter(function (k) { return W.KW_OWNKEY(c, k); }).join() + (keys.every(function (k) { return W.KW_OWNKEY(c, k) === K.mine(c, k); }) ? '' : ' differ'); }), ['keyword.v1,keyword.rides.de,keyword.round.de.early,keyword.lab.de,kw.ordTap.de,kw.call.de', 'keyword.he.v1,keyword.rides.he']);
  check('keep: what a save holds', [K.count(game(40, 12)), K.count('{"lad":{"wor'), K.count(null)], [{ n: 40, met: 40, fr: 12 }, null, null]);
  const o = { 'keyword.v1': game(500, 300), 'keyword.rides.de': 'r', 'keyword.tab.de': 't', 'keyword.he.v1': game(9, 0), 'keyword.course': 'de' }, big = K.take(store(o), 'de', 100);
  check('keep: a copy of one language', [big.n, big.fr, Object.keys(big.k).join()], [500, 300, 'keyword.v1,keyword.rides.de']);
  check('keep: it comes back where the save is gone, empty or cannot be read; not over a game, not once erased on purpose', [K.back(null, big, 0), K.back(game(0, 0), big, 0), K.back('{"lad', big, 50), K.back(game(36, 0), big, 0), K.back(null, big, 100), K.back(null, null, 0)], [true, true, true, false, false, false]);
  check('keep: a much smaller save never takes the place of a big copy', [K.step(big, { n: 36 }), K.step(big, { n: 510 }), K.step(big, { n: 480 }), K.step(null, { n: 3 }), K.step({ n: 8 }, { n: 1 })], ['aside', 'put', 'put', 'put', 'put']);
  const n = { 'keyword.v1': game(36, 0), 'keyword.lab.de': 'new', 'keyword.he.v1': 'H', 'kwOver.de': '1' }, S = store(n); const ok = K.write(S, 'de', big, 'm');
  check('keep: written back: the save and its keys, a new mark, the other language untouched', [ok, K.count(n['keyword.v1']).n, n['keyword.rides.de'], n['keyword.lab.de'], n['keyword.he.v1'], n['keyword.tab.de'], n['kwOver.de']], [true, 500, 'r', undefined, 'H', 'm', undefined]);
  const s = { 'keyword.v1': game(5, 0) }, F = store(s); F.full = 2000; check('keep: no room: what was there stays', [K.write(F, 'de', big, 'm'), K.count(s['keyword.v1']).n], [false, 5]);
  const a = require('fs').readFileSync('app.js', 'utf8'), so = a.slice(a.indexOf('  function startOver() {'), a.indexOf('  function startOverInPlace() {'));
  check('Start over: this language only, and never its copy by itself again', [/KW_OWNKEY\(CO\.id, k\)/.test(so), /\^\(keyword\|kw/.test(so), /kwOver\.' \+ CO\.id/.test(so)], [true, false, true]);
  soonChecks.push(K.pack(store(o), 7).then(function (t) { const cut = function (x) { return K.unpack(x).then(function () { return 'read'; }, function () { return 'no'; }); }; return Promise.all([K.unpack('my code:\n' + t.slice(0, 30) + '\n' + t.slice(30)), cut(t.slice(0, -30)), cut('hello')]); }).then(function (r) { check('keep: the backup code: every language back, also with line breaks; a part of one or another text is refused', [r[0].c, r[0].at, Object.keys(r[0].of).join(), r[0].of.de.met, r[0].of.de.fr, r[0].of.he.met, r[1], r[2]], ['de', 7, 'de,he', 500, 300, 9, 'no', 'no']); }));
})();
// ---- [pictures] the other courses take the German pictures by meaning (icons.js KW_ICONS_BY_MEANING, course.js)
(function () {
  const I = require('./icons.js'), fs = require('fs');
  const g = [{ id: 'Regen', en: ['rain'] }, { id: 'Frühling', en: ['spring'] }, { id: 'laufen', en: ['to run'] }, { id: 'Lauf', en: ['run'] }, { id: 'März', en: ['March'] }];
  const ic = { Regen: 'cloud-with-rain', 'Frühling': 'tulip', laufen: 'person-running', Lauf: 'x', 'März': 'tile-cal-mar' };
  const w = [{ id: 'lluvia', en: ['rain'] }, { id: 'manantial', en: ['spring (of water)'] }, { id: 'correr', en: ['to run'] }, { id: 'marzo', en: ['March'] }, { id: 'nube', en: ['rain'] }];
  const got = I.byMeaning(g, ic, w, function (x) { return x.en[0]; }, function (x) { return x.id === 'nube'; });
  check('pictures by meaning: the same main meaning (rain), a doing to a doing (to run), not another note (spring (of water)), no German writing (Mär), a word left out',
    [got.lluvia, got.correr, got.manantial, got.marzo, got.nube], ['cloud-with-rain', 'person-running', undefined, undefined, undefined]);
  const noFile = Object.keys(I.ICONS_EN).filter(function (m) { const f = I.ICONS_EN[m]; return !fs.existsSync(/^pics\//.test(f) ? f + '.webp' : 'icons/' + f + '.png'); });
  check('pictures by meaning: every emoji of ICONS_EN (by English meaning) has its file', noFile, []);
  const g2 = I.byMeaning([], {}, [{ id: 'arana', en: ['spider'] }, { id: 'x', en: ['spider (toy)'] }], function (x) { return x.en[0]; });
  check('pictures by meaning: ICONS_EN serves a word no German picture fits, by its exact main meaning', [g2.arana, g2.x], ['spider', undefined]);
  const cs = fs.readFileSync('course.js', 'utf8');
  check('pictures by meaning: course.js borrows them for the other courses (by the English word in eh), leaving a word its own drawn picture',
    [(cs.match(/root\.ICONS = borrowed\(/g) || []).length, /own\[w\.id\] && own\[w\.id\]\.single/.test(cs)], [2, true]);
})();

// (the owner) the flag's tap is heard on an iPhone: the plane's two recordings, made in plane.js, are really there: not silent, not too loud
(function () {
  const s = require('fs').readFileSync('plane.js', 'utf8'), i = s.indexOf('  function planeSounds()'), out = [];
  new Function('URL', 'Blob', s.slice(i, s.indexOf('  // the plane is heard from the tap on')) + ';planeSounds();')({ createObjectURL: function (b) { out.push(b); return 'x'; } }, function (p) { this.b = p[0]; });
  check('landing: the plane heard at the flag\'s tap: a loop and a coming down, neither silent nor too loud', out.map(function (o) { const v = new Int16Array(o.b.slice(44)), h = 5512; for (let a = 0; a + h <= Math.min(v.length, 3.5 * 11025); a += h) { let q = 0; for (let x = a; x < a + h; x++) q += v[x] * v[x]; const r = Math.sqrt(q / h) / 32767; if (!(r > .03 && r < .3)) return 'bad ' + r; } return 'ok'; }), ['ok', 'ok']);
})();
// (the owner) no pool of easy words (a man, a woman first): a game that has them, never answered, loses them; the first word of a level's
// first station is none of the family's, nor a phrase
(function () {
  const L = require('./ladder.js'), mk = function (a2) {
    const S = L.newState(); L.meet(S, [{ id: 'Mann' }, { id: 'Frau' }, { id: 'jung' }, { id: 'own' }], 'known');
    ['Mann', 'Frau', 'jung', 'own'].forEach(function (id) { L.DIRS.forEach(function (d) { S.items[id + '|' + d].step = 6; }); });
    S.words.own.from = 'level'; S.words.jung.seen = 1; S.queue = [{ type: 'word', id: 'Mann' }, { type: 'word', id: 'own' }];
    if (a2) { L.meet(S, [{ id: 'rest' }], 'known'); S.park.rest = 1e9; }
    return L.fix(S);
  }, a = mk(false), b = mk(true);
  check('easy words: gone at A1 (one seen waits for its card), resting at A2; the answered one stays', [Object.keys(a.words), Object.keys(a.items).length, a.wanted, a.queue.length,
    Object.keys(b.words).length, ['Mann', 'Frau', 'jung', 'own', 'rest'].filter(function (id) { return b.park[id] > 1e6; })], [['own'], 2, ['jung'], 1, 5, ['Mann', 'Frau', 'rest']]);
  check('stations: the first word of each line a game starts at', ['de', 'he', 'es'].map(function (c) { return require('./stations-' + c + '.js').filter(function (l) { return /^(essentials|a1\.2|[ab]2\.1|b1\.1)$/.test(l.id); }).map(function (l) { return l.stations[0].ids[0]; }).join(' '); }),
    ['hallo anrufen witzig', 'שלום להתקשר שפם', 'hola número cantante cartera alma']);
})();
// sound.js: never a sound kept for later (a stalled clock, the page put away and back, a frozen page thawing)
(function () { const save = Date.now; try { const r = require('./tests/sound-test.js'); check('sound: none kept for a burst later', r.bad, 0); } finally { Date.now = save; } })();

// the listening stories of the studio: every one in the list has its page, sound and poster, and was made with the studio.js that is there
(function () { const fs = require('fs'), D = __dirname + '/comprehensible-input/', h = fs.readFileSync(D + 'index.html', 'utf8'), ids = h.slice(h.indexOf('STORIES = {'), h.indexOf('const $list')).match(/\['[a-z0-9-]+'/g).map(function (x) { return x.slice(2, -1); });
  const md = require('crypto').createHash('md5').update(fs.readFileSync(D + 'studio.js')).digest('hex').slice(0, 8), has = function (f) { return fs.existsSync(D + f); };
  check('listening stories: page, sound, poster, the studio.js of today', ids.filter(function (i) { if (!has(i + '/index.html') || !has(i + '.webp')) return true; const p = fs.readFileSync(D + i + '/index.html', 'utf8'); return /^\w\w-/.test(i) && (!has(i + '/story.mp3') || p.indexOf('../studio.js?' + md) < 0); }), []);
  check('listening stories: ten, each of a station of its course', ['de', 'es', 'he'].map(function (c) { const own = ids.filter(function (i) { return i.indexOf(c + '-') === 0; }), st = {}; require('./stations-' + c + '.js').forEach(function (l) { l.stations.forEach(function (x) { st[x.id] = 1; }); }); return own.length === 10 && own.every(function (i) { return st[i.slice(3)]; }); }), [true, true, true]);
})();

// (the owner) "Sie meant you but it expected she": of the words written the same, the one the sentence's translation means
(function () {
  const STY = require('./story.js'), lo = function (x) { return String(x).toLowerCase(); };
  const de = [{ id: 'sie', de: 'sie', en: ['she'] }, { id: 'Sie', de: 'Sie', en: ['you (formal)'] }, { id: 'sie pl', de: 'sie', en: ['they'] }], es = [{ id: 'este', de: 'este', en: ['this'] }, { id: 'el este', de: 'este', en: ['east'] }];
  const D = STY.index(de, null, lo), S = STY.index(es, null, lo), t = function (id, w, I, fl, en, first) { return STY.twin(id, w, I, lo, fl, en, first); };
  check('same spelling: the word the translation means', [t('sie', 'Sie', D, 'de', 'What is your name? Where do you live?', true), t('Sie', 'Sie', D, 'de', 'She is my sister.', true), t('sie', 'sie', D, 'de', 'They are at home.', false),
    t('el este', 'este', S, 'es', 'This summer we go to the sea.', false), t('este', 'este', S, 'es', 'The sun rises in the east.', false)], ['Sie', 'sie', 'sie pl', 'este', 'el este']);
})();
// (the owner) Hebrew: the other shape of a letter is right (מ for ם), written as the answer writes it, and one key alone is lit
(function () {
  const app = require('fs').readFileSync(__dirname + '/app.js', 'utf8'), src = app.match(/function heEnd\(k, want\) \{.*\}/)[0];
  const f = new Function('HEKB', 'lo', src + '; return heEnd;'), fin = { 'ם': 'מ', 'ן': 'נ', 'ץ': 'צ', 'ף': 'פ', 'ך': 'כ' }, lo = function (x) { return fin[x] || x; }, h = f(true, lo);
  check('Hebrew finals: either shape taken, another letter not', [h('מ', 'ם'), h('ם', 'מ'), h('פ', 'ף'), h('ם', 'ם'), h('נ', 'ם'), f(false, lo)('מ', 'ם')], [true, true, true, false, false, false]);
})();
// (the owner) a ride can be left at any card; a finger to the right brings the last card back; no map
(function () {
  const rd = function (f) { return require('fs').readFileSync(__dirname + '/' + f, 'utf8'); }, app = rd('app.js'), R = rd('rides.js'), H = rd('index.html');
  check('rides: each kind of bar has the title and the way out', [(R.match(/barEl\.innerHTML = wayHTML\(\)/g) || []).length, (R.match(/wayOn\(barEl\)/g) || []).length, /leave: leave, title: rideTitle/.test(R), /KW_RIDES\.title\(\)/.test(rd('live.js')), /root\.KW_RIDES\.leave\(\)/.test(rd('intro.js'))], [3, 3, true, true, true]);
  check('swipe: to the right the card before, to the left on', [/else if \(\(dx > 0\) !== \(document\.documentElement\.dir === 'rtl'\)\) \{[^\n]*historyBack\(\)/.test(app), /slideFromX = dx; const went = skipCard\(\)/.test(app)], [true, true]);
  check('swipe back: the cards of several words are among the last ones', [/pc\.build \? pc\.ids\.map/.test(app), /c\.sort\.match \? c\.sort\.items/.test(app)], [true, true]);
  check('no map: neither its button nor its script', [/id="mapBtn"/.test(H), /src="map\.js/.test(H)], [false, false]);
})();

Promise.all(soonChecks).catch(function (e) { check('a check that takes a moment: ' + e.message, 1, 0); }).then(function () {
  console.log(failed ? failed + ' FAILED' : 'all passed');
  process.exit(failed ? 1 : 0);
});
