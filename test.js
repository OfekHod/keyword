// Run with: node test.js
const E = require('./engine.js');
const ALLW = require('./a1.js');
// The shipped start is larger (8/4/4 and quicker growth); the older tests were written with the first numbers and keep them.
const SHIPPED = Object.assign({}, E.DEFAULTS);
Object.assign(E.DEFAULTS, { wave1: 4, wave2: 3, wave3: 3, waveThreshold: 0.5, expansionThreshold: 0.6, wordsPerExpansion: 3, maxLearning: 15, cooldown: 3 });
// The older tests set and answer both cards of a word, so they run without the one-way function words;
// those have their own tests at the end.
const WORDS = ALLW.filter(function (w) { return !w.fn; });
WORDS.skipped = ALLW.skipped;
WORDS.forEach(function (w) { w.priority = !!w.mine; });
// A function word has no English -> German card; the tests that set cards by hand get a throwaway one.
const realCard = E.card;
E.card = function (s, id, d) { return realCard(s, id, d) || { c: 0, right: 0, wrong: 0, last: 0 }; };
const P = Object.assign({}, E.DEFAULTS, { masterGap: 0, quickWindow: 0, burstCount: 0, listenShare: 0, wave1: 0, byDifficulty: 0, freezeCards: 0 }); // the rest rule and the quick-repeat rule have their own tests at the end
let NOW = 1e12;                      // a fixed clock, moved by hand in the fading tests
E.setClock(function () { return NOW; });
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

// confidence maths
(function () {
  const s = E.newState();
  E.expandIfReady(s, WORDS, P);
  check('initial pool size', s.introduced.length >= 5 && s.introduced.length <= 7, true);
  const id = s.introduced[0];
  const seen = [];
  for (let i = 0; i < 5; i++) seen.push(Math.round(E.answer(s, id, 'd2e', 'correct', P).after * 100));
  check('five correct answers', seen, [38, 60, 74, 83, 89]);
  check('one direction is not mastery', E.isMastered(s, id, P), false);
  check('wrong answer halves', Math.round(E.answer(s, id, 'd2e', 'wrong', P).after * 100), 44);
  const w2 = s.introduced[1];
  E.answer(s, w2, 'd2e', 'wrong', P);
  check('one miss is not weak', E.isWeak(s, w2, 'd2e', P), false);
  E.answer(s, w2, 'd2e', 'wrong', P);
  check('two misses in a row is weak', E.isWeak(s, w2, 'd2e', P), true);
  check('weakness is per direction', E.isWeak(s, w2, 'e2d', P), false);
  E.answer(s, w2, 'd2e', 'correct', P);
  check('a correct answer clears it', E.isWeak(s, w2, 'd2e', P), false);
  check('almost gives half gain', Math.round(E.answer(s, id, 'e2d', 'almost', P).after * 1000), 216);
})();

// a simulated learner who knows a word after a few exposures
(function () {
  let seed = 12345;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const s = E.newState();
  const exposures = {};
  let last = null, immediateRepeats = 0, cooldownBreaks = 0, questions = 0, intros = 0, review = 0;
  const history = [];
  for (let step = 0; step < 40000; step++) {
    E.expandIfReady(s, WORDS, P);
    const next = E.pick(s, P, rng);
    const hold = Math.min(P.cooldown, Math.max(0, s.introduced.length - 2));
    if (hold && history.slice(-hold).indexOf(next.wordId) !== -1) cooldownBreaks++;
    if (next.wordId === last) immediateRepeats++;
    last = next.wordId;
    history.push(next.wordId);
    if (next.type === 'intro') { intros++; E.markShown(s, next.wordId, P); continue; }
    questions++;
    const key = next.wordId + next.dir;
    exposures[key] = (exposures[key] || 0) + 1;
    if (E.card(s, next.wordId, next.dir).c >= P.masteredAt) review++;
    const knows = exposures[key] > 2 && rng() < 0.9;
    E.answer(s, next.wordId, next.dir, knows ? 'correct' : 'wrong', P);
  }
  const st = E.stats(s, WORDS, P);
  console.log('simulation:', JSON.stringify({
    questions: questions, intros: intros, pool: st.pool, mastered: st.mastered,
    a1Percent: Math.round(st.a1Percent * 10) / 10, reviewShare: Math.round((100 * review) / questions) + '%'
  }));
  check('no word twice in a row', immediateRepeats, 0);
  check('cooldown respected', cooldownBreaks, 0);
  check('every introduced word was shown first', intros, st.pool);
  check('pool reached the whole list', st.pool, WORDS.length);
  check('pool never exceeds the word list', st.pool <= WORDS.length, true);
})();

// topics
(function () {
  check('words from the notes', WORDS.filter(function (w) { return w.mine; }).length, 171);
  console.log('total words:', WORDS.length, '| A1:', WORDS.filter(function (w) { return w.lvl === 'A1'; }).length,
    '| topics:', new Set(WORDS.map(function (w) { return w.topic; })).size, '| skipped duplicates:', WORDS.skipped.join(', ') || 'none');
  check('every word has a topic', WORDS.filter(function (w) { return !w.topic || w.topic === 'General'; }).length, 0);
  let seed = 7;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const s = E.newState();
  let longestRun = 0, run = 0, prev = '', longestTopic = '';
  const batches = [];
  for (let b = 0; b < 400; b++) {
    const ids = b === 0 ? E.expandIfReady(s, WORDS, P, rng) : (function () {
      s.introduced.slice(-P.expansionWindow).forEach(function (id) { E.DIRS.forEach(function (d) { E.card(s, id, d).c = 0.9; }); });
      return E.expandIfReady(s, WORDS, P, rng);
    })();
    if (!ids.length) break;
    batches.push(ids.map(function (id) { return byId[id].topic; }));
    ids.forEach(function (id) {
      const t = byId[id].topic;
      if (t === prev) run++; else { run = 1; prev = t; }
      if (run > longestRun) { longestRun = run; longestTopic = t; }
    });
  }
  console.log('first batches:', batches.slice(0, 6).map(function (b) {
    const c = {}; b.forEach(function (t) { c[t] = (c[t] || 0) + 1; });
    return Object.keys(c).map(function (t) { return t + ' x' + c[t]; }).join(', ');
  }).join(' | '));
  check('all words introduced through topics', s.introduced.length, WORDS.length);
  console.log('longest run of one topic:', longestRun, longestTopic);
  check('never more than 10 words of one topic in a row (plus a look-alike or two)', longestRun <= 12, true);
  const pos = {};
  s.introduced.forEach(function (id, i) { pos[id] = i; });
  const notes = WORDS.filter(function (w) { return w.mine; }).map(function (w) { return pos[w.id]; }).sort(function (a, b) { return a - b; });
  console.log('notes words: median position', notes[85], 'of', WORDS.length, '(unboosted would be about', Math.round(WORDS.length / 2) + ')');
  check('words from the notes arrive earlier than average', notes[85] < WORDS.length / 3, true);
  const gaps = [['Lied', 'Leid'], ['schon', 'schön'], ['kaufen', 'laufen']].map(function (p) { return Math.abs(pos[p[0]] - pos[p[1]]); });
  // "nach" has several lookalikes and only two come along, so any of them counts.
  gaps.push(Math.min.apply(null, WORDS.filter(function (w) { return w.id !== 'nach' && E.lookalike(byId['nach'], w); })
    .map(function (w) { return Math.abs(pos['nach'] - pos[w.id]); })));
  console.log('lookalike gaps (Lied/Leid, schon/schön, kaufen/laufen, nach/nearest lookalike):', gaps.join(', '));
  check('lookalikes arrive together', gaps.every(function (g) { return g <= 3; }), true);
  check('synonym asks for a retry', E.grade(byId['leben'], 'e2d', 'wohnen', WORDS).grade, 'retry');
  check('begin: anfangen for beginnen is a retry', E.grade(byId['beginnen'], 'e2d', 'anfangen', WORDS).grade, 'retry');
})();

// class mode: only class words are asked and added, on the shared state
(function () {
  let seed = 99;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const only = {};
  WORDS.forEach(function (w) { if (w.mine) only[w.id] = true; });
  const s = E.newState();
  for (let i = 0; i < 40; i++) {            // some regular play first
    E.expandIfReady(s, WORDS, P, rng);
    const n = E.pick(s, P, rng);
    if (n.type === 'intro') E.markShown(s, n.wordId, P); else E.answer(s, n.wordId, n.dir, 'correct', P);
  }
  const regularPool = s.introduced.length;
  let outside = 0, asked = 0;
  for (let i = 0; i < 600; i++) {           // then class mode
    E.expandIfReady(s, WORDS, P, rng, only);
    const n = E.pick(s, P, rng, only, only);
    if (!only[n.wordId]) outside++;
    if (n.type === 'intro') E.markShown(s, n.wordId, P); else { asked++; E.answer(s, n.wordId, n.dir, 'correct', P); }
  }
  const added = s.introduced.slice(regularPool);
  check('class mode asks only class words', outside, 0);
  check('class mode adds only class words', added.filter(function (id) { return !only[id]; }).length, 0);
  check('class mode grows the shared pool', added.length > 10, true);
  const st = E.stats(s, WORDS, P, only), all = E.stats(s, WORDS, P);
  console.log('class mode: pool', regularPool, '->', s.introduced.length, '| class words in play', st.pool, 'of', st.pool + st.remaining, '| mastered overall', all.mastered);
  check('regular mode sees the words added in class mode', all.pool, s.introduced.length);
})();

// direction runs: five questions one way, then five the other
(function () {
  let seed = 5;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const s = E.newState(), dirs = [];
  for (let i = 0; i < 700; i++) {
    E.expandIfReady(s, WORDS, P, rng);
    const n = E.pick(s, P, rng);
    if (n.type === 'intro') { E.markShown(s, n.wordId, P); continue; }
    dirs.push(n.dir);
    E.answer(s, n.wordId, n.dir, rng() < (n.dir === 'd2e' ? 0.9 : 0.6) ? 'correct' : 'wrong', P);
  }
  const runs = [];
  dirs.forEach(function (d, i) { if (i && d === dirs[i - 1]) runs[runs.length - 1]++; else runs.push(1); });
  runs.pop(); // the last run may be cut off
  console.log('direction runs: first', dirs.slice(0, 12).join(' '), '| run lengths', Array.from(new Set(runs)).sort(function (a, b) { return a - b; }).join(','),
    '| to English', dirs.filter(function (d) { return d === 'd2e'; }).length, 'to German', dirs.filter(function (d) { return d === 'e2d'; }).length);
  check('starts with German to English', dirs[0], 'd2e');
  check('a run is 3 questions', P.directionRun, 3);
  check('every run is a multiple of three', runs.every(function (r) { return r % 3 === 0; }), true);
  check('finished runs are counted (the picture round after each cycle)', s.runsDone >= runs.length - 2 && s.runsDone <= dirs.length / 3, true);
  const mixed = Object.assign({}, P, { directionRun: 0 }), s2 = E.newState(), d2 = [];
  for (let i = 0; i < 200; i++) {
    E.expandIfReady(s2, WORDS, mixed, rng);
    const n = E.pick(s2, mixed, rng);
    if (n.type === 'intro') { E.markShown(s2, n.wordId, mixed); continue; }
    d2.push(n.dir); E.answer(s2, n.wordId, n.dir, 'correct', mixed);
  }
  let switches = 0; d2.forEach(function (d, i) { if (i && d !== d2[i - 1]) switches++; });
  check('0 mixes the directions', switches > 40, true);
})();

// weak cards and the lagging direction are asked more often
(function () {
  let seed = 31;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const Q = Object.assign({}, P, { directionRun: 0, cooldown: 0, initialWords: 8, similarTogether: 0 });
  function counts(prepare) {
    const s = E.newState();
    E.expandIfReady(s, WORDS, Q, rng);
    s.introduced.forEach(function (id) { s.shown[id] = true; E.DIRS.forEach(function (d) { E.card(s, id, d).c = 0.2; }); });
    prepare(s);
    const n = {};
    for (let i = 0; i < 20000; i++) { const p = E.pick(s, Q, rng); const k = p.wordId + '|' + p.dir; n[k] = (n[k] || 0) + 1; }
    return { n: n, ids: s.introduced };
  }
  let r = counts(function (s) { E.card(s, s.introduced[0], 'd2e').miss = 2; });
  let ratio = r.n[r.ids[0] + '|d2e'] / r.n[r.ids[1] + '|d2e'];
  console.log('weak card vs an equal card that is not weak:', ratio.toFixed(2) + 'x');
  check('a weak card is asked about 3 times more', ratio > 2.5 && ratio < 3.5, true);
  r = counts(function (s) { E.card(s, s.introduced[0], 'd2e').right = 2; });
  ratio = r.n[r.ids[0] + '|e2d'] / r.n[r.ids[1] + '|e2d'];
  console.log('direction that is 2 questions behind vs a balanced card:', ratio.toFixed(2) + 'x');
  check('the lagging direction is asked about 2.25 times more', ratio > 1.9 && ratio < 2.6, true);
})();

// A2 mode: the A2 list loads on top, its new words stay out of the normal
// pool, and A2 mode asks and adds only A2 words.
(function () {
  const ALL = require('./a2.js');           // the same list, now with the A2 words
  const ids = {};
  let dup = 0;
  ALL.forEach(function (w) { if (ids[w.id]) dup++; ids[w.id] = true; });
  const a2 = {}, a1 = {};
  ALL.forEach(function (w) { if (w.a2) a2[w.id] = true; if (!w.a2new) a1[w.id] = true; });
  const nA2 = Object.keys(a2).length, nNew = ALL.filter(function (w) { return w.a2new; }).length;
  console.log('with A2: total', ALL.length, '| A1', ALL.filter(function (w) { return w.lvl === 'A1'; }).length,
    '| A2 words', nA2, '| new A2 words', nNew);
  check('no duplicate ids', dup, 0);
  check('every word has a meaning and a topic', ALL.every(function (w) { return w.en.length && w.en.every(function (e) { return e.trim(); }) && w.topic; }), true);
  check('A2 has several hundred words', nA2 > 500, true);
  check('new A2 words are level A2', ALL.every(function (w) { return !w.a2new || (w.lvl === 'A2' && w.a2 && !w.mine); }), true);
  check('reflexive verb accepts the bare verb', E.grade(ALL.find(function (w) { return w.id === 'sich freuen'; }), 'e2d', 'freuen', ALL).grade !== 'wrong', true);
  let seed = 5;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function run(only, n) {
    const s = E.newState();
    let outside = 0;
    for (let i = 0; i < n; i++) {
      E.expandIfReady(s, ALL, P, rng, only);
      const k = E.pick(s, P, rng, null, only);
      if (!only[k.wordId]) outside++;
      if (k.type === 'intro') E.markShown(s, k.wordId, P); else E.answer(s, k.wordId, k.dir, 'correct', P);
    }
    return { outside: outside, pool: s.introduced.length, stats: E.stats(s, ALL, P, only) };
  }
  const n = run(a1, 1500), m = run(a2, 1500);
  console.log('normal mode pool', n.pool, '| A2 mode pool', m.pool, 'remaining', m.stats.remaining);
  check('normal mode never brings in a new A2 word', n.outside, 0);
  check('A2 mode asks only A2 words', m.outside, 0);
  check('A2 mode grows', m.pool > 30, true);
  check('A2 remaining counts A2 words only', m.stats.remaining, nA2 - m.pool);
})();

(function () {
  const s = E.newState();
  E.expandIfReady(s, WORDS, P, Math.random);
  const id = s.introduced.filter(function (x) { return realCard(s, x, 'e2d'); })[0];
  E.card(s, id, 'e2d').c = 0.5;
  const r = E.answer(s, id, 'e2d', 'article', P);
  check('article slip loses a little', Math.abs(r.after - 0.45) < 1e-9, true);
  check('article slip is not counted as a miss', E.card(s, id, 'e2d').miss, 0);
})();

// fading with time, the refund after a break, and no repeat within a run
(function () {
  const DAY = 864e5;
  const s = E.newState();
  let seed = 3;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  E.expandIfReady(s, WORDS, P, rng);
  const id = s.introduced[0], c = E.card(s, id, 'd2e');
  c.c = 0.9; c.t = NOW; c.h = 1;
  NOW += DAY;
  check('one half-life halves the confidence', Math.abs(E.conf(c, P) - 0.45) < 1e-9, true);
  NOW += DAY;
  check('two half-lives leave a quarter', Math.abs(E.conf(c, P) - 0.225) < 1e-9, true);
  NOW -= DAY;
  let r = E.answer(s, id, 'd2e', 'correct', P);
  check('right after a break: fading undone, then the gain', Math.abs(r.after - (0.9 + 0.35 * 0.1)) < 1e-9 && r.refunded, true);
  check('and the half-life doubles', c.h, 2);
  NOW += 2 * DAY;
  check('the longer half-life fades more slowly', Math.abs(E.conf(c, P) - r.after / 2) < 1e-9, true);
  r = E.answer(s, id, 'd2e', 'wrong', P);
  check('wrong after a break: no refund, halved from the faded value', Math.abs(r.after - r.before / 2) < 1e-9 && !r.refunded, true);
  check('and the half-life shrinks again', c.h, 1);
  c.c = 0.5; c.t = NOW; c.h = 4;
  NOW += 0.5 * DAY;                         // well short of half of 4 days
  r = E.answer(s, id, 'd2e', 'correct', P);
  check('right without a real break: no refund, half-life kept', !r.refunded && c.h === 4, true);
  const off = Object.assign({}, P, { halfLifeStart: 0 });
  c.c = 0.8; c.t = NOW; NOW += 30 * DAY;
  check('fading can be switched off', E.conf(c, off), 0.8);
  // mastered once, faded since
  const s2 = E.newState();
  E.expandIfReady(s2, WORDS, P, rng);
  const w = s2.introduced[0];
  E.DIRS.forEach(function (d) { const k = E.card(s2, w, d); k.c = 0.95; k.t = NOW; k.h = 1; });
  E.upgrade(s2, P);
  check('upgrade notes mastered words', E.stats(s2, WORDS, P).mastered, 1);
  NOW += 3 * DAY;
  const st = E.stats(s2, WORDS, P);
  check('a faded word leaves the mastered count and waits for a refresh', st.mastered === 0 && st.refresh === 1, true);
  // no repeat of a correctly answered card within one run
  const s3 = E.newState();
  let repeats = 0, asked = 0;
  for (let i = 0; i < 3000; i++) {
    E.expandIfReady(s3, WORDS, P, rng);
    const before = s3.run && s3.run.left > 0 ? (s3.run.done || []).slice() : [];
    const k = E.pick(s3, P, rng);
    if (k.type === 'intro') { E.markShown(s3, k.wordId, P); continue; }
    if (s3.introduced.length >= 8) { asked++; if (before.indexOf(k.wordId) !== -1) repeats++; }
    E.answer(s3, k.wordId, k.dir, rng() < 0.8 ? 'correct' : 'wrong', P);
  }
  console.log('repeats of a correctly answered card inside a run:', repeats, 'of', asked, 'questions');
  check('a correct card is not asked again in the same run', repeats, 0);
})();

// mastering needs a right answer after a rest, and a rested word is asked first
(function () {
  const G = Object.assign({}, E.DEFAULTS, { quickWindow: 0, burstCount: 0, wave1: 0, freezeCards: 0 }), MIN = 60000;
  let seed = 11;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const s = E.newState();
  E.expandIfReady(s, WORDS, G, rng);
  s.introduced.forEach(function (id) { s.shown[id] = true; });
  const id = s.introduced[0];
  for (let i = 0; i < 8; i++) { E.answer(s, id, 'd2e', 'correct', G); E.answer(s, id, 'e2d', 'correct', G); NOW += 1000; }
  check('confidence alone does not master a word', E.isMastered(s, id, G), false);
  check('it is pending instead', E.isPending(s, id, G) && E.stats(s, WORDS, G).pending === 1, true);
  check('and not yet due', E.isDue(s, id, G), false);
  let early = 0;
  s.recent = [];
  for (let i = 0; i < 200; i++) { s.run = null; if (E.pick(s, G, rng).wordId === id) early++; }
  check('a resting word is left alone', early, 0);
  NOW += 5 * MIN;
  check('after 5 minutes it is due', E.isDue(s, id, G), true);
  let first = 0;
  for (let i = 0; i < 200; i++) { s.run = null; if (E.pick(s, G, rng).wordId === id) first++; }
  check('a rested word is asked first', first, 200);
  E.answer(s, id, 'd2e', 'correct', G);
  check('a right answer after the rest masters it', E.isMastered(s, id, G), true);
  E.answer(s, id, 'd2e', 'wrong', G);
  check('a wrong answer takes the proof away', !!s.proof[id], false);
  const old = E.newState();
  E.expandIfReady(old, WORDS, G, rng);
  delete old.proof;
  E.DIRS.forEach(function (d) { E.card(old, old.introduced[0], d).c = 0.95; });
  E.upgrade(old, G);
  check('a saved game keeps its mastered words', E.isMastered(old, old.introduced[0], G), true);
})();

// a right answer within a minute of the word's last answer earns half
(function () {
  const Q = Object.assign({}, E.DEFAULTS, { wave1: 0 });
  const s = E.newState();
  E.expandIfReady(s, WORDS, Q, Math.random);
  const id = s.introduced[0];
  let r = E.answer(s, id, 'd2e', 'correct', Q);
  check('first answer: full gain', Math.abs(r.after - (0.05 + 0.35 * 0.95)) < 1e-9 && !r.quick, true);
  NOW += 30000;
  r = E.answer(s, id, 'e2d', 'correct', Q);
  check('other direction 30 s later: half gain', Math.abs(r.after - (0.05 + 0.175 * 0.95)) < 1e-6 && r.quick, true);
  NOW += 61000;
  const b = E.conf(E.card(s, id, 'd2e'), Q);
  r = E.answer(s, id, 'd2e', 'correct', Q);
  check('after more than a minute: full gain again', Math.abs(r.after - (b + 0.35 * (1 - b))) < 1e-9 && !r.quick, true);
})();

// three right answers to one card within 5 minutes: it stays away for 5 minutes
(function () {
  const B = Object.assign({}, E.DEFAULTS, { masterGap: 0, cooldown: 0, directionRun: 0, initialWords: 6, wave1: 0, freezeCards: 0 }), MIN = 60000;
  let seed = 21;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const s = E.newState();
  E.expandIfReady(s, WORDS, B, rng);
  s.introduced.forEach(function (id) { s.shown[id] = true; });
  const id = s.introduced[0];
  function seen(n) { let k = 0; for (let i = 0; i < n; i++) { const p = E.pick(s, B, rng); if (p.wordId === id && p.dir === 'd2e') k++; } return k; }
  E.answer(s, id, 'd2e', 'wrong', B); NOW += 20000;
  E.answer(s, id, 'd2e', 'correct', B); NOW += 20000;
  E.answer(s, id, 'd2e', 'wrong', B); NOW += 20000;
  let r = E.answer(s, id, 'd2e', 'correct', B); NOW += 20000;
  check('two right answers (and any number of wrong ones) do not block', !r.blocked && seen(600) > 0, true);
  r = E.answer(s, id, 'd2e', 'correct', B);
  check('the third right answer within 5 minutes blocks the card', r.blocked && seen(600), 0);
  let other = 0;
  for (let i = 0; i < 600; i++) { const p = E.pick(s, B, rng); if (p.wordId === id && p.dir === 'e2d') other++; }
  check('the other direction of the word is still asked', other > 0, true);
  NOW += 5 * MIN + 1000;
  check('after 5 minutes it is back', seen(600) > 0, true);
  const s2 = E.newState();
  E.expandIfReady(s2, WORDS, B, rng);
  const w = s2.introduced[0];
  E.answer(s2, w, 'd2e', 'correct', B); NOW += 3 * MIN;
  E.answer(s2, w, 'd2e', 'correct', B); NOW += 3 * MIN;
  check('three right answers spread over more than 5 minutes do not block', E.answer(s2, w, 'd2e', 'correct', B).blocked, false);
})();

// listening cards: only mastered words, German -> English, gentle on a miss
(function () {
  const L = Object.assign({}, E.DEFAULTS, { masterGap: 0, quickWindow: 0, burstCount: 0, cooldown: 0, initialWords: 8, maxLearning: 0, expansionThreshold: 2, wave1: 0, listenShare: 0.5 });
  let seed = 77;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const s = E.newState();
  E.expandIfReady(s, WORDS, L, rng);
  s.introduced.forEach(function (id, i) {
    s.shown[id] = true;
    E.DIRS.forEach(function (d) { E.card(s, id, d).c = i < 6 ? 0.95 : 0.3; });    // six mastered, two not
  });
  const heard = s.introduced.slice(0, 3);
  s.heard = {}; heard.forEach(function (id) { s.heard[id] = true; });
  let bad = 0, listenHeard = 0, askedHeard = 0, listenNew = 0, askedNew = 0;
  const n = {};
  for (let i = 0; i < 40000; i++) {
    const p = E.pick(s, L, rng);
    E.card(s, p.wordId, p.dir).last = ++s.q;
    if (s.run) s.run.left--;
    const mastered = s.introduced.indexOf(p.wordId) < 6;
    if (p.listen && (!mastered || p.dir !== 'd2e')) bad++;
    if (mastered && p.dir === 'd2e') {
      n[p.wordId] = (n[p.wordId] || 0) + 1;
      if (s.heard[p.wordId]) { askedHeard++; if (p.listen) listenHeard++; } else { askedNew++; if (p.listen) listenNew++; }
    }
  }
  console.log('listening: heard words', listenHeard, 'of', askedHeard, '| not yet heard', listenNew, 'of', askedNew, '| asked ratio unheard/heard', (askedNew / askedHeard).toFixed(2));
  check('listening only for mastered words, German to English', bad, 0);
  check('a word not yet heard always comes as a listening card', listenNew, askedNew);
  check('a heard word comes as one about half the time', Math.abs(listenHeard / askedHeard - 0.5) < 0.05, true);
  check('a word not yet heard is asked somewhat more often', askedNew / askedHeard > 1.1 && askedNew / askedHeard < 1.6, true);
  const id = s.introduced[3], c = E.card(s, id, 'd2e');
  c.c = 0.9; c.t = 0;
  let r = E.answer(s, id, 'd2e', 'wrong', L, true);
  check('a miss by ear costs a tenth', Math.abs(r.after - 0.81) < 1e-9, true);
  check('and does not mark the word as heard', !!s.heard[id], false);
  E.answer(s, id, 'd2e', 'correct', L, true);
  check('a right answer by ear marks it as heard', s.heard[id], true);
})();

(function () {
  const s = E.newState();
  E.expandIfReady(s, WORDS, P, Math.random);
  const r = E.answer(s, s.introduced[0], 'd2e', 'correct', P, false, 1.5);
  check('a fast answer earns one and a half times the gain', Math.abs(r.after - (0.05 + 0.525 * 0.95)) < 1e-9, true);
})();

(function () {
  const s = E.newState();
  E.expandIfReady(s, WORDS, P, Math.random);
  const only = {};
  WORDS.slice(0, 40).forEach(function (w) { only[w.id] = true; });
  const ids = E.adventureWords(s, WORDS, only, 10, Math.random);
  check('an adventure has ten words', ids.length, 10);
  check('all different', Object.keys(ids.reduce(function (m, id) { m[id] = 1; return m; }, {})).length, 10);
  check('from the pool of the mode, and not in play', ids.every(function (id) { return only[id] && s.introduced.indexOf(id) < 0; }), true);
  const n = s.introduced.length;
  check('a word guessed right joins the game', E.adopt(s, ids[0], 0.7), true);
  check('with the starting confidence', E.conf(E.card(s, ids[0], 'd2e'), P), 0.7);
  check('once only', E.adopt(s, ids[0], 0.7), false);
  check('the others stay out', s.introduced.length, n + 1);
  check('and it is not offered again', E.adventureWords(s, WORDS, only, 100, Math.random).indexOf(ids[0]), -1);
})();

// starting waves: a mode's first ten words are chosen together and arrive 4, 3, 3
(function () {
  const W = Object.assign({}, E.DEFAULTS, { masterGap: 0, burstCount: 0, listenShare: 0, maxLearning: 8, expansionThreshold: 0.7 }); // waves as shipped
  let seed = 41;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  function setAll(s, list, v) { list.forEach(function (id) { E.DIRS.forEach(function (d) { E.card(s, id, d).c = v; }); }); }
  function uniq(list) { return new Set(list).size; }
  // the whole set of a record: what was shown plus what still waits
  function chosen(s, key, shown) { return shown.concat.apply(shown, s.waves[key].pending); }

  // a fresh start
  const s = E.newState();
  let added = E.expandIfReady(s, WORDS, W, rng);
  const set = chosen(s, 'all', added);
  check('fresh start: ten words are chosen', [set.length, uniq(set)], [10, 10]);
  check('and four of them are shown', [added.length, s.introduced.length], [4, 4]);
  check('the first wave is the first four chosen', s.introduced, set.slice(0, 4));
  check('the other six wait in waves of 3 and 3', s.waves.all.pending, [set.slice(4, 7), set.slice(7, 10)]);
  check('waiting words have no cards yet', set.slice(4).some(function (id) { return realCard(s, id, 'd2e'); }), false);
  let info = E.stats(s, WORDS, W).wave;
  check('stats tell about the pending waves', [Math.round(info.average * 100), info.next, info.waiting, info.threshold], [5, 3, 6, 0.5]);

  setAll(s, set.slice(0, 4), 0.49);
  check('below 50% the next wave stays closed', [E.expandIfReady(s, WORDS, W, rng).length, s.introduced.length], [0, 4]);
  // one direction far ahead does not help while the average is short
  set.slice(0, 4).forEach(function (id) { E.card(s, id, 'd2e').c = 0.9; E.card(s, id, 'e2d').c = 0.09; });
  check('the average covers both directions', E.expandIfReady(s, WORDS, W, rng).length, 0);
  setAll(s, set.slice(0, 4), 0.5);
  added = E.expandIfReady(s, WORDS, W, rng);
  check('at 50% the second wave opens: three words', [added, s.introduced.length], [set.slice(4, 7), 7]);

  // only the newest wave counts
  setAll(s, set.slice(0, 4), 1);
  check('strong earlier words do not open the third wave', [E.expandIfReady(s, WORDS, W, rng).length, s.introduced.length], [0, 7]);
  setAll(s, set.slice(4, 7), 0.45);
  check('nor does a newest wave at 45%', E.expandIfReady(s, WORDS, W, rng).length, 0);
  // the regular rule waits: the newest words are at 76% on average, above its 70%, and nothing is added
  const loose = Object.assign({}, W, { maxLearning: 0, waveThreshold: 0.99 });
  setAll(s, set.slice(4, 7), 0.9);
  check('the regular rule adds nothing while waves are pending', [E.windowAverage(s, loose) >= loose.expansionThreshold, E.expandIfReady(s, WORDS, loose, rng).length], [true, 0]);
  // faded confidence is what counts
  setAll(s, set.slice(4, 7), 0.9);
  set.slice(4, 7).forEach(function (id) { E.DIRS.forEach(function (d) { const c = E.card(s, id, d); c.t = NOW - 864e5; c.h = 1; }); });
  check('a wave that faded to 45% does not open the next', E.expandIfReady(s, WORDS, W, rng).length, 0);
  set.slice(4, 7).forEach(function (id) { E.DIRS.forEach(function (d) { const c = E.card(s, id, d); delete c.t; delete c.h; }); });
  // maxLearning (8) does not hold a wave back
  setAll(s, set.slice(0, 4), 0.3);
  setAll(s, set.slice(4, 7), 0.6);
  const tight = Object.assign({}, W, { maxLearning: 2 });
  added = E.expandIfReady(s, WORDS, tight, rng);
  check('the third wave opens whatever maxLearning says', [added, s.introduced], [set.slice(7, 10), set]);
  check('the record is dropped with the last wave', [s.waves.all, E.stats(s, WORDS, W).wave], [undefined, null]);

  // after the last wave the regular rule is back
  setAll(s, set, 0.4);
  check('regular rule: nothing below its threshold', E.expandIfReady(s, WORDS, W, rng).length, 0);
  setAll(s, set, 0.9);                         // all ten at the mastered confidence, so maxLearning does not block
  added = E.expandIfReady(s, WORDS, W, rng);
  check('regular rule: three more words at its threshold', [added.length >= 3, s.introduced.length], [true, 10 + added.length]);
  check('the pool is not below the start, so no new set', [E.expandIfReady(s, WORDS, W, rng).length, s.waves.all], [0, undefined]);
  setAll(s, s.introduced, 0.2);
  const many = s.introduced.length;
  check('maxLearning blocks the regular rule as before', [E.expandIfReady(s, WORDS, W, rng).length, s.introduced.length], [0, many]);

  // top-up: some words of the mode are in play already; each mode has its own record
  const only = {};
  WORDS.filter(function (w) { return w.mine; }).forEach(function (w) { only[w.id] = true; });
  const t = E.newState();
  const mineIds = Object.keys(only);
  mineIds.slice(0, 4).forEach(function (id) { E.adopt(t, id, 0.7); });
  added = E.expandIfReady(t, WORDS, W, rng, only, 'class');
  const top = chosen(t, 'class', added);
  check('top-up chooses only the shortfall, from the mode', [top.length, top.every(function (id) { return only[id]; })], [6, true]);
  check('cut the same way: four now, two later', [added, t.waves.class.pending], [top.slice(0, 4), [top.slice(4, 6)]]);
  check('kept under the key of the mode', Object.keys(t.waves), ['class']);
  check('stats need the key', [E.stats(t, WORDS, W, only).wave, E.stats(t, WORDS, W, only, 'class').wave.next], [null, 2]);
  setAll(t, mineIds.slice(0, 4), 1);
  check('words in play before the set do not open its wave', E.expandIfReady(t, WORDS, W, rng, only, 'class').length, 0);
  setAll(t, top.slice(0, 4), 0.5);
  check('the wave of two opens at 50%', E.expandIfReady(t, WORDS, W, rng, only, 'class'), top.slice(4, 6));
  const short3 = E.newState();
  WORDS.slice(0, 7).forEach(function (w) { E.adopt(short3, w.id, 0.7); });
  E.expandIfReady(short3, WORDS, W, rng);
  check('three short: one wave of three, shown at once', [short3.introduced.length, short3.waves.all], [10, undefined]);

  // an id that came into play another way before its wave is skipped
  const a = E.newState();
  const as = chosen(a, 'all', E.expandIfReady(a, WORDS, W, rng));
  E.adopt(a, as[4], 0.7);                      // an adventure took a word of the second wave
  setAll(a, as.slice(0, 4), 0.6);
  added = E.expandIfReady(a, WORDS, W, rng);
  check('a word adopted meanwhile is skipped', [added, a.introduced.length, uniq(a.introduced)], [as.slice(5, 7), 7, 7]);
  check('and keeps the confidence it was adopted with', E.card(a, as[4], 'd2e').c, 0.7);
  check('it does not count toward the wave average', Math.round(E.stats(a, WORDS, W).wave.average * 100), 5);
  as.slice(7, 10).forEach(function (id) { E.adopt(a, id, 0.7); }); // the whole third wave
  setAll(a, as.slice(5, 7), 0.5);
  check('a wave with nothing left opens nothing', [E.expandIfReady(a, WORDS, W, rng).length, a.introduced.length], [0, 10]);
  check('and an empty last wave closes the set', a.waves.all, undefined);
  const gone = E.newState();
  const gs = chosen(gone, 'all', E.expandIfReady(gone, WORDS, W, rng));
  setAll(gone, gs.slice(0, 4), 0.6);
  added = E.expandIfReady(gone, WORDS.filter(function (w) { return w.id !== gs[5]; }), W, rng);
  check('a word that no longer exists is skipped', added, [gs[4], gs[6]]);
  const rc = E.newState();
  const rs = chosen(rc, 'all', E.expandIfReady(rc, WORDS, W, rng));
  E.reconcile(rc, WORDS.filter(function (w) { return w.id !== rs[8]; }));
  check('reconcile drops it from the record', rc.waves.all.pending, [rs.slice(4, 7), [rs[7], rs[9]]]);

  // wave1 = 0: no waves, the old start
  const off = Object.assign({}, W, { wave1: 0, similarTogether: 0 });
  const z = E.newState();
  added = E.expandIfReady(z, WORDS, off, rng);
  check('wave1 = 0: initialWords at once, nothing held back', [added.length, z.introduced.length, z.waves], [5, 5, undefined]);
  check('and no wave in the stats', E.stats(z, WORDS, off).wave, null);
  setAll(z, z.introduced, 0.9);
  check('then three at a time by the regular rule', E.expandIfReady(z, WORDS, off, rng).length, 3);
  const sw = E.newState();
  E.expandIfReady(sw, WORDS, W, rng);
  check('switching waves off drops a pending set and fills up the old way', [E.expandIfReady(sw, WORDS, off, rng).length, sw.introduced.length, sw.waves.all], [1, 5, undefined]);

  // a saved game from before waves has no record
  const old = E.newState();
  E.expandIfReady(old, WORDS, off, rng);
  for (let i = 0; i < 4; i++) { setAll(old, old.introduced, 0.9); E.expandIfReady(old, WORDS, off, rng); }
  delete old.waves;
  E.reconcile(old, WORDS);
  setAll(old, old.introduced, 0.2);
  const n = old.introduced.length;
  check('an old game with a full pool gets no waves', [n >= 10, E.expandIfReady(old, WORDS, W, rng).length, old.introduced.length, E.stats(old, WORDS, W).wave], [true, 0, n, null]);
  check('and answering in it works', E.answer(old, old.introduced[0], 'd2e', 'correct', W).after > 0.2, true);
})();

(function () {
  const F = Object.assign({}, E.DEFAULTS, { wave1: 0 });
  const s = E.newState();
  E.expandIfReady(s, WORDS, F, Math.random);
  const id = s.introduced[0], c = E.card(s, id, 'd2e');
  c.c = 0.8; c.t = NOW - 2 * 864e5; c.h = 2;
  check('a word untouched for one half-life is worth half', Math.abs(E.conf(c, F) - 0.4) < 1e-9, true);
  E.refresh(s, [id, 'no-such-word']);
  check('a sentence got right starts its fading again', Math.abs(E.conf(c, F) - 0.8) < 1e-9, true);
})();

// function words: one card (German -> English), mastered by it alone
(function () {
  const F = Object.assign({}, P, { halfLifeStart: 0, initialWords: 4, maxLearning: 0, expansionThreshold: 2 });
  const WORDS = ALLW;
  const fn = WORDS.filter(function (w) { return w.fn; });
  check('function words exist', fn.length >= 14, true);
  const only = {};
  fn.slice(0, 4).forEach(function (w) { only[w.id] = true; });
  let seed = 5;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const s = E.newState();
  E.expandIfReady(s, WORDS, F, rng, only);
  check('a pool of function words starts', s.introduced.length, 4);
  check('a function word has no card to German', s.introduced.some(function (id) { return realCard(s, id, 'e2d'); }), false);
  let bad = 0;
  for (let i = 0; i < 300; i++) {
    const p = E.pick(s, F, rng, {}, only);
    if (p.type === 'intro') { E.markShown(s, p.wordId, F); continue; }
    if (p.dir !== 'd2e') { bad++; continue; }
    E.answer(s, p.wordId, p.dir, 'correct', F);
  }
  check('function words are only asked German to English', bad, 0);
  check('they are mastered by that one direction', s.introduced.every(function (id) { return E.isMastered(s, id, F); }), true);
  // mixed with a regular word: its English -> German card still comes
  const reg = WORDS.filter(function (w) { return !w.fn; })[0];
  const s2 = E.newState(), only2 = {};
  only2[reg.id] = true; only2[fn[0].id] = true; only2[fn[1].id] = true;
  E.expandIfReady(s2, WORDS, Object.assign({}, F, { initialWords: 3 }), rng, only2);
  let toGerman = 0, wrongDir = 0;
  for (let i = 0; i < 400; i++) {
    const p = E.pick(s2, F, rng, {}, only2);
    if (p.type === 'intro') { E.markShown(s2, p.wordId, F); continue; }
    if (p.dir === 'e2d') { toGerman++; if (p.wordId !== reg.id) wrongDir++; }
    E.answer(s2, p.wordId, p.dir, i % 3 ? 'correct' : 'wrong', F);
  }
  check('next to them a regular word is still asked to German', toGerman > 20 && wrongDir === 0, true);
  const s3 = E.newState();
  E.adopt(s3, fn[2].id, 0.7, true);
  check('an adopted function word has one card', !!realCard(s3, fn[2].id, 'd2e') && !realCard(s3, fn[2].id, 'e2d'), true);
})();

// ---- a mastered card is reviewed only after a rest
(function () {
  const DAY = 86400000;
  let now = 1.7e12, seed = 11;
  const rng = function () { return (seed = (seed * 16807) % 2147483647) / 2147483647; };
  E.setClock(function () { return now; });
  const R = Object.assign({}, E.DEFAULTS, { wave1: 0, initialWords: 6, maxLearning: 0, expansionThreshold: 2, masterGap: 0, burstCount: 0, cooldown: 0, directionRun: 0, listenShare: 0 });
  const s = E.newState();
  E.expandIfReady(s, WORDS, R, rng);
  const ids = s.introduced.slice(), solid = ids[0];
  ids.forEach(function (id) { E.markShown(s, id, R); });
  // one word mastered just now, with a half-life of 8 days; the rest still being learned
  E.DIRS.forEach(function (d) { const c = E.card(s, solid, d); c.c = 0.99; c.h = 8; c.t = now; c.right = 5; });
  function asked(n) {
    let k = 0;
    for (let i = 0; i < n; i++) { s.run = null; s.recent = []; if (E.pick(s, R, rng).wordId === solid) k++; }
    return k;
  }
  check('a mastered card answered just now is not reviewed', asked(400), 0);
  now += 3 * DAY;
  check('nor before half of its half-life has passed', asked(400), 0);
  now += 1.2 * DAY;
  check('after that it is reviewed again', asked(400) > 20, true);
  // with nothing left to learn, known cards are asked anyway
  now -= 4.2 * DAY;
  ids.forEach(function (id) { E.DIRS.forEach(function (d) { const c = E.card(s, id, d); c.c = 0.99; c.h = 8; c.t = now; }); });
  check('with nothing to learn a fresh known card is still asked', asked(100) > 0, true);
  E.setClock(null);
})();

// ---- a fast answer: more time for longer words
(function () {
  const D = E.DEFAULTS, f = function (t, art) { return E.fastLimit(D, t, art); };
  check('up to four letters: the base', [f('day'), f('work'), f('kalt')], [2, 2, 2]);
  check('half a second for each further letter', [f('water'), f('friend'), f('airplane'), f('telefonieren')], [2.5, 3, 4, 6]);
  check('spaces do not count, an umlaut is one letter', [f('how many'), f('gefährlich')], [3.5, 5]);
  check('an article adds half a second', [f('Tag', true), f('Flugzeug', true), f('Jahrhundert', true)], [2.5, 4.5, 6]);
  check('switched off with the base at 0', E.fastLimit(Object.assign({}, D, { fastSeconds: 0 }), 'airplane'), 0);
})();

// ---- momentum: the weakest words while it is low
(function () {
  const D = E.DEFAULTS;
  check('no narrowing at or above the limit, or before it is known', [E.focusSize(D, 0.5), E.focusSize(D, 0.8), E.focusSize(D, null)], [0, 0, 0]);
  check('30 words just under it, 10 at the floor and below', [E.focusSize(D, 0.499), E.focusSize(D, 0.35), E.focusSize(D, 0.1)], [30, 10, 10]);
  check('in between it shrinks step by step', E.focusSize(D, 0.425), 20);
  const st = E.newState();
  ['a', 'b', 'c', 'd'].forEach(function (id, i) { E.adopt(st, id, [0.5, 0.1, 0.99, 0.3][i]); });
  st.proof.c = true;
  check('the weakest unmastered words, lowest first', E.weakest(st, D, null, 2), ['b', 'd']);
  check('a mastered word is never one of them', E.weakest(st, D, null, 10), ['b', 'd', 'a']);
})();

// ---- the ladder: how well a card is known, as a name
(function () {
  const D = E.DEFAULTS, st = E.newState();
  let now = 1e12;
  E.setClock(function () { return now; });
  ['a', 'b', 'c', 'd', 'e', 'f'].forEach(function (id, i) { E.adopt(st, id, [0.1, 0.4, 0.7, 0.95, 0.95, 0.2][i]); });
  check('by confidence: stranger, familiar face, friend', ['a', 'b', 'c'].map(function (id) { return E.rank(st, id, 'd2e', D); }), ['stranger', 'familiar', 'friend']);
  check('high confidence without the proof is still a friend', E.rank(st, 'd', 'd2e', D), 'friend');
  st.proof.d = true; st.ever.d = true;
  check('mastered: a close friend', E.rank(st, 'd', 'd2e', D), 'close');
  st.proof.e = true; st.ever.e = true;
  E.card(st, 'e', 'd2e').h = 8; E.card(st, 'e', 'e2d').h = 16;
  check('mastered and fading slowly in both directions: an old friend', E.rank(st, 'e', 'e2d', D), 'old');
  E.card(st, 'f', 'd2e').miss = 3;
  check('low and missed three times running in one direction: the whole word is trouble', [E.rank(st, 'f', 'd2e', D), E.rank(st, 'f', 'e2d', D)], ['trouble', 'trouble']);
  now += 5 * 864e5;   // five days later the close friend has faded
  check('mastered once and faded: rusty, not back down the ladder', E.rank(st, 'd', 'd2e', D), 'rusty');
  const was = E.conf(E.card(st, 'd', 'd2e'), D);
  E.answer(st, 'd', 'd2e', 'correct', D);
  const now2 = E.conf(E.card(st, 'd', 'd2e'), D);
  check('a right answer on a rusty card: the whole word is catching up', [E.rank(st, 'd', 'd2e', D), E.rank(st, 'd', 'e2d', D)], ['catching', 'catching']);
  check('and it gains faster than a new word would', now2 - was > D.gain * (1 - was) + 0.01, true);
  E.answer(st, 'd', 'd2e', 'wrong', D);
  check('a miss while catching up: rusty again', E.rank(st, 'd', 'd2e', D), 'rusty');
  const fr0 = E.friends(st, D);
  E.adopt(st, 'g', 0.9); E.adopt(st, 'h', 0.4);
  check('friends: words with their meaning at the friend confidence', E.friends(st, D) - fr0, 1);
  E.setClock(null);
})();

// ---- a rusty word does not rest
(function () {
  const D = Object.assign({}, E.DEFAULTS), st = E.newState();
  let now = 2e12;
  E.setClock(function () { return now; });
  E.adopt(st, 'r', 0.95); E.adopt(st, 'x', 0.3);
  st.proof.r = true; st.ever.r = true;
  E.card(st, 'r', 'e2d').c = 0.5;                      // one direction has gone: the word is rusty
  ['d2e', 'e2d'].forEach(function (d) { E.card(st, 'r', d).t = now; });   // x stays free, so nothing forces a resting card out
  st.shown.r = st.shown.x = true;
  const seen = {};
  ['d2e', 'e2d'].forEach(function (dir) {
    for (let i = 0; i < 300; i++) { st.run = { dir: dir, left: 5 }; const n = E.pick(st, D, null, {}, null); if (n) seen[n.wordId + n.dir] = 1; }
  });
  check('both cards of a rusty word are asked at once, the proven one too', [!!seen.rd2e, !!seen.re2d], [true, true]);
  E.setClock(null);
})();

// New words by difficulty, for a player at the easy level (no adaptive moves): easy first, at random, spread over the topics.
(function () {
  const D = Object.assign({}, E.DEFAULTS, { similarTogether: 0, skillStart: 1, skillBelow: 0 });
  let seed = 7;
  const rng = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const lv = function (id) { return E.difficulty(ALLW.find(function (w) { return w.id === id; })); };
  const top = function (id) { return ALLW.find(function (w) { return w.id === id; }).topic; };
  const easyTotal = ALLW.filter(function (w) { return E.difficulty(w) === 1; }).length;
  check('levels: a short cognate is easy, a long compound is hard', [E.difficulty({ de: 'Haus', en: ['house'], lvl: 'A1' }), E.difficulty({ de: 'Geburtsjahr', en: ['year of birth'], lvl: 'A1' })], [1, 3]);
  const s = E.newState();
  const first = E.introduce(s, ALLW, 8, D, rng);
  check('the first words are all easy', first.map(lv), [1, 1, 1, 1, 1, 1, 1, 1]);
  check('the first words come from different topics', new Set(first.map(top)).size, 8);
  const s2 = E.newState();
  check('another game starts with other words', JSON.stringify(E.introduce(s2, ALLW, 8, D, rng)) !== JSON.stringify(first), true);
  // no medium word before the easy ones are used up, no hard one before the medium ones
  const all = first.concat(E.introduce(s, ALLW, ALLW.length, D, rng)).map(lv);
  check('every word comes in', all.length, ALLW.length);
  check('easy, then medium, then hard', all.every(function (l, i) { return i === 0 || l >= all[i - 1]; }), true);
  check('easy words first, as many as there are', all.lastIndexOf(1), easyTotal - 1);
  // the starting waves are chosen the same way
  const s3 = E.newState();
  const wave = E.expandIfReady(s3, ALLW, D, rng, null, 'a1');
  check('the first wave is easy', wave.length > 0 && wave.every(function (id) { return lv(id) === 1; }), true);
})();

// A group comes in whole when half or more of it is at the level being drawn.
(function () {
  const D = Object.assign({}, E.DEFAULTS, { similarTogether: 0, skillStart: 1, skillBelow: 0, startVariety: 0 });
  let seed = 3;
  const rng = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const W = function (id, diff, grp, topic) { return { id: id, de: id, art: '', en: [id + 'x'], lvl: 'A1', deAlt: [], topic: topic || id, diff: diff, grp: grp }; };
  const list = [W('e1', 1), W('e2', 1), W('e3', 1), W('p1', 1, 'pair', 'P'), W('p2', 3, 'pair', 'P'), W('m1', 2), W('h1', 3),
    W('t1', 1, 'trio', 'T'), W('t2', 3, 'trio', 'T'), W('t3', 3, 'trio', 'T')];
  const s = E.newState();
  const order = E.introduce(s, list, list.length, D, rng);
  const at = function (id) { return order.indexOf(id); };
  check('one easy and one hard word of a pair: the easy one with the easy words, the hard one a level early', at('p1') < at('m1') && at('p2') < at('h1'), true);
  check('the hard one of the pair after the easy one', at('p2') > at('p1'), true);
  check('a group with only a third easy: its hard words wait for the hard level', at('t2') > at('m1') && at('t3') > at('m1') && at('t1') < at('m1'), true);
  check('a medium word still comes before the hard ones', at('m1') < at('h1'), true);
})();

// The level follows the player: first meetings move it, and nothing else does (here from medium, with no cap on the first moves).
(function () {
  const D = Object.assign({}, E.DEFAULTS, { similarTogether: 0, skillStart: 2 });
  let seed = 11;
  const rng = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const lv = function (id) { return E.difficulty(ALLW.find(function (w) { return w.id === id; })); };
  const count = function (ids, l) { return ids.filter(function (id) { return lv(id) === l; }).length; };
  const s = E.newState(), first = E.introduce(s, ALLW, 40, D, rng);
  check('a new player starts at medium words, with some easier ones', [count(first, 2) >= 25, count(first, 1) >= 3, count(first, 3)], [true, true, 0]);
  const up = E.newState();
  for (let i = 0; i < 6; i++) E.skillMove(up, D, true);
  check('six words known at sight: the level is at the top', E.skillOf(up, D), 3);
  const hard = E.introduce(up, ALLW, 40, D, rng);
  check('then mostly hard words come, a few one level easier', [count(hard, 3) >= 25, count(hard, 1)], [true, 0]);
  const down = E.newState();
  for (let i = 0; i < 6; i++) E.skillMove(down, D, false);
  check('six words not known: the level is at the bottom', E.skillOf(down, D), 0);
  check('then only easy words come', count(E.introduce(down, ALLW, 30, D, rng), 1), 30);
  const slow = E.newState();
  for (let i = 0; i < 10; i++) E.skillMove(slow, D, i % 2 === 0);
  const was = E.skillOf(slow, D);
  E.skillMove(slow, D, true);
  check('after the first moves the steps are smaller', Math.round((E.skillOf(slow, D) - was) * 100), 30);
  const miss = E.newState(), path = [];
  for (let i = 0; i < 3; i++) { E.skillMove(miss, D, false); path.push(Math.round(100 * E.skillOf(miss, D))); }
  check('misses in a row: 2 → 1.65 → 1.16 → 0.67', path, [165, 116, 67]);
  // shipped: a new game starts at level 1, and its first 8 meetings stay within levels 0 and 1
  const fresh = E.newState();
  check('a new game starts at level 1', E.skillOf(fresh, E.DEFAULTS), 1);
  check('right after right climbs faster: 1.3, 1.65, 2.05, 2.5, 3', [0, 1, 2, 3, 4].map(function () { E.skillMove(fresh, E.DEFAULTS, true, 2); return Math.round(E.skillOf(fresh, E.DEFAULTS) * 100); }), [130, 165, 205, 250, 300]);
  const z = E.newState(); z.skill = 0;
  check('from level 0: three right reach level 1', [0, 1, 2].map(function () { E.skillMove(z, E.DEFAULTS, true, 0); return Math.round(E.skillOf(z, E.DEFAULTS) * 100); }), [30, 65, 105]);
  const e = E.newState(); e.skill = 2;
  E.skillMove(e, E.DEFAULTS, true, 0);
  check('a word well below the level known says less: half a step', Math.round(E.skillOf(e, E.DEFAULTS) * 100), 215);
  check('a word of level 0 is level 0', E.difficulty({ de: 'x', en: ['x'], diff: 0 }), 0);
  // words in play not met yet follow a drop of the level at once
  const rs = E.newState(), P3 = Object.assign({}, E.DEFAULTS, { similarTogether: 0, skillBelow: 0 });
  E.expandIfReady(rs, ALLW, P3, rng);
  const unmet = function () { return rs.introduced.filter(function (id) { const w = ALLW.find(function (x) { return x.id === id; }); return !rs.shown[id] && !w.vb && !w.grp; }); };
  const n0 = rs.introduced.length;
  for (let i = 0; i < 3; i++) E.skillMove(rs, P3, false);
  E.relevel(rs, ALLW, P3, rng);
  const waiting = [];
  Object.keys(rs.waves).forEach(function (k) { rs.waves[k].pending.forEach(function (p) { p.forEach(function (id) { const w = ALLW.find(function (x) { return x.id === id; }); if (!w.vb && !w.grp) waiting.push(id); }); }); });
  check('after three misses the words not met yet, and the waves waiting, are easy ones', [count(unmet(), 1) === unmet().length, count(waiting, 1) === waiting.length, rs.introduced.length, new Set(rs.introduced.concat(waiting)).size === rs.introduced.length + waiting.length],
    [true, true, n0, true]);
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

// The first wave holds a verb with tenses, so the tense practice can come early.
(function () {
  const vb = { machen: 1, gehen: 1, kommen: 1, sehen: 1 };
  const W = ALLW.map(function (w) { return Object.assign({}, w, { vb: !!vb[w.id] }); });
  let ok = 0;
  for (let i = 0; i < 20; i++) {
    const st = E.newState();
    E.expandIfReady(st, W, E.DEFAULTS, Math.random, null, 'a1');
    if (st.introduced.some(function (id) { return vb[id]; })) ok++;
  }
  check('every first wave has a verb with tenses', ok, 20);
})();

// Backspaces take 5 points each off the gain; seven of them leave nothing, and it never turns into a loss.
(function () {
  const P = Object.assign({}, E.DEFAULTS, { halfLifeStart: 0, quickWindow: 0, burstCount: 0 });
  const after = function (n) { const s = E.newState(); E.adopt(s, 'Haus', 0.4); return E.answer(s, 'Haus', 'd2e', 'correct', P, false, 1, n * P.backspaceCost).after; };
  check('no backspace: full gain', Math.round(after(0) * 1000), Math.round((0.4 + 0.35 * 0.6) * 1000));
  check('three backspaces: gain 20%', Math.round(after(3) * 1000), Math.round((0.4 + 0.20 * 0.6) * 1000));
  check('seven backspaces: no gain', Math.round(after(7) * 1000), 400);
  check('twenty backspaces: still no loss', Math.round(after(20) * 1000), 400);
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
  // a group comes in whole, at the level of its words
  const GW = HW.map(function (w) { return Object.assign({}, w); }), gOf = {};
  HG.forEach(function (g) { g.words.forEach(function (id) { gOf[id] = g.id; }); });
  GW.forEach(function (w) { if (gOf[w.id]) w.grp = gOf[w.id]; });
  const st = E.newState(), added = E.introduce(st, GW, 40, Object.assign({}, E.DEFAULTS, { similarTogether: 0, skillStart: 1, skillBelow: 0 }), Math.random);
  const lv = {};
  GW.forEach(function (w) { lv[w.id] = w; });
  check('Hebrew: the first new words are easy ones or belong to an easy group', added.every(function (id) { return lv[id].diff === 1 || !!lv[id].grp; }), true);
  check('German grading is untouched by the Hebrew course', [g('Haus', 'e2d', 'das Haus'), g('Haus', 'e2d', 'Haus'), g('Haus', 'd2e', 'house')], ['correct', 'almost', 'correct']);
  check('German words are shown as before', E.display(byId['Haus']), 'das Haus');
})();

// ---- a word known at first sight: one right German answer masters it
(function () {
  const P2 = Object.assign({}, E.DEFAULTS);
  let st = E.newState();
  E.adopt(st, 'Haus', P2.initialConfidence); E.knownAtSight(st, 'Haus', P2);
  check('known at first sight: the meaning starts mastered (a friend: its meaning known), the German below (not a close friend yet)',
    [E.card(st, 'Haus', 'd2e').c >= P2.masteredAt, Math.round(100 * E.conf(E.card(st, 'Haus', 'e2d'), P2)), E.isMastered(st, 'Haus', P2), E.isFriend(st, 'Haus', P2)], [true, 45, false, true]);
  E.answer(st, 'Haus', 'e2d', 'correct', P2);
  check('one right German answer: a close friend at once, without the rest', [E.isMastered(st, 'Haus', P2), E.rank(st, 'Haus', 'e2d', P2)], [true, 'close']);
  st = E.newState();
  E.adopt(st, 'Haus', P2.initialConfidence); E.knownAtSight(st, 'Haus', P2);
  E.answer(st, 'Haus', 'e2d', 'wrong', P2);
  E.answer(st, 'Haus', 'e2d', 'correct', P2); E.answer(st, 'Haus', 'e2d', 'correct', P2); E.answer(st, 'Haus', 'e2d', 'correct', P2); E.answer(st, 'Haus', 'e2d', 'correct', P2); E.answer(st, 'Haus', 'e2d', 'correct', P2); E.answer(st, 'Haus', 'e2d', 'correct', P2);
  check('a wrong German answer: the shortcut is gone, the word takes the usual road', [!!(st.first && st.first.Haus), E.isMastered(st, 'Haus', P2)], [false, false]);
  st = E.newState();
  E.adopt(st, 'Haus', P2.initialConfidence); E.knownAtSight(st, 'Haus', P2);
  E.answer(st, 'Haus', 'e2d', 'almost', P2);
  check('an answer that was not clean does not master it yet', E.isMastered(st, 'Haus', P2), false);
})();

// ---- group rounds, twice as fast: one right answer (or an "almost") per card, and only German → English counts
(function () {
  check('a card is done for the round by a right answer or an "almost", never by a wrong one or a practice retype',
    [E.groupHit('correct'), E.groupHit('almost'), E.groupHit('wrong'), E.groupHit('correct', true), E.groupHit('almost', true)], [true, true, false, false, false]);
  const t = 0.55, cards = [{ id: 'a', dir: 'd2e', v: t }, { id: 'a', dir: 'e2d', v: 0 }, { id: 'b', dir: 'd2e', v: t }, { id: 'b', dir: 'e2d', v: 0 }];
  check('only German → English counts: one right meaning per word is 100%, English → German left at 0',
    [E.groupProgress(cards, t), E.groupCounts(cards[1]), E.groupCounts(cards[0])], [1, false, true]);
  check('half the meanings done: 50%, whatever the other way shows', E.groupProgress([{ dir: 'd2e', v: t }, { dir: 'e2d', v: t }, { dir: 'd2e', v: 0 }, { dir: 'e2d', v: t }], t), 0.5);
  check('the beginner\'s steps keep both ways', [E.groupProgress(cards, t, true), E.groupCounts(cards[1], true)], [0.5, true]);
  check('sentence parts (all e2d) and tense forms (no direction) still count',
    [E.groupCounts({ id: 'ss0', ss: '0', part: 'tile', dir: 'e2d' }), E.groupCounts({ i: 3, v: 0 }), E.groupProgress([{ i: 0, v: t }, { i: 1, v: 0 }], t)], [true, true, 0.5]);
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

check('the shipped start: 8, 4, 4 words, quicker growth, more variety', [SHIPPED.wave1, SHIPPED.wave2, SHIPPED.wave3, SHIPPED.waveThreshold, SHIPPED.expansionThreshold, SHIPPED.wordsPerExpansion, SHIPPED.maxLearning, SHIPPED.cooldown], [8, 4, 4, 0.4, 0.45, 4, 25, 5]);
(function () {   // a fresh start with the shipped numbers: 16 words chosen, 8 shown
  const st = E.newState(), got = E.expandIfReady(st, WORDS, Object.assign({}, SHIPPED, { byDifficulty: 0 }), Math.random);
  const w = st.waves[Object.keys(st.waves)[0]];
  check('shipped: 8 words now, 8 waiting in two waves of 4', [got.length, w.pending.map(function (p) { return p.length; })], [8, [4, 4]]);
})();

// Picture cards: the things in each picture found among each course's words by their main English meaning.
(function () {
  const fs = require('fs'), PIC = require('./pics.js'), ST = require('./starter.js');
  const lists = { de: require('./a2.js'), he: require('./he-words.js'), es: require('./es-words.js'), el: require('./el-words.js'), ru: require('./ru-words.js'), pl: require('./pl-words.js') };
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
  check('pictures, ru: to go by vehicle is not a walk', (maps.ru.go || []).indexOf('ехать'), -1);
  check('pictures: every picture is there, at most 60 KB', PIC.pics.filter(function (p) { const f = 'pics/' + p.f + '.webp'; return !fs.existsSync(f) || fs.statSync(f).size > 60 * 1024; }).map(function (p) { return p.f; }), []);
  // single-word pictures: a thing to a noun, a doing to a verb
  const one = { de: PIC.singleMap(lists.de), he: PIC.singleMap(lists.he) };
  check('single pictures, de: coffee, ticket, swim, run', [one.de.coffee, one.de.ticket, one.de.swim, one.de.run], [['Kaffee'], ['Fahrkarte', 'Ticket'], ['schwimmen'], ['laufen']]);
  check('single pictures, he: coffee, ticket, swim, run', [one.he.coffee, one.he.ticket, one.he.swim, one.he.run], [['קפה'], ['כרטיס'], ['לשחות'], ['לרוץ']]);
  check('single pictures: every picture is there, at most 35 KB', PIC.singles.filter(function (p) { const f = 'pics/s/' + p.f + '.webp'; return !fs.existsSync(f) || fs.statSync(f).size > 35 * 1024; }).map(function (p) { return p.f; }), []);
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

// ---- the lagoon vocabulary (lazyvocab.js): the Lazy Lagoon's own words and confidences
(function () {
  const LZ = require('./lazyvocab.js');
  const DE = require('./a2.js').filter(function (w) { return !w.fn; });
  const D = Object.assign({}, E.DEFAULTS, { masterGap: 0 });
  let NOW = 1.7e12;   // this block's own clock, moved by hand for the fading
  E.setClock(function () { return NOW; });
  let sd = 3;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const opts = function (words, level, skill) { return { E: E, params: D, words: words, picOf: function (id) { return 'p-' + id; }, ok: function (w) { return !w.fn; }, level: level, skill: skill, rng: rng }; };
  const lv = function (w) { return { A1: 0, A2: 1, B1: 2 }[w.lvl || 'A1']; };
  const by = {};
  DE.forEach(function (w) { by[w.id] = w; });
  const pc = function (v) { return v === null ? null : Math.round(v * 1000) / 10; };
  const lc = function (z, id) { return LZ.confOf(E, null, z, id, D); };
  // the fill: at the player's level and above it, never below; English-like words last
  let s = E.newState(), lz = LZ.clean();
  LZ.build(s, lz, opts(DE, 1, 2));
  check('lagoon: a new lagoon has 12 words, all A2 or above for an A2 player, none in the main vocabulary', [lz.list.length, lz.list.every(function (id) { return lv(by[id]) >= 1; }), s.introduced.length], [LZ.MIN_SIZE, true, 0]);
  check('lagoon: words spelled like their English meaning wait (no Training, Interview, Pizza, Schokolade first)', ['Training', 'Interview', 'Pizza', 'Schokolade', 'Cafeteria'].filter(function (id) { return lz.list.indexOf(id) >= 0; }), []);
  const lvWas = lz.list.slice();
  LZ.swipe(E, s, lz, null, lvWas[0], true, D);
  LZ.build(s, lz, opts(DE, 0, 1));
  check('lagoon: another level, the unswiped new words make room for that level (a swiped one stays)', [lz.list.filter(function (id) { return lvWas.indexOf(id) >= 0; }), lz.list.slice(1).every(function (id) { return lv(by[id]) === 0; })], [[lvWas[0]], true]);
  // a word's first swipe: right 30%, wrong 0%; then the engine's rules: +35% of the gap, a miss halves
  lz = LZ.clean(); s = E.newState();
  LZ.build(s, lz, opts(DE, 0, 1));
  const A = lz.list[0], B = lz.list[1];
  const a0 = LZ.swipe(E, s, lz, null, A, true, D), b0 = LZ.swipe(E, s, lz, null, B, false, D);
  check('first swipe ever: right 30%, wrong 0%, no confidence before it', [a0.before, pc(a0.after), pc(b0.after), s.introduced.length], [null, 30, 0, 0]);
  const path = [pc(lc(lz, A))];
  for (let i = 0; i < 4; i++) path.push(pc(LZ.swipe(E, s, lz, null, A, true, D).after));
  const miss = LZ.swipe(E, s, lz, null, B, true, D);
  check('right x5: 30 → 54.5 → 70.4 → 80.8 → 87.5 (85%+: due for its word check)', [path, LZ.checkDue(E, lz, A, D), pc(miss.after)], [[30, 54.5, 70.4, 80.8, 87.5], true, 35]);
  // the next card of a word at 85% is a word check
  const rd = LZ.newRound();
  let seen = null, checkAt = -1;
  for (let i = 0; i < 60 && checkAt < 0; i++) { const id = LZ.next(E, s, lz, rd, D, rng); if (id === A) { seen = LZ.isCheck(rd, A); checkAt = i; } else LZ.swipe(E, s, lz, rd, id, true, D); }
  check('the next card of a word at 85% is its word check', [seen, checkAt >= 0], [true, true]);
  const was = lc(lz, A), pass = LZ.swipe(E, s, lz, rd, A, true, D);
  check('word check right: the word joins the main vocabulary (first cards owed both ways), a new friend, still in the lagoon',
    [pass.check, pass.passed, pass.joined, s.introduced.indexOf(A) >= 0, !!s.shown[A], !!lz.from[A], !!lz.first[A], !!lz.firstR[A], !!lz.checked[A], Math.round(E.card(s, A, 'e2d').c * 100), rd.friends, LZ.inLagoon(lz, A), lc(lz, A) > was],
    [true, true, true, true, true, true, true, true, true, 5, [A], true, true]);
  check('after passing it is a picture card again', LZ.checkDue(E, lz, A, D), false);
  // a missed check: x0.75, still not checked, it climbs again
  const C = lz.list[2];
  LZ.swipe(E, s, lz, null, C, true, D); lz.lagoon.cards[C + '|d2e'].c = 0.9;
  const rc = LZ.newRound(); rc.checks[C] = true;
  const fail = LZ.swipe(E, s, lz, rc, C, false, D);
  check('word check wrong: 90% → 67.5%, not checked, not joined, still in the lagoon', [fail.check, pc(fail.after), !!lz.checked[C], s.introduced.indexOf(C), LZ.inLagoon(lz, C)], [true, 67.5, false, -1, true]);
  // a word already in the main vocabulary: a right check only marks it checked
  const sm = E.newState(), zm = LZ.clean();
  E.adopt(sm, 'Hund', 0.1, false);
  LZ.build(sm, zm, opts(DE, 0, 1));
  zm.lagoon.cards['Hund|d2e'] = { c: 0.9, last: 0, right: 3, wrong: 0, t: NOW };
  const okm = LZ.swipe(E, sm, zm, null, 'Hund', true, D);
  check('a regular word passing its check: checked, not joined again, its regular cards untouched', [okm.passed, okm.joined, !!zm.checked.Hund, !!zm.from.Hund, Math.round(E.card(sm, 'Hund', 'd2e').c * 100)], [true, false, true, false, 10]);
  // its first regular card each way: right 85%, almost 40%, wrong 10%; once only (unchanged)
  const first = function (g, dir) {
    const st = E.newState(), z = LZ.clean();
    E.adopt(st, 'Hund', 0.5, false); z.first.Hund = true; z.firstR.Hund = true;
    const v = LZ.first(E, st, z, 'Hund', dir, g, D), again = LZ.first(E, st, z, 'Hund', dir, 'correct', D);
    return [Math.round(v * 100), Math.round(E.card(st, 'Hund', dir).c * 100), again];
  };
  check('first regular cards of a word from the lagoon: 85 / 40 / 10 each way, once', [first('correct', 'e2d'), first('almost', 'e2d'), first('wrong', 'd2e')], [[85, 85, null], [40, 40, null], [10, 10, null]]);
  // the letter tiles card (its first English → German card): no slip 60%, one or two 40%, three or more or skipped 10%; set once, the owed flag cleared
  const tilesSet = function (slips, skipped) {
    const st = E.newState(), z = LZ.clean();
    E.adopt(st, 'Hund', 0.5, false); z.first.Hund = true; z.firstR.Hund = true;
    const v = LZ.first(E, st, z, 'Hund', 'e2d', LZ.tilesGrade(slips, skipped), D, LZ.FIRST_TILES);
    return [Math.round(v * 100), !!z.first.Hund, !!z.firstR.Hund, LZ.first(E, st, z, 'Hund', 'e2d', 'correct', D, LZ.FIRST_TILES)];
  };
  check('letter tiles card: slips → grade', [0, 1, 2, 3, 7].map(function (n) { return LZ.tilesGrade(n, false); }).concat(LZ.tilesGrade(0, true)), ['correct', 'almost', 'almost', 'wrong', 'wrong', 'wrong']);
  check('letter tiles card: sets English → German once (60 / 40 / 40 / 10 / 10 skipped), its owed flag cleared, the other way still owed',
    [tilesSet(0), tilesSet(1), tilesSet(2), tilesSet(3), tilesSet(0, true)], [[60, false, true, null], [40, false, true, null], [40, false, true, null], [10, false, true, null], [10, false, true, null]]);
  // word part tiles: a word of more than 7 letters (the article not counted) is tiled in parts, a shorter one in letters
  const plan = function (t, lang) { const p = LZ.tilesPlan(t, null, lang || 'de'); return [p.parts, p.cells.filter(function (c) { return c.pre; }).map(function (c) { return c.ch; }).join(''), p.tiles.length, p.cells.filter(function (c) { return c.fixed && !c.pre; }).map(function (c) { return c.ch; }).join('')]; };
  check('letter tiles card: up to 3 letters in letters, longer in word parts (spaces and hyphens fixed, nothing written; one syllable: two parts, Ze|lt, schl|echt)',
    [plan('Zelt'), plan('Fahrrad'), plan('Kühlschrank'), plan('Sehenswürdigkeit'), plan('spazieren gehen'), plan('U-Bahn'), plan('Kinder-Arzt'), plan('ab und zu'), plan('מברשת שיניים', 'he'), plan('student', 'en'), plan('breakfast', 'en'), plan('schlecht')],
    [[true, '', 2, ''], [true, '', 2, ''], [true, '', 2, ''], [true, '', 4, ''], [true, '', 4, ' '], [true, '', 2, '-'], [true, '', 3, '-'], [true, '', 3, '  '], [true, '', 4, ' '], [true, '', 2, ''], [true, '', 2, ''], [true, '', 2, '']]);
  check('one-syllable words in two parts', ['Schirm', 'Zelt', 'schlecht', 'Tisch', 'Haus', 'Brot'].map(function (w) { return LZ.tilesPlan(w, null, 'de').cells.filter(function (c) { return !c.fixed; }).map(function (c) { return c.ch; }).join('|'); }), ['Sch|irm', 'Ze|lt', 'schl|echt', 'Ti|sch', 'Ha|us', 'Br|ot']);
  const parts = function (w, lang) { return w.split(' ').map(function (x) { return LZ.rawParts(x, lang || 'de').join('|'); }).join(' '); };   // the splitter's syllables (partsOf then joins them to 2-4)
  const deWords = ['Sehenswürdigkeit', 'Einkaufszentrum', 'spazieren gehen', 'Geschirrspülmaschine', 'Krankenhaus', 'Bücherregal', 'Wohnzimmer',
    'Entschuldigung', 'Hausaufgaben', 'Staatsangehörigkeit', 'Kugelschreiber', 'Taschenlampe', 'Platzkarte', 'Straßenbahn', 'Apotheke', 'Situation', 'ein bisschen', 'Kunststoff'];
  check('word parts: German at its joints and syllables', deWords.map(function (w) { return parts(w); }),
    ['Se|hens|wür|dig|keit', 'Ein|kaufs|zen|trum', 'spa|zie|ren ge|hen', 'Ge|schirr|spül|ma|schi|ne', 'Kran|ken|haus', 'Bü|cher|re|gal', 'Wohn|zim|mer',
      'Ent|schul|di|gung', 'Haus|auf|ga|ben', 'Staats|an|ge|hö|rig|keit', 'Ku|gel|schrei|ber', 'Ta|schen|lam|pe', 'Platz|kar|te', 'Stra|ßen|bahn', 'Apo|the|ke', 'Si|tua|ti|on', 'ein bis|schen', 'Kunst|stoff']);
  const enWords = ['computer', 'important', 'beautiful', 'toothbrush', 'umbrella', 'grandmother', 'chocolate', 'afternoon'];
  check('word parts: English', enWords.map(function (w) { return parts(w, 'en'); }),
    ['com|pu|ter', 'im|por|tant', 'beau|ti|ful', 'tooth|brush', 'um|brel|la', 'grand|mo|ther', 'cho|co|late', 'af|ter|noon']);
  const heWords = ['מברשת', 'שיניים', 'אוניברסיטה', 'תלמידה', 'בית'];
  check('word parts: Hebrew, 2-3 letters each', heWords.map(function (w) { return parts(w, 'he'); }), ['מבר|שת', 'שינ|יים', 'אונ|יבר|סי|טה', 'תלמ|ידה', 'בית']);
  // every word of the courses: its parts join back to it, none of one letter (unless the word is), German parts 2-7 letters
  const partBad = [];
  [['de', deWords.concat(['Fahrrad', 'Frühstück', 'Theater', 'Feuerwehr', 'Universität', 'Idee', 'Oase', 'Geburtstag'])], ['en', enWords.concat(['elephant', 'idea', 'everything', 'yesterday'])], ['he', heWords.concat(['אבא', 'ים'])]].forEach(function (g) {
    g[1].forEach(function (t) {
      t.split(' ').forEach(function (w) {
        const p = LZ.partsOf(w, g[0]);
        if (p.join('') !== w) partBad.push(w + ': joins to ' + p.join(''));
        if (Array.from(w).length > 1 && p.some(function (x) { return Array.from(x).length < 2; })) partBad.push(w + ': a one-letter part ' + p.join('|'));
      });
    });
  });
  check('word parts: join back to the word, never a one-letter part', partBad, []);
  check('word parts: 2 up to 10 letters, 3 up to 15, 4 beyond', ['Wohnzimmer', 'Einkaufszentrum', 'Sehenswürdigkeit', 'computer'].map(function (w) { return LZ.partsOf(w, 'de').length; }), [2, 3, 4, 2]);
  let solved = [];
  ['Hund', 'Zelt', 'Apfel', 'Fahrrad', 'Kühlschrank', 'Sehenswürdigkeit', 'ein bisschen', 'מברשת שיניים', 'student', 'Ei', 'Tee', 'Kaffee', 'spazieren gehen', 'Frühstück'].forEach(function (t) {
    for (let k = 0; k < 300; k++) {
      let r = k / 300;   // a few of the random numbers that leave a list as it was (always the last place), and plain random ones
      const rng = k % 3 === 0 ? function () { return 0.999; } : k % 3 === 1 ? function () { r = (r * 9301 + 0.49297) % 1; return r; } : Math.random;
      const p = LZ.tilesPlan(t, rng, /[א-ת]/.test(t) ? 'he' : 'de'), want = p.cells.filter(function (c) { return !c.fixed; }).map(function (c) { return c.ch; });
      if (p.tiles.slice().sort().join('|') !== want.slice().sort().join('|')) solved.push(t + ': other tiles');
      if (want.length >= 2 && new Set(want).size > 1 && p.tiles.join('|') === want.join('|')) solved.push(t + ': already in order');
    }
  });
  check('letter tiles card: the tiles are the word\'s letters or parts, shuffled, never already in order (2 or more different)', solved.filter(function (x, i, a) { return a.indexOf(x) === i; }), []);
  check('letter tiles card: a word of one letter repeated cannot be shuffled (kept as it is)', LZ.tilesPlan('aaa').tiles.join(''), 'aaa');
  // the player's own words: only the MEANING side (d2e, as it is now) decides; below familiarAt (25%) they join, for good
  const ss = E.newState(), zs = LZ.clean();
  E.adopt(ss, 'Hund', 0.1, false); E.adopt(ss, 'Katze', 0.7, false); E.adopt(ss, 'Apfel', 0.7, false);
  E.card(ss, 'Hund', 'e2d').c = 0.6; E.card(ss, 'Katze', 'e2d').c = 0.05;
  LZ.build(ss, zs, opts(DE, 0, 1));
  check('regular words: d2e 10% (e2d 60%) joins the lagoon; d2e 70% with e2d 5% does not', [LZ.inLagoon(zs, 'Hund'), LZ.inLagoon(zs, 'Katze'), LZ.inLagoon(zs, 'Apfel')], [true, false, false]);
  NOW += 3 * 864e5;   // Apfel's meaning fades: 70% → 8.75% after 3 days
  LZ.build(ss, zs, opts(DE, 0, 1));
  E.card(ss, 'Hund', 'd2e').c = 0.9; E.card(ss, 'Hund', 'd2e').t = NOW;
  LZ.build(ss, zs, opts(DE, 0, 1));
  check('a faded meaning side joins too; a stranger that got strong stays in the lagoon for good', [LZ.inLagoon(zs, 'Apfel'), LZ.inLagoon(zs, 'Hund'), zs.list.indexOf('Hund') >= 0], [true, true, true]);
  NOW -= 3 * 864e5;
  // fully separate: lagoon swipes never move regular cards, regular answers never move lagoon cards
  const reg = Math.round(E.card(ss, 'Hund', 'd2e').c * 100);
  LZ.swipe(E, ss, zs, null, 'Hund', true, D); LZ.swipe(E, ss, zs, null, 'Hund', false, D);
  const lag = lc(zs, 'Hund');
  E.answer(ss, 'Hund', 'd2e', 'wrong', D); E.answer(ss, 'Hund', 'e2d', 'correct', D);
  check('lagoon and regular confidences are independent', [reg, Math.round(E.card(ss, 'Hund', 'd2e').c * 100) === 45, lc(zs, 'Hund') === lag, pc(lag)], [90, true, true, 15]);
  // words never leave: hundreds of swipes, right and wrong, and every word that came in is still there
  const zn = LZ.clean(), sn = E.newState(), ever = {};
  LZ.build(sn, zn, opts(DE, 0, 1));
  for (let r = 0; r < 10; r++) {
    const ro = LZ.newRound();
    for (let i = 0; i < 40; i++) { LZ.build(sn, zn, opts(DE, 0, 1)); zn.list.forEach(function (id) { ever[id] = true; }); const id = LZ.next(E, sn, zn, ro, D, rng); LZ.swipe(E, sn, zn, ro, id, rng() < 0.85, D); }
  }
  const joinedN = Object.keys(zn.checked).filter(function (id) { return sn.introduced.indexOf(id) >= 0; }).length;
  check('words never leave the lagoon (joined ones included), and many joined over 400 swipes', [Object.keys(ever).every(function (id) { return zn.list.indexOf(id) >= 0; }), joinedN >= 5], [true, true]);
  const weakNew = zn.list.filter(function (id) { const v = lc(zn, id); return !LZ.isMain(sn, id) && (v === null || v < 0.5); }).length;
  check('new words come in while fewer than 8 lagoon-only words are weak', weakNew >= LZ.NEW_WHEN, true);
  // fading: a joined word, strong today, comes more often after 5 days away
  const J = Object.keys(zn.checked).filter(function (id) { return sn.introduced.indexOf(id) >= 0; })[0];
  const rate = function () {
    let n = 0;
    for (let i = 0; i < 2000; i++) { const ro = LZ.newRound(); ro.n = 100; if (LZ.next(E, sn, zn, ro, D, rng) === J) n++; }
    return n;
  };
  zn.lagoon.cards[J + '|d2e'].c = 0.95; zn.lagoon.cards[J + '|d2e'].t = NOW; zn.lagoon.cards[J + '|d2e'].h = 1;
  const r0 = rate(), c0 = lc(zn, J);
  NOW += 5 * 864e5;
  const r5 = rate(), c5 = lc(zn, J);
  NOW -= 5 * 864e5;
  check('fading over days lowers a joined word (95% → 3%) and it is picked more often', [pc(c0), c5 < 0.05, r5 > r0 * 3], [95, true, true]);
  // spacing and the share of joined words, over many simulated rounds
  let close = 0, mainN = 0, total = 0, worst = 0;
  for (let t = 0; t < 100; t++) {
    const zt = LZ.clean(), st = E.newState();
    DE.slice(0, 20).forEach(function (w) { E.adopt(st, w.id, 0.1, false); });   // 20 regular strangers in the lagoon
    LZ.build(st, zt, opts(DE, 0, 1));
    const ro = LZ.newRound(), seq = [];
    for (let i = 0; i < 30; i++) { LZ.build(st, zt, opts(DE, 0, 1)); const id = LZ.next(E, st, zt, ro, D, rng); seq.push(id); LZ.swipe(E, st, zt, ro, id, rng() < 0.7, D); }
    seq.forEach(function (id, i) { const k = seq.indexOf(id, i + 1); if (k > 0 && k - i <= LZ.SPACE) close++; });
    const m = seq.filter(function (id) { return LZ.isMain(st, id); }).length;
    mainN += m; total += seq.length; worst = Math.max(worst, m);
  }
  check('spacing: no word within 6 cards of itself (pool of 8 or more)', close, 0);
  check('joined words: at most 25% of a round (and some come)', [worst <= 7, mainN > 0, mainN / total <= 0.25], [true, true, true]);
  const zu = LZ.clean(), su = E.newState(), ru = LZ.newRound();
  LZ.build(su, zu, opts(DE, 0, 1));
  let un = 0;
  for (let i = 0; i < 120; i++) { const id = LZ.next(E, su, zu, ru, D, rng); if (!id) break; un++; LZ.swipe(E, su, zu, ru, id, false, D); }
  check('a timed round has no swipe limit: 120 swipes of misses', un, 120);
  // a two-word card (combo 5): a word already swiped
  const rk = LZ.newRound(), picks = {};
  for (let i = 0; i < 50; i++) { const id = LZ.next(E, su, zu, rk, D, rng, { known: true }); picks[id] = 1; }
  check('a two-word card: only words already swiped', Object.keys(picks).every(function (id) { return lc(zu, id) !== null; }), true);
  // heard cards: about a quarter of each round, only words seen before, the better-known ones more often
  const et = LZ.earTally();
  check('heard cards: never the first card; behind the share: maybe, half a card behind or more: surely; ahead: never; 2 in a row at most; a share of 0 none, 1 every card',
    [LZ.earWanted({ n: 0, heard: 0, run: 0 }, 0), LZ.earWanted({ n: 3, heard: 0, run: 0 }, 0.99), LZ.earWanted({ n: 4, heard: 1, run: 0 }, 0.49), LZ.earWanted({ n: 4, heard: 1, run: 0 }, 0.51),
      LZ.earWanted({ n: 4, heard: 2, run: 0 }, 0), LZ.earWanted({ n: 20, heard: 0, run: 2 }, 0), LZ.earWanted({ n: 5, heard: 0, run: 0 }, 0, 0), LZ.earWanted({ n: 0, heard: 0, run: 0 }, 0.99, 1)],
    [false, true, true, false, false, false, false, true]);
  LZ.earCount(et, true); LZ.earCount(et, true); LZ.earCount(et, false);
  check('heard cards: the tally counts every card, heard ones and the run', [et.n, et.heard, et.run, LZ.earOk(null), LZ.earOk(0), LZ.earOk(0.9, { right: 'a' })], [3, 2, 0, false, true, false]);
  // a simulated player from a brand-new lagoon: 12 rounds of 25 cards, 80% right
  const ze = LZ.clean(), se = E.newState(), swiped = {}, shares = [];
  let heardFirst = 0, heardN = 0, cardsN = 0, confH = 0, confS = 0, shownN = 0;
  LZ.build(se, ze, opts(DE, 0, 1));
  for (let r = 0; r < 12; r++) {
    const ro = LZ.newRound(), tl = LZ.earTally();
    let h = 0;
    for (let i = 0; i < 25; i++) {
      LZ.build(se, ze, opts(DE, 0, 1));
      const want = LZ.earWanted(tl, rng());
      const id = LZ.next(E, se, ze, ro, D, rng, want ? { known: true } : null), v = lc(ze, id);
      const ear = want && LZ.earOk(v, LZ.isCheck(ro, id));
      if (ear && !swiped[id]) heardFirst++;
      LZ.earCount(tl, ear);
      if (ear) { h++; confH += v; } else if (v !== null) { shownN++; confS += v; }
      swiped[id] = true;
      LZ.swipe(E, se, ze, ro, id, rng() < 0.8, D);
    }
    shares.push(h / 25); heardN += h; cardsN += 25;
  }
  console.log('  heard share per round:', shares.map(function (x) { return Math.round(x * 100) + '%'; }).join(' '), '| heard conf avg', pc(confH / heardN), 'shown (seen) conf avg', pc(confS / shownN));
  check('heard cards: about 25% over the rounds (each round 16% to 32%), never a word before it was seen, the heard ones better known',
    [Math.abs(heardN / cardsN - 0.25) < 0.03, shares.every(function (x) { return x >= 0.16 && x <= 0.32; }), heardFirst, confH / heardN > confS / shownN], [true, true, 0, true]);
  // migration from the old lazy bank
  const old = { list: ['Hund', 'Baum', 'Tisch'], conf: { Baum: 0.1, Tisch: 0 }, from: { Katze: true }, first: { Katze: true }, firstR: { Katze: true }, lv: 'L0', n: 7, bn: 3, due: 12, rounds: 2 };
  const mg = LZ.clean(JSON.parse(JSON.stringify(old)), NOW);
  check('migration: old list and lazy words become lagoon words (x2, 0 = not swiped), joined ones checked at 85%, first cards still owed',
    [mg.lagoon.introduced.slice().sort(), pc(lc(mg, 'Baum')), lc(mg, 'Tisch'), lc(mg, 'Hund'), pc(lc(mg, 'Katze')), !!mg.checked.Katze, !!mg.first.Katze, !!mg.firstR.Katze, mg.bn, mg.due, mg.rounds],
    [['Baum', 'Hund', 'Katze', 'Tisch'], 20, null, null, 85, true, true, true, 3, 12, 2]);
  const again = LZ.clean(JSON.parse(JSON.stringify(mg)));
  check('the lagoon is kept over a reload (no second migration)', [again.lagoon.introduced, pc(lc(again, 'Baum')), !!again.checked.Katze], [mg.lagoon.introduced, 20, true]);
  // the bonus card: after 10 regular cards the first time, then after 10 to 30
  const bz = LZ.clean();
  for (let i = 0; i < 9; i++) LZ.counted(bz);
  const before = LZ.due(bz);
  LZ.counted(bz);
  const at10 = LZ.due(bz);
  LZ.taken(bz, rng);
  // the lagoon's pictures: a single picture or a scene, by any meaning of the word (about 780 German words with the lazy pictures)
  const PX = require('./pics.js'), lm = PX.lazyMap(DE), n = Object.keys(lm).length;
  check('German words with a picture for the lagoon: about 780 (single, lazy or scene)', [n > 700, n < 1200, Object.keys(lm).filter(function (id) { return lm[id].single; }).length > 200], [true, true, true]);
  check('bonus card: due at the 10th card, then in 10 to 30', [before, at10, bz.bn, bz.due >= 10 && bz.due <= 30], [false, true, 0, true]);
  E.setClock(null);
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
  const D = Object.assign({}, E.DEFAULTS, { masterGap: 0 }), LP = LZ.lagoonParams(D), by = {};
  W.forEach(function (w) { by[w.id] = w; });
  let NOW = 1.75e12;
  E.setClock(function () { return NOW; });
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
  // grammar confidence is its own: the word's lagoon and regular confidences never move
  const s = E.newState(), z = LZ.clean();
  E.adopt(s, 'Mann', 0.7, false); s.shown.Mann = true;
  z.lagoon.introduced.push('Mann'); z.lagoon.cards['Mann|d2e'] = { c: 0.7, last: 0, right: 3, wrong: 0, t: NOW };
  const w0 = [pc(LZ.confOf(E, s, z, 'Mann', D)), pc(E.card(s, 'Mann', 'd2e').c), pc(E.card(s, 'Mann', 'e2d').c)];
  const a1 = LG.answer(E, z.gram, 'art:Mann', true, LP), a2 = LG.answer(E, z.gram, 'art:Mann', true, LP), p1 = LG.answer(E, z.gram, 'pl:Mann', false, LP), p2 = LG.answer(E, z.gram, 'pl:Mann', true, LP);
  const w1 = [pc(LZ.confOf(E, s, z, 'Mann', D)), pc(E.card(s, 'Mann', 'd2e').c), pc(E.card(s, 'Mann', 'e2d').c)];
  check('grammar confidence: its own per item (first right 30%, then +35% of the gap; first wrong 0%), the word untouched',
    [a1.before, pc(a1.after), pc(a2.after), pc(p1.after), pc(p2.after), w1, w0, z.lagoon.cards['art:Mann|d2e'], s.cards['art:Mann|d2e'], z.gram.introduced], [null, 30, 54.5, 0, 35, [70, 70, 70], [70, 70, 70], undefined, undefined, ['art:Mann', 'pl:Mann']]);
  const a3 = LG.answer(E, z.gram, 'art:Mann', false, LP);
  check('grammar miss: halves the item (54.5% → 27.2%), the plural item and the word stay', [pc(a3.after), pc(LG.confOf(E, z.gram, 'pl:Mann', LP)), pc(LZ.confOf(E, s, z, 'Mann', D))], [27.2, 35, 70]);
  // saved and loaded: an old save without grammar gets an empty one; a save with it keeps it
  const old = LZ.clean(JSON.parse(JSON.stringify({ lagoon: z.lagoon, checked: {}, list: ['Mann'] })));
  const kept = LZ.clean(JSON.parse(JSON.stringify(z)));
  check('grammar state: an old save loads with an empty one, a save keeps it', [Object.keys(old.gram.cards).length, Array.isArray(old.gram.introduced), pc(LG.confOf(E, kept.gram, 'art:Mann', LP)), pc(LZ.confOf(E, s, kept, 'Mann', D)), LZ.clean({ gram: 'junk' }).gram.q], [0, true, 27.2, 70, 0]);
  // the pick leans to weak items; the last cards' words wait
  const g = LG.clean(null);
  g.cards['art:Hund|d2e'] = { c: 0.95, last: 0, right: 5, wrong: 0, t: NOW };
  g.cards['art:Katze|d2e'] = { c: 0.1, last: 0, right: 0, wrong: 2, t: NOW };
  let sd = 5, weak = 0;
  const rng = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  for (let i = 0; i < 1000; i++) if (LG.pick(E, g, ['art:Hund', 'art:Katze'], LP, [], rng) === 'art:Katze') weak++;
  check('grammar pick: a weak item (10%) far more often than a strong one (95%), a recent word waits', [weak > 900, LG.pick(E, g, ['art:Hund', 'art:Katze'], LP, ['pl:Katze'], rng)], [true, 'art:Hund']);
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
  E.setClock(null);
})();

// ---- the lagoon's grammar cards in the other courses (lazygram.js COURSES): es, el, ru, pl, he, eh
(function () {
  const LG = require('./lazygram.js'), HV = require('./he-verbs.js');
  const C = {
    es: [require('./es-words.js'), require('./es-verbs.js')], el: [require('./el-words.js'), require('./el-verbs.js')],
    ru: [require('./ru-words.js'), require('./ru-verbs.js')], pl: [require('./pl-words.js'), require('./pl-verbs.js')],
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
    { es: 'art person tense', el: 'art person tense', ru: 'person tense', pl: 'person tense', he: 'person tense', eh: 'person tense' });
  check('lagoon grammar: German stays as it was, the English course for German speakers has none', [LG.has('de'), LG.has('es'), LG.has('eh'), LG.has('en')], [true, true, true, false]);
  // doors: es el / la (two: always two doors), el ο / η / το
  const es = T.es, el = T.el, he = T.he, eh = T.eh, ru = T.ru;
  const esArt = es.cd('art:' + Object.keys(es.by).find(function (id) { return es.by[id].art === 'la' && !es.by[id].fn; }));
  check('lagoon doors: Spanish la / el, two doors at any confidence; Greek ο / η / το',
    [esArt.doors, esArt.doorCls, LG.choices(esArt, 0.95, rng).length, LG.choices(esArt, null, rng).length, el.cd('art:εκατομμύριο').full, el.cd('art:εκατομμύριο').doors,
      LG.itemsOf('los', { id: 'x', art: 'los', de: 'x' }, es.tb, true), LG.itemsOf('x', { id: 'x', art: 'τα', de: 'x' }, el.tb, true)],
    [['el', 'la'], ['der', 'die'], 2, 2, 'το εκατομμύριο', ['ο', 'η', 'το'], [], []]);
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
  // Russian: the past by gender; они is мы and вы too
  const rp = ru.cd('person:болеть:p1');
  check('lagoon who, Russian past: болела is она; болели они · мы · вы',
    [rp.form, rp.oks, LG.whoLine(rp, 1), LG.whoAll(ru.cd('person:болеть:p2'))], ['болела', [1], 'она болела · she was ill', 'болели = они · мы · вы']);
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
  const heIds = HEW.map(function (w) { return w.id; }).join('|');
  check('hebrew speakers: every Hebrew word, same ids', [EH.length, EH.map(function (w) { return w.id; }).join('|') === heIds], [HEW.length, true]);
  check('hebrew speakers: every word has English, and Hebrew without nikud as its meaning', EH.filter(function (w) {
    return !/[a-z]/i.test(w.de) || !w.en.length || !w.en.every(function (m) { return /[א-ת]/.test(m) && !/[\u0591-\u05C7]/.test(m); }) || w.ml !== 'he';
  }).map(function (w) { return w.id; }), []);
  const h0 = HEW.find(function (w) { return w.id === 'שולחן'; }) || HEW[0];
  check('hebrew speakers: the word is the first English meaning, the meaning the Hebrew word', [by[h0.id].de, by[h0.id].en[0], by['לעבוד'].de], [h0.en[0], h0.de, 'to work']);
  check('hebrew speakers: same levels, topics and groups', [EH.every(function (w, i) { return w.diff === HEW[i].diff && w.topic === HEW[i].topic && w.lvl === HEW[i].lvl; }), EH.groups.length > 90], [true, true]);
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

// ---- a stranger's card starts with half its word: the start one time, the end the next (E.halfHint, E.hintSide)
(function () {
  const A = require('./a1.js'), by = {};
  A.forEach(function (w) { by[w.id] = w; });
  const store = {};
  check('half hint: the sides take turns per card (start first)',
    [E.hintSide(store, 'Bahnhof|e2d'), E.hintSide(store, 'Bahnhof|e2d'), E.hintSide(store, 'Bahnhof|e2d'), E.hintSide(store, 'Bahnhof|d2e')], ['start', 'end', 'start', 'start']);
  check('half hint: the side is kept by card', store, { 'Bahnhof|e2d': 'start', 'Bahnhof|d2e': 'start' });
  // the end half: rounded up, never the whole word; the article stands in front and is never part of it
  check('half hint: end of a noun, its article in front', E.halfHint(by['Bahnhof'], 'e2d', 'end'), { pre: 'der ', post: 'nhof' });
  check('half hint: end of an odd word is rounded up', E.halfHint(by['Mittwoch'], 'e2d', 'end').post, 'woch');
  check('half hint: the start, as before', E.halfHint(by['Bahnhof'], 'e2d', 'start'), { pre: 'der Bahn', post: '' });
  check('half hint: a Hint press adds one letter in front of the end', E.halfHint(by['Bahnhof'], 'e2d', 'end', 1).post, 'hnhof');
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
// ---- the help ladder of a weak German card (E.helpStage): word part tiles below tilesBelow, the half word below familiarAt, then typed
(function () {
  const D = E.DEFAULTS;
  check('help ladder: tiles, half word, plain by confidence',
    [0, 0.05, 0.119, 0.12, 0.2, 0.249, 0.25, 0.6].map(function (v) { return E.helpStage(v, D); }), ['tiles', 'tiles', 'tiles', 'half', 'half', 'half', '', '']);
  check('help ladder: no tiles card possible (meaning side, group round) → the half word; tilesBelow 0 → never tiles',
    [E.helpStage(0.05, D, false), E.helpStage(0.05, Object.assign({}, D, { tilesBelow: 0 }))], ['half', 'half']);
  check('help ladder: tilesBelow above familiarAt is capped there', E.helpStage(0.3, Object.assign({}, D, { tilesBelow: 0.5 })), '');
  check('tiles booking: clean = a hinted right answer, slips = a hinted almost, 3 slips / skipped = wrong',
    ['correct', 'almost', 'wrong'].map(function (g) { const b = E.tilesBooking(g, D); return b.grade + ' ' + b.boost; }), ['almost 1', 'almost 0.5', 'wrong 1']);
  // a weak German card from 5%, answered clean each time it comes: tiles → half word → typed
  const s = E.newState();
  E.expandIfReady(s, WORDS, P);
  const id = s.introduced[0], c = realCard(s, id, 'e2d');
  c.c = 0.05; c.t = 0;
  const steps = [];
  for (let i = 0; i < 5; i++) {
    const v = E.conf(c, P), st = E.helpStage(v, P) || 'typed';
    const b = st === 'tiles' ? E.tilesBooking('correct', P) : st === 'half' ? { grade: 'almost', boost: P.hintFactor / P.almostFactor } : { grade: 'correct', boost: 1 };
    E.answer(s, id, 'e2d', b.grade, P, false, b.boost, 0);
    steps.push(st + ' ' + Math.round(v * 100) + '→' + Math.round(c.c * 100));
  }
  check('help ladder: a weak word climbs, a step each clean answer', steps, ['tiles 5→22', 'half 22→35', 'typed 35→58', 'typed 58→73', 'typed 73→82']);
  // with slips on the tiles it climbs slower, skipped it falls; a miss later brings the tiles back
  c.c = 0.05;
  E.answer(s, id, 'e2d', E.tilesBooking('almost', P).grade, P, false, E.tilesBooking('almost', P).boost, 0);
  const slipped = Math.round(c.c * 1000);
  c.c = 0.2;
  E.answer(s, id, 'e2d', 'wrong', P);
  check('help ladder: tiles with slips 5% → 13% (half word next); a half-word card missed at 20% → 10%, tiles again',
    [slipped, E.helpStage(slipped / 1000, P), Math.round(c.c * 100), E.helpStage(E.conf(c, P), P)], [133, 'half', 10, 'tiles']);
})();
// A sentence's own confidence picks its card form: heard ordering → seen ordering → read → listen → write.
(function () {
  const fs = require('fs'), T0 = 1e12, DAYMS = 864e5;
  const on = { hear: true, typed: true }, form = function (v, o) { const f = E.sentForm(v, Object.assign({}, on, o)); return f ? f.kind + (f.ear ? ' heard' : '') : null; };
  check('sentence bands: heard ordering, seen ordering, read, listen, write',
    [form(0.1), form(0.34), form(0.35), form(0.59), form(0.6), form(0.71), form(0.72), form(0.83), form(0.84), form(1)],
    ['order heard', 'order heard', 'order', 'order', 'read', 'read', 'listen', 'listen', 'write', 'write']);
  check('sentence bands: no sound → seen ordering and no listen; words not mastered → ordering; English course too',
    [form(0.1, { hear: false }), form(0.75, { hear: false }), form(0.9, { typed: false }), form(0.2, { typed: false })], ['order', 'read', 'order', 'order heard']);
  check('sentence bands: too long to order → waits, then read at least; by voice → read, from listen on speak',
    [form(0.2, { long: true, typed: false }), form(0.2, { long: true }), form(0.9, { long: true }), form(0.5, { voice: true }), form(0.8, { voice: true }), form(0.8, { voice: true, typed: false })],
    [null, 'read', 'write', 'read', 'speak', null]);
  check('a new sentence starts at heard ordering (seen without sound); a long one at read',
    [form(E.sentNew(false).v), form(E.sentNew(false).v, { hear: false }), form(E.sentNew(true).v, { long: true })], ['order heard', 'order', 'read']);
  const at = function (v) { return { v: v, last: T0, n: 3, h: 7 }; };
  check('sentence gains: ordering clean +10, 1-2 slips +4, 3 slips −8; capped at 65 by ordering',
    [E.sentAnswer(at(0.2), E.sentHow(0), true, T0).v, E.sentAnswer(at(0.2), E.sentHow(2), true, T0).v, E.sentAnswer(at(0.2), E.sentHow(3), true, T0).v,
      E.sentAnswer(at(0.6), 'clean', true, T0).v, E.sentAnswer(at(0.7), 'clean', true, T0).v], [0.3, 0.24, 0.12, 0.65, 0.7]);
  check('sentence gains: typed right +6, close +3, wrong −12; never above 1 or below 0',
    [E.sentAnswer(at(0.7), 'clean', false, T0).v, E.sentAnswer(at(0.7), 'slip', false, T0).v, E.sentAnswer(at(0.7), 'miss', false, T0).v,
      E.sentAnswer(at(0.98), 'clean', false, T0).v, E.sentAnswer(at(0.05), 'miss', true, T0).v], [0.76, 0.73, 0.58, 1, 0]);
  const r1 = E.sentAnswer(at(0.5), 'clean', true, T0), r2 = E.sentAnswer(at(0.5), 'miss', true, T0);
  check('sentence half-life: grows on a clean pass, shrinks on a miss; answers counted', [r1.h > 7, r2.h < 7, r1.n, r1.last], [true, true, 4, T0]);
  check('sentence fading: none at once, half the way to 35% after a half-life, never below 35%',
    [E.sentConf(at(0.9), T0), Math.round(E.sentConf(at(0.9), T0 + 7 * DAYMS) * 1000) / 1000, E.sentConf(at(0.3), T0 + 70 * DAYMS)], [0.9, 0.625, 0.3]);
  // the ladder climbed: from a new sentence, clean passes only (typing allowed once the words are mastered)
  let rec = null, now = T0;
  const seq = [];
  for (let k = 0; k < 12; k++) {
    const v = rec ? E.sentConf(rec, now) : E.sentNew(false).v, f = E.sentForm(v, on);
    seq.push(f.kind + (f.ear ? '+' : ''));
    rec = E.sentAnswer(rec, 'clean', f.kind === 'order', now);
    now += 10 * 60e3;   // ten minutes between rounds
  }
  check('repeated clean passes move the form up, easy to hard',
    seq.join(' '), 'order+ order+ order order order read read listen listen write write write');
  const down = E.sentAnswer({ v: 0.86, last: now, n: 9, h: 20 }, 'miss', false, now);
  check('a missed written sentence comes back one form down (listen)', E.sentForm(down.v, on).kind, 'listen');
  const m = E.sentMigrate({ a: 1, b: -1, c: 0, d: 'x' }, T0);
  check('migration: ordered right → read (60%), went wrong → the start (15%), anything else dropped',
    [Object.keys(m).sort(), m.a.v, m.b.v, form(m.a.v), form(m.b.v), form(m.a.v, { typed: false })], [['a', 'b'], 0.6, 0.15, 'read', 'order heard', 'order']);
  check('saved records are checked', [E.sentClean(null), E.sentClean({ v: 'x' }), E.sentClean({ v: 1.5, last: 5 })], [null, null, { v: 1, last: 5, n: 0, h: 7 }]);
  const app = fs.readFileSync('app.js', 'utf8');
  check('saved data is version 14 and migrates the ladder', [/const out = \{ pv: 14,/.test(app), /!\(saved\.pv >= 13\)[^\n]*sentMigrate/.test(app)], [true, true]);
})();
// The ease break: blocks of 4 regular cards, fewer than 2 right makes the next card a break, at most once per 8 cards
(function () {
  check('ease: not before a block of 4 is complete', [E.easeDue([], null), E.easeDue([0], null), E.easeDue([0, 0, 0], null)], [false, false, false]);
  check('ease: 4 cards, 0 or 1 right: a break (no break yet)', [E.easeDue([0, 0, 0, 0], null), E.easeDue([0, 1, 0, 0], null)], [true, true]);
  check('ease: 4 cards, 2 or more right: no break', [E.easeDue([1, 0, 1, 0], null), E.easeDue([1, 1, 1, 1], null)], [false, false]);
  check('ease: only the last block of 4 counts', [E.easeDue([1, 1, 1, 1, 0, 0, 0, 0], null), E.easeDue([0, 0, 0, 0, 1, 1, 0, 0], null)], [true, false]);
  check('ease: not between blocks', E.easeDue([0, 0, 0, 0, 0], null), false);
  check('ease: never sooner than 8 cards after a break', [E.easeDue([0, 0, 0, 0], 4), E.easeDue([0, 0, 0, 0], 7), E.easeDue([1, 1, 0, 0, 0, 0, 0, 0], 8)], [false, false, true]);
  // the window resets after a break: the first block after it can not bring one, the second can
  const ease = E.easeClean(null), got = [];
  for (let i = 0; i < 4; i++) got.push(E.easeRecord(ease, false));
  check('ease: 4 misses in a new game: a break after the 4th', got, [false, false, false, true]);
  E.easeTaken(ease, 'pics');
  check('ease: a break taken resets the window', [ease.h, ease.n, ease.due, ease.last], [[], 0, false, 'pics']);
  const after = [];
  for (let i = 0; i < 8; i++) after.push(E.easeRecord(ease, false));
  check('ease: after a break, misses bring the next one at 8 cards, not 4', after.indexOf(true), 7);
  E.easeTaken(ease, '');   // none could come: let go, the gap since the last break runs on
  check('ease: a break let go keeps its count since the last one', [ease.h, ease.n, ease.last], [[], 8, 'pics']);
  const long = E.easeClean(null);
  for (let i = 0; i < 30; i++) E.easeRecord(long, true);
  check('ease: a long run of right answers keeps only a few, in step with the blocks', [long.h.length <= 8, long.h.length % 4, long.due], [true, 2, false]);
  check('ease: a reload keeps the blocks in step', [E.easeClean({ h: [1, 1, 1, 1, 1, 1, 1, 1, 1, 0] }).h.length % 4, E.easeClean({ n: -1, last: 'x' })], [2, { h: [], n: null, last: '', due: false }]);
  check('ease: lagoon and pictures take turns; one only: that one; none: no break',
    [E.easePick('lagoon', true, true), E.easePick('pics', true, true), E.easePick('', true, true, function () { return 0.2; }), E.easePick('', true, true, function () { return 0.7; }),
      E.easePick('lagoon', false, true), E.easePick('pics', true, false), E.easePick('', false, false)], ['pics', 'lagoon', 'lagoon', 'pics', 'pics', 'lagoon', '']);
})();

// The picture round: after each cycle (3 one way, then 3 the other) a few single pictures; never a picture seen lately
(function () {
  const pr = E.picRoundClean(null), on = { on: true };
  check('pictures: defaults are 3 a run, 3 pictures, 30 cards apart', [E.DEFAULTS.directionRun, E.DEFAULTS.picRound, E.DEFAULTS.picGap], [3, 3, 30]);
  check('pictures: due after 2 runs, not after 1', [E.picRoundDue(pr, 0), E.picRoundDue(pr, 1), E.picRoundDue(pr, 2), E.picRoundDue(pr, 5)], [false, false, true, true]);
  E.picRoundReset(pr, 4);
  check('pictures: the count starts again when the round comes or is let go', [E.picRoundDue(pr, 5), E.picRoundDue(pr, 6)], [false, true]);
  check('pictures: waits for sentences and games, let go in a round, off when switched off', [
    E.picRoundWhen(pr, 6, on), E.picRoundWhen(pr, 5, on), E.picRoundWhen(pr, 6, { on: true, sentences: true }), E.picRoundWhen(pr, 6, { on: true, busy: true }),
    E.picRoundWhen(pr, 6, { on: true, blocked: true }), E.picRoundWhen(pr, 6, { on: true, sentences: true, blocked: true }), E.picRoundWhen(pr, 6, { on: false })],
  ['go', '', 'wait', 'wait', 'skip', 'wait', '']);
  check('pictures: fresh only after the gap', [E.picFresh({}, 'a', 10, 30), E.picFresh({ a: 5 }, 'a', 20, 30), E.picFresh({ a: 5 }, 'a', 35, 30), E.picFresh(null, 'a', 0, 30)], [true, false, true, true]);
  const cands = [{ id: 1, f: 'cat' }, { id: 2, f: 'dog' }, { id: 3, f: 'cat' }, { id: 4, f: 'sun' }, { id: 5, f: 'car' }];
  const ids = function (l) { return l.map(function (c) { return c.id; }); };
  check('pictures: one per picture, the seen-lately left out, the never-seen first, then the longest ago',
    [ids(E.picRoundPick(cands, {}, 100, 30, 3)), ids(E.picRoundPick(cands, { dog: 90, cat: 20, car: 10 }, 100, 30)), ids(E.picRoundPick(cands, { cat: 99, dog: 99, sun: 99, car: 99 }, 100, 30, 3))],
    [[1, 2, 4], [4, 5, 1], []]);
  check('pictures: a saved round is checked', [E.picRoundClean({ at: '4', seen: { a: 3, b: 'x', c: NaN } }), E.picRoundClean('x')], [{ at: 4, seen: { a: 3 } }, { at: 0, seen: {} }]);
  // the card sequence as the game plays it: runs of 3, a picture round after each cycle, a sentence round now and then
  let seed = 11;
  function rng() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
  const s = E.newState(), r = E.picRoundClean(null), seq = [];
  let sentLeft = 0, last = '', right = 0;
  for (let i = 0; i < 400 && seq.length < 160; i++) {
    const when = E.picRoundWhen(r, s.runsDone, { on: true, sentences: sentLeft > 0 || last === 'S' });
    if (when === 'go') { E.picRoundReset(r, s.runsDone); seq.push('P', 'P', 'P'); last = 'P'; continue; }
    if (sentLeft > 0 || (right >= 7 && last !== 'P')) { if (!sentLeft) { sentLeft = 3; right = 0; } sentLeft--; seq.push('S'); last = 'S'; continue; }   // a sentence round of 3, not right after pictures
    E.expandIfReady(s, WORDS, P, rng);
    const n = E.pick(s, P, rng);
    if (n.type === 'intro') { E.markShown(s, n.wordId, P); continue; }
    const ok = rng() < 0.8;
    if (ok) right++;
    E.answer(s, n.wordId, n.dir, ok ? 'correct' : 'wrong', P);
    seq.push(n.dir === 'd2e' ? 'g' : 'e'); last = n.dir;
  }
  const line = seq.join('');
  console.log('picture rounds: sequence', line.slice(0, 90));
  check('pictures: the first cycle is 3 one way, 3 the other, then 3 pictures', line.slice(0, 9), 'gggeeePPP');
  check('pictures: never right after a sentence round, and no sentence right after pictures', [/SP/.test(line), /PS/.test(line)], [false, false]);
  const between = line.split(/P+/).slice(1, -1).map(function (x) { return x.replace(/S/g, ''); });
  check('pictures: between two rounds, a run each way (at least 6 cards)', between.length > 5 && between.every(function (x) { return x.length >= 6 && /g/.test(x) && /e/.test(x); }), true);
})();

// The note cards (rounds.js): a round is done when the friends made in it reach its goal; the game's own notes come before it, in turn.
(function () {
  const R = require('./rounds.js');
  check('rounds: done at the goal, not before, not without a round', [R.due({ base: [], goal: 5 }, 5), R.due({ base: [], goal: 5 }, 6), R.due({ base: [], goal: 5 }, 4), R.due(null, 9), R.due({ goal: 5 }, 9)], [true, true, false, false, false]);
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

// A strong new player: new words sooner, sentences that skip the easy forms, the lagoon more often early on.
(function () {
  const P = E.DEFAULTS, ones = function (n) { const a = []; for (let i = 0; i < n; i++) a.push(1); return a; };
  const h90 = ones(16); h90[3] = 0; h90[11] = 0;   // 14 of 16 right
  const h80 = ones(16); h80[1] = h80[5] = h80[9] = 0;   // 13 of 16
  const fast = E.pace(P, h90), slow = E.pace(P, h80), few = E.pace(P, ones(10));
  check('pace: 85% or more of the last 16 right: new words sooner', [fast.fast, fast.params.expansionThreshold < P.expansionThreshold, fast.params.wordsPerExpansion, fast.params.maxLearning, fast.params.practiceAfterNew],
    [true, true, P.wordsPerExpansion + 2, P.maxLearning + 10, 2]);
  check('pace: below 85%, or fewer than 16 answers: the params as they are', [slow.fast, slow.params === P, few.fast, few.params === P], [false, true, false, true]);
  check('pace: an older miss run out of the window does not count', E.pace(P, [0, 0, 0, 0].concat(ones(16))).fast, true);
  const S = E.SENT;
  check('sentences: the level from the last 4', [E.sentLevel([]), E.sentLevel([1, 1, 1]), E.sentLevel([1, 1, 1, 1]), E.sentLevel([0, 1, 1, 1]), E.sentLevel([0, 1, 0, 1]), E.sentLevel([0, 0, 1, 1, 1, 1])], [0, 0, 2, 1, 0, 2]);
  check('sentences: a new sentence starts by the level (weak players on heard ordering)', [E.sentNew(false).v, E.sentNew(false, 0).v, E.sentNew(false, 1).v, E.sentNew(false, 2).v, E.sentNew(true, 0).v],
    [S.start, S.start, S.seenAt, S.readAt, S.readAt]);
  check('sentences: the form of a strong start: read when typing is open, seen ordering when not', [E.sentForm(E.sentNew(false, 2).v, { typed: true, hear: true }).kind, E.sentForm(E.sentNew(false, 2).v, { typed: false, hear: true })],
    ['read', { kind: 'order', ear: false }]);
  const t0 = 1e12;
  check('sentences: at level 2 a clean ordering jumps a form; a slip, or level 0, does not', [
    E.sentAnswer(E.sentNew(false), 'clean', true, t0, 2).v, E.sentAnswer({ v: S.seenAt, last: 0, n: 1, h: 7 }, 'clean', true, t0, 2).v,
    E.sentAnswer(E.sentNew(false), 'clean', true, t0, 0).v, E.sentAnswer(E.sentNew(false), 'slip', true, t0, 2).v], [S.seenAt, S.readAt, 0.25, 0.19]);
  check('sentences: at level 2 a clean typed answer reaches the next typed form; ordering never lifts past read', [
    E.sentAnswer({ v: S.readAt, last: 0, n: 1, h: 7 }, 'clean', false, t0, 2).v, E.sentAnswer({ v: 0.62, last: 0, n: 1, h: 7 }, 'clean', true, t0, 2).v], [S.listenAt, S.orderCap]);
  const LZ = require('./lazyvocab.js'), lz = { bn: 5, due: 10 }, seq = function (r) { return function () { return r; }; };
  LZ.taken(lz, seq(0), true); const e0 = lz.due; LZ.taken(lz, seq(0.999), true); const e1 = lz.due; LZ.taken(lz, seq(0.999)); const l1 = lz.due;
  check('lagoon: early on the bonus card comes after 12 to 20 cards, later after 10 to 30', [e0, e1, l1, lz.bn, LZ.EARLY_POOL], [12, 20, 30, 0, 100]);
})();

// Question and answer cards (qa.js): the bank, which pairs may come, the form each comes in, how a round is made.
(function () {
  const QA = require('./qa.js'), S = E.SENT, all = {};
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
  check('qa: free: every word a gap, the punctuation stays outside', QA.template(bf, true).map(function (t) { return t.gap + ':' + t.w + (t.post || ''); }), ['true:Der', 'true:Bahnhof', 'true:ist', 'true:dort.']);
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

  // the ladder: tiles → pick → type → free, from the pair's confidence (the sentences' numbers)
  const f = function (v, typed, mastered) { return QA.form(v, { typed: typed, mastered: mastered }, S); };
  check('qa: forms by confidence', [f(0.15, true, true), f(0.4, true, true), f(0.65, true, true), f(0.65, false, true), f(0.9, true, false), f(0.9, true, true)],
    ['tiles', 'pick', 'type', 'pick', 'type', 'free']);
  check('qa: an answer too long to order starts at its template', [QA.form(0.15, { typed: true, long: true }, S), QA.form(0.4, { typed: true, long: true }, S)], ['pick', 'pick']);
  // played clean from new: how many cards each form takes (a new pair starts at tiles)
  (function () {
    let rec = E.sentNew(false), t = 1e12;
    const seen = [];
    for (let k = 0; k < 14; k++) {
      const v = E.sentConf(rec, t), fm = f(v, true, true);
      seen.push(fm[0]);
      rec = E.sentAnswer(rec, 'clean', fm === 'tiles' || fm === 'pick', t);
      t += 60000;
    }
    check('qa: played clean, a new pair goes tiles ×2, pick ×3, type ×4, then free', seen.join(''), 'ttpppttttfffff');
  })();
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
// "Who took the key?" (suspect.js): the case maker's promises in every course, its sentences, and the first cases of a new game.
(function () {
  const fs = require('fs'), S = require('./suspect.js'), ST = require('./starter.js');
  const L = { de: require('./a2.js'), es: require('./es-words.js'), he: require('./he-words.js'), el: require('./el-words.js'), ru: require('./ru-words.js'), pl: require('./pl-words.js'), en: require('./en-words.js'), eh: require('./eh-words.js') };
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
    check('suspect, ' + c + ': struggling 3 suspects 2 clues, normal 4-5 and 3, strong 6 and 4', shapes, [['3/2'], ['4/3', '5/3'], ['6/4']]);
    // the first cases of a new game: right after beginner step 1, the A1 warm-up and the A2 warm-up
    const first = function (words) {
      const ok = function (id) { return words.indexOf(id) >= 0; }, out = {};
      for (let i = 0; i < 40; i++) { const cs = S.make(c, { tier: 0, rnd: r, usable: ok }); out[cs ? cs.people.length + '/' + cs.clues.length : 'none'] = true; }
      return Object.keys(out).sort();
    };
    check('suspect, ' + c + ': a case right after step 1, the A1 warm-up and the A2 warm-up (3 suspects, 2 clues)',
      [first(ST[c][0].words), first(ST[c].known[1].concat(ST[c].warm[0].words)), first(ST[c].known[2].concat(ST[c].warm[1].words))], [['3/2'], ['3/2'], ['3/2']]);
    const cs1 = S.make(c, { tier: 0, rnd: S.rng(5), usable: function (id) { return ST[c][0].words.indexOf(id) >= 0; } });
    check('suspect, ' + c + ': the step 1 case is two men, one tall and one short, and a woman (or the other way round)',
      cs1.people.map(function (p) { return p.sex === cs1.people[cs1.ans].sex ? p.height : 'other'; }).sort(), ['other', 'short', 'tall']);
    check('suspect, ' + c + ': step 1 is 8 words; I, you, he, she, a man, a woman, tall, short; hello, yes and no in step 10',
      [ST[c][0].words.length, ST[c][0].words.slice(4).join(), ST[c][9].words.length], [8, [S.IDS[c].man, S.IDS[c].woman, S.IDS[c].tall, S.IDS[c].short].join(), 8]);
    check('suspect, ' + c + ': A1 assumes a man, a woman, tall and short known; A2 those and the A1 warm-up', [ST[c].known[0], ST[c].known[1].length, ST[c].known[2].length, ST[c].warm.map(function (g) { return g.words.length; })], [[], 4, 9, [5, 5]]);
  });
  // the sentences: each language's forms as a native speaker says them
  const say = function (c, a, v, neg, sex, fact) { return S.text(S.LANG[c], { a: a, v: v, neg: neg }, sex, fact); };
  check('suspect, de: sentences', [say('de', 'sex', 'f'), say('de', 'sex', 'm', false, 'm', true), say('de', 'glasses', true, true, 'f'), say('de', 'hat', true, true, 'm'), say('de', 'item', 'coffee', true, 'f'), say('de', 'item', 'water', false, 'm'), say('de', 'hair', 'black', false, 'f'), say('de', 'curly', true, true, 'm')],
    ['Die Täterin ist eine Frau.', 'Er ist ein Mann.', 'Sie trägt keine Brille.', 'Er trägt keinen Hut.', 'Sie hat keinen Kaffee.', 'Er hat Wasser.', 'Sie hat schwarze Haare.', 'Er hat glatte Haare.']);
  check('suspect, es: sentences agree with her and him', [say('es', 'sex', 'm'), say('es', 'height', 'tall', false, 'f'), say('es', 'hair', 'red', false, 'f'), say('es', 'item', 'book', true, 'm'), say('es', 'jacket', true, true, 'f'), say('es', 'curly', true, false, 'm')],
    ['El ladrón es un hombre.', 'Es alta.', 'Es pelirroja.', 'No tiene ningún libro.', 'No lleva chaqueta.', 'Tiene el pelo rizado.']);
  check('suspect, he: sentences agree with her and him', [say('he', 'sex', 'f'), say('he', 'height', 'short', false, 'f'), say('he', 'glasses', true, false, 'm'), say('he', 'jacket', true, true, 'f'), say('he', 'hat', true, false, 'm'), say('he', 'hair', 'black', false, 'f')],
    ['הגנבת היא אישה.', 'היא נמוכה.', 'יש לו משקפיים.', 'היא לא לובשת מעיל.', 'הוא חובש כובע.', 'יש לה שיער שחור.']);
  check('suspect, el: sentences agree with her and him', [say('el', 'sex', 'm'), say('el', 'height', 'tall', false, 'f'), say('el', 'age', 'young', false, 'f'), say('el', 'item', 'coffee', false, 'm'), say('el', 'item', 'coffee', true, 'm'), say('el', 'curly', true, false, 'f')],
    ['Ο κλέφτης είναι άντρας.', 'Είναι ψηλή.', 'Είναι νέα.', 'Έχει έναν καφέ.', 'Δεν έχει καφέ.', 'Έχει σγουρά μαλλιά.']);
  check('suspect, ru: sentences agree with her and him, negation in the genitive', [say('ru', 'sex', 'f'), say('ru', 'height', 'tall', false, 'f'), say('ru', 'glasses', true, true, 'm'), say('ru', 'item', 'book', true, 'f'), say('ru', 'beard', true, false, 'm'), say('ru', 'hair', 'blond', false, 'f')],
    ['Воровка — женщина.', 'Она высокая.', 'Он без очков.', 'У неё нет книги.', 'У него борода.', 'У неё светлые волосы.']);
  check('suspect, pl: sentences agree with her and him, negation in the genitive', [say('pl', 'sex', 'f'), say('pl', 'height', 'short', false, 'f'), say('pl', 'glasses', true, true, 'm'), say('pl', 'jacket', true, false, 'f'), say('pl', 'item', 'book', true, 'm'), say('pl', 'item', 'coffee', false, 'f')],
    ['Złodziejka to kobieta.', 'Jest niska.', 'Nie nosi okularów.', 'Ma na sobie kurtkę.', 'Nie ma książki.', 'Ma kawę.']);
  check('suspect, en: sentences', [say('en', 'sex', 'm'), say('en', 'glasses', true, true, 'f'), say('en', 'item', 'apple', false, 'm'), say('en', 'item', 'water', true, 'f'), say('en', 'hat', true, false, 'f')],
    ['The thief is a man.', 'She doesn\'t wear glasses.', 'He has an apple.', 'She doesn\'t have any water.', 'She is wearing a hat.']);
  ['de', 'es', 'he', 'el', 'ru', 'pl', 'en'].forEach(function (l) {
    const all = S.sentences(l);
    check('suspect, ' + l + ': every sentence whole (a capital or ¡ first, a stop last, no gap left)', all.filter(function (x) { return /[{}]|undefined|  |^\s|\s$/.test(x) || !/[.!]$/.test(x) || (l !== 'he' && !/^[¡A-ZÄÖÜÉÓ\u0391-\u03A9\u0386-\u038F\u0410-\u042FŁŚŻŹ]/.test(x)); }), []);
    check('suspect, ' + l + ': at most 110 sentences to record', all.length <= 110, true);
  });
  // a clue's words as a listening answer: wrong when a wrong pick fails it, else right once solved
  const cs = S.make('de', { tier: 1, rnd: S.rng(11) }), w = cs.people.findIndex(function (p, i) { return i !== cs.ans; }), f = S.feedback(cs, w);
  const res = S.results(cs, [w], true), bad = cs.clues.filter(function (o) { return !S.holds(cs.people[w], o); }).reduce(function (a, o) { return a.concat(o.ids); }, []);
  check('suspect: the words of a clue that rules out a wrong pick are wrong, the others right', res.every(function (x) { return x.ok === (bad.indexOf(x.id) < 0); }) && res.some(function (x) { return !x.ok; }) && f.clue >= 0, true);
  check('suspect: a case left unsolved: every clue word wrong', S.results(cs, [], false).every(function (x) { return !x.ok; }), true);
  // the recordings: every sentence of every language has its clip
  const key = function (s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); };
  const missing = [];
  ['de', 'es', 'he', 'el', 'ru', 'pl', 'en'].forEach(function (l) { S.sentences(l).forEach(function (x) { const f = 'audio-sent/' + (l === 'de' ? '' : l + '-') + key(x) + '.mp3'; if (!fs.existsSync(f)) missing.push(l + ': ' + x); }); });
  check('suspect: every sentence is recorded (audio-sent/)', missing.slice(0, 5), []);
})();

console.log(failed ? failed + ' FAILED' : 'all passed');
process.exit(failed ? 1 : 0);

// A word asked 2 times one way (or 3 in all) rests for 12 questions; when few words are left to ask, new words come.
(function () {
  const W = require('./es-words.js');
  let seed = 7;
  const rng = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const s = E.newState(), P = E.DEFAULTS;
  E.expandIfReady(s, W, P, rng);
  const id = s.introduced[0];
  s.introduced.forEach(function (x) { s.shown[x] = true; });
  E.answer(s, id, 'd2e', 'wrong', P);
  check('asked once: not resting', !!(s.frozen && s.frozen[id] > s.q), false);
  E.answer(s, id, 'd2e', 'correct', P);
  check('asked twice one way: resting for 12', s.frozen[id] - s.q, 12);
  let asked = 0;
  for (let i = 0; i < 11; i++) { const k = E.pick(s, P, rng); if (k.wordId === id) asked++; E.answer(s, k.wordId, k.dir, 'correct', P); }
  check('not asked while it rests', asked, 0);
  // a player right half of the time: before the rest rule the same 8 words for 150 questions
  const sim = function (extra) {
    let sd = 7;
    const r = function () { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const Q = Object.assign({}, E.DEFAULTS, extra), st = E.newState();
    let q = 0;
    for (let i = 0; i < 600 && q < 100; i++) {
      E.expandIfReady(st, W, Q, r);
      const k = E.pick(st, Q, r);
      if (k.type === 'intro') { E.markShown(st, k.wordId, Q); continue; }
      E.answer(st, k.wordId, k.dir, r() < 0.5 ? 'correct' : 'wrong', Q); q++;
    }
    return st.introduced.length;
  };
  check('right half of the time: more words in play after 100 questions (8 without the rule)', [sim({ freezeCards: 0 }), sim({}) >= 16], [8, true]);
})();

// A word mastered with few misses nudges the level up a little; one that took many, down.
(function () {
  const W = require('./es-words.js'), D = Object.assign({}, E.DEFAULTS, { masterGap: 0 });
  const run = function (misses) {
    const s = E.newState(); s.skill = 1;
    E.expandIfReady(s, W, D);
    const id = s.introduced[0]; s.shown[id] = true;
    for (let i = 0; i < misses; i++) E.answer(s, id, 'd2e', 'wrong', D);
    for (let i = 0; i < 20 && !E.isMastered(s, id, D); i++) { E.answer(s, id, 'd2e', 'correct', D); E.answer(s, id, 'e2d', 'correct', D); }
    return Math.round(E.skillOf(s, D) * 100);
  };
  check('mastered with no misses: 1 → 1.05; with 4 misses: 1 → 0.95', [run(0), run(4)], [105, 95]);
})();

