// KeyWord, Hebrew course: the pure logic (no DOM), so it runs in the browser and in Node tests.
// Text helpers for Hebrew (nikud, final letters, transliteration) and the grading of a typed or
// spoken Hebrew answer. install(Engine) makes Engine.grade and Engine.display handle Hebrew words
// (a word object with a `he` field); German words go through the engine exactly as before.
//
// A Hebrew word: { id, he: with nikud (the dictionary spelling, heard by the voice), de: as typed and
// shown (no nikud, everyday spelling), hp: de with nikud (he-points.js), deAlt: [other accepted
// spellings], tr: transliteration, en: [meanings], topic, diff, art: '' }.
// The foreign word sits in `de`, the field the engine and the interface already use for it.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.Hebrew = api; if (root.Engine) api.install(root.Engine); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // THE SWITCH: an English → Hebrew answer typed in Latin letters (the transliteration, "shalom"
  // for שלום) counts as an answer. Set to false to accept Hebrew letters only.
  const ACCEPT_TRANSLITERATION = true;

  const MARKS = /[֑-ֽֿ-ׇ]/g;        // nikud and cantillation; the maqaf (U+05BE) is handled apart
  const FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const LETTER = /[א-ת]/;

  function tidy(s) { return String(s).trim().replace(/\s+/g, ' '); }
  // Without nikud. A maqaf between two words becomes a space.
  function strip(s) { return tidy(String(s).replace(/־/g, ' ').replace(MARKS, '')); }
  // As typed, without what is never judged: nikud, maqaf, geresh, gershayim, quotes, hyphens, extra spaces.
  function clean(s) { return tidy(strip(s).replace(/[׳״'"`´’‘“”.,!?;:-]/g, '')); }
  function unfinal(s) { return String(s).replace(/[ךםןףץ]/g, function (c) { return FINAL[c]; }); }
  // What two spellings are compared by: clean, final letters as regular ones, Latin letters small.
  function fold(s) { return unfinal(clean(s)).toLowerCase(); }
  function isHebrew(s) { return LETTER.test(String(s)); }
  function isLatin(s) { return /[a-z]/i.test(String(s)) && !isHebrew(s); }

  // A transliteration reduced to what it sounds like, so that different habits of writing it
  // meet: case, apostrophes, hyphens and spaces go; kh = ch = h; tz = ts; a doubled letter is one;
  // a silent h at the end (todah) goes; q = k, w = v, ph = f, ei/ey = e, ay = ai.
  function trKey(s) {
    let k = String(s).toLowerCase().replace(/[^a-z ]/g, '');
    k = k.replace(/([aeiou])h(?= |$)/g, '$1');
    k = k.replace(/\s+/g, '');
    k = k.replace(/kh|ch/g, 'h').replace(/tz/g, 'ts').replace(/ph/g, 'f').replace(/q/g, 'k').replace(/w/g, 'v');
    k = k.replace(/e[iy]/g, 'e').replace(/ay/g, 'ai').replace(/c/g, 'k');
    return k.replace(/(.)\1+/g, '$1');
  }

  // Letter mistakes allowed for an "almost". Hebrew words are short (no vowels are written).
  function tolerance(target) {
    const n = Array.from(fold(target).replace(/ /g, '')).length;
    return n <= 3 ? 0 : n <= 6 ? 1 : 2;
  }
  function latinTolerance(key) { return key.length <= 3 ? 0 : key.length <= 7 ? 1 : 2; }

  function spellings(word) { return [word.de].concat(word.deAlt || []); }
  function translits(word) { return [word.tr].concat(word.trAlt || []).filter(Boolean); }

  function install(E) {
    if (E.hebrewInstalled) return E;
    E.hebrewInstalled = true;
    const baseGrade = E.grade, baseDisplay = E.display, align = E.align;

    // Hebrew against Hebrew: final letters are free, and the marks show the letters as written.
    function alignHebrew(target, typed) {
      const T = clean(target), Y = clean(typed), a = align(unfinal(T), unfinal(Y));
      const tc = Array.from(T), yc = Array.from(Y);
      let i = 0, j = 0;
      const ops = a.ops.map(function (op) {
        const nt = Array.from(op.t).length, ny = Array.from(op.y).length;
        const out = { kind: op.kind === 'case' ? 'ok' : op.kind, t: tc.slice(i, i + nt).join(''), y: yc.slice(j, j + ny).join('') };
        i += nt; j += ny;
        return out;
      });
      return { cost: a.cost, ops: ops };
    }

    // An English → Hebrew answer. Same result shape as the engine's grade.
    function gradeHebrew(word, typedRaw, allWords) {
      const typed = tidy(typedRaw);
      const result = { grade: 'wrong', ops: [], cost: Infinity, target: word.de, typed: typed, empty: typed === '',
        typedArticle: '', articleWrong: false, confusedWith: null };
      if (result.empty) return result;
      const latin = api.acceptTransliteration && isLatin(typed);
      const others = (allWords || []).filter(function (o) { return o.id !== word.id && o.he; });
      let best = null, exact;   // exact(other): the answer is exactly that other word
      if (latin) {
        const key = trKey(typed);
        if (!key) return result;
        translits(word).forEach(function (t) {
          const c = align(trKey(t), key).cost;
          if (!best || c < best.cost) best = { cost: c, target: t, tol: latinTolerance(trKey(t)) };
        });
        result.translit = true;
        result.cost = best.cost;
        if (best.cost === 0) {
          // right: the Hebrew word itself is what is shown as the answer
          result.target = word.de;
          result.ops = Array.from(word.de).map(function (c) { return { kind: 'ok', t: c, y: c }; });
          result.typed = word.de;
          result.typedLatin = typed;
        } else {
          result.target = best.target;
          result.ops = align(best.target, typed.toLowerCase()).ops;
        }
        exact = function (o) { return translits(o).some(function (t) { return trKey(t) === key; }); };
      } else {
        const mine = clean(typed);
        if (!mine) return result;
        spellings(word).forEach(function (c) {
          const a = alignHebrew(c, mine);
          if (!best || a.cost < best.cost) best = { cost: a.cost, ops: a.ops, target: c, tol: tolerance(c) };
        });
        result.typed = mine;
        result.cost = best.cost;
        result.ops = best.ops;
        result.target = best.target;
        const f = fold(mine);
        exact = function (o) { return spellings(o).some(function (c) { return fold(c) === f; }); };
      }
      if (best.cost === 0) result.grade = 'correct';
      else if (best.cost <= best.tol) result.grade = 'almost';
      if (result.grade === 'correct') return result;

      // Exactly another word of the vocabulary: with the same meaning it is asked again for the
      // word that is wanted; otherwise it is a confusion of two words, not a typo.
      const meanings = word.en.map(E.normEn);
      for (let k = 0; k < others.length; k++) {
        const o = others[k];
        if (!exact(o)) continue;
        if (o.en.map(E.normEn).some(function (e) { return e && meanings.indexOf(e) !== -1; })) {
          result.grade = 'retry'; result.synonym = o; result.confusedWith = null;
          return result;
        }
        if (result.grade === 'almost') { result.grade = 'wrong'; result.confusedWith = o; }
        break;
      }
      return result;
    }

    E.grade = function (word, dir, typedRaw, allWords) {
      if (word && word.he && dir === 'e2d') return gradeHebrew(word, typedRaw, allWords);
      return baseGrade(word, dir, typedRaw, allWords);
    };
    // What is shown for a word: the everyday spelling, the one that is typed (שולחן), so the letters on
    // the card are the letters on the keys. With "Show vowel points" on: that same spelling with nikud (שׁוּלְחָן).
    E.display = function (word) { return word && word.he ? shown(word) : baseDisplay(word); };
    return E;
  }
  function shown(word) { return api.points && word.hp ? word.hp : word.de; }

  // [he-sent] A whole Hebrew sentence typed (the sentence rounds' write form): 'correct' | 'almost' | 'wrong'.
  // Never judged: nikud, punctuation (geresh, quotes, maqaf and hyphens too), final letters, extra spaces.
  // Word by word, in order. A slip (almost): a letter off in a word of 4 letters or more, a ו or י more or less inside a word
  // (full or short spelling: שולחן / שלחן; not at its end: אחי is not אח), a letter for one that sounds the same (ס / ש,
  // כ / ח, ת / ט, א / ע, ק / כ, ב / ו: יס for יש), the ה or ו in front more or less, the object marker את more or less,
  // words run together or split. Up to one slip in three words. A wrong word, a missing or extra word (לא above all) or
  // another order: wrong. lex (optional, { folded spelling: word id }): a slip that makes another word of the course
  // (ילד for ילדה, אחת for אחות, בת for בית) is a wrong word. Latin letters are no answer here: a transliteration is
  // accepted for single words only. Direction marks and any other punctuation or symbols are never judged.
  function sentWords(s) {
    return fold(String(s).replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '').replace(/[-־]/g, ' '))
      .replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  }
  function lev(a, b) {
    const m = a.length, n = b.length;
    let prev = [], cur;
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  // b is a with letters of `set` added inside it (or taken out): never its first or last letter, the others the same, in order
  function onlyAdds(a, b, set) {
    if (a.length === b.length) return false;
    const long = a.length > b.length ? a : b, short = long === a ? b : a;
    let j = 0;
    for (let i = 0; i < long.length; i++) {
      if (j < short.length && long[i] === short[j]) j++;
      else if (set.indexOf(long[i]) < 0 || i === 0 || i === long.length - 1) return false;
    }
    return j === short.length;
  }
  const SOUND = ['סש', 'כח', 'תט', 'אע', 'קכ', 'בו'];   // letters that sound the same
  function soundSlip(a, b) {
    if (a.length !== b.length) return false;
    let d = -1;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { if (d >= 0) return false; d = i; }
    return d >= 0 && SOUND.some(function (p) { return (p[0] === a[d] && p[1] === b[d]) || (p[1] === a[d] && p[0] === b[d]); });
  }
  // two different words of the course (with the same letters in front: הילד, הילדה)
  function twoWords(a, b, lex) {
    if (!lex) return false;
    for (let k = 0; k <= 2; k++) {
      if (k && (a[k - 1] !== b[k - 1] || 'הובלמשכ'.indexOf(a[k - 1]) < 0)) return false;
      const x = lex[a.slice(k)], y = lex[b.slice(k)];
      if (x && y && x !== y) return true;
    }
    return false;
  }
  function wordSlip(want, got, lex) {   // 0 the same, 1 a slip, 2 another word
    if (want === got) return 0;
    const n = Math.max(want.length, got.length);
    if (/^[הו]/.test(want) && want.slice(1) === got) return 1;   // the article ה or the "and" ו left out
    if (/^[הו]/.test(got) && got.slice(1) === want) return 1;
    const slip = (n >= 4 && lev(want, got) <= 1) || onlyAdds(want, got, 'וי') || soundSlip(want, got);   // a typo, full or short spelling, a sound-alike letter
    return slip && !twoWords(want, got, lex) ? 1 : 2;
  }
  function gradeSentence(target, typed, lex) {
    const want = sentWords(target), got = sentWords(typed);
    if (!got.length || !want.length || !isHebrew(typed)) return 'wrong';
    if (want.join(' ') === got.join(' ')) return 'correct';
    const allow = Math.max(1, Math.floor(want.length / 3));
    if (want.join('') === got.join('')) return 'almost';   // words run together or split
    // the fewest wrong words, then the fewest slips: [wrong, slips] for want[0..i) against got[0..j)
    const gap = function (w) { return w === 'את' ? [0, 1] : [1, 0]; };
    const add = function (x, y) { return [x[0] + y[0], x[1] + y[1]]; };
    const better = function (x, y) { return x[0] < y[0] || (x[0] === y[0] && x[1] < y[1]); };
    const D = [];
    for (let i = 0; i <= want.length; i++) {
      D[i] = [];
      for (let j = 0; j <= got.length; j++) {
        if (!i && !j) { D[i][j] = [0, 0]; continue; }
        let best = null;
        if (i) best = add(D[i - 1][j], gap(want[i - 1]));
        if (j) { const c = add(D[i][j - 1], gap(got[j - 1])); if (!best || better(c, best)) best = c; }
        if (i && j) { const k = wordSlip(want[i - 1], got[j - 1], lex), c = add(D[i - 1][j - 1], k === 2 ? [1, 0] : [0, k]); if (better(c, best)) best = c; }
        D[i][j] = best;
      }
    }
    const r = D[want.length][got.length];
    return !r[0] && r[1] <= allow ? 'almost' : 'wrong';
  }

  const api = {
    acceptTransliteration: ACCEPT_TRANSLITERATION,
    points: false,   // the "Show vowel points" setting (app.js sets it)
    shown: shown,
    strip: strip, clean: clean, fold: fold, unfinal: unfinal, trKey: trKey, tolerance: tolerance,
    isHebrew: isHebrew, isLatin: isLatin, spellings: spellings, translits: translits, install: install,
    gradeSentence: gradeSentence, sentWords: sentWords   // [he-sent]
  };
  return api;
});
