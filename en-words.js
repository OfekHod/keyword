// KeyWord, English course for German speakers: the German course turned around.
// The word to learn is the English meaning of each German word (its first one; the others are accepted too),
// and its meaning is the German word with its article. Same ids, levels, topics and groups as German,
// so the first words (core.js), the beginner steps and the pictures all fit.
// Loaded after the German words (words.js, a1.js, a2.js), the sentences, the recordings and engine.js.
// Each word: { id, de: the English word, art: '', en: [German meanings], ens: [its English meanings], ml: 'de', … }
// (de and en keep their names: the game calls the side learned "de" and the meaning "en" in every course).
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const GERMAN = node ? require('./a2.js') : root.WORDS;
  const E = node ? require('./engine.js') : root.Engine;
  const CLIPS = root.AUDIO_EN || (node ? (function () { const ctx = {}; require('vm').runInNewContext(require('fs').readFileSync(require('path').join(__dirname, 'audio-en.js'), 'utf8'), { self: ctx }); return ctx.AUDIO_EN; })() : {});
  // its own recordings of English words that audio-en/ only had with a second meaning (audio-en-words.js): preferred
  const OWN = root.AUDIO_EN_WORDS || (node ? (function () { const ctx = {}; require('vm').runInNewContext(require('fs').readFileSync(require('path').join(__dirname, 'audio-en-words.js'), 'utf8'), { self: ctx }); return ctx.AUDIO_EN_WORDS; })() : {}) || {};
  // the level of each English word, A1 or A2 (en-levels.js, from the Oxford CEFR level of the English word, not of the meaning)
  const LEVELS = root.KW_EN_LEVELS || (node ? require('./en-levels.js') : {});
  const GROUPS = node ? require('./groups.js') : root.GROUPS;
  const SENT = node ? [] : root.SENTENCES || [];

  // A file of audio-en/ is named after the English it says ("clock-or-watch" says "clock or watch").
  const slug = function (s) { return String(s).toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  const said = {};
  Object.keys(CLIPS || {}).forEach(function (id) { said[CLIPS[id]] = true; });

  // British English first: where the German list has the American word first, the British one leads (both count).
  const UK = { Urlaub: 'holiday', Wohnung: 'flat', Nachbar: 'neighbour', 'Müll': 'rubbish', Zentrum: 'centre', 'U-Bahn': 'underground', 'Führerschein': 'driving licence',
    Liter: 'litre', Farbe: 'colour', grau: 'grey', bunt: 'colourful', Theater: 'theatre', Lkw: 'lorry', Aufzug: 'lift', Programm: 'programme', Kino: 'cinema' };

  const list = [], audio = {}, has = {};
  (GERMAN || []).forEach(function (g) {
    if (g.fn || g.custom) return;   // German grammar words (mich, mir, am, zum …): nothing to learn in English
    const en = g.en.map(function (m) { return String(m).trim(); }).filter(Boolean);
    if (!en.length) return;
    if (UK[g.id] && en[0] !== UK[g.id]) { const k = en.indexOf(UK[g.id]); if (k > 0) en.splice(k, 1); en.unshift(UK[g.id]); }
    // the word to type is the meaning without its note: "angry (at someone)" is typed "angry", its note shown small
    // beside the prompt (w.note; app.js); w.full keeps the meaning as the German list has it (en-verbs.js finds a verb by it)
    const parts = en.map(E.splitNote), main = parts[0].text, alt = [];
    parts.slice(1).forEach(function (p) { if (alt.indexOf(p.text) < 0 && p.text !== main) alt.push(p.text); });
    const de = (g.art ? g.art + ' ' : '') + g.de, mean = [de];
    (g.deAlt || []).forEach(function (a) { if (mean.indexOf(a) < 0) mean.push(a); });
    const w = { id: g.id, de: main, art: '', en: mean, ens: en.slice(), ml: 'de', lvl: LEVELS[en[0]] || LEVELS[main] || 'A2', deAlt: alt, topic: g.topic,
      diff: E.difficulty(g) };
    if (parts[0].note) w.note = parts[0].note;
    if (en[0] !== main) w.full = en[0];
    if (g.early) w.early = true;
    if (w.lvl === 'A2') { w.a2 = true; w.a2new = true; }   // an A2 word: in the A2 mode, out of the A1 mode (app.js a1Pool, a2Pool)
    list.push(w);
    has[w.id] = true;
    // its recording: only one that says exactly this word (the others are said by the online voice)
    const f = slug(en[0]);
    if (OWN[w.id]) audio[w.id] = OWN[w.id];
    else if (f && said[f]) audio[w.id] = f;
  });

  // The German groups, with their German words; a group left with fewer than 3 words goes.
  const groups = (GROUPS || []).map(function (g) {
    return [g.id, g.name, g.words.filter(function (id) { return has[id]; })];
  }).filter(function (g) { return g[2].length >= 3; });

  // The German-English sentences turned around: [English, German, ids] (the ordering cards use them).
  const sentences = SENT.filter(function (t) { return t[2].every(function (id) { return has[id]; }); })
    .map(function (t) { return [t[1], t[0], t[2]]; });

  // The German recordings say the meanings: id -> file in audio/ (the German course's map).
  root.WORDS_EN = list;
  root.GROUPS_EN = groups;
  root.SENTENCES_EN = sentences;
  root.AUDIO_EN_WORD = audio;
  if (node) module.exports = list;
})(typeof self !== 'undefined' ? self : this);
