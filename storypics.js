// The pictures of the stories (stories.js), drawn by tools/pics/own_story.js: one for every sentence, in the order things
// happen, and one for the story's question ("q"). Seen in the keyboard's place (app.js sceneOf). Files: pics/st/<name>.webp.
//   KW_STORY_PICS.of(course, story id, line index or 'q') → the file, '' none
// The beginner stories (b1-b10) are one story in every course: they share their pictures; where a course tells it in a few
// more or fewer sentences, LINES says which picture each of its sentences has. Every other story has its own set,
// named <course>-<story id> (English for German and for Hebrew speakers read the same stories: en).
(function () {
  'use strict';
  const LINES = {
    'el/b3': [0, 1, 6, 2, 4, 5], 'ru/b3': [0, 1, 6, 2, 3, 4, 5], 'pl/b3': [0, 1, 6, 2, 3, 4, 5], 'en/b3': [0, 1, 6, 2, 3, 4, 5],
    'es/b7': [0, 1, 6, 2, 3, 4, 5], 'el/b7': [0, 1, 6, 2, 3, 4, 5], 'ru/b7': [0, 1, 6, 2, 3, 4, 5], 'pl/b7': [0, 1, 6, 2, 3, 4, 5], 'en/b7': [0, 1, 6, 2, 3, 4, 5],
    'es/b8': [0, 2, 3, 8, 4, 5, 6, 7], 'el/b8': [0, 2, 3, 4, 5, 6, 7], 'pl/b8': [0, 1, 2, 3, 4, 5, 7], 'en/b8': [0, 2, 3, 8, 4, 5, 7],
    'es/b10': [0, 1, 2, 7, 3, 4, 5, 6]
  };
  // stories told alike in several courses: one set of pictures for them all, and which picture each sentence has
  const B6 = [0, 1, 2, 3, 4, 5], SHARE = {
    'de/a1-jonas': ['bus', B6], 'es/a1-bus': ['bus', B6], 'he/a1-nahag': ['bus', B6], 'el/a1-bus': ['bus', B6], 'ru/a1-bus': ['bus', B6], 'pl/a1-bus': ['bus', B6], 'en/a1-bus': ['bus', [0, 1, 2, 3, 4, 6, 5]],
    'de/a1-buero': ['kaffee', B6], 'es/a1-kaffee': ['kaffee', B6], 'he/a1-kafe': ['kaffee', B6], 'ru/a1-kaffee': ['kaffee', [0, 1, 2, 6, 7, 5]], 'pl/a1-kaffee': ['kaffee', B6], 'en/a1-kaffee': ['kaffee', B6],
    'he/a1-rofe': ['finger', [0, 1, 2, 3, 5, 6, 7]], 'el/a1-arzt': ['finger', [0, 1, 2, 4, 5, 7]], 'ru/a1-arzt': ['finger', [0, 1, 2, 4, 5, 6, 7]]
  };
  // the sets drawn: how many sentences (test.js: every story has one, every file is there)
  const SETS = {
    b1: 6, b2: 6, b3: 7, b4: 6, b5: 6, b6: 6, b7: 7, b8: 9, b9: 6, b10: 8,
    bus: 7, kaffee: 8, finger: 8,
    'de-a1-wohnung': 9, 'de-a1-arzt': 7, 'de-a1-markt': 8, 'de-a1-geburtstag': 9, 'de-a2-zug': 8, 'de-a2-job': 9, 'de-a2-meer': 7, 'de-a2-umzug': 9,
    'es-a1-wohnung': 6, 'es-a1-arzt': 6, 'es-a1-markt': 7, 'es-a1-geburtstag': 6, 'es-a2-zug': 8, 'es-a2-job': 9, 'es-a2-meer': 8, 'es-a2-umzug': 8,
    'he-a1-dira': 9, 'he-a1-shuk': 7, 'he-a1-yomuledet': 7, 'he-a2-rakevet': 8, 'he-a2-avoda': 9, 'he-a2-yam': 9, 'he-a2-dira': 7,
    'el-a1-kaffee': 6, 'el-a1-wohnung': 8, 'el-a1-markt': 6, 'el-a1-geburtstag': 6, 'el-a2-zug': 7, 'el-a2-job': 7, 'el-a2-meer': 7, 'el-a2-umzug': 7,
    'ru-a1-wohnung': 7, 'ru-a1-markt': 7, 'ru-a1-geburtstag': 8, 'ru-a2-zug': 9, 'ru-a2-job': 8, 'ru-a2-meer': 8, 'ru-a2-umzug': 7,
    'pl-a1-wohnung': 6, 'pl-a1-arzt': 7, 'pl-a1-markt': 7, 'pl-a1-geburtstag': 7, 'pl-a2-zug': 9, 'pl-a2-job': 8, 'pl-a2-meer': 9, 'pl-a2-umzug': 8,
    'en-a1-wohnung': 7, 'en-a1-arzt': 7, 'en-a1-markt': 6, 'en-a1-geburtstag': 7, 'en-a2-zug': 9, 'en-a2-job': 9, 'en-a2-meer': 8, 'en-a2-umzug': 10
  };
  function share(co, id) { return SHARE[(co === 'eh' ? 'en' : co) + '/' + id]; }
  function setOf(co, id) { const x = share(co, id); return x ? x[0] : /^b\d+$/.test(id) ? id : (co === 'eh' ? 'en' : co) + '-' + id; }
  function nameOf(co, id, i) {
    if (/^s-/.test(id)) return id + '-' + (i === 'q' ? 'q' : 's' + i);   // [path] a station's own story (tools/stations)
    const s = setOf(co, id);
    if (!SETS[s]) return '';
    if (i === 'q') return s + '-q';
    const x = share(co, id), l = x ? x[1] : LINES[(co === 'eh' ? 'en' : co) + '/' + id], n = l ? l[i] : i;
    return n === undefined || (typeof n === 'number' && n >= SETS[s]) ? '' : s + '-' + n;
  }
  const api = { of: function (co, id, i) { const n = nameOf(co, id, i); return n ? 'pics/st/' + n + '.webp' : ''; }, name: nameOf, shared: function (co, id) { return !!share(co, id); }, SETS: SETS, LINES: LINES };
  if (typeof window !== 'undefined') window.KW_STORY_PICS = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
