// Checks the Spanish word list and its groups. Run with: node es-check.js
// Prints the counts and every problem found; exits 1 unless there are 0 problems.

function check(words, groups) {
  const bad = [], ids = {}, shown = {}, firstEn = {};
  const say = function (w, what) { bad.push((w && w.id ? (w.art ? w.art + ' ' : '') + w.de + ' (' + w.id + ')' : String(w)) + ': ' + what); };
  const spanish = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ¿?¡!,' -]+$/;
  words.forEach(function (w) {
    if (w.fields) say(w, 'the line has ' + w.fields + ' fields (3 or 4 wanted)');
    if (!w.id || ids[w.id]) say(w, 'id missing or not unique');
    ids[w.id] = true;
    const full = (w.art ? w.art + ' ' : '') + w.de;
    if (shown[full]) say(w, 'the same Spanish word twice (also in ' + shown[full] + ')');
    shown[full] = w.topic;
    if (typeof w.de !== 'string' || !w.de || !spanish.test(w.de)) say(w, 'the Spanish field is empty or has other characters');
    else if (w.de !== w.de.trim() || / {2}/.test(w.de)) say(w, 'stray spaces in the Spanish field');
    if (['', 'el', 'la', 'los', 'las'].indexOf(w.art) < 0) say(w, 'art must be el, la, los, las or empty');
    if (!Array.isArray(w.en) || !w.en.length || w.en.length > 3 || w.en.some(function (m) { return typeof m !== 'string' || !m.trim() || /[^\x20-\x7E]/.test(m); })) say(w, 'English meanings: 1 to 3, plain text');
    if (!(w.diff === 1 || w.diff === 2 || w.diff === 3)) say(w, 'diff must be 1, 2 or 3');
    if (!w.topic) say(w, 'no topic');
    if (['A1', 'A2', 'B1', 'B2'].indexOf(w.lvl) < 0) say(w, 'lvl must be A1, A2, B1 or B2 (es-levels.js)');
    if (!Array.isArray(w.deAlt)) say(w, 'deAlt must be a list');
    else w.deAlt.forEach(function (a) {
      if (!spanish.test(a)) say(w, 'an accepted answer has other characters: ' + a);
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
  return bad;
}

module.exports = check;
if (require.main === module) {
  const words = require('./es-levels.js').list, groups = require('./es-groups.js');
  const bad = check(words, groups);
  bad.forEach(function (b) { console.log('PROBLEM ' + b); });
  const d = [0, 0, 0, 0], topics = {}, order = [];
  let nouns = 0, grouped = 0;
  words.forEach(function (w) {
    d[w.diff] = (d[w.diff] || 0) + 1;
    if (w.art) nouns++;
    if (!topics[w.topic]) { topics[w.topic] = 0; order.push(w.topic); }
    topics[w.topic]++;
  });
  groups.forEach(function (g) { grouped += g[2].length; });
  console.log('Topics: ' + order.map(function (k) { return k + ' ' + topics[k]; }).join(', '));
  console.log(words.length + ' words (difficulty 1/2/3: ' + d.slice(1).join('/') + '), ' + nouns + ' with an article, ' +
    groups.length + ' groups holding ' + grouped + ' words, ' + bad.length + ' problems');
  process.exit(bad.length ? 1 : 0);
}
