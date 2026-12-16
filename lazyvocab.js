// KeyWord: the lagoon vocabulary (the Lazy Lagoon). Pure logic, no DOM: it runs in Node tests too.
// The lagoon has its own words and its OWN confidence per word (one card each: seeing the word, knowing its meaning),
// kept in an engine state of its own (lazy.lagoon) and run by the same engine rules as the regular cards: a right swipe
// closes 35% of the gap, a wrong one halves it, and it fades over the days (slower after a right answer after a break,
// faster after a miss). No quick-answer half gain, no rest before mastering, no bursts. Lagoon swipes never touch the
// regular cards, and regular answers never touch the lagoon.
// Words come in and stay for good (a strong word just comes rarely):
// - new words (not in the main vocabulary): the player's level and up, at random within a level, English-like words last;
// - the player's own words whose meaning side (the regular d2e card, as it is now) is below familiarAt (a stranger).
// A word's first swipe ever: right 30%, wrong 0%. At 85% (not checked yet) its next card is a WORD CHECK: the word and
// two English meanings. Right: a lagoon-only word joins the main vocabulary (its first regular card each way sets that
// side once: right 85%, almost 40%, wrong 10%). Wrong: x0.75, and it climbs again.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_LAZY = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const FIRST_RIGHT = 0.3, FIRST_WRONG = 0;   // a word's first swipe ever: right 30%, wrong 0%
  const CHECK_AT = 0.85, CHECK_MISS = 0.75;   // a word check at 85%; a missed check keeps 75% of the confidence
  const WEAK_AT = 0.5, NEW_WHEN = 8;          // new words come in while fewer than 8 lagoon-only words are below 50%
  const MIN_SIZE = 12;                         // and while the lagoon has fewer than 12 words to play
  const SPACE = 6;                             // at least 6 other cards between two cards of one word (when the pool allows)
  const JOINED_MAX = 0.25;                     // words of the main vocabulary: at most a quarter of a round's cards
  const NEAR_EN = 0.34;                        // a word this close to its English meaning (edits / length) comes last
  const FIRST = { correct: 0.85, almost: 0.4, wrong: 0.1 };   // the first regular card each way of a word that joined: set once
  // its first English → German card is a letter tiles card (tilesPlan): no slip 60%, one or two 40%, three or more (or skipped) 10%
  const FIRST_TILES = { correct: 0.6, almost: 0.4, wrong: 0.1 };
  // a word of more than PARTS_FROM letters (the article not counted) is tiled in word parts (partsOf), not letters;
  // more than PARTS_MAX parts: the first parts are written, PARTS_MAX tiles are left
  const PARTS_FROM = 3, PARTS_MAX = 7;   // letters for words of up to 3 letters, parts from 4
  // the pick: weight (1 - confidence)^2 + WEIGHT_FLOOR; a word due for its check CHECK_W; the new (never swiped) words share
  // NEW_SHARE (each at most NEW_MAX); each time asked this round x REPEAT_DAMP
  const WEIGHT_FLOOR = 0.05, CHECK_W = 0.8, NEW_SHARE = 1.5, NEW_MAX = 0.6, REPEAT_DAMP = 0.8, KNOWN_BASE = 0.1;
  const LEVELS = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4, C2: 5 };

  // the lagoon's engine rules: the regular ones without the quick-answer half gain, the rest before mastering, bursts,
  // freezes and the faster relearning of a faded word
  let lpBase = null, lp = null;
  function lagoonParams(params) {
    if (lpBase !== params) { lpBase = params; lp = Object.assign({}, params, { quickWindow: 0, masterGap: 0, burstCount: 0, freezeCards: 0, rustyBoost: 1 }); }
    return lp;
  }
  function emptyLagoon() { return { v: 1, q: 0, introduced: [], shown: {}, cards: {}, recent: [], group: null, lastTopic: '', proof: {}, ever: {} }; }
  function lcard(L, id) { return L.cards[id + '|d2e']; }   // a word's lagoon card (one per word: its meaning)
  function newCard(c, t) { return { c: c, last: 0, right: 0, wrong: 0, t: t }; }

  // The saved store, cleaned. A save from before the lagoon had its own confidences (no lagoon): its words become lagoon
  // words — the list and the lazy confidences (doubled; 0: not swiped yet), the words that joined from it at 85%, checked.
  function clean(x, now) {
    const obj = function (o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };
    x = obj(x);
    now = now || Date.now();
    let lagoon = obj(x.lagoon), checked = obj(x.checked);
    if (!Array.isArray(lagoon.introduced) || !lagoon.cards) {
      const old = obj(x.conf), from = obj(x.from), ids = [];
      lagoon = emptyLagoon(); checked = {};
      const put = function (id) { if (typeof id === 'string' && ids.indexOf(id) < 0) ids.push(id); };
      Object.keys(from).forEach(put);
      Object.keys(old).forEach(put);
      (Array.isArray(x.list) ? x.list : []).forEach(put);
      ids.forEach(function (id) {
        lagoon.introduced.push(id);
        const v = from[id] ? CHECK_AT : Math.min(1, Math.max(0, (+old[id] || 0) * 2));
        if (from[id]) checked[id] = true;
        if (v > 0) lagoon.cards[id + '|d2e'] = newCard(v, now);
      });
    } else {
      const base = emptyLagoon();
      Object.keys(base).forEach(function (k) { if (lagoon[k] === undefined) lagoon[k] = base[k]; });
      lagoon.introduced = lagoon.introduced.filter(function (id) { return typeof id === 'string'; });
    }
    // the grammar cards' own items and confidences (lazygram.js), an engine state of their own; an older save: a new one
    let gram = obj(x.gram);
    if (!gram.cards || typeof gram.cards !== 'object' || Array.isArray(gram.cards)) gram = emptyLagoon();
    else {
      const base = emptyLagoon();
      Object.keys(base).forEach(function (k) { if (gram[k] === undefined) gram[k] = base[k]; });
      if (!Array.isArray(gram.introduced)) gram.introduced = [];
    }
    return {
      lagoon: lagoon, checked: checked, gram: gram,
      list: Array.isArray(x.list) ? x.list.filter(function (id) { return typeof id === 'string'; }) : [],   // the words to play now (build)
      seen: obj(x.seen), from: obj(x.from), first: obj(x.first), firstR: obj(x.firstR), tileTries: obj(x.tileTries), lv: typeof x.lv === 'string' ? x.lv : '',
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
  function inLagoon(lazy, id) { return lazy.lagoon.introduced.indexOf(id) >= 0; }
  // A word's lagoon confidence now (0..1, faded), or null before its first swipe
  function confOf(E, state, lazy, id, params) {
    const c = lcard(lazy.lagoon, id);
    return c ? E.conf(c, lagoonParams(params)) : null;
  }
  // Due for its word check: 85% or more, not checked yet
  function checkDue(E, lazy, id, params) {
    const v = confOf(E, null, lazy, id, params);
    return v !== null && v >= CHECK_AT - 1e-9 && !lazy.checked[id];
  }
  // A regular word whose meaning side is a stranger now: its d2e card (faded, as the engine has it now) below familiarAt.
  // Only that side counts: a word weak in writing the German but known by its meaning is not one.
  function stranger(E, state, id, params) {
    const c = state.cards[id + '|d2e'];
    return !!c && E.conf(c, params) < params.familiarAt;
  }

  // The new words in the order they come in (the player's level first, at random within a level, English-like last),
  // worked out once per course and level
  let rankFor = null, rankKey = '', ranked = [];
  function freshOrder(E, o, lvKey, rng) {
    if (rankFor === o.words && rankKey === lvKey) return ranked;
    rankFor = o.words; rankKey = lvKey;
    const leveled = hasLevels(o.words), skill = typeof o.skill === 'number' ? o.skill : 1;
    const lv = leveled ? (typeof o.level === 'number' ? o.level : 0) : 0, floor = Math.floor(skill);
    const fresh = o.words.filter(function (w) { return !!o.picOf(w.id) && (leveled ? levelOf(w) >= lv : E.difficulty(w) >= floor); });
    // a word spelled almost like its English meaning (Training, Interview, Gitarre) teaches little: it waits at the end
    const nearEn = function (w) {
      const de = String(w.de || w.id || '').toLowerCase().replace(/^(der|die|das)\s+/, '');
      return (w.en || []).some(function (m) {
        const en = E.normEn(m).replace(/^to /, '');
        return en && E.align(de, en).cost / Math.max(de.length, en.length) <= NEAR_EN;
      });
    };
    const key = function (w) {
      const far = nearEn(w) ? 5 : 0;
      if (leveled) return (levelOf(w) - lv) * 10 + far;
      return Math.max(0, E.difficulty(w) - floor) * 0.5 + far;
    };
    ranked = fresh.map(function (w) { return { id: w.id, r: rng(), k: key(w) }; })
      .sort(function (a, b) { return a.k - b.k || a.r - b.r; }).map(function (x) { return x.id; });
    return ranked;
  }

  // The lagoon brought up to date; returns the words to play now (lazy.list). o: { E, params, words, picOf(id) → picture
  // key or '' (only words with a lagoon picture), ok(word) → may be used, level: the player's level index (courses with
  // real levels), skill: E.skillOf, rng }.
  function build(state, lazy, o) {
    const E = o.E, P = o.params, rng = o.rng || Math.random, byId = {}, intro = {}, L = lazy.lagoon;
    o.words.forEach(function (w) { byId[w.id] = w; });
    state.introduced.forEach(function (id) { intro[id] = true; });
    const main = function (id) { return intro[id] && !!(state.shown && state.shown[id]); };
    // a word in play but not met yet waits for its first regular card: not now
    const usable = function (id) { const w = byId[id]; return !!w && o.ok(w) && !!o.picOf(id) && !(intro[id] && !main(id)); };
    // the level changed (a new start, another level): the new words not swiped yet go, new ones come for the level
    const lvKey = hasLevels(o.words) ? 'L' + (typeof o.level === 'number' ? o.level : 0) : 'S' + Math.floor(typeof o.skill === 'number' ? o.skill : 1);
    if (lazy.lv !== lvKey) {
      L.introduced = L.introduced.filter(function (id) { return main(id) || !!lcard(L, id); });
      lazy.lv = lvKey;
    }
    const has = {}, pics = {};
    L.introduced.forEach(function (id) { has[id] = true; const p = o.picOf(id); if (p) pics[p] = true; });
    const add = function (id) { L.introduced.push(id); has[id] = true; const p = o.picOf(id); if (p) pics[p] = true; };
    // the player's own words that are strangers by their meaning: in for good
    state.introduced.forEach(function (id) { if (!has[id] && main(id) && usable(id) && stranger(E, state, id, P)) add(id); });
    // new words while few lagoon-only words are weak (or the lagoon is small)
    const pool = function () { return L.introduced.filter(usable); };
    const weak = function () {
      return L.introduced.filter(function (id) { if (main(id) || !usable(id)) return false; const v = confOf(E, state, lazy, id, P); return v === null || v < WEAK_AT; }).length;
    };
    let need = Math.max(NEW_WHEN - weak(), MIN_SIZE - pool().length);
    if (need > 0) {
      const order = freshOrder(E, o, lvKey, rng);
      for (let k = 0; k < order.length && need > 0; k++) {
        const id = order[k], p = o.picOf(id);
        if (has[id] || intro[id] || !usable(id) || !p || pics[p]) continue;   // two words of one picture: one of them
        add(id);
        need--;
      }
    }
    lazy.list = pool();
    return lazy.list;
  }

  // One card of a round (one minute in the game: as many swipes as fit), drawn at random by weight among the lagoon's words:
  // - a weaker word weighs more: (1 - confidence)^2 + WEIGHT_FLOOR, so a faded word comes back and a strong one is rare;
  //   a word due for its check weighs CHECK_W; the new words share NEW_SHARE between them (spread over the round)
  // - at least SPACE other cards between two cards of one word, and words of the main vocabulary at most JOINED_MAX of the
  //   round's cards (both relaxed only when nothing else is left)
  function newRound() { return { asked: {}, at: {}, seq: [], last: '', n: 0, main: 0, start: {}, checks: {}, friends: [], joined: [] }; }
  function weights(E, state, lazy, round, params) {
    const ids = lazy.list;
    const fresh = ids.filter(function (id) { return confOf(E, state, lazy, id, params) === null; });
    const each = fresh.length ? Math.min(NEW_MAX, NEW_SHARE / fresh.length) : 0;
    return ids.map(function (id) {
      const v = confOf(E, state, lazy, id, params), due = checkDue(E, lazy, id, params);
      let w = v === null ? each : due ? CHECK_W : Math.pow(Math.max(0, 1 - v), 2) + WEIGHT_FLOOR;
      w *= Math.pow(REPEAT_DAMP, round.asked[id] || 0);
      const age = round.at[id] === undefined ? 1e9 : round.n - round.at[id];
      return { id: id, w: w, v: v, due: due, age: age, main: isMain(state, id) };
    });
  }
  // prefer: { known: true, ok(id) } for a two-word card: a word already swiped (that ok() allows), a better-known one weighted higher
  function next(E, state, lazy, round, params, rng, prefer) {
    rng = rng || Math.random;
    const ws = weights(E, state, lazy, round, params);
    if (!ws.length) return null;
    const capOk = (round.main + 1) <= JOINED_MAX * (round.n + 1) + 1e-9;
    let cands = ws.filter(function (x) { return x.age > SPACE && (capOk || !x.main); });
    if (!cands.length) cands = ws.filter(function (x) { return x.age > SPACE; });
    if (!cands.length) {   // a small lagoon: the word seen longest ago
      const far = Math.max.apply(null, ws.map(function (x) { return x.age; }));
      cands = ws.filter(function (x) { return x.age === far; });
    }
    const draw = function (list, wf) {
      const total = list.reduce(function (a, x) { return a + wf(x); }, 0);
      if (total <= 0) return list[0].id;
      let r = rng() * total, id = list[0].id;
      for (let k = 0; k < list.length; k++) { const w = wf(list[k]); if (w <= 0) continue; id = list[k].id; r -= w; if (r < 0) break; }
      return id;
    };
    const known = prefer && prefer.known ? cands.filter(function (x) { return x.v !== null && !x.due && (!prefer.ok || prefer.ok(x.id)); }) : [];
    const id = known.length ? draw(known, function (x) { return (KNOWN_BASE + x.v) * Math.pow(REPEAT_DAMP, round.asked[x.id] || 0); }) : draw(cands, function (x) { return x.w; });
    const pick = ws.filter(function (x) { return x.id === id; })[0];
    round.asked[id] = (round.asked[id] || 0) + 1;
    round.at[id] = round.n;
    round.seq.push(id);
    round.last = id;
    round.n++;
    if (pick.main) round.main++;
    if (pick.due) round.checks[id] = true; else delete round.checks[id];
    if (!(id in round.start)) round.start[id] = pick.v;
    return id;
  }
  // Is this word's card (just drawn by next) a word check?
  function isCheck(round, id) { return !!(round && round.checks[id]); }

  // A lagoon-only word that passed its check joins the main vocabulary: its meaning side at what it reached, its German
  // side low; each side's first regular card sets it once (first()). It stays in the lagoon.
  function join(E, state, lazy, id, after, params) {
    if (!E.adopt(state, id, after, false)) { state.shown[id] = true; return false; }
    const g = E.card(state, id, 'e2d');
    if (g) g.c = params.initialConfidence;
    lazy.from[id] = true;
    lazy.first[id] = true;
    lazy.firstR[id] = true;
    return true;
  }

  // One swipe (ok: right or wrong) on the lagoon card of a word; a word check when next() drew it as one (or, without
  // a round, when it is due). Returns { before, after, check, passed, joined }.
  function swipe(E, state, lazy, round, id, ok, params) {
    const L = lazy.lagoon, LP = lagoonParams(params);
    const check = round ? isCheck(round, id) : checkDue(E, lazy, id, params);
    if (round) delete round.checks[id];
    lazy.n++;
    lazy.seen[id] = lazy.n;
    if (!inLagoon(lazy, id)) L.introduced.push(id);
    const c = lcard(L, id), before = c ? E.conf(c, LP) : null;
    let passed = false, joined = false;
    if (!c) {   // the first swipe ever
      L.cards[id + '|d2e'] = newCard(0, 0);
      E.nudge(L, id, 'd2e', 0, LP, ok ? FIRST_RIGHT : FIRST_WRONG);
      L.cards[id + '|d2e'][ok ? 'right' : 'wrong'] = 1;
    } else if (check && !ok) E.answer(L, id, 'd2e', 'wrong', Object.assign({}, LP, { wrongFactor: CHECK_MISS }));
    else E.answer(L, id, 'd2e', ok ? 'correct' : 'wrong', LP);
    const after = lcard(L, id).c;
    if (check && ok) {
      passed = true;
      lazy.checked[id] = true;
      if (!isMain(state, id)) joined = join(E, state, lazy, id, after, params);
      if (round) { if (round.friends.indexOf(id) < 0) round.friends.push(id); if (joined) round.joined.push(id); }
    }
    return { before: before, after: after, check: check, passed: passed, joined: joined };
  }

  // The end of a round: the new friends (checked this round) and the words that went up.
  function summary(E, state, lazy, round, params) {
    const rising = Object.keys(round.start).filter(function (id) {
      const was = round.start[id], now = confOf(E, state, lazy, id, params);
      if (round.friends.indexOf(id) >= 0 || now === null) return false;
      return was === null ? now > 1e-9 : now > was + 1e-9;   // a new word: right at its first swipe
    });
    return { friends: round.friends.slice(), rising: rising };
  }

  // The first regular card each way (e2d: writing the German, d2e: its meaning) of a word that came from the lagoon:
  // set once by its first answer.
  // grade: 'correct' | 'almost' | 'wrong'. Returns the new confidence, or null when nothing is owed.
  // table: the values to set (FIRST, or FIRST_TILES for the letter tiles card).
  function first(E, state, lazy, id, dir, grade, params, table) {
    const owed = dir === 'e2d' ? lazy.first : dir === 'd2e' ? lazy.firstR : null;
    if (!owed || !owed[id]) return null;
    delete owed[id];
    const t = table || FIRST, v = t[grade] || t.wrong;
    const r = E.nudge(state, id, dir, 0, params, v);
    return r ? r.after : null;
  }

  // A word cut into parts of about 2-4 letters, for the word part tiles. German and English: by syllables (vowel groups;
  // between two of them one consonant goes to the next part, of two or more the last one, or a pair that starts a syllable:
  // tr, bl, schr ...; sch, ch, ck, ph, pf, th, qu (and sh, wh, gh in English) are never cut, nor tz alone; st / sp start a
  // part after two consonants or an h: Kunst|stoff, Früh|stück; German endings (lich, chen, keit ...) start a part; auf, aus, ein, an, ab start a German part after an s:
  // Haus|auf|ga|ben). A one-letter part joins its shorter neighbour. Hebrew (no vowels
  // written): chunks of 2-3 letters. A word of one to three letters stays whole. The parts always join back to the word.
  const VOWELS = 'aeiouäöüyàâáéèêëíìîïóòôúùûœæ';
  const DIPH = { de: ['ai', 'ei', 'au', 'eu', 'äu', 'ie', 'aa', 'ee', 'oo', 'ay', 'ey', 'oi'] };
  const ATOMS = { de: ['sch', 'ch', 'ck', 'ph', 'pf', 'tz', 'th', 'qu'], en: ['sch', 'ch', 'ck', 'ph', 'th', 'sh', 'wh', 'gh', 'qu'] };
  const ONSET2 = /^(b|d|f|g|k|p|t|sch|ph|th|sh)r$|^(b|f|g|k|p|sch|ph)l$|^schw$|^(st|sp)$/;
  const MORPH = ['auf', 'aus', 'ein', 'an', 'ab'];
  const SUFFIX = ['lich', 'chen', 'keit', 'heit', 'schaft', 'ling', 'lung', 'nis', 'bar', 'sam'];   // German endings: schäd|lich, Krank|heit   // German parts that start with a vowel: Haus|auf|ga|ben, Staats|an|ge|hö|rig|keit
  // A word's parts, at most 2 for a word of up to 10 letters, 3 up to 15, 4 beyond: the shortest neighbours join first.
  function partsOf(word, lang) {
    const parts = rawParts(word, lang), n = Array.from(String(word)).length, max = n <= 10 ? 2 : n <= 15 ? 3 : 4;
    while (parts.length > max) {
      let best = 0, bestLen = Infinity;
      for (let i = 0; i + 1 < parts.length; i++) { const l = Array.from(parts[i] + parts[i + 1]).length; if (l < bestLen) { bestLen = l; best = i; } }
      parts.splice(best, 2, parts[best] + parts[best + 1]);
    }
    return parts;
  }
  function rawParts(word, lang) {
    const w = Array.from(String(word));
    if (w.length <= 3) return [w.join('')];
    if (lang === 'he' || !w.some(function (c) { return VOWELS.indexOf(c.toLowerCase()) >= 0; })) return chunks(w);
    return syllables(w, lang === 'en' ? 'en' : 'de');
  }
  // A one-syllable word in two parts of 2+ letters: its start before the vowel (Sch|irm, schl|echt), else up to the end of
  // the vowel (Ze|lt, Bau|m), else 2-3 letter chunks (Ha|us)
  function oneSplit(word) {
    const w = Array.from(String(word)), low = w.map(function (c) { return c.toLowerCase(); }), n = w.length;
    let v = 0;
    while (v < n && VOWELS.indexOf(low[v]) < 0) v++;
    let e = v;
    while (e < n && VOWELS.indexOf(low[e]) >= 0) e++;
    if (v >= 2 && n - v >= 2) return [w.slice(0, v).join(''), w.slice(v).join('')];
    if (e >= 2 && n - e >= 2 && e < n) return [w.slice(0, e).join(''), w.slice(e).join('')];
    return chunks(w);
  }
  // 2-3 letters each, the longer ones first (4: 2+2, 5: 3+2, 7: 3+2+2)
  function chunks(w) {
    const k = Math.ceil(w.length / 3), base = Math.floor(w.length / k), extra = w.length % k, out = [];
    for (let i = 0, at = 0; i < k; i++) { const n = base + (i < extra ? 1 : 0); out.push(w.slice(at, at + n).join('')); at += n; }
    return out;
  }
  function syllables(w, lang) {
    const low = w.map(function (c) { return c.toLowerCase(); }), n = low.length;
    const isV = function (i) {
      const c = low[i];
      if (c === 'y') return !(i === 0 && i + 1 < n && VOWELS.indexOf(low[i + 1]) >= 0);   // y at the start before a vowel: a consonant (yes)
      return VOWELS.indexOf(c) >= 0 && !(c === 'u' && i > 0 && low[i - 1] === 'q');      // the u of qu: not a vowel
    };
    // the vowel groups: [start, end); German cuts two vowels that are no pair (The|a|ter, Mu|se|um)
    const nuc = [];
    for (let i = 0; i < n; i++) {
      if (!isV(i)) continue;
      const last = nuc[nuc.length - 1];
      if (last && last[1] === i && (lang === 'en' || (last[1] - last[0] === 1 && DIPH.de.indexOf(low[i - 1] + low[i]) >= 0))) last[1] = i + 1;
      else nuc.push([i, i + 1]);
    }
    if (lang === 'en' && nuc.length > 1) {   // a silent e at the end (make, phone): no syllable of its own
      const z = nuc[nuc.length - 1];
      if (z[0] === n - 1 && low[n - 1] === 'e') nuc.pop();
    }
    if (nuc.length < 2) return [w.join('')];
    const cuts = [];
    for (let k = 0; k + 1 < nuc.length; k++) {
      const a = nuc[k][1], b = nuc[k + 1][0];
      // the consonants between, in atoms (sch, ch ... are one)
      const atoms = [];
      for (let i = a; i < b;) {
        const at = ATOMS[lang].find(function (x) { return low.slice(i, i + x.length).join('') === x && i + x.length <= b && (x !== 'tz' || b - a === 2); });   // tz kept only alone: Ka|tze, acht|zehn
        const len = at ? at.length : 1;
        atoms.push(low.slice(i, i + len).join(''));
        i += len;
      }
      let onset = 0;   // atoms that start the next part
      if (atoms.length === 1) onset = 1;
      else if (atoms.length >= 2) {
        const two = atoms[atoms.length - 2] + atoms[atoms.length - 1];
        const coda = atoms.slice(0, -2).join('');   // st / sp start a part after two consonants or an h: Kunst|stoff, Früh|stück (not Diens|tag)
        onset = ONSET2.test(two) && (!/^s[tp]$/.test(two) || (lang === 'en' ? atoms.length >= 3 : coda.length >= 2 || coda === 'h')) ? 2 : 1;
        if (/^s[tp]r$/.test(atoms.join(''))) onset = 3;   // Ge|spräch
      }
      const rest = low.slice(b).join(''), from = cuts.length ? cuts[cuts.length - 1] : 0;
      if (lang === 'de' && b - from >= 3 && MORPH.some(function (x) { return rest.indexOf(x) === 0 && rest.length > x.length && !isV(b + x.length); }) && atoms[atoms.length - 1] === 's') onset = 0;   // after an s (Haus, Staats)
      let cut = b;
      for (let j = 0; j < onset; j++) cut -= atoms[atoms.length - 1 - j].length;
      if (lang === 'de') {   // an ending starts its own part (cut only between atoms, never inside sch, ch ...)
        for (let q = 0, j = a; q < atoms.length; q++) {
          j += atoms[q].length;
          const tail = low.slice(j).join('');
          if (SUFFIX.some(function (x) { return tail.indexOf(x) === 0; })) { cut = j; break; }
        }
      }
      cuts.push(cut);
    }
    let parts = [];
    for (let k = 0, at = 0; k <= cuts.length; k++) { const e = k < cuts.length ? cuts[k] : n; parts.push(w.slice(at, e).join('')); at = e; }
    // a one-letter part joins its shorter neighbour (the one before when both are as long)
    for (let i = 0; i < parts.length && parts.length > 1;) {
      if (Array.from(parts[i]).length > 1) { i++; continue; }
      const L = i > 0 ? Array.from(parts[i - 1]).length : 1e9, R = i + 1 < parts.length ? Array.from(parts[i + 1]).length : 1e9;
      if (L <= R) { parts[i - 1] += parts[i]; parts.splice(i, 1); } else { parts[i + 1] = parts[i] + parts[i + 1]; parts.splice(i, 1); }
    }
    return parts;
  }

  // The letter tiles card (the first English → German card of a word that joined): the word's cells in order, each
  // { ch, fixed } (fixed: a space, a hyphen or another sign, or one of the first parts of a very long word, written already),
  // and the tiles: what to put in, shuffled, never already in order (when they can be: two different tiles or more).
  // A word of up to PARTS_FROM letters: one tile per letter; a longer one: one tile per word part (partsOf, lang: de / en / he),
  // and a cell per part (its ch the part); a long word of one part only (schlecht) keeps its letters. parts: true when tiled in parts.
  function tilesPlan(text, rng, lang) {
    rng = rng || Math.random;
    const isL = function (ch) { return /[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF\u05D0-\u05EA]/.test(ch); };
    const chars = Array.from(String(text));
    let byParts = chars.filter(isL).length > PARTS_FROM, cells = [];
    if (!byParts) cells = chars.map(function (ch) { return { ch: ch, fixed: !isL(ch) }; });
    else {
      let run = '';
      const flush = function () { if (run) partsOf(run, lang).forEach(function (p) { cells.push({ ch: p, fixed: false }); }); run = ''; };
      chars.forEach(function (ch) { if (isL(ch)) run += ch; else { flush(); cells.push({ ch: ch, fixed: true }); } });
      flush();
      if (cells.filter(function (c) { return !c.fixed; }).length < 2) {   // one syllable (Schirm, Zelt, schlecht): two parts all the same (Sch|irm, Ze|lt), never letters
        cells = [];
        run = '';
        const flush1 = function () { if (run) (Array.from(run).length > PARTS_FROM ? oneSplit(run) : [run]).forEach(function (p) { cells.push({ ch: p, fixed: false }); }); run = ''; };
        chars.forEach(function (ch) { if (isL(ch)) run += ch; else { flush1(); cells.push({ ch: ch, fixed: true }); } });
        flush1();
        if (cells.filter(function (c) { return !c.fixed; }).length < 2) { byParts = false; cells = chars.map(function (ch) { return { ch: ch, fixed: !isL(ch) }; }); }
      }
    }
    const open = cells.filter(function (c) { return !c.fixed; });
    const pre = byParts && open.length > PARTS_MAX ? open.length - PARTS_MAX : 0;
    for (let k = 0; k < pre; k++) { open[k].fixed = true; open[k].pre = true; }
    const want = open.slice(pre).map(function (c) { return c.ch; });
    let tiles = want.slice();
    const same = function () { return tiles.join('|') === want.join('|'); };
    for (let n = 0; n < 8 && same(); n++) {
      for (let i = tiles.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)), x = tiles[i]; tiles[i] = tiles[j]; tiles[j] = x; }
    }
    if (tiles.length > 1 && same()) tiles = tiles.slice(1).concat(tiles[0]);   // still in order: moved round by one (differs unless all tiles are one)
    return { cells: cells, tiles: tiles, pre: pre, parts: byParts };
  }
  // The tiles card's grade: no slip right, one or two almost, three or more (or skipped) wrong
  function tilesGrade(slips, skipped) { return skipped || slips >= 3 ? 'wrong' : slips > 0 ? 'almost' : 'correct'; }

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
    return /^to /i.test(String((w.en || [])[0] || '')) || ((w.ml === 'de' || w.ml === 'he') && /^to /i.test(w.de)) ? 'verb' : '';
  }
  function meanings(E, w) { return (w.en || []).map(w.ml === 'de' ? E.normDe : w.ml === 'he' ? E.normHe : E.normEn).filter(Boolean); }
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
  // Up to n other words of one card (the 4-way cards and the 4-way word checks): look-alikes first, then words of the topic
  // (each list shuffled), every word once, only those ok(word) takes (ok sees the ones taken so far: no two alike).
  function several(c, n, ok, rng) {
    rng = rng || Math.random;
    const out = [];
    if (!c) return out;
    const mixed = function (a) { return a.map(function (x) { return [rng(), x]; }).sort(function (p, q) { return p[0] - q[0]; }).map(function (x) { return x[1]; }); };
    mixed(c.look || []).concat(mixed(c.topic || [])).forEach(function (w) {
      if (out.length < n && w && out.indexOf(w) < 0 && (!ok || ok(w, out))) out.push(w);
    });
    return out;
  }

  // The heard cards (listening): about a quarter of a round's cards, the word only heard (a speaker), the picture picked.
  // The round keeps a tally: cards so far (every card, grammar and word checks too) and heard so far. Before a card's word
  // is drawn, earWanted() says whether it should be a heard one: only while the round is behind its share (the share of
  // all cards so far plus this one, minus those heard), more surely the further behind (half way behind for half a card,
  // surely from half a card behind); never the round's first card, never more than EAR_RUN heard in a row. Then the word
  // is drawn as a known one (next() with prefer.known: a word swiped before, a better-known one weighted higher) and it is
  // heard only if earOk(): it has a lagoon confidence, so it was seen at least once (a brand-new word is never heard
  // before it was seen). Not heard: a word card as usual, and the next card tries again.
  const EAR_SHARE = 0.25, EAR_RUN = 2;
  function earTally() { return { n: 0, heard: 0, run: 0 }; }
  // r: a random number 0..1; share: another share (tests); 1 or more: every card that can be
  function earWanted(t, r, share) {
    share = typeof share === 'number' ? share : EAR_SHARE;
    if (share <= 0) return false;
    if (share >= 1) return true;
    if (!t.n || t.run >= EAR_RUN) return false;
    const want = share * (t.n + 1) - t.heard;   // how far behind the round is, this card counted
    return want > 0 && r < Math.min(1, 2 * want);
  }
  // May this word be heard: seen at least once in the lagoon (a confidence: swiped before), not a word check
  function earOk(conf, check) { return typeof conf === 'number' && !check; }
  // A card shown: counted in the tally (heard or not)
  function earCount(t, heard) { t.n++; if (heard) { t.heard++; t.run++; } else t.run = 0; }

  // The bonus card: due after 10 regular cards the first time, then after 10 to 30; early (a player's first sessions:
  // fewer than EARLY_POOL words in play) after 12 to 20.
  const EARLY_POOL = 100;
  function counted(lazy) { lazy.bn++; }
  function due(lazy) { return lazy.bn >= lazy.due; }
  function taken(lazy, rng, early) { const r = (rng || Math.random)(); lazy.bn = 0; lazy.due = early ? 12 + Math.floor(r * 9) : 10 + Math.floor(r * 21); }

  return { FIRST_RIGHT: FIRST_RIGHT, FIRST_WRONG: FIRST_WRONG, CHECK_AT: CHECK_AT, CHECK_MISS: CHECK_MISS, WEAK_AT: WEAK_AT, NEW_WHEN: NEW_WHEN,
    MIN_SIZE: MIN_SIZE, SPACE: SPACE, JOINED_MAX: JOINED_MAX, FIRST: FIRST, FIRST_TILES: FIRST_TILES, PARTS_FROM: PARTS_FROM, PARTS_MAX: PARTS_MAX,
    tilesPlan: tilesPlan, partsOf: partsOf, rawParts: rawParts, tilesGrade: tilesGrade, WEIGHT_FLOOR: WEIGHT_FLOOR, CHECK_W: CHECK_W, NEW_SHARE: NEW_SHARE,
    NEW_MAX: NEW_MAX, REPEAT_DAMP: REPEAT_DAMP, weights: weights, lagoonParams: lagoonParams, checkDue: checkDue, isCheck: isCheck, isMain: isMain,
    inLagoon: inLagoon, stranger: stranger,
    clean: clean, build: build, confOf: confOf, hasLevels: hasLevels, newRound: newRound, next: next, swipe: swipe, summary: summary, first: first,
    counted: counted, due: due, taken: taken, EARLY_POOL: EARLY_POOL, kindOf: kindOf, decoys: decoys, decoy: decoy, several: several, edits: edits, broadTopic: broadTopic,
    LOOK_MAX: LOOK_MAX, LOOK_LEN: LOOK_LEN, LOOK_SHARE: LOOK_SHARE, LOOK_MIN: LOOK_MIN,
    EAR_SHARE: EAR_SHARE, EAR_RUN: EAR_RUN, earTally: earTally, earWanted: earWanted, earOk: earOk, earCount: earCount };
});
