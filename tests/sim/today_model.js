// The game of TODAY, played headless in Node for tests/sim/ladder_sim.js.
// The learning maths are the real files: engine.js (new words, waves, pace, the pick of the next card, every answer,
// skill, sentence and question confidence, the ease break, the picture round rules), lazyvocab.js (the bonus card's
// count), qa.js (which questions may come, their round and form). What lives only in app.js is written again here from
// its code, as close as it goes without a page: next() (the order in which the card kinds are asked), the warm-up round,
// the help stages (tiles / half word / typed), listening, the second try, the drill after a miss, adventures, sentence
// and question triggers and rounds, picture cards, group offers, article cards, grammar rounds and the momentum.
// Simplified (said in the report): the warm-up's matching board is one card; group offers are always skipped (as the
// newflow driver does); a lagoon round does not change the main cards (true today, apart from rare word checks);
// round-end notes and the daily lagoon are left out; every picture is assumed to load and to have enough wrong chips.
'use strict';
const W = require('./world.js');
const E = W.E, LZ = W.LZ, QA = W.QA;

const SECONDS = 7;          // a card takes about this long (the engine's minutes rules: rest, quick repeat, bursts)
const LAGOON_SECONDS = 60;  // a lagoon round
const ADV_WORDS = 3;        // on a phone an adventure has 3 words (app.js: COARSE)
const GROUP_EVERY = 15, GROUP_AGAIN = 80, EARLY_SENT = 2, EARLY_QA = 5, ORDER_MAX = 8;

function run(player, rng, N) {
  const realRandom = Math.random;
  Math.random = rng;   // app.js draws with Math.random in many places: the run's own seeded draws
  let T = 1.7e12;
  E.setClock(function () { return T; });
  try { return play(player, rng, N, function (s) { T += s * 1000; }, function () { return T; }); }
  finally { Math.random = realRandom; E.setClock(null); }
}

function play(player, rng, N, pass, now) {
  const WORDS = W.WORDS, byId = W.byId, a1Pool = W.a1Pool, prio = W.prio;
  const P = Object.assign({}, E.DEFAULTS);
  const st = E.newState();
  const d = {
    mom: { hist: [], valve: 0, tick: 0, focus: null, hold: 0, newRun: 0 },
    sent: { conf: {}, queue: [], pending: false, cool: 0, need: -1, since: 0, hist: [], recent: [], total: 0 },
    qa: { conf: {}, recent: [], last: '', cool: 0, need: -1, pending: false },
    gram: { queue: [], pending: false, since: 0 },
    adv: { queue: [], pending: false, since: 0, retry: null, total: 0, right: 0 },
    lazy: LZ.clean(null, 1.7e12), ease: E.easeClean(null), picr: E.picRoundClean(null), art: [], gcard: { last: -1e9, seen: {} },
    pics: [], starter: { lv: 1, done: false, lagoon: 0 }, hintSide: {}
  };
  const log = [];
  let was = null, drill = null, picRound = [], easePics = [], singleRecent = [], groupNext = null;

  // ---- small helpers from app.js
  const early = function () { return st.introduced.length < LZ.EARLY_POOL; };   // lagoonEarly
  const cardSeen = function () { st.cardsN = (st.cardsN || 0) + 1; };
  function add(c) { c.t = log.length; log.push(c); player.tick(); pass(c.kind === 'lagoon' && c.played ? SECONDS + LAGOON_SECONDS : SECONDS); return c; }
  function momentum() { const h = d.mom.hist; if (h.length < Math.min(10, Math.round(P.momentumWindow))) return null; return h.reduce(function (a, b) { return a + b; }, 0) / h.length; }
  function stats() { return E.stats(st, WORDS, P, a1Pool, 'a1'); }
  function lights(s) {
    const limit = Math.round(P.maxLearning), m = momentum();
    const blocked = !s.wave && s.remaining > 0 && limit > 0 && s.unfinished >= limit;
    const avg = s.wave ? s.wave.average : s.windowAverage, need = s.wave ? s.wave.threshold : P.expansionThreshold;
    return { m: m, conf: !s.wave && s.remaining > 0 && !blocked && avg >= need, mom: m === null || !(P.momentumNew > 0) || m >= P.momentumNew };
  }
  const startSize = function () { return Math.round(P.wave1) + Math.round(P.wave2) + Math.round(P.wave3); };
  const paceParams = function () { return E.pace(P, d.mom.hist).params; };
  const newHold = function () { return (d.mom.hold || 0) > 0; };
  function newWordsAllowed() {
    if (newHold()) return false;
    const s = stats(), l = lights(s);
    if (l.mom || s.wave || s.pool < startSize() || s.unfinished === 0) return true;
    return P.valveRight > 0 && d.mom.valve >= P.valveRight;
  }
  function refocus() {
    const size = E.focusSize(P, momentum());
    const ids = size > 0 ? E.weakest(st, P, a1Pool, size) : [];
    d.mom.focus = ids.length ? ids : null;
  }
  function focusOnly() {
    const f = d.mom.focus;
    if (!f) return null;
    const out = {};
    let n = 0;
    f.forEach(function (id) { if (a1Pool[id] && byId[id]) { out[id] = true; n++; } });
    return n ? out : null;
  }
  function shownOnly(base) {
    const out = {};
    let any = false;
    st.introduced.forEach(function (id) { if (st.shown[id] && (!base || base[id])) { out[id] = true; any = true; } });
    return any ? out : null;
  }
  function recordMomentum(right) {
    const m = d.mom;
    if (m.hold > 0) m.hold--;
    m.newRun = 0;
    m.hist.push(right ? 1 : 0);
    if (m.hist.length > P.momentumWindow) m.hist = m.hist.slice(-P.momentumWindow);
    const l = lights(stats());
    if (l.mom) m.valve = 0; else if (l.conf && right) m.valve++;
    m.tick++;
    if (m.tick % Math.max(1, Math.round(P.focusEvery)) === 0 || (m.focus && E.focusSize(P, momentum()) === 0)) refocus();
  }
  function countNew() {
    d.mom.newRun = (d.mom.newRun || 0) + 1;
    if (d.mom.newRun >= P.newInARow) { d.mom.newRun = 0; d.mom.hold = Math.round(paceParams().practiceAfterNew || 4); }
  }
  const starterOn = function () { return !d.starter.done; };

  // ---- the counts that bring rounds (sentences, questions, grammar, adventures)
  const sentEarly = function () { return !Object.keys(d.sent.conf).length; };
  const qaEarly = function () { return !Object.keys(d.qa.conf).length; };
  function sentenceTick(right) {
    const s = d.sent;
    s.since++;
    if (right) s.cool++;
    if (s.pending || s.queue.length) return;
    if (!(s.need >= 0)) s.need = sentEarly() ? EARLY_SENT : P.sentenceCoolMin + Math.floor(rng() * (P.sentenceCoolMax - P.sentenceCoolMin + 1));
    if (s.cool >= s.need || (P.sentenceCap > 0 && s.since >= P.sentenceCap)) s.pending = true;
  }
  function qaTick(right) {
    const q = d.qa;
    if (right) q.cool++;
    if (q.pending || d.sent.queue.length) return;
    if (!(q.need >= 0)) q.need = qaEarly() ? EARLY_QA : P.sentenceCoolMin + Math.floor(rng() * (P.sentenceCoolMax - P.sentenceCoolMin + 1));
    if (q.cool >= q.need) q.pending = true;
  }
  function grammarTick() {
    const s = d.gram;
    s.since++;
    if (s.pending || s.queue.length) return;
    if (rng() < P.grammarChance || s.since >= P.grammarCap) s.pending = true;
  }
  function adventureTick() {
    const a = d.adv;
    a.since++;
    if (a.pending || a.queue.length || a.retry) return;
    if (rng() < P.adventureChance || a.since >= P.adventureCap) a.pending = true;
  }
  function easeAnswered(right) { E.easeRecord(d.ease, right); }

  // ---- sentences and questions (app.js sentenceRound, qaRound, sentenceCard)
  function sentLong(t) { return W.tiles(t[0]).length > ORDER_MAX; }
  const sentLvl = function () { return E.sentLevel(d.sent.hist); };
  function sentValue(t) { const r = d.sent.conf[t[0]]; return r ? E.sentConf(r) : E.sentNew(sentLong(t), sentLvl()).v; }
  function sentFriends(t) { return t[2].every(function (id) { return st.introduced.indexOf(id) >= 0 && E.isFriend(st, id, P); }); }
  function sentFormOf(t, typed) {
    let v = sentValue(t), ok = typed;
    if (!ok && sentLvl() >= 2 && sentFriends(t)) { ok = true; v = Math.min(v, E.SENT.writeAt - 0.001); }
    return E.sentForm(v, { hear: true, typed: ok, long: sentLong(t), voice: false });
  }
  function eligibleSentences(inPlay) {
    const known = {}, at = {};
    st.introduced.forEach(function (id) { if (inPlay || E.isMastered(st, id, P)) known[id] = true; });
    d.sent.recent.forEach(function (k, i) { at[k] = i + 1; });
    const out = [];
    W.SENTENCES.forEach(function (t, i) {
      if (!t[2].every(function (id) { return known[id]; })) return;
      out.push({ i: i, seen: at[t[0]] || 0, r: rng() });
    });
    out.sort(function (a, b) { return a.seen - b.seen || a.r - b.r; });
    return out;
  }
  function sentenceRound(size) {
    const s = d.sent, mastered = {};
    eligibleSentences(false).forEach(function (x) { mastered[x.i] = true; });
    const pool = eligibleSentences(true).map(function (x) {
      const t = W.SENTENCES[x.i], rec = s.conf[t[0]], f = sentFormOf(t, !!mastered[x.i]);
      if (!f) return null;
      const v = sentValue(t), late = rec && rec.last ? Math.min(1, (now() - rec.last) / 864e5 / (rec.h || 7)) : 0;
      return { i: x.i, kind: f.kind, ear: f.ear, v: v, fresh: !rec, seen: x.seen, score: v - 0.2 * late + 0.05 * rng() };
    }).filter(Boolean);
    const lately = s.recent.length - 2 * size;
    let use = pool.filter(function (x) { return !x.seen || x.seen <= lately; });
    if (use.length < size) use = pool;
    const byScore = function (a, b) { return a.score - b.score; };
    const fresh = use.filter(function (x) { return x.fresh; });
    const low = use.filter(function (x) { return !x.fresh && x.v < E.SENT.readAt; }).sort(byScore);
    const high = use.filter(function (x) { return !x.fresh && x.v >= E.SENT.readAt; }).sort(byScore);
    const groups = { high: high, low: low, fresh: low.length >= 12 ? [] : fresh };
    const plan = ['high', 'low', 'fresh', 'low', 'fresh', 'high'], fill = ['low', 'fresh', 'high'], out = [];
    for (let k = 0; out.length < size && k < size * 3; k++) {
      let g = groups[plan[k % plan.length]];
      if (!g.length) g = groups[fill.find(function (n) { return groups[n].length; }) || 'low'];
      if (!g.length) g = fresh;
      const x = g.shift();
      if (!x) break;
      if (out.indexOf(x) < 0) out.push(x);
    }
    out.sort(function (a, b) { return a.v - b.v; });
    return out.map(function (x) { return { i: x.i, kind: x.kind, ear: !!x.ear }; });
  }
  function qaRound(size) {
    const q = d.qa, inPlay = {}, at = {};
    st.introduced.forEach(function (id) { inPlay[id] = true; });
    q.recent.forEach(function (k, i) { at[k] = i + 1; });
    const friend = function (id) { return !!inPlay[id] && E.isFriend(st, id, P); };
    const vals = {};
    Object.keys(q.conf).forEach(function (k) { vals[k] = E.sentConf(q.conf[k]); });
    const level = QA.level(E.friends(st, P), QA.goodByLevel(vals, E.SENT));
    const isEarly = Object.keys(q.conf).length < 2 * size;
    const pool = QA.eligible({ inPlay: function (id) { return !!inPlay[id]; }, friend: friend, level: level, flagged: {}, early: isEarly }).map(function (x) {
      const rec = q.conf[x.p.key];
      return { p: x.p, share: x.share, v: rec ? E.sentConf(rec) : E.sentNew(false).v, fresh: !rec, seen: at[x.p.key] || 0, late: 0 };
    });
    return QA.round(pool, size, q.recent.length, E.SENT, rng).map(function (x) {
      const mastered = x.p.aids.every(function (id) { return E.isMastered(st, id, P); });
      return { qa: x.p.key, kind: QA.form(x.v, { typed: true, mastered: mastered, long: W.tiles(x.p.a).length > ORDER_MAX }, E.SENT), p: x.p };
    });
  }
  function sentenceCard() {
    const s = d.sent, q = d.qa;
    if (!s.queue.length && (s.pending || q.pending)) {
      const kind = s.pending && q.pending ? (rng() < 0.5 ? 'qa' : 'sent') : q.pending ? 'qa' : 'sent';
      if (kind === 'sent') { s.pending = false; s.since = 0; s.cool = 0; s.need = -1; } else { q.pending = false; q.cool = 0; q.need = -1; }
      const list = kind === 'qa' ? qaRound(3) : sentenceRound(3);
      if (list.length < 3) return null;
      q.last = kind;
      s.queue = list;
    }
    return s.queue.length ? s.queue[0] : null;
  }
  const SFORM = { read: 'read', listen: 'slisten', write: 'write' };
  function playSentence(item) {
    d.sent.queue.shift();
    if (item.qa) {
      const kind = { tiles: 'qtiles', pick: 'qpick', type: 'qtype', free: 'qfree' }[item.kind];
      const res = player.answer(kind, null), order = item.kind === 'tiles' || item.kind === 'pick';
      const how = res === 'right' ? 'clean' : res === 'almost' ? 'slip' : 'miss';
      d.qa.conf[item.qa] = E.sentAnswer(d.qa.conf[item.qa] || E.sentNew(false), how, order, undefined, 0);
      d.qa.recent.push(item.qa);
      add({ kind: 'qa', form: item.kind, key: item.qa, res: res, ids: item.p.aids });
      return;
    }
    const t = W.SENTENCES[item.i], order = item.kind === 'order';
    const kind = order ? (item.ear ? 'orderHeard' : 'orderSeen') : SFORM[item.kind];
    const res = player.answer(kind, null);
    const how = res === 'right' ? 'clean' : res === 'almost' ? 'slip' : 'miss';
    d.sent.conf[t[0]] = E.sentAnswer(d.sent.conf[t[0]] || E.sentNew(sentLong(t), sentLvl()), how, order, undefined, sentLvl());
    d.sent.hist = d.sent.hist.concat([how === 'clean' ? 1 : 0]).slice(-10);
    d.sent.recent.push(t[0]);
    if (how !== 'miss') E.refresh(st, t[2]);
    add({ kind: 'sent', form: order ? (item.ear ? 'order (heard)' : 'order (seen)') : item.kind, key: t[0], res: res, ids: t[2] });
  }

  // ---- grammar rounds (app.js grammarCard: three gap sentences whose words are all mastered)
  function grammarCard() {
    const s = d.gram;
    if (!s.queue.length && s.pending) {
      s.pending = false; s.since = 0;
      const ok = [];
      W.GRAMMAR.forEach(function (g, i) { if (W.grammarIds[i].length && W.grammarIds[i].every(function (id) { return E.isMastered(st, id, P); })) ok.push(i); });
      for (let k = 0; k < 3 && ok.length; k++) s.queue.push(ok.splice(Math.floor(rng() * ok.length), 1)[0]);
    }
    return s.queue.length ? s.queue.shift() : null;
  }

  // ---- pictures (app.js picDue, singleDue, picRoundStep, easeStep)
  function live() { const out = {}; st.introduced.forEach(function (id) { if (st.shown[id]) out[id] = true; }); return out; }
  function picChoose(need) {
    const lv = live(), fits = [];
    W.PX.pics.forEach(function (p) {
      if (d.pics.indexOf(p.f) >= 0) return;
      const right = [], had = {};
      p.tags.forEach(function (t) { const ids = (W.tagMap[t] || []).filter(function (id) { return lv[id] && !had[id]; }); if (ids.length) { const id = ids[Math.floor(rng() * ids.length)]; had[id] = true; right.push(id); } });
      if (right.length >= need && Object.keys(lv).length - right.length >= 2) fits.push({ p: p, right: right.slice(0, 4) });
    });
    if (!fits.length) return null;
    const f = fits[Math.floor(rng() * fits.length)];
    return { f: f.p.f, right: f.right, single: false };
  }
  function singleFor(id) { const p = W.singleWord[id]; return p && Object.keys(live()).length >= 4 ? { f: p.f, right: [id], single: true } : null; }
  function picrSeen(f) {
    const s = d.picr.seen, n = st.cardsN || 0;
    Object.keys(s).forEach(function (k) { if (n - s[k] >= P.picGap) delete s[k]; });
    s[f] = n;
  }
  function easeSingles(k) {
    const ids = Object.keys(live()).filter(function (id) { return W.singleWord[id]; })
      .map(function (id) { return [(singleRecent.indexOf(W.singleWord[id].f) >= 0 ? 1 : 0) + rng() * 0.5, id]; }).sort(function (a, b) { return a[0] - b[0]; });
    const out = [], used = {};
    for (let i = 0; i < ids.length && out.length < k; i++) { const id = ids[i][1], f = W.singleWord[id].f; if (used[f]) continue; used[f] = true; out.push(singleFor(id)); }
    return out.filter(Boolean);
  }
  function picRoundSingles(k) {
    const cands = Object.keys(live()).filter(function (id) { return W.singleWord[id]; }).map(function (id) { return [rng(), { id: id, f: W.singleWord[id].f }]; })
      .sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    const out = [];
    E.picRoundPick(cands, d.picr.seen, st.cardsN || 0, P.picGap).forEach(function (c) { if (out.length < k) { const s = singleFor(c.id); if (s) out.push(s); } });
    return out;
  }
  function showPic(set, tag) {
    cardSeen();
    st.q++;
    if (set.single) { singleRecent = singleRecent.filter(function (f) { return f !== set.f; }).concat([set.f]).slice(-6); picrSeen(set.f); }
    else d.pics = d.pics.filter(function (f) { return f !== set.f; }).concat([set.f]).slice(-10);
    // every chip of the picture is found in the end (a wrong tap costs nothing): each word gets the light review
    let firstOk = true;
    set.right.forEach(function (id) {
      const w = byId[id], res = player.answer(set.single ? 'pic' : 'scene', w);
      if (res !== 'right') firstOk = false;
      if (!E.card(st, id, 'd2e')) return;
      const q = st.q, runS = st.run;
      st.q = q - 1; st.run = null;
      E.answer(st, id, 'd2e', 'almost', Object.assign({}, P, { burstCount: 0, freezeCards: 0 }), false, 0.5);
      st.q = q; st.run = runS;
    });
    return add({ kind: set.single ? 'pic' : 'scene', id: set.right[0], ids: set.right.slice(), res: firstOk ? 'right' : 'wrong', why: tag || '' });
  }
  function picRoundStep() {
    if (picRound.length) { const c = showPic(picRound.shift(), 'round'); c.round = true; return true; }
    const done = st.runsDone || 0;
    const when = E.picRoundWhen(d.picr, done, { on: P.picRound > 0 && P.directionRun > 0, sentences: !!(d.sent.queue.length || (was && (was.kind === 'sent' || was.kind === 'qa'))), busy: false, blocked: !!(starterOn() || focusOnly()) });
    if (when !== 'go') { if (when === 'skip') E.picRoundReset(d.picr, done); return false; }
    const k = P.picRound, scene = k >= 2 ? picChoose(3) || picChoose(2) : null, pics = picRoundSingles(scene ? k - 1 : k);
    if (scene) pics.splice(Math.min(1, pics.length), 0, scene);
    E.picRoundReset(d.picr, done);
    if (pics.length < Math.min(2, k)) return false;
    picRound = pics;
    return picRoundStep();
  }
  function easeStep() {
    if (easePics.length) { showPic(easePics.shift(), 'ease'); return true; }
    const ez = d.ease;
    if (!ez.due) return false;
    if (starterOn()) { E.easeTaken(ez, ''); return false; }
    const pics = easeSingles(3), kind = E.easePick(ez.last, true, pics.length === 3, rng);
    E.easeTaken(ez, kind);
    if (kind) E.picRoundReset(d.picr, st.runsDone);
    if (kind === 'pics') { easePics = pics; return easeStep(); }
    if (kind !== 'lagoon') return false;
    add({ kind: 'lagoon', why: 'ease', played: true });
    return true;
  }
  function picDue() { if ((st.cardsN || 0) < 10 || (was && was.kind === 'pic') || (was && was.kind === 'scene')) return null; if (rng() >= 1 / 8) return null; return picChoose(3); }
  function singleDue() {
    if ((was && (was.kind === 'pic' || was.kind === 'scene')) || rng() >= 1 / 10) return null;
    const n = st.cardsN || 0, ids = Object.keys(live()).filter(function (id) { const p = W.singleWord[id]; return p && singleRecent.indexOf(p.f) < 0 && E.picFresh(d.picr.seen, p.f, n, P.picGap); });
    return ids.length ? singleFor(ids[Math.floor(rng() * ids.length)]) : null;
  }

  // ---- the bonus card (app.js bonusDue: the lagoon offered)
  function bonusDue() {
    const afterStart = d.starter.done && d.starter.lagoon === 1;
    if (!(afterStart || LZ.due(d.lazy)) || starterOn()) return false;
    if (d.adv.queue.length || d.adv.retry || d.sent.queue.length || d.gram.queue.length) return false;
    if (afterStart) d.starter.lagoon = 2;
    return true;
  }

  // ---- adventures (app.js adventureCard, submitAdventure)
  function adventureCard() {
    const a = d.adv;
    if (a.retry) return { word: byId[a.retry.id], tries: a.retry.tries };
    if (!a.queue.length && a.pending && !newHold()) {
      a.pending = false; a.since = 0;
      a.queue = E.adventureWords(st, WORDS, a1Pool, ADV_WORDS, rng);
      a.total = a.queue.length; a.won = 0; a.right = 0;
    }
    while (a.queue.length && st.introduced.indexOf(a.queue[0]) >= 0) a.queue.shift();
    return a.queue.length ? { word: byId[a.queue[0]], tries: 0 } : null;
  }
  function playAdventure(q) {
    const a = d.adv, word = q.word, tries = q.tries;
    if (!tries) cardSeen();
    let right;
    if (!tries) right = player.guess(word);
    else right = player.answer('retry', word) === 'right';
    const empty = !right && !tries && rng() < 0.5;   // "I don't know" half the time
    a.retry = null;
    if (!tries) {
      a.queue.shift();
      E.skillMove(st, P, right, E.difficulty(word));
      E.relevel(st, WORDS, P, rng, a1Pool);
      st.advN = (st.advN || 0) + 1;
      if (right && E.adopt(st, word.id, P.knownConfidence, !!word.fn)) { E.knownAtSight(st, word.id, P); a.won++; a.right++; countNew(); }
    }
    if (!right && !empty && tries < 2) a.retry = { id: word.id, tries: tries + 1 };
    if (!a.retry && !a.queue.length && a.right > a.total / 2 && !a.pending && !newHold()) a.pending = true;   // advChain
    offerFor(word);
    add({ kind: tries ? 'advRetry' : 'adventure', id: word.id, res: right ? 'right' : empty ? 'skip' : 'wrong' });
  }

  // ---- group offers (app.js renderOffer → groupNext, groupCardDue): skipped, as the newflow driver does
  function offerFor(word) {
    if (!word) return;
    const key = word.vb ? 'verb:' + word.id + '#0' : word.grp ? 'words:' + word.grp : '';
    if (key) groupNext = { key: key };
  }
  function groupCardDue() {
    const g = groupNext;
    if (!g) return null;
    const gc = d.gcard, q = (st.q || 0) + (st.advN || 0);
    if (q < 10 || (st.cardsN || 0) < 10 || q - gc.last < GROUP_EVERY || q - (gc.seen[g.key] === undefined ? -1e9 : gc.seen[g.key]) < GROUP_AGAIN) return null;
    groupNext = null;
    gc.last = q; gc.seen[g.key] = q;
    return g;
  }

  // ---- one word card (app.js showQuestion / showLetters and the answer path)
  function typedKind(dir, listen) { return listen ? 'listen' : dir === 'e2d' ? 'typedE' : 'typedD'; }
  function playQuestion(word, dir, listen, practice, inGroup) {
    if (!practice) cardSeen();
    const c = E.card(st, word.id, dir), v = E.conf(c, P), friend = E.isFriend(st, word.id, P);
    // the tiles card: a weak German side (below tilesBelow) of a word whose meaning is not a friend
    if (dir === 'e2d' && !listen && !practice && !inGroup && E.helpStage(v, P) === 'tiles' && !friend) {
      const res = player.answer('tiles', word);
      const grade = res === 'right' ? 'correct' : res === 'almost' ? 'almost' : 'wrong';
      adventureTick(); sentenceTick(grade !== 'wrong'); qaTick(grade !== 'wrong'); grammarTick();
      const b = E.tilesBooking(grade, P);
      E.answer(st, word.id, 'e2d', b.grade, P, false, b.boost, 0);
      if (!starterOn()) LZ.counted(d.lazy);
      recordMomentum(grade === 'correct');
      offerFor(word);
      return add({ kind: 'word', form: 'tiles', id: word.id, dir: dir, res: res });
    }
    const rk = E.rank(st, word.id, dir, P);
    let hint = false, form = listen ? 'listen' : 'typed';
    if (!listen && !practice && (rk === 'trouble' || (v < P.familiarAt && !friend && !(inGroup && dir === 'd2e')))) { hint = true; form = 'half'; }
    const kind = practice ? 'practice' : hint ? 'half' : typedKind(dir, listen);
    let res = player.answer(kind, word), second = false;
    if (res === 'wrong') {   // a wrong answer (not an empty one) gets one more try
      second = true;
      const r2 = player.answer('second', word);
      res = r2 === 'right' || r2 === 'almost' ? 'second' : 'wrong';
    }
    // the grade the engine books
    let grade = res === 'right' ? 'correct' : res === 'almost' ? 'almost' : res === 'second' ? 'correct' : 'wrong';
    if (grade === 'almost' && dir === 'd2e') grade = 'correct';   // an English slip counts as right
    const articleSlip = dir === 'e2d' && grade === 'almost' && !!word.art && rng() < 0.5;
    if (!practice) {
      if (!inGroup) { adventureTick(); sentenceTick(grade !== 'wrong'); qaTick(grade !== 'wrong'); grammarTick(); }
      else if (!starterOn()) { if (sentEarly()) sentenceTick(grade !== 'wrong'); if (qaEarly()) qaTick(grade !== 'wrong'); }
      const hinted = hint && (grade === 'correct' || grade === 'almost');
      const hf = P.hintFactor, af = P.almostFactor;
      const hintGain = !hinted ? 1 : Math.max(1e-6, grade === 'correct' && !second ? hf / af : hf);
      let rules = P;
      if (inGroup) rules = Object.assign({}, P, { quickWindow: 0, burstCount: 0 });
      E.answer(st, word.id, dir, articleSlip ? 'article' : (second || hinted) && grade === 'correct' ? 'almost' : grade, rules, listen, (word.fn ? P.functionBoost : 1) * hintGain, 0);
      if (articleSlip && !d.art.some(function (x) { return x.id === word.id; })) d.art.push({ id: word.id, at: st.q + 5 + Math.floor(rng() * 6) });
      if (!inGroup && !starterOn()) LZ.counted(d.lazy);
      if (!inGroup && !starterOn()) easeAnswered(grade !== 'wrong' && !second);
      if (!inGroup) recordMomentum(grade === 'correct' && !second && !hint);
      if (!inGroup) offerFor(word);
    }
    const card = add({ kind: practice ? 'practice' : 'word', form: form, id: word.id, dir: dir, res: res === 'second' ? 'almost' : res, first: res === 'right' });
    // the drill after a miss (app.js ~2237): practice both ways in turn until two right in a row
    if (inGroup) { drill = null; return card; }
    const cG = E.card(st, word.id, 'e2d');
    if (!practice && dir === 'e2d' && grade === 'wrong' && cG && (cG.miss || 0) >= 3) drill = { id: word.id, dir: 'e2d', write: true, n: 1 };
    else if (practice && drill && drill.id === word.id && drill.write) { drill.n++; if (drill.n >= 3) drill = null; }
    else if (!practice) {
      drill = null;
      if (grade === 'wrong' && E.card(st, word.id, 'e2d') && E.card(st, word.id, 'd2e') && /^(stranger|trouble|rusty|familiar)$/.test(E.rank(st, word.id, dir, P))) drill = { id: word.id, dir: dir === 'e2d' ? 'd2e' : 'e2d', streak: 0, fails: {} };
    } else if (drill && drill.id === word.id) {
      const missed = dir === 'e2d' ? grade !== 'correct' : grade === 'wrong';
      drill.streak = !missed && !second ? drill.streak + 1 : 0;
      drill.dir = dir === 'e2d' ? 'd2e' : 'e2d';
      if (missed || second) drill.fails[dir] = (drill.fails[dir] || 0) + 1;
      if (drill.streak >= 2 || drill.fails[dir] >= 2) drill = null;
    }
    return card;
  }
  function playIntro(word) {
    cardSeen();
    countNew();
    const known = player.guess(word);
    E.skillMove(st, P, known, E.difficulty(word));
    if (!st.shown[word.id]) E.markShown(st, word.id, P);
    if (known) E.knownAtSight(st, word.id, P, false);
    E.relevel(st, WORDS, P, rng, a1Pool);
    add({ kind: 'intro', id: word.id, res: known ? 'right' : 'wrong' });
  }

  // ---- the A1 warm-up (app.js starterStep + the group round): 5 words, a matching board, their pictures, then each
  // card both ways until right once (or asked 3 times); then each card is set by how it went (starterEase)
  function warmUp() {
    const g = W.WARM;
    g.words.forEach(function (id) { E.adopt(st, id, P.initialConfidence, !!byId[id].fn); st.shown[id] = true; });
    add({ kind: 'match', ids: g.words.slice(), res: player.answer('match', null), warm: true });
    g.words.forEach(function (id) { if (W.singleWord[id] && rng() < 0.8) { const c = showPic({ f: W.singleWord[id].f, right: [id], single: true }); c.warm = true; } });
    const open = [], asked = {};
    g.words.forEach(function (id) { E.DIRS.forEach(function (dir) { if (E.card(st, id, dir)) open.push(id + '|' + dir); }); });
    let last = '';
    while (open.length) {
      let opts = open.filter(function (k) { return k.split('|')[0] !== last; });
      if (!opts.length) opts = open;
      const k = opts[Math.floor(rng() * opts.length)], id = k.split('|')[0], dir = k.split('|')[1];
      const c = playQuestion(byId[id], dir, false, false, true);
      c.warm = true;
      asked[k] = (asked[k] || 0) + 1;
      if (c.res === 'right' || c.res === 'almost' || asked[k] >= 3) open.splice(open.indexOf(k), 1);
      last = id;
    }
    st.eased = st.eased || {};
    g.words.forEach(function (id) {
      st.eased[id] = true;
      E.DIRS.forEach(function (dir) { const c = E.card(st, id, dir); if (!c) return; const w = c.wrong || 0; c.c = Math.max(E.conf(c, P), w === 0 ? 0.8 : w === 1 ? 0.65 : 0.45); });
    });
    d.starter.done = true; d.starter.lagoon = 1;
  }

  // ---- next() (app.js line 1480), in its order
  function next() {
    if (was && was.kind === 'lagoon') LZ.taken(d.lazy, rng, early());
    else if (was && (was.kind === 'pic' || was.kind === 'scene' || was.kind === 'sent' || was.kind === 'qa' || was.kind === 'intro') && early() && !starterOn()) LZ.counted(d.lazy);
    if (drill) {   // a practice card of the drill comes first (the card's own button), never through next()
      const w = byId[drill.id];
      return playQuestion(w, drill.dir, false, true, false);
    }
    if (starterOn()) { warmUp(); return log[log.length - 1]; }
    const added = newWordsAllowed() ? E.expandIfReady(st, WORDS, paceParams(), rng, a1Pool, 'a1') : [];
    if (added.length) d.mom.valve = 0;
    const quest = adventureCard();
    if (quest) return playAdventure(quest);
    if (easeStep()) return log[log.length - 1];
    if (picRoundStep()) return log[log.length - 1];
    if (bonusDue()) return add({ kind: 'lagoon', why: 'bonus', played: true });
    const grp = focusOnly() ? null : groupCardDue();
    if (grp) return add({ kind: 'offer', key: grp.key });
    for (let i = 0; i < d.art.length; i++) if (d.art[i].at <= st.q) { const a = d.art.splice(i, 1)[0]; return add({ kind: 'article', id: a.id, res: player.answer('article', byId[a.id]) }); }
    const narrowed = !!focusOnly();
    const line = narrowed || (was && was.round) ? null : sentenceCard();
    if (line) return playSentence(line);
    const gap = narrowed ? null : grammarCard();
    if (gap !== null) return add({ kind: 'grammar', key: gap, res: player.answer('grammar', null), ids: W.grammarIds[gap] });
    const pic = narrowed ? null : (picDue() || singleDue());
    if (pic) return showPic(pic, 'free');
    const held = newHold() ? shownOnly(focusOnly() || a1Pool) : null;
    const n = (held && E.pick(st, P, rng, prio, held)) || E.pick(st, P, rng, prio, focusOnly() || a1Pool) || E.pick(st, P, rng, prio, a1Pool);
    if (!n) return add({ kind: 'none' });
    const word = byId[n.wordId];
    if (n.type === 'intro') return playIntro(word);
    return playQuestion(word, n.dir, !!n.listen, false, false);
  }

  while (log.length < N) {
    const c = next();
    was = c || log[log.length - 1];
  }
  // what the game knows at the end: each word's name on today's ladder
  const words = {};
  st.introduced.forEach(function (id) {
    if (!st.shown[id]) return;
    const rk = E.rank(st, id, 'd2e', P);
    words[id] = { familiar: rk !== 'stranger' && rk !== 'trouble', friend: E.isFriend(st, id, P), mastered: E.isMastered(st, id, P), rank: rk };
  });
  return { log: log.slice(0, N), words: words };
}

module.exports = { run: run, SECONDS: SECONDS };
