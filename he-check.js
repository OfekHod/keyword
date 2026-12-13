// Checks the Hebrew word list and its groups. Run with: node he-check.js
// test.js runs the same check.
const H = require('./hebrew.js');

function check(words, groups) {
  const bad = [], ids = {}, pointed = {};
  const say = function (w, what) { bad.push((w && w.he ? w.he + ' (' + w.id + ')' : String(w)) + ': ' + what); };
  words.forEach(function (w) {
    if (!w.id || ids[w.id]) say(w, 'id missing or not unique');
    ids[w.id] = true;
    if (pointed[w.he]) say(w, 'the same pointed word twice');
    pointed[w.he] = true;
    // Hebrew with nikud: only Hebrew letters, nikud, space, maqaf and geresh
    if (typeof w.he !== 'string' || !/^[א-ת֑-ׇ׳ ]+$/.test(w.he)) say(w, 'the Hebrew field has other characters');
    else if (!/[ְ-ׇּׁׂ]/.test(w.he)) say(w, 'no nikud');
    if (typeof w.de !== 'string' || !/^[א-ת׳ ]+$/.test(w.de)) say(w, 'the typed form must be Hebrew letters without nikud');
    // the shown word with points: exactly the typed spelling once the points are off
    if (typeof w.hp !== 'string' || H.strip(w.hp) !== w.de) say(w, 'the pointed everyday spelling (he-points.js) is not the typed spelling with nikud: ' + w.hp);
    const plain = H.strip(w.he);
    if (w.de !== plain && (w.deAlt || []).indexOf(plain) < 0) say(w, 'the word without its nikud is not among the accepted spellings');
    [w.de].concat(w.deAlt || []).forEach(function (s) {
      if (/[ךםןףץ](?![ ׳]|$)/.test(s)) say(w, 'a final letter inside a word: ' + s);
      if (/[כמנצ](?= |$)/.test(s)) say(w, 'a regular letter where a final one belongs: ' + s);
    });
    if (typeof w.tr !== 'string' || !/^[a-z][a-z' ]*$/.test(w.tr)) say(w, 'the transliteration must be plain small ASCII letters');
    else if (/kh/.test(w.tr)) say(w, 'the transliteration writes ch, not kh');
    if (!Array.isArray(w.en) || !w.en.length || w.en.some(function (m) { return typeof m !== 'string' || !m.trim() || /[^\x20-\x7E]/.test(m); })) say(w, 'English meanings missing or not plain text');
    if (!(w.diff === 1 || w.diff === 2 || w.diff === 3)) say(w, 'diff must be 1, 2 or 3');
    if (!w.topic) say(w, 'no topic');
    if (w.art) say(w, 'a Hebrew word has no article field');
  });
  const gids = {}, inGroup = {};
  (groups || []).forEach(function (g) {
    if (!g.id || gids[g.id]) say(g.id, 'group id missing or not unique');
    gids[g.id] = true;
    if (!g.name) say(g.id, 'group without a name');
    if (!Array.isArray(g.words) || g.words.length < 2 || g.words.length > 10) say(g.id, 'a group has 2 to 10 words');
    (g.words || []).forEach(function (id) {
      if (!ids[id]) say(g.id, 'group word not in the list: ' + id);
      if (inGroup[id]) say(g.id, 'word in two groups: ' + id);
      inGroup[id] = true;
    });
  });
  return bad;
}

module.exports = check;
if (require.main === module) {
  const words = require('./he-words.js'), groups = require('./he-groups.js');
  const bad = check(words, groups);
  bad.forEach(function (b) { console.log('PROBLEM ' + b); });
  const d = [0, 0, 0, 0];
  words.forEach(function (w) { d[w.diff]++; });
  console.log(words.length + ' words (difficulty 1/2/3: ' + d.slice(1).join('/') + '), ' + groups.length + ' groups, ' + bad.length + ' problems');
  process.exit(bad.length ? 1 : 0);
}
