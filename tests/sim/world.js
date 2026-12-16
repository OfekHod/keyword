// The German A1 course as the game sees it, loaded in Node for the simulations (tests/sim/ladder_sim.js).
// The same files and the same word flags app.js sets up at start (core.js levels, groups, verbs, the A1 pool),
// so both the game of today (today_model.js) and the ladder (ladder.js) play on the very same words.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..', '..');
function req(f) { return require(path.join(R, f)); }
// A data file that only sets globals (sentences.js, grammar.js, verbs.js): run in a sandbox, its globals returned
function globals(f) { const ctx = {}; ctx.self = ctx; vm.runInNewContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx); return ctx; }

const E = req('engine.js'), LZ = req('lazyvocab.js'), QA = req('qa.js'), PX = req('pics.js'), ST = req('starter.js');
const CORE = req('core.js'), GROUPS = req('groups.js');
const VERBS = globals('verbs.js').VERBS || {}, SENTENCES = globals('sentences.js').SENTENCES || [], GRAMMAR = globals('grammar.js').GRAMMAR || [];

// The word list: a copy of a2.js (A1 and A2 words), so a run never changes the cached module
const WORDS = req('a2.js').map(function (w) { return Object.assign({}, w); });
const byId = {};
WORDS.forEach(function (w) { byId[w.id] = w; });
// core.js: the first words of the course are level 0, abstract ones level 2 at least (app.js does the same)
(function () {
  const core = CORE.de || {}, first = {}, later = {};
  (core.first || []).forEach(function (id) { first[id] = true; });
  (core.later || []).forEach(function (id) { later[id] = true; });
  WORDS.forEach(function (w) {
    if (first[w.id]) w.diff = 0;
    else if (later[w.id] && !w.alike) w.diff = Math.max(2, typeof w.diff === 'number' ? w.diff : E.difficulty(w));
  });
})();
WORDS.forEach(function (w) { w.diffLvl = E.difficulty(w); });   // the players find harder words a little harder
// groups and verbs with tenses (app.js line ~4101)
const groupOf = {};
GROUPS.forEach(function (g) { (g.words || []).forEach(function (id) { groupOf[id] = g.id; }); });
WORDS.forEach(function (w) { if (groupOf[w.id]) w.grp = groupOf[w.id]; if (VERBS[w.id]) w.vb = true; });
// The A1 warm-up's five words (starter.js): a practiced group stays in the vocabulary (priority)
const WARM = (ST.de.warm || []).filter(function (g) { return g.id === 'starterA1'; })[0];
const warmIds = {};
(WARM ? WARM.words : []).forEach(function (id) { warmIds[id] = true; });
WORDS.forEach(function (w) { w.priority = !!(w.mine || w.core || warmIds[w.id]); });
// The A1 mode: the words the A2 list did not bring in (or priority ones)
const a1Pool = {}, prio = {};
WORDS.forEach(function (w) { if (!w.a2new || w.priority) a1Pool[w.id] = true; if (w.priority) prio[w.id] = true; });

// Pictures: scenes (tag → word ids), single pictures (word id → its picture), lagoon pictures
const tagMap = PX.map(WORDS);
const singleIds = PX.singleMap(WORDS), singleWord = {};
PX.singles.forEach(function (p) { (singleIds[p.f] || []).forEach(function (id) { if (!singleWord[id]) singleWord[id] = p; }); });
const lazyPics = PX.lazyMap(WORDS);
// The words of each scene (one id per tag that has one): for the ladder's scene cards
const scenes = PX.pics.map(function (p) {
  const ids = [];
  p.tags.forEach(function (t) { (tagMap[t] || []).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); }); });
  return { f: p.f, tags: p.tags, ids: ids };
});

// A sentence's tiles (app.js orderTiles): its words, punctuation off
function tiles(de) { return String(de).split(/\s+/).map(function (x) { return x.replace(/^[„“”"»«‚‘’'(\[¿¡–—-]+|[.,!?;:"“”»«‘’')\]…–—-]+$/g, ''); }).filter(function (x) { return /[0-9A-Za-zÄÖÜäöüß]/.test(x); }); }
// The grammar items' words (the words of the sentence bank that are in the game), for "all its words mastered"
const lowAll = {};
WORDS.forEach(function (w) { lowAll[String(w.de).toLowerCase()] = w.id; });
const grammarIds = GRAMMAR.map(function (g) {
  const ids = [];
  if (byId[g[1]]) ids.push(g[1]);
  tiles(g[0]).forEach(function (t) { const id = lowAll[t.toLowerCase()]; if (id && ids.indexOf(id) < 0) ids.push(id); });
  return ids;
});

module.exports = {
  R: R, E: E, LZ: LZ, QA: QA, PX: PX, ST: ST, WORDS: WORDS, byId: byId, a1Pool: a1Pool, prio: prio, WARM: WARM,
  VERBS: VERBS, SENTENCES: SENTENCES, GRAMMAR: GRAMMAR, grammarIds: grammarIds, tagMap: tagMap, singleWord: singleWord,
  lazyPics: lazyPics, scenes: scenes, tiles: tiles, groupOf: groupOf
};
