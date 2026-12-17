// Checks the stories (stories.js) of every course: node story-check.js [course] [-v] [-w]
// (-v: the words of a beginner story from outside its steps; -w: every word with the word a tap shows, to read through)
// - every word of a sentence is a word of the course (or named in the story's m), so a tap always shows its meaning;
// - a beginner story: its words are those of its step and the steps before (starter.js), and at most a few others (listed);
// - the story's question has a right answer and at least two wrong ones, and the right one holds its key word (k);
// - every sentence, the title and the question have their meaning.
'use strict';
global.self = global; global.window = global;
const ST = require('./story.js');
const STORIES = require('./stories.js');
require('./starter.js');
const STEPS = self.KW_STARTER;
const only = process.argv[2] && !/^-/.test(process.argv[2]) ? process.argv[2] : null, verbose = process.argv.indexOf('-v') >= 0, wordsOut = process.argv.indexOf('-w') >= 0;
const MAX_EXTRA = 40;   // a beginner story: at most this many words from outside its steps (a tap on one teaches it; the story reads naturally)

function load(c) {
  if (c === 'de') { require('./verbs.js'); return { words: require('./a2.js'), verbs: self.VERBS || {} }; }
  if (c === 'en' || c === 'eh') { require('./' + c + '-words.js'); return { words: self['WORDS_' + c.toUpperCase()] || [], verbs: {} }; }
  const words = require('./' + c + '-words.js');
  require('./' + c + '-verbs.js');
  return { words: words, verbs: self['VERBS_' + c.toUpperCase()] || {} };
}
function loOf(c) {
  const fin = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  if (c === 'he') return function (s) { return String(s).toLowerCase().replace(/[ךםןףץ]/g, function (x) { return fin[x]; }); };
  if (c === 'el' || c === 'ru') return function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC'); };
  return function (s) { return String(s).toLowerCase(); };
}

let bad = 0, count = 0;
const courses = Object.keys(STORIES).filter(function (c) { return !only || c === only; });
courses.forEach(function (c) {
  const d = load(c), lo = loOf(c), fl = c === 'en' || c === 'eh' ? 'en' : c;
  const formsOf = function (id) { return d.verbs[id] || null; };
  const idx = ST.index(d.words, formsOf, lo), byId = {};
  d.words.forEach(function (w) { byId[w.id] = w; });
  const steps = STEPS[c] || [], ids = {};
  const pool = {};
  STORIES[c].forEach(function (st) {
    count++;
    const problems = [];
    if (ids[st.id]) problems.push('id used twice');
    ids[st.id] = true;
    if (!st.t || st.t.length < 2) problems.push('title without its meaning');
    st.s.forEach(function (s, i) { if (!s[1]) problems.push('sentence ' + (i + 1) + ' has no meaning'); });
    if (!st.q || st.q.length < 2) problems.push('no question, or no meaning of it');
    if (!st.a || st.a.length < 3) problems.push('fewer than 3 answers');
    if (st.k && st.a && lo(st.a[0]).indexOf(lo(st.k)) < 0) problems.push('the key word "' + st.k + '" is not in the right answer');
    const ws = ST.words(st, idx, lo, fl, c), missing = {}, extra = {};
    // the words a beginner story may use: its step and those before it
    if (st.lvl === 0) for (let i = 0; i < (st.step || 0) && i < steps.length; i++) steps[i].words.forEach(function (id) { pool[id] = true; });
    const named = {}; Object.keys(st.m || {}).forEach(function (k) { named[lo(k)] = 1; });
    ws.forEach(function (x) {
      if (!x.w || x.art || /^\d+$/.test(x.w)) return;
      if (!x.id) { if (!Object.prototype.hasOwnProperty.call(named, lo(x.w))) missing[x.w] = 1; return; }
      if (!byId[x.id]) { missing[x.w + ' (m: ' + x.id + ')'] = 1; return; }
      if (st.lvl === 0 && !pool[x.id]) extra[x.id] = 1;
    });
    if (wordsOut) console.log(c + ' ' + st.id + ': ' + ws.filter(function (x) { return x.w && !/^\d+$/.test(x.w); }).map(function (x) {
      if (x.art) return x.w + '[' + x.art + ']';
      if (!x.id) return x.w + '[–]';
      const w = byId[x.id], m = w ? [].concat(w.en)[0] : '?';
      return x.w + (lo(x.id) === lo(x.w) ? '' : '→' + x.id) + '(' + String(m).slice(0, 16) + ')';
    }).join(' '));
    const ex = Object.keys(extra);
    if (Object.keys(missing).length) problems.push('not a word of the course: ' + Object.keys(missing).join(', '));
    if (st.lvl === 0 && ex.length > MAX_EXTRA) problems.push('more than ' + MAX_EXTRA + ' words from outside its steps: ' + ex.join(', '));
    if (problems.length) { bad++; console.log('FAIL ' + c + ' ' + st.id + ': ' + problems.join(' · ')); }
    else if (verbose) console.log('ok   ' + c + ' ' + st.id + (ex.length ? '  (other words: ' + ex.join(', ') + ')' : ''));
  });
});
console.log(bad ? bad + ' of ' + count + ' stories with problems' : 'all ' + count + ' stories fine');
process.exitCode = bad ? 1 : 0;
