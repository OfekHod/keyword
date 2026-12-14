// KeyWord: the lazy list and the lazy vocabulary (the Lazy Lagoon bonus round). Pure logic, no DOM: it runs in Node tests too.
// The lazy list: 20 words with a picture, kept from one visit to the next. First the player's own words that are not
// recognised yet (seeing the word, knowing its meaning: the engine's d2e card below 50%); then new words at the player's
// level and above it (never below). A word leaves the list at 50%; a new one takes its place.
// The lazy vocabulary (lazy.conf): the list's new words live there, outside the main vocabulary (not met, in no card or stat).
// A new word has no confidence until its first swipe (right 45%, wrong 30%), then 5 points a swipe.
// At 50% such a word joins the main vocabulary, marked as coming from the lagoon; its first written card then sets its
// German side once (right 85%, almost 65%, wrong 50%).
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_LAZY = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SIZE = 30, LEAVE = 0.15, STEP = 0.05, MINE_MAX = 10, NEAR_EN = 0.34;   // the bank: 30 words, at most 10 of the player's own; a word leaves (joins) at 15%
  const NEW_RIGHT = 0.1, NEW_WRONG = 0;   // a new word's first swipe: right 10%, wrong 0% (no confidence before it)
  const FIRST = { correct: 0.85, almost: 0.4, wrong: 0.1 };   // the first regular card each way of a word that joined: set once
  const LEVELS = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };

  // The saved store, cleaned (an old save has none): list, lazy confidences, when each was last swiped,
  // the words that joined from here (from) and still owe their first written card (first), the bonus card's count.
  function clean(x) {
    const obj = function (o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };
    x = obj(x);
    const conf = {};
    Object.keys(obj(x.conf)).forEach(function (id) { const v = +x.conf[id]; if (isFinite(v)) conf[id] = Math.min(1, Math.max(0, v)); });
    return {
      list: Array.isArray(x.list) ? x.list.filter(function (id) { return typeof id === 'string'; }) : [],
      conf: conf, seen: obj(x.seen), from: obj(x.from), first: obj(x.first), firstR: obj(x.firstR), lv: typeof x.lv === 'string' ? x.lv : '',
      n: +x.n || 0,                      // swipes ever (the clock of seen)
      bn: +x.bn || 0,                    // regular cards answered since the last bonus card
      due: x.due >= 1 ? +x.due : 10,     // cards until the next one (the first time: 10)
      rounds: +x.rounds || 0
    };
  }

  function levelOf(w) { const l = LEVELS[w.lvl]; return typeof l === 'number' ? l : 0; }
  // Does this course have real levels (A1, A2 … with many words each)?
  function hasLevels(words) {
    const n = {};
    words.forEach(function (w) { if (w.lvl) n[w.lvl] = (n[w.lvl] || 0) + 1; });
    return Object.keys(n).filter(function (k) { return n[k] >= 20; }).length >= 2;
  }

  // In the main vocabulary: introduced and met.
  function isMain(state, id) { return state.introduced.indexOf(id) >= 0 && !!(state.shown && state.shown[id]); }
  // How well a word is recognised now (0..1): the engine's d2e card for a word of the main vocabulary, else its lazy
  // confidence; a new word never swiped yet has none (null).
  function confOf(E, state, lazy, id, params) {
    if (state.introduced.indexOf(id) >= 0) { const c = E.card(state, id, 'd2e'); return c ? E.conf(c, params) : 0; }
    return typeof lazy.conf[id] === 'number' ? lazy.conf[id] : null;
  }

  // The list brought up to date. o: { E, params, words, picOf(id) → picture key or '' (only words with one picture),
  // ok(word) → may be used (not ignored, not a function word), level: the player's level index (courses with real levels),
  // skill: E.skillOf, rng }. Words that left (50% or more, or no longer usable) go; the free places are filled.
  // A word of the lazy vocabulary joins the main one: its meaning side at what it reached, its German side owed its first card
  function join(E, state, lazy, id, after, params) {
    E.adopt(state, id, after, false);
    const g = E.card(state, id, 'e2d');
    if (g) g.c = params.initialConfidence;
    delete lazy.conf[id];
    lazy.from[id] = true;
    lazy.first[id] = true;
    lazy.firstR[id] = true;
  }
  function build(state, lazy, o) {
    const E = o.E, P = o.params, rng = o.rng || Math.random, byId = {}, intro = {};
    // a lazy word already past the line (a save from when the line was higher): it joins now
    Object.keys(lazy.conf).forEach(function (id) { if (state.introduced.indexOf(id) < 0 && lazy.conf[id] >= LEAVE - 1e-9) join(E, state, lazy, id, lazy.conf[id], P); });
    o.words.forEach(function (w) { byId[w.id] = w; });
    state.introduced.forEach(function (id) { intro[id] = true; });
    // a word in play but not met yet waits for its first card: not here
    const usable = function (id) { const w = byId[id]; return !!w && o.ok(w) && !!o.picOf(id) && !(intro[id] && !(state.shown && state.shown[id])); };
    const pics = {}, inList = {};
    // the level changed (a new start, another level): the new words not swiped yet go, the bank fills again for the level
    const lvKey = hasLevels(o.words) ? 'L' + (typeof o.level === 'number' ? o.level : 0) : 'S' + Math.floor(typeof o.skill === 'number' ? o.skill : 1);
    if (lazy.lv !== lvKey) {
      lazy.list = lazy.list.filter(function (id) { return intro[id] || id in lazy.conf; });
      lazy.lv = lvKey;
    }
    lazy.list = lazy.list.filter(function (id) {
      const p = o.picOf(id);
      if (inList[id] || !usable(id) || confOf(E, state, lazy, id, P) >= LEAVE || pics[p]) return false;
      inList[id] = pics[p] = true;
      return true;
    });
    // a word of the lazy vocabulary that came into the main game meanwhile: the main game's card is what counts now
    Object.keys(lazy.conf).forEach(function (id) { if (intro[id]) delete lazy.conf[id]; });
    const add = function (ids) {
      ids.forEach(function (id) {
        if (lazy.list.length >= SIZE || inList[id] || !usable(id)) return;
        const p = o.picOf(id);
        if (pics[p] || confOf(E, state, lazy, id, P) >= LEAVE) return;
        inList[id] = pics[p] = true;
        lazy.list.push(id);
      });
    };
    const mix = function (ids) { return ids.map(function (id) { return [rng(), id]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); };
    // 1. the player's own words not recognised yet, the weakest first
    const mine = state.introduced.filter(function (id) { return isMain(state, id); });
    const own = lazy.list.filter(function (id) { return isMain(state, id); }).length;
    add(mine.map(function (id) { return { id: id, v: confOf(E, state, lazy, id, P) }; }).sort(function (a, b) { return a.v - b.v; }).map(function (x) { return x.id; }).slice(0, Math.max(0, MINE_MAX - own)));
    // 2. words of the lazy vocabulary already on their way (they had left the list some other way)
    add(Object.keys(lazy.conf).sort(function (a, b) { return lazy.conf[a] - lazy.conf[b]; }));
    // 3. new words: the player's level first, then the next one up; never below
    if (lazy.list.length < SIZE) {
      const leveled = hasLevels(o.words), skill = typeof o.skill === 'number' ? o.skill : 1;
      const lv = leveled ? (typeof o.level === 'number' ? o.level : 0) : 0, floor = Math.floor(skill);
      const fresh = o.words.filter(function (w) {
        if (intro[w.id] || !o.picOf(w.id)) return false;
        return leveled ? levelOf(w) >= lv : E.difficulty(w) >= floor;
      });
      // a word spelled almost like its English meaning (Training, Interview, Gitarre) teaches little: it waits at the end
      const nearEn = function (w) {
        const de = String(w.de || w.id || '').toLowerCase().replace(/^(der|die|das)\s+/, '');
        return (w.en || []).some(function (m) {
          const en = E.normEn(m).replace(/^to /, '');
          return en && E.align(de, en).cost / Math.max(de.length, en.length) <= NEAR_EN;
        });
      };
      // by level: the player's level first, then the next one; within a level at random (not the easiest first)
      const key = function (w) {
        const far = nearEn(w) ? 5 : 0;
        if (leveled) return (levelOf(w) - lv) * 10 + far;
        return Math.max(0, E.difficulty(w) - floor) * 0.5 + far;
      };
      const ranked = mix(fresh.map(function (w) { return w.id; })).map(function (id) { return { id: id, k: key(byId[id]) }; });
      ranked.sort(function (a, b) { return a.k - b.k; });   // a stable sort: the same key stays shuffled
      add(ranked.map(function (x) { return x.id; }));
    }
    return lazy.list;
  }

  // A round (one minute in the game: as many swipes as fit) from the 20 words, each one drawn at random by weight, like the regular cards are:
  // - a word the player recognises less weighs more: (1 - conf / 50%)^2 + WEIGHT_FLOOR (a missed word, lower, comes back sooner)
  // - a new word (never swiped) has no confidence yet: the new words share NEW_SHARE between them (each at most NEW_MAX),
  //   so they come in spread over the round, between the repeats, not all at the start
  // - seen a moment ago: RECENT[age] (age 1 = the last word: never twice in a row; age 2 nearly never; from 3 on back to normal)
  // - each time asked this round already: × REPEAT_DAMP, so no word takes over the round
  // A word that reached 50% this round is out.
  const KNOWN_BASE = 0.1;   // a spelling card's weight: (0.1 + confidence) x recency x repeats
  const WEIGHT_FLOOR = 0.2, NEW_SHARE = 1.0, NEW_MAX = 0.35, RECENT = [1, 0, 0.06, 0.55, 0.9], REPEAT_DAMP = 0.7;
  function recencyOf(round, id) {
    const age = round.at[id] === undefined ? 99 : round.n - round.at[id];
    return (age < RECENT.length ? RECENT[age] : 1) * Math.pow(REPEAT_DAMP, round.asked[id] || 0);
  }
  function newRound() { return { asked: {}, at: {}, seq: [], last: '', n: 0, start: {}, left: {}, joined: [], friends: [] }; }
  function weights(E, state, lazy, round, params) {
    const ids = lazy.list.filter(function (id) { return !round.left[id]; });
    const fresh = ids.filter(function (id) { return confOf(E, state, lazy, id, params) === null; });
    const each = fresh.length ? Math.min(NEW_MAX, NEW_SHARE / fresh.length) : 0;
    return ids.map(function (id) {
      const v = confOf(E, state, lazy, id, params), age = round.at[id] === undefined ? 99 : round.n - round.at[id];
      let w = v === null ? each : Math.pow(Math.max(0, 1 - v / LEAVE), 2) + WEIGHT_FLOOR;
      w *= age < RECENT.length ? RECENT[age] : 1;
      w *= Math.pow(REPEAT_DAMP, round.asked[id] || 0);
      if (id === round.last && ids.length > 1) w = 0;   // the one hard rule: never the same word twice in a row
      return { id: id, w: w };
    });
  }
  // prefer: { known: true, ok(id) } for a spelling card: one of the 3 best-known words (that ok() allows), when there is one
  function next(E, state, lazy, round, params, rng, prefer) {
    const ws = weights(E, state, lazy, round, params);
    if (!ws.length) return null;
    let total = ws.reduce(function (a, x) { return a + x.w; }, 0), id = ws[0].id;
    // A spelling card: the same weighted pick among the words already met (recency and repeats count as always),
    // with a better-known word weighted higher. No fixed top few, so a long combo keeps moving through the words.
    const known = prefer && prefer.known ? ws.filter(function (x) { return x.w > 0 && x.id !== round.last && (!prefer.ok || prefer.ok(x.id)); })
      .map(function (x) { const v = confOf(E, state, lazy, x.id, params); return { id: x.id, w: v === null ? 0 : recencyOf(round, x.id) * (KNOWN_BASE + v) }; })
      .filter(function (x) { return x.w > 0; }) : [];
    if (known.length) {
      let r = (rng || Math.random)() * known.reduce(function (a, x) { return a + x.w; }, 0);
      for (let k = 0; k < known.length; k++) { id = known[k].id; r -= known[k].w; if (r < 0) break; }
    }
    else if (total <= 0) { const other = ws.filter(function (x) { return x.id !== round.last; }); id = (other[0] || ws[0]).id; }
    else {
      let r = (rng || Math.random)() * total;
      for (let k = 0; k < ws.length; k++) { if (ws[k].w <= 0) continue; id = ws[k].id; r -= ws[k].w; if (r < 0) break; }
    }
    round.asked[id] = (round.asked[id] || 0) + 1;
    round.at[id] = round.n;
    round.seq.push(id);
    round.last = id;
    round.n++;
    if (!(id in round.start)) round.start[id] = confOf(E, state, lazy, id, params);
    return id;
  }

  // One swipe: right +5%, wrong -5%, on the recognition side only. At 50%: the word leaves the list, and a word of the
  // lazy vocabulary joins the main one (its German side starts low; its first written card sets it).
  function swipe(E, state, lazy, round, id, ok, params) {
    const d = ok ? STEP : -STEP;
    let before, after, joined = false;
    lazy.n++;
    lazy.seen[id] = lazy.n;
    if (state.introduced.indexOf(id) >= 0) {
      const r = E.nudge(state, id, 'd2e', d, params);
      if (!r) return null;
      before = r.before; after = r.after;
    } else {
      before = confOf(E, state, lazy, id, params);
      after = before === null ? (ok ? NEW_RIGHT : NEW_WRONG) : Math.min(1, Math.max(0, Math.round((before + d) * 1000) / 1000));
      lazy.conf[id] = after;
      if (after >= LEAVE - 1e-9) { join(E, state, lazy, id, after, params); joined = true; }
    }
    const left = after >= LEAVE - 1e-9;
    if (left) {
      lazy.list = lazy.list.filter(function (x) { return x !== id; });
      if (round) { round.left[id] = true; if (round.friends.indexOf(id) < 0) round.friends.push(id); if (joined) round.joined.push(id); }
    }
    return { before: before, after: after, left: left, joined: joined };
  }

  // The end of a round: the new friends (reached 50%) and the words that went up without getting there.
  function summary(E, state, lazy, round, params) {
    const rising = Object.keys(round.start).filter(function (id) {
      const was = round.start[id], now = confOf(E, state, lazy, id, params);
      if (round.friends.indexOf(id) >= 0 || now === null) return false;
      return was === null ? now >= NEW_RIGHT - 1e-9 : now > was + 1e-9;   // a new word: known at its first swipe
    });
    return { friends: round.friends.slice(), rising: rising };
  }

  // The first regular card each way (e2d: writing the German, d2e: its meaning) of a word that came from the lagoon:
  // set once by its first answer.
  // grade: 'correct' | 'almost' | 'wrong'. Returns the new confidence, or null when nothing is owed.
  function first(E, state, lazy, id, dir, grade, params) {
    const owed = dir === 'e2d' ? lazy.first : dir === 'd2e' ? lazy.firstR : null;
    if (!owed || !owed[id]) return null;
    delete owed[id];
    const v = FIRST[grade] || FIRST.wrong;
    const r = E.nudge(state, id, dir, 0, params, v);
    return r ? r.after : null;
  }

  // The two-word cards (a combo of 5): the right word and ANOTHER REAL WORD of the course, never a made-up spelling.
  // Only a GOOD other word is used:
  // - a look-alike: truly close (Lied/Leid, schon/schön): at most LOOK_MAX edits (two letters next to each other swapped
  //   count as one), lengths at most LOOK_LEN apart, edits / length at most LOOK_SHARE; words shorter than LOOK_MIN are skipped.
  //   The closest ones, of the same kind when there are any.
  // - a word of the same topic and the same kind (a noun with a noun, a verb with a verb), with another meaning. A broad, mixed
  //   topic (describing words, question words, phrases ...) is weak: used only when there is no good look-alike.
  // Both good: half the time each; one good: that one; none: the card keeps one word. Never a word with one of its meanings
  // (nor a related one: Einladung / einladen).
  const LOOK_MAX = 2, LOOK_LEN = 2, LOOK_SHARE = 0.26, LOOK_MIN = 3;
  const BROAD = /describ|question|linking|little words|function|pronoun|phrases|ideas|opinion|^more |^verbs$|everyday verbs|action verbs|modal|^adjectives|adverbs|prepositions|conjunctions|quantities|character|feelings|qualities|doing things|being|thinking|talking|who & how|when & how|everyday actions|general|society|culture|personal details|want, may/i;
  function broadTopic(t) { return !t || BROAD.test(String(t).replace(/^A2 · /, '')); }
  // kindOf: 'noun' | 'verb' | '' (anything else)
  function kindOf(w) {
    if (w.art) return 'noun';
    return /^to /i.test(String((w.en || [])[0] || '')) || (w.ml === 'de' && /^to /i.test(w.de)) ? 'verb' : '';
  }
  function meanings(E, w) { return (w.en || []).map(w.ml === 'de' ? E.normDe : E.normEn).filter(Boolean); }
  function bare(w) { return String(w.de).toLowerCase().replace(/^(der|die|das|the|a|an|to|el|la|los|las|un|una|ο|η|το|οι|τα) /, ''); }
  // Edits between two words (a letter changed, added or left out; two neighbours swapped counts once)
  function edits(a, b) {
    a = Array.from(a); b = Array.from(b);
    const n = a.length, m = b.length, d = [];
    for (let i = 0; i <= n; i++) { d.push([i]); for (let j = 1; j <= m; j++) d[i].push(i ? 0 : j); }
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[n][m];
  }
  // How close a look-alike is (its edits), or -1 when it is not close enough
  function lookDist(a, b) {
    const la = Array.from(a).length, lb = Array.from(b).length;
    if (Math.min(la, lb) < LOOK_MIN || Math.abs(la - lb) > LOOK_LEN) return -1;
    const e = edits(a, b);
    return e >= 1 && e <= LOOK_MAX && e / Math.max(la, lb) <= LOOK_SHARE ? e : -1;
  }
  // The good candidates for word w among words (the whole course): { look: [words], topic: [words], broad: true when the
  // topic is a weak one }
  function decoys(E, w, words) {
    const out = { look: [], topic: [], broad: broadTopic(w && w.topic) };
    if (!w || w.fn) return out;
    const mine = meanings(E, w), me = bare(w), kind = kindOf(w);
    // the roots of its meanings (the first 5 letters of each longer English word): invitation / to invite share "invit",
    // so die Einladung is never the other word of einladen (the picture would fit both)
    const roots = function (ms) { const o = []; ms.forEach(function (m) { m.split(' ').forEach(function (t) { if (t.length >= 5) o.push(t.slice(0, 5)); }); }); return o; };
    const myRoots = roots(mine);
    const fit = function (x) {   // a real other word, with none of w's meanings, nor a meaning of the same root
      if (!x || x === w || x.fn || bare(x) === me) return false;
      const ms = meanings(E, x);
      return !ms.some(function (m) { return mine.indexOf(m) >= 0; }) && !roots(ms).some(function (r) { return myRoots.indexOf(r) >= 0; });
    };
    let best = LOOK_MAX + 1, near = [];
    words.forEach(function (x) {
      if (!x || x.fn) return;
      const e = lookDist(me, bare(x));
      if (e < 0 || e > best || !fit(x)) return;
      if (e < best) { best = e; near = []; }
      near.push(x);
    });
    const nearKind = near.filter(function (x) { return kindOf(x) === kind; });
    out.look = nearKind.length ? nearKind : near;
    if (w.topic) out.topic = words.filter(function (x) { return x && x.topic === w.topic && kindOf(x) === kind && fit(x); });
    return out;
  }
  // The other word of one card: { w, kind: 'look' | 'topic' } or null (then the card has one word, as usual).
  // c: the candidates from decoys()
  function decoy(c, rng) {
    rng = rng || Math.random;
    if (!c) return null;
    const look = c.look.length > 0, topic = c.topic.length > 0 && !(c.broad && look);
    if (!look && !topic) return null;
    const kind = look && topic ? (rng() < 0.5 ? 'look' : 'topic') : look ? 'look' : 'topic';
    const list = c[kind];
    return { w: list[Math.floor(rng() * list.length)], kind: kind };
  }

  // The bonus card: due after 10 regular cards the first time, then after 10 to 30.
  function counted(lazy) { lazy.bn++; }
  function due(lazy) { return lazy.bn >= lazy.due; }
  function taken(lazy, rng) { lazy.bn = 0; lazy.due = 10 + Math.floor((rng || Math.random)() * 21); }

  return { SIZE: SIZE, MINE_MAX: MINE_MAX, LEAVE: LEAVE, STEP: STEP, NEW_RIGHT: NEW_RIGHT, NEW_WRONG: NEW_WRONG, FIRST: FIRST,
    WEIGHT_FLOOR: WEIGHT_FLOOR, NEW_SHARE: NEW_SHARE, NEW_MAX: NEW_MAX, RECENT: RECENT, REPEAT_DAMP: REPEAT_DAMP, weights: weights,
    clean: clean, build: build, confOf: confOf, hasLevels: hasLevels, newRound: newRound, next: next, swipe: swipe, summary: summary, first: first,
    counted: counted, due: due, taken: taken, kindOf: kindOf, decoys: decoys, decoy: decoy, edits: edits, broadTopic: broadTopic,
    LOOK_MAX: LOOK_MAX, LOOK_LEN: LOOK_LEN, LOOK_SHARE: LOOK_SHARE, LOOK_MIN: LOOK_MIN };
});
