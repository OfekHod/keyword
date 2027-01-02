// KeyWord: which form of a word is meant (the owner: "Which form? Otherwise it's confusing"). Hebrew has two words for one English "you", the two
// German words "ihr" and "du" are both "you": the meaning alone does not say which one is asked for. So a word has its clear meaning and, where
// more words share it, a small gray line under it in plain words: "you" / "to a woman", "season" / "spring, summer ...". Never grammar's own names.
// KW_WHICH.apply(course, words): once in app.js, on the course's words: w.form = that line; where a clearer meaning stands second ("her (dative)",
// "to her") it comes first (w.en0: what stood first, its picture is found by it). The lists themselves stay as they are (eh-words.js is made from he-words.js, pictures are found by the meanings' notes).
// KW_WHICH.clean(w): its meanings as a card writes them: no notes in brackets, each once. Not for the English courses: their words have w.note.
(function (root) {
  const M = 'for masculine words', F = 'counting, or for feminine words';
  const OWN = {
    he: {
      'אתה': 'to a man', 'את': 'to a woman', 'אתם': 'to several people', 'אתן': 'to several women', 'הם': 'men, or men and women', 'הן': 'only women',
      'זה': 'for masculine words', 'זאת': 'for feminine words', 'איזה': 'for masculine words', 'איזו': 'for feminine words', 'אילו': 'for several things',
      'שלך': 'to a man: your book', 'שלך~shelach': 'to a woman: your book', 'שלה': 'her book', 'שלו': 'his book',
      'לך': 'to a man', 'לכם': 'to several people', 'אותי': 'she sees me', 'אותך': 'to a man: I see you', 'אותו': 'I see him', 'אותה': 'I see her', 'אותנו': 'they see us', 'אותם': 'I see them',
      'חבר': 'a boy or man', 'חברה': 'a girl or woman', 'ידיד': 'just a friend', 'בן דוד': 'a boy or man', 'בת דוד': 'a girl or woman', 'בן זוג': 'a man', 'מורה': 'a man', 'מורה~mora': 'a woman', 'תלמיד': 'a boy', 'תלמידה': 'a girl', 'מזכירה': 'a woman',
      'כתום': 'the colour', 'תפוז': 'the fruit', 'אור': 'from a lamp', 'קל': 'not heavy, or easy', 'חג': 'a festival', 'חופש': 'time off', 'מתוק': 'the taste', 'ממתק': 'a candy', 'מול': 'across from it', 'הפוך': 'the other way round',
      'שתי': 'before a feminine word: two cups', 'קור': 'the cold', 'עזרה': 'the help', 'דק': 'a thing', 'ישן': 'a thing, not a person', 'עברי': 'a Hebrew book',
      'אחת': F, 'שתיים': F, 'שלוש': F, 'ארבע': F, 'חמש': F, 'שש': F, 'שבע': F, 'שמונה': F, 'תשע': F, 'עשר': F,
      'אחת עשרה': F, 'שתים עשרה': F, 'שלוש עשרה': F, 'ארבע עשרה': F, 'חמש עשרה': F, 'שש עשרה': F, 'שבע עשרה': F, 'שמונה עשרה': F, 'תשע עשרה': F,
      'אחד': M, 'שניים': M, 'שלושה': M, 'ארבעה': M, 'חמישה': M, 'שישה': M, 'שבעה': M, 'תשעה': M,
      'אחד עשר': M, 'שנים עשר': M, 'שלושה עשר': M, 'ארבעה עשר': M, 'חמישה עשר': M, 'שישה עשר': M, 'שבעה עשר': M, 'שמונה עשר': M, 'תשעה עשר': M
    },
    de: {
      du: 'to one person you know', ihr: 'to several people you know', Sie: 'polite', man: 'people in general', kein: 'no time, no money',
      mich: 'you see me', dich: 'I see you', ihn: 'I see him', wen: 'whom do you see?', mir: 'you give me', dir: 'I give you', ihm: 'I give him', wem: 'whom do you give it?', euch: 'I see you: several people', euer: 'of several people you know', dein: 'of one person you know',
      Lauf: 'the run', Ruhe: 'the quiet', zuletzt: 'at the end', geehrte: 'in a polite letter', bevor: 'before I eat', nachdem: 'after I eat'
    },
    es: {
      'tú': 'to one person you know', usted: 'to one person, polite', vosotros: 'to several people you know', ustedes: 'to several people', te: 'I see you', os: 'I see you: several people', 'mí': 'for me', ti: 'for you',
      tu: 'of one person you know', vuestro: 'of several people you know', disculpe: 'polite'
    }
  };
  const FIRST = { he: { 'לי': 1, 'לך': 1, 'לו': 1, 'לה': 1, 'לנו': 1, 'להם': 1, 'לכם': 1 }, de: { mir: 1, ihm: 1, dir: 1 }, es: {} };   // their second meaning is the clear one
  const bare = function (m) { return String(m).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); };
  const note = function (m) { const x = /\(([^()]*)\)\s*$/.exec(String(m)); return x && bare(m) ? x[1].trim().replace(/^formal$/, 'polite, in writing') : ''; };
  function apply(course, words) {
    const own = OWN[course], first = FIRST[course] || {}; if (!own) return 0; let n = 0;
    words.forEach(function (w) {
      if (!w || w.custom || !Array.isArray(w.en) || !w.en.length) return;
      if (first[w.id] && w.en[1] && /^to /.test(w.en[1])) { w.en0 = w.en[0]; const e = w.en.slice(); e.splice(0, 2, w.en[1], w.en[0]); w.en = e; }
      const f = Object.prototype.hasOwnProperty.call(own, w.id) ? own[w.id] : note(w.en[0]);
      if (f) { w.form = f; n++; }
    });
    return n;
  }
  function clean(w) { const o = [], k = {}; w.en.forEach(function (m) { const c = bare(m) || String(m), l = c.toLowerCase(); if (!k[l]) { k[l] = 1; o.push(c); } }); return w.form || w.en0 ? o.filter(function (c) { return !k['to ' + c.toLowerCase()]; }) : o; }   // ("to you" says "you" too)
  const API = { apply: apply, clean: clean, OWN: OWN, FIRST: FIRST };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.KW_WHICH = API;
})(typeof window !== 'undefined' ? window : globalThis);
