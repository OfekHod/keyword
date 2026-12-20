// KeyWord engine: answer grading and the small helpers around it (the halves of a word, how hard a word is, look-alikes).
// Pure logic with no DOM access, so it runs in the browser and in Node tests. What comes next is ladder.js.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEFAULTS = {
    fastSeconds: 2,            // a right first answer to a short word within this many seconds is a fast one (0 = no such thing)
    fastPerLetter: 0.5,        // seconds more for each letter after the fourth, and for an article
    quickNext: 0.5,            // seconds a plain right answer stays before the next card comes by itself
    autoNext: 10,              // seconds after a guess before the next card comes by itself (0 = wait for Enter)
    voiceSilence: 6            // seconds of silence after the tap that mean "I don't know" (voice mode)
  };

  const DIRS = ['d2e', 'e2d']; // d2e: German shown, English typed. e2d: the reverse.
  const UMLAUT_BASE = { 'ä': 'a', 'ö': 'o', 'ü': 'u', 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ñ': 'n',   // typed without its mark: the letter still counts
    'ά': 'α', 'έ': 'ε', 'ή': 'η', 'ί': 'ι', 'ό': 'ο', 'ύ': 'υ', 'ώ': 'ω', 'ϊ': 'ι', 'ϋ': 'υ', 'ΐ': 'ι', 'ΰ': 'υ', 'ς': 'σ',   // Greek: the stress mark, and σ for the final ς
    'ё': 'е',   // Russian: е for ё, as most Russians write it
    'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ś': 's', 'ź': 'z', 'ż': 'z' };   // Polish (ó is above)
  const DIGRAPH = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss' };

  // ---------------------------------------------------------------- grading

  // Aligns what was typed against the target and returns the number of real
  // letter mistakes plus the edit steps, used to mark the mistakes on screen.
  // Free of charge: capitalization, ae/oe/ue/ss, and a plain vowel for an umlaut.
  function align(target, typed) {
    const T = Array.from(target), Y = Array.from(typed);
    const tl = T.map(function (c) { return c.toLowerCase(); });
    const yl = Y.map(function (c) { return c.toLowerCase(); });
    const n = T.length, m = Y.length;
    const cost = [], back = [];
    for (let i = 0; i <= n; i++) {
      cost.push(new Array(m + 1).fill(Infinity));
      back.push(new Array(m + 1).fill(null));
    }
    cost[0][0] = 0;
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= m; j++) {
        if (i === 0 && j === 0) continue;
        let best = Infinity, code = null;
        const consider = function (c, k) { if (c < best) { best = c; code = k; } };
        if (i > 0 && j > 0) {
          const same = tl[i - 1] === yl[j - 1];
          const plain = UMLAUT_BASE[tl[i - 1]] === yl[j - 1];
          const kind = same ? (T[i - 1] === Y[j - 1] ? 'ok' : 'case') : (plain ? 'plain' : 'sub');
          consider(cost[i - 1][j - 1] + (same || plain ? 0 : 1), kind);
        }
        if (i > 0 && j > 1 && DIGRAPH[tl[i - 1]] === yl[j - 2] + yl[j - 1]) {
          consider(cost[i - 1][j - 2], 'digraph');
        }
        if (i > 1 && j > 0 && yl[j - 1] === 'ß' && tl[i - 2] === 's' && tl[i - 1] === 's') {
          consider(cost[i - 2][j - 1], 'eszett');
        }
        if (i > 1 && j > 1 && tl[i - 1] === yl[j - 2] && tl[i - 2] === yl[j - 1] && tl[i - 1] !== tl[i - 2]) {
          consider(cost[i - 2][j - 2] + 1, 'swap');
        }
        if (i > 0) consider(cost[i - 1][j] + 1, 'miss');
        if (j > 0) consider(cost[i][j - 1] + 1, 'extra');
        cost[i][j] = best;
        back[i][j] = code;
      }
    }
    const ops = [];
    let i = n, j = m;
    while (i > 0 || j > 0) {
      const k = back[i][j];
      let di = 1, dj = 1;
      if (k === 'digraph') dj = 2;
      else if (k === 'eszett' || k === 'miss') { di = k === 'miss' ? 1 : 2; dj = k === 'miss' ? 0 : 1; }
      else if (k === 'swap') { di = 2; dj = 2; }
      else if (k === 'extra') di = 0;
      ops.push({ kind: k, t: T.slice(i - di, i).join(''), y: Y.slice(j - dj, j).join('') });
      i -= di; j -= dj;
    }
    ops.reverse();
    return { cost: cost[n][m], ops: ops };
  }
  // align's cost alone (the same steps and the same prices), without the steps and without building tables: for the
  // checks that only ask "how far apart", run over the whole vocabulary (lookalikes, another word typed). limit: only
  // whether the cost is within it matters; past it the answer is limit + 1 (two rows in a row all past the limit: no
  // path to the end can come back under it, since a step goes down at most two rows and never costs less than nothing).
  let acPrev2 = new Float64Array(64), acPrev = new Float64Array(64), acRow = new Float64Array(64);
  let acLow = new Map();   // a text's letters, each made small as align makes them (the same words are compared again and again)
  function acLetters(s) {
    let a = acLow.get(s);
    if (a) return a;
    if (acLow.size > 6000) acLow = new Map();
    a = Array.from(s).map(function (c) { return c.toLowerCase(); });
    acLow.set(s, a);
    return a;
  }
  function alignCost(target, typed, limit) {
    const tl = acLetters(target), yl = acLetters(typed);
    const n = tl.length, m = yl.length, lim = typeof limit === 'number' ? limit : Infinity;
    if (acRow.length < m + 1) { acPrev2 = new Float64Array(m + 1); acPrev = new Float64Array(m + 1); acRow = new Float64Array(m + 1); }
    let p2 = acPrev2, p1 = acPrev, row = acRow, prevMin = Infinity;
    for (let i = 0; i <= n; i++) {
      let rowMin = Infinity;
      for (let j = 0; j <= m; j++) {
        if (i === 0 && j === 0) { row[0] = 0; rowMin = 0; continue; }
        let best = Infinity;
        if (i > 0 && j > 0) {
          const same = tl[i - 1] === yl[j - 1], plain = UMLAUT_BASE[tl[i - 1]] === yl[j - 1];
          const c = p1[j - 1] + (same || plain ? 0 : 1);
          if (c < best) best = c;
        }
        if (i > 0 && j > 1 && DIGRAPH[tl[i - 1]] === yl[j - 2] + yl[j - 1] && p1[j - 2] < best) best = p1[j - 2];
        if (i > 1 && j > 0 && yl[j - 1] === 'ß' && tl[i - 2] === 's' && tl[i - 1] === 's' && p2[j - 1] < best) best = p2[j - 1];
        if (i > 1 && j > 1 && tl[i - 1] === yl[j - 2] && tl[i - 2] === yl[j - 1] && tl[i - 1] !== tl[i - 2] && p2[j - 2] + 1 < best) best = p2[j - 2] + 1;
        if (i > 0 && p1[j] + 1 < best) best = p1[j] + 1;
        if (j > 0 && row[j - 1] + 1 < best) best = row[j - 1] + 1;
        row[j] = best;
        if (best < rowMin) rowMin = best;
      }
      if (rowMin > lim && prevMin > lim) return lim + 1;
      prevMin = rowMin;
      const t = p2; p2 = p1; p1 = row; row = t;
    }
    const out = p1[m];
    return out > lim ? lim + 1 : out;
  }

  // Letter mistakes allowed for an "almost". Umlauts count as two letters, so
  // "süß" is measured like "suess".
  function tolerance(target) {
    let len = 0;
    Array.from(target.toLowerCase()).forEach(function (c) {
      if (c === ' ') return;
      len += DIGRAPH[c] ? 2 : 1;
    });
    if (len <= 3) return 0;
    if (len <= 7) return 1;
    return 2;
  }

  function tidy(s) { return String(s).trim().replace(/\s+/g, ' '); }

  // English answers: hints in parentheses, a leading "to"/"the"/"a" and
  // punctuation do not matter.
  function normEn(s) {
    let out = String(s).toLowerCase().replace(/\([^)]*\)/g, ' ');
    out = out.replace(/[^a-z' -]/g, ' ').replace(/-/g, ' ');
    out = tidy(out).replace(/^(to|the|an|a) (?=\S)/, '');
    return out;
  }

  // German meanings (the English course for German speakers, word.ml 'de'): capitals, hints in
  // parentheses and a leading article (der, die, das, ein, eine) do not matter.
  function normDe(s) {
    let out = String(s).toLowerCase().replace(/\([^)]*\)/g, ' ');
    out = out.replace(/[^a-zäöüß' -]/g, ' ').replace(/-/g, ' ');
    out = tidy(out).replace(/^(der|die|das|den|dem|ein|eine|einen) (?=\S)/, '');
    return out;
  }

  // Hebrew meanings (the English course for Hebrew speakers, word.ml 'he'): no nikud, no punctuation,
  // and a final letter counts as its regular one (and the other way round): finals are put where they belong.
  const HE_FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }, HE_TO_FINAL = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
  function normHe(s) {
    let out = String(s).replace(/\([^)]*\)/g, ' ').replace(/\u05BE/g, ' ').replace(/[\u0591-\u05C7]/g, '');
    out = out.replace(/[׳״'"`´’‘“”.,!?;:]/g, '').replace(/-/g, ' ');
    out = tidy(out).replace(/[ךםןףץ]/g, function (c) { return HE_FINAL[c]; });
    return out.replace(/[כמנפצ](?=\s|$)/g, function (c) { return HE_TO_FINAL[c]; }).toLowerCase();
  }

  // The answers for the word itself. An English word to learn (word.ml 'de' or 'he') is compared like an
  // English meaning: "to", "the", "a" and capitals do not matter.
  function plainWord(word) { return word.ml === 'de' || word.ml === 'he'; }
  function germanAnswers(word) {
    const all = [word.de].concat(word.deAlt || []);
    return plainWord(word) ? all.map(normEn).filter(Boolean) : all;
  }
  function englishAnswers(word) { return (word.enAlt ? word.en.concat(word.enAlt) : word.en).map(word.ml === 'de' ? normDe : word.ml === 'he' ? normHe : normEn).filter(Boolean); }   // enAlt: other spellings of a meaning (eh-words.js)

  function display(word) { return (word.art ? word.art + ' ' : '') + word.de; }

  // A meaning made the word to learn (en-words.js, eh-words.js): its note in brackets is not typed. "twelve (masculine)" ->
  // { text: 'twelve', note: 'masculine' }; "to let (someone) know" -> { text: 'to let someone know', note: '' } (a bracket
  // inside the phrase is part of it); "two (feminine, before a noun)" -> note 'feminine, before a noun'.
  const NOTE_ABBR = { 'm.': 'masculine', 'f.': 'feminine', 'pl.': 'plural', 'sg.': 'singular' };
  function splitNote(s) {
    let text = String(s).replace(/\s+/g, ' ').trim();
    const notes = [];
    let m;
    while ((m = /\s*\(([^()]*)\)\s*$/.exec(text)) && m.index > 0) { notes.unshift(m[1].trim()); text = text.slice(0, m.index).trim(); }
    text = text.replace(/\(([^()]*)\)/g, '$1').replace(/\s+/g, ' ').trim();
    const note = notes.join(', ').replace(/\b[mf]\.|\bpl\.|\bsg\./g, function (x) { return NOTE_ABBR[x]; }).replace(/\s+/g, ' ').trim();
    return { text: text, note: note };
  }

  // The half of an answer a card starts with (a stranger's card), or a hint.
  // side 'start': the first half (rounded up) stands in front of the box: pre.
  // side 'end': the last half (rounded up) stands after the caret: post; the start is typed.
  // A noun's article (and the "to" of an English verb) is never part of a half: it always stands in front, written.
  // extra: letters more than half (each ask of Hint adds one). Never the whole word: one letter at least is typed.
  function halfHint(word, dir, side, extra, meaning) {   // meaning: the one to halve (the player's own last answer; else the first)
    let lead = '', body;
    if (dir === 'e2d') { lead = word.art ? word.art + ' ' : ''; body = String(word.de); }
    else {
      const m = String(meaning || word.en[0]).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(), to = /^to /i.test(m);
      lead = to ? m.slice(0, 3) : ''; body = to ? m.slice(3) : m;
    }
    const a = Array.from(body), k = Math.min(Math.ceil(a.length / 2) + (extra || 0), a.length - 1);
    if (side === 'end') {   // a space just before the end goes with it (on the lines a gap is never typed: the typed part ends with a letter)
      let e = k;
      while (e >= 1 && e < a.length - 1 && /\s/.test(a[a.length - e - 1])) e++;
      return { pre: lead, post: e >= 1 ? a.slice(a.length - e).join('') : '' };
    }
    return { pre: lead + a.slice(0, k).join(''), post: '' };   // a one-letter word (I): nothing of it in front, the letter is typed
  }
  // Grades one typed answer. dir is the direction of the question.
  // Returns { grade: 'correct' | 'almost' | 'wrong', ops, target, ... }.
  function grade(word, dir, typedRaw, allWords) {
    const german = dir === 'e2d';
    let typed = tidy(typedRaw);
    const result = {
      grade: 'wrong', ops: [], cost: Infinity, target: german ? word.de : englishAnswers(word)[0],
      typed: typed, empty: typed === '', typedArticle: '', articleWrong: false, confusedWith: null
    };
    if (result.empty) return result;

    let candidates;
    const plainTarget = german && plainWord(word);   // an English word to learn: no article, no capitals
    if (plainTarget) {
      typed = normEn(typed);
      if (typed === '') return result;
      candidates = germanAnswers(word);
    } else if (german) {
      if (word.art) {
        const m = (/^(el|la|los|las)$/.test(word.art) ? /^(el|la|los|las)\s+(.+)$/i : /^(ο|η|το|οι|τα)$/.test(word.art) ? /^(ο|η|το|οι|τα|ό|ή|τό)\s+(.+)$/i : /^(der|die|das)\s+(.+)$/i).exec(typed);
        if (m) { result.typedArticle = m[1]; typed = m[2]; }
      }
      candidates = germanAnswers(word);
    } else {
      typed = word.ml === 'de' ? normDe(typed) : word.ml === 'he' ? normHe(typed) : normEn(typed);
      if (typed === '') return result;
      candidates = englishAnswers(word);
    }
    result.typed = typed;

    let best = null;
    candidates.forEach(function (c) {
      const a = align(c, typed);
      if (!best || a.cost < best.cost) best = { cost: a.cost, ops: a.ops, target: c };
    });
    result.cost = best.cost;
    result.ops = best.ops;
    result.target = best.target;

    if (best.cost === 0) result.grade = 'correct';
    else if (best.cost <= tolerance(best.target)) result.grade = 'almost';

    // A slip that lands exactly on another word of the vocabulary is a
    // confusion between two words, not a typo.
    if (result.grade === 'almost' && allWords) {
      for (let k = 0; k < allWords.length; k++) {
        const other = allWords[k];
        if (other.id === word.id) continue;
        const theirs = german ? germanAnswers(other) : englishAnswers(other);
        const hit = theirs.some(function (c) {
          return Math.abs(c.length - typed.length) <= 2 && alignCost(c, typed, 0) === 0;
        });
        if (hit) { result.grade = 'wrong'; result.confusedWith = other; break; }
      }
    }

    // Another German word with the same English meaning is not a mistake:
    // the player is asked to try again for the word that is wanted.
    if (german && result.grade !== 'correct' && allWords) {
      const mine = englishAnswers(word);
      for (let k = 0; k < allWords.length; k++) {
        const other = allWords[k];
        if (other.id === word.id || alignCost(plainTarget ? germanAnswers(other)[0] || '' : other.de, typed, 0) !== 0) continue;
        if (englishAnswers(other).some(function (e) { return mine.indexOf(e) !== -1; })) {
          result.grade = 'retry'; result.synonym = other; result.confusedWith = null;
          return result;
        }
      }
    }
    // The same for the English course of German speakers the other way: "number" asked, die Nummer
    // typed where die Zahl is wanted. Both are "number": try again.
    if (!german && plainWord(word) && result.grade !== 'correct' && allWords) {   // (and the same for Hebrew speakers)
      const mine = germanAnswers(word);
      for (let k = 0; k < allWords.length; k++) {
        const other = allWords[k];
        if (other.id === word.id || other.ml !== word.ml || !englishAnswers(other).some(function (e) { return alignCost(e, typed, 0) === 0; })) continue;
        if (germanAnswers(other).some(function (e) { return mine.indexOf(e) !== -1; })) {
          result.grade = 'retry'; result.synonym = other; result.confusedWith = null;
          return result;
        }
      }
    }

    if (german && result.typedArticle && result.typedArticle.toLowerCase() !== word.art) {
      result.articleWrong = true;
      if (result.grade === 'correct') result.grade = 'almost';
    }
    // A German answer with the right letters but wrong capitals, or a noun
    // without its article, is an "almost". 
    if (german && result.grade === 'correct') {
      if (result.ops.some(function (op) { return op.kind === 'case'; })) result.caseWrong = true;
      if (word.art && !result.typedArticle) result.articleMissing = true;
      if (result.caseWrong || result.articleMissing) result.grade = 'almost';
    }
    return result;
  }

  // ---- look-alikes and how hard a word is
  function lookalike(a, b) {
    if (a.fn || b.fn) return false; // function words are short and all alike; they come one by one
    const short = Math.min(a.de.length, b.de.length);
    if (short < 3 || Math.abs(a.de.length - b.de.length) > 1) return false;
    // Very short words differ by a letter all the time (in/an, er/es), so
    // three-letter words must also start alike (von/vor).
    if (short === 3 && a.de[0].toLowerCase() !== b.de[0].toLowerCase()) return false;
    const most = short >= 9 ? 2 : 1;
    return alignCost(a.de, b.de, most) <= most;
  }
  // A form that is also another tense, through a person the tense table leaves out: Hebrew "she" in the
  // present can be "she" in the past (גרה: she lives / she lived). forms: the 12 Hebrew forms in slot order
  // (present הוא היא הם הן · past אני אתה הוא אנחנו · future …). Returns { slot index: the other tense }.
  // (Spanish nosotros of the present and the past are both in the table, so they need nothing here.)
  const FINAL = { 'ם': 'מ', 'ן': 'נ', 'ץ': 'צ', 'ף': 'פ', 'ך': 'כ' };
  function tenseTwins(course, inf, forms) {
    const out = {};
    if (course !== 'he' || !forms || forms.length !== 12 || /ות$/.test(inf)) return out;   // לחיות: she lived is חיתה
    const past = String(forms[6]), last = past.slice(-1), she = past.slice(0, -1) + (FINAL[last] || last) + 'ה';
    if (forms[1] === she) out[1] = 'past';
    return out;
  }

  function difficultyScore(word) {
    const de = String(word.de || '').toLowerCase(), n = de.replace(/[^a-zäöüß]/g, '').length;
    let s = n <= 4 ? 0 : n <= 7 ? 1 : n <= 10 ? 2 : 3;
    let near = 1;
    (word.en || []).forEach(function (m) {
      const en = normEn(m).replace(/^to /, '');
      if (!en) return;
      near = Math.min(near, alignCost(de, en) / Math.max(de.length, en.length));
    });
    if (near <= 0.34) s -= 2; else if (near <= 0.5) s -= 1;
    if (/[äöüß]/.test(de)) s += 0.5;
    if (/\s/.test(de.trim())) s += 1;
    if (word.lvl === 'A2' || word.lvl === 'B1' || word.a2) s += 1;
    return s;
  }
  function difficulty(word) {
    if (typeof word.diff === 'number' && word.diff >= 0 && word.diff <= 3) return Math.round(word.diff);   // 0: the first words of a language
    const s = difficultyScore(word);
    return s <= 0.5 ? 1 : s <= 1.5 ? 2 : 3;
  }

  // Seconds within which a right answer counts as fast: the base for a word
  // of up to four letters, more for each further letter (spaces aside), and
  // as much as one letter for an article that has to be typed too.
  function fastLimit(params, answer, article) {
    if (!(params.fastSeconds > 0)) return 0;
    const letters = Array.from(String(answer || '').replace(/\s+/g, '')).length;
    const per = Math.max(0, params.fastPerLetter || 0);
    return params.fastSeconds + per * Math.max(0, letters - 4) + (article ? per : 0);
  }

  // The limit of one card, known before the answer: the German word with its
  // article, or the longest of the accepted English meanings.
  function fastFor(params, word, dir) {
    if (dir === 'e2d') return fastLimit(params, word.de, !!word.art);
    return Math.max.apply(null, [0].concat(englishAnswers(word).map(function (a) { return fastLimit(params, a, false); })));
  }


  // ---- a group practised again (the "Practice again" button of its end card): each of its cards ({ id, dir }) asked once,
  // in a shuffled order, never the same word twice in a row when it can be helped. rnd: a random source (Math.random).
  // The run: { q: the cards still to come, n: how many in all, done: how many answered }.
  function againRun(cards, rnd) {
    const r = rnd || Math.random, q = cards.map(function (c) { return { id: c.id, dir: c.dir }; });
    for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), x = q[i]; q[i] = q[j]; q[j] = x; }
    for (let i = 1; i < q.length; i++) {   // the same word as the one before: swap in the next card of another word
      if (q[i].id !== q[i - 1].id) continue;
      for (let j = i + 1; j < q.length; j++) if (q[j].id !== q[i - 1].id) { const x = q[i]; q[i] = q[j]; q[j] = x; break; }
    }
    return { q: q, n: q.length, done: 0 };
  }
  // The next card of the run (taken off its list), or null when none is left
  function againNext(run) { return run && run.q.length ? run.q.shift() : null; }
  // A card of the run answered (right or not: each is asked once)
  function againAnswered(run) { if (run) run.done = Math.min(run.n, (run.done || 0) + 1); }
  // How far the run is (0..1): the cards answered
  function againShare(run) { return run && run.n ? Math.min(1, (run.done || 0) / run.n) : 0; }
  // The run is over: nothing left to ask
  function againOver(run) { return !run || !run.q.length; }
  // The group bar's fill (0..1) after a change: the real share, but a step forward is never thinner than `step`
  // (so each one is seen), and the bar never runs more than `lead` ahead of the real share; full only when it is.
  // prev: { show, real } as last drawn (null: draw it as it is).
  function barShow(prev, real, step, lead) {
    if (real >= 1) return 1;
    if (!prev) return real;
    const s = step === undefined ? 0.025 : step, l = lead === undefined ? 0.04 : lead;
    const want = real > prev.real + 1e-6 ? Math.max(real, prev.show + s) : prev.show;   // forward: at least a step; else it holds
    return Math.max(real, Math.min(want, real + l, 0.99));
  }

  // ---- a word of a sentence, as its tile shows it (höre, Tage), to a word of the game (hören, Tag): for its meaning.
  // cands: the sentence's own words [{ id, de, forms }] (forms: a verb's forms, may be "habe gemacht");
  // all: { lowercased word: id } of every word; low: how words are lowercased. The sentence's word itself or one of
  // its forms first, then any word written the same, then a sentence word it starts like (at most 2 letters differ at
  // each end: höre → hören, Tage → Tag, not sie → sieben). null: not known.
  function tokenWord(tok, cands, all, low) {
    low = low || function (s) { return String(s).toLowerCase(); };
    const t = low(tok);
    let hit = null;
    (cands || []).forEach(function (c) { if (!hit && low(c.de) === t) hit = c.id; });
    (cands || []).forEach(function (c) {
      if (!hit && (c.forms || []).some(function (f) { return String(f).split(' ').some(function (x) { return low(x) === t; }); })) hit = c.id;
    });
    if (!hit && all && Object.prototype.hasOwnProperty.call(all, t)) hit = all[t];
    let best = 0;
    if (!hit) (cands || []).forEach(function (c) {
      const d = low(c.de);
      let k = 0;
      while (k < d.length && k < t.length && d[k] === t[k]) k++;
      if (k >= 3 && d.length - k <= 2 && t.length - k <= 2 && k > best) { best = k; hit = c.id; }
    });
    return hit || null;
  }

  // How an ordering card went: no slip clean, one or two a slip, more a miss
  function sentHow(slips) { return !slips ? 'clean' : slips <= 2 ? 'slip' : 'miss'; }
  // A heard ordering card's second part: the English sentence as tiles. Its words without the punctuation around them
  // (don't, it's, o'clock and well-known stay one tile); the first one small, unless it is I (I'm, I'll) or a name.
  // caps: { word: true } of words written with a capital inside a sentence (names).
  function enTiles(en, caps) {
    const out = String(en || '').split(/\s+/).map(function (x) {
      return x.replace(/^[„“”"»«‚‘’'(\[¿¡–—-]+|[.,!?;:"“”»«‘’')\]…–—-]+$/g, '');
    }).filter(function (x) { return /[0-9A-Za-zÀ-ÿ]/.test(x); });
    if (out.length) {
      const f = out[0];
      const keep = /^I(['’]|$)/.test(f) || (caps && caps[f]) || /^[A-Z]{2,}$/.test(f);
      if (!keep) out[0] = f.charAt(0).toLowerCase() + f.slice(1);
    }
    return out;
  }

  return {
    DEFAULTS: DEFAULTS, DIRS: DIRS, DIGRAPH: DIGRAPH, sentHow: sentHow, enTiles: enTiles, tokenWord: tokenWord,
    againRun: againRun, againNext: againNext, againAnswered: againAnswered, againShare: againShare, againOver: againOver, barShow: barShow,
    align: align, alignCost: alignCost, tolerance: tolerance, lookalike: lookalike, normEn: normEn, normDe: normDe, normHe: normHe, grade: grade, display: display, splitNote: splitNote, halfHint: halfHint,
    fastLimit: fastLimit, fastFor: fastFor, difficulty: difficulty, tenseTwins: tenseTwins
  };
});
