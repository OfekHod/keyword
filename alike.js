// KeyWord: words that look like their meaning in the player's own language come at a lower level (the owner).
// A word's level comes from lists made for learners of English (Oxford, Goethe): "finance" is a hard English word, but
// las finanzas is easy for an English speaker. So each word is compared, letter by letter, with the meanings in the
// player's language: very close (conclusión, Hotel, falafel) drops 2 levels, fairly close (página, Schwester, gamal) 1.
// The levels, easiest first: beginner (the first words of a new game, diff 0), A1, A2, B1, B2 (where the course has them).
// Compared with the word's own meanings, so a false friend never drops: it keeps its level. The pair is the same both
// ways, so de and en (English for German speakers) share a German rule, he and eh (English for Hebrew speakers) the
// Hebrew one, by its transliteration (אינטרנט, internet). Only the courses with levels (features.js "levels").
// KW_ALIKE.score(course, w): how far apart, 0 (the same) to 1. KW_ALIKE.apply(course, words): moves the words, returns
// { 1: n, 2: n } (how many dropped 1 and 2 levels). Applied once in app.js, before the level pools are made.
(function (root) {
  const VERY = 0.15, FAIR = 0.42;   // at most this far apart (edits per letter): very close, fairly close
  const plain = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ß/g, 'ss').replace(/\(.*?\)/g, '').replace(/['’-]/g, '').trim(); };
  // letters that sound or are spelled alike across the languages become one
  const same = function (s) {
    return s.replace(/ph/g, 'f').replace(/th/g, 't').replace(/sch/g, 'sh').replace(/qu/g, 'k').replace(/ck/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k')
      .replace(/z/g, 's').replace(/y/g, 'i').replace(/w/g, 'v').replace(/kh/g, 'h').replace(/(.)\1/g, '$1');
  };
  const plural = function (s) { return s.length > 5 ? s.replace(/(es|s)$/, '') : s; };
  const EN = function (s) { return same(plural(plain(s).replace(/^to /, '').replace(/^(the|a|an) /, ''))).replace(/e$/, ''); };
  const FOREIGN = {
    es: function (s) { return same(plural(plain(s).replace(/^(el|la|los|las) /, '')).replace(/cion$/, 'tion').replace(/dad$/, 'ty').replace(/mente$/, 'ly').replace(/oso$/, 'ous').replace(/ico$/, 'ic').replace(/ia$/, 'y').replace(/(ar|er|ir)(se)?$/, '')).replace(/[oae]$/, ''); },
    de: function (s) { return same(plural(plain(s).replace(/^(der|die|das|den|dem) /, '')).replace(/ieren$/, '').replace(/tat$/, 'ty').replace(/isch$/, 'ik').replace(/ie$/, 'y').replace(/(en|n)$/, '')).replace(/e$/, ''); },
    he: function (s) { return same(plain(s).replace(/(ia|a|it|i)$/, '')); }
  };
  // alike by chance only (from the courses' own look-alike lists: es-words.js, he-words.js), and the German false starts
  const NOT = {
    es: 'sitio|este|oeste|tocar|durante|ligero|seguro|salado|lentejas|barba|copa|sensible',
    he: "avir|atik|chor|ketuba|megila|mikve|kidush|gniza|halacha|kikar|menahel|siman|gan eden|yisre'eliyut",
    de: 'gab|mit|wem|was|dick|fast|bald|also|kind|rock|hell|bad|art|gift|rat|see'
  };
  const not = {};
  Object.keys(NOT).forEach(function (k) { not[k] = {}; NOT[k].split('|').forEach(function (x) { not[k][x] = 1; }); });
  function ed(a, b) {
    let prev = [];
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  function far(lang, foreign, english) {   // the closest of the foreign forms to the English ones
    let best = 1;
    foreign.forEach(function (f) {
      const a = FOREIGN[lang](f);
      if (a.length < 3) return;
      english.forEach(function (m) {
        const b = EN(m);
        if (b.length < 3 || (b.indexOf(' ') >= 0) !== (a.indexOf(' ') >= 0)) return;
        let r = ed(a, b) / Math.max(a.length, b.length);
        if (r > 0 && Math.min(a.length, b.length) < 5 && r > VERY) r = 1;   // a short word: only nearly the same counts (mit, with)
        if (r < best) best = r;
      });
    });
    return best;
  }
  const str = function (x) { return (Array.isArray(x) ? x : x ? [x] : []).map(String); };
  function score(course, w) {
    if (!w || w.fn || w.custom) return 1;
    if (course === 'es') return not.es[w.de] ? 1 : far('es', [w.de], str(w.en));
    if (course === 'de') return not.de[String(w.de).toLowerCase()] ? 1 : far('de', [w.de], str(w.en));
    if (course === 'en') return not.de[String(w.id).toLowerCase()] ? 1 : far('de', str(w.en), [w.de]);   // the English word (as learned) and its German meanings
    if (course === 'he') return !w.tr || not.he[w.tr] ? 1 : far('he', [w.tr], str(w.en));
    if (course === 'eh') return !w.mt || not.he[w.mt] ? 1 : far('he', [w.mt], [w.de]);   // the English word (as learned) and its Hebrew meaning's sound
    return 1;
  }
  function apply(course, words) {
    const done = { 1: 0, 2: 0 };
    if (!FOREIGN[{ es: 'es', de: 'de', en: 'de', he: 'he', eh: 'he' }[course]]) return done;
    const many = function (l) { return words.filter(function (w) { return w.lvl === l; }).length >= 100; };
    const top = many('B1') ? (many('B2') ? 4 : 3) : 2;
    const at = function (w) { return w.diff === 0 ? 0 : w.likeEn ? 2 : w.lvl === 'B2' && top >= 4 ? 4 : (w.lvl === 'B1' || w.lvl === 'B2') && top >= 3 ? 3 : w.a2new || w.lvl !== 'A1' ? 2 : 1; };
    // a2.js LIKE_EN: German's A2 words already moved to A1 by hand: counted from A2, so they drop no further than this rule says
    words.forEach(function (w) {
      const r = score(course, w), drop = r <= VERY ? 2 : r <= FAIR ? 1 : 0;
      if (!drop) return;
      const from = at(w), to = Math.max(0, from - drop);
      if (to === from) return;
      w.lvlWas = w.lvl;
      w.alike = true;
      if (to === 0) w.diff = 0;
      else if (!(typeof w.diff === 'number' && w.diff <= 1)) w.diff = 1;   // an easy word in its new level
      if (to <= 1) { w.lvl = 'A1'; w.a2new = false; }
      else if (to === 2) { w.lvl = 'A2'; w.a2 = true; w.a2new = true; }
      else w.lvl = 'B1';
      done[from - to]++;
    });
    return done;
  }
  const api = { score: score, apply: apply, VERY: VERY, FAIR: FAIR };
  root.KW_ALIKE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : this);
