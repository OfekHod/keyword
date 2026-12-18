// Checks what is typed in every course: the word itself (English → foreign card) and each of its meanings
// (foreign → English card; the meaning side of the English courses is German or Hebrew).
// The game types the word as shown (its article in front) and a meaning without its (hints) (app.js answerTargets).
// Lists, per course:
//   bracket  – a typed answer that still holds brackets (never wanted: a note is shown beside the prompt, never typed)
//   marks    – a typed meaning with a slash, "e.g.", "sb/sth", "+", "…" or ";" (a note or a list, not a translation)
//   long     – a typed answer of more than 3 words or 20 letters
//   explain  – a meaning that explains rather than translates ("used to …", "said when …", "a kind of …")
// Run with: node answer-check.js [course] [--all]   (--all lists every hit; without it the counts and the first few)
// Exports check(course) -> { course, words, bracket: [...], marks: [...], long: [...], explain: [...] } for test.js.
const COURSES = ['de', 'he', 'es', 'el', 'pl', 'ru', 'en', 'eh'];
const FILES = { de: './a2.js', he: './he-words.js', es: './es-words.js', el: './el-words.js', pl: './pl-words.js', ru: './ru-words.js', en: './en-words.js', eh: './eh-words.js' };

const bare = function (m) { return String(m).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); };   // as answerTargets types a meaning
const letters = function (s) { return Array.from(String(s).replace(/[\s'’.\-֑-ׇ]/g, '')).length; };
const words = function (s) { return String(s).trim().split(/\s+/).filter(Boolean).length; };
const MARKS = /\/|\be\.g\.|\bsb\b|\bsth\b|\+|…|\.\.\.|;/;
const EXPLAIN = /^(used (to|for|when|as|in)|said (to|when|of)|a kind of|a type of|the act of|someone who|something that|a word for|expresses|indicates|refers to|when you|as in\b)/i;

function check(course) {
  const list = require(FILES[course]);
  const out = { course: course, words: list.length, bracket: [], marks: [], long: [], explain: [] };
  list.forEach(function (w) {
    if (w.fn || w.custom) return;
    // the word itself, as typed: its article and the word (and its other accepted spellings)
    [(w.art ? w.art + ' ' : '') + w.de].concat(w.deAlt || []).forEach(function (t, i) {
      const tag = (i ? 'alt ' : 'word ') + JSON.stringify(t) + ' [' + w.id + ']';
      if (/[()[\]]/.test(t)) out.bracket.push(tag);
      if (MARKS.test(t)) out.marks.push(tag);
      if (words(t) > (w.art ? 4 : 3) || letters(t) > 20) out.long.push(tag);
    });
    // each meaning, as typed
    (w.en || []).concat(w.enAlt || []).forEach(function (m) {
      const t = bare(m), tag = 'meaning ' + JSON.stringify(m) + ' [' + w.id + ']';
      if (/[()[\]]/.test(t)) out.bracket.push(tag);
      if (MARKS.test(t)) out.marks.push(tag);
      if (words(t.replace(/^to /, '')) > 3 || letters(t) > 20) out.long.push(tag);
      if (EXPLAIN.test(t)) out.explain.push(tag);
    });
  });
  return out;
}

if (require.main === module) {
  const all = process.argv.indexOf('--all') >= 0, only = process.argv.slice(2).filter(function (a) { return a[0] !== '-'; });
  let brackets = 0;
  (only.length ? only : COURSES).forEach(function (c) {
    const r = check(c);
    brackets += r.bracket.length;
    console.log(c + ': ' + r.words + ' words; bracket ' + r.bracket.length + ', marks ' + r.marks.length + ', long ' + r.long.length + ', explain ' + r.explain.length);
    ['bracket', 'marks', 'long', 'explain'].forEach(function (k) {
      (all ? r[k] : r[k].slice(0, 5)).forEach(function (s) { console.log('  ' + k + ': ' + s); });
    });
  });
  process.exit(brackets ? 1 : 0);
}
module.exports = { check: check, COURSES: COURSES };
