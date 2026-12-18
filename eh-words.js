// KeyWord, English course for Hebrew speakers: the Hebrew course turned around.
// The word to learn is the English meaning of each Hebrew word (its first one; the others are accepted too),
// and its meaning is the Hebrew word as it is typed (no nikud; every spelling of the Hebrew course counts).
// Same ids, levels, topics and groups as the Hebrew course, so the first words (core.js), the class book,
// the beginner steps, the map and the pictures all fit.
// Loaded after the Hebrew words (he-words.js), the recordings (audio-*.js), en-words.js and engine.js.
// Each word: { id, de: the English word, art: '', en: [the Hebrew word], enAlt: [its other spellings], ens: [its English meanings], ml: 'he', mh: the Hebrew with nikud, … }
// (de and en keep their names: the game calls the side learned "de" and the meaning "en" in every course).
(function (root) {
  const node = typeof module !== 'undefined' && module.exports;
  const load = function (file, name) {   // a recordings file, in Node (in the browser it is loaded already)
    if (root[name]) return root[name];
    if (!node) return {};
    const ctx = {};
    try { require('vm').runInNewContext(require('fs').readFileSync(require('path').join(__dirname, file), 'utf8'), { self: ctx }); } catch (e) { return {}; }
    return ctx[name] || {};
  };
  const HEBREW = node ? require('./he-words.js') : root.WORDS_HE;
  const GROUPS = node ? require('./he-groups.js') : root.GROUPS_HE;
  // the level of each English word, A1 or A2 (en-levels.js, from the Oxford CEFR level of the English word, not of the meaning)
  const LEVELS = root.KW_EN_LEVELS || (node ? require('./en-levels.js') : {});
  const GERMAN = node ? require('./en-words.js') : root.WORDS_EN;   // for the English recordings of the English course

  // ---- British and American spellings: both count (the first one stays the word shown)
  const SPELL = [['colour', 'color'], ['neighbour', 'neighbor'], ['favourite', 'favorite'], ['flavour', 'flavor'], ['humour', 'humor'],
    ['behaviour', 'behavior'], ['honour', 'honor'], ['centre', 'center'], ['theatre', 'theater'], ['metre', 'meter'], ['litre', 'liter'],
    ['grey', 'gray'], ['organis', 'organiz'], ['recognis', 'recogniz'], ['apologis', 'apologiz'], ['realis', 'realiz'], ['jewellery', 'jewelry'],
    ['licence', 'license'], ['travelling', 'traveling'], ['cancelled', 'canceled'], ['pyjamas', 'pajamas'], ['tyre', 'tire'], ['mum', 'mom'],
    ['programme', 'program', true], ['cheque', 'check', true]];
  function spellings(s) {
    const out = [];
    SPELL.forEach(function (p) {
      [[p[0], p[1]], [p[1], p[0]]].forEach(function (ab) {
        const re = new RegExp('\\b' + ab[0] + (p[2] ? '\\b' : ''), 'g');
        if (!re.test(s)) return;
        const v = s.replace(re, ab[1]);
        if (v !== s && out.indexOf(v) < 0) out.push(v);
      });
    });
    return out;
  }

  // ---- the English recordings: a file that says exactly this English word, from any course's English recordings
  const slug = function (s) { return String(s).toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  const SOURCES = [['audio-en/', 'audio-en.js', 'AUDIO_EN'], ['audio-he-en/', 'audio-he.js', 'AUDIO_HE_EN'], ['audio-es-en/', 'audio-es.js', 'AUDIO_ES_EN'],
    ['audio-el-en/', 'audio-el.js', 'AUDIO_EL_EN'], ['audio-ru-en/', 'audio-ru.js', 'AUDIO_RU_EN'], ['audio-pl-en/', 'audio-pl.js', 'AUDIO_PL_EN']];
  const said = {};   // slug -> path of a recording that says it
  // the English course's own one-word recordings first (audio-en/w-…), then every file named after what it says
  const OWN = load('audio-en-words.js', 'AUDIO_EN_WORDS');
  (GERMAN || []).forEach(function (w) { const f = OWN[w.id]; if (f && !said[slug(w.de)]) said[slug(w.de)] = 'audio-en/' + f; });
  SOURCES.forEach(function (s) {
    const map = load(s[1], s[2]);
    Object.keys(map).forEach(function (id) { const f = map[id]; if (f && f.charAt(0) !== '_' && !said[f]) said[f] = s[0] + f; });
  });

  // ---- the word to type is the English meaning without its note: "twelve (masculine)" is typed "twelve", its note
  // ("masculine") shown small beside the prompt (w.note; app.js). w.full keeps the meaning as the Hebrew list has it
  // (en-verbs.js finds a verb's table by it).
  // Hebrew words that differ only by gender (שתים עשרה, שנים עשר: twelve; אתה, את: you, singular) are one English word:
  // the first one keeps its id and takes the others' Hebrew as meanings too (any of them is right); the others are left
  // out, their ids in list.merged (old id -> kept id: app.js moves a saved game's progress across).
  const E = node ? require('./engine.js') : root.Engine;
  const GENDER = /\b(masculine|feminine|male|female|to a (man|woman|male|female)|before a noun)\b/;
  const rest = function (note) {   // the note without its gender: what still tells the word apart (singular, plural)
    return String(note || '').split(',').map(function (s) { return s.replace(new RegExp(GENDER.source, 'g'), '').replace(/\s+/g, ' ').trim(); }).filter(Boolean).join(', ');
  };
  const list = [], audio = {}, has = {}, merged = {}, byKey = {};
  const add = function (out, m) { if (m && out.indexOf(m) < 0) out.push(m); };
  (HEBREW || []).forEach(function (h) {
    const ens = h.en.map(function (m) { return String(m).trim(); }).filter(Boolean);
    if (!ens.length) return;
    const parts = ens.map(E.splitNote), main = parts[0].text;
    const gendered = parts.some(function (p) { return GENDER.test(p.note); }), key = main.toLowerCase() + '|' + rest(parts[0].note);
    const alt = [];
    parts.slice(1).forEach(function (p) { if (p.text !== main) add(alt, p.text); });
    spellings(main).forEach(function (v) { add(alt, v); });
    parts.slice(1).forEach(function (p) { spellings(p.text).forEach(function (v) { if (v !== main) add(alt, v); }); });
    const keep = byKey[key];
    if (keep && (gendered || keep.gendered)) {   // the same English, another gender: one word
      add(keep.w.en, h.de);
      (h.deAlt || []).forEach(function (a) { if (a !== h.de && keep.w.en.indexOf(a) < 0) add(keep.w.enAlt, a); });
      alt.forEach(function (a) { if (a !== keep.w.de) add(keep.w.deAlt, a); });
      ens.forEach(function (m) { add(keep.w.ens, m); });
      keep.gendered = true;
      if (keep.w.note !== rest(keep.w.note)) keep.w.note = rest(keep.w.note);   // it stands for both genders now
      if (!keep.w.note) delete keep.w.note;
      merged[h.id] = keep.w.id;
      return;
    }
    // its meaning: the Hebrew word as typed; its other spellings (ktiv chaser) count too, but are not shown as more meanings
    const w = { id: h.id, de: main, art: '', en: [h.de], enAlt: (h.deAlt || []).filter(function (a) { return a !== h.de; }), ens: ens.slice(), ml: 'he', mh: h.he, mt: h.tr, lvl: LEVELS[ens[0]] || LEVELS[main] || 'A2', deAlt: alt, topic: h.topic, diff: h.diff };
    if (parts[0].note) w.note = parts[0].note;
    if (ens[0] !== main) w.full = ens[0];
    if (h.alike) w.alike = true;
    if (w.lvl === 'A2') { w.a2 = true; w.a2new = true; }   // an A2 word: in the A2 mode, out of the A1 mode (app.js a1Pool, a2Pool)
    list.push(w);
    has[w.id] = true;
    if (!byKey[key]) byKey[key] = { w: w, gendered: gendered };
    const f = said[slug(ens[0])];
    if (f) audio[w.id] = f;
  });

  // The Hebrew course's groups: the same words (a group left with fewer than 3 words goes)
  const groups = (GROUPS || []).map(function (g) {
    return [g.id, g.name, g.words.filter(function (id) { return has[id]; })];
  }).filter(function (g) { return g[2].length >= 3; });

  root.WORDS_EH = list;
  root.GROUPS_EH = groups;
  root.AUDIO_EH_WORD = audio;   // id -> path of its English recording (course.js plays them from ./)
  root.KW_SPELLINGS = spellings;
  list.merged = merged;
  if (node) { module.exports = list; list.audio = audio; list.groups = groups; }   // for the tests
})(typeof self !== 'undefined' ? self : this);
