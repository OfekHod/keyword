// KeyWord: a near-miss spelling of a word, for the Lazy Lagoon's spelling cards (a combo of 5: the picture in the middle,
// the word spelled right and spelled wrong above and below). The wrong one is a mistake worth remembering, not a random typo:
// German Fahrrad → Farrad, Schule → Schuhle, Mann → Man, viel → veil; Hebrew ט/ת, כ/ק; Spanish b/v … per course below.
// The same word always gets the same miss; it is never the word itself and never another word of the course.
// Pure logic, no DOM: it runs in Node tests too.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_SPELL = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SPELL_AT = 5;   // the combo from which the cards ask for the spelling

  // One rule: [pattern, replacement]; the first place it fits is changed (a function replacement gets the match).
  const V = 'aeiouäöüy';
  const swap = function (a, b) { return [[new RegExp(a), b], [new RegExp(b), a]]; };
  const RULES = {
    de: [
      [/([aeiouäöü])h(?=[lmnr])/, '$1'],                           // the h that makes a vowel long, left out: Fahrrad → Farrad
      [/^([^aeiouäöü]*[aeiouäöü])([lmnr][aeiouäöü])/, '$1h$2'],      // one put in where there is none: Schule → Schuhle
      [/ie/, 'ei'], [/ei/, 'ie'], [/ie/, 'i'],
      [/ß/, 'ss'], [/ss/, 'ß'],
      [/([bdfgklmnprt])\1/, '$1'],                                   // a double consonant made single: Teller → Teler, Mann → Man
      [/([aeiou])([lmnpt])(?=[aeiou])/, '$1$2$2'],                     // a single one doubled
      [/ä/, 'e'], [/ö/, 'o'], [/ü/, 'u'],
      [/ck/, 'k'], [/tz/, 'z'],
      [/v/, 'f'], [/f/, 'v'],
      [/sch/, 'sh'],
      [/d$/, 't'], [/t$/, 'd'],
      [/g$/, 'k'], [/k$/, 'g'], [/b$/, 'p']                          // the end sounds hard: Tag → Tak
    ],
    he: [].concat(swap('ט', 'ת'), [[/כ(?!$)/, 'ק'], [/ק/, 'כ']], swap('א', 'ע'), swap('ס', 'ש'),
      [[/^(.+?)[וי](?=.)/, '$1'], [/^(.)(?=[^וי])/, '$1ו'], [/^(..)(?=[^וי])/, '$1י']]),   // a vowel letter (ו / י) left out or put in
    es: [].concat(swap('b', 'v'),
      [[/á/, 'a'], [/é/, 'e'], [/í/, 'i'], [/ó/, 'o'], [/ú/, 'u']],    // the accent left out
      swap('ll', 'y'), [[/c(?=[ei])/, 's'], [/z/, 's'], [/^h/, ''], [/([aeiou])h/, '$1'], [/rr/, 'r'], [/([aeiou])r(?=[aeiou])/, '$1rr'],
      [/g(?=[ei])/, 'j'], [/j(?=[ei])/, 'g'], [/qu/, 'k'], [/x/, 's'], [/ñ/, 'n'], [/s/, 'z']]),
    el: [].concat(swap('ο', 'ω'), swap('ό', 'ώ'), [[/ι/, 'η'], [/η/, 'ι'], [/υ/, 'ι'], [/ί/, 'ή'], [/ή/, 'ί']],
      [[/ά/, 'α'], [/έ/, 'ε'], [/ί/, 'ι'], [/ό/, 'ο'], [/ύ/, 'υ'], [/ή/, 'η'], [/ώ/, 'ω']]),   // the accent left out
    ru: [[/о/, 'а'], [/а/, 'о'], [/е/, 'и'], [/и/, 'е'], [/ь/, '']],
    pl: [].concat(swap('ó', 'u'), swap('rz', 'ż'), [[/ch/, 'h'], [/(^|[^c])h/, '$1ch']],
      [[/ą/, 'a'], [/ę/, 'e'], [/ł/, 'l'], [/ś/, 's'], [/ć/, 'c'], [/ź/, 'z'], [/ń/, 'n']]),   // the little marks left out
    en: [
      [/([bdfglmnprt])\1/, '$1'],                                    // doubled consonants: letter → leter, coffee → cofee
      [/([aeiou])([lmnpt])(?=[aeiou])/, '$1$2$2'],
      [/^kn/, 'n'], [/^wr/, 'r'], [/mb$/, 'm'], [/ght/, 't'], [/^wh/, 'w'],   // silent letters left out
      [/er$/, 're'], [/re$/, 'er'],
      [/ie/, 'ei'], [/ei/, 'ie'],
      [/th/, 't'], [/v/, 'w'], [/w/, 'v'], [/ph/, 'f'], [/c(?=[eiy])/, 's'], [/z/, 's'],
      [/([^aeiouy])y$/, '$1ie'], [/([aeiou][^aeiou])e$/, '$1'], [/([^aeiouy])$/, '$1e'],   // -y / -ie, the silent e left out or put on
      [/ea/, 'ee'], [/ou/, 'u']
    ]
  };
  // the last way out for any language: two letters inside the word change places
  function turn(s) {
    const a = Array.from(s);
    for (let i = 1; i < a.length - 2; i++) if (a[i] !== a[i + 1] && V.indexOf(a[i]) < 0 !== (V.indexOf(a[i + 1]) < 0)) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; return a.join(''); }
    return '';
  }
  function hash(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h; }

  // The miss of one word as shown (German nouns with their article: the article stays, only the word is misspelled).
  // course: 'de' | 'he' | 'es' | 'el' | 'ru' | 'pl' | 'en'; real: { lower-case text: true } of every word of the course.
  // Returns '' when no miss fits.
  function miss(text, course, real) {
    text = String(text || '');
    real = real || {};
    const note = (text.match(/\s*\([^)]*\)$/) || [''])[0];   // a note in brackets stays as it is
    const m = text.slice(0, text.length - note.length).match(/^((?:der|die|das|the|a|an|to|el|la|los|las|un|una|ο|η|το|οι|τα) )(.+)$/);
    const art = m ? m[1] : '', word = m ? m[2] : text.slice(0, text.length - note.length);
    const ok = function (x) {
      if (!x || x === word) return false;
      if (x.toLowerCase() === word.toLowerCase()) return true;   // only the capital letter changed (a noun written small)
      return !real[(art + x).toLowerCase()] && !real[x.toLowerCase()];   // never another word of the course
    };
    const found = [];
    (RULES[course] || []).forEach(function (r) {
      const x = word.replace(r[0], r[1]);
      if (ok(x) && found.indexOf(x) < 0) found.push(x);
    });
    if (!found.length && course === 'de' && /^[A-ZÄÖÜ]/.test(word) && art) found.push(word.charAt(0).toLowerCase() + word.slice(1));   // a noun written small
    if (!found.length) { const t = turn(word); if (ok(t)) found.push(t); }
    if (!found.length) return '';
    // the first rules are the most worth learning: one of the first two, always the same one for this word
    return art + found[hash(text) % Math.min(2, found.length)] + note;
  }
  // The texts of a course's words, as compared (lower case), so a miss is never a real word
  function realOf(texts) { const out = {}; texts.forEach(function (t) { out[String(t).toLowerCase()] = true; }); return out; }
  // Spelling cards from a combo of 5, for a word that has a miss; a miss (the combo is lost) takes the cards back to pictures
  function spellOn(streak, hasMiss) { return streak >= SPELL_AT && !!hasMiss; }

  return { SPELL_AT: SPELL_AT, miss: miss, realOf: realOf, spellOn: spellOn };
});
