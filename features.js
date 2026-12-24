// KeyWord: what every course has, and what only some have. The one place that says it.
// The game asks KW_FEATURES.has(course, feature); `node tools/features-table.js` prints the overview and the gaps.
//
// core:     every course has these, always (a new course must bring their data).
// full:     the courses that must have every feature (each one missing is a gap, unless marked not applicable).
// features: the ones only some courses have: `courses` that have it now, `na` the courses where it makes no sense (and why),
//           `needs` the data or work that brings it to a course.
// helpers:  how a language is typed or shown; not features, listed for the overview.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_FEATURES = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const COURSES = ['de', 'he', 'es', 'pl', 'ru', 'el', 'en', 'eh'];
  const NAMES = { de: 'German', he: 'Hebrew', es: 'Spanish', pl: 'Polish', ru: 'Russian', el: 'Greek', en: 'English (for German speakers)', eh: 'English (for Hebrew speakers)' };
  const FULL = ['de', 'he', 'en', 'eh'];

  const CORE = {
    words: 'the word ladder: intro, built from its parts, half shown, typed both ways, heard',
    audio: 'a recording of every word and of its meaning',
    pictures: 'single pictures and scenes (matched through the English meaning)',
    lagoon: 'the Lazy Lagoon bonus round',
    groups: 'groups (adventures)',
    starter: 'the first guided steps and the warm-up',
    map: 'the map and the Arcade Isles games',
    suspect: 'Who took the key?',
    stickers: 'the sticker book',
    voice: 'voice mode (a browser with speech recognition)',
    sayAloud: 'say it out loud: an "almost friends" word missed when writing it in the foreign language, said three times after its recording before its copy'
  };

  const FEATURES = {
    sentences: { name: 'Sentence rounds (order, read, listen, write)', courses: ['de', 'en', 'eh', 'he', 'es'], needs: 'a reviewed sentence list tagged with word ids' },
    hearing: { name: 'Hearing card (pick the words heard)', courses: ['de', 'en', 'eh', 'he', 'es'], needs: 'the sentence list and a recording of each sentence' },
    questions: { name: 'Questions and answers', courses: ['de', 'he', 'en', 'eh', 'es'], needs: 'question/answer pairs in levels (qa.js)' },
    grammar: { name: 'Grammar gap sentences', courses: ['de', 'he', 'en', 'eh'], needs: 'gap sentences (grammar.js; he-grammar.js for Hebrew, en-grammar.js for both English courses)' },
    tenses: { name: 'Tense cards', courses: ['de', 'he', 'en', 'eh'], needs: 'a verb table' },
    articles: { name: 'Article cards', courses: ['de', 'es', 'el'], needs: 'nouns with their article',
      na: { he: 'no article to choose', en: 'one article, "the"', eh: 'one article, "the"' } },
    levels: { name: 'Levels (A1, A2)', courses: ['de', 'he', 'en', 'eh', 'es'], needs: 'each word marked A1 or A2' },
    classWords: { name: 'Class words (own list, F2)', courses: ['de'], needs: 'a class word list',
      na: { he: 'A1 and A2 only', en: 'A1 and A2 only', eh: 'A1 and A2 only', es: 'A1 and A2 only' } },
    calls: { name: 'Phone call (a caller talks, captions, questions after)', courses: ['de', 'he', 'en', 'eh'], optional: true, needs: 'a recorded call with word times, meanings and questions (call.js, calls/)' },
    textbook: { name: 'Textbook words first', courses: ['he'], optional: true, needs: 'the textbook\'s word list (he-book.js)' }
  };

  const HELPERS = {
    de: 'umlaut keys, ae for ä, nouns with a capital',
    he: 'right to left, vowel points on request, final letters either way, answers in Latin letters',
    es: 'marks on letters optional', el: 'marks on letters optional',
    en: 'the game speaks German', eh: 'the game speaks Hebrew, meanings typed in Hebrew'
  };

  function has(course, feature) {
    if (CORE[feature]) return true;
    const f = FEATURES[feature];
    if (!f) throw new Error('KW_FEATURES: no feature ' + feature);
    return f.courses.indexOf(course) >= 0;
  }
  // What a full course still lacks: [{ course, feature, needs }]
  function gaps() {
    const out = [];
    FULL.forEach(function (c) {
      Object.keys(FEATURES).forEach(function (k) {
        const f = FEATURES[k];
        if (f.optional || has(c, k) || (f.na && f.na[c])) return;
        out.push({ course: c, feature: k, needs: f.needs });
      });
    });
    return out;
  }
  return { COURSES: COURSES, NAMES: NAMES, FULL: FULL, CORE: CORE, FEATURES: FEATURES, HELPERS: HELPERS, has: has, gaps: gaps };
});
