// Checks the Greek word list, its groups and its verb tables. Run with: node el-check.js
// Prints the counts and every problem found; exits 1 unless there are 0 problems.

function check(words, groups, verbs) {
  const bad = [], ids = {}, shown = {}, firstEn = {};
  const say = function (w, what) { bad.push((w && w.id ? (w.art ? w.art + ' ' : '') + w.de + ' (' + w.id + ')' : String(w)) + ': ' + what); };
  const greek = /^[Α-ΩΆΈΉΊΌΎΏΪΫα-ωάέήίόύώϊϋΐΰς?;!,.' -]+$/;
  const latin = /^[A-Za-zÁÉÍÓÚáéíóú?!,.' -]+$/;
  words.forEach(function (w) {
    if (w.fields) say(w, 'the line has ' + w.fields + ' fields (3 or 4 wanted)');
    if (!w.id || ids[w.id]) say(w, 'id missing or not unique');
    ids[w.id] = true;
    const full = (w.art ? w.art + ' ' : '') + w.de;
    if (shown[full]) say(w, 'the same Greek word twice (also in ' + shown[full] + ')');
    shown[full] = w.topic;
    if (typeof w.de !== 'string' || !w.de || !greek.test(w.de)) say(w, 'the Greek field is empty or has other characters');
    else if (w.de !== w.de.trim() || / {2}/.test(w.de)) say(w, 'stray spaces in the Greek field');
    if (['', 'ο', 'η', 'το', 'οι', 'τα'].indexOf(w.art) < 0) say(w, 'art must be ο, η, το, οι, τα or empty');
    if (typeof w.fem !== 'boolean') say(w, 'fem must be true or false');
    if (typeof w.tr !== 'string' || !w.tr || !latin.test(w.tr)) say(w, 'the transliteration is empty or has other characters: ' + w.tr);
    if (!Array.isArray(w.en) || !w.en.length || w.en.length > 3 || w.en.some(function (m) { return typeof m !== 'string' || !m.trim() || /[^\x20-\x7E]/.test(m); })) say(w, 'English meanings: 1 to 3, plain text');
    if (!(w.diff === 1 || w.diff === 2 || w.diff === 3)) say(w, 'diff must be 1, 2 or 3');
    if (!w.topic) say(w, 'no topic');
    if (w.lvl !== 'A2') say(w, 'lvl must be A2');
    if (!Array.isArray(w.deAlt)) say(w, 'deAlt must be a list');
    else w.deAlt.forEach(function (a) {
      if (!greek.test(a)) say(w, 'an accepted answer has other characters: ' + a);
      if (a === w.de) say(w, 'an accepted answer repeats the word itself');
    });
    const e = Array.isArray(w.en) && w.en[0] ? w.en[0].toLowerCase() : '';
    if (e) {
      if (firstEn[e]) say(w, 'same first English meaning "' + e + '" as ' + firstEn[e]);
      else firstEn[e] = w.id;
    }
  });
  const gids = {}, inGroup = {};
  (groups || []).forEach(function (g) {
    const id = g[0], name = g[1], ws = g[2];
    if (!id || gids[id]) say('group ' + id, 'group id missing or not unique');
    gids[id] = true;
    if (!name) say('group ' + id, 'group without a name');
    if (!Array.isArray(ws) || ws.length < 3) say('group ' + id, 'a group has at least 3 words');
    else if (ws.length > 10) say('group ' + id, 'a group has at most 10 words');
    (ws || []).forEach(function (wid) {
      if (!ids[wid]) say('group ' + id, 'group word not in the list: ' + wid);
      if (inGroup[wid]) say('group ' + id, 'word in two groups: ' + wid + ' (also in ' + inGroup[wid] + ')');
      inGroup[wid] = id;
    });
  });
  Object.keys(verbs || {}).forEach(function (k) {
    const v = verbs[k];
    if (!ids[k]) say('verb ' + k, 'not a word id of el-words.js');
    if (!Array.isArray(v) || v.length !== 14) say('verb ' + k, 'a verb has 14 forms');
    else v.forEach(function (f, i) {
      if (typeof f !== 'string' || !f.trim() || !greek.test(f)) say('verb ' + k, 'form ' + (i + 1) + ' is empty or not Greek: ' + f);
      else if (i >= 10 && f.indexOf('θα ') !== 0) say('verb ' + k, 'future form ' + (i + 1) + ' does not start with θα: ' + f);
    });
  });
  return bad;
}

module.exports = check;
if (require.main === module) {
  const words = require('./el-words.js'), groups = require('./el-groups.js'), verbs = require('./el-verbs.js');
  const bad = check(words, groups, verbs);
  bad.forEach(function (b) { console.log('PROBLEM ' + b); });
  const d = [0, 0, 0, 0], topics = {}, order = [];
  let nouns = 0, grouped = 0, alike = 0;
  words.forEach(function (w) {
    d[w.diff] = (d[w.diff] || 0) + 1;
    if (w.art) nouns++;
    if (w.alike) alike++;
    if (!topics[w.topic]) { topics[w.topic] = 0; order.push(w.topic); }
    topics[w.topic]++;
  });
  groups.forEach(function (g) { grouped += g[2].length; });
  console.log('Topics: ' + order.map(function (k) { return k + ' ' + topics[k]; }).join(', '));
  console.log(words.length + ' words (difficulty 1/2/3: ' + d.slice(1).join('/') + '), ' + nouns + ' with an article, ' + alike + ' lookalikes, ' +
    groups.length + ' groups holding ' + grouped + ' words, ' + Object.keys(verbs).length + ' verb tables, ' + bad.length + ' problems');
  process.exit(bad.length ? 1 : 0);
}
