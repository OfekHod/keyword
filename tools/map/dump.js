// Reads every course's word list as the game sees it and writes tools/map/words.json:
// { words: { course: [{ id, topic, lvl }] }, steps: { course: [step ids] } }  (lvl: the word's difficulty 0-3, as the game uses it).
// Run from the repo root: node tools/map/dump.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const ctx = { console: console };
ctx.self = ctx; ctx.window = ctx;
vm.createContext(ctx);
['words.js', 'a1.js', 'a2.js', 'engine.js', 'hebrew.js', 'he-words.js', 'es-words.js', 'el-words.js', 'ru-words.js', 'pl-words.js', 'audio-en.js', 'audio-en-words.js', 'groups.js', 'en-words.js', 'he-groups.js', 'eh-words.js', 'core.js', 'he-book.js', 'starter.js'].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
});
const E = ctx.Engine, out = {};
if (ctx.KW_CORE && ctx.KW_CORE.de) ctx.KW_CORE.en = ctx.KW_CORE.de;   // the English course: the German course's words (as course.js does)
if (ctx.KW_CORE && ctx.KW_CORE.he) ctx.KW_CORE.eh = ctx.KW_CORE.he;   // the English course for Hebrew speakers: the Hebrew course's words
if (ctx.KW_BOOK && ctx.KW_BOOK.he) ctx.KW_BOOK.eh = ctx.KW_BOOK.he;
['de', 'he', 'es', 'el', 'ru', 'pl', 'en', 'eh'].forEach(function (c) {
  const list = c === 'de' ? ctx.WORDS : ctx['WORDS_' + c.toUpperCase()];
  // the same level changes as app.js makes at start (core.js first/later words, the Hebrew class book)
  const core = (ctx.KW_CORE || {})[c] || {}, first = {}, later = {}, book = {};
  (core.first || []).forEach(function (id) { first[id] = true; });
  (core.later || []).forEach(function (id) { later[id] = true; });
  ((ctx.KW_BOOK || {})[c] || []).forEach(function (id) { book[id] = true; });
  out[c] = list.map(function (w0) {
    const w = Object.assign({}, w0);
    if (first[w.id]) w.diff = 0;
    else if (later[w.id] && !w.alike) w.diff = Math.max(2, typeof w.diff === 'number' ? w.diff : E.difficulty(w));
    if (book[w.id] && w.diff !== 0) w.diff = Math.min(1, typeof w.diff === 'number' ? w.diff : 1);
    return { id: w.id, topic: w.topic || '', lvl: E.difficulty(w) };
  });
});
const steps = {};
Object.keys(out).forEach(function (c) { const st = ctx.KW_STARTER[c] || []; steps[c] = st.map(function (g) { return g.id; }).concat((st.warm || []).map(function (g) { return g.id; })); });
fs.writeFileSync(path.join(__dirname, 'words.json'), JSON.stringify({ words: out, steps: steps }));
Object.keys(out).forEach(function (c) {
  const t = {};
  out[c].forEach(function (w) { const x = t[w.topic] = t[w.topic] || [0, 0]; x[0]++; x[1] += w.lvl; });
  console.log(c, out[c].length, Object.keys(t).length + ' topics');
  console.log('  ' + Object.keys(t).map(function (k) { return k + ':' + t[k][0] + '/' + (t[k][1] / t[k][0]).toFixed(2); }).join(', '));
});
