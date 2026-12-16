// Side by side: the game of today (today_model.js, driving engine.js / lazyvocab.js / qa.js) and the ladder (ladder.js),
// for many simulated players (players.js) on a new German A1 game: the first 100 and 300 cards.
// Run:  node tests/sim/ladder_sim.js [out dir] [seeds] ['{"maxLow":8}' ladder knobs]
// Writes tables.md (the comparison tables) and raw.json (every number) into the out dir (default: ./sim-out).
'use strict';
const fs = require('fs'), path = require('path');
const W = require('./world.js'), TM = require('./today_model.js'), PL = require('./players.js');
const L = require(path.join(W.R, 'ladder.js'));

function rngOf(seed) {   // mulberry32: a small seeded random source
  let a = seed >>> 0;
  return function () { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ---- the ladder's course: the same words, pictures, sentences and questions
function course(rng) {
  const warm = W.WARM.words, have = {};
  warm.forEach(function (id) { have[id] = true; });
  // new words: the warm-up's first, then by level (the first words, then easy, medium, hard), the topics taking turns
  const byLvl = [[], [], [], []];
  W.WORDS.forEach(function (w) { if (W.a1Pool[w.id] && !have[w.id]) byLvl[Math.max(0, Math.min(3, w.diffLvl))].push(w); });
  const order = warm.map(function (id) { return W.byId[id]; });
  byLvl.forEach(function (list) {
    const topics = {};
    list.forEach(function (w) { (topics[w.topic || ''] = topics[w.topic || ''] || []).push(w); });
    const keys = Object.keys(topics).map(function (k) { return [rng(), k]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    keys.forEach(function (k) { topics[k] = topics[k].map(function (w) { return [rng(), w]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); });
    let left = list.length;
    while (left > 0) keys.forEach(function (k) { const w = topics[k].shift(); if (w) { order.push(w); left--; } });
  });
  const singles = {}, lagoon = {};
  Object.keys(W.singleWord).forEach(function (id) { singles[id] = W.singleWord[id].f; });
  Object.keys(W.lazyPics).forEach(function (id) { lagoon[id] = true; });
  return {
    words: order.map(function (w) { return { id: w.id, oneWay: !!w.fn }; }),
    sentences: W.SENTENCES.map(function (t) { return { key: t[0], ids: t[2], long: W.tiles(t[0]).length > 8 }; }),
    questions: W.QA.PAIRS.map(function (p) { return { key: p.key, lvl: p.lvl, qids: p.qids, aids: p.aids, long: W.tiles(p.a).length > 8 }; }),
    singles: singles, lagoon: lagoon, scenes: W.scenes
  };
}

const KIND = { tiles: 'tiles', halfStart: 'half', halfEnd: 'half', listen: 'listen', picture: 'pic' };
const SKIND = { orderHeard: 'orderHeard', orderSeen: 'orderSeen', read: 'read', listen: 'slisten', write: 'write' };
const SNAME = { orderHeard: 'order (heard)', orderSeen: 'order (seen)', read: 'read', listen: 'listen', write: 'write' };
const QKIND = { tiles: 'qtiles', pick: 'qpick', type: 'qtype', free: 'qfree' };
function runLadder(player, rng, N, params) {
  const S = L.newState(params), C = course(rng), log = [], byId = W.byId;
  let swipes = 0, swipeRight = 0;
  L.startGroup(S, W.WARM.words, S.p.warmDone, true);
  function add(c) { c.t = log.length; log.push(c); player.tick(); return c; }
  let guard = 0;
  while (log.length < N && guard++ < N * 3) {
    const warm = !!S.group;
    const card = L.next(S, C, rng);
    if (!card || card.type === 'none') { add({ kind: 'none' }); continue; }
    const w = card.id ? byId[card.id] : null;
    if (card.type === 'intro') {
      const known = player.guess(w);
      L.answer(S, card, known ? 'right' : 'wrong');
      add({ kind: 'intro', id: card.id, res: known ? 'right' : 'wrong', warm: warm });
    } else if (card.type === 'word') {
      const low = L.wordStep(S, card.id) < 4;
      const kind = KIND[card.form] || (card.dir === 'e2d' ? 'typedE' : 'typedD');
      let res = player.answer(kind, w), shown = res;
      if (res === 'wrong' && card.form !== 'tiles' && card.form !== 'picture') {   // the second try (the card itself stays as it is today)
        const r2 = player.answer('second', w);
        if (r2 === 'right' || r2 === 'almost') { res = 'almost'; shown = 'almost'; }
      }
      if (card.dir === 'd2e' && res === 'almost' && kind !== 'half' && kind !== 'pic') res = 'right';   // an English slip counts as right
      L.answer(S, card, res);
      add({ kind: 'word', form: card.form === 'halfStart' || card.form === 'halfEnd' ? 'half' : card.form, id: card.id, dir: card.dir, res: shown, first: shown === 'right', low: low, step: card.step, warm: warm });
    } else if (card.type === 'sentence' || card.type === 'question') {
      const res = player.answer(card.type === 'question' ? QKIND[card.form] : SKIND[card.form], null);
      L.answer(S, card, res);
      add({ kind: card.type === 'question' ? 'qa' : 'sent', form: card.type === 'question' ? card.form : SNAME[card.form], key: card.key, res: res, ids: card.ids });
    } else if (card.type === 'picture' || card.type === 'scene') {
      let all = true;
      card.ids.forEach(function (id) { const r = player.answer(card.type === 'picture' ? 'pic' : 'scene', byId[id]); if (r !== 'right') all = false; L.answer(S, { type: card.type, ids: [id] }, r); player.see(byId[id], 0.05); });
      add({ kind: card.type === 'picture' ? 'pic' : 'scene', id: card.ids[0], ids: card.ids, res: all ? 'right' : 'wrong', why: card.slot === 'E' || !card.slot ? 'ease' : 'free' });
    } else if (card.type === 'lagoon') {
      add({ kind: 'lagoon', why: card.why, played: true });
      L.lagoonRound(S, C, rng).forEach(function (sw) {
        const ok = player.answer(sw.heard ? 'heardSwipe' : 'swipe', byId[sw.id]) === 'right';
        swipes++; if (ok) swipeRight++;
        L.lagoonSwipe(S, C, sw, ok);
      });
    }
  }
  const words = {};
  Object.keys(S.words).forEach(function (id) {
    const ws = L.wordStep(S, id), ms = L.meaningStep(S, id);
    words[id] = { familiar: ws >= 4, friend: ms >= 5, both: ws >= 5, mastered: ws >= 6, from: S.words[id].from, step: ws };
  });
  return { log: log.slice(0, N), words: words, swipes: swipes, swipeRight: swipeRight, state: S };
}

// ---- the numbers of one run (log: the cards in order; words: where every word in play stands at the end)
const ASK = { intro: 1, word: 1, practice: 1, adventure: 1, advRetry: 1, pic: 1, article: 1 };
function measure(r, N, sys) {
  const log = r.log.slice(0, N), m = { cards: log.length };
  const k = {};
  log.forEach(function (c) { const name = c.kind + (c.form ? ':' + c.form : ''); k[name] = (k[name] || 0) + 1; k[c.kind] = (k[c.kind] || 0) + (c.form ? 1 : 0); });
  m.kinds = k;
  // asks per word
  const asks = {}, at = {};
  log.forEach(function (c) { if (!ASK[c.kind] || !c.id) return; asks[c.id] = (asks[c.id] || 0) + 1; (at[c.id] = at[c.id] || []).push(c.t); });
  const ids = Object.keys(asks), counts = ids.map(function (id) { return asks[id]; });
  m.distinct = ids.length;
  m.maxAsks = counts.length ? Math.max.apply(null, counts) : 0;
  m.avgAsks = counts.length ? counts.reduce(function (a, b) { return a + b; }, 0) / counts.length : 0;
  // stuck: the most asks of one word within any 20 cards, and the longest chain of re-asks (each within 4 cards)
  let win = 0, chain = 0;
  ids.forEach(function (id) {
    const ts = at[id];
    for (let i = 0, j = 0; i < ts.length; i++) { while (ts[i] - ts[j] >= 20) j++; win = Math.max(win, i - j + 1); }
    let run = 1;
    for (let i = 1; i < ts.length; i++) { run = ts[i] - ts[i - 1] <= 4 ? run + 1 : 1; chain = Math.max(chain, run); }
  });
  m.stuck20 = win; m.chain = chain;
  // new words: words in play at the end of this stretch (shown)
  const seenWords = {};
  log.forEach(function (c) { if (c.kind === 'intro' || c.kind === 'adventure' || c.kind === 'word' || c.kind === 'practice') seenWords[c.id] = true; });
  m.newWords = Object.keys(seenWords).length;
  // first-try accuracy of the word cards
  const wc = log.filter(function (c) { return c.kind === 'word' && !c.warm; });
  m.firstTry = wc.length ? wc.filter(function (c) { return c.res === 'right'; }).length / wc.length : 0;
  // time to the first sentence, question and lagoon (card number; N+1: not in this stretch)
  const first = function (kind) { const c = log.filter(function (x) { return x.kind === kind && !x.warm; })[0]; return c ? c.t + 1 : N + 1; };
  m.firstSent = first('sent'); m.firstQa = first('qa'); m.firstLagoon = first('lagoon');
  m.lagoon = log.filter(function (c) { return c.kind === 'lagoon'; }).length;
  // pictures, sentences, questions, typed word cards
  m.pics = (k.pic || 0) + (k.scene || 0) + (k['word:picture'] || 0);
  m.sent = k.sent || 0; m.qa = k.qa || 0;
  m.typed = (k['word:typed'] || 0) + (k['word:listen'] || 0);
  m.helped = (k['word:tiles'] || 0) + (k['word:half'] || 0) + (k['word:picture'] || 0);
  m.intro = k.intro || 0; m.practice = k.practice || 0; m.adv = (k.adventure || 0) + (k.advRetry || 0);
  m.other = (k.offer || 0) + (k.article || 0) + (k.grammar || 0) + (k.match || 0) + (k.none || 0);
  // stuck at the bottom: asks while the word was still a stranger (today: its name; ladder: a side below step 4)
  if (N === r.log.length) {
    const fam = Object.keys(r.words).filter(function (id) { return r.words[id].familiar; }).length;
    m.familiar = fam;
    m.friend = Object.keys(r.words).filter(function (id) { return r.words[id].friend; }).length;
    m.mastered = Object.keys(r.words).filter(function (id) { return r.words[id].mastered; }).length;
    m.inPlay = Object.keys(r.words).length;
    const low = Object.keys(r.words).filter(function (id) { return !r.words[id].familiar; });
    m.bottomNow = low.length;
    const lowAsks = low.map(function (id) { return asks[id] || 0; });
    m.bottomAsks = lowAsks.length ? lowAsks.reduce(function (a, b) { return a + b; }, 0) / lowAsks.length : 0;
    m.bottomStuck = lowAsks.filter(function (n) { return n >= 8; }).length;   // still a stranger after 8 asks or more
  }
  if (sys === 'ladder') { m.swipes = r.swipes; m.lagoonWords = Object.keys(r.words).filter(function (id) { return r.words[id].from === 'lagoon'; }).length; }
  return m;
}

function avg(list) {   // the average of each number over the seeds (nested kinds too)
  const out = {};
  list.forEach(function (m) {
    Object.keys(m).forEach(function (k) {
      if (typeof m[k] === 'number') out[k] = (out[k] || 0) + m[k] / list.length;
      else if (m[k] && typeof m[k] === 'object') { out[k] = out[k] || {}; Object.keys(m[k]).forEach(function (j) { out[k][j] = (out[k][j] || 0) + m[k][j] / list.length; }); }
    });
  });
  return out;
}

function simulate(seeds, params, N, profiles, only) {
  const res = {};
  (profiles || PL.PROFILES).forEach(function (prof) {
    const row = { today: { 100: [], 300: [] }, ladder: { 100: [], 300: [] } };
    for (let s = 1; s <= seeds; s++) {
      if (only !== 'ladder') {
        const rt = rngOf(s * 7919 + 1), t = TM.run(PL.make(prof, rt, N), rt, N);
        row.today[100].push(measure(t, 100, 'today')); row.today[300].push(measure(t, N, 'today'));
      }
      const rl = rngOf(s * 7919 + 1), l = runLadder(PL.make(prof, rl, N), rl, N, params);
      row.ladder[100].push(measure(l, 100, 'ladder')); row.ladder[300].push(measure(l, N, 'ladder'));
    }
    res[prof.name] = { today: { 100: avg(row.today[100]), 300: avg(row.today[300]) }, ladder: { 100: avg(row.ladder[100]), 300: avg(row.ladder[300]) } };
  });
  return res;
}

// ---- tables (markdown)
function f1(x) { return x === undefined ? '-' : Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1); }
function pct(x) { return x === undefined ? '-' : Math.round(100 * x) + '%'; }
function table(res, N, cols, title) {
  let s = '\n### ' + title + '\n\n| player | ' + cols.map(function (c) { return c[0]; }).join(' | ') + ' |\n|' + cols.map(function () { return '---|'; }).join('') + '---|\n';
  Object.keys(res).forEach(function (name) {
    const t = res[name].today[N], l = res[name].ladder[N];
    s += '| ' + name + ' | ' + cols.map(function (c) { const a = c[1](t), b = c[1](l); return a + ' → ' + b; }).join(' | ') + ' |\n';
  });
  return s;
}
function tables(res, N) {
  const g = function (k, fmt) { return function (m) { return m && m[k] !== undefined ? (fmt || f1)(m[k]) : '-'; }; };
  const kk = function (k) { return function (m) { return m && m.kinds ? f1(m.kinds[k] || 0) : '-'; }; };
  let s = '';
  s += table(res, N, [['new words', g('newWords')], ['distinct asked', g('distinct')], ['avg asks/word', g('avgAsks')], ['max asks/word', g('maxAsks')],
    ['most asks in 20 cards', g('stuck20')], ['longest re-ask chain', g('chain')], ['first-try right', g('firstTry', pct)]], 'Words: variety and "stuck" (' + N + ' cards, today → ladder)');
  s += table(res, N, [['new-word cards', g('intro')], ['typed', g('typed')], ['tiles', kk('word:tiles')], ['half word', kk('word:half')], ['practice (drill)', g('practice')],
    ['pictures+scenes', g('pics')], ['sentences', g('sent')], ['questions', g('qa')], ['lagoon offers', g('lagoon')], ['adventure', g('adv')], ['other', g('other')]], 'Cards by kind (' + N + ' cards, today → ladder)');
  s += table(res, N, [['first sentence', g('firstSent')], ['first question', g('firstQa')], ['first lagoon', g('firstLagoon')]], 'Card number of the first sentence / question / lagoon (' + N + ' cards; ' + (N + 1) + ' = none)');
  if (N >= 300 || res[Object.keys(res)[0]].today[N].familiar !== undefined) s += table(res, N, [['in play', g('inPlay')], ['familiar+', g('familiar')], ['friends (meaning)', g('friend')], ['mastered', g('mastered')],
    ['strangers at end', g('bottomNow')], ['their avg asks', g('bottomAsks')], ['strangers asked 8+', g('bottomStuck')]], 'Where the words stand at the end (' + N + ' cards, today → ladder)');
  s += table(res, N, [['order heard', kk('sent:order (heard)')], ['order seen', kk('sent:order (seen)')], ['read', kk('sent:read')], ['listen', kk('sent:listen')], ['write', kk('sent:write')],
    ['q tiles', kk('qa:tiles')], ['q pick', kk('qa:pick')], ['q type', kk('qa:type')], ['q free', kk('qa:free')]], 'Sentence and question forms (' + N + ' cards, today → ladder)');
  return s;
}

if (require.main === module) {
  const out = process.argv[2] || path.join(process.cwd(), 'sim-out'), seeds = +(process.argv[3] || 5);
  const params = process.argv[4] ? JSON.parse(process.argv[4]) : null;
  fs.mkdirSync(out, { recursive: true });
  const t0 = Date.now(), res = simulate(seeds, params, 300);
  fs.writeFileSync(path.join(out, 'raw.json'), JSON.stringify({ seeds: seeds, params: params, res: res }, null, 1));
  const md = '# KeyWord: today vs ladder, ' + seeds + ' seeds per player\n\nEach cell: today → ladder (averages).\n' + tables(res, 100) + tables(res, 300);
  fs.writeFileSync(path.join(out, 'tables.md'), md);
  console.log(md);
  console.log('done in ' + Math.round((Date.now() - t0) / 1000) + ' s');
}

module.exports = { simulate: simulate, runLadder: runLadder, measure: measure, tables: tables, course: course, rngOf: rngOf };
