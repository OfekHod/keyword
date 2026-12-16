// KeyWord ladder: a simpler set of rules for what comes next (a proposal, not wired into the game yet).
// Pure logic, no DOM: it runs in the browser and in Node (test.js, tests/sim/ladder_sim.js).
//
// The whole idea in five lines:
// 1. Every card climbs one ladder, step by step. Right: one step up (a never-missed card skips the helped steps faster).
//    Missed: one step down. No percentages.
// 2. Each step has a gap, counted in cards: a card comes back when its gap is over. The most overdue card comes first.
// 3. The session runs on a beat of 10 slots (W word card, N new word, S a round of sentences or questions, P a picture...).
// 4. How the last 20 typed answers went picks the beat: struggling, normal or strong. That is the only skill rule
//    (it also sets how many words may be learnt at once, maxLow).
// 5. The Lazy Lagoon, pictures, groups and the warm-up use the same ladder.
//
// Use: const S = Ladder.newState(); card = Ladder.next(S, course, rng); ... Ladder.answer(S, card, 'right').
// course: { words: [{ id, oneWay, pic }] in the order new words should come, sentences: [{ key, ids, long }],
//   questions: [{ key, lvl, qids, aids, long }], singles: { id: picture }, scenes: [{ f, ids }] }.
// result: 'right' (first try) | 'almost' (a slip, or right at the second try) | 'wrong' | 'skip' ("I don't know").
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_LADDER = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Every knob, in one place.
  const DEFAULTS = {
    // ---- the word ladder: one per word and direction (d2e: German shown, its meaning typed; e2d: the German written)
    // step:     0 new      1          2             3            4 familiar   5 friend         6 mastered
    forms: {
      e2d: ['intro', 'tiles', 'halfStart', 'halfEnd', 'typed', 'typed', 'typed'],     // tiles: the word built from its parts
      d2e: ['intro', 'picture', 'halfStart', 'halfEnd', 'typed', 'listen', 'listen']  // picture: its picture picked (else the half
    },                                                                                 // word); listen: heard, its meaning typed
    noPicture: 'halfStart',   // the form of a 'picture' step for a word without a picture
    names: ['stranger', 'stranger', 'stranger', 'stranger', 'familiar', 'friend', 'close friend'],   // a word's name: its weaker side
    gaps: [1, 3, 5, 8, 15, 40, 150],   // cards until a card at this step comes again (step 6: a rare refresh)
    introNext: 2,         // a new word's first card comes this many cards after its intro (the other side one later)
    knownAtSight: { d2e: 5, e2d: 4 },   // a new word whose meaning was guessed right: its meaning a friend, the German familiar
    // ---- a miss
    missGap: 4,           // a missed card comes back after this many cards, whatever its step
    missTop: 4,           // right after a miss a card is never above this step (a forgotten friend gets typing practice again)
    floor: 1,             // and never below this one (the new-word card is shown once)
    almostUpBelow: 4,     // an "almost" on a helped step (tiles, half word) counts as right
    almostPair: 2,        // from step 4 on: this many "almost" in a row count as one right (spelling slips do not block)
    cleanJump: 3,         // a card never missed yet climbs the helped steps (below 4) this many steps at a time
    parkMisses: 3,        // missed this many times in a row: the word rests ...
    parkCards: 30,        // ... for this many cards (no stuck loops); it does not hold new words back meanwhile
    wordSpacing: 3,       // at least this many cards between two cards of one word, when there is a choice
    sameFormMax: 2,       // at most this many word cards of one form in a row (tiles, tiles...), when there is a choice
    // ---- new words
    maxLow: { struggling: 4, normal: 8, strong: 14 },   // new words only while fewer than this many words have a side
                          // below step 4 (resting ones aside); by the tier: a strong player learns more words at once
    // ---- the beat: one letter per card slot. W word card, N new word, S a round (3 sentences or 3 questions, taking
    // turns), P a picture or a scene (taking turns), E an ease break (the lagoon or 3 pictures, taking turns).
    // A slot that cannot be filled (no new word allowed, no round fits) becomes a W.
    beats: { struggling: 'WWWWEWWWPW', normal: 'WWNWWSWWPW', strong: 'WNWNWSWNWP' },
    lagoonEvery: 1,       // the Lazy Lagoon card (skippable) after every this many beats (0: never)
    tierLook: 20,         // the skill tier: first-try answers of the last this many typed word cards
    tierMin: 6,           // fewer answers than this: normal
    tierFrom: 4,          // only cards at this step or above count for the tier (the helped cards are too easy to tell)
    tierAlmost: 0.5,      // an "almost" (a spelling slip) counts this much of a right answer for the tier
    strugglingBelow: 0.6, // under this share right: struggling
    strongFrom: 0.85,     // this share or more: strong
    // ---- sentences: heard order → seen order → read → listen → write; questions: tiles → pick → type gaps → free
    sentForms: ['orderHeard', 'orderSeen', 'read', 'listen', 'write'],
    sentNeed: [1, 1, 4, 4, 5],     // the step every word of the sentence needs for each form (write: all friends)
    qaForms: ['tiles', 'pick', 'type', 'free'],
    qaNeed: [1, 3, 4, 5],          // the same for the answer's words of a question
    qaFriends: [0, 0, 40, 90, 160, 260],   // friends (meaning at step 5) that open question level 1..5 (qa.js)
    qaShare: 0.5,                  // at least this share of a question's own words in play
    qaWordEvery: 3,       // every this many new words, one is the missing word of the question closest to complete
                          // (questions need words like "heißen" that the course brings late; 0: off)
    qaEarly: 2,                    // the first this many question rounds: easy level-1 questions as tiles, whatever is in play
    roundSize: 3,
    roundGaps: [1, 2, 3, 5, 8],    // rounds until a sentence or question at this step comes again
    strongStart: 1,                // a strong player's new sentences and questions start this many steps higher
    longFrom: 2,                   // a sentence too long to order starts at this step (read)
    // ---- pictures and the lagoon
    picGap: 30,           // cards before the same picture may come again
    picLift: 2,           // a word found in a picture climbs its meaning side up to this step (recognising is not recalling)
    lagoonSwipes: 12,     // swipes in a lagoon round (one minute)
    lagoonTop: 2,         // the lagoon plays words up to this step (their meaning side), and new ones (step 0)
    lagoonNewShare: 0.4,  // share of a round's swipes for words not in play yet; a right swipe brings the word in at step 1
    lagoonNewMin: 0,      // ... but only as many as there is room for under maxLow, and at least this many
    lagoonAhead: 8,       // the lagoon's new words: from the next this many new words of the course (it never runs far ahead)
    lagoonGrammarFrom: 3, // the lagoon's grammar cards use only words at this step or above
    // ---- groups and the warm-up: the same rules, only the group's words
    groupDone: 4,         // a group is done when every card of its words is at this step
    warmDone: 2,          // the warm-up's five words: done when each card climbed once
    groupLetGo: 3,        // a card asked this many times in a group round is let go for the round (no endless loop)
    lagoonAfterWarm: true // the lagoon card right after the warm-up
  };

  const DIRS = ['d2e', 'e2d'];

  function newState(params) {
    return {
      v: 1, p: Object.assign({}, DEFAULTS, params || {}),
      n: 0,             // cards shown so far: the clock of every gap
      items: {},        // 'id|dir' → { id, dir, step, due, miss, almost, asks, right, wrong }
      words: {},        // id → { at: card it came in, from: 'intro' | 'lagoon' | 'group' }
      park: {},         // id → the card it rests until
      hist: [],         // 1/0: first-try answers of the word cards, newest last
      beat: '', at: 0, beats: 0, tier: 'normal', started: false,
      picTurn: 0, easeTurn: 0, roundTurn: '', rounds: 0, qaRounds: 0,
      sents: {}, qas: {}, lastRound: [], recent: [], forms: [], seenPic: {}, queue: [], group: null
    };
  }

  // ---------------------------------------------------------------- reading the state
  function key(id, dir) { return id + '|' + dir; }
  function inPlay(S, id) { return !!S.words[id]; }
  function parked(S, id) { return (S.park[id] || 0) > S.n; }
  // A word's step: its weaker side (0: not in play)
  function wordStep(S, id) {
    if (!S.words[id]) return 0;
    let s = 99;
    DIRS.forEach(function (d) { const it = S.items[key(id, d)]; if (it) s = Math.min(s, it.step); });
    return s === 99 ? 0 : s;
  }
  function meaningStep(S, id) { const it = S.items[key(id, 'd2e')]; return it ? it.step : 0; }
  function rank(S, id) { return S.p.names[Math.min(S.p.names.length - 1, wordStep(S, id))]; }
  // Words with a side below familiar (resting words aside): what holds new words back
  function lowCount(S) {
    let n = 0;
    Object.keys(S.words).forEach(function (id) { if (!parked(S, id) && wordStep(S, id) < 4) n++; });
    return n;
  }
  function maxLowOf(S) { const m = S.p.maxLow; return typeof m === 'number' ? m : (m && m[S.tier]) || 6; }
  function friends(S) { let n = 0; Object.keys(S.words).forEach(function (id) { if (meaningStep(S, id) >= 5) n++; }); return n; }
  // The highest form all the given words support (need: the step each form needs), -1: none
  function support(S, ids, need) {
    let low = 99;
    ids.forEach(function (id) { low = Math.min(low, wordStep(S, id)); });
    if (!ids.length) low = 99;
    let k = -1;
    for (let i = 0; i < need.length; i++) if (low >= need[i]) k = i;
    return k;
  }
  // How the last answers went: 'struggling' | 'normal' | 'strong'
  function tierOf(S) {
    const p = S.p, h = S.hist.slice(-p.tierLook);
    if (h.length < p.tierMin) return 'normal';
    const a = h.reduce(function (x, y) { return x + y; }, 0) / h.length;
    return a < p.strugglingBelow ? 'struggling' : a >= p.strongFrom ? 'strong' : 'normal';
  }

  // ---------------------------------------------------------------- the next card
  // Every card goes out through serve: the card clock moves, and the word is remembered for the spacing.
  function serve(S, card) {
    S.n++;
    card.at = S.n;
    S.forms.push(card.type === 'word' ? card.form : card.type);
    if (S.forms.length > 6) S.forms.shift();
    (card.ids || (card.id ? [card.id] : [])).forEach(function (id) { S.recent.push(id); });
    if (S.recent.length > 12) S.recent = S.recent.slice(-12);
    return card;
  }
  function recentSet(S) {
    const out = {}, k = Math.max(0, S.p.wordSpacing - 1);
    // the words of the last (spacing - 1) cards: a word waits at least `wordSpacing` cards
    S.recent.slice(-k).forEach(function (id) { out[id] = true; });
    return k > 0 ? out : {};
  }
  function wordCard(S, it, course) {
    const form = formOf(S, it, course);
    return { type: 'word', key: key(it.id, it.dir), id: it.id, dir: it.dir, step: it.step, form: form };
  }
  // The word card that is most overdue; null when nothing is due (only: the words it may come from)
  function formOf(S, it, course) {
    const f = S.p.forms[it.dir][it.step];
    return f === 'picture' && !(course && course.singles && course.singles[it.id]) ? S.p.noPicture : f;
  }
  function dueCard(S, rng, only, soonest, course) {
    const recent = recentSet(S), list = [];
    Object.keys(S.items).forEach(function (k) {
      const it = S.items[k];
      if (it.step < 1 || parked(S, it.id) || (only && !only(it))) return;
      list.push(it);
    });
    if (!list.length) return null;
    let free = list.filter(function (it) { return !recent[it.id]; });
    if (!free.length) free = list;
    // the same form many times running (a burst of tiles): another form first, when one is there
    const runForm = S.forms.length >= S.p.sameFormMax && S.forms.slice(-S.p.sameFormMax).every(function (f) { return f === S.forms[S.forms.length - 1]; }) ? S.forms[S.forms.length - 1] : '';
    if (runForm) { const other = free.filter(function (it) { return formOf(S, it, course) !== runForm; }); if (other.some(function (it) { return it.due <= S.n; }) || (soonest && other.length)) free = other; }
    const due = free.filter(function (it) { return it.due <= S.n; });
    const use = due.length ? due : soonest ? free : [];
    if (!use.length) return null;
    let best = null, bestScore = -Infinity;
    use.forEach(function (it) {
      const score = (S.n - it.due) * 100 - it.step * 10 + rng();   // most overdue; then the lower step; then by chance
      if (score > bestScore) { bestScore = score; best = it; }
    });
    return best;
  }
  function newWordOk(S, course) {
    if (S.group) return false;
    if (lowCount(S) >= maxLowOf(S)) return false;
    return !!nextNewWord(S, course);
  }
  function wordIndex(course) {
    if (!course._byId) { course._byId = {}; (course.words || []).forEach(function (w, i) { course._byId[w.id] = i; }); }
    return course._byId;
  }
  function qaLevel(S) {
    let level = 1;
    const fr = friends(S);
    for (let l = 2; l < S.p.qaFriends.length; l++) if (fr >= S.p.qaFriends[l]) level = l;
    return level;
  }
  // The missing word of the question (at the open level) that lacks the fewest words; null when none is close
  function wantedForQa(S, course) {
    const idx = wordIndex(course), level = qaLevel(S);
    let best = null, bestMiss = 99;
    (course.questions || []).forEach(function (q) {
      if (q.lvl > level || S.qas[q.key]) return;
      const missA = q.aids.filter(function (id) { return !inPlay(S, id); });
      const haveQ = q.qids.filter(function (id) { return inPlay(S, id); }).length;
      const missQ = q.qids.filter(function (id) { return !inPlay(S, id); }).slice(0, Math.max(0, Math.ceil(S.p.qaShare * q.qids.length) - haveQ));
      const miss = missA.concat(missQ);
      if (!miss.length || miss.length >= bestMiss || !miss.every(function (id) { return idx[id] !== undefined; })) return;
      best = miss[0]; bestMiss = miss.length;
    });
    return best === null || bestMiss > 2 ? null : course.words[idx[best]];
  }
  function nextNewWord(S, course) {
    const ws = course.words || [];
    if (S.p.qaWordEvery > 0 && (S.newCount || 0) % S.p.qaWordEvery === S.p.qaWordEvery - 1) {
      const w = wantedForQa(S, course);
      if (w) return w;
    }
    S.newAt = S.newAt || 0;
    while (S.newAt < ws.length && S.words[ws[S.newAt].id]) S.newAt++;
    return S.newAt < ws.length ? ws[S.newAt] : null;
  }
  function bring(S, w, from, step) {
    S.words[w.id] = { at: S.n, from: from };
    (w.oneWay ? ['d2e'] : DIRS).forEach(function (d, i) {
      S.items[key(w.id, d)] = { id: w.id, dir: d, step: step, due: S.n + S.p.introNext + i, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 };
    });
  }
  function introCard(S, w) {
    S.newCount = (S.newCount || 0) + 1;
    bring(S, w, 'intro', 0);
    return { type: 'intro', id: w.id, step: 0, form: 'intro', key: w.id };
  }
  function anyWordCard(S, course, rng, mayNew, only) {
    const it = dueCard(S, rng, only, false, course);
    if (it) return wordCard(S, it, course);
    if (mayNew && newWordOk(S, course)) return introCard(S, nextNewWord(S, course));
    const soon = dueCard(S, rng, only, true, course);
    if (soon) return wordCard(S, soon, course);
    const w = nextNewWord(S, course);   // nothing in play at all: a new word whatever the limit
    return w && !S.group ? introCard(S, w) : { type: 'none' };
  }

  // ---- rounds of sentences and questions
  function roundOf(S, course, kind, rng) {
    const p = S.p, size = p.roundSize, strong = S.tier === 'strong', last = {};
    S.lastRound.forEach(function (k) { last[k] = true; });
    const store = kind === 'qa' ? S.qas : S.sents, need = kind === 'qa' ? p.qaNeed : p.sentNeed;
    const forms = kind === 'qa' ? p.qaForms : p.sentForms;
    let pool = [];
    if (kind === 'qa') {
      const level = qaLevel(S);
      const early = S.qaRounds < p.qaEarly;
      (course.questions || []).forEach(function (q) {
        if (q.lvl > level || last[q.key]) return;
        const sup = support(S, q.aids, need);
        const share = q.qids.length ? q.qids.filter(function (id) { return inPlay(S, id); }).length / q.qids.length : 1;
        if (early && q.lvl === 1 && !store[q.key]) { pool.push({ x: q, sup: Math.max(0, sup), early: true, share: share }); return; }
        if (sup < 0 || share < p.qaShare || (q.long && sup < 1)) return;
        pool.push({ x: q, sup: sup, share: share });
      });
    } else {
      (course.sentences || []).forEach(function (s) {
        if (last[s.key]) return;
        const sup = support(S, s.ids, need);
        if (sup < 0 || (s.long && sup < p.longFrom)) return;
        pool.push({ x: s, sup: sup, share: 1 });
      });
    }
    if (pool.length < size) return null;
    // due first (the most overdue, then the lower step), then new ones (the best supported first), then the soonest due
    const due = [], fresh = [], later = [];
    pool.forEach(function (c) {
      const rec = store[c.x.key];
      c.r = rng();
      if (!rec) fresh.push(c); else if (rec.due <= S.rounds) due.push(c); else later.push(c);
    });
    due.sort(function (a, b) { return (store[a.x.key].due - store[b.x.key].due) || (store[a.x.key].step - store[b.x.key].step) || (a.r - b.r); });
    fresh.sort(function (a, b) { return (b.share - a.share) || (b.sup - a.sup) || (a.r - b.r); });
    later.sort(function (a, b) { return (store[a.x.key].due - store[b.x.key].due) || (a.r - b.r); });
    const pick = due.slice(0, size - 1).concat(fresh).concat(due.slice(size - 1)).concat(later).slice(0, size);
    S.rounds++;
    if (kind === 'qa') S.qaRounds++;
    S.lastRound = pick.map(function (c) { return c.x.key; });
    const cards = pick.map(function (c) {
      let rec = store[c.x.key];
      if (!rec) {
        let start = c.x.long ? p.longFrom : 0;
        if (strong) start += p.strongStart;
        rec = store[c.x.key] = { step: Math.min(start, Math.max(0, c.sup)), due: S.rounds, n: 0 };
      }
      const step = Math.min(rec.step, Math.max(0, c.sup));
      return { type: kind === 'qa' ? 'question' : 'sentence', key: c.x.key, ids: (kind === 'qa' ? c.x.aids : c.x.ids).slice(), step: step, form: forms[step] };
    });
    cards.sort(function (a, b) { return a.step - b.step; });   // the easiest first
    return cards;
  }

  // ---- pictures
  function picFresh(S, f) { return S.seenPic[f] === undefined || S.n - S.seenPic[f] >= S.p.picGap; }
  function singleCard(S, course) {
    const sing = course.singles || {}, recent = recentSet(S);
    let best = null, bs = Infinity;
    Object.keys(S.words).forEach(function (id) {
      const f = sing[id];
      if (!f || !picFresh(S, f) || recent[id]) return;
      const s = meaningStep(S, id) * 1000 + (S.seenPic[f] === undefined ? -1 : S.seenPic[f]);   // a weak meaning first, then the longest unseen
      if (s < bs) { bs = s; best = { id: id, f: f }; }
    });
    if (!best) return null;
    S.seenPic[best.f] = S.n + 1;
    return { type: 'picture', id: best.id, ids: [best.id], f: best.f };
  }
  function sceneCard(S, course, rng) {
    let best = null, bn = 1;
    (course.scenes || []).forEach(function (sc) {
      if (!picFresh(S, sc.f)) return;
      const ids = sc.ids.filter(function (id) { return inPlay(S, id); });
      const score = ids.length + rng() * 0.5;
      if (ids.length >= 2 && score > bn) { bn = score; best = { f: sc.f, ids: ids.slice(0, 4) }; }
    });
    if (!best) return null;
    S.seenPic[best.f] = S.n + 1;
    return { type: 'scene', ids: best.ids, f: best.f };
  }
  function picCard(S, course, rng) {
    const scene = S.picTurn % 2 === 1;
    S.picTurn++;
    return (scene ? sceneCard(S, course, rng) || singleCard(S, course) : singleCard(S, course) || sceneCard(S, course, rng));
  }

  // ---- one slot of the beat
  function slotCard(S, course, slot, rng) {
    if (slot === 'N') return newWordOk(S, course) ? introCard(S, nextNewWord(S, course)) : anyWordCard(S, course, rng, false);
    if (slot === 'S') {
      const first = S.roundTurn === 'qa' ? 'sent' : 'qa', other = first === 'qa' ? 'sent' : 'qa';
      let cards = roundOf(S, course, first, rng), kind = first;
      if (!cards) { cards = roundOf(S, course, other, rng); kind = other; }
      if (cards) { S.roundTurn = kind; S.queue = cards.slice(1); return cards[0]; }
      return anyWordCard(S, course, rng, true);
    }
    if (slot === 'P') return picCard(S, course, rng) || anyWordCard(S, course, rng, true);
    if (slot === 'E') {
      const lagoon = S.easeTurn % 2 === 0;
      S.easeTurn++;
      if (lagoon) return { type: 'lagoon', why: 'ease' };
      const a = singleCard(S, course), b = a && singleCard(S, course), c = b && singleCard(S, course);
      if (c) { S.queue = [b, c]; return a; }
      [a, b].forEach(function (x) { if (x) delete S.seenPic[x.f]; });
      return { type: 'lagoon', why: 'ease' };
    }
    return anyWordCard(S, course, rng, true);
  }

  // ---- a group (or the warm-up): its words only, new ones introduced first, until every card reaches its step
  function groupCard(S, course, rng) {
    const g = S.group, mine = {};
    g.ids.forEach(function (id) { mine[id] = true; });
    g.asks = g.asks || {};
    // a card is let go for the round once it reached `done`, was asked groupLetGo times, or its word is resting
    const open = function (it) { return mine[it.id] && it.step < g.done && (g.asks[key(it.id, it.dir)] || 0) < S.p.groupLetGo && !parked(S, it.id); };
    const byId = {};
    (course.words || []).forEach(function (w) { byId[w.id] = w; });
    const fresh = g.ids.filter(function (id) { return !inPlay(S, id) && byId[id]; });
    if (fresh.length) { const c = introCard(S, byId[fresh[0]]); S.words[fresh[0]].from = 'group'; return c; }
    const done = g.ids.every(function (id) { return DIRS.every(function (d) { const it = S.items[key(id, d)]; return !it || !open(it); }); });
    if (done) {
      S.group = null;
      if (g.warm && S.p.lagoonAfterWarm) return { type: 'lagoon', why: 'warm-up' };
      return null;
    }
    const card = anyWordCard(S, course, rng, false, open);
    if (card.key) g.asks[card.key] = (g.asks[card.key] || 0) + 1;
    return card;
  }

  // The next card. rng: a random source (Math.random by default).
  function next(S, course, rng) {
    rng = rng || Math.random;
    if (S.queue.length) return serve(S, S.queue.shift());
    if (S.group) {
      const g = groupCard(S, course, rng);
      if (g) return serve(S, g);
    }
    if (S.at >= S.beat.length) {   // a beat is over: the next one, chosen by how the last answers went
      const ended = S.started;
      S.started = true;
      S.tier = tierOf(S);
      S.beat = S.p.beats[S.tier] || S.p.beats.normal;
      S.at = 0;
      if (ended) {
        S.beats++;
        if (S.p.lagoonEvery > 0 && S.beats % S.p.lagoonEvery === 0) return serve(S, { type: 'lagoon', why: 'beat' });
      }
    }
    const slot = S.beat[S.at++];
    const card = slotCard(S, course, slot, rng);
    card.slot = slot;
    return serve(S, card);
  }

  // ---------------------------------------------------------------- answers
  function up(S, it) { it.step = Math.min(S.p.gaps.length - 1, it.step + 1); it.due = S.n + S.p.gaps[it.step]; }
  function answerWord(S, it, result) {
    const p = S.p, ok = result === 'right', almost = result === 'almost';
    it.asks++;
    if (it.step >= p.tierFrom) S.hist.push(ok ? 1 : almost ? p.tierAlmost : 0);
    if (S.hist.length > p.tierLook * 2) S.hist = S.hist.slice(-p.tierLook);
    if (ok || (almost && it.step < p.almostUpBelow)) {
      it.right++; it.miss = 0; it.almost = 0;
      const jump = ok && it.wrong === 0 && it.step < 4 ? Math.max(1, p.cleanJump) : 1;   // never missed: the helped steps go faster
      it.step = Math.min(Math.max(it.step + 1, Math.min(4, it.step + jump)), p.gaps.length - 1);
      it.due = S.n + p.gaps[it.step];
      return;
    }
    if (almost) {
      it.miss = 0;
      it.almost++;
      if (it.almost >= p.almostPair) { it.almost = 0; it.right++; up(S, it); return; }
      it.due = S.n + Math.ceil(p.gaps[it.step] / 2);   // it stays, and comes back a little sooner
      return;
    }
    it.wrong++;
    it.almost = 0;
    it.miss++;
    it.step = Math.max(p.floor, Math.min(it.step - 1, p.missTop));
    it.due = S.n + p.missGap;
    if (it.miss >= p.parkMisses) { it.miss = 0; S.park[it.id] = S.n + p.parkCards; it.due = S.n + p.parkCards; }
  }
  function answerRound(S, card, result) {
    const p = S.p, store = card.type === 'question' ? S.qas : S.sents, rec = store[card.key];
    if (!rec) return;
    const need = card.type === 'question' ? p.qaNeed : p.sentNeed, sup = support(S, card.ids, need);
    rec.n++;
    if (result === 'right') { if (rec.step + 1 < need.length && sup >= rec.step + 1) rec.step++; }
    else if (result !== 'almost') rec.step = Math.max(0, rec.step - 1);
    rec.due = S.rounds + (result === 'right' || result === 'almost' ? p.roundGaps[rec.step] : 1);
  }
  // A card answered. card: what next() gave; result: 'right' | 'almost' | 'wrong' | 'skip' (a lagoon offer: 'played' or 'skip').
  function answer(S, card, result) {
    const p = S.p;
    if (!card) return;
    if (card.type === 'intro') {
      const known = result === 'right' || result === 'almost';
      DIRS.forEach(function (d, i) {
        const it = S.items[key(card.id, d)];
        if (!it) return;
        it.step = known ? p.knownAtSight[d] : 1;
        it.due = S.n + (known ? p.gaps[it.step] : p.introNext + i);
      });
      return;
    }
    if (card.type === 'word') { const it = S.items[card.key]; if (it) answerWord(S, it, result); return; }
    if (card.type === 'sentence' || card.type === 'question') { answerRound(S, card, result); return; }
    if (card.type === 'picture' || card.type === 'scene') {
      if (result !== 'right' && result !== 'almost') return;   // a wrong tap costs nothing
      (card.ids || []).forEach(function (id) {
        const it = S.items[key(id, 'd2e')];
        if (it && it.step >= 1 && it.step < p.picLift) it.step++;
      });
    }
  }

  // ---------------------------------------------------------------- the Lazy Lagoon
  // One round of swipes: own words at steps 1..lagoonTop (their meaning side) and new ones (not in play, with a picture).
  // Each { type: 'swipe', id, heard }: a step-1 word comes heard (the word only heard, the picture picked).
  function lagoonRound(S, course, rng, n) {
    rng = rng || Math.random;
    const p = S.p, size = n || p.lagoonSwipes, sing = course.singles || {}, lag = course.lagoon || sing;
    const own = Object.keys(S.words).filter(function (id) { const s = meaningStep(S, id); return s >= 1 && s <= p.lagoonTop && lag[id]; });
    const fresh = [];
    const ws = course.words || [];
    for (let i = S.newAt || 0, ahead = 0; i < ws.length && fresh.length < size && ahead < p.lagoonAhead; i++) {
      if (S.words[ws[i].id]) continue;
      ahead++;
      if (lag[ws[i].id]) fresh.push(ws[i].id);
    }
    const out = [];
    let nFresh = Math.min(Math.round(size * p.lagoonNewShare), Math.max(p.lagoonNewMin, maxLowOf(S) - lowCount(S)));
    if (!own.length) nFresh = size;
    const weights = own.map(function (id) { return 1 + (p.lagoonTop - meaningStep(S, id)); });   // the weaker, the more often
    let last = '', fi = 0;
    for (let k = 0; k < size; k++) {
      let id = null;
      const wantFresh = fresh.length && (k % Math.max(1, Math.round(size / Math.max(1, nFresh))) === 0 || !own.length) && fi < nFresh;
      if (wantFresh) id = fresh[fi++ % fresh.length];
      else if (own.length) {
        const tot = weights.reduce(function (a, b, i) { return a + (own[i] === last ? 0 : b); }, 0);
        let r = rng() * tot;
        for (let i = 0; i < own.length; i++) { if (own[i] === last) continue; r -= weights[i]; if (r < 0) { id = own[i]; break; } }
        if (!id) id = own[0];
      }
      if (!id) break;
      out.push({ type: 'swipe', id: id, heard: inPlay(S, id) && meaningStep(S, id) === 1 });
      last = id;
    }
    return out;
  }
  // One swipe: right on a new word brings it into play at step 1; right on a heard step-1 word: its meaning to step 2.
  // A wrong swipe changes nothing. course: to know a new word's sides (oneWay).
  function lagoonSwipe(S, course, card, ok) {
    if (!ok || !card) return;
    const id = card.id;
    if (!inPlay(S, id)) {
      const w = (course.words || []).filter(function (x) { return x.id === id; })[0] || { id: id };
      bring(S, w, 'lagoon', 1);
      return;
    }
    const it = S.items[key(id, 'd2e')];
    if (it && card.heard && it.step === 1) { it.step = 2; it.due = Math.max(it.due, S.n + S.p.gaps[2]); }
  }
  // The lagoon's grammar cards: only words at lagoonGrammarFrom or above
  function lagoonGrammarOk(S, ids) { return ids.every(function (id) { return wordStep(S, id) >= S.p.lagoonGrammarFrom; }); }

  // ---------------------------------------------------------------- groups
  // A group round (or the warm-up: done = warmDone): the next cards come from its words only, until each is at `done`.
  function startGroup(S, ids, done, warm) { S.group = { ids: ids.slice(), done: typeof done === 'number' ? done : S.p.groupDone, warm: !!warm, asks: {} }; }
  function groupProgress(S, ids, done) {
    let n = 0, t = 0;
    done = typeof done === 'number' ? done : S.p.groupDone;
    ids.forEach(function (id) { DIRS.forEach(function (d) { const it = S.items[key(id, d)]; if (it || !inPlay(S, id)) { t++; n += it ? Math.min(it.step, done) / done : 0; } }); });
    return t ? n / t : 0;
  }

  // ---------------------------------------------------------------- moving a saved game over
  // Today's confidence of one side (0..1, engine.js) to its step: below 12% the tiles, below 25% the half word (start,
  // then end), then typed: familiar below 50%, a friend below the mastered 85%, mastered from there. No card: 0 (new).
  function fromConfidence(conf) {
    if (typeof conf !== 'number' || !isFinite(conf)) return 0;
    if (conf < 0.12) return 1;
    if (conf < 0.18) return 2;
    if (conf < 0.25) return 3;
    if (conf < 0.5) return 4;
    if (conf < 0.85) return 5;
    return 6;
  }
  // A whole saved engine state (engine.js: introduced, shown, cards { 'id|dir': { c } }) to a ladder state. Each side
  // starts due at once, the weakest first; conf(card) gives what the card is worth now (fading), else its stored c.
  function migrate(engineState, conf, params) {
    const S = newState(params), es = engineState || {};
    (es.introduced || []).forEach(function (id) {
      if (!(es.shown && es.shown[id])) return;
      S.words[id] = { at: 0, from: 'saved' };
      DIRS.forEach(function (d) {
        const c = es.cards && es.cards[key(id, d)];
        if (!c) return;
        const step = Math.max(1, fromConfidence(conf ? conf(c) : c.c));
        S.items[key(id, d)] = { id: id, dir: d, step: step, due: step - S.p.gaps.length, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 };
      });
    });
    return S;
  }

  return {
    DEFAULTS: DEFAULTS, DIRS: DIRS, newState: newState, next: next, answer: answer, tierOf: tierOf, wordStep: wordStep, meaningStep: meaningStep,
    rank: rank, lowCount: lowCount, friends: friends, support: support, lagoonRound: lagoonRound, lagoonSwipe: lagoonSwipe,
    lagoonGrammarOk: lagoonGrammarOk, startGroup: startGroup, groupProgress: groupProgress, fromConfidence: fromConfidence, migrate: migrate
  };
});
